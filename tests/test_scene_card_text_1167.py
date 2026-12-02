"""#1167: a card the scene has shown keeps its words, and a direct question gets an answer.

Live walk 1 Dec 2026, scene «Margaux emballe les verres». The box opened on «La carte
« Règle n°1 : rester » est sous le sucrier.»; Margaux then «read» the card as «Je lis :
« À Odile, avec amour. »». Before that she met «Mais pourquoi la carte de Gus est sous le
sucrier ? Cest toi qui as cache la carte ?» with a question of her own. The text is the
walk's, exactly. No model call.
"""

from __future__ import annotations

import pytest

from app.services import lane_guards, scene_ledger
from app.services import living_story as engine
from app.services import story_lanes as lanes

PREVIOUSLY = "La carte « Règle n°1 : rester » est sous le sucrier."
OPENING = "Je range les verres de la fête. Tu m'aides ?"
REPLY_2 = "Mais pourquoi la carte de Gus est sous le sucrier ? Cest toi qui as cache la carte ?"
REPLY_3 = "Oui, je veux lire la carte…"
WALK_ANSWER_2 = "Oui, ta grand-mère compte beaucoup. « La carte »… Tu veux la lire ?"
WALK_READING = "Je lis : « À Odile, avec amour. »"


def _payload(opening: str, learner: str, history: list[dict] | None = None) -> dict:
    rows = history or []
    return {
        "story": {"level": "A1", "learner": {"address": "neutral"}, "control_language": "en", "commitments": []},
        "scene": {"character_id": "margaux", "opening_line_fr": opening, "objective_native": "", "panels": []},
        "learner_text": learner,
        "history": rows,
        "targets": [],
        "turn_plan": {},
        "ledger": scene_ledger.build(opening_line_fr=opening, history=rows, learner_text=learner),
    }


def _codes(reply: str, payload: dict) -> list[str]:
    return [finding.code for finding in lane_guards.scene_findings(reply, payload)]


# ---------------------------------------------------------------------------
# The card keeps the words the scene gave it
# ---------------------------------------------------------------------------

#: The card shown on the page itself (its opening line), then read again by the learner's ask.
CARD_ON_PAGE = _payload(
    f"{PREVIOUSLY} Tu veux la lire ?",
    REPLY_3,
    [{"learner": REPLY_2, "character": WALK_ANSWER_2}],
)


def test_a_reading_of_the_card_in_other_words_is_refused():
    findings = lane_guards.scene_findings(WALK_READING, CARD_ON_PAGE)
    assert [finding.code for finding in findings] == ["reply_misreads_writing"], (
        "Margaux read Gus's card as «À Odile, avec amour.» while the scene shows «Règle n°1 : rester»"
    )
    assert "Règle n°1 : rester" in findings[0].hint


@pytest.mark.parametrize(
    "reading",
    [
        "La carte dit : « À Odile, avec amour. »",
        "Regarde, sur la carte : « À Odile, avec amour. »",
        "C'est écrit : « À Odile, avec amour. »",
    ],
)
def test_every_way_of_reading_it_is_held_to_the_scene(reading):
    assert "reply_misreads_writing" in _codes(reading, CARD_ON_PAGE)


@pytest.mark.parametrize(
    "reply",
    [
        "Je lis : « Règle n°1 : rester. »",
        "La carte dit « Règle n°1 ». C'est Gus.",
        "Gus a écrit ça pour toi. Il veut que tu restes.",
        # Someone speaking near the card is not the card's words.
        "Je montre la carte et je dis : « C'est pour toi. »",
        # A thing the scene never gave words to may be read as the reply likes.
        "La lettre dit : « Je reviens demain. »",
    ],
)
def test_the_scenes_words_and_other_things_pass(reply):
    assert "reply_misreads_writing" not in _codes(reply, CARD_ON_PAGE)


def test_the_previously_box_is_part_of_what_the_scene_established():
    """The walk's card was in the «Précédemment» box, not in the scene's own lines."""

    rows = [{"learner": REPLY_2, "character": WALK_ANSWER_2}]
    draft = {"title_fr": "Margaux emballe les verres", "opening_line_fr": OPENING, "panels": []}
    ledger = scene_ledger.build(
        opening_line_fr=OPENING,
        history=rows,
        learner_text=REPLY_3,
        read_in=scene_ledger.page_texts(draft, [PREVIOUSLY]),
    )
    assert ledger["written"] == [{"thing": "carte", "text_fr": "Règle n°1 : rester"}]
    assert scene_ledger.for_writer(ledger)["written"] == ledger["written"], "the voice lane is told the card's words"
    payload = {"ledger": ledger, "history": rows, "learner_text": REPLY_3}
    assert _codes(WALK_READING, payload) == ["reply_misreads_writing"]
    assert _codes("Je lis : « Règle n°1 : rester. »", payload) == []


