"""A sentence of the learner's own comes back: which one, when, with which mistake, and what it never moves."""
from __future__ import annotations

import json
from datetime import UTC, datetime, timedelta
from types import SimpleNamespace
from uuid import UUID

import pytest
from fastapi.testclient import TestClient

from app.db.models.atelier import AtelierSession
from app.db.models.feedback import UserFeedbackReport
from app.db.models.user import User
from app.services.jour import practice, retour, talk
from app.services.jour.practice import DONE, KEY
from tests.test_atelier import _token
from tests.test_jour import (  # noqa: F401 - the catalogue is a fixture
    _learner,
    _say,
    _Voice,
    catalog,
)

NOW = datetime(2026, 12, 20, 9, 0, tzinfo=UTC)
SISTER = {"said": "Ma sœur est grand.", "better": "Ma sœur est grande.", "hint": "Mann oder Frau?", "why": "«grand» wird zu «grande»."}


def _entry(turn: int = 0, **more) -> dict:
    return {"turn": turn, "on": True, "fr": "Ah.", "clip": None, "helped": False, "spoken": False, **SISTER, **more}


def _said(db, user, *entries: dict, ago: int, key: str = "margaux-3") -> AtelierSession:
    day = NOW - timedelta(days=ago)
    session = AtelierSession(user_id=user.id, selected_concept_ids=[], recap_payload={}, status=DONE, started_at=day, quote_payload={KEY: {"day": 100 + ago, "date": day.date().isoformat(), "words": [], "talks": {key: list(entries)}}})
    db.add(session)
    db.commit()
    return session


def _open(db, user, *, after: int = 0, day: int = 1):
    now = NOW + timedelta(days=after)
    opened = practice.open_round(db, user=user, day=day, now=now)
    session = practice.round_of(db, user=user, round_id=UUID(opened["id"]))
    session.started_at = now
    db.commit()
    return opened["retour"], session


def _mend(db, user, session, text: str) -> str:
    [result] = practice.record_answers(db, user=user, session=session, answers=[{"id": session.quote_payload[KEY]["retour"]["id"], "format": "fix", "answer": text}], now=NOW).values()
    db.commit()
    return result


# -- which mistake is left in ----------------------------------------------------


@pytest.mark.parametrize(
    ("said", "better", "shown"),
    [
        ("les enfants vont demander des questions", "Les enfants vont poser des questions.", "Les enfants vont demander des questions."),
        ("Je cherche mon chat dans escalier", "Je cherche mon chat dans l’escalier.", "Je cherche mon chat dans escalier."),
        ("Je veux aller à la maison là maintenant", "Je veux aller à la maison maintenant.", "Je veux aller à la maison là maintenant."),
        ("Je pas aime le café noir", "Je n’aime pas le café noir.", "Je pas aime le café noir."),
        ("Elle a oublié clé", "Elle a oublié la clé.", "Elle a oublié clé."),
    ],
)
def test_the_sentence_comes_back_as_it_was_said(said, better, shown):
    assert retour.exercise({"said": said, "better": better})["was"] == shown


def test_of_several_mistakes_the_one_that_is_explained_is_left_in():
    entry = {"said": "j'ai vu une chat dans la escalier noir hier", "better": "J’ai vu un chat dans l’escalier noir hier.", "hint": "Männlich oder weiblich?"}
    made = retour.exercise({**entry, "why": "Es heißt «un», nicht «une»."})
    assert made["was"] == "J’ai vu une chat dans l’escalier noir hier." and made["hint"] == "Männlich oder weiblich?"
    vague = retour.exercise({**entry, "why": "Achte auf die Artikel."})
    assert vague["was"] == made["was"] and vague["hint"] is None and vague["why"] is None, "a hint for another place would mislead"


