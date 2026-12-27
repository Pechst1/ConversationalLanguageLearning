"""Effort in the conversations of «Le jour»: against the learner's own usual, and the sentence a piece remembers."""
from __future__ import annotations

from datetime import UTC, datetime, timedelta
from uuid import UUID

import pytest
from fastapi.testclient import TestClient

from app.db.models.atelier import AtelierSession
from app.db.models.user import User
from app.services.achievement import CATALOGUE, quotes_for
from app.services.avatar import AvatarService
from app.services.jour.causeries import (
    LEAST,
    PLENTY,
    QUOTABLE,
    Causerie,
    causeries,
    longues,
    phrase,
)
from app.services.jour.practice import DONE, KEY
from app.services.jour.talk import book, scene
from tests.test_atelier import _token, _user

T0 = datetime(2026, 12, 1, 9, 0, tzinfo=UTC)
WORDS = "je cherche une vieille lettre bleue dans le petit café parce que mon amie pense encore souvent à cette belle histoire triste".split()


@pytest.fixture(autouse=True)
def no_luck(monkeypatch):
    monkeypatch.setattr("app.services.achievement.trouvailles", lambda *_: [])


def _said(turn: int, text: str, *, on: bool = True, better: str | None = None) -> dict:
    return {"turn": turn, "said": text, "better": better, "on": on, "fr": "Moi aussi.", "clip": None}


def _talk(db, user, key: str, entries: list[dict], *, at: int = 0) -> None:
    db.add(AtelierSession(user_id=user.id, selected_concept_ids=[], recap_payload={}, status=DONE, started_at=T0 + timedelta(days=at), quote_payload={KEY: {"day": 1, "words": [], "talks": {key: entries}}}))
    db.commit()


def _had(*words: float) -> list[Causerie]:
    return [Causerie(scene="margaux-3", who="margaux", said=(), words=n, straight=True) for n in words]


def _long(*words: float) -> list[float]:
    return [one.words for one in longues(_had(*words))]


# -- what is much --------------------------------------------------------------


def test_much_is_more_than_ones_own_usual():
    assert _long(6, 6, 6, 9) == [9], "half as much again as usual, for somebody who says little"
    assert _long(10, 10, 10, 13, 15) == [15], "the same answer is nothing special for somebody who says more"


def test_nobody_has_a_usual_after_one_or_two_conversations():
    assert _long(4, 12) == [] and _long(4, 4, 12) == []


def test_a_few_words_are_never_much_and_plenty_always_is():
    assert _long(2, 2, 2, LEAST - 1) == []
    assert _long(PLENTY) == [PLENTY] and _long(20, 20, 20, PLENTY) == [20, 20, 20, PLENTY], "whoever always says a lot is not left out"


def test_the_usual_follows_the_learner():
    assert _long(*[6] * 10, *[9] * 20)[:1] == [9] and len(_long(*[6] * 10, *[9] * 20)) < 10


# -- what is read --------------------------------------------------------------


def test_saying_the_same_word_again_and_again_is_not_more(db_session):
    user = _user(db_session)
    _talk(db_session, user, "margaux-1", [_said(0, "très " * 30), _said(1, "Oui, très très très bien")])
    assert causeries(db_session, user)[0].words == 2


def test_mistakes_do_not_count_against_it(db_session):
    user = _user(db_session)
    _talk(db_session, user, "margaux-1", [_said(0, "je a perdu mon clé", better="J’ai perdu ma clé."), _said(1, "je veut le trouver", better="Je veux la trouver.")])
    [had] = causeries(db_session, user)
    assert had.straight and had.words == 4.5
    assert phrase(had) == {"who": "Margaux", "fr": "J’ai perdu ma clé."}, "what is remembered is right"


def test_a_conversation_counts_at_its_end_and_straight_means_every_answer_at_once(db_session):
    user = _user(db_session)
    _talk(db_session, user, "marchand-2", [_said(0, "Attendez un peu !"), _said(1, "Odile va revenir.")])
    assert causeries(db_session, user) == [], "it is still going on"
    _talk(db_session, user, "marchand-2", [_said(0, "euh", on=False), _said(0, "Attendez !"), _said(1, "Odile va revenir."), _said(2, "Personne.")], at=1)
    _talk(db_session, user, "marchand-2", [_said(0, "Attendez !"), _said(2, "Personne.")], at=2)
    assert [had.straight for had in causeries(db_session, user)] == [False, False], "asked again; or one that nobody answered"
    _talk(db_session, user, "marchand-2b", [_said(0, "Attendez !"), _said(1, "Odile va revenir."), _said(2, "Personne.")], at=3)
    last = causeries(db_session, user)[-1]
    assert last.straight and last.scene == "marchand-2"


