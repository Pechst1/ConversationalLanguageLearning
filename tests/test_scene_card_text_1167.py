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
