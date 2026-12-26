"""«Le jour» — where a rule belongs: the past has five forms, and this one is the first of them.

A learner meets one rule at a time and never sees that four of them make one tense and five tenses make the
past. A *family* says so: its *forms*, and for each form the rules it is made of, its *parts*, in the order they
are taught. The bar above a new rule and the collection (:mod:`app.services.jour.collection`) are drawn from it
(owner, 26 December 2026). A form is begun when one of its rules was met and full only when all of them are held
(:mod:`app.services.concept_life`): reading a rule once fills nothing. A rule of a level below the learner's own
that was never met here is taken as known (``avant``): it is said to be so, and never counted as learned.

``app/data/jour/familles.json`` has every rule of A1 to B1 once. B2 and C1 have no exercises in «Le jour», so
their rules would leave bars that cannot be filled. The fixed phrases of A1 (``FR2_A12_PC_CHUNKS``) are a
``seed`` of the passé composé: they begin it and are none of its parts.
"""
from __future__ import annotations

import json
from collections.abc import Iterable, Mapping
from functools import lru_cache
from pathlib import Path
from typing import Any

PATH = Path(__file__).resolve().parents[2] / "data" / "jour" / "familles.json"


@lru_cache(maxsize=1)
def familles() -> tuple[dict[str, Any], ...]:
    return tuple(json.loads(PATH.read_text(encoding="utf-8"))["familles"])


def units_of(forme: Mapping[str, Any]) -> list[str]:
    """The rules that belong to a form, the first taste of it among them."""

    return [*forme.get("seeds", ()), *forme["units"]]


def units_beside(units: Iterable[str | None]) -> set[str]:
    """Every rule that stands in a family with one of these."""

    asked = set(units)
    out: set[str] = set()
    for famille in familles():
        inside = {unit for forme in famille["formes"] for unit in units_of(forme)}
        if inside & asked:
            out |= inside
    return out


def forme_of(forme: Mapping[str, Any], *, stages: Mapping[str, str], below: frozenset[str] | set[str]) -> dict[str, Any]:
    """How much of a form is there: its parts, those met, those held, and those taken as known."""

    from app.services.concept_life import STAGE_HELD, STAGE_NEW

    parts = [stages.get(unit, STAGE_NEW) for unit in forme["units"]]
    return {
        "fr": forme["fr"],
        "parts": len(parts),
        "met": sum(stage != STAGE_NEW for stage in parts),
        "held": sum(stage == STAGE_HELD for stage in parts),
        "avant": sum(stages.get(unit, STAGE_NEW) == STAGE_NEW and unit in below for unit in forme["units"]),
        "seed": any(stages.get(unit, STAGE_NEW) != STAGE_NEW for unit in forme.get("seeds", ())),
    }


def famille_de(
    unit: str | None, *, stages: Mapping[str, str], native: str, below: frozenset[str] | set[str] = frozenset()
) -> dict[str, Any] | None:
    """The family of a rule as this learner has it, before the rule is read today; ``None`` where it has none.

    ``at`` is the rule's form, ``part`` its number among the parts of that form (0 for a seed), ``new`` whether it
    was never met.
    """

    from app.services.concept_life import STAGE_NEW

    for famille in familles():
        for at, forme in enumerate(famille["formes"]):
            if unit not in units_of(forme):
                continue
            return {
                "id": famille["id"],
                "title": famille.get(native) or famille["en"],
                "tense": bool(famille.get("tense")),
                "formes": [forme_of(own, stages=stages, below=below) for own in famille["formes"]],
                "at": at,
                "part": forme["units"].index(unit) + 1 if unit in forme["units"] else 0,
                "new": stages.get(str(unit), STAGE_NEW) == STAGE_NEW,
            }
    return None
