"""«Le jour», the learning half: the round is the learner's own, answers feed the app's own
schedules, nothing counts twice, and the overview says what the level says."""
from __future__ import annotations

from datetime import UTC, datetime, timedelta
from uuid import UUID

import pytest
from fastapi.testclient import TestClient

from app.core.forge import Rung
from app.db.models.atelier import AtelierSession
from app.db.models.grammar import GrammarConcept, UserGrammarProgress
from app.db.models.progress import ReviewLog, UserVocabularyProgress
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.services.atelier import AtelierScheduler
from app.services.jour import practice
from app.services.jour.items import OPEN, RIGHT, WRONG, grade, meaning
from app.services.jour.standing import standing
from tests.test_atelier import _token, _user

RULE = "FR2_A21_PC_AVOIR"
STORY = [
    practice.StoryWord(fr="la clé", tr="der Schlüssel", line="Odile a gardé la clé.", line_tr="Odile hat den Schlüssel behalten."),
    practice.StoryWord(fr="couper", tr="abschneiden", line="Qui a coupé la page ?", line_tr="Wer hat die Seite abgeschnitten?", form="coupé"),
    practice.StoryWord(fr="le truc-machin", tr="das Dingsda", line="C’est un truc-machin.", line_tr="Das ist ein Dingsda."),
]


@pytest.fixture
def catalog(monkeypatch, db_session):
    from app.config import settings

    monkeypatch.setattr(settings, "ATELIER_GRAMMAR_CATALOG_VERSION", "v2", raising=False)
    AtelierScheduler(db_session).ensure_catalog()
    return db_session


def _word(db, word: str, de: str, *, rank: int, gender: str | None = None, example: str | None = None) -> VocabularyWord:
    row = VocabularyWord(
        language="fr", word=word, normalized_word=word, german_translation=de, english_translation=f"en {de}",
        gender=gender, part_of_speech="noun" if gender else None, example_sentence=example, frequency_rank=rank,
        is_anki_card=True, direction="fr_to_de",
    )
    db.add(row)
    db.flush()
    return row


def _progress(db, user, word, *, days_ago: float, stability: float, reps: int = 4, due_in: float = 0.0):
    now = datetime.now(UTC)
    row = UserVocabularyProgress(
        user_id=user.id, word_id=word.id, scheduler="fsrs", state="review", phase="review", reps=reps,
        stability=stability, difficulty=5.0, last_review_date=now - timedelta(days=days_ago),
        due_at=now + timedelta(days=due_in), next_review_date=now + timedelta(days=due_in),
    )
    db.add(row)
    db.flush()
    return row


def _learner(db) -> User:
    user = _user(db)
    user.native_language = "de"
    db.commit()
    return user


def _open(db, user, **kwargs):
    opened = practice.open_round(db, user=user, day=1, rules=[RULE], words=STORY, **kwargs)
    db.commit()
    return opened, practice.round_of(db, user=user, round_id=UUID(opened["id"]))


def test_the_round_is_the_learners_due_words_the_story_and_the_days_rule(catalog):
    db, user = catalog, _learner(catalog)
    key = _word(db, "clé", "der Schlüssel", rank=10, gender="f")
    due = [_word(db, f"dû{i}", f"fällig {i}", rank=100 + i, gender="m", example=f"Voici le dû{i}.") for i in range(3)]
    for word in due:
        _progress(db, user, word, days_ago=9, stability=4)
    opened, _session = _open(db, user)

    by_id = {card["id"]: card for card in opened["words"]}
    assert by_id[f"w:{key.id}"]["kind"] == "story" and by_id[f"w:{key.id}"]["is_new"]
    assert {f"w:{word.id}" for word in due} <= set(by_id)
    first = by_id[f"w:{due[0].id}"]
    assert first["line"] == {"a": "Voici le", "b": ".", "w": "dû0", "accept": ["dû0"], "tr": ""} and first["gender"] == "m"
    # A story word the catalogue does not know is practised, never scheduled.
    unknown = next(card for card in opened["words"] if card["fr"] == "le truc-machin")
    assert unknown["word_id"] is None and unknown["line"]["w"] == "truc-machin"

    rule = opened["rules"][0]
    concept = db.query(GrammarConcept).filter(GrammarConcept.external_id == RULE).one()
    assert rule["concept_id"] == concept.id and rule["role"] == "today" and rule["is_new"] and rule["rung"] == 0
    assert len(rule["items"]) == practice.RULE_ITEMS and rule["card"]["rule"].startswith("Für eine abgeschlossene")
    for item in rule["items"]:
        assert item["tr"] and item["traps"] and item["fr"].endswith((".", "?", "!"))
        assert grade(item, "choose", item["w"]) == grade(item, "tiles", item["fr"]) == grade(item, "fix", item["fr"]) == RIGHT
        assert all(grade(item, "choose", trap) == WRONG for trap in item["traps"])


