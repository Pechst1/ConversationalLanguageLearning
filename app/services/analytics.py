"""Analytics service exposing learner progress insights."""

from __future__ import annotations

import uuid
from datetime import UTC, date, datetime, timedelta
from typing import Any

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.models.analytics import AnalyticsSnapshot
from app.db.models.progress import ReviewLog, UserVocabularyProgress
from app.db.models.session import LearningSession
from app.db.models.user import User
from app.services.progress import ProgressService
from app.utils.cache import cache_backend


def acquired_word_count(db: Session, *, user: User, now: datetime | None = None) -> int:
    """The one honest «mots acquis»: words this learner's FSRS rows say are nailed.

    Same definition the Dossier prints as «acquis par vos révisions»
    (``lexical_coverage.nailed_lemmas`` → ``KnownWordSet.nailed_count``).
    """

    from app.services.lexical_coverage import nailed_lemmas

    return len(nailed_lemmas(db, user=user, now=now))


def _duration_expr() -> Any:
    """Return a SQLAlchemy expression for session minutes."""

    return func.coalesce(
        LearningSession.actual_duration_minutes,
        LearningSession.planned_duration_minutes,
        0,
    )


def _coerce_day(value: Any) -> date:
    if isinstance(value, date):
        return value
    if isinstance(value, str):
        return date.fromisoformat(value)
    raise TypeError(f"Unsupported date payload: {value!r}")


def _iso_day(value: Any) -> str:
    return _coerce_day(value).isoformat()


