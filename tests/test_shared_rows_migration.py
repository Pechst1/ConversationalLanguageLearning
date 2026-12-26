"""Migration ``a3f8c1d6e4b7``: what is shared refers to accounts and answers that exist."""
from __future__ import annotations

import importlib.util
import json
import os
import threading
import time
from pathlib import Path
from uuid import uuid4

import pytest
from alembic.migration import MigrationContext
from alembic.operations import Operations
from sqlalchemy import create_engine, delete, select, text, update

from app.db.models.answer_memo import AnswerMemo
from app.db.models.atelier import AtelierGenerationEvent
from app.db.models.pilot_event import PilotEvent
from app.db.models.user import User
from app.services import answer_memo
from tests.test_account_artwork_cleanup import _user, deletable  # noqa: F401 - fixture
from tests.test_account_deletion_memos import _attempt, _everything, _placement

FILE = Path(__file__).resolve().parents[1] / "alembic/versions/a3f8c1d6e4b7_shared_rows_name_accounts_that_exist.py"


def _migration():  # type: ignore[no-untyped-def]
    spec = importlib.util.spec_from_file_location("shared_rows_migration", FILE)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _run(db) -> None:
    module = _migration()
    db.commit()
    with Operations.context(MigrationContext.configure(db.connection())):
        module.upgrade()
    db.commit()
    db.expire_all()


@pytest.fixture(autouse=True)
def _no_queue(monkeypatch):
    monkeypatch.setattr(answer_memo, "dispatcher", lambda _memo_id: None)


def _memo(db, name: str, **values) -> AnswerMemo:
    row = AnswerMemo(
        id=uuid4(), surface="forge", item_fingerprint=name, answer_hash=name, answer_norm=name, outcome="right",
        state="confirmed", **{"item_label": "", "payload": {}, "confirmation": {}, "backing": [], "settled": [], "hits": 1, **values},
    )
    db.add(row)
    db.commit()
    return row


def _named(db) -> dict[str, AnswerMemo]:
    return {row.answer_norm: row for row in db.scalars(select(AnswerMemo))}


def test_a_verdict_stays_when_somebody_is_left_behind_it(deletable) -> None:  # noqa: F811
    db = deletable
    user = _user(db)
    mine = {"subject_type": "forge_attempt", "subject_id": str(_attempt(db, user).id)}
    turn = {"subject_type": "placement_turn", "subject_id": f"{_placement(db, user).id}:3"}
    used = {**mine, "user_id": str(user.id), "gold_key": "g"}
    lost_user, lost_attempt, lost_appeal = str(uuid4()), str(uuid4()), str(uuid4())
    lost = {"subject_type": "forge_attempt", "subject_id": lost_attempt}
    prompt = {"items": [{"prompt": "Dis-le.", "accepted_answers": ["Oui."]}], "scene_context": "leur scène"}
    _memo(db, "mine", backing=[mine], settled=[used], payload={"answer": "Mine"})
    _memo(db, "turn", backing=[turn], revoked_reason=f"revoked by {user.id}")
    _memo(db, "nobody named")
    _memo(db, "lost", backing=[lost])
    _memo(db, "lost turn", backing=[{"subject_type": "placement_turn", "subject_id": f"{uuid4()}:2"}])
    _memo(db, "lost step", backing=[{"subject_type": "journey_step", "subject_id": str(uuid4())}])
    _memo(db, "lost appeal", backing=[{**mine, "appeal": lost_appeal}])
    _memo(db, "lost use", settled=[{**lost, "user_id": lost_user}])
    _memo(
        db, "shared", backing=[lost], settled=[{**lost, "user_id": lost_user}, used],
        payload={"answer": "Tapé", "correction": {"verdict": "accepted"}, "item": {"round": "r", "mode": "m", "prompt": prompt}},
        item_label=f"r · X:retest:retest:{lost_attempt}",
    )
    _memo(
        db, "appeal", backing=[{"subject_type": "journey_step", "subject_id": str(uuid4()), "appeal": lost_appeal}],
        settled=[used], payload={"answer": "x", "appeal": lost_appeal}, confirmation={"status": "ok", "appeal": lost_appeal},
    )
    _memo(db, "revoked", backing=[mine], revoked_reason=f"revoked by {lost_user}")
    untouched = {name: _named(db)[name].payload for name in ("mine", "turn", "nobody named")}

    _run(db)

    left = _named(db)
    assert set(left) == {"mine", "turn", "nobody named", "shared", "appeal", "revoked"}
    text = _everything(db)
    assert not [gone for gone in (lost_user, lost_attempt, lost_appeal, "leur scène", "Tapé") if gone in text]
    assert {name: left[name].payload for name in untouched} == untouched
    assert left["mine"].backing == [mine] and left["mine"].settled == [used] and left["turn"].backing == [turn]
    assert left["turn"].revoked_reason == f"revoked by {user.id}"
    assert left["shared"].settled == [used] and left["shared"].item_label == "r · X"
    assert left["shared"].payload == {
        "correction": {"verdict": "accepted"},
        "item": {"round": "r", "mode": "m", "prompt": {"prompt": "Dis-le.", "accepted_answers": ["Oui."]}},
    }
    assert left["appeal"].confirmation == {"status": "ok"}
    assert left["revoked"].revoked_reason == "revoked"

    before = _everything(db)
    _run(db)
    assert _everything(db) == before, "a second run changes nothing"


