"""Deleting an account, on a database that enforces its foreign keys.

The suite's shared SQLite schema enforces none, so what the real database refuses or
cascades is not seen there. These tests build the whole schema: on SQLite with the keys
switched on, and with ``DELETION_PG_URL`` on PostgreSQL as well, from the migrations
(CI: «PostgreSQL-only tests»). There are always two learners, and the second keeps every row.
"""
from __future__ import annotations

import json
import os
import re
import sqlite3
import subprocess
import sys
import uuid
import warnings
from collections.abc import Iterator
from datetime import UTC, date, datetime
from pathlib import Path
from types import SimpleNamespace
from typing import Any

import pytest
import sqlalchemy as sa
from fastapi.testclient import TestClient
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.deps import get_db, get_llm_service
from app.db.base import Base
from app.db.models.gold import GoldBalance
from app.db.models.vocabulary import VocabularyWord
from app.main import create_app
from app.services.gdpr_export import user_linked_tables

RULE = "FR2_A21_PC_AVOIR"

#: Rows that stay as a count once their learner is gone: the key to the account is cleared.
#: Everything else goes with the account. A new table is deleted unless it is named here.
KEPT_AS_A_COUNT = {
    "pilot_events": "costs and counts; PilotEventService.anonymise takes the rest out",
    "atelier_generation_events": "quality counts of the exercise generator",
    "spend_reservations": "the day's spending",
}


# -- the databases ---------------------------------------------------------------


def _sqlite() -> Iterator[sa.Engine]:
    raw = sqlite3.connect(":memory:", check_same_thread=False, isolation_level=None)
    raw.execute("PRAGMA foreign_keys = ON")
    engine = sa.create_engine("sqlite://", creator=lambda: raw, poolclass=StaticPool)
    sa.event.listen(engine, "begin", lambda conn: conn.exec_driver_sql("BEGIN"))
    user_linked_tables()  # every model is imported
    Base.metadata.create_all(engine)
    yield engine
    raw.close()


def _postgres() -> Iterator[sa.Engine]:
    base = make_url(os.environ["DELETION_PG_URL"])
    name = f"deletion_{uuid.uuid4().hex[:8]}"
    admin = sa.create_engine(base.set(database="postgres"), isolation_level="AUTOCOMMIT")
    with admin.connect() as conn:
        conn.execute(sa.text(f'CREATE DATABASE "{name}"'))
    url = base.set(database=name).render_as_string(hide_password=False)
    engine = sa.create_engine(url)
    try:
        subprocess.run(  # noqa: S603 - this interpreter running alembic on its own throwaway database
            [sys.executable, "-m", "alembic", "upgrade", "head"],
            cwd=Path(__file__).resolve().parent.parent, env={**os.environ, "DATABASE_URL": url}, check=True, capture_output=True,
        )
        yield engine
    finally:
        engine.dispose()
        with admin.connect() as conn:
            conn.execute(sa.text(f'DROP DATABASE "{name}" WITH (FORCE)'))
        admin.dispose()


@pytest.fixture(
    scope="module",
    params=[
        "sqlite",
        pytest.param("postgres", marks=pytest.mark.skipif(not os.environ.get("DELETION_PG_URL"), reason="set DELETION_PG_URL to a PostgreSQL server this test may create a database on")),
    ],
)
def engine(request) -> Iterator[sa.Engine]:
    yield from (_sqlite if request.param == "sqlite" else _postgres)()


