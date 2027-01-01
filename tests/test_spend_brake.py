# ruff: noqa: F811 - the WP-70 fixtures are imported by name and requested as arguments
"""Every paid call asks for the day's budget first, and is on the day's books afterwards.

Nothing here reaches a provider: ``httpx`` is replaced where the app would leave the process.
The last part keeps the rule for what is written later: a module that starts to talk to the
outside, or a new call to a provider, has to be entered here, and a paid one has to ask.
"""
from __future__ import annotations

import ast
import asyncio
import base64
import io
import uuid
from collections import Counter
from datetime import UTC, datetime
from pathlib import Path
from types import SimpleNamespace
from typing import Any

import httpx
import pytest
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.config import settings
from app.db.models.pilot_event import PilotEvent
from app.db.models.spend_reservation import SpendReservation
from app.db.models.user import User
from app.services import spend_guard, spend_ledger
from app.services.llm_service import (
    AnthropicProvider,
    DailyBudgetReached,
    ElevenLabsProvider,
    LLMProviderError,
    LLMService,
    OpenAIProvider,
    estimate_text_cost_usd,
    estimate_tts_cost_usd,
    reset_circuit_breakers,
)
from app.services.pilot_events import PilotEventService
from tests.test_revue_encounter import revue_tables  # noqa: F401 - fixture
from tests.test_wp70_rate_limits import (  # noqa: F401 - fixtures
    ABUSER,
    _assert_429,
    _learner,
    _memory_limiter,
    _spend,
    abuser_client,
    speech,
)

ROOT = Path(__file__).resolve().parent.parent
ASK = [{"role": "user", "content": "Bonjour"}]
LINE = "Bonjour tout le monde."


# ---------------------------------------------------------------------------
# A provider that is not there
# ---------------------------------------------------------------------------


class Outside:
    """Everything the app would send out, and the answers it gets."""

    def __init__(self) -> None:
        self.sent: list[str] = []
        self.answer: dict[str, Any] | None = None

    def reply(self, url: str) -> httpx.Response:
        self.sent.append(url)
        if self.answer is not None:
            body: Any = self.answer
        elif "transcriptions" in url:
            body = {"text": "Bonjour"}
        elif "images" in url:
            body = {"data": [{"b64_json": base64.b64encode(b"png").decode()}]}
        elif "messages" in url:
            body = {"content": [{"type": "text", "text": "Salut"}], "usage": {"input_tokens": 1000, "output_tokens": 100}}
        else:
            audio = {"data": base64.b64encode(b"mp3").decode(), "transcript": LINE}
            body = {
                "choices": [{"message": {"content": "Salut", "audio": audio}}],
                "usage": {"prompt_tokens": 1000, "completion_tokens": 100, "total_tokens": 1100},
            }
        return httpx.Response(200, json=body, request=httpx.Request("POST", "https://provider.invalid"))


@pytest.fixture()
def outside(monkeypatch) -> Outside:
    there = Outside()
    reset_circuit_breakers()

    async def later(_self, url, **_kwargs):  # type: ignore[no-untyped-def]
        return there.reply(str(url))

    # Starlette's TestClient is an ``httpx.Client`` too; it goes on talking to the app.
    real = httpx.Client.post
    monkeypatch.setattr(
        httpx.Client,
        "post",
        lambda self, url, **kwargs: real(self, url, **kwargs) if isinstance(self, TestClient) else there.reply(str(url)),
    )
    monkeypatch.setattr(httpx.AsyncClient, "post", later)
    yield there
    reset_circuit_breakers()


def _openai() -> OpenAIProvider:
    return OpenAIProvider(api_key="invented", model="gpt-6-luna")


def _anthropic() -> AnthropicProvider:
    return AnthropicProvider(api_key="invented", model="claude-sonnet-5-6")


def _panel() -> Any:
    from app.services import panel_art

    return panel_art.draw(panel_art.PanelJob("scene", 1, "un café", ()))


def _page_image() -> Any:
    from app.services.graphic_novel import GraphicNovelImageService

    return asyncio.run(
        GraphicNovelImageService()._call_openai_image("un café", image_quality="medium", image_size="1024x1024")
    )


def _plate() -> Any:
    from PIL import Image

    from app.services.revue import plates

    def paint(prompt: str, **_: Any) -> Any:
        httpx.Client().post("/images/generations")
        return Image.open(io.BytesIO(_png()))

    real, plates._art = plates._art, lambda: SimpleNamespace(_ENV={}, MODEL="", _call=paint)
    try:
        return plates._call("un café")
    finally:
        plates._art = real


