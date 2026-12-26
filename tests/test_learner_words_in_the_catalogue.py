"""The catalogue is shared: a row out of one learner's text holds a word, not a sentence,
and is listed for the learners who have a card for it."""
from __future__ import annotations

import importlib.util
from pathlib import Path
from types import SimpleNamespace

import pytest
from alembic.migration import MigrationContext
from alembic.operations import Operations
from fastapi import HTTPException
from fastapi.testclient import TestClient

from app.api.deps import get_db
from app.api.v1.endpoints import anki
from app.core.security import create_access_token
from app.db.models.progress import UserVocabularyProgress
from app.db.models.session import WordInteraction
from app.db.models.vocabulary import VocabularyWord
from app.main import create_app
from app.services.error_memory import ErrorMemoryService
from app.services.kept_words import SCENE_LEXICON_INTERACTION_TYPE, _session_for
from app.services.progress import ProgressService
from app.services.vocabulary import LEARNER_WORD_TAGS, VocabularyNotFoundError, VocabularyService
from tests.test_intake import (  # noqa: F401
    LANDLORD_LETTER,
    _FakeLLM,
    _letter_reading,
    _service,
    _user,
    enabled_intake,
)

FILE = Path(__file__).resolve().parents[1] / "alembic/versions/b9d2e5f70c18_learner_words_hold_no_sentence.py"


def _word(db, word: str, *tags: str, user=None, **values) -> VocabularyWord:
    row = VocabularyWord(language="fr", word=word, normalized_word=word, topic_tags=list(tags), **values)
    db.add(row)
    db.flush([row])
    if user is not None:
        db.add(UserVocabularyProgress(user_id=user.id, word_id=row.id))
    db.commit()
    return row


def test_a_document_leaves_its_sentences_out_of_the_catalogue(db_session, enabled_intake) -> None:  # noqa: F811
    user = _user(db_session)
    artefact = _service(db_session, _FakeLLM(_letter_reading())).submit_text(user, text=LANDLORD_LETTER)

    rows = db_session.query(VocabularyWord).filter(VocabularyWord.id.in_(artefact.queued_word_ids)).all()
    assert rows and all("learner_artefact" in row.topic_tags for row in rows)
    assert {(row.example_sentence, row.example_translation) for row in rows} == {(None, None)}
    assert {row.usage_notes for row in rows} == {None}
    assert all(row.definition for row in rows), "the meaning stays"
    assert any(item.get("example_fr") for item in _letter_reading()["unknown_words"]), "the letter had sentences"


def test_a_mistake_leaves_its_note_out_of_the_catalogue(db_session) -> None:
    user = _user(db_session)
    service = ErrorMemoryService(db_session)
    service._extract_vocabulary_candidate = lambda _erratum: ("poubelle", "bin")  # type: ignore[method-assign]
    word = service._link_vocabulary_if_needed(
        user=user, category="vocabulary", erratum={"repair_hint": "Tu as écrit « Paul est ma poubelle »."}
    )
    assert word is not None and word.usage_notes is None and word.english_translation == "bin"


@pytest.mark.parametrize("tag", LEARNER_WORD_TAGS)
def test_a_learners_word_is_listed_for_those_who_have_a_card(db_session, tag) -> None:
    owner, other = _user(db_session), _user(db_session)
    common = _word(db_session, "zzcommun", "quotidien")
    bare = VocabularyWord(language="fr", word="zzsans", normalized_word="zzsans", topic_tags=None)
    db_session.add(bare)
    mine = _word(db_session, "zzprivé", tag, "x", user=owner)
    service = VocabularyService(db_session)

    def listed(viewer) -> set[str]:
        viewer_id = viewer.id if viewer else None
        rows = service.list_words(language="fr", search="zz", limit=50, offset=0, viewer_id=viewer_id)
        assert service.count_words(language="fr", search="zz", viewer_id=viewer_id) == len(rows)
        return {row.word for row in rows}

    assert listed(owner) == {"zzcommun", "zzsans", "zzprivé"}
    assert listed(other) == listed(None) == {"zzcommun", "zzsans"}
    assert service.get_word(mine.id, viewer_id=owner.id).id == mine.id
    for viewer_id in (other.id, None):
        assert service.get_word(common.id, viewer_id=viewer_id).id == common.id
        with pytest.raises(VocabularyNotFoundError):
            service.get_word(mine.id, viewer_id=viewer_id)

    dealt = {row.word for row in ProgressService(db_session).sample_vocabulary(user=other, limit=500)}
    assert "zzprivé" not in dealt and "zzcommun" in dealt


