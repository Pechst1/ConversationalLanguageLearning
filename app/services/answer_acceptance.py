"""EXERCISE-QA 2026-10-03 — one answer-acceptance contract for every typed answer.

Before this module the app had more than twenty private ``_normalize``/``_fold``
helpers, and they disagreed: three of them dropped «œ» outright (so a German
keyboard's «soeur» was graded wrong against «sœur», while «sur» was graded right),
one forgave a one-letter difference anywhere in the word (so «parles» passed for
«parle», «vendions» for «vendons»), and only some folded the U+2018 apostrophe iOS
inserts. This is the one place that decides what is *typography* and what is
*French*.

The contract (tested in ``tests/test_answer_acceptance.py`` against a table of
tricky answers, and run through the real graders):

* **Typography never counts.** Every apostrophe and quote variant (U+2018/U+2019,
  primes, backticks), Unicode NFC vs NFD, case, exotic spaces (NBSP, narrow NBSP),
  the French space before «? ! : ;», guillemets, hyphen variants, sentence
  punctuation, a space after an elided particle («j' aime»), and the ligatures
  «œ»/«æ» typed as «oe»/«ae».
* **Accents are lenient where the item does not test them, and reported.** A
  missing or wrong accent on a word whose accent-free spelling is not another
  French word is accepted with ``accent_slip=True`` (the feedback names it).
  Accents are **strict** where they carry grammar or meaning: the homograph pairs
  (a/à, ou/où, la/là, du/dû, sur/sûr, des/dès, mur/mûr, tache/tâche…), a final
  «-é/-ée/-és/-ées» (participle vs present: «mangé» is not «mange») and anything
  an item marks ``accents="strict"`` (a ç or é/è item).
* **Typo tolerance never accepts a different grammatical form.** At most one
  edit (insert, delete, substitute, swap), in one word of at least five letters,
  where the learner's word is not itself a French word form, and where the two
  words do not differ only by an inflectional ending («parle/parles»,
  «vendons/vendions», «petit/petite», «allé/allée» are never typos).
* **Elision is French, not typography.** «je aime» is not «j'aime» (it is
  reported as ``elision``); «j' aime» and «j’aime» are «j'aime».
* **Optional articles** only when the caller says the article is not what the item
  asks for (``article_optional=True``): the bare noun, or the noun with an
  article of the right gender, counts; a wrong-gender article does not.
  The journey's recall, which asks for the noun, credits the word anyway
  (QA-PRACTICE, 3 Oct: «any article or none») and names the article on the hit
  (owner call, 2 Nov: :func:`article_slip_fix`, «Right — watch the article»).
* **Accepted alternatives** are the item's list plus the systematic ones the
  caller opts into: ``question_variants`` (est-ce que ↔ intonation ↔ simple
  inversion) and ``on_nous_variants`` («on va» ↔ «nous allons» for the verbs in
  the table below).
"""
from __future__ import annotations

import difflib
import json
import re
import unicodedata
from collections.abc import Iterable
from dataclasses import dataclass, replace
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal

from app.services.chrome_language import mother_tongue
from app.services.spelling_variants import same_word_variant

AccentPolicy = Literal["lenient", "strict"]

# ---------------------------------------------------------------------------
# Typography
# ---------------------------------------------------------------------------

#: Everything a keyboard, a phone or a transcription service types for «'».
_APOSTROPHES = "‘’‚‛′´`ʹʻʼʽ＇"
_DOUBLE_QUOTES = "“”„‟″«»‹›\""
_SPACES = "           　\t\r\n"
_HYPHENS = "‐‑‒–—−"
_LIGATURES = {"œ": "oe", "Œ": "OE", "æ": "ae", "Æ": "AE"}
_ZERO_WIDTH = "​‌‍﻿­"

_TRANSLATE = str.maketrans(
    {
        **dict.fromkeys(_APOSTROPHES, "'"),
        **dict.fromkeys(_DOUBLE_QUOTES, " "),
        **dict.fromkeys(_SPACES, " "),
        **dict.fromkeys(_HYPHENS, "-"),
        **dict.fromkeys(_ZERO_WIDTH),
        **_LIGATURES,
    }
)

#: Sentence punctuation: never part of a one-line answer's French.
_PUNCTUATION = re.compile(r"[.,;:!?…()\[\]/]+")
#: «j' aime» → «j'aime»; «aujourd' hui» → «aujourd'hui».
_ELISION_SPACE = re.compile(r"'\s+")
#: «est -ce que» / «est- ce que» → «est-ce que».
_HYPHEN_SPACE = re.compile(r"\s*-\s*")


def fold_typography(value: object) -> str:
    """The answer with typography folded and accents **kept**.

    NFC, apostrophe/quote/space/hyphen variants, œ/æ spelled out, case folded,
    punctuation dropped, whitespace collapsed. «Où est l’hôtel ?» and
    «où est l'hôtel» fold to the same string; «ou est l'hotel» does not.
    """

    text = unicodedata.normalize("NFC", "" if value is None else str(value))
    text = text.translate(_TRANSLATE).casefold()
    text = _PUNCTUATION.sub(" ", text)
    text = _ELISION_SPACE.sub("'", text)
    text = _HYPHEN_SPACE.sub("-", text)
    text = " ".join(text.split())
    return text.strip("-' ")


def strip_accents(value: str) -> str:
    decomposed = unicodedata.normalize("NFD", value)
    return unicodedata.normalize("NFC", "".join(c for c in decomposed if not unicodedata.combining(c)))


def fold_all(value: object) -> str:
    """Typography *and* accents folded — a lookup key, never a verdict on its own."""

    return strip_accents(fold_typography(value))


# ---------------------------------------------------------------------------
# What French knows that a fold does not
# ---------------------------------------------------------------------------

#: Words whose accent-free spelling is another French word. An accent slip on one
#: of these is a different word, so it is never forgiven.
#: EXPERIENCE-REVIEW 2026-10-04: «ca» is not a word — it is how every German and
#: English keyboard types «ça», so it is a spelling slip (named, not refused). The
#: literary «çà» stays strict.
ACCENT_HOMOGRAPHS: frozenset[str] = frozenset(
    {
        "a", "à", "ou", "où", "la", "là", "du", "dû", "sur", "sûr", "sure", "sûre",
        "des", "dès", "mur", "mûr", "mure", "mûre", "tache", "tâche", "pecher",
        "pêcher", "pécher", "jeune", "jeûne", "cote", "côte", "côté", "coté",
        "roder", "rôder", "foret", "forêt", "mais", "maïs", "çà",
        "eut", "eût", "fut", "fût", "notre", "nôtre", "votre", "vôtre", "crue", "crûe",
        "age", "âge", "ai", "aï", "es", "ès", "interne", "interné", "marche", "marché",
        "peche", "pêche", "pèche", "prés", "près", "pres", "rue", "rué",
    }
)

#: Endings that make a different grammatical form of the same stem: verb person,
#: tense and mood, gender and number agreement. Two words that differ only by
#: swapping one of these for another are never a typo.
INFLECTION_ENDINGS: frozenset[str] = frozenset(
    {
        "", "e", "s", "es", "x", "t", "d", "nt", "ent", "ons", "ez", "ais", "ait",
        "ions", "iez", "aient", "ai", "as", "a", "âmes", "âtes", "èrent", "erent",
        "rai", "ras", "ra", "rons", "rez", "ront", "rais", "rait", "rions", "riez",
        "raient", "er", "ir", "re", "oir", "é", "ée", "és", "ées", "i", "ie", "is",
        "ies", "u", "ue", "us", "ues", "ant", "eons", "eais", "eait", "eant", "le", "lle", "lles", "les", "ne", "nne", "nnes", "nes", "ve", "ves", "f", "fs",
        "se", "ses", "euse", "euses", "eur", "eurs", "rice", "rices", "eux", "al", "aux",
        "ale", "ales", "ère", "ères", "ier", "iers", "ière", "ières",
    }
)

#: The articles an ``article_optional`` answer may carry, with their gender.
_ARTICLES: dict[str, str | None] = {
    "le": "m", "un": "m", "la": "f", "une": "f", "l'": None, "les": None, "des": None,
}
_ARTICLE_PREFIX = re.compile(r"^(l'|les|le|la|une|un|des)(?:\s+|(?<='))(?=\S)")

#: Particles that elide before a vowel or mute h.
_ELIDING = ("je", "me", "te", "se", "le", "la", "ne", "de", "que", "ce", "si")
_VOWEL_START = re.compile(r"^[aeiouyhàâäéèêëîïôöùûü]")


@lru_cache(maxsize=1)
def known_forms() -> frozenset[str]:
    """Every lemma and inflected form of the core lexicon, accent-folded."""

    path = Path(__file__).resolve().parents[1] / "data" / "lexical" / "fr_core_lexicon.json"
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):  # pragma: no cover - a missing lexicon never breaks grading
        return frozenset()
    words: set[str] = set()
    for key in (data.get("lemmas") or {}):
        words.add(fold_all(key))
    for form, lemma in (data.get("forms") or {}).items():
        words.add(fold_all(form))
        words.add(fold_all(lemma))
    return frozenset(word for word in words if word and " " not in word)


# ---------------------------------------------------------------------------
# Verdict
# ---------------------------------------------------------------------------


@dataclass(frozen=True, slots=True)
class Verdict:
    """What the grader decided, and why — enough for a feedback line.

    ``note`` names the one thing worth telling the learner when the answer was
    accepted with a slip (``accent``, ``typo``) or refused for a reason a fold
    can see (``elision``, ``gender``, ``accent``, ``form``); ``None`` otherwise.
    ``expected`` is the accepted answer the verdict was measured against, as
    authored, so a miss can always show it.

    A repair answered with only its corrected part (:func:`judge_repair`) also
    carries ``read_as``, the whole sentence the part stands for (the source with
    the part put in), and ``expected_part``, the stretch of ``expected`` the part
    answers. Both are ``None`` for an answer read as a whole sentence.

    #1098: ``kept_slip`` is a repair answer that keeps the slip it repairs (the line as
    the learner wrote it, or without the apostrophe the fix adds): never right, whatever
    a fold forgives elsewhere.
    """

    correct: bool
    exact: bool = False
    accent_slip: bool = False
    typo: bool = False
    kept_slip: bool = False
    note: str | None = None
    expected: str | None = None
    learner_word: str | None = None
    expected_word: str | None = None
    read_as: str | None = None
    expected_part: str | None = None


def _damerau_one(left: str, right: str) -> int | None:
    """The index in ``right`` of the single edit that turns ``left`` into it, else None."""

    if left == right:
        return None
    if abs(len(left) - len(right)) > 1:
        return None
    prefix = 0
    while prefix < min(len(left), len(right)) and left[prefix] == right[prefix]:
        prefix += 1
    if len(left) == len(right):
        if left[prefix + 1:] == right[prefix + 1:]:
            return prefix  # substitution
        if (
            prefix + 1 < len(left)
            and left[prefix] == right[prefix + 1]
            and left[prefix + 1] == right[prefix]
            and left[prefix + 2:] == right[prefix + 2:]
        ):
            return prefix  # transposition
        return None
    if len(left) < len(right):
        return prefix if left[prefix:] == right[prefix + 1:] else None
    return prefix if left[prefix + 1:] == right[prefix:] else None


def inflection_change(learner: str, target: str, *, min_stem: int = 1) -> bool:
    """Do the two words differ only by an inflectional ending on a shared stem?

    Both sides of the cut must be a known ending (``INFLECTION_ENDINGS``), so two
    words that part inside the stem («goutte» / «goute», «finni» / «fini») are
    no other form, however many letters they share. Words are compared as given
    (callers fold accents). ``min_stem``: the shortest stem a split may leave
    («le» / «la» share one letter, which is no stem)."""

    prefix = 0
    while prefix < min(len(learner), len(target)) and learner[prefix] == target[prefix]:
        prefix += 1
    # Back off into the stem so «parle|s» and «vend|ons/ions» both split on the ending.
    for cut in range(prefix, max(prefix - 3, min_stem) - 1, -1):
        if learner[cut:] in INFLECTION_ENDINGS and target[cut:] in INFLECTION_ENDINGS:
            return True
    return False


def is_typo_of(learner_word: str, target_word: str) -> bool:
    """One slip of the finger on one word — never another form, never another word.

    Both words are compared accent-folded (accents are judged separately).
    """

    learner = strip_accents(learner_word)
    target = strip_accents(target_word)
    if learner == target or len(target) < 5 or "'" in target or "-" in target:
        return False
    if _damerau_one(learner, target) is None:
        return False
    if inflection_change(learner, target):
        return False
    if learner in known_forms():
        return False
    return True


def _accent_strict_word(learner_word: str, target_word: str) -> bool:
    """Is this accent difference grammar or meaning, not spelling?

    Strict for the homographs (a/à, ou/où …) and for a verb's «-é» ending: the
    participle against the present or the infinitive («mangé»/«mange»,
    «allée»/«allee»). «cle» for «clé» or «tres» for «très» is spelling.
    """

    if learner_word in ACCENT_HOMOGRAPHS or target_word in ACCENT_HOMOGRAPHS:
        return True
    if _feminine_grave(learner_word, target_word):
        return True
    lemmas = known_lemmas()
    for word in (target_word, learner_word):
        for ending in ("ées", "és", "ée", "é"):
            if word.endswith(ending) and strip_accents(word[: -len(ending)]) + "er" in lemmas:
                # EXPERIENCE-REVIEW 2026-10-04: strict only when the slip is *in* the
                # «-é» ending; «diné» for «dîné» has the participle right.
                other = learner_word if word is target_word else target_word
                if other.endswith(ending):
                    return False
                return True
    return False