@pytest.fixture
def house(engine, monkeypatch) -> Iterator[SimpleNamespace]:
    """The app on that database, with a model that answers without being called."""

    from app.config import settings
    from app.services.atelier import AtelierScheduler
    from app.services.jour import talk

    monkeypatch.setattr(settings, "ATELIER_GRAMMAR_CATALOG_VERSION", "v2", raising=False)
    monkeypatch.setattr(settings, "ATELIER_SPOKEN_REPLY_ENABLED", True)
    make = sessionmaker(bind=engine, expire_on_commit=False, autoflush=False)
    with make() as db:
        AtelierScheduler(db).ensure_catalog()
        if not db.scalar(sa.select(sa.func.count()).select_from(VocabularyWord)):
            db.add_all(
                VocabularyWord(
                    language="fr", word=word, normalized_word=word, german_translation=de, english_translation=de, frequency_rank=rank,
                    is_anki_card=True, direction="fr_to_de", part_of_speech="noun", example_sentence=f"Voici {word}.",
                )
                for rank, (word, de) in enumerate([("chat", "Katze"), ("pont", "Brücke"), ("pain", "Brot"), ("rue", "Straße"), ("lit", "Bett")], 1)
            )
        db.commit()
    answer = {"on": True, "fr": "Bon.", "tr": "Gut.", "better": None, "why": None, "hint": None}
    monkeypatch.setattr(talk, "_ask", lambda *_a, **_k: SimpleNamespace(content=json.dumps(answer), cost=0.008, model="m", provider="p", total_tokens=9))

    def one_session() -> Iterator[Session]:
        with make() as db:
            yield db

    app = create_app()
    app.dependency_overrides[get_db] = one_session
    app.dependency_overrides[get_llm_service] = lambda: SimpleNamespace(transcribe_audio=lambda *_a, **_k: "J'arrive demain.")
    with TestClient(app) as client:
        yield SimpleNamespace(client=client, engine=engine, session=make)


# -- a learner who has played ----------------------------------------------------


def _moves_in(house, mark: str) -> SimpleNamespace:
    client, mail = house.client, f"{mark}-{uuid.uuid4().hex[:8]}@example.com".lower()
    made = client.post("/api/v1/auth/register", json={"email": mail, "password": "Test-pass-123", "full_name": f"{mark} Nom", "native_language": "de"})
    assert made.status_code == 201, made.text
    token = client.post("/api/v1/auth/login", json={"email": mail, "password": "Test-pass-123"}).json()["access_token"]
    return SimpleNamespace(id=made.json()["id"], mark=mark, headers={"Authorization": f"Bearer {token}"})


def _plays(house, who: SimpleNamespace) -> None:
    """A day of Le jour through the API: a card, a rule, a sentence, a word said aloud, gold, a theme, the house, a report."""

    def ask(method: str, path: str, expected: int = 200, **how: Any) -> Any:
        answer = house.client.request(method, f"/api/v1{path}", headers=who.headers, **how)
        assert answer.status_code == expected, (path, answer.status_code, answer.text)
        return answer.json() if answer.content else None

    said = f"J'habite ici avec mon chat {who.mark}."
    word = {"fr": "la clé", "tr": "der Schlüssel", "line": "Odile a gardé la clé.", "line_tr": "Odile hat den Schlüssel behalten."}
    day = ask("POST", "/jour/practice", json={"day": 1, "rules": [RULE], "words": [word]})
    url, items = f"/jour/practice/{day['id']}", day["rules"][0]["items"]
    answers = [{"id": card["id"], "format": "card", "answer": "su"} for card in day["words"]]
    answers += [{"id": items[0]["id"], "format": "choose", "answer": items[0]["w"]}, {"id": items[1]["id"], "format": "choose", "answer": items[1]["traps"][0]}]
    ask("POST", f"{url}/answers", json={"answers": answers})
    assert ask("POST", f"{url}/talk", json={"talk": "marchand-2", "turn": 1, "text": said, "spoken": True})["reply"]["gold"] > 0
    ask("POST", f"{url}/listen", files={"file": ("a.webm", b"x" * 9000, "audio/webm")})
    with house.session() as db:
        balance = db.get(GoldBalance, uuid.UUID(who.id))
        balance.balance += 200
        db.commit()
    ask("POST", "/jour/doors/gus")
    ask("PUT", "/jour/neighbours", json={"name": who.mark})
    ask("PUT", "/jour/state", json={"owner": who.id, "rev": 0, "etat": {"dit": {"1": said}, "jeux": {"best": {"canal": 700}}}})
    ask("POST", "/jour/finish", json={"practice_id": day["id"], "episode": {"day": 1, "version": "A2", "sentences": [said]}})
    ask("POST", "/feedback/reports", expected=201, json={"category": "bug", "message": f"{who.mark} meldet", "route": "/jour", "context_payload": {"said": said}})


