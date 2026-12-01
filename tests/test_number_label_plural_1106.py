"""#1106 — «au cinq rue Bonaparte» was «corrected» to «cinq rues» and saved as a fix.

Live walk 27 Nov 2026, Courrier «Un papier pour la mairie»: the card printed «…habite au
cinq rues Bonaparte…» with «After « cinq » the noun is plural». The plural rule read every
number word as a count. After «au», «le», «du» a number is a label (a house number, a
date, «au cinq»), and a noun followed by a name («rue Bonaparte») is that name: neither
counts anything, so the noun stays as written.
"""
from __future__ import annotations

from uuid import uuid4

import pytest

from app.db.models.user import User
from app.services.correction_contract import deterministic_edits
from app.services.missions import MissionCorrectionService
from tests.test_missions import _ExplodingMissionLLM, _mission_for_correction

LINE = "Oui, mon amie Lila habite au cinq rue Bonaparte. Je peux apporter un papier demain matin ?"


def _plurals(text: str) -> list[tuple[str, str]]:
    return [(edit.span, edit.replacement) for edit in deterministic_edits(text) if edit.rule_id == "FR_PLURAL_NOUN"]


@pytest.mark.parametrize(
    "line",
    [
        LINE,
        "Elle habite cinq rue Bonaparte.",
        "Le bureau est au douze avenue Victor Hugo.",
        "Il habite cinq rue de la Paix.",
        "On se voit le trois mai.",
    ],
    ids=["walk", "cinq-rue", "douze-avenue", "rue-de-la", "le-trois-mai"],
)
def test_a_number_that_labels_a_place_does_not_pluralise_the_street(line):
    found = _plurals(line)
    assert not found, f"«{line}» got a plural: {found}"
    for edit in deterministic_edits(line):
        assert "rues" not in edit.replacement and "rues" not in edit.note_for("en"), edit


@pytest.mark.parametrize(
    ("line", "right"),
    [
        ("J'ai cinq livre.", "livres"),
        ("Il y a trois chambre.", "chambres"),
        ("Les cinq rue du quartier sont belles.", "rues"),
    ],
    ids=["livre", "chambre", "les-cinq-rue"],
)
def test_a_number_that_counts_still_takes_the_plural(line, right):
    assert [r for _s, r in _plurals(line)] == [right]


def test_the_courrier_correction_never_prints_cinq_rues(db_session):
    user = User(id=uuid4(), email=f"courrier-1106-{uuid4().hex[:6]}@example.com", hashed_password="x", proficiency_level="A1")
    db_session.add(user)
    db_session.commit()
    mission = _mission_for_correction()
    mission.user_id = user.id
    service = MissionCorrectionService(db_session, llm_service=_ExplodingMissionLLM())
    correction = service.correct_submission(user=user, mission=mission, text=LINE, mode="letter", near_realtime=True)
    assert "cinq rues" not in correction["corrected_answer"], correction["corrected_answer"]
    for item in correction["errata"]:
        assert "cinq rues" not in str(item.get("corrected_target") or ""), item
        assert "cinq rues" not in str(item.get("why_wrong") or ""), item
