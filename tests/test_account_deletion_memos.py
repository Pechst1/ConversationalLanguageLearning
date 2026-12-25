"""Account deletion and the remembered verdicts (``answer_memos``).

A memo is shared by all learners. Deleting an account takes the learner's entries out of it,
and deletes it when no other learner's answer stands behind it.
"""
from __future__ import annotations

import json
from datetime import date
from uuid import uuid4

import pytest
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.verdict import Outcome
from app.db.models.answer_memo import AnswerMemo
from app.db.models.atelier import AtelierAttempt, AtelierSession
from app.db.models.daily_journey import DailyJourney, DailyJourneyStep
from app.db.models.placement import PlacementSession
from app.db.models.user import User
from app.db.models.verdict_appeal import VerdictAppeal
from app.services import answer_memo, judge
from app.services.users import UserService
from tests.test_account_artwork_cleanup import _user, deletable  # noqa: F401 - fixture


@pytest.fixture(autouse=True)
def _no_queue(monkeypatch):
    monkeypatch.setattr(answer_memo, "dispatcher", lambda _memo_id: None)


def _placement(db, user) -> PlacementSession:
    row = PlacementSession(id=uuid4(), user_id=user.id)
    db.add(row)
    db.commit()
    return row


def _attempt(db, user) -> AtelierAttempt:
    session = AtelierSession(id=uuid4(), user_id=user.id, selected_concept_ids=[])
    db.add(session)
    db.flush()
    row = AtelierAttempt(
        id=uuid4(), user_id=user.id, atelier_session_id=session.id, round="sentence", mode="sentence", exercise_id="x"
    )
    db.add(row)
    db.commit()
    return row


def _step(db, user) -> DailyJourneyStep:
    journey = DailyJourney(id=uuid4(), user_id=user.id, local_date=date(2026, 12, 25))
    db.add(journey)
    db.flush()
    row = DailyJourneyStep(id=uuid4(), journey_id=journey.id, ordinal=0, kind="recall")
    db.add(row)
    db.commit()
    return row


def _memo(db, surface: str, answer: str, *, built_from: tuple[str, str] | None = None, **extra) -> AnswerMemo:
    backing = {"subject_type": built_from[0], "subject_id": built_from[1], **extra} if built_from else None
    memo = answer_memo.remember(
        db,
        task=judge.Task(surface, item=f"item-{surface}"),
        answer=answer,
        outcome=Outcome.RIGHT,
        payload={"answer": answer, **extra},
        backing=backing,
    )
    memo.state = "confirmed"
    db.commit()
    return memo


def _everything(db) -> str:
    """Every memo as text: what an operator could still read."""

    columns = AnswerMemo.__table__.columns
    return json.dumps([[str(value) for value in row] for row in db.execute(select(*columns))], ensure_ascii=False)


def _delete(db, user) -> None:
    UserService(db).delete(user)
    db.expire_all()


def test_a_verdict_only_the_deleted_learner_stood_behind_goes_with_the_account(deletable) -> None:  # noqa: F811
    db = deletable
    user = _user(db)
    user_id = str(user.id)
    turn, attempt, step = f"{_placement(db, user).id}:2", str(_attempt(db, user).id), str(_step(db, user).id)
    _memo(db, "placement", "Je m’appelle Dominique", built_from=("placement_turn", turn))
    _memo(db, "forge", "Je finis tôt", built_from=("forge_attempt", attempt))
    _memo(db, "recall", "le paquet", built_from=("journey_step", step))

    _delete(db, user)

    assert db.scalars(select(User.id)).first() is None
    assert db.scalars(select(AnswerMemo)).all() == []
    assert user_id not in _everything(db)


def test_a_verdict_other_learners_share_stays_without_the_deleted_one(deletable) -> None:  # noqa: F811
    db = deletable
    leaver, other = _user(db), _user(db)
    leaver_id, other_id = str(leaver.id), str(other.id)
    turn = f"{_placement(db, leaver).id}:0"
    other_turn = f"{_placement(db, other).id}:0"
    memo = _memo(db, "placement", "Un café, merci", built_from=("placement_turn", turn))
    for subject, who in ((f"{turn}1", leaver), (other_turn, other)):
        answer_memo.note_use(db, memo.id, subject_type="placement_turn", subject_id=subject, user_id=who.id)
    db.commit()

    _delete(db, leaver)

    kept = db.scalars(select(AnswerMemo)).one()
    assert kept.backing == []
    assert [(row["user_id"], row["subject_id"]) for row in kept.settled] == [(other_id, other_turn)]
    assert kept.hits == 2
    text = _everything(db)
    assert leaver_id not in text and turn.split(":")[0] not in text
    # It still settles the same answer for the others, without a model call.
    task = judge.Task("placement", item="item-placement")
    assert judge.consult(task, "Un café, merci", memos=answer_memo.Memos(db)) is not None