def test_opening_again_returns_the_same_round_and_tomorrow_a_new_one(catalog):
    db, user = catalog, _learner(catalog)
    opened, session = _open(db, user)
    item = opened["rules"][0]["items"][0]
    practice.record_answers(db, user=user, session=session, answers=[{"id": item["id"], "format": "choose", "answer": item["w"]}])
    db.commit()
    again, _ = _open(db, user)
    assert again["id"] == opened["id"] and again["answers"] == {item["id"]: RIGHT}
    later, _ = _open(db, user, now=datetime.now(UTC) + timedelta(days=1, hours=1))
    assert later["id"] != opened["id"] and later["answers"] == {}
    # No sentence twice within the week.
    assert not {i["fr"] for i in later["rules"][0]["items"]} & {i["fr"] for i in opened["rules"][0]["items"]}


def test_a_word_answer_moves_its_schedule_once_and_a_miss_is_a_miss(catalog):
    db, user = catalog, _learner(catalog)
    right, wrong, blank = (_word(db, w, d, rank=r, gender="f") for w, d, r in
                           [("table", "der Tisch", 200), ("fleur", "die Blume", 201), ("rue", "die Straße", 202)])
    for word in (right, wrong, blank):
        _progress(db, user, word, days_ago=9, stability=4)
    db.commit()
    _opened, session = _open(db, user)
    results = practice.record_answers(db, user=user, session=session, answers=[
        {"id": f"w:{right.id}", "format": "type", "answer": "La table", "ms": 2100},
        {"id": f"w:{wrong.id}", "format": "type", "answer": "le fleur"},
        {"id": f"w:{blank.id}", "format": "type", "answer": ""},
        {"id": f"w:{wrong.id}", "format": "type", "answer": "la fleur"},
        {"id": "w:999999", "format": "type", "answer": "x"},
    ])
    assert results == {f"w:{right.id}": RIGHT, f"w:{wrong.id}": WRONG, f"w:{blank.id}": WRONG}
    rows = {row.word_id: row for row in db.query(UserVocabularyProgress).filter(UserVocabularyProgress.user_id == user.id)}
    assert rows[right.id].reps == 5 and rows[right.id].stability > 4
    assert rows[wrong.id].lapses == 1 and rows[blank.id].lapses == 1
    logs = db.query(ReviewLog).join(UserVocabularyProgress, ReviewLog.progress_id == UserVocabularyProgress.id).filter(
        UserVocabularyProgress.user_id == user.id)
    assert logs.count() == 3
    # The same request again (a lost reply) changes nothing.
    again = practice.record_answers(db, user=user, session=session, answers=[{"id": f"w:{right.id}", "format": "type", "answer": "non"}])
    assert again == {f"w:{right.id}": RIGHT} and logs.count() == 3


def test_a_story_word_is_scheduled_with_the_line_it_was_met_in(catalog):
    db, user = catalog, _learner(catalog)
    cut = _word(db, "couper", "schneiden", rank=20)
    opened, session = _open(db, user)
    card = next(card for card in opened["words"] if card["word_id"] == cut.id)
    assert card["line"]["w"] == "coupé" and card["line"]["a"] == "Qui a"
    # In its line it is answered with the form the line needs, as the server grades it later too.
    assert practice.record_answers(db, user=user, session=session, answers=[
        {"id": card["id"], "format": "line", "answer": "coupé"}]) == {card["id"]: RIGHT}
    row = db.query(UserVocabularyProgress).filter_by(user_id=user.id, word_id=cut.id).one()
    assert row.reps == 1 and row.due_at is not None
    assert row.context["sentence_fr"] == "Qui a coupé la page ?" and row.context["surface_fr"] == "coupé"


