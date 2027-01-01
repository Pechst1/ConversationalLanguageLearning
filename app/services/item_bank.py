"""WP-S2 — La Forge's item bank: variety without waiting.

Every A1–A2 unit of the v2 syllabus has *generative templates* in
``app/data/grammar_templates/`` (``units_*.json``), filled from a small
morphological lexicon (``lexicon.json``: nouns with gender and plural,
adjectives with their four forms and position, verbs with their conjugation
tables) and from the world bible's cast and places. A template is a French
frame with slots and exactly one *target* — the rule-carrying span — written
``[[right // wrong // wrong]]``::

    "fr": "{S} [[{S|v:être} // {S|v_x:être}]] {A|agree:S}."

Rendering a frame yields one :class:`BankItem`: the sentence, its target span,
the trap forms and the ✗ sentences they make, an English gloss and a scene for
production prompts. Every rung of the séance is posed from that one item,
in the payload shapes the frontend already renders (fill, classify — a ✓/✗
judgement or a minimal pair —, word bank with the trap as a spare chip,
transform «fix the ✗», and guided production), with the answer key alongside
(``correct_answer`` / ``expected_answer``, ``accepted_answers``,
``target_span``) so grading can stay local.

No LLM is involved: an item is rendered in microseconds, so a séance starts
without waiting. The variety guarantee (no sentence twice in a session, none
within seven days for the same learner, never the rule card's own example) is
kept by the caller through :func:`fingerprint` and the ``exclude`` set.

Template syntax, in full:

``{X}``            the slot's French surface (``entry["fr"]``)
``{X.key}``        a field of the slot's entry
``{X|filter:a:b}`` a morphological filter; an argument naming a bound slot is
                   passed as that slot's entry (``{A|agree:N}``)
``[[a // b // c]]`` the target: ``a`` is right, the others are traps (a filter
                   ending in ``_x`` returns a list of traps)

Slots are declared per unit (``"slots"``) and per frame, as
``pool[:tag,!tag][@SLOT]``: ``noun:food``, ``adj@N`` (an adjective that suits
N), ``comp@V`` (a complement of the bound verb V; ``comp:!single@V``: not «une lettre», «deux thés»), ``pron:!1s``.
"""
from __future__ import annotations

import hashlib
import json
import random
import re
import unicodedata
from collections import Counter
from collections.abc import Iterable, Iterator
from dataclasses import dataclass, field, replace
from functools import cached_property, lru_cache
from pathlib import Path
from typing import Any

from app.services import item_semantics as semantics
from app.services.answer_acceptance import VOWEL_Y
from app.services.chrome_language import mother_tongue
from app.services.item_bank_de import GermanFilters, RenderError, g_person, german_violations
from app.services.item_bank_de import merge_overlay as merge_german

TEMPLATE_DIR = Path(__file__).resolve().parents[1] / "data" / "grammar_templates"
ITEM_BANK_VERSION = "forge-bank-1"

#: Days during which a learner never sees the same sentence twice.
VARIETY_WINDOW_DAYS = 7

# --------------------------------------------------------------------------- #
# Text helpers
# --------------------------------------------------------------------------- #

_H_ASPIRE = frozenset(
    {
        "haricot", "haricots", "hibou", "héros", "hall", "huit", "hache", "haut", "hauteur",
        "honte", "hamburger", "hockey", "handball", "hasard", "housse", "hangar", "homard",
    }
)
_VOWEL = re.compile(rf"^(?:[aeiouàâäéèêëîïôöùûüœæh]|{VOWEL_Y})", re.IGNORECASE)


def starts_with_vowel(text: str) -> bool:
    word = re.split(r"[\s'’-]", str(text or "").strip().lower(), maxsplit=1)[0]
    if not word or word in _H_ASPIRE:
        return False
    return bool(_VOWEL.match(word))


def elide(word: str, following: str) -> str:
    """``word`` + ``following`` with French elision (je aime → j'aime)."""

    following = following.strip()
    if " " in word.strip():
        head, _, last = word.strip().rpartition(" ")
        return f"{head} {elide(last, following)}"
    lowered = word.lower()
    if lowered in {"je", "me", "te", "se", "le", "la", "ne", "de", "que", "jusque", "lorsque", "puisque"} and starts_with_vowel(following):
        return f"{word[:-1]}'{following}"
    if lowered == "si" and re.match(r"^ils?\b", following, re.IGNORECASE):
        return f"{word[:-1]}'{following}"
    return f"{word} {following}"


_ELIDING = r"(je|me|te|se|le|la|ne|de|que|jusque|lorsque|puisque)"


def tidy_french(text: str) -> str:
    """Contractions and elisions over free text (never over a target).

    The target is replaced by a sentinel before this runs, so a trap such as
    «à le cinéma» survives and a frame author puts every joint the rule is
    about inside the target.
    """

    out = f" {text} "
    out = re.sub(r"\s+", " ", out)
    out = re.sub(r"(?i)(?<=[\s(])à les ", lambda m: "aux " if m.group(0)[0].islower() else "Aux ", out)
    out = re.sub(r"(?<=[\s(])à le ", "au ", out)
    out = re.sub(r"(?<=[\s(])À le ", "Au ", out)
    out = re.sub(r"(?<=[\s(])de les ", "des ", out)
    out = re.sub(r"(?<=[\s(])De les ", "Des ", out)
    out = re.sub(r"(?<=[\s(])de le ", "du ", out)
    out = re.sub(r"(?<=[\s(])De le ", "Du ", out)

    def _elide(match: re.Match[str]) -> str:
        word, following = match.group(1), match.group(2)
        if not starts_with_vowel(following):
            return match.group(0)
        return f"{word[:-1]}'{following}"

    out = re.sub(rf"(?i)(?<=[\s(]){_ELIDING} ([\wàâäéèêëîïôöùûüœæ]+)", _elide, out)
    out = re.sub(r"(?i)(?<=[\s(])(si) (ils?)\b", lambda m: f"{m.group(1)[0]}'{m.group(2)}", out)
    return out.strip()


def finish_sentence(text: str) -> str:
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r"\s+([.,])", r"\1", text)
    text = re.sub(r"\s*([?!;:])", r" \1", text)
    text = re.sub(r"\s+", " ", text).strip()
    return capitalize_first(text)


def finish_english(text: str) -> str:
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r"\s+([.,?!:;])", r"\1", text)
    text = re.sub(r"([.?!]\s+)([a-z])", lambda match: match.group(1) + match.group(2).upper(), text)
    return capitalize_first(text)


def finish_german(text: str) -> str:
    """FORGE-DE: spacing and sentence capitals of a German rendering."""

    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r"\s+([.,?!:;])", r"\1", text)
    text = re.sub(r"([.?!]\s+)(\w)", lambda match: match.group(1) + match.group(2).upper(), text)
    return capitalize_first(text)


def disambiguate_plural_sie(text: str, bindings: dict[str, dict[str, Any]]) -> str:
    """A sentence that opens with the third-person plural «Sie sind …» reads as the polite
    «you» (vous) to a German reader, while the expected French is ils/elles (#126).

    The app addresses the learner with «du», so a capital «Sie» can only mean «they»;
    the sentence capital hides that. Opening the sentence with «Sie (alle)» names the
    plural without a head-count the bank does not know. Mid-sentence «sie» is lowercase
    and already unambiguous, so only the sentence start is rewritten.

    A sentence said *to* someone is the exception (#384): «Sie (alle) sind fertig, Lila.»
    read as «you all, Lila», a capital «Sie» and a name to say it to. There the name
    leads and the pronoun loses its capital: «Lila, sie sind fertig.» A small «sie»
    before a plural verb can only be «they», so nothing is added. «alle» would be one
    more word to translate («tous») and would stand wrongly before a reflexive
    («sie ziehen alle sich an», review on #409).
    """

    if not re.match(r"Sie\s", text):
        return text
    plural_subject = any(
        isinstance(entry, dict) and _german_pronoun_subject(entry) and _german_person(entry) == 5
        for entry in bindings.values()
    )
    if not plural_subject:
        return text
    return _name_first(text, bindings.get("VOC")) or "Sie (alle)" + text[3:]


def _name_first(text: str, vocative: Any) -> str | None:
    """#384: «Sie sind fertig, Lila.» → «Lila, sie sind fertig.», wherever the name stands
    («Sie wollen Birnen, Lila? Ja, …» → «Lila, sie wollen Birnen? Ja, …»). ``None`` when
    the sentence names nobody it is said to (the frame's ``VOC`` binding)."""

    if not isinstance(vocative, dict):
        return None
    name = str(vocative.get("deu") or vocative.get("fr") or "").strip()
    if not name:
        return None
    said_to = re.match(rf"Sie\s+(.+?),\s+{re.escape(name)}(?=[.?!])", text, re.DOTALL)
    if said_to is None:
        return None
    return f"{name}, sie {said_to.group(1)}{text[said_to.end():]}"


def _german_pronoun_subject(entry: dict[str, Any]) -> bool:
    return str(entry.get("fr", "")).lower() in {"ils", "elles"}


def _german_person(entry: dict[str, Any]) -> int:
    try:
        return g_person(entry)
    except RenderError:
        return -1


def capitalize_first(text: str) -> str:
    for index, char in enumerate(text):
        if char.isalpha():
            return text[:index] + char.upper() + text[index + 1:]
    return text


def normalize(value: Any) -> str:
    """Accent- and case-folded comparison key (the séance grader's own fold)."""

    text = re.sub(r"[‘’‚‛′`´ʹʻʼ]", "'", "" if value is None else str(value)).strip().lower()
    text = unicodedata.normalize("NFKD", text)
    text = "".join(char for char in text if not unicodedata.combining(char))
    text = re.sub(r"'\s+", "'", text)
    text = re.sub(r"[.!?;:,«»\"“”]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def fingerprint(sentence: str) -> str:
    """Stable id of a sentence for the variety guarantee (case/accents/punctuation folded)."""

    return hashlib.sha256(normalize(sentence).encode("utf-8")).hexdigest()[:24]


def contains_phrase(haystack: str, needle: str) -> bool:
    """Is ``needle`` a whole-word run inside ``haystack`` (both folded)?"""

    hay, pin = normalize(haystack), normalize(needle)
    if not pin:
        return False
    return re.search(rf"(?:^|[\s']){re.escape(pin)}(?:$|[\s'])", hay) is not None


#: A fill item's blank: two or more underscores, however a set wrote it («___», «____»,
#: «t'_____»). #448 / #146: three places each hard-coded one length, so the end sheet
#: replaced «___» in a «____» line and printed «Tu peux_ me le prêter demain ?».
BLANK_RE = re.compile(r"_{2,}")


def fill_blank(prompt: Any, answer: Any, *, count: int = 1) -> str:
    """``prompt`` with its blank filled by ``answer``, whatever length the blank is."""

    return BLANK_RE.sub(lambda _match: str(answer), str(prompt or ""), count=count)


# --------------------------------------------------------------------------- #
# Morphology
# --------------------------------------------------------------------------- #

PERSON_KEYS = ("1s", "2s", "3s", "1p", "2p", "3p")
_IMPARFAIT = ("ais", "ais", "ait", "ions", "iez", "aient")
_SUBJONCTIF = ("e", "es", "e", "ions", "iez", "ent")
_IRREGULAR_SUBJONCTIF = frozenset(
    {"être", "avoir", "aller", "faire", "pouvoir", "savoir", "vouloir", "valoir", "falloir", "pleuvoir"}
)
_FUTUR = ("ai", "as", "a", "ons", "ez", "ont")
_REFLEXIVE = ("me", "te", "se", "nous", "vous", "se")
_TRAP_PERSONS = {0: (1, 2), 1: (2, 0), 2: (1, 5), 3: (4, 2), 4: (3, 2), 5: (2, 3)}
_ENGLISH_BE = {"1s": ("am", "was"), "2": ("are", "were"), "3s": ("is", "was"), "1p": ("are", "were"), "3p": ("are", "were")}


def _regular_er(inf: str) -> list[str]:
    stem = inf[:-2]
    nous_stem = stem + "e" if stem.endswith("g") else (stem[:-1] + "ç" if stem.endswith("c") else stem)
    return [stem + "e", stem + "es", stem + "e", nous_stem + "ons", stem + "ez", stem + "ent"]


class Morph:
    """Conjugation over the lexicon's verb entries."""

    def __init__(self, verbs: dict[str, dict[str, Any]]) -> None:
        self.verbs = verbs

    def verb(self, key: str | dict[str, Any]) -> dict[str, Any]:
        if isinstance(key, dict):
            return key
        return self.verbs[key]

    def present(self, verb: str | dict[str, Any], person: int) -> str:
        entry = self.verb(verb)
        table = entry.get("pres") or _regular_er(entry["inf"])
        return table[person]

    def imparfait(self, verb: str | dict[str, Any], person: int) -> str:
        entry = self.verb(verb)
        if entry["inf"] == "être":
            stem = "ét"
        else:
            stem = self.present(entry, 3)[:-3]
        ending = _IMPARFAIT[person]
        if ending.startswith("i") and stem.endswith("ge"):
            stem = stem[:-1]
        if ending.startswith("i") and stem.endswith("ç"):
            stem = stem[:-1] + "c"
        return stem + ending

    def future_stem(self, verb: str | dict[str, Any]) -> str:
        entry = self.verb(verb)
        if entry.get("fut"):
            return entry["fut"]
        inf = entry["inf"]
        return inf[:-1] if inf.endswith("re") else inf

    def futur(self, verb: str | dict[str, Any], person: int) -> str:
        return self.future_stem(verb) + _FUTUR[person]

    def conditionnel(self, verb: str | dict[str, Any], person: int) -> str:
        return self.future_stem(verb) + _IMPARFAIT[person]

    def subjonctif(self, verb: str | dict[str, Any], person: int) -> str:
        """P6 (2026-11-18): the regular present subjunctive — the ils stem + e/es/e/ent,
        and the imparfait's nous/vous forms (que nous prenions). A verb with an
        irregular subjunctive (être, avoir, aller, faire, pouvoir, savoir, vouloir…)
        has no form unless its entry lists a ``subj`` table, so no frame can render
        a wrong one."""

        entry = self.verb(verb)
        if entry.get("subj"):
            return entry["subj"][person]
        if entry["inf"] in _IRREGULAR_SUBJONCTIF:
            raise KeyError(f"{entry['inf']} has an irregular subjunctive")
        if person in (3, 4):
            return self.imparfait(entry, person)
        stem = self.present(entry, 5)
        if not stem.endswith("ent"):
            raise KeyError(f"{entry['inf']}: no ils stem")
        return stem[:-3] + _SUBJONCTIF[person]

    def participle(self, verb: str | dict[str, Any], gender: str = "m", plural: bool = False, agree: bool | None = None) -> str:
        entry = self.verb(verb)
        pp = entry["pp"]
        if agree is None:
            agree = self.aux(entry) == "être"
        if not agree:
            return pp
        suffix = ("e" if gender == "f" else "") + ("s" if plural and not pp.endswith("s") else "")
        if gender == "f" and plural and pp.endswith("s"):
            suffix = "es"
        return pp + suffix

    def aux(self, verb: str | dict[str, Any]) -> str:
        entry = self.verb(verb)
        return "être" if entry.get("pron") else entry.get("aux", "avoir")

    def form(self, verb: str | dict[str, Any], tense: str, person: int) -> str:
        if tense == "present":
            return self.present(verb, person)
        if tense == "imparfait":
            return self.imparfait(verb, person)
        if tense == "futur":
            return self.futur(verb, person)
        if tense == "conditionnel":
            return self.conditionnel(verb, person)
        if tense == "subjonctif":
            return self.subjonctif(verb, person)
        raise KeyError(tense)


# --------------------------------------------------------------------------- #
# Lexicon and templates
# --------------------------------------------------------------------------- #


def _read_json(name: str) -> Any:
    with (TEMPLATE_DIR / name).open(encoding="utf-8") as handle:
        return json.load(handle)


def _number_words() -> dict[int, str]:
    units = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze",
             "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"]
    tens = {20: "vingt", 30: "trente", 40: "quarante", 50: "cinquante", 60: "soixante"}
    words: dict[int, str] = dict(enumerate(units))
    for ten, name in tens.items():
        words[ten] = name
        for unit in range(1, 10):
            words[ten + unit] = f"{name} et un" if unit == 1 else f"{name}-{units[unit]}"
    for n in range(70, 80):
        words[n] = "soixante et onze" if n == 71 else f"soixante-{words[n - 60]}"
    words[80] = "quatre-vingts"
    for n in range(81, 100):
        words[n] = f"quatre-vingt-{words[n - 80]}"
    for hundred in range(1, 10):
        base = "cent" if hundred == 1 else f"{units[hundred]} cents"
        words[hundred * 100] = base
        for rest in range(1, 100):
            head = "cent" if hundred == 1 else f"{units[hundred]} cent"
            words[hundred * 100 + rest] = f"{head} {words[rest]}"
    return words


NUMBER_WORDS = _number_words()


def _number_traps(n: int) -> list[str]:
    """Structural misspellings of a number (never a different number)."""

    word = NUMBER_WORDS[n]
    traps: list[str] = []
    if n < 100:
        tens, unit = divmod(n, 10)
        if 11 <= n <= 16:
            traps.append("dix-" + NUMBER_WORDS[n - 10])
        if 17 <= n <= 19:
            traps.append(word.replace("-", " "))
        if 20 <= n <= 69 and unit == 1:
            traps.extend([word.replace(" et un", "-un"), word.replace(" et un", " un")])
        elif 20 <= n <= 69 and unit > 1:
            base = NUMBER_WORDS[tens * 10]
            traps.extend([f"{base} et {NUMBER_WORDS[unit]}", f"{base} {NUMBER_WORDS[unit]}"])
        if n == 70:
            traps.extend(["septante", "soixante et dix"])
        if 71 <= n <= 79:
            rest = NUMBER_WORDS[n - 70]
            traps.extend(["soixante-dix-un" if n == 71 else f"soixante-dix-{rest}", "septante et un" if n == 71 else f"septante-{rest}"])
        if n == 80:
            traps.extend(["quatre-vingt", "huitante"])
        if 81 <= n <= 99:
            traps.append(word.replace("quatre-vingt-", "quatre-vingts-"))
            traps.append("nonante" + (f"-{NUMBER_WORDS[n - 90]}" if n > 90 else "") if n >= 90 else word.replace("quatre-vingt-", "quatre-vingt "))
    else:
        hundred, rest = divmod(n, 100)
        if hundred == 1:
            traps.append("un " + word)
        if rest == 0 and hundred > 1:
            traps.append(word[:-1])
        if rest and hundred > 1:
            traps.append(word.replace(" cent ", " cents ", 1))
        if rest:
            for rest_trap in _number_traps(rest)[:1]:
                traps.append(word[: len(word) - len(NUMBER_WORDS[rest])] + rest_trap)
    return [trap for trap in dict.fromkeys(traps) if trap and trap != word]


@dataclass
class Lexicon:
    pools: dict[str, list[dict[str, Any]]]
    verbs: dict[str, dict[str, Any]]
    morph: Morph

    def pool(self, name: str) -> list[dict[str, Any]]:
        if name not in self.pools:
            raise KeyError(f"unknown template pool {name!r}")
        return self.pools[name]


def _subject_entries(raw: dict[str, Any]) -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]:
    pronouns = [dict(entry, kind="person", tags=list(entry.get("tags") or []) + ["pron"]) for entry in raw["pronouns"]]
    cast = [dict(entry, p=2, n="s", kind="person", tags=list(entry.get("tags") or []) + ["cast"]) for entry in raw["cast"]]
    pairs = [dict(entry, p=5, n="p", kind="person", tags=list(entry.get("tags") or []) + ["pair"]) for entry in raw["cast_pairs"]]
    return pronouns, cast, pairs


@lru_cache(maxsize=1)
def lexicon() -> Lexicon:
    raw = _read_json("lexicon.json")
    verbs = {entry["id"]: dict(entry) for entry in raw["verbs"]}
    for entry in verbs.values():
        entry.setdefault("fr", entry["inf"])
        entry.setdefault("tags", [])
        for comp in entry.get("comps") or []:
            tags = list(comp.get("tags") or [])
            # An indefinite or partitive object turns into «de» after a
            # negation (pas de, plus de): negation frames never take one.
            if re.match(r"^(?:un|une|des|du|de la|de l'|d')\b", comp.get("fr", "")) or re.match(r"^(?:de l'|d')", comp.get("fr", "")):
                tags.append("indef")
            comp["tags"] = tags
    pronouns, cast, pairs = _subject_entries(raw)
    nouns = [dict(entry) for entry in raw["nouns"]]
    for entry in nouns:
        entry.setdefault("tags", [])
        entry.setdefault("n", "s")
    pools: dict[str, list[dict[str, Any]]] = {
        "pron": pronouns,
        "cast": cast,
        "pair": pairs,
        "subj": pronouns + cast + pairs,
        "person3": cast + pairs,
        "noun": nouns,
        "adj": [dict(entry) for entry in raw["adjectives"]],
        "verb": list(verbs.values()),
        "num": [
            {"id": f"n{n}", "fr": NUMBER_WORDS[n], "digits": str(n), "value": n, "x": _number_traps(n),
             "tags": (["small"] if n < 70 else ["big"]) + (["age"] if 18 <= n <= 69 else [])}
            for n in [*range(2, 70), *range(70, 100), *range(100, 1000, 10)]
        ],
    }
    for name, entries in (raw.get("pools") or {}).items():
        pools[name] = [dict(entry) for entry in entries]
    for entries in pools.values():
        for index, entry in enumerate(entries):
            entry.setdefault("id", f"{entry.get('fr', index)}")
            entry.setdefault("tags", [])
    # FORGE-DE: the German side of every entry (``deu``/``deu_*``), from its own file.
    if (TEMPLATE_DIR / "lexicon_de.json").exists():
        merge_german(_read_json("lexicon_de.json"), verbs=verbs, pools=pools)
    return Lexicon(pools=pools, verbs=verbs, morph=Morph(verbs))


@lru_cache(maxsize=1)
def unit_templates() -> dict[str, dict[str, Any]]:
    units: dict[str, dict[str, Any]] = {}
    for path in sorted(TEMPLATE_DIR.glob("units_*.json")):
        with path.open(encoding="utf-8") as handle:
            data = json.load(handle)
        for unit_id, spec in data.items():
            if unit_id.startswith("_"):
                continue
            units[unit_id] = spec
    return units


def template_units() -> list[str]:
    return sorted(unit_templates())


# --------------------------------------------------------------------------- #
# Filters
# --------------------------------------------------------------------------- #


def _person(entry: dict[str, Any]) -> int:
    if "p" not in entry:
        raise RenderError(f"slot {entry.get('id')} is not a subject")
    return int(entry["p"])


def _plural(entry: dict[str, Any]) -> bool:
    return entry.get("n") == "p"


def _gender(entry: dict[str, Any]) -> str:
    return "f" if entry.get("g") == "f" else "m"


def _en_person(entry: dict[str, Any]) -> str:
    if entry.get("en_p"):
        return entry["en_p"]
    return {0: "1s", 1: "2", 2: "3s", 3: "1p", 4: "2", 5: "3p"}[_person(entry)]


def _noun_plural(entry: dict[str, Any]) -> str:
    if entry.get("pl"):
        return entry["pl"]
    word = entry["fr"]
    if word.endswith(("s", "x", "z")):
        return word
    if word.endswith(("eau", "au", "eu")):
        return word + "x"
    if word.endswith("al"):
        return word[:-2] + "aux"
    head, sep, tail = word.partition(" ")
    return (head + "s" + sep + tail) if sep else word + "s"


def _en_article(noun_en: str) -> str:
    return ("an " if re.match(r"^[aeiou]", noun_en, re.IGNORECASE) and not noun_en.lower().startswith(("uni", "euro", "one")) else "a ") + noun_en


