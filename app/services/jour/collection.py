"""«Deine Sammlung»: everything met so far, to look at and to look up. Read-only.

Grammar stands by topic (:mod:`app.services.jour.familles`), over every level, so what was learned stays when a
level is reached. Words are the learner's own, in the three groups of «Where you stand»
(:mod:`app.services.jour.standing`), a page at a time, with a search over all of them.
"""
from __future__ import annotations

import unicodedata
from datetime import UTC, datetime
from typing import Any

from sqlalchemy.orm import Session

from app.db.models.grammar import GrammarConcept, UserGrammarProgress
from app.db.models.user import User

PAGE = 40
GROUPS = ("nailed", "understood", "shaky")


def grammar(db: Session, *, user: User) -> dict[str, Any]:
    from app.services.concept_life import STAGE_HELD, STAGE_NEW, concept_stage
    from app.services.concept_titles import concept_title
    from app.services.jour.familles import familles, forme_of, units_of
    from app.services.jour.niveau import band_of, below_level
    from app.services.jour.practice import native_of
    from app.services.level_coverage import unit_bands

    native = native_of(user)
    progress = {row.concept_id: row for row in db.query(UserGrammarProgress).filter(UserGrammarProgress.user_id == user.id)}
    concepts = {c.external_id: c for c in db.query(GrammarConcept).filter(GrammarConcept.active.is_(True)) if c.external_id}
    stages = {unit: concept_stage(progress.get(concept.id)) for unit, concept in concepts.items()}
    bands = unit_bands(db)
    below = below_level(db, band=band_of(db, user))
    out, placed = [], set()
    for famille in familles():
        formes = []
        for forme in famille["formes"]:
            placed.update(units_of(forme))
            # the level of the next part that is still to come
            ahead = next((unit for unit in forme["units"] if stages.get(unit, STAGE_NEW) == STAGE_NEW and unit not in below), None)
            band = bands.get(concepts[ahead].id) if ahead in concepts else None
            formes.append({**forme_of(forme, stages=stages, below=below), "dit": forme.get(native) or forme["en"], "level": band[:2] if band else None})
        out.append({"id": famille["id"], "title": famille.get(native) or famille["en"], "formes": formes})
    # a rule from beyond B1 has no topic: it was learned all the same
    others = [
        {"title": concept_title(concept, native), "held": stages[unit] == STAGE_HELD}
        for unit, concept in concepts.items()
        if unit not in placed and stages[unit] != STAGE_NEW
    ]
    return {"familles": out, "others": others}


def _folded(text: str) -> str:
    plain = unicodedata.normalize("NFD", text.replace("’", "'").replace("œ", "oe").casefold())
    return "".join(ch for ch in plain if not unicodedata.combining(ch)).strip()


def words(db: Session, *, user: User, group: str = "understood", q: str = "", offset: int = 0) -> dict[str, Any]:
    """A page of the learner's words: one group, or, searched for, whatever matches in French or in their language."""

    from app.services.jour.practice import native_of
    from app.services.jour.preuve import seen_at
    from app.services.jour.standing import grouped_words, word_line
    from app.services.streak import local_today

    now = datetime.now(UTC)
    groups = grouped_words(db, user=user, now=seen_at(db, user=user, now=now), today=local_today(user, now))
    native = native_of(user)
    asked = _folded(q)
    if asked:
        found = [(name, row) for name in GROUPS for row in groups[name]]
        lines = [{**word_line(row, native=native), "group": name} for name, row in found]
        lines = [line for line in lines if asked in _folded(line["fr"]) or asked in _folded(line["tr"])]
        # what begins with it first
        lines.sort(key=lambda line: (not _folded(line["fr"]).startswith(asked), _folded(line["fr"])))
        total, page = len(lines), lines[offset : offset + PAGE]
    else:
        rows = groups[group]
        total = len(rows)
        page = [{**word_line(row, native=native), "group": group} for row in rows[offset : offset + PAGE]]
    return {"counts": {name: len(groups[name]) for name in GROUPS}, "total": total, "words": page}


__all__ = ["GROUPS", "PAGE", "grammar", "words"]
