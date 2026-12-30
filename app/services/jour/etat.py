"""«Le jour» — how far a learner is in the story, kept with their account.

The phone plays and decides (``web-frontend/components/jour/carnet.ts``); this keeps a copy, so that a
new phone, or a second one, knows the same. Every write names the revision it has seen: one that has
missed something gets the newer copy back and joins the two itself (``fondre``), because only the
phone knows how. What the days mean is read here only as far as somebody else needs it: the morning
reminder (:func:`suite`), the events the story is improved by, and the comparison at the end of a
season (:func:`garder_bilan`).
"""
from __future__ import annotations

import json
from datetime import UTC, datetime, timedelta
from typing import Any

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.models.jour import JourState
from app.db.models.user import User

#: Days are numbered as in ``carnet.ts``: episodes up to here, then the days without one, then the doors.
ENTRE = 500
DEHORS = 900
#: A story of a whole season with every sentence of one's own stays far below this.
MAX_BYTES = 60_000
#: A day left this long ago was left, not interrupted.
LEFT_AFTER = timedelta(minutes=30)
#: How many of the learner's own sentences an episode's record keeps.
SENTENCES = 6
#: More than this is no day somebody played; the phone counts only while something happens (``chrono.ts``).
MOST_SECONDS = 6 * 3600


class TooMuch(ValueError):
    """More than a story can be."""


class Overtaken(Exception):
    """Somewhere else more was played in the meantime."""

    def __init__(self, state: JourState) -> None:
        super().__init__("jour_state_overtaken")
        self.state = state


def view(user: User, state: JourState | None) -> dict[str, Any]:
    return {"owner": str(user.id), "rev": state.rev if state else 0, "etat": state.etat if state and state.rev else None}


def read(db: Session, *, user: User) -> JourState | None:
    return db.get(JourState, user.id)


def _row(db: Session, user: User) -> JourState:
    """The learner's row, locked; made if there is none."""

    query = db.query(JourState).filter(JourState.user_id == user.id).with_for_update().populate_existing()
    state = query.one_or_none()
    if state is None:
        try:
            with db.begin_nested():
                db.add(JourState(user_id=user.id, etat={}, bilans={}, rev=0))
        except IntegrityError:
            pass  # the other request was a moment earlier
        state = query.one()
    return state


def write(db: Session, *, user: User, owner: str, rev: int, etat: dict[str, Any], now: datetime | None = None) -> JourState:
    """Keeps what the phone remembers. ``Overtaken`` if it has not seen the last write, or if it is somebody else's story."""

    if len(json.dumps(etat, ensure_ascii=False).encode()) > MAX_BYTES:
        raise TooMuch
    now = now or datetime.now(UTC)
    state = _row(db, user)
    if state.rev != rev or owner != str(user.id):
        raise Overtaken(state)
    _tell(db, user=user, before=state, after=etat, now=now)
    before = state.etat or {}
    state.etat, state.rev, state.updated_at = etat, state.rev + 1, now
    db.flush()
    if any(before.get(told) != etat.get(told) for told in ("chosen", "fins")):
        _dress(db, user=user, told=(before, etat))
    return state


def _dress(db: Session, *, user: User, told: tuple[dict[str, Any], ...]) -> None:
    """A decision or an ending brings something to wear: now, for a story begun again forgets what was decided."""

    from app.db.savepoint import run_best_effort
    from app.services.achievement import AchievementService

    for etat in told:
        run_best_effort(db, "jour: wardrobe", lambda etat=etat: AchievementService(db).unlock_story(user=user, etat=etat), default=None)


def pearls(etat: dict[str, Any] | None) -> dict[int, datetime]:
    """The words that got a pearl in the games (``salle/memoire.ts``), and when. The phone wrote this: whatever is odd is left out."""

    jeux = (etat or {}).get("jeux")
    listed = jeux.get("perles") if isinstance(jeux, dict) else None
    out: dict[int, datetime] = {}
    for pearl in listed if isinstance(listed, list) else []:
        kind, _, number = str(pearl.get("id") if isinstance(pearl, dict) else "").partition(":")
        if kind != "w" or not (number.isascii() and number.isdigit()):
            continue
        try:
            at = datetime.fromisoformat(str(pearl.get("le")))
        except ValueError:
            continue
        out[int(number)] = at if at.tzinfo else at.replace(tzinfo=UTC)
    return out


def _days(etat: dict[str, Any]) -> dict[int, str]:
    done = etat.get("done")
    return {int(day): str(when) for day, when in done.items() if str(day).isdigit()} if isinstance(done, dict) else {}


