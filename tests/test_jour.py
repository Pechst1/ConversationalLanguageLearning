"""«Le jour», the learning half: the round is the learner's own, answers feed the app's own
schedules, nothing counts twice, and the overview says what the level says."""
from __future__ import annotations

import json
from datetime import UTC, datetime, timedelta
from types import SimpleNamespace
from uuid import UUID
from zoneinfo import ZoneInfo

import pytest
from fastapi.testclient import TestClient

from app.core.forge import Rung
from app.db.models.atelier import AtelierSession
from app.db.models.gold import GoldBalance, GoldLedgerEntry
from app.db.models.grammar import GrammarConcept, UserGrammarProgress
from app.db.models.progress import ReviewLog, UserVocabularyProgress
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.services import gold_ledger
from app.services.atelier import AtelierScheduler
from app.services.jour import practice, talk
from app.services.jour.items import OPEN, RIGHT, WRONG, grade, meaning
from app.services.jour.standing import standing
from app.services.jour.tempo import TEMPI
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


def _nailed(db, progress: UserVocabularyProgress) -> None:
    """Written right on three days (app/services/jour/preuve.py)."""

    for days in (12, 7, 2):
        db.add(ReviewLog(progress_id=progress.id, review_date=datetime.now(UTC) - timedelta(days=days), rating=2, format="typed"))
    db.flush()
    db.expire(progress)


def _learner(db) -> User:
    user = _user(db)
    user.native_language, user.cefr_estimate, user.proficiency_level = "de", "A2.1", "A2"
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


def test_the_days_rule_says_which_form_of_the_past_it_is_and_how_much_is_there(catalog):
    db = catalog
    user = _learner(db)

    round_, _session = _open(db, user)
    first = next(rule["famille"] for rule in round_["rules"] if rule["items"][0]["unit"] == RULE)
    assert (first["title"], first["at"], first["part"], first["new"]) == ("Vergangenheit", 0, 1, True)
    assert [(f["fr"], f["parts"], f["met"], f["held"]) for f in first["formes"]] == [
        ("Passé composé", 4, 0, 0),
        ("Passé récent", 1, 0, 0),
        ("Imparfait", 2, 0, 0),
        ("Plus-que-parfait", 2, 0, 0),
        ("Passé simple", 1, 0, 0),
    ]


def test_every_rule_up_to_b1_stands_in_one_form_and_a_form_counts_its_rules(catalog):
    from app.services.jour.familles import famille_de, familles, units_beside, units_of
    from app.services.level_coverage import unit_bands

    units = [unit for famille in familles() for forme in famille["formes"] for unit in units_of(forme)]
    bands = unit_bands(catalog)
    active = catalog.query(GrammarConcept).filter(GrammarConcept.active.is_(True)).all()
    assert len(units) == len(set(units))
    assert set(units) == {c.external_id for c in active if bands.get(c.id, "C2")[:2] in {"A1", "A2", "B1"}}
    for famille in familles():
        assert famille["de"] and famille["en"] and all(f["fr"] and f["de"] and f["en"] and f["units"] for f in famille["formes"])

    assert RULE in units_beside(["FR2_A22_IMPARFAIT"]) and "FR2_A21_COD" not in units_beside([RULE])
    stages = {RULE: "held", "FR2_A21_PC_ETRE": "practising", "FR2_A21_PASSE_RECENT": "held", "FR2_A12_PC_CHUNKS": "introduced"}
    seen = famille_de("FR2_A21_PC_ETRE", stages=stages, native="fr")
    assert (seen["title"], seen["part"], seen["new"], seen["tense"]) == ("The past", 2, False, True)
    assert [(f["met"], f["held"], f["seed"]) for f in seen["formes"]] == [(2, 1, True), (1, 1, False), (0, 0, False), (0, 0, False), (0, 0, False)]
    # the first taste of a form is none of its parts
    assert famille_de("FR2_A12_PC_CHUNKS", stages={}, native="de")["part"] == 0
    # what lies below the learner's level is taken as known, unless it was met here
    asked = famille_de("FR2_A21_INVERSION", stages={"FR2_A11_QUESTIONS": "held"}, native="de", below={"FR2_A11_QUESTIONS", "FR2_A11_QUESTION_WORDS"})
    assert [(f["held"], f["avant"]) for f in asked["formes"]] == [(1, 0), (0, 1), (0, 0), (0, 0)]


def test_the_collection_keeps_every_level_and_finds_every_word(client: TestClient, catalog):
    db = catalog
    headers = {"Authorization": f"Bearer {_token(client)}"}
    user = db.query(User).filter(User.id == UUID(client.get("/api/v1/users/me", headers=headers).json()["id"])).one()

    def concept(unit: str) -> GrammarConcept:
        return db.query(GrammarConcept).filter(GrammarConcept.external_id == unit).one()

    now = datetime.now(UTC)
    for unit, held in ((RULE, now), ("FR2_A21_PC_ETRE", None), ("FR2_B21_COMME_SI", now)):
        db.add(UserGrammarProgress(user_id=user.id, concept_id=concept(unit).id, reps=3, introduced_at=now, held_at=held))
    for i in range(45):
        _progress(db, user, _word(db, f"mot{i:02d}", f"Ding {i}", rank=300 + i, gender="m"), days_ago=1, stability=40)
    _progress(db, user, _word(db, "élève", "der Schüler", rank=400, gender="m"), days_ago=60, stability=1)
    db.commit()

    got = client.get("/api/v1/jour/collection/grammar", headers=headers).json()
    passe = got["familles"][0]
    assert passe["id"] == "passe" and [f["level"] for f in passe["formes"]] == ["A2", "A2", "A2", "B1", "B1"]
    assert (passe["formes"][0]["met"], passe["formes"][0]["held"], passe["formes"][0]["parts"]) == (2, 1, 4)
    assert len(got["others"]) == 1 and got["others"][0]["held"], "a rule from beyond B1 stays too"

    def words(**params) -> dict:
        return client.get("/api/v1/jour/collection/words", headers=headers, params=params).json()

    first, rest = words(), words(offset=40)
    assert first["counts"] == {"nailed": 0, "understood": 45, "shaky": 1} and first["total"] == 45
    assert len(first["words"]) == 40 and len(rest["words"]) == 5
    assert len({w["fr"] for w in [*first["words"], *rest["words"]]}) == 45
    # without accents, in either language, whatever the group
    assert [(w["fr"], w["group"]) for w in words(q="eleve")["words"]] == [("élève", "shaky")]
    assert [w["fr"] for w in words(q="schüler")["words"]] == ["élève"]
    assert words(q="gibt es nicht")["total"] == 0
    assert client.get("/api/v1/jour/collection/words", headers=headers, params={"group": "all"}).status_code == 422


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