def _def(entry: dict[str, Any], plural: bool = False) -> str:
    if plural:
        return "les " + _noun_plural(entry)
    if entry.get("proper_article") is not None:
        article = entry["proper_article"]
        return (article + " " + entry["fr"]).strip()
    if starts_with_vowel(entry["fr"]):
        return "l'" + entry["fr"]
    return ("la " if _gender(entry) == "f" else "le ") + entry["fr"]


def _def_x(entry: dict[str, Any], plural: bool = False) -> list[str]:
    word = entry["fr"]
    if plural:
        return ["le " + _noun_plural(entry) if _gender(entry) == "m" else "la " + _noun_plural(entry), "les " + word]
    if starts_with_vowel(word):
        return ["le " + word if _gender(entry) == "m" else "la " + word, "la " + word if _gender(entry) == "m" else "le " + word]
    return ["le " + word if _gender(entry) == "f" else "la " + word, "les " + word]


def _indef(entry: dict[str, Any], plural: bool = False) -> str:
    if plural:
        return "des " + _noun_plural(entry)
    return ("une " if _gender(entry) == "f" else "un ") + entry["fr"]


def _indef_x(entry: dict[str, Any], plural: bool = False) -> list[str]:
    if plural:
        return [("une " if _gender(entry) == "f" else "un ") + _noun_plural(entry), "de " + _noun_plural(entry) if not starts_with_vowel(entry["fr"]) else "d'" + _noun_plural(entry)]
    return [("un " if _gender(entry) == "f" else "une ") + entry["fr"], "des " + entry["fr"]]


def _partitive(entry: dict[str, Any]) -> str:
    word = entry["fr"]
    if starts_with_vowel(word):
        return "de l'" + word
    return ("de la " if _gender(entry) == "f" else "du ") + word


def _partitive_x(entry: dict[str, Any]) -> list[str]:
    word = entry["fr"]
    if starts_with_vowel(word):
        return ["du " + word, "de la " + word if _gender(entry) == "f" else "de le " + word]
    if _gender(entry) == "f":
        return ["du " + word, "de " + word]
    return ["de le " + word, "de la " + word]


def _dem(entry: dict[str, Any], plural: bool = False) -> str:
    if plural:
        return "ces " + _noun_plural(entry)
    if _gender(entry) == "f":
        return "cette " + entry["fr"]
    return ("cet " if starts_with_vowel(entry["fr"]) else "ce ") + entry["fr"]


def _dem_x(entry: dict[str, Any], plural: bool = False) -> list[str]:
    word = entry["fr"]
    if plural:
        return ["cette " + _noun_plural(entry) if _gender(entry) == "f" else "ce " + _noun_plural(entry)]
    if _gender(entry) == "f":
        return ["ce " + word, "cet " + word if starts_with_vowel(word) else "ces " + word]
    if starts_with_vowel(word):
        return ["ce " + word, "cette " + word]
    return ["cette " + word, "cet " + word]


def _prep_de(entry: dict[str, Any], plural: bool = False) -> str:
    if plural:
        return "des " + _noun_plural(entry)
    if entry.get("proper_article") == "":
        return ("d'" if starts_with_vowel(entry["fr"]) else "de ") + entry["fr"]
    if starts_with_vowel(entry["fr"]) and entry.get("proper_article") is None:
        return "de l'" + entry["fr"]
    return ("de la " if _gender(entry) == "f" else "du ") + entry["fr"]


def _prep_de_x(entry: dict[str, Any], plural: bool = False) -> list[str]:
    word = entry["fr"]
    if plural:
        return ["de les " + _noun_plural(entry), "du " + _noun_plural(entry)]
    if starts_with_vowel(word):
        return ["du " + word, "de le " + word if _gender(entry) == "m" else "de la " + word]
    if _gender(entry) == "f":
        return ["du " + word, "de " + word]
    return ["de le " + word, "de la " + word]


def _prep_a(entry: dict[str, Any], plural: bool = False) -> str:
    if plural:
        return "aux " + _noun_plural(entry)
    if entry.get("proper_article") == "":
        return "à " + entry["fr"]
    if starts_with_vowel(entry["fr"]):
        return "à l'" + entry["fr"]
    return ("à la " if _gender(entry) == "f" else "au ") + entry["fr"]


def _prep_a_x(entry: dict[str, Any], plural: bool = False) -> list[str]:
    word = entry["fr"]
    if plural:
        return ["à les " + _noun_plural(entry), "au " + _noun_plural(entry)]
    if starts_with_vowel(word):
        return ["au " + word, "à le " + word if _gender(entry) == "m" else "à la " + word]
    if _gender(entry) == "f":
        return ["au " + word, "à le " + word]
    return ["à le " + word, "à la " + word]


_POSSESSIVES = {
    # person -> (masc/vowel, fem, plural)
    0: ("mon", "ma", "mes"),
    1: ("ton", "ta", "tes"),
    2: ("son", "sa", "ses"),
    3: ("notre", "notre", "nos"),
    4: ("votre", "votre", "vos"),
    5: ("leur", "leur", "leurs"),
}


def _owner_person(entry: dict[str, Any]) -> int:
    """#968: the person ``entry`` *stands for*, where the French says whom something is
    or who is meant (a possessive, a stressed pronoun, the English object). «on»
    conjugates like «il» (``p`` 2: «on cherche»), but the lexicon's «on» means «we»
    (``en_p`` 1p): «On cherche nos carnets», «chez nous», «with us». Read off the verb
    person, the bank wrote «On cherche ses carnets» for «We look for our notebooks»."""

    person = _person(entry)
    if person == 2 and "on" in (entry.get("tags") or ()):
        return 3
    return person


def _poss(noun: dict[str, Any], owner: dict[str, Any], plural: bool = False) -> str:
    masc, fem, many = _POSSESSIVES[_owner_person(owner)]
    if plural:
        return f"{many} {_noun_plural(noun)}"
    if _gender(noun) == "f" and not starts_with_vowel(noun["fr"]):
        return f"{fem} {noun['fr']}"
    return f"{masc} {noun['fr']}"


def _poss_x(noun: dict[str, Any], owner: dict[str, Any], plural: bool = False) -> list[str]:
    masc, fem, many = _POSSESSIVES[_owner_person(owner)]
    word = noun["fr"]
    if plural:
        return [f"{fem if _gender(noun) == 'f' else masc} {_noun_plural(noun)}", f"{many} {word}" if many != "leurs" else f"leur {_noun_plural(noun)}"]
    if _gender(noun) == "f" and starts_with_vowel(word):
        return [f"{fem} {word}", f"{many} {word}"]
    if _gender(noun) == "f":
        return [f"{masc} {word}", f"{many} {word}"]
    return [f"{fem} {word}", f"{many} {word}"]


def _adj_form(adj: dict[str, Any], gender: str, plural: bool) -> str:
    key = ("fp" if gender == "f" else "mp") if plural else ("f" if gender == "f" else "m")
    if key == "m":
        return adj["m"]
    if key in adj:
        return adj[key]
    base = adj["m"]
    if key == "f":
        return base if base.endswith("e") else base + "e"
    if key == "mp":
        return base if base.endswith(("s", "x")) else base + "s"
    return _adj_form(adj, "f", False) + "s"


def _neg_word(word: Any) -> str:
    if isinstance(word, dict):
        word = word.get("fr", "pas")
    word = str(word or "pas")
    return "" if word == "_" else word


def _en_poss(owner: dict[str, Any]) -> str:
    if owner.get("en_poss"):
        return owner["en_poss"]
    person = _en_person(owner)
    if person == "3s":
        return "her" if _gender(owner) == "f" else "his"
    return {"1s": "my", "2": "your", "1p": "our", "3p": "their"}[person]


def _en_obj(entry: dict[str, Any]) -> str:
    if entry.get("en_obj"):
        return entry["en_obj"]
    person = _owner_person(entry)
    if person == 2:
        return "her" if _gender(entry) == "f" else "him"
    return {0: "me", 1: "you", 3: "us", 4: "you", 5: "them"}[person]


_TONIC = {0: "moi", 1: "toi", 3: "nous", 4: "vous"}


def _tonic(entry: dict[str, Any]) -> str:
    person = _owner_person(entry)
    if person in _TONIC:
        return _TONIC[person]
    if person == 2:
        return "elle" if _gender(entry) == "f" else "lui"
    return "elles" if _gender(entry) == "f" else "eux"