def _visits(house, who: SimpleNamespace) -> None:
    """Hears the evening's news of the other one, and raises the hat."""

    told = house.client.post("/api/v1/jour/neighbours/evening", headers=who.headers).json()["item"]
    if told and told.get("id"):
        house.client.post(f"/api/v1/jour/neighbours/news/{told['id']}/hat", headers=who.headers)


def _tables(engine) -> dict[str, sa.Table]:
    seen = sa.MetaData()
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", sa.exc.SAWarning)  # indexes on expressions
        seen.reflect(engine)
    return dict(seen.tables)


def _rows_with(engine, *needles: str) -> dict[str, list[str]]:
    """Every row of the whole database in which one of these stands, as text."""

    found: dict[str, list[str]] = {}
    with engine.connect() as conn:
        for name, table in _tables(engine).items():
            for row in conn.execute(sa.select(table)).mappings():
                text = json.dumps(dict(row), default=str, ensure_ascii=False, sort_keys=True)
                if any(needle.lower() in text.lower() for needle in needles):
                    found.setdefault(name, []).append(text)
    return {name: sorted(rows) for name, rows in found.items()}


def _names_of(who: SimpleNamespace) -> tuple[str, str, str]:
    return who.id, who.id.replace("-", ""), who.mark


def test_somebody_who_has_played_can_leave_and_the_other_keeps_everything(house) -> None:
    leaves, stays = _moves_in(house, "Partante"), _moves_in(house, "Restante")
    for who in (leaves, stays):
        _plays(house, who)
    for who in (stays, leaves, stays):
        _visits(house, who)

    theirs = _rows_with(house.engine, *_names_of(leaves))
    assert set(theirs) >= {
        "users", "user_vocabulary_progress", "user_grammar_progress", "atelier_served_items", "atelier_sessions", "atelier_gold_ledger",
        "atelier_gold_balance", "jour_states", "jour_neighbours", "jour_news", "user_feedback_reports", "pilot_events", "streak_days",
    }, "the learner has not left enough behind for this test to say anything"
    news = {json.loads(row)["id"] for row in theirs["jour_news"]}
    before = _rows_with(house.engine, *_names_of(stays))

    assert house.client.delete("/api/v1/users/me", headers=leaves.headers).status_code == 204

    assert _rows_with(house.engine, *_names_of(leaves)) == {}
    assert house.client.get("/api/v1/users/me", headers=leaves.headers).status_code == 401
    # what the other one was told about the learner who left goes with them, nothing else
    before["jour_news_reads"] = [row for row in before.get("jour_news_reads", []) if json.loads(row)["news_id"] not in news]
    after = _rows_with(house.engine, *_names_of(stays))
    assert after == {name: rows for name, rows in before.items() if rows}
    people = house.client.get("/api/v1/jour/neighbours", headers=stays.headers).json()["people"]
    assert leaves.mark not in json.dumps(people)


# -- every table that points at an account ---------------------------------------


def _owned(tables: dict[str, sa.Table]) -> set[str]:
    """Tables whose rows belong to one learner: they point at the account, or cannot be without a row that does."""

    owned = {name for name, table in tables.items() if any(key.column.table.name == "users" for key in table.foreign_keys)}
    while True:
        more = {
            name for name, table in tables.items() if name not in owned and name != "users"
            and any(key.column.table.name in owned and not key.parent.nullable for key in table.foreign_keys)
        }
        if not more:
            return owned
        owned |= more


#: How a column that means a person may be called, with or without an ending of its own.
_AN_ACCOUNT = re.compile(r"(^|_)(user|learner|player|account|owner|member)s?(_(id|uuid|ref|key)s?)?$")