def test_new_words_past_the_days_dose_are_practised_but_not_scheduled(catalog, monkeypatch):
    import app.services.vocabulary_pace as pace

    db, user = catalog, _learner(catalog)
    _word(db, "clé", "der Schlüssel", rank=10, gender="f")
    _word(db, "couper", "schneiden", rank=20)
    _word(db, "nuage", "die Wolke", rank=30, gender="m")
    monkeypatch.setattr(pace, "journey_new_word_room", lambda *_a, **_k: 1)
    opened, _session = _open(db, user)
    story = [card for card in opened["words"] if card["kind"] == "story"]
    assert [card["word_id"] is not None for card in story] == [True, False, False]
    assert not [card for card in opened["words"] if card["kind"] == "new"]


def test_a_known_story_word_is_left_out_and_a_held_story_rule_gives_way(catalog):
    db, user = catalog, _learner(catalog)
    key = _word(db, "clé", "der Schlüssel", rank=10, gender="f")
    _progress(db, user, key, days_ago=1, stability=80, due_in=60)
    concept = db.query(GrammarConcept).filter(GrammarConcept.external_id == RULE).one()
    now = datetime.now(UTC)
    db.add(UserGrammarProgress(user_id=user.id, concept_id=concept.id, reps=6, introduced_at=now - timedelta(days=40),
                               held_at=now - timedelta(days=5), next_review=now + timedelta(days=30)))
    db.commit()
    opened, _session = _open(db, user)
    assert "la clé" not in [card["fr"] for card in opened["words"]]
    assert concept.id not in [rule["concept_id"] for rule in opened["rules"] if rule["role"] == "today"]


def test_rule_answers_move_the_level_and_an_own_sentence_proves_nothing(catalog):
    db, user = catalog, _learner(catalog)
    opened, session = _open(db, user)
    rule = opened["rules"][0]
    one, two, three, four = rule["items"][:4]
    results = practice.record_answers(db, user=user, session=session, answers=[
        {"id": one["id"], "format": "choose", "answer": one["w"]},
        {"id": two["id"], "format": "type", "answer": two["w"]},
        {"id": three["id"], "format": "fix", "answer": three["wrong"]},
        {"id": four["id"], "format": "write", "answer": "Je mange une pomme"},
    ])
    assert list(results.values()) == [RIGHT, RIGHT, WRONG, OPEN]
    row = db.query(UserGrammarProgress).filter_by(user_id=user.id, concept_id=rule["concept_id"]).one()
    assert row.forge_rung == int(Rung.TRANSFORM) and row.reps >= 1 and row.introduced_at is not None
    # The level it ended on is where the next round begins.
    later = practice.open_round(db, user=user, day=2, rules=[RULE], words=[], now=datetime.now(UTC) + timedelta(days=2))
    assert next(r for r in later["rules"] if r["concept_id"] == rule["concept_id"])["rung"] == int(Rung.TRANSFORM)


def test_once_a_week_the_app_checks_its_own_claim(catalog):
    db, user = catalog, _learner(catalog)
    words = [_word(db, f"su{i}", f"gekonnt {i}", rank=300 + i) for i in range(12)]
    for word in words:
        _progress(db, user, word, days_ago=2, stability=60, due_in=30)
    db.commit()
    opened, session = _open(db, user)
    assert len(opened["check"]) == practice.CHECK_WORDS
    assert not {card["word_id"] for card in opened["check"]} & {card["word_id"] for card in opened["words"]}
    answers = [{"id": card["id"], "format": "type", "answer": card["fr"] if i else "non"} for i, card in enumerate(opened["check"])]
    practice.record_answers(db, user=user, session=session, answers=answers)
    db.commit()
    now = datetime.now(UTC)
    assert standing(db, user=user)["check"] == {"asked": 8, "known": 7}
    assert practice.open_round(db, user=user, day=2, now=now + timedelta(days=3))["check"] == []
    assert len(practice.open_round(db, user=user, day=3, now=now + timedelta(days=8))["check"]) == practice.CHECK_WORDS


def test_standing_counts_nailed_shaky_and_tomorrow(catalog):
    db, user = catalog, _learner(catalog)
    for index, (days, stability, due_in) in enumerate([(1, 60, 30), (9, 4, -3), (1, 2, 0.9)]):
        _progress(db, user, _word(db, f"mot{index}", f"Wort {index}", rank=400 + index, gender="m"),
                  days_ago=days, stability=stability, due_in=due_in)
    db.commit()
    where = standing(db, user=user)
    assert where["words"]["nailed"] + where["words"]["shaky"] == 3 and where["words"]["due_now"] == 1
    assert where["words"]["due_tomorrow"] >= 1
    assert where["words"]["shaky_list"][0]["fr"] == "mot1" and where["words"]["shaky_list"][0]["tr"] == "Wort 1"
    assert where["check"] is None and where["level"]["band"] and where["rules"]["ahead"] > 0
    assert len(where["rules"]["ahead_list"]) == where["rules"]["ahead"]


