"""The sentence a saved slip sat in (#278).

An erratum used to keep only the wrong fragment, «sommer». A repair drill built
from it later had nothing but that word to print: no sentence, no rule, nothing a
learner who has forgotten the slip could tell what is asked from. Whoever saves a
slip now also saves the sentence around it (``context_fr``), found here, and the
planner prints that sentence with the slip marked.

Pure functions over strings; nothing here reads a database.
"""
from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any

from app.services.chrome_language import mother_tongue

#: A gap in a printed sentence: «Nous ____ contents.» or «Nous … contents.»
_BLANK = re.compile(r"_{2,}|…|\.{3}")


def clean_text(value: object) -> str:
    """``value`` as one line of single-spaced text."""

    return " ".join(str(value or "").split())


_clean = clean_text


def find_slip(sentence: object, slip: object) -> re.Match[str] | None:
    """Where ``slip`` stands in ``sentence`` as whole words, any case, or ``None``."""

    text, wanted = _clean(sentence), _clean(slip)
    if not text or not wanted:
        return None
    return re.search(r"(?<![\w'’-])" + re.escape(wanted) + r"(?![\w-])", text, re.IGNORECASE)


def fill_blank(prompt: object, word: object) -> str | None:
    """``prompt`` with its first gap filled by ``word``, or ``None`` when it has no gap."""

    text, filler = _clean(prompt), _clean(word)
    if not text or not filler:
        return None
    filled, count = _BLANK.subn(lambda _match: filler, text, count=1)
    return filled if count else None


def context_sentence(*, slip: object, answer: object = None, prompt: object = None) -> str | None:
    """The sentence the learner's wrong fragment ``slip`` sat in, or ``None``.

    * the learner's own answer, when it is longer than the slip and holds it;
    * else the item's printed gap filled with what the learner put there;
    * else the printed sentence itself, when it holds the slip («correct this»).

    ``None`` when the slip stands alone: nothing more is known, and nothing is made up.
    """

    wanted = _clean(slip)
    if not wanted:
        return None
    said = _clean(answer)
    if said and len(said.split()) > len(wanted.split()) and find_slip(said, wanted):
        return said
    filled = fill_blank(prompt, said or wanted)
    if filled and find_slip(filled, wanted):
        return filled
    shown = _clean(prompt)
    if shown and len(shown.split()) > len(wanted.split()) and not _BLANK.search(shown) and find_slip(shown, wanted):
        return shown
    return None


def sentence_holding(text: object, slip: object) -> str | None:
    """#1098: the sentence of a longer text (a letter) that holds ``slip``, or ``None``.

    A Courrier letter is many sentences; the slip «a 10» sat in one of them, «Je passe
    demain a 10 heure.», and that sentence, not the letter, is what a repair prints."""

    wanted = _clean(slip)
    if not wanted:
        return None
    from app.services.sentence_line import sentences

    # #896: the one sentence splitter every surface reads a text with.
    for sentence in sentences(text):
        line = _clean(sentence)
        if len(line.split()) > len(wanted.split()) and find_slip(line, wanted):
            return line
    return None


def corrected_sentence(sentence: object, slip: object, fix: object) -> str | None:
    """``sentence`` with ``slip`` replaced by ``fix``, or ``None`` when it is not in it."""

    text = _clean(sentence)
    match = find_slip(text, slip)
    replacement = _clean(fix)
    if match is None or not replacement:
        return None
    return text[: match.start()] + replacement + text[match.end() :]


#: #1204: what each side of the commonest accent homographs is, so the rule line can
#: say why the accent matters («à» (to, at), not «a» (has)). A pair not listed is
#: named without the gloss.
_HOMOGRAPH_SENSES: dict[str, dict[str, str]] = {
    "à": {"en": "to, at", "de": "zu, nach, in", "fr": "préposition"},
    "a": {"en": "has", "de": "hat", "fr": "verbe avoir"},
    "où": {"en": "where", "de": "wo", "fr": "lieu"},
    "ou": {"en": "or", "de": "oder", "fr": "ou bien"},
    "là": {"en": "there", "de": "da, dort", "fr": "lieu"},
    "la": {"en": "the, her", "de": "die, sie", "fr": "article, pronom"},
}

