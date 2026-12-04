"""WP-S1 (La Forge): grade locally, never block on the model.

Everything the séance can check against an answer key is checked here, in
microseconds, on the request path:

* the comparison folds what is typography, not French — apostrophe and quote
  variants (``journey_contracts.normalize_answer_text``), case, exotic spaces and
  the final punctuation mark — and keeps the accents, so an accent slip is
  *reported* even where the grader forgives it;
* a token-level diff says *what* is wrong in a rewrite or a word-bank line: the
  ending of one word, a missing word, a stray one, or only the order;
* a unit's regex detectors (WP-L2 v2 catalogue) or, for v1 units, the profile
  matcher tell whether a free sentence uses the rule at all.

Free production (a sentence, the paragraph, a spoken transcript, a
conversation turn) still gets the model's verdict, but asynchronously: the
request returns :func:`production_local_check` at once and the relecture amends
the stored correction when it lands (``AtelierCorrectionService``).
"""
from __future__ import annotations

import re
import unicodedata
from difflib import SequenceMatcher
from functools import lru_cache
from typing import Any

from app.core.verdict import span_pattern
from app.services.chrome_language import fold_language, mother_tongue
from app.services.journey_contracts import normalize_answer_text
from app.services.learner_copy import learner_text as _copy

#: Rungs graded by the model — asynchronously — after an instant local verdict.
FREE_PRODUCTION_ROUNDS: frozenset[str] = frozenset({"sentence", "speak", "conversation", "produce"})

#: Rungs graded by an answer key; the model never decides these verdicts.
KEYED_ROUNDS: frozenset[str] = frozenset({"recognize", "transform"})

_FINAL_PUNCTUATION = " .!?;:,…"
#: An elided particle («l'», «j'», «qu'») is its own token; «aujourd'hui» stays whole.
_TOKEN = re.compile(
    r"\b(?:jusqu|lorsqu|puisqu|quoiqu|qu|[cdjlmnst])'|\w+(?:['-]\w+)*|[^\s\w]",
    re.UNICODE | re.IGNORECASE,
)


def fold_typography(value: Any) -> str:
    """Quotes, case, spacing and the final punctuation folded; accents kept."""

    text = normalize_answer_text("" if value is None else str(value))
    text = unicodedata.normalize("NFC", text).casefold()
    text = re.sub(r"[«»\"]", " ", text)
    text = re.sub(r"'\s+", "'", text)
    text = re.sub(r"\s+([,.;:!?])", r"\1", text)
    return " ".join(text.split()).strip(_FINAL_PUNCTUATION)


def strip_accents(value: str) -> str:
    decomposed = unicodedata.normalize("NFKD", value)
    return "".join(char for char in decomposed if not unicodedata.combining(char))


def tokens(value: Any) -> list[str]:
    """Words (an elided «l'», «j'» stays one token) — punctuation is dropped."""

    return [token for token in _TOKEN.findall(fold_typography(value)) if token[0].isalnum()]


def same_answer(learner: Any, target: Any) -> tuple[bool, bool]:
    """``(matches, accent_slip)``: does it match, and only once accents are folded?"""

    left, right = fold_typography(learner), fold_typography(target)
    if not right:
        return False, False
    if left == right:
        return True, False
    folded_match = strip_accents(left) == strip_accents(right)
    return folded_match, folded_match


def _ending(learner: str, target: str) -> tuple[str, str] | None:
    """Same stem, different ending: ``("arrive", "arrivera")`` -> the two words.

    #1179: the diff read any three shared letters as «same stem, other ending», so
    «goûtté» for «goûté» (one t too many) and «finni» for «fini» were told «the ending
    is off» though both end alike. Whether two words are two forms of one stem is the
    acceptance contract's reading (:func:`answer_acceptance.inflection_change`, which
    already keeps another form from passing as a typo): they differ only after a
    shared stem of two letters at least, with a known ending on each side."""

    from app.services.answer_acceptance import inflection_change

    a, b = strip_accents(learner).casefold(), strip_accents(target).casefold()
    return (learner, target) if inflection_change(a, b, min_stem=2) else None


def _spelling(learner: str, target: str) -> dict[str, str] | None:
    """The right form misspelt — one slip of the finger — or ``None`` when it is not.

    #1179: «somes» for «sommes» shares «som» with its key, and ``_ending`` read the
    shared prefix as «same stem, other ending», though both words end in -es and the
    stem lost an m. The diff had its own reading of a word pair while the acceptance
    contract already tells a slip of the finger from another form
    (:func:`answer_acceptance.is_typo_of`: one letter added, dropped, changed or two
    swapped, never another ending, never a word of its own); the diff asks it first.

    #1207: it asks the contract's *naming* reading (:func:`answer_acceptance.misspelling_of`),
    not the acceptance one: the floor that keeps «sui» from passing as «suis» (keys
    under five letters, pairs cut into two endings) is no reason to call it «the
    ending is off».

    With a doubled letter made single (or a single one doubled), ``letter`` and
    ``count`` (``2`` or ``1``: how often the key writes it) say which, so the note
    names the letter («sommes» is written with two m)."""

    from app.services.answer_acceptance import misspelling_of

    if not misspelling_of(learner, target):
        return None
    a, b = strip_accents(learner).casefold(), strip_accents(target).casefold()
    if abs(len(a) - len(b)) != 1:
        return {}
    longer, shorter = (a, b) if len(a) > len(b) else (b, a)
    at = 0
    while at < len(shorter) and longer[at] == shorter[at]:
        at += 1
    letter = longer[at]
    if not letter.isalpha() or letter not in (longer[at - 1:at] + longer[at + 1:at + 2]):
        return {}
    # How often the key writes the letter there: «sommes» two m, «aller» (for «alller») two l.
    start = at
    while start > 0 and b[start - 1] == letter:
        start -= 1
    end = start
    while end < len(b) and b[end] == letter:
        end += 1
    count = end - start
    return {"letter": letter, "count": str(count)} if count in {1, 2} else {}


def _word_kind(learner: str, target: str) -> tuple[str, dict[str, str]]:
    """One word for another: ``spelling``, ``ending`` or ``word``, and what the kind names."""

    spelling = _spelling(learner, target)
    if spelling is not None:
        return "spelling", spelling
    return ("ending" if _ending(learner, target) else "word"), {}


def token_diff(learner: Any, target: Any, *, positions: bool = False) -> list[dict[str, Any]]:
    """What separates the learner's line from the key, one operation per difference.

    Kinds: ``spelling`` (the right form misspelt inside the word, #1179: with
    ``letter`` and ``count`` when a doubled letter is the slip), ``ending`` (same
    stem), ``accent``, ``word`` (a different word), ``missing``, ``extra`` and
    ``order`` (same words, other order — reported alone).
    With ``positions``, a ``word``, ``spelling`` or ``ending`` op also carries ``at``:
    the index of its target word in the key, so its neighbours are read at that place (#596).
    """

    from app.services.answer_acceptance import in_key_spelling

    right = tokens(target)
    # #966: a word in its other accepted spelling («clef» for «clé») is no difference.
    left = in_key_spelling(tokens(learner), right)
    if left == right:
        return []
    if sorted(strip_accents(token) for token in left) == sorted(strip_accents(token) for token in right) and [
        strip_accents(token) for token in left
    ] != [strip_accents(token) for token in right]:
        return [{"kind": "order", "learner": " ".join(left), "target": " ".join(right)}]
    ops: list[dict[str, Any]] = []
    matcher = SequenceMatcher(a=[strip_accents(token) for token in left], b=[strip_accents(token) for token in right], autojunk=False)
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            for offset in range(i2 - i1):
                if left[i1 + offset] != right[j1 + offset]:
                    ops.append({"kind": "accent", "learner": left[i1 + offset], "target": right[j1 + offset]})
            continue
        if tag == "delete":
            ops.extend({"kind": "extra", "learner": token, "target": ""} for token in left[i1:i2])
            continue
        if tag == "insert":
            ops.extend({"kind": "missing", "learner": "", "target": token} for token in right[j1:j2])
            continue
        # replace: pair the words up in order; any surplus is missing / extra.
        pairs = list(zip(left[i1:i2], right[j1:j2], strict=False))
        for offset, (learner_word, target_word) in enumerate(pairs):
            kind, named = _word_kind(learner_word, target_word)
            op: dict[str, Any] = {"kind": kind, "learner": learner_word, "target": target_word, **named}
            if positions:
                op["at"] = j1 + offset
            ops.append(op)
        ops.extend({"kind": "extra", "learner": token, "target": ""} for token in left[i1 + len(pairs):i2])
        ops.extend({"kind": "missing", "learner": "", "target": token} for token in right[j1 + len(pairs):j2])
    return ops


def mark_given(ops: list[dict[str, str]], source: Any) -> list[dict[str, str]]:
    """Flag the ops whose learner word is a word the item showed (``given``).

    A repair shows a sentence with a wrong stretch in it. A word the learner left
    as it was shown is not one they wrote: «you wrote» would blame them for the
    app's own word (#300). Words of a line they typed from scratch stay theirs.
    """

    shown = {strip_accents(token) for token in tokens(source)}
    return [
        {**op, "given": "1"} if op.get("learner") and strip_accents(op["learner"]) in shown else op
        for op in ops
    ]