def _png() -> bytes:
    from PIL import Image

    out = io.BytesIO()
    Image.new("RGB", (2, 2)).save(out, format="PNG")
    return out.getvalue()


#: Every place where the app pays somebody, by the function that sends the request.
PAID_CALLS = {
    "app/services/llm_service.py:OpenAIProvider._generate_once": lambda: _openai().generate(ASK),
    "app/services/llm_service.py:OpenAIProvider.transcribe_audio.attempt": lambda: _openai().transcribe_audio(
        b"x" * 8000, content_type="audio/webm"
    ),
    "app/services/llm_service.py:OpenAIProvider.text_to_speech.attempt": lambda: _openai().text_to_speech(LINE),
    "app/services/llm_service.py:ElevenLabsProvider.text_to_speech.attempt": lambda: ElevenLabsProvider(
        api_key="invented"
    ).text_to_speech(LINE, voice="voice"),
    "app/services/llm_service.py:AnthropicProvider._generate_once": lambda: _anthropic().generate(ASK),
    "app/services/panel_art.py:draw": _panel,
    "app/services/graphic_novel.py:GraphicNovelImageService._call_openai_image": _page_image,
    "app/services/revue/plates.py:_call": _plate,
}


@pytest.fixture()
def caps(monkeypatch) -> None:
    monkeypatch.setattr(settings, "SPEND_RESERVATIONS_ENABLED", False)
    monkeypatch.setattr(settings, "SERVICE_DAILY_SPEND_CAP_USD", 0.0)
    monkeypatch.setattr(settings, "USER_DAILY_SPEND_CAP_USD", 0.50)
    monkeypatch.setattr(settings, "USER_DAILY_SPEND_OPEN_DAY_MULTIPLIER", 2.0)


def _rest(db: Session, user: User | None) -> list[PilotEvent]:
    db.expire_all()
    return list(
        db.scalars(
            select(PilotEvent).where(
                PilotEvent.event_type == spend_ledger.REST_EVENT_TYPE,
                PilotEvent.user_id == user.id if user is not None else PilotEvent.user_id.is_(None),
            )
        )
    )


# ---------------------------------------------------------------------------
# Before the call
# ---------------------------------------------------------------------------


@pytest.mark.parametrize("where", PAID_CALLS)
def test_at_a_persons_limit_no_provider_hears_of_the_call(where, db_session, outside, caps) -> None:
    user, _ = _learner(db_session)
    _spend(db_session, user, 0.50)
    with spend_ledger.paying(db_session, user.id, kind="test"), pytest.raises(DailyBudgetReached) as refused:
        PAID_CALLS[where]()
    assert outside.sent == []
    assert refused.value.retry_after_seconds > 1


@pytest.mark.parametrize("where", PAID_CALLS)
def test_at_the_limit_of_the_service_no_provider_hears_of_the_call(
    where, db_session, outside, caps, monkeypatch
) -> None:
    """Also in the background, where nobody in particular pays."""

    user, _ = _learner(db_session)
    _spend(db_session, user, 1.0)
    monkeypatch.setattr(settings, "SERVICE_DAILY_SPEND_CAP_USD", 0.5)
    with spend_ledger.paying(db_session, kind="test"), pytest.raises(DailyBudgetReached):
        PAID_CALLS[where]()
    assert outside.sent == []


@pytest.mark.parametrize("where", PAID_CALLS)
def test_below_the_limit_the_call_is_made_and_has_its_price(where, db_session, outside, caps) -> None:
    user, _ = _learner(db_session)
    with spend_ledger.paying(db_session, user.id, kind="test") as work:
        assert PAID_CALLS[where]()
    assert len(outside.sent) == 1
    assert (work.count, work.cost_usd > 0) == (1, True)


def test_a_refusal_is_an_outage_for_whoever_has_something_to_fall_back_on(db_session, outside, caps) -> None:
    """No second provider is tried, nothing is retried, and the provider's breaker hears nothing."""

    user, _ = _learner(db_session)
    _spend(db_session, user, 0.50)
    providers = [_openai(), _anthropic()]
    for _ in range(8):
        with spend_ledger.paying(db_session, user.id, kind="test"), pytest.raises(LLMProviderError) as refused:
            LLMService(providers=providers, secondary="anthropic").generate_chat_completion(ASK)
        assert isinstance(refused.value, DailyBudgetReached)
    assert outside.sent == []
    assert not any(provider.breaker.is_open for provider in providers)