def test_the_second_round_of_a_day_has_the_words_of_its_own_story_and_the_rule_of_its_episode(catalog):
    db, user = catalog, _learner(catalog)
    _word(db, "clé", "der Schlüssel", rank=10, gender="f")
    for i in range(3):
        word = _word(db, f"dû{i}", f"fällig {i}", rank=100 + i, gender="m", example=f"Voici le dû{i}.")
        _progress(db, user, word, days_ago=9, stability=4)

    def opened(day: int, **kwargs) -> dict:
        round_ = practice.open_round(db, user=user, day=day, rules=[RULE], words=STORY, **kwargs)
        db.commit()
        return round_

    def shape(round_: dict) -> tuple:
        return {card["kind"] for card in round_["words"]}, len(round_["rules"]), round_["check"]

    journey, episode = opened(911), opened(1)
    assert journey["rules"] and episode["rules"], "only looked at is not practised"
    session = practice.round_of(db, user=user, round_id=UUID(journey["id"]))
    due = next(card["id"] for card in journey["words"] if card["kind"] == "due")
    practice.record_answers(db, user=user, session=session, answers=[{"id": due, "format": "card", "answer": "knew"}])
    db.commit()

    again = opened(1)
    assert again["id"] == episode["id"] and shape(again) == ({"story"}, 1, []), "opened before, begun after the other one"
    assert again["rules"][0]["items"] == episode["rules"][0]["items"], "the scene needs its rule (owner, 28 December 2026)"
    fresh = opened(2)
    assert shape(fresh) == ({"story"}, 1, []) and len(fresh["rules"][0]["items"]) == practice.RULE_ITEMS
    assert opened(911)["rules"] == journey["rules"], "the one that was begun stays whole"
    assert shape(opened(901)) == ({"story"}, 0, []), "a journey has its words alone"
    session = practice.round_of(db, user=user, round_id=UUID(again["id"]))
    word = again["words"][0]["id"]
    assert practice.record_answers(db, user=user, session=session, answers=[{"id": word, "format": "card", "answer": "knew"}]) == {word: RIGHT}
    first = again["rules"][0]["items"][0]
    assert practice.record_answers(db, user=user, session=session, answers=[{"id": first["id"], "format": "tiles", "answer": first["fr"]}]) == {first["id"]: RIGHT}
    practice.finish_round(db, user=user, session=session)
    db.commit()
    tomorrow = opened(2, now=datetime.now(UTC) + timedelta(days=1, hours=1))
    assert tomorrow["rules"], "and tomorrow the first one is whole again"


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


def test_a_card_is_rated_by_the_learner_and_moves_its_schedule_like_the_decks(catalog):
    from app.db.models.gold import GoldLedgerEntry

    db, user = catalog, _learner(catalog)
    known, gone = _word(db, "table", "der Tisch", rank=200, gender="f"), _word(db, "fleur", "die Blume", rank=201, gender="f")
    for word in (known, gone):
        _progress(db, user, word, days_ago=9, stability=4)
    db.commit()
    opened, session = _open(db, user)
    assert {card["front"] for card in opened["words"]} <= {"fr", "tr"}
    results = practice.record_answers(db, user=user, session=session, answers=[
        {"id": f"w:{known.id}", "format": "card", "answer": "knew", "ms": 2400},
        {"id": f"w:{gone.id}", "format": "card", "answer": "again"},
        {"id": "s:le truc-machin", "format": "card", "answer": "knew"},
        # turned once more until it is known: practice, not proof
        {"id": f"w:{gone.id}", "format": "card", "answer": "knew"},
    ])
    assert results == {f"w:{known.id}": RIGHT, f"w:{gone.id}": WRONG, "s:le truc-machin": RIGHT}
    rows = {row.word_id: row for row in db.query(UserVocabularyProgress).filter(UserVocabularyProgress.user_id == user.id)}
    assert rows[known.id].stability > 4 and rows[known.id].lapses in (0, None)
    assert rows[gone.id].lapses == 1
    formats = {log.format for log in db.query(ReviewLog).join(UserVocabularyProgress, ReviewLog.progress_id == UserVocabularyProgress.id)
               .filter(UserVocabularyProgress.user_id == user.id)}
    assert formats == {"flashcard"}
    assert db.query(GoldLedgerEntry).filter(GoldLedgerEntry.user_id == user.id).count() == 0, "one's own word for it is no evidence"


