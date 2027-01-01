"""E1 — hold money for a paid request before it runs.

:func:`app.services.spend_guard.enforce_daily_budget` reads what the ledgers
have already *recorded*. Requests that start together all read the same total,
all pass, and the day ends above its cap: the learner's own lanes (the story
thread pool, Celery, a double tap) are enough. Here the check and the hold are
one step under a lock:

1. take the reservation lock (a PostgreSQL transaction advisory lock; SQLite
   has a single writer already);
2. count recorded spend **plus every open hold** for the learner's day and the
   service's UTC day;
3. refuse with ``429 daily_budget_reached`` if this request's bound would cross
   either cap, otherwise write the hold and commit.

The request closes its hold when it ends (:func:`release`); its real cost is on
the usual ledgers by then. A request that fails *after* a provider answered may
have rolled its cost row back with it, so its hold is kept instead
(:func:`keep_uncertain`): :class:`PaidCallTracking` gives every request a tally
that :func:`note_paid_call` adds to. A request that fails before any paid call
still frees its hold. A hold nobody closed within
``SPEND_RESERVATION_STALE_SECONDS`` becomes ``uncertain`` and keeps counting
until its day is over, so a crash or a timeout is never billed at zero.

Holds are written on their own session bound to the caller's engine and
committed at once: a hold inside the caller's transaction would be invisible to
the very concurrent requests it has to stop.

**Every paid call asks first and is booked after.** The routes that are known to pay ask at
their door, before they store anything. Under them stands one place that no call passes by:
:func:`ask_before_paying`, called by ``llm_service.call_with_retries`` and by the three places
that draw a picture. It asks once for a piece of work (a :class:`PaidCalls`: a request, one
message of a conversation, a task of the worker) and then lets that work finish; work nobody
waits for is asked again every :data:`ASK_AGAIN_SECONDS`. At the limit it raises
``DailyBudgetReached``, which is an ``LLMProviderError``: whoever can do without the provider
does, and what reaches the top is the usual ``429 daily_budget_reached``.

When the work ends, :meth:`PaidCalls.close` compares what the provider calls cost with what the
work has booked itself and writes the difference as one ``provider_call_cost`` row. So a caller
that books nothing, or only some of its calls, is counted all the same. Two kinds of spending
keep their own complete books and are left out of that comparison (:func:`own_books`): the story
engine, which bills a page on the day it is played, and the pictures, which have an allowance
of their own.
"""
from __future__ import annotations

import contextvars
import threading
import time
import uuid
import zlib
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from contextvars import ContextVar
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from typing import Any

import anyio
from fastapi import HTTPException
from loguru import logger
from sqlalchemy import event, func, inspect, select, text, update
from sqlalchemy.orm import Session, object_session
from starlette.concurrency import run_in_threadpool

from app.config import settings
from app.db.models.pilot_event import PilotEvent
from app.db.models.spend_reservation import OPEN_STATUSES, SpendReservation
from app.services import spend_guard

#: One lock for every hold: holds are short, and the service cap spans learners.
_LOCK_KEY = zlib.crc32(b"atelier:spend_reservations")

#: What the provider calls of a piece of work cost beyond what the work booked itself.
REST_EVENT_TYPE = "provider_call_cost"
#: Less than this is the rounding of an estimate, not a call nobody booked.
_REST_FLOOR_USD = 0.00005
#: Work in the background (the worker, a thread of its own) is asked again after this long.
ASK_AGAIN_SECONDS = 300.0


def enabled() -> bool:
    return bool(getattr(settings, "SPEND_RESERVATIONS_ENABLED", False))


def request_bound_usd() -> float:
    value = getattr(settings, "SPEND_RESERVATION_REQUEST_BOUND_USD", None)
    return 0.02 if value is None else max(0.0, float(value))


def _stale_after() -> timedelta:
    return timedelta(seconds=int(getattr(settings, "SPEND_RESERVATION_STALE_SECONDS", 300) or 300))


def _own_session(db: Session) -> Session:
    return Session(bind=db.get_bind(), autoflush=False, expire_on_commit=False)


def _lock(session: Session) -> None:
    if session.get_bind().dialect.name == "postgresql":
        session.execute(text("SELECT pg_advisory_xact_lock(:key)"), {"key": _LOCK_KEY})


#: How long a question asked in the middle of work, or its last booking, waits for a lock.
_PATIENCE_MS = 2000