def _feminine_grave(learner_word: str, target_word: str) -> bool:
    """Walk 14 (B1 day 14): «secrete» passed for «secrète» as a spelling slip.

    The grave accent of a feminine «-ète» / «-ère» (secret → secrète, complet → complète,
    cher → chère, premier → première) is the agreement itself: written without it, the
    word has the feminine e and not the feminine form. Strict when the target ends so,
    the learner wrote the same letters without that one accent, and the masculine is a
    lexicon word («secret»; for «-ère» an adjective, so «mere» for «mère» stays a slip).
    """

    for grave, plain, masculine in (("ète", "ete", "et"), ("ère", "ere", "er")):
        for plural in ("", "s"):
            ending, slipped = grave + plural, plain + plural
            if not (target_word.endswith(ending) and learner_word.endswith(slipped)):
                continue
            stem = target_word[: -len(ending)]
            if learner_word[: -len(slipped)] != stem or not stem:
                continue
            entry = _lexicon_entry(stem + masculine)
            if entry is None:
                return False
            return grave == "ète" or entry.get("pos") == "adjective"
    return False


@lru_cache(maxsize=4096)
def _lexicon_entry(word: str) -> dict[str, Any] | None:
    try:
        from app.services.lexical_coverage import load_lexicon

        return load_lexicon().lemmas.get(word)
    except Exception:  # pragma: no cover - the lexicon is optional context
        return None


@lru_cache(maxsize=1)
def known_lemmas() -> frozenset[str]:
    """The core lexicon's lemmas, accent-folded (``manger``, ``aller`` …)."""

    path = Path(__file__).resolve().parents[1] / "data" / "lexical" / "fr_core_lexicon.json"
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):  # pragma: no cover
        return frozenset()
    return frozenset(fold_all(lemma) for lemma in (data.get("lemmas") or {}))


def _strip_article(text: str) -> tuple[str | None, str]:
    match = _ARTICLE_PREFIX.match(text)
    if not match:
        return None, text
    return match.group(1), text[match.end():].strip()


#: The little words that drop their vowel before a vowel: «qu'» is «que».
_ELIDED_PARTICLES = {"j": "je", "m": "me", "t": "te", "s": "se", "l": "le", "n": "ne", "d": "de", "c": "ce", "qu": "que"}


def _elision_slip(learner_tokens: list[str], target_tokens: list[str]) -> bool:
    """«je aime» for «j'aime», «le arbre» for «l'arbre»."""

    expanded: list[str] = []
    for token in target_tokens:
        if "'" in token:
            head, _, tail = token.partition("'")
            if tail and len(head) <= 4:
                full = _ELIDED_PARTICLES.get(head)
                if full:
                    expanded.append(full)
                    expanded.append(tail)
                    continue
        expanded.append(token)
    if expanded == target_tokens:
        return False
    learner = [strip_accents(token) for token in learner_tokens]
    target = [strip_accents(token) for token in expanded]
    if learner == target:
        return True
    # «la arbre» for «l'arbre»: the particle may be either gender's article.
    if len(learner) == len(target):
        swapped = ["le" if (word == "la" and other == "le") else word for word, other in zip(learner, target, strict=True)]
        return swapped == target
    return False


def elision_slip_words(learner: object, target: object) -> tuple[str, str, str] | None:
    """#774: the elision a sentence missed, as ``(particle, elided, written)``.

    «Est-ce que il pleut ?» for «Est-ce qu'il pleut ?» is ``("que", "qu'il", "que il")``:
    the words that tell the learner what changed, where :func:`_elision_slip` only says
    that something did. The rest of the sentence must be the same (accents aside), and
    only one elision may be missed. ``None`` otherwise.
    """

    said, right = fold_typography(learner).split(), fold_typography(target).split()
    found: tuple[str, str, str] | None = None
    i = 0
    for token in right:
        if i < len(said) and strip_accents(said[i]) == strip_accents(token):
            i += 1
            continue
        head, apostrophe, tail = token.partition("'")
        full = _ELIDED_PARTICLES.get(head) if apostrophe and tail else None
        pair = said[i : i + 2]
        if (
            found is not None
            or full is None
            or len(pair) != 2
            or strip_accents(pair[1]) != strip_accents(tail)
            # «la arbre» for «l'arbre»: the particle may be either gender's article.
            or pair[0] not in ({full, "la"} if head == "l" else {full})
        ):
            return None
        found = (pair[0], token, " ".join(pair))
        i += 2
    return found if i == len(said) else None


def _other_spelling(got: str, want: str) -> bool:
    """#966: ``got`` is ``want`` in its other accepted spelling, with other letters:
    «clef» / «clé», «ognon» / «oignon», «paie» / «paye», «l'ognon» / «l'oignon».

    The two spellings are :mod:`app.services.spelling_variants`' list, the one the
    correction gate already refuses to «fix». A variant that differs by an accent
    alone («plait» / «plaît») is the accent rule's, read and named as before."""

    if got == want or strip_accents(got) == strip_accents(want):
        return False
    got_head, _, got_word = got.rpartition("'")
    want_head, _, want_word = want.rpartition("'")
    return got_head == want_head and bool(got_word) and same_word_variant(got_word, want_word)


def in_key_spelling(words: Iterable[str], key_words: Iterable[str]) -> list[str]:
    """The learner's words, each one written in another accepted spelling of a word of
    the key put in the key's spelling (#966). A right word in its other spelling is the
    same word: no judge may refuse it, and no miss may name it."""

    key = list(key_words)
    return [next((want for want in key if _other_spelling(word, want)), word) for word in words]


def _compare(
    learner: str,
    target: str,
    *,
    accents: AccentPolicy,
    typo: bool,
) -> Verdict:
    """One learner answer against one accepted answer, both typography-folded."""

    if learner == target:
        return Verdict(correct=True, exact=True)
    learner = " ".join(in_key_spelling(learner.split(), target.split()))
    if learner == target:
        return Verdict(correct=True, exact=True)
    if learner.count("'") < target.count("'"):
        # «s il vous plait» for «s'il vous plaît»: the apostrophe typed as a space
        # is typography. («je aime» is not: the particle's letters differ.)
        spaced_learner = " ".join(learner.replace("'", " ").split())
        spaced_target = " ".join(target.replace("'", " ").split())
        if spaced_learner.split() and len(spaced_learner.split()) == len(spaced_target.split()):
            spaced = _compare(spaced_learner, spaced_target, accents=accents, typo=typo)
            if spaced.correct:
                return spaced
    learner_tokens = learner.split()
    target_tokens = target.split()
    if strip_accents(learner) == strip_accents(target) and len(learner_tokens) == len(target_tokens):
        slips = [
            (got, want)
            for got, want in zip(learner_tokens, target_tokens, strict=True)
            if got != want
        ]
        strict_slips = [(got, want) for got, want in slips if _accent_strict_word(got, want)]
        strict = accents == "strict" or bool(strict_slips)
        # A refusal names the accent that refuses it: «la» for «là» in «il a ete la»,
        # not the forgiven «ete».
        got, want = (strict_slips or slips)[0]
        return Verdict(
            correct=not strict,
            accent_slip=True,
            note="accent",
            learner_word=got,
            expected_word=want,
        )
    if len(learner_tokens) == len(target_tokens):
        differing = [
            (got, want)
            for got, want in zip(learner_tokens, target_tokens, strict=True)
            if strip_accents(got) != strip_accents(want)
        ]
        if len(differing) == 1:
            got, want = differing[0]
            if typo and is_typo_of(got, want):
                accent_words = [
                    (g, w) for g, w in zip(learner_tokens, target_tokens, strict=True)
                    if g != w and strip_accents(g) == strip_accents(w)
                ]
                strict_accent = accents == "strict" or any(_accent_strict_word(g, w) for g, w in accent_words)
                return Verdict(
                    correct=not strict_accent,
                    typo=True,
                    accent_slip=bool(accent_words),
                    note="typo",
                    learner_word=got,
                    expected_word=want,
                )
            note = "form" if inflection_change(strip_accents(got), strip_accents(want)) else None
            return Verdict(correct=False, note=note, learner_word=got, expected_word=want)
    if _elision_slip(learner_tokens, target_tokens):
        return Verdict(correct=False, note="elision")
    return Verdict(correct=False)


def _gender_of(noun: str) -> str | None:
    """The noun's gender from the core lexicon, when it is known."""

    entry = _lemma_genders().get(strip_accents(noun))
    return entry


@lru_cache(maxsize=1)
def _lemma_genders() -> dict[str, str]:
    path = Path(__file__).resolve().parents[1] / "data" / "lexical" / "fr_core_lexicon.json"
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):  # pragma: no cover
        return {}
    out: dict[str, str] = {}
    for lemma, entry in (data.get("lemmas") or {}).items():
        gender = (entry or {}).get("gender") if isinstance(entry, dict) else None
        if gender in {"m", "f"}:
            out.setdefault(strip_accents(fold_typography(lemma)), gender)
    return out


def judge(
    answer: object,
    accepted: Iterable[object],
    *,
    accents: AccentPolicy = "lenient",
    typo: bool = True,
    article_optional: bool = False,
    alternatives: Iterable[object] = (),
) -> Verdict:
    """Grade one typed answer against the item's accepted answers.

    Returns the best verdict over every accepted answer (an exact hit beats a
    slip; a slip beats a miss; among misses the most informative note wins).
    """

    learner = fold_typography(answer)
    candidates = [str(item) for item in [*accepted, *alternatives] if item and str(item).strip()]
    if not learner or not candidates:
        return Verdict(correct=False, expected=candidates[0] if candidates else None)
    verdict = _judge_candidates(learner, candidates, accents=accents, typo=typo, article_optional=article_optional)
    if verdict.correct:
        return verdict
    # #174: the same sentence with a noun's other right word («un appart», «le bureau
    # de poste») is right too. Tried only after a miss, so a miss still names the
    # item's own answer.
    variants = [variant for candidate in candidates for variant in noun_variants(candidate)]
    if variants:
        widened = _judge_candidates(learner, variants, accents=accents, typo=typo, article_optional=article_optional)
        if widened.correct:
            return widened
    return verdict


def _judge_candidates(
    learner: str, candidates: list[str], *, accents: AccentPolicy, typo: bool, article_optional: bool
) -> Verdict:
    best: Verdict | None = None
    best_distance = 0
    for candidate in candidates:
        target = fold_typography(candidate)
        if not target:
            continue
        verdicts = [_compare(learner, target, accents=accents, typo=typo)]
        if article_optional:
            want_article, want_noun = _strip_article(target)
            got_article, got_noun = _strip_article(learner)
            if want_article is not None or got_article is not None:
                gender_ok = True
                miss_note = "gender"
                if got_article is not None:
                    got_gender = _ARTICLES.get(got_article)
                    want_gender = _ARTICLES.get(want_article) if want_article else None
                    want_gender = want_gender or _gender_of(want_noun)
                    if got_gender and want_gender and got_gender != want_gender:
                        gender_ok = False
                    # «l'» only before a vowel; «le/la» never before one.
                    if got_article == "l'" and not _VOWEL_START.match(got_noun):
                        gender_ok = False
                    if got_article in {"le", "la"} and _VOWEL_START.match(got_noun) and not got_noun.startswith("h"):
                        gender_ok = False
                        miss_note = "elision"
                bare = _compare(got_noun, want_noun, accents=accents, typo=typo)
                if bare.correct and not gender_ok:
                    bare = Verdict(correct=False, note=miss_note)
                verdicts.append(bare)
        for verdict in verdicts:
            verdict = Verdict(
                correct=verdict.correct,
                exact=verdict.exact,
                accent_slip=verdict.accent_slip,
                typo=verdict.typo,
                note=verdict.note,
                expected=candidate,
                learner_word=verdict.learner_word,
                expected_word=verdict.expected_word,
            )
            distance = _word_distance(learner, target)
            if best is None or _rank(verdict) > _rank(best) or (_rank(verdict) == _rank(best) and distance < best_distance):
                best, best_distance = verdict, distance
    return best or Verdict(correct=False, expected=candidates[0])


def _word_distance(learner: str, target: str) -> int:
    """How many words the learner would change to reach ``target`` (walk of 19 Nov).

    Two misses of one rank are measured against the nearer answer: «Ils a» against
    «Ils ont», not the key «Elles ont», which also blamed the right «Ils»."""

    from difflib import SequenceMatcher

    left, right = strip_accents(learner).casefold().split(), strip_accents(target).casefold().split()
    same = sum(block.size for block in SequenceMatcher(a=left, b=right, autojunk=False).get_matching_blocks())
    return max(len(left), len(right)) - same


# ---------------------------------------------------------------------------
# A repair answered with its corrected part
# ---------------------------------------------------------------------------


def _repair_bounds(source: list[str], target: list[str]) -> tuple[int, int]:
    """Words the wrong and the right sentence share at the start and at the end."""

    limit = min(len(source), len(target))
    head = 0
    while head < limit and source[head] == target[head]:
        head += 1
    tail = 0
    while tail < limit - head and source[-1 - tail] == target[-1 - tail]:
        tail += 1
    return head, tail