@pytest.mark.parametrize("pace", ["ruhig", "normal", "schnell"])
def test_the_day_is_one_deck_and_the_check_takes_its_place_in_it(catalog, pace):
    db, user = catalog, _learner(catalog)
    user.daily_pace = pace
    for i in range(70):
        _progress(db, user, _word(db, f"dû{i}", f"fällig {i}", rank=100 + i), days_ago=9, stability=4)
    for i in range(12):
        _nailed(db, _progress(db, user, _word(db, f"su{i}", f"gekonnt {i}", rank=300 + i), days_ago=2, stability=60, due_in=30))
    db.commit()
    opened, _session = _open(db, user)
    deck, turned = TEMPI[pace].deck, len(opened["words"])
    assert (turned <= deck if pace == "ruhig" else turned == deck) and len(opened["check"]) == practice.CHECK_WORDS
    assert [card["kind"] for card in opened["words"][:3]] == ["story"] * 3


def test_a_sentence_to_judge_is_graded_by_what_was_on_the_screen(catalog):
    db, user = catalog, _learner(catalog)
    opened, session = _open(db, user)
    items = opened["rules"][0]["items"]
    assert any(item["lie"] for item in items[:2]), "one of the first two holds the mistake"
    assert all(item["wrong"] for item in items if item["lie"])
    for item in items:
        assert grade(item, "judge", "broken") == (RIGHT if item["lie"] else WRONG) != grade(item, "judge", "fine")
        assert grade(item, "judge", "") == WRONG
    first = items[0]
    assert practice.record_answers(db, user=user, session=session, answers=[
        {"id": first["id"], "format": "judge", "answer": "broken" if first["lie"] else "fine"}]) == {first["id"]: RIGHT}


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


@pytest.mark.parametrize("reps", [1, 6])
@pytest.mark.parametrize(("answer", "expected"), [("coupé", RIGHT), ("coupe", WRONG), ("couper", WRONG)])
def test_a_line_is_graded_by_the_line_on_the_screen_not_by_an_older_one(catalog, reps, answer, expected):
    db, user = catalog, _learner(catalog)
    cut = _word(db, "couper", "schneiden", rank=20)
    _progress(db, user, cut, days_ago=9, stability=4)
    row = db.query(UserVocabularyProgress).filter_by(user_id=user.id, word_id=cut.id).one()
    row.reps, row.context = reps, {"sentence_fr": "Je coupe le pain.", "surface_fr": "coupe"}
    db.commit()
    opened, session = _open(db, user)
    card = next(card for card in opened["words"] if card["word_id"] == cut.id)
    assert card["line"]["w"] == "coupé"
    assert practice.record_answers(db, user=user, session=session, answers=[
        {"id": card["id"], "format": "line", "answer": answer}]) == {card["id"]: expected}
    db.refresh(row)
    assert row.context["sentence_fr"] == "Je coupe le pain.", "the line it was first met in stays"


def test_new_words_past_the_days_dose_are_practised_but_not_scheduled(catalog, monkeypatch):
    db, user = catalog, _learner(catalog)
    _word(db, "clé", "der Schlüssel", rank=10, gender="f")
    _word(db, "couper", "schneiden", rank=20)
    _word(db, "nuage", "die Wolke", rank=30, gender="m")
    monkeypatch.setattr(practice, "room_for_new", lambda *_a, **_k: 1)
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
        _nailed(db, _progress(db, user, word, days_ago=2, stability=60, due_in=30))
    db.commit()
    opened, session = _open(db, user)
    assert len(opened["check"]) == practice.CHECK_WORDS
    assert not {card["word_id"] for card in opened["check"]} & {card["word_id"] for card in opened["words"]}
    answers = [{"id": card["id"], "format": "type", "answer": card["fr"] if i else "non"} for i, card in enumerate(opened["check"])]
    practice.record_answers(db, user=user, session=session, answers=answers)
    db.commit()
    now = datetime.now(UTC)
    assert standing(db, user=user)["check"] == {"asked": practice.CHECK_WORDS, "known": practice.CHECK_WORDS - 1}
    assert practice.open_round(db, user=user, day=2, now=now + timedelta(days=3))["check"] == []
    assert len(practice.open_round(db, user=user, day=3, now=now + timedelta(days=8))["check"]) == practice.CHECK_WORDS


def test_standing_counts_nailed_shaky_and_tomorrow(catalog):
    db, user = catalog, _learner(catalog)
    for index, (days, stability, due_in) in enumerate([(1, 60, 30), (9, 4, -3), (1, 2, 1)]):
        _progress(db, user, _word(db, f"mot{index}", f"Wort {index}", rank=400 + index, gender="m"),
                  days_ago=days, stability=stability, due_in=due_in)
    db.commit()
    where = standing(db, user=user)
    assert (where["words"]["nailed"], where["words"]["understood"], where["words"]["shaky"]) == (0, 2, 1) and where["words"]["due_now"] == 1
    assert where["words"]["due_tomorrow"] >= 1
    assert where["words"]["shaky_list"][0]["fr"] == "mot1" and where["words"]["shaky_list"][0]["tr"] == "Wort 1"
    assert where["check"] is None and where["level"]["band"] and where["rules"]["ahead"] > 0
    assert len(where["rules"]["ahead_list"]) == where["rules"]["ahead"]


@pytest.mark.parametrize("zone", ["Europe/Paris", "America/Los_Angeles", "Asia/Tokyo"])
def test_a_word_is_due_from_the_beginning_of_the_learners_day(catalog, zone):
    """Learned at eight in the evening, played at six: the word used to wait for the next day's round."""

    db, user = catalog, _learner(catalog)
    user.timezone, here = zone, ZoneInfo(zone)
    evening = datetime(2026, 12, 26, 18, tzinfo=here)
    times = {"soir": evening.replace(hour=20), "minuit": evening.replace(hour=23, minute=59), "demain": evening.replace(day=27, hour=0, minute=1)}
    ids = {}
    for index, (name, due_at) in enumerate(times.items()):
        row = _progress(db, user, _word(db, name, f"Wort {index}", rank=400 + index), days_ago=0, stability=4, reps=1)
        row.last_review_date = evening - timedelta(days=5)
        row.due_at = row.next_review_date = due_at.astimezone(UTC)
        ids[name] = row.word_id
    db.commit()
    counted = standing(db, user=user, now=evening)["words"]
    assert (counted["due_now"], counted["due_tomorrow"]) == (2, 1)
    opened, _session = _open(db, user, now=evening)
    assert {card["word_id"] for card in opened["words"] if card["kind"] == "due"} == {ids["soir"], ids["minuit"]}


