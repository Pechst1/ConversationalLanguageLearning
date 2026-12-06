"""Issue 1101 — a beginner's «Say in French: …» names the words it asks for.

Walks of 26 Nov and 4 Dec 2026: from day 2 the Forge asked «Bist du in der Apotheke?»
with «pharmacie» never shown. The rule was easy; the word blocked it. The card now
carries the nouns, adjectives and adverbs of its answer with their meaning, and the
Forge leaves out the ones this learner has met.
"""
from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.db.models.progress import UserVocabularyProgress
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.services import item_bank
from app.services.forge import unmet_word_help

A11_UNITS = ("FR2_A11_ETRE", "FR2_A11_AVOIR", "FR2_A11_LE_LA", "FR2_A11_IL_Y_A")


def _cards() -> list[tuple[item_bank.BankItem, dict]]:
    bank = item_bank.default_bank()
    out = []
    for unit in A11_UNITS:
        for item in bank.generate(unit, 12, seed="1101"):
            card = item_bank.output_item(item, round_name="sentence", requirement={"label": "x"})
            if card:
                out.append((item, card))
    assert out
    return out


def _learner(db: Session, native: str = "de") -> User:
    user = User(
        id=uuid.uuid4(),
        email=f"w1101-{uuid.uuid4().hex}@example.com",
        hashed_password="x",
        native_language=native,
        target_language="fr",
        proficiency_level="A1",
        timezone="UTC",
    )
    db.add(user)
    db.flush()
    return user


def test_a_first_week_card_names_the_words_of_its_answer() -> None:
    cards = _cards()
    helped = [(item, card) for item, card in cards if card.get("word_help")]
    assert helped, "first-week cards with a place or a thing carry word help"
    for item, card in helped:
        answer = item_bank.normalize(card["example_answer"])
        target = set(item_bank.normalize(item.target).split())
        assert len(card["word_help"]) <= item_bank.WORD_HELP_MAX
        for word in card["word_help"]:
            folded = item_bank.normalize(word["fr"])
            assert folded[:4] in answer, f"{word['fr']} is not in «{card['example_answer']}»"
            assert folded not in target, "never the rule's own target"
            assert word["gloss"].get("de") and word["gloss"].get("en")
            assert not word["fr"][0].isupper(), "never a name"


def test_the_learner_reads_the_meaning_in_their_own_language() -> None:
    card = next(card for _item, card in _cards() if card.get("word_help"))
    for native in ("de", "en"):
        shown = item_bank.public_item(dict(card), native, native)["word_help"]
        assert all(isinstance(row["gloss"], str) and row["lang"] == native for row in shown)
        assert [row["gloss"] for row in shown] == [row["gloss"][native] for row in card["word_help"]]
    assert "word_help" not in item_bank.public_item({**card, "word_help": [{"fr": "x", "gloss": {}}]}, "de", "de")


def test_a_word_the_learner_has_met_gets_no_help(db_session: Session) -> None:
    user = _learner(db_session)
    item = {"word_help": [{"fr": "magasin", "gloss": "das Geschäft"}, {"fr": "parc", "gloss": "der Park"}]}
    assert unmet_word_help(db_session, user, item) == item

    word = VocabularyWord(word="magasin", normalized_word="magasin", language="fr", english_translation="shop", frequency_rank=900)
    db_session.add(word)
    db_session.flush()
    db_session.add(UserVocabularyProgress(user_id=user.id, word_id=word.id, reps=1, state="review"))
    db_session.flush()
    assert [row["fr"] for row in unmet_word_help(db_session, user, item)["word_help"]] == ["parc"]
    assert "word_help" in item and len(item["word_help"]) == 2, "the stored item is not touched"

    other = VocabularyWord(word="parc", normalized_word="parc", language="fr", english_translation="park", frequency_rank=901)
    db_session.add(other)
    db_session.flush()
    db_session.add(UserVocabularyProgress(user_id=user.id, word_id=other.id, reps=1, state="review"))
    db_session.flush()
    assert "word_help" not in unmet_word_help(db_session, user, item)
