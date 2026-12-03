"""#1121 (attempt 2): the Journal holds a retell to what the scene established, never to
the character's praise of a word, and its card never pastes a line into the character's
own sentence.

Live walk 2 Dec 2026 (after #1173): the retell of «Margaux emballe les verres» was held to
«Tu l'as bien retenu.», the second half of Margaux's reaction to a word the learner had
reviewed («Tiens, « carte » ! Tu l'as bien retenu.»), and the card printed «Margaux te
regarde. « Il manque quelque chose : Tu l'as bien retenu. »». #1173 dropped the half that
quotes the word; the praise half became «what the scene kept».

Live walk 3 Dec 2026: «Marin Lévêque te regarde. « Il manque quelque chose : Je crois que
Lila veut que tu restes avec nous. »»: a line of the scene, said in the first person,
pasted after «:» so that it reads as the character's new sentence.

Review of #1184, note 4: a phrase list misses the praise the prompt asks for («Bien
retenu !», «Tu as bonne mémoire !») and swallows real events («Tu as appris la vérité.»).
The reaction is marked on the turn it is said in (``heard.noticed_word``), and a stored
turn without the mark is read by what the sentence says: praise with no object of its own.
Note 5: the week-later answer «Margaux a gardé les verres d'Odile au Mistral» is scored
against the scene's facts and credited.
"""

from __future__ import annotations

from types import SimpleNamespace

import pytest

from app.services import scene_ledger
from app.services.journal import (
    character_reaction,
    content_cues,
    reads_as_detail,
    recall_targets,
    scene_facts_for,
    scene_lines,
    score_content_recall,
)

STITCHED_3_DEC = (
    "Marin Lévêque te regarde. « Il manque quelque chose : Je crois que Lila veut que tu restes avec nous. »"
)
STITCHED_2_DEC = "Margaux te regarde. « Il manque quelque chose : Tu l'as bien retenu. »"


def _scene_journey(*, title: str, character: str, location: str, turns: list[dict]):
    scene = SimpleNamespace(ordinal=0, kind="scene", public_prompt={"setup_fr": "", "character_line_fr": ""}, private_task={})
    for turn in turns:
        turn.setdefault("correction", None)
        turn["character"] = "\n".join(line["text_fr"] for line in turn["lines"])
    respond = SimpleNamespace(ordinal=1, kind="respond", public_prompt={}, private_task={"turns": turns, "ledger": {}})
    return SimpleNamespace(
        scenario_snapshot={"character_name": character, "location_name": location, "title_fr": title},
        recap_snapshot={},
        serial_episode_id="ep-x",
        steps=[scene, respond],
    )


def _margaux(text: str) -> dict:
    return {"speaker_id": "margaux", "speaker_name": "Margaux", "text_fr": text}


def _given(journey) -> set[str]:
    scenario = journey.scenario_snapshot
    return set(
        content_cues(" ".join(str(scenario.get(k) or "") for k in ("character_name", "location_name", "title_fr")))
    )


def _held(journey) -> list[str]:
    return [fact.text_fr for fact in scene_facts_for(journey, story_context={})]


# ---------------------------------------------------------------------------
# The reaction to a noticed word is marked on its turn, and never a detail
# ---------------------------------------------------------------------------


def _verres(*, praise: str = "Tu l'as bien retenu.", marked: bool = True):
    """«Margaux emballe les verres»: Odile's glasses stay at the Mistral, the learner says
    «verre» and Margaux reacts to it, then Gus is coming with the van."""

    noticed = {"heard": {"noticed_word": "verre"}} if marked else {}
    return _scene_journey(
        title="Margaux emballe les verres",
        character="Margaux",
        location="Le Mistral",
        turns=[
            {"learner": "Bonjour Margaux.", "lines": [_margaux("Je garde les verres d'Odile ici, au Mistral.")]},
            {"learner": "Je prends un verre.", "lines": [_margaux(f"Tiens, « verre » ! {praise}")], **noticed},
            {"learner": "Et Gus ?", "lines": [_margaux("Gus arrive demain avec le camion.")]},
        ],
    )


def test_the_praise_half_of_the_reaction_is_not_what_the_scene_kept():
    """The 2 Dec walk: the retell was held to «Tu l'as bien retenu.»."""
    held = _held(_verres())
    assert "Tu l'as bien retenu." not in held, f"the retell is held to Margaux's praise of the learner's word: {held}"
    assert "Je garde les verres d'Odile ici, au Mistral." in held, held


def test_a_marked_reaction_is_dropped_whatever_words_it_praises_with():
    """The mark, not a phrase list: praise in words no rule knows is still the reaction."""
    held = _held(_verres(praise="Ça, c'est quelqu'un qui écoute."))
    assert "Ça, c'est quelqu'un qui écoute." not in held, (
        f"Margaux's reaction to «verre» was kept as a detail of the scene: {held}"
    )


def test_the_ledger_shows_which_word_a_turn_reacted_to():
    step = _verres().steps[1]
    turns = scene_ledger.on_screen(step)["turns"]
    assert [turn.get("noticed_word") for turn in turns] == [None, "verre", None], turns


