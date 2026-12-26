"""Anki import and synchronization endpoints."""
from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_current_user_or_demo, get_db
from app.core.offload import off_event_loop
from app.core.uploads import MAX_ANKI_UPLOAD_BYTES, read_bounded_upload
from app.db.models.anki_import_record import AnkiImportRecord
from app.db.models.user import User
from app.schemas.anki import (
    AnkiImportRequest,
    AnkiImportResponse,
    AnkiReviewRequest,
    AnkiReviewResponse,
)
from app.services.anki_import import AnkiImportError, AnkiImportService

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/anki", tags=["anki"])


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """An import writes the shared catalogue, so it is the operator's."""

    if str(getattr(current_user, "role", "user") or "user") != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin privileges are required.")
    return current_user


@router.post("/import", response_model=AnkiImportResponse)
@off_event_loop
async def import_anki_cards(
    *,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
    file: UploadFile = File(..., description="Anki CSV export file"),
    deck_name: str | None = Form(None, description="Override deck name"),
    preserve_scheduling: bool = Form(True, description="Preserve Anki scheduling data"),
) -> AnkiImportResponse:
    """Import Anki cards from a CSV file.
    
    Upload your Anki deck export (CSV format) to import French-German vocabulary cards.
    The system will automatically:
    - Detect French and German content
    - Create paired cards (French↔German)
    - Preserve your existing review progress
    - Maintain synchronization with Anki
    """
    
    # Validate file
    if not file.filename or not file.filename.endswith('.csv'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be a CSV file"
        )
    
    content = await read_bounded_upload(file, limit=MAX_ANKI_UPLOAD_BYTES)
    try:
        # Read file content
        csv_content = content.decode('utf-8')
        
        logger.info(f"Processing Anki import for user {current_user.id}: {file.filename}")
        
        # Import cards
        import_service = AnkiImportService(db)
        result = import_service.import_cards_from_csv(
            csv_content=csv_content,
            user_id=str(current_user.id),
            deck_name=deck_name,
            preserve_scheduling=preserve_scheduling
        )
        # Persist raw import for future rehydration
        try:
            record = AnkiImportRecord(
                user_id=current_user.id,
                file_name=file.filename,
                deck_name=deck_name,
                preserve_scheduling=preserve_scheduling,
                csv_content=csv_content,
            )
            db.add(record)
            db.commit()
        except Exception:
            db.rollback()
            logger.warning("Failed to persist Anki import record; continuing without it")
        
        logger.info(f"Anki import completed for user {current_user.id}: {result}")
        
        return AnkiImportResponse(
            success=True,
            message=f"Successfully imported {result['imported']} cards",
            statistics=result
        )
        
    except UnicodeDecodeError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File encoding not supported. Please ensure your CSV is UTF-8 encoded."
        ) from exc
    except AnkiImportError as exc:
        logger.error(f"Anki import error for user {current_user.id}: {exc}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc)
        ) from exc
    except Exception as exc:
        logger.error(f"Unexpected error during Anki import for user {current_user.id}: {exc}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred during import"
        ) from exc


@router.post("/import/text", response_model=AnkiImportResponse)
def import_anki_cards_text(
    *,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
    request: AnkiImportRequest,
) -> AnkiImportResponse:
    """Import Anki cards from CSV text content.
    
    Alternative endpoint for importing cards by pasting CSV content directly.
    Useful for smaller imports or when file upload is not convenient.
    """
    
    if len(request.csv_content.encode("utf-8")) > MAX_ANKI_UPLOAD_BYTES:
        raise HTTPException(status.HTTP_413_CONTENT_TOO_LARGE, "CSV exceeds the import limit.")
    try:
        logger.info(f"Processing text-based Anki import for user {current_user.id}")
        
        # Import cards
        import_service = AnkiImportService(db)
        result = import_service.import_cards_from_csv(
            csv_content=request.csv_content,
            user_id=str(current_user.id),
            deck_name=request.deck_name,
            preserve_scheduling=request.preserve_scheduling
        )
        # Persist raw import for future rehydration
        try:
            record = AnkiImportRecord(
                user_id=current_user.id,
                file_name=None,
                deck_name=request.deck_name,
                preserve_scheduling=request.preserve_scheduling,
                csv_content=request.csv_content,
            )
            db.add(record)
            db.commit()
        except Exception:
            db.rollback()
            logger.warning("Failed to persist text-based Anki import record; continuing without it")
        
        logger.info(f"Text-based Anki import completed for user {current_user.id}: {result}")
        
        return AnkiImportResponse(
            success=True,
            message=f"Successfully imported {result['imported']} cards",
            statistics=result
        )
        
    except AnkiImportError as exc:
        logger.error(f"Anki import error for user {current_user.id}: {exc}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc)
        ) from exc
    except Exception as exc:
        logger.error(f"Unexpected error during text-based Anki import for user {current_user.id}: {exc}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred during import"
        ) from exc


