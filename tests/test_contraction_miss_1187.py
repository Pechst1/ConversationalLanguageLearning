"""#1187: La Forge explained «de le musée» (We come from the museum) with the à + le rule.

Live walk 3 Dec (A1.1, «Au, aux, du, des», type-it «Nous venons ___.»): the learner
typed «de le musée». The card said «You wrote “de le musée”. À + le becomes au, à +
les aux.» The miss is de + le → du; a learner who reads it fixes the wrong
preposition. The reason was the unit's one-line rule (à first; while the solution
waits only its à half survives the scrub, since the de half names «du»), not chosen
from what the learner wrote: ``slip_category`` named only a lone difference, and
«de le» for «du» is two (a word for another and one too many).
"""
from __future__ import annotations

import pytest

from app.db.models.grammar import GrammarConcept
from app.services import item_bank as ib
from app.services import solution_gate
from app.services.forge_grading import slip_note, token_diff

UNIT = "FR2_A11_CONTRACTIONS"


def _item() -> dict:
    bank = ib.default_bank()
    for seed in range(200):
        for item in bank.generate(UNIT, 12, seed=f"guard-1187-{seed}"):
            if item.frame_id == "contr-come" and "venons" in item.sentence and "musée" in item.sentence:
                payload = ib.fill_item(item, lesson_external_id=UNIT)
                if payload:
                    # La Forge's «Type it»: the gap has no options.
                    payload.pop("choices", None)
                    return payload
    raise AssertionError("no «Nous venons du musée.» item in the bank")


def _miss(db_session, language: str) -> tuple[dict, dict]:
    from app.services.atelier import AtelierCorrectionService

    item = _item()
    assert item["prompt"] == "Nous venons ___." and item["correct_answer"] == "du musée", item
    concept = GrammarConcept(id=14, external_id=UNIT, name="Au, aux, du, des", level="A1", category="Articles")
    service = AtelierCorrectionService(db_session)
    service.explanation_language = language
    answers = {"answers": {item["id"]: "de le musée"}}
    result = service._correct_recognize(concept, "fill", {"items": [item]}, answers)
    [after] = result["errata"]
    view = solution_gate.learner_view(
        solution_gate.mark(result, chance=True, language=language), answer_payload=answers, context=item["prompt"]
    )
    [before] = view["errata"]
    return before, after


@pytest.mark.parametrize("language", ["en", "de", "fr"])
def test_de_le_is_explained_as_de_le(db_session, language: str) -> None:
    before, after = _miss(db_session, language)
    why = after["why_wrong"].casefold()
    assert "de + le" in why and "du" in why, f"the reason does not name de + le → du: {after['why_wrong']!r}"
    assert "à + le" not in why[: why.index("de + le")], f"the à rule comes first: {after['why_wrong']!r}"
    hint = before["hint"].casefold()
    assert hint.strip(), "nothing is said before the solution"
    assert "à + le" not in hint, f"before the solution the reason names à: {before['hint']!r}"
    assert "de + le" in hint, f"before the solution the reason does not name de + le: {before['hint']!r}"
    assert "«du»" not in hint.replace(" ", ""), f"the answer leaks before the solution: {before['hint']!r}"


@pytest.mark.parametrize(
    ("learner", "target", "pair"),
    [
        ("Je vais à le cinéma.", "Je vais au cinéma.", "à + le"),
        ("Je parle à les enfants.", "Je parle aux enfants.", "à + les"),
        ("le livre de le professeur", "le livre du professeur", "de + le"),
        ("Il rentre de les Alpes.", "Il rentre des Alpes.", "de + les"),
    ],
)
def test_each_contraction_names_its_own_pair(learner: str, target: str, pair: str) -> None:
    note = slip_note(token_diff(learner, target, positions=True), "en", target)
    assert note and pair in note[0], f"«{learner}» → «{target}» is not named as {pair}: {note}"


def test_another_preposition_is_no_contraction_slip() -> None:
    """«à le» for «du» is the wrong preposition, not a missed contraction."""

    assert slip_note(token_diff("Nous venons à le musée.", "Nous venons du musée."), "en") is None