def _typed_edge_to_edge(said: list[str], shown: list[str], right: list[str]) -> bool:
    """Did the learner type the whole line: its unchanged first and last word included?

    A part ("vertes", "chaises vertes") leaves out at least one edge word the
    source keeps; a whole line never does, however many words an elision glued.
    When the change is at an edge itself there is no unchanged word to prove it,
    and the word count (:func:`judge_repair`) decides as before.
    """

    if not said or not shown or not right or shown == right:
        return False
    head, tail = _repair_bounds(shown, right)
    # Only an unchanged word on BOTH sides can prove it: «la prends pas» starts like
    # «La tomate ? ... pas la !» by luck when the end of the line is what changed.
    return head > 0 and tail > 0 and said[0] == shown[0] and said[-1] == shown[-1]


def repair_readings(answer: object, source: object, target: object) -> list[tuple[str, str, int]]:
    """Every whole sentence a repair answer may stand for (owner request 2026-10-17).

    «des chaises vert» → «des chaises vertes»: retyping the sentence to fix one
    word is slow, so the learner may write only the part they corrected («vertes»),
    with as much of the unchanged words around it as they like («chaises vertes»),
    or the whole sentence. Each reading puts the answer in place of the stretch of
    ``source`` that differs from ``target`` (widened by the context the learner
    may have typed) and returns ``(sentence, target_part, context_words)``. A
    reading is only right when the whole sentence it makes is ``target``, so a
    part is accepted exactly when it holds the whole correction.
    """

    learner = fold_typography(answer).split()
    wrong = fold_typography(source).split()
    right = fold_typography(target).split()
    if not learner or not wrong or not right or wrong == right:
        return []
    head, tail = _repair_bounds(wrong, right)
    readings: list[tuple[str, str, int]] = []
    for before in range(head + 1):
        for after in range(tail + 1):
            sentence = [*wrong[: head - before], *learner, *wrong[len(wrong) - tail + after :]]
            part = right[head - before : len(right) - tail + after]
            readings.append((" ".join(sentence), " ".join(part), before + after))
    return readings


def _aligned_reading(answer: object, source: object, target: object) -> tuple[str, str] | None:
    """The reading whose context words are the ones the learner actually typed.

    A wrong part («verts», «rouge») is shown against the part it stands for
    («vertes»), not against the whole sentence."""

    learner = fold_typography(answer).split()
    wrong = fold_typography(source).split()
    right = fold_typography(target).split()
    if not learner or len(learner) >= len(wrong):
        return None
    head, tail = _repair_bounds(wrong, right)
    before = 0
    for count in range(min(head, len(learner)), 0, -1):
        if [strip_accents(w) for w in learner[:count]] == [strip_accents(w) for w in wrong[head - count : head]]:
            before = count
            break
    after = 0
    for count in range(min(tail, len(learner) - before), 0, -1):
        start = len(wrong) - tail
        if [strip_accents(w) for w in learner[-count:]] == [strip_accents(w) for w in wrong[start : start + count]]:
            after = count
            break
    sentence = [*wrong[: head - before], *learner, *wrong[len(wrong) - tail + after :]]
    part = right[head - before : len(right) - tail + after]
    if not part:
        return None
    return " ".join(sentence), " ".join(part)


def _repair_rank(verdict: Verdict) -> tuple[int, int, int, int]:
    """:func:`_rank`, except that among misses only the note counts: a part
    refused for a grammar accent («a» for «à») says so."""

    if verdict.correct:
        return _rank(verdict)
    return (0, 0, 0, _NOTE_PRIORITY.get(verdict.note or "", 0))


def kept_slip_word(answer: object, source: object, key: object) -> str | None:
    """#1098: what a repair answer kept of the slip it repairs, or ``None``.

    A fold forgives typography everywhere: an apostrophe typed as a space is the same
    answer (#1088). A repair is the one place where that typography may be the slip
    itself: «c est» → «c'est», «de Allemagne» → «d'Allemagne». Read in place in the
    learner's line (``source``) against the whole right line (``key``), an answer keeps
    the slip when

    * it leaves the line as the learner wrote it («c est» retyped): the line itself; or
    * it lacks an apostrophe the fix adds, one the learner's line did not have
      («d Allemagne»): that word of the key («d'allemagne»).

    An apostrophe the line already had («à l'hôtel» typed «à l hotel» while «somes» is
    the slip) is not what the repair is about and stays forgiven typography.
    """

    said, shown, right = fold_typography(answer), fold_typography(source), fold_typography(key)
    if not said or not shown or not right or shown == right:
        return None
    readings = [said, *(sentence for sentence, _part, _context in repair_readings(answer, source, key))]
    if shown in readings:
        return shown
    shown_words = {strip_accents(word) for word in shown.split()}
    read_words = [{strip_accents(word) for word in reading.split()} for reading in readings]
    for word in right.split():
        bare = strip_accents(word)
        if "'" in word and bare not in shown_words and not any(bare in words for words in read_words):
            return word
    return None


def _refuse_a_kept_slip(verdict: Verdict, answer: object, source: object, keys: list[str]) -> Verdict:
    """#1098: a right verdict on a repair answer that keeps its slip, refused."""

    if not verdict.correct:
        return verdict
    key = verdict.expected or (keys[0] if keys else "")
    kept = kept_slip_word(answer, source, key)
    if kept is None:
        return verdict
    if kept == fold_typography(source):
        return Verdict(correct=False, kept_slip=True, expected=verdict.expected)
    expected_word = next((word for word in str(key).split() if fold_typography(word) == kept), kept)
    return Verdict(
        correct=False,
        kept_slip=True,
        note="apostrophe",
        expected=verdict.expected,
        learner_word=kept.replace("'", " "),
        expected_word=expected_word.strip(".,;:!?…"),
    )


def judge_repair(
    answer: object,
    source: object,
    accepted: Iterable[object],
    *,
    accents: AccentPolicy = "lenient",
    typo: bool = True,
    article_optional: bool = False,
    marked: tuple[object, object] | None = None,
) -> Verdict:
    """A «correct this sentence» answer: the whole sentence, or only the corrected part.

    The whole-sentence verdict is :func:`judge`'s. A shorter answer is read in
    place in ``source`` (:func:`repair_readings`) and that sentence is judged by the
    same contract, so typography, accents and typos count exactly as they do for
    a whole sentence. A verdict reached through a part carries ``read_as`` and
    ``expected_part``; so does a miss written as a part, for the correction line.

    #1191: ``marked`` is ``(slip, fix)`` when the item marks one slip in ``source``
    (the learner's own line) and asks for that slip: its key line is the raw line with
    only that slip replaced, so a line that also puts the line's other slips right is
    as right as the key (:func:`judge_marked_slip`).
    """

    verdict = _judge_repair(
        answer, source, accepted, accents=accents, typo=typo, article_optional=article_optional
    )
    if verdict.correct or marked is None:
        return verdict
    fixed = judge_marked_slip(answer, source, marked[0], marked[1], accents=accents, typo=typo)
    return fixed if fixed is not None and fixed.correct else verdict


def _judge_repair(
    answer: object,
    source: object,
    accepted: Iterable[object],
    *,
    accents: AccentPolicy,
    typo: bool,
    article_optional: bool,
) -> Verdict:
    keys = [str(item) for item in accepted if item and str(item).strip()]
    best = judge(answer, keys, accents=accents, typo=typo, article_optional=article_optional)
    if not str(source or "").strip():
        return best
    # #1098: before the exact shortcut: the fold reads «Oui, c est loin.» as the
    # key «Oui, c'est loin.» letter for letter, and that line is the slip kept.
    best = _refuse_a_kept_slip(best, answer, source, keys)
    if best.exact:
        return best
    refused = best.kept_slip
    said = fold_typography(answer).split()
    shown = fold_typography(source).split()
    whole = len(said) >= len(shown)
    for key in keys:
        # #395: «On n'a pas d'chapeau, Gus.» has one word fewer than «On n'a pas
        # un chapeau, Gus.» (the page joins an elision to the next word), so a
        # word count alone read the whole line as a fragment and spliced it into
        # the source: «on n'a pas d'chapeau gus chapeau gus». A line that starts
        # and ends on the source's own unchanged edge words is the whole line.
        edge_to_edge = _typed_edge_to_edge(said, shown, fold_typography(key).split())
        whole = whole or edge_to_edge
        for sentence, part, _context in repair_readings(answer, source, key):
            if fold_typography(sentence) == fold_typography(answer):
                continue
            verdict = _refuse_a_kept_slip(
                judge(sentence, [key], accents=accents, typo=typo, article_optional=article_optional),
                sentence,
                source,
                [key],
            )
            refused = refused or verdict.kept_slip
            # The edge test only decides how a miss is shown, never whether a right
            # part is accepted: «nous amuser avec des amis demain» starts and ends on
            # «Nous allons nous amusons avec des amis demain.»'s edge words and is
            # still the right part (#406 review). A right reading always wins.
            if edge_to_edge and not verdict.correct:
                continue
            if _repair_rank(verdict) > _repair_rank(best):
                best = replace(verdict, read_as=sentence, expected_part=part)
    if refused and not best.correct:
        # #1098: a miss that is the slip kept says so, whichever reading names it.
        best = replace(best, kept_slip=True)
    if best.correct or whole or best.read_as is not None:
        return best
    expected = best.expected or (keys[0] if keys else None)
    aligned = _aligned_reading(answer, source, expected) if expected else None
    if aligned is None:
        return best
    return replace(best, read_as=aligned[0], expected_part=aligned[1])


#: #1191: the elisions a learner may make of two words of their own line and have them
#: read as a correction: the ones French always makes («de un» is never right, «d'un»
#: always is). Review of #1195: a contraction («de le» → «du») or an elision before «h»
#: depends on the sentence («en train de le faire», «le héros»), so it is not read as one.
_ALWAYS_ELIDED: dict[str, frozenset[str]] = {
    "de": frozenset({"un", "une"}),
    "que": frozenset({"un", "une", "il", "ils", "elle", "elles", "on"}),
    "si": frozenset({"il", "ils"}),
}


def _joined(words: list[str]) -> list[str]:
    """``words`` with every elision French always makes of them made (:data:`_ALWAYS_ELIDED`).

    «de un» → «d'un», «que il» → «qu'il», «si il» → «s'il». Read accents aside, as the
    alignment that hands the words over is."""

    out: list[str] = []
    for word in words:
        before = strip_accents(out[-1]) if out else None
        if before in _ALWAYS_ELIDED and strip_accents(word) in _ALWAYS_ELIDED[before]:
            out[-1] = before[:-1] + "'" + word
            continue
        out.append(word)
    return out


#: The auxiliaries a participle follows (avoir, être), and the words that may stand
#: between them («n'a pas regardé», «est déjà allé»).
_AUXILIARIES = frozenset(
    {
        "ai", "as", "a", "avons", "avez", "ont", "avais", "avait", "avions", "aviez", "avaient",
        "suis", "es", "est", "sommes", "êtes", "sont", "étais", "était", "étions", "étiez", "étaient",
        "avoir", "être",
    }
)
_BETWEEN_AUXILIARY = frozenset(
    {"pas", "jamais", "rien", "plus", "bien", "déjà", "toujours", "tout", "beaucoup", "trop", "mal", "encore", "souvent"}
)
_PARTICIPLE_ENDINGS = (("ees", "ées"), ("es", "és"), ("ee", "ée"), ("e", "é"))


def _participle_put_right(line: list[str], index: int, said_word: str) -> bool:
    """#1191: is ``said_word`` the participle ``line[index]`` was meant to be?

    The slip of the passé composé the marked one usually is («a regarde» → «a
    regardé»): the learner's word with its «-e» ending made «-é», of an «-er» verb,
    right after an auxiliary (one adverb may stand between). Review of #1195: any
    other accent put on is not read as a correction, since it may make another word
    («a» → «à», «ou» → «où», «la» → «là»)."""

    plain = line[index]
    if plain in ACCENT_HOMOGRAPHS:
        return False
    for bare, accented in _PARTICIPLE_ENDINGS:
        if not plain.endswith(bare) or said_word != plain[: -len(bare)] + accented:
            continue
        if strip_accents(plain[: -len(bare)]) + "er" not in known_lemmas():
            return False
        before = [word.rsplit("'", 1)[-1] for word in line[max(0, index - 2) : index]]
        if before and before[-1] in _AUXILIARIES:
            return True
        return len(before) == 2 and before[0] in _AUXILIARIES and before[1] in _BETWEEN_AUXILIARY
    return False


def _puts_right(line: list[str], index: int, said_word: str, *, accents: AccentPolicy) -> bool:
    """Does ``said_word``, standing for ``line[index]`` of the learner's own line, keep
    or correct it? A participle's «-é» put on after an auxiliary is a correction
    (:func:`_participle_put_right`); an accent taken off is only forgiven where the
    one contract forgives it (a spelling accent, never «à» → «a»)."""

    line_word = line[index]
    if said_word == line_word or _participle_put_right(line, index, said_word):
        return True
    return judge(said_word, [line_word], accents=accents, typo=False).correct


