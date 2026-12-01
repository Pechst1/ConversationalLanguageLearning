"""WP-30 — «Le journal de bord»: the API.

Authenticated with the existing ``get_current_user`` dependency; no new token
path, no bypass. Every route answers the same envelope, so the Cahier tab
renders one state machine rather than five.

The load-bearing rule of this router is what it *omits*: while an entry is being
written, the response carries :class:`JournalCueView` — who, where, how long ago
— and no scene text at all. :class:`JournalRevealView` is attached only once
``entry_text`` exists on the row. The two are separate models rather than one
model with nullable fields, so "the reveal leaked into the prompt" is a type
error rather than a review comment.
"""
from __future__ import annotations

import uuid
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session, object_session

from app.api.deps import get_current_user, get_db
from app.core.rate_limit import enforce_recheck_limit
from app.db.models.journal import JournalEntry
from app.db.models.user import User
from app.schemas.verdict import VerdictView
from app.services import verdict_settle, verdicts
from app.services.journal import (
    ENTRY_MAX_CHARS,
    FOLLOWUP_MAX_CHARS,
    FOLLOWUP_OFFSET_DAYS,
    JOURNAL_VERSION,
    MIN_ENTRY_WORDS,
    RECALL_OFFSET_DAYS,
    JournalService,
    entry_cue,
    followup_line,
    recall_kept,
    reveal_view,
)

router = APIRouter(prefix="/journal", tags=["journal"])


class JournalCueView(BaseModel):
    """What the learner sees *before* writing.

    There is no ``setup_fr`` and no ``character_line_fr`` here, and there must never
    be: free recall with the scene on screen is copying. ``title_fr`` is the scene's
    name (#1138), the one «The scene as it was» is headed with, so the card and the
    reveal call one scene one thing; its words are given and recall nothing
    (``journal.given_by_cue``).
    """

    character_name: str | None = None
    location_name: str | None = None
    title_fr: str | None = None
    scene_date: str | None = None
    days_ago: int | None = None


class JournalRevealView(BaseModel):
    """The scene as it was. Attached only after the learner has written."""

    title_fr: str | None = None
    setup_fr: str | None = None
    character_line_fr: str | None = None
    #: Who says the opening line (#1081).
    character_line_speaker: str | None = None
    #: What the scene said after it, in order, once each: ``{"speaker_name", "text_fr"}`` (#1081).
    lines: list[dict] = Field(default_factory=list)
    callback_fr: str | None = None
    #: What the recall check held the retell to (#1063), in order: ``{"text_fr",
    #: "speaker_name", "at"}``; ``at`` names the printed line that holds it, ``None`` when
    #: none does and the card prints it on its own.
    kept: list[dict] = Field(default_factory=list)


class JournalCorrectionView(BaseModel):
    """One correction in the foreground; the rest on demand."""

    assessment_status: str = "unavailable"
    assessment_truncated: bool = False
    verdict: str | None = None
    corrected_answer: str = ""
    #: Only when the check did not happen: 'timeout' | 'model_error' |
    #: 'no_check_target'. The last one cannot be retried.
    failure_reason: str | None = None
    #: 'model' | 'deterministic' (#250). A deterministic check is the model-free pass of the
    #: shared corrector: it marks real mistakes, it cannot certify a text as right.
    checker: str | None = None
    #: Whether asking the model again could change a deterministic check.
    retryable: bool = False
    explanation_language: str | None = None
    foreground: dict | None = None
    errata: list[dict] = Field(default_factory=list)
    #: The one verdict shape (#333): who checked this and whether it counts.
    check: VerdictView | None = None


class JournalEntryView(BaseModel):
    id: str
    status: str
    scene_date: str
    offered_on: str
    followup_due_on: str
    cue: JournalCueView
    prompt_fr: str
    entry_text: str | None = None
    correction: JournalCorrectionView | None = None
    #: The content half, deliberately not folded into the correction.
    content_recall: dict | None = None
    reaction_fr: str | None = None
    reveal: JournalRevealView | None = None
    vocabulary_credit: dict | None = None
    errata_recorded: int = 0


