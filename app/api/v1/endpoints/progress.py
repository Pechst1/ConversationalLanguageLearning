"""Endpoints for learner vocabulary progress."""
from __future__ import annotations

from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_current_user_or_demo, get_db
from app.db.models.error import UserError
from app.db.models.graphic_novel import GraphicNovelScene
from app.db.models.mission import RealWorldMission
from app.db.models.progress import ReviewLog, UserVocabularyProgress
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.schemas import (
    CEFRProgressResponse,
    LevelCheckpointResultRequest,
    LevelPlanResponse,
    ProgressDetail,
    VocabularyMasteryMapCell,
    VocabularyMasteryMapResponse,
    VocabularyMasteryMapSummary,
    WeeklyDossierResponse,
    WeeklyDossierStats,
    WeeklyDossierThread,
)
from app.services.cefr_progress import CEFRProgressService, live_level, with_can_do_line
from app.services.progress import ProgressService, vocabulary_progress_is_due
from app.services.story_reading import period_reading

router = APIRouter(prefix="/progress", tags=["progress"])


@router.get("/cefr", response_model=CEFRProgressResponse)
def get_cefr_progress(
    *,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_or_demo),
) -> CEFRProgressResponse:
    """Return the visible CEFR estimate and next-level forecast."""

    # 2026-10-24: the level as it stands now (WP-130 A read the grammar live;
    # the words and the forecast are live too), the number every surface prints.
    return CEFRProgressResponse(**with_can_do_line(db, current_user, live_level(db, current_user)))


@router.post("/cefr/recompute", response_model=CEFRProgressResponse)
def recompute_cefr_progress(
    *,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_or_demo),
) -> CEFRProgressResponse:
    """Recompute and persist a CEFR estimate snapshot."""

    payload = CEFRProgressService(db).recompute(current_user, source="api")
    return CEFRProgressResponse(**with_can_do_line(db, current_user, payload))


@router.get("/level", response_model=LevelPlanResponse)
def get_level_plan(
    *,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_or_demo),
) -> LevelPlanResponse:
    """The level plan: exactly where the learner stands, what is left, what it costs.

    The band and its percent are ``GET /progress/cefr``'s, read now; then each
    grammar unit of the band with what it still needs, the band's words, the
    épreuve, the forecast with the rules' earliest day, the practice minutes it
    asks for and the time already measured in the band. Read-only.
    """

    from app.services.level_plan import build_level_plan

    return LevelPlanResponse(**build_level_plan(db, current_user))


@router.get("/cefr/checkpoint")
def get_level_checkpoint(
    *,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_or_demo),
) -> dict:
    """WP-L7 — the épreuve's state for the band in force, computed fresh.

    The story engine's one question is ``checkpoint_ready``: stage the band's
    finale-like épreuve episode now. Read-only (no row is written).
    """

    from app.services.level_checkpoint import current_checkpoint

    return current_checkpoint(db, current_user)


@router.post("/cefr/checkpoint", response_model=CEFRProgressResponse)
def record_level_checkpoint(
    *,
    body: LevelCheckpointResultRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CEFRProgressResponse:
    """WP-L7 — record the épreuve's result; a pass raises the level.

    409 when the band is not the one in force, not ready, already closed, or a
    failed épreuve is still inside its week of consolidation.
    """

    from app.services.level_checkpoint import CheckpointError, record_checkpoint_result

    service = CEFRProgressService(db)
    current = service.current(current_user)
    if body.band != current.get("estimate"):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail={"code": "wrong_band", "message": f"The band in force is {current.get('estimate')}."},
        )
    evidence = dict(body.evidence or {})
    if body.episode_id:
        evidence["episode_id"] = body.episode_id
    try:
        record_checkpoint_result(db, current_user, band=body.band, passed=body.passed, evidence=evidence)
    except CheckpointError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail={"code": error.code, "message": error.message},
        ) from error
    payload = service.recompute(current_user, source="checkpoint")
    return CEFRProgressResponse(**with_can_do_line(db, current_user, payload))


def _progress_due(progress: UserVocabularyProgress | None, now: datetime) -> bool:
    if progress is None:
        return False
    return vocabulary_progress_is_due(progress, now)


