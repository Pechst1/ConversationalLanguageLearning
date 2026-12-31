"""«Le jour»: the line to the next level, and what a day has added to it."""
from __future__ import annotations

from datetime import UTC, date, datetime, timedelta
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from app.db.models.atelier import AtelierSession
from app.services.concept_life import MISSING_FIRST_FREE_USE, MISSING_SPACED, STAGE_HELD, STAGE_NEW
from app.services.jour import practice
from app.services.jour.ligne import KEY, LEARNT, STOPS, kept, line, note, position
from app.services.jour.standing import standing
from tests.test_jour import _learner, _open, _progress, _word, catalog  # noqa: F401
from tests.test_jour_preuve import _recalled

MONDAY = date(2027, 1, 4)
NEW = {"stage": STAGE_NEW, "missing": []}
MET = {"stage": "practising", "missing": [{"code": MISSING_FIRST_FREE_USE}, {"code": MISSING_SPACED}]}
HELD = {"stage": STAGE_HELD, "missing": []}


def _plan(*, known=0, met=0, need=100, rules=(NEW,) * 10, ahead=(60, 80)):
    held = sum(rule is HELD for rule in rules)
    return {
        "band": "A2.1",
        "words": {"known": known, "on_the_way": met, "required": need},
        "rules": {"required": len(rules), "to_go": len(rules) - held, "items": list(rules)},
        "time": {"range_days": list(ahead) if ahead else None},
    }


def _day(after: int, at: float, known: int = 0, band: str = "A2.1") -> dict:
    on = (MONDAY + timedelta(days=after)).isoformat()
    return {"date": on, KEY: {"on": on, "band": band, "at": at, "known": known, "held": 0}}


def _line(plan, *days, after=0, pace="normal"):
    return line(plan, user=SimpleNamespace(daily_pace=pace), metas=list(reversed(days)), today=MONDAY + timedelta(days=after))


# -- where the learner is ----------------------------------------------------------


def test_the_line_begins_at_nothing_and_its_ninth_stop_is_exactly_what_opens_the_exam():
    assert position(_plan()) == 0
    done = _plan(known=100, rules=(HELD,) * 10)
    assert position(done) == LEARNT == STOPS - 1
    assert position(_plan(known=140, met=60, rules=(HELD,) * 10)) == LEARNT, "more than is needed is not further"
    assert position(_plan(known=99, met=1, rules=(HELD,) * 10)) < LEARNT
    assert position(_plan(known=100, rules=(HELD,) * 9 + (MET,))) < LEARNT


def test_a_word_that_was_met_is_half_a_word_and_a_rule_goes_in_steps():
    assert 0 < position(_plan(met=20)) == position(_plan(known=10))
    assert position(_plan(known=10, met=10)) > position(_plan(known=10))
    met = position(_plan(rules=(MET,) + (NEW,) * 9))
    used = {**MET, "missing": [{"code": MISSING_SPACED}]}
    assert 0 < met < position(_plan(rules=(used,) + (NEW,) * 9)) < position(_plan(rules=(HELD,) + (NEW,) * 9))


# -- where it was, and how far it still is -----------------------------------------


def test_the_day_starts_where_the_last_one_ended():
    plan = _plan(known=20)
    assert _line(plan)["from"] == 0, "the first day of all starts at the beginning"
    assert _line(plan, _day(0, 0.4), _day(1, 0.7), after=3)["from"] == 0.7
    assert _line(plan, _day(0, 0.4), _day(3, 0.9), after=3)["from"] == 0.4, "a second round of the day tells the whole day"
    assert _line(plan, {"date": "2026-12-30"}, after=3)["from"] is None, "a day from before the line says nothing"
    assert _line(plan, _day(0, 8.9, band="A1.2"), after=3)["from"] is None, "nor does another level"


def test_only_the_last_round_of_a_day_and_only_this_level_count():
    metas = [_day(2, 0.9), _day(1, 0.7), _day(1, 0.5), _day(0, 8.8, band="A1.2")]
    assert [mark["at"] for mark in kept(metas, band="A2.1")] == [0.7, 0.9]


@pytest.mark.parametrize("known", [0, 5, 30, 80])
def test_a_faster_speed_is_there_earlier_and_nobody_is_promised_less_than_the_rules_take(known):
    slow, middle, fast = (_line(_plan(known=known, need=377), pace=pace)["weeks"] for pace in ("ruhig", "normal", "schnell"))
    assert slow[0] > middle[0] >= fast[0] and slow[1] > middle[1] >= fast[1]
    assert fast[0] >= 9 and fast[1] >= 12, "60 to 80 days for the rules"
    assert _line(_plan(known=known, need=377, rules=(HELD,) * 10), pace="schnell")["weeks"][0] < 9, "the rules are done: only the words"


def test_after_a_week_the_learners_own_days_count_beside_the_speed_they_chose():
    plan = _plan(known=40, need=377, rules=(HELD,) * 10)
    chosen = _line(plan)["weeks"]
    pupil = lambda a_day, n=8: _line(plan, *[_day(i, 0.1 * i, known=40 - a_day * (n - i)) for i in range(n)], after=n)["weeks"]  # noqa: E731
    assert pupil(1)[1] > chosen[1] and pupil(5)[0] <= chosen[0] and pupil(12, 4) == chosen, "three days are too few"
    assert pupil(5)[0] > chosen[0] / 2, "one good week does not halve the way"


