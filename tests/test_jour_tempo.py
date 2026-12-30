"""«Le jour» follows the speed from Réglages: the deck, the new words and the rules of one round."""
from __future__ import annotations

from datetime import UTC, datetime, timedelta
from uuid import UUID

import pytest

from app.db.models.grammar import GrammarConcept, UserGrammarProgress
from app.db.models.progress import ReviewLog
from app.services.daily_session import PACES
from app.services.jour import practice
from app.services.jour.items import RIGHT
from app.services.jour.standing import standing
from app.services.jour.tempo import TEMPI, remembered, room_for_new, tempo_of
from tests.test_jour import RULE, _learner, _open, _progress, _word, catalog  # noqa: F401


def _at(db, pace):
    user = _learner(db)
    user.daily_pace = pace
    db.commit()
    return user


def _new(opened):
    return [rule for rule in opened["rules"] if rule["is_new"]]


def _kinds(opened):
    """The cards to turn; the words to write or say come on top of them at every speed."""

    return [card["kind"] for card in opened["words"] if "ask" not in card]


def test_every_speed_has_its_round_and_a_faster_one_is_never_smaller():
    assert set(TEMPI) == set(PACES)
    slow, middle, fast = (TEMPI[pace] for pace in ("ruhig", "normal", "schnell"))
    for key in ("deck", "due", "shaky", "new", "more_rules"):
        assert getattr(slow, key) <= getattr(middle, key) <= getattr(fast, key), key


@pytest.mark.parametrize("pace", list(PACES))
def test_new_words_follow_the_speed(catalog, pace):  # noqa: F811
    db, user = catalog, _at(catalog, pace)
    for i in range(60):
        _word(db, f"neuf{i}", f"neu {i}", rank=100 + i)
    db.commit()
    opened, _session = _open(db, user)
    assert _kinds(opened).count("new") == TEMPI[pace].new
    assert sum(card["is_new"] and card["word_id"] is not None for card in opened["words"]) <= PACES[pace].words


@pytest.mark.parametrize("pace", ["normal", "schnell"])
def test_what_is_due_comes_before_what_is_new(catalog, pace):  # noqa: F811
    db, user = catalog, _at(catalog, pace)
    for i in range(80):
        _progress(db, user, _word(db, f"dû{i}", f"fällig {i}", rank=100 + i), days_ago=9, stability=4)
    for i in range(40):
        _word(db, f"neuf{i}", f"neu {i}", rank=400 + i)
    db.commit()
    opened, _session = _open(db, user)
    assert len(_kinds(opened)) == TEMPI[pace].deck
    assert len(opened["words"]) == TEMPI[pace].deck + practice.ASKED_WORDS
    assert set(_kinds(opened)) == {"story", "due"}


def test_the_speed_is_read_anew_every_day(catalog):  # noqa: F811
    db, user = catalog, _at(catalog, "ruhig")
    for i in range(80):
        _progress(db, user, _word(db, f"dû{i}", f"fällig {i}", rank=100 + i), days_ago=9, stability=4)
    db.commit()
    now = datetime.now(UTC)
    slow = _kinds(_open(db, user, now=now)[0])
    assert slow.count("due") == TEMPI["ruhig"].due
    user.daily_pace = "schnell"
    db.commit()
    assert _kinds(_open(db, user, now=now)[0]) == slow, "today's round is already dealt"
    later = practice.open_round(db, user=user, day=2, now=now + timedelta(days=1))
    assert len(_kinds(later)) == TEMPI["schnell"].deck


@pytest.mark.parametrize(("pace", "new"), [("ruhig", 1), ("normal", 1), ("schnell", 2)])
def test_only_the_fast_speed_starts_two_rules_on_a_day(catalog, pace, new):  # noqa: F811
    db, user = catalog, _at(catalog, pace)
    opened, session = _open(db, user)
    assert len(_new(opened)) == new and opened["rules"][0]["role"] == "today"
    assert len({rule["concept_id"] for rule in opened["rules"]}) == len(opened["rules"])
    # Both begin at the bottom, and the answers to both are filed as theirs.
    assert {rule["rung"] for rule in _new(opened)} == {0}
    answers = [{"id": item["id"], "format": "choose", "answer": item["w"]} for rule in _new(opened) for item in rule["items"]]
    assert set(practice.record_answers(db, user=user, session=session, answers=answers).values()) == {RIGHT}
    db.commit()
    begun = db.query(UserGrammarProgress).filter(UserGrammarProgress.user_id == user.id, UserGrammarProgress.introduced_at.isnot(None)).all()
    assert {row.concept_id for row in begun} == {rule["concept_id"] for rule in _new(opened)}


