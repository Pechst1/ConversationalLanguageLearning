"""One word card, answered: graded on the server and written into the word's memory.

The one door every drill of the learner's own cards goes through: the word drill
(``POST /anki/review``) and the daily session (:mod:`app.services.jour`). Before the
session had its own practice this lived in the endpoint; it moved here so that both
grade alike, feed the same schedule and pay the same gold.

* An answered card earns its rating (:func:`app.services.vocab_fsrs.earned_rating`):
  typed, heard or completed is «Good», picked among options is «Hard», wrong is «Again».
* A card without an answer is a self-rated flashcard, whose rating stands; an imported
  Anki deck keeps SM-2 and self-rating.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.progress import UserVocabularyProgress
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord


@dataclass(slots=True)
class CardReview:
    progress: UserVocabularyProgress
    #: The grader's verdict, ``None`` for a self-rated flashcard.
    verdict: Any
    note_native: str | None


def card_progress(db: Session, *, user: User, word: VocabularyWord) -> UserVocabularyProgress:
    """The learner's row for a card; a first review creates it. Flushes."""

    progress = db.scalars(
        select(UserVocabularyProgress).where(
            UserVocabularyProgress.user_id == user.id,
            UserVocabularyProgress.word_id == word.id,
        )
    ).first()
    if progress is None:
        progress = UserVocabularyProgress(
            user_id=user.id,
            word_id=word.id,
            scheduler="anki" if getattr(word, "is_anki_card", False) else "fsrs",
        )
        db.add(progress)
        db.flush([progress])
    return progress


def review_card(
    db: Session,
    *,
    user: User,
    word: VocabularyWord,
    rating: int,
    review_format: str | None = None,
    answer_text: str | None = None,
    direction: str | None = None,
    response_time_ms: int | None = None,
    source: str = "drill",
    earned: bool = False,
    shown: dict[str, Any] | None = None,
    pays: bool = True,
) -> CardReview:
    """Grade the answer, move the schedule, note the encounter and the gold. Never commits.

    ``earned``: the surface has no self-rating buttons, so an imported Anki card earns its
    rating from the answer like every other card (its schedule stays SM-2).
    ``shown``: the line that was on the screen, as the server stored it
    (``{expected_fr, accepted}``), when that is not the line the card itself remembers.
    ``pays``: whether a right answer brings gold on this surface.
    """

    from app.services import gold_ledger
    from app.services.chrome_language import user_chrome_language
    from app.services.daily_words import DailyWordSlateService
    from app.services.enhanced_srs import EnhancedSRSService
    from app.services.vocab_fsrs import earned_rating, grade_card_answer, grade_in_line_answer

    progress = card_progress(db, user=user, word=word)
    # QA-CLOSE (owner decision a): an answered card is graded here, from the
    # text — the client's ``correct`` is never trusted. Without ``answer_text``
    # the review is a self-rated flashcard (an honest rating by design).
    verdict = note_native = None
    review_format = review_format or "flashcard"
    if review_format != "flashcard" and str(answer_text or "").strip():
        # Owner decision 2026-10-08: a kept word asked in its own line at an
        # inflected form is answered with that form (re-read here, never trusted
        # from the client); every other card is graded by the lemma.
        from app.services.recall_ladder import in_line_answer, is_inflected

        language = str(user_chrome_language(user))
        in_line = None
        if review_format == "cloze" and shown is not None:
            in_line = shown if is_inflected(shown["expected_fr"], word.word) else None
        elif review_format == "cloze":
            in_line = in_line_answer(progress, word)
        if in_line is not None:
            verdict, note_native = grade_in_line_answer(word, answer_text, in_line, language)
        else:
            verdict, note_native = grade_card_answer(word, answer_text, language)
    elif review_format != "flashcard":
        review_format = "flashcard"
    # WP-115a: an answered card earns its grade; a self-rated flashcard (and an
    # imported Anki deck, which keeps SM-2 and self-rating) keeps the button.
    if earned or progress.scheduler != "anki":
        rating = earned_rating(review_format, verdict.correct if verdict is not None else None, rating)

    # O-2: the word's last contact and last deck answer, before this review stamps them.
    gold_snapshot = gold_ledger.snapshot_word_card(db, progress=progress) if verdict is not None else {}
    EnhancedSRSService(db).process_review(
        progress=progress,
        rating=rating,
        response_time_ms=response_time_ms,
        source=source,
        review_format=review_format,
        direction=direction,
    )
    DailyWordSlateService(db).record_encounter(user=user, word_id=word.id, kind="retrouve")
    # A word the learner asked for past the day's dose («Noch 5 neue Wörter») pays
    # here like every other card, under Law 1: graded from the answer, never
    # self-rated. More words a day is more gold, up to the plafond (R8).
    if pays:
        gold_ledger.record_word_card(
            db, user=user, word_id=word.id, review_format=review_format, verdict=verdict, snapshot=gold_snapshot,
        )
    return CardReview(progress=progress, verdict=verdict, note_native=note_native)


__all__ = ["CardReview", "card_progress", "review_card"]
