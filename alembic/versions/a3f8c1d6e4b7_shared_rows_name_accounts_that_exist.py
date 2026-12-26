"""Shared rows refer to accounts and answers that exist.

What account deletion does for one learner (``answer_memo.forget``,
``PilotEventService.anonymise``), applied once to what is stored: remembered verdicts,
pilot events without an account, reports about an exercise, the kept gold reports.
Changes rows, no schema. Self-contained on purpose: a later change of the services must
not change what this did.

Revision ID: a3f8c1d6e4b7
Revises: e7c1a94f2b63
Create Date: 2026-12-26
"""

from __future__ import annotations

import re
import uuid
from typing import Any

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision = "a3f8c1d6e4b7"
down_revision = "e7c1a94f2b63"
branch_labels = None
depends_on = None

BATCH = 500
_JSON = postgresql.JSONB().with_variant(sa.JSON(), "sqlite")
_UUID = postgresql.UUID(as_uuid=True)

MEMOS = sa.table(
    "answer_memos",
    sa.column("id", _UUID),
    sa.column("item_label", sa.Text()),
    sa.column("payload", _JSON),
    sa.column("confirmation", _JSON),
    sa.column("backing", _JSON),
    sa.column("settled", _JSON),
    sa.column("revoked_reason", sa.Text()),
)
EVENTS = sa.table(
    "pilot_events",
    sa.column("id", _UUID),
    sa.column("user_id", _UUID),
    sa.column("event_type", sa.String()),
    sa.column("entity_type", sa.String()),
    sa.column("entity_id", sa.String()),
    sa.column("payload", _JSON),
)
REPORTS = sa.table(
    "atelier_generation_events",
    sa.column("id", _UUID),
    sa.column("user_id", _UUID),
    sa.column("event_type", sa.String()),
    sa.column("payload", _JSON),
)

#: What a memo's entry points at, and the table that has it.
SUBJECTS = {
    "forge_attempt": "atelier_attempts",
    "placement_turn": "placement_sessions",
    "journey_step": "daily_journey_steps",
}
ITEM_KEYS = ("instruction", "instruction_fr", "prompt", "prompt_fr", "sentence", "source_fr", "example_answer")
#: Where an event keeps a code; the text under any other key goes.
CODE_KEYS = frozenset(
    {
        "band", "code", "conflict_kind", "cost_basis", "failure", "format", "generator_version", "help_kind", "kind",
        "language", "level", "mode", "model", "outcome", "phase", "prompt_version", "provider", "reason", "reasons", "release",
        "round", "rung", "since", "source", "stage", "state", "status", "step_kind", "surface", "timezone",
        "verdict", "version",
    }
)
THING_ID = re.compile(r"(?!user_|learner_|account_)[a-z_]+_id")
ONE_TOKEN = re.compile(r"\S{1,120}")
ANY_ID = re.compile(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}")


def _as_uuid(value: Any) -> uuid.UUID | None:
    try:
        return uuid.UUID(str(value))
    except ValueError:
        return None


def _missing(bind: Any, table: str, values: set[str]) -> set[str]:
    """The ids among ``values`` that ``table`` does not have."""

    found: set[uuid.UUID] = set()
    source = sa.table(table, sa.column("id", _UUID))
    wanted = sorted({key for value in values if (key := _as_uuid(value)) is not None}, key=str)
    for start in range(0, len(wanted), BATCH):
        found.update(bind.scalars(sa.select(source.c.id).where(source.c.id.in_(wanted[start : start + BATCH]))))
    return {value for value in values if (key := _as_uuid(value)) is not None and key not in found}


def _codes(value: Any, key: str = "") -> Any:
    if isinstance(value, dict):
        kept = {name: _codes(item, name) for name, item in value.items()}
        return {name: item for name, item in kept.items() if item is not None}
    if isinstance(value, list):
        return [kept for item in value if (kept := _codes(item, key)) is not None]
    if isinstance(value, str):
        named = key in CODE_KEYS or THING_ID.fullmatch(key)
        return value if named and ONE_TOKEN.fullmatch(value) else None
    return value


def _subject(entry: dict[str, Any]) -> tuple[str, str]:
    return str(entry.get("subject_type") or ""), str(entry.get("subject_id") or "").split(":", 1)[0]


def _shared_payload(payload: dict[str, Any]) -> dict[str, Any]:
    kept = {key: value for key, value in payload.items() if key not in {"answer", "appeal"}}
    item = kept.get("item")
    if isinstance(item, dict):
        prompt = item.get("prompt") if isinstance(item.get("prompt"), dict) else {}
        items = prompt.get("items") or []
        first = items[0] if items and isinstance(items[0], dict) else {}
        shown = {key: first.get(key) or prompt.get(key) for key in ITEM_KEYS if first.get(key) or prompt.get(key)}
        accepted = [*(first.get("accepted_answers") or []), *(prompt.get("accepted_answers") or [])]
        kept["item"] = {
            "round": item.get("round"),
            "mode": item.get("mode"),
            "prompt": {**shown, "accepted_answers": list(dict.fromkeys(accepted))},
        }
    return kept