def judge_marked_slip(
    answer: object,
    source: object,
    slip: object,
    fix: object,
    *,
    accents: AccentPolicy = "lenient",
    typo: bool = True,
) -> Verdict | None:
    """#1191: a line that fixes the slip marked in ``source``, judged on that slip.

    A repair of the learner's own line marks one slip («parle» in «Gus a parle de un
    duc et tout le monde a regarde mes chaussures.») and asks for it. The line is the
    learner's, so it may hold other slips the card does not mark («regarde», «de un»);
    a learner who puts those right too has not answered worse, though the key line
    (the raw line with only the marked slip replaced) keeps them. The answer is read
    against that key line word by word, accents and apostrophes aside:

    * the words standing where the fix stands are judged against the fix by the one
      contract (:func:`judge`): «parle» there is still the slip (a final «-é» is
      grammar), «parler» is not the fix, and the slip retyped is never right (#1098);
    * every other word keeps the learner's own or puts it right in a way French
      grammar vouches for: a participle's «-é» after an auxiliary («a regarde» → «a
      regardé»), an elision French always makes («de un» → «d'un», «que il» →
      «qu'il»), typography. A word changed any other way («le» → «la»), an accent put
      on elsewhere («a» → «à», «ou» → «où»), a contraction («de le faire» → «du
      faire») or an accent taken off («à» → «a», #595) is not read as a correction:
      the fold cannot tell it from a new slip.

    Returns the verdict on the fixed stretch, or ``None`` when the answer is not the
    learner's line put right (a part, another sentence) or the fix has no place in it.
    """

    said = fold_typography(answer).split()
    shown = fold_typography(source).split()
    wrong = fold_typography(slip).split()
    right = fold_typography(fix).split()
    if not said or not shown or not wrong or not right:
        return None
    start = next(
        (index for index in range(len(shown) - len(wrong) + 1) if shown[index : index + len(wrong)] == wrong),
        None,
    )
    if start is None:
        return None
    line = [*shown[:start], *right, *shown[start + len(wrong) :]]
    fixed = range(start, start + len(right))
    loose = difflib.SequenceMatcher(
        a=[strip_accents(word) for word in line], b=[strip_accents(word) for word in said], autojunk=False
    )
    placed: dict[int, int] = {}
    for tag, a_start, a_end, b_start, b_end in loose.get_opcodes():
        if tag == "equal":
            for offset in range(a_end - a_start):
                placed[a_start + offset] = b_start + offset
                if a_start + offset not in fixed and not _puts_right(
                    line, a_start + offset, said[b_start + offset], accents=accents
                ):
                    return None
            continue
        if tag != "replace" or any(index in fixed for index in range(a_start, a_end)):
            return None
        ours, theirs = line[a_start:a_end], said[b_start:b_end]
        joined = _joined(ours)
        made = len(joined) == len(theirs) and all(
            strip_accents(mine) == strip_accents(typed) and _puts_right([mine], 0, typed, accents=accents)
            for mine, typed in zip(joined, theirs, strict=True)
        )
        if not made and not judge(" ".join(theirs), [" ".join(ours)], accents=accents, typo=False).correct:
            return None
    if any(index not in placed for index in fixed):
        return None
    stretch = " ".join(said[placed[index]] for index in fixed)
    if stretch == " ".join(wrong):
        return Verdict(correct=False, kept_slip=True, expected=" ".join(line))
    return _refuse_a_kept_slip(
        judge(stretch, [str(fix)], accents=accents, typo=typo), stretch, " ".join(wrong), [str(fix)]
    )


def judge_in_line(answer: object, accepted: Iterable[object], *, lemma: object) -> Verdict:
    """A blank in a line, answered (owner decision 2026-10-08).

    A cloze can only be answered with the form that fits the line: «Vous ___ d'où ?»
    takes «venez», and «venir» there is wrong French. The accepted forms are graded by
    the one contract (:func:`judge`: typography folded, accents lenient-but-named, a
    typo forgiven only when it is not another form). An answer that is the lemma
    itself is refused with ``note="line_form"``: the line needs the form.
    """

    forms = [str(item) for item in accepted if item and str(item).strip()]
    verdict = judge(answer, forms)
    if verdict.correct:
        return verdict
    if judge(answer, [lemma], typo=False, article_optional=True).correct:
        return Verdict(
            correct=False,
            note="line_form",
            expected=forms[0] if forms else None,
            expected_word=forms[0] if forms else None,
            learner_word=fold_typography(answer),
        )
    return verdict


#: QA-CLOSE (owner decision c): units whose rule *is* the spelling — accents are
#: strict on every item («mangeons», «commençons», «achète», «préfère»).
ACCENT_STRICT_UNITS: frozenset[str] = frozenset({"FR2_A12_ER_SPELLING"})


def accent_policy(
    *,
    unit: object = None,
    item: dict | None = None,
    target: object = None,
    others: Iterable[object] = (),
) -> AccentPolicy:
    """Strict when the item tests the accent, lenient otherwise.

    The item tests the accent when its unit is a spelling unit
    (:data:`ACCENT_STRICT_UNITS`), when it says so (``accents: "strict"``), or when
    one of ``others`` (its options, its source sentence, its traps) differs from the
    key by accents alone — that difference is the whole question.
    """

    external_id = str(getattr(unit, "external_id", unit) or "")
    if external_id in ACCENT_STRICT_UNITS:
        return "strict"
    if isinstance(item, dict) and str(item.get("accents") or "") == "strict":
        return "strict"
    key = fold_typography(target)
    if key:
        for other in others:
            folded = fold_typography(other)
            if folded and folded != key and strip_accents(folded) == strip_accents(key):
                return "strict"
    return "lenient"


#: Among misses, the note that tells the learner the most wins.
_NOTE_PRIORITY = {"line_form": 6, "gender": 5, "elision": 4, "apostrophe": 4, "accent": 3, "form": 2, "typo": 1}


def _rank(verdict: Verdict) -> tuple[int, int, int, int]:
    """Which accepted answer a verdict is measured against: the best one.

    An accept is better the cleaner it is (exact, then without a slip). A miss is
    better the nearer it is: a miss that is only an accent or a typo away from an
    accepted answer is measured against that answer, never against one a whole word
    away (#696: «Ils ont envoye» was told «Elles ont envoyé» because the key, a
    pronoun away, ranked above «Ils ont envoyé», an accent away)."""

    slipped = verdict.accent_slip or verdict.typo
    return (
        int(verdict.correct),
        int(verdict.exact),
        int(not slipped) if verdict.correct else int(slipped),
        _NOTE_PRIORITY.get(verdict.note or "", 0),
    )


# ---------------------------------------------------------------------------
# Systematic alternatives (opt-in)
# ---------------------------------------------------------------------------

_SUBJECTS = ("je", "j'", "tu", "il", "elle", "on", "nous", "vous", "ils", "elles")
_INVERTIBLE = ("tu", "il", "elle", "on", "nous", "vous", "ils", "elles")


def question_variants(sentence: str) -> list[str]:
    """The same yes/no question in its other registers.

    «Est-ce que tu viens ?» ↔ «Tu viens ?» ↔ «Viens-tu ?»; «Il a faim ?» ↔
    «A-t-il faim ?». Only simple «pronoun verb …» questions are rewritten; a
    sentence this cannot read safely returns ``[]`` (no guessed alternatives).
    """

    text = fold_typography(sentence)
    variants: set[str] = set()
    body = text
    if body.startswith("est-ce qu'"):
        body = body[len("est-ce qu'"):]
    elif body.startswith("est-ce que "):
        body = body[len("est-ce que "):]
    words = body.split()
    if len(words) < 2 or words[0] not in _INVERTIBLE:
        return []
    pronoun, verb, rest = words[0], words[1], words[2:]
    if pronoun in {"ne", "n'"} or verb in {"ne", "pas"} or verb.startswith("n'"):
        return []
    variants.add(" ".join([pronoun, verb, *rest]))
    vowel = f"{pronoun[0]}" in "aeiou"
    joiner = "-t-" if verb[-1] in "ae" and pronoun in {"il", "elle", "on"} and vowel else "-"
    variants.add(" ".join([f"{verb}{joiner}{pronoun}", *rest]))
    starts_vowel = bool(_VOWEL_START.match(pronoun))
    variants.add(("est-ce qu'" if starts_vowel else "est-ce que ") + " ".join([pronoun, verb, *rest]))
    variants.discard(text)
    return sorted(variants)


#: «on» + 3rd singular ↔ «nous» + 1st plural, for the verbs an A1–A2 item uses.
_ON_NOUS: dict[str, str] = {
    "va": "allons", "est": "sommes", "a": "avons", "fait": "faisons", "peut": "pouvons",
    "veut": "voulons", "doit": "devons", "prend": "prenons", "vient": "venons",
    "sait": "savons", "dit": "disons", "voit": "voyons", "part": "partons",
    "sort": "sortons", "met": "mettons", "lit": "lisons", "écrit": "écrivons",
    "boit": "buvons", "mange": "mangeons", "commence": "commençons",
}


@lru_cache(maxsize=1)
def _core_lexicon() -> dict[str, Any]:
    path = Path(__file__).resolve().parents[1] / "data" / "lexical" / "fr_core_lexicon.json"
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):  # pragma: no cover - a missing lexicon never breaks grading
        return {}


def _lemma_of(form: str) -> str | None:
    data = _core_lexicon()
    if form in (data.get("lemmas") or {}):
        return form
    return (data.get("forms") or {}).get(form)


def _er_plural(lemma: str) -> str:
    stem = lemma[:-2]
    if stem.endswith("g"):
        return stem + "eons"
    if stem.endswith("c"):
        return stem[:-1] + "çons"
    return stem + "ons"


def _er_singular(lemma: str) -> str | None:
    """The 3rd singular present of an -er verb, stem changes included (préfère,
    achète, appelle, jette), read back from the lexicon so a guess is never used."""

    stem = lemma[:-2]
    candidates = [stem + "e"]
    for vowel in ("é", "e"):
        at = stem.rfind(vowel)
        if at >= 0:
            candidates.append(stem[:at] + "è" + stem[at + 1 :] + "e")
    if stem[-1:] in {"l", "t"}:
        candidates.append(stem + stem[-1] + "e")
    if stem.endswith("y"):
        candidates.append(stem[:-1] + "ie")  # envoyer → envoie, nettoyer → nettoie
    for candidate in candidates:
        if _lemma_of(candidate) == lemma:
            return candidate
    if lemma in (_core_lexicon().get("lemmas") or {}) and not stem.endswith("y") and not re.search(
        r"[eé][^aeiouyéèêë]+$", stem
    ):
        return stem + "e"  # «laisser» → «laisse»: no stem change is possible
    return None


def _plural_of(verb: str) -> str | None:
    if verb in _ON_NOUS:
        return _ON_NOUS[verb]
    lemma = _lemma_of(verb)
    if lemma is None and verb.endswith("e") and verb[:-1] + "er" in (_core_lexicon().get("lemmas") or {}):
        lemma = verb[:-1] + "er"
    if not lemma or not lemma.endswith("er") or lemma == "aller" or _er_singular(lemma) != verb:
        return None
    return _er_plural(lemma)


def _singular_of(verb: str) -> str | None:
    singular = next((sg for sg, pl in _ON_NOUS.items() if pl == verb), None)
    if singular:
        return singular
    lemma = _lemma_of(verb)
    if lemma is None and verb.endswith("ons"):
        # The lexicon lists few «nous» forms: «préférons» is read back as «préférer».
        stem = verb[:-3]
        stem = stem[:-1] if stem.endswith("ge") else stem[:-1] + "c" if stem.endswith("ç") else stem
        lemma = stem + "er" if stem + "er" in (_core_lexicon().get("lemmas") or {}) else None
    if not lemma or not lemma.endswith("er") or lemma == "aller" or _er_plural(lemma) != verb:
        return None
    return _er_singular(lemma)


#: Words that may stand between «on»/«nous» and its verb: negation and object pronouns.
_BEFORE_VERB = frozenset({"ne", "y", "en", "le", "la", "les", "lui", "leur", "me", "te", "vous"})
_ELIDED = ("n'", "l'", "m'", "t'", "s'")
#: After these, a «nous» at the start of a clause is its subject.
_CLAUSE_OPENERS = frozenset({"et", "mais", "que", "qu", "quand", "si", "alors", "puis", "donc", "ou", "parce", "car"})


def on_nous_variants(sentence: str) -> list[str]:
    """«On va au marché» ↔ «Nous allons au marché»: the same sentence with the other
    «we». Negation and object pronouns may stand between («on ne boit pas» ↔ «nous ne
    buvons pas»), a reflexive follows the subject («on se lève» ↔ «nous nous levons»),
    and an -er verb's stem change is read from the lexicon («on préfère» ↔ «nous
    préférons»). A verb it cannot conjugate with certainty gives no variant."""

    words = fold_typography(sentence).split()
    out: list[str] = []
    for index, pronoun in enumerate(words):
        if pronoun not in {"on", "nous"}:
            continue
        if pronoun == "nous" and index > 0 and words[index - 1] not in _CLAUSE_OPENERS:
            continue  # «il nous voit»: an object
        j = index + 1
        reflexive = None
        if pronoun == "nous" and j < len(words) and words[j] == "nous":
            reflexive, j = j, j + 1
        elif pronoun == "on" and j < len(words) and words[j] in {"se"}:
            reflexive, j = j, j + 1
        while j < len(words) and words[j] in _BEFORE_VERB and j - index < 4:
            j += 1
        if j >= len(words):
            continue
        token = words[j]
        prefix = ""
        for elided in _ELIDED:
            if token.startswith(elided):
                prefix, token = elided, token[len(elided):]
                break
        if pronoun == "on" and prefix == "s'":
            reflexive = j  # «on s'appelle»: the reflexive is elided onto the verb
        if pronoun == "nous" and prefix == "s'":
            continue
        changed = _plural_of(token) if pronoun == "on" else _singular_of(token)
        if not changed:
            continue
        new = list(words)
        new[index] = "nous" if pronoun == "on" else "on"
        if pronoun == "on":
            if prefix == "s'":
                new[j] = "nous " + changed
            else:
                new[j] = prefix + changed
                if reflexive is not None:
                    new[reflexive] = "nous"
        else:
            vowel = bool(_VOWEL_START.match(changed))
            new[j] = prefix + changed
            if reflexive is not None:
                if vowel:
                    new[reflexive] = ""
                    new[j] = "s'" + new[j]
                else:
                    new[reflexive] = "se"
        out.append(" ".join(word for word in new if word))
    out.extend(_et_moi_variants(words, comma=bool(re.search(r"\bmoi\s*,", sentence))))
    return list(dict.fromkeys(out))