def test_events_without_an_account_keep_counts_and_codes(deletable) -> None:  # noqa: F811
    db = deletable
    user = _user(db)
    lost = str(uuid4())

    def event(kind, who=None, **values):
        db.add(PilotEvent(id=uuid4(), user_id=who, event_type=kind, **{"payload": {}, "cost_usd": 0.25, **values}))

    event("throttle", entity_type="user", entity_id=lost, payload={"state": "on", "since": "2026-12-01T10:00:00+00:00"})
    event("reminder", entity_id=f"rehearsal-ready:{lost}:2026-12-01", payload={"title": "Demain, Lyon", "deliveries": 1})
    event("gold_shadow_report", payload={"learners": 1, "note": "a text", "learners_detail": [{"user_id": lost, "days": 3}]})
    event("client_crash", payload={"message": "Cannot read x", "signed_in": False})
    event("client_crash", entity_id="signed in", payload={"message": "Cannot read Léa", "route": "/x", "source": "web"})
    event("cost", entity_type="scene", entity_id=str(user.id), payload={"model": "gpt-5.1-mini", "tokens": 12, "name": "lea", "user_id": lost})
    event("reminder", user.id, entity_id=f"rehearsal-ready:{user.id}:x", payload={"title": "Demain, Lyon"})
    for who in (None, user.id):
        db.add(AtelierGenerationEvent(
            id=uuid4(), user_id=who, generator_version="v", event_type="user_report", passed=False,
            payload={"round": "sentence", "item_id": "i1", "reason": "Ma sœur dit que c’est faux"},
        ))
    db.commit()

    _run(db)

    rows = db.scalars(select(PilotEvent)).all()
    assert len(rows) == 7 and sum(row.cost_usd for row in rows) == 1.75
    signed_in = next(row for row in rows if row.entity_id == "signed in")
    assert signed_in.payload == {"source": "web"}
    rows.remove(signed_in)
    assert lost not in json.dumps([[row.entity_id, row.payload] for row in rows])
    by = {(row.event_type, row.user_id is None): row for row in rows}
    assert by["throttle", True].payload == {"state": "on", "since": "2026-12-01T10:00:00+00:00"}
    assert by["reminder", True].entity_id == "rehearsal-ready:deleted:2026-12-01"
    assert by["reminder", True].payload == {"deliveries": 1}
    assert by["gold_shadow_report", True].payload == {"learners": 1, "note": "a text", "learners_detail": [{"days": 3}]}
    assert by["client_crash", True].payload == {"message": "Cannot read x", "signed_in": False}
    assert by["cost", True].payload == {"model": "gpt-5.1-mini", "tokens": 12}
    assert by["cost", True].entity_id == str(user.id)
    assert by["reminder", False].payload == {"title": "Demain, Lyon"}
    reports = {row.user_id is None: row.payload for row in db.scalars(select(AtelierGenerationEvent))}
    assert reports[True] == {"round": "sentence", "item_id": "i1"}
    assert "reason" in reports[False]


@pytest.mark.skipif(not os.environ.get("MEMO_PG_URL"), reason="set MEMO_PG_URL to a migrated throwaway PostgreSQL database")
def test_an_answer_under_way_is_waited_for_and_kept() -> None:  # pragma: no cover - PostgreSQL only
    """An answer locks its memo first and writes it later. The migration arrives in between:
    it waits, and the memo it would have deleted has somebody behind it."""

    engine = create_engine(os.environ["MEMO_PG_URL"])
    user_id, memo_id = uuid4(), uuid4()
    dead = {"subject_type": "forge_attempt", "subject_id": str(uuid4())}
    used = {**dead, "user_id": str(user_id)}
    with engine.begin() as setup:
        setup.execute(User.__table__.insert().values(id=user_id, email=f"memo-{user_id.hex}@example.com", hashed_password="x", target_language="fr"))
        setup.execute(AnswerMemo.__table__.insert().values(
            id=memo_id, surface="forge", item_fingerprint=memo_id.hex, answer_hash="h", answer_norm="n", outcome="right",
            state="confirmed", item_label="", edits=[], payload={}, confirmation={}, backing=[dead], settled=[], hits=1,
        ))
    left: list = []

    def migrate() -> None:
        with engine.connect() as conn:
            try:
                _migration()._memos(conn)
                left.append(conn.execute(select(AnswerMemo.backing, AnswerMemo.settled).where(AnswerMemo.id == memo_id)).first())
            except Exception as failed:
                left.append(failed)
            conn.rollback()

    thread = threading.Thread(target=migrate)
    try:
        with engine.connect() as answer:
            answer.execute(select(AnswerMemo.id).where(AnswerMemo.id == memo_id).with_for_update())
            thread.start()
            waiting = text("SELECT count(*) FROM pg_locks WHERE NOT granted")
            deadline = time.monotonic() + 8
            while time.monotonic() < deadline:
                with engine.connect() as watch:
                    if watch.scalar(waiting):
                        break
                time.sleep(0.05)
            answer.execute(update(AnswerMemo).where(AnswerMemo.id == memo_id).values(settled=[used]))
            answer.commit()
        thread.join(20)
        assert [tuple(row) if not isinstance(row, Exception) else row for row in left] == [([], [used])]
    finally:
        with engine.begin() as conn:
            conn.execute(delete(AnswerMemo).where(AnswerMemo.id == memo_id))
            conn.execute(text("DELETE FROM users WHERE id = :id"), {"id": user_id})
        engine.dispose()
