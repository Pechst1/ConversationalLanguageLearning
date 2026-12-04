"""#1204: «From your mistakes» names the rule that explains the slip.

Live walk of 4 Dec 2026 (A1.1, day 52). The slip «a cette rencontre» → «à cette
rencontre» came back under «Rule: Avoir: I have, I'm 20, I'm hungry», and «parler a
Lila» → «parler à Lila» under «Rule: Present tense of -er verbs»: the stored mistake's
concept tag, read because «a» is an avoir form by homograph. The slip is the accent
that makes «a» the preposition «à»; a learner sent to the avoir rule looks for a verb.
The card names what tells the two words apart, not the tag.
"""
from __future__ import annotations

import pytest

from app.services.journey_contracts import TargetKind, TargetRef
from app.services.journey_planner import build_recall_task
from app.services.repair_context import RepairContext
from tests.test_journey_planner import _brief

AVOIR = (("en", "Avoir: I have, I'm 20, I'm hungry"), ("de", "Avoir: ich habe, ich bin 20, ich habe Hunger"))
ER = (("en", "Present tense of -er verbs"), ("de", "Präsens der Verben auf -er"))


def _task(slip: str, fix: str, sentence: str, titles):
    task = build_recall_task(
        target=TargetRef(kind=TargetKind.ERROR, id="err-1204", label_fr=fix),
        scenario=_brief(),
        affordances=[],
        optional=False,
        learner_text=slip,
        repair=RepairContext(sentence=sentence, rule=titles[0][1], rule_titles=titles),
    )
    assert task is not None and task.slip_fr == slip
    return task


@pytest.mark.parametrize(
    ("slip", "fix", "sentence", "titles", "tag"),
    [
        ("a cette rencontre", "à cette rencontre", "Je pense encore a cette rencontre avec Lila.", AVOIR, "Avoir"),
        ("parler a Lila", "parler à Lila", "Demain je vais parler a Lila du marché.", ER, "-er verbs"),
    ],
    ids=["a-cette-rencontre", "parler-a-lila"],
)
def test_rule_explains_the_accent_slip(slip, fix, sentence, titles, tag) -> None:
    task = _task(slip, fix, sentence, titles)
    for line in (task.goal_native, task.rule_native):
        assert tag not in (line or ""), (
            f"the repair of «{slip}» → «{fix}» names «{line}»: the stored concept tag, "
            "not the rule that explains the slip (the accent that makes «a» the preposition «à»)"
        )
        assert "«à»" in (line or "") and "«a»" in (line or ""), line


def test_rule_kept_when_it_explains_the_slip() -> None:
    # «parle» → «parlé» is the participle the passé composé rule teaches: its tag stays.
    titles = (("en", "Passé composé with avoir, regular and irregular participles"),)
    task = _task("parle", "parlé", "Gus a parle de un duc.", titles)
    assert "Passé composé with avoir" in (task.goal_native or "")
