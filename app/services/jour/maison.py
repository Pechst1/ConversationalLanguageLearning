"""«Le jour» — the house: what a session earns, and the doors it opens.

L'or is the app's one currency (:mod:`app.services.gold_ledger`); here it gets something to buy. It pays
for evidence, never for activity: a rule used right, a sentence of the learner's own that somebody
understood, a word written or said right on its third day. A card one rates oneself pays nothing, a sentence taken from the suggestion pays nothing,
and nothing is ever lost.

A door is a story of five evenings (``web-frontend/components/jour/portes.ts``). Opening one is a
``spend`` entry of the ledger, one per door for good, so the ledger alone knows which doors are open.
The house shows and spends l'or whenever the ledger runs, whatever ``ATELIER_GOLD_UI`` says about the
rest of the app (its pill and its «journée pleine»). Without a ledger a door costs nothing.
"""
from __future__ import annotations

from datetime import UTC, datetime
from functools import lru_cache
from typing import Any

from loguru import logger
from sqlalchemy.orm import Session

from app.core import forge
from app.core import gold as core
from app.db.models.atelier import AtelierSession
from app.db.models.gold import GoldBalance, GoldLedgerEntry
from app.db.models.progress import UserVocabularyProgress
from app.db.models.user import User
from app.db.savepoint import best_effort
from app.services import gold_ledger
from app.services.jour.preuve import DAYS, recall_of, zone_of
from app.services.jour.talk import book

SOURCE_RULE = "jour_rule"
SOURCE_TALK = "jour_talk"
SOURCE_DOOR = "door"
ENTRY_SPEND = "spend"

#: What a door costs: about four or five evenings of a session.
PRICE = 100
_DOOR_KEY = "gold:door:"
_WORD_KEY = "gold:milestone:word:"
#: From how many words on an answer is a sentence.
SENTENCE = 4


@lru_cache(maxsize=1)
def doors() -> tuple[str, ...]:
    """The stories that are written: whoever speaks on the first evening behind a door (days 901, 911 …)."""

    first = sorted((talk["day"], talk["who"]) for talk in book()["talks"].values() if talk["day"] > 900 and talk["day"] % 10 == 1)
    return tuple(who for _, who in first)


class NotEnough(Exception):
    """The learner's gold does not reach for this door yet."""


# -- earning -------------------------------------------------------------------


def pay_rule(
    db: Session, *, user: User, session: AtelierSession, item: dict[str, Any], rung: int, contact_before: datetime | None, now: datetime
) -> int:
    """One sentence of a rule, right. Each rule pays once a day, at its best (R1)."""

    concept_id = int(item["concept_id"])
    observation = core.GoldObservation(
        category=core.category_for_rung(rung),
        delayed_recall=gold_ledger.is_delayed_recall(contact_before, now=now),
        target=core.target_key("grammar", concept_id),
    )
    return _pay(
        db, user=user, observation=observation, source_kind=SOURCE_RULE, source_key=f"gold:jour:{session.id}:{item['id']}",
        target={"kind": "grammar", "id": str(concept_id)}, evidence={"rung": rung, "delayed_recall": observation.delayed_recall}, now=now,
    )


def rule_contact(db: Session, *, user: User, item: dict[str, Any], rung: int) -> datetime | None:
    """R4: when this rule was last answered, read before the new answer is written."""

    return gold_ledger.forge_contact_before(db, user=user, concept_id=item["concept_id"], rung=rung, verdict=forge.Verdict.right())


def pay_word(db: Session, *, user: User, word_id: int, now: datetime) -> int:
    """A word that is nailed with the answer just given: one leaf, once for good (owner, 30 December 2026).

    So the leaves follow the words one makes one's own, and whoever writes more of them a day earns more. A word that
    is lost and won back does not pay again, and neither do those that were nailed before this was so.
    """

    if not gold_ledger.ledger_on():
        return 0
    progress = (
        db.query(UserVocabularyProgress)
        .filter(UserVocabularyProgress.user_id == user.id, UserVocabularyProgress.word_id == word_id)
        .one_or_none()
    )
    if progress is None:
        return 0
    # the answer that has just been given belongs to it
    db.flush()
    db.refresh(progress, ["reviews"])
    zone = zone_of(user)
    if not recall_of(progress, zone=zone).proven or recall_of(progress, zone=zone, before=now.astimezone(zone).date()).days >= DAYS:
        return 0
    paid = 0
    with best_effort(db, "gold: le jour, a word", log=logger):
        gold_ledger._hold_credit(db, user)
        entry = gold_ledger._write_milestone(
            db, user=user, milestone=core.Milestone.WORD_NAILED, source_key=f"{_WORD_KEY}{word_id}", reached_at=now,
            detail={"word_id": word_id}, target={"kind": "word", "id": str(word_id)}, now=now,
        )
        paid = int(entry.amount) if entry is not None else 0
    return paid


