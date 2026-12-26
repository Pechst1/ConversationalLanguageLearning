"""WP-74 — the GDPR export covers every table that holds a learner's content.

The hand-written export in ``users.py`` knew six tables; the journal, missions,
intake artefacts, rehearsals, the living story, the Courrier, placement and the
daily journeys were all missing. Rather than add another hand-picked list that
drifts the next time a table is born, this walks the mapped metadata:

* every table with a ``user_id`` foreign key to ``users`` is exported, filtered
  to *this* learner, unless it is in :data:`EXCLUDED_USER_TABLES` with a reason;
* a few child tables that hold the learner's own words but carry no ``user_id``
  (chat messages, review logs, journey steps, serial episodes) are exported
  through their owning row (:data:`CHILD_TABLES`);
* columns that are secrets (hashes, tokens, keys) are never written out;
* every row is written, newest first; the export is sent table by table in pieces of
  :data:`ROWS_PER_CHUNK` rows, so its size never sits in memory.

``tests/test_wp74_gdpr_export.py`` fails when a new user-linked table appears
without being exported or explicitly excluded.
"""
from __future__ import annotations

import importlib
import json
import pkgutil
import re
import uuid
from collections.abc import Iterator
from datetime import date, datetime
from decimal import Decimal
from typing import Any

from sqlalchemy import LargeBinary, Table, inspect, null, select
from sqlalchemy.orm import Session

from app.db.base import Base

ROWS_PER_CHUNK = 500

#: User-linked tables deliberately left out, with the reason.
EXCLUDED_USER_TABLES: dict[str, str] = {
    "mail_deliveries": "encrypted account mail (codes, address notices); credentials, not learner content",
    "refresh_tokens": "authentication secrets (token hashes); not learner content",
    "push_subscriptions": "device push endpoint and encryption keys; credentials, not learner content",
}

#: Child tables with learner content but no user_id: table -> (fk column, parent table).
CHILD_TABLES: dict[str, tuple[str, str]] = {
    "conversation_messages": ("session_id", "learning_sessions"),
    "review_logs": ("progress_id", "user_vocabulary_progress"),
    "daily_journey_steps": ("journey_id", "daily_journeys"),
    "serial_episodes": ("thread_id", "serial_threads"),
}

#: Child tables left out, with the reason.
EXCLUDED_CHILD_TABLES: dict[str, str] = {
    "graphic_novel_panels": "generated artwork and prompts; the learner's scene rows are exported",
    "book_episodes": "generated book text; the learner's user_books rows are exported",
}

_SECRET_COLUMN = re.compile(r"(password|hash|token|secret|api_key|p256dh|auth_key)", re.IGNORECASE)


def _load_models() -> None:
    import app.db.models as models_pkg

    for module in pkgutil.iter_modules(models_pkg.__path__):
        importlib.import_module(f"{models_pkg.__name__}.{module.name}")


def user_linked_tables() -> dict[str, Table]:
    """Every mapped table with a ``user_id`` foreign key to ``users``."""

    _load_models()
    linked: dict[str, Table] = {}
    for table in Base.metadata.tables.values():
        column = table.columns.get("user_id")
        if column is None:
            continue
        if any(fk.column.table.name == "users" for fk in column.foreign_keys):
            linked[table.name] = table
    return linked


def _jsonable(value: Any) -> Any:
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, uuid.UUID):
        return str(value)
    if isinstance(value, Decimal):
        return float(value)
    if isinstance(value, (bytes, bytearray, memoryview)):
        return None
    if isinstance(value, dict):
        return {str(key): _jsonable(item) for key, item in value.items()}
    if isinstance(value, (list, tuple, set)):
        return [_jsonable(item) for item in value]
    return value


def _exportable_columns(table: Table) -> list:
    return [column for column in table.columns if not _SECRET_COLUMN.search(column.name)]


def _order(table: Table):
    for name in ("created_at", "occurred_at", "updated_at", "id"):
        column = table.columns.get(name)
        if column is not None:
            return column.desc()
    return None


def _selected(table: Table) -> list:
    """The columns to read. A recording or picture is not written out, so it is not read either."""

    return [
        null().label(column.name) if isinstance(column.type, LargeBinary) else column
        for column in _exportable_columns(table)
    ]


def _dump(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def _table_chunks(db: Session, table: Table, where: Any) -> Iterator[str]:
    query = select(*_selected(table)).where(where)
    order = _order(table)
    if order is not None:
        query = query.order_by(order)
    yield '{"rows":['
    separator = ""
    result = db.execute(query, execution_options={"yield_per": ROWS_PER_CHUNK})
    for rows in result.mappings().partitions():
        yield separator + ",".join(_dump({key: _jsonable(value) for key, value in row.items()}) for row in rows)
        separator = ","
    yield '],"truncated":false}'


def learner_records_json(db: Session, *, user_id: Any) -> Iterator[str]:
    """Every learner-content table for ``user_id``, keyed by table name: one JSON object, in pieces.

    Every row is in it, however many there are, and only :data:`ROWS_PER_CHUNK` of them
    are in memory at a time.
    """

    tables = user_linked_tables()
    # A database a migration has not reached yet may lack a table; say so
    # rather than fail the whole export.
    present = set(inspect(db.get_bind()).get_table_names())
    missing: list[str] = []
    wanted: list[tuple[str, Table, Any]] = []
    for name in sorted(tables):
        if name in EXCLUDED_USER_TABLES:
            continue
        if name not in present:
            missing.append(name)
            continue
        wanted.append((name, tables[name], tables[name].columns["user_id"] == user_id))
    metadata = Base.metadata.tables
    for name, (fk_column, parent_name) in sorted(CHILD_TABLES.items()):
        child = metadata.get(name)
        parent = metadata.get(parent_name)
        if child is None or parent is None:
            continue
        if name not in present or parent_name not in present:
            missing.append(name)
            continue
        parent_ids = select(parent.columns["id"]).where(parent.columns["user_id"] == user_id)
        wanted.append((name, child, child.columns[fk_column].in_(parent_ids)))
    yield '{"tables":{'
    for index, (name, table, where) in enumerate(wanted):
        yield ("," if index else "") + _dump(name) + ":"
        yield from _table_chunks(db, table, where)
    yield "}"
    for key, value in (
        ("excluded", {**EXCLUDED_USER_TABLES, **EXCLUDED_CHILD_TABLES}),
        ("not_in_database", missing),
    ):
        yield f",{_dump(key)}:{_dump(value)}"
    yield "}"


__all__ = [
    "CHILD_TABLES",
    "EXCLUDED_CHILD_TABLES",
    "EXCLUDED_USER_TABLES",
    "ROWS_PER_CHUNK",
    "learner_records_json",
    "user_linked_tables",
]