def _wait_no_longer_than(session: Session, milliseconds: int | None) -> None:
    if milliseconds and session.get_bind().dialect.name == "postgresql":
        session.execute(text(f"SET LOCAL lock_timeout = {int(milliseconds)}"))


def _mark_stale(session: Session, now: datetime) -> None:
    session.execute(
        update(SpendReservation)
        .where(SpendReservation.status == "reserved", SpendReservation.created_at < now - _stale_after())
        .values(status="uncertain")
    )


def outstanding_usd(
    db: Session, user_id: Any = None, *, now: datetime | None = None, zone: Any = None
) -> float:
    """Open holds in the day around ``now``: one learner's, or the service's when ``user_id`` is None."""

    start, end = spend_guard.day_bounds(now, zone)
    filters = [
        SpendReservation.status.in_(OPEN_STATUSES),
        SpendReservation.created_at >= start,
        SpendReservation.created_at < end,
    ]
    if user_id is not None:
        filters.append(SpendReservation.user_id == user_id)
    total = db.scalar(select(func.coalesce(func.sum(SpendReservation.upper_bound_usd), 0.0)).where(*filters))
    return round(float(total or 0.0), 6)


def _refuse(now: datetime, zone: Any) -> None:
    raise spend_guard.budget_refusal(spend_guard.seconds_until_reset(now, zone))


def reserve(
    db: Session,
    user: Any,
    *,
    kind: str,
    upper_bound_usd: float | None = None,
    request_key: str | None = None,
    open_day: bool = False,
    now: datetime | None = None,
    patience_ms: int | None = None,
) -> uuid.UUID:
    """Hold ``upper_bound_usd`` for one paid request, or raise ``429 daily_budget_reached``.

    ``open_day`` is WP-88's started day: the learner is held to the open-day
    ceiling instead of the cap. The same ``request_key`` twice returns the
    first hold instead of holding twice. ``patience_ms``: wait no longer than this for a lock
    somebody holds (a request that asks midway may itself hold what this waits for).
    """

    moment = (now or datetime.now(UTC)).astimezone(UTC)
    bound = request_bound_usd() if upper_bound_usd is None else max(0.0, float(upper_bound_usd))
    key = request_key or f"{kind}:{uuid.uuid4().hex}"
    user_id = getattr(user, "id", None)
    zone = spend_guard.learner_zone(user)
    session = _own_session(db)
    try:
        _wait_no_longer_than(session, patience_ms)
        _lock(session)
        existing = session.scalar(select(SpendReservation).where(SpendReservation.request_key == key))
        if existing is not None:
            session.commit()
            return existing.id
        _mark_stale(session, moment)

        service_cap = spend_guard.service_daily_cap_usd()
        if service_cap > 0:
            service_total = spend_guard.service_spend_today_usd(session, now=moment) + outstanding_usd(
                session, now=moment
            )
            if service_total + bound > service_cap + 1e-9:
                session.commit()  # keep the stale marks; nothing else is pending
                logger.error(
                    "Service-wide daily spend cap reached: ${:.4f} held or spent + ${:.4f} > ${:.2f}",
                    service_total, bound, service_cap,
                )
                _refuse(moment, None)

        cap = spend_guard.daily_cap_usd(user)
        if cap > 0 and user_id is not None:
            limit = spend_guard.open_day_ceiling_usd(user) if open_day else cap
            learner_total = spend_guard.spend_today_usd(session, user_id, now=moment, zone=zone) + outstanding_usd(
                session, user_id, now=moment, zone=zone
            )
            if learner_total + bound > limit + 1e-9:
                session.commit()  # keep the stale marks; nothing else is pending
                logger.warning(
                    "Daily spend {} reached for learner {}: ${:.4f} held or spent + ${:.4f} > ${:.2f}",
                    "ceiling" if open_day else "cap", user_id, learner_total, bound, limit,
                )
                _refuse(moment, zone)

        hold = SpendReservation(
            request_key=key,
            user_id=user_id,
            kind=kind[:64],
            upper_bound_usd=bound,
            status="reserved",
            service_day=moment.date(),
            created_at=moment,
        )
        session.add(hold)
        session.commit()
        admitted()
        return hold.id
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