def test_the_next_stop_is_counted_in_days_and_never_promised_for_today():
    plan = _plan(known=40)
    at = position(plan)
    assert 1 < at < 2
    slow, quick = (_line(plan, _day(0, at - gained), _day(3, at - 0.1), after=4)["next_days"] for gained in (0.3, 0.8))
    assert 1 <= quick < slow
    assert _line(plan, _day(0, at), after=4)["next_days"] > slow, "a week without a step is told by the way as a whole"
    assert _line(_plan(known=100, rules=(HELD,) * 10))["next_days"] is None, "after the ninth only the exam is left"


def test_a_steady_learner_is_there_when_it_was_said_or_a_little_before():
    days: list[dict] = []
    promised = {}
    for after in range(60):
        plan = _plan(known=3 * after, met=10, need=300, rules=(HELD,) * 10)
        promised[after] = (position(plan), _line(plan, *days, after=after)["next_days"])
        days.append(_day(after, position(plan), known=3 * after))
    for after, (at, said) in promised.items():
        there = next((day for day, (then, _said) in promised.items() if int(then) > int(at)), None)
        if after >= 7 and there is not None:
            assert there - after <= said <= (there - after) * 1.3 + 2, (after, said, there - after)


def test_what_nobody_can_know_is_not_said():
    assert _line(_plan(need=5000), pace="ruhig")["weeks"] is None
    assert _line(_plan(ahead=None))["weeks"] is None


# -- a day in the learner's house ---------------------------------------------------


def test_a_day_keeps_where_the_line_was_and_the_next_one_starts_there(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    words = [_word(db, f"mot{i}", f"Wort {i}", rank=50 + i) for i in range(6)]
    opened, session = _open(db, user)
    before = standing(db, user=user)
    assert before["today"] is None, "nothing was answered yet"
    assert before["level"]["line"]["from"] == 0
    news = [card for card in opened["words"] if card["is_new"] and card["word_id"] in {word.id for word in words}]
    practice.record_answers(db, user=user, session=session, answers=[{"id": card["id"], "format": practice.CARD, "answer": practice.KNEW} for card in news])
    rule = next(rule for rule in opened["rules"] if rule["role"] == "today")
    practice.record_answers(db, user=user, session=session, answers=[{"id": item["id"], "format": "write", "answer": item["fr"]} for item in rule["items"]])
    db.commit()
    stand = standing(db, user=user)
    assert stand["today"]["met"] == len(news) > 0
    assert stand["level"]["line"]["at"] > 0
    today = date.fromisoformat(practice.meta_of(session)["date"])
    note(session, stand=stand, today=today)
    note(session, stand={"level": {**stand["level"], "line": {"at": 5.0}}}, today=today)
    db.commit()
    db.expire_all()
    round_ = db.get(AtelierSession, session.id)
    assert practice.meta_of(round_)[KEY]["at"] == stand["level"]["line"]["at"], "written once"
    tomorrow = standing(db, user=user, now=datetime.now(UTC) + timedelta(days=1))
    assert tomorrow["level"]["line"]["from"] == stand["level"]["line"]["at"] and tomorrow["today"] is None


def test_the_day_names_the_words_it_has_nailed_and_only_those(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    today, before = (_progress(db, user, _word(db, word, word, rank=30 + i), days_ago=0, stability=80, due_in=40) for i, word in enumerate(("clé", "nuage")))
    _recalled(db, today, 9, 5, 0)
    _recalled(db, before, 12, 9, 5)
    opened, session = _open(db, user)
    practice.record_answers(db, user=user, session=session, answers=[
        {"id": opened["rules"][0]["items"][0]["id"], "format": "choose", "answer": opened["rules"][0]["items"][0]["w"]}])
    db.commit()
    stand = standing(db, user=user)
    assert stand["words"]["nailed"] == 2
    assert [word["tr"] for word in stand["today"]["nailed"]] == ["clé"]
    assert stand["today"]["rule"]["steps"] == 3 and stand["today"]["rule"]["title"]


def test_a_word_to_write_says_on_how_many_days_it_was_right(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    row = _progress(db, user, _word(db, "clé", "der Schlüssel", rank=30, gender="f"), days_ago=5, stability=9)
    _recalled(db, row, 9, 5)
    opened, _session = _open(db, user)
    asked = [card for card in opened["words"] if "ask" in card]
    assert [card["days"] for card in asked if card["word_id"] == row.word_id] == [2]
    assert all("days" not in card for card in opened["words"] if "ask" not in card)


def test_the_server_sends_the_line_and_keeps_it_when_the_day_is_over(client: TestClient, catalog):  # noqa: F811
    from tests.test_jour import RULE, STORY, _token, vars_of

    headers = {"Authorization": f"Bearer {_token(client)}"}
    opened = client.post("/api/v1/jour/practice", headers=headers, json={"day": 1, "rules": [RULE], "words": [vars_of(word) for word in STORY]}).json()
    done = client.post("/api/v1/jour/finish", headers=headers, json={"practice_id": opened["id"]})
    assert done.status_code == 200
    assert {"at", "stops", "from", "next_days", "weeks"} == set(done.json()["level"]["line"])
    session = catalog.query(AtelierSession).filter(AtelierSession.status == practice.DONE).one()
    catalog.refresh(session)
    assert practice.meta_of(session)[KEY]["band"] == done.json()["level"]["band"]