def test_without_a_reaction_the_word_in_an_event_stays_a_detail():
    """A turn marked with a word whose reply never quotes it back drops nothing."""
    journey = _scene_journey(
        title="Margaux emballe les verres",
        character="Margaux",
        location="Le Mistral",
        turns=[
            {
                "learner": "Je prends un verre.",
                "heard": {"noticed_word": "verre"},
                "lines": [_margaux("Odile a cassé un verre hier. Gus arrive demain avec le camion.")],
            },
        ],
    )
    held = _held(journey)
    assert held == ["Odile a cassé un verre hier.", "Gus arrive demain avec le camion."], held


@pytest.mark.parametrize(
    "praise",
    [
        "Tu l'as bien retenu.",
        "Tu t'en souviens.",
        "Vous l'avez retenu !",
        "Bien retenu !",
        "Bien joué, tu l'as retenu.",
        "Tu te souviens !",
        "Tu as bonne mémoire !",
        "Tu n'as pas oublié.",
    ],
)
def test_praise_of_the_learners_memory_is_no_detail(praise):
    """A stored turn has no mark: praise with no object of its own is read as praise."""
    assert not reads_as_detail(praise), f"«{praise}» praises the learner's memory and reads as a detail"
    held = _held(_verres(praise=praise, marked=False))
    assert praise not in held, held


@pytest.mark.parametrize(
    "event",
    [
        "Tu as appris la vérité.",
        "Tu as retenu la leçon de Gus.",
        "Tu as appris le français à Lyon.",
        "Odile a retenu la table pour huit heures.",
        "Gus ne se souvient pas de la règle.",
    ],
)
def test_a_line_that_says_something_happened_stays_a_detail(event):
    assert reads_as_detail(event), f"«{event}» tells something that happened and was dropped as praise"


def test_an_entry_stored_with_the_praise_never_prints_it():
    """An entry offered before the fix keeps its stored targets; they are read again."""
    stored = [
        {"key": "scene:1:1:0", "kind": "scene", "text_fr": "Tu l'as bien retenu.", "cues": ["retenu"], "speaker_name": "Margaux"},
    ]
    assert recall_targets(stored) == [], "a stored praise is still a target"
    recall = score_content_recall("Margaux emballe les verres d'Odile.", stored)
    line = character_reaction(character_name="Margaux", recall=recall)
    assert line != STITCHED_2_DEC, line


# ---------------------------------------------------------------------------
# Review note 5: the week-later answer is credited with the scene's event
# ---------------------------------------------------------------------------

WEEK_LATER_1_DEC = "Margaux a gardé les verres d'Odile au Mistral."


def test_the_week_later_answer_is_credited_with_what_the_scene_established():
    journey = _verres()
    facts = [fact.as_dict() for fact in scene_facts_for(journey, story_context={})]
    recall = score_content_recall(WEEK_LATER_1_DEC, facts, scene=scene_lines(journey), given=_given(journey))
    assert recall["matched"], (
        f"«{WEEK_LATER_1_DEC}» was scored 0/{recall['facts_total']} («None of what the scene kept appears») "
        f"against {[m['text_fr'] for m in recall['missed']]}"
    )


# ---------------------------------------------------------------------------
# The card says whose words it quotes; it never pastes a line into its own sentence
# ---------------------------------------------------------------------------


def _missed(text: str, *, kind: str = "scene", speaker: str | None = None) -> dict:
    item = {"kind": kind, "text_fr": text}
    if speaker:
        item["speaker_name"] = speaker
    return {"status": "scored", "matched": [], "missed": [item]}


def test_the_3_dec_stitched_line_is_never_printed():
    recall = _missed("Je crois que Lila veut que tu restes avec nous.", speaker="Marin Lévêque")
    line = character_reaction(character_name="Marin Lévêque", recall=recall) or ""
    assert line != STITCHED_3_DEC, f"the card pasted the scene's line into Marin's sentence: {line}"
    assert "“Je crois que Lila veut que tu restes avec nous.”" in line, line
    assert "Je t’ai dit" in line, line


def test_another_persons_line_is_quoted_as_theirs():
    recall = _missed("Je crois que Marin a peur.", speaker="Lila Bonnet")
    line = character_reaction(character_name="Marin Lévêque", recall=recall) or ""
    assert "Lila Bonnet a dit : “Je crois que Marin a peur.”" in line, line


def test_the_learners_own_sentence_is_quoted_as_theirs():
    """A checked reply of the learner («said») is theirs: «Je veux garder le cahier» is not
    Marchand's sentence."""
    recall = _missed("Je veux garder le cahier.", kind="said")
    line = character_reaction(character_name="M. Marchand", recall=recall) or ""
    assert "Tu m’as dit : “Je veux garder le cahier.”" in line, line
    assert "Il manque quelque chose : Je veux" not in line, line


def test_the_voice_lane_turn_keeps_the_word_it_was_asked_to_react_to():
    """The mark is written where the reply is: the turn keeps ``turn_plan.noticed_word``."""
    from app.services.story_lanes import VoiceReply, _heard_of

    voice = VoiceReply(reply_fr="Tiens, « clé » ! Tu l'as retenu.", understood_intent="L'apprenant a la clé.", needs_clarification=False)
    heard = _heard_of(voice, "J'ai la clé.", noticed_word="clé")
    assert heard.get("noticed_word") == "clé", heard
    assert "noticed_word" not in _heard_of(voice, "J'ai la clé.", noticed_word=None)
