"""«Le jour» in two houses: the daily practice of one language knows nothing of another one.

The second house is an invented one, with six words and one rule, and exists only here. Whatever turns up in
it that is not on this page is still secretly French; whatever it changes in the French one is a mistake.
"""
from __future__ import annotations

from datetime import UTC, datetime, timedelta
from uuid import UUID

import pytest

from app.db.models.atelier import AtelierSession
from app.db.models.grammar import GrammarConcept, UserGrammarProgress
from app.db.models.placement import PlacementSession
from app.db.models.progress import UserVocabularyProgress
from app.db.models.vocabulary import VocabularyWord
from app.services import item_bank
from app.services.core_lexicon import CORE_DECK
from app.services.jour import cours, niveau, practice, talk
from app.services.jour.items import RIGHT
from app.services.jour.standing import standing
from tests.test_jour import (  # noqa: F401 - the fixture
    RULE,
    STORY,
    _learner,
    _nailed,
    _progress,
    _word,
    catalog,
)

HOUSE, HOUSE_RULE = "qx", "QX_LIN"
WORDS = {"mabo": "das Dach", "telu": "das Wasser", "sorin": "die Treppe", "kavu": "der Hof", "nelim": "die Lampe", "poda": "der Schirm"}
EPISODE = [
    practice.StoryWord(fr="mabo", tr="das Dach", line="Ko mabo lin tavu.", line_tr="Das Dach ist alt."),
    practice.StoryWord(fr="telu", tr="das Wasser", line="Ko telu lin rasa.", line_tr="Das Wasser ist kalt."),
]


class _Bank:
    """The French bank, and six sentences of the other house's rule."""

    def __init__(self, french) -> None:
        self._french = french

    def __getattr__(self, name):
        return getattr(self._french, name)

    def sample(self, unit, rng, *, exclude=(), **more):
        if unit != HOUSE_RULE:
            yield from self._french.sample(unit, rng, exclude=exclude, **more)
            return
        for word, meaning in WORDS.items():
            yield item_bank.BankItem(
                unit=unit, frame_id=f"qx-{word}", sentence=f"Ko {word} lin tavu.", target="lin", traps=("lan", "lun"),
                wrong_sentences=(f"Ko {word} lan tavu.", f"Ko {word} lun tavu."), prefix=f"Ko {word} ", suffix=" tavu.",
                en=f"en {meaning} ist alt.", de=f"{meaning} ist alt.", scene="",
            )


@pytest.fixture
def houses(catalog, monkeypatch):  # noqa: F811
    db = catalog
    db.add(GrammarConcept(external_id=HOUSE_RULE, name="Lin", level="A1", language=HOUSE, active=True, difficulty_order=1))
    for rank, (word, de) in enumerate(WORDS.items(), start=1):
        db.add(VocabularyWord(language=HOUSE, word=word, normalized_word=word, german_translation=de, english_translation=f"en {de}",
                              frequency_rank=rank, difficulty_level=1, deck_name=CORE_DECK))
    db.commit()
    bank, units = _Bank(item_bank.default_bank()), item_bank.units_for_external_id
    monkeypatch.setattr(item_bank, "default_bank", lambda: bank)
    monkeypatch.setattr(item_bank, "units_for_external_id", lambda unit: [unit] if unit == HOUSE_RULE else units(unit))
    return db


def _french(db):
    """Somebody who has been in the French house for a while: words due, words held, rules begun, placed at B1."""

    user = _learner(db)
    for i in range(6):
        _progress(db, user, _word(db, f"dû{i}", f"fällig {i}", rank=100 + i, gender="m", example=f"Voici le dû{i}."), days_ago=9, stability=4)
    for i in range(12):
        _nailed(db, _progress(db, user, _word(db, f"su{i}", f"gekonnt {i}", rank=300 + i), days_ago=2, stability=60, due_in=30))
    then = datetime.now(UTC) - timedelta(days=20)
    # one of them from the first level, which is where everybody is in a new house
    for external_id in (RULE, "FR2_A21_COD", "FR2_A11_LE_LA"):
        concept = db.query(GrammarConcept).filter(GrammarConcept.external_id == external_id).one()
        db.add(UserGrammarProgress(user_id=user.id, concept_id=concept.id, reps=3, state="review", introduced_at=then, last_review=then, forge_rung=3,
                                   next_review=then + timedelta(days=5)))
    # met long ago, so that today's dose of new words is still whole
    db.query(UserVocabularyProgress).filter(UserVocabularyProgress.user_id == user.id).update({"created_at": then})
    db.add(PlacementSession(user_id=user.id, status="complete", estimate_level="B1.1", confidence=0.9, completed_at=then))
    db.commit()
    return user