class Filters(GermanFilters):
    """The template filters, bound to one lexicon."""

    def __init__(self, lex: Lexicon) -> None:
        self.lex = lex
        self.morph = lex.morph

    # -- verbs ----------------------------------------------------------------
    def _verb(self, ref: Any) -> dict[str, Any]:
        if isinstance(ref, dict):
            if "inf" in ref:
                return ref
            if ref.get("verb"):
                return self.lex.verbs[ref["verb"]]
            raise RenderError("slot is not a verb")
        try:
            return self.lex.verbs[str(ref)]
        except KeyError as exc:
            raise RenderError(f"unknown verb {ref}") from exc

    def conj(self, subject: dict[str, Any], verb: Any, tense: str = "present") -> str:
        """The finite verb chunk after the subject (reflexive included, no subject)."""

        entry = self._verb(verb)
        person = _person(subject)
        if tense in {"pc", "pc_avoir", "pc_etre", "pc_noagree"}:
            aux_key = {"pc_avoir": "avoir", "pc_etre": "être"}.get(tense, self.morph.aux(entry))
            aux = self.morph.present(aux_key, person)
            agree = aux_key == "être" and tense != "pc_noagree"
            pp = self.morph.participle(entry, _gender(subject), _plural(subject), agree=agree)
            chunk = f"{aux} {pp}"
        else:
            chunk = self.morph.form(entry, tense, person)
        if entry.get("pron"):
            chunk = elide(_REFLEXIVE[person], chunk)
        return chunk

    def v(self, subject: dict[str, Any], verb: Any, tense: str = "present") -> str:
        return self.conj(subject, verb, tense)

    def v_x(self, subject: dict[str, Any], verb: Any, tense: str = "present") -> list[str]:
        right = self.conj(subject, verb, tense)
        traps: list[str] = []
        person = _person(subject)
        entry = self._verb(verb)
        if tense == "present":
            for extra in (entry.get("pres_x") or {}).get(str(person), []):
                traps.append(elide(_REFLEXIVE[person], extra) if entry.get("pron") else extra)
        for other in _TRAP_PERSONS[person]:
            fake = dict(subject, p=other, n="p" if other >= 3 else "s")
            candidate = self.conj(fake, entry, tense)
            if normalize(candidate) != normalize(right):
                traps.append(candidate)
        if entry.get("pron"):
            wrong_reflexive = _REFLEXIVE[(person + 2) % 6] if _REFLEXIVE[(person + 2) % 6] != _REFLEXIVE[person] else "se"
            if wrong_reflexive == _REFLEXIVE[person]:
                wrong_reflexive = "me"
            bare = self.conj(dict(subject), dict(entry, pron=False), tense)
            traps.append(elide(wrong_reflexive, bare))
        return traps

    def sv(self, subject: dict[str, Any], verb: Any, tense: str = "present") -> str:
        """Subject + verb with elision: j'aime, je me lève, Marin arrive."""

        return elide(subject["fr"], self.conj(subject, verb, tense)) if subject["fr"].lower() == "je" else f"{subject['fr']} {self.conj(subject, verb, tense)}"

    def sv_x(self, subject: dict[str, Any], verb: Any, tense: str = "present") -> list[str]:
        traps = [
            elide(subject["fr"], chunk) if subject["fr"].lower() == "je" else f"{subject['fr']} {chunk}"
            for chunk in self.v_x(subject, verb, tense)
        ]
        right = self.conj(subject, verb, tense)
        if subject["fr"].lower() == "je" and starts_with_vowel(right):
            traps.append(f"je {right}")
        return traps

    def sv_etre(self, subject: dict[str, Any], verb: Any, tense: str = "present") -> list[str]:
        """Trap: the chunk with être (for avoir-uses such as age)."""

        forms = self.conj(subject, "être", tense)
        return [elide(subject["fr"], forms) if subject["fr"].lower() == "je" else f"{subject['fr']} {forms}"]

    def neg(self, subject: dict[str, Any], verb: Any, tense: str = "present", word: str = "pas") -> str:
        """ne + verb + pas (after the subject): «ne parle pas», «n'aime pas», «ne me lève pas».

        ``word`` is pas / plus / jamais / rien / personne (or a slot holding one);
        ``_`` means none at all (Personne ne vient).
        """

        word = _neg_word(word)
        entry = self._verb(verb)
        person = _person(subject)
        if tense in {"pc", "pc_avoir", "pc_etre"}:
            aux_key = {"pc_avoir": "avoir", "pc_etre": "être"}.get(tense, self.morph.aux(entry))
            aux = self.morph.present(aux_key, person)
            pp = self.morph.participle(entry, _gender(subject), _plural(subject), agree=aux_key == "être")
            head = elide(_REFLEXIVE[person], aux) if entry.get("pron") else aux
            if word == "personne":
                return f"{elide('ne', head)} {pp} personne"
            return re.sub(r"\s+", " ", f"{elide('ne', head)} {word} {pp}")
        form = self.morph.form(entry, tense, person)
        head = elide(_REFLEXIVE[person], form) if entry.get("pron") else form
        return f"{elide('ne', head)} {word}".strip()

    def neg_x(self, subject: dict[str, Any], verb: Any, tense: str = "present", word: str = "pas") -> list[str]:
        word = _neg_word(word)
        entry = self._verb(verb)
        person = _person(subject)
        if tense in {"pc", "pc_avoir", "pc_etre"}:
            aux_key = {"pc_avoir": "avoir", "pc_etre": "être"}.get(tense, self.morph.aux(entry))
            aux = self.morph.present(aux_key, person)
            pp = self.morph.participle(entry, _gender(subject), _plural(subject), agree=aux_key == "être")
            head = elide(_REFLEXIVE[person], aux) if entry.get("pron") else aux
            if word == "personne":
                return [f"{elide('ne', head)} personne {pp}", f"{elide('ne', head)} pas {pp} personne", f"{head} {pp} personne"]
            if not word:
                return [f"{head} {pp}", f"{elide('ne', head)} pas {pp}"]
            traps = [f"{elide('ne', head)} {pp} {word}", f"ne {word} {head} {pp}"]
            if starts_with_vowel(head):
                traps.append(f"ne {head} {word} {pp}")
            if word != "pas":
                traps.insert(0, f"{elide('ne', head)} pas {word} {pp}")
            return traps
        form = self.morph.form(entry, tense, person)
        head = elide(_REFLEXIVE[person], form) if entry.get("pron") else form
        if not word:
            return [head, f"{elide('ne', head)} pas"]
        traps = [f"ne {word} {head}", f"{head} {word}"]
        if starts_with_vowel(head):
            traps.insert(0, f"ne {head} {word}")
        if word != "pas":
            traps.insert(0, f"{elide('ne', head)} pas {word}")
        return traps

    def inf(self, verb: Any) -> str:
        entry = self._verb(verb)
        if entry.get("pron"):
            return elide("se", entry["inf"])
        return entry["inf"]

    def inf_refl(self, verb: Any, subject: dict[str, Any]) -> str:
        """An infinitive whose reflexive pronoun follows the subject (je vais me lever)."""

        entry = self._verb(verb)
        if entry.get("pron"):
            return elide(_REFLEXIVE[_person(subject)], entry["inf"])
        return entry["inf"]

    def pp(self, verb: Any, agree_with: dict[str, Any] | None = None) -> str:
        entry = self._verb(verb)
        if agree_with is None:
            return entry["pp"]
        return self.morph.participle(entry, _gender(agree_with), _plural(agree_with), agree=True)

    def pp_x(self, verb: Any, agree_with: dict[str, Any] | None = None) -> list[str]:
        entry = self._verb(verb)
        traps = list(entry.get("pp_x") or [])
        traps.append(entry["inf"])
        if agree_with is not None:
            traps.insert(0, entry["pp"])
        return traps

    def fut_x(self, subject: dict[str, Any], verb: Any) -> list[str]:
        entry = self._verb(verb)
        person = _person(subject)
        traps = [self.morph.conditionnel(entry, person)]
        stem_trap = entry.get("fut_x")
        if stem_trap:
            traps.insert(0, stem_trap + _FUTUR[person])
        for other in _TRAP_PERSONS[person][:1]:
            traps.append(self.morph.futur(entry, other))
        prefix = "" if not entry.get("pron") else _REFLEXIVE[person] + " "
        return [elide(prefix.strip(), trap) if prefix else trap for trap in traps]

    def sfut_x(self, subject: dict[str, Any], verb: Any) -> list[str]:
        return [elide(subject["fr"], trap) if subject["fr"].lower() == "je" else f"{subject['fr']} {trap}" for trap in self.fut_x(subject, verb)]

    def imp_x(self, subject: dict[str, Any], verb: Any) -> list[str]:
        entry = self._verb(verb)
        person = _person(subject)
        traps: list[str] = []
        for other in _TRAP_PERSONS[person]:
            candidate = self.morph.imparfait(entry, other)
            if normalize(candidate) != normalize(self.morph.imparfait(entry, person)):
                traps.append(candidate)
        if entry.get("imp_x"):
            traps.insert(0, entry["imp_x"] + _IMPARFAIT[person])
        return traps

    def simp_x(self, subject: dict[str, Any], verb: Any) -> list[str]:
        return [elide(subject["fr"], trap) if subject["fr"].lower() == "je" else f"{subject['fr']} {trap}" for trap in self.imp_x(subject, verb)]

    def imperative(self, verb: Any, person: str = "2s") -> str:
        entry = self._verb(verb)
        if person == "2p":
            return self.morph.present(entry, 4)
        if person == "1p":
            return self.morph.present(entry, 3)
        if entry.get("imp2"):
            return entry["imp2"]
        form = self.morph.present(entry, 1)
        if entry["inf"].endswith("er") and form.endswith("es"):
            return form[:-1]
        return form

    def imperative_x(self, verb: Any, person: str = "2s") -> list[str]:
        entry = self._verb(verb)
        right = self.imperative(entry, person)
        traps = []
        if person == "2s":
            tu_form = self.morph.present(entry, 1)
            if tu_form != right:
                traps.append(tu_form)
            elif right.endswith("s"):
                traps.append(right[:-1])
            traps.append("tu " + tu_form)
        else:
            traps.append(("vous " if person == "2p" else "nous ") + right)
            traps.append(entry["inf"])
        return [trap for trap in traps if normalize(trap) != normalize(right)]

    # -- English --------------------------------------------------------------
    def _en_forms(self, verb: Any) -> list[str]:
        entry = self._verb(verb)
        forms = entry.get("en")
        if not forms:
            raise RenderError(f"verb {entry['inf']} has no English")
        return forms

    def en_sv(self, subject: dict[str, Any], verb: Any, tense: str = "present") -> str:
        who = subject.get("en") or subject["fr"]
        return f"{who} {self.en_v(subject, verb, tense)}"

    def en_v(self, subject: dict[str, Any], verb: Any, tense: str = "present") -> str:
        if isinstance(tense, dict):
            tense = tense.get("en_mode") or "present"
        entry = self._verb(verb)
        person = _en_person(subject)
        third = person == "3s"
        be_now, be_past = _ENGLISH_BE[person]
        if entry["inf"] == "être" and tense in {"present", "neg", "q", "pc", "imparfait", "imp", "used"}:
            if tense == "present":
                return be_now
            if tense == "neg":
                return f"{be_now} not"
            if tense == "q":
                return be_now
            return be_past
        base, s3, past, pp, ing = self._en_forms(entry)
        have = "has" if third else "have"
        do = "does" if third else "do"
        if tense == "present":
            return s3 if third else base
        if tense == "neg":
            return f"{do} not {base}"
        if tense == "q":
            return base  # the frame writes «Do you …?» itself
        if tense == "pc":
            return past
        if tense == "pc_neg":
            return f"did not {base}"
        if tense in {"imparfait", "prog_past"}:
            return f"{be_past} {ing}"
        if tense == "used":
            return f"used to {base}"
        if tense == "futur":
            return f"will {base}"
        if tense == "futur_neg":
            return f"will not {base}"
        if tense == "near":
            return f"{be_now} going to {base}"
        if tense == "near_neg":
            return f"{be_now} not going to {base}"
        if tense == "perfect_prog":
            return f"{have} been {ing}"
        if tense == "cond":
            return f"would {base}"
        if tense == "recent":
            return f"{have} just {pp}"
        if tense == "prog":
            return f"{be_now} {ing}"
        if tense == "perfect":
            return f"{have} {pp}"
        if tense == "can":
            return f"can {base}"
        if tense == "cannot":
            return f"cannot {base}"
        if tense == "want":
            return f"{'wants' if third else 'want'} to {base}"
        if tense == "must":
            return f"{'has' if third else 'have'} to {base}"
        if tense == "should":
            return f"should {base}"
        if tense == "base":
            return base
        if tense == "ing":
            return ing
        if tense == "past_participle":
            return pp
        if tense == "never":
            return f"never {s3 if third else base}"
        if tense == "no_longer":
            return f"{do} not {base} anymore"
        raise RenderError(f"unknown English tense {tense}")

    def en_svc(self, subject: dict[str, Any], verb: Any, comp: Any, tense: str = "present") -> str:
        """Subject + verb + complement in English; a complement may bring its own verb («go cycling»)."""

        who = subject.get("en") or subject["fr"]
        return f"{who} {self.en_vc(subject, verb, comp, tense)}"

    def en_vc(self, subject: dict[str, Any], verb: Any, comp: Any, tense: str = "present") -> str:
        entry = self._verb(verb)
        if isinstance(comp, dict) and comp.get("en_forms"):
            entry = {"inf": "_", "en": comp["en_forms"]}
        obj = ""
        if isinstance(comp, dict):
            obj = comp.get("en_obj") if comp.get("en_obj") is not None else comp.get("en", "")
        mode = tense.get("en_mode") if isinstance(tense, dict) else tense
        if mode == "no_longer":
            return f"{self.en_v(subject, entry, 'neg')} {obj} anymore".replace("  ", " ").strip()
        return f"{self.en_v(subject, entry, tense)} {obj}".strip()

    def en_do(self, subject: dict[str, Any]) -> str:
        return "does" if _en_person(subject) == "3s" else "do"

    def en_be(self, subject: dict[str, Any], tense: str = "present") -> str:
        now, past = _ENGLISH_BE[_en_person(subject)]
        return past if tense == "past" else now

    def en_have(self, subject: dict[str, Any]) -> str:
        return "has" if _en_person(subject) == "3s" else "have"

    def en_poss(self, owner: dict[str, Any]) -> str:
        return _en_poss(owner)

    def en_obj(self, entry: dict[str, Any]) -> str:
        return _en_obj(entry)

    def en_it(self, noun: dict[str, Any]) -> str:
        if noun.get("kind") == "person":
            return "her" if _gender(noun) == "f" else "him"
        return "them" if _plural(noun) else "it"

    # -- nouns ----------------------------------------------------------------
    def def_(self, noun: dict[str, Any], number: str = "s") -> str:
        return _def(noun, number == "p")

    def def_x(self, noun: dict[str, Any], number: str = "s") -> list[str]:
        return _def_x(noun, number == "p")

    def indef(self, noun: dict[str, Any], number: str = "s") -> str:
        return _indef(noun, number == "p")

    def indef_x(self, noun: dict[str, Any], number: str = "s") -> list[str]:
        return _indef_x(noun, number == "p")

    def part(self, noun: dict[str, Any]) -> str:
        return _partitive(noun)

    def part_x(self, noun: dict[str, Any]) -> list[str]:
        return _partitive_x(noun)

    def dem(self, noun: dict[str, Any], number: str = "s") -> str:
        return _dem(noun, number == "p")

    def dem_x(self, noun: dict[str, Any], number: str = "s") -> list[str]:
        return _dem_x(noun, number == "p")

    def a(self, noun: dict[str, Any], number: str = "s") -> str:
        return _prep_a(noun, number == "p" or _plural(noun))

    def a_x(self, noun: dict[str, Any], number: str = "s") -> list[str]:
        return _prep_a_x(noun, number == "p" or _plural(noun))

    def de(self, noun: dict[str, Any], number: str = "s") -> str:
        return _prep_de(noun, number == "p" or _plural(noun))

    def de_x(self, noun: dict[str, Any], number: str = "s") -> list[str]:
        return _prep_de_x(noun, number == "p" or _plural(noun))

    def q(self, noun: dict[str, Any], number: str | None = None) -> str:
        """After a quantity or a negation: de/d' + noun (plural when countable)."""

        tags = noun.get("tags", [])
        word = _noun_plural(noun) if "count" in tags and "mass" not in tags and number != "s" else noun["fr"]
        return ("d'" if starts_with_vowel(word) else "de ") + word

    def q_x(self, noun: dict[str, Any]) -> list[str]:
        count = "count" in noun.get("tags", []) and "mass" not in noun.get("tags", [])
        word = _noun_plural(noun) if count else noun["fr"]
        if count:
            return ["des " + word, "de les " + word]
        return [_partitive(noun), "de " + word if starts_with_vowel(word) else ("de la " + word if _gender(noun) == "m" else "du " + word)]

    def pl(self, noun: dict[str, Any]) -> str:
        return _noun_plural(noun)

    def poss(self, noun: dict[str, Any], owner: dict[str, Any], number: str = "s") -> str:
        return _poss(noun, owner, number == "p")

    def poss_x(self, noun: dict[str, Any], owner: dict[str, Any], number: str = "s") -> list[str]:
        return _poss_x(noun, owner, number == "p")

    def cod(self, noun: dict[str, Any]) -> str:
        """The direct-object pronoun standing for the noun (before a consonant)."""

        if _plural(noun):
            return "les"
        return "la" if _gender(noun) == "f" else "le"

    def en_(self, noun: dict[str, Any], mode: str = "bare") -> str:
        word = noun.get("en") or noun["fr"]
        if mode == "the":
            return word if noun.get("en_proper") else f"the {word}"
        if mode == "a":
            return _en_article(word)
        if mode == "pl":
            return noun.get("en_pl") or (word + "s")
        if mode == "the_pl":
            return "the " + (noun.get("en_pl") or (word + "s"))
        if mode == "some":
            return f"some {word}"
        if mode == "any":
            return f"any {word}"
        if mode == "q":
            tags = noun.get("tags", [])
            return (noun.get("en_pl") or (word + "s")) if "count" in tags and "mass" not in tags else word
        if mode == "this":
            return f"this {word}"
        if mode == "these":
            return "these " + (noun.get("en_pl") or (word + "s"))
        return word

    # -- adjectives -----------------------------------------------------------
    def agree(self, adj: dict[str, Any], head: dict[str, Any], number: str | None = None) -> str:
        plural = _plural(head) if number is None else number == "p"
        return _adj_form(adj, _gender(head), plural)

    def agree_x(self, adj: dict[str, Any], head: dict[str, Any], number: str | None = None) -> list[str]:
        plural = _plural(head) if number is None else number == "p"
        right = _adj_form(adj, _gender(head), plural)
        order = [("m", False), ("f", False), ("m", True), ("f", True)]
        preferred = [
            ("m" if _gender(head) == "f" else "f", plural),
            (_gender(head), not plural),
        ] + order
        traps: list[str] = []
        for gender, many in preferred:
            candidate = _adj_form(adj, gender, many)
            if normalize(candidate) != normalize(right) and candidate not in traps:
                traps.append(candidate)
        return traps

    def agree_pre(self, adj: dict[str, Any], head: dict[str, Any], number: str | None = None) -> str:
        """Before the noun: bel / nouvel / vieil in front of a masculine vowel."""

        plural = _plural(head) if number is None else number == "p"
        if not plural and _gender(head) == "m" and adj.get("m_v") and starts_with_vowel(head.get("fr", "")):
            return adj["m_v"]
        return _adj_form(adj, _gender(head), plural)

    def agree_pre_x(self, adj: dict[str, Any], head: dict[str, Any], number: str | None = None) -> list[str]:
        right = self.agree_pre(adj, head, number)
        plural = _plural(head) if number is None else number == "p"
        traps = []
        if adj.get("m_v") and right == adj["m_v"]:
            traps.extend([adj["m"], _adj_form(adj, "f", False)])
        traps.extend(self.agree_x(adj, head, number))
        return [trap for trap in dict.fromkeys(traps) if normalize(trap) != normalize(right)] or [_adj_form(adj, "f" if _gender(head) == "m" else "m", plural)]

    def en_comp(self, adj: dict[str, Any]) -> str:
        return adj.get("en_comp") or f"more {adj.get('en')}"

    def en_sup(self, adj: dict[str, Any]) -> str:
        return adj.get("en_sup") or f"the most {adj.get('en')}"

    def gn(self, entry: dict[str, Any], head: dict[str, Any]) -> str:
        """A variant chosen by the head's gender/number (keys m, f, mp, fp; fr fallback)."""

        key = ("fp" if _gender(head) == "f" else "mp") if _plural(head) else ("f" if _gender(head) == "f" else "m")
        for candidate in (key, key[0], "m", "fr"):
            if entry.get(candidate):
                return entry[candidate]
        raise RenderError("no gendered variant")

    # -- people ---------------------------------------------------------------
    def tonic(self, entry: dict[str, Any]) -> str:
        return _tonic(entry)

    def ilelle(self, entry: dict[str, Any]) -> str:
        if _plural(entry):
            return "elles" if _gender(entry) == "f" else "ils"
        return "elle" if _gender(entry) == "f" else "il"

    def ilelle_cap(self, entry: dict[str, Any]) -> str:
        """«Il» / «Elle» opening a second sentence («Gus demande l'âge de Lila. Elle a …»)."""

        return capitalize_first(self.ilelle(entry))

    def after(self, entry: dict[str, Any], word: str) -> str:
        """``word`` + the slot's French with elision: «qu'il», «que je», «s'il»."""

        return elide(word, entry["fr"])

    # -- clause builders ------------------------------------------------------
    def _subject_join(self, subject: dict[str, Any], chunk: str) -> str:
        if subject["fr"].lower() == "je":
            return elide("je", chunk)
        return f"{subject['fr']} {chunk}"

    def after_sv(self, subject: dict[str, Any], word: str, verb: Any, tense: str = "present") -> str:
        """``word`` + subject + verb with every elision: «parce qu'il aime», «parce que j'aime»."""

        return elide(word, self.sv(subject, verb, tense))

    def estceque(self, subject: dict[str, Any]) -> str:
        return elide("est-ce que", subject["fr"])

    def estceque_x(self, subject: dict[str, Any]) -> list[str]:
        traps = [f"est-ce qui {subject['fr']}"]
        if starts_with_vowel(subject["fr"]):
            traps.insert(0, f"est-ce que {subject['fr']}")
        else:
            traps.append(f"qu'est-ce que {subject['fr']}")
        return traps

    def inv(self, subject: dict[str, Any], verb: Any) -> str:
        form = self.morph.present(self._verb(verb), _person(subject))
        pronoun = subject["fr"]
        if _person(subject) == 2 and form[-1:] in {"e", "a"}:
            return f"{form}-t-{pronoun}"
        return f"{form}-{pronoun}"

    def inv_x(self, subject: dict[str, Any], verb: Any) -> list[str]:
        form = self.morph.present(self._verb(verb), _person(subject))
        pronoun = subject["fr"]
        traps = []
        if _person(subject) == 2 and form[-1:] in {"e", "a"}:
            traps.append(f"{form}-{pronoun}")
        traps.append(f"{pronoun} {form}-{pronoun}")
        traps.append(f"{form} {pronoun}")
        return traps

    def _cod(self, noun: dict[str, Any], number: str | None = None) -> str:
        plural = _plural(noun) if number is None else number == "p"
        if plural:
            return "les"
        return "la" if _gender(noun) == "f" else "le"

    def sv_cod(self, subject: dict[str, Any], verb: Any, noun: dict[str, Any], tense: str = "present") -> str:
        """Subject + direct-object pronoun + verb: «je la regarde», «je l'aime», «je l'ai achetée»."""

        entry = self._verb(verb)
        cod = self._cod(noun)
        person = _person(subject)
        if tense == "pc":
            aux = self.morph.present("avoir", person)
            pp = self.morph.participle(entry, _gender(noun), _plural(noun), agree=True)
            return self._subject_join(subject, f"{elide(cod, aux)} {pp}")
        return self._subject_join(subject, elide(cod, self.morph.present(entry, person)))

    def sv_cod_x(self, subject: dict[str, Any], verb: Any, noun: dict[str, Any], tense: str = "present") -> list[str]:
        entry = self._verb(verb)
        cod = self._cod(noun)
        person = _person(subject)
        if tense == "pc":
            aux = self.morph.present("avoir", person)
            agreed = self.morph.participle(entry, _gender(noun), _plural(noun), agree=True)
            traps = [
                self._subject_join(subject, f"{aux} {elide(cod, agreed)}"),
                self._subject_join(subject, f"{aux} {agreed} {cod}"),
            ]
            if agreed != entry["pp"]:
                traps.append(self._subject_join(subject, f"{elide(cod, aux)} {entry['pp']}"))
            return traps
        form = self.morph.present(entry, person)
        traps = [self._subject_join(subject, f"{form} {cod}"), self._subject_join(subject, f"lui {form}" if cod != "les" else f"leur {form}")]
        if cod in {"le", "la"}:
            other = "la" if cod == "le" else "le"
            traps.append(self._subject_join(subject, elide(other, form)))
        if starts_with_vowel(form):
            traps.insert(0, f"{subject['fr']} {cod} {form}")
        return traps

    def sv_coi(self, subject: dict[str, Any], verb: Any, target: dict[str, Any], number: str | None = None) -> str:
        plural = _plural(target) if number is None else number == "p"
        pronoun = "leur" if plural else "lui"
        return self._subject_join(subject, f"{pronoun} {self.morph.present(self._verb(verb), _person(subject))}")

    def sv_coi_x(self, subject: dict[str, Any], verb: Any, target: dict[str, Any], number: str | None = None) -> list[str]:
        plural = _plural(target) if number is None else number == "p"
        form = self.morph.present(self._verb(verb), _person(subject))
        if plural:
            return [self._subject_join(subject, f"leurs {form}"), self._subject_join(subject, f"les {form}"), self._subject_join(subject, f"{form} leur")]
        cod = "la" if _gender(target) == "f" else "le"
        return [self._subject_join(subject, elide(cod, form)), self._subject_join(subject, f"{form} lui"), self._subject_join(subject, f"leur {form}")]

    def sv_y(self, subject: dict[str, Any], verb: Any) -> str:
        return self._subject_join(subject, f"y {self.morph.present(self._verb(verb), _person(subject))}")

    def sv_y_x(self, subject: dict[str, Any], verb: Any) -> list[str]:
        form = self.morph.present(self._verb(verb), _person(subject))
        traps = [self._subject_join(subject, f"{form} y"), self._subject_join(subject, f"en {form}")]
        if subject["fr"].lower() == "je":
            traps.append(f"je y {form}")
        return traps

    def sv_en(self, subject: dict[str, Any], verb: Any) -> str:
        return self._subject_join(subject, f"en {self.morph.present(self._verb(verb), _person(subject))}")

    def de_inf(self, verb: Any, subject: dict[str, Any] | None = None) -> str:
        return elide("de", self.inf_refl(verb, subject) if subject else self.inf(verb))

    def de_conj(self, verb: Any, subject: dict[str, Any]) -> str:
        return f"de {self.conj(subject, verb)}"

    def cod_inf(self, noun: dict[str, Any], verb: Any) -> str:
        return elide(self._cod(noun), self.inf(verb))

    def imp_cod(self, verb: Any, noun: dict[str, Any], person: str = "2s") -> str:
        return f"{self.imperative(verb, person)}-{self._cod(noun)}"

    def imp_cod_x(self, verb: Any, noun: dict[str, Any], person: str = "2s") -> list[str]:
        form = self.imperative(verb, person)
        cod = self._cod(noun)
        return [f"{elide(cod, form)}", f"{form} {cod}"]

    def neg_imp(self, verb: Any, noun: dict[str, Any], person: str = "2s") -> str:
        return f"ne {elide(self._cod(noun), self.imperative(verb, person))} pas"

    def neg_imp_x(self, verb: Any, noun: dict[str, Any], person: str = "2s") -> list[str]:
        form = self.imperative(verb, person)
        cod = self._cod(noun)
        return [f"ne {form} pas {cod}", f"ne {form}-{cod} pas"]

    # -- determiners and pronouns --------------------------------------------
    def art_def(self, entry: dict[str, Any]) -> str:
        if _plural(entry):
            return "les"
        return "la" if _gender(entry) == "f" else "le"

    def art_def_x(self, entry: dict[str, Any]) -> list[str]:
        right = self.art_def(entry)
        return [item for item in ("le", "la", "les") if item != right]

    def art_indef(self, noun: dict[str, Any]) -> str:
        return "une" if _gender(noun) == "f" else "un"

    def quel(self, noun: dict[str, Any], number: str = "s") -> str:
        forms = {("m", False): "quel", ("f", False): "quelle", ("m", True): "quels", ("f", True): "quelles"}
        return forms[(_gender(noun), number == "p")]

    def quel_x(self, noun: dict[str, Any], number: str = "s") -> list[str]:
        right = self.quel(noun, number)
        return [form for form in ("quel", "quelle", "quels", "quelles") if form != right][:2]

    def with_prep(self, entry: dict[str, Any], prep: Any) -> str:
        word = prep.get("fr") if isinstance(prep, dict) else str(prep)
        return elide(str(word), _tonic(entry))

    def with_prep_x(self, entry: dict[str, Any], prep: Any) -> list[str]:
        word = prep.get("fr") if isinstance(prep, dict) else str(prep)
        return [f"{word} {trap}" for trap in self.tonic_x(entry)]

    def de_tonic(self, entry: dict[str, Any]) -> str:
        """«de» + the stressed pronoun, elided: «à côté d'elle», «près de moi»."""

        return elide("de", _tonic(entry))

    def de_tonic_x(self, entry: dict[str, Any]) -> list[str]:
        return [elide("de", trap) for trap in self.tonic_x(entry)]

    def en_qty(self, qty: dict[str, Any], noun: dict[str, Any]) -> str:
        """«too much» / «too many»: the quantity's English for a mass or a count noun."""

        tags = noun.get("tags", [])
        count = "count" in tags and "mass" not in tags
        return str((qty.get("en_count") if count else None) or qty.get("en") or "")

    def en_all(self, noun: dict[str, Any]) -> str:
        """«tout le projet» is the whole project; «toute la limonade» all the lemonade."""

        word = noun.get("en") or noun["fr"]
        tags = noun.get("tags", [])
        return f"the whole {word}" if "count" in tags and "mass" not in tags else f"all the {word}"

    def tonic_x(self, entry: dict[str, Any]) -> list[str]:
        person = _owner_person(entry)
        if person == 0:
            return ["je", "me"]
        if person == 1:
            return ["tu", "te"]
        if person == 2:
            return ["la", "il"] if _gender(entry) == "f" else ["il", "le"]
        if person == 5:
            return ["les", "ils"] if _gender(entry) == "f" else ["ils", "les"]
        raise RenderError("no tonic trap for nous/vous")

    def tout(self, noun: dict[str, Any], number: str = "s") -> str:
        if number == "p":
            return ("toutes les " if _gender(noun) == "f" else "tous les ") + _noun_plural(noun)
        if starts_with_vowel(noun["fr"]):
            return ("toute l'" if _gender(noun) == "f" else "tout l'") + noun["fr"]
        return ("toute la " if _gender(noun) == "f" else "tout le ") + noun["fr"]

    def tout_x(self, noun: dict[str, Any], number: str = "s") -> list[str]:
        word = noun["fr"]
        if number == "p":
            plural = _noun_plural(noun)
            return [f"tout les {plural}", f"toutes les {plural}"] if _gender(noun) == "m" else [f"tous les {plural}", f"toute les {plural}"]
        if starts_with_vowel(word):
            return [f"toute l'{word}", f"tous l'{word}"] if _gender(noun) == "m" else [f"tout l'{word}", f"toutes l'{word}"]
        return [f"toute le {word}", f"tous le {word}"] if _gender(noun) == "m" else [f"tout la {word}", f"toutes la {word}"]

    def tous(self, entry: dict[str, Any]) -> str:
        return "toutes" if _gender(entry) == "f" else "tous"

    def tous_x(self, entry: dict[str, Any]) -> list[str]:
        return ["tous", "tout"] if _gender(entry) == "f" else ["tout", "toutes"]

    def celui(self, noun: dict[str, Any], number: str = "s") -> str:
        forms = {("m", False): "celui", ("f", False): "celle", ("m", True): "ceux", ("f", True): "celles"}
        return forms[(_gender(noun), number == "p")]

    def celui_x(self, noun: dict[str, Any], number: str = "s") -> list[str]:
        right = self.celui(noun, number)
        order = {"celui": ["celle", "ceux"], "celle": ["celui", "celles"], "ceux": ["celles", "celui"], "celles": ["ceux", "celle"]}
        return order[right]

    def meilleur(self, noun: dict[str, Any], number: str = "s") -> str:
        return "meilleur" + ("e" if _gender(noun) == "f" else "") + ("s" if number == "p" else "")

    def meilleur_x(self, noun: dict[str, Any], number: str = "s") -> list[str]:
        bon = "bonne" if _gender(noun) == "f" else "bon"
        return ["mieux", f"plus {bon}{'s' if number == 'p' else ''}"]

    def bon(self, noun: dict[str, Any]) -> str:
        return "bonne" if _gender(noun) == "f" else "bon"

    def un_gn(self, job: dict[str, Any], head: dict[str, Any]) -> str:
        form = job.get("f") if _gender(head) == "f" else job.get("m")
        return ("une " if _gender(head) == "f" else "un ") + str(form)

    # -- more English ---------------------------------------------------------
    def en_pron(self, entry: dict[str, Any]) -> str:
        if _plural(entry):
            return "they"
        return "she" if _gender(entry) == "f" else "he"

    def en_job(self, job: dict[str, Any], head: dict[str, Any]) -> str:
        word = job.get("en_f") if _gender(head) == "f" and job.get("en_f") else job.get("en")
        return _en_article(str(word))

    def en_with(self, prep: dict[str, Any], person: dict[str, Any]) -> str:
        return str(prep.get("en") or "").format(poss=_en_poss(person), obj=_en_obj(person))

    def en_aadj(self, noun: dict[str, Any], adj: dict[str, Any]) -> str:
        return _en_article(f"{adj.get('en')} {noun.get('en')}")

    def en_cmp(self, adj: dict[str, Any], cmp: dict[str, Any]) -> str:
        kind = cmp.get("id") if isinstance(cmp, dict) else str(cmp)
        if kind == "moins":
            return f"less {adj.get('en')} than"
        if kind == "aussi":
            return f"as {adj.get('en')} as"
        return f"{self.en_comp(adj)} than"

    def en_imp(self, verb: Any, comp: Any = None) -> str:
        you = {"p": 1, "en_p": "2", "fr": "tu"}
        return self.en_vc(you, verb, comp or {}, "present")

    def en_imp_it(self, verb: Any, noun: dict[str, Any]) -> str:
        you = {"p": 1, "en_p": "2", "fr": "tu"}
        return f"{self.en_v(you, verb, 'present')} {self.en_it(noun)}"

    def en_v3(self, verb: Any, comp: Any = None, tense: str = "present") -> str:
        third = {"p": 2, "en_p": "3s", "fr": "il"}
        return self.en_vc(third, verb, comp or {}, tense)

    # -- misc -----------------------------------------------------------------
    def cap(self, entry: dict[str, Any], key: str = "fr") -> str:
        return capitalize_first(str(entry.get(key) or ""))

    def x(self, entry: dict[str, Any], key: str = "x") -> list[str]:
        value = entry.get(key)
        if isinstance(value, list):
            return list(value)
        if value:
            return [str(value)]
        raise RenderError(f"slot has no traps under {key}")


_FILTER_ALIASES = {"def": "def_", "en": "en_"}


# --------------------------------------------------------------------------- #
# Rendering
# --------------------------------------------------------------------------- #

#: Subjects whose English names no one French person (#295): «I» and «we» only
#: matter for the agreement of a participle or adjective, «you» and «they» for the
#: person itself.
_UNDERSPECIFIED_SUBJECTS = frozenset({"I", "we", "you", "they"})

#: #1029: the learner's ``address_preference`` → the gender their «je» / «tu» agrees
#: in. «neutral» (the default: no gender given) has none.
SPEAKER_GENDERS = {"masculine": "m", "feminine": "f"}
SPEAKER_PREFERENCES = frozenset({"neutral", *SPEAKER_GENDERS})


def speaker_of(user: Any) -> str:
    """The speaker a learner's items are written for: their ``address_preference``
    («masculine», «feminine»), else «neutral»."""

    value = str(getattr(user, "address_preference", "") or "neutral")
    return value if value in SPEAKER_PREFERENCES else "neutral"


def _speaker_slots(bindings: dict[str, dict[str, Any]]) -> list[str]:
    """#1029: the slots bound to an unnamed «je» / «tu» that carries a gender.

    Their gender is the learner's, not the lexicon's to draw: «je suis partie» is a
    woman speaking. A «tu» said to a named person («Tu es partie, Lila ?») is hers."""

    named = "VOC" in bindings
    return [
        slot
        for slot, entry in bindings.items()
        if entry.get("fr") in {"je", "tu"}
        and entry.get("g") in {"m", "f"}
        and "pron" in (entry.get("tags") or [])
        and not (named and entry.get("fr") == "tu")
    ]
#: A «we» gloss that also names «our» / «us»: only «nous … notre» is that sentence.
# #536: an English gloss that names a person's sex («invite her», «his friend»).
_GENDERED_ENGLISH = re.compile(r"\b(?:he|him|his|himself|she|her|hers|herself)\b", re.IGNORECASE)
_MASCULINE_DETERMINERS = frozenset({"le", "un", "ce", "cet", "du", "au", "mon", "ton", "son"})
_FEMININE_DETERMINERS = frozenset({"la", "une", "cette", "ma", "ta", "sa"})
_EUPHONIC_POSSESSIVES = frozenset({"mon", "ton", "son"})


def _agrees_with_noun(sentence: str, noun: dict[str, Any]) -> bool:
    """Whether the determiner before ``noun`` in ``sentence`` has the noun's gender.

    One word may sit between them (an adjective); «mon / ton / son» stand before a
    feminine noun only when it starts with a vowel and nothing sits between them."""

    gender = noun.get("g")
    forms = {str(noun[key]).lower() for key in ("fr", "pl") if isinstance(noun.get(key), str)}
    words = re.findall(r"[\w'’-]+", sentence.lower().replace("’", "'"))
    for index, word in enumerate(words):
        if word not in forms:
            continue
        for gap, before in enumerate(reversed(words[max(0, index - 2): index])):
            if before in _MASCULINE_DETERMINERS and gender == "f":
                if before in _EUPHONIC_POSSESSIVES and gap == 0 and re.match(r"[aeiouyhâêéèîôû]", word):
                    break
                return False
            if before in _FEMININE_DETERMINERS and gender == "m":
                return False
            if before in _MASCULINE_DETERMINERS | _FEMININE_DETERMINERS:
                break
    return True


_OUR_US = re.compile(r"\b(?:our|ours|ourselves|us)\b", re.IGNORECASE)

#: What else in a frame's own text would name the same person as a subject slot
#: (a literal «Tu», «ton», «ils»): a frame with one cannot swap the slot alone.
_PERSON_FAMILY = {
    "tu": re.compile(r"\b(?:tu|toi|ton|ta|tes|te|t|vous|votre|vos)\b", re.IGNORECASE),
    "vous": re.compile(r"\b(?:tu|toi|ton|ta|tes|te|t|vous|votre|vos)\b", re.IGNORECASE),
    "ils": re.compile(r"\b(?:ils|elles|eux)\b", re.IGNORECASE),
    "elles": re.compile(r"\b(?:ils|elles|eux)\b", re.IGNORECASE),
    "je": re.compile(r"\b(?:je|j|moi|mon|ma|mes|me|m|nous|notre|nos)\b", re.IGNORECASE),
    "nous": re.compile(r"\b(?:je|j|moi|mon|ma|mes|me|m|nous|on|notre|nos)\b", re.IGNORECASE),
    # #380: English «we» is «nous» and «on»; a frame that writes either itself
    # («Nous, [[…]]», «… et moi») cannot swap the subject alone.
    "on": re.compile(r"\b(?:je|j|moi|mon|ma|mes|me|m|nous|on|notre|nos|se|s|soi)\b", re.IGNORECASE),
}


