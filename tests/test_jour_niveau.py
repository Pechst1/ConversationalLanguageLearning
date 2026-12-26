"""«Le jour», the way up: whoever plays only this session can reach the next level.

What counts for a rule, what the round brings back, and the exam that closes the level.
"""
from __future__ import annotations

import random
from datetime import UTC, datetime, timedelta
from itertools import islice
from types import SimpleNamespace
from uuid import UUID

import pytest
from fastapi.testclient import TestClient

from app.core.srs.memory import Evidence, EvidenceFormat
from app.db.models.atelier import AtelierSession
from app.db.models.grammar import GrammarConcept, UserGrammarProgress
from app.db.models.session import LearningSession, WordInteraction
from app.db.models.user import User
from app.services import item_bank
from app.services.concept_life import held_conditions, note_concept_evidence
from app.services.jour import examen, niveau, practice, talk
from app.services.jour.items import RIGHT, grade, rule_item
from app.services.jour.standing import standing
from app.services.kept_words import SCENE_LEXICON_INTERACTION_TYPE
from app.services.level_checkpoint import mark_ready
from app.services.level_coverage import READ_MIN_SENTENCES, band_unit_ids, band_words
from tests.test_atelier import _token
from tests.test_jour import (  # noqa: F401 - the fixture
    RULE,
    _learner,
    _open,
    _progress,
    _word,
    catalog,
)

BAND = "A2.1"
PRONOUNS = [
    "FR2_A21_COD", "FR2_A21_COI", "FR2_A21_Y_PLACE", "FR2_A21_EN_QUANTITY", "FR2_A22_PRONOUN_POSITION", "FR2_B11_DOUBLE_PRONOUNS",
]


def _concept(db, external_id: str = RULE) -> GrammarConcept:
    return db.query(GrammarConcept).filter(GrammarConcept.external_id == external_id).one()


def _met(db, user, concept, *, days_ago: float, **more) -> UserGrammarProgress:
    then = datetime.now(UTC) - timedelta(days=days_ago)
    row = UserGrammarProgress(
        user_id=user.id, concept_id=concept.id, reps=3, state="review", introduced_at=then, last_review=then, forge_rung=3, **more
    )
    db.add(row)
    db.commit()
    return row


@pytest.mark.parametrize("external_id", PRONOUNS)
@pytest.mark.parametrize("native", ["de", "en"])
def test_a_rule_about_pronouns_is_asked_with_what_was_said_before(external_id, native):
    built = [
        item
        for unit in item_bank.units_for_external_id(external_id)
        for bare in islice(item_bank.default_bank().sample(unit, random.Random(3)), 12)
        if (item := rule_item(bare, concept_id=1, native=native))
    ]
    assert len(built) >= 8
    asked = [item for item in built if item["tr"].startswith("«")]
    assert asked, "the question stands beside the meaning"
    for item in asked:
        before = item["tr"][1:item["tr"].index("»")].strip()
        assert before not in item["fr"] and before.endswith(("?", ".", "!"))
        assert all(grade(item, fmt, item["fr"]) == RIGHT for fmt in ("tiles", "write", "fix")) and grade(item, "choose", item["w"]) == RIGHT
        assert item["wrong"] is None or before not in item["wrong"]


@pytest.mark.parametrize("native", ["de", "en"])
def test_an_order_keeps_the_thing_it_is_about(native):
    """«La valise ? Ouvre-la !» is said by one person: no half of it stands in the other language."""

    unit = "FR2_A22_IMPERATIVE_PRONOUNS"
    bares = list(islice(item_bank.default_bank().sample(unit, random.Random(3)), 60))
    built = {bare.frame_id: item for bare in bares if (item := rule_item(bare, concept_id=1, native=native))}
    assert set(built) == {"imp-tu", "imp-vous", "imp-neg"}, "one person, several, and «ne … pas»"
    for item in built.values():
        assert "«" not in item["tr"] and item["tr"].count("?") == item["fr"].count("?") == 1
        assert item["tr"].endswith("!") and item["a"].count("?") == 1
        assert all(grade(item, fmt, item["fr"]) == RIGHT for fmt in ("tiles", "write", "fix")) and grade(item, "choose", item["w"]) == RIGHT
        assert item["wrong"] and grade(item, "fix", item["wrong"]) != RIGHT
    english = [bare.en for bare in bares if bare.sentence.startswith(("L'affiche", "Le tableau", "La photo", "L'exposition"))]
    assert english and not any("watch" in said for said in english), "a poster is looked at"


