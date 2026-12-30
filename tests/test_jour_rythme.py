"""«Le jour»: the rule of an episode is practised on its day whatever it is, and comes back in a rhythm of its own."""
from __future__ import annotations

import json
import re
from datetime import UTC, date, datetime, timedelta
from pathlib import Path
from uuid import UUID

import pytest

from app.db.models.grammar import GrammarConcept, UserGrammarProgress
from app.services.jour import practice, saison
from app.services.jour.items import FORMATS, RIGHT, WRONG
from app.services.jour.rythme import OPENS, STORY, Rappel, episode_of, rappels
from app.services.jour.tempo import TEMPI
from tests.test_jour import _learner, catalog  # noqa: F401

SCRIPTS = Path(__file__).resolve().parents[1] / "web-frontend/components/jour/script"
MONDAY = date(2027, 1, 4)
#: The first rule of episode 6: of the next half level, and nothing under it was met.
AHEAD = "FR2_A22_RELATIVE_QUI_QUE"


def _round(day: int, on: date, *rules: tuple, story: int | None = None) -> dict:
    """What a round keeps: each rule with its answers, ``(concept, "right", "wrong" …)``; none: it was not asked."""

    out, answers = [], {}
    for concept, *results in rules:
        items = [{"id": f"{day}:{concept}:{i}"} for i in range(max(2, len(results)))]
        answers |= {item["id"]: {"result": result} for item, result in zip(items, results, strict=False)}
        out.append({"concept_id": concept, "items": items, **({STORY: True} if concept == story else {})})
    return {"day": day, "date": on.isoformat(), "rules": out, "answers": answers}


def _on(days: int) -> date:
    return MONDAY + timedelta(days=days)


def _due(rounds, day, after) -> list[tuple[int, bool, bool]]:
    return [(r.concept_id, r.opens, r.write) for r in rappels(rounds, day=day, today=_on(after))]


# -- when ------------------------------------------------------------------------


def test_the_rule_of_an_episode_opens_the_next_day_and_comes_back_after_a_week_and_after_two():
    first = _round(1, _on(0), (7, RIGHT, RIGHT), story=7)
    assert _due([first], 1, 0) == [], "not on the same day"
    assert _due([first], 2, 1) == _due([first], 501, 3) == [(7, True, True)], "the next day played, whenever that is"
    second = _round(2, _on(1), (7, RIGHT), (8, RIGHT), story=8)
    assert _due([second, first], 3, 2) == [(8, True, True)], "only the last one opens"
    assert _due([_round(501, _on(6), (8, RIGHT)), second, first], 6, 7) == [(7, False, True)]
    week = _round(206, _on(7), (7, RIGHT))
    assert _due([week, first], 207, 8) == []
    assert _due([week, first], 502, 14) == [(7, False, True)]
    assert _due([_round(502, _on(14), (7, RIGHT)), week, first], 503, 40) == [], "from then on it is one of the others"


def test_at_the_end_of_the_week_the_rules_of_the_week_are_mixed():
    days = [_round(n, _on(n - 1), (n, RIGHT), *([(n - 1, RIGHT)] if n > 1 else []), story=n) for n in range(1, 5)]
    assert _due(days, 5, 4) == [(4, True, True), (1, False, False), (2, False, False), (3, False, False)]
    assert _due(days, 503, 4) == [(4, True, True)], "a free day is no end of a week"
    assert _due(days, 210, 6) == [(4, True, True)], "nor do they belong to the next one"
    english = [{**r, "day": r["day"] + 20} for r in days]
    assert _due(english, 25, 4) == _due(days, 5, 4), "the other text of the episodes is numbered on its own"


def test_the_rules_of_the_week_go_before_those_that_can_wait():
    before = [_round(5, _on(-3), (5, RIGHT), story=5), _round(501, _on(-2), (5, RIGHT))]
    days = [_round(205 + n, _on(n - 1), (n + 5, RIGHT), *([(n + 4, RIGHT)] if n > 1 else []), story=n + 5) for n in range(1, 5)]
    due = [concept for concept, *_ in _due([*before, *days], 210, 4)]
    assert due == [9, 6, 7, 8, 5], "that day comes once; what has waited a week is there tomorrow too"


