"""#1100 — «a le marche» became «la marche», and La Forge drilled it the next day.

Day-7 walk of 26 Nov 2026: «Il y a un ordinateur a le marche.» came back «Nur
Grundprüfung · le → la»: the gender rule read the accent-less «marche» as the feminine
noun, when a beginner writing it means «marché» as often as not. On day 6 «Dein Satz»
posed the same line with «la marche» as its key and raised the rule's level for it.

Two fixes: a noun written without its accents whose accented twin has the other gender
(«marche» / «marché», «cote» / «côté») says nothing about which determiner is right; and
a saved slip from an answer no model read (the basic check alone) is not a key a drill
grades the learner against.
"""
from __future__ import annotations

import pytest
from sqlalchemy.orm import Session

from app.core.forge import Rung
from app.db.models.atelier import AtelierAttempt
from app.services.correction_contract import deterministic_edits
from tests.test_forge_drills import _error, _forge_seance

LINE = "Il y a un ordinateur a le marche."


def test_no_le_la():
    """The basic check does not turn «le marche» into «la marche»."""

    edits = [(edit.span, edit.replacement) for edit in deterministic_edits(LINE)]
    assert ("le", "la") not in edits, edits
    assert not any("la marche" in edit.replacement for edit in deterministic_edits(LINE)), edits


@pytest.mark.parametrize("line", ["Je vais au marche avec un marche.", "Il habite le cote gauche."], ids=["marche", "cote"])
def test_an_accentless_twin_of_the_other_gender_leaves_the_determiner_alone(line):
    assert not [e for e in deterministic_edits(line) if e.rule_id == "FR_GENDER_DET"]


@pytest.mark.parametrize(("line", "right"), [("Je cherche le valise.", "la"), ("Il monte le marché.", None)])
def test_a_noun_with_one_reading_keeps_its_gender_check(line, right):
    found = [e.replacement for e in deterministic_edits(line) if e.rule_id == "FR_GENDER_DET"]
    assert found == ([right] if right else [])


def _saved_from(db_session: Session, *, correction: dict):
    """The walk's day-5 answer, saved with ``correction``, and its slip in the error memory."""

    user, concept, session, _forge = _forge_seance(db_session, rung=Rung.TRANSFORM)
    attempt = AtelierAttempt(
        atelier_session_id=session.id,
        user_id=user.id,
        concept_id=concept.id,
        round="sentence",
        mode="sentence",
        exercise_id="x",
        prompt_payload={},
        answer_payload={"text": LINE},
        correction_payload=correction,
        verdict=correction.get("verdict") or "partial",
        score_0_4=0.0,
    )
    db_session.add(attempt)
    db_session.commit()
    _error(
        db_session, user, learner="le marche", corrected="la marche", concept_id=concept.id,
        source_type="atelier", source_attempt_id=attempt.id,
        error_metadata={"source_payload": {"round": "sentence", "erratum_index": 0}},
    )
    return user, concept, session


_ERRATUM = {
    "learner_text": "le marche",
    "corrected_target": "la marche",
    "why_wrong": "« marche » ist feminin: « la marche », nicht « le marche ».",
    "external_id": "FR_GENDER_DET",
    "source": "deterministic",
}


def test_a_fix_of_the_basic_check_alone_never_becomes_a_dein_satz_key(db_session: Session):
    from app.services.forge import BankItemProvider

    user, concept, session = _saved_from(
        db_session,
        correction={
            "verdict": "needs_review",
            "assessment_status": "unavailable",
            "ai_review": {"status": "failed", "error": "provider_error"},
            "errata": [_ERRATUM],
        },
    )
    provider = BankItemProvider.for_session(db_session, user=user, session=session)
    found = provider.mine_candidates(concept.id)
    assert found == [], f"a basic-check-only fix was posed as «Dein Satz»: {found}"
    assert provider.mine_item(concept_id=concept.id, exclude=set()) is None


def test_the_same_fix_read_by_a_model_is_posed(db_session: Session):
    from app.services.forge import BankItemProvider

    user, concept, session = _saved_from(
        db_session,
        correction={
            "verdict": "partial",
            "assessment_status": "checked",
            "correction_debug": {"model": "gpt-test", "fallback_used": False},
            "errata": [_ERRATUM],
        },
    )
    found = BankItemProvider.for_session(db_session, user=user, session=session).mine_candidates(concept.id)
    assert [c["expected"] for c in found] == ["Il y a un ordinateur a la marche."]
