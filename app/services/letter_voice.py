"""Deterministic guards for what a Courrier character says: one address form, one band.

Root cause these guards exist for (#117): the Courrier had a lexical guard for the
letter (``letter_level_verdict``) and nothing else. A letter could mix «tu» and
«vous» between its opening and its P.S., and the character's *replies*
(``MissionConversationService.respond``) were never checked at all, so an A1.1
learner got the plus-que-parfait, the subjunctive and the future from a friend
whose letter was written in the present tense. Scenes already have these guards
(``living_story._check_scene_address_register``, ``_check_register``); the Courrier
had none. This module is the Courrier's equivalent, shared by the letter writer and
the reply writer so the two cannot drift apart again.

The detectors only flag forms that cannot be read any other way. «ils viennent» is
the indicative present as much as the subjunctive, «il était fatigué» is an
adjective, not a pluperfect: a guard that flags ordinary A1 French costs the learner
a good reply, which is worse than the bug it replaces.

Pure functions, no model calls.
"""

from __future__ import annotations

import json
import re
from functools import lru_cache

from app.services.pragmatics import address_markers
from app.services.sentence_line import sentences

_ADVERBS = r"(?:\s+(?:déjà|pas|jamais|encore|enfin|bien|toujours|vraiment))*"

#: Participles after «avoir»: «j'avais prévu», «il n'avait pas oublié».
_AVOIR_PARTICIPLES = (
    r"(?:\w+é|eu|pris|fait|dit|vu|lu|su|pu|voulu|dû|mis|ouvert|reçu|prévu"
    r"|fini|compris|perdu|entendu|attendu|connu|bu|cru|écrit|offert|appris|promis|décidé)"
)
#: «être» takes a participle in the pluperfect only for the movement verbs and the
#: pronominal ones; «était fatigué / fermé / occupé / né» are adjectives or states.
_ETRE_PARTICIPLES = (
    r"(?:parti|venu|arrivé|allé|tombé|resté|rentré|retourné|entré|sorti|monté|descendu|passé"
    r"|devenu|revenu|mort|décédé)(?:e|s|es)?"
)
_AVOIR_AUX = r"(?:avais|avait|avions|aviez|avaient)"
_ETRE_AUX = r"(?:étais|était|étions|étiez|étaient)"
#: «j'avais prévu», «elle était partie», «elle s'était trompée», «nous nous étions perdus».
_PLUS_QUE_PARFAIT = re.compile(
    rf"\b{_AVOIR_AUX}{_ADVERBS}\s+{_AVOIR_PARTICIPLES}\b"
    rf"|\b(?!c['’]){_ETRE_AUX}{_ADVERBS}\s+{_ETRE_PARTICIPLES}\b"
    rf"|\b(?:je\s+m['’]étais|tu\s+t['’]étais|s['’](?:était|étaient)|nous\s+nous\s+étions|vous\s+vous\s+étiez)"
    rf"{_ADVERBS}\s+\w+",
    re.IGNORECASE,
)
#: Subjunctive forms that are spelt differently from the indicative present. Left out on
#: purpose: «viennent, prennent, partent, doivent» (3rd person plural, same in both),
#: «sois/soit» after «que tu/il» are fine, «veuille, sache…» are not indicative anywhere.
_SUBJ_FORMS = (
    r"(?:sois|soit|soient|soyez|soyons|aies|ait|aient|aie|ayez|ayons|fasse|fasses|fassent|fassiez"
    r"|puisse|puisses|puissent|puissiez|aille|ailles|aillent|sache|saches|sachent|sachiez"
    r"|veuille|veuilles|veuillent|vienne|viennes|prenne|prennes|parte|partes|doive|doives)"
)
#: «qu'il y ait eu», «que tu viennes», «il faut que», «bien que».
_SUBJUNCTIVE = re.compile(
    rf"\bqu['’]\s*(?:il|elle|on|ils|elles)\s+(?:y\s+)?{_SUBJ_FORMS}\b"
    rf"|\bque\s+(?:je|j['’]|tu|nous|vous|il|elle|on|ils|elles)\s*(?:y\s+)?{_SUBJ_FORMS}\b"
    r"|\b(?:bien que|il faut que|pour que|avant que|à moins que|jusqu['’]à ce que)\b",
    re.IGNORECASE,
)
_FUTURE_ENDING = r"(?:ai|as|a|ons|ez|ont)"
#: Future stems spelt like no present: «ser-», «aur-», «ir-», «pourr-»… (every person).
_FUTURE_SHORT_STEMS = (
    r"(?:ser|aur|ir|fer|pourr|devr|voudr|verr|saur|enverr|faudr|vaudr|courr|mourr|recevr"
    r"|dir|lir|rir|croir|boir|vivr|suivr|plair)"
)
#: Longer ones, also behind a prefix («reviendra», «comprendrez», «découvrira»). Only the
#: listed «-ir» verbs: «désirez», «admirons» are the present of «-irer» verbs.
_FUTURE_LONG_STEMS = (
    r"(?:viendr|tiendr|prendr|mettr|[ée]crir|uir|connaîtr|connaitr|paraîtr|paraitr|battr|rompr"
    r"|ondr|endr|perdr|mordr|tordr|coudr|moudr|joindr|peindr|craindr|plaindr"
    r"|finir|choisir|partir|sortir|dormir|ouvrir|offrir|souffrir|servir|sentir|r[ée]ussir|grandir"
    r"|r[ée]fl[ée]chir|agir|ob[ée]ir|remplir|bâtir|batir|nourrir|guérir|guerir|rougir|maigrir|grossir)"
)
_FUTURE = re.compile(
    rf"\b(?:re|ré)?{_FUTURE_SHORT_STEMS}{_FUTURE_ENDING}\b"
    rf"|\b\w*{_FUTURE_LONG_STEMS}{_FUTURE_ENDING}\b"
    r"|\b\w{3,}(?:erai|eras|era|erons|erez|eront)\b",
    re.IGNORECASE,
)

