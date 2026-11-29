"""#1119: La Forge rejected «quarante neuf» under «What is off» with the learner's own line.

Live walk of 28 Nov 2026 (production, A1.1, day 46), La Forge, review «Numbers 0–69 and
prices»: «Gus paid 49 euros for the painting.» answered «Gus a payé quarante neuf euros
pour le tableau.» (hyphen missing). The card said «Not yet · Find it yourself first» over a
«What is off» box that repeated the sentence unchanged, no word marked, no reason; «Show
the solution» then printed «Corrected line» with no note about the hyphen.

The model's reading never reached the card: «quarante neuf» -> «quarante-neuf» was read as
two accepted spellings of one number (``spelling_variants._number_variant`` took any
hyphen in a number as optional), and the same change read off the right sentence as two
words gone and one come (``correction_contract.changes_what_was_said``). Every fix was
refused, the corrected line became the learner's own, and nothing was left to mark. The
key knows better: a line that is an accepted answer but for a hyphen has that hyphen as
its one issue, as an accent is (#297).
"""
from __future__ import annotations

import pytest

from app.services import solution_gate
from app.services.forge_grading import refine_production_correction
from app.services.spelling_variants import is_variant_edit

LEARNER = "Gus a payé quarante neuf euros pour le tableau."
KEY = "Gus a payé quarante-neuf euros pour le tableau."
HYPHEN = {"en": "hyphen", "de": "bindestrich", "fr": "trait d’union"}

#: What a model may send back for the line: the narrow fix, the right sentence alone, the
#: whole line as one fix, or «right».
MODEL_READINGS = {
    "narrow_fix": {
        "verdict": "partial",
        "score_0_4": 2,
        "corrected_answer": KEY,
        "errata": [{"learner_text": "quarante neuf", "corrected_target": "quarante-neuf", "why_wrong": "Write it with a hyphen.", "display_label": "Numbers"}],
    },
    "sentence_only": {"verdict": "incorrect", "score_0_4": 1, "corrected_answer": KEY, "errata": []},
    "whole_line": {
        "verdict": "partial",
        "score_0_4": 2,
        "corrected_answer": KEY,
        "errata": [{"learner_text": LEARNER, "corrected_target": KEY, "why_wrong": "Corrected line.", "display_label": "Numbers"}],
    },
    "said_right": {"verdict": "correct", "score_0_4": 4, "corrected_answer": LEARNER, "errata": []},
}


def _relecture(reading: str, language: str) -> dict:
    return refine_production_correction(
        dict(MODEL_READINGS[reading]), learner_text=LEARNER, accepted=[KEY], language=language
    )


@pytest.mark.parametrize("language", ["en", "de", "fr"])
@pytest.mark.parametrize("reading", sorted(MODEL_READINGS))
def test_named(reading: str, language: str) -> None:
    refined = _relecture(reading, language)
    assert refined["verdict"] not in {"correct", "accepted"}, f"{reading}: «quarante neuf» passed"
    assert refined["corrected_answer"] == KEY
    [erratum] = refined["errata"]
    assert (erratum["learner_text"], erratum["corrected_target"]) == ("quarante neuf", "quarante-neuf"), erratum
    why = erratum["why_wrong"]
    assert "quarante-neuf" in why and HYPHEN[language] in why.lower(), f"{reading}/{language}: the reason does not name the hyphen: {why!r}"


@pytest.mark.parametrize("language", ["en", "de"])
@pytest.mark.parametrize("reading", sorted(MODEL_READINGS))
def test_marked(reading: str, language: str) -> None:
    """While the solution waits: the number is marked, a reason is given, no key shown."""

    marked = solution_gate.mark(_relecture(reading, language), chance=True, language=language)
    view = solution_gate.learner_view(marked, answer_payload={"text": LEARNER})
    assert view["errata"], f"{reading}: the «What is off» box had nothing to say"
    assert [mark["text"] for mark in view["marks"]] == ["quarante neuf"], view["marks"]
    for erratum in view["errata"]:
        hint = erratum["hint"]
        assert hint and hint.strip() != LEARNER, f"{reading}: the box is the learner's own line"
        assert HYPHEN[language] in hint.lower(), f"{reading}/{language}: the hint does not say a hyphen is missing: {hint!r}"
        assert "quarante-neuf" not in hint, "the solution waits"


@pytest.mark.parametrize("language", ["en", "de"])
def test_echo_is_no_reason(language: str) -> None:
    """Whatever the grading sent, the «What is off» box never gives the learner's own
    line back as the reason: an echo explains nothing (#1085's guard for #1119)."""

    correction = {
        "verdict": "partial",
        "score_0_4": 2,
        "corrected_answer": KEY,
        "errata": [{"learner_text": LEARNER, "corrected_target": KEY, "why_wrong": LEARNER, "hint": f"«{LEARNER}»", "display_label": "Numbers"}],
    }
    marked = solution_gate.mark(correction, chance=True, language=language)
    view = solution_gate.learner_view(marked, answer_payload={"text": LEARNER})
    [erratum] = view["errata"]
    assert erratum["hint"].strip(" «»") != LEARNER, f"the reason is the learner's own line: {erratum['hint']!r}"
    assert erratum["hint"].strip(), "the miss still says something"