class JournalFollowupView(BaseModel):
    entry_id: str
    prompt_fr: str
    due_on: str
    answered: bool = False
    text: str | None = None
    signal: str | None = None
    #: How much of the scene the one-line answer named, so the answer can be
    #: met with a result and not only a card that disappears (#337). ``None``
    #: until answered.
    facts_total: int | None = None
    facts_matched: int | None = None
    #: The fixes for the answer (#775): ``None`` before it is answered, or for an answer
    #: saved before the check existed. ``checked_by`` is ``model`` when the retell's check
    #: read it (#1151), ``rules`` when only the basic check ran.
    corrections: list[dict] | None = None
    checked_by: str | None = None


class JournalEnvelope(BaseModel):
    """One shape for every journal route."""

    version: str = JOURNAL_VERSION
    #: 'none' | 'offered' | 'written' | 'unavailable' | 'skipped'. An 'expired' offer is never sent: it is replaced or absent.
    status: str
    entry: JournalEntryView | None = None
    followup: JournalFollowupView | None = None
    recall_offset_days: int = RECALL_OFFSET_DAYS
    followup_offset_days: int = FOLLOWUP_OFFSET_DAYS
    min_entry_words: int = MIN_ENTRY_WORDS


class WriteRequest(BaseModel):
    text: str = Field(default="", max_length=ENTRY_MAX_CHARS * 4)


class FollowupRequest(BaseModel):
    text: str = Field(default="", max_length=FOLLOWUP_MAX_CHARS * 4)


#: The brief, in French. It names the length and says the scene is hidden, so a
#: learner is never guessing at what the empty field wants.
ENTRY_PROMPT_FR = (
    "De mémoire, sans relire la scène : que s’est-il passé ? Deux à quatre "
    "phrases, en français."
)


def _cue_view(entry: JournalEntry, today: date) -> JournalCueView:
    """The stored cue, with «how long ago» counted from today.

    ``days_ago`` is relative to the day it is read, so it is never read back from
    the row: a value stored at offer time said «Yesterday» for as long as the
    entry stayed open (#444).
    """
    cue = entry_cue(entry)
    if entry.scene_date is not None:
        cue["days_ago"] = (today - entry.scene_date).days
    return JournalCueView(**cue)


def _entry_view(entry: JournalEntry, today: date) -> JournalEntryView:
    written = bool(entry.entry_text)
    return JournalEntryView(
        id=str(entry.id),
        status=str(entry.status),
        scene_date=entry.scene_date.isoformat(),
        offered_on=entry.offered_on.isoformat(),
        followup_due_on=entry.followup_due_on.isoformat(),
        cue=_cue_view(entry, today),
        prompt_fr=ENTRY_PROMPT_FR,
        entry_text=entry.entry_text,
        # Everything below exists only once the learner has written. Guarding on
        # the stored text rather than on the status keeps a failed correction
        # from hiding the learner's own paragraph back from them.
        correction=(
            JournalCorrectionView(
                **{
                    key: value
                    for key, value in dict(entry.correction or {}).items()
                    if key in JournalCorrectionView.model_fields and key != "check"
                },
                check=VerdictView.of(
                    verdicts.from_journal(entry.correction, text=entry.entry_text or ""),
                    checked_since=verdict_settle.checked_since(object_session(entry), "journal_entry", entry.id),
                ),
            )
            if written
            else None
        ),
        content_recall=dict(entry.content_recall or {}) or None if written else None,
        reaction_fr=entry.reaction_fr if written else None,
        reveal=JournalRevealView(**reveal_view(entry.scene_reveal, kept=recall_kept(entry))) if written else None,
        vocabulary_credit=dict(entry.vocabulary_credit or {}) or None if written else None,
        errata_recorded=len(entry.errata_ids or []) if written else 0,
    )


def _followup_view(entry: JournalEntry) -> JournalFollowupView:
    answered = entry.followup_answered_at is not None
    recall = dict(entry.followup_recall or {}) if answered else {}
    return JournalFollowupView(
        entry_id=str(entry.id),
        prompt_fr=followup_line(entry),
        due_on=entry.followup_due_on.isoformat(),
        answered=entry.followup_answered_at is not None,
        text=entry.followup_text,
        signal=entry.followup_signal,
        facts_total=int(recall.get("facts_total") or 0) if answered else None,
        facts_matched=len(recall.get("matched") or []) if answered else None,
        corrections=[
            {
                "learner_text": item.get("learner_text"),
                "corrected_target": item.get("corrected_target"),
                "why_wrong": item.get("why_wrong"),
            }
            for item in recall.get("errata") or []
            if isinstance(item, dict)
        ]
        if answered and recall.get("checked_by")
        else None,
        checked_by=recall.get("checked_by") if answered else None,
    )