def test_a_scene_with_no_writing_tells_the_writer_nothing_new():
    ledger = scene_ledger.build(opening_line_fr=OPENING, history=[], learner_text="Oui.")
    assert "written" not in ledger and "written" not in scene_ledger.for_writer(ledger)


def test_the_misreading_is_a_veto():
    voice = lanes.VoiceReply(reply_fr=WALK_READING, understood_intent="lire la carte", needs_clarification=False)
    with pytest.raises(engine.SoftRejection) as rejected:
        engine.reply_soft_check(voice, "A1", None, REPLY_3, payload=CARD_ON_PAGE)
    assert rejected.value.vetoed
    assert "reply_misreads_writing" in rejected.value.codes


def test_the_ending_reads_the_card_as_the_scene_wrote_it():
    """The recap and the ending quote the card too: the same words, or none."""

    with pytest.raises(engine.StoryUnavailable) as refused:
        lane_guards.check_writing(["Margaux lit la carte : « À Odile, avec amour. »"], CARD_ON_PAGE)
    assert refused.value.args[0] == "ending_misreads_writing" or "ending_misreads_writing" in str(refused.value)
    lane_guards.check_writing(["Margaux lit la carte : « Règle n°1 : rester ». Tu restes."], CARD_ON_PAGE)


# ---------------------------------------------------------------------------
# A direct question is answered, or refused in character
# ---------------------------------------------------------------------------

ASKED = _payload(f"{PREVIOUSLY} Tu veux la lire ?", REPLY_2)
ASKED_ALONE = _payload(OPENING, "c'est toi qui as caché la carte ?")


def test_the_turn_keeps_both_of_its_questions():
    assert ASKED["ledger"]["learner_asked"] == REPLY_2, "«Cest toi qui as cache la carte ?» was dropped"


@pytest.mark.parametrize("payload", [ASKED, ASKED_ALONE], ids=["walk-turn", "question-alone"])
def test_a_question_of_her_own_is_not_an_answer(payload):
    assert "reply_skips_learner_question" in _codes("Tu veux la lire ?", payload), (
        "«Tu veux la lire ?» was the whole answer to «c'est toi qui as caché la carte ?»"
    )


@pytest.mark.parametrize(
    "reply",
    [
        "Non, ce n'est pas moi. C'est Gus. Tu veux la lire ?",
        "Je ne dis rien. C'est à Gus de te le dire.",
        "Moi ? Non ! Gus l'a mise là.",
        "Oui, c'est moi, tu comprends ?",
    ],
)
def test_an_answer_or_an_in_character_refusal_passes(reply):
    assert "reply_skips_learner_question" not in _codes(reply, ASKED)


# ---------------------------------------------------------------------------
# Attempt 2 (review of #1174): the walk's own ways of naming the card, and scenes with
# more than one thing of a kind
# ---------------------------------------------------------------------------

DRAFT = {"title_fr": "Margaux emballe les verres", "opening_line_fr": OPENING, "panels": []}


def _box_payload(box: list[str], learner: str = REPLY_3, opening: str = OPENING, rows: list | None = None) -> dict:
    """The scene as the walk played it: the card is only in the «Précédemment» box."""

    rows = rows if rows is not None else [{"learner": REPLY_2, "character": WALK_ANSWER_2}]
    built = {"opening_line_fr": opening, "history": rows, "learner_text": learner}
    page_texts = getattr(scene_ledger, "page_texts", None)
    if page_texts is None:  # before #1167 the ledger never read what the learner read
        return {"ledger": scene_ledger.build(**built), "history": rows, "learner_text": learner}
    ledger = scene_ledger.build(**built, read_in=page_texts({**DRAFT, "opening_line_fr": opening}, box))
    return {"ledger": ledger, "history": rows, "learner_text": learner}


def _walk_box() -> dict:
    return _box_payload([PREVIOUSLY])


@pytest.mark.parametrize(
    "reading",
    [
        "La carte de Gus dit : « À Odile, avec amour. »",
        "La carte de ta grand-mère dit : « À Odile, avec amour. »",
        "Gus a écrit : « À Odile, avec amour. »",
        "Voilà la carte. « À Odile, avec amour. »",
    ],
)
def test_a_misreading_of_gus_card_is_caught_however_the_reply_names_it(reading):
    """Review of #1174, note 1: the card's own «dit» after «de Gus» is the card speaking,
    «X a écrit : « … »» reads a written thing, and the thing may be named a sentence back."""

    assert "reply_misreads_writing" in _codes(reading, _walk_box()), (
        f"«{reading}» gives Gus's card other words than «Règle n°1 : rester» and was let through"
    )


