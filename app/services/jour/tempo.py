"""«Le jour» — how much one round holds, by the speed the learner has chosen.

The speed is the one from Réglages (:data:`app.services.daily_session.PACES`): it already says how many
new words a day and how many new rules a week somebody takes in. A round of one fixed size could not
keep that promise, so its deck and its rules grow with the speed; the story stays the same.

In the larger decks what is due comes before what is new: when the reviews fill the deck, only the story's own
words are new, and nobody is buried who was away. The two larger ones were 35 and 60 until 28 December 2026: ten cards
fewer pay for the sentences with which the rules of the episodes come back (:mod:`app.services.jour.rythme`; owner).
Five more went for the ten words the fastest speed writes, so that «Getting ready» stays inside ten minutes.
The new words of a day stay inside the day's dose (:func:`room_for_new`).
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.progress import ReviewLog, UserVocabularyProgress
from app.services.daily_session import PaceName, pace_of

#: Seconds for a card to turn, for a word to write or say, and for a sentence of a rule.
CARD_SECONDS, WORD_SECONDS, ITEM_SECONDS = 6, 10, 14


@dataclass(frozen=True, slots=True)
class Tempo:
    #: Cards to turn, the story's words among them. The words to write or say come on top.
    deck: int
    #: Words that are written or said, which alone makes them nailed. Whoever goes fast meets twice as many words, and
    #: with five a day nailed no more of them than anybody else (simulated); each brings a leaf (owner, 30 December 2026).
    asked: int
    #: At most so many of them are due, shaky, or new without being in the story.
    due: int
    shaky: int
    new: int
    #: Rules beside the day's rule and the one from the time before; at most one of them is new.
    more_rules: int
    #: Rules whose last sentence is written by hand. A rule is held after two of them, days apart
    #: (:mod:`app.services.concept_life`), so one a day would hold three or four rules a week at any speed.
    written: int


TEMPI: dict[PaceName, Tempo] = {
    "ruhig": Tempo(deck=14, asked=5, due=8, shaky=2, new=2, more_rules=1, written=1),
    "normal": Tempo(deck=25, asked=5, due=25, shaky=3, new=10, more_rules=3, written=2),
    "schnell": Tempo(deck=45, asked=10, due=50, shaky=4, new=20, more_rules=4, written=3),
}


def tempo_of(user: Any) -> Tempo:
    return TEMPI[pace_of(user)]


def remembered(db: Session, user: Any, *, now: datetime) -> float | None:
    """The share of the last week's reviews that were right; None while there are too few to say.

    A word met for the first time and not known is no miss. Counted as one, whoever meets words every day looks
    like somebody who forgets: until December 2026 that held every speed at two or three new words a day.
    """

    from app.services.intake_throttle import ACCURACY_MIN_REVIEWS, ACCURACY_WINDOW_DAYS

    ratings = db.execute(
        select(ReviewLog.rating)
        .join(UserVocabularyProgress, ReviewLog.progress_id == UserVocabularyProgress.id)
        .where(
            UserVocabularyProgress.user_id == user.id, ReviewLog.elapsed_days_exact.is_not(None),
            ReviewLog.review_date > now - timedelta(days=ACCURACY_WINDOW_DAYS), ReviewLog.review_date <= now,
        )
    ).scalars().all()
    if len(ratings) < ACCURACY_MIN_REVIEWS:
        return None
    return sum(1 for rating in ratings if int(rating or 0) > 0) / len(ratings)


def room_for_new(db: Session, user: Any, *, now: datetime) -> int:
    """How many new words today may still bring: the dose of the speed, less what was met today already.

    Less of it while what was learned slips, by degrees (:func:`app.services.intake_throttle.accuracy_factor`).
    A pile of reviews needs no brake of its own: what is due takes its place in the deck before what is new.
    """

    from app.services.intake_throttle import accuracy_factor
    from app.services.vocabulary_pace import effective_new_word_cap, introduced_today

    cap = effective_new_word_cap(db, user, now=now, factor=accuracy_factor(remembered(db, user, now=now)))
    return max(0, cap - len(introduced_today(db, user, now=now)))


def ready_seconds(user: Any) -> int:
    """How long «Getting ready» takes at this speed once the deck is full, for the minutes on the button."""

    return seconds_of(tempo_of(user))


def seconds_of(tempo: Tempo) -> int:
    from app.services.jour.practice import OPENING_ITEMS, REVIEW_ITEMS, RULE_ITEMS

    items = RULE_ITEMS + OPENING_ITEMS + tempo.more_rules * REVIEW_ITEMS
    return tempo.deck * CARD_SECONDS + tempo.asked * WORD_SECONDS + items * ITEM_SECONDS


__all__ = ["TEMPI", "Tempo", "ready_seconds", "remembered", "room_for_new", "seconds_of", "tempo_of"]
