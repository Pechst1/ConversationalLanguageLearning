"""Pydantic models for analytics endpoints."""

from __future__ import annotations

from datetime import date, datetime

from pydantic import BaseModel, Field


class AnalyticsSummary(BaseModel):
    """Headline learner statistics."""

    sessions_completed: int
    total_minutes: int
    average_minutes: float
    xp_earned: int
    accuracy_rate: float | None = Field(default=None)
    current_streak: int
    longest_streak: int
    words_learning: int
    words_mastered: int
    reviews_due_today: int
    reviews_due_week: int
    last_session_at: datetime | None = None


class StreakCalendarDay(BaseModel):
    """One learner-local day of «Vos sceaux» (WP-D5)."""

    date: date
    #: ``completed | relache | missed | today | future``.
    state: str = "missed"
    #: 1 on a completed day (kept for older readers of this endpoint).
    completed: int = 0
    is_today: bool = False
    #: The day's journey was *completed* (an early stop presses no seal).
    sealed: bool = False
    edition_no: int | None = None
    seal_variant: str | None = None


class StreakInfo(BaseModel):
    """The streak number and its calendar, read from the same rows (WP-D5)."""

    current_streak: int
    longest_streak: int
    today_done: bool = False
    freeze_available: bool = False
    today: date | None = None
    timezone: str | None = None
    calendar: list[StreakCalendarDay] = Field(default_factory=list)


class ErrorDetailItem(BaseModel):
    """Detailed information about a tracked error."""

    id: int
    pattern: str
    explanation: str | None = None
    category: str
    occurrences: int
    lapses: int
    learning_stage: str
    next_review: datetime | None = None
    last_seen: datetime | None = None
    example_sentence: str | None = None


class ErrorListResponse(BaseModel):
    """List of detailed error items."""

    total: int
    items: list[ErrorDetailItem] = Field(default_factory=list)


__all__ = [
    "AnalyticsSummary",
    "StreakInfo",
    "StreakCalendarDay",
    "ErrorDetailItem",
    "ErrorListResponse",
]