def test_no_variant() -> None:
    assert not is_variant_edit("quarante neuf", "quarante-neuf")
    assert not is_variant_edit("dix sept", "dix-sept")
    # The two accepted spellings stay untouched (the 1990 reform).
    assert is_variant_edit("vingt et un", "vingt-et-un")
    assert is_variant_edit("deux cents", "deux-cents")
    assert is_variant_edit("trente et une", "trente-et-une")


def test_reform_ok() -> None:
    refined = refine_production_correction(
        {"verdict": "correct", "score_0_4": 4, "corrected_answer": "J'ai vingt-et-un ans.", "errata": []},
        learner_text="J'ai vingt-et-un ans.",
        accepted=["J'ai vingt et un ans."],
        language="en",
    )
    assert not any("hyphen" in str(item.get("why_wrong") or "").lower() for item in refined.get("errata") or [])


#: Review of attempt 1 (#1130), Problem 1: a line in a traditional spelling against a key
#: in the 1990 reform's, or a line that IS one of the accepted answers, is right.
TRADITIONAL_RIGHT = [
    ("J'ai vingt et un ans.", ["J'ai vingt-et-un ans."]),
    ("Il a deux cent trois ans.", ["Il a deux-cent-trois ans."]),
    ("J'ai vingt et un ans.", ["J'ai vingt-et-un ans.", "J'ai vingt et un ans."]),
    ("C'est le week end.", ["C'est le week-end.", "C'est le week end."]),
]


@pytest.mark.parametrize(("learner", "accepted"), TRADITIONAL_RIGHT)
def test_accepted_spelling_stays_right(learner: str, accepted: list[str]) -> None:
    refined = refine_production_correction(
        {"verdict": "correct", "score_0_4": 4, "corrected_answer": learner, "errata": []},
        learner_text=learner,
        accepted=accepted,
        language="en",
    )
    assert refined["verdict"] == "correct", f"{learner!r} against {accepted!r} was graded {refined['verdict']}"
    assert not any("hyphen" in str(item.get("why_wrong") or "").lower() for item in refined.get("errata") or []), refined["errata"]


@pytest.mark.parametrize(
    ("learner", "key", "pair"),
    [
        (LEARNER, KEY, ("quarante neuf", "quarante-neuf")),
        ("Ça fait quatre vingt dix euros.", "Ça fait quatre-vingt-dix euros.", ("quatre vingt dix", "quatre-vingt-dix")),
    ],
)
def test_missing_hyphen_still_a_miss(learner: str, key: str, pair: tuple[str, str]) -> None:
    refined = refine_production_correction(
        {"verdict": "correct", "score_0_4": 4, "corrected_answer": learner, "errata": []},
        learner_text=learner,
        accepted=[key],
        language="en",
    )
    assert refined["verdict"] != "correct", f"{learner!r}: the missing hyphen passed"
    assert [(item["learner_text"], item["corrected_target"]) for item in refined["errata"]] == [pair]


@pytest.mark.parametrize(
    ("text", "span", "replacement"),
    [
        ("J'ai quarante-neuf ans.", "quarante-neuf", "quarante neuf"),
        ("Ça fait quatre-vingt-dix euros.", "quatre-vingt-dix", "quatre vingt dix"),
    ],
)
def test_model_edit_taking_a_hyphen_away_refused(text: str, span: str, replacement: str) -> None:
    """Review of attempt 1, Problem 2: a model edit that takes a number's right hyphen
    away is refused, in scenes as in La Forge, as main refused it."""

    from app.services.correction_contract import verified_model_edit

    assert verified_model_edit(text, span, replacement, "note", language="en") is None
    assert not refine_production_correction(
        {"verdict": "partial", "score_0_4": 2, "corrected_answer": text.replace(span, replacement), "errata": [{"learner_text": span, "corrected_target": replacement, "why_wrong": "note"}]},
        learner_text=text,
        accepted=[text],
        language="en",
    ).get("errata"), "a right hyphen was «corrected» away"


def test_model_edit_joining_passes() -> None:
    """The join itself, the one fix of «quarante neuf», passes the gate."""

    from app.services.correction_contract import verified_model_edit

    edit = verified_model_edit(LEARNER, "quarante neuf", "quarante-neuf", "Write it with a hyphen.", language="en")
    assert edit is not None, "the only fix of «quarante neuf» was refused"