def _et_moi_variants(words: list[str], *, comma: bool) -> list[str]:
    """#592: «Romy et moi, on envoie» ↔ «Romy et moi, nous envoyons» ↔ «Romy et moi
    envoyons»: a subject «X et moi» is «we», with or without the pronoun that takes it
    up again. The verb is read through :func:`on_nous_variants` on its own, so a verb
    it cannot conjugate with certainty gives no variant here either."""

    out: list[str] = []
    for index in range(1, len(words)):
        if words[index].rstrip(",") != "moi" or words[index - 1] != "et":
            continue
        head, tail = words[: index], words[index + 1 :]
        if tail and tail[0] == "nous" and not comma:
            # «Romy et moi nous levons»: with no comma this «nous» is the verb's reflexive,
            # not the pronoun taking the subject up: «Romy et moi, on se lève».
            for singular in on_nous_variants(" ".join(["nous", *tail])):
                if singular.startswith("on "):
                    out.append(" ".join([*head, "moi,", singular]))
            continue
        rest = tail[1:] if tail and tail[0] in {"on", "nous"} else tail
        if not rest:
            continue
        for plural in on_nous_variants(" ".join(["on", *rest])):  # «on envoie» → «nous envoyons»
            if plural.startswith("nous "):
                verb = plural.split(" ", 1)[1]
                out.append(" ".join([*head, "moi,", "nous", verb]))
                out.append(" ".join([*head, "moi", verb]))
        for singular in on_nous_variants(" ".join(["nous", *rest])):  # «nous envoyons» → «on envoie»
            if singular.startswith("on "):
                out.append(" ".join([*head, "moi,", singular]))
    return out


# ---------------------------------------------------------------------------
# One accept-list: every right way to say the item's sentence (#174)
# ---------------------------------------------------------------------------

#: Everyday short forms a learner writes for the full noun (core lexicon «familier»).
_CLIPPED_NOUNS: dict[str, str] = {
    "appart": "appartement",
    "resto": "restaurant",
    "télé": "télévision",
    "frigo": "réfrigérateur",
    "ordi": "ordinateur",
    "ciné": "cinéma",
    "appli": "application",
    "prof": "professeur",
}
_ARTICLE_FOR = {
    ("le", "f"): "la", ("la", "m"): "le", ("un", "f"): "une", ("une", "m"): "un",
    ("du", "f"): "de la", ("de la", "m"): "du", ("au", "f"): "à la", ("à la", "m"): "au",
    ("ce", "f"): "cette", ("cette", "m"): "ce", ("mon", "f"): "ma", ("ma", "m"): "mon",
    ("ton", "f"): "ta", ("ta", "m"): "ton", ("son", "f"): "sa", ("sa", "m"): "son",
}


#: Determiners after which a noun can be swapped as is (no adjective in between).
_PLAIN_DETERMINERS = frozenset(
    {"le", "la", "les", "un", "une", "des", "du", "de", "au", "aux", "à", "ce", "cette", "ces",
     "mon", "ma", "mes", "ton", "ta", "tes", "son", "sa", "ses", "notre", "votre", "leur", "nos", "vos", "leurs"}
)
#: Adjectives that stand before a noun: a noun after one still has its determiner
#: further back («un nouvel immeuble»).
_ADJECTIVE_SLOTS = frozenset(
    {"petit", "petite", "grand", "grande", "nouveau", "nouvel", "nouvelle", "vieux", "vieil", "vieille",
     "beau", "bel", "belle", "bon", "bonne", "joli", "jolie", "gros", "grosse", "autre", "même", "premier",
     "première", "dernier", "dernière"}
)
#: Words after a noun that may point back to it and carry its gender.
_REFERENCES = frozenset({"il", "elle", "lui", "celui", "celle", "lequel", "laquelle"})


def _is_verb(word: str) -> bool:
    data = _core_lexicon()
    lemma = _lemma_of(word) or word
    return str(((data.get("lemmas") or {}).get(lemma) or {}).get("pos") or "").startswith("verb")


#: After these, «le»/«la» is an object pronoun («je le ferme», «ne la vois»).
_OBJECT_AFTER = frozenset({"je", "tu", "il", "elle", "on", "nous", "vous", "ils", "elles", "ne", "n'", "me", "te", "se"})


def _refers_back(words: list[str]) -> bool:
    """Is there a pronoun among ``words`` that may stand for a noun before them
    («il», «elle», or an object «le»/«la»/«l'» in front of a verb)?"""

    for index, word in enumerate(words):
        if word in _REFERENCES:
            return True
        following = words[index + 1] if index + 1 < len(words) else ""
        previous = words[index - 1] if index else ""
        if word in {"le", "la"} and (previous in _OBJECT_AFTER or (following and _is_verb(following))):
            return True
        if word.startswith("l'") and _is_verb(word[2:]):
            return True
    return False


@lru_cache(maxsize=1)
def _noun_alternatives() -> tuple[tuple[str, str, str, str], ...]:
    """``(word, gender, other word, other gender)`` for every noun the app knows a
    second right French word for: the item bank's ``alt_fr`` (both ways) and the
    everyday short forms."""

    pairs: list[tuple[str, str, str, str]] = []
    path = Path(__file__).resolve().parents[1] / "data" / "grammar_templates" / "lexicon.json"
    try:
        nouns = json.loads(path.read_text(encoding="utf-8")).get("nouns") or []
    except (OSError, ValueError):  # pragma: no cover
        nouns = []
    for entry in nouns:
        for alternative in entry.get("alt_fr") or []:
            word = alternative.get("fr") if isinstance(alternative, dict) else alternative
            gender = (alternative.get("g") if isinstance(alternative, dict) else None) or entry.get("g")
            if isinstance(word, str) and entry.get("fr") and entry.get("g") in {"m", "f"} and gender in {"m", "f"}:
                # One way only: the item's noun may be given as its alternative, not the
                # reverse («une glace» to eat is not «un miroir»).
                pairs.append((entry["fr"], entry["g"], word, gender))
    genders = _lemma_genders()
    for short, full in _CLIPPED_NOUNS.items():
        gender = genders.get(strip_accents(full)) or genders.get(strip_accents(short))
        if gender in {"m", "f"}:
            pairs.append((short, gender, full, gender))
            pairs.append((full, gender, short, gender))
    return tuple(pairs)


def noun_with_learner_article(noun: object, learner: object) -> str | None:
    """The bare key noun with the kind of article the learner put in front of their
    answer, in the noun's own gender: against «appartement», «une maison» is fixed to
    «un appartement» and «la maison» to «l'appartement» (#174, walk 31 Oct: the fix
    «un appart → appartement» dropped the article the learner gave).

    ``None`` when the learner wrote no singular article, the key is not one bare noun,
    or the core lexicon does not know its gender (a clipped word takes its full word's:
    «appart» is «appartement»'s). A noun on «h» or «y» takes no definite article here:
    «l'» or «le» depends on an aspirated h («le héros») or a consonant y («le yaourt»)
    this list does not know."""

    key = " ".join(str(noun or "").split())
    folded_key = fold_typography(key)
    if not folded_key or " " in folded_key or _strip_article(folded_key)[0] is not None or "'" in folded_key:
        return None
    gender = _gender_of(folded_key) or _gender_of(_CLIPPED_NOUNS.get(folded_key, ""))
    return _with_article_kind(key, learner, gender)


#: The core lexicon's nouns that are only plural («les gens», «des vacances»), accent-
#: folded: the article named on one is «les» or «des», never a singular one (#174,
#: review on #485: «un vacances» was named «une vacances»).
_PLURAL_ONLY_NOUNS = frozenset(
    {
        "gens", "vacances", "felicitations", "medias", "dechets", "mathematiques", "degats",
        "archives", "pourparlers", "alentours", "moeurs", "cereales",
    }
)


def _with_article_kind(noun: str, learner: object, gender: str | None, *, plural: bool = False) -> str | None:
    """``noun`` with the kind of article (un/une or le/la/l') ``learner`` starts with,
    in ``gender``; ``None`` when the learner gave no singular article, the gender is
    unknown, or a definite article would hang on an «h» or a «y». A plural noun
    (``plural``, or one only used in the plural) keeps its number: «des» or «les»."""

    article, rest = _strip_article(fold_typography(learner))
    if article not in {"un", "une", "le", "la", "l'"} or not rest:
        return None
    noun = noun[:1].lower() + noun[1:]  # a key written with a capital («Appartement») is still a noun
    if plural or strip_accents(fold_typography(noun)) in _PLURAL_ONLY_NOUNS:
        return f"{'des' if article in {'un', 'une'} else 'les'} {noun}"
    if gender not in {"m", "f"}:
        return None
    if article in {"un", "une"}:
        return f"{'un' if gender == 'm' else 'une'} {noun}"
    folded = fold_typography(noun)
    if folded.startswith(("h", "y")):
        return None
    if _VOWEL_START.match(folded):
        return f"l'{noun}"
    return f"{'le' if gender == 'm' else 'la'} {noun}"


def article_slip_fix(key: object, learner: object) -> str | None:
    """Owner call (2 Nov 2026, #174): a noun asked for without its article is right
    with any article or none (QA-PRACTICE, 3 Oct), and a wrong article is named on the
    hit, never passed in silence. This is the form named: the key's noun with the kind
    of article the learner gave, in the key's gender («une appartement» → «un
    appartement», «le appartement» → «l'appartement»). The key's own article decides
    the gender, so «le poste» against «la poste» reads «la poste», whatever the other
    word's gender is. ``None`` when the form cannot be told."""

    text = " ".join(str(key or "").replace("’", "'").split())
    match = _ARTICLE_PREFIX.match(text.lower())
    if match is None:
        return noun_with_learner_article(text, learner)
    key_article, noun = match.group(1), text[match.end():].strip()
    learner_article, rest = _strip_article(fold_typography(learner))
    if not noun or not rest or learner_article not in {"un", "une", "le", "la", "l'"}:
        return None
    if (learner_article in {"le", "la", "l'"}) == (key_article in {"le", "la", "l'", "les"}):
        # The key already says it, with the kind of article the learner chose.
        return text[:1].lower() + text[1:]
    folded = fold_typography(noun)
    gender = _ARTICLES.get(key_article) or _gender_of(folded) or _gender_of(_CLIPPED_NOUNS.get(folded, ""))
    # «les vacances» against «un vacances» is «des vacances»: the key's number stays.
    return _with_article_kind(noun, learner, gender, plural=key_article in {"les", "des"})


def article_slip_note(note: str | None, fixed: str, language: str | None) -> str | None:
    """The one line naming an article slip on a hit (:func:`article_slip_fix`), in the
    learner's language: «Right — watch the article: «un appartement».»"""

    table = NOTE_COPY.get(f"{note}_ok") if note in {"gender", "elision"} else None
    if table is None or not fixed:
        return None
    lang = mother_tongue(language)
    return (table.get(lang) or table["en"]).format(expected_word=fixed, learner_word="")


def _is_adjective(word: str) -> bool:
    data = _core_lexicon()
    lemma = _lemma_of(word) or word
    return ((data.get("lemmas") or {}).get(lemma) or {}).get("pos") == "adjective"


def noun_variants(sentence: str) -> list[str]:
    """The sentence again with each noun swapped for its other right word («la poste»
    → «le bureau de poste», «un appartement» → «un appart»), the article in front
    following the new noun's gender. Where the gender changes and an adjective follows
    the noun, no variant is made: its agreement is not this function's to redo."""

    text = fold_typography(sentence)
    out: list[str] = []
    for word, gender, other, other_gender in _noun_alternatives():
        folded_word, folded_other = fold_typography(word), fold_typography(other)
        for match in re.finditer(rf"(?<![\w'])(l'|d')?{re.escape(folded_word)}s?(?![\w'])", text):
            plural = match.group(0).endswith("s") and not folded_word.endswith("s")
            if plural and gender != other_gender:
                continue
            before, after = text[: match.start()], text[match.end():]
            replacement = folded_other + ("s" if plural and " " not in folded_other else "")
            elided = match.group(1)
            previous = before.split()[-1:] if before.strip() else []
            bare = not before.strip() and not after.strip()  # the noun alone (a recall key)
            if not elided and not bare and not (previous and previous[0] in _PLAIN_DETERMINERS | _ADJECTIVE_SLOTS):
                continue  # a noun has its determiner: «je téléphone à…» is the verb
            if (
                not elided
                and previous
                and previous[0] not in _PLAIN_DETERMINERS
                and bool(_VOWEL_START.match(folded_word)) != bool(_VOWEL_START.match(folded_other))
            ):
                continue  # «un nouvel immeuble» is not «un nouvel bâtiment»
            if gender != other_gender:
                following = after.split()
                if any(_is_adjective(word) or word.endswith(("é", "ée", "és", "ées")) for word in following):
                    continue  # «le miroir est petit», «un tableau très ancien»: agreement follows
                if previous and previous[0] not in _PLAIN_DETERMINERS:
                    continue  # an adjective in front would need its other gender
                if _refers_back(following):
                    continue  # «… le carton ? Oui, je le ferme»: the pronoun follows the noun
                head = before.rstrip().rsplit(" ", 2)
                swapped = False
                for size in (2, 1):
                    article = " ".join(head[-size:]) if len(head) >= size else ""
                    new_article = _ARTICLE_FOR.get((article, other_gender))
                    if article and new_article:
                        before = before.rstrip()[: -len(article)] + new_article + " "
                        swapped = True
                        break
                if not swapped and not elided:
                    continue
            if not elided and previous and previous[0] in {"le", "la"} and _VOWEL_START.match(replacement):
                before = before.rstrip()[: -len(previous[0])]
                replacement = "l'" + replacement
            elif elided == "l'" and not _VOWEL_START.match(replacement):
                replacement = ("le " if other_gender == "m" else "la ") + replacement
            elif elided == "d'" and not _VOWEL_START.match(replacement):
                replacement = "de " + replacement
            elif elided:
                replacement = elided + replacement
            out.append(" ".join(f"{before}{replacement}{after}".split()))
    return out