@pytest.mark.parametrize(
    ("said", "better"),
    [
        ("Parce que il est toujour dans la rôle d’imppresionant", "Parce qu’il est toujours dans le rôle d’impressionner."),
        ("Qu’est-ce que vous avez dit quoi même ?", "Qu’est-ce que vous vous êtes dit ?"),
        ("Je manque mon frère", "Mon frère me manque."),
        ("Ma mere est la.", "Ma mère est là."),
        ("J'ai pas faim ce soir", "Je n’ai pas faim ce soir."),
        ("personne me parle dans cet escalier", "Personne ne me parle dans cet escalier."),
        ("", ""),
    ],
)
def test_a_guess_an_accent_and_the_way_people_talk_do_not_come_back(said, better):
    assert retour.exercise({"said": said, "better": better, "spoken": False}) is None


@pytest.mark.parametrize(
    ("was", "fr", "heard"),
    [("parlé", "parler", False), ("mange", "manges", False), ("est", "et", False), ("grand", "grande", True), ("un", "une", True), ("la", "le", True), ("demander", "poser", True)],
)
def test_what_was_said_aloud_comes_back_only_where_the_mistake_can_be_heard(was, fr, heard):
    said, better = f"Je dis {was} avec toi", f"Je dis {fr} avec toi."
    assert bool(retour.exercise({"said": said, "better": better, "spoken": True})) is heard
    assert bool(retour.exercise({"said": said, "better": better})) is heard, "an older round does not say"
    assert retour.exercise({"said": said, "better": better, "spoken": False})


# -- when --------------------------------------------------------------------------


@pytest.mark.parametrize(("ago", "comes"), [(0, False), (1, False), (2, True), (14, True), (15, False)])
def test_it_comes_after_two_days_and_not_after_two_weeks(catalog, ago, comes):  # noqa: F811
    user = _learner(catalog)
    _said(catalog, user, _entry(), ago=ago)
    back, _session = _open(catalog, user)
    assert (back is not None) is comes
    if comes:
        assert back == {"id": f"s:{(NOW - timedelta(days=ago)).date()}:margaux-3:0", "who": "Margaux", "on": (NOW - timedelta(days=ago)).date().isoformat(), "was": SISTER["said"], "fr": SISTER["better"], "hint": SISTER["hint"], "why": SISTER["why"]}


def test_mended_alone_it_comes_once_more_a_week_later_and_then_is_done(catalog):  # noqa: F811
    user = _learner(catalog)
    _said(catalog, user, _entry(), ago=2)
    first, session = _open(catalog, user)
    assert _mend(catalog, user, session, "ma soeur est grande".replace("oe", "œ")) == "right"
    assert _open(catalog, user, after=6)[0] is None
    again, session = _open(catalog, user, after=7)
    assert again["id"] == first["id"]
    assert _mend(catalog, user, session, "Ma sœur est grande.") == "right"
    assert _open(catalog, user, after=20)[0] is None


def test_not_mended_it_comes_after_two_days_and_not_for_ever(catalog):  # noqa: F811
    user = _learner(catalog)
    _said(catalog, user, _entry(), ago=2)
    for after in (0, 2, 4, 6):
        back, session = _open(catalog, user, after=after)
        assert back is not None, after
        assert _mend(catalog, user, session, "") == "open", "no answer is not a mistake"
        assert _open(catalog, user, after=after + 1)[0] is None
    assert all(_open(catalog, user, after=after)[0] is None for after in (8, 12))


def test_a_sentence_that_was_shown_and_not_answered_is_still_owed(catalog):  # noqa: F811
    user = _learner(catalog)
    _said(catalog, user, _entry(), ago=2)
    assert _open(catalog, user)[0] and _open(catalog, user, after=1)[0]


# -- which one ---------------------------------------------------------------------