def pay_reply(
    db: Session, *, user: User, round_id: Any, key: str, turn: int, text: str, helped: bool, now: datetime | None = None
) -> int:
    """A sentence of the learner's own, understood. Each turn of a talk pays once a round.

    With the words on the table it is worth half, and so is an answer too short to be a sentence.
    """

    easy = helped or len(text.split()) < SENTENCE
    observation = core.GoldObservation(category=core.Category.FREE, assistance="hint" if easy else "none")
    return _pay(
        db, user=user, observation=observation, source_kind=SOURCE_TALK, source_key=f"gold:jour:{round_id}:{key}:{turn}",
        target=None, evidence={"talk": key, "turn": turn}, now=now or datetime.now(UTC),
    )


def _pay(
    db: Session, *, user: User, observation: core.GoldObservation, source_kind: str, source_key: str, target: dict[str, str] | None,
    evidence: dict[str, Any], now: datetime,
) -> int:
    """What the ledger wrote for it, 0 for nothing. Never raises: an answer counts whether or not it pays."""

    if not gold_ledger.ledger_on():
        return 0
    paid = 0
    with best_effort(db, "gold: le jour", log=logger):
        entry = gold_ledger._mint_and_write(
            db, user_id=user.id, day=gold_ledger._open_day(db, user, when=now, now=now), observation=observation,
            source_kind=source_kind, source_key=source_key, target=target,
            evidence={"category": str(observation.category), "outcome": observation.outcome, "assistance": observation.assistance, **evidence}, now=now,
        )
        paid = int(entry.amount) if entry is not None else 0
    return paid


# -- the house -----------------------------------------------------------------


def house(db: Session, *, user: User, now: datetime | None = None) -> dict[str, Any]:
    """The doors that are open, what the next one costs, and what is there to pay with."""

    visible = gold_ledger.ledger_on()
    balance = db.get(GoldBalance, user.id) if visible else None
    return {
        "gold": {"balance": int(balance.balance) if balance else 0, "today": _today(db, user, now or datetime.now(UTC))} if visible else None,
        "price": PRICE if visible else 0,
        "doors": list(doors()),
        "open": _open(db, user),
    }


def _open(db: Session, user: User) -> list[str]:
    rows = (
        db.query(GoldLedgerEntry.source_key)
        .filter(GoldLedgerEntry.user_id == user.id, GoldLedgerEntry.source_kind == SOURCE_DOOR)
        .order_by(GoldLedgerEntry.created_at)
        .all()
    )
    return [key.removeprefix(_DOOR_KEY) for (key,) in rows]


def _today(db: Session, user: User, now: datetime) -> int:
    """What this day has brought, as it was paid."""

    zone, _evidence = gold_ledger._pinned_zone(db, user, now)
    rows = db.query(GoldLedgerEntry.amount).filter(
        GoldLedgerEntry.user_id == user.id,
        GoldLedgerEntry.local_date == core.local_date(now, zone),
        GoldLedgerEntry.state == core.STATE_SETTLED,
        GoldLedgerEntry.amount > 0,
    )
    return sum(int(amount) for (amount,) in rows)


def open_door(db: Session, *, user: User, door: str, now: datetime | None = None) -> dict[str, Any]:
    """Opens a door for good; asked again, it is simply open. ``KeyError``: nobody lives there yet."""

    if door not in doors():
        raise KeyError(door)
    now = now or datetime.now(UTC)
    # Two taps must not pay twice, nor two doors with the same leaves.
    from app.services.journey_learning import lock_learning_credit

    lock_learning_credit(db, user)
    if door not in _open(db, user):
        price = PRICE if gold_ledger.ledger_on() else 0
        livret = db.get(GoldBalance, user.id, populate_existing=True)
        if price > (int(livret.balance) if livret else 0):
            raise NotEnough(door)
        zone, evidence = gold_ledger._pinned_zone(db, user, now)
        db.add(
            GoldLedgerEntry(
                user_id=user.id, amount=-price, entry_kind=ENTRY_SPEND, state=core.STATE_SETTLED, source_kind=SOURCE_DOOR,
                source_key=f"{_DOOR_KEY}{door}", target=None, evidence={"door": door, **evidence},
                breakdown={"amount": -price, "reason_fr": "Une porte s’ouvre"}, rule_version=core.RULE_VERSION,
                local_date=core.local_date(now, zone), week_id=core.week_id(now), created_at=now, settled_at=now,
            )
        )
        if livret is not None and price:
            livret.balance = int(livret.balance) - price
            livret.spent_total = int(livret.spent_total or 0) + price
            livret.updated_at = now
        db.flush()
    return house(db, user=user, now=now)


__all__ = ["PRICE", "NotEnough", "doors", "house", "open_door", "pay_reply", "pay_rule", "pay_word", "rule_contact"]