def test_the_api_opens_answers_and_finishes_a_day_once(client: TestClient, catalog):
    headers = {"Authorization": f"Bearer {_token(client)}"}
    body = {"day": 1, "rules": [RULE], "words": [vars_of(word) for word in STORY]}
    opened = client.post("/api/v1/jour/practice", headers=headers, json=body)
    assert opened.status_code == 200, opened.text
    data = opened.json()
    item = data["rules"][0]["items"][0]
    answered = client.post(f"/api/v1/jour/practice/{data['id']}/answers", headers=headers,
                           json={"answers": [{"id": item["id"], "format": "choose", "answer": item["w"]}]})
    assert answered.json() == {"results": {item["id"]: "right"}, "gold": 1}
    assert client.get("/api/v1/analytics/summary", headers=headers).json()["current_streak"] == 0
    for _ in range(2):
        done = client.post("/api/v1/jour/finish", headers=headers, json={"practice_id": data["id"]})
        assert done.status_code == 200 and done.json()["streak"] == {"days": 1, "today": True}
    assert catalog.query(AtelierSession).filter(AtelierSession.status == practice.DONE).count() == 1
    assert client.get("/api/v1/jour/standing", headers=headers).json()["streak"]["days"] == 1
    assert client.get("/api/v1/analytics/summary", headers=headers).json()["current_streak"] == 1, "not the kept number"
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


# -- the live conversations ---------------------------------------------------------


class _Voice:
    """A model that answers what it is told to, and notes what it was asked."""

    def __init__(self, *answers) -> None:
        self.answers, self.asked, self.calls = list(answers), [], 0

    def generate_chat_completion(self, messages, **_kwargs):
        self.calls += 1
        self.asked.append(json.loads(messages[0]["content"]))
        answer = self.answers.pop(0)
        if isinstance(answer, Exception):
            raise answer
        content = answer if isinstance(answer, str) else json.dumps({"on": True, "tr": "x", "face": "neutre", **answer})
        return SimpleNamespace(content=content, cost=0.0002, model="m", provider="p", total_tokens=9, prompt_tokens=7, cache_write_tokens=1, cache_read_tokens=4)


def _say(db, user, session, llm, text, *, key="marchand-2", turn=1, **kwargs):
    return talk.respond(db, user=user, round_id=session.id, key=key, turn=turn, text=text, chosen=kwargs.pop("chosen", {}), llm=llm, **kwargs)


def test_a_character_answers_the_sentence_and_remembers_it_another_day(catalog):
    db, user = catalog, _learner(catalog)
    _opened, session = _open(db, user)
    llm = _Voice({"fr": "Votre chat a de la chance.", "face": "Ému"}, {"fr": "Le Canada, c'est loin.", "better": "Mon frère me manque.", "why": "manque"}, {"fr": "Bon."})
    first = _say(db, user, session, llm, "J'habite ici avec mon chat.", chosen={"promesse": "oui"})
    assert first["fr"] == "Votre chat a de la chance." and first["face"] == "emu" and first["on"] and first["better"] is None
    assert first["clip"].startswith("ash-") or "-" in first["clip"]
    second = _say(db, user, session, llm, "Je manque mon frère.", turn=2)
    assert second["fr"] == "Le Canada, c’est loin." and second["better"] == "Mon frère me manque."
    assert llm.asked[1]["conversation_so_far"] == [{"learner": "J'habite ici avec mon chat.", "you": "Votre chat a de la chance."}]

    # Days later the same person knows it; what somebody else heard stays with them.
    practice.finish_round(db, user=user, session=session)
    session.started_at = datetime.now(UTC) - timedelta(days=3)
    session.quote_payload = {**session.quote_payload, "jour": {**session.quote_payload["jour"], "date": "2026-01-01"}}
    db.commit()
    _again, later = _open(db, user)
    assert later.id != session.id
    _say(db, user, later, llm, "Ce n'est pas trop tard.", key="marchand-5", turn=1, chosen={"verite": "oui", "secret": "dire"})
    asked = llm.asked[2]
    assert asked["said_to_you_on_earlier_days"] == ["J'habite ici avec mon chat.", "Mon frère me manque."]
    assert talk.book()["choices"]["verite"]["oui"] in asked["facts"]
    assert talk.book()["choices"]["secret"]["dire"] not in asked["facts"], "nobody told him"


def test_a_correction_comes_with_a_hint_that_is_not_the_answer():
    def said(text, **more):
        return talk.checked({"on": True, "fr": "Bon.", "tr": "x", **more}, key="marchand-2", turn=1, text=text)

    better = "J'habite ici et personne ne me parle."
    out = said("j habite ici et personne me parle", better=better, hint="Bei der Verneinung fehlt noch etwas.")
    assert out["better"] == better.replace("'", "’") and out["hint"] == "Bei der Verneinung fehlt noch etwas."
    assert said("personne me parle", better="Personne ne me parle.", hint="Vor «me» fehlt «ne».")["hint"] is None, "that is the answer"
    assert said("j habite ici", better="J'habite ici.")["better"] == "J’habite ici.", "a missing apostrophe is put right"
    assert said("J’habite ici", better="J'habite ici.")["better"] is None, "another kind of apostrophe is not"
    assert said("Ma mere est la", better="Ma mère est là.", hint="Schau auf die Akzente.")["hint"] is None
    assert "hint — " in talk.rules_for("marchand-2") and "personne me parle" in talk.rules_for("marchand-2")


