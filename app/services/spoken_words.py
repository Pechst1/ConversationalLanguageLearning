"""The voice of what the app itself wrote: bought once, heard by everybody.

``POST /audio/speak`` reads out any French the phone sends. Most of it is the same for all learners,
the words of the word list and the lines of the games, and used to be bought again for each of them,
every day. This keeps those clips; everything else is spoken as before and kept nowhere.

**What counts as the app's own** is decided here, from files in this repository and from nothing else:
the text has to be, letter for letter, a word of the lexicon or a line of a game
(``app/data/spoken_lines.json``, written by ``scripts/spoken_lines.py``). Not the word table in the
database, which also holds words learners brought with them, and nothing the phone says about its text.
A learner's sentence or an answer to it is never in those files, so it is never kept.

**Where.** Rows of ``line_audio_clips``: the database is the only place that outlives a deploy. They have
ids of their own (:data:`SHELF`), so no clip made for one learner is ever read here. The id covers the
words, the narrator and the provider's settings, the row's ``model`` everything else about how it sounds
(:attr:`~app.services.cast_voices.SpeechSpec.cache_key`): with a new voice, model, pace, instruction or
setting the old clip is never asked for again. A row belongs to the learner it was bought for and goes
with the account; the next one who needs the word buys it again.

**The limit** is :data:`MAX_CLIPS`, the oldest go first. A word is about 10 KB, a line of a game up to 50.

**Two at once** buy it once: the second one waits for the first one's clip, or for its error. That holds
within a process, and the API runs in one (``WEB_CONCURRENCY``); two processes would at worst buy a word twice.
"""
from __future__ import annotations

import hashlib
import json
import threading
import uuid
from concurrent.futures import Future
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from loguru import logger
from sqlalchemy import delete, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.db.models._clock import app_now
from app.db.models.line_audio import LineAudioClip
from app.services.cast_voices import (
    ELEVEN_FORMAT,
    ELEVEN_LOUDER,
    ELEVEN_SETTINGS,
    ELEVEN_VOICES,
    NARRATOR_ID,
    NARRATOR_VOICE,
    clip_id_for,
    normalize_line_text,
)
from app.services.episode_audio import Synthesizer, speak_text, spec_for
from app.services.lexical_coverage import load_lexicon

LINES = Path(__file__).resolve().parents[1] / "data" / "spoken_lines.json"
#: What the ids of these clips begin with, and who they are said to be spoken by. Nobody else's do.
SHELF, SPEAKER = "app-", "app:own-words"
MAX_CLIPS = 4000
#: No line of the app is this long (25 seconds); something went wrong with it.
MAX_BYTES = 200_000


@dataclass(frozen=True, slots=True)
class Spoken:
    audio: bytes
    #: The model that was paid for it just now; ``None``: nothing was.
    bought: str | None
    #: What was read out, and so what it costs.
    text: str


@lru_cache(maxsize=1)
def _own() -> dict[str, str]:
    """Everything the app wrote that the phone may ask for, as it is written."""

    written = [*load_lexicon().lemmas, *json.loads(LINES.read_text(encoding="utf-8"))]
    return {key: text for text in written if (key := normalize_line_text(text))}


def own_text(text: str) -> str | None:
    """The app's own wording of ``text``, or ``None`` when it is not the app's."""

    return _own().get(normalize_line_text(text))


