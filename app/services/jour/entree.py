"""«Le jour» — where somebody begins.

At sign-up a learner says in one line how much French they know. That is a guess, so the session asks a few short
questions before the first episode (``web-frontend/components/jour/script/entree.ts``: tapped, marked on the phone, no
model asked) and once more, in one tap, how the first episodes were. What comes of it is written here, in the same
two places as the answer at sign-up: the declared level and the floor of the estimate.

It is a starting point, never a proof: no band is closed by it, and nothing in the app calls it measured. Once an exam
or the placement test has been taken it changes nothing any more, because those have seen more.
"""
from __future__ import annotations

from typing import Any

from sqlalchemy.orm import Session

from app.db.models.user import User

LEVELS = ("A1", "A2", "B1", "B2", "C1")


def settled(db: Session, user: User) -> bool:
    """Has something better than a short check spoken: a placement, or an exam that was passed?"""

    from app.services.cefr_progress import placement_prior
    from app.services.level_checkpoint import STATE_PASSED, rows_by_band

    if placement_prior(db, user) is not None:
        return True
    return any(row.status == STATE_PASSED for row in rows_by_band(db, user.id).values())


def begin_at(db: Session, *, user: User, level: str, how: str, said: dict[str, Any] | None = None) -> bool:
    """The learner starts at this level from now on. What was practised stays; the caller commits.

    Says whether the level is now the one asked for. It is told either way: how often the first guess
    was wrong is what the pilot wants to know.
    """

    from app.schemas.user import STARTING_POINT_ESTIMATES, STARTING_POINT_LEVELS
    from app.services.pilot_events import PilotEventService

    before = str(user.cefr_estimate or "")
    free = not settled(db, user)
    if free and before[:2] != level:
        point = next(point for point, own in STARTING_POINT_LEVELS.items() if own == level)
        user.proficiency_level = level
        user.cefr_estimate, user.cefr_target_level = STARTING_POINT_ESTIMATES[point]
        # the stored overview speaks of the old level; without one it is worked out again
        user.cefr_estimate_payload = {}
        db.flush()
    PilotEventService(db).record(
        "jour_level", user_id=user.id, entity_type="jour",
        payload={"from": before, "to": level, "how": how, "set": free, **(said or {})},
    )
    db.flush()
    return free


__all__ = ["LEVELS", "begin_at", "settled"]
