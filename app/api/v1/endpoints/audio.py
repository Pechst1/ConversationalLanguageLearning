"""Audio transcription and TTS endpoints."""
from contextlib import suppress
from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.responses import Response
from loguru import logger
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db, get_llm_service
from app.config import settings
from app.core.offload import off_event_loop
from app.db.models.user import User
from app.services import appels, spoken_reply, spoken_words
from app.services.audio_duration import audio_seconds
from app.services.cast_voices import speech_provider_for
from app.services.llm_service import LLMService, estimate_tts_cost_usd
from app.services.pilot_events import PilotEventService
from app.services.transcription_cost import record_transcription_cost

router = APIRouter()
MAX_AUDIO_UPLOAD_BYTES = 25 * 1024 * 1024

#: WP-70: the pilot-ledger event for ``POST /audio/speak``. It had no cost row at
#: all, so the daily spend cap could not see it.
SPEECH_EVENT_TYPE = "audio_speech"


def _record_speech_cost(db: Session, *, user_id, text: str, model: str) -> None:  # type: ignore[no-untyped-def]
    """One estimated cost row per synthesized line; telemetry never costs the audio."""

    try:
        PilotEventService(db).record(
            SPEECH_EVENT_TYPE,
            user_id=user_id,
            entity_type="speech",
            payload={
                "provider": speech_provider_for(model),
                "model": model,
                "chars": len(text),
                "estimated": True,
                "cost_basis": f"chars·{model}",
            },
            cost_usd=estimate_tts_cost_usd(model, len(text)),
        )
        db.commit()
    except Exception:  # pragma: no cover - defensive
        logger.warning("Speech cost row could not be written")
        with suppress(Exception):
            db.rollback()


class TTSRequest(BaseModel):
    """Request body for text-to-speech."""
    text: str = Field(..., min_length=1, max_length=4096)
    voice: str = Field("nova", description="No longer read: the narrator speaks. Older phones still send it.")
    provider: str | None = Field(None, description="No longer read. Older phones still send it.")


@router.post("/transcribe")
@off_event_loop
async def transcribe_audio(
    file: Annotated[UploadFile, File()],
    llm_service: Annotated[LLMService, Depends(get_llm_service)],
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
    surface: Annotated[str, Form()] = "unknown",
    journey_id: Annotated[str | None, Form()] = None,
    step_id: Annotated[str | None, Form()] = None,
    call_id: Annotated[str | None, Form()] = None,
) -> dict[str, str]:
    """Transcribe an audio file to text.

    WP-27 made speaking the daily journey's default output, so this is a paid
    endpoint on the learner's main path: every successful call writes one
    priced pilot-cost row (`app.services.transcription_cost`). Nothing here
    scores pronunciation — the transcript is graded as text, exactly like a
    typed answer.

    WP-158: ``surface="story_reply"`` is a spoken answer to a story character.
    It must name its journey and step; the flag, the ownership, the 30-second
    cap and the per-turn cost ceiling are checked before any provider call
    (`app.services.spoken_reply`), and the row is booked against the turn. The
    transcript is returned, never submitted: the client sends it through the
    same reply endpoint as a typed answer.

    Les appels: ``surface="appel"`` is a spoken line on a phone call. It names its
    ``call_id``; the flag, the call being live, the 30-second cap and the per-call
    cost ceiling are checked first (`app.services.appels.authorize_upload`), and the
    row is booked against the call.
    """
    if not file.content_type or not file.content_type.startswith("audio/"):
        raise HTTPException(status_code=400, detail="Invalid file type. Must be audio.")
    
    try:
        content = await file.read(MAX_AUDIO_UPLOAD_BYTES + 1)
    except Exception as exc:
        logger.exception("Failed to read uploaded audio")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not read the uploaded audio",
        ) from exc

    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Audio file is empty",
        )
    if len(content) > MAX_AUDIO_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail="Audio file exceeds the 25 MB limit",
        )

    logger.info("Received audio file: {} bytes", len(content))
    # The length the container declares, so a recorder's bit rate cannot make a
    # short answer «too long» or price it at four times its cost (2026-10-09).
    measured_seconds = audio_seconds(content)
    story_upload: spoken_reply.StoryUpload | None = None
    if surface == spoken_reply.STORY_REPLY_SURFACE:
        try:
            story_upload = spoken_reply.authorize_story_upload(
                db,
                user_id=current_user.id,
                journey_id=journey_id,
                step_id=step_id,
                byte_count=len(content),
                content_type=file.content_type,
                measured_seconds=measured_seconds,
            )
        except spoken_reply.SpokenReplyRefused as refused:
            raise HTTPException(
                status_code=refused.status_code, detail=refused.detail()
            ) from refused
    call_entity: str | None = None
    if surface == appels.SURFACE:
        try:
            call_entity = appels.authorize_upload(
                db,
                user=current_user,
                call_id=call_id,
                byte_count=len(content),
                content_type=file.content_type,
                measured_seconds=measured_seconds,
            )
        except appels.CallRefused as refused:
            raise HTTPException(
                status_code=refused.status_code, detail=refused.detail()
            ) from refused
    if spoken_reply.fake_transcriber_active():
        # WP-158: dev stacks with fake provider keys hear a deterministic transcript.
        llm_service = spoken_reply.FakeTranscriber()  # type: ignore[assignment]
    try:
        text = llm_service.transcribe_audio(
            content,
            filename=file.filename,
            content_type=file.content_type,
        )
        # After the call, so a failed request is not billed on the ledger.
        record_transcription_cost(
            db,
            user_id=current_user.id,
            byte_count=len(content),
            content_type=file.content_type,
            measured_seconds=measured_seconds,
            surface=surface,
            **(
                {
                    "entity_type": spoken_reply.TURN_ENTITY_TYPE,
                    "entity_id": story_upload.entity_id,
                    "extra": story_upload.ledger_fields(),
                }
                if story_upload is not None
                else {"entity_type": appels.ENTITY_TYPE, "entity_id": call_entity}
                if call_entity is not None
                else {}
            ),
        )
        db.commit()
        return {"text": text}
    except Exception as exc:
        logger.exception("Audio transcription failed")
        raise HTTPException(
            status_code=500,
            detail="Audio transcription failed",
        ) from exc


@router.post("/speak")
@off_event_loop
async def text_to_speech(
    request: TTSRequest,
    llm_service: Annotated[LLMService, Depends(get_llm_service)],
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db),
) -> Response:
    """A French sentence nobody recorded, read by the narrator at the learner's pace.

    Never by a character: an exercise's sentence is not something Romy said, and hers
    is the one voice with an accent of its own. What the app itself wrote is bought once for
    everybody (:mod:`app.services.spoken_words`); anything else is spoken and kept nowhere.
    """
    user_id = current_user.id
    try:
        spoken = spoken_words.speak(
            llm_service,
            db,
            user_id=user_id,
            text=request.text,
            band=getattr(current_user, "cefr_estimate", None),
            model=settings.FEUILLETON_AUDIO_TTS_MODEL,
        )
        # After the call, so a failed synthesis is not billed; and what was there already is not either.
        if spoken.bought:
            _record_speech_cost(db, user_id=user_id, text=request.text, model=spoken.bought)
        return Response(
            content=spoken.audio,
            media_type="audio/mpeg",
            headers={"Content-Disposition": "inline; filename=speech.mp3"},
        )
    except Exception as exc:
        logger.exception("Text-to-speech generation failed")
        raise HTTPException(
            status_code=500,
            detail="Text-to-speech generation failed",
        ) from exc
