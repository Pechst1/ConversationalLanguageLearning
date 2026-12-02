"""#1179: a stem spelling slip in the right form is a spelling slip, not an ending one.

Walk of 2 Dec (`a1-de-fresh`), La Forge on être, «Finde den Fehler»: «Nous êtes à
Marseille cette semaine.», the learner typed «somes» for «sommes». The card said
«Die Endung stimmt nicht: Du hast «somes» geschrieben, hier steht «sommes».» Both
words end in -es; the stem lost an m. ``_ending`` called any pair with a common
prefix of three letters «same stem, different ending» without checking that the
words differ only after it.
"""
from __future__ import annotations

import pytest

from app.db.models.grammar import GrammarConcept
from app.services import solution_gate
from app.services.atelier import AtelierCorrectionService
from app.services.forge_grading import describe_diff, token_diff

ENDING_WORDS = {"de": "Endung", "en": "ending", "fr": "terminaison"}
DOUBLE = {"de": "zwei {letter}", "en": "double {letter}", "fr": "deux {letter}"}


@pytest.mark.parametrize(
    ("learner", "target", "letter"),
    [("somes", "sommes", "m"), ("apeler", "appeler", "p"), ("arive", "arrive", "r")],
    ids=["somes", "apeler", "arive"],
)
@pytest.mark.parametrize("language", ["de", "en", "fr"])
def test_stem(learner, target, letter, language) -> None:
    """A dropped double letter in the stem is named as spelling, with the letter."""

    ops = token_diff(learner, target)
    assert [op["kind"] for op in ops] == ["spelling"], f"«{learner}» for «{target}» classed as {ops}"
    why = describe_diff(ops, language)
    assert ENDING_WORDS[language] not in why, why
    assert DOUBLE[language].format(letter=letter) in why, why
    assert f"«{target}»" in why.replace("« ", "«").replace(" »", "»"), why


def test_slips() -> None:
    """A doubled letter the key writes once, and other slips of the finger."""

    assert token_diff("parrle", "parle") == [
        {"kind": "spelling", "learner": "parrle", "target": "parle", "letter": "r", "count": "1"}
    ]
    assert "mit einem r" in describe_diff(token_diff("parrle", "parle"), "de")
    # A third l in «aller» is still «aller» with two l.
    assert "double l" in describe_diff(token_diff("alller", "aller"), "en")
    # Two letters swapped: named as spelling, with both words.
    assert [op["kind"] for op in token_diff("smeaine", "semaine")] == ["spelling"]
    why = describe_diff(token_diff("Nous partons cette smeaine.", "Nous partons cette semaine."), "fr")
    assert "orthographe" in why and "« semaine »" in why and "terminaison" not in why, why


@pytest.mark.parametrize(("learner", "target"), [("arrive", "arrivera"), ("mange", "manges"), ("petit", "petite")], ids=["arrivera", "manges", "petite"])
@pytest.mark.parametrize("language", ["de", "en", "fr"])
def test_ending(learner, target, language) -> None:
    """A different ending stays an ending."""

    ops = token_diff(learner, target)
    assert [op["kind"] for op in ops] == ["ending"], ops
    assert ENDING_WORDS[language] in describe_diff(ops, language)


def test_words() -> None:
    """Another word that differs by one letter is no spelling slip."""

    # «lit» is a word of its own, not «lait» misspelt; «vent» / «vend» differ at the end.
    assert token_diff("lit", "lait")[0]["kind"] != "spelling"
    assert token_diff("vent", "vend")[0]["kind"] != "spelling"


def _find_the_mistake(language: str) -> tuple[dict, dict]:
    service = AtelierCorrectionService(None)
    service.explanation_language = language
    item = {
        "id": "t1",
        "type": "error_correction",
        "source": "Nous êtes à Marseille cette semaine.",
        "expected_answer": "Nous sommes à Marseille cette semaine.",
    }
    answers = {"answers": {"t1": "Nous somes à Marseille cette semaine."}}
    concept = GrammarConcept(id=7, external_id="FR2_A11_ETRE", name="Être", level="A1", category="Verbs")
    result = service._correct_transform_rule_based(concept, {"items": [item]}, answers)
    [after] = result["errata"]
    view = solution_gate.learner_view(
        solution_gate.mark(result, chance=True, language=language), answer_payload=answers, context=item["source"]
    )
    [before] = view["errata"]
    return before, after


@pytest.mark.parametrize("language", ["de", "en", "fr"])
def test_walk(language: str) -> None:
    """The walk's item names the spelling before and after the solution."""

    before, after = _find_the_mistake(language)
    hint = before["hint"]
    assert hint.strip(), "nothing is said before the solution"
    assert ENDING_WORDS[language] not in hint, f"before the solution: {hint}"
    assert "sommes" not in hint, f"the answer leaks before the solution: {hint}"
    shown = after["why_wrong"]
    assert ENDING_WORDS[language] not in shown, f"after the solution: {shown}"
    assert DOUBLE[language].format(letter="m") in shown, f"after the solution: {shown}"
