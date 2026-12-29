"""The games are played with the learner's own mistakes, and nothing in them is written down."""
from __future__ import annotations

from datetime import UTC, datetime, timedelta

from fastapi.testclient import TestClient

from app.db.models.atelier import AtelierSession
from app.db.models.feedback import UserFeedbackReport
from app.db.models.gold import GoldLedgerEntry
from app.db.models.grammar import GrammarConcept, UserGrammarProgress
from app.db.models.progress import ReviewLog
from app.services.jour import practice
from app.services.jour.jeux import ITEMS, MINE, RULES, play
from app.services.jour.practice import DONE, KEY
from app.services.streak import local_today
from tests.test_atelier import _token
from tests.test_jour import (  # noqa: F401 - the catalogue is a fixture
    _learner,
    _open,
    _progress,
    _word,
    catalog,
)
from tests.test_jour_retour import SISTER, _entry

NOW = datetime.now(UTC)


def _met(db, user, external_id: str, *, stability: float, held: bool = False) -> GrammarConcept:
    concept = db.query(GrammarConcept).filter(GrammarConcept.external_id == external_id).one()
    db.add(UserGrammarProgress(user_id=user.id, concept_id=concept.id, reps=3, stability=stability, introduced_at=NOW - timedelta(days=20), held_at=NOW if held else None))
    db.commit()
    return concept


def _said(db, user, *entries: dict, ago: int) -> None:
    day = NOW - timedelta(days=ago)
    # the day as it is where the learner is: at 23:30 UTC it is tomorrow in Paris
    here = local_today(user, day)
    db.add(AtelierSession(user_id=user.id, selected_concept_ids=[], recap_payload={}, status=DONE, started_at=day, quote_payload={KEY: {"day": 100 + ago, "date": here.isoformat(), "words": [], "talks": {"margaux-3": list(entries)}}}))
    db.commit()


def test_whoever_begins_has_nothing_to_play_with_yet_and_the_phone_fills_it_up(catalog):  # noqa: F811
    assert play(catalog, user=_learner(catalog)) == {"words": [], "rules": [], "mine": []}


def test_a_sentence_that_was_wrong_lies_on_top_until_it_is_right(catalog):  # noqa: F811
    user = _learner(catalog)
    opened, session = _open(catalog, user)
    rule = opened["rules"][0]
    bad, good = rule["items"][0], rule["items"][1]
    practice.record_answers(catalog, user=user, session=session, answers=[
        {"id": bad["id"], "format": "type", "answer": bad["traps"][0]}, {"id": good["id"], "format": "type", "answer": good["w"]},
    ])
    catalog.commit()
    first = play(catalog, user=user)["rules"][0]
    assert first["title"] == rule["title"] and first["card"] == rule["card"]
    assert [item["id"] for item in first["items"] if item.get("missed")] == [bad["id"]]
    assert first["items"][0]["id"] == bad["id"] and len(first["items"]) == ITEMS
    assert len({item["id"] for item in first["items"]}) == ITEMS, "no sentence stands there twice"


def test_the_weakest_rules_come_first_and_one_that_is_held_last(catalog):  # noqa: F811
    user = _learner(catalog)
    held = _met(catalog, user, "FR2_A21_PC_AVOIR", stability=1.0, held=True)
    strong = _met(catalog, user, "FR2_A22_IMPARFAIT", stability=30.0)
    weak = _met(catalog, user, "FR2_A21_PC_ETRE", stability=2.0)
    catalog.query(UserGrammarProgress).filter_by(concept_id=held.id).update({"free_use_first_at": NOW, "free_use_last_at": NOW, "spaced_success_at": NOW})
    catalog.commit()
    units = [rule["unit"] for rule in play(catalog, user=user)["rules"]]
    assert units == [weak.external_id, strong.external_id, held.external_id] and len(units) <= RULES


