"""#1134, #1140: the «From your mistakes» repair item is built from what the slip is.

#1134 (live walk 29 Nov 2026, production): the item «Im suis au Mistral.» («Write what
you said, correctly», rule «I am, you are») offered the tiles est / Im / au / Mistral.
and no «Il», and «Im est au Mistral.» was marked Correct. The stored correction fixed
the span its error named (suis → est) and kept the learner's German «Im», and the item
took that line, unexamined, as its key: its tiles and its accept-list.

#1140 (walk 29 Nov 2026, a2-en): La Forge's line «Elle a acheter un tableau …», fixed by
the learner to «achete» (accent missing), came back the next day as «From your mistakes
· Write what you said, correctly» with tiles that already held «acheté»: the slip could
not be made again, and the line, a drill's own, was framed as the learner's.

The item's key, widget and goal are now read off the stored slip: a correction that kept
a word that is certainly not French is made French before it is a key; a slip inside a
word (accent, apostrophe, elision, an ending) is typed; a word order slip keeps its
tiles; a slip saved from a La Forge drill line is not called «what you said».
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

PRONOUN_RULE = "I am, you are: subject pronouns and être"
AVOIR_RULE = "Passé composé with avoir"


def _user(db) -> User:
    user = User(
        id=uuid.uuid4(),
        email=f"mistakes-1134-{uuid.uuid4().hex[:8]}@example.com",
        hashed_password="x",
        native_language="en",
        target_language="fr",
        proficiency_level="A1",
    )
    db.add(user)
    db.commit()
    return user


def _item(slip: str, fix: str, *, rule: str | None = None, sentence: str | None = None, repair=None):
    return build_recall_task(
        target=TargetRef(kind=TargetKind.ERROR, id="err-1134", label_fr=fix),
        scenario=_brief(),
        affordances=[],
        optional=False,
        learner_text=slip,
        repair=repair if repair is not None else RepairContext(sentence=sentence, rule=rule),
    )


def _tiles(task) -> list[str]:
    return [str(tile["text_fr"]) for tile in task.options or []]


def _build(task, words: list[str]) -> list[str]:
    """The tile ids that spell ``words``, a missing tile kept as its word (no build)."""

    pool = list(task.options or [])
    ids: list[str] = []
    for word in words:
        tile = next((tile for tile in pool if tile["text_fr"] == word), None)
        if tile is None:
            ids.append(f"missing:{word}")
            continue
        pool.remove(tile)
        ids.append(str(tile["id"]))
    return ids


def _outcome(db, task, *, typed: str | None = None, words: list[str] | None = None) -> TaskOutcome:
    if words is not None:
        answer = AttemptAnswer(mode=InputMode.TEXT, text="", tile_ids=_build(task, words))
    else:
        answer = AttemptAnswer(mode=InputMode.TEXT, text=typed or "")
    return evaluate_recall(
        db, user=_user(db), task=task, answer=answer, assistance=AssistanceLevel.NONE
    ).outcome


# --- #1134: the key is French ------------------------------------------------------


def test_the_im_item_offers_il_and_no_im(db_session) -> None:
    task = _item("Im suis au Mistral.", "Im est au Mistral.", rule=PRONOUN_RULE)
    assert task is not None, "the learner's pronoun slip left the day instead of being repaired"
    assert task.task_type == "tiles", task.task_type
    tiles = _tiles(task)
    assert "Il" in tiles, f"no «Il» tile: {tiles}"
    assert "Im" not in tiles, f"the tile bank offers the non-word «Im»: {tiles}"
    assert task.solution_fr == "Il est au Mistral."


def test_im_est_au_mistral_is_not_right_and_il_est_is(db_session) -> None:
    task = _item("Im suis au Mistral.", "Im est au Mistral.", rule=PRONOUN_RULE)
    assert task is not None
    assert _outcome(db_session, task, words=["Im", "est", "au", "Mistral."]) is not TaskOutcome.MET, (
        "«Im est au Mistral.» was marked Correct"
    )
    assert _outcome(db_session, task, words=["Il", "est", "au", "Mistral."]) is TaskOutcome.MET


@pytest.mark.parametrize(
    ("line", "key"),
    [
        ("Im est au Mistral.", "Il est au Mistral."),
        ("Im est au Mistral, Marin.", "Il est au Mistral, Marin."),
        ("She est ma sœur.", "Elle est ma sœur."),
        ("she est contente.", "elle est contente."),
        ("Ich suis au café.", "Je suis au café."),
        ("Ich ai un chat.", "J'ai un chat."),
        # A word flagged only for its umlaut is a name, wherever it stands (#758 review).
        ("Jürgen a un chat.", "Jürgen a un chat."),
        ("Zürich est belle.", "Zürich est belle."),
        ("Jürgen et moi sommes amis.", "Jürgen et moi sommes amis."),
        ("Je travaille chez Müller.", "Je travaille chez Müller."),
        # Nothing flagged: the line is its own key.
        ("Je suis au Mistral.", "Je suis au Mistral."),
        # The gender cannot be decided, or nothing derives a French word.
        ("They sont mes amies.", None),
        ("Je suis the client.", None),
        # #1143 review: «you» takes the person of the verb it is joined to, never a fixed
        # «tu» («Tu êtes» is no French key).
        ("You êtes très gentil.", "Vous êtes très gentil."),
        ("You avez un chat.", "Vous avez un chat."),
        ("You es gentil.", "Tu es gentil."),
        # #1143 review: a pronoun whose person the verb contradicts derives nothing; the
        # key never pairs a subject with a verb of another person («J'est», «Nous est»).
        ("Ich est là.", None),
        ("We est là.", None),
        ("She suis contente.", None),
        ("He sommes amis.", None),
        ("You est là.", None),
    ],
)
def test_the_answer_key_is_made_french_or_refused(line, key) -> None:
    from app.services.forge_grading import french_answer_key

    assert french_answer_key(line) == key


def test_a_correction_nothing_makes_french_is_not_posed() -> None:
    assert _item("Je suis the client.", "Je suis the client!", rule=PRONOUN_RULE) is None


def test_you_etes_is_not_keyed_as_tu_etes(db_session) -> None:
    """#1143 review: «You are très gentil.» fixed to «You êtes …» was keyed «Tu êtes …»."""

    task = _item("You are très gentil.", "You êtes très gentil.", rule=PRONOUN_RULE)
    assert task is not None, "the learner's pronoun slip left the day instead of being repaired"
    accepted = [task.solution_fr, *(task.accepted_answers or [])]
    assert "Tu êtes très gentil." not in accepted, f"«Tu êtes» is the key: {accepted}"
    assert task.solution_fr == "Vous êtes très gentil.", task.solution_fr
    if task.task_type == "tiles":
        assert _outcome(db_session, task, words=["Tu", "êtes", "très", "gentil."]) is not TaskOutcome.MET, (
            "«Tu êtes très gentil.» was marked Correct"
        )
    else:
        assert _outcome(db_session, task, typed="Tu êtes très gentil.") is not TaskOutcome.MET, (
            "«Tu êtes très gentil.» was marked Correct"
        )