def _forgotten(tables: dict[str, sa.Table]) -> list[str]:
    """Columns that may point at a learner and do not say what becomes of the row."""

    owned, wrong = _owned(tables), []
    #: «daily_journeys» → «journey»: a loose «journey_id» leads back to a learner
    things = {name.rsplit("_", 1)[-1].removesuffix("s") for name in owned}
    linked = {name for name, table in tables.items() if any(key.column.table.name == "users" for key in table.foreign_keys)}
    for name, table in tables.items():
        for key in table.foreign_keys:
            rule, target = (key.ondelete or "NO ACTION").upper(), key.column.table.name
            if target == "users" and rule != ("SET NULL" if name in KEPT_AS_A_COUNT else "CASCADE"):
                wrong.append(f"{name}.{key.parent.name}: {rule}")
            # a row that only lets go of a learner's row stays behind with what it says
            if target in owned and name not in owned:
                wrong.append(f"{name}.{key.parent.name} lets go of {target} and stays: {rule}")
            # a row that would hold a learner's row back has to go by a key of its own
            if target in owned and rule not in {"CASCADE", "SET NULL"} and name not in linked - set(KEPT_AS_A_COUNT):
                wrong.append(f"{name}.{key.parent.name} holds {target} back: {rule}")
        for column in table.columns:
            if column.foreign_keys:
                continue
            loose = name not in owned and name != "users"
            if _AN_ACCOUNT.search(column.name) or loose and (
                column.name in {"email", *(f"{thing}_id" for thing in things)}
                or ("UUID" in repr(column.type).upper() and column.name != "id")
            ):
                wrong.append(f"{name}.{column.name} may be a learner's id and has no key")
    return wrong


def test_every_key_to_an_account_says_what_becomes_of_the_row(engine) -> None:
    """A new table with a learner's rows has to say it: gone with the account, or a count that names nobody."""

    tables = _tables(engine)
    modelled = {**user_linked_tables(), **Base.metadata.tables}
    linked = {name for name, table in tables.items() if any(key.column.table.name == "users" for key in table.foreign_keys)}
    assert linked == {name for name, table in modelled.items() if any(key.column.table.name == "users" for key in table.foreign_keys)}
    wrong = _forgotten(tables)
    assert not wrong, "say what becomes of these rows when the account goes, see KEPT_AS_A_COUNT: " + "; ".join(wrong)
    assert set(KEPT_AS_A_COUNT) <= linked


@pytest.mark.parametrize(
    "column",
    [
        lambda: sa.Column("user_id", sa.Uuid, sa.ForeignKey("users.id")),
        lambda: sa.Column("by", sa.Uuid, sa.ForeignKey("users.id", ondelete="SET NULL")),
        lambda: sa.Column("session_id", sa.Uuid, sa.ForeignKey("atelier_sessions.id", ondelete="SET NULL")),
        lambda: sa.Column("session_id", sa.Uuid, sa.ForeignKey("atelier_sessions.id"), nullable=False),
        lambda: sa.Column("session_id", sa.Uuid),
        lambda: sa.Column("user_uuid", sa.String(36)),
        lambda: sa.Column("player", sa.String(36)),
        lambda: sa.Column("user_ids", sa.JSON),
        lambda: sa.Column("user_id", sa.Uuid, primary_key=True),
        lambda: sa.Column("journey_id", sa.String(36)),
        lambda: sa.Column("email", sa.String(200)),
    ],
)
def test_a_new_table_that_forgets_the_learner_is_noticed(column) -> None:
    """The rule above, on a table somebody might add tomorrow."""

    metadata = sa.MetaData()
    for table in Base.metadata.tables.values():
        table.to_metadata(metadata)
    assert not _forgotten(dict(metadata.tables))
    sa.Table("a_new_one", metadata, sa.Column("id", sa.Integer, primary_key=True), column(), sa.Column("note", sa.Text))
    assert any(entry.startswith("a_new_one.") for entry in _forgotten(dict(metadata.tables)))


def _value(column: sa.Column, mark: str) -> Any:
    kind = column.type
    if isinstance(kind, sa.Enum):
        return kind.enums[0]
    if isinstance(kind, sa.Uuid) or "UUID" in str(kind).upper():
        return uuid.uuid4()
    if isinstance(kind, sa.JSON):
        return {"text": mark}
    if isinstance(kind, sa.ARRAY):
        return []
    if isinstance(kind, sa.LargeBinary):
        return mark.encode()
    if isinstance(kind, sa.Boolean):
        return False
    if isinstance(kind, sa.Integer | sa.Numeric):
        return 1
    if isinstance(kind, sa.DateTime):
        return datetime.now(UTC)
    if isinstance(kind, sa.Date):
        return date(2027, 1, 4)
    if isinstance(kind, sa.String):
        return f"{uuid.uuid4().hex[:8]}{mark}"[: kind.length or 200]
    raise AssertionError(f"no example value for {column.table.name}.{column.name} ({kind!r}): add one here")


