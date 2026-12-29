"""User management endpoints."""
from __future__ import annotations

import json
import uuid
from collections.abc import Iterator
from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.encoders import jsonable_encoder
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.api import deps
from app.core.security import get_password_hash, verify_password
from app.db.models.user import User
from app.schemas import (
    UserEmailChange,
    UserPasswordChange,
    UserRead,
    UserSettingsRead,
    UserSettingsUpdate,
    UserUpdate,
)
from app.services.auth import AuthService, EmailAlreadyExistsError, EmailUnverifiedError
from app.services.gdpr_export import learner_records_json
from app.services.users import UserNotFoundError, UserService
from app.utils.cache import build_cache_key, cache_backend

router = APIRouter(prefix="/users", tags=["users"])


def _invalidate_user_cache(user_id: uuid.UUID) -> None:
    cache_backend.invalidate("user:profile", key=build_cache_key(user_id=str(user_id)))


def _is_admin(user: User) -> bool:
    return str(getattr(user, "role", "user") or "user") == "admin"


def _require_admin(user: User) -> None:
    if not _is_admin(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges are required.",
        )


@router.get("/me", response_model=UserRead)
def read_current_user(current_user: User = Depends(deps.get_current_user)) -> UserRead:
    """Return the authenticated user profile."""

    cache_key = build_cache_key(user_id=str(current_user.id))
    cached = cache_backend.get("user:profile", cache_key)
    if cached is not None:
        return cached

    payload = UserRead.model_validate(current_user).model_dump(mode="json")
    cache_backend.set("user:profile", cache_key, payload, ttl_seconds=300)
    return payload


@router.patch("/me", response_model=UserRead)
def update_current_user(
    payload: UserUpdate,
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db),
) -> UserRead:
    """Allow the authenticated user to update their profile details."""

    service = UserService(db)
    updated = service.update(current_user, payload)
    _invalidate_user_cache(updated.id)
    cache_key = build_cache_key(user_id=str(updated.id))
    response = UserRead.model_validate(updated).model_dump(mode="json")
    cache_backend.set("user:profile", cache_key, response, ttl_seconds=300)
    return response


@router.get("/me/settings", response_model=UserSettingsRead)
def read_current_user_settings(current_user: User = Depends(deps.get_current_user)) -> UserSettingsRead:
    """Return the authenticated user's editable settings bundle."""

    return UserSettingsRead.model_validate(current_user)


@router.patch("/me/settings", response_model=UserSettingsRead)
def update_current_user_settings(
    payload: UserSettingsUpdate,
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db),
) -> UserSettingsRead:
    """Update the authenticated user's account and app preferences."""

    from app.services.jour.entree import LEVELS, begin_at

    level, goal = current_user.proficiency_level, current_user.cefr_target_level
    updated = UserService(db).update(current_user, payload)
    if updated.proficiency_level != level and updated.proficiency_level in LEVELS:
        # The estimate is what the day goes by, and on its own it only ever follows upwards.
        begin_at(db, user=updated, level=updated.proficiency_level, how="settings")
        if payload.cefr_target_level not in (None, goal):
            updated.cefr_target_level = payload.cefr_target_level
        db.commit()
    _invalidate_user_cache(updated.id)
    return UserSettingsRead.model_validate(updated)


@router.patch("/me/password", status_code=status.HTTP_204_NO_CONTENT)
def change_current_user_password(
    payload: UserPasswordChange,
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db),
) -> None:
    """Change the current user's password and revoke existing sessions."""

    if not verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect.")
    current_user.hashed_password = get_password_hash(payload.new_password)
    current_user.password_updated_at = datetime.now(UTC)
    current_user.auth_version = int(current_user.auth_version or 0) + 1
    db.add(current_user)
    db.commit()
    AuthService(db).revoke_all_refresh_tokens(current_user)
    _invalidate_user_cache(current_user.id)


@router.patch("/me/email", response_model=UserRead)
def change_current_user_email(
    payload: UserEmailChange,
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db),
) -> UserRead:
    """Ask to change the sign-in address (S4 stage 3).

    Needs the password and a verified current address. The new address is held
    in ``pending_email`` and gets a code; ``email`` changes only when that code
    is typed (``POST /auth/verify-email``), and the old address is then told.
    """

    if not verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect.")
    try:
        user = AuthService(db).request_email_change(current_user, str(payload.new_email))
    except EmailUnverifiedError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"code": "email_unverified", "message": str(exc)},
        ) from exc
    except EmailAlreadyExistsError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="A user with this email already exists.") from exc
    _invalidate_user_cache(user.id)
    return UserRead.model_validate(user).model_dump(mode="json")


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
def delete_current_user(
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db),
) -> None:
    """Permanently delete the authenticated user account."""
    AuthService(db).revoke_all_refresh_tokens(current_user)
    service = UserService(db)
    service.delete(current_user)