def describe_diff(ops: list[dict[str, str]], language: Any) -> str:
    """One or two short sentences, in the learner's language, naming the difference."""

    sentences: list[str] = []
    for op in ops:
        kind = op.get("kind")
        if kind == "accent":
            continue
        if kind == "order":
            sentences.append(_copy("forge.diff.order", language))
        elif kind in {"ending", "word", "spelling"} and op.get("given"):
            sentences.append(_copy("forge.diff.left", language, learner=op["learner"], target=op["target"]))
        elif kind == "spelling":
            # #1179: the form is right, its spelling is not. The first clause says so
            # without the answer, so it is what stays while the solution waits.
            key = f"forge.diff.spelling.{'double' if op.get('count') == '2' else 'single'}" if op.get("letter") else "forge.diff.spelling"
            sentences.append(
                _copy(key, language, learner=op["learner"], target=op["target"], letter=op.get("letter") or "")
            )
        elif kind == "ending":
            sentences.append(_copy("forge.diff.ending", language, learner=op["learner"], target=op["target"]))
        elif kind == "word":
            sentences.append(_copy("forge.diff.word", language, learner=op["learner"], target=op["target"]))
        elif kind == "missing":
            sentences.append(_copy("forge.diff.missing", language, target=op["target"]))
        elif kind == "extra":
            sentences.append(_copy("forge.diff.extra", language, learner=op["learner"]))
        if len(sentences) == 2:
            break
    return " ".join(sentences)


def accent_miss_note(ops: list[dict[str, str]], language: Any) -> str | None:
    """The line for a refused answer that differs from its key by accents alone.

    #696: «Ils ont envoye» for «Ils ont envoyé» is one missing accent, and that
    accent is the participle's -é. :func:`describe_diff` skips accent operations
    (they ride beside another difference), so an accent-only miss said nothing of
    its own. It names the word, as a refused accent in a free answer does (#297):
    «Here the accent changes the word: «envoyé», not «envoye».»"""

    if not ops or any(op.get("kind") != "accent" for op in ops):
        return None
    from app.services.answer_acceptance import Verdict, feedback_note

    first = ops[0]
    return feedback_note(
        Verdict(correct=False, note="accent", learner_word=first.get("learner"), expected_word=first.get("target")),
        language,
    )


#: Object pronouns by function: a direct object (COD) has no «à», an indirect one (COI) has.
_COD_PRONOUNS = frozenset({"le", "la", "les", "l'"})
_COI_PRONOUNS = frozenset({"lui", "leur"})
#: A subject or particle and the elided form it takes before a vowel («je ai» → «j'ai»).
_ELISIONS: dict[str, str] = {
    "je": "j'", "le": "l'", "la": "l'", "me": "m'", "te": "t'", "se": "s'",
    "de": "d'", "ne": "n'", "ce": "c'", "que": "qu'",
}


#: Determiners that differ only in gender, and only in number (#596). The noun after
#: them decides which is right, so the slip is about that noun, not the day's rule.
_GENDER_SWAPS = frozenset(
    {("le", "la"), ("la", "le"), ("un", "une"), ("une", "un"), ("mon", "ma"), ("ma", "mon"),
     ("ton", "ta"), ("ta", "ton"), ("son", "sa"), ("sa", "son"), ("ce", "cette"), ("cette", "ce"),
     ("cet", "cette"), ("cette", "cet"), ("au", "a la"), ("du", "de la"),
     # #852: «quel» agrees with its noun like an article («quel heure» → «quelle heure»).
     ("quel", "quelle"), ("quelle", "quel"), ("quels", "quelles"), ("quelles", "quels")}
)
_NUMBER_SWAPS = frozenset(
    {("le", "les"), ("la", "les"), ("les", "le"), ("les", "la"), ("un", "des"), ("une", "des"),
     ("des", "un"), ("des", "une"), ("mon", "mes"), ("ma", "mes"), ("mes", "mon"), ("mes", "ma"),
     ("ce", "ces"), ("cette", "ces"), ("ces", "ce"), ("ces", "cette"),
     ("quel", "quels"), ("quels", "quel"), ("quelle", "quelles"), ("quelles", "quelle")}
)
_FEMININE_DETERMINERS = frozenset({"la", "une", "ma", "ta", "sa", "cette", "quelle", "quelles"})
_PLURAL_DETERMINERS = frozenset({"les", "des", "mes", "tes", "ses", "ces", "quels", "quelles"})
#: «quel» and its forms: an interrogative that agrees, not an article (#852).
_QUEL = frozenset({"quel", "quelle", "quels", "quelles"})
#: What each question word asks about (#852): «Quand» for «Où» asks about the time
#: where the question asks about the place. Worded in the learner's language
#: (``forge.slip.question_word.asks.<key>``). The same words also link a relative
#: clause («le jour où», «l'homme qui»), where they ask nothing: only
#: :func:`asks_a_question` decides that they are question words in a given line.
_QUESTION_WORDS: dict[str, str] = {
    "où": "place", "quand": "time", "comment": "manner", "combien": "amount",
    "pourquoi": "reason", "qui": "person",
}
#: Words that may stand before a question word at the head of a question
#: («À qui», «D'où», «Depuis quand», «Pour qui», «Jusqu'où»), accents folded.
_QUESTION_PREPOSITIONS = frozenset(
    {"a", "de", "d'", "depuis", "pour", "par", "avec", "chez", "jusqu'", "jusque", "vers", "et", "mais"}
)
_SUBJECTS = frozenset({"je", "j'", "tu", "il", "elle", "on", "nous", "vous", "ils", "elles"})


def _noun_gender(word: str) -> str | None:
    from app.services import correction_contract

    return correction_contract._noun_gender(word)  # noqa: SLF001 - the one lexicon reading


def _elided_possessive(learner: str, target: str, noun: str) -> bool:
    """«ma amie» → «mon amie»: «mon» stands before a vowel whatever the noun's gender,
    so the swap says nothing about gender and no gender is claimed."""

    words = {strip_accents(learner), strip_accents(target)}
    first = strip_accents(noun)[:1]
    return bool(words & {"mon", "ton", "son"}) and (first in "aeiouy" or first == "h")


def _verb_lemma(word: str) -> str | None:
    from app.services import correction_contract

    return correction_contract._verb_lemma(word)  # noqa: SLF001 - the one lexicon reading


def _place(sentence: Any, word: str, at: Any = None) -> int | None:
    """Where ``word`` stands in ``sentence``: at ``at`` when the op says so, else its
    one occurrence. A word that occurs twice with no position is nowhere: guessing
    which one would read the wrong neighbour («La femme et le clé»)."""

    words = tokens(sentence)
    folded = strip_accents(word)
    if isinstance(at, int) and 0 <= at < len(words) and strip_accents(words[at]) == folded:
        return at
    found = [index for index, token in enumerate(words) if strip_accents(token) == folded]
    return found[0] if len(found) == 1 else None


def _after(sentence: Any, word: str, at: Any = None) -> str | None:
    """The word that follows ``word`` in ``sentence``, or ``None``."""

    words = tokens(sentence)
    index = _place(sentence, word, at)
    return words[index + 1] if index is not None and index + 1 < len(words) else None


def _before(sentence: Any, word: str, at: Any = None) -> str | None:
    words = tokens(sentence)
    index = _place(sentence, word, at)
    return words[index - 1] if index else None


def _question_word(word: str) -> str | None:
    """What ``word`` asks about when it is a question word («quand» → ``time``), or
    ``None``. Accents count: «ou» (or) is no question word."""

    return _QUESTION_WORDS.get(fold_typography(word or "").casefold().strip(" ?"))


def asks_a_question(line: Any, word: str) -> bool:
    """Is ``word`` a question word *in* ``line``, not a relative pronoun?

    #852: «Quand» for «Où» is told as another question («Quand» asks when, this
    question asks where) only where ``word`` asks: it heads a question («Où est le
    carton ?», «D'où viens-tu ?»), opens «est-ce que» («Où est-ce que Gus
    travaille»), or ends one («Tu travailles où ?»). After a noun it links a relative
    clause («le jour où», «C'est le restaurant où Lila dîne.», «l'homme qui parle»),
    and there it asks nothing: the unit's own rule says why (attempt 1 of #852 told
    «this question asks “where”» in «Le relatif où»). A word that stands twice in the
    line is read nowhere, as :func:`_place` does.
    """

    raw = " ".join(str(line or "").split())
    words = tokens(raw)
    index = _place(raw, fold_typography(word))
    if index is None:
        return False
    after = words[index + 1] if index + 1 < len(words) else ""
    if after == "est-ce" or after.startswith("est-ce-"):
        return True
    if not raw.rstrip(" »\"”").endswith("?"):
        return False
    heads = all(strip_accents(before) in _QUESTION_PREPOSITIONS for before in words[:index])
    return heads or index == len(words) - 1


