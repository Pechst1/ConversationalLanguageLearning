"""#1358, #1366: a word from Romy's story came back under the newspaper's sentence, without a translation.

«la franchise · frankness; excess (insurance)» stood over «Une possible franchise NBA à Mexico est
évoquée.», «la critique · criticism; review» over a line about film critics. The sentence written for a
word and the meaning on its card belong together; where none is written, the card says what the word
meant in the story it came from.
"""
from __future__ import annotations

from datetime import UTC, datetime, timedelta

import pytest

from app.db.models.progress import UserVocabularyProgress
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.services.jour import practice
from app.services.kept_words import keep_revue_word, keep_word
from app.services.progress import ProgressService

NOW = datetime(2026, 12, 27, 9, tzinfo=UTC)
NEWS = {
    "la franchise": ("franchise (sports team)", "Une possible franchise NBA à Mexico est évoquée."),
    "la critique": ("critic", "Les 7 critiques de cinéma du « Monde » présentent leurs 5 films préférés de 2026."),
}


@pytest.fixture()
def learner(db_session) -> User:
    user = User(email="news-word@example.com", hashed_password="x", native_language="en", target_language="fr")
    db_session.add(user)
    db_session.add_all([
        VocabularyWord(
            language="fr", word="franchise", normalized_word="franchise", part_of_speech="noun", gender="f",
            english_translation="frankness; excess (insurance); franchise",
            german_translation="die Offenheit; die Selbstbeteiligung; das Franchise",
        ),
        VocabularyWord(
            language="fr", word="critique", normalized_word="critique", part_of_speech="noun", gender="f",
            english_translation="criticism; review", german_translation="die Kritik; die Rezension",
        ),
    ])
    db_session.commit()
    return user


def _keep(db, user: User, term: str, *, now: datetime = NOW, session: str = "s1") -> UserVocabularyProgress:
    gloss, sentence = NEWS[term]
    kept = keep_revue_word(
        db, user=user, term=term, gloss=gloss, sentence=sentence, met={"session_id": session, "dossier_id": "d1"}, now=now
    )
    assert kept is not None
    return db.query(UserVocabularyProgress).filter_by(user_id=user.id, word_id=kept.word_id).one()


def _card(db, user: User, progress: UserVocabularyProgress) -> dict:
    word = db.get(VocabularyWord, progress.word_id)
    item = ProgressService(db)._serialize_vocabulary_word_for_context(
        user=user, word=word, bucket="due", now=NOW + timedelta(days=1)
    )
    card = practice._deck_card(item, kind="due")
    assert card is not None
    return card


def test_a_news_word_comes_with_its_written_sentence_and_translation(db_session, learner) -> None:
    card = _card(db_session, learner, _keep(db_session, learner, "la critique"))
    assert card["tr"] == "criticism; review"
    assert card["example"] == {"fr": "La critique du film tient en trois lignes.", "tr": "The film review fits in three lines."}
    assert card["line"]["a"] == "La" and card["line"]["w"] == "critique"
    assert card["line"]["tr"] == "The film review fits in three lines."


def test_a_news_word_without_a_written_sentence_means_what_it_meant_in_the_story(db_session, learner) -> None:
    card = _card(db_session, learner, _keep(db_session, learner, "la franchise"))
    assert card["tr"] == "franchise (sports team)"
    assert card["line"] is None and card["example"] is None


def test_a_meaning_kept_in_another_language_is_not_shown(db_session, learner) -> None:
    progress = _keep(db_session, learner, "la franchise")
    learner.native_language = "de"
    db_session.commit()
    assert _card(db_session, learner, progress)["tr"].startswith("die Offenheit")


def test_a_word_kept_from_the_story_still_comes_back_in_its_line(db_session, learner) -> None:
    line = "La franchise de Marchand fait peur."
    kept = keep_word(db_session, user=learner, term="franchise", sentence=line, now=NOW)
    progress = db_session.query(UserVocabularyProgress).filter_by(user_id=learner.id, word_id=kept.word_id).one()
    _keep(db_session, learner, "la franchise")
    card = _card(db_session, learner, progress)
    assert (card["line"]["a"], card["line"]["b"]) == ("La", "de Marchand fait peur.")
    assert card["tr"].startswith("frankness"), "the news' meaning does not go over the story's line"