@dataclass
class PaidCalls:
    """One piece of work that may pay: who pays, whether it may, and what it has cost.

    Shared by the threads the work starts (they copy its context, and this is one object).
    """

    count: int = 0
    cost_usd: float = 0.0
    #: The learner who pays and the database their day is in; ``None``: the service alone.
    user_id: uuid.UUID | None = None
    bind: Any = None
    kind: str = "work"
    #: WP-88: this work finishes a day already started.
    open_day: bool = False
    #: ``None``: one yes holds until the work ends (somebody is waiting for it).
    asked_again_after: float | None = None

    #: What the calls cost that the work has to book, and what it has booked.
    _owed_usd: float = field(default=0.0, repr=False)
    _booked_usd: float = field(default=0.0, repr=False)
    #: Of the callers with their own books: what their calls cost, the rows they wrote for
    #: them, and how much of those was committed.
    _own_usd: float = field(default=0.0, repr=False)
    _own_written_usd: float = field(default=0.0, repr=False)
    _own_kept_usd: float = field(default=0.0, repr=False)
    _admitted_at: float | None = field(default=None, repr=False)
    _refused_at: float | None = field(default=None, repr=False)
    _retry_after: int = field(default=0, repr=False)
    _hold: uuid.UUID | None = field(default=None, repr=False)
    #: Who refused for lack of credit or because of the key, and which of the two: the owner hears of it.
    _refusals: set[tuple[str, str]] = field(default_factory=set, repr=False)
    _closed: bool = field(default=False, repr=False)
    _lock: threading.Lock = field(default_factory=threading.Lock, repr=False)
    _asking: threading.Lock = field(default_factory=threading.Lock, repr=False)

    def add(self, cost_usd: float, *, own_books: bool = False) -> None:
        cost = max(0.0, cost_usd)
        with self._lock:
            self.count += 1
            self.cost_usd += cost
            late = self._closed and not own_books and cost > 0
            if own_books:
                self._own_usd += cost
            elif not late:
                self._owed_usd += cost
        if late:  # a thread that outlived its request: nobody compares any more
            self._write(cost, calls=1)

    def booked(self, cost_usd: float) -> None:
        with self._lock:
            self._booked_usd += cost_usd

    def refusal(self, provider: str, reason: str) -> None:
        with self._lock:
            self._refusals.add((provider, reason))
            late = self._closed
        if late:
            self._write_refusals()

    def own_row(self, cost_usd: float, *, kept: bool) -> None:
        with self._lock:
            if kept:
                self._own_kept_usd += cost_usd
            else:
                self._own_written_usd += cost_usd

    def admit(self) -> None:
        self._admitted_at, self._refused_at = time.monotonic(), None

    @property
    def is_admitted(self) -> bool:
        return self._fresh(self._admitted_at)

    @property
    def is_refused(self) -> bool:
        return self._fresh(self._refused_at)

    def _fresh(self, since: float | None) -> bool:
        return since is not None and (
            self.asked_again_after is None or time.monotonic() - since < self.asked_again_after
        )

    def ask(self) -> None:
        """May this work pay a provider? ``DailyBudgetReached`` when the day's money is spent."""

        with self._asking:
            if self.is_admitted:
                return
            if not self.is_refused:
                self._retry_after = self._decide()
                if not self._retry_after:
                    self.admit()
                    return
                self._admitted_at, self._refused_at = None, time.monotonic()
        from app.services.llm_service import DailyBudgetReached

        raise DailyBudgetReached(self._retry_after)

    def _decide(self) -> int:
        """0 for a yes, or the seconds until the day is over. A read that fails stops nobody."""

        if spend_guard.service_daily_cap_usd() <= 0 and (self.user_id is None or spend_guard.daily_cap_usd() <= 0):
            return 0
        from app.db.models.user import User

        try:
            with Session(bind=self._engine(), autoflush=False, expire_on_commit=False) as session:
                user = session.get(User, self.user_id) if self.user_id is not None else None
                if enabled() and self.asked_again_after is None and not self._closed:
                    self._hold = reserve(
                        session, user, kind=self.kind, open_day=self.open_day, patience_ms=_PATIENCE_MS
                    )
                else:
                    spend_guard.enforce_daily_budget(session, user, open_day=self.open_day)
        except HTTPException as refusal:
            return max(1, int((refusal.headers or {}).get("Retry-After") or 1))
        except Exception as exc:  # noqa: BLE001 - as in spend_guard: a read never costs an answer
            logger.warning("Daily spend check skipped: {}", type(exc).__name__)
        return 0

    def _engine(self) -> Any:
        if self.bind is None:
            from app.db.session import engine

            self.bind = engine
        return self.bind

    def settled_elsewhere(self) -> None:
        """What is open of this work is already counted (an uncertain hold): book no rest."""

        with self._lock:
            self._owed_usd = self._own_usd = 0.0

    @property
    def rest_usd(self) -> float:
        # A row that went with its transaction (the page could not be used) leaves its calls owed.
        own = max(0.0, min(self._own_written_usd, self._own_usd) - self._own_kept_usd)
        return round(max(0.0, self._owed_usd - self._booked_usd) + own, 6)

    @property
    def leaves_something(self) -> bool:
        return self._hold is not None or bool(self._refusals) or self.rest_usd > _REST_FLOOR_USD

    def close(self) -> None:
        """The work is over: book what it owes, then give its hold back."""

        with self._lock:
            if self._closed:
                return
            self._closed = True
            rest = self.rest_usd
        kept = self._write(rest, calls=self.count) if rest > _REST_FLOOR_USD else True
        if self._hold is not None and kept:  # unbooked, the hold stays and goes uncertain
            with Session(bind=self._engine()) as session:
                release(session, self._hold)
        self._write_refusals()

    def _write_refusals(self) -> None:
        """Here, after the work: a request has sent its answer by then."""

        from app.services import owner_alert

        for provider, reason in sorted(self._refusals):
            try:
                with Session(bind=self._engine(), autoflush=False) as session:
                    _wait_no_longer_than(session, 500)  # a spoken answer of the old sessions does wait
                    owner_alert.note(session, provider, reason)
            except Exception as exc:  # noqa: BLE001 - as above
                logger.warning("The refusal of {} could not be noted: {}", provider, type(exc).__name__)

    def _write(self, cost_usd: float, *, calls: int) -> bool:
        from app.db.models.user import User

        try:
            with Session(bind=self._engine(), autoflush=False) as session:
                _wait_no_longer_than(session, _PATIENCE_MS)
                known = self.user_id is not None and session.get(User, self.user_id) is not None
                row = PilotEvent(
                    user_id=self.user_id if known else None,
                    event_type=REST_EVENT_TYPE,
                    entity_type="provider_call",
                    payload={"kind": self.kind[:120], "calls": calls, "estimated": True},
                    cost_usd=round(cost_usd, 6),
                )
                session.add(on_its_own_books(row))
                session.commit()
            return True
        except Exception as exc:  # noqa: BLE001 - bookkeeping never costs an answer
            logger.warning("Provider cost of ${:.4f} could not be booked: {}", cost_usd, type(exc).__name__)
            return False