def test_another_learners_verdicts_are_left_exactly_as_they_were(deletable) -> None:  # noqa: F811
    db = deletable
    leaver, other = _user(db), _user(db)
    _attempt(db, leaver)
    memo = _memo(db, "forge", "Je finis tôt", built_from=("forge_attempt", str(_attempt(db, other).id)))
    answer_memo.note_use(db, memo.id, subject_type="forge_attempt", subject_id=uuid4(), user_id=other.id, gold_key="g")
    _memo(db, "recall", "le colis")  # nobody named: nothing to take out
    db.commit()
    before = _everything(db)

    _delete(db, leaver)

    assert _everything(db) == before


def test_the_ids_of_an_appeal_and_of_the_operator_who_revoked_go_too(deletable) -> None:  # noqa: F811
    db = deletable
    leaver, other = _user(db), _user(db)
    appeal = VerdictAppeal(
        id=uuid4(), user_id=leaver.id, surface="recall", subject_type="journey_step", subject_id="s", state="upheld"
    )
    db.add(appeal)
    db.commit()
    appeal_id, leaver_id = str(appeal.id), str(leaver.id)
    memo = _memo(
        db, "recall", "le paquet", built_from=("journey_step", str(_step(db, leaver).id)), appeal=appeal_id
    )
    memo.confirmation = {"status": "appeal_upheld", "appeal": appeal_id}
    answer_memo.note_use(db, memo.id, subject_type="journey_step", subject_id=_step(db, other).id, user_id=other.id)
    revoked = _memo(db, "forge", "deux", built_from=("forge_attempt", str(_attempt(db, other).id)))
    answer_memo.revoke(db, revoked.id, reason=f"revoked by {leaver_id}")
    db.commit()

    _delete(db, leaver)

    text = _everything(db)
    assert appeal_id not in text and leaver_id not in text
    kept = {row.surface: row for row in db.scalars(select(AnswerMemo))}
    assert kept["recall"].confirmation == {"status": "appeal_upheld"}
    assert (kept["forge"].state, kept["forge"].revoked_reason) == ("revoked", "revoked")


def test_the_account_stays_when_the_verdicts_cannot_be_cleaned(deletable, monkeypatch) -> None:  # noqa: F811
    db = deletable
    user = _user(db)
    user_id = user.id

    def broken(*_args, **_kwargs):
        raise RuntimeError("database gone")

    monkeypatch.setattr(answer_memo, "forget", broken)
    with pytest.raises(RuntimeError):
        UserService(db).delete(user)
    db.rollback()

    assert db.get(User, user_id) is not None


def test_a_note_written_from_an_old_copy_does_not_bring_the_learner_back(deletable) -> None:  # noqa: F811
    """Another learner's answer was read before the deletion and is written after it."""

    db = deletable
    leaver, other = _user(db), _user(db)
    leaver_id, other_id = str(leaver.id), other.id
    memo = _memo(db, "forge", "Je finis tôt", built_from=("forge_attempt", str(_attempt(db, other).id)))
    answer_memo.note_use(db, memo.id, subject_type="forge_attempt", subject_id=uuid4(), user_id=leaver.id)
    db.commit()

    with Session(bind=db.get_bind(), expire_on_commit=False) as late:
        old_copy = late.get(AnswerMemo, memo.id)
        assert leaver_id in str(old_copy.settled)
        late.commit()
        _delete(db, leaver)
        answer_memo.note_use(late, old_copy.id, subject_type="forge_attempt", subject_id="new", user_id=other_id)
        late.commit()

    db.expire_all()
    assert [row["subject_id"] for row in db.scalars(select(AnswerMemo)).one().settled] == ["new"]
    assert leaver_id not in _everything(db)