_HOMOGRAPH_RULE: dict[str, str] = {
    "en": "{meant}, not {written}: the accent makes it another word",
    "de": "{meant}, nicht {written}: Der Akzent macht ein anderes Wort daraus",
    "fr": "{meant} et non {written} : l'accent en fait un autre mot",
}


def accent_homograph_swap(slip: object, fix: object) -> tuple[str, str] | None:
    """#1204: ``(written, meant)`` when the only change from ``slip`` to ``fix`` is the
    accent that makes one word another («a» → «à», «ou» → «où»), else ``None``.

    Such a slip is explained by the accent, not by the concept its mistake was stored
    under: «a cette rencontre» was tagged avoir because «a» is an avoir form by
    homograph. A participle's «-é» («parle» → «parlé», «marche» → «marché») is verb
    grammar, which the stored rule does explain, so it is not a swap here."""

    from app.services.answer_acceptance import ACCENT_HOMOGRAPHS, fold_typography, strip_accents

    said, meant = fold_typography(slip).split(), fold_typography(fix).split()
    if not said or len(said) != len(meant):
        return None
    changed = [(written, right) for written, right in zip(said, meant, strict=True) if written != right]
    if len(changed) != 1:
        return None
    written, right = changed[0]
    if strip_accents(written) != strip_accents(right) or right.endswith(("é", "ée", "és", "ées")):
        return None
    if written not in ACCENT_HOMOGRAPHS or right not in ACCENT_HOMOGRAPHS:
        return None
    return written, right


def accent_homograph_rule(slip: object, fix: object, language: object) -> str | None:
    """#1204: the rule line's title for an accent homograph slip, in ``language``, or
    ``None`` when the slip is not one (:func:`accent_homograph_swap`)."""

    swap = accent_homograph_swap(slip, fix)
    if swap is None:
        return None
    locale = mother_tongue(language)

    def named(word: str) -> str:
        sense = _HOMOGRAPH_SENSES.get(word, {}).get(locale)
        return f"«{word}» ({sense})" if sense else f"«{word}»"

    template = _HOMOGRAPH_RULE.get(locale) or _HOMOGRAPH_RULE["en"]
    return template.format(meant=named(swap[1]), written=named(swap[0]))


@dataclass(frozen=True, slots=True)
class RepairContext:
    """What a repair card knows beyond the wrong fragment: the sentence it sat in
    and the title of the rule it broke. Either may be missing."""

    sentence: str | None = None
    rule: str | None = None
    #: The rule's title per chrome language (#522); ``rule`` is the fallback.
    rule_titles: tuple[tuple[str, str], ...] = ()
    #: R5: the language the miss note's rule line explains in, when it is not the
    #: chrome (the mother tongue from B1); ``None`` below B1.
    explain_language: str | None = None

    def rule_in(self, language: object) -> str:
        """The rule's title in ``language`` (the language the goal line around it is in)."""

        wanted = mother_tongue(language)
        return _clean(dict(self.rule_titles).get(wanted)) or _clean(self.rule)


def repair_context_of(metadata: dict[str, Any] | None) -> RepairContext | None:
    """The context a candidate's metadata carries (``erratum_context`` / ``erratum_rule``)."""

    data = metadata or {}
    sentence = _clean(data.get("erratum_context")) or None
    titles = data.get("erratum_rule_titles")
    rule_titles = tuple(
        (str(locale), _clean(title))
        for locale, title in (titles.items() if isinstance(titles, dict) else [])
        if _clean(title)
    )
    rule = _clean(data.get("erratum_rule")) or (rule_titles[0][1] if rule_titles else None) or None
    if not (sentence or rule):
        return None
    explain = _clean(data.get("erratum_explain_language")) or None
    return RepairContext(sentence=sentence, rule=rule, rule_titles=rule_titles, explain_language=explain)