@pytest.mark.parametrize("odd", [None, [], "bonjour", [{"turn": "0", "said": "a"}], [None], [{"turn": 1, "said": None, "on": True}]])
def test_a_conversation_of_an_odd_shape_is_none(db_session, odd):
    user = _user(db_session)
    _talk(db_session, user, "margaux-1", odd)
    _talk(db_session, user, "nobody-1", [_said(0, "Bonjour."), _said(1, "Bonsoir.")])
    assert causeries(db_session, user) == []


# -- what it brings --------------------------------------------------------------


def test_five_straight_ones_and_a_long_one_bring_their_pieces(db_session):
    user = _user(db_session)
    short = [_said(0, "Je cherche Odile."), _said(1, "Elle est partie.")]
    for day in range(4):
        _talk(db_session, user, "margaux-1", short, at=day)
    state = AvatarService(db_session).state(user)
    assert not {"echarpe_longue", "eponge", "panache"} & set(state.unlocked)
    assert next(r.current for r in state.rewards if r.item == "eponge") == 4, "one sees how far it is"
    _talk(db_session, user, "margaux-1", [_said(0, " ".join(WORDS[:12])), _said(1, " ".join(WORDS[:14]))], at=5)
    state = AvatarService(db_session).state(user)
    assert {"echarpe_longue", "eponge"} <= set(state.unlocked) and "panache" not in state.unlocked
    assert {r.item: r.quote for r in state.rewards if r.quote} == {"echarpe_longue": {"who": "Margaux", "fr": " ".join(WORDS[:12])}}


# -- what is remembered -----------------------------------------------------------


def test_a_piece_remembers_what_was_said_to_that_character(db_session):
    user = _user(db_session)
    _talk(db_session, user, "marchand-2b", [_said(0, "Attendez !"), _said(1, "Votre maison est pleine de souvenirs."), _said(2, "Ma grand-mère me manque beaucoup, beaucoup.")])
    assert quotes_for(db_session, user, ["promesse_oui", "secret_dire", "sel_doux"]) == {"promesse_oui": {"who": "Monsieur Marchand", "fr": "Votre maison est pleine de souvenirs."}}


def test_a_locked_piece_says_nothing_and_the_app_gets_the_sentence(client: TestClient, db_session):
    headers = {"Authorization": f"Bearer {_token(client)}"}
    assert {r["quote"] for r in client.get("/api/v1/avatar", headers=headers).json()["rewards"]} == {None}
    owner = client.get("/api/v1/jour/state", headers=headers).json()["owner"]
    user = db_session.get(User, UUID(owner))
    _talk(db_session, user, "lucien-6", [_said(0, "Je suis un ami."), _said(1, "Une femme, toujours de dos."), _said(2, "Elle est loin.")])
    client.put("/api/v1/jour/state", headers=headers, json={"owner": owner, "rev": 0, "etat": {"v": 1, "done": {}, "chosen": {"attente": "dire"}}})
    said = {r["item"]: r["quote"] for r in client.get("/api/v1/avatar", headers=headers).json()["rewards"] if r["quote"]}
    assert said == {"enveloppe": {"who": "Lucien", "fr": "Une femme, toujours de dos."}}, "and the other way stays silent"


def test_only_answers_to_harmless_questions_are_remembered():
    talks = book()["talks"]
    scenes = {scene(key) for key in talks}
    assert set(QUOTABLE) <= scenes
    for key in talks:
        for turn in QUOTABLE.get(scene(key), ()):
            asked = talks[key]["turns"][turn]["asked"].lower()
            assert not any(word in asked for word in ("miss", "love", "sad", "embarrass", "family", "jealous", "thinking of", "thank")), f"{key}:{turn} asks for something of their own: {asked}"
    for item in CATALOGUE:
        if item.quotes:
            assert item.quotes[1] in QUOTABLE[item.quotes[0]], item.key
