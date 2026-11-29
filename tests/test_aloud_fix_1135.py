"""#1135 (child of #145): the scene's end card shows «One line to say aloud» and, under it,
«One thing to fix». Both must be about the same reply.

Live walk of 29 Nov, day 47, «Les verres de Margaux». The 2nd reply gave a reason
(«Parce que la valise de Lila est vide, et je pense à mon chat Gaston à Berlin…»), so the
page's own line, which gives another reason, gave way to it (#379). The 3rd reply had a
slip («a Berlin»). The card offered the 2nd reply as the line and, under it, the 3rd
reply's fix «a Berlin → à Berlin»: a fix the line above it already had.

The fix on the card is always the closing reply's (it is that reply's feedback). So when
the closing reply was corrected, the line is that reply made right, or there is none.
"""

from __future__ import annotations

from types import SimpleNamespace

import pytest

from app.services import spoken_reply


@pytest.fixture(autouse=True)
def spoken_on(monkeypatch):
    monkeypatch.setattr(spoken_reply.settings, "ATELIER_SPOKEN_REPLY_ENABLED", True)
    monkeypatch.setattr(spoken_reply.settings, "STORY_SCENE_RECORD", True)


FIRST = "Bonsoir Margaux, je suis contente de te voir ce soir."
SECOND = "Parce que la valise de Lila est vide, et je pense à mon chat Gaston à Berlin. Tu as un chat, Margaux ?"
THIRD = "Demain je vais a Berlin avec Lila."
THIRD_FIXED = "Demain je vais à Berlin avec Lila."
#: The page's line was written before the learner spoke: its reason is not theirs.
PAGE_LINE = "Je reste ici parce que je suis fatiguée ce soir."


def _step(third_fixed: str, *, suggested: str = PAGE_LINE, route: dict | None = None):
    turns = [
        {"learner": FIRST, "character": "Bonsoir !"},
        {"learner": SECOND, "character": "Un chat ? Non."},
        {
            "learner": THIRD,
            "character": "Ah, Berlin.",
            "correction": {"span_fr": "a Berlin", "corrected_fr": third_fixed, "kind": "edit"},
        },
    ]
    if route is not None:
        turns[-1]["route"] = route
    return SimpleNamespace(
        status="completed",
        private_task={"turns": turns, "response_task": {"suggested_response_fr": suggested}},
    )


def _card(step, third_fixed: str):
    """What the closing card shows: the line, and the closing reply's own fix."""

    fix = SimpleNamespace(span_fr="a Berlin", corrected_fr=third_fixed, kind="edit")
    return spoken_reply.repeat_line_for(step, fix), fix


def test_line_and_fix_same_reply():
    """Only the 3rd reply has a slip: the line is the 3rd reply made right, so the fix's
    «à Berlin» is in it, and the 2nd reply (with no fix to show) is not the line."""

    line, fix = _card(_step(THIRD_FIXED), THIRD_FIXED)
    assert line != SECOND, (
        "the line to say aloud is the 2nd reply while the fix under it corrects the 3rd: "
        f"line={line!r}, fix={fix.span_fr!r} -> {fix.corrected_fr!r}"
    )
    assert line == THIRD_FIXED
    assert "à Berlin" in line


def test_unfit_fix_no_line():
    """The fix mended one slip and left another («cafe»): that sentence is never offered
    (#445), and no other reply stands in under a fix that is not about it."""

    left = "Demain je vais à Berlin avec le cafe de Lila."
    step = _step(left)
    step.private_task["turns"][-1]["learner"] = "Demain je vais a Berlin avec le cafe de Lila."
    line, fix = _card(step, left)
    assert line is None or fix.corrected_fr in line, (
        f"the line {line!r} is another reply than the one the fix {fix.span_fr!r} corrects"
    )


def test_audio_door_same_line():
    """line_audio asks without the correction: the one kept with the turn decides."""

    step = _step(THIRD_FIXED)
    assert spoken_reply.repeat_line_for(step) == spoken_reply.repeat_line_for(
        step, SimpleNamespace(corrected_fr=THIRD_FIXED)
    )


def test_no_fix_keeps_earlier_facts():
    """#379 still stands: with no fix on the card, the reply that gave the reason is the line."""

    step = _step(THIRD_FIXED)
    del step.private_task["turns"][-1]["correction"]
    step.private_task["turns"][-1]["learner"] = THIRD_FIXED
    assert spoken_reply.repeat_line_for(step, None) == SECOND


def test_flag_off_same_rule(monkeypatch):
    monkeypatch.setattr(spoken_reply.settings, "STORY_SCENE_RECORD", False)
    line, fix = _card(_step(THIRD_FIXED), THIRD_FIXED)
    assert line != SECOND, f"flag off: the line is the 2nd reply under the 3rd reply's fix ({line!r})"
    assert line is None or "à Berlin" in line
