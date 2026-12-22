"""One grammar sentence, posable at every rung, and the one way to grade it.

The item bank renders a sentence with its target, its traps and its meaning; the séance's
builders turn it into one payload per rung. The daily session decides the rung on the phone,
answer by answer (:data:`FORMATS`), so an item carries what all of them need. The key travels
with it: the phone marks at once, and :func:`grade` marks the same answer again before
anything is written (``tests/fixtures/jour_grading.json`` holds the two together).
"""
from __future__ import annotations

import re
from typing import Any

from app.core.forge import Rung

#: How an item can be posed, and what a right answer proves.
FORMATS: dict[str, Rung] = {
    "choose": Rung.RECOGNISE,
    "tiles": Rung.BUILD,
    "type": Rung.BUILD,
    "fix": Rung.TRANSFORM,
    "write": Rung.PRODUCE,
}
RIGHT, WRONG, OPEN = "right", "wrong", "open"


def rule_item(item: Any, *, concept_id: int, native: str) -> dict[str, Any] | None:
    """A bank item as the session carries it, or ``None`` when a rung cannot be posed honestly."""

    from app.services import item_bank

    bare = item_bank.without_vocative(item)
    if bare is None:
        return None
    meaning = bare.de if native == "de" else bare.en
    if not meaning or not bare.traps:
        return None
    fill = item_bank.fill_item(bare)
    bank = item_bank.word_bank_item(bare)
    if fill is None or bank is None:
        return None
    # A build that quotes only part of an exchange would not be the sentence of the other rungs.
    if item_bank.normalize(bank["correct_answer"]) != item_bank.normalize(bare.sentence):
        return None
    fix = item_bank.transform_item(bare)
    spare = [token for token in bank["tokens"] if token not in bank["answer_tokens"]]
    return {
        "id": f"r:{bare.fingerprint}",
        "concept_id": int(concept_id),
        "unit": bare.unit,
        "a": bare.prefix.strip(),
        "w": bare.target,
        "b": bare.suffix.strip(),
        "fr": bare.sentence,
        "tr": meaning,
        "traps": list(bare.traps[:2]),
        "spare": spare[:2],
        "wrong": fix["source"] if fix else None,
        "fill": item_bank.target_answers(bare),
        "accept": list(dict.fromkeys([bare.sentence, *bare.accepted])),
        "strict": _accents_strict(bare),
        "help": [
            {"fr": word["fr"], "tr": word["gloss"].get(native) or ""}
            for word in item_bank.word_help(bare)
            if word["gloss"].get(native)
        ],
    }


def _accents_strict(item: Any) -> bool:
    from app.services.answer_acceptance import accent_policy

    return accent_policy(unit=item.unit, target=item.target, others=item.traps) == "strict"


_LETTERS = re.compile(r"[^\w' -]+")


def fold(text: Any) -> str:
    """Capitals, punctuation and curly apostrophes are not mistakes (``norm`` in engine.ts)."""

    from app.services.answer_acceptance import fold_typography

    return " ".join(_LETTERS.sub(" ", fold_typography(text)).split())


def grade(item: dict[str, Any], fmt: str, given: Any) -> str:
    """``right``, ``wrong`` or ``open``.

    ``open`` is a sentence of the learner's own that is neither a known right answer nor holds
    the rule's trap: it may be good French, so it is shown the model and counts for nothing.
    """

    from app.services.answer_acceptance import judge

    text = str(given or "")
    if not fold(text):
        return WRONG
    if fmt == "choose":
        return RIGHT if fold(text) in {fold(answer) for answer in item["fill"]} else WRONG
    accents = "strict" if item.get("strict") else "lenient"
    keys = item["fill"] if fmt == "type" else item["accept"]
    if fmt == "tiles":
        return RIGHT if fold(text) in {fold(key) for key in keys} else WRONG
    # A typed gap may be answered with the whole sentence.
    if judge(text, [*keys, *(item["accept"] if fmt == "type" else [])], accents=accents).correct:
        return RIGHT
    if fmt != "write":
        return WRONG
    said = f" {fold(text)} "
    return WRONG if any(f" {fold(trap)} " in said for trap in item["traps"]) else OPEN


__all__ = ["FORMATS", "OPEN", "RIGHT", "WRONG", "fold", "grade", "rule_item"]