_paid_calls: ContextVar[PaidCalls | None] = ContextVar("spend_paid_calls", default=None)
_own_books: ContextVar[bool] = ContextVar("spend_own_books", default=False)


def paid_calls() -> PaidCalls | None:
    return _paid_calls.get()


def ask_before_paying() -> None:
    """Called right before a provider is paid, wherever that happens."""

    (_paid_calls.get() or PaidCalls(asked_again_after=ASK_AGAIN_SECONDS)).ask()


def refused() -> bool:
    """Was this work just told that the day's money is spent? A job that would write down what
    it got as final asks here: nobody was asked, so there is nothing to write down."""

    work = _paid_calls.get()
    return work is not None and work.is_refused


def admitted() -> None:
    """The day's budget was asked for this work, and the answer was yes."""

    work = _paid_calls.get()
    if work is not None:
        work.admit()


def payer_is(db: Session, user: Any, *, open_day: bool | None = None) -> None:
    """Whose request this is. The sign-in says it, so no route has to."""

    work = _paid_calls.get()
    if work is None:
        return
    work.user_id, work.bind = getattr(user, "id", None), db.get_bind()
    if open_day is not None:
        work.open_day = open_day


def note_paid_call(cost_usd: Any = 0.0) -> None:
    """A provider answered: whatever this work does next, that call is owed."""

    work = _paid_calls.get()
    own = _own_books.get()
    if work is None:
        if spend_guard.service_daily_cap_usd() <= 0:
            return
        with paying(kind="unattributed") as work:
            work.add(float(cost_usd or 0.0), own_books=own)
        return
    try:
        work.add(float(cost_usd or 0.0), own_books=own)
    except (TypeError, ValueError):
        work.add(0.0, own_books=own)


