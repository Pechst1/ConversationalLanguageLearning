"""#1191: a repair line that fixes the marked slip is right, whatever else it corrects.

Explore walk of 3 Dec 2026 (``a2-en``), day 2, «From your mistakes». The Courrier line
«Gus a parle de un duc et tout le monde a regarde mes chaussures.» came back with only
«parle» marked, under «Write what you said, correctly». The learner typed the line with
both participles right, «Gus a parlé de un duc et tout le monde a regardé mes
chaussures.», and was told «Not yet · Here the accent changes the word»: the key was the
raw line with only «parle» replaced, so it kept «regarde», and the right «regardé» read
as an accent slip. The item asks for the marked slip; a line that fixes it is right,
whatever else of the learner's own line it also puts right. A line that keeps the
marked slip is still «Not yet».
"""
from __future__ import annotations

import uuid

import pytest

from app.db.models.user import User
from app.services.journey_contracts import (
    AssistanceLevel,
    AttemptAnswer,
    InputMode,
    TargetKind,
    TargetRef,
    TaskOutcome,
)
from app.services.journey_learning import evaluate_recall
from app.services.journey_planner import build_recall_task
from app.services.repair_context import RepairContext
from tests.test_journey_planner import _brief

SENTENCE = "Gus a parle de un duc et tout le monde a regarde mes chaussures."
RULE = "Passé composé with avoir, regular and irregular participles"


def _user(db) -> User:
    user = User(
        id=uuid.uuid4(),
        email=f"repair-1191-{uuid.uuid4().hex[:8]}@example.com",
        hashed_password="x",
        native_language="en",
        target_language="fr",
        proficiency_level="A2",
    )
    db.add(user)
    db.commit()
    return user


def _task(slip: str = "parle", fix: str = "parlé", sentence: str = SENTENCE):
    task = build_recall_task(
        target=TargetRef(kind=TargetKind.ERROR, id="err-1191", label_fr=fix),
        scenario=_brief(),
        affordances=[],
        optional=False,
        learner_text=slip,
        repair=RepairContext(sentence=sentence, rule=RULE),
    )
    assert task is not None
    assert task.slip_fr == slip and task.source_fr == sentence
    return task


def _outcome(db, task, typed: str) -> TaskOutcome:
    return evaluate_recall(
        db,
        user=_user(db),
        task=task,
        answer=AttemptAnswer(mode=InputMode.TEXT, text=typed),
        assistance=AssistanceLevel.NONE,
    ).outcome


@pytest.mark.parametrize(
    "typed",
    [
        # The walk's line: the marked slip and the second slip of the same rule fixed.
        "Gus a parlé de un duc et tout le monde a regardé mes chaussures.",
        # The same, with «de un» put right too.
        "Gus a parlé d'un duc et tout le monde a regardé mes chaussures.",
        "Gus a parlé d’un duc et tout le monde a regardé mes chaussures",
        # Only the marked slip fixed: the key itself.
        "Gus a parlé de un duc et tout le monde a regarde mes chaussures.",
        # The part alone.
        "parlé",
    ],
    ids=["walk-line", "elided-too", "curly-no-stop", "key-itself", "part-alone"],
)
def test_fixes_slip_right(db_session, typed) -> None:
    outcome = _outcome(db_session, _task(), typed)
    assert outcome is TaskOutcome.MET, (
        f"«{typed}» fixes the marked «parle» → «parlé» and was {outcome.value}: "
        "the key kept the line's other slips, so correcting them read as a mistake"
    )


@pytest.mark.parametrize(
    "typed",
    [
        # The marked slip kept, the rest put right.
        "Gus a parle de un duc et tout le monde a regardé mes chaussures.",
        "Gus a parle d'un duc et tout le monde a regardé mes chaussures.",
        # The line as the learner wrote it.
        SENTENCE,
        # The marked slip «fixed» into another wrong form.
        "Gus a parler d'un duc et tout le monde a regardé mes chaussures.",
        # Another sentence altogether that happens to hold «parlé».
        "Gus a parlé à Lila hier soir.",
        # The marked slip fixed, a right word of the line made wrong: not a correction.
        "Gus a parlé de un duc et tout la monde a regardé mes chaussures.",
    ],
    ids=["slip-kept", "slip-kept-elided", "as-written", "parler", "other-sentence", "right-word-broken"],
)
def test_keeps_slip_not_yet(db_session, typed) -> None:
    outcome = _outcome(db_session, _task(), typed)
    assert outcome is not TaskOutcome.MET, f"«{typed}» does not fix the marked «parle» and was marked right"


# Review of #1195: the words around the marked slip are read as «put right» only where
# the change is one French grammar can vouch for. Each line below fixes the marked slip
# and breaks something else of the learner's line; main says «Not yet» and so must this.
@pytest.mark.parametrize(
    ("slip", "fix", "sentence", "typed"),
    [
        # «a» → «à»: the avoir auxiliary made the preposition, the rule the card teaches.
        ("parle", "parlé", SENTENCE, "Gus à parlé de un duc et tout le monde à regardé mes chaussures."),
        ("parle", "parlé", SENTENCE, "Gus a parlé de un duc et tout le monde à regarde mes chaussures."),
        ("mange", "mangé", "Elle est la ou il a mange.", "Elle est là où il à mangé."),
        # «de le + infinitive» holds the pronoun: French does not contract it.
        (
            "alle",
            "allé",
            "Je suis en train de le faire et je suis alle a la gare.",
            "Je suis en train du faire et je suis allé a la gare.",
        ),
        (
            "parti",
            "partie",
            "J'ai commencé à le lire et il a fini a les manger hier, elle est parti.",
            "J'ai commencé au lire et il a fini aux manger hier, elle est partie.",
        ),
        # No elision before an h aspiré.
        ("parti", "partie", "Il a vu le heros et elle est parti.", "Il a vu l'héros et elle est partie."),
    ],
    ids=["a-to-a-grave", "a-grave-slip-kept", "homographs", "de-le-inf", "a-le-inf", "h-aspire"],
)
def test_other_word_broken_not_yet(db_session, slip, fix, sentence, typed) -> None:
    outcome = _outcome(db_session, _task(slip, fix, sentence), typed)
    assert outcome is not TaskOutcome.MET, f"«{typed}» breaks a word of the learner's line and was marked right"
