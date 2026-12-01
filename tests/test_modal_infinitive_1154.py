"""#1154 — the basic check never marked a conjugated verb after vouloir / pouvoir / devoir.

Explore walk 30 Nov 2026 (``a1-de-fresh``): «Je veux vend le appartement», «Tu peux me
donne la cle ?», «je ne peux pas vend», «Je dois parle avec le notaire» came back with
their accents and elisions fixed and the verb left as it was, and the Courrier saved
«… après je veux vend ou garder …» as the corrected line. The only verb-after-verb rule
was «aller + -é»; the verbs that govern a bare infinitive (``_BARE_INFINITIVE_VERBS``)
were read only to strike a stray «de». They now govern the verb after them too.
"""
from __future__ import annotations

from uuid import uuid4

import pytest

from app.db.models.user import User
from app.services.correction_contract import apply_edits, deterministic_edits
from app.services.missions import MissionCorrectionService
from tests.test_missions import _ExplodingMissionLLM, _mission_for_correction


def _verb_fixes(text: str) -> list[tuple[str, str, str]]:
    return [
        (edit.span, edit.replacement, edit.note_for("de"))
        for edit in deterministic_edits(text)
        if edit.label.get("en") == "Verb form"
    ]


@pytest.mark.parametrize(
    ("line", "wrong", "right", "governor"),
    [
        ("Je veux vend le appartement, mais je suis pas sur.", "vend", "vendre", "vouloir"),
        ("Tu peux me donne la cle ?", "donne", "donner", "pouvoir"),
        ("Non, je ne peux pas vend maintenant. Je dois parle avec le notaire.", "vend", "vendre", "pouvoir"),
        ("Non, je ne peux pas vend maintenant. Je dois parle avec le notaire.", "parle", "parler", "devoir"),
        ("après je veux vend ou garder", "vend", "vendre", "vouloir"),
        ("Je dois mange.", "mange", "manger", "devoir"),
    ],
    ids=["veux-vend", "peux-donne", "peux-pas-vend", "dois-parle", "courrier-vend", "dois-mange"],
)
def test_a_conjugated_verb_after_a_modal_is_put_in_the_infinitive(line, wrong, right, governor):
    fixes = _verb_fixes(line)
    found = [fix for fix in fixes if fix[0].casefold().endswith(wrong)]
    assert found, f"«{wrong}» after «{governor}» was not marked in «{line}»: {fixes}"
    span, replacement, note = found[0]
    assert replacement.endswith(right), (span, replacement)
    assert "Infinitiv" in note and governor in note, note
    assert right in apply_edits(line, deterministic_edits(line))


@pytest.mark.parametrize(
    "line",
    [
        "je veux vendre",
        "tu peux me donner",
        "il doit partir",
        "je sais pas",
        "le pouvoir de décider",
        "Je veux le livre.",
        "Je veux les livres.",
        "J'aime la danse.",
        "Vous pouvez entre ici.",
        "Il peut être là.",
        "Je veux bien.",
        "La femme que j'aime habite à Paris.",
        "Le livre que je veux coûte vingt euros.",
        "Celui qui sait parle peu.",
    ],
    ids=[f"right-{number}" for number in range(14)],
)
def test_a_right_line_after_a_modal_keeps_its_verb(line):
    assert _verb_fixes(line) == []


def test_the_rule_reads_the_one_list_of_governing_verbs(monkeypatch):
    from app.services import correction_contract

    assert _verb_fixes("Je dois parle.")
    monkeypatch.setattr(
        correction_contract, "_BARE_INFINITIVE_VERBS", correction_contract._BARE_INFINITIVE_VERBS - {"dois"}
    )
    assert _verb_fixes("Je dois parle.") == [], "the modal rule keeps a list of its own"


def test_the_courrier_never_saves_je_veux_vend_as_the_corrected_line(db_session):
    user = User(
        id=uuid4(), email=f"courrier-1154-{uuid4().hex[:6]}@example.com", hashed_password="x",
        proficiency_level="A1", native_language="de",
    )
    db_session.add(user)
    db_session.commit()
    mission = _mission_for_correction()
    mission.user_id = user.id
    service = MissionCorrectionService(db_session, llm_service=_ExplodingMissionLLM())
    correction = service.correct_submission(
        user=user,
        mission=mission,
        text="Bonjour Gus, ma grand-mere est morte. apres je veux vend ou garder, je sais pas.",
        mode="letter",
        near_realtime=True,
    )
    assert "je veux vendre" in correction["corrected_answer"], correction["corrected_answer"]
    assert "veux vend " not in correction["corrected_answer"]