#: Tenses each learner band has not met; A1 also gets no future.
_BAND_TENSES = {
    "A1": ("plus-que-parfait", "subjonctif", "futur simple"),
    "A2": ("plus-que-parfait", "subjonctif"),
}
_DETECTORS = {
    "plus-que-parfait": _PLUS_QUE_PARFAIT,
    "subjonctif": _SUBJUNCTIVE,
    "futur simple": _FUTURE,
}
#: What the writer is asked to use instead, per band. It describes the French; it never
#: names the reader's level (an actor told its reader is a beginner turns into a tutor).
_BAND_STYLE = {
    "A1": "Use only everyday words in short sentences, in the present tense and the passé composé.",
    "A2": "Use only everyday words in short sentences; no subjunctive and no plus-que-parfait.",
}


#: Pilot P9: the plain way out of each tense refusal, for the draft that follows it. It
#: names the French to write instead, never the reader's level.
_TENSE_WAY_OUT = {
    "futur simple": (
        "For what is going to happen, write «aller + infinitif» («je vais passer», «on va voir») "
        "or the present («demain, je passe»)."
    ),
    "subjonctif": "Instead of a subjunctive, write the present or an infinitive («il faut venir», «pour venir»).",
    "plus-que-parfait": "For what happened before, write the passé composé.",
}


def tense_way_out(tenses: list[str] | tuple[str, ...]) -> str:
    """Pilot P9: how to say it without the refused tenses, in plain words; ``""`` for none."""

    return " ".join(_TENSE_WAY_OUT[tense] for tense in tenses if tense in _TENSE_WAY_OUT)


def above_band_tenses(text: str | None, level: str | None) -> list[str]:
    """The tenses in ``text`` the learner's band has not met; empty from B1 up."""

    band = str(level or "").strip().upper()[:2]
    return [tense for tense in _BAND_TENSES.get(band, ()) if _DETECTORS[tense].search(text or "")]