def _one_row_everywhere(conn: sa.Connection, account: uuid.UUID, mark: str) -> dict[str, dict[str, Any]]:
    """One row for this learner in every table that is a learner's, with the rows it needs around it."""

    tables = Base.metadata.tables
    owned, made = _owned(tables), {}

    def row(name: str) -> dict[str, Any]:
        if name in made:
            return made[name]
        table, values = tables[name], {}
        for column in table.columns:
            key = next(iter(column.foreign_keys), None)
            target = key.column.table.name if key is not None else None
            if target == "users":
                values[column.name] = account
            elif target is not None and (not column.nullable or (target in owned and target != name and target in made)):
                values[column.name] = row(target)[key.column.name]
            elif target is None and not (column.primary_key and isinstance(column.type, sa.Integer)):
                if not column.nullable or isinstance(column.type, sa.JSON):
                    values[column.name] = _value(column, mark)
        stored = conn.execute(table.insert().values(**values).returning(*table.columns)).mappings().one()
        made[name] = dict(stored)
        return made[name]

    with warnings.catch_warnings():
        warnings.simplefilter("ignore", sa.exc.SAWarning)  # two chapters may point at each other
        order = [table.name for table in Base.metadata.sorted_tables if table.name in owned]
    for name in order:
        row(name)
    return {name: made[name] for name in owned}


def _again(conn: sa.Connection, name: str, row: dict[str, Any]) -> dict[str, Any] | None:
    table = Base.metadata.tables[name]
    found = conn.execute(sa.select(table).where(*(key == row[key.name] for key in table.primary_key.columns))).mappings().first()
    return dict(found) if found is not None else None


def test_a_row_in_every_table_goes_with_its_account_and_no_other_row_does(house) -> None:
    from app.db.models.user import User
    from app.services.users import UserService

    accounts = [uuid.uuid4(), uuid.uuid4()]
    with house.engine.begin() as conn:
        for account in accounts:
            conn.execute(User.__table__.insert().values(id=account, email=f"{account.hex}@example.com", hashed_password="x", target_language="fr"))
        gone, kept = (_one_row_everywhere(conn, account, f"mark{index}") for index, account in enumerate(accounts))
        assert set(gone) >= set(user_linked_tables()) | {"conversation_messages", "daily_journey_steps", "graphic_novel_panels"}

    with house.session() as db:
        UserService(db).delete(db.get(User, accounts[0]))

    with house.engine.connect() as conn:
        left = {name: found for name, row in gone.items() if (found := _again(conn, name, row)) is not None}
        assert set(left) == set(KEPT_AS_A_COUNT)
        for name, row in left.items():
            assert row["user_id"] is None and str(accounts[0]) not in json.dumps(row, default=str), name
        for name in ("pilot_events", "atelier_generation_events"):
            assert "mark0" not in json.dumps(left[name]["payload"]), name
        assert {name: _again(conn, name, row) for name, row in kept.items()} == kept
        assert conn.scalar(sa.select(User.id).where(User.id == accounts[1])) == accounts[1]


def test_a_reason_of_one_word_does_not_stay_behind(house) -> None:
    from app.db.models.atelier import AtelierGenerationEvent
    from app.db.models.user import User
    from app.services.users import UserService

    account = uuid.uuid4()
    with house.session() as db:
        db.add(User(id=account, email=f"{account.hex}@example.com", hashed_password="x", target_language="fr"))
        db.flush()
        event = AtelierGenerationEvent(
            user_id=account, event_type="ai_critique", generator_version="1", source="llm", passed=False,
            payload={"attempt": 2, "verdicts": [{"round": "read", "passes": False, "reason": "Partante"}]},
        )
        db.add(event)
        db.commit()
        kept = event.id
        UserService(db).delete(db.get(User, account))
        db.expire_all()
        assert db.get(AtelierGenerationEvent, kept).payload == {"attempt": 2, "verdicts": [{"round": "read", "passes": False}]}
