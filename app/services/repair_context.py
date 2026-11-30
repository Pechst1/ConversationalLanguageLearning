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
import unicodedata
from dataclasses import dataclass
from difflib import SequenceMatcher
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


#: #1140: how many letters a fix may change inside the words it touches and still be a
#: slip inside a word (an ending: «acheter» → «acheté» is two).
_IN_WORD_EDITS = 2


def _letters(text: str) -> str:
    """``text`` as bare letters: no accents, apostrophes, hyphens, spaces or case."""

    decomposed = unicodedata.normalize("NFD", text.casefold())
    return "".join(char for char in decomposed if char.isalnum())


def _edit_distance(left: str, right: str) -> int:
    previous = list(range(len(right) + 1))
    for i, a in enumerate(left, 1):
        current = [i]
        for j, b in enumerate(right, 1):
            current.append(min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (a != b)))
        previous = current
    return previous[-1]


def slip_is_inside_a_word(learner: object, fix: object) -> bool:
    """Is the slip a spelling inside a word (accent, apostrophe, elision, an ending)?

    #1140: the repair's widget was read off the fix's word count, so «achete» → «acheté»
    in a ten-word line was built from tiles that already held «acheté»: the one thing
    the item was about could not be got wrong. What decides is what the slip *is*:
    every stretch where the learner's words and the fix's words differ spells nearly
    the same letters («achete»/«acheté», «je ai»/«j'ai», «acheter»/«acheté»). A word
    added, dropped, moved or swapped for another («Im suis» → «Il est») is not.
    """

    left = " ".join(str(learner or "").split()).casefold().split()
    right = " ".join(str(fix or "").split()).casefold().split()
    if not left or not right:
        return False
    changed = [op for op in SequenceMatcher(a=left, b=right, autojunk=False).get_opcodes() if op[0] != "equal"]
    if not changed:
        return False
    for _tag, i1, i2, j1, j2 in changed:
        said, wanted = _letters("".join(left[i1:i2])), _letters("".join(right[j1:j2]))
        if not said or not wanted or _edit_distance(said, wanted) > _IN_WORD_EDITS:
            return False
    return True



def corrected_sentence(sentence: object, slip: object, fix: object) -> str | None:
    """``sentence`` with ``slip`` replaced by ``fix``, or ``None`` when it is not in it."""

    text = _clean(sentence)
    match = find_slip(text, slip)
    replacement = _clean(fix)
    if match is None or not replacement:
        return None
    return text[: match.start()] + replacement + text[match.end() :]


#: The ``UserError.source_type`` of a slip made in a drill's own line (#1140).
DRILL_LINE_SOURCES = frozenset({"atelier"})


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
    #: #1140: where the slip was saved (``UserError.source_type``). A slip saved from a
    #: La Forge item («atelier») sits in the drill's own line, not in one the learner
    #: wrote, so its card does not say «what you said».
    source: str | None = None

    @property
    def from_drill_line(self) -> bool:
        """Was the slip made in a line a drill gave (La Forge), not one the learner wrote?"""

        return self.source in DRILL_LINE_SOURCES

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
    source = _clean(data.get("erratum_source")) or None
    if not (sentence or rule or source):
        return None
    explain = _clean(data.get("erratum_explain_language")) or None
    return RepairContext(
        sentence=sentence, rule=rule, rule_titles=rule_titles, explain_language=explain, source=source
    )
