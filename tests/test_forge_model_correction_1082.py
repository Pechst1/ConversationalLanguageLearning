"""#1082 (root cause #250): La Forge printed a model's correction as it came.

Live walk 26 Nov 2026 (production, A1.1 day 44), La Forge items 2 and 4:

* «Je voudrais une banane, s il te plait.» to Margaux («Qu'est-ce que je te sers ?»):
  the note read «The conjunction « s » elides before « il »; write the two parts with
  an apostrophe.» («s» is no word: it is «si» with its vowel dropped), and «One possible
  answer» was «Je voudrais une banane, s'il vous plaît.», vous to a speaker who says tu.
* «Excusez-moi, quelle heure le café ouvre aujourd hui ?» was corrected to
  «Excusez-moi, À quelle heure le café ouvre aujourd'hui ?», a capital mid-sentence.

Why the code allowed it: the line, the note and the answer shown are each the model's
text, and the checks that hold a correction to the learner's sentence (#250: the span,
the fix, the note's claims about accents and apostrophes) never read the fix's case,
a note's word class for an elided piece, or the register of the answer shown. Each is
now held to what the sentence and the card say.
"""
from __future__ import annotations

from app.services.forge_grading import refine_production_correction


def _refined(learner: str, corrected: str, errata: list[dict]) -> dict:
    correction = {"verdict": "partial", "score_0_4": 2, "corrected_answer": corrected, "errata": errata}
    return refine_production_correction(correction, learner_text=learner, accepted=[], language="en")


def _erratum(learner: str, target: str, why: str) -> dict:
    return {"learner_text": learner, "corrected_target": target, "why_wrong": why, "task_error_type": "grammar"}


def test_the_corrected_line_has_no_capital_mid_sentence() -> None:
    learner = "Excusez-moi, quelle heure le café ouvre aujourd hui ?"
    refined = _refined(
        learner,
        "Excusez-moi, À quelle heure le café ouvre aujourd'hui ?",
        [
            _erratum("quelle heure", "À quelle heure", "To ask when, say « à quelle heure »."),
            _erratum("aujourd hui", "aujourd'hui", "Write « aujourd'hui » with an apostrophe."),
        ],
    )
    assert refined["corrected_answer"] == "Excusez-moi, à quelle heure le café ouvre aujourd'hui ?", refined
    targets = [item["corrected_target"] for item in refined["errata"]]
    assert "à quelle heure" in targets and "À quelle heure" not in targets, targets


def test_a_capital_that_starts_a_sentence_or_a_name_stays() -> None:
    from app.services.forge_grading import lower_mid_sentence

    assert lower_mid_sentence("Bonjour. À demain !", "bonjour. a demain") == "Bonjour. À demain !"
    assert lower_mid_sentence("Il dit : « Où es-tu ? »", "") == "Il dit : « Où es-tu ? »"
    assert lower_mid_sentence("Je vais à Paris avec Margaux.", "je vais a paris avec margaux") == (
        "Je vais à Paris avec Margaux."
    )


def test_the_note_for_s_il_names_si_not_a_conjunction_s() -> None:
    refined = _refined(
        "Je voudrais une banane, s il te plait.",
        "Je voudrais une banane, s'il te plait.",
        [_erratum("s il", "s'il", "The conjunction « s » elides before « il »; write the two parts with an apostrophe.")],
    )
    notes = [item["why_wrong"] for item in refined["errata"]]
    assert notes, refined
    assert not any("conjunction « s »" in note for note in notes), notes
    assert any("« si »" in note for note in notes), notes


def test_the_answer_shown_to_a_tu_speaker_says_tu() -> None:
    from app.services.free_card_contract import model_answer

    item = {
        "id": "s1",
        "prompt": "Margaux : « Qu'est-ce que je te sers ? » Réponds en français, avec cette règle.",
        "example_answer": "Je voudrais une banane, s'il vous plaît.",
        "accepted_answers": ["Je voudrais une banane, s'il vous plaît.", "Je voudrais une banane, s'il te plaît."],
    }
    # The learner's own words share as much with either answer: nothing but the register
    # may decide which one is shown.
    for learner in ("", "Je voudrais une banane."):
        answer = model_answer({"items": [item]}, learner_text=learner)
        assert "vous plaît" not in answer, f"vous to a speaker who says tu: {answer!r}"
        assert answer == "Je voudrais une banane, s'il te plaît.", answer
    # The badge decides when the card has one.
    vous = {**item, "prompt": "Réponds en français.", "character": {"register": "vous"}}
    assert "vous plaît" in model_answer({"items": [vous]}, learner_text="")