def _envelope(
    db: Session,
    user: User,
    entry: JournalEntry | None,
    *,
    answered_followup: JournalEntry | None = None,
) -> JournalEnvelope:
    service = JournalService(db)
    # ``followup_due`` only ever returns an *unanswered* line, so the answer to
    # it has no way to come back unless the route that took it says so. The
    # answering route hands its entry in, and the learner sees the result.
    followup = answered_followup or service.followup_due(user)
    return JournalEnvelope(
        status=str(entry.status) if entry is not None else "none",
        entry=_entry_view(entry, service.today_for(user)) if entry is not None else None,
        followup=_followup_view(followup) if followup is not None else None,
    )


def _load(db: Session, user: User, entry_id: uuid.UUID) -> JournalEntry:
    entry = (
        db.query(JournalEntry)
        .filter(JournalEntry.id == entry_id, JournalEntry.user_id == user.id)
        .first()
    )
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Entrée introuvable"
        )
    return entry


@router.get("/state", response_model=JournalEnvelope)
def read_state(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> JournalEnvelope:
    """What the journal should show today.

    Creating the offer on a GET is deliberate and safe: it is idempotent, writes
    no learner content, and the alternative — a client that has to POST before
    it can render — turns an empty tab into a mutation.
    """
    entry = JournalService(db).offer(current_user)
    return _envelope(db, current_user, entry)


@router.get("/entries", response_model=list[JournalEntryView])
def list_entries(
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[JournalEntryView]:
    """The learner's own writing, newest first. Their journal, not a report."""
    rows = (
        db.query(JournalEntry)
        .filter(
            JournalEntry.user_id == current_user.id,
            JournalEntry.entry_text.isnot(None),
        )
        .order_by(JournalEntry.scene_date.desc())
        .limit(max(1, min(int(limit), 100)))
        .all()
    )
    today = JournalService(db).today_for(current_user)
    return [_entry_view(row, today) for row in rows]


@router.post("/{entry_id}/write", response_model=JournalEnvelope)
def write_entry(
    entry_id: uuid.UUID,
    payload: WriteRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> JournalEnvelope:
    """Store the recap, correct it, and reveal the scene.

    Replaying it is a no-op: the entry already carries text, so no second paid
    correction is bought and the stored verdict stands.
    """
    entry = _load(db, current_user, entry_id)
    if entry.status == "offered" and not str(payload.text or "").strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Écrivez d’abord quelques phrases.",
        )
    entry = JournalService(db).write(current_user, entry, text=payload.text)
    return _envelope(db, current_user, entry)


@router.post("/{entry_id}/retry", response_model=JournalEnvelope)
def retry_correction(
    entry_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> JournalEnvelope:
    """Run the French check again on a paragraph whose check failed.

    No body: the stored text is what gets checked. A no-op on any entry whose
    check already succeeded, so a double tap buys one call. Limited per learner and
    day (``VERDICT_RECHECK_DAILY_LIMIT``, package V).
    """
    enforce_recheck_limit(current_user)
    entry = _load(db, current_user, entry_id)
    # Package V stage 3: the settlement job, inline and on the learner's own limit.
    verdict_settle.ask(db, user=current_user, row=entry, subject_type="journal_entry")
    db.refresh(entry)
    return _envelope(db, current_user, entry)


@router.post("/{entry_id}/skip", response_model=JournalEnvelope)
def skip_entry(
    entry_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> JournalEnvelope:
    """The learner declined this scene. Asked once, then let go."""
    entry = _load(db, current_user, entry_id)
    entry = JournalService(db).skip(entry)
    return _envelope(db, current_user, entry)


@router.post("/{entry_id}/followup", response_model=JournalEnvelope)
def answer_followup(
    entry_id: uuid.UUID,
    payload: FollowupRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> JournalEnvelope:
    """One line, a week later. Its answer is the ``used_again_later`` signal."""
    entry = _load(db, current_user, entry_id)
    if not str(payload.text or "").strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Une phrase suffit.",
        )
    answered = JournalService(db).answer_followup(current_user, entry, text=payload.text)
    return _envelope(
        db,
        current_user,
        JournalService(db).offer(current_user),
        answered_followup=answered if answered.followup_answered_at is not None else None,
    )