def band_style_line(level: str | None) -> str:
    """One sentence for a character's prompt: the French to write, without naming a level."""

    return _BAND_STYLE.get(str(level or "").strip().upper()[:2], "")


def voice_problems(texts: list[str | None], *, register: str | None, level: str | None) -> list[str]:
    """Why a character's own words must be rewritten, as hints for the writer.

    ``register`` is ``"tu"`` or ``"vous"`` (or ``None`` when unknown: only a text
    that mixes both is then wrong). ``texts`` are everything one character says in
    one go (a letter's opening and its P.S.).
    """

    joined = " ".join(str(item) for item in texts if item and str(item).strip())
    problems: list[str] = []
    tu_seen, vous_seen = address_markers(joined)
    if tu_seen and vous_seen:
        problems.append(
            "The character addresses the learner with both «tu» and «vous» (and their "
            "possessives). Use exactly one form in every sentence, the P.S. included."
        )
    elif register == "tu" and vous_seen:
        problems.append("This character says «tu» to the learner: never «vous», «votre» or «vos».")
    elif register == "vous" and tu_seen:
        problems.append("This character says «vous» to the learner: never «tu», «toi», «ton» or «ta».")
    tenses = above_band_tenses(joined, level)
    if tenses:
        problems.append(f"Too hard to read: no {', '.join(tenses)}. {band_style_line(level)}")
    problems.extend(french_problems(joined))
    return problems


# ---------------------------------------------------------------------------
# #747: the French itself. The guards above read the register and the tenses of a
# character's line and nothing else, so «mais que allons-nous prendre ?» and «d'une
# sandwich» reached an A1.1 learner who copies what a character writes. Two mistakes a
# reader can check without a parser: a word that must elide before a vowel, and an
# article whose gender a known noun contradicts. Both flag only forms that cannot be
# right; a false hit costs one rewrite of a good line, never the line itself.
# ---------------------------------------------------------------------------

_VOWEL = "aeiouéèêëàâäîïôöûùüœæ"
#: Words that take no elision although they start with a vowel («je crois que oui», «le
#: onze»), and «ou» («la ou le bleu»), a conjunction rather than the next word.
_NO_ELISION_BEFORE = frozenset({"oui", "ouais", "onze", "onzième", "ouate", "ouistiti", "uhlan", "euh", "ou"})
#: «que allons» → «qu'allons», «je ai» → «j'ai». Not after a hyphen: «donne-le à Marie».
_ELISION = re.compile(rf"(?<![\w'’-])((?i:que|je|me|te|se|ne|de|le|la))\s+([{_VOWEL}][\w'’-]*)")
_SI_IL = re.compile(r"(?<![\w'’-])((?i:si))\s+(ils?)\b")
_CE_EST = re.compile(r"(?<![\w'’-])((?i:ce))\s+(est|était)\b")


def _elided(word: str, following: str) -> str:
    head = "qu" if word.lower() == "que" else word[0]
    if word[0].isupper():
        head = head[0].upper() + head[1:]
    return f"{head}'{following}"


def missing_elisions(text: str | None) -> list[tuple[str, str]]:
    """``(as written, as it must be written)`` for each word that must elide and does not."""

    raw = str(text or "").replace("’", "'")
    found: list[tuple[str, str]] = []
    for match in _ELISION.finditer(raw):
        word, following = match.group(1), match.group(2)
        head = re.split(r"[-']", following)[0]
        if head in _NO_ELISION_BEFORE or (word.lower() == "la" and head == "une"):
            continue
        found.append((f"{word} {following}", _elided(word, following)))
    for pattern in (_SI_IL, _CE_EST):
        for match in pattern.finditer(raw):
            found.append((f"{match.group(1)} {match.group(2)}", _elided(match.group(1), match.group(2))))
    return found