def test_the_weekly_check_asks_for_the_meaning_the_word_had_in_the_story(db_session, learner) -> None:
    from app.db.models.progress import ReviewLog

    words = [
        VocabularyWord(language="fr", word=f"su{i}", normalized_word=f"su{i}", english_translation=f"dictionary {i}", is_anki_card=True)
        for i in range(practice.CHECK_NEEDS)
    ]
    db_session.add_all(words)
    db_session.flush()
    for word in words:
        progress = UserVocabularyProgress(
            user_id=learner.id, word_id=word.id, scheduler="fsrs", state="review", phase="review", reps=4, stability=60,
            difficulty=5.0, last_review_date=NOW - timedelta(days=2), due_at=NOW + timedelta(days=30),
            next_review_date=NOW + timedelta(days=30),
            provenance="kept_from_revue",
            context={"source": "revue", "places": [{"gloss": f"story {word.word}", "gloss_language": "en"}]},
        )
        db_session.add(progress)
        db_session.flush()
        db_session.add_all([
            ReviewLog(progress_id=progress.id, review_date=NOW - timedelta(days=days), rating=2, format="typed") for days in (12, 7, 2)
        ])
    db_session.commit()
    cards = practice._check_cards(
        db_session, user=learner, rounds=[], taken=set(), native="en", seed="s", today=NOW.date(), now=NOW
    )
    assert len(cards) == practice.CHECK_WORDS
    assert {card["tr"] for card in cards} == {f"story {card['fr']}" for card in cards}


LINE = "La franchise, c’est la part que l’assurance ne paie pas."


def test_the_story_takes_over_a_word_the_news_brought_first(db_session, learner) -> None:
    progress = _keep(db_session, learner, "la franchise")
    told = practice.StoryWord(fr="la franchise", tr="the excess (insurance)", line=LINE, line_tr="The excess is the part the insurance does not pay.")
    card = practice._story_card(told, db_session.get(VocabularyWord, progress.word_id), is_new=False)
    practice._file_word(db_session, user=learner, card=card, fmt=practice.CARD, given=practice.KNEW, ms=None, now=NOW)
    after = _card(db_session, learner, progress)
    assert after["tr"].startswith("frankness; excess")
    assert after["line"]["b"].startswith(", c’est la part")
    assert progress.context["places"][0]["gloss"] == "franchise (sports team)", "Romy's map keeps where it was met"


def test_a_headline_tapped_on_the_map_does_not_bring_the_newspaper_back(db_session, learner) -> None:
    progress = _keep(db_session, learner, "la franchise")
    keep_word(db_session, user=learner, term="franchise", sentence="La NBA veut une franchise à Mexico", now=NOW)
    after = _card(db_session, learner, progress)
    assert after["tr"] == "franchise (sports team)" and after["line"] is None


def test_the_meaning_says_in_which_language_it_is(db_session, learner) -> None:
    word = db_session.query(VocabularyWord).filter_by(word="franchise").one()
    word.german_translation, learner.native_language = None, "de"
    db_session.commit()
    kept = keep_revue_word(
        db_session, user=learner, term="la franchise", gloss="das Team", sentence=NEWS["la franchise"][1], met={"session_id": "s1"}, now=NOW
    )
    item = ProgressService(db_session)._serialize_vocabulary_word_for_context(
        user=learner, word=db_session.get(VocabularyWord, kept.word_id), bucket="due", now=NOW
    )
    assert (item["translation"], item["translation_language"]) == ("das Team", "de")


@pytest.mark.parametrize("provenance", ["anki", None])
def test_the_news_does_not_change_what_a_known_word_means(db_session, learner, provenance) -> None:
    word = db_session.query(VocabularyWord).filter_by(word="franchise").one()
    db_session.add(UserVocabularyProgress(
        user_id=learner.id, word_id=word.id, scheduler="fsrs", state="review", phase="review", reps=30, stability=60,
        difficulty=5.0, provenance=provenance,
    ))
    db_session.commit()
    card = _card(db_session, learner, _keep(db_session, learner, "la franchise"))
    assert card["tr"].startswith("frankness") and card["line"] is None


def test_a_word_kept_before_the_language_was_noted_has_its_story_meaning(db_session, learner) -> None:
    progress = _keep(db_session, learner, "la franchise")
    old = {key: value for key, value in progress.context["places"][0].items() if key not in {"gloss_language", "first_met"}}
    progress.context = {**progress.context, "places": [old]}
    db_session.commit()
    assert _card(db_session, learner, progress)["tr"] == "franchise (sports team)"
