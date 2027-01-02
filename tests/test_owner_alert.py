"""The owner hears of it when the money or a provider runs out: once per cause and day, and by nobody's wait."""
# ruff: noqa: F811 - the fixtures of the spend brake are imported by name
from __future__ import annotations

import json
from contextlib import nullcontext
from datetime import UTC, datetime, timedelta
from typing import Any
from uuid import uuid4

import httpx
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import delete, select

from app.config import settings
from app.db.models.pilot_event import PilotEvent
from app.services import mail_outbox, owner_alert, spend_ledger
from app.services.llm_service import LLMProviderError
from app.tasks import owner_alert as task
from tests.test_spend_brake import ASK as QUESTION
from tests.test_spend_brake import (  # noqa: F401 - fixtures
    PAID_CALLS,
    _anthropic,
    _openai,
    caps,
    outside,
)

OWNER = "owner@example.com"
MORNING = datetime(2031, 3, 4, 9, 0, tzinfo=UTC)  # 10:00 in Berlin
NO_CREDIT = {"error": {"message": "You exceeded your current quota", "type": "insufficient_quota"}}


@pytest.fixture(autouse=True)
def _no_alerts_yet(db_session, caps, monkeypatch) -> None:
    db_session.execute(delete(PilotEvent).where(PilotEvent.event_type == owner_alert.ALERT_EVENT_TYPE))
    db_session.commit()
    monkeypatch.setattr(settings, "OWNER_ALERT_EMAIL", OWNER)
    monkeypatch.setattr(settings, "SMTP_FROM_EMAIL", "atelier@example.com")


@pytest.fixture()
def mails(monkeypatch) -> list[Any]:
    sent: list[Any] = []
    monkeypatch.setattr(mail_outbox, "send_message", lambda message, *, kind: sent.append(message) or True)
    return sent


@pytest.fixture()
def refusing(outside, monkeypatch):
    """A provider that says no, to every one of the app's ways of paying."""

    def say(status: int, body: dict[str, Any]) -> None:
        def reply(url: str) -> httpx.Response:
            outside.sent.append(url)
            return httpx.Response(status, json=body, request=httpx.Request("POST", "https://provider.invalid"))

        monkeypatch.setattr(outside, "reply", reply)
        monkeypatch.setattr("time.sleep", lambda _seconds: None)

    return say


def _alerts(db) -> list[PilotEvent]:
    db.expire_all()
    return list(db.scalars(select(PilotEvent).where(PilotEvent.event_type == owner_alert.ALERT_EVENT_TYPE)))


def _causes(db) -> set[tuple[str, str]]:
    return {(row.payload["provider"], row.payload["reason"]) for row in _alerts(db)}


@pytest.mark.parametrize(
    ("status", "body", "reason"),
    [
        (429, json.dumps(NO_CREDIT), "credit"),
        (429, '{"error": {"code": "credit_balance_exhausted"}}', "credit"),
        (429, '{"error": {"code": "project_spend_limit_exceeded"}}', "credit"),
        (400, '{"error": {"code": "billing_hard_limit_reached"}}', "credit"),
        (400, '{"error": {"message": "Your credit balance is too low to access the Anthropic API."}}', "credit"),
        (400, '{"error": {"message": "You have reached your specified API usage limits."}}', "credit"),
        (402, '{"error": {"type": "billing_error"}}', "credit"),
        (429, '{"error": {"details": {"error_code": "enforced_spend_limit_reached"}}}', "credit"),
        (429, '{"error": {"code": "billing_not_active"}}', "credit"),
        (401, '{"detail": {"status": "quota_exceeded"}}', "credit"),
        (401, '{"detail": {"status": "payment_issue"}}', "credit"),
        (400, '{"error": {"message": "This organization has been disabled."}}', "key"),
        (403, '{"error": {"message": "Project `proj_x` does not have access to model `y`"}}', "key"),
        (401, '{"detail": {"status": "invalid_api_key"}}', "key"),
        (401, '{"error": {"message": "Incorrect API key provided"}}', "key"),
        (403, '{"error": {"type": "permission_error"}}', "key"),
        # Nothing the owner could repair:
        (429, '{"error": {"message": "Rate limit reached for requests. Add a payment method: /account/billing"}}', None),
        (429, '{"error": {"type": "rate_limit_error"}}', None),
        (429, '{"detail": {"status": "too_many_concurrent_requests"}}', None),
        (403, '{"error": {"message": "Country, region, or territory not supported"}}', None),
        (400, '{"error": {"message": "max_tokens is too large"}}', None),
        (500, "insufficient_quota", None),
        (529, '{"error": {"type": "overloaded_error"}}', None),
    ],
)
def test_which_refusal_is_the_owners(status, body, reason) -> None:
    assert owner_alert.refusal_reason(status, body) == reason


@pytest.mark.parametrize("where", [place for place in PAID_CALLS if "plates" not in place])
def test_every_way_of_paying_reports_a_refusal(where, db_session, refusing) -> None:
    refusing(429, NO_CREDIT)
    with spend_ledger.paying(db_session, uuid4(), kind="test"), pytest.raises((LLMProviderError, RuntimeError)):
        PAID_CALLS[where]()
    ((_, reason),) = _causes(db_session)
    assert reason == "credit"


