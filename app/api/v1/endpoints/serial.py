"""Serial World API."""
from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.api.v1.endpoints.atelier import get_atelier_user
from app.config import settings
from app.core.offload import off_event_loop
from app.db.models.user import User
from app.schemas.serial import (
    SerialAvatarRequest,
)
from app.services.chrome_language import user_chrome_language
from app.services.serial import SerialThreadService

router = APIRouter(prefix="/serial", tags=["serial"])


def _ensure_enabled() -> None:
    if not settings.SERIAL_WORLD_ENABLED:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"code": "serial_world_disabled", "message": "Serial World is not enabled."},
        )


@router.get("/today")
@off_event_loop
async def get_serial_today(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_atelier_user)],
) -> dict:
    _ensure_enabled()
    return await SerialThreadService(db).today(current_user)


@router.get("/threads/current/episodes")
@off_event_loop
async def list_current_serial_episodes(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_atelier_user)],
) -> dict:
    _ensure_enabled()
    service = SerialThreadService(db)
    thread = await service.get_or_create_thread(current_user)
    current_episode = service.current_episode(thread)
    world = thread.world_bible if isinstance(thread.world_bible, dict) else {}
    return {
        "thread_id": str(thread.id),
        "season_number": int(world.get("season_number") or 1),
        "current_episode_index": thread.current_episode_index,
        "current_episode": service.serialize_episode(current_episode) if current_episode else None,
        "episodes": service.episode_archive(thread),
    }


@router.get("/season")
def get_serial_season(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_atelier_user)],
) -> dict:
    """The Feuilleton tab's season page (WP-44).

    Read-only by construction: unlike `/threads/current/episodes` it does not
    call `get_or_create_thread`, because opening a tab is not a decision to
    begin a story. A learner with no thread gets the honest empty page.
    """

    _ensure_enabled()
    return SerialThreadService(db).season_page(current_user)


@router.get("/season/wall")
def get_serial_season_wall(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_atelier_user)],
) -> dict:
    """Le mur du Mistral: the season's objects handed over so far, from the pages
    read, and the marks the learner's choices left on them. Read-only."""

    from app.services.season.wall import season_wall

    _ensure_enabled()
    return season_wall(db, current_user)


@router.get("/threads/current/cast")
@off_event_loop
async def get_current_serial_cast(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_atelier_user)],
) -> dict:
    _ensure_enabled()
    service = SerialThreadService(db)
    thread = await service.get_or_create_thread(current_user)
    return {
        "thread_id": str(thread.id),
        "cast": service.cast_payload(thread, language=user_chrome_language(current_user)),
    }


@router.post("/threads/current/avatar")
@off_event_loop
async def set_current_serial_avatar(
    request: SerialAvatarRequest,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_atelier_user)],
) -> dict:
    _ensure_enabled()
    service = SerialThreadService(db)
    thread = await service.get_or_create_thread(current_user)
    return service.set_user_avatar(
        thread,
        mode=request.mode,
        description=request.description,
        reference_images=request.reference_images,
        avatar_builder=request.avatar_builder,
    )