def slip_kind(learner: str, target: str) -> str | None:
    """What kind of slip one word for another is: ``gender``, ``number``, ``elision``,
    ``person`` (another form of the same verb), or ``None``. The one classifier the
    miss note and the rule card's example are chosen by (#146)."""

    a, b = strip_accents(learner or ""), strip_accents(target or "")
    if not a or not b or a == b:
        return None
    if (a, b) in _GENDER_SWAPS:
        return "gender"
    if (a, b) in _NUMBER_SWAPS:
        return "number"
    if b.endswith("'") and _ELISIONS.get(a) == b:
        return "elision"
    if a in _COI_PRONOUNS | _COD_PRONOUNS and b in _COI_PRONOUNS | _COD_PRONOUNS:
        return "object_pronoun"
    lemma = _verb_lemma(target)
    if lemma and lemma == _verb_lemma(learner) and _same_tense(lemma, a, b):
        return "person"
    return None


def _same_tense(lemma: str, learner: str, target: str) -> bool:
    """Both words are one-word forms of ``lemma`` in one tense: a person slip («est» for
    «es»), not a tense one («avions» for «aurons»)."""

    from app.services.conjugation import fallback_conjugation_table

    try:
        table = fallback_conjugation_table(lemma)
    except Exception:  # pragma: no cover - an unknown verb is no person slip
        return False
    for tense, forms in table.items():
        if tense in {"passe_compose", "imperatif"}:
            continue
        row = {strip_accents(form) for form in forms.values()}
        if learner in row and target in row:
            return True
    return False


def slip_category(ops: list[dict[str, str]], sentence: Any = None, line: Any = None) -> dict[str, str] | None:
    """The one slip a diff makes, by category, or ``None`` when it is not one we name.

    #449 (and #146): La Forge explained a miss with the day's rule card, so «lui» for
    «le» was answered with the order of two pronouns. What the learner got wrong
    decides the note; the rule card is only the fallback for a miss with no category.
    Only a lone difference is named: with two, nothing says which one was meant.

    ``line`` is the whole right line when ``sentence`` is only what fills its gap
    («Où» in «___ est-ce que Gus travaille ?»): whether a question word asks is read
    from the line it stands in, never from the word alone (#852).
    """

    slips = [op for op in ops if op.get("kind") != "accent"]
    contraction = _contraction(slips)
    if contraction:
        return contraction
    if len(slips) == 1 and slips[0].get("kind") == "spelling" and not slips[0].get("given"):
        # #1192: the typed gap asked this classifier and fell back to the rule's gloss
        # («avoir + the -é/-i/-u form») for «écoté», whose ending is right; the diff
        # already knew the slip is the spelling (#1179). Every path reads it here.
        return {
            "category": "spelling",
            "learner": slips[0].get("learner") or "",
            "target": slips[0].get("target") or "",
            "letter": slips[0].get("letter") or "",
            "count": slips[0].get("count") or "",
        }
    if len(slips) != 1 or slips[0].get("kind") not in {"word", "ending"} or slips[0].get("given"):
        return None
    learner = strip_accents(slips[0].get("learner") or "")
    target = strip_accents(slips[0].get("target") or "")
    if learner in _COI_PRONOUNS and target in _COD_PRONOUNS:
        return {"category": "cod_for_coi", "learner": learner, "target": target}
    if learner in _COD_PRONOUNS and target in _COI_PRONOUNS:
        return {"category": "coi_for_cod", "learner": learner, "target": target}
    if target.endswith("'") and _ELISIONS.get(learner) == target:
        return {"category": "elision", "learner": learner, "target": target}
    if sentence is None:
        return None
    shown_learner, shown_target = slips[0].get("learner") or "", slips[0].get("target") or ""
    if (
        _question_word(shown_learner)
        and _question_word(shown_target)
        and asks_a_question(line or sentence, shown_target)
    ):
        # #852: «Quand» for «Où» asks about another thing; the rule's general line
        # («question words ask for information») says nothing about which.
        return {
            "category": "question_word",
            "learner": shown_learner,
            "target": shown_target,
            "learner_asks": _question_word(shown_learner) or "",
            "target_asks": _question_word(shown_target) or "",
        }
    # #596: given the right sentence, an article that differs only in gender or number is
    # about the noun after it («le clé»: «clé» is feminine), and a verb form of the wrong
    # person about its subject, not the day's rule card.
    kind = slip_kind(shown_learner, shown_target)
    at = slips[0].get("at")
    if kind in {"gender", "number"}:
        noun = _after(sentence, shown_target, at) if sentence else None
        gender = _noun_gender(noun) if noun else None
        if gender is None and noun and kind == "number":
            # a plural target names the count, not the gender: read it off a singular
            # determiner when the noun is not in the lexicon.
            singular = shown_learner if strip_accents(shown_target) in _PLURAL_DETERMINERS else shown_target
            gender = "f" if strip_accents(singular) in _FEMININE_DETERMINERS else "m"
        if noun and gender and not _elided_possessive(shown_learner, shown_target, noun):
            return {"category": kind, "learner": shown_learner, "target": shown_target, "noun": noun, "gender": gender}
        return None
    if kind == "person":
        lemma = _verb_lemma(shown_target) or ""
        subject = _before(sentence, shown_target, at) if sentence else None
        subject = subject if subject and strip_accents(subject) in _SUBJECTS else None
        return {
            "category": "person_subject" if subject else "person",
            "learner": shown_learner,
            "target": shown_target,
            "lemma": lemma,
            "subject": subject or "",
        }
    return None


#: À and de before le / les make one word (#1187), keyed by the two words, accents folded.
_CONTRACTIONS: dict[tuple[str, str], str] = {("de", "le"): "du", ("de", "les"): "des", ("a", "le"): "au", ("a", "les"): "aux"}


def _contraction(slips: list[dict[str, Any]]) -> dict[str, str] | None:
    """«de le» where the line has «du» (and à + le, à + les, de + les): one slip the
    diff writes as two (``de`` → ``du`` and an extra ``le``).

    #1187: «de le musée» was told «À + le becomes au, à + les aux», the unit's
    one-line rule, because only a lone difference was named. The pair the learner
    left apart decides the note, so de + le is never explained with à + le."""

    if len(slips) != 2:
        return None
    first, second = slips
    if first.get("kind") not in {"word", "ending"} or second.get("kind") != "extra":
        return None
    if first.get("given") or second.get("given"):
        return None
    prep = strip_accents(first.get("learner") or "").casefold()
    article = strip_accents(second.get("learner") or "").casefold()
    if _CONTRACTIONS.get((prep, article)) != strip_accents(first.get("target") or "").casefold():
        return None
    return {
        "category": "contraction",
        "prep": "à" if prep == "a" else prep,
        "article": article,
        "target": first.get("target") or "",
    }


def slip_note(
    ops: list[dict[str, str]], language: Any, target: Any = None, line: Any = None
) -> tuple[str, str] | None:
    """``(why, repair)`` for the slip's category, in the learner's language.

    ``target`` is the right sentence, when the item has one: the noun after a wrong
    article and the subject before a wrong verb form are read from it; ``line`` is the
    whole line when ``target`` only fills its gap (:func:`slip_category`)."""

    slip = slip_category(ops, target, line)
    if slip is None:
        return None
    fields = {key: value for key, value in slip.items() if key != "category"}
    if slip["category"] == "spelling":
        # The clause before the colon names no French word: it is what the card keeps
        # while the solution waits. With a doubled letter, the letter is named.
        key = f"forge.diff.spelling.{'double' if slip['count'] == '2' else 'single'}" if slip["letter"] else "forge.slip.spelling.why"
        return _copy(key, language, **fields), _copy("forge.slip.spelling.repair", language)
    if slip["category"] == "contraction":
        return (
            _copy("forge.slip.contraction.why", language, **fields),
            _copy("forge.slip.contraction.repair", language, **fields),
        )
    if slip["category"] in {"gender", "number"}:
        gender = _copy(f"forge.slip.gender.{slip['gender']}", language)
        plural = strip_accents(slip["target"]) in _PLURAL_DETERMINERS
        count = _copy(f"forge.slip.count.{'p' if plural else 's'}", language)
        # «quel» is no article: it agrees with its noun, and the repair says so.
        repair = "quel" if strip_accents(slip["target"]).casefold() in _QUEL else slip["category"]
        return (
            _copy(f"forge.slip.{slip['category']}.why", language, gender_word=gender, count=count, **fields),
            _copy(f"forge.slip.{repair}.repair", language, **fields),
        )
    if slip["category"] == "question_word":
        fields = {
            **fields,
            "learner_asks": _copy(f"forge.slip.question_word.asks.{slip['learner_asks']}", language),
            "target_asks": _copy(f"forge.slip.question_word.asks.{slip['target_asks']}", language),
        }
        return (
            _copy("forge.slip.question_word.why", language, **fields),
            _copy("forge.slip.question_word.repair", language, **fields),
        )
    if slip["category"] in {"person", "person_subject"}:
        return (
            _copy(f"forge.slip.{slip['category']}.why", language, **fields),
            _copy("forge.slip.person.repair", language, **fields),
        )
    if slip["category"] == "elision":
        return (
            _copy("forge.slip.elision.why", language, **fields),
            _copy("forge.slip.elision.repair", language, **fields),
        )
    return (
        _copy(f"forge.slip.{slip['category']}.why", language, **fields),
        _copy("forge.slip.object_pronoun.repair", language),
    )