def _memos(bind: Any) -> None:
    if bind.dialect.name == "postgresql":
        # Learners answer while this runs, and an answer writes the same lists: this waits
        # for the answers under way, reads what they wrote, and the next ones wait for it.
        # EXCLUSIVE, because an answer first locks its row and writes later
        # (``answer_memo._for_writing``): a weaker lock would let both wait for each other.
        bind.execute(sa.text("SET LOCAL lock_timeout = '10s'"))
        bind.execute(sa.text("LOCK TABLE answer_memos IN EXCLUSIVE MODE"))
    rows = bind.execute(
        sa.select(MEMOS.c.id, MEMOS.c.backing, MEMOS.c.settled, MEMOS.c.revoked_reason).order_by(MEMOS.c.id)
    ).all()
    users: set[str] = set()
    appeals: set[str] = set()
    subjects: dict[str, set[str]] = {kind: set() for kind in SUBJECTS}
    for row in rows:
        users.update(ANY_ID.findall(row.revoked_reason or ""))
        for entry in [*(row.backing or []), *(row.settled or [])]:
            if entry.get("user_id"):
                users.add(str(entry["user_id"]))
            if entry.get("appeal"):
                appeals.add(str(entry["appeal"]))
            kind, subject = _subject(entry)
            if kind in subjects:
                subjects[kind].add(subject)
    no_user = _missing(bind, "users", users)
    no_appeal = _missing(bind, "verdict_appeals", appeals)
    no_subject = {kind: _missing(bind, SUBJECTS[kind], ids) for kind, ids in subjects.items()}

    def gone(entry: dict[str, Any]) -> bool:
        if entry.get("user_id"):
            return str(entry["user_id"]) in no_user
        kind, subject = _subject(entry)
        return subject in no_subject.get(kind, set()) or str(entry.get("appeal") or "") in no_appeal

    for row in rows:
        backing = [entry for entry in row.backing or [] if not gone(entry)]
        settled = [entry for entry in row.settled or [] if not gone(entry)]
        before = len(row.backing or []) + len(row.settled or [])
        by_nobody = any(found in no_user for found in ANY_ID.findall(row.revoked_reason or ""))
        if len(backing) + len(settled) == before and not by_nobody:
            continue
        if before and not backing and not settled:
            bind.execute(sa.delete(MEMOS).where(MEMOS.c.id == row.id))
            continue
        values: dict[str, Any] = {"backing": backing, "settled": settled}
        if by_nobody:
            values["revoked_reason"] = "revoked"
        if len(backing) < len(row.backing or []):
            memo = bind.execute(
                sa.select(MEMOS.c.payload, MEMOS.c.confirmation, MEMOS.c.item_label).where(MEMOS.c.id == row.id)
            ).one()
            values["payload"] = _shared_payload(memo.payload or {})
            values["item_label"] = (memo.item_label or "").split(":retest:", 1)[0]
            confirmation = dict(memo.confirmation or {})
            if str(confirmation.get("appeal") or "") in no_appeal:
                confirmation.pop("appeal")
            values["confirmation"] = confirmation
        bind.execute(sa.update(MEMOS).where(MEMOS.c.id == row.id).values(**values))


def _event(row: Any) -> dict[str, Any]:
    payload = row.payload or {}
    if row.event_type == "client_crash" and isinstance(payload, dict) and payload.get("signed_in") is False:
        # Reported before anybody signed in: written without an account to begin with.
        return {"payload": payload}
    if row.event_type == "gold_shadow_report":
        detail = [{key: value for key, value in item.items() if key != "user_id"} for item in payload.get("learners_detail") or []]
        return {"entity_id": row.entity_id, "payload": {**payload, "learners_detail": detail}}
    entity_id = row.entity_id
    if entity_id and (row.entity_type == "user" or entity_id.startswith("rehearsal-ready:")):
        entity_id = ANY_ID.sub("deleted", entity_id)
    return {"entity_id": entity_id, "payload": _codes(payload)}


def _in_batches(bind: Any, table: Any, where: Any, change: Any) -> None:
    last = None
    while True:
        query = sa.select(table).where(where).order_by(table.c.id).limit(BATCH)
        rows = bind.execute(query if last is None else query.where(table.c.id > last)).all()
        if not rows:
            return
        last = rows[-1].id
        for row in rows:
            values = change(row)
            if any(getattr(row, key) != value for key, value in values.items()):
                bind.execute(sa.update(table).where(table.c.id == row.id).values(**values))


def upgrade() -> None:
    bind = op.get_bind()
    _in_batches(bind, EVENTS, EVENTS.c.user_id.is_(None), _event)
    _in_batches(
        bind,
        REPORTS,
        sa.and_(REPORTS.c.user_id.is_(None), REPORTS.c.event_type == "user_report"),
        lambda row: {"payload": _codes({**(row.payload or {}), "reason": None})},
    )
    # Last, so the table is locked for as short as possible and in the order a deletion locks.
    _memos(bind)


def downgrade() -> None:
    """Nothing to undo: the schema is the same."""
