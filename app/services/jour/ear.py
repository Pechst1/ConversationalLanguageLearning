"""«Le jour» — what the learner says aloud, as text.

Speech becomes text and the text is read like a typed answer; nothing is ever said about how it was
pronounced (owner decision, WP-27). The recording is not kept.

The recogniser differs from the other spoken surfaces on purpose. Tried on the session's own lines
(2026-12-22), ``whisper-1`` told to expect French translates German speech into French, which would
count as an answer, smooths over mistakes, and hears subtitles in silence. ``gpt-4o-mini-transcribe``
does none of that and costs half; told which lines are on the screen it also gets the short ones.
What it does do is repeat that hint when nobody speaks, so a repeated hint counts as silence.
"""
from __future__ import annotations

import re
import unicodedata
from datetime import UTC, datetime
from time import monotonic
from typing import Any

from sqlalchemy.orm import Session

from app.config import settings
from app.db.models.atelier import AtelierSession
from app.db.models.user import User
from app.services.audio_duration import audio_seconds
from app.services.llm_service import LLMProviderError
from app.services.transcription_cost import (
    USD_PER_MINUTE,
    estimate_audio_seconds,
    record_transcription_cost,
)

SURFACE = "jour"
#: The ledger entity a recording is booked against, so a round's spending can be summed.
ENTITY_TYPE = "jour_round"
MODEL, MODEL_USD_PER_MINUTE = "gpt-4o-mini-transcribe", 0.003
#: For a recording the first one cannot open.
FALLBACK_MODEL = "whisper-1"
MAX_BYTES = 2 * 1024 * 1024
#: About ten minutes of talking: several times what a day asks for, played twice.
MAX_USD_PER_ROUND = 0.03
#: The games have no round: what is said in them is booked against the day, a quarter of an hour of talking.
GAMES_ENTITY_TYPE = "jour_games"
MAX_USD_PER_DAY_OF_GAMES = 0.05
MAX_EXPECTED, MAX_EXPECTED_CHARS, MAX_TEXT = 4, 200, 300
#: Both tries together. The phone stops waiting after 15 seconds (``hearInJour``) and lets the
#: learner type; nothing may still be listened to, and paid for, after that.
PATIENCE_SECONDS = 11.0

NAMES = "Marin, Margaux, Lila, Gus, Camille, Romy, monsieur Marchand, Odile, Napoléon, le Mistral."
#: What Whisper hears when nobody speaks.
_PHANTOM = re.compile(r"sous-?titr|amara|d'avoir regard|abonnez|soustitreur", re.IGNORECASE)


class NotHeard(Exception):
    """The recording is refused before anything is paid for; the learner types instead."""

    def __init__(self, status_code: int, code: str) -> None:
        super().__init__(code)
        self.status_code, self.code = status_code, code


def enabled() -> bool:
    return bool(settings.ATELIER_SPOKEN_REPLY_ENABLED)


def spent_usd(db: Session, *, user: User, entity_type: str, entity_id: str) -> float:
    from sqlalchemy import func, select

    from app.db.models.pilot_event import PilotEvent
    from app.services.transcription_cost import TRANSCRIPTION_EVENT_TYPE

    total = db.scalar(
        select(func.coalesce(func.sum(PilotEvent.cost_usd), 0.0)).where(
            PilotEvent.user_id == user.id,
            PilotEvent.event_type == TRANSCRIPTION_EVENT_TYPE,
            PilotEvent.entity_type == entity_type,
            PilotEvent.entity_id == entity_id,
        )
    )
    return float(total or 0.0)


def hear(
    db: Session,
    *,
    user: User,
    session: AtelierSession | None,
    content: bytes,
    filename: str | None,
    content_type: str | None,
    expected: list[str],
    llm: Any,
) -> str:
    """What was said, or an empty string for silence. ``expected``: the lines the learner chooses from.
    Without a ``session`` it was said in a game."""

    from app.services.jour.talk import _budget_reached
    from app.services.spoken_reply import FakeTranscriber, fake_transcriber_active

    if not enabled():
        raise NotHeard(404, "jour_ear_off")
    if not content:
        raise NotHeard(400, "jour_ear_empty")
    measured = audio_seconds(content)
    seconds = estimate_audio_seconds(len(content), content_type, measured_seconds=measured)
    if len(content) > MAX_BYTES or seconds > float(settings.ATELIER_SPOKEN_REPLY_MAX_SECONDS):
        raise NotHeard(413, "jour_ear_too_long")
    if session is None:
        entity_type, entity_id, ceiling = GAMES_ENTITY_TYPE, datetime.now(UTC).date().isoformat(), MAX_USD_PER_DAY_OF_GAMES
    else:
        entity_type, entity_id, ceiling = ENTITY_TYPE, str(session.id), MAX_USD_PER_ROUND
    if spent_usd(db, user=user, entity_type=entity_type, entity_id=entity_id) >= ceiling or _budget_reached(db, user):
        raise NotHeard(429, "jour_ear_ceiling")
    user_id = user.id
    # Listening takes a second: nothing is held in the meantime.
    db.commit()

    if fake_transcriber_active():
        llm = FakeTranscriber()
    lines = [" ".join(line.split())[:MAX_EXPECTED_CHARS] for line in expected[:MAX_EXPECTED]]
    hint = " ".join([NAMES, *(line for line in lines if line)])
    price = MODEL_USD_PER_MINUTE
    since = monotonic()
    try:
        text = llm.transcribe_audio(
            content, filename=filename, content_type=content_type, model=MODEL, language="fr", prompt=hint, deadline_seconds=PATIENCE_SECONDS
        )
    except LLMProviderError as exc:
        if exc.retryable or exc.status_code not in (400, 415, 422):
            raise
        # Without the language: told to expect French, this one translates. It has what is left of the wait.
        left = max(2.0, PATIENCE_SECONDS - (monotonic() - since))
        text = llm.transcribe_audio(content, filename=filename, content_type=content_type, model=FALLBACK_MODEL, deadline_seconds=left)
        price = USD_PER_MINUTE
    record_transcription_cost(
        db, user_id=user_id, byte_count=len(content), content_type=content_type, measured_seconds=measured,
        surface=SURFACE, entity_type=entity_type, entity_id=entity_id, usd_per_minute=price,
    )
    db.commit()
    return said(text, hint=hint)


def said(text: str, *, hint: str) -> str:
    """The transcript, unless it is what a recogniser makes of silence."""

    text = " ".join(str(text or "").split())[:MAX_TEXT]
    if _PHANTOM.search(text) or _bare(text).startswith("marin margaux lila"):
        return ""
    # The hint again, or the end of it: two lines of a choice are never said in one breath.
    if len(_bare(text).split()) > 8 and _bare(hint).endswith(_bare(text)):
        return ""
    return text.replace("'", "’")


def _bare(text: str) -> str:
    flat = unicodedata.normalize("NFD", text.lower())
    return " ".join(re.findall(r"[a-z0-9]+", "".join(c for c in flat if not unicodedata.combining(c))))