def test_an_episode_over_two_days_or_played_again_starts_the_rhythm_on_its_last_day():
    split = [_round(206, _on(0), (7, RIGHT), story=7), _round(206, _on(1), (7, RIGHT, RIGHT, RIGHT), story=7)]
    assert _due(split, 207, 2) == [(7, True, True)]
    since = [*split, _round(207, _on(2), (7, RIGHT)), _round(501, _on(8), (7, RIGHT)), _round(502, _on(15), (7, RIGHT))]
    assert _due(since, 503, 16) == []
    again = [*since, _round(206, _on(20), (7, RIGHT), story=7)]
    assert _due(again, 504, 21) == [(7, True, True)]
    assert _due([*again, _round(504, _on(21), (7, RIGHT))], 505, 27) == [(7, False, True)]


def test_a_miss_brings_a_rule_back_the_next_time():
    first = _round(1, _on(0), (7, RIGHT, WRONG), story=7)
    again = _round(2, _on(1), (7, RIGHT, WRONG), (8, RIGHT), story=8)
    assert _due([again, first], 3, 2) == [(8, True, True), (7, False, False)]
    assert _due([_round(3, _on(2), (7, RIGHT)), again, first], 4, 3) == [(8, True, True)]


def test_a_free_day_brings_back_the_rules_of_the_week_behind_it_the_missed_ones_first():
    week = [_round(n + 1, _on(n), (n + 1, "wrong" if n == 2 else "right"), story=n + 1) for n in range(5)]
    assert [r.concept_id for r in rappels(week, day=501, today=_on(5), review=True)] == [3, 1, 2, 4, 5]
    # a rule from the week before that is due as well stands behind them
    second = [_round(n + 1, _on(n + 2), (n + 1, "right"), story=n + 1) for n in range(5, 10)]
    due = [r.concept_id for r in rappels([*week, *second], day=503, today=_on(12), review=True)]
    assert due[:5] == [6, 7, 8, 9, 10] and set(due[5:]) == {1, 2, 3, 4, 5}
    assert not any(r.opens for r in rappels(week, day=501, today=_on(5), review=True))
    # on the second free day those that were right the day before stand behind the others
    first = _round(501, _on(5), (3, "wrong"), (1, "right"), (2, "right"))
    assert [r.concept_id for r in rappels([*week, first], day=502, today=_on(6), review=True)] == [3, 4, 5, 1, 2]
    # an ordinary day has the rhythm it always had
    assert [r.concept_id for r in rappels(week, day=501, today=_on(5)) if r.opens] == [5]


def test_whoever_was_away_is_asked_once_for_everything_missed():
    first = _round(1, _on(0), (7, RIGHT), story=7)
    second = _round(2, _on(1), (7, RIGHT), story=None)
    assert _due([second, first], 3, 30) == [(7, False, True)]
    back = _round(3, _on(30), (7, RIGHT))
    assert _due([back, second, first], 4, 31) == []


def test_only_what_was_answered_counts_and_only_an_episode_teaches():
    looked_at = _round(1, _on(0), (7,), story=7)
    assert _due([looked_at], 2, 1) == []
    assert _due([_round(901, _on(0), (7, RIGHT, RIGHT))], 2, 1) == [], "a journey's rule has no rhythm"
    assert _due([{"day": 1, "date": None}, {}], 2, 1) == []


