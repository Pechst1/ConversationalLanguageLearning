"""«How fast?»: the three speeds beside each other, and what each of them means for this learner.

Until December 2026 the speed was chosen on the settings page only, and nothing told what it did. Here every speed
says how long a day gets, how many words it brings, how many of them are written (each word that is nailed brings a
leaf, :func:`app.services.jour.maison.pay_word`), and when the next level can be reached with it.

The speed that is chosen says the same weeks as the line (:mod:`app.services.jour.ligne`), which knows the learner's
own days. The others are told in proportion to it, so that a faster one never seems to take longer.
"""
from __future__ import annotations

import math
from typing import Any

from sqlalchemy.orm import Session

from app.db.models.user import User
from app.services.daily_session import PACE_NAMES, PACES, PaceName, pace_of
from app.services.jour.ligne import EARLY, FAR_WEEKS, LATE, words_a_day
from app.services.jour.tempo import TEMPI, seconds_of


def speeds(plan: dict[str, Any], *, user: User, weeks: list[int] | None) -> dict[str, Any]:
    """``weeks``: what the line says for the speed that is chosen now; ``None`` where that is too far away to say."""

    now = pace_of(user)
    ahead = {name: _days(plan, name) for name in PACE_NAMES}
    return {
        "now": now,
        "options": [
            {
                "pace": name,
                "seconds": seconds_of(TEMPI[name]),
                "written": TEMPI[name].asked,
                # to the next five, because nobody can say it more exactly
                "words_week": 5 * round(words_a_day(TEMPI[name]) * 7 / 5),
                "weeks": weeks if name == now else _weeks(ahead[name], beside=ahead[now], weeks=weeks),
            }
            for name in PACE_NAMES
        ],
    }


def choose(db: Session, *, user: User, pace: PaceName) -> None:
    """From the next round on; one that is dealt already stays as it is. The speed brings its own new words a day."""

    user.daily_pace = pace
    user.new_words_per_day = PACES[pace].words
    db.add(user)
    db.flush([user])


def _days(plan: dict[str, Any], name: PaceName) -> float:
    """To the level from here, at this speed alone: the words or the rules, whichever takes longer."""

    from app.services.level_forecast import hold_lag_days

    words, rules = plan["words"], plan["rules"]
    left = max(0, int(words["required"]) - int(words["known"])) / words_a_day(TEMPI[name])
    if (to_go := int(rules["to_go"])) > 0:
        left = max(left, to_go / PACES[name].rules_per_week * 7 + hold_lag_days())
    return left


def _weeks(days: float, *, beside: float, weeks: list[int] | None) -> list[int] | None:
    low, high = (weeks[0] * days / beside, weeks[1] * days / beside) if weeks and beside > 0 else (days * EARLY / 7, days * LATE / 7)
    early = max(1, math.ceil(low - 1e-6))
    return [early, max(early, math.ceil(high - 1e-6))] if early <= FAR_WEEKS else None


__all__ = ["choose", "speeds"]
