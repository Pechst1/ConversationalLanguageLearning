"""API endpoints for Story RPG feature and guided reading library."""
from __future__ import annotations

import base64
import uuid
from typing import Annotated

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status,
)
from loguru import logger
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.config import settings
from app.core.offload import off_event_loop
from app.core.uploads import MAX_BOOK_UPLOAD_BYTES, read_bounded_upload
from app.db.models.library import UserBook
from app.db.models.user import User
from app.schemas.story import (
    ChapterCompletionRequest,
    ChapterCompletionResponse,
    ChapterRead,
    ChapterWithStatusRead,
    GoalCheckRequest,
    GoalCheckResponse,
    NarrativeChoiceRequest,
    NarrativeChoiceResponse,
    NPCInSceneRead,
    ObjectiveRead,
    SceneRead,
    StoryProgressRead,
    StoryStartResponse,
    StoryWithProgressRead,
)
from app.services.book_library import SUPPORTED_LIBRARY_FORMATS, BookLibraryService
from app.services.story_service import StoryService
from app.tasks.book_library import process_user_book_upload, process_user_book_upload_inline

router = APIRouter()


def _first_target_level(target_levels: str | None) -> str:
    first = (target_levels or "A2").split(",")[0].strip().upper()
    if first.startswith(("A1", "A2", "B1", "B2", "C1", "C2")):
        return first[:2]
    return "A2"