@pytest.mark.parametrize(
    "reply",
    [
        "La carte de Gus dit : « Règle n°1 : rester. »",
        "Gus a écrit : « Règle n°1 : rester ».",
        "Voilà la carte. « Règle n°1 : rester. »",
        # Words someone says after showing the card are theirs, not the card's.
        "Gus prend la carte. « Je reste », dit-il.",
    ],
)
def test_the_walks_card_read_right_passes(reply):
    assert "reply_misreads_writing" not in _codes(reply, _walk_box())


TWO_CARDS = [
    "Les cartes sont là. Ta carte dit : « Paris, novembre. »",
    "La carte « Règle n°1 : rester » est sous le sucrier.",
]


def test_two_cards_in_the_box_are_both_kept():
    """Review of #1174, note 2: the ledger kept one card per noun, and Gus's was lost."""

    written = [row["text_fr"] for row in _box_payload(TWO_CARDS)["ledger"].get("written") or []]
    assert "Paris, novembre." in written and "Règle n°1 : rester" in written, written


@pytest.mark.parametrize(
    "reply",
    [
        "Je lis : « Règle n°1 : rester. »",
        "Sur la carte de Gus : « Règle n°1 : rester »",
        "Ta carte dit : « Paris, novembre. »",
    ],
)
def test_a_right_reading_of_either_card_is_never_vetoed(reply):
    assert "reply_misreads_writing" not in _codes(reply, _box_payload(TWO_CARDS)), (
        f"«{reply}» reads a card as the box wrote it and was vetoed"
    )


def test_a_wrong_reading_is_still_caught_with_two_cards():
    assert "reply_misreads_writing" in _codes(WALK_READING, _box_payload(TWO_CARDS))


@pytest.mark.parametrize(
    ("opening", "reply"),
    [
        # A second message is another message.
        ("Tu as un message : « Rendez-vous à huit heures. »", "Un autre message arrive : « Je suis en retard. »"),
        # Two notes in two places.
        ("Il y a une note sur la porte : « Fermé. »", "La note sur la vitrine dit : « Ouvert demain. »"),
        # «mot» is a word in a language app (review of #1174, note 3).
        ("Tu connais le mot « baguette » ?", "Le mot « pain », tu connais ?"),
        ("Le mot « sucrier », c'est pour le sucre.", "Le mot « verre », c'est pour boire."),
    ],
)
def test_another_thing_of_the_same_kind_is_not_a_misreading(opening, reply):
    payload = _box_payload([], learner="Oui.", opening=opening, rows=[])
    assert "reply_misreads_writing" not in _codes(reply, payload), (
        f"after «{opening}», «{reply}» was vetoed as a misreading"
    )


def test_a_season_day_holds_the_card_of_its_box(db_session):
    """Review of #1174, note 4: a tentpole day's ledger never read the «Précédemment» box."""

    from types import SimpleNamespace
    from uuid import uuid4

    from app.db.models.graphic_novel import GraphicNovelScene
    from app.services.season import runtime
    from tests.test_gold_ledger import _user as gold_user

    user = gold_user(db_session)
    scene = GraphicNovelScene(
        user_id=user.id, title="S", brief="B", status="ready", cache_key=str(uuid4()), prompt_version="test",
        image_model="test", image_quality="test", script_payload={"previously_fr": [PREVIOUSLY]},
    )
    db_session.add(scene)
    db_session.flush()
    scenario = SimpleNamespace(story_context={"scene_id": str(scene.id), "draft": DRAFT})
    task = SimpleNamespace(opening_line_fr=OPENING)
    rows = [{"learner": REPLY_2, "character": WALK_ANSWER_2}]
    try:
        ledger = runtime._ledger_now(scenario, task, [], rows, REPLY_3, db=db_session)
    except TypeError:  # before #1167 the season ledger had no way to read the scene's box
        ledger = runtime._ledger_now(scenario, task, [], rows, REPLY_3)
    payload = {"ledger": ledger, "history": rows, "learner_text": REPLY_3}
    assert "reply_misreads_writing" in _codes(WALK_READING, payload), (
        "on a season day the card in the box was not held: «Je lis : « À Odile, avec amour. »» passed"
    )