@router.post("/rehydrate", response_model=AnkiImportResponse)
def rehydrate_from_last_import(
    *,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
    deck_name: str | None = None,
    preserve_scheduling: bool = True,
) -> AnkiImportResponse:
    """Re-import the most recent saved Anki CSV for the current user.

    Useful if the database was reset or vocabulary rows were lost.
    """

    try:
        from sqlalchemy import func, select

        from app.db.models.vocabulary import VocabularyWord

        # Quick short-circuit: if Anki vocabulary exists already, skip
        existing = db.scalar(
            select(func.count()).select_from(VocabularyWord).where(VocabularyWord.is_anki_card.is_(True))
        ) or 0
        if existing > 0:
            return AnkiImportResponse(success=True, message="Anki vocabulary already present; nothing to rehydrate", statistics={"total": 0, "imported": 0, "paired": 0, "skipped": 0, "errors": 0, "french_to_german": 0, "german_to_french": 0})

        rec = db.query(AnkiImportRecord).filter(AnkiImportRecord.user_id == current_user.id).order_by(AnkiImportRecord.created_at.desc()).first()
        if not rec:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No saved Anki import found for this user")

        importer = AnkiImportService(db)
        stats = importer.import_cards_from_csv(
            csv_content=rec.csv_content,
            user_id=str(current_user.id),
            deck_name=deck_name or rec.deck_name,
            preserve_scheduling=preserve_scheduling if preserve_scheduling is not None else rec.preserve_scheduling,
        )
        return AnkiImportResponse(success=True, message=f"Rehydrated {stats.get('imported', 0)} cards", statistics=stats)
    except HTTPException:
        raise
    except Exception as exc:
        logger.error(f"Error during Anki rehydrate for user {current_user.id}: {exc}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to rehydrate Anki import",
        ) from exc


@router.post("/review", response_model=AnkiReviewResponse)
def submit_anki_review(
    *,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_or_demo),
    payload: AnkiReviewRequest,
) -> AnkiReviewResponse:
    """Submit a review for an imported Anki card using SM-2 scheduling."""

    try:
        from app.services.vocabulary import VocabularyNotFoundError, VocabularyService
        from app.services.word_review import review_card

        try:
            word = VocabularyService(db).get_word(payload.word_id, viewer_id=current_user.id)
        except VocabularyNotFoundError as exc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc

        review = review_card(
            db,
            user=current_user,
            word=word,
            rating=payload.rating,
            review_format=payload.format,
            answer_text=payload.answer_text,
            direction=payload.direction,
            response_time_ms=payload.response_time_ms,
        )
        progress, verdict, note_native = review.progress, review.verdict, review.note_native
        db.commit()
        db.refresh(progress)

        return AnkiReviewResponse(
            word_id=word.id,
            scheduler=progress.scheduler or "anki",
            phase=getattr(progress, "phase", None),
            ease_factor=getattr(progress, "ease_factor", None),
            interval_days=getattr(progress, "interval_days", None),
            due_at=progress.due_at.isoformat() if getattr(progress, "due_at", None) else None,
            next_review=progress.next_review_date.isoformat() if getattr(progress, "next_review_date", None) else None,
            correct=verdict.correct if verdict is not None else None,
            expected=verdict.expected if verdict is not None else None,
            note_native=note_native,
        )
    except HTTPException:
        raise
    except Exception as exc:
        logger.error(f"Error submitting Anki review for user {current_user.id}: {exc}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred while recording the review",
        ) from exc