def test_a_pronoun_the_verb_contradicts_is_not_posed() -> None:
    """#1143 review: «Ich bin au café.» fixed to «Ich est au café.» was posed as «J'est …»."""

    assert _item("Ich bin au café.", "Ich est au café.", rule=PRONOUN_RULE) is None


# --- #1140: a slip inside a word is typed ------------------------------------------

ACHETE = (
    "Elle a achete un tableau à la brocante samedi dernier.",
    "Elle a acheté un tableau à la brocante samedi dernier.",
)


def test_an_accent_slip_is_typed_not_built_from_tiles_holding_the_fix() -> None:
    slip, fix = ACHETE
    task = _item(slip, fix, rule=AVOIR_RULE)
    assert task is not None
    assert task.task_type == "short_answer" or {"achete", "acheté"} <= set(_tiles(task)), (
        f"the tiles {_tiles(task)} hold only the fix: the accent slip cannot be made again"
    )


def test_the_accent_slip_typed_again_is_refused(db_session) -> None:
    slip, fix = ACHETE
    task = _item(slip, fix, rule=AVOIR_RULE)
    assert task is not None
    if task.task_type == "short_answer":
        assert _outcome(db_session, task, typed=slip) is not TaskOutcome.MET
        assert _outcome(db_session, task, typed=fix) is TaskOutcome.MET
    else:
        assert _outcome(db_session, task, words=slip.split()) is not TaskOutcome.MET


def test_an_elision_slip_of_three_words_is_typed() -> None:
    task = _item("je ai trouvé des lettres", "j'ai trouvé des lettres", rule=AVOIR_RULE)
    assert task is not None
    assert task.task_type == "short_answer" or {"je", "ai", "j'ai"} <= set(_tiles(task)), (
        f"the tiles {_tiles(task)} hold only «j'ai»: the elision slip cannot be made again"
    )


def test_a_word_order_slip_keeps_its_tiles() -> None:
    task = _item("Je mange toujours ne pas ici.", "Je ne mange toujours pas ici.", rule="La négation")
    assert task is not None
    assert task.task_type == "tiles", task.task_type


# --- #1140: a La Forge line is not «what you said» ---------------------------------


def test_a_slip_saved_from_a_la_forge_line_is_not_called_what_you_said() -> None:
    from app.services.repair_context import repair_context_of

    slip, fix = ACHETE
    repair = repair_context_of({"erratum_rule": AVOIR_RULE, "erratum_source": "atelier"})
    assert repair is not None
    task = _item(slip, fix, repair=repair)
    assert task is not None
    goal = str(task.goal_native or "")
    assert "what you said" not in goal.lower() and "wrote yourself" not in goal.lower(), goal
    assert AVOIR_RULE in goal


def test_a_slip_from_the_learners_own_line_is_still_what_you_said() -> None:
    from app.services.repair_context import repair_context_of

    repair = repair_context_of({"erratum_rule": PRONOUN_RULE, "erratum_source": "journey"})
    task = _item("Im suis au Mistral.", "Im est au Mistral.", repair=repair)
    assert task is not None
    assert "Write what you said, correctly." in str(task.goal_native or "")


def test_the_errata_target_carries_where_the_slip_was_saved(db_session) -> None:
    from app.db.models.error import UserError
    from app.services.journey_errata import build_errata_target

    user = _user(db_session)
    error = UserError(
        id=uuid.uuid4(),
        user_id=user.id,
        error_category="grammar",
        original_text=ACHETE[0],
        correction=ACHETE[1],
        display_label="Passé composé",
        source_type="atelier",
        state="open",
    )
    db_session.add(error)
    db_session.commit()
    target = build_errata_target(error)
    assert target is not None
    assert target.as_candidate().metadata.get("erratum_source") == "atelier"


def test_the_first_time_sticker_does_not_claim_a_line_the_learner_wrote() -> None:
    from pathlib import Path

    source = (Path(__file__).resolve().parents[1] / "web-frontend" / "lib" / "first-steps.ts").read_text()
    for claim in ("Something you wrote yourself", "Was du selbst geschrieben hast", "Ce que tu as écrit toi-même"):
        assert claim not in source, f"the «From your mistakes» sticker still says «{claim}»"