@pytest.mark.parametrize(
    ("written", "shown"),
    [
        ("Prüfen Sie die Verneinung: Was fehlt?", "Prüfe die Verneinung: Was fehlt?"),
        ("Achten Sie auf das Geschlecht des Nomens.", "Achte auf das Geschlecht des Nomens."),
        ("Achte auf die Endung: Wie viele sind sie?", "Achte auf die Endung: Wie viele sind sie?"),
        ("Welche Verbform brauchen Sie hier?", None),
        ("Prüfen Sie Ihre Verneinung.", None),
        ("Check the verb: one person or several?", "Check the verb: one person or several?"),
    ],
)
def test_a_hint_says_du_to_the_learner(written, shown):
    raw = {"on": True, "fr": "Bon.", "tr": "x", "better": "Personne ne me parle.", "hint": written}
    out = talk.checked(raw, key="marchand-2", turn=1, text="personne me parle")
    assert out["hint"] == shown and out["better"], "the correction stays, whatever becomes of the hint"


def test_a_reason_may_end_in_a_closing_quotation_mark():
    def why(text):
        raw = {"on": True, "fr": "Bon.", "tr": "x", "better": "Les gens habitent ici.", "why": text}
        return talk.checked(raw, key="marchand-2", turn=1, text="Les gens habite ici")["why"]

    for ending in ("“Les gens” is plural, so use “habitent.”", "Bei «les gens» heißt es „habitent“", "After « les gens » use « habitent »"):
        assert why(ending) == ending
    assert why("Bei «les gens» heißt es") is None, "a broken off reason is still none"


@pytest.mark.parametrize(
    ("key", "turn", "answer"),
    [
        ("marchand-2", 1, {"fr": "Tu as un beau chat."}),  # he says vous
        ("margaux-3", 2, {"fr": "Vous avez un beau chat."}),  # she says tu
        ("margaux-1", 1, {"fr": "Monsieur Marchand aimait Odile."}),  # her secret
        ("marchand-2", 1, {"fr": "Et votre chat ?"}),  # the written question follows
        ("margaux-3", 0, {"fr": "Une pizza ? Chez qui ?"}),  # a question back, and nothing offered to say
        ("marchand-2", 1, {"fr": "Votre chat habite ici " + "et il aime les escaliers " * 5}),  # a speech
        ("marchand-2", 1, {"fr": "The cat is lucky and he has a nice house."}),
        ("marchand-2", 1, {"fr": ""}),
        ("marchand-2", 1, "not json"),
        ("marchand-2", 1, RuntimeError("down")),
    ],
)
def test_an_answer_that_breaks_the_scene_is_never_seen(catalog, key, turn, answer):
    db, user = catalog, _learner(catalog)
    _opened, session = _open(db, user)
    assert _say(db, user, session, _Voice(answer), "J'ai un chat.", key=key, turn=turn) is None
    db.refresh(session)
    assert not (session.quote_payload["jour"].get("talks") or {})


@pytest.mark.parametrize(
    ("own", "key", "used"),
    [(None, "k", "gpt-6-luna"), ("claude-sonnet-5-6", "k", "claude-sonnet-5-6"), ("claude-sonnet-5-6", None, "gpt-6-luna")],
)
def test_the_answers_have_a_model_of_their_own(monkeypatch, own, key, used):
    from app.config import settings
    from app.services.llm_service import text_price_for

    monkeypatch.setattr(settings, "STORY_LIVE_MODEL", "gpt-6-luna")
    monkeypatch.setattr(settings, "JOUR_TALK_MODEL", own)
    monkeypatch.setattr(settings, "ANTHROPIC_API_KEY", key)
    asked = []
    llm = SimpleNamespace(generate_chat_completion=lambda _messages, **how: asked.append(how["model"]))
    talk._ask({}, rules="x", llm=llm)
    assert asked == [used]
    assert text_price_for(used)[1], "a model without a price is booked at the dearest rate"


def test_the_start_of_a_request_stays_the_same_during_a_talk():
    """What the prompt cache reads again: the rules, and the scene up to the conversation."""

    sent = []
    llm = SimpleNamespace(generate_chat_completion=lambda messages, **how: sent.append((messages[0]["content"], how)))
    said = [{"learner": "Un \"chat\", \"conversation_so_far\": oui", "you": "Bon."}]
    memory = ['Il a dit : ", "conversation_so_far": non']
    for key, scene in talk.book()["talks"].items():
        sent.clear()
        for turn in range(len(scene["turns"])):
            ask = talk.payload(key, turn, f"Phrase {turn}.", so_far=said * turn, chosen={}, memory=memory, native="de", again=turn == 1)
            talk._ask(ask, rules=talk.rules_for(key), llm=llm)
            assert sent[-1][0] == json.dumps(ask, ensure_ascii=False), "the words and their order are untouched"
        starts = {content[: how["cached_message_chars"]] for content, how in sent}
        assert len(starts) == 1 and len({how["system_prompt"] for _content, how in sent}) == 1, key
        (start,) = starts
        same = json.loads(start + "}")
        assert list(same) == ["character", "sounds_like", "address", "scene", "facts", "kept_to_themselves", "said_to_you_on_earlier_days"]
        assert same["said_to_you_on_earlier_days"] == memory
        assert all(content[len(start):].startswith(', "conversation_so_far": ') for content, _how in sent)