def test_every_text_knows_its_episode():
    seen = {}
    for path in SCRIPTS.glob("day*.ts"):
        for n, voix in re.findall(r"^\s*n: (\d+),(?: voix: (\d+))?", path.read_text(encoding="utf-8"), re.MULTILINE):
            seen[int(voix or n)] = int(n)
    assert len(seen) >= 20
    # written, and not recorded yet (``ATTENTE`` in ``livre.ts``): the server does not know these, so no learner gets one with gaps
    waiting = re.search(r"^export const ATTENTE\b.*?= (\{.*\});$", (SCRIPTS / "livre.ts").read_text(encoding="utf-8"), re.MULTILINE).group(1)
    waits = {int(n) + (300 if b1 else 200) for n, b1 in re.findall(r"\bday(\d+)(b?)\b", waiting)}
    assert waits <= set(seen)
    assert {number: episode_of(number) for number in seen} == {number: None if number in waits else n for number, n in seen.items()}
    journeys = [int(v) for name in ("gus", "marin") for v in re.findall(r"voix: (\d+)", (SCRIPTS / f"{name}.ts").read_text(encoding="utf-8"))]
    assert journeys and not any(episode_of(number) for number in [*journeys, 501, 901])


# -- a learner -------------------------------------------------------------------


def _play(db, user, *, day, rules, now, wrong=False):
    opened = practice.open_round(db, user=user, day=day, rules=rules, now=now)
    session = practice.round_of(db, user=user, round_id=UUID(opened["id"]))
    results = practice.record_answers(db, user=user, session=session, now=now, answers=[
        {"id": item["id"], "format": "tiles", "answer": "non" if wrong is True or wrong == rule["concept_id"] else item["fr"]} for rule in opened["rules"] for item in rule["items"]])
    practice.finish_round(db, user=user, session=session, now=now)
    db.commit()
    return opened, results


def _id(db, external_id) -> int:
    return int(db.query(GrammarConcept).filter(GrammarConcept.external_id == external_id).one().id)


def _seats(opened) -> dict[int, tuple]:
    return {rule["concept_id"]: (rule["role"], len(rule["items"]), bool(rule.get(OPENS))) for rule in opened["rules"]}


@pytest.mark.parametrize("pace", list(TEMPI))
def test_the_rule_of_an_episode_is_always_there_and_comes_back(catalog, pace):  # noqa: F811
    db, user = catalog, _learner(catalog)
    user.daily_pace = pace
    db.commit()
    now, rule = datetime.now(UTC), _id(db, AHEAD)
    assert not practice._next_step(db, user)(db.get(GrammarConcept, rule)), "it is not this learner's next step"
    seats = {}
    for after, day in enumerate((206, 501, 502, 503, 504, 505, 506, 507, 508)):
        opened, _results = _play(db, user, day=day, rules=[AHEAD, "FR2_A12_PLACE_PREPOSITIONS"] if day == 206 else [], now=now + timedelta(days=after))
        seats[after] = _seats(opened).get(rule)
        assert len(opened["rules"]) <= 2 + TEMPI[pace].more_rules
    assert seats[0] == ("today", practice.RULE_ITEMS, False)
    assert seats[1] == ("due", practice.OPENING_ITEMS, True)
    assert seats[7] == ("due", practice.REVIEW_ITEMS, False)