def _start_library_upload(
    *,
    db_session: Session,
    background_tasks: BackgroundTasks,
    current_user: User,
    content: bytes,
    filename: str,
    title: str | None,
    author: str | None,
    target_level: str | None,
    task_id: str,
) -> dict:
    service = BookLibraryService(db_session)
    try:
        book, deduped = service.create_upload_record(
            user=current_user,
            file_content=content,
            filename=filename,
            title=title,
            author=author,
            target_level=target_level,
            task_id=task_id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    if not deduped:
        _enqueue_library_processing(
            background_tasks=background_tasks,
            book=book,
            content=content,
            filename=filename,
            title=title,
            author=author,
            target_level=target_level,
            user=current_user,
        )

    return {
        "task_id": book.task_id,
        "book_id": str(book.id),
        "library_book_id": str(book.id),
        "status": "completed" if book.status == "ready" else "processing",
        "book_status": book.status,
        "deduped": deduped,
        "message": "Book already in your library." if deduped else "Upload started.",
    }


def _enqueue_library_processing(
    *,
    background_tasks: BackgroundTasks,
    book: UserBook,
    content: bytes,
    filename: str,
    title: str | None,
    author: str | None,
    target_level: str | None,
    user: User,
) -> None:
    task_kwargs = {
        "book_id": str(book.id),
        "file_content_b64": base64.b64encode(content).decode("ascii"),
        "filename": filename,
        "title": title,
        "author": author,
        "target_level": target_level,
        "user_id": str(user.id),
    }
    if settings.CELERY_BROKER_URL or settings.CELERY_RESULT_BACKEND or settings.REDIS_URL:
        try:
            process_user_book_upload.delay(**task_kwargs)
            return
        except Exception as exc:
            logger.warning("Falling back to local background book processing", book_id=str(book.id), error=str(exc))
    background_tasks.add_task(process_user_book_upload_inline, **task_kwargs)


@router.post("/upload-book")
@off_event_loop
async def upload_book(
    *,
    file: Annotated[UploadFile, File(...)],
    title: Annotated[str | None, Form()] = None,
    author: Annotated[str | None, Form()] = None,
    target_levels: Annotated[str | None, Form()] = "A1,A2,B1",
    max_chapters: Annotated[int, Form()] = 0,
    background_tasks: BackgroundTasks,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> dict:
    """
    Upload a book file and convert it to a private guided-reading library book.
    Returns a task_id to track progress.
    """
    filename = file.filename or "unknown.txt"
    extension = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    if extension not in SUPPORTED_LIBRARY_FORMATS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format: {extension}. Use TXT, EPUB, PDF, or HTML.",
        )
    
    content = await read_bounded_upload(file, limit=MAX_BOOK_UPLOAD_BYTES)
    task_id = str(uuid.uuid4())
    target_level = _first_target_level(target_levels)
    _ = max_chapters

    # The legacy max_chapters form field is intentionally ignored: guided reading covers the whole book.
    return _start_library_upload(
        db_session=db,
        background_tasks=background_tasks,
        current_user=current_user,
        content=content,
        filename=filename,
        title=title,
        author=author,
        target_level=target_level,
        task_id=task_id,
    )

@router.get("/upload-status/{task_id}")
def get_upload_status(
    task_id: str,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> dict:
    """Get DB-backed status for a guided-reading upload task."""
    book = (
        db.query(UserBook)
        .filter(UserBook.task_id == task_id, UserBook.user_id == current_user.id)
        .first()
    )
    if not book:
        raise HTTPException(status_code=404, detail="Task not found")
    return BookLibraryService(db).upload_status_payload(book)


@router.get("/library")
def list_library_books(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> list[dict]:
    """List private guided-reading books for the current learner."""

    return BookLibraryService(db).list_books(user=current_user)


@router.get("/library/{book_id}")
def get_library_book(
    book_id: str,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> dict:
    """Read one private guided-reading book plus episode summaries."""

    try:
        book = BookLibraryService(db).get_book(user=current_user, book_id=book_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    return BookLibraryService(db).serialize_book(book, include_episodes=True)


@router.get("/library/{book_id}/episodes/{order_index}")
def get_library_episode(
    book_id: str,
    order_index: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> dict:
    """Read a passage-grounded episode and its generated exercise payload."""

    service = BookLibraryService(db)
    try:
        book = service.get_book(user=current_user, book_id=book_id)
        episode = service.get_episode(user=current_user, book_id=book.id, order_index=order_index)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    return service.serialize_episode(
        episode,
        completed_indices={int(value) for value in (book.completed_episode_indices or [])},
    )


@router.post("/library/{book_id}/episodes/{order_index}/complete")
def complete_library_episode(
    book_id: str,
    order_index: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> dict:
    """Mark a guided-reading episode complete and advance book progress."""

    service = BookLibraryService(db)
    try:
        book = service.complete_episode(user=current_user, book_id=book_id, order_index=order_index)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    return service.serialize_book(book, include_episodes=True)


# ============================================================================
# Story Endpoints
# ============================================================================

@router.get("", response_model=list[StoryWithProgressRead])
def list_stories(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    """List all available stories with user progress."""
    service = StoryService(db)
    stories = service.list_available_stories(current_user)
    
    result = []
    for item in stories:
        story_data = StoryWithProgressRead(
            id=item.id,
            title=item.title,
            subtitle=item.subtitle,
            source_book=item.source_book,
            source_author=item.source_author,
            target_levels=item.target_levels,
            themes=item.themes,
            estimated_duration_minutes=item.estimated_duration_minutes,
            cover_image_url=item.cover_image_url,
            is_unlocked=item.is_unlocked,
            progress=StoryProgressRead(
                story_id=item.id,
                current_chapter_title=item.progress.current_chapter_title if item.progress else None,
                completion_percentage=item.progress.completion_percentage if item.progress else 0,
                status=item.progress.status if item.progress else "not_started",
                last_played_at=item.progress.last_played_at if item.progress else None,
            ) if item.progress else None,
        )
        result.append(story_data)
    
    return result


@router.get("/{story_id}", response_model=StoryWithProgressRead)
def get_story(
    story_id: str,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    """Get story details with user progress."""
    service = StoryService(db)
    
    # Check if story exists in user's list
    stories = service.list_available_stories(current_user)
    story_item = next((s for s in stories if s.id == story_id), None)
    
    if not story_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Story not found",
        )
    
    return StoryWithProgressRead(
        id=story_item.id,
        title=story_item.title,
        subtitle=story_item.subtitle,
        source_book=story_item.source_book,
        source_author=story_item.source_author,
        target_levels=story_item.target_levels,
        themes=story_item.themes,
        estimated_duration_minutes=story_item.estimated_duration_minutes,
        cover_image_url=story_item.cover_image_url,
        is_unlocked=story_item.is_unlocked,
        progress=StoryProgressRead(
            story_id=story_item.id,
            current_chapter_title=story_item.progress.current_chapter_title if story_item.progress else None,
            completion_percentage=story_item.progress.completion_percentage if story_item.progress else 0,
            status=story_item.progress.status if story_item.progress else "not_started",
            last_played_at=story_item.progress.last_played_at if story_item.progress else None,
        ) if story_item.progress else None,
    )


@router.post("/{story_id}/start", response_model=StoryStartResponse)
def start_story(
    story_id: str,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    """Start or resume a story."""
    from app.services.progress import ProgressService
    
    service = StoryService(db)
    
    try:
        result = service.start_story(current_user, story_id)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
    
    # Queue vocabulary from the chapter for SRS practice
    progress_service = ProgressService(db)
    queued_words = service.queue_scene_vocabulary(
        user=current_user,
        chapter=result.scene.chapter,
        progress_service=progress_service,
    )
    
    if queued_words:
        logger.info(
            "Story vocab queued for SRS",
            story_id=story_id,
            chapter=result.scene.chapter.title,
            words_count=len(queued_words),
        )
    
    # Build response
    scene_context = result.scene
    progress = result.progress
    
    # Convert NPCs to schema
    npcs = [
        NPCInSceneRead(
            id=npc.npc.id,
            name=npc.npc.name,
            display_name=npc.npc.display_name,
            role=npc.npc.role,
            avatar_url=npc.npc.avatar_url,
            relationship_level=npc.relationship_level,
            trust=npc.trust,
            mood=npc.mood,
        )
        for npc in scene_context.npcs
    ]
    
    # Convert objectives to schema
    objectives = [
        ObjectiveRead(
            id=obj.get("id", ""),
            description=obj.get("description", ""),
            type=obj.get("type", "task"),
            optional=obj.get("optional", False),
        )
        for obj in scene_context.objectives
    ]
    
    return StoryStartResponse(
        progress=StoryProgressRead(
            story_id=progress.story_id,
            current_chapter_id=progress.current_chapter_id,
            current_scene_id=progress.current_scene_id,
            completion_percentage=progress.completion_percentage or 0,
            status=progress.status,
            story_flags=progress.story_flags or {},
            philosophical_learnings=progress.philosophical_learnings or [],
            book_quotes_unlocked=progress.book_quotes_unlocked or [],
            started_at=progress.started_at,
            last_played_at=progress.last_played_at,
        ),
        scene=SceneRead(
            id=scene_context.scene.id,
            chapter_id=scene_context.chapter.id,
            location=scene_context.scene.location,
            atmosphere=scene_context.scene.atmosphere,
            narration=scene_context.narration,
            objectives=objectives,
            npcs_present=npcs,
            estimated_duration_minutes=scene_context.scene.estimated_duration_minutes or 10,
        ),
        chapter=ChapterRead(
            id=scene_context.chapter.id,
            story_id=scene_context.story.id,
            order_index=scene_context.chapter.order_index,
            title=scene_context.chapter.title,
            target_level=scene_context.chapter.target_level,
        ),
    )


@router.get("/{story_id}/progress", response_model=StoryProgressRead | None)
def get_story_progress(
    story_id: str,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    """Get user's progress in a story."""
    service = StoryService(db)
    progress = service.get_story_progress(current_user, story_id)
    
    if not progress:
        return None
    
    # Get chapter title if available
    chapter_title = None
    if progress.current_chapter_id:
        from app.db.models.story import Chapter
        chapter = db.get(Chapter, progress.current_chapter_id)
        chapter_title = chapter.title if chapter else None
    
    return StoryProgressRead(
        story_id=progress.story_id,
        current_chapter_id=progress.current_chapter_id,
        current_chapter_title=chapter_title,
        current_scene_id=progress.current_scene_id,
        completion_percentage=progress.completion_percentage or 0,
        status=progress.status,
        story_flags=progress.story_flags or {},
        philosophical_learnings=progress.philosophical_learnings or [],
        book_quotes_unlocked=progress.book_quotes_unlocked or [],
        started_at=progress.started_at,
        last_played_at=progress.last_played_at,
    )


# ============================================================================
# Chapter-Level Endpoints (merged from worktree)
# ============================================================================

@router.get("/{story_id}/chapters", response_model=list[ChapterWithStatusRead])
def get_story_chapters(
    story_id: str,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    """Get all chapters for a story with completion status."""
    from app.db.models.story import Chapter, Story
    story_service = StoryService(db)

    # Get story
    story = db.get(Story, story_id)
    if not story:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Story not found",
        )

    # Get user progress
    progress = story_service.get_story_progress(current_user, story_id)

    # Get all chapters ordered
    chapters = db.query(Chapter).filter(
        Chapter.story_id == story_id
    ).order_by(Chapter.order_index).all()

    # Build completed/perfect chapter sets
    completed_chapter_ids = set()
    perfect_chapter_ids = set()

    if progress and progress.chapters_completed_details:
        for detail in progress.chapters_completed_details:
            completed_chapter_ids.add(detail["chapter_id"])
            if detail.get("was_perfect"):
                perfect_chapter_ids.add(detail["chapter_id"])
    elif progress and progress.chapters_completed:
        completed_chapter_ids = set(progress.chapters_completed)

    current_chapter_order = None
    if progress and progress.current_chapter_id:
        current_chapter = db.get(Chapter, progress.current_chapter_id)
        if current_chapter:
            current_chapter_order = current_chapter.order_index

    result = []
    for chapter in chapters:
        is_completed = chapter.id in completed_chapter_ids
        is_locked = False

        # Lock chapters after the current one (if not completed)
        if current_chapter_order is not None and not is_completed:
            if chapter.order_index > current_chapter_order:
                is_locked = True

        result.append(ChapterWithStatusRead(
            id=chapter.id,
            story_id=chapter.story_id,
            order_index=chapter.order_index,
            title=chapter.title,
            target_level=chapter.target_level,
            is_locked=is_locked,
            is_completed=is_completed,
            was_perfect=chapter.id in perfect_chapter_ids,
            completion_xp=chapter.completion_xp or 75,
            perfect_completion_xp=chapter.perfect_completion_xp or 150,
        ))

    return result


@router.post("/{story_id}/chapters/{chapter_id}/check-goals")
def check_chapter_goals(
    story_id: str,
    chapter_id: str,
    request: GoalCheckRequest,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> GoalCheckResponse:
    """Check narrative goal completion for a chapter session using French morphological matching."""
    import uuid

    from app.db.models.story import Chapter
    from app.schemas.story import GoalCheckResponse

    story_service = StoryService(db)

    # Get chapter
    chapter = db.get(Chapter, chapter_id)
    if not chapter or chapter.story_id != story_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chapter not found",
        )

    # Parse session_id
    try:
        session_uuid = uuid.UUID(request.session_id)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid session_id format",
        ) from exc

    # Check goals using French morphological matching
    result = story_service.check_narrative_goals(session_uuid, chapter)

    return GoalCheckResponse(
        goals_completed=result.goals_completed,
        goals_remaining=result.goals_remaining,
        completion_rate=result.completion_rate,
    )


@router.post("/{story_id}/chapters/{chapter_id}/complete")
def complete_chapter(
    story_id: str,
    chapter_id: str,
    request: ChapterCompletionRequest,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> ChapterCompletionResponse:
    """Complete a chapter and unlock the next one."""
    import uuid

    from app.db.models.story import Chapter
    from app.schemas.story import ChapterCompletionResponse, ChapterRead

    story_service = StoryService(db)

    # Get chapter
    chapter = db.get(Chapter, chapter_id)
    if not chapter or chapter.story_id != story_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chapter not found",
        )

    # Parse session_id
    try:
        session_uuid = uuid.UUID(request.session_id)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid session_id format",
        ) from exc

    # Check goals first to get proper completion state
    goal_result = story_service.check_narrative_goals(session_uuid, chapter)

    # Complete chapter
    try:
        reward = story_service.complete_chapter_with_goals(
            current_user,
            chapter_id,
            session_uuid,
            goal_result,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    # Apply XP to user
    if reward.xp_earned > 0:
        current_user.total_xp = (current_user.total_xp or 0) + reward.xp_earned
        current_user.mark_activity()
        db.commit()

    # Build response
    next_chapter_read = None
    if reward.next_chapter:
        next_chapter_read = ChapterRead(
            id=reward.next_chapter.id,
            story_id=reward.next_chapter.story_id,
            order_index=reward.next_chapter.order_index,
            title=reward.next_chapter.title,
            target_level=reward.next_chapter.target_level,
        )

    return ChapterCompletionResponse(
        xp_earned=reward.xp_earned,
        achievements_unlocked=reward.achievements_unlocked,
        next_chapter_id=reward.next_chapter.id if reward.next_chapter else None,
        next_chapter=next_chapter_read,
        story_completed=reward.story_completed,
        is_perfect=reward.is_perfect,
    )


@router.post("/{story_id}/make-choice")
def make_narrative_choice(
    story_id: str,
    request: NarrativeChoiceRequest,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> NarrativeChoiceResponse:
    """Make a narrative branching choice and advance to the corresponding chapter."""
    from app.schemas.story import ChapterRead, NarrativeChoiceResponse

    story_service = StoryService(db)

    try:
        result = story_service.make_narrative_choice(
            current_user,
            story_id,
            request.choice_id,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    next_chapter_read = ChapterRead(
        id=result.next_chapter.id,
        story_id=result.next_chapter.story_id,
        order_index=result.next_chapter.order_index,
        title=result.next_chapter.title,
        target_level=result.next_chapter.target_level,
    )

    return NarrativeChoiceResponse(
        next_chapter_id=result.next_chapter.id,
        next_chapter=next_chapter_read,
        choice_recorded=result.choice_recorded,
    )