@pytest.fixture()
def web(db_session):  # type: ignore[no-untyped-def]
    app = create_app()
    app.dependency_overrides[get_db] = lambda: db_session
    with TestClient(app) as client:

        def get(path: str, viewer=None):  # type: ignore[no-untyped-def]
            token = create_access_token(str(viewer.id), auth_version=int(viewer.auth_version or 0)) if viewer else ""
            headers = {"Authorization": f"Bearer {token}"} if viewer else {}
            return client.get(f"/api/v1/vocabulary/{path}", headers=headers)

        get.post = lambda path, body, viewer: client.post(  # type: ignore[attr-defined]
            f"/api/v1/{path}", json=body,
            headers={"Authorization": f"Bearer {create_access_token(str(viewer.id), auth_version=int(viewer.auth_version or 0))}"},
        )
        yield get


def test_no_page_shows_a_learners_word_to_another(db_session, web) -> None:
    owner, other = _user(db_session), _user(db_session)
    _word(db_session, "zzcommun", "quotidien")
    mine = _word(db_session, "zzprivé", "atelier-gap", user=owner, definition="d")

    for _warm in range(2):  # the answers are cached: one learner's never serve another
        for viewer, seen in ((owner, ["zzcommun", "zzprivé"]), (other, ["zzcommun"]), (None, ["zzcommun"])):
            page = web("?search=zz", viewer).json()
            assert ([item["word"] for item in page["items"]], page["total"]) == (seen, len(seen))
            assert web(str(mine.id), viewer).status_code == (200 if viewer is owner else 404)
    assert web(f"{mine.id}/biography", owner).status_code == 200
    assert web(f"{mine.id}/biography", other).status_code == 404
    linked = f"due-context?linked_word_ids={mine.id}"
    assert "zzprivé" in web(linked, owner).text and "zzprivé" not in web(linked, other).text
    linked = web(linked, owner).json()
    assert "atelier-gap" not in str(linked)
    # A word id sent with one's own session opens nothing either.
    session = _session_for(db_session, other, None)
    db_session.commit()
    web.post(f"sessions/{session.id}/exposures", {"word_id": mine.id, "exposure_type": "hint"}, other)
    web.post(f"sessions/{session.id}/difficult_words", {"word_id": mine.id}, other)
    claim = {"kind": "word", "target_id": str(mine.id)}
    assert "zzprivé" in web.post("dossier/claims", claim, owner).text
    assert "zzprivé" not in web.post("dossier/claims", claim, other).text
    web.post("dossier/claims/verify", {**claim, "answers": ["zzprivé", "zzprivé"]}, other)
    assert db_session.query(UserVocabularyProgress).filter_by(user_id=other.id).count() == 0
    assert db_session.query(WordInteraction).filter_by(user_id=other.id).count() == 0
    review = {"word_id": mine.id, "rating": 3}
    assert web.post("anki/review", review, other).status_code == 404
    assert web.post("anki/review", review, owner).status_code == 200
    for viewer, status_code in ((owner, 200), (other, 404), (None, 404), (owner, 200)):
        assert web("lookup?word=zzprivé", viewer).status_code == status_code
    assert web("lookup?word=zzprivé", owner).json()["topic_tags"] == [], "nor where the word came from"
    mine.english_translation = mine.german_translation = "private"
    db_session.commit()
    keep = {"term": "zzprivé", "sentence": "Un zzprivé ici."}
    assert web.post("vocabulary/keep", keep, owner).status_code == 200
    refused = web.post("vocabulary/keep", keep, other)
    assert refused.status_code >= 400 and "not_in_lexicon" in refused.text
    assert "zzcommun" in web("lookup?word=zzcommun", other).text


