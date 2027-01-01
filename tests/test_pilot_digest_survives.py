"""The daily report prints whatever the app wrote that day, and counts each dollar once."""
from __future__ import annotations

import re
import sys
from contextlib import nullcontext
from datetime import UTC, datetime, timedelta
from pathlib import Path
from uuid import uuid4

import pytest

from app.services.journey_events import JOURNEY_EVENT_NAMES
from app.services.pilot_events import PilotEventService, format_daily_digest
from app.services.spend_ledger import REST_EVENT_TYPE
from scripts import pilot_digest
from tests.test_revue_encounter import revue_tables  # noqa: F401 - fixture
from tests.test_spend_brake import outside  # noqa: F401 - fixture: nothing leaves the process

ROOT = Path(__file__).resolve().parent.parent
BROKEN = "could not be computed"


def _event_types() -> list[str]:
    """Every kind of event the source names, as a constant or where it is recorded."""

    found: set[str] = set(JOURNEY_EVENT_NAMES)
    for path in (ROOT / "app").rglob("*.py"):
        source = path.read_text(encoding="utf-8")
        found |= set(re.findall(r"^[A-Z_]*EVENT[A-Z_]*(?:: \w+)? = \"([a-z_]+)\"", source, re.M))
        found |= set(re.findall(r"\.record\(\s*\"([a-z_]+)\"", source))
        found |= set(re.findall(r"event_type=\"([a-z_]+)\"", source))
    return sorted(found)


def _print_report(monkeypatch, capsys, db, day) -> str:
    monkeypatch.setattr(pilot_digest, "SessionLocal", lambda: nullcontext(db))
    monkeypatch.setattr(sys, "argv", ["pilot_digest.py", "--day", day.isoformat()])
    pilot_digest.main()
    return capsys.readouterr().out


def test_a_finished_newspaper_round_does_not_stop_the_report(
    db_session, revue_tables, outside, monkeypatch, capsys  # noqa: F811
) -> None:
    from app.services.revue import encounter as enc
    from app.services.revue.encounter import RevueEncounter
    from app.services.revue.evergreen import evergreens_for_week
    from tests.test_revue_encounter import (
        PRICE_QUESTION,
        FakeRevueProvider,
        _with_margaux,
        make_user,
    )

    monkeypatch.setattr(enc, "available_dossiers", evergreens_for_week)
    revue = RevueEncounter(db_session, FakeRevueProvider())
    row = _with_margaux(revue, make_user(db_session))
    revue.turn(row, PRICE_QUESTION)  # Margaux comes in
    revue.close(row)
    db_session.commit()

    report = _print_report(monkeypatch, capsys, db_session, datetime.now(UTC).date())
    assert "Le Papier (revue): 1 session(s) closed" in report
    assert "1 guest(s)" in report
    assert BROKEN not in report


def test_every_kind_of_event_the_app_writes_is_reported(db_session, monkeypatch, capsys) -> None:
    kinds = _event_types()
    assert {"revue_session", "jour_finished", "jour_talk_cost", REST_EVENT_TYPE, "owner_alert"} <= set(kinds)
    at = datetime.now(UTC) - timedelta(days=700)
    for user_id in (None, uuid4()):
        for kind in kinds:
            PilotEventService(db_session).record(kind, user_id=user_id, occurred_at=at)
    db_session.commit()

    report = _print_report(monkeypatch, capsys, db_session, at.date())
    assert BROKEN not in report
    assert f"{REST_EVENT_TYPE}:1" in report


def test_a_row_nobody_expected_costs_one_line_and_not_the_report(db_session, monkeypatch, capsys) -> None:
    at = datetime.now(UTC) - timedelta(days=701)
    odd = {"total_tokens": ["a"], "turns": "six", "estimated_seconds": ["long"], "repeats": ["a"]}
    for kind in _event_types():
        PilotEventService(db_session).record(kind, user_id=None, payload=odd, occurred_at=at)
    db_session.commit()

    report = _print_report(monkeypatch, capsys, db_session, at.date())
    assert f"Transcriptions: {BROKEN}" in report
    assert f"Daily journey: {BROKEN}" in report
    assert "Story correctness (WP-149):" in report and "Return by sign-up week" in report


def test_the_rest_of_the_provider_calls_is_counted_once(db_session) -> None:
    """The row holds only what nobody booked, so the day is the sum of what stands there."""

    user_id, at = uuid4(), datetime.now(UTC) - timedelta(days=702)
    service = PilotEventService(db_session)
    service.record("jour_talk_cost", user_id=user_id, cost_usd=0.03, occurred_at=at)
    service.record(REST_EVENT_TYPE, user_id=user_id, cost_usd=0.01, occurred_at=at,
                   payload={"kind": "request", "calls": 3, "estimated": True})
    service.record(REST_EVENT_TYPE, user_id=None, cost_usd=0.02, occurred_at=at,
                   payload={"kind": "task:sweep", "calls": 1, "estimated": True})
    db_session.commit()

    report = service.daily_rollup(at.date())
    assert report["totals"]["cost_usd"] == pytest.approx(0.06)
    assert report["totals"]["failures"] == 0
    assert "cost $0.0600" in format_daily_digest(report)