#: The English «you» / «they» of a sentence whose French person the key cannot vary
#: (the frame writes «Tu …» itself): the gloss then says which person is meant.
_PERSON_NAMES: tuple[tuple[str, str, str, str], ...] = (
    ("tu", "vous", r"\byou\b", "you (informal)"),
    ("vous", "tu", r"\byou\b", "you (formal or plural)"),
    ("ils", "elles", r"\bthey\b", "they (m.)"),
    ("elles", "ils", r"\bthey\b", "they (f.)"),
)


def with_person_variants(item: BankItem, variants: Iterable[str]) -> BankItem:
    """#295: ``item`` whose key also lists ``variants``, without ever calling a wrong
    option right.

    A variant that is also one of the item's own traps / ✗ sentences («je suis
    entré» next to «je suis entrée») is not added: the learner who sees it among the
    choices, or as the sentence to correct, must find it wrong, and a key that
    accepted it would contradict the screen. The key and the distractors are
    derived from one list, so no distractor can fall in the key."""

    kept = [variant for variant in dict.fromkeys(variants) if not shown_wrong(item, variant)]
    if not kept:
        return item
    return replace(item, accepted=tuple(dict.fromkeys([*item.accepted, *kept])))


def shown_wrong(item: BankItem, sentence: str) -> bool:
    """Whether ``sentence`` is one the item shows as wrong: a ✗ sentence, or the
    item's frame with one of its traps in the gap."""

    if normalize(sentence) in {normalize(wrong) for wrong in item.wrong_sentences}:
        return True
    if not (sentence.startswith(item.prefix) and sentence.endswith(item.suffix)):
        return False
    span = normalize(sentence[len(item.prefix): len(sentence) - len(item.suffix)])
    return span in {normalize(trap) for trap in item.traps}


#: #926: how the English names the one person an «I» / «you» / «we» stands for, by
#: the subject's number and what has to be told apart («g» gender, «n» number).
_SUBJECT_LABELS_EN: dict[tuple[str, frozenset[str]], dict[str, str]] = {
    ("s", frozenset({"g", "n"})): {"f": "a woman", "m": "a man"},
    ("s", frozenset({"n"})): {"f": "one person", "m": "one person"},
    ("p", frozenset({"g"})): {"f": "f.", "m": "m."},
    ("p", frozenset({"n"})): {"f": "plural", "m": "plural"},
    ("p", frozenset({"g", "n"})): {"f": "plural, f.", "m": "plural, m."},
}
#: German writes «du» / «ihr» apart, so only a gender has to be named there.
_SUBJECT_GENDER_DE = {"f": "weiblich", "m": "männlich"}
_GERMAN_SUBJECT = {"je": "ich", "tu": "du", "nous": "wir", "on": "wir", "vous": "ihr"}


def _label_pronoun(text: str, pronoun: str, label: str, *, case_sensitive: bool = False) -> str | None:
    """``text`` with ``label`` after its first ``pronoun`` («You (a woman) arrived»),
    or ``None`` when the text does not say that pronoun."""

    pattern = rf"\b{re.escape(pronoun)}\b(?!['’])"
    flags = 0 if case_sensitive else re.IGNORECASE
    match = re.search(pattern, text, flags)
    if match is None:
        return None
    if re.match(r"\s*\(", text[match.end():]):
        return text
    return f"{text[: match.end()]} ({label}){text[match.end():]}"


def name_the_subject(
    item: BankItem,
    subject: dict[str, Any],
    variants: Iterable[tuple[str, dict[str, Any]]],
) -> tuple[BankItem, list[str]] | None:
    """#926: ``item`` whose prompt names its own subject where another person the
    English allows is shown as wrong, and the variants that name still allows.

    English «I», «you», «we» say no gender (and «you» no number), but an agreement
    trap is chosen by form: «Tu es arrivé» is the ✗ next to «Tu es arrivée», and
    right for a man. The key cannot list it (:func:`with_person_variants`), so the
    prompt must rule it out: «You (a woman) arrived at the station». The German
    («du», «ihr») already says the number; it is told the gender. ``None`` when the
    prompt cannot say it (no such pronoun in the English): the item is not served."""

    variants = list(variants)
    features: set[str] = set()
    for sentence, other in variants:
        if not shown_wrong(item, sentence):
            continue
        if other.get("n") != subject.get("n"):
            features.add("n")
        elif other.get("g") != subject.get("g"):
            features.add("g")
    if not features:
        return item, [sentence for sentence, _ in variants]
    number, gender = str(subject.get("n") or "s"), "f" if subject.get("g") == "f" else "m"
    if "g" in features and number == "s":
        features.add("n")  # «a woman» is also one
    label = _SUBJECT_LABELS_EN.get((number, frozenset(features)), {}).get(gender)
    english = str(subject.get("en") or "")
    named = _label_pronoun(item.en, english, label, case_sensitive=english == "I") if label else None
    if named is None:
        return None
    german = item.de
    if german and "g" in features:
        # A German line that cannot say it is dropped: never a wrong German meaning.
        pronoun = _GERMAN_SUBJECT.get(str(subject.get("fr")))
        german = _label_pronoun(german, pronoun, _SUBJECT_GENDER_DE[gender]) if pronoun else None
    kept = [sentence for sentence, other in variants if all(other.get(key) == subject.get(key) for key in features)]
    return replace(item, en=named, de=german), kept


#: English contractions after a pronoun; «'d» is «had» before «better» and «been».
_CONTRACTIONS: tuple[tuple[str, str], ...] = (
    (r"['’]re\b", " are"),
    (r"['’]ve\b", " have"),
    (r"['’]ll\b", " will"),
    (r"['’]d\b(?=\s+(?:better|been)\b)", " had"),
    (r"['’]d\b", " would"),
)


def _spell_out(english: str, pattern: str) -> str:
    """``english`` with the contraction on its first ``pattern`` written out: the name of
    the person goes between the two, and «You (informal)'ll» is not English."""

    first = re.search(pattern, english, re.IGNORECASE)
    if first is None:
        return english
    head, rest = english[: first.end()], english[first.end():]
    for contraction, words in _CONTRACTIONS:
        spelled, count = re.subn(rf"^{contraction}", words, rest)
        if count:
            return head + spelled
    return english


def name_the_person(english: str, sentence: str, accepted: Iterable[str]) -> str:
    """#295: ``english`` with its first «you» / «they» told apart («you (informal)»)
    when the French sentence has a second-person or third-person plural subject and
    no accepted answer uses the other one. English names no person; where the key
    cannot list them all (:meth:`ItemBank._person_variants`), the prompt must say
    which one it means — the learner who reads «You have dinner» cannot know."""

    written = _words(sentence)
    listed: set[str] = set()
    for answer in accepted:
        listed |= _words(answer)
    for french, other, pattern, label in _PERSON_NAMES:
        if french not in written or other in listed or other in written:
            continue
        first = re.search(pattern, english, re.IGNORECASE)
        if first and re.match(r"\s*\(", english[first.end():]):
            return english  # #926: already named («You (a woman) arrived»)
        english = _spell_out(english, pattern)
        named, count = re.subn(pattern, label, english, count=1, flags=re.IGNORECASE)
        if count:
            first = re.search(pattern, english, re.IGNORECASE)
            if first and first.group(0)[:1].isupper():
                named = named.replace(label, label[0].upper() + label[1:], 1)
            return named
    return english


def _words(text: str) -> set[str]:
    """The words of a French line, a hyphenated inverted subject («rentrez-vous») in
    its parts — except «rendez-vous», a noun."""

    return set(re.findall(r"[\wÀ-ÿ]+", re.sub(r"rendez-vous", " ", str(text or "").casefold())))


_SLOT_RE = re.compile(r"\{([A-Z][A-Z0-9]*)(?:\.([a-z_0-9]+))?(?:\|([^{}]+))?\}")
_TARGET_RE = re.compile(r"\[\[(.+?)\]\]")
_SENTINEL = "§§"


@dataclass(frozen=True)
class BankItem:
    unit: str
    frame_id: str
    sentence: str
    target: str
    traps: tuple[str, ...]
    wrong_sentences: tuple[str, ...]
    prefix: str
    suffix: str
    en: str
    scene: str
    accepted: tuple[str, ...] = ()
    lemmas: tuple[str, ...] = ()
    #: The form is chosen by meaning (parce que / mais, depuis / il y a):
    #: every prompt then carries the English meaning.
    gloss: bool = False
    #: WP-S5: what filled the slots, ``(slot, entry)``; the declared
    #: dependencies ``(slot, head slot)``; the frame's own time words. The
    #: naturalness checker (:mod:`app.services.item_semantics`) reads them.
    bindings: tuple[tuple[str, dict[str, Any]], ...] = field(default=(), compare=False, hash=False, repr=False)
    links: tuple[tuple[str, str], ...] = field(default=(), compare=False, hash=False, repr=False)
    frame_times: tuple[str, ...] = field(default=(), compare=False, hash=False, repr=False)
    #: WP-S5: the frame's coach line, when the sentence answers one.
    ask: dict[str, str] | None = field(default=None, compare=False, hash=False, repr=False)
    #: FORGE-DE: the German meaning (``None`` when the frame has no reliable German).
    de: str | None = field(default=None, compare=False, hash=False, repr=False)

    @cached_property
    def fingerprint(self) -> str:
        return fingerprint(self.sentence)


@dataclass
class _Frame:
    unit: str
    frame_id: str
    fr: str
    en: str
    slots: dict[str, str]
    scene: str | None
    accepted: list[str] = field(default_factory=list)
    weight: float = 1.0
    gloss: bool = False
    #: WP-S5: the time categories the frame's literal words carry
    #: («ce soir», «le samedi», «en train de»), so a slot never adds a clash.
    times: tuple[str, ...] = ()
    #: #1069: the parts of the day the frame's literal words name («ce matin»),
    #: so a slot never adds the other one («la nuit»).
    parts: frozenset[str] = frozenset()
    #: WP-S5: an optional coach line (``{"fr", "en"}``, with slots) the
    #: sentence answers — the free-use rung's two-line scene.
    ask: dict[str, str] | None = None
    #: FORGE-DE: the German rendering (``g_*`` filters), when the frame has one.
    de: str | None = None


#: WP-S5: how much likelier a story entry (a cast member, a bible place, a
#: recurring object, «avec Lila») is than a generic one; an entry the
#: learner's own story has lately been about counts twice more.
STORY_WEIGHT = 4.0
STORY_FOCUS_WEIGHT = 2.0


def _story_weight(entry: dict[str, Any], story: frozenset[str]) -> float:
    weight = STORY_WEIGHT if semantics.is_story_entry(entry) else 1.0
    if story and (str(entry.get("id") or "").lower() in story or semantics.members(entry) & story):
        weight *= STORY_FOCUS_WEIGHT
    return weight


#: WP-S5: the share of a frame's items said *to* a cast member («J'ai
#: faim, Lila.», «Tu viens au Mistral, Lila ?»), when the frame names nobody
#: of the story itself. A line addressed to someone is still the learner's
#: own sentence — the pronoun the rule is about stays the subject.
#: QA-FORGE (2026-10-03): which frames may carry a name is now narrower
#: (:func:`_with_vocative`); the share is 0.65 so that 80 % of items stay story-linked.
VOCATIVE_SHARE = 0.65
_CAST_POOLS = frozenset({"cast", "person3", "pair", "subj"})
#: QA-FORGE: a sentence that already has a clause break or a connector keeps
#: no vocative («Il est malade, donc il rentre en taxi, Lila.»).
_NO_VOCATIVE_TEXT = re.compile(
    r",|\b(?:parce que|parce qu'|donc|comme|car|quand|lorsque|mais|dès que|si on|si tu)\b|^\s*c'est\b",
    re.IGNORECASE,
)
def _with_tags(spec: str, *tags: str) -> str:
    """``spec`` with more tag filters (``pron:!on@X`` + ``!2p`` → ``pron:!on,!2p@X``)."""

    head, at, dependency = spec.partition("@")
    name, colon, tag_text = head.partition(":")
    existing = [tag for tag in tag_text.split(",") if tag.strip()] if colon else []
    return f"{name}:{','.join([*existing, *tags])}{at}{dependency}"


def _with_vocative(frame: _Frame, viable: Any = None) -> list[_Frame]:
    """``frame`` and, when it reads naturally said to someone, its vocative twin.

    QA-FORGE (2026-10-03) rules, from the owner's «Vous sommes au bureau de
    l'ONG, Gus.»: a statement never tells the addressee about themselves
    («Tu es malade, Marin.»), «vous» (a plural in the lexicon) is never said to
    one named person, a «tu» question goes only to a cast member the learner
    says «tu» to, and a sentence with a clause break keeps no name.
    ``viable(spec)`` says whether a slot spec still has candidates.
    """

    fr, en = frame.fr.rstrip(), frame.en.rstrip()
    pools = {spec.split("@")[0].split(":")[0] for spec in frame.slots.values()}
    literal = _literal_text(fr)
    # the frame's words with the target's forms kept («[[Vous voudriez // …]]»)
    words = _SLOT_RE.sub(" ", fr).replace("[[", "").replace("]]", "")
    # …and the words a filter writes («{S|after_sv:parce que:être}»)
    filter_words = re.sub(r"[{}|:\[\]/]", " ", fr)
    eligible = (
        fr[-1:] in {".", "?", "!"}
        and en[-1:] in {".", "?", "!"}
        and not pools & _CAST_POOLS
        and not semantics.members({"fr": literal})
        and "s'il vous plaît" not in fr
        and "s'il te plaît" not in fr
        # «Voici Lila. C'est …»: two statements, the scene is already there
        and not re.search(r"[.!]\s", _literal_text(fr[:-1]))
        and not _NO_VOCATIVE_TEXT.search(words)
        and not _NO_VOCATIVE_TEXT.search(filter_words.replace(",", " "))
        # a literal «vous» is never said to one named person; a literal «tu»
        # only in a question (and then never to Gus, below)
        and not re.search(r"\bvous\b", words, re.IGNORECASE)
        and ("?" in fr or not re.search(r"\b(?:tu|toi|te)\b", words, re.IGNORECASE))
    )
    literal_tu = bool(re.search(r"\b(?:tu|toi|te)\b", words, re.IGNORECASE))
    if not eligible:
        return [frame]

    def address(text: str) -> str | None:
        # A question and its answer: the name goes with the question
        # («Tu veux des poires, Lila ? Oui, j'en veux deux.»).
        question = text.find("?")
        if 0 < question < len(text) - 1:
            if "[[" in text[:question] and "]]" not in text[:question]:
                return None
            return f"{text[:question].rstrip()}, {{VOC}} {text[question:]}"
        return f"{text[:-1].rstrip()}, {{VOC}}{text[-1]}"

    fr_voc, en_voc = address(fr), address(en)
    de_voc = address(frame.de.rstrip()) if frame.de and frame.de.rstrip()[-1:] in {".", "?", "!"} else None
    if fr_voc is None or en_voc is None or any(spec.startswith("num:age") for spec in frame.slots.values()):
        return [frame]
    # Said to Lila, «tu» is Lila: the vocative agrees with a «tu» subject.
    subject = next(
        (
            slot
            for slot, spec in frame.slots.items()
            if spec.split(":")[0].split("@")[0] in {"pron", "state_tu"} and re.search(r"\{" + slot + r"[|.}]", fr)
        ),
        None,
    )
    slots = dict(frame.slots)
    if subject:
        question = "?" in fr
        # A question may go to «tu» (and to «nous» never: «Rentrons-nous, Marin ?»);
        # a statement to the addressee about themselves never.
        slots[subject] = _with_tags(slots[subject], "!2p", "!1p", *(() if question else ("!2s",)))
        if viable is not None and not viable(slots[subject]):
            return [frame]
    plain = replace(frame, weight=frame.weight * (1 - VOCATIVE_SHARE))
    said_to = replace(
        frame,
        frame_id=f"{frame.frame_id}~voc",
        fr=fr_voc,
        en=en_voc,
        de=de_voc,
        # the register (a «tu» question never goes to Gus) is checked per binding:
        # :func:`app.services.item_semantics.link_clash`
        slots={**slots, "VOC": f"cast@{subject}" if subject else ("cast:!gus" if literal_tu else "cast")},
        weight=frame.weight * VOCATIVE_SHARE,
    )
    return [plain, said_to]


_BAND_ORDER = {"A1": 1, "A2": 2, "B1": 3, "B2": 4, "C1": 5, "C2": 6}


def _band_rank(band: Any) -> int:
    return _BAND_ORDER.get(str(band or "A1").upper()[:2], 1)


def _unit_level(unit: str) -> str:
    """«FR2_A11_ETRE» → «A1» (the unit id carries its CEFR band)."""

    match = re.match(r"FR2_([ABC][12])", str(unit or ""))
    return match.group(1) if match else "C2"


@lru_cache(maxsize=256)
def _teaching_order(unit: str) -> float:
    """Where a unit comes in the v2 syllabus (``difficulty_order``); unknown → last."""

    order = (_v2_rows().get(unit) or {}).get("difficulty_order")
    return float(order) if order is not None else float("inf")


def _taught_for(entry: dict[str, Any], unit: str) -> bool:
    """Whether an item of ``unit`` may use ``entry``: nothing in its form is taught later.

    QA-FORGE: an entry marked above the unit's band (``"band": "B1"``, «le
    bureau de l'ONG») stays out of an A1 unit. #829: an entry whose form needs
    a rule of its own (``"rule": "FR2_A11_PLACES"`` — «en Iran», «au Canada»,
    «à Munich») stays out of every unit taught before that rule, so être
    (order 10) never asks for a place preposition the learner meets at order
    130. The season's own places (Paris, Marseille) carry ``"story"`` instead
    of a rule: before PLACES they are the only places a ``geo`` slot can bind.
    """

    if _band_rank(entry.get("band")) > _band_rank(_unit_level(unit)):
        return False
    rule = entry.get("rule")
    return not rule or rule == unit or _teaching_order(str(rule)) <= _teaching_order(unit)


def _literal_text(fr: str) -> str:
    """A frame's own words: slots and the target removed."""

    return _SLOT_RE.sub(" ", _TARGET_RE.sub(" ", fr))