def similarity(learner: Any, target: Any) -> float:
    """0–1 token similarity to a model answer (accent-insensitive)."""

    left = [strip_accents(token) for token in tokens(learner)]
    right = [strip_accents(token) for token in tokens(target)]
    if not left or not right:
        return 0.0
    return round(SequenceMatcher(a=left, b=right, autojunk=False).ratio(), 3)


def detector_check(concept: Any, text: str) -> dict[str, Any]:
    """Does ``text`` use the unit? ``{"status": hit|miss|unknown, "span", "source"}``.

    The v2 unit's own regex detectors decide when it has them (fixed expressions
    such as «un peu» never count); v1 units fall back to the profile matcher.
    """

    if concept is None or not str(text or "").strip():
        return {"status": "unknown", "span": None, "source": None}
    try:
        from app.services.grammar_items import detector_span
        from app.services.grammar_units import regex_patterns, unit_detectors

        patterns = regex_patterns(unit_detectors(concept))
    except Exception:  # pragma: no cover - a catalogue read must never fail a grade
        patterns = []
    if patterns:
        span = detector_span(patterns, text)
        return {"status": "hit" if span else "miss", "span": span, "source": "detector"}
    from app.services.grammar_feedback import count_concept_hits

    hits = count_concept_hits(concept, text)
    return {"status": "hit" if hits else "miss", "span": None, "source": "profile"}


#: WP-103 T9. The only two things the séance may say before the model has read a
#: free answer: «right» (it IS an accepted answer) or «checking» («Je relis…»).
LOCAL_RIGHT = "right"
LOCAL_CHECKING = "checking"


def matches_accepted(text: Any, accepted: Any) -> bool:
    """Is ``text`` one of the accepted answers, up to typography?

    Case, punctuation, apostrophe and quote variants (’ ‘ « » "), and spacing are
    folded; accents are not — «a» for «à» is a slip, not a match. A word in its
    other accepted spelling («clef» / «clé», #966) is the same word.
    """

    from app.services.answer_acceptance import in_key_spelling

    said = tokens(text)
    if not said:
        return False
    # #966: «Ils cherchent leurs clefs.» is «Ils cherchent leurs clés.» in its other spelling.
    return any(
        in_key_spelling(said, key) == key
        for key in (tokens(answer) for answer in accepted or [] if str(answer or "").strip())
    )


def accent_reading(text: Any, accepted: Any, *, accents: str = "lenient") -> Any:
    """How the key reads ``text`` when it is an accepted answer up to its accents —
    the same words in the same order — else ``None``.

    The reading is :func:`answer_acceptance.judge`'s, with the item's accent policy
    (:func:`answer_acceptance.accent_policy`) and no typo tolerance: the one the
    keyed rungs give. #297/#174: such a line is never «Word order». A spelling
    accent («gus a un telephone dans le salon») is accepted and named; an accent
    that is grammar or meaning («mange» for «mangé», «a» for «à», «la» for «là»),
    or any accent in an item that tests accents, is refused and named."""

    from app.services.answer_acceptance import judge

    keys = [str(answer) for answer in accepted or [] if str(answer or "").strip()]
    if not keys or not tokens(text):
        return None
    reading = judge(text, keys, accents=accents, typo=False)
    if reading.correct:
        return reading if reading.accent_slip else None
    for answer in keys:
        reading = judge(text, [answer], accents=accents, typo=False)
        if reading.accent_slip:
            return reading
    return None


def _trap_windows(wrong: str, right: str) -> tuple[list[str], list[str]] | None:
    """The ✗ and ✓ token windows of one contrast pair: the words that differ, after
    up to two words of left context («n'ai pas une» / «n'ai pas de»). A pair that
    only drops a word keeps one word of right context so the window is not empty."""

    from app.services.answer_acceptance import fold_typography as fold

    bad, good = fold(wrong).split(), fold(right).split()
    if not bad or not good or bad == good:
        return None
    prefix = 0
    while prefix < min(len(bad), len(good)) and bad[prefix] == good[prefix]:
        prefix += 1
    suffix = 0
    while (
        suffix < min(len(bad), len(good)) - prefix
        and bad[len(bad) - 1 - suffix] == good[len(good) - 1 - suffix]
    ):
        suffix += 1
    start = max(prefix - 2, 0)
    tail = 1 if suffix and (len(bad) - suffix == prefix or len(good) - suffix == prefix) else 0
    bad_window = bad[start: len(bad) - suffix + tail]
    good_window = good[start: len(good) - suffix + tail]
    # A window of one bare word is too weak a signal («es» is French everywhere).
    if len(bad_window) < 2:
        return None
    return bad_window, good_window


def _contains(words: list[str], window: list[str]) -> bool:
    size = len(window)
    return any(words[index:index + size] == window for index in range(len(words) - size + 1))


def free_use_acceptable(concept: Any, text: str, accepted: Any = None) -> dict[str, Any]:
    """QA-CLOSE 2026-10-03: is a free sentence that uses the rule also acceptable French
    *in the rule*? A detector hit alone said «Je ne mange pas du pain» passes the
    negation test-out. The sentence is refused when it is not an accepted answer
    (:func:`answer_acceptance.judge`) and it carries one of the unit's authored ✗
    forms (``grammar_units.contrast_pairs``) — the trap the rule is about.

    ``{"acceptable": bool, "wrong": ✗ window | None, "right": ✓ window | None}``.
    """

    from app.services.answer_acceptance import fold_typography as fold
    from app.services.answer_acceptance import judge

    keys = [answer for answer in accepted or [] if str(answer or "").strip()]
    if keys and judge(text, keys).correct:
        return {"acceptable": True, "wrong": None, "right": None}
    try:
        from app.services.grammar_units import contrast_pairs

        pairs = contrast_pairs(concept) if concept is not None else []
    except Exception:  # pragma: no cover - a catalogue read never fails a grade
        pairs = []
    words = fold(text).split()
    for pair in pairs:
        windows = _trap_windows(pair.get("wrong") or "", pair.get("right") or "")
        if windows is None:
            continue
        bad, good = windows
        if _contains(words, bad) and not _contains(words, good):
            return {"acceptable": False, "wrong": " ".join(bad), "right": " ".join(good)}
    # Walk 14 (A1 day 7): «Où est le image ?» passed the article rule check. The unit's
    # trap is «le école», a window, so «le image» was not it; the model-free rule pass
    # names the missing elision. A grammar edit of the rules (severity 2: not a lone
    # accent or apostrophe, left to the item's accent policy) refuses the sentence,
    # as :func:`held_to_the_rules` does for a model's «right».
    from app.services import correction_contract

    try:
        edits = [edit for edit in correction_contract.deterministic_edits(text) if edit.severity >= 2]
    except Exception:  # pragma: no cover - the rules are a check, never a crash
        edits = []
    if edits:
        return {"acceptable": False, "wrong": edits[0].span, "right": edits[0].replacement}
    return {"acceptable": True, "wrong": None, "right": None}


def production_local_check(
    concept: Any,
    text: str,
    model_answer: Any = None,
    accepted: Any = None,
    *,
    accents: str = "lenient",
    language: Any = "en",
) -> dict[str, Any]:
    """The instant verdict for free production: the rule's detector, closeness to a
    model answer, and — WP-103 T9 — ``local_status``: ``right`` only when the answer
    is an accepted answer (:func:`matches_accepted`), otherwise ``checking`` until
    the model's verdict lands. A detector hit is a hint, never a «Right».

    #562: an accepted answer up to its accents is read by the one accent judge the
    gaps and the relecture use (:func:`accent_reading`, the item's ``accents``
    policy): a spelling accent is ``right`` with the accent named in ``accent``
    (``expected`` line, ``note``); a grammar accent stays ``checking`` — the
    relecture refuses and names it."""

    check = detector_check(concept, text)
    result: dict[str, Any] = {"detector": check["status"], "span": check["span"], "source": check["source"]}
    if model_answer:
        result["model_similarity"] = similarity(text, model_answer)
    keys = [*(accepted or []), *([model_answer] if model_answer else [])]
    result["local_status"] = LOCAL_RIGHT if matches_accepted(text, keys) else LOCAL_CHECKING
    if result["local_status"] == LOCAL_CHECKING:
        reading = accent_reading(text, keys, accents=accents)
        if reading is not None and reading.correct:
            from app.services.answer_acceptance import feedback_note

            result["local_status"] = LOCAL_RIGHT
            note = feedback_note(reading, _language(language)) or ""
            word = str(reading.expected_word or "")
            # The judge compares case-folded; the note names the word as the key spells
            # it («Israël», not «israël»).
            written = next(
                (w for key in keys for w in re.findall(r"[\w'-]+", key) if word and w.casefold() == word), ""
            )
            if written and word in note:
                note = note.replace(f"«{word}»", f"«{written}»")
            result["accent"] = {"expected": str(reading.expected or ""), "note": note}
    return result


# ---------------------------------------------------------------------------
# WP-103 T10 — one explanation per issue, and French is not English
# ---------------------------------------------------------------------------