def note_refusal(provider: str, status_code: int, body: str) -> None:
    """A provider said no. For lack of credit or because of the key, the owner has to hear of it
    (``owner_alert``); any other no is none of their business. Only who and why is kept."""

    from app.services.owner_alert import refusal_reason

    reason = refusal_reason(status_code, body)
    if reason is None:
        return
    work = _paid_calls.get()
    if work is not None:
        work.refusal(provider, reason)
    elif spend_guard.service_daily_cap_usd() > 0:  # as for a paid call outside any work
        with paying(kind="unattributed") as work:
            work.refusal(provider, reason)


@contextmanager
def own_books(own: bool = True) -> Iterator[None]:
    """The calls in here are booked by their caller, all of them, perhaps on another day.

    ``False`` for one among them that its caller cannot book: it gets an error instead of the
    answer (empty, or refused), and no price."""

    token = _own_books.set(own)
    try:
        yield
    finally:
        _own_books.reset(token)


def on_its_own_books(row: Any) -> Any:
    """A cost row of such a caller: it pays for none of the calls this work is compared with.

    If its transaction does not keep it, what this work paid for it is owed after all."""

    row.__dict__["_on_its_own_books"] = True
    session = object_session(row)
    if session is not None:
        _own_row(session, row)
    return row


_OWN_ROWS_KEY = "spend_ledger_own_rows"


def _own_row(session: Session, row: Any) -> None:
    work, rows = _paid_calls.get(), session.info.setdefault(_OWN_ROWS_KEY, [])
    cost = float(row.cost_usd or 0.0)
    if work is not None and cost > 0 and not any(known is row for known, _ in rows):
        rows.append((row, cost))
        work.own_row(cost, kept=False)


@contextmanager
def paying(
    db: Session | None = None,
    user_id: Any = None,
    *,
    kind: str,
    bind: Any = None,
    open_day: bool = False,
    asked_again_after: float | None = ASK_AGAIN_SECONDS,
) -> Iterator[PaidCalls]:
    """A piece of work of its own: a job on a thread, a message of a conversation."""

    work = PaidCalls(
        user_id=user_id,
        bind=bind if db is None else db.get_bind(),
        kind=kind,
        open_day=open_day,
        asked_again_after=asked_again_after,
    )
    token = _paid_calls.set(work)
    try:
        yield work
    finally:
        _paid_calls.reset(token)
        work.close()


def with_context(fn: Callable[..., Any]) -> Callable[..., Any]:
    """``fn`` for a thread of the same work: a pool does not hand the context on by itself."""

    context = contextvars.copy_context()
    return lambda *args, **kwargs: context.copy().run(fn, *args, **kwargs)


# -- what the work books itself ------------------------------------------------------

_BOOKED_KEY = "spend_ledger_booked"


def books(db: Session, row: Any, cost_usd: float) -> None:
    """``row`` carries ``cost_usd`` of this work's calls; it counts once ``db`` commits."""

    if cost_usd and _paid_calls.get() is not None:
        db.info.setdefault(_BOOKED_KEY, []).append((row, float(cost_usd)))


@event.listens_for(Session, "after_flush")
def _cost_rows(session: Session, _flush: Any) -> None:
    if _paid_calls.get() is None:
        return
    for row in session.new:
        if not isinstance(row, PilotEvent):
            continue
        if row.__dict__.get("_on_its_own_books"):
            _own_row(session, row)
        else:
            books(session, row, float(row.cost_usd or 0.0))
    for row in session.dirty:
        if isinstance(row, PilotEvent) and not row.__dict__.get("_on_its_own_books"):
            change = inspect(row).attrs.cost_usd.history
            if change.added and change.deleted:
                books(session, row, float(change.added[0] or 0.0) - float(change.deleted[0] or 0.0))


@event.listens_for(Session, "after_commit")
def _cost_rows_kept(session: Session) -> None:
    if session.in_nested_transaction():
        return  # a SAVEPOINT, not the commit
    rows, own = session.info.pop(_BOOKED_KEY, ()), session.info.pop(_OWN_ROWS_KEY, ())
    work = _paid_calls.get()
    if work is not None:
        work.booked(sum(cost for row, cost in rows if inspect(row).persistent))
        work.own_row(sum(cost for row, cost in own if inspect(row).persistent), kept=True)