class ItemBank:
    """Render and sample items from the templates of one unit."""

    def __init__(self, lex: Lexicon | None = None, templates: dict[str, dict[str, Any]] | None = None) -> None:
        self.lex = lex or lexicon()
        self.templates = templates if templates is not None else unit_templates()
        self.filters = Filters(self.lex)
        self._frames: dict[str, list[_Frame]] = {}
        #: WP-S5: rendered items per unit, and those the naturalness checker
        #: had to reject (by kind) — the source constraints should leave
        #: almost nothing for it.
        self.stats: dict[str, Counter[str]] = {}

    # -- frames ---------------------------------------------------------------
    def supports(self, unit: str) -> bool:
        return unit in self.templates

    def frames(self, unit: str) -> list[_Frame]:
        if unit in self._frames:
            return self._frames[unit]
        spec = self.templates[unit]
        defaults = dict(spec.get("slots") or {})
        frames = []
        for index, raw in enumerate(spec.get("frames") or []):
            frames.append(
                _Frame(
                    unit=unit,
                    frame_id=str(raw.get("id") or f"{unit.lower()}-{index + 1}"),
                    fr=raw["fr"],
                    en=raw["en"],
                    slots={**defaults, **(raw.get("slots") or {})},
                    scene=raw.get("scene") or spec.get("scene"),
                    accepted=list(raw.get("accepted") or []),
                    weight=float(raw.get("weight") or 1.0),
                    gloss=bool(raw.get("gloss", spec.get("gloss", False))),
                    times=(*(raw.get("times") or ()), *semantics.time_marks(_literal_text(raw["fr"]))),
                    parts=frozenset(semantics.dayparts(_literal_text(raw["fr"]))),
                    ask=raw.get("ask") if isinstance(raw.get("ask"), dict) else None,
                    de=raw.get("de") if isinstance(raw.get("de"), str) else None,
                )
            )
        frames = [twin for frame in frames for twin in _with_vocative(frame, self._viable)]
        self._frames[unit] = frames
        return frames

    def _viable(self, spec: str) -> bool:
        """Whether a slot spec (with no dependency) still has lexicon entries."""

        if "@" in spec:
            return True
        try:
            return bool(self._candidates(spec, {}))
        except (RenderError, KeyError):
            return False

    # -- slot binding ---------------------------------------------------------
    def _candidates(self, spec: str, bindings: dict[str, dict[str, Any]]) -> list[dict[str, Any]]:
        dependency = None
        if "@" in spec:
            spec, dependency = spec.split("@", 1)
        name, _, tag_text = spec.partition(":")
        tags = [tag.strip() for tag in tag_text.split(",") if tag.strip()]
        if name == "comp":
            if not dependency or dependency not in bindings:
                raise RenderError("comp needs a bound verb")
            entries = [dict(entry, id=entry.get("id") or entry["fr"]) for entry in bindings[dependency].get("comps") or []]
            if "!single" in tags:
                # «une lettre», «deux thés»: so many of them are no habit («À vingt ans, j'écrivais une lettre.»)
                tags.remove("!single")
                entries = [entry for entry in entries if not entry["fr"].startswith(("un ", "une ", "deux "))]
        elif name == "obj":
            verb = bindings.get(dependency or "")
            kinds = set((verb or {}).get("obj") or [])
            entries = [entry for entry in self.lex.pool("noun") if entry.get("kind") in kinds or set(entry.get("tags", [])) & kinds]
        else:
            entries = self.lex.pool(name)
            if dependency:
                head = bindings.get(dependency)
                if head is None:
                    raise RenderError(f"slot depends on unbound {dependency}")
                features = {head.get("kind") or "person", *head.get("tags", [])}
                entries = [entry for entry in entries if features & set(entry.get("kinds") or features)]
        for tag in tags:
            if tag.startswith("!"):
                entries = [entry for entry in entries if tag[1:] not in entry.get("tags", []) and entry.get("id") != tag[1:]]
            elif tag.startswith("="):
                wanted = set(tag[1:].split("|"))
                entries = [entry for entry in entries if entry.get("id") in wanted]
            else:
                options = tag.split("|")
                entries = [
                    entry
                    for entry in entries
                    if any(option in entry.get("tags", []) or entry.get("kind") == option or entry.get("g") == option for option in options)
                ]
        return entries

    @staticmethod
    def _slot_order(slots: dict[str, str]) -> list[tuple[str, str]]:
        """Slots in dependency order: ``X@V`` after ``V``."""

        ordered: list[tuple[str, str]] = []
        pending = dict(slots)
        while pending:
            progressed = False
            for slot, spec in list(pending.items()):
                dependency = spec.split("@", 1)[1] if "@" in spec else None
                if dependency is None or dependency not in pending:
                    ordered.append((slot, spec))
                    del pending[slot]
                    progressed = True
            if not progressed:
                raise RenderError("circular slot dependencies")
        return ordered

    def _bind(
        self,
        frame: _Frame,
        rng: random.Random,
        known: frozenset[str],
        story: frozenset[str] = frozenset(),
    ) -> dict[str, dict[str, Any]]:
        bindings: dict[str, dict[str, Any]] = {}
        used_ids: dict[str, set[str]] = {}
        needs_comps = {spec.split("@", 1)[1] for spec in frame.slots.values() if spec.startswith("comp@")}
        for slot, spec in self._slot_order(frame.slots):
            if slot not in frame.fr and slot not in frame.en and not any(slot in value for value in frame.slots.values() if value != spec):
                continue
            entries = self._candidates(spec, bindings)
            # QA-FORGE / #829: nothing above the unit's band, nothing whose form
            # needs a rule taught after this one (:func:`_taught_for`).
            entries = [entry for entry in entries if _taught_for(entry, frame.unit)]
            if slot in needs_comps:
                entries = [entry for entry in entries if entry.get("comps")]
            pool_key = spec.split("@")[0].split(":")[0]
            taken = used_ids.setdefault(pool_key, set())
            entries = [entry for entry in entries if str(entry.get("id")) not in taken]
            # WP-S5: only what makes sense next to what is already bound —
            # a carrot at the market, a price that fits, one time of day,
            # one part of the day (#1069).
            head = bindings.get(spec.split("@", 1)[1]) if "@" in spec else None
            entries = [
                entry
                for entry in entries
                if not semantics.time_conflict(frame.times, semantics.entry_marks(entry))
                and not semantics.daypart_clash(frame.parts, semantics.entry_dayparts(entry))
                and (head is None or semantics.link_clash(head, entry) is None)
                and all(semantics.pair_clash(entry, other) is None for other in bindings.values())
            ]
            if not entries:
                raise RenderError(f"no candidates for {slot} ({spec})")
            weights = [
                (3.0 if known and str(entry.get("lemma") or entry.get("fr") or "").lower() in known else 1.0)
                * _story_weight(entry, story)
                for entry in entries
            ]
            choice = rng.choices(entries, weights=weights, k=1)[0]
            bindings[slot] = choice
            taken.add(str(choice.get("id")))
        return bindings

    # -- expression rendering ---------------------------------------------------
    def _eval(
        self, match: re.Match[str], bindings: dict[str, dict[str, Any]], english: bool = False, german: bool = False
    ) -> str | list[str]:
        slot, key, filter_text = match.group(1), match.group(2), match.group(3)
        if slot not in bindings:
            raise RenderError(f"unbound slot {slot}")
        entry = bindings[slot]
        if key:
            value = entry.get(key)
            if value is None:
                raise RenderError(f"{slot} has no {key}")
            return value if isinstance(value, list) else str(value)
        if not filter_text:
            if german:
                # FORGE-DE: a plain slot is its German, never its French.
                if entry.get("deu") is None or isinstance(entry.get("deu"), dict):
                    raise RenderError(f"{slot} has no German")
                return str(entry["deu"])
            if english and entry.get("en") is not None:
                return str(entry.get("en"))
            return str(entry.get("fr") or "")
        name, *raw_args = filter_text.split(":")
        method = getattr(self.filters, _FILTER_ALIASES.get(name, name), None)
        if method is None:
            raise RenderError(f"unknown filter {name}")
        args: list[Any] = [bindings.get(arg, arg) for arg in raw_args if "=" not in arg]
        # FORGE-DE: ``key=value`` arguments (a value naming a bound slot is its entry).
        kwargs = {key: bindings.get(value, value) for key, _, value in (arg.partition("=") for arg in raw_args if "=" in arg)}
        return method(entry, *args, **kwargs)

    def _render_text(self, text: str, bindings: dict[str, dict[str, Any]], english: bool = False, german: bool = False) -> str:
        def replace(match: re.Match[str]) -> str:
            value = self._eval(match, bindings, english, german)
            if isinstance(value, list):
                raise RenderError("a trap filter outside a target")
            return value

        return _SLOT_RE.sub(replace, text)

    def _render_alternatives(self, text: str, bindings: dict[str, dict[str, Any]]) -> list[str]:
        """One target alternative, which may expand to several traps."""

        results = [""]
        position = 0
        for match in _SLOT_RE.finditer(text):
            literal = text[position:match.start()]
            value = self._eval(match, bindings)
            values = value if isinstance(value, list) else [value]
            results = [result + literal + str(item) for result in results for item in values]
            position = match.end()
        tail = text[position:]
        return [re.sub(r"\s+", " ", result + tail).strip() for result in results]

    def _alternative_sentences(self, frame: _Frame, bindings: dict[str, dict[str, Any]]) -> list[str]:
        """WP-103 T10: the sentence again with a noun's accepted French alternative
        («une grande affiche» → «un grand poster»), the frame redoing the agreement."""

        sentences: list[str] = []
        for slot, entry in bindings.items():
            for alternative in entry.get("alt_fr") or []:
                word = alternative.get("fr") if isinstance(alternative, dict) else alternative
                if not isinstance(word, str) or not word.strip():
                    continue
                variant = {key: value for key, value in entry.items() if key not in {"alt_fr", "pl"}}
                variant.update({"fr": word, "lemma": word, "id": f"{entry.get('id')}~{word}"})
                if isinstance(alternative, dict):
                    variant["g"] = alternative.get("g", entry.get("g"))
                    if alternative.get("pl"):
                        variant["pl"] = alternative["pl"]
                try:
                    rendered = self.render(frame, {**bindings, slot: variant}, alternatives=False)
                except (RenderError, KeyError, IndexError):
                    continue
                sentences.append(rendered.sentence)
            sentences.extend(self._gloss_twin_sentences(frame, bindings, slot, entry))
        return sentences

    def _gloss_twin_sentences(
        self, frame: _Frame, bindings: dict[str, dict[str, Any]], slot: str, entry: dict[str, Any]
    ) -> list[str]:
        """#536: the sentence again with each other person noun the English glosses the
        same: English «my cousin» is «mon cousin» and «ma cousine», «a friend» is «un
        ami» and «une amie». The gloss names no gender, so the key may not either; the
        frame redoes the agreement.

        Only for a frame with no German meaning. German names the sex where English does
        not («meine Cousine»), and one key serves every language, so a twin here would
        mark «mon cousin» right for a German learner. An English learner on such a frame
        keeps the one stored form until the key can follow the learner's language."""

        if entry.get("kind") != "person" or "pron" in (entry.get("tags") or []) or not entry.get("en"):
            return []
        if _GENDERED_ENGLISH.search(self._render_text(frame.en, bindings, english=True)):
            # «invite her», «I help him»: the English names the person's sex, so the key
            # may not take the other one (the twin is built from the noun alone).
            return []
        if self.render_german(frame, bindings) is not None:
            return []
        sentences: list[str] = []
        for twin in self.lex.pool("noun"):
            if (
                twin.get("kind") != "person"
                or twin.get("en") != entry.get("en")
                or twin.get("fr") == entry.get("fr")
                or twin.get("id") == entry.get("id")
            ):
                continue
            try:
                rendered = self.render(frame, {**bindings, slot: twin}, alternatives=False)
            except (RenderError, KeyError, IndexError):
                continue
            if not _agrees_with_noun(rendered.sentence, twin):
                # The frame redid the noun but not a word it hard-codes beside it
                # («mon vieille amie»): that is a wrong sentence, never a right one.
                continue
            sentences.append(rendered.sentence)
        return sentences

    def _person_variants(
        self, frame: _Frame, bindings: dict[str, dict[str, Any]], sentence: str
    ) -> list[tuple[str, dict[str, Any], dict[str, Any]]]:
        """#295: ``sentence`` again with each other person the English allows, as
        ``(sentence, the item's subject, the other person)``.

        English «they» is «ils» or «elles», «you» is «tu» or «vous», «we» is «nous»
        or «on» (and, with an agreeing adjective or participle, a man or a woman):
        the gloss names no one of them, so the key may not either (#380: «We prefer
        Le Mistral» refused the standard «Nous préférons»). The frame redoes the
        agreement.
        The naturalness checker is not asked: it keeps odd sentences out of what
        the learner is *shown* (a «vous» to a friend), not out of what is right.

        Only a slot the sentence really writes as its subject is varied, and only
        in a frame that does not also hard-code that person in its own text (the
        «Tu {TU|v:V} …» of a question): such a swap would make a wrong sentence
        that the key then accepts. #926: «you» is also a polite «vous» to one
        person («Vous êtes arrivé»)."""

        sentences: list[tuple[str, dict[str, Any], dict[str, Any]]] = []
        written = _words(sentence)
        literal = re.sub(r"\[\[.*?\]\]|\{.*?\}", " ", frame.fr)
        for slot, entry in bindings.items():
            tags = entry.get("tags") or []
            english, french = entry.get("en"), entry.get("fr")
            if "pron" not in tags or not isinstance(english, str) or english not in _UNDERSPECIFIED_SUBJECTS:
                continue
            family = _PERSON_FAMILY.get(str(french))
            if french not in written or (family and family.search(literal)):
                continue
            if english == "we" and _OUR_US.search(self._render_text(frame.en, bindings, english=True)):
                # «We look for our watch»: «on cherche sa montre» is not «notre».
                continue
            candidates = [other for other in self.lex.pool("pron") if other.get("en") == english]
            # «On est malades» (agreeing with «we») is as right as «On est malade».
            candidates += [{**other, "n": "p"} for other in candidates if other.get("fr") == "on"]
            candidates += [{**other, "n": "s"} for other in candidates if other.get("fr") == "vous"]
            for other in candidates:
                if other.get("id") == entry.get("id") and other.get("n") == entry.get("n"):
                    continue
                try:
                    rendered = self.render(frame, {**bindings, slot: other}, alternatives=False)
                except (RenderError, KeyError, IndexError):
                    continue
                now = _words(rendered.sentence)
                if other.get("fr") != french and (french in now or other.get("fr") not in now):
                    continue
                sentences.append((rendered.sentence, entry, other))
        return sentences

    def _settle_person(self, frame: _Frame, bindings: dict[str, dict[str, Any]], item: BankItem) -> BankItem | None:
        """#295 / #926: ``item`` whose key lists every person its prompt allows, and
        whose prompt names its own person where another one is shown as wrong;
        ``None`` when the prompt cannot say which (the item is not served)."""

        by_subject: dict[int, tuple[dict[str, Any], list[tuple[str, dict[str, Any]]]]] = {}
        for sentence, subject, other in self._person_variants(frame, bindings, item.sentence):
            by_subject.setdefault(id(subject), (subject, []))[1].append((sentence, other))
        allowed: list[str] = []
        for subject, pairs in by_subject.values():
            settled = name_the_subject(item, subject, pairs)
            if settled is None:
                return None
            item, kept = settled
            allowed.extend(kept)
        if allowed:
            item = with_person_variants(item, allowed)
        named = name_the_person(item.en, item.sentence, item.accepted)
        return replace(item, en=named) if named != item.en else item

    def render(self, frame: _Frame, bindings: dict[str, dict[str, Any]], *, alternatives: bool = True) -> BankItem:
        target_match = _TARGET_RE.search(frame.fr)
        if not target_match:
            raise RenderError(f"frame {frame.frame_id} has no target")
        parts = [part.strip() for part in target_match.group(1).split("//")]
        right_values = self._render_alternatives(parts[0], bindings)
        if len(right_values) != 1:
            raise RenderError("the right answer must be one form")
        right = right_values[0]
        traps: list[str] = []
        for part in parts[1:]:
            for trap in self._render_alternatives(part, bindings):
                if trap and normalize(trap) != normalize(right) and normalize(trap) not in {normalize(t) for t in traps}:
                    traps.append(trap)
        if not traps:
            raise RenderError("no trap differs from the answer")
        context = frame.fr[: target_match.start()] + f" {_SENTINEL} " + frame.fr[target_match.end():]
        context = tidy_french(self._render_text(context, bindings))
        before, _, after = context.partition(_SENTINEL)
        if re.search(r"[.?!]\s*$", before):
            right = capitalize_first(right)
            traps = [capitalize_first(trap) for trap in traps]
        sentence = finish_sentence(f"{before} {right} {after}")
        # Locate the (possibly capitalised) target inside the finished sentence.
        start = len(finish_sentence(f"{before} X")) - 1 if before.strip() else 0
        target = sentence[start: start + len(right)]
        if normalize(target) != normalize(right):
            raise RenderError("target not found in the sentence")
        prefix, suffix = sentence[:start], sentence[start + len(target):]
        wrong_sentences = []
        kept_traps = []
        for trap in traps:
            shown = capitalize_first(trap) if start == 0 or target[:1].isupper() else trap
            wrong = finish_sentence(f"{prefix}{shown}{suffix}")
            if normalize(wrong) == normalize(sentence):
                continue
            kept_traps.append(shown)
            wrong_sentences.append(wrong)
        if not kept_traps:
            raise RenderError("every trap folds onto the answer")
        english = finish_english(self._render_text(frame.en, bindings, english=True))
        scene = finish_english(self._render_text(frame.scene, bindings, english=True)) if frame.scene else ""
        accepted = [finish_sentence(tidy_french(self._render_text(alt, bindings))) for alt in frame.accepted]
        if alternatives:
            # A right answer is never one the screen shows as wrong (a ✗ sentence).
            wrong = {normalize(sentence) for sentence in wrong_sentences}
            accepted.extend(
                alternative
                for alternative in self._alternative_sentences(frame, bindings)
                if normalize(alternative) not in wrong
            )
        lemmas = tuple(
            str(entry.get("lemma") or entry.get("fr") or "").lower()
            for entry in bindings.values()
            if entry.get("fr")
        )
        return BankItem(
            unit=frame.unit,
            frame_id=frame.frame_id,
            sentence=sentence,
            target=target,
            traps=tuple(kept_traps),
            wrong_sentences=tuple(wrong_sentences),
            prefix=prefix,
            suffix=suffix,
            en=english,
            scene=scene,
            accepted=tuple(dict.fromkeys([sentence, *accepted])),
            lemmas=lemmas,
            gloss=frame.gloss,
            bindings=tuple(bindings.items()),
            links=tuple(
                (slot, spec.split("@", 1)[1]) for slot, spec in frame.slots.items() if "@" in spec and slot in bindings
            ),
            frame_times=frame.times,
            ask=self._render_ask(frame, bindings),
            de=self.render_german(frame, bindings),
        )

    def render_german(self, frame: _Frame, bindings: dict[str, dict[str, Any]]) -> str | None:
        """FORGE-DE: the frame's German meaning, or ``None`` when it has none or
        these bindings lack German (an item never carries a wrong German line)."""

        if not frame.de:
            return None
        try:
            text = self._render_text(frame.de, bindings, german=True)
        except (RenderError, KeyError, IndexError, TypeError):
            return None
        return disambiguate_plural_sie(finish_german(text), bindings)

    def _render_ask(self, frame: _Frame, bindings: dict[str, dict[str, Any]]) -> dict[str, str] | None:
        if not frame.ask:
            return None
        try:
            fr = finish_sentence(tidy_french(self._render_text(str(frame.ask.get("fr") or ""), bindings)))
            en = finish_english(self._render_text(str(frame.ask.get("en") or ""), bindings, english=True))
        except (RenderError, KeyError, IndexError):
            return None
        return {"fr": fr, "en": en} if fr else None

    # -- sampling -------------------------------------------------------------
    def sample(
        self,
        unit: str,
        rng: random.Random,
        *,
        exclude: Iterable[str] = (),
        known: Iterable[str] = (),
        detector: Any = None,
        story: Iterable[str] = (),
        speaker: str | None = None,
    ) -> Iterator[BankItem]:
        """Endless distinct items (by fingerprint) of one unit, skipping ``exclude``.

        ``detector`` is a callable(sentence) -> bool; an item whose sentence it
        rejects is never yielded. ``story`` (WP-S5) names lexicon ids and cast
        members the learner's story has lately been about; they are preferred.
        ``speaker`` (#1029) is the learner's ``address_preference``
        (:func:`speaker_of`): every unnamed «je» / «tu» is then theirs
        (:meth:`_as_speaker`). ``None`` (no learner: a rule card's own pair) keeps
        the drawn one.
        Every item passes the naturalness checker
        (:func:`app.services.item_semantics.violations`).
        """

        frames = self.frames(unit)
        if not frames:
            return
        seen = set(exclude)
        known_set = frozenset(word.lower() for word in known if word)
        story_set = frozenset(str(value).lower() for value in story if value)
        weights = [frame.weight for frame in frames]
        stats = self.stats.setdefault(unit, Counter())
        misses = 0
        while misses < 400:
            frame = rng.choices(frames, weights=weights, k=1)[0]
            try:
                bindings = self._bind(frame, rng, known_set, story_set)
                spoken = self._as_speaker(frame, bindings, speaker)
            except (RenderError, KeyError, IndexError):
                misses += 1
                continue
            if spoken is None:
                stats["rejected:speaker"] += 1
                misses += 1
                continue
            bindings, item = spoken
            stats["rendered"] += 1
            clashes = semantics.violations(item)
            if clashes:
                stats["rejected"] += 1
                for clash in clashes:
                    stats[f"rejected:{clash.kind}"] += 1
                misses += 1
                continue
            keys = self._variety_keys(item)
            if keys & seen or (detector is not None and not detector(item.sentence)):
                misses += 1
                continue
            settled = self._settle_person(frame, bindings, item)
            if settled is None:
                stats["rejected:person"] += 1
                misses += 1
                continue
            item = settled
            misses = 0
            seen |= keys
            yield item

    def _pronoun_as(self, entry: dict[str, Any], gender: str) -> dict[str, Any]:
        """The lexicon's ``entry`` pronoun («je», «tu») in ``gender``."""

        if entry.get("g") == gender:
            return entry
        for other in self.lex.pool("pron"):
            if other.get("fr") == entry.get("fr") and other.get("n") == entry.get("n") and other.get("g") == gender:
                return other
        raise RenderError(f"no {gender} {entry.get('fr')}")

    def _as_speaker(
        self, frame: _Frame, bindings: dict[str, dict[str, Any]], speaker: str | None
    ) -> tuple[dict[str, dict[str, Any]], BankItem] | None:
        """#1029: ``bindings`` with every unnamed «je» / «tu» the learner, and their item.

        The key is printed as «the right sentence», so an agreement with «je» / «tu»
        is the learner's own: «masculine» gets «Je suis parti», «feminine» «Je suis
        partie». A learner who gave no gender («neutral») is never told which they
        are: an item whose key would agree with them is not served (``None``) — the
        rule is then practised on a named person («Marie est partie»); one whose
        key says no gender («J'ai ouvert») is, with the unmarked form in its traps."""

        slots = _speaker_slots(bindings) if speaker is not None else []
        if not slots:
            return bindings, self.render(frame, bindings)

        def as_gender(gender: str) -> dict[str, dict[str, Any]]:
            return {**bindings, **{slot: self._pronoun_as(bindings[slot], gender) for slot in slots}}

        gender = SPEAKER_GENDERS.get(str(speaker))
        if gender is not None:
            spoken = as_gender(gender)
            return spoken, self.render(frame, spoken)
        unmarked = as_gender("m")
        item = self.render(frame, unmarked)
        if normalize(item.sentence) != normalize(self.render(frame, as_gender("f")).sentence):
            return None
        return unmarked, item

    def _variety_keys(self, item: BankItem) -> frozenset[str]:
        """P6: the fingerprints a sentence stands for in the variety guarantee — its own
        and its vocative twins' («On peut rester chez Lila.», «…, Marin.»). A build rung
        says the sentence to nobody (:func:`without_vocative`), so a twin served two days
        after its plain sentence had the learner build the same sentence twice."""

        voiced = any(slot == "VOC" for slot, _ in item.bindings)
        bare = without_vocative(item) if voiced else item
        if bare is None:
            return frozenset({item.fingerprint})
        sentence = bare.sentence.rstrip()
        keys = {item.fingerprint, bare.fingerprint}
        question = sentence.find("?")
        for entry in self.lex.pool("cast"):
            name = str(entry.get("fr") or "")
            if not name:
                continue
            if 0 < question < len(sentence) - 1:
                keys.add(fingerprint(f"{sentence[:question].rstrip()}, {name} {sentence[question:]}"))
            else:
                keys.add(fingerprint(f"{sentence[:-1].rstrip()}, {name}{sentence[-1:]}"))
        return frozenset(keys)

    def generate(
        self,
        unit: str,
        count: int,
        *,
        seed: Any = 0,
        exclude: Iterable[str] = (),
        known: Iterable[str] = (),
        detector: Any = None,
        story: Iterable[str] = (),
        speaker: str | None = None,
    ) -> list[BankItem]:
        rng = random.Random(str(seed))  # noqa: S311 - reproducible variety, not security
        items: list[BankItem] = []
        for item in self.sample(
            unit, rng, exclude=exclude, known=known, detector=detector, story=story, speaker=speaker
        ):
            items.append(item)
            if len(items) >= count:
                break
        return items


@lru_cache(maxsize=1)
def default_bank() -> ItemBank:
    return ItemBank()


@lru_cache(maxsize=1)
def _german_verbs() -> tuple[tuple[dict[str, Any], ...], dict[str, set[int]]]:
    from app.services.item_bank_de import _finite_forms

    lex = lexicon()
    verbs = [entry["deu"] for entry in lex.verbs.values() if isinstance(entry.get("deu"), dict)]
    verbs += [comp["deu_verb"] for entry in lex.verbs.values() for comp in entry.get("comps") or [] if isinstance(comp.get("deu_verb"), dict)]
    verbs += [entry["deu_verb"] for pool in lex.pools.values() for entry in pool if isinstance(entry.get("deu_verb"), dict)]
    return tuple(verbs), _finite_forms(verbs)


def german_problems(item: BankItem) -> list[str]:
    """FORGE-DE quality gate: obvious errors in an item's German meaning
    (:func:`app.services.item_bank_de.german_violations`), checked against the
    nouns the item is built from and every German verb the lexicon knows."""

    if not item.de:
        return []
    verbs, finite = _german_verbs()
    nouns = [entry for _, entry in item.bindings if entry.get("dg")]
    return german_violations(item.de, nouns=nouns, verbs=list(verbs), finite=finite)


# --------------------------------------------------------------------------- #
# Units, detectors, v1 → v2
# --------------------------------------------------------------------------- #


@lru_cache(maxsize=1)
def _v2_rows() -> dict[str, dict[str, Any]]:
    from app.services.grammar_catalog import FRENCH_CORE_CATALOG_V2_VERSION, catalog_rows

    return {row["external_id"]: row for row in catalog_rows(FRENCH_CORE_CATALOG_V2_VERSION)}


def units_for_external_id(external_id: str | None) -> list[str]:
    """The v2 units with templates that stand for a concept (v2 id, or a v1 id via the mapping)."""

    from app.services.grammar_catalog import load_v1_to_v2_mapping

    external_id = str(external_id or "")
    bank = default_bank()
    if bank.supports(external_id):
        return [external_id]
    return [unit for unit in load_v1_to_v2_mapping().get(external_id, []) if bank.supports(unit)]


def unit_detector(unit: str):
    """A callable(sentence) -> bool for the unit's regex detector (None for llm detectors)."""

    row = _v2_rows().get(unit) or {}
    detector = (row.get("syllabus") or {}).get("detector") or {}
    if detector.get("kind") != "regex":
        return None
    pattern = re.compile(detector["pattern"], re.IGNORECASE)

    def matches(sentence: str) -> bool:
        return pattern.search(re.sub(r"[’ʼ‘]", "'", sentence)) is not None

    return matches


def unit_row(unit: str) -> dict[str, Any]:
    return _v2_rows().get(unit) or {}


def item_unit(item: dict[str, Any] | None) -> str | None:
    """FORGE-DE: the bank unit a served item was rendered from (``bank_unit``, else
    its id «fr2-a12-modals-fill-…»), or ``None`` for an item not from the bank."""

    if not isinstance(item, dict):
        return None
    unit = item.get("bank_unit")
    if isinstance(unit, str) and unit in unit_templates():
        return unit
    item_id = str(item.get("id") or "")
    for candidate in sorted(unit_templates(), key=len, reverse=True):
        if item_id.startswith(candidate.lower().replace("_", "-") + "-"):
            return candidate
    return None


def item_unit_rule(item: dict[str, Any] | None, language: Any = "en") -> str | None:
    """FORGE-DE: the short rule of the item's own unit, in the learner's language."""

    unit = item_unit(item)
    if not unit:
        return None
    code = mother_tongue(language)
    rules = (unit_row(unit).get("syllabus") or {}).get("rule_short") or {}
    rule = rules.get(code) if isinstance(rules, dict) else None
    return str(rule).strip() if rule else None