def test_words_that_are_not_safe_come_and_a_missed_one_first(catalog):  # noqa: F811
    user = _learner(catalog)
    shaky = _word(catalog, "tiroir", "die Schublade", rank=10, gender="m")
    missed = _word(catalog, "clé", "der Schlüssel", rank=11, gender="f")
    _progress(catalog, user, shaky, days_ago=30, stability=2.0)
    _progress(catalog, user, missed, days_ago=9, stability=9.0)
    _word(catalog, "ailleurs", "anderswo", rank=12)
    day = NOW.date().isoformat()
    card = {"id": f"w:{missed.id}", "word_id": missed.id, "kind": "due"}
    catalog.add(AtelierSession(user_id=user.id, selected_concept_ids=[], recap_payload={}, status=DONE, started_at=NOW, quote_payload={KEY: {"day": 1, "date": day, "words": [card], "answers": {card["id"]: {"format": "type", "result": "wrong"}}}}))
    catalog.commit()
    words = play(catalog, user=user)["words"]
    assert [(word["fr"], word["missed"]) for word in words] == [("clé", True), ("tiroir", False)], "a word nobody has met is not asked"
    assert words[0] == {"id": f"w:{missed.id}", "fr": "clé", "gender": "f", "number": None, "tr": "der Schlüssel", "missed": True}


def test_a_word_that_is_right_now_is_not_missed_because_of_an_older_check(catalog):  # noqa: F811
    from app.services.jour.jeux import _missed

    def day(ago: int, result: str, **cards) -> AtelierSession:
        [card] = [card for some in cards.values() for card in some]
        return AtelierSession(started_at=NOW - timedelta(days=ago), quote_payload={KEY: {**cards, "answers": {card["id"]: {"format": "type", "result": result}}}})

    check, card = {"id": "c:7", "word_id": 7}, {"id": "w:7", "word_id": 7}
    assert _missed([day(1, "right", words=[card]), day(4, "wrong", check=[check])]) == ([], set())
    assert _missed([day(1, "wrong", check=[check]), day(4, "right", words=[card])]) == ([], {7})


def test_the_learners_own_mistakes_come_from_tomorrow_on_and_never_a_disputed_one(catalog):  # noqa: F811
    user, other = _learner(catalog), _learner(catalog)
    _said(catalog, user, _entry(), ago=0)
    assert play(catalog, user=user)["mine"] == []
    _said(catalog, user, _entry(), ago=5)
    [own] = play(catalog, user=user)["mine"]
    assert (own["was"], own["fr"], own["who"]) == (SISTER["said"], SISTER["better"], "Margaux")
    assert play(catalog, user=other)["mine"] == []
    for ago in range(6, 20):
        _said(catalog, user, _entry(better=f"Ma sœur est grande et {ago}.", said=f"Ma sœur est grand et {ago}."), ago=ago)
    assert len(play(catalog, user=user)["mine"]) == MINE
    catalog.add(UserFeedbackReport(user_id=user.id, category="looks_wrong", route="/jour", screen="jour", context_payload={"correction": {"corrected_fr": SISTER["better"]}}))
    catalog.commit()
    assert SISTER["better"] not in [one["fr"] for one in play(catalog, user=user)["mine"]]


def test_the_api_gives_them_and_writes_nothing(client: TestClient, catalog):  # noqa: F811
    token = _token(client)
    headers = {"Authorization": f"Bearer {token}"}
    before = [catalog.query(model).count() for model in (AtelierSession, UserGrammarProgress, ReviewLog, GoldLedgerEntry)]
    body = client.get("/api/v1/jour/games", headers=headers)
    assert body.status_code == 200 and set(body.json()) == {"words", "rules", "mine", "aloud"}
    assert [catalog.query(model).count() for model in (AtelierSession, UserGrammarProgress, ReviewLog, GoldLedgerEntry)] == before
    assert client.get("/api/v1/jour/games").status_code == 401
