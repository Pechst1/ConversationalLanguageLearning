"""«Le jour» — the morning reminder of somebody who plays it.

It says what was said last: the final line of the episode the learner played, by whoever said it. That
is the question the next episode answers, and never a claim about something the learner has not seen.
Somebody who stays away is written to less and less, and never reproached.
"""
from __future__ import annotations

from datetime import date, datetime, timedelta
from typing import TYPE_CHECKING

from sqlalchemy.orm import Session

from app.db.models.user import User
from app.services.cast_registry import resolve_id
from app.services.jour import etat
from app.services.jour.practice import native_of
from app.services.jour.saison import episode

if TYPE_CHECKING:
    from app.services.serial_notifications import CharacterPush

#: A day begins at five in the morning (``carnet.ts``).
DAWN = timedelta(hours=5)


def callers() -> list[str]:
    """Whoever may write when there is no line to go on with, one after the other: everybody with a word of their own for a morning."""

    from app.services.serial_notifications import MORNING_LINES_TU

    return sorted(MORNING_LINES_TU)


def _due(gone: int) -> bool:
    """Every day at first, then every third, then once a week."""

    return gone <= 4 or (gone % 3 == 0 if gone <= 14 else gone % 7 == 0)


def plays(db: Session, user: User) -> bool:
    """Whether this learner has ever finished a day of «Le jour»."""

    state = etat.read(db, user=user)
    return state is not None and etat.last_played(state.etat) is not None


def morning(db: Session, user: User, *, today: date) -> tuple[bool, CharacterPush | None]:
    """Whether this learner plays «Le jour», and what to send them this morning, if anything."""

    from app.services import serial_notifications as pushes
    from app.services.streak import local_now

    state = etat.read(db, user=user)
    last = etat.last_played(state.etat) if state is not None else None
    if last is None:
        return False, None
    day, when = last
    try:
        played = (local_now(user, datetime.fromisoformat(when)) - DAWN).date()
    except ValueError:
        return False, None
    gone = (today - played).days
    if gone < 1 or not _due(gone):
        return True, None
    group = pushes.band_group(user)
    entry = episode(day) if day <= etat.ENTRE else None
    hook = (entry or {}).get("hook") or {}
    line = hook.get("fr")
    if line and pushes._teaser_key(line) not in pushes.recent_push_lines(db, user, today=today):
        native = hook.get(native_of(user), "")
        message = pushes._glossed(line, native, 220) if group == "A" else line
        if message:
            return True, _push(entry["who"], message, "engine")
    people = callers()
    who = people[today.toordinal() % len(people)]
    return True, _push(who, pushes.MORNING_LINES_TU[who][group], "authored")


def _push(who: str, message: str, source: str) -> CharacterPush:
    from app.services import serial_notifications as pushes

    # a guest of the story, or somebody without a drawn portrait, writes under their name alone
    cast = resolve_id(who)
    image = pushes.portrait_path(cast) if cast else None
    return pushes.CharacterPush(
        title=pushes.CHARACTER_NAMES.get(cast or "") or who.capitalize(), message=message, character_id=cast if image else None,
        image=image, source=source, register="tu",
    )


__all__ = ["callers", "morning", "plays"]