def item_miss_reason(item: dict[str, Any] | None, language: Any = "en") -> str | None:
    """#537: why a missed bank item was wrong: the reason of its own trap, else its unit's rule.

    A repair item carries the ✗ sentence it shows (``source``) and the ✓ one (``expected_answer``);
    when the unit's rule card has a trap for that slip («ma → mon» before a vowel), its reason
    explains the slip. The unit's one-line rule is shared by all of the unit's traps and can
    point the other way («follow the thing owned, not the owner» under «ma affiche»).
    """

    unit = item_unit(item)
    if not unit or not isinstance(item, dict):
        return None
    from app.services.grammar_units import trap_why

    own = trap_why(unit, str(item.get("source") or ""), str(item.get("expected_answer") or ""), str(language))
    return own or item_unit_rule(item, language)


def unit_band(unit: str) -> str:
    return str(unit_row(unit).get("level") or "A1")


def near_miss_sentences(external_id: str | None, *, seed: str) -> tuple[str, list[str]] | None:
    """A correct sentence and its authored trap forms, with the same context.

    Unlike unrelated scene lines, every option exercises the same construction.
    Said to every learner, so it is «neutral» (#1029): no «je» / «tu» agrees in a
    gender nobody gave.
    """
    for unit in units_for_external_id(external_id):
        for item in default_bank().generate(unit, 4, seed=seed, detector=unit_detector(unit), speaker="neutral"):
            wrong = list(dict.fromkeys(item.wrong_sentences))
            if wrong:
                return item.sentence, wrong[:3]
    return None


# --------------------------------------------------------------------------- #
# Rung items (the séance's payload shapes)
# --------------------------------------------------------------------------- #

RUNG_TYPES: tuple[str, ...] = ("fill", "classify", "pair", "word_bank", "transform", "production")

#: «Ta phrase», a learner's own saved mistake (the overhaul, 2026-10-18): its
#: instruction and its goal. It may come from this very séance, so no «the other day».
MINE_INSTRUCTION_L10N: dict[str, str] = {
    "en": "You wrote this earlier. Fix the mistake.",
    "de": "Das hast du schon einmal geschrieben. Korrigiere den Fehler.",
    "fr": "Tu as écrit ça plus tôt. Corrige l’erreur.",
}

_INSTRUCTIONS = {
    "forge.word_bank": "Build it. One word is extra.",
    "forge.word_bank_all": "Build the sentence.",
    "forge.transform": "Fix the one mistake.",
    "forge.sentence": "Write the sentence in French.",
    "forge.speak": "Say it in French.",
    "forge.conversation": "Write it in French, with this rule.",
    "forge.scene": "Answer in French, with this rule.",
    "forge.mine": MINE_INSTRUCTION_L10N["en"],
}


#: WP-S6: the cue templates around a bank item, in the three chrome languages
#: (the séance's own words, `lib/language-rule.ts`). QA-FORGE (2026-10-03, the
#: owner: never show English to a non-English learner) keeps the English gloss in
#: the English column only; FORGE-DE gives the German column the item's German
#: meaning (``_CUES_DE_MEANING``) when it has one; the French cues are self-sufficient.
#: The English column is exactly the `prompt` / `instruction` the item carries.
_CUES: dict[str, dict[str, str]] = {
    "pair": {
        "en": 'Which sentence says: "{meaning}"',
        "de": "Welcher Satz ist richtig?",
        "fr": "Quelle phrase est correcte ?",
    },
    "transform_gloss": {
        "en": 'Fix it to say: "{meaning}"',
        "de": "Korrigiere den Fehler im Satz.",
        "fr": "Corrige l’erreur dans la phrase.",
    },
    "say": {
        "en": '{scene} Say in French: "{meaning}"',
        "de": "{scene} Schreib einen eigenen kurzen Satz auf Französisch, mit dieser Regel.",
        "fr": "{scene} Écris une courte phrase à toi en français, avec cette règle.",
    },
    "message": {
        "en": '{scene} In two or three French sentences: "{meaning}", and why.',
        "de": "{scene} Zwei, drei Sätze auf Französisch, mit dieser Regel und einem Grund.",
        "fr": "{scene} Deux ou trois phrases en français, avec cette règle et une raison.",
    },
}

#: FORGE-DE: the German cues when the item has a German meaning (``BankItem.de``).
_CUES_DE_MEANING: dict[str, str] = {
    "pair": "Welcher Satz sagt: „{meaning}“?",
    "transform_gloss": "Korrigiere zu: „{meaning}“",
    "say": "{scene} Sag auf Französisch: „{meaning}“",
    "message": "{scene} Zwei, drei Sätze auf Französisch: „{meaning}“, und warum.",
}

#: QA-FORGE: the bank's English instructions (``instruction_key``) in the other
#: chrome languages, so no English instruction reaches a German learner.
INSTRUCTIONS_L10N: dict[str, dict[str, str]] = {
    "forge.word_bank": {
        "en": "Build it. One word is extra.",
        "de": "Bau den Satz. Ein Wort ist zu viel.",
        "fr": "Construis la phrase. Un mot est en trop.",
    },
    "forge.word_bank_all": {
        "en": "Build the sentence.",
        "de": "Bau den Satz.",
        "fr": "Construis la phrase.",
    },
    "forge.transform": {
        "en": "Fix the one mistake.",
        "de": "Korrigiere den einen Fehler.",
        "fr": "Corrige la faute.",
    },
    "forge.sentence": {
        "en": "Write the sentence in French.",
        "de": "Schreib den Satz auf Französisch.",
        "fr": "Écris la phrase en français.",
    },
    "forge.speak": {
        "en": "Say it in French.",
        "de": "Sag es auf Französisch.",
        "fr": "Dis-le en français.",
    },
    # #780: a plain «Say in French: …» on the free-use rung has nothing to reply to, and
    # the same stored item is posed on today's rule and on a review: «this rule», never
    # «today's».
    "forge.conversation": {
        "en": "Write it in French, with this rule.",
        "de": "Schreib es auf Französisch, mit dieser Regel.",
        "fr": "Écris-le en français, avec cette règle.",
    },
    "forge.scene": {
        "en": "Answer in French, with this rule.",
        "de": "Antworte auf Französisch, mit dieser Regel.",
        "fr": "Réponds en français, avec cette règle.",
    },
    "forge.mine": MINE_INSTRUCTION_L10N,
}

#: #780: the English a stored item may still carry for a key whose cue changed. The cue
#: was «today's rule», but an exercise set is stored once per rule and posed on today's
#: rule, on a review and as a contrast alike, so no cue may name the day's role.
_RETIRED_INSTRUCTIONS: dict[str, frozenset[str]] = {
    "forge.conversation": frozenset({"Reply in French, with today's rule."}),
    "forge.scene": frozenset({"Answer in French, with the rule of the day."}),
}

#: #300: a repair with more than one wrong word says how many to fix.
FIX_WORDS_INSTRUCTION_L10N: dict[str, str] = {
    "en": "Fix the {n} wrong words.",
    "de": "Korrigiere die {n} falschen Wörter.",
    "fr": "Corrige les {n} mots faux.",
}

#: QA-FORGE: a judgement item's two answers are keys («Correct», «À corriger»);
#: the learner reads them in their own language, never one English and one French.
JUDGEMENT_LABELS: dict[str, dict[str, str]] = {
    "en": {"Correct": "Correct", "À corriger": "Needs fixing"},
    "de": {"Correct": "Stimmt so", "À corriger": "Muss korrigiert werden"},
    "fr": {"Correct": "Correcte", "À corriger": "À corriger"},
}

#: The default situations, as short native-language situations (WP-S6).
_SCENES_L10N: dict[str, dict[str, str]] = {
    "At Le Mistral, Margaux leans over the zinc counter and asks you something.": {
        "de": "Im Mistral beugt sich Margaux über den Tresen und fragt dich etwas.",
        "fr": "Au Mistral, Margaux se penche au-dessus du zinc et vous pose une question.",
    },
    "Romy texts you from the newsroom and wants a quick answer.": {
        "de": "Romy schreibt dir aus der Redaktion und will schnell eine Antwort.",
        "fr": "Romy vous écrit depuis la rédaction et veut une réponse rapide.",
    },
    "At the canal market, Marin turns to you with a question.": {
        "de": "Auf dem Markt am Kanal dreht sich Marin mit einer Frage zu dir um.",
        "fr": "Au marché du canal, Marin se tourne vers vous avec une question.",
    },
    "Lila calls you from her classroom during the break.": {
        "de": "Lila ruft dich in der Pause aus ihrem Klassenzimmer an.",
        "fr": "Lila vous appelle de sa classe pendant la récréation.",
    },
    "Gus sends you a message from his loft.": {
        "de": "Gus schickt dir eine Nachricht aus seinem Loft.",
        "fr": "Gus vous envoie un message depuis son loft.",
    },
}


#: WP-103 T3: what every drill asks for, in the learner's language — the meaning of
#: the sentence to produce («Build: "Lila is looking for a big poster."»). The
#: meaning is the frame's English gloss, kept in the English goal only (QA-FORGE);
#: a German goal quotes the item's German meaning (FORGE-DE, ``_GOALS_DE_MEANING``),
#: a French goal says what to do without one («Corrige l’erreur dans la phrase.»).
_GOALS: dict[str, dict[str, str]] = {
    "build": {
        "en": 'Build: "{meaning}"',
        "de": "Bau den Satz.",
        "fr": "Remets les mots dans l’ordre.",
    },
    "fill": {
        "en": 'Complete: "{meaning}"',
        "de": "Ergänze den Satz mit der richtigen Form.",
        "fr": "Complète la phrase avec la forme qui convient.",
    },
    "repair": {
        "en": 'It should say: "{meaning}"',
        "de": "Korrigiere den Fehler im Satz.",
        "fr": "Corrige l’erreur dans la phrase.",
    },
    "pick": {
        "en": 'Which one says "{meaning}"?',
        "de": "Welcher Satz ist richtig?",
        "fr": "Quelle phrase est correcte ?",
    },
    "say": {
        "en": 'Say in French: "{meaning}"',
        "de": "Schreib einen eigenen kurzen Satz auf Französisch, mit dieser Regel.",
        "fr": "Écris une courte phrase à toi en français, avec cette règle.",
    },
    "reply": {
        "en": 'Reply in French: "{meaning}"',
        "de": "Antworte auf Französisch, mit dieser Regel.",
        "fr": "Réponds en français, avec cette règle.",
    },
    "message": {
        "en": 'A short message in French: "{meaning}"',
        "de": "Schreib eine kurze Nachricht auf Französisch, mit dieser Regel.",
        "fr": "Écris un court message en français, avec cette règle.",
    },
    "judge": {
        "en": "Is this sentence correct?",
        "de": "Ist der Satz richtig?",
        "fr": "Cette phrase est-elle correcte ?",
    },
    # #542: a correct sentence to turn into another one. Never an «error» goal:
    # its source holds no mistake. The item's own instruction says into what.
    "rewrite": {
        "en": "Rewrite the sentence.",
        "de": "Schreib den Satz um.",
        "fr": "Récris la phrase.",
    },
}

#: #542: the task a transform item declares (``type``) → its goal. The goal is a
#: function of this table, never of the item's shape (a ``source`` and an
#: ``expected_answer`` are there on a repair and on a rewrite alike). Only
#: ``repair`` may say «error»: it is the only kind whose source contains one. The
#: model schema's enum (``atelier.ATELIER_EXERCISE_RESPONSE_FORMAT``) and the
#: generator contract are built from the keys, so a new kind cannot be added
#: without choosing its goal.
TASK_GOAL_KINDS: dict[str, str] = {
    "directed_rewrite": "rewrite",
    "contrast_rewrite": "rewrite",
    "repair_rewrite": "repair",
}
TRANSFORM_TASK_KINDS: tuple[str, ...] = tuple(TASK_GOAL_KINDS)


#: FORGE-DE: the German goals when the item has a German meaning (``BankItem.de``):
#: the translate steps come back («Sag auf Französisch: „…“»), in German only.
_GOALS_DE_MEANING: dict[str, str] = {
    "build": "Bau den Satz: „{meaning}“",
    "fill": "Ergänze den Satz: „{meaning}“",
    "repair": "Gemeint ist: „{meaning}“",
    "pick": "Welcher Satz sagt: „{meaning}“?",
    "say": "Sag auf Französisch: „{meaning}“",
    "reply": "Antworte auf Französisch: „{meaning}“",
    "message": "Schreib eine kurze Nachricht auf Französisch mit der Idee „{meaning}“.",
}


#: NATIVE-MEANING (owner, 2026-10-16): from B1 the chrome is French, and a build or
#: a fill with no meaning at all was guesswork («Un mot est en trop» — but which
#: sentence?). The French goal then quotes the learner's own language: the meaning
#: is content, not chrome, and every learner learns from their own language.
_GOALS_FR_NATIVE_MEANING: dict[str, str] = {
    "build": "Construis la phrase : « {meaning} »",
    "fill": "Complète la phrase : « {meaning} »",
    "repair": "La phrase veut dire : « {meaning} »",
    "pick": "Quelle phrase veut dire « {meaning} » ?",
}


def goal_l10n(
    kind: str,
    meaning: str | None = None,
    meaning_de: str | None = None,
    context: dict[str, str] | None = None,
) -> dict[str, str]:
    """``{en, de, fr}`` for one drill goal (WP-103 T3); with ``meaning_de`` the
    German goal quotes the German meaning (FORGE-DE).

    ``context`` (#296) is what the learner reads *before* the quote when the item
    sits in a short exchange («Marin asks how old Lila is.» «Build: "She is 41
    years old."»): said in the goal, never inside the quotation marks, so the quote is
    exactly the sentence to produce. A language whose goal quotes no meaning has
    nothing to set the context against and gets none."""

    table = _GOALS[kind]
    out = {language: template.format(meaning=meaning or "").strip() for language, template in table.items()}
    if meaning_de and kind in _GOALS_DE_MEANING:
        out["de"] = _GOALS_DE_MEANING[kind].format(meaning=meaning_de.strip())
        if (context or {}).get("de"):
            out["de"] = f"{context['de']} {out['de']}"
    if (context or {}).get("en") and meaning:
        out["en"] = f"{context['en']} {out['en']}"
    return out


def _goal(
    kind: str,
    meaning: str | None = None,
    meaning_de: str | None = None,
    context: dict[str, str] | None = None,
) -> dict[str, Any]:
    """The goal fields a bank item carries: ``goal_native`` (English, the default)
    and ``goal_l10n``; the learner's language is picked on the way out
    (:func:`with_goal`)."""

    l10n = goal_l10n(kind, meaning, meaning_de, context)
    return {"goal_native": l10n["en"], "goal_l10n": l10n}


def _meaning_l10n(item: BankItem) -> dict[str, Any]:
    """FORGE-DE: the item's meaning per language (German only where it is reliable)."""

    # NATIVE-MEANING: the English meaning always rides along — a French-chrome
    # learner of any other language reads it when there is no German.
    if item.de:
        return {"meaning_l10n": {"en": item.en, "de": item.de}}
    return {"meaning_l10n": {"en": item.en}} if item.en else {}


#: Rounds/modes whose item must say what to produce (the WP-103 contract).
GOAL_REQUIRED_MODES = frozenset({"word_bank", "fill", "transform", "rewrite", "tiles", "unscramble"})


def _is_judgement(item: dict[str, Any]) -> bool:
    if item.get("classify_kind"):
        return item.get("classify_kind") == "judgement"
    labels = [normalize(label) for label in item.get("labels") or [] if isinstance(label, str)]
    return sorted(labels) == sorted([normalize("Correct"), normalize("À corriger")])


def _goal_kind(item: dict[str, Any]) -> str | None:
    """Which drill a stored item is, for a goal it does not carry."""

    if item.get("personal"):
        # «Ta phrase» carries its own goal in every language; it is not a
        # bank repair whose goal is rebuilt from a meaning.
        return "mine"
    declared = TASK_GOAL_KINDS.get(str(item.get("type") or ""))
    if declared:
        # #542: the task the item declares, before anything its shape suggests.
        return declared
    if _is_judgement(item):
        return "judge"
    if item.get("classify_kind") == "minimal_pair":
        return "pick"
    if "answer_tokens" in item:
        return "build"
    if "expected_answer" in item and (item.get("wrong_span") or item.get("source_fr")):
        # #542: a repair is a sentence that *carries* its mistake (the bank's
        # repair item marks it); a bare source and answer prove nothing.
        return "repair"
    if "choices" in item or "blank" in item:
        return "fill"
    return None


#: P10: what a word bank's ``meaning_cue`` must never be — the generator's own ask
#: («Express a complete sentence in French using pronoun choice; use every target chip
#: once.»), which a B1 learner read quoted as the sentence to build.
_INSTRUCTION_CUE = re.compile(
    r"^\s*express\s+(a|an|the)\b|\btarget chips?\b|\bcomplete sentence in french\b"
    r"|^\s*build the (full )?french sentence\b|\bthe target grammar\b",
    re.IGNORECASE,
)


def meaning_cue_text(value: Any) -> str:
    """A word bank's meaning cue as a learner may read it: the sentence's meaning with
    no «Express:» prefix, or ``""`` when the cue is an instruction, not a meaning (P10).
    An empty cue means the card states its task line alone."""

    text = re.sub(r"^\s*express\s*:\s*", "", str(value or ""), flags=re.IGNORECASE).strip()
    if not text or _INSTRUCTION_CUE.search(text):
        return ""
    return text


def _without_gloss(prompt: Any, meaning: Any) -> Any:
    """«Je reste ___ (I stay …)» → «Je reste ___»: the bank's English gloss off a French prompt."""

    if not isinstance(prompt, str) or not isinstance(meaning, str) or not meaning.strip():
        return prompt
    tail = f"({meaning.strip()})"
    stripped = prompt.rstrip()
    return stripped[: -len(tail)].rstrip() if stripped.endswith(tail) else prompt


def with_goal(item: dict[str, Any], language: Any = None, native: Any = None) -> dict[str, Any]:
    """``item`` with ``goal_native`` in the learner's language, and ``source_fr``
    for a repair (WP-103 T3). An item written before WP-103 — the séance's model
    sets, the curated fallbacks — gets its goal from what it already carries: a
    word bank's ``meaning_cue``, a repair's or a fill's ``meaning``.

    QA-FORGE (2026-10-03): for a German or French learner nothing English is
    served — the meaning cue (an English gloss) is dropped, the instruction is
    the localized one, a gloss in brackets leaves the French prompt, and a
    judgement's two answers carry their labels (``label_l10n``).

    NATIVE-MEANING: a French-chrome learner whose own language is ``native``
    reads the item's meaning in that language in the goal (build, fill, repair,
    pick), when the item carries one."""

    if not isinstance(item, dict):
        return item
    out = dict(item)
    code = mother_tongue(language)
    if code not in {"en", "de", "fr"}:
        code = "en"
    # No native language given: no meaning cue (the French-only goal), not English.
    own = mother_tongue(native) if str(native or "").strip() else ""
    if "meaning_cue" in out:
        # P10: a set stored before carries «Express: …» or the generator's ask; the
        # learner reads the meaning or nothing, never the instruction.
        out["meaning_cue"] = meaning_cue_text(out["meaning_cue"])
    _with_fallback_task(out, code)
    # R5: rebuilt below with the goal that quotes them; a stored set's are never kept.
    out.pop("goal_native_marks", None)
    kind = _goal_kind(out)
    l10n = out.get("goal_l10n") if isinstance(out.get("goal_l10n"), dict) else None
    if kind == "judge":
        # A stored judgement may still carry the old two-clause ask.
        l10n = goal_l10n("judge")
        out["goal_l10n"] = l10n
        out["label_l10n"] = JUDGEMENT_LABELS
    elif not out.get("label_l10n") and isinstance(out.get("labels"), list):
        # #196: a stored classify set (the fallback's) keeps its English answer keys;
        # the learner reads each in their own language.
        table = label_table(out["labels"])
        if table:
            out["label_l10n"] = table
    if l10n:
        out["goal_native"] = l10n.get(code) or l10n.get("en") or out.get("goal_native")
    elif kind == "rewrite":
        out["goal_native"] = goal_l10n("rewrite")[code]
    elif not out.get("goal_native"):
        meaning = str(out.get("meaning_cue") or out.get("meaning") or "").strip()
        if meaning and kind in {"build", "repair", "fill"}:
            out["goal_native"] = goal_l10n(kind, meaning).get(code) or goal_l10n(kind, meaning)["en"]
    if out.get("source") and not out.get("source_fr") and ("expected_answer" in out) and kind != "rewrite":
        out["source_fr"] = out["source"]
    key = out.get("instruction_key")
    if isinstance(key, str) and out.get("instruction") in _RETIRED_INSTRUCTIONS.get(key, ()):
        # #780: a set stored before reads the current cue (no «today's» on a review).
        out["instruction"] = INSTRUCTIONS_L10N[key]["en"]
        out.pop("instruction_l10n", None)
    if isinstance(key, str) and key in INSTRUCTIONS_L10N:
        table = dict(out.get("instruction_l10n") or {}) if isinstance(out.get("instruction_l10n"), dict) else {}
        out["instruction_l10n"] = {**INSTRUCTIONS_L10N[key], **{k: v for k, v in table.items() if k == "en"}}
    elif not isinstance(out.get("instruction_l10n"), dict):
        copied = _copy_instruction_table(key, out.get("instruction"))
        if copied:
            out["instruction_l10n"] = copied
    meanings = out.get("meaning_l10n") if isinstance(out.get("meaning_l10n"), dict) else {}
    native_meaning = str(meanings.get(code) or "").strip() if code != "en" else ""
    own_meaning = ""
    if code == "fr" and own and own != "fr":
        # The bank's meanings are German and English; a learner of another
        # language (Spanish, Italian…) reads the English, as the on-demand
        # translation's floor does. Stored sets carry it as an English cue.
        own_meaning = str(
            meanings.get(own) or meanings.get("en") or out.get("meaning_cue") or out.get("meaning") or ""
        ).strip()
    if code != "en":
        # The bank's meaning cues and stored sets' cues are English; FORGE-DE:
        # a German meaning, when the item carries one, takes their place.
        context = out.get("context_l10n") if isinstance(out.get("context_l10n"), dict) else None
        if kind in {"build", "repair", "fill", "pick", "rewrite"}:
            out["goal_native"] = goal_l10n(kind, None, native_meaning or None, context).get(code)
        if "answer_tokens" in out:
            out["meaning_cue"] = native_meaning or None
            if isinstance(key, str) and key in INSTRUCTIONS_L10N:
                out["prompt"] = INSTRUCTIONS_L10N[key][code]
                out["goal_native"] = out["prompt"]
            else:
                out["prompt"] = out["goal_native"]
            if native_meaning:
                out["goal_native"] = goal_l10n("build", None, native_meaning, context).get(code)
        if own_meaning and kind in _GOALS_FR_NATIVE_MEANING:
            goal = _GOALS_FR_NATIVE_MEANING[kind].format(meaning=own_meaning)
            said_before = str((context or {}).get(own) or (context or {}).get("en") or "").strip()
            if said_before and kind == "build":
                goal = f"{said_before} {goal}"
            if key == "forge.word_bank":
                goal = f"{goal} Un mot est en trop."
            out["goal_native"] = goal
            # R5 (CI walk of 19 Nov): the quoted meaning and the line said before it are the
            # learner's own language inside a French goal; the screen marks them with `lang`,
            # the French around them stays interface.
            out["goal_native_marks"] = [
                *(
                    [{"text": said_before, "lang": own if (context or {}).get(own) else "en"}]
                    if said_before and kind == "build"
                    else []
                ),
                {"text": own_meaning, "lang": own if meanings.get(own) else "en"},
            ]
            if "answer_tokens" in out:
                # The word bank's one headline cue: the meaning, not the bare ask.
                out["prompt"] = goal
        if isinstance(key, str) and key in INSTRUCTIONS_L10N and "instruction" in out:
            out["instruction"] = INSTRUCTIONS_L10N[key][code]
        meaning = out.pop("meaning", None)
        if kind in {"fill", "judge"}:
            gloss_free = _without_gloss(out.get("prompt"), meaning)
            if native_meaning and gloss_free != out.get("prompt"):
                gloss_free = f"{gloss_free} ({native_meaning})"
            out["prompt"] = gloss_free
        if native_meaning:
            out["meaning"] = native_meaning
        if isinstance(out.get("meaning_l10n"), dict):
            out["meaning_l10n"] = {code: native_meaning} if native_meaning else None
            if out["meaning_l10n"] is None:
                out.pop("meaning_l10n")
        # The English column of the context stays on the server too (#296).
        out.pop("context_l10n", None)
        # The English column of every table stays on the server: the served
        # prompt and instruction are the learner's own.
        for field in ("prompt", "instruction"):
            table = out.get(f"{field}_l10n")
            if isinstance(table, dict) and isinstance(table.get(code), str) and table[code].strip():
                out[field] = table[code]
        for field in ("goal_l10n", "prompt_l10n", "instruction_l10n"):
            if isinstance(out.get(field), dict):
                out[field] = {lang: text for lang, text in out[field].items() if lang != "en"}
        if isinstance(out.get("label_l10n"), dict):
            out["label_l10n"] = {code: out["label_l10n"].get(code)}
        scene = out.get("scene")
        if isinstance(scene, dict) and isinstance(scene.get("lines"), list):
            out["scene"] = {
                **scene,
                "lines": [
                    {k: v for k, v in line.items() if k != "en"} if isinstance(line, dict) else line
                    for line in scene["lines"]
                ],
            }
        coach = out.get("coach")
        if isinstance(coach, dict) and isinstance(coach.get("family_title"), dict):
            out["coach"] = {**coach, "family_title": {code: coach["family_title"].get(code)}}
    return out