_NAME_WORD = r"[A-ZÀ-ÖØ-Þ][^\W\d_]*(?:[-'’][^\W\d_]+)*"
#: «Ils sont heureux, Margaux.», «Tu es prête, Lila ?»: one sentence closed by a name.
_VOCATIVE_LAST = re.compile(
    rf"^(?P<body>[^.!?…]+?)\s*,\s*(?P<name>{_NAME_WORD}(?:\s+{_NAME_WORD})*)\s*(?P<end>[.!?…]*)\s*$"
)
#: «Margaux, ils sont heureux.»: one sentence opened by a name.
_VOCATIVE_FIRST = re.compile(
    rf"^(?P<name>{_NAME_WORD}(?:\s+{_NAME_WORD})*)\s*,\s*(?P<body>[^.!?…]+?)\s*(?P<end>[.!?…]*)\s*$"
)


@lru_cache(maxsize=1)
def _cast_names() -> frozenset[str]:
    try:
        from app.services import cast_registry

        return frozenset(
            str(getattr(member, "name", "") or "").split(" ")[0].strip().casefold()
            for member in cast_registry.all_members().values()
        ) - {""}
    except Exception:  # pragma: no cover - the cast is optional context
        return frozenset()


def _opens_with_a_name(words: str) -> bool:
    """A capital that starts a sentence is a name only when the word is one: a cast
    member («Marin», also a noun), a word French does not know («Margaux»), or a
    second capital («Monsieur Marchand»). «Alors, il est là.» opens with no name."""

    parts = words.split()
    if len(parts) > 1:
        return True
    word = parts[0].casefold()
    return word in _cast_names() or fold_all(word) not in known_forms()


def _lower_first(text: str) -> str:
    first = text.split(" ", 1)[0]
    if fold_all(first) in known_forms() and first.casefold() not in _cast_names():
        return text[:1].lower() + text[1:]
    return text


def vocative_variants(sentence: str) -> list[str]:
    """#731: the same sentence with its name at the other end.

    A name set off by a comma («…, Margaux.») is said to someone; where it stands is
    not part of the sentence. The German goal puts it first (#384), the key may store it
    last, and both are the learner's sentence. Only a whole single sentence moves, and
    only its name: «Ils Margaux sont heureux» or a sentence with no comma gains nothing."""

    text = " ".join(str(sentence or "").split())
    out: list[str] = []
    last = _VOCATIVE_LAST.match(text)
    if last:
        body = last["body"].strip()
        out.append(f"{last['name']}, {_lower_first(body)}{last['end']}")
    first = _VOCATIVE_FIRST.match(text)
    if first and _opens_with_a_name(first["name"]):
        body = first["body"].strip()
        out.append(f"{body[:1].upper()}{body[1:]}, {first['name']}{first['end']}")
    return out


#: Owner decision 12 Nov 2026: a sentence the learner builds or writes is said to nobody.
#: A form of address may stand alone («…, madame.») or before a name («Monsieur Marchand»).
_ADDRESS_TITLE = (
    r"(?:[Mm]adame|[Mm]onsieur|[Mm]ademoiselle|[Mm]a[iî]tre|[Dd]octeur|[Mm]essieurs|[Mm]esdames"
    r"|M\.|Mme\.?|Mlle\.?|Mr\.?|Mrs\.?|Ms\.?|Miss|Herr|Frau|[Mm]adam|[Ss]ir|[Mm]a'am)"
)
_ADDRESS = rf"(?:{_ADDRESS_TITLE}(?:\s+{_NAME_WORD}(?:\s+{_NAME_WORD})*)?|{_NAME_WORD}(?:\s+{_NAME_WORD})*)"
_TITLE_ONLY = re.compile(rf"^{_ADDRESS_TITLE}(?:\s|$)")
#: «…, Marin.», «…, madame ?», «Tu viens, Lila ? Oui, …»: a name closing a sentence.
_ADDRESS_LAST = re.compile(rf",[  ]*(?P<name>{_ADDRESS})(?=[  ]*(?:[.?!…;]|[»“”\"]|$))")
#: «Margaux, sie sind glücklich.», «„Lila, tu viens ?“»: a name opening a sentence.
_ADDRESS_FIRST = re.compile(
    rf"(?P<lead>(?:^|[.?!…:][  ]+)(?:[«“„\"][  ]?)?)(?P<name>{_ADDRESS})[  ]*,[  ]*(?P<next>\S)"
)
#: «Odile, c'est ma grand-mère.»: a name the sentence goes on to talk about is its topic,
#: not the person it is said to.
_DISLOCATION = re.compile(r"^(?:c'est|c’est|c'était|c’était|ce\s+(?:sont|n'est|n’est)\b)", re.IGNORECASE)
#: How a title is said in each chrome language, so a German or English prompt loses the
#: same address its French sentence lost («Monsieur Marchand» / «Mr Marchand» / «Herr Marchand»).
_TITLE_EQUIVALENTS: tuple[frozenset[str], ...] = (
    frozenset({"monsieur", "m.", "mr", "mr.", "herr", "sir"}),
    frozenset({"madame", "mme", "mme.", "mrs", "mrs.", "ms", "ms.", "frau", "madam", "ma'am"}),
    frozenset({"mademoiselle", "mlle", "mlle.", "miss", "fräulein"}),
)


@lru_cache(maxsize=1)
def _people() -> frozenset[str]:
    """Every word the cast is called by: first names and the names said to their face
    («Gus», «Marchand»), folded."""

    try:
        from app.services import cast_registry

        spoken = {word.casefold() for name in cast_registry.vocative_names() for word in name.split()}
    except Exception:  # pragma: no cover - the cast is optional context
        spoken = set()
    return frozenset(spoken | _cast_names()) - {"m.", "mme", "mr", "maître", "monsieur", "madame"}


def _is_person_name(words: str) -> bool:
    """A capitalised run names a person when each word is a name: a cast member («Marin»,
    also a noun), or a word French does not know («Margaux»). «Le Mistral», «Paris»,
    «Alors» are French words, so they name nobody it is said to."""

    if _TITLE_ONLY.match(words):
        return True
    for word in words.split():
        folded = word.casefold()
        if folded in _people():
            continue
        if re.match(r"(?:l|d|j|m|t|s|n|c|qu)['’]", folded) or fold_all(folded) in known_forms():
            return False
        parts = re.split(r"[-'’]", folded)
        if len(parts) > 1 and all(fold_all(part) in known_forms() for part in parts):
            # «Avant-hier, tu as bu un verre.»: French words joined, not a name.
            return False
    return True


def _opens_with_address(name: str, rest: str) -> bool:
    """Is ``name``, opening a French sentence before a comma, the person it is said to?
    A cast member or a title is; a topic the sentence goes on to name («Odile, c'est …»)
    is not, and neither is any other capital: every first word has one."""

    if not _is_person_name(name) or _DISLOCATION.match(rest):
        return False
    # A sentence's first word has a capital whatever it is («Désolée, je …», «Écoutez
    # Lila, …», «L'addition, …»), so only a cast member or a title opens as an address.
    return bool(_TITLE_ONLY.match(name)) or all(word.casefold() in _people() for word in name.split())


def _address_keys(names: Iterable[str]) -> frozenset[str]:
    """The folded spellings of ``names`` in the three chrome languages: the name, and the
    name under each title the other languages use for the same title."""

    keys: set[str] = set()
    for name in names:
        text = " ".join(str(name or "").split())
        if not text:
            continue
        keys.add(text.casefold())
        head, _, rest = text.partition(" ")
        for group in _TITLE_EQUIVALENTS:
            if head.casefold() in group:
                for title in group:
                    keys.add(f"{title} {rest}".strip().casefold() if rest else title)
                if rest:
                    keys.add(rest.casefold())
    return frozenset(keys)


def addressed_names(sentence: object) -> list[str]:
    """The names or forms of address a French sentence is said to, set off by a comma
    («On peut rester chez Lila, Marin.» → ``["Marin"]``). A name that is part of the
    sentence («chez Lila»), a fronted word («Alors, il est là.») or a topic («Odile, c'est
    ma grand-mère.») is no address."""

    text = str(sentence or "")
    found: list[str] = []
    for match in _ADDRESS_LAST.finditer(text):
        if _is_person_name(match["name"]) and match["name"] not in found:
            found.append(match["name"])
    for match in _ADDRESS_FIRST.finditer(text):
        rest = text[match.start("next"):]
        if _opens_with_address(match["name"], rest) and match["name"] not in found:
            found.append(match["name"])
    return found


def has_vocative(sentence: object) -> bool:
    return bool(addressed_names(sentence))


def opens_on_a_person(sentence: object) -> bool:
    """A sentence that opens on a cast member and a comma, said to them or about them:
    «Gus, c'est la famille d'Odile.» may be either, so a build or write item made of it
    is not posed (taking the name out could change what it says)."""

    text = str(sentence or "")
    return any(
        _TITLE_ONLY.match(match["name"]) or all(word.casefold() in _people() for word in match["name"].split())
        for match in _ADDRESS_FIRST.finditer(text)
    )


def strip_vocative(text: object, names: Iterable[str] | None = None) -> str:
    """Owner decision (12 Nov 2026): ``text`` with the person it is said to taken out.

    «On peut rester chez Lila, Marin.» → «On peut rester chez Lila.»; «Margaux, sie sind
    glücklich.» → «Sie (alle) sind glücklich.» A sentence the learner builds or writes is
    not said to anyone, so the learner never has to decide where a name goes.

    With no ``names``, ``text`` is French and a name is found as :func:`addressed_names`
    finds it. With ``names`` (those :func:`addressed_names` found in the French), only
    those are taken out, in any of the three chrome languages: a German or English prompt
    («Say in French: "They are happy, Margaux."») loses exactly what its French lost.
    The rest of the sentence is unchanged; a comma that sets off no address («Alors, il
    est là.») stays."""

    value = str(text or "")
    if "," not in value:
        return value
    keys = _address_keys(names) if names is not None else None
    if keys is not None and not keys:
        return value

    def is_address(name: str) -> bool:
        if keys is not None:
            return " ".join(name.split()).casefold() in keys
        return _is_person_name(name)

    def drop_last(match: re.Match[str]) -> str:
        return "" if is_address(match["name"]) else match.group(0)

    def drop_first(match: re.Match[str]) -> str:
        rest = value[match.start("next"):]
        if not (is_address(match["name"]) if keys is not None else _opens_with_address(match["name"], rest)):
            return match.group(0)
        return f"{match['lead']}{_OPENED}{match['next']}"

    value = _ADDRESS_LAST.sub(drop_last, value)
    out = _ADDRESS_FIRST.sub(drop_first, value)
    if keys is not None:
        # #384 put the name first so that a small «sie» reads «they». With no name the
        # sentence opens on «Sie» again, which reads «you» (#126): it says «Sie (alle)».
        out = re.sub(rf"{_OPENED}sie (?=(?:sind|\w+n)\b)", "Sie (alle) ", out)
    out = re.sub(rf"{_OPENED}(.)", lambda match: match.group(1).upper(), out)
    return re.sub(r"[  ]{2,}", " ", out).strip()


#: Marks where a sentence now opens after its address was taken out (never in a text).
_OPENED = "\x00"


def widened_answers(accepted: Iterable[object], *, english: object = None) -> list[str]:
    """Every right way to give the item's answer, not one stored string (#174, #380).

    The accepted answers, each with its nouns' other right words (:func:`noun_variants`)
    and, when the English says «we» and neither «our» nor «us» (an «on» would need
    «notre» → «sa»), the other «we» (:func:`on_nous_variants`), and the name it is said to
    at the other end (:func:`vocative_variants`, #731). A miss is still a miss:
    a variant is the same sentence with an equivalent word, never a looser match."""

    base = [str(item) for item in accepted if item and str(item).strip()]
    out: list[str] = list(base)
    # «we» is also «Romy and I» (#592): the prompt need not say «with on» for the
    # «nous» sentence to be as right as the key's «on» one.
    we = isinstance(english, str) and (
        re.search(r"\bwe\b", english, re.IGNORECASE) or re.search(r"\band I\b", english)
    ) and not re.search(r"\b(?:our|ours|us)\b", english, re.IGNORECASE)
    for sentence in base:
        people = [sentence, *(on_nous_variants(sentence) if we else [])]
        for variant in people:
            for worded in (variant, *noun_variants(variant)):
                out.append(worded)
                out.extend(vocative_variants(worded))
                # 12 Nov 2026: a build or write item is said to nobody; a stored item
                # served without its name is answered without it.
                bare = strip_vocative(worded)
                if bare != worded and len(bare.split()) >= 2:
                    out.append(bare)
    seen: set[str] = set()
    unique: list[str] = []
    for item in out:
        key = fold_typography(item)
        if key and key not in seen:
            seen.add(key)
            unique.append(item)
    return unique