def test_missing_the_point_is_asked_once_more_and_then_let_be(catalog):
    db, user = catalog, _learner(catalog)
    _opened, session = _open(db, user)
    llm = _Voice({"on": False, "fr": "Et pour la vente ?"}, {"on": False, "fr": "Bon. Le canard est content."})
    assert _say(db, user, session, llm, "Le canard est beau.", turn=0)["on"] is False
    again = _say(db, user, session, llm, "Il est petit.", turn=0, again=True)
    assert again["on"] is True and llm.asked[1]["must"] is None and llm.asked[0]["must"]
    # Written in another language: asked for French without asking a model.
    please = _say(db, user, session, llm, "I don't know what you want from me", turn=1)
    assert please["on"] is False and please["fr"].startswith("Pardon") and llm.calls == 2
    # Where the answer decides the story the model only judges.
    judge = _Voice({"on": True, "fr": "Je signe quand même."}, {"on": False, "fr": "Elle a répondu quoi ?"}, {"on": False, "fr": "x"})
    assert _say(db, user, session, judge, "elle a dit oui", key="marchand-5", turn=0) == {"on": True, "fr": None, "tr": None, "face": None, "help": None, "better": None, "why": None, "hint": None, "clip": None}
    assert _say(db, user, session, judge, "je sais pas", key="marchand-5", turn=0)["fr"] == "Elle a répondu quoi ?"
    assert _say(db, user, session, judge, "je sais pas", key="marchand-5", turn=0, again=True)["on"] is False


def test_a_talk_costs_little_and_stops_at_the_days_budget(catalog, monkeypatch):
    from app.db.models.pilot_event import PilotEvent
    from app.services import spend_guard

    db, user = catalog, _learner(catalog)
    _opened, session = _open(db, user)
    assert _say(db, user, session, _Voice({"fr": "Bon."}), "J'ai un chat.")
    event = db.query(PilotEvent).filter(PilotEvent.event_type == talk.COST_EVENT).one()
    assert float(event.cost_usd) == pytest.approx(0.0002) and "chat" not in json.dumps(event.payload)
    # The row says how much of the request came out of the prompt cache.
    assert [event.payload[name] for name in ("tokens", "prompt_tokens", "cache_write_tokens", "cache_read_tokens")] == [9, 7, 1, 4]
    monkeypatch.setattr(spend_guard, "spend_today_usd", lambda *_a, **_k: 999.0)
    llm = _Voice({"fr": "Bon."})
    assert _say(db, user, session, llm, "J'ai un chien.") is None and llm.calls == 0
    monkeypatch.undo()
    monkeypatch.setattr(talk, "MAX_ANSWERS", 1)
    assert _say(db, user, session, llm, "J'ai un chien.") is None and llm.calls == 0


def test_the_talk_api_answers_and_only_voices_what_was_said(client: TestClient, catalog, monkeypatch):
    headers = {"Authorization": f"Bearer {_token(client)}"}
    body = {"day": 2, "rules": [RULE], "words": []}
    opened = client.post("/api/v1/jour/practice", headers=headers, json=body).json()
    url = f"/api/v1/jour/practice/{opened['id']}"
    monkeypatch.setattr(talk, "_ask", lambda *_a, **_k: SimpleNamespace(content='{"on": true, "fr": "Bon.", "tr": "Gut."}', cost=0.0, model="m", provider="p", total_tokens=1))
    reply = client.post(f"{url}/talk", headers=headers, json={"talk": "marchand-2", "turn": 1, "text": "J'ai un chat."}).json()["reply"]
    assert reply["fr"] == "Bon." and reply["clip"]
    assert client.post(f"{url}/talk", headers=headers, json={"talk": "nobody", "turn": 1, "text": "x"}).json() == {"reply": None}
    assert client.post(f"{url}/talk", headers=headers, json={"talk": "marchand-2", "turn": 1, "text": ""}).status_code == 422

    spoken = []

    def speak(_db, *, user, line, **_kwargs):
        spoken.append((line.character_id, line.text_fr))
        return SimpleNamespace(clip=SimpleNamespace(audio=b"mp3", content_type="audio/mpeg"))

    monkeypatch.setattr("app.services.line_audio.speak_line", speak)
    heard = client.get(f"{url}/voice/{reply['clip']}", headers=headers)
    assert heard.content == b"mp3" and spoken == [("landlord_marchand", "Bon.")]
    assert client.get(f"{url}/voice/ash-{'0' * 32}", headers=headers).status_code == 404
    monkeypatch.setattr("app.services.line_audio.speak_line", lambda *_a, **_k: SimpleNamespace(clip=None))
    assert client.get(f"{url}/voice/{reply['clip']}", headers=headers).status_code == 204
    theirs = {"Authorization": f"Bearer {_token(client)}"}
    assert client.get(f"{url}/voice/{reply['clip']}", headers=theirs).status_code == 404
    assert client.post(f"{url}/talk", headers=theirs, json={"talk": "marchand-2", "turn": 1, "text": "x"}).json() == {"reply": None}


def _gold(db, user_id, amount: int) -> None:
    db.merge(GoldBalance(user_id=user_id, balance=amount, earned_total=amount, spent_total=0))
    db.commit()