def _with_fallback_task(out: dict[str, Any], code: str) -> None:
    """#196: a La Forge fallback task («A friend asks for one concrete update about
    today…») in the learner's language. A set stored before its task carried a table
    holds only the English sentence (or, for the generic speak task, a French one):
    the table is looked up from that text, and the task is read from the learner's
    column. Any other prompt (a French sentence, a model's task) is left alone."""

    if isinstance(out.get("prompt_l10n"), dict):
        return
    from app.services.learner_copy import fallback_prompt_table

    table = fallback_prompt_table(out.get("prompt"))
    if table:
        out["prompt_l10n"] = table
        out["prompt"] = table.get(code) or table["en"]


def _copy_instruction_table(key: Any, instruction: Any) -> dict[str, str] | None:
    """An instruction that is a ``learner_copy`` row (by its key, or by the English a
    cached set stored) in every chrome language. La Forge serves its items through
    :func:`public_item` only, so a fallback item's «Use the target grammar visibly in
    your answer.» reached a French learner in English (#196)."""

    from app.services.learner_copy import LEARNER_COPY, key_for_english, learner_text

    if not (isinstance(key, str) and key in LEARNER_COPY):
        key = key_for_english(instruction) if isinstance(instruction, str) and instruction.strip() else None
    if key is None:
        return None
    return {language: learner_text(key, language) for language in ("en", "de", "fr")}


#: The pseudo-scenes La Forge wrapped round every production item until WP-103 T11
#: («Romy texts you from the newsroom…»), in every language they were written in.
#: They came from nowhere in the learner's story; a stored item still carrying one
#: is served without it (:func:`without_frames`). WP-104 gives frames from today.
_RETIRED_FRAMES: tuple[str, ...] = ()


def _strip_frame(text: Any) -> Any:
    if not isinstance(text, str):
        return text
    stripped = text
    for frame in _RETIRED_FRAMES:
        if stripped.startswith(frame):
            stripped = stripped[len(frame):].lstrip()
    return stripped


def without_frames(node: Any) -> Any:
    """``node`` (an item, a set payload) with every retired pseudo-scene removed
    from its prompts (WP-103 T11)."""

    if isinstance(node, list):
        return [without_frames(child) for child in node]
    if not isinstance(node, dict):
        return node
    out = {key: without_frames(value) for key, value in node.items()}
    if isinstance(out.get("prompt"), str):
        out["prompt"] = _strip_frame(out["prompt"])
    if isinstance(out.get("prompt_l10n"), dict):
        out["prompt_l10n"] = {key: _strip_frame(value) for key, value in out["prompt_l10n"].items()}
    return out


#: Keys an item carries for the server only: the follow-up's key (WP-103 T8) and
#: a curated judgement's corrected sentence (issue #104).
_PRIVATE_ITEM_KEYS = ("follow_up_key", "judgement_fix_fr")


def public_item(item: Any, language: Any = None, native: Any = None) -> Any:
    """A served item: its goal in the learner's language, no retired frame, and none
    of the keys the server keeps for itself (WP-103 T3/T8/T11)."""

    if not isinstance(item, dict):
        return item
    from app.services.no_address import unaddressed_served

    # 12 Nov 2026: a build or write item is said to nobody — an item stored before is
    # served without its name too (and graded the same way: ``AtelierCorrectionService``).
    # R2 (walk of 17 Nov): so is a fill, a pair and a judgement.
    item = unaddressed_served(item) or item
    if item.get("min_words") is not None and isinstance(item.get("example_answer"), str):
        # R2 (walk of 17 Nov): a free card's floor never exceeds its own model answer.
        from app.services.free_card_contract import word_floor

        floor = word_floor(item.get("min_words"), [item["example_answer"], *(item.get("accepted_answers") or [])])
        if floor is not None and floor != item.get("min_words"):
            item = {**item, "min_words": floor}
    out = with_goal(without_frames(item), language, native)
    for key in _PRIVATE_ITEM_KEYS:
        out.pop(key, None)
    if isinstance(out.get("word_help"), list):
        # Issue 1101: each word's meaning in the learner's own language, or the word is left out.
        own = mother_tongue(native if native is not None else language)
        shown = [
            {"fr": row["fr"], **({"gender": row["gender"]} if row.get("gender") else {}), "gloss": row["gloss"][own], "lang": own}
            for row in out["word_help"]
            if isinstance(row, dict) and isinstance(row.get("gloss"), dict) and row["gloss"].get(own)
        ]
        out.pop("word_help")
        if shown:
            out["word_help"] = shown
    return out


def public_payload(node: Any, language: Any = None, native: Any = None) -> Any:
    """:func:`public_item` over a whole exercise-set payload."""

    if isinstance(node, list):
        return [public_payload(child, language, native) for child in node]
    if not isinstance(node, dict):
        return node
    out = {key: public_payload(value, language, native) for key, value in node.items()}
    if "id" in out and any(key in out for key in ("prompt", "tokens", "source", "labels", "choices")):
        out = public_item(out, language, native)
    elif isinstance(out.get("prompt"), str) and isinstance(out.get("requirements"), list):
        out = _served_paragraph_task(out, language)
    return out


def _served_paragraph_task(node: dict[str, Any], language: Any) -> dict[str, Any]:
    """The paragraph round («produce») is no item, but its task is a cue like an
    item's (#196): read in the learner's language when it is a fallback task, with no
    English column left for a German or French learner."""

    code = mother_tongue(language)
    if code not in {"en", "de", "fr"}:
        code = "en"
    out = dict(node)
    _with_fallback_task(out, code)
    table = out.get("prompt_l10n")
    if isinstance(table, dict) and isinstance(table.get(code), str) and table[code].strip():
        out["prompt"] = table[code]
        if code != "en":
            out["prompt_l10n"] = {lang: text for lang, text in table.items() if lang != "en"}
    return out


def _cue_l10n(key: str, item: BankItem, *, scene: str | None = None) -> dict[str, str]:
    """``{en, de, fr}`` for one cue template (WP-S6). A situation with no
    authored translation is left out of that language rather than mixed in."""

    out: dict[str, str] = {}
    for language, template in _CUES[key].items():
        where = ""
        if scene is not None:
            where = scene if language == "en" else _SCENES_L10N.get(scene, {}).get(language, "")
        meaning = item.en
        if language == "de" and item.de and key in _CUES_DE_MEANING:
            template, meaning = _CUES_DE_MEANING[key], item.de
        out[language] = template.format(meaning=meaning, scene=where).strip()
    return out


_RETIRED_FRAMES = tuple(
    sorted(
        set(_SCENES_L10N)
        | {text for row in _SCENES_L10N.values() for text in row.values()},
        key=len,
        reverse=True,
    )
)


def _item_id(unit: str, item: BankItem, mode: str) -> str:
    return f"{unit.lower().replace('_', '-')}-{mode}-{item.fingerprint[:10]}"


#: A title's full stop («M. Marchand», «Mme Dupont») ends no sentence.
_TITLE = r"(?<!\bM\.)(?<!\bMM\.)(?<!\bMme\.)(?<!\bMlle\.)(?<!\bDr\.)(?<!\bMr\.)(?<!\bMrs\.)(?<!\bMs\.)"
_SENTENCE_BREAK = re.compile(r"(?<=[.!?…])" + _TITLE + r"\s+")
_SENTENCE_END = re.compile(r"(?:(?<=[!?…])|(?<=\.)" + _TITLE + r")(?:\s+|$)")


def _split_sentences(text: str) -> list[str]:
    return [part for part in _SENTENCE_BREAK.split(str(text or "").strip()) if part.strip()]


@dataclass(frozen=True)
class AnswerScope:
    """#296: what a production prompt asks the learner to write, out of an item whose
    frame is a short exchange («Marin demande l'âge de Lila. Elle a quarante et un ans.»;
    #1126: never the learner's own age, which no pool knows).

    The *answer sentence* is the one that carries the rule's target; the sentences
    before it are *context*, read in the goal but never built or typed. Every
    answer the learner is asked for is judged against this sentence, so the
    prompt's quotation marks, the tray and the key are the same sentence."""

    sentence: str
    accepted: tuple[str, ...]
    en: str
    de: str | None
    context: dict[str, str]


def answer_scope(item: BankItem) -> AnswerScope | None:
    """The answer sentence of ``item`` with its context, or ``None`` when the
    French and English sentences cannot be told apart one for one (such an item
    is not posed as a build: its target would be longer than its prompt)."""

    french = _split_sentences(item.sentence)
    if len(french) <= 1:
        return AnswerScope(item.sentence, item.accepted, item.en, item.de, {})
    english = _split_sentences(item.en)
    if len(english) != len(french):
        return None
    index = min(len(_SENTENCE_END.findall(item.prefix)), len(french) - 1)
    if item.target.casefold() not in french[index].casefold():
        return None
    german = _split_sentences(item.de) if item.de else []
    de_ok = len(german) == len(french)
    accepted: list[str] = [french[index]]
    for sentence in item.accepted:
        parts = _split_sentences(sentence)
        if len(parts) == len(french) and parts[index] not in accepted:
            accepted.append(parts[index])
    context: dict[str, str] = {}
    if index:
        context["en"] = " ".join(english[:index])
        if de_ok:
            context["de"] = " ".join(german[:index])
    return AnswerScope(french[index], tuple(accepted), english[index], german[index] if de_ok else None, context)


def _answer_key(item: BankItem, accepted: Iterable[str] | None = None) -> dict[str, Any]:
    return {
        "bank_unit": item.unit,
        "target_span": item.target,
        "accepted_answers": list(item.accepted if accepted is None else accepted),
        "bank_frame": item.frame_id,
        "bank_fingerprint": item.fingerprint,
    }


def _scramble(values: list[str], key: str) -> list[str]:
    keyed = sorted(values, key=lambda value: hashlib.sha256(f"{key}:{value}".encode()).hexdigest())
    return keyed


def _item_errors(mode: str, payload: dict[str, Any]) -> list[str]:
    """The séance's own per-item validators (one implementation, never a copy)."""

    from app.services.atelier import (  # lazy: atelier imports this module
        AtelierExerciseGenerator,
        _contains_blank_marker,
        _join_french_tokens,
        _multiset_subset,
        _transform_noop_errors,
    )
    from app.services.atelier import _normalize as atelier_normalize

    if mode == "fill":
        return AtelierExerciseGenerator._fill_quality_errors(payload)
    if mode == "classify":
        errors = AtelierExerciseGenerator._classify_quality_errors(payload)
        if atelier_normalize(payload.get("correct_label")) not in {atelier_normalize(label) for label in payload.get("labels") or []}:
            errors.append("correct_label is not one of labels")
        return errors
    if mode == "word_bank":
        errors = AtelierExerciseGenerator._word_bank_quality_errors(payload)
        tokens, answer_tokens = payload.get("tokens") or [], payload.get("answer_tokens") or []
        if _contains_blank_marker(payload.get("prompt")) or any(_contains_blank_marker(token) for token in tokens):
            errors.append("blank marker")
        if not _multiset_subset(answer_tokens, tokens):
            errors.append("answer not buildable")
        if atelier_normalize(payload.get("correct_answer")) != atelier_normalize(_join_french_tokens(answer_tokens)):
            errors.append("answer does not match its tokens")
        return errors
    if mode == "transform":
        return _transform_noop_errors(payload)
    return []


def _checked(mode: str, payload: dict[str, Any]) -> dict[str, Any] | None:
    return None if _item_errors(mode, payload) else payload


def target_answers(item: BankItem) -> list[str]:
    """#174/#235: every way to fill the item's gap that is right, the key first.

    ``item.accepted`` lists whole sentences (the frame's authored orders and a
    noun's French alternatives: «un tableau» / «une peinture» for «a painting»).
    A gap is answered with the target span only, so each accepted sentence that
    differs from the key only inside the gap gives the span that stood there. One
    list per item, whatever the rung that poses it."""

    spans = [item.target]
    for sentence in item.accepted:
        if not (sentence.startswith(item.prefix) and sentence.endswith(item.suffix)):
            continue
        if len(sentence) <= len(item.prefix) + len(item.suffix):
            continue
        span = sentence[len(item.prefix): len(sentence) - len(item.suffix)].strip()
        if span and normalize(span) not in {normalize(known) for known in spans}:
            spans.append(span)
    return spans


def fill_item(item: BankItem, *, lesson_external_id: str | None = None) -> dict[str, Any] | None:
    # R2 (walk of 17 Nov): the sentence to complete is said to nobody («Tu ___ prêt ?»).
    bare = without_vocative(item)
    if bare is None:
        return None
    item = bare
    prompt = f"{item.prefix}___{item.suffix}".strip()
    if contains_phrase(fill_blank(prompt, " ", count=0), item.target):
        return None
    if item.gloss:
        prompt = f"{prompt} ({item.en})"
    choices = [item.target, *item.traps[:2]]
    if len({normalize(choice) for choice in choices}) < 2:
        return None
    payload = {
        "id": _item_id(item.unit, item, "fill"),
        "prompt": prompt,
        "choices": _scramble(choices, item.fingerprint),
        "correct_answer": item.target,
        "meaning": item.en,
        **_meaning_l10n(item),
        **_goal("fill", item.en, item.de),
        **_answer_key(item),
    }
    payload["accepted_answers"] = target_answers(item)
    if lesson_external_id:
        payload["lesson_external_id"] = lesson_external_id
    return _checked("fill", payload)


def classify_item(item: BankItem, *, show_correct: bool, lesson_external_id: str | None = None) -> dict[str, Any] | None:
    # R2 (walk of 17 Nov): the sentence to judge is said to nobody («Il part à Lille demain.»).
    bare = without_vocative(item)
    if bare is None:
        return None
    item = bare
    prompt = item.sentence if show_correct else item.wrong_sentences[0]
    if item.gloss:
        prompt = f"{prompt} ({item.en})"
    label = "Correct" if show_correct else "À corriger"
    payload = {
        "id": _item_id(item.unit, item, "classify"),
        "prompt": prompt,
        "labels": ["Correct", "À corriger"],
        "correct_label": label,
        "correct_answer": label,
        "classify_kind": "judgement",
        "label_l10n": JUDGEMENT_LABELS,
        "meaning": item.en,
        **_meaning_l10n(item),
        **_goal("judge"),
        **_answer_key(item),
    }
    payload["accepted_answers"] = [label]
    if not show_correct:
        # WP-103 T8: a sentence sorted «À corriger» is then corrected. The key of
        # that follow-up rides on the item (``classify_follow_up`` reads it once the
        # sort is answered); the served item leaves it out (``public_item``).
        payload["source_fr"] = item.wrong_sentences[0]
        payload["follow_up_key"] = {
            "corrected_fr": item.sentence,
            "accepted_fr": list(item.accepted),
            "meaning": item.en,
            **_meaning_l10n(item),
            "wrong_span": item.traps[0] if item.traps else "",
            "target_span": item.target,
        }
    if lesson_external_id:
        payload["lesson_external_id"] = lesson_external_id
    return _checked("classify", payload)


def label_table(labels: Any) -> dict[str, dict[str, str]]:
    """``label_l10n`` for classify labels that are stored answer keys: for each label
    that is the English column of a ``learner_copy`` row, its text in every chrome
    language (#196). A label with no row (a French sentence, a pair's option) has no
    entry and is shown as stored.

    The stored label stays the key the answer is compared with; only what the learner
    reads on the button is localized, so a set generated once serves every language."""

    from app.services.learner_copy import key_for_english, learner_text

    table: dict[str, dict[str, str]] = {"en": {}, "de": {}, "fr": {}}
    for label in labels if isinstance(labels, list) else []:
        key = key_for_english(label) if isinstance(label, str) else None
        if key is None:
            continue
        for language in table:
            table[language][label] = learner_text(key, language)
    return table if any(table.values()) else {}


def judgement_item(item_id: str, sentence: str, *, fix: str | None = None) -> dict[str, Any] | None:
    """A «Correct» / «À corriger» sort of one sentence; ``fix`` is its right form when
    the sentence is wrong (a sentence sorted «À corriger» is then corrected, like every
    judgement: :func:`classify_item`). For a unit the bank has no sentences for (#196)."""

    from app.services.answer_acceptance import addressed_names, strip_vocative

    # R2 (walk of 17 Nov): the sentence to judge, and its fix, are said to nobody.
    names = [*addressed_names(sentence), *(addressed_names(fix) if fix else [])]
    if names:
        sentence = strip_vocative(sentence, names)
        fix = strip_vocative(fix, names) if fix else fix
        if addressed_names(sentence) or len(re.findall(r"[^\W\d_]+", sentence)) < MIN_WORDS_WITHOUT_ADDRESS:
            return None
    label = "À corriger" if fix else "Correct"
    payload: dict[str, Any] = {
        "id": item_id,
        "prompt": sentence,
        "labels": ["Correct", "À corriger"],
        "correct_label": label,
        "correct_answer": label,
        "classify_kind": "judgement",
        "label_l10n": JUDGEMENT_LABELS,
        "accepted_answers": [label],
        **_goal("judge"),
    }
    if fix:
        payload["source_fr"] = sentence
        payload["follow_up_key"] = {"corrected_fr": fix, "accepted_fr": [fix], "meaning": "", "wrong_span": "", "target_span": ""}
    return _checked("classify", payload)


def pair_item(item: BankItem, *, lesson_external_id: str | None = None) -> dict[str, Any] | None:
    """The minimal pair («discriminate»), as a classify variant: which one says …?
    Both sentences are said to nobody (R2, walk of 17 Nov)."""

    bare = without_vocative(item)
    if bare is None:
        return None
    item = bare
    wrong = item.wrong_sentences[0]
    if normalize(wrong) == normalize(item.sentence):
        return None
    prompt = f'Which sentence says: "{item.en}"'
    payload = {
        "id": _item_id(item.unit, item, "pair"),
        "prompt": prompt,
        "prompt_l10n": _cue_l10n("pair", item),
        "labels": _scramble([item.sentence, wrong], item.fingerprint),
        "correct_label": item.sentence,
        "correct_answer": item.sentence,
        "classify_kind": "minimal_pair",
        **_meaning_l10n(item),
        **_goal("pick", item.en, item.de),
        **_answer_key(item),
    }
    if lesson_external_id:
        payload["lesson_external_id"] = lesson_external_id
    return _checked("classify", payload)


_PUNCTUATION = frozenset(",.;:!?")


def _tokens(sentence: str) -> list[str]:
    sentence = re.sub(r"[‘’‚‛′`´ʹʻʼ]", "'", sentence)
    return [token for token in re.findall(r"[A-Za-zÀ-ÖØ-öø-ÿ]+(?:['-][A-Za-zÀ-ÖØ-öø-ÿ]+)*|[.,!?;:]", sentence) if token.strip()]


def _join(tokens: list[str]) -> str:
    text = " ".join(token.strip() for token in tokens if token.strip())
    text = re.sub(r"\s+([,.;:!?])", r"\1", text)
    text = re.sub(r"([cdjlmnst])'\s+", r"\1'", text, flags=re.IGNORECASE)
    return re.sub(r"\s+", " ", text).strip()


#: Fewest words a build or write item keeps once its address is taken out
#: («Merci, madame.» → «Merci.» is no sentence to build).
MIN_WORDS_WITHOUT_ADDRESS = 3
_TARGET_MARK = "\x02"


def without_vocative(item: BankItem) -> BankItem | None:
    """Owner decision (12 Nov 2026): ``item`` said to nobody, for a rung where the learner
    builds or writes the sentence (tiles, «Say in French», a repair, the paragraph).

    The frame's vocative twin (:func:`_with_vocative`, «On peut rester chez Lila, Marin.»)
    and a frame that opens on a name both make the learner decide where a name goes,
    which is not the rule. The French, its accepted answers, its ✗ sentences and its
    English and German meanings lose the same address («Wir können bei Lila bleiben.» /
    «On peut rester chez Lila.»), so the tray, the key and the quote stay one sentence.
    R2 (walk of 17 Nov): the recognition rungs (fill, sort, pair) are said to nobody as
    well — every Forge format goes through here. ``None`` when what is left is too
    short to be a sentence or the target cannot be found in it again; the item is then
    not posed as a build."""

    from app.services.answer_acceptance import addressed_names, strip_vocative

    names = addressed_names(item.sentence)
    if not names:
        return item
    voc = dict(item.bindings).get("VOC") or {}
    spoken = [*names, *(str(voc.get(key) or "") for key in ("fr", "en", "deu") if voc.get(key))]

    marked = strip_vocative(f"{item.prefix}{_TARGET_MARK}{item.suffix}", spoken)
    if marked.count(_TARGET_MARK) != 1:
        return None
    prefix, _, suffix = marked.partition(_TARGET_MARK)
    target = item.target
    traps = item.traps
    if not prefix.strip() or re.search(r"[.?!…]\s*$", prefix):
        target = capitalize_first(target)
        traps = tuple(capitalize_first(trap) for trap in traps)
    sentence = f"{prefix}{target}{suffix}"
    if len(re.findall(r"[^\W\d_]+", sentence)) < MIN_WORDS_WITHOUT_ADDRESS or addressed_names(sentence):
        return None
    accepted = tuple(dict.fromkeys([sentence, *(strip_vocative(answer, spoken) for answer in item.accepted)]))
    if any(addressed_names(answer) for answer in accepted):
        return None
    wrong = tuple(finish_sentence(f"{prefix}{trap}{suffix}") for trap in traps)
    de = strip_vocative(item.de, spoken) if item.de else item.de
    if de and de.startswith("Sie ") and not de.startswith("Sie (alle)"):
        de = disambiguate_plural_sie(de, {slot: entry for slot, entry in item.bindings if slot != "VOC"})
    return replace(
        item,
        sentence=sentence,
        target=target,
        traps=traps,
        wrong_sentences=wrong,
        prefix=prefix,
        suffix=suffix,
        en=strip_vocative(item.en, spoken),
        accepted=accepted,
        de=de,
    )