def test_a_week_of_episodes_is_a_week_of_their_rules_however_quiet_the_speed(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    user.daily_pace = "ruhig"
    db.commit()
    now = datetime.now(UTC)
    rules = ["FR2_A21_PC_ETRE", "FR2_A22_IMPARFAIT", "FR2_A21_PC_NEGATION", "FR2_A22_IMP_VS_PC", "FR2_A21_COMPARATIVE"]
    for i, name in enumerate(rules):
        opened, _results = _play(db, user, day=i + 1, rules=[name], now=now + timedelta(days=i))
        today = [rule["concept_id"] for rule in opened["rules"] if rule["role"] == "today"]
        assert today == [_id(db, name)]
        assert [rule["concept_id"] for rule in opened["rules"] if rule.get(OPENS)] == ([_id(db, rules[i - 1])] if i else [])


@pytest.mark.parametrize("wrong", [False, True])
def test_the_last_sentence_of_a_rule_that_comes_back_is_written_once_one_was_put_together(catalog, wrong):  # noqa: F811
    db, user = catalog, _learner(catalog)
    now, rule = datetime.now(UTC), _id(db, AHEAD)
    _play(db, user, day=206, rules=[AHEAD], now=now, wrong=wrong)
    opened, _results = _play(db, user, day=501, rules=[], now=now + timedelta(days=1))
    assert next(r for r in opened["rules"] if r["concept_id"] == rule)["write"] is not wrong


def test_no_more_is_written_than_the_speed_has_and_the_opening_sentence(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    user.daily_pace = "normal"
    db.commit()
    now = datetime.now(UTC)
    for i, name in enumerate(["FR2_A21_PC_ETRE", "FR2_A22_IMPARFAIT", "FR2_A21_PC_NEGATION", "FR2_A21_COMPARATIVE"]):
        _play(db, user, day=i + 1, rules=[name], now=now + timedelta(days=i))
    opened, _results = _play(db, user, day=501, rules=[], now=now + timedelta(days=11))
    assert [bool(r.get(OPENS)) for r in opened["rules"]].count(True) == 1
    assert len(opened["rules"]) == 5 and sum(r["write"] for r in opened["rules"]) == 1 + TEMPI["normal"].written


def test_a_free_day_practises_a_rule_beside_the_one_from_the_time_before(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    now = datetime.now(UTC)
    for i, name in enumerate(["FR2_A21_PC_ETRE", "FR2_A22_IMPARFAIT", "FR2_A21_PC_NEGATION", "FR2_A22_IMP_VS_PC", "FR2_A21_COMPARATIVE"]):
        _play(db, user, day=i + 1, rules=[name], now=now + timedelta(days=i))
    opened, _results = _play(db, user, day=501, rules=[], now=now + timedelta(days=5))
    assert [rule["role"] for rule in opened["rules"]].count("today") == 1
    assert sum(len(rule["items"]) for rule in opened["rules"]) >= practice.OPENING_ITEMS + practice.RULE_ITEMS


@pytest.mark.parametrize("pace", list(TEMPI))
def test_a_round_of_review_has_the_week_in_it_and_nothing_new(catalog, pace):  # noqa: F811
    db, user = catalog, _learner(catalog)
    user.daily_pace = pace
    db.commit()
    now = datetime.now(UTC)
    names = ["FR2_A21_PC_ETRE", "FR2_A22_IMPARFAIT", "FR2_A21_PC_NEGATION", "FR2_A22_IMP_VS_PC", "FR2_A21_COMPARATIVE"]
    for i, name in enumerate(names):
        _play(db, user, day=i + 1, rules=[name], now=now + timedelta(days=i), wrong=_id(db, names[4]))
    saturday = now + timedelta(days=5)
    opened = practice.open_round(db, user=user, day=501, now=saturday, review=True)
    asked = [rule["concept_id"] for rule in opened["rules"]]
    assert asked[0] == _id(db, names[4]), "what went wrong comes first"
    assert len(asked) == min(practice.REVIEW_RULES, 2 + TEMPI[pace].more_rules)
    assert set(asked) <= {_id(db, name) for name in names}
    assert {rule["role"] for rule in opened["rules"]} == {"due"} and not any(rule["is_new"] or rule.get(OPENS) for rule in opened["rules"])
    assert all(len(rule["items"]) == practice.OPENING_ITEMS for rule in opened["rules"])
    assert not [card for card in opened["words"] if card["is_new"]]
    assert practice.open_round(db, user=user, day=501, now=saturday, review=True)["id"] == opened["id"]


def test_whoever_has_met_no_rule_yet_practises_as_on_any_day(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    opened = practice.open_round(db, user=user, day=501, review=True)
    assert opened["rules"] and opened["rules"][0]["role"] == "today"


def test_a_rule_that_is_held_makes_room(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    now, rule = datetime.now(UTC), _id(db, AHEAD)
    _play(db, user, day=206, rules=[AHEAD], now=now)
    row = db.query(UserGrammarProgress).filter_by(user_id=user.id, concept_id=rule).one()
    row.held_at = row.free_use_first_at = row.spaced_success_at = now
    db.commit()
    opened = practice.open_round(db, user=user, day=207, rules=["FR2_A22_IMPARFAIT"], now=now + timedelta(days=1))
    assert not any(r.get(OPENS) for r in opened["rules"])
    held = [Rappel(rule, MONDAY, opens=True)]
    assert practice._coming_back(db, held, begun={rule: row}, without=None) == []


# -- the episode's own sentences --------------------------------------------------


LESSON = {
    "unit": AHEAD,
    "card": {lang: {"fr": "Le feu *qui* a tout pris.", "tr": lang, "rule": lang, "wrong": "x", "right": "y"} for lang in ("de", "en")},
    "items": [
        {"id": f"p11:{i}", "format": fmt, "a": "C’est le feu", "w": "qui", "b": f"a pris l’étage {i}.", "fr": f"C’est le feu qui a pris l’étage {i}.",
         "traps": ["que", "où"], "spare": ["que", "où"], "wrong": f"C’est le feu que a pris l’étage {i}.", "lie": fmt == "judge", "fill": ["qui"],
         "accept": [f"C’est le feu qui a pris l’étage {i}."], "strict": False, "verb": None, "de": f"Das Feuer {i}", "en": f"The fire {i}"}
        for i, fmt in enumerate(["judge", "judge", "choose", "tiles", "write"])
    ],
}


def test_an_episode_brings_its_own_sentences_and_they_count_like_the_others(catalog, monkeypatch):  # noqa: F811
    db, user = catalog, _learner(catalog)
    monkeypatch.setattr(practice, "lesson", lambda number: LESSON if number == 211 else None)
    now, rule = datetime.now(UTC), _id(db, AHEAD)
    opened = practice.open_round(db, user=user, day=211, rules=[AHEAD], now=now)
    first = opened["rules"][0]
    assert first["concept_id"] == rule and first["card"]["fr"] == "Le feu *qui* a tout pris."
    assert [item["format"] for item in first["items"]] == ["judge", "judge", "choose", "tiles", "write"]
    assert first["items"][0]["tr"] == "Das Feuer 0" and set(first["items"][0]) >= {"unit", "concept_id", "help"} and "de" not in first["items"][0]
    session = practice.round_of(db, user=user, round_id=UUID(opened["id"]))
    given = {"judge": "broken", "choose": "qui"}
    results = practice.record_answers(db, user=user, session=session, now=now, answers=[
        {"id": item["id"], "format": item["format"], "answer": given.get(item["format"], item["fr"])} for item in first["items"]])
    assert set(results.values()) == {RIGHT} and set(FORMATS) >= {item["format"] for item in first["items"]}
    practice.finish_round(db, user=user, session=session, now=now)
    row = db.query(UserGrammarProgress).filter_by(user_id=user.id, concept_id=rule).one()
    assert row.introduced_at is not None and row.free_use_first_at is not None
    row.held_at = row.spaced_success_at = now
    db.commit()
    after = practice.open_round(db, user=user, day=211, rules=[AHEAD], now=now + timedelta(days=20))
    assert after["rules"][0]["items"][0]["id"] == "p11:0", "the scene turns on it, for whoever holds it too"


def test_the_sentences_are_read_from_the_episode(monkeypatch, tmp_path):
    told = json.loads(saison.script(6, "A2").read_text(encoding="utf-8"))
    told["day"]["learn"]["lecon"] = LESSON
    (tmp_path / "saison").mkdir()
    (tmp_path / "saison" / "06-A2.json").write_text(json.dumps(told), encoding="utf-8")
    monkeypatch.setattr(saison, "ROOT", tmp_path)
    assert saison.lesson.__wrapped__(told["day"]["voix"]) == json.loads(json.dumps(LESSON))


def test_an_episode_without_its_own_sentences_says_so():
    assert saison.lesson(1) is saison.lesson(501) is saison.lesson(206) is None
