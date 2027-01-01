"""When a word is *nailed*: written or said by the learner on three separate days (owner, 26 December 2026).

Turning a card and saying «I knew it» shows that a word is understood. Only an answer the app has read
shows that it can be used. So there are two claims, and «Where you stand» makes both:

* *understood*: remembered now (:func:`app.services.level_coverage.is_word_known`). The level counts this.
* *nailed*: understood, and recalled right in writing or aloud on :data:`DAYS` local days. After a miss
  one more right answer is needed; the days that were earned stay.

Nothing new is stored: every review already says how it was answered (``ReviewLog.format``).
"""
from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from datetime import UTC, date, datetime, time, timedelta
from typing import Any
from zoneinfo import ZoneInfo

from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.db.models.progress import ReviewLog, UserVocabularyProgress
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.services.jour.cours import FRENCH, words_of

DAYS = 3
#: Answers the learner produced. Chosen among options, heard or rated by oneself proves less.
RECALLED = frozenset({"typed", "cloze", "spoken"})
#: A word is asked again after this many days, or earlier when it is due.
APART = 2
#: Below this chance a word is probably gone, and one seen only once was never recalled at all: both are
#: turned as a card first. In the simulation 82 % of the answers are then right at the first try.
ASK_FROM = 0.7


def zone_of(user: User) -> ZoneInfo:
    from app.services.streak import user_timezone

    return ZoneInfo(user_timezone(user))


def day_end(day: date, zone: ZoneInfo) -> datetime:
    """The last moment of a local day. A word whose time comes at eight in the evening is due from the morning on:
    there is one full round a day, and whoever plays it at six would wait another day for the word."""

    return datetime.combine(day + timedelta(days=1), time.min, tzinfo=zone).astimezone(UTC) - timedelta(microseconds=1)


def seen_at(db: Session, *, user: User, now: datetime) -> datetime:
    """The moment «Where you stand» counts at: the last answer of this local day, or the day's beginning.

    Memory fades by the minute, so counted at the running clock a word could leave its group between two looks.
    The numbers stay until something is answered in the French house, or until it is another day.
    """

    from app.services.streak import local_today

    begun = day_end(local_today(user, now) - timedelta(days=1), zone_of(user))
    last = _aware(
        db.query(func.max(UserVocabularyProgress.last_review_date))
        .join(VocabularyWord, VocabularyWord.id == UserVocabularyProgress.word_id)
        .filter(UserVocabularyProgress.user_id == user.id, words_of(FRENCH))
        .scalar()
    )
    return begun if last is None else max(begun, min(last, now))


@dataclass(frozen=True, slots=True)
class Recall:
    #: Separate local days with a right answer.
    days: int
    #: Nothing went wrong since the last one.
    holds: bool

    @property
    def proven(self) -> bool:
        return self.days >= DAYS and self.holds

    @property
    def missing(self) -> int:
        return 0 if self.proven else max(1, DAYS - self.days)


#: The answers that say something here, by card (:func:`proofs_of`).
Proofs = dict[Any, list[Any]]


def proofs_of(db: Session, *, user: User) -> Proofs:
    """Every answer that proves or disproves something, for all of the learner's words in one query.

    A card that was turned and known says nothing here, and that is most of them: those stay in the database.
    """

    found: Proofs = {}
    rows = (
        db.query(ReviewLog.progress_id, ReviewLog.review_date, ReviewLog.rating, ReviewLog.format)
        .join(UserVocabularyProgress, UserVocabularyProgress.id == ReviewLog.progress_id)
        .filter(UserVocabularyProgress.user_id == user.id, or_(ReviewLog.rating <= 0, ReviewLog.format.in_(RECALLED)))
    )
    for row in rows:
        found.setdefault(row.progress_id, []).append(row)
    return found


def missed_on(db: Session, *, user: User, day: date) -> set[Any]:
    """The cards not known at their first try of this local day, in one query.

    :func:`proofs_of` cannot tell: a card turned and known first, and missed later, was not missed.
    """

    zone = zone_of(user)
    first: dict[Any, int] = {}
    rows = (
        db.query(ReviewLog.progress_id, ReviewLog.rating)
        .join(UserVocabularyProgress, UserVocabularyProgress.id == ReviewLog.progress_id)
        .filter(
            UserVocabularyProgress.user_id == user.id,
            ReviewLog.review_date > day_end(day - timedelta(days=1), zone), ReviewLog.review_date <= day_end(day, zone),
        )
        .order_by(ReviewLog.review_date)
    )
    for row in rows:
        first.setdefault(row.progress_id, int(row.rating or 0))
    return {card for card, rating in first.items() if rating <= 0}


def _answers(progress: UserVocabularyProgress, proofs: Proofs | None) -> Iterable[Any]:
    """One card's answers: out of ``proofs`` where many cards are looked at, else the card's own."""

    return progress.reviews if proofs is None else proofs.get(progress.id, ())


def recall_of(
    progress: UserVocabularyProgress, *, zone: ZoneInfo, before: date | None = None, proofs: Proofs | None = None
) -> Recall:
    """What the answers prove; with ``before``, what they had proven when that local day began."""

    right: list[datetime] = []
    missed: datetime | None = None
    for review in _answers(progress, proofs):
        at = _aware(review.review_date)
        if at is None or (before is not None and at.astimezone(zone).date() >= before):
            continue
        if int(review.rating or 0) <= 0:
            missed = at if missed is None else max(missed, at)
        elif review.format in RECALLED:
            right.append(at)
    days = {at.astimezone(zone).date() for at in right}
    return Recall(days=len(days), holds=bool(right) and (missed is None or max(right) > missed))


def asked_since(progress: UserVocabularyProgress, at: datetime, *, proofs: Proofs | None = None) -> bool:
    """Whether the word was written or said after this moment, right or wrong."""

    return any(
        review.format in RECALLED and (when := _aware(review.review_date)) is not None and when > at
        for review in _answers(progress, proofs)
    )


def is_word_nailed(
    progress: UserVocabularyProgress, *, now: datetime, zone: ZoneInfo, proofs: Proofs | None = None
) -> bool:
    from app.services.level_coverage import is_word_known

    return is_word_known(progress, now=now) and recall_of(progress, zone=zone, proofs=proofs).proven


def may_ask(
    progress: UserVocabularyProgress, *, now: datetime, today: date, zone: ZoneInfo, proofs: Proofs | None = None
) -> bool:
    """Whether today is a day on which an answer to this word would prove something."""

    from app.services.level_coverage import WORD_KNOWN_MIN_REPS, settled, word_retrievability
    from app.services.progress import vocabulary_progress_is_due

    last, chance = _aware(progress.last_review_date), word_retrievability(progress, now=now)
    if last is None or chance is None or chance < ASK_FROM:
        return False
    if int(progress.reps or 0) < WORD_KNOWN_MIN_REPS or not settled(progress):
        return False
    since = today - last.astimezone(zone).date()
    if since < timedelta(days=1) or (since < timedelta(days=APART) and not vocabulary_progress_is_due(progress, day_end(today, zone))):
        return False
    return not recall_of(progress, zone=zone, proofs=proofs).proven


def _aware(at: datetime | None) -> datetime | None:
    return at.replace(tzinfo=UTC) if at is not None and at.tzinfo is None else at


__all__ = [
    "APART", "DAYS", "RECALLED", "Proofs", "Recall", "asked_since", "day_end", "is_word_nailed", "may_ask", "missed_on", "proofs_of",
    "recall_of", "seen_at", "zone_of",
]