def test_a_painted_plate_reports_it_too(db_session, monkeypatch) -> None:
    from types import SimpleNamespace

    from app.services.revue import plates

    def no(*_args: Any, **_kwargs: Any) -> None:
        raise RuntimeError("image API 401: Incorrect API key provided")

    monkeypatch.setattr(plates, "_art", lambda: SimpleNamespace(_ENV={"OPENAI_API_KEY": "x", "OPENAI_IMAGE_MODEL": "x"}, _call=no))
    with spend_ledger.paying(db_session, None, kind="test"), pytest.raises(RuntimeError):
        plates._call("un café")
    assert _causes(db_session) == {("openai", "key")}


def test_a_learner_gets_the_answer_first_and_the_row_names_nobody(db_session, refusing) -> None:
    refusing(401, {"error": {"message": "Incorrect API key provided: sk-abc123. You wrote: Bonjour"}})
    app, during = FastAPI(), []

    @app.get("/talk")
    def talk() -> dict[str, str]:
        spend_ledger.paid_calls().bind = db_session.get_bind()
        for _ in range(2):
            with pytest.raises(LLMProviderError):
                _anthropic().generate(QUESTION)
        during.append(len(_alerts(db_session)))
        return {"said": "a stand-in"}

    app.add_middleware(spend_ledger.PaidCallTracking)
    with TestClient(app) as client:
        assert client.get("/talk").json() == client.get("/talk").json() == {"said": "a stand-in"}
    assert during[0] == 0, "nothing is written while the learner waits"
    (row,) = _alerts(db_session)
    assert (row.user_id, row.cost_usd) == (None, 0.0)
    assert row.payload == {"provider": "anthropic", "reason": "key", "attempts": 0}


def test_a_database_that_is_away_costs_nobody_an_answer(refusing) -> None:
    class Away:
        def __getattr__(self, name: str) -> Any:
            raise RuntimeError("no database")

    refusing(401, {})
    with spend_ledger.paying(None, None, kind="test", bind=Away()), pytest.raises(LLMProviderError):
        _openai().generate(QUESTION)


def test_one_mail_per_cause_and_day(db_session, mails) -> None:
    for hours in (0, 1, 5):
        owner_alert.note(db_session, "openai", owner_alert.CREDIT, now=MORNING + timedelta(hours=hours))
        owner_alert.send_due(db_session, now=MORNING + timedelta(hours=hours, minutes=1))
    assert len(mails) == 1
    owner_alert.note(db_session, "openai", owner_alert.KEY, now=MORNING)
    owner_alert.note(db_session, "openai", owner_alert.CREDIT, now=MORNING + timedelta(days=1))
    owner_alert.send_due(db_session, now=MORNING + timedelta(days=1, minutes=1))
    assert len(mails) == 2, "the next day's; the other cause of the day before is no news any more"


def test_around_midnight_utc_it_is_still_the_same_day_for_the_owner(db_session) -> None:
    late = datetime(2031, 3, 4, 23, 30, tzinfo=UTC)
    assert owner_alert.note(db_session, "openai", owner_alert.CREDIT, now=late)
    assert not owner_alert.note(db_session, "openai", owner_alert.CREDIT, now=late + timedelta(hours=1))
    # The limit begins anew at midnight UTC, so it can be used up anew.
    assert owner_alert.note(db_session, "service", owner_alert.ALL_USED, now=late)
    assert owner_alert.note(db_session, "service", owner_alert.ALL_USED, now=late + timedelta(hours=1))


def test_two_at_once_write_one_row(db_session, monkeypatch) -> None:
    assert owner_alert.note(db_session, "openai", owner_alert.CREDIT, now=MORNING)
    db_session.expunge_all()
    monkeypatch.setattr(db_session, "scalar", lambda *_args, **_kwargs: None)  # neither saw the other
    assert not owner_alert.note(db_session, "openai", owner_alert.CREDIT, now=MORNING)
    assert len(_alerts(db_session)) == 1


def test_a_mail_the_server_does_not_take_is_tried_again_and_not_for_ever(db_session, monkeypatch) -> None:
    tried: list[Any] = []
    monkeypatch.setattr(mail_outbox, "send_message", lambda message, *, kind: tried.append(message) and False)
    owner_alert.note(db_session, "openai", owner_alert.CREDIT, now=MORNING)
    assert owner_alert.send_due(db_session, now=MORNING) == 0
    owner_alert.send_due(db_session, now=MORNING + timedelta(minutes=1))
    assert len(tried) == 1, "another worker may be at it"
    for step in range(1, 24 * 6):
        owner_alert.send_due(db_session, now=MORNING + timedelta(minutes=10 * step))
    assert len(tried) == owner_alert.MAX_ATTEMPTS
    assert len({message["Message-ID"] for message in tried}) == 1


