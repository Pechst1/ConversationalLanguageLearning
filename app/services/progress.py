"""Business logic for learner vocabulary progress."""
from __future__ import annotations

import uuid
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta
from typing import Any

from sqlalchemy import and_, case, event, func, not_, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.db.models.progress import ReviewLog, UserVocabularyProgress
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.schemas.anki import AnkiCardUpdate
from app.services.chrome_language import user_mother_tongue
from app.services.glosses import gloss_payload
from app.services.lexicon_grammar import word_grammar, word_number
from app.services.srs import FSRSScheduler, ReviewOutcome, SchedulerState
from app.utils.cache import cache_backend

#: The cached «how many reviews are due» (``ProgressService.count_due_reviews``).
DUE_REVIEWS_NAMESPACE = "progress:due_reviews"
_FORGET_DUE_KEY = "due_reviews_forget"


def forget_due_review_counts(user_id: Any) -> None:
    """Drop every cached due count of one learner."""

    cache_backend.invalidate(DUE_REVIEWS_NAMESPACE, prefix=f"{user_id}:")


@event.listens_for(Session, "after_flush")
def _forget_due_counts_on_flush(session: Session, _context: Any) -> None:
    """#396: a write to a learner's progress rows drops that learner's cached due count.

    The count is cached for a minute. It used to be dropped by two of the write
    paths (``record_review``, ``record_context_credit``); the review page's own
    path (``EnhancedSRSService.process_review``) was not one of them, so Home
    went on counting cards the learner had just answered, and its number for the
    day's words differed from the review's. The write itself is the one place
    every path goes through: the count is dropped here, at the flush, and again
    once the learner's data is committed (a read in between may have cached the
    old rows).
    """

    touched = {
        obj.user_id
        for obj in (*session.new, *session.dirty, *session.deleted)
        if isinstance(obj, UserVocabularyProgress) and obj.user_id is not None
    }
    if not touched:
        return
    for user_id in touched:
        forget_due_review_counts(user_id)
    session.info.setdefault(_FORGET_DUE_KEY, set()).update(touched)


@event.listens_for(Session, "after_commit")
def _forget_due_counts_on_commit(session: Session) -> None:
    for user_id in session.info.pop(_FORGET_DUE_KEY, set()):
        forget_due_review_counts(user_id)


@event.listens_for(Session, "after_rollback")
def _drop_pending_due_forgets(session: Session) -> None:
    session.info.pop(_FORGET_DUE_KEY, None)


def as_aware_datetime(value: datetime | None) -> datetime | None:
    if value is None:
        return None
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value


def vocabulary_due_deadline(
    now: datetime | None = None,
    *,
    include_upcoming_days: int = 0,
) -> tuple[datetime, date]:
    """Return datetime/date due cutoffs with precise times taking precedence."""

    now = as_aware_datetime(now or datetime.now(UTC)) or datetime.now(UTC)
    upcoming_limit = now.date() + timedelta(days=max(0, include_upcoming_days))
    if include_upcoming_days <= 0:
        return now, upcoming_limit
    deadline = datetime.combine(upcoming_limit + timedelta(days=1), datetime.min.time(), tzinfo=UTC)
    return deadline, upcoming_limit


def vocabulary_due_filter(
    now: datetime | None = None,
    *,
    include_upcoming_days: int = 0,
):
    """SQL predicate for due vocabulary progress.

    Exact datetime fields are authoritative. Date-only due_date is a legacy
    fallback used only when both precise datetime fields are absent.
    """

    due_at_deadline, due_date_deadline = vocabulary_due_deadline(
        now,
        include_upcoming_days=include_upcoming_days,
    )
    return or_(
        UserVocabularyProgress.due_at <= due_at_deadline,
        and_(
            UserVocabularyProgress.due_at.is_(None),
            UserVocabularyProgress.next_review_date <= due_at_deadline,
        ),
        and_(
            UserVocabularyProgress.due_at.is_(None),
            UserVocabularyProgress.next_review_date.is_(None),
            or_(
                UserVocabularyProgress.due_date.is_(None),
                UserVocabularyProgress.due_date <= due_date_deadline,
            ),
        ),
    )


def vocabulary_progress_due_at(progress: UserVocabularyProgress) -> datetime | None:
    due_at = as_aware_datetime(progress.due_at)
    if due_at is not None:
        return due_at
    next_review = as_aware_datetime(progress.next_review_date)
    if next_review is not None:
        return next_review
    if progress.due_date is not None:
        return datetime.combine(progress.due_date, datetime.min.time(), tzinfo=UTC)
    return None


def vocabulary_progress_is_due(
    progress: UserVocabularyProgress,
    now: datetime | None = None,
    *,
    include_upcoming_days: int = 0,
) -> bool:
    due_at_deadline, due_date_deadline = vocabulary_due_deadline(
        now,
        include_upcoming_days=include_upcoming_days,
    )
    due_at = as_aware_datetime(progress.due_at)
    if due_at is not None:
        return due_at <= due_at_deadline
    next_review = as_aware_datetime(progress.next_review_date)
    if next_review is not None:
        return next_review <= due_at_deadline
    if progress.due_date is not None:
        return progress.due_date <= due_date_deadline
    return True


@dataclass(slots=True)
class QueueItem:
    """Representation of a queue entry returned to the API."""

    word: VocabularyWord
    progress: UserVocabularyProgress | None
    is_new: bool


