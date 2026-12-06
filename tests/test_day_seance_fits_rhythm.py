"""The day's grammar step fits the day (4 Dec 2026).

A default learner («10 minutes», Normal) was quoted 22 minutes: a scene of eight to
ten, a séance of six to eight items and fifteen words. On Léger and Régulier the
day's séance is now four and five items, and Home quotes what is dealt.
"""
from __future__ import annotations

from types import SimpleNamespace

import pytest

from app.core import forge as core
from app.services.daily_session import forge_items
from app.services.forge import day_rhythm_max_items, seance_max_items


def learner(minutes: int, pace: str | None = "normal") -> SimpleNamespace:
    return SimpleNamespace(daily_goal_minutes=minutes, daily_pace=pace, new_words_per_day=None)


@pytest.mark.parametrize(("minutes", "items"), [(5, 4), (10, 5), (20, 8), (30, 8)])
def test_the_days_seance_is_sized_by_the_rhythm(minutes: int, items: int) -> None:
    assert day_rhythm_max_items(learner(minutes)) == items


def test_home_quotes_the_items_the_day_deals() -> None:
    user = learner(10)
    assert forge_items(300, day_rhythm_max_items(user)) == 5


def test_a_seance_opened_from_la_forge_keeps_the_paces_length() -> None:
    assert seance_max_items(learner(10)) == core.PACE_MAX_SEANCE_ITEMS


def test_the_rhythm_never_lengthens_a_seance() -> None:
    # No stored pace: the long ceiling applies, the rhythm still caps the day's step.
    assert day_rhythm_max_items(learner(10, pace=None)) == 5
    assert day_rhythm_max_items(learner(30, pace=None)) == core.MAX_SEANCE_ITEMS
