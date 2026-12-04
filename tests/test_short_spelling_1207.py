"""#1207: a misspelt short être/avoir form is a spelling slip, not an ending or the rule.

Walk of 4 Dec (`a1-de-fresh`), La Forge. On avoir, typed gap «___ une affiche
moderne.» (key «Ils ont»), the learner typed «Ils ond»: the card answered with
avoir's gloss («Avoir heißt haben …»), about a choice the learner got right. On
être, «Finde den Fehler» in «Je es à la gare.», the learner typed «sui»: the card
said «Die Endung stimmt nicht».

The diff asked the acceptance guard (``is_typo_of``) whether a pair is a spelling
slip, and that guard refuses every key under five letters and every pair it can cut
into two endings («sui|·» / «sui|s», «on|d» / «on|t»): rules that keep a short word
from being *accepted* as a typo, read as rules about what a miss is *called*.
"""
from __future__ import annotations

import re

import pytest

from app.db.models.grammar import GrammarConcept
from app.services import solution_gate
from app.services.forge_grading import describe_diff, slip_category, token_diff

ENDING = {"de": "Endung", "en": "ending", "fr": "terminaison"}
SPELLING = {"de": "Schreibweise", "en": "check the spelling", "fr": "orthographe"}
#: avoir's gloss, the rule's own line, in each language (the walk saw the German one).
AVOIR_GLOSS = {"de": "heißt haben", "en": "to have", "fr": "posséder"}

SHORT_SLIPS = [("sui", "suis"), ("ond", "ont"), ("et", "est"), ("avont", "avons")]


@pytest.mark.parametrize(("learner", "target"), SHORT_SLIPS, ids=[pair[0] for pair in SHORT_SLIPS])
@pytest.mark.parametrize("language", ["de", "en", "fr"])
def test_slip(learner: str, target: str, language: str) -> None:
    ops = token_diff(learner, target)
    assert [op["kind"] for op in ops] == ["spelling"], f"«{learner}» for «{target}» classed as {ops}"
    why = describe_diff(ops, language)
    assert ENDING[language] not in why, why
    assert SPELLING[language] in why, why
    category = slip_category(token_diff(f"Je {learner}", f"Je {target}"), f"Je {target}")
    assert category is not None and category["category"] == "spelling", f"«{learner}» for «{target}»: {category}"


@pytest.mark.parametrize(
    ("learner", "target", "kind"),
    [("Tu es", "Tu as", "word"), ("Elle as", "Elle a", "person"), ("Il arrive", "Il arrivera", "ending")],
    ids=["es-as", "as-a", "arrivera"],
)
def test_forms(learner: str, target: str, kind: str) -> None:
    ops = token_diff(learner, target)
    assert [op["kind"] for op in ops] != ["spelling"], f"«{learner}» for «{target}» classed as {ops}"
    if kind in {"ending", "word"}:
        assert [op["kind"] for op in ops] == [kind], ops
    else:
        category = slip_category(ops, target)
        assert category is not None and category["category"].startswith("person"), category


def test_accept() -> None:
    """Naming a slip is not accepting one: «sui» is still no typo of «suis»."""

    from app.services.answer_acceptance import is_typo_of

    for learner, target in SHORT_SLIPS:
        assert not is_typo_of(learner, target), (learner, target)
    # Words of their own stay what they are: «lit» is no misspelt «lait».
    assert token_diff("lit", "lait")[0]["kind"] != "spelling"
    assert token_diff("vent", "vend")[0]["kind"] != "spelling"


def _typed_gap(db_session, language: str) -> tuple[dict, dict]:
    from app.services.atelier import AtelierCorrectionService

    concept = GrammarConcept(id=8, external_id="FR2_A11_AVOIR", name="Avoir", level="A1", category="Verbs")
    item = {
        "id": "fr2-a11-avoir-fill-1207",
        "prompt": "___ une affiche moderne.",
        "correct_answer": "Ils ont",
        "accepted_answers": ["Ils ont"],
        "bank_unit": concept.external_id,
        "lesson_external_id": concept.external_id,
    }
    service = AtelierCorrectionService(db_session)
    service.explanation_language = language
    answers = {"answers": {item["id"]: "Ils ond"}}
    result = service._correct_recognize(concept, "fill", {"items": [item]}, answers)
    assert result["verdict"] != "correct", result
    [after] = result["errata"]
    view = solution_gate.learner_view(
        solution_gate.mark(result, chance=True, language=language), answer_payload=answers, context=item["prompt"]
    )
    [before] = view["errata"]
    return before, after


@pytest.mark.parametrize("language", ["de", "en", "fr"])
def test_ils_ond(db_session, language: str) -> None:
    before, after = _typed_gap(db_session, language)
    hint = before["hint"]
    assert SPELLING[language] in hint, f"before the solution, the reason is not the spelling: {hint!r}"
    assert AVOIR_GLOSS[language] not in hint, f"before the solution, avoir's gloss is the reason: {hint!r}"
    assert not re.search(r"\bont\b", hint), f"the answer leaks before the solution: {hint!r}"
    shown = after["why_wrong"]
    assert SPELLING[language] in shown, f"after the solution: {shown!r}"
    assert AVOIR_GLOSS[language] not in shown, f"after the solution, avoir's gloss is the reason: {shown!r}"


def _find_the_mistake(language: str) -> tuple[dict, dict]:
    from app.services.atelier import AtelierCorrectionService

    service = AtelierCorrectionService(None)
    service.explanation_language = language
    item = {
        "id": "t1207",
        "type": "error_correction",
        "source": "Je es à la gare.",
        "expected_answer": "Je suis à la gare.",
    }
    answers = {"answers": {"t1207": "Je sui à la gare."}}
    concept = GrammarConcept(id=7, external_id="FR2_A11_ETRE", name="Être", level="A1", category="Verbs")
    result = service._correct_transform_rule_based(concept, {"items": [item]}, answers)
    [after] = result["errata"]
    view = solution_gate.learner_view(
        solution_gate.mark(result, chance=True, language=language), answer_payload=answers, context=item["source"]
    )
    [before] = view["errata"]
    return before, after


@pytest.mark.parametrize("language", ["de", "en", "fr"])
def test_je_sui(language: str) -> None:
    before, after = _find_the_mistake(language)
    assert ENDING[language] not in before["hint"], f"before the solution: {before['hint']!r}"
    shown = after["why_wrong"]
    assert ENDING[language] not in shown, f"after the solution: {shown!r}"
    assert SPELLING[language] in shown, f"after the solution: {shown!r}"