#: Nouns of the A1/A2 lists whose other gender is also a word, or which name a person of
#: either sex: «une livre de pommes», «la tour», «un crème», «une médecin», «une enfant».
_EITHER_GENDER = frozenset(
    {
        "livre", "tour", "poste", "solde", "aide", "mort", "orange", "physique", "crème", "fin", "mode",
        "manche", "page", "enfant", "médecin", "professeur", "docteur", "chef", "auteur", "écrivain",
        "ingénieur", "guide", "propriétaire", "membre", "après-midi", "gens", "radio",
    }
)
_ARTICLE_NOUN = re.compile(rf"(?<![\w-])((?i:un|une))\s+([a-zç{_VOWEL}][\w-]*)(?![\w'’-])")


@lru_cache(maxsize=1)
def _band_noun_genders() -> dict[str, str]:
    """``noun → m/f`` for the A1/A2 nouns of the core lexicon: the words a learner copies."""

    from app.services.lexical_coverage import LEXICON_PATH

    try:
        lemmas = json.loads(LEXICON_PATH.read_text(encoding="utf-8")).get("lemmas") or {}
    except (OSError, ValueError):  # pragma: no cover - a missing lexicon checks nothing
        return {}
    return {
        str(lemma): str(entry["gender"])
        for lemma, entry in lemmas.items()
        if entry.get("pos") == "noun"
        and entry.get("gender") in {"m", "f"}
        and str(entry.get("band") or "") in {"A1", "A2"}
        and lemma not in _EITHER_GENDER
    }


def wrong_articles(text: str | None) -> list[tuple[str, str]]:
    """``(as written, as it must be written)`` for «une sandwich», «un salade»."""

    genders = _band_noun_genders()
    found: list[tuple[str, str]] = []
    for match in _ARTICLE_NOUN.finditer(str(text or "")):
        article, noun = match.group(1), match.group(2)
        wanted = {"m": "un", "f": "une"}.get(genders.get(noun, ""))
        if wanted and article.lower() != wanted:
            fixed = wanted.capitalize() if article[0].isupper() else wanted
            found.append((f"{article} {noun}", f"{fixed} {noun}"))
    return found


def french_problems(text: str | None) -> list[str]:
    """The rewrite hints for the French of one character's line."""

    problems: list[str] = []
    elisions = missing_elisions(text)
    if elisions:
        pairs = ", ".join(f"«{fixed}», not «{written}»" for written, fixed in elisions)
        problems.append(f"Elide before a vowel: write {pairs}.")
    articles = wrong_articles(text)
    if articles:
        pairs = ", ".join(f"«{fixed}», not «{written}»" for written, fixed in articles)
        problems.append(f"Wrong gender: write {pairs}.")
    return problems


# ---------------------------------------------------------------------------
# #747: the note printed under a letter says where things are; it may not put a thing
# the letter placed somewhere else («ma serviette est au travail» in Nina's line, «la
# serviette est restée chez Nina» in the note under it).
# ---------------------------------------------------------------------------

_DETERMINER = (
    r"(?:la|le|les|l['’]|un|une|des|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leur|leurs"
    r"|ce|cet|cette)"
)
_PLACED = re.compile(
    r"(?<![\w-])(?i:(?:ma|ta|sa|mon|ton|son|la|le|notre|votre|leur)\s+|l['’])"
    r"(?P<thing>[a-zàâäçéèêëîïôöùûüœ-]{3,})"
    r"\s+(?i:est|sont|était|reste)(?:\s+(?:encore|toujours|déjà|bien))?(?:\s+rest[ée]e?s?)?"
    rf"\s+(?i:au|aux|à\s+la|à\s+l['’]|chez|dans|sur|sous)\s*(?:(?i:{_DETERMINER})\s*)?"
    r"(?P<place>[^\W\d_][\w-]*)"
)


def _places(text: str | None) -> dict[str, set[str]]:
    places: dict[str, set[str]] = {}
    for match in _PLACED.finditer(str(text or "")):
        places.setdefault(match.group("thing").lower(), set()).add(match.group("place").lower())
    return places


