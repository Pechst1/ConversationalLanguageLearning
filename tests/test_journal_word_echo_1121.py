"""#1121, seen again on the 2 Dec 2026 live walk (day 50, scene «Margaux emballe les verres").

After #1173 the retell was still held to «Tu l'as bien retenu.», and the card printed
«Margaux te regarde. « Il manque quelque chose : Tu l'as bien retenu. »». The line is the
second half of the character's reaction to a word the learner used on their own
(``turn_plan.noticed_word``): «Tiens, « carte » ! Tu l'as bien retenu.». The sentence split
cut the reaction in two; the half that quotes the word was no detail (#1173), and its other
half, which only praises the learner's memory of that word, became the thing the scene
«kept». The scene's own lines are the walk's. No model call.
"""

from __future__ import annotations

from types import SimpleNamespace

import pytest

from app.services.journal import (
    character_reaction,
    content_cues,
    reveal_view,
    scene_facts_for,
    score_content_recall,
)

ECHO = "Tu l'as bien retenu."
CAUGHT = "Margaux te regarde. « Il manque quelque chose : Tu l'as bien retenu. »"
RETELL = (
    "Margaux emballe les verres au Mistral. Elle met un verre au bout du zinc. "
    "Moi, je ai dit non, parce que le verre de Odile reste ici."
)


def _turn(learner: str, character: str) -> dict:
    return {
        "learner": learner,
        "character": character,
        "lines": [{"speaker_id": "margaux", "speaker_name": "Margaux", "text_fr": character}],
        "correction": None,
    }


def _verres():
    """The walk's scene: the glasses, Odile's glass at the end of the zinc, then the card
    the learner names twice, and Margaux reacts to «carte» each time."""

    turns = [
        _turn("Oui, je t'aide.", "Je mets le verre d'Odile au bout du zinc."),
        _turn("Pourquoi Gus ne parle pas de la carte ?", "Je ne sais pas. Gus ne m'a rien dit. Tiens, « carte » !"),
        _turn("La carte est sous le sucrier.", f"Tiens, « carte » ! {ECHO}"),
    ]
    scene = SimpleNamespace(ordinal=0, kind="scene", public_prompt={"setup_fr": "", "character_line_fr": ""}, private_task={})
    respond = SimpleNamespace(ordinal=1, kind="respond", public_prompt={}, private_task={"turns": turns, "ledger": {}})
    return SimpleNamespace(
        scenario_snapshot={"character_name": "Margaux", "location_name": "Le Mistral", "title_fr": "Margaux emballe les verres"},
        recap_snapshot={},
        serial_episode_id="ep-x",
        steps=[scene, respond],
    )


def test_the_praise_of_a_noticed_word_is_not_what_the_scene_kept():
    held = [fact.text_fr for fact in scene_facts_for(_verres(), story_context={})]
    assert ECHO not in held, f"the retell is held to «{ECHO}», Margaux's praise of the learner's word: {held}"
    assert held, "the scene's own events are still details"


@pytest.mark.parametrize(
    "echo",
    [ECHO, "Tu l'as retenu !", "Tu t'en souviens.", "Bravo, tu l'as retenu.", "Vous l'avez bien retenu."],
)
def test_an_entry_stored_with_the_praise_never_prints_the_stitched_line(echo):
    """An entry offered before the fix keeps its stored targets; they are read through the
    same rule, so the card cannot say «Il manque quelque chose : Tu l'as bien retenu.»."""

    stored = [
        {"key": "scene:1:2:1", "kind": "scene", "text_fr": echo, "cues": content_cues(echo), "speaker_name": "Margaux"},
        {
            "key": "scene:1:0:0",
            "kind": "scene",
            "text_fr": "Je mets le verre d'Odile au bout du zinc.",
            "cues": content_cues("Je mets le verre d'Odile au bout du zinc."),
            "speaker_name": "Margaux",
        },
    ]
    recall = score_content_recall("Gus est parti.", stored)
    line = character_reaction(character_name="Margaux", recall=recall)
    assert echo not in str(line), f"the card printed «{line}»"
    assert line != CAUGHT
    kept = reveal_view({"title_fr": "Margaux emballe les verres"}, kept=[f for f in stored if f["text_fr"] in {
        r["text_fr"] for r in recall["missed"] + recall["matched"]}])["kept"]
    assert echo not in [item["text_fr"] for item in kept], kept


def test_the_walks_retell_is_not_short_of_the_praise():
    facts = [fact.as_dict() for fact in scene_facts_for(_verres(), story_context={})]
    recall = score_content_recall(RETELL, facts)
    assert ECHO not in [m["text_fr"] for m in recall["missed"]], recall["missed"]


@pytest.mark.parametrize(
    "line",
    [
        "Je mets le verre d'Odile au bout du zinc.",
        "Tu as gardé la carte de Gus.",
        "Tu sais, Gus est parti.",
        "Tu restes au Mistral.",
    ],
)
def test_a_line_about_the_story_stays_a_detail(line):
    facts = [{"key": "k", "kind": "scene", "text_fr": line, "cues": content_cues(line)}]
    recall = score_content_recall("Rien.", facts)
    assert recall["facts_total"] == 1, f"«{line}» tells what happened and was dropped"