def _play(db, user, *, language: str, day: int = 1, answers: bool = True, now: datetime | None = None, **more):
    """A round, opened and answered right from the first card to the last rule."""

    own = {"rules": [RULE], "words": STORY} if language == cours.FRENCH else {"rules": [HOUSE_RULE], "words": EPISODE}
    opened = practice.open_round(db, user=user, day=day, language=language, now=now, **{**own, **more})
    session = practice.round_of(db, user=user, round_id=UUID(opened["id"]))
    if answers:
        given = [{"id": card["id"], "format": "card", "answer": "knew"} for card in opened["words"]]
        given += [{"id": card["id"], "format": "type", "answer": card["fr"]} for card in opened["check"]]
        given += [{"id": item["id"], "format": "choose", "answer": item["w"]} for rule in opened["rules"] for item in rule["items"]]
        assert set(practice.record_answers(db, user=user, session=session, answers=given, now=now).values()) <= {RIGHT}
        practice.finish_round(db, user=user, session=session, now=now)
    db.commit()
    return opened, session


def _content(opened: dict) -> dict:
    return {key: value for key, value in opened.items() if key != "id"}


def test_the_other_house_holds_nothing_french(houses):
    db, user = houses, _french(houses)
    opened, session = _play(db, user, language=HOUSE)
    assert [card["fr"] for card in opened["words"][:2]] == ["mabo", "telu"]
    assert {card["fr"] for card in opened["words"]} <= set(WORDS)
    assert [rule["title"] for rule in opened["rules"]] == ["Lin"] and opened["rules"][0]["is_new"]
    assert all(item["unit"] == HOUSE_RULE for rule in opened["rules"] for item in rule["items"])
    assert opened["check"] == [], "what is known in French is not claimed here"
    assert practice.language_of(session) == HOUSE

    # A week on, what was learnt here comes back here: its own words, its own rule.
    later, _ = _play(db, user, language=HOUSE, day=2, words=[], now=datetime.now(UTC) + timedelta(days=9))
    assert "due" in {card["kind"] for card in later["words"]} and {card["fr"] for card in later["words"]} <= set(WORDS)
    assert {rule["title"] for rule in later["rules"]} == {"Lin"}


def test_without_a_rule_of_its_own_the_other_house_does_not_borrow_a_french_one(houses):
    db, user = houses, _french(houses)
    db.query(GrammarConcept).filter(GrammarConcept.external_id == HOUSE_RULE).one().active = False
    db.commit()
    assert _play(db, user, language=HOUSE, answers=False)[0]["rules"] == []
    assert _play(db, user, language=HOUSE, day=2, rules=[RULE], answers=False)[0]["rules"] == [], "nor when it is named"


def test_the_same_day_number_on_the_same_day_is_two_rounds(houses):
    db, user = houses, _french(houses)
    there, here = _play(db, user, language=HOUSE)[0], _play(db, user, language=cours.FRENCH, answers=False)[0]
    assert there["id"] != here["id"]
    assert here["rules"] and here["check"] and {"due"} <= {card["kind"] for card in here["words"]}, "whole, though the other one was played first"
    assert _play(db, user, language=cours.FRENCH, answers=False)[0]["id"] == here["id"]
    assert practice.open_round(db, user=user, day=1, language=HOUSE)["id"] == there["id"]


def test_french_is_the_same_with_and_without_another_house(houses):
    db, user = houses, _french(houses)
    now = datetime.now(UTC)

    def french() -> tuple:
        place = db.begin_nested()
        opened = practice.open_round(db, user=user, day=4, rules=[RULE], words=STORY)
        where = standing(db, user=user)
        place.rollback()
        db.expire_all()
        return _content(opened), {key: where[key] for key in ("level", "words", "rules", "check")}

    alone = french()
    for day in range(1, 5):
        _play(db, user, language=HOUSE, day=day, now=now - timedelta(days=12 - day))
    learnt = db.query(UserVocabularyProgress).join(VocabularyWord, VocabularyWord.id == UserVocabularyProgress.word_id)
    assert learnt.filter(VocabularyWord.language == HOUSE).count() >= 4, "something was learnt there"
    beside = french()
    assert beside[0] == alone[0]
    assert beside[1] == alone[1]


