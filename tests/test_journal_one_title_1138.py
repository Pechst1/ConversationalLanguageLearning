"""#1138: the Journal named one scene twice, and left a retell's slips unchecked.

Live walk 29 Nov 2026 (production, day 47), Cahier → Journal. The logbook card said
«Yesterday · L'appartement de Marin et Lila · with Lila» and asked for a retell; after it,
«The scene as it was» was headed «Lila et la valise vide». The card's label put the place
where the scene's name reads, and the reveal printed the title: two names for one scene,
built by two functions from two fields (``scene_cue`` and ``scene_reveal``).

The retell «… Je dit non a Lila …» came back «Answer saved, not checked yet. This scene has
no grammar point to check against.»: the full check was asked only when the recalled scene
had a grammar step to anchor it, though a retell is written French whatever the scene
taught, and the basic check knew neither «je dit» nor «non a Lila».

Done when: the logbook card's title equals the title «The scene as it was» shows for the
same scene, and a retell containing «Je dit non a Lila» returns at least the «dit → dis» or
«a → à» fix.
"""

from __future__ import annotations

from datetime import timedelta

import pytest

from app.db.models.journal import JournalEntry
from app.services import correction_contract
from app.services.journal import scene_cue, scene_facts_for, scene_reveal
from tests.test_journal import NOW, TODAY, _concept, _FakeCorrector, _journey, _service, _user

RETELL = (
    "Hier, Lila et moi nous sommes dans l'appartement. La valise est vide. "
    "Je dit non a Lila, parce que je ne veux pas partir."
)


@pytest.fixture(autouse=True)
def journal_table(db_engine):
    JournalEntry.__table__.create(bind=db_engine, checkfirst=True)
    yield


def _suitcase(db_session, user, *, concept=None):
    journey = _journey(db_session, user, local_date=TODAY - timedelta(days=1), concept=concept)
    journey.scenario_snapshot = {
        **journey.scenario_snapshot,
        "title_fr": "Lila et la valise vide",
        "character_name": "Lila",
        "location_name": "L’appartement de Marin et Lila",
    }
    db_session.add(journey)
    db_session.commit()
    db_session.refresh(journey)
    return journey


def test_the_card_and_the_reveal_name_the_scene_once(db_session):
    user = _user(db_session)
    journey = _suitcase(db_session, user)
    cue = scene_cue(journey, today=TODAY)
    reveal = scene_reveal(journey)
    assert reveal["title_fr"] == "Lila et la valise vide"
    assert cue.get("title_fr") == reveal["title_fr"], (
        f"the card names the scene by {cue}, the reveal by «{reveal['title_fr']}»"
    )


def test_the_offered_entry_carries_the_reveals_title(db_session):
    user = _user(db_session)
    _suitcase(db_session, user)
    entry = _service(db_session).offer(user, now=NOW)
    assert entry is not None
    assert (entry.cue or {}).get("title_fr") == (entry.scene_reveal or {}).get("title_fr")
    assert (entry.cue or {}).get("title_fr") == "Lila et la valise vide", entry.cue


def test_the_title_on_the_card_earns_no_recall(db_session):
    """The card shows the title before the learner writes, so its words are given, the
    way the character's and the place's names are: copying them remembers nothing."""

    user = _user(db_session)
    journey = _suitcase(db_session, user)
    journey.recap_snapshot = {"story_outcome": {"callback_fr": "La valise de Lila est vide et lourde."}}
    db_session.add(journey)
    db_session.commit()
    assert any("valise" in fact.cues for fact in scene_facts_for(journey, story_context={}))
    service = _service(db_session, _FakeCorrector())
    entry = service.offer(user, now=NOW)
    written = service.write(user, entry, text="Hier : Lila et la valise vide. Voilà.")
    assert written.content_recall["matched"] == [], f"the card's title counted as memory: {written.content_recall}"


def test_a_retell_of_a_scene_with_no_grammar_point_is_still_checked(db_session):
    """The scene taught no grammar; the learner did, on another day. The retell is read."""

    user = _user(db_session)
    concept = _concept(db_session)
    _journey(db_session, user, local_date=TODAY - timedelta(days=5), concept=concept)
    _suitcase(db_session, user, concept=None)
    checker = _FakeCorrector(
        {
            "verdict": "partial",
            "score_0_4": 2,
            "corrected_answer": RETELL.replace("Je dit non a Lila", "Je dis non à Lila"),
            "errata": [
                {
                    "learner_text": "Je dit",
                    "corrected_target": "Je dis",
                    "why_wrong": "With «je», dire is «dis».",
                    "task_error_type": "grammar_target",
                },
                {
                    "learner_text": "a Lila",
                    "corrected_target": "à Lila",
                    "why_wrong": "The preposition takes a grave accent.",
                    "task_error_type": "orthography",
                },
            ],
        }
    )
    service = _service(db_session, checker)
    entry = service.offer(user, now=NOW)
    assert entry is not None and entry.cue.get("character_name") == "Lila"
    written = service.write(user, entry, text=RETELL)
    assert checker.calls >= 1, f"the full check was never asked: {written.correction.get('failure_reason')}"
    assert written.assessment_status == "checked", written.correction
    fixes = {(item["span_fr"], item["corrected_fr"]) for item in written.correction["errata"]}
    assert ("Je dit", "Je dis") in fixes or ("a Lila", "à Lila") in fixes, fixes


@pytest.mark.parametrize(
    ("text", "wrong", "right"),
    [
        ("Je dit non a Lila.", "dit", "dis"),
        ("Je fait un gâteau.", "fait", "fais"),
        ("Tu ne lit pas le livre.", "lit", "lis"),
        ("Je te dit merci.", "dit", "dis"),
        ("Je sort avec Lila.", "sort", "sors"),
    ],
)
def test_the_basic_check_knows_a_first_person_t_ending(text, wrong, right):
    """When no model reads the retell, the rules still mark «je dit»."""

    edits = correction_contract.deterministic_edits(text)
    assert any(edit.span.casefold() == wrong and edit.replacement.casefold() == right for edit in edits), [
        (edit.span, edit.replacement) for edit in edits
    ]


@pytest.mark.parametrize(
    "text",
    [
        "Je l'ai dit à Lila.",
        "Il dit non.",
        "Elle fait un gâteau.",
        "Ce qu'on dit est vrai.",
        "Je me suis dit que non.",
        "Marin et toi, vous dites non.",
        "Il a fait un gâteau.",
        "Tu as écrit une lettre.",
    ],
)
def test_the_basic_check_leaves_right_t_endings(text):
    edits = [edit for edit in correction_contract.deterministic_edits(text) if edit.rule_id == "FR_VERB_DRE_S"]
    assert edits == [], [(edit.span, edit.replacement) for edit in edits]