#: Established French words that look English. The owner's test: the corrector
#: called «poster» English and replaced it with «affiche». These are French.
FRENCH_LOANWORDS: frozenset[str] = frozenset(
    {
        "poster", "posters", "week-end", "week-ends", "weekend", "parking", "sandwich",
        "sandwichs", "email", "e-mail", "mail", "mails", "film", "films", "sport", "sports",
        "taxi", "taxis", "bus", "jean", "jeans", "basket", "baskets", "shopping", "smartphone",
        "podcast", "match", "matchs", "pull", "t-shirt", "tee-shirt", "sweat", "football",
        "foot", "tennis", "hockey", "rugby", "golf", "jogging", "camping", "pressing",
        "brunch", "cocktail", "whisky", "hamburger", "ketchup", "chips", "cookie", "cookies",
        "muffin", "pizza", "blog", "site", "web", "wifi", "wi-fi", "internet", "selfie",
        "stop", "ok", "cool", "job", "business", "manager", "marketing", "stress", "look",
        "star", "fan", "fans", "rock", "jazz", "show", "club", "bar", "hall", "loft",
        "studio", "toast", "bacon", "snack", "leader", "planning", "budget", "badge",
        "flash", "scanner", "zoom", "rap", "clip", "sms", "bug", "stand", "spot", "short",
        "bowling", "skate", "surf", "yoga", "fitness", "coach", "score", "ticket",
        "tickets", "garage", "baby-sitter", "babysitter", "bodyguard", "jingle", "live",
    }
)

_ENGLISH_CLAIM = re.compile(
    r"\b(?:is|an?|in|the)\s+english\b|\benglish\s+(?:word|term|noun|loanword)|\banglicism"
    r"|\b(?:mot|terme|nom)\s+anglais\b|\ben\s+anglais\b|\best\s+anglais\b|\banglicisme"
    r"|\benglisch(?:es|e|er)?\s+(?:wort|begriff|nomen)|\bauf\s+englisch\b|\bist\s+englisch\b"
    r"|\banglizism|\bnot\s+(?:a\s+)?french\b|\bpas\s+(?:un\s+mot\s+)?français\b"
    r"|\bkein\s+französisch",
    re.IGNORECASE,
)


def _fold_word(word: Any) -> str:
    return normalize_answer_text(str(word or "")).casefold().strip(" .,;:!?«»\"()[]")


@lru_cache(maxsize=1)
def _bank_french_words() -> frozenset[str]:
    """Every French form the item bank's lexicon writes (nouns, their alternatives,
    adjectives) — the words La Forge itself asks for are French by definition."""

    try:
        import json

        from app.services.item_bank import TEMPLATE_DIR

        lexicon = json.loads((TEMPLATE_DIR / "lexicon.json").read_text(encoding="utf-8"))
    except Exception:  # pragma: no cover - a missing lexicon only weakens the guard
        return frozenset()
    words: set[str] = set()
    for entry in [*(lexicon.get("nouns") or []), *(lexicon.get("adjectives") or [])]:
        for key in ("fr", "m", "f", "mp", "fp", "pl"):
            value = entry.get(key)
            if isinstance(value, str):
                words.update(_fold_word(part) for part in value.split())
        for alternative in entry.get("alt_fr") or []:
            value = alternative.get("fr") if isinstance(alternative, dict) else alternative
            if isinstance(value, str):
                words.update(_fold_word(part) for part in value.split())
    return frozenset(word for word in words if word)


def is_french_word(word: Any) -> bool:
    """Is ``word`` French — in the core lexicon, the bank's lexicon, or an established
    loanword? Plural -s/-x is tried too. Unknown words are not claimed either way."""

    folded = _fold_word(word)
    if not folded:
        return False
    candidates = {folded}
    if len(folded) > 3 and folded[-1] in "sx":
        candidates.add(folded[:-1])
    if candidates & FRENCH_LOANWORDS or candidates & _bank_french_words():
        return True
    try:
        from app.services.lexical_coverage import fold as lexical_fold
        from app.services.lexical_coverage import load_lexicon

        lexicon = load_lexicon()
        return any(
            lexical_fold(candidate) in lexicon.lemmas or lexical_fold(candidate) in lexicon.forms
            for candidate in candidates
        )
    except Exception:  # pragma: no cover - a lexicon read never fails a grade
        return False


_LINE_WORD = re.compile(r"[^\W\d_](?:[\w'’-]*[^\W_])?")

#: Function words of the two languages a learner's line slips into. The lexicon
#: knows only a few thousand forms (it lacks «cherché»), so «not in the lexicon»
#: would skip good French lines; these are words that are *certainly* not French.
_FOREIGN_FUNCTION_WORDS = frozenset(
    {
        # German
        "im", "war", "waren", "ist", "sind", "bin", "bist", "ich", "du", "er", "wir", "ihr",
        "und", "oder", "aber", "der", "die", "das", "den", "dem", "des", "ein", "eine", "einen",
        "nicht", "kein", "keine", "mit", "von", "zu", "zum", "zur", "auf", "für", "nach", "bei",
        "auch", "wie", "was", "wo", "ja", "nein", "noch", "schon", "sehr", "habe", "hat",
        "haben", "gehe", "gehen", "heute", "gestern", "morgen", "wohne", "heisse", "heiße",
        # English
        "the", "and", "is", "were", "are", "am", "with", "you", "your", "have", "has",
        "had", "to", "of", "it", "my", "he", "she", "we", "they", "at", "in", "not", "but",
        "this", "that", "from", "for", "go", "went", "live", "like",
    }
)


def foreign_words(line: Any) -> list[str]:
    """The words of ``line`` that are certainly not French (``[]``: nothing in it says so).

    #348: a line is the *target* of a drill only if it is French. «Im est au
    Mistral, Marin.» was a stored target, made by swapping one word of the
    learner's German-tinged «Im war au Mistral, Marin.»: the swap fixed the span
    the error named and nothing else, and nothing ever asked whether the rest of
    the line was French. The test is one-sided on purpose (the lexicon is small;
    an unknown word is not a foreign one): a German or English function word, or
    a German letter, in a word the French lexicon does not know.
    """

    found: list[str] = []
    for match in _LINE_WORD.finditer(str(line or "")):
        token = match.group(0)
        folded = _fold_word(token)
        if is_french_word(token):
            continue
        if folded in _FOREIGN_FUNCTION_WORDS or re.search("[äöüßÄÖÜ]", token):
            found.append(token)
    return found


def _all_french(fragment: Any) -> bool:
    words = [word for word in re.findall(r"[^\W\d_][\w'’-]*", str(fragment or "")) if word]
    return bool(words) and all(is_french_word(word) for word in words)


def _claims_english(erratum: dict[str, Any]) -> bool:
    text = " ".join(
        str(erratum.get(key) or "") for key in ("why_wrong", "repair_hint", "display_label")
    )
    return bool(_ENGLISH_CLAIM.search(text)) or str(erratum.get("task_error_type") or "") == "lexical_gap"


def drop_false_english(
    errata: list[dict[str, Any]] | None, lexical_gaps: list[dict[str, Any]] | None = None
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]:
    """``(errata, lexical_gaps, dropped)`` without the corrections that call a French
    word English (WP-103 T10: «poster» is French). An erratum is dropped when it says
    the word is English (or is a lexical gap) and every word it flags is French; a
    lexical gap likewise when its fragment is French."""

    kept_gaps = [
        gap
        for gap in lexical_gaps or []
        if not (isinstance(gap, dict) and _all_french(gap.get("learner_fragment")))
    ]
    dropped_fragments = {
        _fold_word(gap.get("learner_fragment"))
        for gap in lexical_gaps or []
        if isinstance(gap, dict) and gap not in kept_gaps
    }
    kept: list[dict[str, Any]] = []
    dropped: list[dict[str, Any]] = []
    for erratum in errata or []:
        if not isinstance(erratum, dict):
            continue
        learner = erratum.get("learner_text")
        if (_claims_english(erratum) and _all_french(learner)) or (
            str(erratum.get("task_error_type") or "") == "lexical_gap"
            and _fold_word(learner) in dropped_fragments
        ):
            dropped.append(erratum)
            continue
        kept.append(erratum)
    return kept, kept_gaps, dropped


#: A note written for whoever authored the item, not for the learner: «the prompt gives
#: no subject … add a subject to the prompt» (#295). The model sometimes explains why
#: it cannot decide instead of deciding; the learner cannot act on that and a key that
#: accepts every right answer (:func:`item_bank.ItemBank._person_variants`) makes it moot.
#: «subject, person, pronoun, gender, context»: what a note about an underspecified
#: prompt says is missing. A tutor's correction of the learner's own French («Add
#: «est-ce que» to the question», «Include «ne» in the question») names a word or a
#: form, never one of these, and must stay a correction.
_MISSING = r"(?:subject|person|pronoun|gender|context|referent|indication)"
_AUTHOR_NOTE = re.compile(
    rf"\b(?:add|include|give|name|specify|mention|provide)\b[^.!?«»\"“”]{{0,60}}\b{_MISSING}\b[^.!?«»\"“”]{{0,60}}"
    r"\b(?:to|in|into) the (?:prompt|item|exercise|question|task|cue)\b"
    rf"|\bthe (?:prompt|item|exercise|question|task|cue)\s+(?:gives|names|offers|contains|has|provides|specifies)\s+no\s+{_MISSING}\b"
    rf"|\bthe (?:prompt|item|exercise|question|task|cue)\s+(?:does\s*n[o']t|doesn'?t|do\s+not)\s+"
    rf"(?:give|name|say|specify|state|show|indicate)\b[^.!?]{{0,40}}\b{_MISSING}\b"
    r"|\b(?:prompt|item|exercise|cue)\b[^.!?]{0,40}\b(?:is|are)\s+(?:ambiguous|underspecified|unclear)\b"
    r"|\bso (?:that )?only one answer is (?:correct|possible|valid)\b"
    r"|\b(?:die )?(?:aufgabe|aufgabenstellung|frage)\s+(?:gibt|nennt)\s+kein"
    r"|\b(?:l[’']énoncé|la consigne)\s+(?:ne\s+(?:donne|précise|nomme|dit)|est\s+ambigu)",
    re.IGNORECASE,
)