class ProgressService:
    """High level helper for vocabulary progress workflows."""

    def __init__(self, db: Session, *, scheduler: FSRSScheduler | None = None) -> None:
        from app.services.vocab_fsrs import VocabularyFSRS

        self.db = db
        # WP-115a: vocabulary is scheduled by FSRS-4.5 (elapsed time, retrievability).
        self.scheduler = scheduler or VocabularyFSRS()

    @staticmethod
    def _queue_stopwords() -> set[str]:
        return {
            "le",
            "la",
            "les",
            "de",
            "des",
            "du",
            "un",
            "une",
            "et",
            "a",
            "au",
            "aux",
            "en",
            "dans",
            "que",
            "qui",
            "ce",
            "cet",
            "cette",
            "pour",
        }

    @staticmethod
    def _is_skippable_queue_word(word: str | None, *, stopwords: set[str]) -> bool:
        if not word:
            return True
        lowered = word.strip().lower()
        return len(lowered) <= 2 or lowered in stopwords

    @staticmethod
    def _shared_direction_filter(direction: str | None):
        if not direction:
            return None
        return or_(
            VocabularyWord.direction == direction,
            VocabularyWord.direction.is_(None),
        )

    @staticmethod
    def _shared_deck_filter(deck_name: str | None):
        if not deck_name:
            return None
        return VocabularyWord.deck_name == deck_name

    # ------------------------------------------------------------------
    # Query helpers
    # ------------------------------------------------------------------
    def _progress_query(self, user_id: User.id, word_id: int) -> select:
        return select(UserVocabularyProgress).where(
            and_(
                UserVocabularyProgress.user_id == user_id,
                UserVocabularyProgress.word_id == word_id,
            )
        )

    def get_progress(self, *, user_id: User.id, word_id: int) -> UserVocabularyProgress | None:
        """Return an existing progress row if present."""

        stmt = self._progress_query(user_id, word_id).options(joinedload(UserVocabularyProgress.word))
        return self.db.scalars(stmt).first()

    def get_or_create_progress(
        self, *, user_id: User.id, word_id: int
    ) -> UserVocabularyProgress:
        """Return an existing row or create a new one in-memory."""

        progress = self.db.scalars(self._progress_query(user_id, word_id)).first()
        if progress is not None:
            return progress

        progress = UserVocabularyProgress(user_id=user_id, word_id=word_id, state="new")
        try:
            with self.db.begin_nested():
                self.db.add(progress)
                self.db.flush([progress])
        except IntegrityError:
            progress = self.db.scalars(self._progress_query(user_id, word_id)).first()
            if progress is None:
                raise
        return progress

    def get_learning_queue(
        self,
        *,
        user: User,
        limit: int,
        now: datetime | None = None,
        new_word_budget: int | None = None,
        exclude_ids: set[int] | None = None,
        direction: str | None = None,
        deck_name: str | None = None,
    ) -> list[QueueItem]:
        """Return due and new words for a learner."""

        now = now or datetime.now(UTC)
        today = now.date()
        exclude_ids = exclude_ids or set()
        stopwords = self._queue_stopwords()
        target_language = (user.target_language or "fr").strip() or "fr"
        due_stmt = (
            select(UserVocabularyProgress)
            .options(joinedload(UserVocabularyProgress.word))
            .join(VocabularyWord, VocabularyWord.id == UserVocabularyProgress.word_id)
            .where(UserVocabularyProgress.user_id == user.id)
            .where(VocabularyWord.language == target_language)
            .where(vocabulary_due_filter(now))
        )
        direction_filter = self._shared_direction_filter(direction)
        deck_filter = self._shared_deck_filter(deck_name)
        if direction_filter is not None:
            due_stmt = due_stmt.where(direction_filter)
        if deck_filter is not None:
            due_stmt = due_stmt.where(deck_filter)
        due_stmt = due_stmt.order_by(
            UserVocabularyProgress.due_date.asc().nullsfirst(),
            UserVocabularyProgress.created_at.asc(),
        ).limit(limit)
        if exclude_ids:
            due_stmt = due_stmt.where(UserVocabularyProgress.word_id.notin_(exclude_ids))
        due_progress = list(self.db.scalars(due_stmt))
        seen_word_ids: set[int] = set()
        items: list[QueueItem] = []
        for progress in due_progress:
            word = progress.word
            if word is None or self._is_skippable_queue_word(word.word, stopwords=stopwords):
                continue
            if word.id in seen_word_ids:
                continue
            items.append(QueueItem(word=word, progress=progress, is_new=False))
            seen_word_ids.add(word.id)

        if len(items) < limit:
            upcoming_stmt = (
                select(UserVocabularyProgress)
                .options(joinedload(UserVocabularyProgress.word))
                .join(VocabularyWord, VocabularyWord.id == UserVocabularyProgress.word_id)
                .where(UserVocabularyProgress.user_id == user.id)
                .where(VocabularyWord.language == target_language)
                .where(UserVocabularyProgress.due_date.isnot(None))
                .where(UserVocabularyProgress.due_date > today)
            )
            if direction_filter is not None:
                upcoming_stmt = upcoming_stmt.where(direction_filter)
            if deck_filter is not None:
                upcoming_stmt = upcoming_stmt.where(deck_filter)
            if exclude_ids:
                upcoming_stmt = upcoming_stmt.where(
                    UserVocabularyProgress.word_id.notin_(exclude_ids)
                )
            if seen_word_ids:
                upcoming_stmt = upcoming_stmt.where(
                    UserVocabularyProgress.word_id.notin_(seen_word_ids)
                )
            upcoming_stmt = upcoming_stmt.order_by(
                UserVocabularyProgress.due_date.asc().nullslast(),
                UserVocabularyProgress.created_at.asc(),
            ).limit(limit - len(items))
            upcoming_progress = list(self.db.scalars(upcoming_stmt))
            for progress in upcoming_progress:
                if not progress.word or self._is_skippable_queue_word(
                    progress.word.word, stopwords=stopwords
                ):
                    continue
                items.append(QueueItem(word=progress.word, progress=progress, is_new=False))
                seen_word_ids.add(progress.word.id)
                if len(items) >= limit:
                    break

        if len(items) >= limit:
            return items

        words_seen_subquery = select(UserVocabularyProgress.word_id).where(
            UserVocabularyProgress.user_id == user.id
        )

        missing = limit - len(items)
        if new_word_budget is not None:
            missing = min(missing, new_word_budget)

        if missing <= 0:
            return items

        # New word selection below reuses the same stopword/length filter

        new_conditions = [
            not_(VocabularyWord.id.in_(words_seen_subquery)),
            VocabularyWord.language == target_language,
        ]
        if direction_filter is not None:
            new_conditions.append(direction_filter)
        if deck_filter is not None:
            new_conditions.append(deck_filter)
        new_word_stmt = select(VocabularyWord).where(and_(*new_conditions))
        if exclude_ids:
            new_word_stmt = new_word_stmt.where(VocabularyWord.id.notin_(exclude_ids))
        new_word_stmt = (
            new_word_stmt.where(func.length(VocabularyWord.word) > 2)
            .where(func.lower(VocabularyWord.word).notin_(stopwords))
            .order_by(
                VocabularyWord.frequency_rank.asc().nullslast(),
                VocabularyWord.difficulty_level.asc().nullslast(),
                func.lower(VocabularyWord.word).asc(),
            )
            .limit(missing)
        )
        new_words = list(self.db.scalars(new_word_stmt))

        items.extend(QueueItem(word=word, progress=None, is_new=True) for word in new_words)
        return items

    @staticmethod
    def _as_aware_datetime(value: datetime | None) -> datetime | None:
        return as_aware_datetime(value)

    def _progress_due_at(self, progress: UserVocabularyProgress) -> datetime | None:
        return vocabulary_progress_due_at(progress)

    def _fsrs_retrievability(
        self, progress: UserVocabularyProgress, *, now: datetime
    ) -> float | None:
        stability = progress.stability or progress.interval_days or progress.scheduled_days
        last_review = self._as_aware_datetime(progress.last_review_date)
        if not stability or stability <= 0 or last_review is None:
            return None
        elapsed_days = max(0.0, (now - last_review).total_seconds() / 86_400)
        decay = -0.5
        factor = 0.9 ** (1 / decay) - 1
        return max(0.0, min(1.0, (1 + factor * elapsed_days / stability) ** decay))

    def _recommendation_priority(
        self,
        *,
        progress: UserVocabularyProgress | None,
        word: VocabularyWord,
        bucket: str,
        now: datetime,
    ) -> tuple[float, float | None]:
        if progress is None:
            frequency_rank = word.frequency_rank or 5000
            frequency_bonus = max(0.0, 24.0 - min(frequency_rank, 5000) / 220)
            difficulty_bonus = max(0.0, 8.0 - float(word.difficulty_level or 1))
            return frequency_bonus + difficulty_bonus, None

        due_at = self._progress_due_at(progress)
        days_late = 0.0
        if due_at is not None:
            days_late = max(0.0, (now - due_at).total_seconds() / 86_400)
        retrievability = self._fsrs_retrievability(progress, now=now)
        retrievability_penalty = (1.0 - retrievability) * 42 if retrievability is not None else 18
        base = 100.0 if bucket == "due" else 54.0
        lapse_bonus = float(progress.lapses or 0) * 9
        difficulty_bonus = float(progress.difficulty or 0) * 3.2
        proficiency_bonus = max(0.0, 100.0 - float(progress.proficiency_score or 0)) / 4
        phase_bonus = 12.0 if (progress.phase or "").lower() in {"learn", "learning", "relearn"} else 0.0
        return (
            base + days_late * 7 + retrievability_penalty + lapse_bonus + difficulty_bonus + proficiency_bonus + phase_bonus,
            retrievability,
        )

    def _serialize_vocabulary_recommendation(
        self,
        *,
        word: VocabularyWord,
        progress: UserVocabularyProgress | None,
        bucket: str,
        now: datetime,
        native_language: str | None = None,
        level: str | None = None,
    ) -> dict[str, Any]:
        from app.services.recall_ladder import card_ladder

        priority_score, retrievability = self._recommendation_priority(
            progress=progress,
            word=word,
            bucket=bucket,
            now=now,
        )
        due_at = self._progress_due_at(progress) if progress else None
        return {
            "bucket": bucket,
            "word_id": word.id,
            "progress_id": str(progress.id) if progress else None,
            "word": word.word,
            "language": word.language,
            "direction": word.direction,
            "scheduler": progress.scheduler if progress else ("anki" if word.is_anki_card else "fsrs"),
            "state": progress.state if progress else "new",
            "phase": progress.phase if progress else None,
            "due_at": due_at,
            "next_review": progress.next_review_date if progress else None,
            "last_review": progress.last_review_date if progress else None,
            "scheduled_days": progress.scheduled_days if progress else None,
            "interval_days": progress.interval_days if progress else None,
            "stability": progress.stability if progress else None,
            "difficulty": progress.difficulty if progress else None,
            "retrievability": retrievability,
            "proficiency_score": progress.proficiency_score if progress else 0,
            "lapses": progress.lapses if progress else 0,
            "priority_score": round(priority_score, 3),
            "is_new": progress is None,
            "deck_name": word.deck_name,
            # WP-84: the lexicon fills what the card lacks (le / la on every noun).
            **dict(zip(("part_of_speech", "gender"), word_grammar(word), strict=True)),
            # «les gens», «les vacances»: a noun used in the plural only (owner request, 1 Nov).
            "number": word_number(word),
            "topic_tags": word.topic_tags or [],
            **gloss_payload(word, native_language),
            "example_sentence": word.example_sentence,
            # The catalogue's example translations are German: shown to a German
            # learner only (owner test 2026-09-30 — an English learner read German).
            "example_translation": word.example_translation
            if str(native_language or "").lower().startswith("de")
            else None,
            # WP-115b: the recall ladder — the card's format follows its memory.
            **card_ladder(progress, word, level=level),
        }

    def get_vocabulary_recommendations(
        self,
        *,
        user: User,
        limit: int = 12,
        due_limit: int = 6,
        fragile_limit: int = 3,
        new_limit: int = 3,
        direction: str | None = None,
        deck_name: str | None = None,
        include_upcoming_days: int = 0,
        include_shared_phrases: bool = False,
        now: datetime | None = None,
        exclude_new_word_ids: set[int] | None = None,
    ) -> dict[str, Any]:
        """Return due, fragile, and new words ranked by FSRS-style memory urgency.

        ``exclude_new_word_ids`` (WP-L6) are never offered as new: today's
        journey has reserved them, and a word is introduced once.
        """

        now = now or datetime.now(UTC)
        stopwords = self._queue_stopwords()
        target_language = (user.target_language or "fr").strip() or "fr"
        # WP-115b: a word the story taught (its catalogue row is tagged scene_lexicon,
        # with no deck and no direction) or one the learner kept from it is theirs to
        # drill. The filters below keep the old mission phrase bank out; they kept
        # the story's own words out too, so a word met in the story never reached the
        # drill (found by the walk, 2026-09-30).
        from sqlalchemy import Text, cast

        from app.services.kept_words import KEPT_PROVENANCE, SCENE_LEXICON_TAG

        story_word = or_(
            UserVocabularyProgress.provenance == KEPT_PROVENANCE,
            cast(VocabularyWord.topic_tags, Text).like(f"%{SCENE_LEXICON_TAG}%"),
        )
        # Content program 2026-10-03: the core list (A1 → C1) is the planned
        # supply of new words, synced into the catalogue at deploy time
        # (scripts/sync_core_lexicon.py). Its rows have no direction, like the story's.
        from app.services.core_lexicon import CORE_DECK, RETIRED_MARKER, band_level
        from app.services.journey_content import learner_level_band

        core_word = VocabularyWord.deck_name == CORE_DECK
        direction_filter = (
            self._shared_direction_filter(direction)
            if include_shared_phrases
            else (VocabularyWord.direction == direction if direction else None)
        )
        # Only the learner's own cards (the query that joins their progress) may admit
        # a story word with no direction; the catalogue's new words keep the old rule.
        own_direction_filter = (
            or_(direction_filter, and_(VocabularyWord.direction.is_(None), or_(story_word, core_word)))
            if direction_filter is not None and not include_shared_phrases
            else direction_filter
        )
        deck_filter = self._shared_deck_filter(deck_name)

        progress_stmt = (
            select(UserVocabularyProgress)
            .options(joinedload(UserVocabularyProgress.word))
            .join(VocabularyWord, VocabularyWord.id == UserVocabularyProgress.word_id)
            .where(UserVocabularyProgress.user_id == user.id)
            .where(VocabularyWord.language == target_language)
            .where(func.length(VocabularyWord.word) > 2)
            .where(func.lower(VocabularyWord.word).notin_(stopwords))
        )
        if not include_shared_phrases:
            progress_stmt = progress_stmt.where(
                or_(VocabularyWord.is_anki_card.is_(True), story_word, core_word)
            )
        if own_direction_filter is not None:
            progress_stmt = progress_stmt.where(own_direction_filter)
        if deck_filter is not None:
            progress_stmt = progress_stmt.where(deck_filter)
        progress_stmt = progress_stmt.order_by(
            UserVocabularyProgress.due_at.asc().nullsfirst(),
            UserVocabularyProgress.next_review_date.asc().nullsfirst(),
            UserVocabularyProgress.due_date.asc().nullsfirst(),
            UserVocabularyProgress.created_at.asc(),
        ).limit(max(80, limit * 6))

        progress_rows = list(self.db.scalars(progress_stmt))
        due_candidates: list[dict[str, Any]] = []
        fragile_candidates: list[dict[str, Any]] = []
        seen_keys: set[tuple[str, str | None]] = set()

        for progress in progress_rows:
            word = progress.word
            if word is None or self._is_skippable_queue_word(word.word, stopwords=stopwords):
                continue
            dedupe_key = ((word.normalized_word or word.word).strip().lower(), word.direction)
            if dedupe_key in seen_keys:
                continue
            seen_keys.add(dedupe_key)

            is_due = vocabulary_progress_is_due(
                progress,
                now,
                include_upcoming_days=include_upcoming_days,
            )
            # "Fragile" is the shaky-but-not-due shelf. It read no dates at
            # all, so every card the learner had just rated matched it (a rated
            # card is in a learning phase, or has a lapse) and the deck refilled
            # with the words that had only now left it — the count went up while
            # the learner worked. A card already reviewed today and not yet due
            # has had its turn.
            last_review = self._as_aware_datetime(progress.last_review_date)
            reviewed_today = last_review is not None and last_review >= now - timedelta(hours=12)
            fragile = not reviewed_today and (
                (progress.lapses or 0) > 0
                or (progress.proficiency_score or 0) < 50
                or 0 < float(progress.stability or 0) < 3
                or float(progress.difficulty or 0) >= 7
                or (progress.phase or "").lower() in {"learn", "learning", "relearn"}
            )
            if is_due:
                due_candidates.append(
                    self._serialize_vocabulary_recommendation(
                        word=word,
                        progress=progress,
                        bucket="due",
                        now=now,
                        native_language=user_mother_tongue(user),
                        level=getattr(user, "proficiency_level", None),
                    )
                )
            elif fragile:
                fragile_candidates.append(
                    self._serialize_vocabulary_recommendation(
                        word=word,
                        progress=progress,
                        bucket="fragile",
                        now=now,
                    )
                )

        due_candidates.sort(key=lambda item: item["priority_score"], reverse=True)
        fragile_candidates.sort(key=lambda item: item["priority_score"], reverse=True)

        selected_due = due_candidates[:due_limit]
        selected_fragile = fragile_candidates[:fragile_limit]
        used_word_ids = {item["word_id"] for item in selected_due + selected_fragile}

        words_seen_subquery = select(UserVocabularyProgress.word_id).where(
            UserVocabularyProgress.user_id == user.id
        )
        # A word the learner already has a card for — from any deck — is not new.
        lemmas_seen_subquery = (
            select(VocabularyWord.normalized_word)
            .join(UserVocabularyProgress, UserVocabularyProgress.word_id == VocabularyWord.id)
            .where(UserVocabularyProgress.user_id == user.id)
        )
        # The core list starts at the learner's own band and climbs in list order.
        core_new = and_(
            core_word,
            VocabularyWord.difficulty_level >= band_level(learner_level_band(user)),
            # A lemma the list dropped keeps its row for the learners who have the
            # card, but is never introduced again (#1152: the bare «excusez»).
            or_(VocabularyWord.card_id.is_(None), VocabularyWord.card_id != RETIRED_MARKER),
            # Grammar words (mais, donc, avec…) are taught by the grammar units.
            or_(VocabularyWord.part_of_speech.is_(None), VocabularyWord.part_of_speech != "function"),
        )
        new_conditions = [
            not_(VocabularyWord.id.in_(words_seen_subquery)),
            or_(not_(core_word), not_(VocabularyWord.normalized_word.in_(lemmas_seen_subquery))),
            VocabularyWord.language == target_language,
            func.length(VocabularyWord.word) > 2,
            func.lower(VocabularyWord.word).notin_(stopwords),
        ]
        # A word a story scene taught this learner (glossed, in a sentence) and
        # that they have not practised yet comes first: met words are the
        # cheapest to keep, and skipping the day's practice no longer loses them.
        from app.db.models.session import WordInteraction
        from app.services.kept_words import SCENE_LEXICON_INTERACTION_TYPE

        met_in_story = select(WordInteraction.word_id).where(
            WordInteraction.user_id == user.id,
            WordInteraction.interaction_type == SCENE_LEXICON_INTERACTION_TYPE,
        )
        met_word = VocabularyWord.id.in_(met_in_story)
        if not include_shared_phrases:
            new_conditions.append(or_(VocabularyWord.is_anki_card.is_(True), core_new, met_word))
        else:
            new_conditions.append(or_(not_(core_word), core_new, met_word))
        if direction_filter is not None:
            new_conditions.append(
                or_(
                    direction_filter,
                    and_(or_(core_word, met_word), VocabularyWord.direction.is_(None)),
                )
            )
        if deck_filter is not None:
            new_conditions.append(deck_filter)

        new_count_stmt = select(func.count(VocabularyWord.id)).where(and_(*new_conditions))
        new_count = int(self.db.scalar(new_count_stmt) or 0)
        new_stmt = select(VocabularyWord).where(and_(*new_conditions))
        excluded_new = set(used_word_ids) | set(exclude_new_word_ids or ())
        if excluded_new:
            new_stmt = new_stmt.where(VocabularyWord.id.notin_(excluded_new))
        base_order = (
            # An imported deck is the learner's own choice of curriculum; the
            # core list fills in after it, and is the whole supply without one.
            case((met_word, 0), else_=1).asc(),
            case((core_word, 1), else_=0).asc(),
            VocabularyWord.frequency_rank.asc().nullslast(),
            VocabularyWord.difficulty_level.asc().nullslast(),
            func.lower(VocabularyWord.word).asc(),
        )
        new_words = self._ordered_new_words(
            user=user,
            new_stmt=new_stmt,
            base_order=base_order,
            new_limit=new_limit,
            core_word=core_word,
            met_in_story=met_in_story,
        ) if new_limit > 0 else []
        selected_new = [
            self._serialize_vocabulary_recommendation(
                word=word,
                progress=None,
                bucket="new",
                now=now,
                native_language=user_mother_tongue(user),
                level=getattr(user, "proficiency_level", None),
            )
            for word in new_words
        ]

        items = (selected_due + selected_fragile + selected_new)[:limit]
        return {
            "summary": {
                "due": len(due_candidates),
                "fragile": len(fragile_candidates),
                "new": new_count,
                "total": len(due_candidates) + len(fragile_candidates) + new_count,
            },
            "items": items,
            "algorithm": "fsrs_retrievability_v1",
        }

    def _ordered_new_words(
        self,
        *,
        user: User,
        new_stmt: Any,
        base_order: tuple[Any, ...],
        new_limit: int,
        core_word: Any,
        met_in_story: Any,
    ) -> list[VocabularyWord]:
        """WP-131: one batch of new words — the list's order, plus scene relevance
        and basic diversity (:func:`app.services.word_order.order_new_words`).

        Three deterministic reads: a window of the list in its own order, the
        season's words at the learner's level, and the curated (not corpus) words
        that can stand between corpus words. The same lemma in an imported deck
        and in the core list is introduced once.
        """

        from sqlalchemy import Text, cast

        from app.services.core_lexicon import CORE_DECK, CORPUS_TAG, SUB_BANDS, band_level
        from app.services.journey_content import learner_level_band
        from app.services.season_lexicon import season_words
        from app.services.word_order import NewWord, order_new_words

        window = max(new_limit * 6, 48)
        rows: list[VocabularyWord] = list(self.db.scalars(new_stmt.order_by(*base_order).limit(window)))
        corpus_word = cast(VocabularyWord.topic_tags, Text).like(f"%{CORPUS_TAG}%")
        # The other two streams stay inside the sub-band the list has reached: the
        # level gate counts a sub-band's own words, so the story may reorder the
        # sub-band but never pull the next one forward (the A1 walk lost a third
        # of its A1.1 coverage when it did).
        sub_band = next(
            (
                tag
                for word in rows
                if word.deck_name == CORE_DECK
                for tag in (word.topic_tags or [])
                if tag in SUB_BANDS
            ),
            None,
        )
        same_sub_band = (
            # «A1.1» is no substring of any other tag; no quotes, so the pattern
            # reads the same on SQLite's JSON text and PostgreSQL's array text.
            cast(VocabularyWord.topic_tags, Text).like(f"%{sub_band}%") if sub_band else None
        )
        story = sorted(season_words(learner_level_band(user)))
        if story and same_sub_band is not None:
            rows += list(
                self.db.scalars(
                    new_stmt.where(
                        core_word,
                        VocabularyWord.normalized_word.in_(story),
                        same_sub_band,
                        # The story's words never pull the drill above the learner's band.
                        VocabularyWord.difficulty_level <= band_level(learner_level_band(user)),
                    )
                    .order_by(*base_order)
                    .limit(new_limit * 2)
                )
            )
        if same_sub_band is not None:
            rows += list(
                self.db.scalars(
                    new_stmt.where(core_word, not_(corpus_word), same_sub_band)
                    .order_by(*base_order)
                    .limit(new_limit * 2)
                )
            )
        ids = [int(word.id) for word in rows]
        met_ids = {
            int(value)
            for value in self.db.scalars(
                select(VocabularyWord.id).where(VocabularyWord.id.in_(ids), VocabularyWord.id.in_(met_in_story))
            )
        } if ids else set()
        story_lemmas = set(story)
        by_id: dict[int, VocabularyWord] = {}
        candidates: list[NewWord] = []
        lemmas: set[str] = set()
        for word in rows:
            key = (word.normalized_word or word.word or "").strip().lower()
            if int(word.id) in by_id or key in lemmas:
                continue
            lemmas.add(key)
            by_id[int(word.id)] = word
            tags = [str(tag) for tag in (word.topic_tags or [])]
            candidates.append(
                NewWord(
                    word_id=int(word.id),
                    lemma=key,
                    numeral=str(word.part_of_speech or "") == "number",
                    met=int(word.id) in met_ids,
                    season=word.deck_name == CORE_DECK and key in story_lemmas,
                    corpus=CORPUS_TAG in tags,
                )
            )
        return [by_id[item.word_id] for item in order_new_words(candidates, new_limit)]

    def _serialize_vocabulary_word_for_context(
        self,
        *,
        user: User,
        word: VocabularyWord,
        bucket: str,
        now: datetime,
    ) -> dict[str, Any]:
        progress = self.get_progress(user_id=user.id, word_id=word.id)
        return self._serialize_vocabulary_recommendation(
            word=word,
            progress=progress,
            bucket=bucket,
            now=now,
            native_language=user_mother_tongue(user),
            level=getattr(user, "proficiency_level", None),
        )

    def _context_word_query(
        self,
        *,
        user: User,
        direction: str | None,
    ):
        target_language = "de" if direction == "de_to_fr" else (user.target_language or "fr").strip() or "fr"
        query = (
            self.db.query(VocabularyWord)
            .filter(VocabularyWord.is_anki_card.is_(True))
            .filter(VocabularyWord.language == target_language)
            .filter(func.length(VocabularyWord.word) > 2)
            .filter(func.lower(VocabularyWord.word).notin_(self._queue_stopwords()))
        )
        if direction:
            query = query.filter(VocabularyWord.direction == direction)
        return query

    def _topic_compatible_vocabulary(
        self,
        *,
        user: User,
        topic_tags: list[str],
        direction: str | None,
        limit: int,
        exclude_word_ids: set[int],
        now: datetime,
    ) -> list[dict[str, Any]]:
        normalized_tags = {tag.strip().lower() for tag in topic_tags if tag and tag.strip()}
        if limit <= 0 or not normalized_tags:
            return []

        candidates = (
            self._context_word_query(user=user, direction=direction)
            .order_by(
                VocabularyWord.frequency_rank.asc().nullslast(),
                VocabularyWord.difficulty_level.asc().nullslast(),
                func.lower(VocabularyWord.word).asc(),
            )
            .limit(max(limit * 12, 60))
            .all()
        )
        selected: list[dict[str, Any]] = []
        for word in candidates:
            if word.id in exclude_word_ids:
                continue
            word_tags = {tag.strip().lower() for tag in (word.topic_tags or []) if tag and tag.strip()}
            if not normalized_tags.intersection(word_tags):
                continue
            selected.append(
                self._serialize_vocabulary_word_for_context(
                    user=user,
                    word=word,
                    bucket="topic",
                    now=now,
                )
            )
            exclude_word_ids.add(word.id)
            if len(selected) >= limit:
                break
        return selected

    def _linked_vocabulary(
        self,
        *,
        user: User,
        linked_word_ids: list[int],
        limit: int,
        exclude_word_ids: set[int],
        now: datetime,
    ) -> list[dict[str, Any]]:
        ordered_ids = [int(word_id) for word_id in linked_word_ids if word_id]
        if limit <= 0 or not ordered_ids:
            return []

        words = (
            self.db.query(VocabularyWord)
            .filter(VocabularyWord.id.in_(ordered_ids))
            .all()
        )
        words_by_id = {word.id: word for word in words}
        selected: list[dict[str, Any]] = []
        for word_id in ordered_ids:
            word = words_by_id.get(word_id)
            if not word or word.id in exclude_word_ids:
                continue
            selected.append(
                self._serialize_vocabulary_word_for_context(
                    user=user,
                    word=word,
                    bucket="linked",
                    now=now,
                )
            )
            exclude_word_ids.add(word.id)
            if len(selected) >= limit:
                break
        return selected

    @staticmethod
    def _with_review_reason(item: dict[str, Any], language: str) -> dict[str, Any]:
        from app.services.recommendation_reasons import recommendation_reason

        return {
            **item,
            "recommendation_reason": recommendation_reason(
                "review",
                language=language,
                bucket=item.get("bucket"),
                due_at=item.get("due_at"),
                lapses=item.get("lapses"),
                retrievability=item.get("retrievability"),
                anchor=item.get("anchor"),
            ),
        }

    def vocabulary_due_context_from_batch(
        self,
        *,
        user: User,
        items: list[dict[str, Any]],
        now: datetime | None = None,
    ) -> dict[str, Any]:
        """WP-154: the due-context payload for cards already dealt, in their order.

        ``items`` are a stored drill batch's remaining cards
        (:mod:`app.services.drill_batch`): ``{"word_id", "list", "bucket"}``. Each
        card is serialized as the deal serialized it — a new word without
        progress, a fragile one without the learner's language — so the deck a
        reload paints is the deck that was dealt, less what was answered.
        """

        from app.services.chrome_language import user_chrome_language
        from app.services.drill_batch import PAYLOAD_LISTS

        now = now or datetime.now(UTC)
        reason_language = user_chrome_language(user)
        ids = [int(item["word_id"]) for item in items]
        words = (
            {int(word.id): word for word in self.db.scalars(select(VocabularyWord).where(VocabularyWord.id.in_(ids)))}
            if ids
            else {}
        )
        progress = (
            {
                int(row.word_id): row
                for row in self.db.scalars(
                    select(UserVocabularyProgress).where(
                        UserVocabularyProgress.user_id == user.id,
                        UserVocabularyProgress.word_id.in_(ids),
                    )
                )
            }
            if ids
            else {}
        )
        lists: dict[str, list[dict[str, Any]]] = {name: [] for name in PAYLOAD_LISTS}
        for item in items:
            word_id = int(item["word_id"])
            word = words.get(word_id)
            name = str(item.get("list") or "")
            if word is None or name not in lists:
                continue
            bucket = str(item.get("bucket") or "new")
            learner = (
                {}
                if bucket == "fragile"
                else {"native_language": user_mother_tongue(user), "level": getattr(user, "proficiency_level", None)}
            )
            serialized = self._serialize_vocabulary_recommendation(
                word=word,
                progress=None if name == "new_words" else progress.get(word_id),
                bucket=bucket,
                now=now,
                **learner,
            )
            lists[name].append(self._with_review_reason(serialized, reason_language))
        return {
            "summary": {
                "due": len(lists["due_words"]),
                "due_total": len(lists["due_words"]),
                "fragile": len(lists["fragile_words"]),
                "new": len(lists["new_words"]),
                "topic_compatible": len(lists["topic_compatible_words"]),
                "linked": len(lists["linked_words"]),
                "total": sum(len(values) for values in lists.values()),
            },
            **lists,
            "algorithm": "fsrs_retrievability_v1",
        }

    def get_vocabulary_due_context(
        self,
        *,
        user: User,
        limit: int = 12,
        due_limit: int = 4,
        fragile_limit: int = 4,
        new_limit: int = 4,
        topic_limit: int = 4,
        linked_limit: int = 4,
        direction: str | None = "fr_to_de",
        topic_tags: list[str] | None = None,
        linked_word_ids: list[int] | None = None,
        now: datetime | None = None,
        exclude_new_word_ids: set[int] | None = None,
    ) -> dict[str, Any]:
        """Return a bucketed vocabulary bundle for contextual mobile surfaces."""

        now = now or datetime.now(UTC)
        recommendations = self.get_vocabulary_recommendations(
            user=user,
            limit=limit,
            due_limit=due_limit,
            fragile_limit=fragile_limit,
            new_limit=new_limit,
            direction=direction,
            now=now,
            exclude_new_word_ids=exclude_new_word_ids,
        )
        from app.services.chrome_language import user_chrome_language

        reason_language = user_chrome_language(user)

        def with_reason(item: dict[str, Any]) -> dict[str, Any]:
            return self._with_review_reason(item, reason_language)

        due_words = [with_reason(item) for item in recommendations["items"] if item["bucket"] == "due"][:due_limit]
        fragile_words = [
            with_reason(item) for item in recommendations["items"] if item["bucket"] == "fragile"
        ][:fragile_limit]
        new_words = [with_reason(item) for item in recommendations["items"] if item["bucket"] == "new"][:new_limit]
        used_word_ids = {item["word_id"] for item in due_words + fragile_words + new_words}
        # WP-131: a word today's journey reserved is introduced by the journey —
        # never by the drill, not even as a «linked» or «topic» card.
        used_word_ids |= {int(word_id) for word_id in exclude_new_word_ids or ()}

        linked_words = self._linked_vocabulary(
            user=user,
            linked_word_ids=linked_word_ids or [],
            limit=linked_limit,
            exclude_word_ids=used_word_ids,
            now=now,
        )
        linked_words = [with_reason({**item, "bucket": item.get("bucket") or "linked"}) for item in linked_words]
        topic_compatible_words = self._topic_compatible_vocabulary(
            user=user,
            topic_tags=topic_tags or [],
            direction=direction,
            limit=topic_limit,
            exclude_word_ids=used_word_ids,
            now=now,
        )
        topic_compatible_words = [
            with_reason({**item, "bucket": item.get("bucket") or "topic_compatible"})
            for item in topic_compatible_words
        ]
        total = (
            len(due_words)
            + len(fragile_words)
            + len(new_words)
            + len(topic_compatible_words)
            + len(linked_words)
        )
        return {
            "summary": {
                "due": len(due_words),
                # `due` is capped by due_limit (La Une asks for 1); the unsliced
                # candidate count is what a "N mots à revoir" line must print.
                "due_total": int((recommendations.get("summary") or {}).get("due", len(due_words))),
                "fragile": len(fragile_words),
                "new": len(new_words),
                "topic_compatible": len(topic_compatible_words),
                "linked": len(linked_words),
                "total": total,
            },
            "due_words": due_words,
            "fragile_words": fragile_words,
            "new_words": new_words,
            "topic_compatible_words": topic_compatible_words,
            "linked_words": linked_words,
            "algorithm": recommendations.get("algorithm", "fsrs_retrievability_v1"),
        }

    def sample_vocabulary(
        self,
        *,
        user: User,
        limit: int,
        exclude_ids: set[int] | None = None,
        direction: str | None = None,
        deck_name: str | None = None,
    ) -> list[VocabularyWord]:
        stopwords = self._queue_stopwords()
        target_language = (user.target_language or "fr").strip() or "fr"
        query = (
            self.db.query(VocabularyWord)
            .filter(func.length(VocabularyWord.word) > 2)
            .filter(func.lower(VocabularyWord.word).notin_(stopwords))
            .filter(VocabularyWord.language == target_language)
        )
        direction_filter = self._shared_direction_filter(direction)
        if direction_filter is not None:
            query = query.filter(direction_filter)
        deck_filter = self._shared_deck_filter(deck_name)
        if deck_filter is not None:
            query = query.filter(deck_filter)
        if exclude_ids:
            query = query.filter(~VocabularyWord.id.in_(exclude_ids))
        query = query.order_by(
            VocabularyWord.frequency_rank.asc().nullslast(),
            VocabularyWord.difficulty_level.asc().nullslast(),
            func.lower(VocabularyWord.word).asc(),
        ).limit(limit)
        return list(query.all())

    def list_anki_progress(self, *, user: User, direction: str | None = None) -> list[dict[str, Any]]:
        """Return Anki-imported vocabulary with the learner's progress metadata."""

        stmt = (
            select(VocabularyWord, UserVocabularyProgress)
            .select_from(VocabularyWord)
            .join(
                UserVocabularyProgress,
                and_(
                    UserVocabularyProgress.word_id == VocabularyWord.id,
                    UserVocabularyProgress.user_id == user.id,
                ),
                isouter=True,
            )
            .where(VocabularyWord.is_anki_card.is_(True))
        )
        if direction:
            stmt = stmt.where(VocabularyWord.direction == direction)
        stmt = stmt.order_by(
            VocabularyWord.direction.asc().nullsfirst(),
            func.lower(VocabularyWord.word).asc(),
        )

        rows = self.db.execute(stmt).all()
        results: list[dict[str, Any]] = []
        for word, progress in rows:
            learning_stage = "new"
            state = "new"
            ease_factor = None
            interval_days = None
            due_at = None
            due_date = None
            next_review = None
            last_review = None
            reps = 0
            lapses = 0
            proficiency = 0
            scheduler = None
            progress_difficulty = None

            if progress is not None:
                learning_stage = progress.phase or "new"
                state = progress.state or "new"
                ease_factor = progress.ease_factor
                interval_days = progress.interval_days
                due_at = progress.due_at
                due_date = progress.due_date
                next_review = progress.next_review_date
                last_review = progress.last_review_date
                reps = progress.reps or 0
                lapses = progress.lapses or 0
                proficiency = progress.proficiency_score or 0
                scheduler = progress.scheduler
                progress_difficulty = progress.difficulty

            translation_hint = word.english_translation
            if word.direction == "fr_to_de":
                translation_hint = word.german_translation or translation_hint
            elif word.direction == "de_to_fr":
                translation_hint = word.french_translation or translation_hint

            results.append(
                {
                    "word_id": word.id,
                    "word": word.word,
                    "language": word.language,
                    "direction": word.direction,
                    "french_translation": word.french_translation,
                    "german_translation": word.german_translation,
                    "deck_name": word.deck_name,
                    "difficulty_level": word.difficulty_level,
                    "english_translation": translation_hint,
                    "learning_stage": learning_stage,
                    "state": state,
                    "ease_factor": ease_factor,
                    "interval_days": interval_days,
                    "due_at": due_at,
                    "due_date": due_date,
                    "next_review": next_review,
                    "last_review": last_review,
                    "reps": reps,
                    "lapses": lapses,
                    "proficiency_score": proficiency,
                    "scheduler": scheduler,
                    "progress_difficulty": progress_difficulty,
                }
            )

        return results

    def anki_progress_summary(self, *, user: User) -> dict[str, Any]:
        """Aggregate progress statistics for Anki cards."""

        records = self.list_anki_progress(user=user)
        now = datetime.now(UTC)

        stage_map = {
            "new": {"labels": {"new"}},
            "learning": {"labels": {"learn", "learning"}},
            "review": {"labels": {"review"}},
            "relearn": {"labels": {"relearn"}},
        }

        def normalize_stage(stage: str | None) -> str:
            base = (stage or "new").lower()
            for key, info in stage_map.items():
                if base in info["labels"]:
                    return key
            return "other"

        def parse_datetime(value: Any) -> datetime | None:
            if isinstance(value, datetime):
                return as_aware_datetime(value)
            if isinstance(value, str):
                try:
                    return as_aware_datetime(datetime.fromisoformat(value))
                except ValueError:
                    return None
            return None

        def parse_date(value: Any) -> date | None:
            if isinstance(value, date) and not isinstance(value, datetime):
                return value
            if isinstance(value, str):
                try:
                    return date.fromisoformat(value)
                except ValueError:
                    return None
            return None

        def record_is_due(record: dict[str, Any]) -> bool:
            due_at = parse_datetime(record.get("due_at"))
            if due_at is not None:
                return due_at <= now
            next_review = parse_datetime(record.get("next_review"))
            if next_review is not None:
                return next_review <= now
            due_date = parse_date(record.get("due_date"))
            return bool(due_date and due_date <= now.date())

        overall_counts = {"new": 0, "learning": 0, "review": 0, "relearn": 0, "other": 0}
        overall_due = 0
        direction_keys = ["fr_to_de", "de_to_fr"]
        direction_summary: dict[str, dict[str, Any]] = {
            key: {
                "direction": key,
                "total": 0,
                "due_today": 0,
                "stage_counts": {"new": 0, "learning": 0, "review": 0, "relearn": 0, "other": 0},
            }
            for key in direction_keys
        }

        for record in records:
            direction = record.get("direction")
            stage_key = normalize_stage(record.get("learning_stage"))
            is_due = record_is_due(record)

            overall_counts[stage_key] = overall_counts.get(stage_key, 0) + 1
            if is_due:
                overall_due += 1

            if direction in direction_summary:
                summary = direction_summary[direction]
                summary["total"] += 1
                summary["stage_counts"][stage_key] = summary["stage_counts"].get(stage_key, 0) + 1
                if is_due:
                    summary["due_today"] += 1

        total_cards = sum(overall_counts.values())
        chart_data = [
            {"stage": key, "value": overall_counts.get(key, 0)}
            for key in ["new", "learning", "review", "relearn", "other"]
            if overall_counts.get(key, 0) > 0
        ]

        return {
            "total_cards": total_cards,
            "due_today": overall_due,
            "stage_totals": overall_counts,
            "chart": chart_data,
            "directions": direction_summary,
        }

    def count_due_reviews(
        self,
        user_id: uuid.UUID,
        now: datetime | None = None,
        direction: str | None = None,
        include_upcoming_days: int = 0,
        deck_name: str | None = None,
    ) -> int:
        """Return how many reviews are currently due for the learner."""

        now = now or datetime.now(UTC)
        today = now.date()
        cache_key = (
            f"{user_id}:{direction or 'all'}:{deck_name or 'all'}:"
            f"{today.isoformat()}:{include_upcoming_days}"
        )
        cached = cache_backend.get(DUE_REVIEWS_NAMESPACE, cache_key)
        if cached is not None:
            return int(cached)

        query = (
            self.db.query(func.count(UserVocabularyProgress.id))
            .join(VocabularyWord, VocabularyWord.id == UserVocabularyProgress.word_id)
            .filter(
                UserVocabularyProgress.user_id == user_id,
                vocabulary_due_filter(now, include_upcoming_days=include_upcoming_days),
            )
        )
        if direction:
            query = query.filter(VocabularyWord.direction == direction)
        if deck_name:
            query = query.filter(VocabularyWord.deck_name == deck_name)
        count = query.scalar()
        result = int(count or 0)
        cache_backend.set(DUE_REVIEWS_NAMESPACE, cache_key, result, ttl_seconds=60)
        return result

    def calculate_new_word_budget(
        self,
        user_id: uuid.UUID,
        session_capacity: int,
        now: datetime | None = None,
        direction: str | None = None,
        deck_name: str | None = None,
    ) -> int:
        """Determine how many new words can be introduced in the current session."""

        due_reviews = self.count_due_reviews(
            user_id,
            now=now,
            direction=direction,
            deck_name=deck_name,
        )
        if due_reviews >= session_capacity:
            return 0

        remaining_capacity = session_capacity - due_reviews
        max_new_words = int(session_capacity * 0.5)
        new_word_budget = min(remaining_capacity, max_new_words)
        return max(0, new_word_budget)

    def calculate_review_performance(
        self,
        user_id: uuid.UUID,
        lookback_days: int = 7,
        now: datetime | None = None,
        direction: str | None = None,
        deck_name: str | None = None,
    ) -> float:
        """Calculate a learner's recent review performance score."""

        now = now or datetime.now(UTC)
        cutoff_date = now - timedelta(days=lookback_days)
        query = (
            self.db.query(ReviewLog)
            .join(UserVocabularyProgress)
            .join(VocabularyWord, VocabularyWord.id == UserVocabularyProgress.word_id)
            .filter(
                UserVocabularyProgress.user_id == user_id,
                ReviewLog.review_date >= cutoff_date,
            )
        )
        if direction:
            query = query.filter(VocabularyWord.direction == direction)
        if deck_name:
            query = query.filter(VocabularyWord.deck_name == deck_name)
        recent_reviews = query.all()

        if not recent_reviews:
            return 0.5

        rating_to_score = {3: 1.0, 2: 0.66, 1: 0.33, 0: 0.0}
        total_score = sum(rating_to_score.get(review.rating, 0.0) for review in recent_reviews)
        return total_score / len(recent_reviews)

    def calculate_adaptive_review_ratio(
        self,
        user_id: uuid.UUID,
        direction: str | None = None,
        deck_name: str | None = None,
    ) -> float:
        """Return the desired review ratio based on learner performance."""

        performance = self.calculate_review_performance(
            user_id,
            direction=direction,
            deck_name=deck_name,
        )
        if performance < 0.5:
            return 0.75
        if performance < 0.7:
            return 0.60
        return 0.45

    # ------------------------------------------------------------------
    # Review helpers
    # ------------------------------------------------------------------
    def _state_from_progress(self, progress: UserVocabularyProgress) -> SchedulerState:
        return SchedulerState(
            stability=progress.stability or 0.0,
            difficulty=progress.difficulty or 5.0,
            reps=progress.reps or 0,
            lapses=progress.lapses or 0,
            scheduled_days=progress.scheduled_days or 0,
            state=progress.state or "new",
        )

    def record_review(
        self,
        *,
        user: User,
        word: VocabularyWord,
        rating: int,
        now: datetime | None = None,
        source: str | None = None,
        review_format: str | None = None,
        direction: str | None = None,
    ) -> tuple[UserVocabularyProgress, ReviewLog, ReviewOutcome]:
        """Persist a learner review and return the updated progress.

        WP-115a: ``source``/``format``/``direction`` say what the review was, so
        retention can be read per kind of answer and per place."""

        now = now or datetime.now(UTC)
        progress = self.get_or_create_progress(user_id=user.id, word_id=word.id)
        previous_schedule = progress.scheduled_days
        state = self._state_from_progress(progress)
        from app.services.vocab_fsrs import prediction

        predicted_r, elapsed_exact = prediction(progress.stability, progress.reps, progress.last_review_date, now)
        outcome = self.scheduler.review(
            state=state,
            rating=rating,
            last_review_at=progress.last_review_date,
            now=now,
        )

        progress.stability = outcome.stability
        progress.difficulty = outcome.difficulty
        progress.elapsed_days = outcome.elapsed_days
        progress.scheduled_days = outcome.scheduled_days
        progress.state = outcome.state
        progress.mark_review(review_date=now, next_review=outcome.next_review, rating=rating)
        progress.updated_at = now

        review_log = ReviewLog(
            progress=progress,
            rating=rating,
            review_date=now,
            state_transition=f"{state.state}->{outcome.state}",
            source=(source or None) and str(source)[:24],
            format=(review_format or None) and str(review_format)[:24],
            direction=(direction or None) and str(direction)[:16],
            predicted_r=predicted_r,
            elapsed_days_exact=elapsed_exact,
        )
        review_log.set_schedule_transition(before=previous_schedule, after=outcome.scheduled_days)

        self.db.add(review_log)
        self.db.flush([progress, review_log])
        forget_due_review_counts(user.id)
        return progress, review_log, outcome

    def record_context_credit(
        self,
        *,
        user: User,
        word: VocabularyWord,
        event_type: str,
        now: datetime | None = None,
        source: str | None = None,
        review_format: str | None = None,
    ) -> UserVocabularyProgress:
        """Apply lightweight vocabulary credit from contextual use outside flashcards."""

        now = now or datetime.now(UTC)
        logged = {"source": source}
        progress = self.get_or_create_progress(user_id=user.id, word_id=word.id)
        event = str(event_type or "seen_context").lower()

        # WP-115a: the grade is earned from the kind of answer. Recalling the word
        # unaided is «Good»; recognising it among options is weaker evidence and is
        # «Hard». «Easy» needs the answer's speed and is not earned yet.
        if event in {"produced_correct", "used_correctly", "free_production_correct"}:
            progress, _, _ = self.record_review(
                user=user, word=word, rating=2, now=now, review_format=review_format or "production", **logged
            )
            progress.record_usage(correct=True, is_new=(progress.reps or 0) <= 1)
        elif event in {"recognized", "translated", "recognition"}:
            progress, _, _ = self.record_review(
                user=user, word=word, rating=1, now=now, review_format=review_format or "recognition", **logged
            )
            progress.times_seen = (progress.times_seen or 0) + 1
            progress.adjust_proficiency(5)
        elif event in {"produced_incorrect", "used_incorrectly", "incorrect"}:
            progress, _, _ = self.record_review(
                user=user, word=word, rating=0, now=now, review_format=review_format or "production", **logged
            )
            progress.record_usage(correct=False)
            progress.state = "relearning"
            progress.phase = "relearn"
            progress.next_review_date = now
            progress.due_date = now.date()
            progress.updated_at = now
        else:
            progress.times_seen = (progress.times_seen or 0) + 1
            progress.adjust_proficiency(1)
            if not progress.next_review_date:
                progress.next_review_date = now + timedelta(days=3)
                progress.due_date = progress.next_review_date.date()
            if (progress.state or "new") == "new":
                progress.state = "learning"
            progress.updated_at = now

        self.db.add(progress)
        self.db.flush([progress])
        forget_due_review_counts(user.id)
        return progress

    # ------------------------------------------------------------------
    # Aggregation helpers
    # ------------------------------------------------------------------
    def sync_anki_progress(self, *, user: User, cards: list[AnkiCardUpdate]) -> dict[str, int]:
        """Sync progress from AnkiConnect updates."""
        stats = {"updated": 0, "created": 0, "skipped": 0, "errors": 0}
        now = datetime.now(UTC)
        for card in cards:
            # Determine direction first to guide field extraction
            language = "fr" # Default target
            direction = "fr_to_de" # Default direction
            
            if card.deck_name:
                lower_deck = card.deck_name.lower()
                if "fr->de" in lower_deck or "fr-de" in lower_deck:
                    language = "fr"
                    direction = "fr_to_de"
                elif "de->fr" in lower_deck or "de-fr" in lower_deck:
                    language = "de"
                    direction = "de_to_fr"
                elif "german" in lower_deck or "deutsch" in lower_deck:
                    language = "de"
                    direction = "de_to_fr" 
                elif "french" in lower_deck or "francais" in lower_deck or "französisch" in lower_deck:
                    language = "fr"
                    direction = "fr_to_de"

            # Refine direction using 'ord' (template index) if available
            # For "Basic (and reversed card)", ord 0 is usually Forward, ord 1 is Reverse.
            if card.ord is not None:
                # If we defaulted to fr_to_de but ord is 1 (Reverse), it might be de_to_fr
                # This assumes standard Anki templates where 0=Forward, 1=Reverse
                if card.ord == 1:
                    if direction == "fr_to_de":
                        direction = "de_to_fr"
                        language = "de"
                elif card.ord == 0:
                     if direction == "de_to_fr": # Unlikely but possible if deck name misled us
                        direction = "fr_to_de"
                        language = "fr"

            # Helper to find field by keys
            def get_field_value(keys, fields):
                for k in keys:
                    for field_name, field_value in fields.items():
                        if field_name.lower() == k.lower() and field_value:
                            return field_value
                return None

            # Define priority keys based on user's deck screenshots
            # French = Wort, Wort mit Artikel
            # German = Definition
            
            french_keys = ["Wort", "Wort mit Artikel", "Frage", "French", "Français", "Francais", "Französisch", "Question", "Front"]
            german_keys = ["Definition", "Antwort", "German", "Deutsch", "Allemand", "Answer", "Back"]
            
            # Explicitly identify English fields to avoid them
            english_keys = ["English", "Englisch", "Meaning", "Bedeutung"]
            
            word_text = None
            translation_text = None
            
            # Extract based on direction
            if direction == "fr_to_de":
                # Word = French, Translation = German
                word_text = get_field_value(french_keys, card.fields)
                translation_text = get_field_value(german_keys, card.fields)
            else:
                # Word = German, Translation = French
                word_text = get_field_value(german_keys, card.fields)
                translation_text = get_field_value(french_keys, card.fields)

            # Fallback: If we found an "English" field but wanted German, ignore it?
            # But we don't know if "Definition" contains English or German without language detection.
            # Given the screenshot shows "Definition: Mann", we assume Definition is German.
            
            # If we still don't have texts, try generic fallback but avoid known English keys
            if not word_text:
                for k, v in card.fields.items():
                    if k not in english_keys and v and not v.isdigit():
                        word_text = v
                        break
            
            if not translation_text:
                for k, v in card.fields.items():
                    if k not in english_keys and v and not v.isdigit() and v != word_text:
                        translation_text = v
                        break

            # Heuristic: if word_text looks like an ID (pure digits), try other fields
            if word_text and word_text.isdigit():
                 candidate = None
                 for k, v in card.fields.items():
                     if v and not v.isdigit() and len(v) < 100 and k.lower() not in ["back", "english", "meaning", "definition", "id", "noteid", "cardid", "index", "rank", "frequency"]:
                         candidate = v
                         break
                 if candidate:
                     word_text = candidate

            if not word_text:
                # Fallback: try to find any field that looks like a word
                for k, v in card.fields.items():
                    if v and len(v) < 50 and k.lower() not in ["back", "english", "meaning", "definition", "id", "index", "rank", "frequency"]:
                        if not v.isdigit():
                            word_text = v
                            break
            
            if not word_text:
                stats["skipped"] += 1
                continue
                
            # Clean up word text (remove HTML, etc if needed - Anki often has HTML)
            import re
            clean_word = re.sub('<[^<]+?>', '', word_text).strip()
            if not clean_word or clean_word.isdigit(): 
                stats["skipped"] += 1
                continue

            clean_translation = ""
            if translation_text:
                clean_translation = re.sub('<[^<]+?>', '', translation_text).strip()

            # 1. Try to find existing word by Anki Card ID first
            vocab_word = self.db.scalars(
                select(VocabularyWord).where(VocabularyWord.card_id == str(card.card_id))
            ).first()

            if not vocab_word:
                # 2. If not found by ID, try to find by word text AND direction
                existing_word = self.db.scalars(
                    select(VocabularyWord).where(
                        func.lower(VocabularyWord.word) == func.lower(clean_word),
                        VocabularyWord.is_anki_card.is_(False) 
                    )
                ).first()
                
                if existing_word:
                    vocab_word = existing_word
                    vocab_word.is_anki_card = True
                    vocab_word.note_id = str(card.note_id)
                    vocab_word.card_id = str(card.card_id)
                    vocab_word.deck_name = card.deck_name
                    # Update content as well
                    vocab_word.word = clean_word
                    vocab_word.english_translation = clean_translation
                    vocab_word.direction = direction
                    vocab_word.language = language
                    if direction == "fr_to_de":
                        vocab_word.german_translation = clean_translation
                    else:
                        vocab_word.french_translation = clean_translation
                    stats["updated"] += 1
                else:
                    # Create new
                    german_trans = None
                    french_trans = None
                    english_trans = clean_translation
                    
                    if direction == "fr_to_de":
                        german_trans = clean_translation
                    else:
                        french_trans = clean_translation

                    vocab_word = VocabularyWord(
                        word=clean_word,
                        normalized_word=clean_word.lower(),
                        language=language,
                        direction=direction,
                        english_translation=english_trans, 
                        german_translation=german_trans,
                        french_translation=french_trans,
                        deck_name=card.deck_name,
                        note_id=str(card.note_id),
                        card_id=str(card.card_id),
                        is_anki_card=True,
                        created_at=now
                    )
                    self.db.add(vocab_word)
                    self.db.flush() 
                    stats["created"] += 1
            else:
                # Update existing word metadata AND content
                vocab_word.deck_name = card.deck_name
                vocab_word.word = clean_word
                vocab_word.english_translation = clean_translation
                vocab_word.direction = direction
                vocab_word.language = language
                if direction == "fr_to_de":
                    vocab_word.german_translation = clean_translation
                else:
                    vocab_word.french_translation = clean_translation
                stats["updated"] += 1
                
            # Update progress
            progress = self.get_or_create_progress(user_id=user.id, word_id=vocab_word.id)
            
            if card.interval is not None:
                progress.interval_days = card.interval
                progress.scheduled_days = card.interval
                
            if card.ease is not None:
                # Anki ease is permyriad (e.g. 2500 = 250%)
                progress.ease_factor = card.ease / 1000.0
                
            if card.reps is not None:
                progress.reps = card.reps
                
            if card.lapses is not None:
                progress.lapses = card.lapses
            
            # Handle due date logic.
            due_at: datetime | None = None
            if card.due is not None:
                if card.due > 100000000:
                    try:
                        due_at = datetime.fromtimestamp(card.due, tz=UTC)
                    except (ValueError, OSError):
                        due_at = None
                elif card.interval is not None:
                    due_at = now + timedelta(days=max(0, card.interval))
            if due_at is not None:
                progress.due_at = due_at
                progress.next_review_date = due_at
                progress.due_date = due_at.date()

            progress.updated_at = now
            progress.scheduler = "anki"
            
            self.db.add(progress)
            
        self.db.commit()
        return stats

    def progress_summary(self, *, user_id: User.id, word_id: int) -> dict[str, int]:
        """Return aggregate counters for UI consumption."""

        progress = self.get_progress(user_id=user_id, word_id=word_id)
        if not progress:
            return {
                "reps": 0,
                "lapses": 0,
                "correct_count": 0,
                "incorrect_count": 0,
            }

        review_count = self.db.scalar(
            select(func.count()).select_from(ReviewLog).where(ReviewLog.progress_id == progress.id)
        )

        return {
            "reps": progress.reps or 0,
            "lapses": progress.lapses or 0,
            "correct_count": progress.correct_count or 0,
            "incorrect_count": progress.incorrect_count or 0,
            "reviews_logged": int(review_count or 0),
        }