# ---------------------------------------------------------------------------
# Feedback
# ---------------------------------------------------------------------------

#: One short «why» per verdict note, in the learner's language.
NOTE_COPY: dict[str, dict[str, str]] = {
    "accent_ok": {
        "en": "Right — watch the accent: «{expected_word}».",
        "de": "Richtig — achte auf den Akzent: «{expected_word}».",
        "fr": "Juste — attention à l'accent : « {expected_word} ».",
    },
    "typo_ok": {
        "en": "Right — small typo: «{expected_word}».",
        "de": "Richtig — kleiner Tippfehler: «{expected_word}».",
        "fr": "Juste — petite faute de frappe : « {expected_word} ».",
    },
    "accent": {
        "en": "Here the accent changes the word: «{expected_word}», not «{learner_word}».",
        "de": "Hier ändert der Akzent das Wort: «{expected_word}», nicht «{learner_word}».",
        "fr": "Ici, l'accent change le mot : « {expected_word} », pas « {learner_word} ».",
    },
    "form": {
        "en": "Same word, different form: «{expected_word}», not «{learner_word}».",
        "de": "Richtiges Wort, falsche Form: «{expected_word}», nicht «{learner_word}».",
        "fr": "Bon mot, autre forme : « {expected_word} », pas « {learner_word} ».",
    },
    # #774: the elision one ✗/✓ pair is about, in its own words.
    "elision_pair": {
        "en": "Before a vowel, «{particle}» drops its vowel: «{elided}», not «{written}».",
        "de": "Vor einem Vokal verliert «{particle}» seinen Vokal: «{elided}», nicht «{written}».",
        "fr": "Devant une voyelle, « {particle} » perd sa voyelle : « {elided} », pas « {written} ».",
    },
    "elision": {
        "en": "Before a vowel the little word loses its e: j'aime, l'ami.",
        "de": "Vor einem Vokal fällt das e des kleinen Wortes weg: j'aime, l'ami.",
        "fr": "Devant une voyelle, le petit mot perd son e : j'aime, l'ami.",
    },
    "line_form": {
        "en": "Right word — the line needs the form «{expected_word}».",
        "de": "Richtiges Wort — der Satz braucht die Form «{expected_word}».",
        "fr": "Bon mot — la phrase demande la forme « {expected_word} ».",
    },
    "gender": {
        "en": "The noun is right, the article's gender is not.",
        "de": "Das Nomen stimmt, das Geschlecht des Artikels nicht.",
        "fr": "Le nom est juste, le genre de l'article ne l'est pas.",
    },
    # Owner call (2 Nov 2026, #174): a noun asked for without its article is right with
    # any article, and a wrong one is named on the hit (:func:`article_slip_note`).
    "gender_ok": {
        "en": "Right — watch the article: «{expected_word}».",
        "de": "Richtig — achte auf den Artikel: «{expected_word}».",
        "fr": "Juste — attention à l'article : « {expected_word} ».",
    },
    # #1098: where the apostrophe is what a repair fixes, it is not forgiven.
    "apostrophe": {
        "en": "Here the apostrophe is the fix: «{expected_word}», not «{learner_word}».",
        "de": "Hier ist der Apostroph die Korrektur: «{expected_word}», nicht «{learner_word}».",
        "fr": "Ici, l'apostrophe est la correction : « {expected_word} », pas « {learner_word} ».",
    },
    "elision_ok": {
        "en": "Right — before a vowel: «{expected_word}».",
        "de": "Richtig — vor einem Vokal: «{expected_word}».",
        "fr": "Juste — devant une voyelle : « {expected_word} ».",
    },
    # #781: a build right in all but a capital is a hit; the capital is named on it.
    "case_ok": {
        "en": "Right — watch the capital letter: «{expected_word}».",
        "de": "Richtig — achte auf den Großbuchstaben: «{expected_word}».",
        "fr": "Juste — attention à la majuscule : « {expected_word} ».",
    },
}


def case_slip_note(learner: object, expected: object, language: str | None) -> str | None:
    """The one line naming a capital on a hit whose words differ from ``expected`` by
    case alone («j'ai vingt-cinq ans et J'ai faim !»), or ``None`` (#781)."""

    said = " ".join(str(learner or "").split())
    right = " ".join(str(expected or "").split())
    if not said or not right or said == right or said.casefold() != right.casefold():
        return None
    table = NOTE_COPY["case_ok"]
    return (table.get(mother_tongue(language)) or table["en"]).format(expected_word=right, learner_word=said)


def feedback_note(verdict: Verdict, language: str | None) -> str | None:
    """The one-line «why» for a verdict, in the learner's language, or ``None``."""

    if verdict.note is None:
        return None
    key = verdict.note
    if verdict.correct and key in {"accent", "typo"}:
        key = f"{key}_ok"
    elif verdict.correct:
        return None
    table = NOTE_COPY.get(key)
    if table is None:
        return None
    lang = mother_tongue(language)
    template = table.get(lang) or table["en"]
    return template.format(
        expected_word=verdict.expected_word or verdict.expected or "",
        learner_word=verdict.learner_word or "",
    )


#: Agency walk run 3 (2026-10-12): «mais sans mon nom» was "corrected" to «mais pas
#: mon nom» and saved as a fix. Each pair is two correct ways to say the same thing
#: where the learner wrote one; swapping one for the other is a preference, not a fix.
EQUIVALENT_WORD_SWAPS: frozenset[frozenset[str]] = frozenset(
    {
        frozenset({"sans", "pas"}),
    }
)

_SWAP_WORDS = re.compile(r"[\w']+")

#: Walk of 19 Nov: a place that is a city and a country (or a province) of one name.
#: «à Luxembourg» is the city, «au Luxembourg» the country; «in Luxemburg» says either,
#: so neither line may be «corrected» into the other.
CITY_AND_COUNTRY = frozenset({"luxembourg", "québec", "quebec", "panama", "guatemala", "koweït", "koweit"})


def _city_or_country(a: list[str], b: list[str]) -> bool:
    """The two lines differ only in «à» / «au» before a :data:`CITY_AND_COUNTRY` name."""

    changed = [index for index, (x, y) in enumerate(zip(a, b, strict=True)) if x != y]
    if len(changed) != 1:
        return False
    index = changed[0]
    if {a[index], b[index]} != {"à", "au"} or index + 1 >= len(a):
        return False
    return a[index + 1] in CITY_AND_COUNTRY


def is_preference_swap(learner: object, corrected: object) -> bool:
    """A "correction" that changes nothing wrong: a yes/no question moved to another
    register («Vous êtes disponible ?» → «Êtes-vous disponible ?»), one word
    swapped for its correct equivalent (:data:`EQUIVALENT_WORD_SWAPS`), or «à» and
    «au» before a city that is also a country (:data:`CITY_AND_COUNTRY`)."""

    left = fold_typography(learner).strip(" ?!.")
    right = fold_typography(corrected).strip(" ?!.")
    if not left or not right or left.casefold() == right.casefold():
        return False
    if right in question_variants(left) or left in question_variants(right):
        return True
    a = _SWAP_WORDS.findall(left.casefold())
    b = _SWAP_WORDS.findall(right.casefold())
    if len(a) != len(b):
        return False
    if _city_or_country(a, b):
        return True
    changed = [frozenset({x, y}) for x, y in zip(a, b, strict=True) if x != y]
    return len(changed) == 1 and changed[0] in EQUIVALENT_WORD_SWAPS


def is_real_correction(learner: object, corrected: object) -> bool:
    """#174/#93: whether a "correction" changes anything that is wrong.

    The one guard every saved error passes (``ErrorMemoryService.record_erratum``):
    a correction that only changes typography (case, apostrophes, spacing, a final
    full stop; accents are kept, they can be the error) or swaps one right form for
    another (:func:`is_preference_swap`) is not an error and is never drilled. When
    either side is missing there is nothing to compare, and the correction stands.
    """

    left = fold_typography(learner)
    right = fold_typography(corrected)
    if not left or not right:
        return True
    if left == right:
        return False
    return not is_preference_swap(learner, corrected)


# ---------------------------------------------------------------------------
# #193: a correction must be about the sentence the learner actually wrote
# ---------------------------------------------------------------------------
#
# Live walk 2026-10-17: «Ma grand-mère est mort» was answered with «est → es»,
# explained as «after 'tu' you must use 'es'». There is no «tu» in the sentence and
# «Ma grand-mère est» is right. The tutor and the scene turn take the correction
# (span, replacement, note) as model-written free text, and «copy the span from the
# learner's text» was only a sentence in the prompt: nothing in code compared the
# correction with the sentence it judges (the same flaw as #174, a verdict not tied to
# the sentence). `correction_is_grounded` is that comparison; a correction that fails
# it is dropped, never shown, never saved as an erratum.
#
# The rule is deliberately one-sided. It drops a correction only when it can PROVE it
# wrong from the sentence: the quoted span is not there, the note cites a subject that
# is not there, or the «before» form is already right for the subject in front of it
# (or the replacement is wrong for that subject). Whenever the subject cannot be read
# from the sentence the correction stands: #201 dropped genuine fixes («Marie et moi
# suis → sommes», «Toi est → es») by demanding a bare pronoun next to the span.

_PERSON_FORMS: dict[str, frozenset[str]] = {
    "1sg": frozenset({"suis", "ai", "vais"}),
    "2sg": frozenset({"es", "as", "vas"}),
    "3sg": frozenset({"est", "a", "va"}),
    "1pl": frozenset({"sommes", "avons", "allons"}),
    "2pl": frozenset({"êtes", "avez", "allez"}),
    "3pl": frozenset({"sont", "ont", "vont"}),
}
#: A conjugated form of être/avoir/aller -> the persons it is right for.
_FORM_PERSONS: dict[str, frozenset[str]] = {}
for _person, _forms in _PERSON_FORMS.items():
    for _form in _forms:
        _FORM_PERSONS[_form] = _FORM_PERSONS.get(_form, frozenset()) | {_person}

_SUBJECT_PRONOUNS: dict[str, str] = {
    "je": "1sg",
    "j": "1sg",
    "tu": "2sg",
    "il": "3sg",
    "on": "3sg",
    "ce": "3sg",
    "c": "3sg",
    "ça": "3sg",
    "nous": "1pl",
    "vous": "2pl",
    "ils": "3pl",
    "elles": "3pl",
}
_DISJUNCTIVE = {"moi": "1sg", "toi": "2sg", "lui": "3sg", "eux": "3pl"}
#: Words between a subject and its verb that do not change who the subject is.
_BETWEEN = frozenset({"ne", "n", "y", "en", "toujours", "déjà", "aussi", "vraiment", "bien", "jamais"})
_PLURAL_DETERMINERS = frozenset(
    {"les", "mes", "tes", "ses", "nos", "vos", "leurs", "des", "ces", "plusieurs", "deux", "trois", "quatre", "cinq"}
)
#: What makes a subject a plural one when no pronoun says so.
_PLURAL_EVIDENCE = _PLURAL_DETERMINERS | {"ils", "elles", "eux", "et", "beaucoup", "gens"}
_SINGULAR_DETERMINERS = frozenset(
    {"le", "la", "l", "un", "une", "mon", "ma", "ton", "ta", "son", "sa", "notre", "votre", "leur", "cet", "cette"}
)
_PREPOSITIONS = frozenset({"pour", "avec", "chez", "à", "de", "d", "sans", "sur", "sous", "par", "contre", "comme"})
#: A person's subject marker: the replacement «suis» needs a «je» (or «moi») in the clause.
_PERSON_MARKERS: dict[str, frozenset[str]] = {
    "1sg": frozenset({"je", "j", "moi"}),
    "2sg": frozenset({"tu", "toi"}),
    "1pl": frozenset({"nous", "moi"}),
    "2pl": frozenset({"vous", "toi", "tu"}),
}
#: «after 'tu'», «avec je», «with vous», «nach tu»: a note that hangs its rule on a subject.
#: «with the plural subject « ils »», «mit dem Subjekt „ils“» (#250: the live note
#: hung «→ sont» on an «ils» no sentence had) count as citing it too.
_CITED_SUBJECT = re.compile(
    r"\b(?:after|with|following|nach|mit|avec|apr[eè]s|derri[eè]re)\s+"
    r"(?:(?:the|a|dem|einem|le|un)\s+)?(?:(?:plural|singular|pluriel|singulier)\s+)?"
    r"(?:(?:subject|Subjekt|sujet)\s+)?(?:(?:pluriel|singulier)\s+)?"
    r"[«'‘’\"“„]?\s*(je|j|tu|il|elle|on|nous|vous|ils|elles)\b",
    re.IGNORECASE,
)
_CITED_EQUIVALENTS: dict[str, frozenset[str]] = {
    "je": frozenset({"je", "j", "moi"}),
    "j": frozenset({"je", "j", "moi"}),
    "tu": frozenset({"tu", "toi"}),
}
_CLAUSE_TOKEN = re.compile(r"[^\W_]+(?:-[^\W_]+)*|[.,;:!?…()]")