def is_author_note(text: Any) -> bool:
    """Does ``text`` speak to the item's author («add a subject to the prompt»)?"""

    return bool(_AUTHOR_NOTE.search(" ".join(str(text or "").split())))


def drop_author_notes(errata: list[dict[str, Any]] | None) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """``(errata, dropped)`` without the corrections whose explanation or hint is a
    note to the item's author — the learner is never told to fix the prompt."""

    kept: list[dict[str, Any]] = []
    dropped: list[dict[str, Any]] = []
    for erratum in errata or []:
        if isinstance(erratum, dict) and (
            is_author_note(erratum.get("why_wrong")) or is_author_note(erratum.get("repair_hint"))
        ):
            dropped.append(erratum)
        else:
            kept.append(erratum)
    return kept, dropped


_NOTE_SENTENCE = re.compile(r"(?<=[.!?…])\s+")
_NOTE_SENTENCES = 2


def _fold_note(text: Any) -> str:
    folded = strip_accents(normalize_answer_text(str(text or "")).casefold())
    return " ".join(re.sub(r"[^\w\s]", " ", folded).split())


def clip_note(text: Any, sentences: int = _NOTE_SENTENCES) -> str:
    """One note: at most two sentences, none of them said twice."""

    parts: list[str] = []
    seen: set[str] = set()
    for part in _NOTE_SENTENCE.split(" ".join(str(text or "").split())):
        key = _fold_note(part)
        if not key or key in seen:
            continue
        seen.add(key)
        parts.append(part.strip())
        if len(parts) == sentences:
            break
    return " ".join(parts)


def notes_native(errata: list[dict[str, Any]] | None, *, extra: Any = ()) -> list[str]:
    """WP-103 contract: one note per issue, deduplicated, at most two sentences each,
    in the learner's language — never the rule's note, the model's note and a second
    check glued into one blob. A note already said (or contained in one already said)
    is not said again."""

    notes: list[str] = []
    keys: list[str] = []
    candidates = [
        (item.get("why_wrong") or item.get("repair_hint")) if isinstance(item, dict) else item
        for item in [*(errata or []), *(extra or [])]
    ]
    for candidate in candidates:
        if is_author_note(candidate):
            continue
        note = clip_note(candidate)
        key = _fold_note(note)
        if not key:
            continue
        if any(
            key == other
            or (len(key) >= 12 and f" {key} " in f" {other} ")
            or (len(other) >= 12 and f" {other} " in f" {key} ")
            for other in keys
        ):
            continue
        notes.append(note)
        keys.append(key)
    return notes


#: Adjectives French puts before the noun (petit, grand, bon, beau…), every form.
PRE_NOMINAL_ADJECTIVES: frozenset[str] = frozenset(
    {
        "petit", "petite", "petits", "petites", "grand", "grande", "grands", "grandes",
        "joli", "jolie", "jolis", "jolies", "jeune", "jeunes", "nouveau", "nouvel",
        "nouvelle", "nouveaux", "nouvelles", "vieux", "vieil", "vieille", "vieilles",
        "beau", "bel", "belle", "beaux", "belles", "bon", "bonne", "bons", "bonnes", "gros",
        "grosse", "grosses", "mauvais", "mauvaise", "mauvaises", "long", "longue", "longs",
        "longues", "haut", "haute", "hauts", "hautes", "premier", "première", "premiers",
        "premières", "dernier", "dernière", "derniers", "dernières",
    }
)
_DETERMINERS: frozenset[str] = frozenset(
    {
        "un", "une", "des", "le", "la", "les", "l'", "du", "au", "aux", "mon", "ma", "mes",
        "ton", "ta", "tes", "son", "sa", "ses", "notre", "nos", "votre", "vos", "leur",
        "leurs", "ce", "cet", "cette", "ces",
    }
)
_ORDER_NOTES: dict[str, dict[str, str]] = {
    "adjective": {
        "en": "«{adjective}» goes before the noun: «{target}».",
        "de": "«{adjective}» steht vor dem Nomen: «{target}».",
        "fr": "« {adjective} » se place avant le nom : « {target} ».",
    },
    "label": {"en": "Word order", "de": "Wortstellung", "fr": "Ordre des mots"},
}


# S3: the one fold onto en / de / fr (chrome_language.fold_language).
_language = fold_language


def reordering_correction(
    learner: Any, accepted: Any, language: Any = "en"
) -> tuple[str, dict[str, Any]] | None:
    """``(accepted answer, erratum)`` when ``learner`` is an accepted answer with its
    words in another order — then that is the one issue, whatever else a model said.
    The erratum names the smallest span that moved («un poster grand» → «un grand
    poster») and, for an adjective French puts first, says so."""

    said = tokens(learner)
    if len(said) < 2:
        return None
    for answer in accepted or []:
        target = tokens(answer)
        if len(target) != len(said) or target == said:
            continue
        if sorted(strip_accents(token) for token in target) != sorted(strip_accents(token) for token in said):
            continue
        if [strip_accents(token) for token in target] == [strip_accents(token) for token in said]:
            # #297: the same words in the same order — only an accent differs. That
            # is the accent (:func:`accent_reading`), never «Word order».
            continue
        start = 0
        while start < len(said) and strip_accents(said[start]) == strip_accents(target[start]):
            start += 1
        end = 0
        while end < len(said) - start and strip_accents(said[-1 - end]) == strip_accents(target[-1 - end]):
            end += 1
        if start and said[start - 1] in _DETERMINERS:
            start -= 1
        learner_span = said[start: len(said) - end]
        target_span = target[start: len(target) - end]
        joined_target = " ".join(target_span).replace("' ", "'")
        joined_learner = " ".join(learner_span).replace("' ", "'")
        language_key = _language(language)
        moved = next((token for token in target_span if token in PRE_NOMINAL_ADJECTIVES), None)
        if moved and target_span.index(moved) < learner_span.index(moved):
            why = _ORDER_NOTES["adjective"][language_key].format(adjective=moved, target=joined_target)
        else:
            why = _copy("forge.diff.order", language_key)
        erratum = {
            "item_id": "",
            "display_label": _ORDER_NOTES["label"][language_key],
            "learner_text": joined_learner,
            "corrected_target": joined_target,
            "why_wrong": why,
            "repair_hint": "",
            "severity": 2,
            "recurring": True,
            "task_error_type": "word_order",
        }
        return str(answer), erratum
    return None


#: The label of an accent the key refuses in a free answer (#297).
_ACCENT_LABEL: dict[str, str] = {"en": "Accent", "de": "Akzent", "fr": "Accent"}


def _held_to_accent(refined: dict[str, Any], reading: Any, *, learner_text: Any, language: Any) -> dict[str, Any]:
    """A free answer that is an accepted answer up to its accents
    (:func:`accent_reading`): the accent is its one issue, whatever else a model
    said. Accepted, it is named in a note; refused, it is the one erratum and the
    answer is partial."""

    from app.services.answer_acceptance import feedback_note

    language_key = _language(language)
    note = feedback_note(reading, language_key)
    answer = str(reading.expected or "")
    refined.update({"lexical_gaps": [], "missing_targets": [], "corrected_answer": answer})
    refined.pop("feedback_notes_native", None)
    if reading.correct:
        refined.update(
            {
                "verdict": "correct",
                "score_0_4": 4.0,
                "errata": [],
                "accent_notes": [{"item_id": "", "learner_text": str(learner_text or ""), "corrected_target": answer}],
                "feedback_notes_native": [note] if note else [],
                "notes_native": [note] if note else [],
            }
        )
        return refined
    concept = next((item for item in refined.get("errata") or [] if isinstance(item, dict)), {})
    erratum = {
        "item_id": "",
        "display_label": _ACCENT_LABEL[language_key],
        "learner_text": str(reading.learner_word or ""),
        "corrected_target": str(reading.expected_word or ""),
        "why_wrong": note or "",
        "repair_hint": "",
        "severity": 2,
        "recurring": True,
        "task_error_type": "orthography",
        "concept_id": concept.get("concept_id"),
        "external_id": concept.get("external_id"),
    }
    refined["errata"] = [erratum]
    refined["verdict"] = "partial"
    refined["score_0_4"] = min(max(float(refined.get("score_0_4") or 0), 2.0), 2.5)
    refined["notes_native"] = notes_native(refined["errata"])
    return refined