def test_a_preferred_word_id_opens_nothing(db_session) -> None:
    from app.services.atelier import select_atelier_vocabulary

    owner, other = _user(db_session), _user(db_session)
    mine = _word(db_session, "zzprivé", "error_memory", user=owner, definition="d")
    for viewer, seen in ((owner, True), (other, False)):
        chosen = select_atelier_vocabulary(db_session, user=viewer, preferred_word_ids=[mine.id])
        assert (mine.id in [item["word_id"] for item in chosen]) is seen


def test_a_word_met_in_a_scene_is_dealt_whoever_brought_it_in(db_session, web) -> None:
    owner, other, third = _user(db_session), _user(db_session), _user(db_session)
    row = _word(db_session, "zzserrure", "learner_artefact", user=owner, definition="Schloss")
    db_session.add(WordInteraction(
        session_id=_session_for(db_session, other, None).id, user_id=other.id, word_id=row.id,
        interaction_type=SCENE_LEXICON_INTERACTION_TYPE, context_sentence="La serrure est cassée.",
    ))
    db_session.commit()

    def dealt(viewer, **kwargs) -> bool:  # type: ignore[no-untyped-def]
        found = ProgressService(db_session).get_vocabulary_recommendations(user=viewer, new_limit=200, **kwargs)
        return "zzserrure" in str(found)

    assert dealt(other) and web(str(row.id), other).status_code == 200
    assert not dealt(third)

    def queued(viewer) -> bool:  # type: ignore[no-untyped-def]
        queue = ProgressService(db_session).get_learning_queue(user=viewer, limit=500)
        return any(item.word.id == row.id for item in queue)

    assert queued(other) and not queued(third)


def test_the_word_sheet_quotes_the_learners_own_document(db_session, enabled_intake, web) -> None:  # noqa: F811
    owner, other = _user(db_session), _user(db_session)
    service = _service(db_session, _FakeLLM(_letter_reading()))
    artefact = service.submit_text(owner, text=LANDLORD_LETTER)
    quoted = {str(item["example_fr"]) for item in artefact.artefact["glossed_words"] if item.get("example_fr")}

    def sentences(viewer) -> set[str]:  # type: ignore[no-untyped-def]
        pages = [web(f"{word_id}/biography", viewer).json() for word_id in artefact.queued_word_ids]
        return {example["sentence"] for page in pages for example in page["examples"]}

    assert quoted and sentences(owner) == quoted
    for word_id in artefact.queued_word_ids:  # the same word, met elsewhere: a card, not the letter
        db_session.add(UserVocabularyProgress(user_id=other.id, word_id=word_id))
    db_session.commit()
    assert sentences(other) == set()
    again = _service(db_session, _FakeLLM(_letter_reading())).submit_text(owner, text=LANDLORD_LETTER + " Merci.")
    assert service.delete(owner, again.id) and sentences(owner) == quoted, "the older letter is still there"
    assert service.delete(owner, artefact.id) and sentences(owner) == set()


def test_an_import_is_the_operators() -> None:
    with pytest.raises(HTTPException) as refused:
        anki.require_admin(SimpleNamespace(role="user"))
    assert refused.value.status_code == 403
    operator = SimpleNamespace(role="admin")
    assert anki.require_admin(operator) is operator
    guarded = {
        route.path for route in anki.router.routes
        if any(dependency.call is anki.require_admin for dependency in route.dependant.dependencies)
    }
    assert guarded == {"/anki/import", "/anki/import/text", "/anki/rehydrate"}


def test_the_migration_empties_only_learners_rows(db_session) -> None:
    texts = {"example_sentence": "Une phrase.", "example_translation": "Ein Satz.", "usage_notes": "Note."}
    common = _word(db_session, "zzcommun", "quotidien", definition="d", **texts)
    letter = _word(db_session, "zzlettre", "learner_artefact", "bring_your_own", definition="d", **texts)
    mistake = _word(db_session, "zzfaute", "error_memory", definition="d", **texts)
    spec = importlib.util.spec_from_file_location("learner_words_migration", FILE)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    with Operations.context(MigrationContext.configure(db_session.connection())):
        module.upgrade()
    db_session.commit()
    db_session.expire_all()
    assert [common.example_sentence, common.example_translation, common.usage_notes] == list(texts.values())
    for row in (letter, mistake):
        assert [row.example_sentence, row.example_translation, row.usage_notes, row.definition] == [None, None, None, "d"]