@pytest.mark.parametrize("provider", ["anthropic", "openai", "elevenlabs", "service"])
def test_what_the_mail_says(provider, db_session, mails, monkeypatch) -> None:
    monkeypatch.setattr(settings, "SERVICE_DAILY_SPEND_CAP_USD", 5.0)
    service = provider == "service"
    reasons = (owner_alert.HALF_BY_NOON, owner_alert.ALL_USED) if service else (owner_alert.CREDIT, owner_alert.KEY)
    for reason in reasons:
        owner_alert.note(db_session, provider, reason, now=MORNING)
    assert owner_alert.send_due(db_session, now=MORNING) == 2
    assert {mail["To"] for mail in mails} == {OWNER}
    assert len({mail["Subject"] for mail in mails}) == 2
    for mail in mails:
        text = mail.get_content()
        assert "04.03.2031, 10:00 Uhr" in text and "keine weitere Nachricht" in text
        assert OWNER not in text
        assert ("5.00 $" in text) == service


def test_without_an_address_nothing_is_looked_up_and_nothing_sent(db_session, mails, monkeypatch) -> None:
    monkeypatch.setattr(settings, "OWNER_ALERT_EMAIL", " ")
    monkeypatch.setattr(task, "SessionLocal", lambda: pytest.fail("no question to the database"))
    owner_alert.note(db_session, "openai", owner_alert.CREDIT, now=MORNING)
    assert task.tell_the_owner() == 0
    assert owner_alert.send_due(db_session, now=MORNING) == 0
    assert mails == []


def test_the_worker_looks_and_sends(db_session, mails, monkeypatch) -> None:
    monkeypatch.setattr(task, "SessionLocal", lambda: nullcontext(db_session))
    owner_alert.note(db_session, "anthropic", owner_alert.CREDIT)
    assert task.tell_the_owner() == 1
    assert task.tell_the_owner() == 0
    assert len(mails) == 1


def test_a_sum_that_cannot_be_read_keeps_no_mail_back(db_session, mails, monkeypatch) -> None:
    def broken(_db: Any) -> None:
        raise RuntimeError("no sum")

    monkeypatch.setattr(task, "SessionLocal", lambda: nullcontext(db_session))
    monkeypatch.setattr(owner_alert, "watch_the_day", broken)
    owner_alert.note(db_session, "anthropic", owner_alert.CREDIT)
    assert task.tell_the_owner() == 1


def test_the_beat_asks_the_worker() -> None:
    from app.celery_app import celery_app

    assert celery_app.conf.beat_schedule["tell-the-owner"]["task"] == task.tell_the_owner.name
    assert "app.tasks.owner_alert" in celery_app.conf.include


@pytest.mark.parametrize(
    ("utc", "spent", "told"),
    [
        ((3, 4, 9, 0), 2.49, set()),
        ((3, 4, 9, 0), 2.5, {"half_by_noon"}),
        ((3, 4, 10, 59), 2.5, {"half_by_noon"}),
        ((3, 4, 11, 0), 4.0, set()),  # noon in Berlin
        ((3, 4, 23, 30), 4.0, set()),  # tomorrow in Berlin, and a whole day is counted
        ((3, 4, 20, 0), 5.0, {"all_used"}),
        ((3, 4, 9, 0), 5.0, {"all_used"}),
        ((7, 4, 9, 59), 2.5, {"half_by_noon"}),
        ((7, 4, 10, 0), 2.5, set()),  # noon in summer
    ],
)
def test_the_day_of_the_service(utc, spent, told, db_session, monkeypatch) -> None:
    from app.services import spend_guard

    monkeypatch.setattr(settings, "SERVICE_DAILY_SPEND_CAP_USD", 5.0)
    monkeypatch.setattr(spend_guard, "service_spend_today_usd", lambda _db, now: spent)
    owner_alert.watch_the_day(db_session, now=datetime(2031, *utc, tzinfo=UTC))
    assert {reason for _, reason in _causes(db_session)} == told


def test_the_last_cent_counts_as_all_when_requests_hold_money(db_session, monkeypatch) -> None:
    """Near the limit a request is refused because its hold does not fit any more."""

    from app.services import spend_guard

    monkeypatch.setattr(settings, "SERVICE_DAILY_SPEND_CAP_USD", 5.0)
    monkeypatch.setattr(settings, "SPEND_RESERVATIONS_ENABLED", True)
    monkeypatch.setattr(settings, "SPEND_RESERVATION_REQUEST_BOUND_USD", 0.02)
    monkeypatch.setattr(spend_guard, "service_spend_today_usd", lambda _db, now: 4.99)
    owner_alert.watch_the_day(db_session, now=MORNING + timedelta(hours=10))
    assert _causes(db_session) == {("service", "all_used")}


def test_no_limit_no_question(db_session, monkeypatch) -> None:
    from app.services import spend_guard

    monkeypatch.setattr(spend_guard, "service_spend_today_usd", lambda *_a, **_k: pytest.fail("nothing to compare"))
    owner_alert.watch_the_day(db_session, now=MORNING)
