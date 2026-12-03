"""#1192: La Forge's typed gap explained a stem spelling slip with the rule's gloss.

Walk of 3 Dec (`a2-en`), La Forge on «Passé composé with avoir», «Type it ·
___ un podcast la semaine dernière.»: the learner typed «J'ai écoté» for «J'ai
écouté». The card said «Most verbs say the past with avoir + the -é/-i/-u form …»,
about the ending the learner got right. #1183 taught ``token_diff`` /
``describe_diff`` that this pair is a spelling slip, but the typed gap (the
recognize path) asks ``slip_note``, which named gender, person and elision and left
``spelling`` alone: two paths judged the same miss and only one read the diff's kind.
"""
from __future__ import annotations

import pytest

from app.db.models.grammar import GrammarConcept
from app.services import solution_gate

SPELLING = {"en": "check the spelling", "de": "Schreibweise", "fr": "orthographe"}
RULE_GLOSS = "-é/-i/-u"
ENDING = {"en": "ending", "de": "Endung", "fr": "terminaison"}

CASES = {
    "ecoute": (
        GrammarConcept(id=21, external_id="FR2_A21_PC_AVOIR", name="Passé composé with avoir", level="A2", category="Tenses"),
        {"id": "fr2-a21-pc-avoir-fill-1192", "prompt": "___ un podcast la semaine dernière.", "correct_answer": "J'ai écouté"},
        "J'ai écoté",
        "écouté",
    ),
    "sommes": (
        GrammarConcept(id=7, external_id="FR2_A11_ETRE", name="Être", level="A1", category="Verbs"),
        {"id": "fr2-a11-etre-fill-1192", "prompt": "Nous ___ à Marseille cette semaine.", "correct_answer": "sommes"},
        "somes",
        "sommes",
    ),
}


def _typed_gap(db_session, language: str, case: str) -> tuple[dict, dict]:
    from app.services.atelier import AtelierCorrectionService

    concept, item, learner, _target = CASES[case]
    item = {
        **item,
        "accepted_answers": [item["correct_answer"]],
        "bank_unit": concept.external_id,
        "lesson_external_id": concept.external_id,
    }
    service = AtelierCorrectionService(db_session)
    service.explanation_language = language
    answers = {"answers": {item["id"]: learner}}
    result = service._correct_recognize(concept, "fill", {"items": [item]}, answers)
    assert result["verdict"] != "correct", result
    [after] = result["errata"]
    view = solution_gate.learner_view(
        solution_gate.mark(result, chance=True, language=language), answer_payload=answers, context=item["prompt"]
    )
    [before] = view["errata"]
    return before, after


@pytest.mark.parametrize("case", sorted(CASES))
@pytest.mark.parametrize("language", ["en", "de", "fr"])
def test_typed_gap_names_the_spelling(db_session, language: str, case: str) -> None:
    before, after = _typed_gap(db_session, language, case)
    target = CASES[case][3]
    shown = after["why_wrong"]
    assert SPELLING[language] in shown, f"after the solution, the reason is not the spelling: {shown!r}"
    assert RULE_GLOSS not in shown, f"after the solution, the rule's gloss is the reason: {shown!r}"
    assert ENDING[language] not in shown, f"after the solution: {shown!r}"
    hint = before["hint"]
    assert SPELLING[language] in hint, f"before the solution, the reason is not the spelling: {hint!r}"
    assert RULE_GLOSS not in hint, f"before the solution, the rule's gloss is the reason: {hint!r}"
    assert target not in hint, f"the answer leaks before the solution: {hint!r}"