@event.listens_for(Session, "after_rollback")
def _cost_rows_lost(session: Session) -> None:
    if not session.in_nested_transaction():
        session.info.pop(_BOOKED_KEY, None)
        session.info.pop(_OWN_ROWS_KEY, None)


class PaidCallTracking:
    """ASGI middleware: one :class:`PaidCalls` per HTTP request.

    It is set here, in the request's own context, because a sync dependency's
    context changes do not reach the route; a mutable tally set before both is
    shared by them and by the threads they copy the context into.

    A connection that stays open gets one too, so that nothing in it is free; what it
    does message by message opens its own (:func:`paying`).
    """

    def __init__(self, app: Any) -> None:
        self.app = app

    async def __call__(self, scope: Any, receive: Any, send: Any) -> None:
        if scope.get("type") not in ("http", "websocket"):
            await self.app(scope, receive, send)
            return
        http = scope["type"] == "http"
        work = PaidCalls(kind="request" if http else "connection", asked_again_after=None if http else ASK_AGAIN_SECONDS)
        token = _paid_calls.set(work)
        try:
            await self.app(scope, receive, send)
        finally:
            _paid_calls.reset(token)
            if work.leaves_something:
                with anyio.CancelScope(shield=True):  # also when the phone hung up
                    await run_in_threadpool(work.close)
            else:
                work.close()


def _close(db: Session, reservation_id: uuid.UUID, *, status: str, actual_usd: float | None) -> None:
    session = _own_session(db)
    try:
        # Under the admission lock: a check reads recorded spend, then open holds, and
        # a hold must not turn into recorded spend between those two reads.
        _lock(session)
        values: dict[str, Any] = {"status": status, "closed_at": datetime.now(UTC)}
        if actual_usd is not None:
            values["actual_usd"] = max(0.0, float(actual_usd))
        session.execute(
            update(SpendReservation)
            .where(SpendReservation.id == reservation_id, SpendReservation.status.in_(OPEN_STATUSES))
            .values(**values)
        )
        session.commit()
    except Exception as exc:  # pragma: no cover - defensive
        session.rollback()
        # Left open, the hold goes uncertain and keeps counting: safe, not free.
        logger.warning("Spend hold {} could not be closed: {}", reservation_id, exc)
    finally:
        session.close()


def release(db: Session, reservation_id: uuid.UUID) -> None:
    """The request ended and its real cost is on the ledgers: stop holding."""

    _close(db, reservation_id, status="released", actual_usd=None)


def keep_uncertain(db: Session, reservation_id: uuid.UUID, cost_usd: float = 0.0) -> None:
    """The request failed after a provider answered: its cost may not be on the ledgers.

    The hold stays counted as ``uncertain`` for the rest of its day, at no less
    than what the provider calls are known to have cost.
    """

    session = _own_session(db)
    try:
        _lock(session)
        hold = session.get(SpendReservation, reservation_id)
        if hold is not None and hold.status in OPEN_STATUSES:
            hold.status = "uncertain"
            hold.upper_bound_usd = max(float(hold.upper_bound_usd or 0.0), max(0.0, float(cost_usd or 0.0)))
        session.commit()
        work = _paid_calls.get()
        if work is not None:
            work.settled_elsewhere()
    except Exception as exc:  # pragma: no cover - defensive
        session.rollback()
        # Left open, the hold goes uncertain on its own: safe, not free.
        logger.warning("Spend hold {} could not be kept: {}", reservation_id, exc)
    finally:
        session.close()


def settle(db: Session, reservation_id: uuid.UUID, actual_usd: float) -> None:
    """The request ended with a known cost that is on the ledgers: record it and stop holding."""

    _close(db, reservation_id, status="settled", actual_usd=actual_usd)


__all__ = [
    "ASK_AGAIN_SECONDS",
    "REST_EVENT_TYPE",
    "PaidCallTracking",
    "PaidCalls",
    "admitted",
    "ask_before_paying",
    "books",
    "enabled",
    "keep_uncertain",
    "note_paid_call",
    "note_refusal",
    "on_its_own_books",
    "outstanding_usd",
    "own_books",
    "paid_calls",
    "payer_is",
    "refused",
    "paying",
    "release",
    "request_bound_usd",
    "reserve",
    "settle",
    "with_context",
]