def speak(provider: Synthesizer, db: Session, *, user_id: uuid.UUID, text: str, band: str | None, model: str) -> Spoken:
    """The narrator reads it at the learner's pace. Raises when nobody can."""

    mine = own_text(text)
    if mine is None:
        audio, used, _live = _made(provider, text=text, band=band, model=model)
        return Spoken(audio, used, text)
    # Whoever waits, for the provider or for somebody else's clip, does not keep a connection meanwhile.
    try:
        db.commit()
    except SQLAlchemyError as exc:
        _no_shelf(db, exc)
    clip_id = _clip_id(mine)
    key = spec_for(NARRATOR_ID, band, model=model).cache_key
    with _lock:
        flight = _flights.get((clip_id, key))
        first = flight is None
        if flight is None:
            flight = _flights[clip_id, key] = Future()
        else:
            _waiting.append(flight)
    if not first:
        try:
            return Spoken(flight.result(), None, mine)
        finally:
            with _lock:
                _waiting.remove(flight)
    try:
        if kept := _kept(db, clip_id=clip_id, key=key):
            flight.set_result(kept)
            return Spoken(kept, None, mine)
        audio, used, live = _made(provider, text=mine, band=band, model=model)
        # Heard first, kept afterwards: nobody waits for the database of somebody else's request. Whoever
        # asks while it is being put away finds this flight still here.
        flight.set_result(audio)
        # The backup's voice is for the moment the narrator is away; the next one gets the narrator again.
        if live and len(audio) <= MAX_BYTES:
            _keep(db, user_id=user_id, text=mine, clip_id=clip_id, key=key, audio=audio)
        return Spoken(audio, used, mine)
    except BaseException as exc:
        if not flight.done():
            flight.set_exception(exc)
        raise
    finally:
        with _lock:
            del _flights[clip_id, key]


def _clip_id(text: str) -> str:
    """The words, the narrator's voice, and what the row's ``model`` leaves out: how every line is made at the provider."""

    made = f"{ELEVEN_FORMAT}|{sorted(ELEVEN_SETTINGS.items())}|{ELEVEN_LOUDER.get(ELEVEN_VOICES[NARRATOR_VOICE], 0)}"
    return f"{SHELF}{hashlib.sha256(made.encode()).hexdigest()[:8]}-{clip_id_for(NARRATOR_VOICE, text)}"


_lock = threading.Lock()
_flights: dict[tuple[str, str], Future[bytes]] = {}
_waiting: list[Future[bytes]] = []


def waiting() -> int:
    """How many are waiting for a clip somebody else is having made."""

    with _lock:
        return len(_waiting)


def _kept(db: Session, *, clip_id: str, key: str) -> bytes | None:
    try:
        audio = db.scalar(
            select(LineAudioClip.audio)
            .where(LineAudioClip.clip_id == clip_id, LineAudioClip.model == key, LineAudioClip.character_id == SPEAKER)
            .limit(1)
        )
        db.commit()
    except SQLAlchemyError as exc:
        _no_shelf(db, exc)
        return None
    return bytes(audio) if audio else None


def _no_shelf(db: Session, exc: Exception) -> None:
    """Whatever is wrong with the shelf, the word is there to be heard and its cost to be written down."""

    db.rollback()
    logger.warning("The shelf of spoken words is out of reach", error=type(exc).__name__)


def _made(provider: Synthesizer, *, text: str, band: str | None, model: str) -> tuple[bytes, str, bool]:
    spoken = speak_text(provider, text=text, voice=NARRATOR_VOICE, character_id=NARRATOR_ID, band=band, model=model)
    if not spoken.audio:
        raise RuntimeError("no audio came back")
    return bytes(spoken.audio), spoken.model, not spoken.fell_back


def _keep(db: Session, *, user_id: uuid.UUID, text: str, clip_id: str, key: str, audio: bytes) -> None:
    beyond = (
        select(LineAudioClip.id)
        .where(LineAudioClip.character_id == SPEAKER)
        .order_by(LineAudioClip.created_at.desc(), LineAudioClip.id)
        .offset(MAX_CLIPS)
    )
    try:
        db.add(
            LineAudioClip(
                user_id=user_id, clip_id=clip_id, voice=NARRATOR_VOICE, model=key, character_id=SPEAKER, text_fr=text,
                char_count=len(text), audio=audio, created_at=app_now(),
            )
        )
        db.flush()
        if old := list(db.scalars(beyond)):
            db.execute(delete(LineAudioClip).where(LineAudioClip.id.in_(old)))
        db.commit()
    except Exception as exc:  # noqa: BLE001 - it is paid for by now: it is heard and written down, whatever happens here
        _no_shelf(db, exc)


__all__ = ["MAX_CLIPS", "Spoken", "own_text", "speak", "waiting"]