def contradicted_things(line: str | None, note: str | None) -> list[str]:
    """The things ``note`` puts somewhere else than the character's ``line`` does."""

    said = _places(line)
    return sorted(thing for thing, where in _places(note).items() if thing in said and not where & said[thing])


def register_word(value: object) -> str | None:
    """«tu» / «vous» from a stored register description, else ``None``."""

    text = str(value or "").strip().lower()
    if text.startswith("tu"):
        return "tu"
    if text.startswith("vous"):
        return "vous"
    return None


# ---------------------------------------------------------------------------
# #969, #1065 (root cause #145): who owes what. A letter is about something one side
# owes the other: the neighbour was kept awake, so the promise of a quieter evening is
# the learner's; the landlord owns the flat, so the repair and its day are his. Nothing
# in the thread said so, and each reply re-derived the roles from the last message: Mme
# Vidal, echoing the learner, promised «Je vais aussi faire un effort pour être plus
# silencieuse», and M. Marchand asked his tenant «Quand pouvez-vous faire réparer le
# radiateur ?». The authored letter now names whose each duty is (``duties``), the writer
# is told, and the reply is held to it: the writer never promises the learner's duty and
# never hands their own to the learner. Only the forms that cannot be read another way:
# «Vous allez faire moins de bruit ?» and «Pouvez-vous être là quand le technicien vient ?»
# are the writer keeping their role.
# ---------------------------------------------------------------------------

#: What each duty is, as a French act.
_DUTY_ACTS = {
    "quiet": (
        r"(?:\b(?:réduire|limiter|baisser|diminuer)\b.*\bbruit"
        r"|\bbruit\b.*\b(?:limité|réduit|baissé|moins\s+fort)"
        r"|\bmoins\s+de\s+bruit\b|\bplus\s+(?:silencieu\w*|calmes?|discr[eè]t\w*)"
        r"|\bfaire\s+attention\s+au\s+bruit\b)"
    ),
    "repair": (
        r"(?:\bfaire\s+(?:réparer|venir)\b|\brépar(?:er|ez)\b"
        r"|\b(?:appeler|contacter|trouver)\s+(?:un|le)\s+(?:réparateur|technicien|plombier|chauffagiste)\b"
        r"|\b(?:le|un)\s+(?:réparateur|technicien|plombier|chauffagiste)\b.*\b(?:pourrait|peut|pourra)\s+venir\b)"
    ),
}
#: The same duty in plain words, for the writer.
_DUTY_WORDS = {
    "quiet": "The promise of a quieter evening",
    "repair": "Arranging the repair and proposing its day and time",
}
#: A duty is read by who is the subject of its act (#1148 review). Reading «je» or «vous»
#: anywhere before the act took «Je veux moins de bruit» (the neighbour asking for her
#: quiet) for a promise, and «Pouvez-vous être là jeudi pour que le plombier puisse
#: réparer ?» (the landlord proposing the time) for a hand-over. Only two shapes count:
#: the writer *committing* to the learner's act, and the writer asking the learner to *do*
#: their own act, with the act's verb right after the ask.
#:
#: The writer committing: «je vais / je ferai / j'essaierai / je promets / je m'engage».
#: «Je veux» and «je peux» ask for the act or say what it allows; they promise nothing.
_COMMITS = r"\b(?:je\s+(?:vais|ferai|promets|m'engage)|j'(?:essaierai|essayerai|essaie|essaye))\b"
#: Between the commitment and the act: nobody else does it («je vais vous demander de…»),
#: and no clause opens with another subject («je vais dormir quand ce sera plus calme»).
_SAME_CLAUSE = (
    r"(?:(?!\b(?:vous|tu|te|quand|lorsque|si|dès|parce|car|comme|pour\s+que|pour\s+qu)\b"
    r"|\bt'|\bs'il|\bqu'(?:on|il|elle|ils)\b).)*?"
)
#: The writer asking the learner to do it: «pouvez-vous / vous pouvez / allez-vous /
#: peux-tu…» with the act's verb next («Quand pouvez-vous faire réparer le radiateur ?»,
#: «Vous pouvez appeler un plombier ?»). «Pouvez-vous être là…» asks for a time, not the act.
_ASKS_THEM_TO = (
    r"\b(?:(?:pouvez|pourriez|voulez|devez|allez)-vous|vous\s+(?:pouvez|pourriez|voulez|devez|allez)"
    r"|(?:peux|pourrais|veux|dois|vas)-tu|tu\s+(?:peux|pourrais|veux|dois|vas))"
    r"(?:\s+(?:me|m'|nous|bien|déjà|vite|rapidement|aussi|vous-même))*\s+"
)
#: Their own act, as the verb the ask governs.
_DUTY_VERBS = {
    "quiet": r"(?:faire\s+moins\s+de\s+bruit|réduire\s+(?:le|mon|ma|notre)\s+bruit)",
    "repair": (
        r"(?:faire\s+(?:réparer|venir)\b|réparer\b"
        r"|(?:appeler|contacter|trouver|chercher)\s+(?:un|le|une|la)\s+"
        r"(?:réparateur|technicien|plombier|chauffagiste|électricien)\b)"
    ),
}
#: Asking the learner when the writer's own people come: «Quand pensez-vous que le
#: réparateur pourrait venir ?» leaves the day to the learner.
_ASKS_THEM_WHEN = {
    "repair": (
        r"\b(?:(?:pensez|croyez)-vous|vous\s+(?:pensez|croyez)|(?:penses|crois)-tu|tu\s+(?:penses|crois))"
        r"\s+qu(?:e\s+|')(?:le|un|votre|ton)\s+(?:réparateur|technicien|plombier|chauffagiste|électricien)"
        r"\s+(?:pourrait|peut|pourra|va|puisse)\s+venir\b"
    ),
}