def test_what_began_below_the_limit_is_finished(db_session, outside, caps) -> None:
    user, _ = _learner(db_session)
    _spend(db_session, user, 0.49)
    with spend_ledger.paying(db_session, user.id, kind="test", asked_again_after=None):
        _openai().generate(ASK)
        _spend(db_session, user, 0.10)
        _openai().generate(ASK)
    assert len(outside.sent) == 2


def test_long_work_in_the_background_is_asked_again(db_session, outside, caps) -> None:
    user, _ = _learner(db_session)
    with spend_ledger.paying(db_session, user.id, kind="test", asked_again_after=0.0):
        _openai().generate(ASK)
        _spend(db_session, user, 0.60)
        with pytest.raises(DailyBudgetReached):
            _openai().generate(ASK)
    assert len(outside.sent) == 1


def test_a_question_that_cannot_be_answered_stops_nobody(db_session, outside, caps, monkeypatch) -> None:
    def broken(*_: Any, **__: Any) -> None:
        raise RuntimeError("no ledger")

    user, _ = _learner(db_session)
    monkeypatch.setattr(spend_guard, "enforce_daily_budget", broken)
    with spend_ledger.paying(db_session, user.id, kind="test"):
        assert _openai().generate(ASK).content == "Salut"


# ---------------------------------------------------------------------------
# In a request, whichever route it is
# ---------------------------------------------------------------------------