def _mastery_state(progress: UserVocabularyProgress | None, now: datetime) -> str:
    if progress is None or (progress.reps or 0) == 0:
        return "new"
    if progress.state == "mastered" or (progress.proficiency_score or 0) >= 90:
        return "mastered"
    if (progress.lapses or 0) > 0 or (progress.proficiency_score or 0) < 45:
        return "fragile"
    if _progress_due(progress, now):
        return "due"
    if (progress.proficiency_score or 0) >= 70:
        return "solid"
    return "building"


def _thread(title: str, subtitle: str | None = None, *, tone: str = "neutral", count: int = 0) -> WeeklyDossierThread:
    return WeeklyDossierThread(title=title, subtitle=subtitle, tone=tone, count=count)


@router.get("/vocabulary/map", response_model=VocabularyMasteryMapResponse)
def get_vocabulary_mastery_map(
    *,
    limit: int = Query(5000, ge=1, le=5000, description="Maximum French 5000 cards to map"),
    direction: str | None = Query("fr_to_de", description="Optional card direction filter"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_or_demo),
) -> VocabularyMasteryMapResponse:
    """Return a compact mastery map for the imported French 5000 deck."""

    if direction and direction not in {"fr_to_de", "de_to_fr"}:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid direction filter")

    query = db.query(VocabularyWord).filter(
        VocabularyWord.language == current_user.target_language,
        VocabularyWord.is_anki_card.is_(True),
    )
    if direction:
        query = query.filter(or_(VocabularyWord.direction == direction, VocabularyWord.direction.is_(None)))
    words = (
        query.order_by(VocabularyWord.frequency_rank.asc().nullslast(), VocabularyWord.id.asc())
        .limit(limit)
        .all()
    )
    progress_rows = (
        db.query(UserVocabularyProgress)
        .filter(
            UserVocabularyProgress.user_id == current_user.id,
            UserVocabularyProgress.word_id.in_([word.id for word in words] or [0]),
        )
        .all()
    )
    progress_by_word = {progress.word_id: progress for progress in progress_rows}
    now = datetime.now(UTC)
    counts = dict.fromkeys(("new", "due", "fragile", "building", "solid", "mastered"), 0)
    cells: list[VocabularyMasteryMapCell] = []
    for word in words:
        progress = progress_by_word.get(word.id)
        state = _mastery_state(progress, now)
        counts[state] = counts.get(state, 0) + 1
        cells.append(
            VocabularyMasteryMapCell(
                word_id=word.id,
                word=word.word,
                frequency_rank=word.frequency_rank,
                mastery_state=state,
                proficiency_score=progress.proficiency_score if progress else 0,
                is_due=_progress_due(progress, now),
                lapses=progress.lapses if progress else 0,
            )
        )

    return VocabularyMasteryMapResponse(
        summary=VocabularyMasteryMapSummary(total=len(cells), **counts),
        cells=cells,
    )