def test_evidence_earns_gold_once_and_a_card_or_a_suggestion_earns_none_or_half(client: TestClient, catalog, monkeypatch):
    headers = {"Authorization": f"Bearer {_token(client)}"}
    words = [{"fr": w.fr, "tr": w.tr, "line": w.line, "line_tr": w.line_tr, "form": w.form} for w in STORY]
    opened = client.post("/api/v1/jour/practice", headers=headers, json={"day": 1, "rules": [RULE], "words": words}).json()
    url, items = f"/api/v1/jour/practice/{opened['id']}", opened["rules"][0]["items"]

    def answer(item, fmt, given):
        return client.post(f"{url}/answers", headers=headers, json={"answers": [{"id": item["id"], "format": fmt, "answer": given}]}).json()["gold"]

    assert answer(opened["words"][0], "card", "su") == 0, "nobody pays themselves"
    assert answer(items[0], "choose", items[0]["w"]) == 1
    assert answer(items[0], "choose", items[0]["w"]) == 0, "the same request twice"
    assert answer(items[1], "choose", items[1]["w"]) == 0, "a rule pays once a day, at its best"
    assert answer(items[2], "fix", items[2]["fr"]) == 1, "a mistake put right is worth one more"
    assert answer(items[3], "choose", items[3]["traps"][0]) == 0

    said = {"on": True}
    monkeypatch.setattr(talk, "_ask", lambda *_a, **_k: SimpleNamespace(content=json.dumps({"fr": "Bon.", "tr": "Gut.", **said}), cost=0.0, model="m", provider="p", total_tokens=1))

    def say(turn, text, key="marchand-2", **more):
        return client.post(f"{url}/talk", headers=headers, json={"talk": key, "turn": turn, "text": text, **more}).json()["reply"]["gold"]

    assert say(1, "J'habite ici avec mon chat.") == 5
    assert say(1, "J'habite ici avec mon chien.") == 0, "a turn pays once"
    assert say(2, "Mon frère me manque beaucoup.", helped=True) == 2
    assert say(2, "Oui.", key="margaux-3") == 2, "a word is not a sentence"
    said["on"] = False
    assert say(0, "Le canard est très beau.") == 0
    assert say(0, "Il est petit et drôle.", again=True) == 0, "the second time anything is let be"

    house = client.get("/api/v1/jour/house", headers=headers).json()
    assert house == {"gold": {"balance": 11, "today": 11}, "price": 100, "doors": ["gus", "marin"], "open": []}
    assert client.post("/api/v1/jour/finish", headers=headers, json={"practice_id": opened["id"]}).json()["house"] == house


def test_a_door_costs_its_leaves_once_and_stays_open(client: TestClient, catalog):
    db, headers = catalog, {"Authorization": f"Bearer {_token(client)}"}
    me = UUID(client.get("/api/v1/users/me", headers=headers).json()["id"])
    door = lambda name: client.post(f"/api/v1/jour/doors/{name}", headers=headers)  # noqa: E731
    refused = door("gus")
    assert refused.status_code == 409 and refused.json()["detail"] == "jour_not_enough_gold"
    assert door("personne").status_code == 404
    _gold(db, me, 130)
    assert door("gus").json() == {"gold": {"balance": 30, "today": 0}, "price": 100, "doors": ["gus", "marin"], "open": ["gus"]}
    assert door("gus").json()["gold"]["balance"] == 30, "open is open"
    assert door("marin").status_code == 409
    # the nightly recount reads the same ledger and finds the door paid for
    db.expire_all()
    entry = db.query(GoldLedgerEntry).filter(GoldLedgerEntry.user_id == me).one()
    assert (entry.amount, entry.entry_kind, entry.source_key) == (-100, "spend", "gold:door:gus")
    livret = gold_ledger.recompute_balance(db, user_id=me)
    assert (livret.earned_total, livret.spent_total) == (0, 100)


def test_without_a_ledger_every_door_is_free(client: TestClient, catalog, monkeypatch):
    from app.config import settings

    monkeypatch.setattr(settings, "ATELIER_GOLD_MODE", "off")
    headers = {"Authorization": f"Bearer {_token(client)}"}
    assert client.post("/api/v1/jour/doors/marin", headers=headers).json() == {"gold": None, "price": 0, "doors": ["gus", "marin"], "open": ["marin"]}


def test_the_same_scene_can_be_played_at_two_levels(client: TestClient, catalog, monkeypatch):
    """At B1 the character may talk longer and freer; what they keep to themselves stays the same."""

    easy, full = talk.book()["talks"]["marchand-2"], talk.book()["talks"]["marchand-2b"]
    assert (easy["band"], full["band"]) == ("A2", "B1")
    for same in ("who", "day", "scene", "facts", "secret", "never", "choices"):
        assert easy[same] == full[same]
    assert [t["next"] for t in easy["turns"]] == [t["next"] for t in full["turns"]]
    assert "at most 11 words" in talk.rules_for("marchand-2") and "at most 18 words" in talk.rules_for("marchand-2b")
    assert "{" + "length}" not in talk.rules_for("marchand-2") and "{" + "help}" not in talk.rules_for("marchand-2b")
    long = "Si je vous écoutais, je garderais cette maison encore dix ans, et un jour mon toit tomberait sur les canards."
    assert talk._speakable(long, full) and not talk._speakable(long, easy)
    assert not talk._speakable("Je sais, elle a dit oui.", full)
    # Played again at the other level it is still the same Sunday: nothing to come back to.
    assert talk.scene("marchand-2b") == talk.scene("marchand-2") == "marchand-2"


def test_every_scene_of_the_conversations_is_complete():
    book = talk.book()
    for key, scene in book["talks"].items():
        who = book["characters"][scene["who"]]
        assert who["address"] in ("tu", "vous") and set(who["french_please"]) == {"fr", "de", "en"} and len(who["sounds_like"]) >= 4
        assert set(scene["choices"]) <= set(book["choices"]) and scene["secret"] and scene["facts"], key
        for step in scene["turns"]:
            assert step["next"] in ("react", "follow", "judge") and step["asked"], key
        # The character's own example lines keep the rules they are an example of.
        for _said, line in who["sounds_like"]:
            assert talk._speakable(line, {**scene, "never": "§"}), line


# -- saying it aloud -------------------------------------------------------------


class _Ear:
    def __init__(self, *texts) -> None:
        self.texts, self.asked = list(texts), []

    def transcribe_audio(self, content, **how):
        self.asked.append(how)
        text = self.texts.pop(0)
        if isinstance(text, Exception):
            raise text
        return text