#: Errata about the task, not about a span of French: they are the app's, not checked.
_UNCHECKED_ERRATA = frozenset({"task_compliance", "length_compliance", "lexical_gap"})


def held_to_sentence(
    errata: list[dict[str, Any]], learner_text: Any, language: Any = "en"
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """``(shown, dropped)``: the model's errata through the one checker every
    correction passes (#250, ``correction_contract.verify_erratum``), each note held
    to its own fix (``reconcile_notes``, #369). Free production printed the model's
    errata as they came: a «sont» for a subject «ils» the answer never had."""

    from app.services import correction_contract

    text = str(learner_text or "")
    shown: list[dict[str, Any]] = []
    dropped: list[dict[str, Any]] = []
    for erratum in errata:
        if not text or str(erratum.get("task_error_type") or "") in _UNCHECKED_ERRATA:
            shown.append(erratum)
            continue
        verified = correction_contract.verify_erratum(text, erratum, strict_span=False)
        if verified is None or correction_contract.changes_what_was_said(
            verified.get("learner_text"),
            verified.get("corrected_target"),
            listed=True,
            question=correction_contract.in_a_question(text, verified.get("learner_text")),
        ):
            dropped.append(erratum)
            continue
        shown.append(correction_contract.reconcile_notes(verified, language=mother_tongue(language), context=text))
    return shown, dropped


def sentence_differences(line: Any, sentence: Any) -> list[tuple[str, int, int, int, int]]:
    """The word-level differences between two lines (case, spacing and edge marks aside)."""

    from app.services import correction_contract

    return correction_contract.line_differences(line, sentence)


def reconcile_with_sentence(refined: dict[str, Any], learner_text: Any, language: Any = "en") -> dict[str, Any]:
    """The corrections cover every difference the shown correct sentence has (#574).

    A model returns the right sentence and a list of corrections as two separate
    pieces of text, and nothing held them to each other: «agreable» was changed to
    «agréable» in the sentence but was in no correction, so no gap asked for it
    and the line counted as fixed with the error still in it. Every word where the
    learner's line, after the listed corrections, still differs from the sentence
    becomes a correction of its own; fixing every gap gives the sentence.

    Case, spacing and the final mark are typography (:func:`fold_typography`), not
    differences. If a gap cannot be placed in the line the corrections stay as the
    model gave them and the line is retyped whole.
    """

    from app.services import correction_contract
    from app.services.atelier import repair_line_from_parts, repair_parts

    if str(refined.get("verdict") or "") in {"correct", "accepted"}:
        return refined
    corrected = refined.get("corrected_answer")
    line = str(learner_text or "").strip()
    if not isinstance(corrected, str) or not corrected.strip() or not line:
        return refined
    errata = [item for item in refined.get("errata") or [] if isinstance(item, dict)]
    # #946: the fixes and the sentence are read by the rules as one line, as
    # ``verify_correction`` reads every other surface's. Each fix was checked alone in
    # the learner's line: «est» -> «a» and «chaud» -> «chaude» both hold in «Elle est
    # chaud», and the line they make, «Elle a chaude», is wrong French. Each fix is read
    # where it was placed, never at the first place its words appear (verify of #957).
    errata, unsettled = correction_contract.held_in_line(*_placed_fixes(line, corrected, errata))
    settled = correction_contract.repair_text(corrected)
    if unsettled or settled != corrected or errata != refined.get("errata"):
        refined = {**refined, "errata": errata, "corrected_answer": settled}
        if unsettled:
            refined["dropped_errata"] = [*refined.get("dropped_errata", []), *unsettled]
        corrected = settled
    asks = [
        item for item in errata
        if item.get("task_error_type") != "task_compliance"
        and str(item.get("learner_text") or "").strip() != str(item.get("corrected_target") or "").strip()
    ]
    base = repair_line_from_parts(line, errata) if asks else line
    # #133: a difference only the model's sentence holds is a fix if it passes the one check,
    # and otherwise it is dropped, from the list and from the line the learner retypes.
    held = correction_contract.held_gaps(line if base is None else base, corrected)
    if held is None:
        return refined
    allowed, refused = held
    if refused:
        refined = {
            **refined,
            "corrected_answer": correction_contract.apply_gaps(line if base is None else base, allowed),
            "dropped_errata": [*refined.get("dropped_errata", []), *refused],
        }
    if base is None:
        return refined  # a correction the line cannot hold: it is retyped whole
    derived = [_derived_gap(gap.wrong, gap.fix, _language(language)) for gap in allowed]
    if not derived:
        return refined
    merged = [*errata, *derived]
    if repair_parts(line, merged) is None:
        # A difference the line cannot hold as a gap: in «Elle a achete livre.» the word
        # beside the missing «un» is itself a listed fix. The model's own gaps may still
        # fit, and filling them gives a line record_micro_repair refuses, so the learner
        # could never finish. The line is retyped whole instead. The retype comes first
        # because a line repair has one target, index 0, and no other correction may ask
        # for a retype of its own.
        target = str(refined.get("corrected_answer") or "").strip()
        whole = _derived_gap(line, target, _language(language))
        kept = [item for item in errata if not _asks_for_a_retype(item.get("corrected_target"))]
        return {**refined, "errata": [whole, *kept]}
    return {**refined, "errata": merged}


def _placed_fixes(
    line: str, corrected: str, errata: list[dict[str, Any]]
) -> tuple[str, list[tuple[dict[str, Any], tuple[int, int] | None]]]:
    """``(line, placed)`` for :func:`correction_contract.held_in_line`: the learner's line
    with the fixes in the gaps the learner fills, and where each fix stands there (#946).

    A line the gaps cannot hold is retyped whole against the model's sentence; a fix is
    then read only where its words stand once in it. Where they stand twice («Il va a
    Paris et il a froid») no place is guessed and the fix is kept as listed.
    """

    from app.services.atelier import repair_line_with_spans

    repaired = repair_line_with_spans(line, errata)
    if repaired is not None:
        text, spans = repaired
        return text, [(item, spans.get(index)) for index, item in enumerate(errata)]
    placed: list[tuple[dict[str, Any], tuple[int, int] | None]] = []
    for item in errata:
        target = str(item.get("corrected_target") or "").strip()
        found = list(span_pattern(target).finditer(corrected)) if target else []
        placed.append((item, found[0].span() if len(found) == 1 else None))
    return corrected, placed


def _derived_gap(wrong: str, fix: str, language_key: str) -> dict[str, Any]:
    """A correction read off the two sentences, for a difference the model did not list."""

    ops = token_diff(wrong, fix)
    accent_only = bool(ops) and all(op["kind"] == "accent" for op in ops)
    note = describe_diff(ops, language_key)
    if accent_only:
        note = _copy("forge.diff.accent", language_key, target=fix)
    return {
        "item_id": "",
        "display_label": _ACCENT_LABEL[language_key] if accent_only else _copy("forge.diff.label", language_key),
        "learner_text": wrong,
        "corrected_target": fix,
        "why_wrong": note,
        "repair_hint": "",
        "severity": 1,
        "recurring": False,
        "task_error_type": "orthography" if accent_only else "grammar",
        "derived_from_sentence": True,
    }


def _asks_for_a_retype(target: Any) -> bool:
    """Whether the screen gives this correction a retype field of its own.

    Mirrors ``isRepairableLine`` in ``web-frontend/lib/repair-parts.ts``."""

    trimmed = str(target or "").strip()
    words = len(trimmed.split())
    return words >= 3 or (words >= 2 and trimmed[-1:] in {".", "!", "?", "…"})


_RETYPE_APOSTROPHES = re.compile(r"[‘’‚‛′´`ʹʻʼ]")
_RETYPE_PUNCTUATION = re.compile(r"[.,!?;:«»\"“”]")


def retype_line_key(target: Any) -> str:
    """Which corrected line a retype copies: typography folded, accents kept.

    Mirrors ``fold`` in ``web-frontend/lib/repair-parts.ts``, which the miss screen
    uses to give a line one copy field however many corrections name it (#779)."""

    text = unicodedata.normalize("NFC", str(target or ""))
    text = _RETYPE_PUNCTUATION.sub(" ", _RETYPE_APOSTROPHES.sub("'", text).lower())
    return " ".join(text.split())


def every_line_copied(targets: list[str], repairs: dict[str, Any] | None) -> bool:
    """#779: whether every line the miss asks the learner to copy has an accepted copy.

    The one count of «repaired» on the server, the same as ``repairState`` on the screen:
    a line is copied once, whichever correction naming it carried the field, and a
    one-word fix (no field of its own, ``_asks_for_a_retype``) is not waited for. With
    no line on screen at all, every target counts, as before. Counting errata instead
    left a word-bank miss whose erratum came back twice without its retest: the screen
    asked for one copy and said «mended», the server waited for a second."""

    named = [target for target in targets if str(target or "").strip()]
    asked = {retype_line_key(target) for target in named if _asks_for_a_retype(target)} or {
        retype_line_key(target) for target in named
    }
    copied = {
        retype_line_key(record.get("target"))
        for record in (repairs or {}).values()
        if isinstance(record, dict) and record.get("status") == "ok"
    }
    return bool(asked) and asked <= copied


def refine_production_correction(
    correction: dict[str, Any],
    *,
    learner_text: Any,
    accepted: Any,
    language: Any = "en",
    accents: str = "lenient",
) -> dict[str, Any]:
    """The model's reading of a free answer, held to what the key knows (WP-103 T10).

    * a correction that calls a French word English is dropped;
    * an answer that is an accepted answer up to its accents is read as the keyed
      rungs read it (:func:`accent_reading`, with the item's ``accents`` policy):
      right with the accent named, or partial with the accent as its one erratum;
    * an answer that is an accepted answer in another order has one issue — the
      order — and its correction is that accepted answer;
    * ``notes_native``: one note per issue, deduplicated.
    """

    refined = dict(correction)
    errata, gaps, dropped = drop_false_english(
        list(refined.get("errata") or []), list(refined.get("lexical_gaps") or [])
    )
    errata, unproven = held_to_sentence(errata, learner_text, language)
    if refined.get("errata") is not None or errata:
        refined["errata"] = errata  # settled fixes and reconciled notes, dropped or not
    if unproven:
        refined["dropped_errata"] = [
            {"learner_text": item.get("learner_text"), "reason": "not_in_sentence"} for item in unproven
        ]
        if not errata and not gaps:
            refined["corrected_answer"] = str(learner_text or refined.get("corrected_answer") or "")
    if dropped:
        refined["errata"], refined["lexical_gaps"] = errata, gaps
        refined["dropped_errata"] = [
            *refined.get("dropped_errata", []),
            *(
                {"learner_text": item.get("learner_text"), "reason": "french_word_called_english"}
                for item in dropped
            ),
        ]
    reading = accent_reading(learner_text, accepted, accents=accents)
    if reading is not None:
        # #297: right words, right order, an accent off — the accent is the one issue.
        return _held_to_accent(refined, reading, learner_text=learner_text, language=language)
    reordered = reordering_correction(learner_text, accepted, language)
    if reordered is not None:
        answer, erratum = reordered
        concept = next((item for item in refined.get("errata") or [] if isinstance(item, dict)), {})
        erratum["concept_id"] = concept.get("concept_id")
        erratum["external_id"] = concept.get("external_id")
        refined["errata"] = [erratum]
        refined["lexical_gaps"] = []
        refined["corrected_answer"] = answer
        refined["verdict"] = "partial"
        refined["score_0_4"] = min(max(float(refined.get("score_0_4") or 0), 2.0), 2.5)
    elif dropped and not refined.get("errata") and not refined.get("lexical_gaps"):
        # Nothing was left but the false «English» note: the answer stands as written.
        refined["corrected_answer"] = str(learner_text or refined.get("corrected_answer") or "")
    if reordered is None and not matches_accepted(learner_text, accepted):
        # #574: the gaps, the right sentence and the list say the same thing. (An
        # answer the key accepts has nothing to fix: the model's rewrite is style.)
        refined = reconcile_with_sentence(refined, learner_text, language)
    if str(refined.get("verdict") or "") in {"correct", "accepted"} and not matches_accepted(learner_text, accepted):
        refined = held_to_the_rules(refined, learner_text, language)
    refined["notes_native"] = notes_native(refined.get("errata"))
    return refined


def held_to_the_rules(refined: dict[str, Any], learner_text: Any, language: Any = "en") -> dict[str, Any]:
    """P4 (walk 17 Nov): a free sentence is «right» only when the model-free rule pass has
    nothing to correct in it. «le valise» passed as «Richtig»: the model said right, and the
    rules, which know «valise» is feminine, were never asked. A grammar edit of the rules
    (an accent or apostrophe slip is left to the item's accent policy) makes the answer
    partial, with the rules' own fixes as its corrections."""

    from app.services import correction_contract

    line = str(learner_text or "")
    edits = [edit for edit in correction_contract.deterministic_edits(line) if edit.severity >= 2]
    if not edits:
        return refined
    key = _language(language)
    return {
        **refined,
        "verdict": "partial",
        "score_0_4": min(max(float(refined.get("score_0_4") or 0), 2.0), 2.5),
        "errata": [correction_contract.to_erratum(edit, language=key) for edit in edits],
        "corrected_answer": correction_contract.apply_edits(line, edits),
        "rules_overrode_right": True,
    }


# ---------------------------------------------------------------------------
# WP-103 T8 — «À corriger» leads somewhere
# ---------------------------------------------------------------------------

#: The judgement label that means «this sentence is wrong».
TO_CORRECT_LABEL = "À corriger"
#: Bands that correct with tiles rather than a field.
TILE_BANDS = frozenset({"A1"})


def _scrambled(values: list[str], key: str) -> list[str]:
    import hashlib

    order = sorted(values, key=lambda value: hashlib.sha256(f"{key}:{value}".encode()).hexdigest())
    return order


def classify_follow_up(
    item: dict[str, Any],
    learner_answer: Any,
    *,
    band: Any = None,
    language: Any = None,
    chrome: Any = None,
) -> dict[str, Any] | None:
    """What a judgement item adds once it is answered (WP-103 T8).

    A wrong sentence always shows its right form (``corrected_fr``). Sorted
    «À corriger» *correctly*, it also opens the correction itself: a ``follow_up``
    ``{kind: "correct_it", source_fr, goal_native, accepted_fr}`` graded like a
    transform (a typography-folded match against ``accepted_fr``), with ``options``
    (tiles: the right sentence's words and the wrong one's word as a spare) at A1.
    ``None`` for a right sentence or an item without the key.
    """

    key = item.get("follow_up_key") if isinstance(item, dict) else None
    if not isinstance(key, dict) or not str(key.get("corrected_fr") or "").strip():
        return None
    if fold_typography(item.get("correct_label")) != fold_typography(TO_CORRECT_LABEL):
        return None
    corrected = str(key["corrected_fr"])
    result: dict[str, Any] = {"corrected_fr": corrected}
    if fold_typography(learner_answer) != fold_typography(TO_CORRECT_LABEL):
        return result
    from app.services.item_bank import _tokens as sentence_tokens
    from app.services.item_bank import goal_l10n

    code = _language(language)
    meaning = str(key.get("meaning") or "").strip()
    meaning_de = str((key.get("meaning_l10n") or {}).get("de") or "").strip() or None
    goal = (goal_l10n("repair", meaning, meaning_de) if meaning else {
        "en": "Correct the sentence.", "de": "Korrigiere den Satz.", "fr": "Corrige la phrase.",
    })
    source = str(item.get("source_fr") or item.get("prompt") or "").strip()
    accepted = [corrected, *[str(value) for value in key.get("accepted_fr") or [] if str(value).strip()]]
    follow_up: dict[str, Any] = {
        "kind": "correct_it",
        "id": f"{item.get('id') or 'classify'}:correct-it",
        "source_fr": source,
        "goal_native": goal.get(code) or goal["en"],
        "accepted_fr": list(dict.fromkeys(accepted)),
    }
    # R5 (CI walk «en + B1», 19 Nov): the goal is interface, so it is in the chrome
    # (French from B1), and quotes the meaning in the learner's own language, marked;
    # «It should say: "…"» on a French screen was the explanation language's template.
    chrome_code = _language(chrome) if chrome else code
    if chrome_code != code:
        if chrome_code == "fr" and meaning:
            from app.services.item_bank import _GOALS_FR_NATIVE_MEANING

            own = str((key.get("meaning_l10n") or {}).get(code) or "").strip()
            quoted, quoted_lang = (own, code) if own else (meaning, "en")
            follow_up["goal_native"] = _GOALS_FR_NATIVE_MEANING["repair"].format(meaning=quoted)
            follow_up["goal_native_marks"] = [{"text": quoted, "lang": quoted_lang}]
        else:
            follow_up["goal_native"] = goal.get(chrome_code) or goal["en"]
    if str(band or "").strip().upper()[:2] in TILE_BANDS:
        words = sentence_tokens(corrected)
        spare = [
            token
            for token in sentence_tokens(str(key.get("wrong_span") or ""))
            if fold_typography(token) not in {fold_typography(word) for word in words}
        ]
        words = [word for word in words if word[:1].isalnum()]
        options = _scrambled([*words, *spare[:1]], str(item.get("id") or corrected))
        if options[: len(words)] == words and len(options) > 1:
            options = options[1:] + options[:1]
        follow_up["options"] = options
    result["follow_up"] = follow_up
    return result


__all__ = [
    "TO_CORRECT_LABEL",
    "reconcile_with_sentence",
    "sentence_differences",
    "accent_miss_note",
    "classify_follow_up",
    "FREE_PRODUCTION_ROUNDS",
    "FRENCH_LOANWORDS",
    "KEYED_ROUNDS",
    "LOCAL_CHECKING",
    "LOCAL_RIGHT",
    "clip_note",
    "describe_diff",
    "detector_check",
    "accent_reading",
    "drop_author_notes",
    "drop_false_english",
    "is_author_note",
    "fold_typography",
    "foreign_words",
    "is_french_word",
    "mark_given",
    "matches_accepted",
    "notes_native",
    "production_local_check",
    "refine_production_correction",
    "reordering_correction",
    "same_answer",
    "similarity",
    "slip_category",
    "asks_a_question",
    "slip_kind",
    "slip_note",
    "strip_accents",
    "token_diff",
    "tokens",
]