def word_bank_item(item: BankItem, *, lesson_external_id: str | None = None) -> dict[str, Any] | None:
    """A tile build of ``item``.

    #296: the tray, the key and the quoted meaning are one sentence — the one the
    prompt asks for. An exchange's context sentence is said before the quote
    (:func:`answer_scope`). When the answer sentence alone is too short to be a
    build («Quelle journée !»), or the two languages' sentences cannot be matched,
    the whole exchange is the build and the quote holds all of it: the target is
    never longer than what the prompt quotes. The build is said to nobody
    (:func:`without_vocative`)."""

    bare = without_vocative(item)
    if bare is None:
        return None
    item = bare
    scope = answer_scope(item)
    if scope is not None and scope.context:
        built = _word_bank_payload(item, scope, lesson_external_id)
        if built is not None:
            return built
    whole = AnswerScope(item.sentence, item.accepted, item.en, item.de, {})
    return _word_bank_payload(item, whole, lesson_external_id)


def _tiles(tokens: Iterable[str]) -> Counter[str]:
    return Counter(key for key in (normalize(token) for token in tokens) if key)


def _right_spares(accepted: Iterable[str], answer_tokens: list[str], spares: list[str]) -> set[str]:
    """#174: the ``spares`` (folded) that, with the answer's tiles, build another
    right answer — «allé» beside «allée» when the English «you» names no gender.
    Such a tile is not extra. A tile only a sentence the tray cannot build uses
    («petites» for «Les boîtes sont petites» in a tray of «cartons») stays a spare."""

    answer = _tiles(answer_tokens)
    tray = answer + _tiles(spares)
    right: set[str] = set()
    for sentence in accepted:
        needed = _tiles(_tokens(sentence))
        if not needed - tray:
            right |= set(needed - answer)
    return right


#: Subjects whose gender neither the English nor the German gloss shows («I», «you», «we»).
_GENDER_HIDDEN_SUBJECTS = frozenset({"je_f", "tu_f", "nous_f", "vous_f"})


def _feminine_of(masculine: str, feminine: str) -> bool:
    """«parties» is the feminine of «partis», «allée» of «allé»."""

    m, f = masculine.casefold(), feminine.casefold()
    return f in {m + "e", m + "es", m[:-1] + "es" if m.endswith("s") else m + "es"} and f != m


def _gloss_gender_scope(item: BankItem, scope: AnswerScope) -> AnswerScope:
    """Walk of 19 Nov (B1 day 4): «…we had already left early» was built as «nous étions
    déjà parties»: the tray held «parties» and no «partis», so a learner who read the
    gloss's «we» as anyone but a group of women could not build it. When the subject's
    gender is hidden by the gloss and the key's agreement is feminine, the tray is the
    masculine twin the key accepts (the generic form); a typed answer still takes both."""

    if not any(str(entry.get("id") or "") in _GENDER_HIDDEN_SUBJECTS for _slot, entry in item.bindings if isinstance(entry, dict)):
        return scope
    key = _tokens(scope.sentence)
    for other in scope.accepted:
        tokens = _tokens(other)
        if len(tokens) != len(key) or tokens == key:
            continue
        pairs = [(mine, theirs) for mine, theirs in zip(key, tokens, strict=True) if mine != theirs]
        if pairs and all(_feminine_of(theirs, mine) for mine, theirs in pairs):
            return replace(scope, sentence=other)
    return scope


def _word_bank_payload(item: BankItem, scope: AnswerScope, lesson_external_id: str | None) -> dict[str, Any] | None:
    keyed = _gloss_gender_scope(item, scope)
    if keyed is not scope:
        # The rule's span follows the key into its masculine twin.
        twins = dict(zip(_tokens(scope.sentence), _tokens(keyed.sentence), strict=True))
        item = replace(item, target=" ".join(twins.get(word, word) for word in str(item.target or "").split()))
        scope = keyed
    answer_tokens = _tokens(scope.sentence)
    if normalize(_join(answer_tokens)) != normalize(scope.sentence):
        return None
    counts: dict[str, int] = {}
    for token in answer_tokens:
        counts[normalize(token)] = counts.get(normalize(token), 0) + 1
    spares: list[str] = []
    for trap in item.traps:
        for token in _tokens(trap):
            key = normalize(token)
            if not key or token in _PUNCTUATION:
                continue
            if counts.get(key, 0) > 0:
                continue
            if key not in {normalize(spare) for spare in spares}:
                spares.append(token)
        right = _right_spares(scope.accepted, answer_tokens, spares)
        spares = [spare for spare in spares if normalize(spare) not in right]
        if spares:
            break
    # Walk of 19 Nov: the card says «One word is extra», so the tray holds one spare,
    # the trap's first wrong word (the rule's own: «avions» of «nous avions déjà parti»).
    chips = _scramble([*answer_tokens, *spares[:1]], item.fingerprint)
    while chips and chips[0] in {",", ".", ";", ":", "!", "?"}:
        chips = chips[1:] + chips[:1]
    if normalize(_join(chips)) == normalize(scope.sentence) and len(chips) > 2:
        chips = chips[1:] + chips[:1]
    meaning_l10n: dict[str, Any] = {"en": scope.en, **({"de": scope.de} if scope.de else {})}
    payload = {
        "id": _item_id(item.unit, item, "build"),
        "prompt": _INSTRUCTIONS["forge.word_bank" if spares else "forge.word_bank_all"],
        "instruction_key": "forge.word_bank" if spares else "forge.word_bank_all",
        "meaning_cue": scope.en,
        **({"meaning_l10n": meaning_l10n} if scope.en else {}),
        **({"context_l10n": dict(scope.context)} if scope.context else {}),
        **_goal("build", scope.en, scope.de, scope.context),
        "answer_tokens": answer_tokens,
        "tokens": chips,
        "correct_answer": scope.sentence,
        **_answer_key(item, scope.accepted),
    }
    if lesson_external_id:
        payload["lesson_external_id"] = lesson_external_id
    return _checked("word_bank", payload)


def transform_item(item: BankItem) -> dict[str, Any] | None:
    # The learner writes the repaired sentence: it is said to nobody (12 Nov 2026).
    bare = without_vocative(item)
    if bare is None:
        return None
    item = bare
    # The ✗ sentence to repair: never one that still contains the whole
    # answer (a trap that only adds a word, «Vous venez …» for «Venez …»).
    choice = next(
        (
            (source, trap)
            for source, trap in zip(item.wrong_sentences, item.traps, strict=False)
            if normalize(source) != normalize(item.sentence) and not contains_phrase(source, item.sentence)
        ),
        None,
    )
    if choice is None:
        return None
    source, wrong_span = choice
    # #300: the item carries how many words are wrong, so the card says it. A
    # wrong auxiliary drags its agreement along («sommes cherchés» for «avons
    # cherché»): two words, and «the one mistake» would be a promise it breaks.
    from app.services.forge_drills import fix_words

    words = fix_words(source, item.sentence)
    instruction: dict[str, Any] = {"instruction": _INSTRUCTIONS["forge.transform"], "instruction_key": "forge.transform"}
    if words > 1:
        table = {code: text.format(n=words) for code, text in FIX_WORDS_INSTRUCTION_L10N.items()}
        instruction = {"instruction": table["en"], "instruction_l10n": table}
    if item.gloss:
        instruction = {
            "instruction": f'Fix it to say: "{item.en}"',
            "instruction_l10n": _cue_l10n("transform_gloss", item),
        }
    return _checked(
        "transform",
        {
            "id": _item_id(item.unit, item, "repair"),
            "type": "rewrite",
            **instruction,
            "source": source,
            "source_fr": source,
            "wrong_span": wrong_span,
            **({"fix_words": words} if words > 1 else {}),
            "expected_answer": item.sentence,
            "meaning": item.en,
            **_meaning_l10n(item),
            **_goal("repair", item.en, item.de),
            **_answer_key(item),
        },
    )


@lru_cache(maxsize=1)
def _lexicon_lemmas() -> dict[str, Any]:
    path = Path(__file__).resolve().parents[1] / "data" / "lexical" / "fr_core_lexicon.json"
    return dict(json.loads(path.read_text(encoding="utf-8")).get("lemmas") or {})


#: The most words a «Say in French» card helps with.
WORD_HELP_MAX = 4
_HELP_POS = frozenset({"noun", "adjective", "adj", "adverb", "adv"})


def word_help(item: BankItem, sentence: str | None = None) -> list[dict[str, Any]]:
    """The content words a «Say in French: …» card asks for, each with its meaning.

    Issue 1101 (walks of 26 Nov and 4 Dec 2026): from day 2 a beginner's Forge asked
    «Bist du in der Apotheke?» with «pharmacie» never shown. The rule was easy; the
    word blocked it. The card now offers the nouns, adjectives and adverbs of its own
    answer that the lexicon can gloss (the dictionary form; a noun's gender beside it,
    never its article). Never a word inside the rule's own target, never a name. The
    Forge leaves out the ones this learner has met (``forge.unmet_word_help``)."""

    lemmas = _lexicon_lemmas()
    answer = normalize(sentence or item.sentence)
    target = set(normalize(item.target).split())
    found: list[dict[str, Any]] = []
    seen: set[str] = set()

    def offer(word: str) -> None:
        key = unicodedata.normalize("NFC", word.strip().casefold())
        entry = lemmas.get(key)
        if not key or key in seen or not isinstance(entry, dict):
            return
        gloss = {code: str(text).strip() for code, text in (entry.get("gloss") or {}).items() if str(text or "").strip()}
        if str(entry.get("pos") or "") not in _HELP_POS or not gloss:
            return
        seen.add(key)
        found.append({"fr": key, **({"gender": entry["gender"]} if entry.get("gender") in {"m", "f"} else {}), "gloss": gloss})

    for _slot, entry in item.bindings:
        if entry.get("kind") == "person":
            continue
        words = [str(entry.get("lemma") or ""), *re.findall(r"[^\W\d_]+(?:-[^\W\d_]+)*", str(entry.get("fr") or ""))]
        for word in words:
            folded = normalize(word)
            # Only a word of this card's own answer, and never the rule's target.
            if not folded or folded in target or folded[:4] not in answer:
                continue
            offer(word)
    return found[:WORD_HELP_MAX]


def production_prompt(item: BankItem) -> str:
    """WP-103 T11: a plain «Say in French: …». The pseudo-scene that wrapped it
    («Romy texts you from the newsroom…») came from nowhere in the learner's story;
    until WP-104 gives a frame from today's page, there is none."""

    return f'Say in French: "{item.en}"'


def output_item(
    item: BankItem,
    *,
    round_name: str,
    requirement: dict[str, Any],
    coach: dict[str, Any] | None = None,
) -> dict[str, Any] | None:
    """A production item. With a ``coach`` the conversation rung is a two-line
    scene (WP-S5) when the item carries its own question for the coach to ask;
    an item that does not (#176) is the plain task, with no character line."""

    # «Say in French: …» is written or said by the learner: to nobody (12 Nov 2026).
    bare = without_vocative(item)
    if bare is None:
        return None
    item = bare
    if round_name == "conversation" and coach:
        scene = scene_item(item, coach=coach, requirement=requirement)
        if scene is not None:
            return scene
    kind = {"sentence": "short_sentence", "speak": "spoken_response", "conversation": "conversation_turn"}[round_name]
    # R2 (walk of 17 Nov): the floor fits the card's shortest right answer. «Marin demande
    # ton âge. J'ai trente ans.» (since #1126 «… l'âge de Lila. Elle a trente ans.») asked «Ich bin 30 Jahre alt.» against «5–24 words»; the
    # quoted reply alone (:func:`answer_scope`) is three.
    scope = answer_scope(item)
    # Walk of 4 Dec 2026: «Gus fragt, wie alt Romy ist. Sie ist 30 Jahre alt.» stood whole
    # inside the quotation marks and «Elle a trente ans.» was refused for lacking the
    # first sentence. As in a build (#296), the context is said before the quote and the
    # quote, the example and the key are the answer sentence alone.
    asked, context = item, {}
    if scope is not None and scope.context and (scope.de or not item.de):
        asked = replace(item, sentence=scope.sentence, accepted=scope.accepted, en=scope.en, de=scope.de)
        context = scope.context
    words = min(len(answer.split()) for answer in (asked.sentence, *(asked.accepted or ()), *((scope.sentence,) if scope else ())))
    cues = _cue_l10n("say", asked)
    for language, said in context.items():
        if language in cues:
            cues[language] = f"{said} {cues[language]}"
    return {
        "id": _item_id(item.unit, item, round_name),
        "type": kind,
        "instruction": _INSTRUCTIONS[f"forge.{round_name}"],
        "instruction_key": f"forge.{round_name}",
        "prompt": " ".join(filter(None, [context.get("en"), production_prompt(asked)])),
        "prompt_l10n": cues,
        **_meaning_l10n(asked),
        **_goal("say", asked.en, asked.de, context),
        "example_answer": asked.sentence,
        **({"word_help": help_words} if (help_words := word_help(item, asked.sentence)) else {}),
        "requirements": [dict(requirement)],
        "min_words": max(2, min(words - 2, 5)),
        "max_words": max(24, words + 12),
        **_answer_key(item, asked.accepted),
    }


def scene_item(item: BankItem, *, coach: dict[str, Any], requirement: dict[str, Any]) -> dict[str, Any] | None:
    """WP-S5 — the free-use rung as a two-line scene with the rule's coach.

    The coach says a line; the learner replies, and the reply needs the rule.
    The payload is the conversation turn the séance page already renders
    (``character`` byline, ``prompt``) plus the scene itself (``scene.lines``)
    for the coach's portrait; it is graded like any production, locally and
    then by the relecture (WP-S1), against ``example_answer``.
    """

    from app.services.forge_coaches import mini_scene

    scene = mini_scene(item, coach)
    if scene is None:
        return None
    coach_line, reply = scene["lines"][0], scene["reply"]
    words = len(reply.split())
    # R2: the floor fits the card's shortest right answer, never more.
    from app.services.free_card_contract import word_floor
    return {
        "id": _item_id(item.unit, item, "scene"),
        "type": "conversation_turn",
        "instruction": _INSTRUCTIONS["forge.scene"],
        "instruction_key": "forge.scene",
        "prompt": f'{coach["name"]}: « {coach_line["fr"]} » ({coach_line["en"]}) Reply in French: "{scene["reply_en"]}"',
        # QA-FORGE: the coach's line stays French; the ask is the learner's language.
        "prompt_l10n": {
            "en": f'{coach["name"]}: « {coach_line["fr"]} » ({coach_line["en"]}) Reply in French: "{scene["reply_en"]}"',
            # (the ask itself is the instruction, shown as the cue under it)
            "de": f'{coach["name"]}: « {coach_line["fr"]} »',
            "fr": f'{coach["name"]} : « {coach_line["fr"]} »',
        },
        "character": {"id": coach["id"], "name": coach["name"], "register": coach.get("register", "tu")},
        "coach": dict(coach),
        "scene": {"lines": scene["lines"]},
        **_goal("reply", scene["reply_en"], scene.get("reply_de")),
        "example_answer": reply,
        "requirements": [dict(requirement)],
        "min_words": word_floor(max(2, min(words - 2, 5)), [reply]),
        "max_words": max(24, words + 12),
        **_answer_key(item),
        "accepted_answers": [reply],
    }


def produce_block(item: BankItem, model: BankItem, *, requirement: dict[str, Any]) -> dict[str, Any]:
    """The session paragraph: a model line to vary, and a situation that needs the rule.
    Both are said to nobody (:func:`without_vocative`); the caller passes items that keep
    a sentence once their address is out."""

    item = without_vocative(item) or item
    model = without_vocative(model) or model

    return {
        "source_fragment": model.sentence,
        "prompt": f'In two or three French sentences: "{item.en}", and why.',
        "prompt_l10n": _cue_l10n("message", item),
        **_meaning_l10n(item),
        **_goal("message", item.en, item.de),
        "requirements": [dict(requirement)],
        "min_words": 10,
        "max_words": 70,
        "example_answer": item.sentence,
        **_answer_key(item),
    }


def rung_item(rung: str, item: BankItem, *, index: int = 0, requirement: dict[str, Any] | None = None) -> dict[str, Any] | None:
    """One rung's payload item from one bank item (used by tests and the session builder)."""

    if rung == "fill":
        return fill_item(item)
    if rung == "classify":
        return classify_item(item, show_correct=index % 2 == 0)
    if rung == "pair":
        return pair_item(item)
    if rung == "word_bank":
        return word_bank_item(item)
    if rung == "transform":
        return transform_item(item)
    if rung == "production":
        return output_item(item, round_name="sentence", requirement=requirement or {"label": item.unit, "target_count": 1})
    raise KeyError(rung)


def spoils(rung: str, payload_item: dict[str, Any]) -> bool:
    """Does the item's prompt show its own answer? (the no-spoil rule)."""

    if rung == "fill":
        return contains_phrase(fill_blank(payload_item["prompt"], " ", count=0), payload_item["correct_answer"])
    if rung in {"classify", "pair"}:
        return contains_phrase(str(payload_item["prompt"]), payload_item["correct_label"]) and rung == "pair"
    if rung == "word_bank":
        return contains_phrase(str(payload_item["prompt"]) + " " + str(payload_item["meaning_cue"]), payload_item["correct_answer"])
    if rung == "transform":
        shown = f"{payload_item['instruction']} {payload_item['source']}"
        return normalize(payload_item["expected_answer"]) == normalize(payload_item["source"]) or contains_phrase(shown, payload_item["expected_answer"])
    if rung == "production":
        return contains_phrase(str(payload_item["prompt"]), payload_item["example_answer"])
    return False


# --------------------------------------------------------------------------- #
# A séance's exercise payload from the bank
# --------------------------------------------------------------------------- #

#: Sentences one concept's set needs: 3 fill, 3 build, 3 classify, 3 repair,
#: sentence / speak / conversation, and the paragraph's model and idea.
ITEMS_PER_SET = 17
_SPARE_ITEMS = 6


@dataclass
class BankSet:
    payload: dict[str, Any]
    fingerprints: list[str]
    units: list[str]


def _rule_card_sentences(base: dict[str, Any], extra: Iterable[str] = ()) -> set[str]:
    sentences: set[str] = set()
    panel = base.get("rule_panel") or {}
    for example in panel.get("examples") or []:
        sentences.add(fingerprint(str(example)))
    xray = base.get("xray") or {}
    if xray.get("sentence"):
        sentences.add(fingerprint(str(xray["sentence"])))
    for sentence in extra:
        sentences.add(fingerprint(str(sentence)))
    return sentences


def build_bank_set(
    *,
    external_id: str,
    base: dict[str, Any],
    requirement: dict[str, Any],
    seed: Any,
    exclude: Iterable[str] = (),
    known: Iterable[str] = (),
    rule_examples: Iterable[str] = (),
    pool_outputs: dict[str, Any] | None = None,
    story: Iterable[str] = (),
    speaker: str | None = None,
) -> BankSet | None:
    """The whole exercise payload for one concept, from its units' templates.

    ``exclude`` holds fingerprints the learner must not see again (this
    session, the last seven days); the rule card's examples are always
    excluded. ``pool_outputs`` (``output_ladder`` + ``produce`` of a vetted
    shared LLM set) replaces the templated production prompts when given.
    ``speaker`` is the learner's ``address_preference`` (#1029, :meth:`ItemBank.sample`).
    """

    units = units_for_external_id(external_id)
    if not units:
        return None
    bank = default_bank()
    blocked = set(exclude) | _rule_card_sentences(base, rule_examples)
    rng = random.Random(str(seed))  # noqa: S311 - reproducible variety, not security
    streams = [
        bank.sample(
            unit,
            random.Random(f"{seed}:{unit}"),  # noqa: S311 - reproducible variety, not security
            exclude=blocked,
            known=known,
            detector=unit_detector(unit),
            story=story,
            speaker=speaker,
        )
        for unit in units
    ]
    items: list[BankItem] = []
    exhausted: set[int] = set()
    position = rng.randrange(len(streams))
    # A few spares: an item a rung cannot pose honestly (no trap left for a
    # word bank, say) is skipped for that rung and may serve another.
    wanted = ITEMS_PER_SET + _SPARE_ITEMS
    while len(items) < wanted and len(exhausted) < len(streams):
        index = position % len(streams)
        position += 1
        if index in exhausted:
            continue
        try:
            candidate = next(streams[index])
        except StopIteration:
            exhausted.add(index)
            continue
        if candidate.fingerprint in blocked:
            continue
        blocked.add(candidate.fingerprint)
        items.append(candidate)
    if len(items) < ITEMS_PER_SET:
        return None

    lesson = external_id
    fills, builds, sorts, repairs = [], [], [], []
    queue = list(items)
    served: list[str] = []

    def take(builder) -> dict[str, Any] | None:
        for position_in_queue, candidate in enumerate(queue):
            built = builder(candidate)
            if built is not None:
                queue.pop(position_in_queue)
                served.append(candidate.fingerprint)
                return built
        return None

    for index in range(3):
        fills.append(take(lambda item: fill_item(item, lesson_external_id=lesson)))
        builds.append(take(lambda item: word_bank_item(item, lesson_external_id=lesson)))
        # Alternate a ✓/✗ judgement with a minimal pair; the judgement's
        # right label alternates too, so a learner cannot learn a button.
        if index == 1:
            sorts.append(take(lambda item: pair_item(item, lesson_external_id=lesson)))
        else:
            show = (int(items[0].fingerprint[:2], 16) + index) % 2 == 0
            sorts.append(take(lambda item, show=show: classify_item(item, show_correct=show, lesson_external_id=lesson)))
        repairs.append(take(transform_item))
    # The output rungs and the paragraph are written: only items that stay a sentence
    # once said to nobody (:func:`without_vocative`).
    queue = [candidate for candidate in queue if without_vocative(candidate) is not None]
    if any(entry is None for entry in (*fills, *builds, *sorts, *repairs)) or len(queue) < 5:
        return None
    # WP-S5: the free-use rung is a two-line scene with the rule's coach —
    # seat the first remaining item that can be one in the conversation slot.
    from app.services.forge_coaches import coach_for_concept

    coach = coach_for_concept(external_id)
    scene_index = next(
        (index for index, candidate in enumerate(queue) if coach and scene_item(candidate, coach=coach, requirement=requirement)),
        None,
    )
    if scene_index is not None and scene_index != 2:
        queue.insert(2, queue.pop(scene_index))
    sentence_item, speak_item, conversation_item, produce_idea, produce_model = queue[:5]
    conversation = output_item(conversation_item, round_name="conversation", requirement=requirement, coach=coach)
    payload = dict(base)
    if coach:
        payload["coach"] = dict(coach)
    payload["recognize"] = {
        "fill": {"items": fills},
        "word_bank": {"items": builds},
        "classify": {"items": sorts},
    }
    payload["transform"] = {"items": repairs}
    if pool_outputs and pool_outputs.get("output_ladder") and pool_outputs.get("produce"):
        payload["output_ladder"] = pool_outputs["output_ladder"]
        payload["produce"] = pool_outputs["produce"]
    else:
        served.extend(item.fingerprint for item in queue[:5])
        payload["output_ladder"] = {
            "sentence": {"items": [output_item(sentence_item, round_name="sentence", requirement=requirement)]},
            "speak": {"items": [output_item(speak_item, round_name="speak", requirement=requirement)]},
            "conversation": {"items": [conversation]},
        }
        payload["produce"] = produce_block(produce_idea, produce_model, requirement=requirement)
    payload["forge"] = {
        "source": "item_bank",
        "bank_version": ITEM_BANK_VERSION,
        "units": units,
        "fingerprints": served,
    }
    return BankSet(payload=payload, fingerprints=served, units=units)


__all__ = [
    "GOAL_REQUIRED_MODES",
    "BankItem",
    "BankSet",
    "goal_l10n",
    "public_item",
    "public_payload",
    "with_goal",
    "without_frames",
    "ITEMS_PER_SET",
    "ITEM_BANK_VERSION",
    "ItemBank",
    "RUNG_TYPES",
    "VARIETY_WINDOW_DAYS",
    "build_bank_set",
    "contains_phrase",
    "default_bank",
    "fingerprint",
    "lexicon",
    "normalize",
    "rung_item",
    "spoils",
    "template_units",
    "unit_band",
    "unit_detector",
    "units_for_external_id",
]