@pytest.fixture()
def probe(abuser_client: TestClient, db_session: Session):
    """A route nobody listed anywhere, as the next one that is written will be."""

    app: FastAPI = abuser_client.app  # type: ignore[assignment]
    todo = SimpleNamespace(run=lambda db, user: _openai().generate(ASK))

    def route(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> dict[str, bool]:
        todo.run(db, user)
        return {"ok": True}

    app.add_api_route("/probe", route, methods=["POST"])
    return todo


PRICE = estimate_text_cost_usd("gpt-6-luna", 1000, 100)


@pytest.mark.parametrize("holds", [False, True])
def test_a_route_nobody_listed_refuses_like_the_listed_ones(
    probe, abuser_client, db_session, outside, caps, monkeypatch, holds
) -> None:
    monkeypatch.setattr(settings, "SPEND_RESERVATIONS_ENABLED", holds)
    user, headers = _learner(db_session)
    assert abuser_client.post("/probe", headers=headers).status_code == 200
    _spend(db_session, user, 0.50)
    _assert_429(abuser_client.post("/probe", headers=headers), spend_guard.DAILY_BUDGET_REACHED_CODE)
    assert len(outside.sent) == 1
    assert spend_ledger.outstanding_usd(db_session, user.id) == 0.0, "no hold is left behind"


def test_what_a_route_does_not_book_is_booked_for_it(probe, abuser_client, db_session, outside, caps) -> None:
    user, headers = _learner(db_session)

    def two_calls(db: Session, user: User) -> None:
        _openai().generate(ASK)
        _openai().text_to_speech(LINE)

    probe.run = two_calls
    assert abuser_client.post("/probe", headers=headers).status_code == 200
    (row,) = _rest(db_session, user)
    assert row.cost_usd == pytest.approx(PRICE + estimate_tts_cost_usd("gpt-audio-1.5", len(LINE)), abs=1e-5)
    assert row.payload["calls"] == 2
    assert spend_guard.spend_today_usd(db_session, user.id) == pytest.approx(row.cost_usd)


def test_what_a_route_books_itself_is_not_booked_twice(probe, abuser_client, db_session, outside, caps) -> None:
    user, headers = _learner(db_session)

    def books_it(db: Session, user: User) -> None:
        cost = _openai().generate(ASK).cost
        with db.begin_nested():
            PilotEventService(db).record("test_cost", user_id=user.id, cost_usd=cost)
        db.commit()

    probe.run = books_it
    assert abuser_client.post("/probe", headers=headers).status_code == 200
    assert _rest(db_session, user) == []
    assert spend_guard.spend_today_usd(db_session, user.id) == pytest.approx(PRICE)


def test_a_booking_that_was_rolled_back_does_not_count(probe, abuser_client, db_session, outside, caps) -> None:
    user, headers = _learner(db_session)

    def loses_it(db: Session, user: User) -> None:
        cost = _openai().generate(ASK).cost
        PilotEventService(db).record("test_cost", user_id=user.id, cost_usd=cost)
        db.flush()
        db.rollback()

    probe.run = loses_it
    assert abuser_client.post("/probe", headers=headers).status_code == 200
    assert [row.cost_usd for row in _rest(db_session, user)] == [pytest.approx(PRICE)]


def test_an_answer_nobody_could_use_was_paid_all_the_same(probe, abuser_client, db_session, outside, caps) -> None:
    user, headers = _learner(db_session)
    usage = {"prompt_tokens": 1000, "completion_tokens": 100, "input_tokens": 1000, "output_tokens": 100}
    outside.answer = {"choices": [{"message": {"content": ""}}], "content": [], "stop_reason": "refusal", "usage": usage}

    def unlucky(db: Session, user: User) -> None:
        for provider in (_openai(), _anthropic()):
            with pytest.raises(LLMProviderError):
                provider.generate(ASK, disable_retries=True)

    probe.run = unlucky
    assert abuser_client.post("/probe", headers=headers).status_code == 200
    (row,) = _rest(db_session, user)
    assert row.cost_usd == pytest.approx(PRICE + estimate_text_cost_usd("claude-sonnet-5-6", 1000, 100), abs=1e-5)


def test_the_story_engine_keeps_its_own_books(probe, abuser_client, db_session, outside, caps) -> None:
    """A page written ahead is billed on the day it is played, so its calls are not booked here."""

    user, headers = _learner(db_session)

    def writes_ahead(db: Session, user: User) -> None:
        with spend_ledger.own_books():
            _openai().generate(ASK)
        db.commit()
        _openai().generate(ASK)  # this one is nobody's

    probe.run = writes_ahead
    assert abuser_client.post("/probe", headers=headers).status_code == 200
    assert [row.cost_usd for row in _rest(db_session, user)] == [pytest.approx(PRICE)]


@pytest.mark.parametrize("again", [False, True])
def test_a_page_that_could_not_be_kept_was_paid_all_the_same(
    probe, abuser_client, db_session, outside, caps, again
) -> None:
    """The engine's row goes with the transaction of its scene; then its calls are owed."""

    user, headers = _learner(db_session)

    def row(db: Session, user: User, cost: float) -> None:
        kept = PilotEventService(db).record("test_page", user_id=user.id, cost_usd=cost)
        spend_ledger.on_its_own_books(kept)

    def cannot_be_bound(db: Session, user: User) -> None:
        with spend_ledger.own_books():
            cost = _openai().generate(ASK).cost
        scene = db.begin_nested()
        row(db, user, cost)
        db.flush()
        scene.rollback()
        if again:
            row(db, user, cost)
        db.commit()

    probe.run = cannot_be_bound
    assert abuser_client.post("/probe", headers=headers).status_code == 200
    assert len(_rest(db_session, user)) == (0 if again else 1)
    assert spend_guard.spend_today_usd(db_session, user.id) == pytest.approx(PRICE)


def test_a_page_paid_yesterday_is_not_owed_today(probe, abuser_client, db_session, outside, caps) -> None:
    user, headers = _learner(db_session)

    def bills_and_loses_it(db: Session, user: User) -> None:
        row = PilotEventService(db).record("test_page_of_yesterday", user_id=user.id, cost_usd=0.2)
        spend_ledger.on_its_own_books(row)
        db.rollback()

    probe.run = bills_and_loses_it
    assert abuser_client.post("/probe", headers=headers).status_code == 200
    assert _rest(db_session, user) == []


def test_a_picture_that_could_not_be_stored_was_paid_all_the_same(db_session, outside, caps) -> None:
    from app.services import panel_art

    before = len(_rest(db_session, None))
    with spend_ledger.paying(db_session, kind="panel art"):
        _panel()
    assert [row.cost_usd for row in _rest(db_session, None)][before:] == [pytest.approx(panel_art.panel_cost_usd())]


def test_a_thread_that_outlives_its_request_is_still_booked(db_session, outside, caps) -> None:
    user, _ = _learner(db_session)
    with spend_ledger.paying(db_session, user.id, kind="test"):
        late = spend_ledger.with_context(lambda: _openai().generate(ASK))
    late()
    assert [row.cost_usd for row in _rest(db_session, user)] == [pytest.approx(PRICE)]


def test_a_call_that_belongs_to_nothing_is_the_services(db_session, outside, caps, monkeypatch) -> None:
    """A script, or a thread nobody thought of: it asks for the service, and is booked for it."""

    monkeypatch.setattr(settings, "SERVICE_DAILY_SPEND_CAP_USD", 50.0)
    monkeypatch.setattr("app.db.session.engine", db_session.get_bind())
    before = len(_rest(db_session, None))
    _openai().generate(ASK)
    assert len(_rest(db_session, None)) == before + 1
    user, _ = _learner(db_session)
    _spend(db_session, user, 50.0)
    with pytest.raises(DailyBudgetReached):
        _openai().generate(ASK)
    assert len(outside.sent) == 1


def test_a_door_that_asked_is_not_asked_again(abuser_client, db_session, outside, caps, monkeypatch) -> None:
    """A listed route holds money once, at its door, and its calls pass under that hold."""

    monkeypatch.setattr(settings, "SPEND_RESERVATIONS_ENABLED", True)
    from app.api.deps import get_llm_service

    abuser_client.app.dependency_overrides[get_llm_service] = lambda: LLMService(
        providers=[ElevenLabsProvider(api_key="invented")]
    )
    user, headers = _learner(db_session)
    text = f"Une phrase que personne n’a enregistrée, {uuid.uuid4().hex[:6]}."
    response = abuser_client.post("/api/v1/audio/speak", json={"text": text}, headers=headers)
    assert response.status_code == 200, response.text
    assert len(outside.sent) == 1
    holds = db_session.scalars(select(SpendReservation).where(SpendReservation.user_id == user.id)).all()
    assert [hold.status for hold in holds] == ["released"]
    assert _rest(db_session, user) == [], "the route has booked its line"


# ---------------------------------------------------------------------------
# The old conversation, which stays connected
# ---------------------------------------------------------------------------


class _Conversation:
    """As much of the session service as the connection needs."""

    def __init__(self, db: Session) -> None:
        self.db, self.heard = db, []

    def get_session(self, **_: Any) -> Any:
        from app.db.models.session import LearningSession

        return LearningSession(
            id=uuid.uuid4(), user_id=uuid.uuid4(), planned_duration_minutes=5, status="in_progress",
            started_at=datetime.now(UTC), words_practiced=0, new_words_introduced=0,
            words_reviewed=0, correct_responses=0, incorrect_responses=0, xp_earned=0,
        )

    def process_user_message(self, *, content: str, **_: Any) -> Any:
        self.heard.append(content)
        _openai().generate(ASK)
        raise ValueError("enough for this test")


def test_a_message_over_an_open_connection_asks_too(abuser_client, db_session, outside, caps) -> None:
    from app.api.deps import get_connection_manager, get_session_service
    from app.services.realtime import SessionConnectionManager

    conversation = _Conversation(db_session)
    overrides = abuser_client.app.dependency_overrides
    overrides[get_session_service] = lambda: conversation
    overrides[get_connection_manager] = lambda: SessionConnectionManager(redis_url=None)
    user, headers = _learner(db_session)
    token = headers["Authorization"].split()[1]
    with abuser_client.websocket_connect(f"/api/v1/sessions/{uuid.uuid4()}/ws?token={token}") as line:
        assert line.receive_json()["type"] == "session_ready"
        line.send_json({"type": "user_message", "content": "Bonjour"})
        assert line.receive_json()["data"]["detail"] == "processing_failed"
        assert [row.cost_usd for row in _rest(db_session, user)] == [pytest.approx(PRICE)]

        _spend(db_session, user, 0.50)
        line.send_json({"type": "user_message", "content": "Encore"})
        refused = line.receive_json()
        assert refused["type"] == "error"
        assert refused["data"]["detail"] == spend_guard.DAILY_BUDGET_REACHED_CODE
        assert "tomorrow" in refused["data"]["message"]
        assert conversation.heard == ["Bonjour"], "what was refused was not begun either"
        line.send_json({"type": "heartbeat"})
        assert line.receive_json()["type"] == "heartbeat", "the connection is still there"
    assert len(outside.sent) == 1


# ---------------------------------------------------------------------------
# The worker
# ---------------------------------------------------------------------------


def test_a_task_of_the_worker_is_a_piece_of_work(monkeypatch) -> None:
    from app import celery_app as worker

    monkeypatch.setattr(worker, "is_eager", lambda: False)
    worker._open_paid_work(task_id="t1", task=SimpleNamespace(name="app.tasks.example.weekly"))
    work = spend_ledger.paid_calls()
    try:
        assert work is not None and work.kind == "task:weekly" and work.asked_again_after
    finally:
        worker._close_paid_work(task_id="t1")
    assert spend_ledger.paid_calls() is None


def test_an_answer_that_waits_for_its_check_waits_for_tomorrow(db_session, caps, monkeypatch) -> None:
    from app.services import verdict_settle

    user, _ = _learner(db_session)
    assert verdict_settle._affordable(db_session, user)
    _spend(db_session, user, 0.50)
    assert not verdict_settle._affordable(db_session, user)


def test_a_second_reading_nobody_gave_uses_up_no_attempt(db_session, monkeypatch) -> None:
    from app.db.models.answer_memo import AnswerMemo
    from app.services import answer_memo

    def refused(*_: Any) -> None:
        raise DailyBudgetReached(60)

    memo = AnswerMemo(
        id=uuid.uuid4(), surface="forge", item_fingerprint="i", answer_hash=uuid.uuid4().hex, answer_norm="oui",
        item_label="l", outcome="right", edits=[], payload={}, state="candidate",
        confirmation={"status": "queued", "attempts": 0}, backing=[], settled=[], hits=0,
    )
    db_session.add(memo)
    db_session.commit()
    monkeypatch.setitem(answer_memo.VERIFIERS, "forge", refused)
    assert answer_memo.confirm(db_session, memo.id) == "candidate"
    assert memo.confirmation == {"status": "queued", "attempts": 0}


def test_a_letter_read_again_in_vain_is_booked_once(client, db_session, monkeypatch, outside) -> None:
    from app.services import missions, verdict_settle
    from tests.test_verdict_settlement import _down_letter

    _headers, _mission, attempt = _down_letter(client, db_session, monkeypatch)
    learner = attempt.user_id
    monkeypatch.setattr(missions, "_safe_llm", lambda: LLMService(providers=[_openai()]))
    verdict_settle.settle(db_session, "courrier_attempt", attempt.id)  # «Salut» is no reading
    assert len(outside.sent) == 1
    db_session.expire_all()
    rows = db_session.scalars(select(PilotEvent).where(PilotEvent.user_id == learner, PilotEvent.cost_usd > 0)).all()
    assert [row.event_type for row in rows] == ["mission_llm_cost"]


def test_a_season_nobody_was_asked_for_is_asked_for_again(db_session, outside, caps, monkeypatch) -> None:
    from app.services import living_story, season_writer_job
    from tests.test_season_writer_job import _factory, _pending_thread, _rollover

    monkeypatch.setattr(settings, "ATELIER_SEASON_WRITER_ENABLED", True)
    monkeypatch.setattr(settings, "SERVICE_DAILY_SPEND_CAP_USD", 0.5)
    monkeypatch.setattr(living_story, "_client", lambda: LLMService(providers=[_openai(), _anthropic()]))
    user, _ = _learner(db_session)
    thread = _pending_thread(db_session, user)
    _spend(db_session, user, 0.5)
    with spend_ledger.paying(db_session, kind="test"):
        assert season_writer_job.run(thread.id, session_factory=_factory(db_session)) == "waiting"
    row = _rollover(db_session, thread.id)
    assert outside.sent == []
    assert (row["state"], row.get("attempts") or [], row.get("dispatched_at")) == ("pending", [], None)


def test_the_desks_of_the_revue_ask_again_tomorrow(db_session, revue_tables, caps, monkeypatch) -> None:
    from app.services.revue import comptoir, leads

    def refused(*_: Any, **__: Any) -> tuple[None, list[str]]:
        with pytest.raises(DailyBudgetReached):
            spend_ledger.ask_before_paying()
        return None, ["desk_failed"]

    story = SimpleNamespace(id="s", payload={}, checks={})
    dossier = SimpleNamespace(id="s", evergreen=False)
    user, _ = _learner(db_session)
    _spend(db_session, user, 0.5)
    for module, desk, run in (
        (leads, "write_leads", leads.ensure_leads),
        (comptoir, "write_comptoir", comptoir.ensure_comptoir),
    ):
        monkeypatch.setattr(module, desk, refused)
        monkeypatch.setattr(module, "EditorialDossier", SimpleNamespace(model_validate=lambda _payload: dossier))
        with spend_ledger.paying(db_session, user.id, kind="test"):
            db = SimpleNamespace(scalars=lambda _query: [story], commit=lambda: None)
            assert run(db, "2026-W50") == []
        assert story.checks == {}


# ---------------------------------------------------------------------------
# The Revue: an open session is on the day's books
# ---------------------------------------------------------------------------


def test_an_open_revue_is_on_the_books_of_the_day_and_not_in_the_report(
    db_session, revue_tables, outside, caps, monkeypatch
) -> None:
    from app.services.revue import encounter as enc
    from app.services.revue.encounter import RevueEncounter
    from app.services.revue.evergreen import evergreens_for_week
    from scripts.pilot_digest import format_revue_line
    from tests.test_revue_encounter import (
        PRICE_QUESTION,
        FakeRevueProvider,
        _with_margaux,
        make_user,
    )

    class Priced(FakeRevueProvider):
        def reply(self, context: Any) -> Any:
            self.spent_usd += 0.002
            return super().reply(context)

    monkeypatch.setattr(enc, "available_dossiers", evergreens_for_week)
    user = make_user(db_session)
    revue = RevueEncounter(db_session, Priced())
    row = _with_margaux(revue, user)
    spent = spend_guard.spend_today_usd(db_session, user.id)
    assert spent == pytest.approx(0.002)
    day = datetime.now(UTC).date()
    assert format_revue_line(db_session, day, str(user.id)).endswith("none")
    revue.turn(row, PRICE_QUESTION)
    assert spend_guard.spend_today_usd(db_session, user.id) == pytest.approx(0.004)
    revue.close(row)
    filed = db_session.scalars(select(PilotEvent).where(PilotEvent.entity_id == str(row.id))).one()
    assert "open" not in filed.payload
    assert spend_guard.spend_today_usd(db_session, user.id) == pytest.approx(0.004)


# ---------------------------------------------------------------------------
# What is written later
# ---------------------------------------------------------------------------

#: Whoever talks to the outside. ``pays``: every request it sends is in ``PAID_CALLS``.
TALKS_TO_THE_OUTSIDE = {
    "app/services/llm_service.py": "pays",
    "app/services/panel_art.py": "pays",
    "app/services/graphic_novel.py": "pays",
    "app/services/revue/plates.py": "pays",
    "app/services/graphic_novel_image_storage.py": "fetches and stores pictures already paid for",
    "app/services/mail_outbox.py": "sends mail",
    "app/services/news_service.py": "reads public feeds",
    "app/services/notification_service.py": "Apple's push service, free of charge",
    "app/services/revue/intake.py": "reads public feeds",
    "app/services/revue/sources.py": "reads public feeds",
    "app/services/revue/photos.py": "reads Wikimedia Commons",
}
_WAYS_OUT = {
    "aiohttp", "anthropic", "boto3", "botocore", "cohere", "elevenlabs", "google", "groq", "http", "httpcore", "httpx",
    "langchain", "litellm", "mistralai", "openai", "pycurl", "replicate", "requests", "smtplib", "socket",
    "subprocess", "urllib3",
    "websocket", "websockets",
}
#: Requests in one function, where there is more than one (with reference pictures, or without).
SENDS_MORE_THAN_ONCE = {"app/services/panel_art.py:draw": 2}
_KEYS = ("OPENAI_API_KEY", "ANTHROPIC_API_KEY", "ELEVENLABS_API_KEY")
_SENDS = {"post", "request", "send", "stream", "put", "patch"}


def _modules() -> dict[str, ast.Module]:
    return {
        str(path.relative_to(ROOT)): ast.parse(path.read_text(encoding="utf-8"))
        for path in sorted((ROOT / "app").rglob("*.py"))
    }


def _goes_out(tree: ast.Module) -> bool:
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            names = [alias.name for alias in node.names]
        elif isinstance(node, ast.ImportFrom) and not node.level:
            names = [node.module or "", *(f"{node.module}.{alias.name}" for alias in node.names)]
        elif isinstance(node, ast.Call):
            called = getattr(node.func, "attr", "") or getattr(node.func, "id", "")
            if called in {"spec_from_file_location", "open_connection", "_generate_once"}:
                return True  # code from outside the package, a bare socket, a provider's inside
            first = node.args[0] if called in {"import_module", "__import__"} and node.args else None
            names = [str(first.value)] if isinstance(first, ast.Constant) else []
        else:
            continue
        if any(name.split(".")[0] in _WAYS_OUT or name.startswith("urllib.request") for name in names):
            return True
    return False


def _senders(path: str, tree: ast.Module) -> Counter[str]:
    """The functions of a paying module that send something, whatever they send it with."""

    found: Counter[str] = Counter()

    def walk(node: ast.AST, inside: tuple[str, ...]) -> None:
        for child in ast.iter_child_nodes(node):
            if isinstance(child, ast.ClassDef | ast.FunctionDef | ast.AsyncFunctionDef):
                walk(child, (*inside, child.name))
                continue
            if isinstance(child, ast.Call):
                called = getattr(child.func, "attr", "") or getattr(child.func, "id", "")
                if called in _SENDS or (called == "_call" and ast.unparse(child.func).startswith("art.")):
                    found[f"{path}:{'.'.join(inside)}"] += 1
            walk(child, inside)

    walk(tree, ())
    return found


def test_nobody_else_talks_to_the_outside() -> None:
    """A new module here? Say what it is for. Does it cost money, every request it sends calls
    ``spend_ledger.ask_before_paying`` first and ``note_paid_call`` after, and is in ``PAID_CALLS``."""

    assert {path for path, tree in _modules().items() if _goes_out(tree)} == set(TALKS_TO_THE_OUTSIDE)


def test_every_request_of_a_paying_module_is_tried_at_the_limit() -> None:
    modules = _modules()
    paying = [path for path, why in TALKS_TO_THE_OUTSIDE.items() if why == "pays"]
    sent = sum((_senders(path, modules[path]) for path in paying), Counter())
    assert sent == {where: SENDS_MORE_THAN_ONCE.get(where, 1) for where in PAID_CALLS}


@pytest.mark.parametrize(
    "line",
    [
        "session = httpx.Client(); session.post('x')",
        "httpx.Client().post('x')",
        "post('x')",
        "self.http.request('POST', 'x')",
    ],
)
def test_the_guard_sees_a_request_however_it_is_written(line) -> None:
    assert _senders("m", ast.parse(f"def new(self):\n    {line}")) == {"m:new": 1}


@pytest.mark.parametrize(
    "line",
    [
        "from urllib import request",
        "import openai",
        "import importlib; importlib.import_module('openai')",
        "import subprocess",
        "import asyncio; asyncio.open_connection('x', 443)",
        "OpenAIProvider(api_key='x')._generate_once([])",
    ],
)
def test_the_guard_sees_a_way_out_however_it_is_opened(line) -> None:
    assert _goes_out(ast.parse(line))


def test_the_painting_script_has_one_way_out() -> None:
    """``revue/plates.py`` loads it at run time and calls its ``_call``."""

    path = "scripts/art/atelier_art.py"
    assert set(_senders(path, ast.parse((ROOT / path).read_text(encoding="utf-8")))) == {f"{path}:_call"}


def test_only_the_paying_modules_hold_a_key() -> None:
    """Who reads a provider's key either pays with it, or only asks whether there is one."""

    sends = {
        path
        for path, tree in _modules().items()
        for node in ast.walk(tree)
        if isinstance(node, ast.keyword | ast.Dict | ast.JoinedStr | ast.Assign)
        and any(
            isinstance(part, ast.Attribute) and part.attr in _KEYS and not isinstance(node, ast.Assign)
            for part in ast.iter_child_nodes(node if not isinstance(node, ast.JoinedStr) else ast.Tuple(
                elts=[value.value for value in node.values if isinstance(value, ast.FormattedValue)], ctx=ast.Load()))
        )
    }
    assert sends <= {path for path, why in TALKS_TO_THE_OUTSIDE.items() if why == "pays"}


def test_every_listed_route_has_the_door_that_asks() -> None:
    """A path in ``PAID_ROUTES`` does nothing by itself: its router needs the dependency."""

    from fastapi.routing import APIRoute

    from app.core.rate_limit import PAID_ROUTES
    from app.main import create_app

    def asks(dependant: Any) -> bool:
        name = getattr(dependant.call, "__name__", "") or ""
        return name.startswith("paid_route_guard") or any(asks(child) for child in dependant.dependencies)

    prefix = settings.API_V1_STR
    guarded = {
        (method, route.path.removeprefix(prefix))
        for route in create_app().routes
        if isinstance(route, APIRoute) and asks(route.dependant)
        for method in route.methods
    }
    assert PAID_ROUTES <= guarded


def test_listening_has_one_price() -> None:
    from app.services.jour import ear
    from app.services.llm_service import TRANSCRIPTION_PRICES_PER_MINUTE
    from app.services.transcription_cost import USD_PER_MINUTE

    assert TRANSCRIPTION_PRICES_PER_MINUTE[ear.MODEL] == ear.MODEL_USD_PER_MINUTE
    assert TRANSCRIPTION_PRICES_PER_MINUTE[ear.FALLBACK_MODEL] == USD_PER_MINUTE