def test_the_api_opens_answers_and_finishes_a_day_once(client: TestClient, catalog):
    headers = {"Authorization": f"Bearer {_token(client)}"}
    body = {"day": 1, "rules": [RULE], "words": [vars_of(word) for word in STORY]}
    opened = client.post("/api/v1/jour/practice", headers=headers, json=body)
    assert opened.status_code == 200, opened.text
    data = opened.json()
    item = data["rules"][0]["items"][0]
    answered = client.post(f"/api/v1/jour/practice/{data['id']}/answers", headers=headers,
                           json={"answers": [{"id": item["id"], "format": "choose", "answer": item["w"]}]})
    assert answered.json() == {"results": {item["id"]: "right"}}
    for _ in range(2):
        done = client.post("/api/v1/jour/finish", headers=headers, json={"practice_id": data["id"]})
        assert done.status_code == 200 and done.json()["streak"] == {"days": 1, "today": True}
    assert catalog.query(AtelierSession).filter(AtelierSession.status == practice.DONE).count() == 1
    assert client.get("/api/v1/jour/standing", headers=headers).json()["streak"]["days"] == 1
    # Somebody else's round does not exist for them.
    other = {"Authorization": f"Bearer {_token(client)}"}
    assert client.post(f"/api/v1/jour/practice/{data['id']}/answers", headers=other,
                       json={"answers": [{"id": item["id"], "format": "choose", "answer": "x"}]}).status_code == 404
    assert client.post("/api/v1/jour/finish", headers=other, json={"practice_id": data["id"]}).status_code == 404


def vars_of(word: practice.StoryWord) -> dict:
    return {"fr": word.fr, "tr": word.tr, "line": word.line, "line_tr": word.line_tr, "form": word.form}


def test_grading_forgives_typing_not_the_rule():
    item = {
        "w": "elle a ouvert", "fr": "Hier, elle a ouvert le carton.", "traps": ["elle est ouverte"], "strict": False,
        "fill": ["elle a ouvert"], "accept": ["Hier, elle a ouvert le carton."],
    }
    assert grade(item, "type", "Elle a ouvert") == grade(item, "type", "hier elle a ouvert le carton") == RIGHT
    assert grade(item, "write", "hier elle a ouvert le carton") == RIGHT
    assert grade(item, "write", "Hier, elle est ouverte le carton.") == WRONG
    assert grade(item, "write", "Elle a ouvert une boîte.") == OPEN
    assert grade(item, "type", "") == WRONG


@pytest.mark.parametrize(("gloss", "asked"), [
    ("woanders (d'~: übrigens)", "woanders"),
    ("mehr; (ne ~) nicht mehr", "mehr"),
    ("(au ~) auf Wiedersehen", "auf Wiedersehen"),
    ("wenn er, wenn es (s'il vous plaît: bitte)", "wenn er, wenn es"),
    ("(unbest. Artikel Pl.), einige; von den, der", "einige; von den, der"),
    ("handeln; (il s'agit de) es geht um", "handeln"),
    ("die Kerbe, das Loch; der Mumm (ugs.)", "die Kerbe, das Loch; der Mumm (ugs.)"),
    ("neunzehnte(r, s)", "neunzehnte(r, s)"),
    ("die Karte; die Landkarte; die Speisekarte", "die Karte; die Landkarte"),
    ("das Kleingeld, das Wechselgeld; die Währung der Leute", "das Kleingeld, das Wechselgeld"),
])
def test_an_exercise_asks_one_meaning_not_the_dictionary(gloss, asked):
    assert meaning(gloss) == asked


def test_the_phone_and_the_server_read_an_answer_alike():
    """The same cases run against ``jugement.ts`` in web-frontend/components/jour/pratique.test.js."""

    import json
    from pathlib import Path

    from app.services.answer_acceptance import judge

    cases = json.loads((Path(__file__).parent / "fixtures" / "jour_grading.json").read_text())["cases"]
    wrong = []
    for case in cases:
        verdict = judge(case["given"], case["accept"], accents="strict" if case.get("strict") else "lenient",
                        article_optional=bool(case.get("article")))
        if verdict.correct != case["ok"] or (case.get("note") and verdict.note != case["note"]):
            wrong.append((case["given"], case["accept"], verdict.correct, verdict.note))
    assert not wrong, wrong
