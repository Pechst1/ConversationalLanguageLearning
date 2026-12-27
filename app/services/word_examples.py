"""The example sentence on the back of a word card, with its translation.

The catalogue's own words came without one (0 of 6,856 on 22 Dec 2026), so a card's back was a bare
meaning. ``fr_examples.json`` holds one short sentence per word of the base list up to B2: written by
the app's model for exactly the meaning the card asks for, then proof-read by rule and by a second
reading (``scripts/lexical/word_examples.py``). A sentence of the word's own (from the learner's
import, from the story) always comes first, unless it has no translation the learner can read.
The file is French: a word of another language that is spelled the same («table») gets nothing from it.
"""
from __future__ import annotations

import json
import re
from functools import lru_cache
from pathlib import Path
from typing import Any, NamedTuple

from app.services.jour.cours import FRENCH, is_word_of

PATH = Path(__file__).resolve().parents[1] / "data" / "lexical" / "fr_examples.json"
_ARTICLE = re.compile(r"^(?:(?:le|la|les|un|une|des)\s+|l['’])", re.IGNORECASE)
#: «lampe - lamp»: an import's way of saying that there is no example.
_NO_SENTENCE = re.compile(r"^\S+(?:\s\S+)?\s+[-–—]\s+\S+(?:\s\S+)?$")


class Example(NamedTuple):
    fr: str
    tr: str
    #: the word as it stands in the sentence, where that is known («rit» for «rire»)
    form: str | None = None


@lru_cache(maxsize=1)
def _sentences() -> dict[str, list[str]]:
    """``{word: [French with the word in *asterisks*, German, English]}``"""

    return json.loads(PATH.read_text(encoding="utf-8"))


def written(word: str, native: Any) -> Example | None:
    """The sentence written for a word of the base list."""

    text = str(word or "").strip().replace("’", "'")
    found = _sentences().get(text) or _sentences().get(_ARTICLE.sub("", text))
    if not found:
        return None
    fr, de, en = found
    form = re.search(r"\*([^*]+)\*", fr)
    return Example(fr.replace("*", ""), de if _german(native) else en, form[1] if form else None)


def example_of(word: Any, native: Any) -> Example | None:
    """What the back of this word's card quotes, or None."""

    own = str(getattr(word, "example_sentence", "") or "").strip()
    if _NO_SENTENCE.match(own):
        own = ""
    # The catalogue's translations are German: never shown to anybody else (owner test, 30 Sep 2026).
    tr = str(getattr(word, "example_translation", "") or "").strip() if _german(native) else ""
    if own and tr:
        return Example(own, tr)
    on_file = written(str(getattr(word, "word", "") or ""), native) if is_word_of(FRENCH, word) else None
    return on_file or (Example(own, tr) if own else None)


def _german(native: Any) -> bool:
    return str(native or "").lower().startswith("de")