def _clause_tokens(value: object) -> list[str]:
    """Words and clause-ending punctuation, lower-cased, elisions split («j'ai» ->
    «j», «ai»). Unlike :func:`fold_typography` the punctuation stays: a subject two
    sentences back is not the subject of this verb."""

    text = unicodedata.normalize("NFC", "" if value is None else str(value)).translate(_TRANSLATE)
    return _CLAUSE_TOKEN.findall(text.casefold())


def _is_word(token: str) -> bool:
    return token[:1].isalnum()


def _find_spans(tokens: list[str], span: list[str]) -> list[list[int]]:
    """Every place the words of ``span`` stand in ``tokens`` (punctuation ignored), as
    the token index of each of its words."""

    if not span:
        return []
    positions = [i for i, token in enumerate(tokens) if _is_word(token)]
    words = [tokens[i] for i in positions]
    return [
        positions[index : index + len(span)]
        for index in range(len(words) - len(span) + 1)
        if words[index : index + len(span)] == span
    ]


def _clause_before(tokens: list[str], index: int) -> list[str]:
    """The words of the clause in front of ``tokens[index]`` (stops at punctuation)."""

    before: list[str] = []
    for token in reversed(tokens[:index]):
        if not _is_word(token):
            break
        before.append(token)
    before.reverse()
    return before


def _clause_after(tokens: list[str], index: int) -> list[str]:
    """The words of the clause after ``tokens[index]`` (stops at punctuation)."""

    after: list[str] = []
    for token in tokens[index + 1 :]:
        if not _is_word(token):
            break
        after.append(token)
    return after


#: Object pronouns that sit between a subject and its verb («je lui ai», «il nous a»).
_OBJECT_CLITICS = frozenset(
    {"me", "m", "te", "t", "se", "s", "lui", "leur", "nous", "vous", "le", "la", "l", "les", "moi", "toi"}
)
_CLITIC_SUBJECTS = frozenset({"je", "j", "tu", "il", "elle", "on", "nous", "vous", "ils", "elles"})


def _subject_before_clitics(before: list[str]) -> str | None:
    """«Je lui a», «il nous ont», «je vous est»: the pronoun right before the verb is
    its object, and the subject stands in front of it. Returns that subject's person,
    ``""`` when the subject pronoun is there but its person cannot be told («Marie et
    elle lui…»), or ``None`` when the words before the verb are not object clitics
    after a subject pronoun (then the caller reads them as usual: «nous sommes»,
    «Marie et moi suis»)."""

    index = len(before) - 1
    skipped = 0
    while index >= 0 and (before[index] in _OBJECT_CLITICS or before[index] in _BETWEEN):
        if before[index] in _OBJECT_CLITICS:
            skipped += 1
        index -= 1
        if index >= 0 and before[index] in _CLITIC_SUBJECTS and skipped:
            subject = before[index]
            if subject == "elle" and index > 0 and before[index - 1] == "et":
                return ""
            return "3sg" if subject == "elle" else _SUBJECT_PRONOUNS[subject]
    return None


def _subject_person(before: list[str]) -> str | None:
    """Who the subject right before a verb is («1sg», «3pl»…), or ``None`` when the
    sentence does not say (a noun phrase it cannot read, a coordination of unknown
    people). Only a subject read with confidence may prove a form right or wrong."""

    before = list(before)
    while before and before[-1] in _BETWEEN:
        before.pop()
    if not before:
        return None
    clitic_subject = _subject_before_clitics(before)
    if clitic_subject is not None:
        return clitic_subject or None
    word, rest = before[-1], before[:-1]
    if word in _SUBJECT_PRONOUNS:
        return _SUBJECT_PRONOUNS[word]
    if word == "elle":
        # «Marie et elle sont» is plural; «… et elle est» may start a new clause.
        return None if rest and rest[-1] == "et" else "3sg"
    if word in _DISJUNCTIVE:
        if rest and rest[-1] in _PREPOSITIONS:
            return None  # «pour moi est…»: not a subject
        if rest and rest[-1] == "et":
            other = rest[-2] if len(rest) >= 2 else ""
            if word == "moi" or other in {"moi", "nous", "je", "j"}:
                return "1pl"
            if word == "toi" or other in {"toi", "tu", "vous"}:
                return "2pl"
            return "3pl"
        return _DISJUNCTIVE[word]
    # A noun phrase: only read when a determiner shows its number and no «et» can make
    # it a coordination («Marie et Anna est» is plural; «ma sœur et mon frère» too).
    if word in _PREPOSITIONS or word in {"et", "que", "qui", "où", "mais", "ou", "si", "quand", "pas"}:
        return None
    window = before[-4:]
    if "et" in window[:-1]:
        return None
    if any(token in {"de", "d", "du", "des"} for token in window[:-1]):
        # «La maison de mes parents sont»: the determiner seen may be the complement's,
        # not the head noun's.
        return None
    if any(token in _PLURAL_DETERMINERS for token in window[:-1]):
        return "3pl"
    if any(token in _SINGULAR_DETERMINERS for token in window[:-1]) and not word.endswith(("s", "x")):
        return "3sg"
    return None


def _word_swap(span_tokens: list[str], corrected_tokens: list[str]) -> tuple[int, str, str] | None:
    """When the correction changes exactly one word of the span, ``(position, before,
    after)``."""

    if len(span_tokens) != len(corrected_tokens):
        return None
    changed = [i for i, (a, b) in enumerate(zip(span_tokens, corrected_tokens, strict=True)) if a != b]
    if len(changed) != 1:
        return None
    i = changed[0]
    return i, span_tokens[i], corrected_tokens[i]


def correction_is_grounded(
    learner_text: object,
    span: object,
    corrected: object,
    note: object = None,
) -> bool:
    """Whether a proposed correction is about what the learner wrote.

    * the quoted ``span`` is found, word for word, in ``learner_text``;
    * a subject the note leans on («after 'tu'») appears in the sentence;
    * when the correction changes a single être/avoir/aller form, that form is
      wrong for the subject in front of it and the replacement is right for it.
      When it changes the verb itself («tu es faim» → «tu as faim», «elle a
      partie» → «elle est partie»), only the replacement is checked: a form right
      for its subject is still the wrong verb.
      A subject the sentence does not make clear never rejects.
    """

    text_tokens = _clause_tokens(learner_text)
    span_words = [t for t in _clause_tokens(span) if _is_word(t)]
    places = _find_spans(text_tokens, span_words)
    if not places:
        return False
    present = {t for t in text_tokens if _is_word(t)}
    for match in _CITED_SUBJECT.finditer(str(note or "")):
        cited = match.group(1).casefold()
        if not (_CITED_EQUIVALENTS.get(cited, frozenset({cited})) & present):
            return False
    swap = _word_swap(span_words, [t for t in _clause_tokens(corrected) if _is_word(t)])
    if swap is None:
        return True
    position, old, new = swap
    old_persons, new_persons = _FORM_PERSONS.get(old), _FORM_PERSONS.get(new)
    if old_persons is None or new_persons is None:
        return True
    if _FORM_VERB.get(old) != _FORM_VERB.get(new):
        # #174 (review on #440): «es» → «as», «a» → «est» (the auxiliary), «suis» →
        # «ai» change the verb, not its person. That «es» suits «tu» proves nothing;
        # only a replacement wrong for the subject («est» → «as» after «elle») does.
        old_persons = frozenset()
    # The span may stand twice («Elle est là. Toi est gentil.»): one place where the
    # correction holds is enough.
    return any(
        _swap_holds(
            _clause_before(text_tokens, place[position]), old_persons, new_persons,
            after=_clause_after(text_tokens, place[position]),
        )
        for place in places
    )


_FORM_VERB: dict[str, str] = {
    **dict.fromkeys(("suis", "es", "est", "sommes", "êtes", "sont"), "être"),
    **dict.fromkeys(("ai", "as", "a", "avons", "avez", "ont"), "avoir"),
    **dict.fromkeys(("vais", "vas", "va", "allons", "allez", "vont"), "aller"),
}


def person_swaps_hold(learner_text: object, span: object, corrected: object) -> bool:
    """Every être/avoir/aller form the correction swaps for another person of the same
    verb is wrong for its subject, and the replacement right for it.

    :func:`correction_is_grounded` checks this for a correction that changes a single
    word. A longer one hid the swap behind a second change: «il est vielle» ->
    «sont vieilles» passed (two words differ) although «est» is right after «il»; the
    24 Oct live walk showed it as the chip «→ sont». A verb that changes lemma («je
    suis froid» -> «j'ai froid») is another kind of fix and is not checked here, and
    a subject the sentence does not make clear never rejects.
    """

    text_tokens = _clause_tokens(learner_text)
    span_words = [t for t in _clause_tokens(span) if _is_word(t)]
    new_words = [t for t in _clause_tokens(corrected) if _is_word(t)]
    places = _find_spans(text_tokens, span_words)
    if not places:
        return True  # whether the span is there is correction_is_grounded's question
    swaps: list[tuple[int, str, str]] = []
    matcher = difflib.SequenceMatcher(a=span_words, b=new_words, autojunk=False)
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag != "replace" or i2 - i1 != j2 - j1:
            continue
        for offset in range(i2 - i1):
            old, new = span_words[i1 + offset], new_words[j1 + offset]
            if old != new and _FORM_VERB.get(old) is not None and _FORM_VERB.get(old) == _FORM_VERB.get(new):
                swaps.append((i1 + offset, old, new))
    if not swaps:
        return True
    return any(
        all(
            _swap_holds(
                _clause_before(text_tokens, place[position]), _FORM_PERSONS[old], _FORM_PERSONS[new],
                after=_clause_after(text_tokens, place[position]),
            )
            for position, old, new in swaps
        )
        for place in places
    )


def _swap_holds(
    before: list[str],
    old_persons: frozenset[str],
    new_persons: frozenset[str],
    *,
    after: list[str] = (),
) -> bool:
    person = _subject_person(before)
    if person is not None:
        return person not in old_persons and person in new_persons
    if new_persons == {"3pl"} and "3sg" in old_persons:
        # A singular form made plural needs something plural in front of it: «Solvel
        # est» -> «sont» passed because a name cannot be read (#250, 26 Oct). A
        # plural determiner, a plural pronoun or a coordination must be there, or a
        # plural subject right after it («Où est les toilettes ?»).
        return bool(set(before) & _PLURAL_EVIDENCE) or bool(after[:1] and after[0] in _PLURAL_EVIDENCE)
    # Subject unreadable: a first/second-person replacement still needs its pronoun
    # somewhere in the clause («est → es» with no «tu» or «toi» in it was the #193 bug).
    if not any(p in {"3sg", "3pl"} for p in new_persons):
        wanted = frozenset().union(*(_PERSON_MARKERS.get(p, frozenset()) for p in new_persons))
        return bool(wanted & set(before))
    return True


_BE_FOR_HAVE = re.compile(
    r"\bje suis (froid|faim|soif|peur|sommeil)\b(?: (\w+)(?: (\w+))?)?", re.IGNORECASE
)
#: «Je suis froid avec elle», «… et distant», «… de nature» are French: «froid» then
#: describes the person. It is the slip only when nothing follows, a time or place
#: does («Je suis froid ici»), or a new clause starts («Je suis froid et un peu triste»).
_COLD_THEN_SETTING = frozenset({"ici", "aujourd", "maintenant", "ce", "cette", "car", "parce", "quand", "depuis"})
_COLD_THEN_CLAUSE = frozenset(
    {"je", "j", "il", "elle", "on", "nous", "vous", "un", "une", "ma", "mon", "mes", "le", "la", "les", "ça", "c"}
)
_SLIP_NOTE = {
    "en": "In French you «have» cold, hunger or thirst: j'ai {word}, not je suis {word}.",
    "de": "Auf Französisch «hat» man Kälte, Hunger oder Durst: j'ai {word}, nicht je suis {word}.",
    "fr": "En français on « a » froid, faim ou soif : j'ai {word}, pas je suis {word}.",
}


def _cold_is_temperature(next_word: str | None, after: str | None) -> bool:
    following = (next_word or "").casefold()
    if not following or following in _COLD_THEN_SETTING:
        return True
    return following in {"et", "mais"} and (after or "").casefold() in _COLD_THEN_CLAUSE


def known_slip(learner_text: object, language: str | None = "en") -> tuple[str, str, str] | None:
    """A slip the app can name without a model: «Je suis froid» -> «J'ai froid»
    (French says «avoir froid», not «être froid»). Returns ``(span, fix, note)``, the
    note in the learner's language. Unambiguous cases only: «je suis froid avec elle»
    and «je suis chaud pour ça» are valid French and never match."""

    text = " ".join(str(learner_text or "").replace("’", "'").split())
    for match in _BE_FOR_HAVE.finditer(text):
        word = match.group(1).casefold()
        if word == "froid" and not _cold_is_temperature(match.group(2), match.group(3)):
            continue
        span = " ".join(match.group(0).split(" ")[:3])
        fix = f"j'ai {word}"
        if span[:1].isupper():
            fix = fix[:1].upper() + fix[1:]
        table = _SLIP_NOTE.get(mother_tongue(language)) or _SLIP_NOTE["en"]
        return span, fix, table.format(word=word)
    return None