def test_one_a_day_the_one_on_its_way_first_then_what_was_not_mended_at_once(catalog):  # noqa: F811
    user = _learner(catalog)
    _said(catalog, user, _entry(said="Mon sœur est là.", better="Ma sœur est là."), ago=5, key="camille-4")
    back, session = _open(catalog, user)
    assert back["who"] == "Camille"
    _mend(catalog, user, session, "")
    _said(catalog, user, _entry(mended=True), ago=-1)
    _said(catalog, user, _entry(mended=False), ago=2)
    assert _open(catalog, user, after=2)[0]["who"] == "Camille"
    _mend(catalog, user, _open(catalog, user, after=2)[1], "Ma sœur est là.")
    assert _open(catalog, user, after=3)[0]["on"] == "2026-12-18", "not the one from yesterday, which was mended there and then"


@pytest.mark.parametrize(
    ("entry", "key"),
    [
        (_entry(on=False), "margaux-3"),
        (_entry(helped=True), "margaux-3"),
        (_entry(better=None), "margaux-3"),
        # whom somebody misses is nobody's exercise
        (_entry(turn=2), "marchand-2"),
        (_entry(), "nobody-1"),
    ],
)
def test_what_never_comes_back(catalog, entry, key):  # noqa: F811
    user = _learner(catalog)
    _said(catalog, user, entry, ago=2, key=key)
    assert _open(catalog, user)[0] is None


def test_a_correction_the_learner_has_called_wrong_never_comes_back(catalog):  # noqa: F811
    user = _learner(catalog)
    _said(catalog, user, _entry(), ago=2)
    report = {"category": "looks_wrong", "route": "/jour", "screen": "jour"}
    catalog.add(UserFeedbackReport(user_id=user.id, context_payload={"correction": {"corrected_fr": "Autre chose."}}, **report))
    catalog.commit()
    assert _open(catalog, user, day=2)[0]
    catalog.add(UserFeedbackReport(user_id=user.id, context_payload={"correction": {"corrected_fr": SISTER["better"]}}, **report))
    catalog.commit()
    assert _open(catalog, user, day=3)[0] is None


def test_the_sentence_of_somebody_else_stays_with_them(catalog):  # noqa: F811
    mine, theirs = _learner(catalog), _learner(catalog)
    _said(catalog, theirs, _entry(), ago=2)
    assert _open(catalog, mine)[0] is None


# -- what it costs and what it moves -----------------------------------------------


def test_it_takes_the_place_of_a_few_cards(catalog, monkeypatch):  # noqa: F811
    user = _learner(catalog)
    deck = [{"id": f"w:{n}", "word_id": n, "kind": "due"} for n in range(90)]
    monkeypatch.setattr(practice, "_word_cards", lambda *_a, **_k: list(deck))
    full = len(_open(catalog, user)[1].quote_payload[KEY]["words"])
    _said(catalog, user, _entry(), ago=1)
    assert len(_open(catalog, user, after=1)[1].quote_payload[KEY]["words"]) == full - retour.CARDS


def test_it_counts_for_nothing_but_itself(catalog, monkeypatch):  # noqa: F811
    user = _learner(catalog)
    _said(catalog, user, _entry(), ago=2)
    _back, session = _open(catalog, user)
    for moved in ("_file_word", "_file_rule"):
        monkeypatch.setattr(practice, moved, lambda *_a, **_k: pytest.fail("a sentence of one's own proves nothing"))
    assert _mend(catalog, user, session, SISTER["better"]) == "right"
    assert _mend(catalog, user, session, "x") == "right", "the first answer is the one that counts"
    key = session.quote_payload[KEY]["retour"]["id"]
    assert practice.gold_of(session, [key]) == 0


def test_the_second_round_of_a_day_has_none(catalog):  # noqa: F811
    user = _learner(catalog)
    _said(catalog, user, _entry(), ago=2)
    _back, session = _open(catalog, user)
    _mend(catalog, user, session, SISTER["better"])
    assert _open(catalog, user, day=2)[0] is None


# -- what is kept of a mistake -----------------------------------------------------