def test_the_check_asks_each_house_about_its_own_words(houses):
    db, user = houses, _french(houses)
    for i in range(12):
        row = VocabularyWord(language=HOUSE, word=f"vel{i}o", normalized_word=f"vel{i}o", german_translation=f"dort {i}", deck_name=CORE_DECK)
        db.add(row)
        db.flush()
        _nailed(db, _progress(db, user, row, days_ago=2, stability=60, due_in=30))
    db.commit()
    there = _play(db, user, language=HOUSE)[0]["check"]
    here = _play(db, user, language=cours.FRENCH, answers=False)[0]["check"]
    assert len(there) == len(here) == practice.CHECK_WORDS, "a check in one house is no check of the other"
    assert all(card["fr"].startswith("vel") for card in there) and all(card["fr"].startswith("su") for card in here)
    assert standing(db, user=user)["check"] is None, "the French page counts the French check"


def test_a_sentence_proves_a_rule_only_in_its_own_language(houses):
    db, user = houses, _french(houses)
    concept = db.query(GrammarConcept).filter(GrammarConcept.external_id == RULE).one()
    said = {"user": user, "text": "Hier j'ai mangé une pomme.", "better": None}
    assert niveau.note_sentence(db, **said, language=HOUSE) == []
    assert concept.id in niveau.note_sentence(db, **said)


def test_people_remember_what_was_said_however_much_is_played_elsewhere(houses):
    db, user = houses, _french(houses)
    now = datetime.now(UTC)
    key = next(name for name, scene in talk.book()["talks"].items() if scene["who"] == "marchand")
    _opened, session = _play(db, user, language=cours.FRENCH, day=1, answers=False, now=now - timedelta(days=30))
    said = {"turn": 0, "said": "Je garde la clé.", "better": None, "on": True, "fr": "Bon.", "clip": None}
    session.quote_payload = {**session.quote_payload, practice.KEY: {**practice._meta(session), "talks": {key: [said]}}}
    session.started_at = now - timedelta(days=30)
    for day in range(1, 13):
        db.add(AtelierSession(user_id=user.id, selected_concept_ids=[], status=practice.DONE, recap_payload={}, started_at=now - timedelta(days=day),
                              quote_payload={practice.KEY: {"language": HOUSE, "day": day, "date": "2026-01-01"}}))
    db.commit()
    today, _ = _play(db, user, language=cours.FRENCH, day=9, answers=False)
    other = next(name for name, scene in talk.book()["talks"].items() if scene["who"] == "marchand" and talk.scene(name) != talk.scene(key))
    session = practice.round_of(db, user=user, round_id=UUID(today["id"]))
    assert talk._memory(db, user=user, session=session, key=other) == ["Je garde la clé."]


def test_whoever_is_far_in_french_begins_at_the_beginning_elsewhere(houses):
    db, user = houses, _french(houses)
    from app.services.atelier import placement_band

    there = cours.at_home(user, HOUSE)
    assert cours.at_home(user, cours.FRENCH) is user
    assert (niveau.band_of(db, there), placement_band(db, there)) == (cours.BEGINS, None)
    assert placement_band(db, user) == "B1"
    assert (there.id, there.native_language) == (user.id, "de"), "the same person"
    with pytest.raises(AttributeError):
        there.cefr_estimate = "B1.1"
    assert user.cefr_estimate == "A2.1"


def test_the_house_decides_the_language_and_not_the_setting(houses):
    db, user = houses, _french(houses)
    key = _word(db, "clé", "der Schlüssel", rank=10, gender="f")
    before = _content(_play(db, user, language=cours.FRENCH, answers=False)[0])
    db.query(AtelierSession).filter(AtelierSession.user_id == user.id).delete()
    user.target_language = "es"
    db.commit()
    after = _content(_play(db, user, language=cours.FRENCH, answers=False)[0])
    assert f"w:{key.id}" in {card["id"] for card in after["words"]}, "it is scheduled, not only practised"
    assert [card["id"] for card in after["words"]] == [card["id"] for card in before["words"]]
    assert [rule["title"] for rule in after["rules"]] == [rule["title"] for rule in before["rules"]]