@router.get("/weekly-dossier", response_model=WeeklyDossierResponse)
def get_weekly_dossier(
    *,
    period_days: int = Query(7, ge=1, le=31),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_or_demo),
) -> WeeklyDossierResponse:
    """Return a deterministic editorial digest of this learner's recent work."""

    period_end = datetime.now(UTC)
    period_start = period_end - timedelta(days=period_days)

    progress_ids = (
        select(UserVocabularyProgress.id)
        .filter(UserVocabularyProgress.user_id == current_user.id)
    )
    vocabulary_reviews = (
        db.query(func.count(ReviewLog.id))
        .filter(ReviewLog.progress_id.in_(progress_ids))
        .filter(ReviewLog.review_date >= period_start)
        .scalar()
        or 0
    )
    repairs_filed = (
        db.query(func.count(UserError.id))
        .filter(UserError.user_id == current_user.id, UserError.created_at >= period_start)
        .scalar()
        or 0
    )
    words_seen, words_produced = (
        db.query(
            func.coalesce(func.sum(UserVocabularyProgress.times_seen), 0),
            func.coalesce(
                func.sum(UserVocabularyProgress.times_used_correctly + UserVocabularyProgress.times_used_incorrectly),
                0,
            ),
        )
        .filter(UserVocabularyProgress.user_id == current_user.id)
        .one()
    )
    missions_completed = (
        db.query(func.count(RealWorldMission.id))
        .filter(
            RealWorldMission.user_id == current_user.id,
            RealWorldMission.completed_at.isnot(None),
            RealWorldMission.completed_at >= period_start,
        )
        .scalar()
        or 0
    )
    scenes_completed = (
        db.query(func.count(GraphicNovelScene.id))
        .filter(
            GraphicNovelScene.user_id == current_user.id,
            GraphicNovelScene.completed_at.isnot(None),
            GraphicNovelScene.completed_at >= period_start,
        )
        .scalar()
        or 0
    )

    strong_rows = (
        db.query(UserVocabularyProgress, VocabularyWord)
        .join(VocabularyWord, VocabularyWord.id == UserVocabularyProgress.word_id)
        .filter(UserVocabularyProgress.user_id == current_user.id)
        .order_by(
            UserVocabularyProgress.proficiency_score.desc(),
            UserVocabularyProgress.times_used_correctly.desc(),
            VocabularyWord.frequency_rank.asc().nullslast(),
        )
        .limit(3)
        .all()
    )
    fragile_rows = (
        db.query(UserVocabularyProgress, VocabularyWord)
        .join(VocabularyWord, VocabularyWord.id == UserVocabularyProgress.word_id)
        .filter(UserVocabularyProgress.user_id == current_user.id)
        .filter(
            or_(
                UserVocabularyProgress.lapses > 0,
                UserVocabularyProgress.proficiency_score < 50,
                UserVocabularyProgress.phase.in_(["learn", "relearn", "learning", "relearning"]),
            )
        )
        .order_by(
            UserVocabularyProgress.lapses.desc(),
            UserVocabularyProgress.proficiency_score.asc(),
            VocabularyWord.frequency_rank.asc().nullslast(),
        )
        .limit(3)
        .all()
    )

    strengths = [
        _thread(
            word.word,
            f"{progress.proficiency_score or 0}/100 · {progress.times_used_correctly or 0} productive uses",
            tone="solid",
            count=progress.proficiency_score or 0,
        )
        for progress, word in strong_rows
        if (progress.proficiency_score or 0) >= 60 or (progress.times_used_correctly or 0) > 0
    ]
    fragile_threads = [
        _thread(
            word.word,
            f"{progress.lapses or 0} lapses · {progress.proficiency_score or 0}/100",
            tone="fragile",
            count=progress.lapses or 0,
        )
        for progress, word in fragile_rows
    ]
    next_actions = [
        _thread("Repair the red notes", f"{repairs_filed} new repairs filed this week", tone="repair", count=repairs_filed),
        _thread("Review today's words", f"{vocabulary_reviews} vocabulary reviews logged", tone="vocabulary", count=vocabulary_reviews),
        _thread("Use one thread in context", "Send a mission or open a Feuilleton scene", tone="create", count=missions_completed + scenes_completed),
    ]
    headline = (
        f"Semaine — {repairs_filed} repairs, {vocabulary_reviews} vocabulary reviews, "
        f"{missions_completed + scenes_completed} creative completions."
    )

    return WeeklyDossierResponse(
        period_start=period_start,
        period_end=period_end,
        headline=headline,
        stats=WeeklyDossierStats(
            repairs_filed=repairs_filed,
            vocabulary_reviews=vocabulary_reviews,
            words_seen=int(words_seen or 0),
            words_produced=int(words_produced or 0),
            missions_completed=missions_completed,
            feuilleton_scenes_completed=scenes_completed,
            story_words_read=period_reading(db, current_user.id, since=period_start).words,
        ),
        strengths=strengths,
        fragile_threads=fragile_threads,
        next_actions=next_actions,
    )


@router.get("/{word_id}", response_model=ProgressDetail)
def get_progress_detail(
    *,
    word_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_or_demo),
) -> ProgressDetail:
    """Return the learner's scheduling stats for a vocabulary item."""

    service = ProgressService(db)
    word = db.get(VocabularyWord, word_id)
    if not word:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vocabulary word not found")

    progress = service.get_progress(user_id=current_user.id, word_id=word_id)
    summary = service.progress_summary(user_id=current_user.id, word_id=word_id)

    return ProgressDetail(
        word_id=word_id,
        state=progress.state if progress else "new",
        stability=progress.stability if progress else None,
        difficulty=progress.difficulty if progress else None,
        scheduled_days=progress.scheduled_days if progress else None,
        next_review=progress.next_review_date if progress else None,
        last_review=progress.last_review_date if progress else None,
        reps=summary.get("reps", 0),
        lapses=summary.get("lapses", 0),
        correct_count=summary.get("correct_count", 0),
        incorrect_count=summary.get("incorrect_count", 0),
        hint_count=progress.hint_count if progress else 0,
        proficiency_score=progress.proficiency_score if progress else 0,
        reviews_logged=summary.get("reviews_logged", 0),
    )