def test_the_whole_mistake_is_kept_and_whether_it_was_mended_at_once(catalog):  # noqa: F811
    user = _learner(catalog)
    _back, session = _open(catalog, user)
    llm = _Voice({"fr": "Et elle habite où ?", "help": {"fr": "Elle habite à Lyon.", "tr": "x"}, **{key: SISTER[key] for key in ("better", "why", "hint")}})
    assert _say(catalog, user, session, llm, SISTER["said"], key="margaux-3", turn=0, helped=False, spoken=True)["better"]
    kept = session.quote_payload[KEY]["talks"]["margaux-3"][0]
    assert {key: kept[key] for key in ("said", "better", "why", "hint", "helped", "spoken")} == {**SISTER, "helped": False, "spoken": True}
    assert "mended" not in kept
    for text in ("Ma sœur est grande", "Ma sœur est grand"):
        assert practice.record_answers(catalog, user=user, session=session, answers=[{"id": "t:margaux-3:0", "format": "fix", "answer": text}]) == {"t:margaux-3:0": "right"}
    catalog.commit()
    catalog.refresh(session)
    assert session.quote_payload[KEY]["talks"]["margaux-3"][0]["mended"] is True
    assert session.quote_payload[KEY]["answers"] == {}, "it is no exercise of the day"
    assert practice.record_answers(catalog, user=user, session=session, answers=[{"id": "t:margaux-3:7", "format": "fix", "answer": "x"}, {"id": "t:", "format": "fix", "answer": "x"}]) == {}


def test_over_the_api_from_the_conversation_to_the_exercise(client: TestClient, catalog, monkeypatch):  # noqa: F811
    headers = {"Authorization": f"Bearer {_token(client)}"}
    opened = client.post("/api/v1/jour/practice", headers=headers, json={"day": 3}).json()
    assert opened["retour"] is None
    url = f"/api/v1/jour/practice/{opened['id']}"
    answer = json.dumps({"on": True, "fr": "Et elle habite où ?", "tr": "Und wo wohnt sie?", "help": {"fr": "Elle habite à Lyon.", "tr": "Sie wohnt in Lyon."}, **{key: SISTER[key] for key in ("better", "why", "hint")}})
    monkeypatch.setattr(talk, "_ask", lambda *_a, **_k: SimpleNamespace(content=answer, cost=0.0, model="m", provider="p", total_tokens=1))
    reply = client.post(f"{url}/talk", headers=headers, json={"talk": "margaux-3", "turn": 0, "text": SISTER["said"], "spoken": False}).json()["reply"]
    assert reply["better"] == SISTER["better"]
    assert client.post(f"{url}/answers", headers=headers, json={"answers": [{"id": "t:margaux-3:0", "format": "fix", "answer": "Ma sœur est grands."}]}).json()["results"] == {"t:margaux-3:0": "open"}

    session = catalog.get(AtelierSession, UUID(opened["id"]))
    catalog.refresh(session)
    ago = datetime.now(UTC) - timedelta(days=3)
    session.started_at = ago
    session.quote_payload = {**session.quote_payload, KEY: {**session.quote_payload[KEY], "date": ago.date().isoformat()}}
    catalog.commit()
    back = client.post("/api/v1/jour/practice", headers=headers, json={"day": 4}).json()
    assert back["retour"]["was"] == SISTER["said"] and back["retour"]["who"] == "Margaux"
    sent = client.post(f"/api/v1/jour/practice/{back['id']}/answers", headers=headers, json={"answers": [{"id": back["retour"]["id"], "format": "fix", "answer": SISTER["better"]}]}).json()
    assert sent == {"results": {back["retour"]["id"]: "right"}, "gold": 0}
    assert catalog.query(User).count() == 1




def test_a_long_sentence_is_no_exercise():
    many = "Ma sœur est grande et " * 8
    assert retour.exercise({"said": f"{many}ma sœur est grand.", "better": f"{many}ma sœur est grande."}) is None