@pytest.mark.parametrize("pace", list(PACES))
def test_a_week_never_starts_more_rules_than_the_speed_says(catalog, pace):  # noqa: F811
    db, user = catalog, _at(catalog, pace)
    now, started = datetime.now(UTC), set()
    for day in range(7):
        at = now + timedelta(days=day)
        opened = practice.open_round(db, user=user, day=day + 1, rules=[RULE] if day == 0 else [], now=at)
        session = practice.round_of(db, user=user, round_id=UUID(opened["id"]))
        practice.record_answers(db, user=user, session=session, now=at, answers=[
            {"id": item["id"], "format": "choose", "answer": item["w"]} for rule in opened["rules"] for item in rule["items"]])
        practice.finish_round(db, user=user, session=session, now=at)
        db.commit()
        started |= {rule["concept_id"] for rule in _new(opened)}
    assert len(started) == PACES[pace].rules_per_week


def test_the_phone_learns_how_long_getting_ready_takes(catalog):  # noqa: F811
    db, user = catalog, _at(catalog, "ruhig")
    seconds = []
    for pace in ("ruhig", "normal", "schnell"):
        user.daily_pace = pace
        db.commit()
        assert tempo_of(user) == TEMPI[pace]
        seconds.append(standing(db, user=user)["ready_seconds"])
    assert seconds == sorted(seconds) and 240 <= seconds[0] <= 280 and seconds[2] <= 600


def test_the_second_new_rule_of_a_day_finds_the_first_one_met(catalog, monkeypatch):  # noqa: F811
    db, user = catalog, _at(catalog, "schnell")
    second = db.query(GrammarConcept).filter(GrammarConcept.external_id == "FR2_A21_PC_ETRE").one()
    monkeypatch.setattr(practice, "_next_new_rule", lambda *_a, without, **_k: None if second.id in without else second.id)
    first, then = _new(_open(db, user)[0])
    assert (first["items"][0]["unit"], then["concept_id"]) == (RULE, second.id)
    seen = [(rule["famille"]["part"], rule["famille"]["new"], rule["famille"]["formes"][0]["met"]) for rule in (first, then)]
    assert seen == [(1, True, 0), (2, True, 1)]


# -- the dose of a day --------------------------------------------------------------


def _reviews(db, progress, *, right: int, wrong: int, first: bool = False) -> None:
    now = datetime.now(UTC)
    for i in range(right + wrong):
        db.add(ReviewLog(progress_id=progress.id, review_date=now - timedelta(hours=30 + i), rating=2 if i < right else 0, elapsed_days_exact=None if first else 3.0))
    db.flush()


def test_a_word_seen_for_the_first_time_is_no_miss_and_the_chosen_speed_is_kept(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    user.daily_pace = "schnell"
    row = _progress(db, user, _word(db, "clé", "der Schlüssel", rank=30), days_ago=3, stability=9)
    row.created_at = datetime.now(UTC) - timedelta(days=9)
    _reviews(db, row, right=36, wrong=4)
    _reviews(db, row, right=10, wrong=60, first=True)
    db.commit()
    now = datetime.now(UTC)
    assert remembered(db, user, now=now) == 0.9
    assert room_for_new(db, user, now=now) == PACES["schnell"].words
    # what was really forgotten still slows it down
    _reviews(db, row, right=0, wrong=40)
    db.commit()
    assert room_for_new(db, user, now=now) < PACES["schnell"].words


def test_an_answer_of_the_first_sight_is_told_apart_from_a_review(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    word = _word(db, "nuage", "die Wolke", rank=30, gender="m")
    opened, session = _open(db, user)
    card = next(card for card in opened["words"] if card["word_id"] == word.id)
    assert practice.record_answers(db, user=user, session=session, answers=[{"id": card["id"], "format": "type", "answer": "nuage"}]) == {card["id"]: RIGHT}
    db.commit()
    assert [log.elapsed_days_exact for log in db.query(ReviewLog)] == [None]