def played(seconds: Any) -> dict[str, int]:
    """How long a day was really played, as the phone counted it; nothing where it did not."""

    if isinstance(seconds, bool) or not isinstance(seconds, (int, float)) or not 0 < seconds <= MOST_SECONDS:
        return {}
    return {"seconds": int(seconds)}


def _tell(db: Session, *, user: User, before: JourState, after: dict[str, Any], now: datetime) -> None:
    """What this write says that is worth counting: a day begun or played, a decision, a place where somebody had stopped."""

    from app.services.pilot_events import PilotEventService

    events = PilotEventService(db)

    def record(kind: str, payload: dict[str, Any]) -> None:
        events.record(kind, user_id=user.id, entity_type="jour", payload=payload)

    old = before.etat or {}
    version = after.get("voulu") or after.get("version") or "A2"
    known_marks = {at["day"] for at in bookmarks(old) if isinstance(at.get("day"), int)}
    for at in bookmarks(after):
        day, when = at.get("day"), _when(at.get("le"))
        if not isinstance(day, int) or day in known_marks or day in _days(after):
            continue
        # the very first write brings a bookmark along: news only if somebody is at it right now
        if before.rev or (when is not None and abs(now - when) < LEFT_AFTER):
            record("jour_begun", {"day": day, "version": at.get("version") or version})
    # what a phone brings along from the time before accounts knew the story is no news
    if before.rev:
        lasted = after.get("duree") if isinstance(after.get("duree"), dict) else {}
        for day in sorted(_days(after).keys() - _days(old).keys()):
            record("jour_day_done", {"day": day, "version": version, **played(lasted.get(str(day)))})
        known = old.get("chosen") or {}
        for key, value in (after.get("chosen") or {}).items():
            if known.get(key) != value:
                record("jour_choice", {"key": str(key)[:40], "value": str(value)[:40], "version": version})
    left = before.updated_at if before.updated_at is None or before.updated_at.tzinfo else before.updated_at.replace(tzinfo=UTC)
    if left is not None and now - left > LEFT_AFTER:
        # the story and each journey have a bookmark of their own; one that only lies there was told of when it was left
        for at in bookmarks(old):
            if in_hand(at, left):
                record("jour_left", {
                    **{key: at.get(key) for key in ("day", "step", "fait", "version")},
                    "minutes": int((now - left).total_seconds() // 60), **played(at.get("s")),
                })


def bookmarks(etat: dict[str, Any]) -> list[dict[str, Any]]:
    """Where days are left open: one place in the story, one in each journey."""

    la = etat.get("la")
    return [at for at in (etat.get("at"), *(la.values() if isinstance(la, dict) else ())) if isinstance(at, dict)]


def _when(text: Any) -> datetime | None:
    try:
        when = datetime.fromisoformat(str(text))
    except ValueError:
        return None
    return when if when.tzinfo else when.replace(tzinfo=UTC)


def in_hand(at: dict[str, Any], updated: datetime) -> bool:
    """Whether this bookmark is the one somebody was at when the state was last written; the others only lie there."""

    when = _when(at.get("le"))
    return when is None or updated - when < LEFT_AFTER


def suite(etat: dict[str, Any]) -> int:
    """The next episode of the season."""

    done = _days(etat)
    n = 1
    while n in done:
        n += 1
    return n


def last_played(etat: dict[str, Any]) -> tuple[int, str] | None:
    """The day played last, and when."""

    done = _days(etat)
    return max(done.items(), key=lambda pair: pair[1]) if done else None


def garder_bilan(
    db: Session, *, user: User, day: int, version: str, tally: dict[str, Any], sentences: list[str], standing: dict[str, Any], now: datetime | None = None
) -> None:
    """The first time an episode is played is kept: what was understood by ear and written, and the level of that day.

    Season's end is measured against its beginning, so nothing here is ever written twice.
    """

    if not 0 < day <= ENTRE:
        return
    state = _row(db, user)
    if str(day) in (state.bilans or {}):
        return
    level = standing.get("level") or {}
    state.bilans = {
        **(state.bilans or {}),
        str(day): {
            "at": (now or datetime.now(UTC)).isoformat(), "version": version, **tally, "sentences": [text[:300] for text in sentences[:SENTENCES]],
            "band": level.get("band"), "percent": level.get("percent"), "words": (level.get("words") or {}).get("known"), "rules": (level.get("rules") or {}).get("held"),
        },
    }
    db.flush()


__all__ = ["DEHORS", "ENTRE", "LEFT_AFTER", "Overtaken", "TooMuch", "bookmarks", "garder_bilan", "in_hand", "last_played", "played", "read", "suite", "view", "write"]