def test_a_sentence_written_whole_is_the_learners_own_and_a_tapped_one_is_not(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    row = _met(db, user, _concept(db), days_ago=16)
    opened, session = _open(db, user)
    rule = next(r for r in opened["rules"] if r["concept_id"] == row.concept_id)
    assert rule["write"] and sum(r["write"] for r in opened["rules"]) == 1, "one sentence a day"

    one, two = rule["items"][:2]
    practice.record_answers(db, user=user, session=session, answers=[{"id": one["id"], "format": "tiles", "answer": one["fr"]}])
    db.refresh(row)
    assert row.free_use_first_at is None
    practice.record_answers(db, user=user, session=session, answers=[{"id": two["id"], "format": "write", "answer": two["fr"]}])
    db.refresh(row)
    assert row.free_use_first_at is not None and row.held_at is None

    # A second one counts a week later, and then the rule is held for good.
    now = datetime.now(UTC)
    assert not niveau.owes_sentence(row, now=now + timedelta(days=3)) and niveau.owes_sentence(row, now=now + timedelta(days=8))
    later, session = _open(db, user, now=now + timedelta(days=8))
    rule = next(r for r in later["rules"] if r["concept_id"] == row.concept_id)
    assert rule["write"]
    last = rule["items"][-1]
    practice.record_answers(db, user=user, session=session, answers=[{"id": last["id"], "format": "write", "answer": last["fr"]}], now=now + timedelta(days=8))
    db.refresh(row)
    assert row.held_at is not None and all(held_conditions(row))


def test_a_sentence_in_a_conversation_counts_where_it_stands(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    row = _met(db, user, _concept(db), days_ago=3)

    def said(text, better=None):
        used = niveau.note_sentence(db, user=user, text=text, better=better)
        return row.concept_id in used

    assert not said("J'ai mangé."), "two words are not a sentence"
    assert not said("Je mange une pomme rouge.")
    assert not said("Hier j'ai mangé une pomme.", better="Hier, je mangeais une pomme."), "the form itself was put right"
    assert row.free_use_first_at is None
    assert said("Hier j'ai mangé un pomme.", better="Hier, j'ai mangé une pomme."), "the mistake is somewhere else"
    assert row.free_use_first_at is not None


def test_only_the_first_answer_without_help_counts_in_a_conversation(client: TestClient, catalog, monkeypatch):  # noqa: F811
    headers = {"Authorization": f"Bearer {_token(client)}"}
    url = f"/api/v1/jour/practice/{client.post('/api/v1/jour/practice', headers=headers, json={'day': 2, 'rules': [RULE], 'words': []}).json()['id']}"
    user = catalog.get(User, catalog.query(AtelierSession).filter_by(id=UUID(url.rsplit('/', 1)[1])).one().user_id)
    row = catalog.query(UserGrammarProgress).filter_by(user_id=user.id, concept_id=_concept(catalog).id).one_or_none() or UserGrammarProgress(user_id=user.id, concept_id=_concept(catalog).id)
    row.reps = 3
    catalog.add(row)
    catalog.commit()
    monkeypatch.setattr(talk, "_ask", lambda *_a, **_k: SimpleNamespace(content='{"on": true, "fr": "Bon.", "tr": "Gut."}', cost=0.0, model="m", provider="p", total_tokens=1))

    def say(turn, **more):
        client.post(f"{url}/talk", headers=headers, json={"talk": "marchand-2", "turn": turn, "text": "Hier j'ai mangé une pomme.", **more})
        catalog.refresh(row)
        return row.free_use_first_at is not None

    assert not say(1, helped=True) and not say(1, again=True)
    assert say(2)


def test_the_round_brings_back_the_rules_that_lack_something(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    now = datetime.now(UTC)
    mine = [c for c in db.query(GrammarConcept).filter(GrammarConcept.id.in_(band_unit_ids(db, BAND))).order_by(GrammarConcept.id) if practice._practised(c)][:4]
    waiting, done, resting, longest = mine
    _met(db, user, waiting, days_ago=16)
    _met(db, user, longest, days_ago=20)
    _met(db, user, done, days_ago=60, held_at=now, free_use_first_at=now, spaced_success_at=now)
    _met(db, user, resting, days_ago=3, free_use_first_at=now - timedelta(days=3))
    assert niveau.owing(db, user, band=BAND, now=now) == [longest.id, waiting.id]
    opened = practice.open_round(db, user=user, day=500, rules=[], words=[], now=now)
    asked = [r["concept_id"] for r in opened["rules"]]
    assert set(asked) <= {longest.id, waiting.id} | {r["concept_id"] for r in opened["rules"] if r["is_new"]}
    assert {longest.id, waiting.id} & set(asked)


def test_standing_says_what_each_rule_still_needs(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    now = datetime.now(UTC)
    concept = _concept(db)
    row = _met(db, user, concept, days_ago=2)
    where = standing(db, user=user)
    step = next(s for s in where["rules"]["steps"] if s["id"] == concept.id)
    needs = {need["what"]: need for need in step["needs"]}
    assert step["title"] in where["rules"]["shaky_list"]
    assert needs["write"] == {"what": "write", "times": 2, "on": None}
    assert needs["pause"]["on"] > now.date().isoformat(), "two weeks have to pass first"
    level = where["level"]
    assert level["exam"] == {"state": "locked", "retry_on": None, "tasks": 10, "pass": 8}
    assert level["rules"]["total"] >= level["rules"]["practised"] >= level["rules"]["required"] > 0

    note_concept_evidence(row, Evidence(EvidenceFormat.PRODUCE, correct=True, assisted=False), now=now)
    db.commit()
    step = next(s for s in standing(db, user=user)["rules"]["steps"] if s["id"] == concept.id)
    write = next(need for need in step["needs"] if need["what"] == "write")
    assert write["times"] == 1 and write["on"] > now.date().isoformat()


# -- the exam ----------------------------------------------------------------------


def _ready(db, user, *, practised: int = 14, read: int = 0) -> None:
    """The level's words and rules are there: some of each to ask about, and the exam open."""

    now = datetime.now(UTC)
    book = LearningSession(user_id=user.id, planned_duration_minutes=10)
    db.add(book)
    db.flush()
    for i, lemma in enumerate(sorted(band_words(BAND))[: practised + read]):
        word = _word(db, lemma, f"Wort {i}", rank=900 + i, example=f"Voici {lemma} ici.")
        word.example_translation = f"Hier ist Wort {i}."
        if i < practised:
            _progress(db, user, word, days_ago=1, stability=90, due_in=40)
            continue
        for day in range(READ_MIN_SENTENCES):
            db.add(WordInteraction(
                session_id=book.id, user_id=user.id, word_id=word.id, interaction_type=SCENE_LEXICON_INTERACTION_TYPE,
                context_sentence=f"{lemma} {day}", created_at=now - timedelta(days=day + 1),
            ))
    concepts = [c for c in db.query(GrammarConcept).filter(GrammarConcept.id.in_(band_unit_ids(db, BAND))).order_by(GrammarConcept.id) if practice._practised(c)]
    for concept in concepts[:12]:
        _met(db, user, concept, days_ago=40, held_at=now)
    mark_ready(db, user.id, BAND, now=now)
    db.commit()


def _answers(db, exam: dict, *, wrong: int) -> dict[str, str]:
    meta = db.get(AtelierSession, UUID(exam["id"])).quote_payload["examen"]["tasks"]
    right = {t["id"]: t["accept"][0] if t["ask"] == "word" else t["item"]["w"] if t["ask"] == "gap" else t["fr"] for t in meta}
    return {key: "" if at < wrong else answer for at, (key, answer) in enumerate(right.items())}


def test_the_exam_opens_with_the_level_and_shows_no_answer(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    with pytest.raises(examen.NotOpen):
        examen.open_exam(db, user=user)
    _ready(db, user)
    exam = examen.open_exam(db, user=user)
    db.commit()
    assert (len(exam["tasks"]), exam["pass"], exam["band"]) == (10, 8, BAND)
    assert [t["ask"] == "word" for t in exam["tasks"]] == [True, False] * 5
    for task in exam["tasks"]:
        assert set(task) == {"id", "ask", "a", "b", "tr", "word", "verb", "wrong"} and task["tr"]
        gap = f"{task['a']} ___ {task['b']}"
        assert task["ask"] != "gap" or task["verb"], f"{gap} can be filled in more than one way"
        assert task["wrong"] if task["ask"] == "fix" else task["wrong"] is None
    assert examen.open_exam(db, user=user) == exam, "left and opened again it is the same one"


@pytest.mark.parametrize(("practised", "read", "words"), [(2, 6, 5), (0, 8, 5), (3, 0, 3), (0, 0, 0)])
def test_the_exam_opens_for_whoever_knows_the_words_from_reading(catalog, practised, read, words):  # noqa: F811
    """Read words count for the level, so the exam asks them; where words run out, it asks more rules."""

    db, user = catalog, _learner(catalog)
    _ready(db, user, practised=practised, read=read)
    exam = examen.open_exam(db, user=user)
    db.commit()
    assert (len(exam["tasks"]), sum(t["ask"] == "word" for t in exam["tasks"])) == (10, words)
    assert len({t["id"] for t in exam["tasks"]}) == 10
    session = examen.exam_of(db, user=user, exam_id=UUID(exam["id"]))
    assert examen.hand_in(db, user=user, session=session, answers=_answers(db, exam, wrong=0))["right"] == 10


@pytest.mark.parametrize(("gap", "verb", "one"), [
    ("prend", "prendre", True), ("a fini", "finir", True), ("Elles ont fini", "finir", False), ("On voyage", "voyager", False),
    ("Je voudrais", None, False), ("Marin et Lila se sont levés", "lever", False),
])
def test_a_gap_is_only_asked_where_one_answer_is_right(gap, verb, one):
    assert examen._one_answer({"w": gap, "verb": verb}) is one


def test_a_mistake_left_as_it_stood_is_never_a_typo():
    item = {"accept": ["Ils prennent mon vélo."], "fill": ["prennent"], "traps": ["prendent"], "strict": False}
    task = {"id": "r:1", "ask": "fix", "wrong": "Ils prendent mon vélo.", "fr": "Ils prennent mon vélo.", "tr": "", "item": item}
    assert not examen._mark(task, "ils prendent mon vélo")["ok"]
    assert examen._mark(task, "Ils prennent mon velo")["ok"]


def test_eight_of_ten_move_the_level_and_the_exam_counts_once(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    _ready(db, user)
    exam = examen.open_exam(db, user=user)
    session = examen.exam_of(db, user=user, exam_id=UUID(exam["id"]))
    result = examen.hand_in(db, user=user, session=session, answers=_answers(db, exam, wrong=2))
    db.commit()
    assert (result["passed"], result["right"], result["next"], result["retry_on"]) == (True, 8, "A2.2", None)
    assert user.cefr_estimate == "A2.2" and standing(db, user=user)["level"]["band"] == "A2.2"
    assert examen.hand_in(db, user=user, session=session, answers={}) == result
    with pytest.raises(examen.NotOpen):
        examen.open_exam(db, user=user)


def test_seven_of_ten_come_back_after_a_week_and_cost_nothing(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    _ready(db, user)
    exam = examen.open_exam(db, user=user)
    session = examen.exam_of(db, user=user, exam_id=UUID(exam["id"]))
    held = db.query(UserGrammarProgress).filter(UserGrammarProgress.user_id == user.id, UserGrammarProgress.held_at.isnot(None)).count()
    result = examen.hand_in(db, user=user, session=session, answers=_answers(db, exam, wrong=3))
    db.commit()
    assert (result["passed"], result["right"]) == (False, 7) and user.cefr_estimate == BAND
    assert db.query(UserGrammarProgress).filter(UserGrammarProgress.user_id == user.id, UserGrammarProgress.held_at.isnot(None)).count() == held
    where = standing(db, user=user)["level"]["exam"]
    assert where["state"] == "failed" and where["retry_on"] == result["retry_on"]
    with pytest.raises(examen.NotOpen):
        examen.open_exam(db, user=user)

    from app.db.models.cefr import UserLevelCheckpoint

    row = db.query(UserLevelCheckpoint).filter_by(user_id=user.id, band=BAND).one()
    row.retry_after = datetime.now(UTC) - timedelta(minutes=1)
    db.commit()
    assert examen.open_exam(db, user=user)["id"] != exam["id"], "another one, not the same questions"


def test_the_exam_over_the_api_belongs_to_one_learner(client: TestClient, catalog):  # noqa: F811
    headers = {"Authorization": f"Bearer {_token(client)}"}
    assert client.post("/api/v1/jour/exam", headers=headers).status_code == 409
    user = catalog.query(User).order_by(User.created_at.desc()).first()
    user.native_language, user.cefr_estimate, user.proficiency_level = "de", BAND, "A2"
    _ready(catalog, user)
    exam = client.post("/api/v1/jour/exam", headers=headers).json()
    body = {"answers": [{"id": key, "answer": answer} for key, answer in _answers(catalog, exam, wrong=0).items()]}
    theirs = {"Authorization": f"Bearer {_token(client)}"}
    assert client.post(f"/api/v1/jour/exam/{exam['id']}", headers=theirs, json=body).status_code == 404
    result = client.post(f"/api/v1/jour/exam/{exam['id']}", headers=headers, json=body).json()
    assert result["passed"] and result["right"] == 10