@router.get("", response_model=list[UserRead], include_in_schema=False)
@router.get("/", response_model=list[UserRead])
def list_users(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> list[User]:
    """Return a paginated list of users ordered by recency."""

    _require_admin(current_user)
    service = UserService(db)
    return service.list_users(limit=limit, offset=offset)


@router.get("/{user_id}", response_model=UserRead)
def read_user_by_id(
    user_id: uuid.UUID,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> UserRead:
    """Fetch a user profile when it is the current user or an admin request."""

    if current_user.id != user_id:
        _require_admin(current_user)

    cache_key = build_cache_key(user_id=str(user_id))
    cached = cache_backend.get("user:profile", cache_key)
    if cached is not None:
        return cached

    service = UserService(db)
    try:
        user = service.get(user_id)
    except UserNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    payload = UserRead.model_validate(user).model_dump(mode="json")
    cache_backend.set("user:profile", cache_key, payload, ttl_seconds=300)
    return payload


@router.get("/me/export", response_model=dict)
def export_user_data(
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db),
) -> StreamingResponse:
    """Export all user data as JSON for GDPR compliance.
    
    Returns comprehensive data including:
    - User profile
    - Vocabulary progress
    - Grammar progress
    - Error tracking
    - Session history
    - Achievements
    """
    from app.db.models.achievement import Achievement, UserAchievement
    from app.db.models.error import UserError
    from app.db.models.grammar import UserGrammarProgress
    from app.db.models.progress import UserVocabularyProgress
    from app.db.models.session import LearningSession
    
    # Get all progress
    vocab_progress = db.query(UserVocabularyProgress).filter(
        UserVocabularyProgress.user_id == current_user.id
    ).all()
    
    grammar_progress = db.query(UserGrammarProgress).filter(
        UserGrammarProgress.user_id == current_user.id
    ).all()
    
    errors = db.query(UserError).filter(
        UserError.user_id == current_user.id
    ).all()
    
    sessions = db.query(LearningSession).filter(
        LearningSession.user_id == current_user.id
    ).order_by(LearningSession.created_at.desc()).limit(100).all()
    
    achievements = (
        db.query(UserAchievement, Achievement)
        .join(Achievement, Achievement.id == UserAchievement.achievement_id)
        .filter(UserAchievement.user_id == current_user.id)
        .all()
    )


    account = {
        "exported_at": datetime.now(UTC).isoformat(),
        "user": {
            "id": str(current_user.id),
            "email": current_user.email,
            "full_name": current_user.full_name,
            "proficiency_level": current_user.proficiency_level,
            "level": current_user.level,
            "total_xp": current_user.total_xp,
            "current_streak": current_user.current_streak,
            "longest_streak": current_user.longest_streak,
            "created_at": current_user.created_at.isoformat() if current_user.created_at else None,
            # The drawn character from the avatar editor (null until made).
            "avatar": current_user.avatar,
        },
        "vocabulary_progress": [
            {
                "word_id": p.word_id,
                "state": p.state,
                "stability": p.stability,
                "difficulty": p.difficulty,
                "reps": p.reps,
                "lapses": p.lapses,
                "last_review": p.last_review_date.isoformat() if p.last_review_date else None,
                "next_review": p.next_review_date.isoformat() if p.next_review_date else None,
            }
            for p in vocab_progress
        ],
        "grammar_progress": [
            {
                "concept_id": p.concept_id,
                "score": p.score,
                "reps": p.reps,
                "state": p.state,
                "last_review": p.last_review.isoformat() if p.last_review else None,
                "next_review": p.next_review.isoformat() if p.next_review else None,
            }
            for p in grammar_progress
        ],
        "errors": [
            {
                "category": e.error_category,
                "subcategory": e.subcategory,
                "original_text": e.original_text,
                "correction": e.correction,
                "occurrences": e.occurrences,
                "lapses": e.lapses,
                "state": e.state,
            }
            for e in errors
        ],
        "sessions": [
            {
                "id": str(s.id),
                "created_at": s.created_at.isoformat() if s.created_at else None,
                "status": s.status,
                "xp_earned": s.xp_earned,
            }
            for s in sessions
        ],
        "achievements": [
            {
                "achievement_key": definition.achievement_key,
                "name": definition.name,
                "unlocked_at": unlocked.unlocked_at.isoformat() if unlocked.unlocked_at else None,
                "completed": bool(unlocked.completed),
                "xp_rewarded": definition.xp_reward,
            }
            for unlocked, definition in achievements
        ],
    }
    user_id = current_user.id

    def pieces() -> Iterator[str]:
        yield json.dumps(jsonable_encoder(account), ensure_ascii=False)[:-1]
        # WP-74 — everything else the learner wrote or the app recorded about
        # them: journal, missions and the Courrier, intake artefacts, rehearsals,
        # the living story, placement, daily journeys… (every row, secrets omitted).
        yield ',"learner_records":'
        yield from learner_records_json(db, user_id=user_id)
        yield "}"

    return StreamingResponse(pieces(), media_type="application/json")


@router.post("/me/sign-out-all", status_code=status.HTTP_204_NO_CONTENT)
def sign_out_all_devices(
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db),
) -> None:
    """Sign out from all devices by invalidating all user sessions.
    
    This forces re-authentication on all devices.
    Note: Actual implementation depends on session management strategy.
    For JWT, this would require a token blacklist or version increment.
    """
    current_user.auth_version = int(current_user.auth_version or 0) + 1
    db.add(current_user)
    db.commit()
    AuthService(db).revoke_all_refresh_tokens(current_user)
    _invalidate_user_cache(current_user.id)