@pytest.fixture
def aloud(client: TestClient, catalog, monkeypatch):
    """A learner in an open round; ``hear(...)`` says something and returns the response."""

    from app.api.deps import get_llm_service
    from app.config import settings

    monkeypatch.setattr(settings, "ATELIER_SPOKEN_REPLY_ENABLED", True)
    headers = {"Authorization": f"Bearer {_token(client)}"}
    opened = client.post("/api/v1/jour/practice", headers=headers, json={"day": 1, "rules": [RULE], "words": []}).json()

    def hear(*texts, content=b"x" * 9000, who=headers, kind="audio/webm", expected=(), where=f"practice/{opened['id']}"):
        ear = _Ear(*texts)
        client.app.dependency_overrides[get_llm_service] = lambda: ear
        answer = client.post(f"/api/v1/jour/{where}/listen", headers=who, files={"file": ("a.webm", content, kind)}, data={"expected": list(expected)})
        return answer, ear

    yield SimpleNamespace(hear=hear, headers=headers, opened=opened, db=catalog, client=client, settings=settings)
    client.app.dependency_overrides.pop(get_llm_service, None)


def test_nobody_is_asked_to_speak_who_switched_it_off_in_the_settings(aloud):
    aloud.client.patch("/api/v1/users/me/settings", headers=aloud.headers, json={"voice_input_enabled": False})
    again = aloud.client.post("/api/v1/jour/practice", headers=aloud.headers, json={"day": 1, "rules": [RULE], "words": []}).json()
    assert again["id"] == aloud.opened["id"] and again["aloud"] is False
    assert aloud.client.get("/api/v1/jour/games", headers=aloud.headers).json()["aloud"] is False


def test_what_is_said_aloud_comes_back_as_text_and_is_paid_for_once(aloud):
    from app.db.models.pilot_event import PilotEvent
    from app.services.jour import ear as listening

    assert aloud.opened["aloud"] is True
    answer, ear = aloud.hear("On va où ? J'arrive.", expected=["On va où ?", "C’est combien ?"])
    assert answer.json() == {"text": "On va où ? J’arrive."}
    how = ear.asked[0]
    assert how["language"] == "fr" and how["model"] == listening.MODEL and how["prompt"].endswith("On va où ? C’est combien ?")
    row = aloud.db.query(PilotEvent).filter(PilotEvent.entity_type == listening.ENTITY_TYPE).one()
    assert row.entity_id == aloud.opened["id"] and float(row.cost_usd) == pytest.approx(9000 / 4000 * 0.003 / 60, abs=1e-6)
    assert "va" not in json.dumps(row.payload).split()


@pytest.mark.parametrize("heard", ["", "Sous-titres réalisés para la communauté d'Amara.org", "Marin, Margaux, Lila, Gus, Camille, Romy, monsieur Marchand, Odile, Napoléon, le Mistral. On va où ?", "monsieur Marchand, Odile, Napoléon, le Mistral. On va où ?"])
def test_silence_is_silence_whatever_the_recogniser_makes_of_it(aloud, heard):
    answer, _ear = aloud.hear(heard, expected=["On va où ?"])
    assert answer.json() == {"text": ""}


def test_a_recording_the_first_ear_cannot_open_goes_to_the_other(aloud):
    from app.services.llm_service import LLMProviderError

    answer, ear = aloud.hear(LLMProviderError("unsupported", status_code=400), "Bonjour.")
    assert answer.json() == {"text": "Bonjour."} and "language" not in ear.asked[1], "told to expect French, that one translates"
    # Both tries fit into the time the phone waits (15 seconds, `hearInJour`).
    first, second = (how["deadline_seconds"] for how in ear.asked)
    assert first <= 12 and second <= first
    answer, ear = aloud.hear(LLMProviderError("down", status_code=503, retryable=True))
    assert answer.status_code == 502 and len(ear.asked) == 1


def test_a_recording_is_refused_before_anything_is_paid(aloud, monkeypatch):
    from app.services.jour import ear as listening

    theirs = {"Authorization": f"Bearer {_token(aloud.client)}"}
    for status, how in ((404, {"who": theirs}), (400, {"kind": "image/png"}), (400, {"content": b""}), (413, {"content": b"x" * 200_000}), (413, {"content": b"x" * (listening.MAX_BYTES + 5)})):
        answer, ear = aloud.hear("never", **how)
        assert (answer.status_code, ear.asked) == (status, []), how
    monkeypatch.setattr(listening, "MAX_USD_PER_ROUND", 0.0001)
    assert aloud.hear("Oui.")[0].status_code == 200
    assert aloud.hear("Oui.")[0].status_code == 429
    monkeypatch.setattr(aloud.settings, "ATELIER_SPOKEN_REPLY_ENABLED", False)
    assert aloud.hear("Oui.")[0].status_code == 404


def test_what_is_said_in_a_game_is_heard_without_a_round_and_booked_to_the_day(aloud, monkeypatch):
    from app.db.models.pilot_event import PilotEvent
    from app.services.jour import ear as listening

    assert aloud.client.get("/api/v1/jour/games", headers=aloud.headers).json()["aloud"] is True
    answer, ear = aloud.hear("J'ai faim.", where="games")
    assert answer.json() == {"text": "J’ai faim."} and ear.asked[0]["model"] == listening.MODEL
    # nothing about the answer is in the hint: it would hear what is right instead of what was said
    assert ear.asked[0]["prompt"] == listening.NAMES
    row = aloud.db.query(PilotEvent).filter(PilotEvent.entity_type == listening.GAMES_ENTITY_TYPE).one()
    assert len(row.entity_id) == 10
    monkeypatch.setattr(listening, "MAX_USD_PER_DAY_OF_GAMES", 0.0001)
    answer, ear = aloud.hear("J'ai faim.", where="games")
    assert (answer.status_code, ear.asked) == (429, [])
    assert aloud.hear("Oui.")[0].status_code == 200, "the day's round has an allowance of its own"
    assert aloud.hear("Oui.", where="games", who={})[0].status_code in (401, 403)