@pytest.mark.parametrize("setting", ["fr", "es"])
def test_a_rule_that_is_due_comes_back_in_its_own_house(houses, setting):
    from app.services.forge_picker import ROLE_DUE, forge_plan

    db, user = houses, _learner(houses)
    now = datetime.now(UTC)
    db.add(GrammarConcept(external_id="QX_DUE", name="Due", level="A1", language=HOUSE, active=True, difficulty_order=2))
    db.flush()
    ids = {c.external_id: c.id for c in db.query(GrammarConcept).filter(GrammarConcept.external_id.in_(["QX_DUE", "FR2_A11_LE_LA"]))}
    for concept_id in ids.values():
        db.add(UserGrammarProgress(user_id=user.id, concept_id=concept_id, reps=4, state="review", introduced_at=now - timedelta(days=40),
                                   last_review=now - timedelta(days=20), held_at=now - timedelta(days=20), next_review=now - timedelta(days=1)))
    user.target_language = setting
    db.commit()

    def due(language: str, new: str) -> list[int]:
        today = db.query(GrammarConcept.id).filter(GrammarConcept.external_id == new).scalar()
        plan = forge_plan(db, cours.at_home(user, language), now, preferred_concept_id=today, origin="journey")
        return [unit.concept_id for unit in plan.units if unit.role == ROLE_DUE]

    assert due(HOUSE, HOUSE_RULE) == [ids["QX_DUE"]]
    assert due(cours.FRENCH, RULE) == [ids["FR2_A11_LE_LA"]]


def test_a_word_spelled_as_in_french_brings_no_french_along(houses):
    db, user = houses, _french(houses)
    for i, (word, de) in enumerate({"table": "die Tafel", "chat": "das Gespräch", "animal": "das Tier"}.items()):
        row = VocabularyWord(language=HOUSE, word=word, normalized_word=word, german_translation=de, part_of_speech="noun", deck_name=CORE_DECK)
        db.add(row)
        db.flush()
        _progress(db, user, row, days_ago=9, stability=4, due_in=-i)
    db.commit()
    dealt = {card["fr"]: card for card in _play(db, user, language=HOUSE, words=[], answers=False)[0]["words"]}
    assert {"table", "chat", "animal"} <= set(dealt)
    for word, meaning in {"table": "die Tafel", "chat": "das Gespräch", "animal": "das Tier"}.items():
        card = dealt[word]
        assert (card["tr"], card["gender"], card["number"], card["example"], card["line"]) == (meaning, None, None, None, None)


def test_a_story_word_is_never_a_card_of_the_other_house(houses):
    db, user = houses, _learner(houses)
    deck = VocabularyWord(language="de", word="Dach", normalized_word="dach", german_translation="Dach", french_translation="le toit",
                          direction="de_to_fr", is_anki_card=True)
    db.add(deck)
    db.flush()
    row = _progress(db, user, deck, days_ago=9, stability=4)
    db.commit()
    before = (row.reps, row.stability, row.due_at)
    told = [practice.StoryWord(fr="Dach", tr="roof", line="Das Dach ist alt.", line_tr="The roof is old.")]
    opened, _ = _play(db, user, language="de", rules=[], words=told)
    db.refresh(row)
    assert [(card["fr"], card["word_id"]) for card in opened["words"]] == [("Dach", None)], "practised all the same"
    assert (row.reps, row.stability, row.due_at) == before

    # The house's own word is the one that is found, though the other card is older and has the meaning the learner reads.
    own = VocabularyWord(language="de", word="Dach", normalized_word="dach", english_translation="roof")
    db.add(own)
    db.commit()
    opened, _ = _play(db, user, language="de", day=2, rules=[], words=told, now=datetime.now(UTC) + timedelta(days=1))
    assert [card["word_id"] for card in opened["words"] if card["kind"] == "story"] == [own.id]


def test_the_german_side_of_a_french_deck_is_french(houses):
    db, user = houses, _learner(houses)
    row = VocabularyWord(language="de", word="Dach", normalized_word="dach", german_translation="Dach", french_translation="le toit",
                         direction="de_to_fr", is_anki_card=True)
    db.add(row)
    db.flush()
    _nailed(db, _progress(db, user, row, days_ago=2, stability=60, due_in=30))
    db.commit()
    assert standing(db, user=user)["words"]["nailed"] == 1
    assert db.query(VocabularyWord.id).filter(cours.words_of("de")).count() == 0, "and never a word of a German house"
    for language in ("fr", "de", HOUSE):
        among = {word_id for (word_id,) in db.query(VocabularyWord.id).filter(cours.words_of(language))}
        assert among == {word.id for word in db.query(VocabularyWord) if cours.is_word_of(language, word)}, "asked either way"


def test_a_round_from_before_there_were_houses_is_french(houses):
    db, user = houses, _french(houses)
    opened, session = _play(db, user, language=cours.FRENCH, answers=False)
    meta = {key: value for key, value in practice._meta(session).items() if key != "language"}
    session.quote_payload = {**session.quote_payload, practice.KEY: meta}
    db.commit()
    assert practice.language_of(session) == cours.FRENCH
    assert _play(db, user, language=cours.FRENCH, answers=False)[0]["id"] == opened["id"]
    assert practice.recent_rounds(db, user, language=HOUSE) == []