class AnalyticsService:
    """Aggregate learner metrics for dashboards and reports."""

    def __init__(self, db: Session, *, progress_service: ProgressService | None = None) -> None:
        self.db = db
        self.progress_service = progress_service or ProgressService(db)

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------
    def get_user_summary(self, *, user: User, days: int = 30) -> dict[str, Any]:
        """Return headline metrics for the learner dashboard."""

        key = f"{user.id}:{days}"
        cached = cache_backend.get("analytics:summary", key)
        if cached is not None:
            return cached

        duration = _duration_expr()
        session_stats = (
            self.db.query(
                func.count(LearningSession.id),
                func.coalesce(func.sum(duration), 0),
                func.avg(LearningSession.accuracy_rate),
                func.coalesce(func.sum(LearningSession.xp_earned), 0),
                func.max(LearningSession.completed_at),
            )
            .filter(LearningSession.user_id == user.id)
            .one()
        )

        total_sessions = int(session_stats[0] or 0)
        total_minutes = int(session_stats[1] or 0)
        avg_accuracy = float(session_stats[2]) if session_stats[2] is not None else None
        total_xp = int(session_stats[3] or 0)
        last_session_at = session_stats[4]

        state_counts = (
            self.db.query(
                func.coalesce(UserVocabularyProgress.state, "unknown"),
                func.count(UserVocabularyProgress.id),
            )
            .filter(UserVocabularyProgress.user_id == user.id)
            .group_by(UserVocabularyProgress.state)
            .all()
        )
        state_totals = {state: int(count or 0) for state, count in state_counts}
        # WP-74 — «Mots acquis» used to count state == "mastered", which the
        # scheduler never writes: it was 0 for everyone while the Dossier showed a
        # real number. Both surfaces now read the same function.
        words_mastered = acquired_word_count(self.db, user=user)
        words_learning = sum(
            count
            for state, count in state_totals.items()
            if state not in {"new", "mastered"}
        )

        now = datetime.now(UTC)
        due_today = self.progress_service.count_due_reviews(user.id, now=now)
        upcoming = (
            self.db.query(func.count(UserVocabularyProgress.id))
            .filter(UserVocabularyProgress.user_id == user.id)
            .filter(
                UserVocabularyProgress.due_date.isnot(None),
            )
            .filter(UserVocabularyProgress.due_date <= (now + timedelta(days=7)).date())
            .scalar()
        )
        due_week = int(upcoming or 0)

        # WP-D5: the one streak (local day, relâche, checked on read), not a
        # count of LearningSession start dates in UTC.
        from app.services.streak import read_streak

        streak_state = read_streak(user)

        summary = {
            "sessions_completed": total_sessions,
            "total_minutes": total_minutes,
            "average_minutes": total_minutes / total_sessions if total_sessions else 0,
            "xp_earned": total_xp,
            "total_xp": total_xp,
            "accuracy_rate": avg_accuracy,
            "current_streak": streak_state.days,
            "longest_streak": max(streak_state.longest, streak_state.days),
            "words_learning": words_learning,
            "words_mastered": words_mastered,
            "reviews_due_today": due_today,
            "reviews_due_week": due_week,
            "last_session_at": last_session_at,
        }

        cache_backend.set("analytics:summary", key, summary, ttl_seconds=900)
        return summary

    def get_streak_info(self, *, user: User, window_days: int = 90) -> dict[str, Any]:
        """The streak number and its calendar, from the same rows (WP-D5).

        Not cached: the number must be the one Home printed a second ago, and
        a settled «jour de relâche» is written on this read.
        """

        from app.services.streak_calendar import streak_calendar

        payload = streak_calendar(self.db, user, window_days=window_days)
        self.db.commit()
        return payload

    def generate_daily_snapshot(self, *, user: User, snapshot_date: date | None = None) -> AnalyticsSnapshot:
        """Persist a daily analytics snapshot for offline analysis."""

        snapshot_day = snapshot_date or datetime.now(UTC).date()
        summary = self.get_user_summary(user=user)

        calendar = self.get_streak_info(user=user)
        streak_length = calendar["current_streak"]

        existing = (
            self.db.query(AnalyticsSnapshot)
            .filter(AnalyticsSnapshot.user_id == user.id)
            .filter(AnalyticsSnapshot.snapshot_date == snapshot_day)
            .first()
        )
        snapshot = existing or AnalyticsSnapshot(user_id=user.id, snapshot_date=snapshot_day)

        snapshot.total_words_seen = summary["words_learning"] + summary["words_mastered"]
        snapshot.words_learning = summary["words_learning"]
        snapshot.words_mastered = summary["words_mastered"]
        snapshot.reviews_completed = self._reviews_on_day(user.id, snapshot_day)
        snapshot.new_words_today = self._new_words_on_day(user.id, snapshot_day)
        snapshot.average_accuracy = summary["accuracy_rate"]
        snapshot.streak_length = streak_length

        self.db.add(snapshot)
        self.db.commit()
        self.db.refresh(snapshot)
        return snapshot

    def invalidate_user_cache(self, user_id: uuid.UUID) -> None:
        """Clear cached analytics entries for the learner."""

        prefix = f"{user_id}:"
        for namespace in (
            "analytics:summary",
            "analytics:statistics",
            "analytics:streak",
            "analytics:heatmap",
            "analytics:error_patterns",
        ):
            cache_backend.invalidate(namespace, prefix=prefix)

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------
    def _reviews_on_day(self, user_id: uuid.UUID, snapshot_day: date) -> int:
        count = (
            self.db.query(func.count(ReviewLog.id))
            .join(UserVocabularyProgress, ReviewLog.progress_id == UserVocabularyProgress.id)
            .filter(UserVocabularyProgress.user_id == user_id)
            .filter(func.date(ReviewLog.review_date) == snapshot_day)
            .scalar()
        )
        return int(count or 0)

    def _new_words_on_day(self, user_id: uuid.UUID, snapshot_day: date) -> int:
        rows = (
            self.db.query(
                func.date(LearningSession.started_at).label("day"),
                func.coalesce(func.sum(LearningSession.new_words_introduced), 0),
            )
            .filter(LearningSession.user_id == user_id)
            .filter(func.date(LearningSession.started_at) == snapshot_day)
            .group_by(func.date(LearningSession.started_at))
            .first()
        )
        return int(rows[1]) if rows else 0


__all__ = ["AnalyticsService"]