def role_flips(text: str | None, duties: dict[str, str] | None) -> list[str]:
    """The sentences of a writer's reply that take the learner's duty or hand over their own.

    ``duties`` maps a duty («quiet», «repair») to whose it is: ``"learner"`` or ``"writer"``.
    No duty, no check. A learner's duty is flipped by the writer committing to its act; a
    writer's duty by the writer asking the learner to do its act, or when it will be done.
    """

    found: list[str] = []
    for sentence in sentences(text):
        line = sentence.strip().replace("’", "'")
        for duty, owner in (duties or {}).items():
            if owner == "learner" and duty in _DUTY_ACTS:
                patterns = [_COMMITS + _SAME_CLAUSE + _DUTY_ACTS[duty]]
            elif owner == "writer" and duty in _DUTY_VERBS:
                patterns = [_ASKS_THEM_TO + _DUTY_VERBS[duty]]
                if duty in _ASKS_THEM_WHEN:
                    patterns.append(_ASKS_THEM_WHEN[duty])
            else:
                continue
            if any(re.search(pattern, line, re.IGNORECASE) for pattern in patterns) and sentence.strip() not in found:
                found.append(sentence.strip())
    return found


def duty_lines(duties: dict[str, str] | None) -> list[str]:
    """For the writer's context: whose each duty is, in plain words."""

    lines = []
    for duty, owner in (duties or {}).items():
        words = _DUTY_WORDS.get(duty)
        if words and owner == "learner":
            lines.append(f"{words} ({duty}) is theirs to make, never yours: it is owed to you.")
        elif words and owner == "writer":
            lines.append(f"{words} ({duty}) is yours: never ask them to do it or to arrange it.")
    return lines


def role_hint(flips: list[str], duties: dict[str, str] | None) -> str:
    """The rewrite hint for a reply that swapped the roles."""

    quoted = " ".join(f"«{line}»" for line in flips)
    owed = " ".join(line.replace("theirs", "the learner's") for line in duty_lines(duties))
    return f"You swapped the roles in {quoted}. Keep yours: {owed}"
