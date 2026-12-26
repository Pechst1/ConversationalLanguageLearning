"""«Le jour» — where a rule belongs: the past has five forms, and this one is the first of them.

A learner meets one rule at a time and never sees that four of them make one tense and five tenses make the
past. A *family* says so: its *forms*, and for each form the rules it is made of, its *parts*, in the order they
are taught. The bar above a new rule is drawn from it (owner, 26 December 2026). A form is begun when one of
its rules was met and full only when all of them are held (:mod:`app.services.concept_life`): reading a rule
once fills nothing.

Not in it: the fixed phrases of A1 (``FR2_A12_PC_CHUNKS``), which are words rather than a form, and the passé
antérieur, which nobody but a reader of novels meets. The past is the only family so far.
"""
from __future__ import annotations

from collections.abc import Iterable, Mapping
from typing import Any

FAMILLES: tuple[dict[str, Any], ...] = (
    {
        "id": "passe",
        "title": {"de": "Vergangenheit", "en": "The past"},
        "formes": (
            ("Passé composé", ("FR2_A21_PC_AVOIR", "FR2_A21_PC_ETRE", "FR2_A21_PC_NEGATION", "FR2_A21_PC_PRONOMINAL")),
            ("Passé récent", ("FR2_A21_PASSE_RECENT",)),
            ("Imparfait", ("FR2_A22_IMPARFAIT", "FR2_A22_IMP_VS_PC")),
            ("Plus-que-parfait", ("FR2_B11_PLUS_QUE_PARFAIT",)),
            ("Passé simple", ("FR2_B12_PASSE_SIMPLE", "FR2_B22_PASSE_SIMPLE_IRREGULAR")),
        ),
    },
)


def units_beside(units: Iterable[str | None]) -> set[str]:
    """Every rule that stands in a family with one of these."""

    asked = set(units)
    return {
        unit
        for famille in FAMILLES
        if any(asked.intersection(parts) for _fr, parts in famille["formes"])
        for _fr, parts in famille["formes"]
        for unit in parts
    }


def famille_de(unit: str | None, *, stages: Mapping[str, str], native: str) -> dict[str, Any] | None:
    """The family of a rule as this learner has it, before the rule is read today; ``None`` where it has none.

    ``at`` is the rule's form, ``part`` its number among the parts of that form, ``new`` whether it was never met.
    """

    from app.services.concept_life import STAGE_HELD, STAGE_NEW

    def stage(part: str) -> str:
        return stages.get(part, STAGE_NEW)

    for famille in FAMILLES:
        for at, (_fr, parts) in enumerate(famille["formes"]):
            if unit not in parts:
                continue
            return {
                "id": famille["id"],
                "title": famille["title"].get(native) or famille["title"]["en"],
                "formes": [
                    {
                        "fr": fr,
                        "parts": len(own),
                        "met": sum(stage(part) != STAGE_NEW for part in own),
                        "held": sum(stage(part) == STAGE_HELD for part in own),
                    }
                    for fr, own in famille["formes"]
                ],
                "at": at,
                "part": parts.index(unit) + 1,
                "new": stage(unit) == STAGE_NEW,
            }
    return None
