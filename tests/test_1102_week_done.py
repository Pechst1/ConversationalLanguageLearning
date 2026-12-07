"""Issue 1102 — the Done screen of every seventh finished day says a week is done."""
from __future__ import annotations

import uuid
from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.db.models.daily_journey import DailyJourney
from app.db.models.user import User
from app.schemas.daily_journey import DaySession
from app.services.daily_session import week_done


def _learner(db: Session) -> User:
    user = User(
        id=uuid.uuid4(),
        email=f"w1102-{uuid.uuid4().hex}@example.com",
        hashed_password="x",
        native_language="de",
        target_language="fr",
        proficiency_level="A1",
        timezone="UTC",
    )
    db.add(user)
    db.flush()
    return user


def _finish_days(db: Session, user: User, n: int, start: int = 0) -> None:
    for index in range(start, start + n):
        db.add(DailyJourney(user_id=user.id, local_date=date(2026, 11, 1) + timedelta(days=index), status="completed"))
    db.flush()


def test_only_a_seventh_finished_day_is_a_week(db_session: Session) -> None:
    user = _learner(db_session)
    assert week_done(db_session, user) is None
    _finish_days(db_session, user, 6)
    assert week_done(db_session, user) is None
    _finish_days(db_session, user, 1, start=6)
    assert week_done(db_session, user) == {"number": 1, "days": 7, "words": 0}
    _finish_days(db_session, user, 1, start=7)
    assert week_done(db_session, user) is None
    _finish_days(db_session, user, 6, start=8)
    assert week_done(db_session, user)["number"] == 2


def test_the_session_schema_carries_the_week() -> None:
    body = {"pace": "normal", "steps": [], "done": True, "tally": {}, "week": {"number": 1, "days": 7, "words": 85}}
    assert DaySession.model_validate(body).week.days == 7
    assert DaySession.model_validate({**body, "week": None}).week is None
