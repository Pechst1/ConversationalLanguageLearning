"""#1063 / #1121: the Journal's recall check credits what the scene established.

#1063, live walk 25 Nov 2026 (A1.1, day 43). Retelling the evening at La gérance Marchand,
the learner wrote «Hier, Marchand a dit : non, ce nest pas possible. Margaux a peur de
lui. Je veux garder le cahier de ma grand-mere.» Marchand never said that, and the screen
said «You recalled everything the scene kept (1/1)». The kept line's cues were «grand» and
«mere», the two halves of one written word, and «dit», from «Marchand a dit», a word that
only says who spoke. «The scene as it was» then quoted other lines and never the kept one.

#1121, live walk 28 Nov 2026 (A1.1, day 46). The retell «Lila et moi sommes allés chez
Marchand. Il y avait un pigeon sur son bureau. Marchand veut un nom sur la carte, mais je ne
sais pas pourquoi. Je pense a Odile.» got «None of what the scene kept appears (0/2)»: the
targets were two of Lila's quoted lines, one a fragment («ça me touche.») and one an echo of
a word («Tiens, « café », tu t'en souviens.»), and the card printed «Lila Bonnet te regarde.
« Il manque quelque chose : Tiens, « café », tu t'en souviens. »». The week-later line named
another person after every answer and never said which scene it meant.
"""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from types import SimpleNamespace

import pytest

from app.db.models.journal import JournalEntry
from app.services.journal import (
    character_reaction,
    content_cues,
    scene_facts_for,
    scene_lines,
    score_content_recall,
)
from tests.test_journal import NOW, TODAY, _concept, _FakeCorrector, _journey, _service, _user


@pytest.fixture(autouse=True)
def journal_table(db_engine):
    JournalEntry.__table__.create(bind=db_engine, checkfirst=True)
    yield


def _score_against(journey, text: str) -> dict:
    facts = [fact.as_dict() for fact in scene_facts_for(journey, story_context={})]
    scenario = journey.scenario_snapshot
    given = set(
        content_cues(" ".join(str(scenario.get(k) or "") for k in ("character_name", "location_name", "title_fr")))
    )
    return score_content_recall(text, facts, scene=scene_lines(journey), given=given)


def _scene_journey(*, title: str, character: str, location: str, turns: list[dict], opener: str = ""):
    scene = SimpleNamespace(
        ordinal=0,
        kind="scene",
        public_prompt={"setup_fr": "", "character_line_fr": opener},
        private_task={},
    )
    respond = SimpleNamespace(ordinal=1, kind="respond", public_prompt={}, private_task={"turns": turns, "ledger": {}})
    return SimpleNamespace(
        scenario_snapshot={"character_name": character, "location_name": location, "title_fr": title},
        recap_snapshot={},
        serial_episode_id="ep-x",
        steps=[scene, respond],
    )


# ---------------------------------------------------------------------------
# #1063 — an invented retell is not «everything the scene kept»
# ---------------------------------------------------------------------------

WALK_1063 = (
    "Hier, Marchand a dit : non, ce nest pas possible. Margaux a peur de lui. "
    "Je veux garder le cahier de ma grand-mere."
)
KEPT_1063 = "Votre grand-mère ne vous a rien dit."


def _gerance_1063():
    """Day 42: Camille opens, the learner says no, Marchand answers and the scene ends."""
    return _scene_journey(
        title="L'autre côté",
        character="M. Marchand",
        location="La gérance Marchand",
        opener="Grand-père veut parler avec vous. Sans les autres.",
        turns=[
            {
                "learner": "Non. Je ne sais pas.",
                "character": f"Je comprends. {KEPT_1063}",
                "correction": None,
            }
        ],
    )


def test_1063_the_scene_kept_marchands_line():
    held = [fact.text_fr for fact in scene_facts_for(_gerance_1063(), story_context={})]
    assert held == [KEPT_1063], held


def test_1063_the_walks_invented_retell_is_not_everything_the_scene_kept():
    """Done-when: «You recalled everything the scene kept (1/1)» for the walk's retell."""
    recall = _score_against(_gerance_1063(), WALK_1063)
    found, total = len(recall["matched"]), recall["facts_total"]
    assert total and found < total, (
        f"«{WALK_1063}» was scored {found}/{total} («You recalled everything the scene kept») "
        f"on {[(m['text_fr'], m['cues_hit']) for m in recall['matched']]}"
    )


def test_1063_one_compound_word_is_one_piece_of_evidence():
    """«grand-mère» is one word: it cannot be the two cues a long line needs."""
    recall = _score_against(_gerance_1063(), "Ma grand-mère est partie.")
    assert recall["matched"] == [], recall["matched"]


def test_1063_who_spoke_is_not_what_was_said():
    """«a dit» frames a memory; the kept line's «rien dit» is not recalled by it."""
    recall = _score_against(_gerance_1063(), "Marchand a dit quelque chose sur ma grand-mère.")
    assert recall["matched"] == [], recall["matched"]


def test_1063_a_true_retell_of_marchands_line_is_still_recalled():
    recall = _score_against(_gerance_1063(), "Marchand dit que ma grand-mère ne m'a rien dit.")
    assert [m["text_fr"] for m in recall["matched"]] == [KEPT_1063], recall


@pytest.mark.parametrize(
    ("line", "retell"),
    [
        ("Hier, le café a fermé.", "Je bois un café le matin."),
        ("Il dit que la boulangerie ferme.", "La porte ferme mal."),
    ],
)
def test_1063_a_frame_word_never_lowers_how_many_words_a_line_needs(line, retell):
    """Review of attempt 1: holding frame words out of the hits must not make one unrelated
    word recall a three-word line."""
    facts = [{"key": "k", "kind": "scene", "text_fr": line, "cues": content_cues(line)}]
    recall = score_content_recall(retell, facts)
    assert recall["matched"] == [], (line, retell, recall["matched"])


def test_1063_a_line_made_only_of_frame_words_can_still_be_recalled():
    facts = [{"key": "k", "kind": "scene", "text_fr": "Il a dit pourquoi.", "cues": ["dit", "pourquoi"]}]
    recall = score_content_recall("Il a dit pourquoi.", facts)
    assert len(recall["matched"]) == 1, recall


def test_1063_the_reveal_shows_the_line_the_check_used(db_session):
    """Done-when: the kept item shown under «The scene as it was» is the one the check used."""
    from app.api.v1.endpoints.journal import _entry_view

    user = _user(db_session)
    _journey(db_session, user, local_date=TODAY - timedelta(days=1), concept=_concept(db_session))
    service = _service(db_session, _FakeCorrector())
    entry = service.offer(user, now=NOW)
    entry = service.write(user, entry, text="Hier, au Mistral, Romy et moi, nous avons parlé d'un livre.")
    reveal = _entry_view(entry, TODAY).model_dump()["reveal"]
    used = [fact["text_fr"] for fact in entry.scene_facts]
    marked = [item.get("text_fr") for item in reveal.get("kept") or []]
    assert used and marked == used, (
        f"the check held the retell to {used}, «The scene as it was» marks {marked}: {reveal}"
    )


# ---------------------------------------------------------------------------
# #1121 — the retell is checked against what happened, not against quoted fragments
# ---------------------------------------------------------------------------

WALK_1121 = (
    "Lila et moi sommes allés chez Marchand. Il y avait un pigeon sur son bureau. "
    "Marchand veut un nom sur la carte, mais je ne sais pas pourquoi. Je pense a Odile."
)
FRAGMENTS = ("Tiens, « café », tu t'en souviens.", "ça me touche.")
CAUGHT = "Lila Bonnet te regarde. « Il manque quelque chose : Tiens, « café », tu t'en souviens. »"


def _line(speaker_id: str, name: str, text: str) -> dict:
    return {"speaker_id": speaker_id, "speaker_name": name, "text_fr": text}


def _gerance_1121():
    """Day 45 at the gérance: Marchand's pigeon, the name on the card, Odile; then Lila."""
    turns = [
        {
            "learner": "Bonjour monsieur.",
            "lines": [_line("marchand", "M. Marchand", "Il y a un pigeon sur mon bureau, regardez.")],
            "correction": None,
        },
        {
            "learner": "Pour Odile ?",
            "lines": [_line("marchand", "M. Marchand", "Je veux un nom sur la carte avant lundi.")],
            "correction": None,
        },
        {
            "learner": "Un café, merci.",
            "lines": [_line("lila", "Lila Bonnet", "Tiens, « café », tu t'en souviens.")],
            "correction": None,
        },
        {
            "learner": "Merci, Lila.",
            "lines": [_line("lila", "Lila Bonnet", "Tu dis « merci »… ça me touche.")],
            "correction": None,
        },
    ]
    for turn in turns:
        turn["character"] = "\n".join(line["text_fr"] for line in turn["lines"])
    return _scene_journey(
        title="La gérance Marchand", character="Lila Bonnet", location="La gérance Marchand", turns=turns
    )


def test_1121_the_retell_is_credited_with_the_pigeon_and_the_name_on_the_card():
    recall = _score_against(_gerance_1121(), WALK_1121)
    credited = " ".join(m["text_fr"] for m in recall["matched"])
    assert "pigeon" in credited and "carte" in credited, (
        f"«What you remember» credited {len(recall['matched'])}/{recall['facts_total']}: "
        f"matched {[m['text_fr'] for m in recall['matched']]}, missed {[m['text_fr'] for m in recall['missed']]}"
    )


def test_1121_no_target_is_a_fragment_or_an_echoed_word():
    held = [fact.text_fr for fact in scene_facts_for(_gerance_1121(), story_context={})]
    bad = [text for text in held if text[:1].islower() or "«" in text or "“" in text]
    assert not bad, f"the scene's details include fragments or quoted words: {bad}"


def test_1121_an_entry_stored_with_those_targets_never_prints_the_stitched_line():
    """An entry offered before the fix keeps its stored targets: they are read through the
    same rule, so the card cannot say «Il manque quelque chose : Tiens, « café »…»."""
    stored = [
        {
            "key": f"scene:1:{i}:0",
            "kind": "scene",
            "text_fr": text,
            "cues": content_cues(text),
            "speaker_name": "Lila Bonnet",
        }
        for i, text in enumerate(FRAGMENTS)
    ]
    recall = score_content_recall(WALK_1121, stored)
    line = character_reaction(character_name="Lila Bonnet", recall=recall)
    assert line != CAUGHT, line
    assert not [m for m in recall["missed"] if m["text_fr"] in FRAGMENTS], recall["missed"]


def _written_entry(db_session, user, *, days_ago: int, character: str, title: str) -> JournalEntry:
    scene_date = TODAY - timedelta(days=days_ago)
    entry = JournalEntry(
        user_id=user.id,
        journey_id=_journey(db_session, user, local_date=scene_date).id,
        status="written",
        version="journal-v1",
        scene_date=scene_date,
        offered_on=scene_date + timedelta(days=1),
        followup_due_on=scene_date + timedelta(days=7),
        cue={"character_name": character, "location_name": "Paris", "title_fr": title},
        scene_facts=[],
        scene_reveal={"title_fr": title},
        entry_text="Un texte.",
        followup_prompt_fr=f"Et la semaine dernière, avec {character} ?",
    )
    db_session.add(entry)
    db_session.commit()
    db_session.refresh(entry)
    return entry


def test_1121_the_week_later_line_names_its_scene(db_session):
    from app.api.v1.endpoints.journal import _followup_view

    user = _user(db_session)
    entry = _written_entry(db_session, user, days_ago=8, character="Camille Marchand", title="La gérance Marchand")
    shown = _followup_view(entry).prompt_fr
    assert "Camille Marchand" in shown and "La gérance Marchand" in shown, (
        f"«{shown}» does not say which scene it asks about"
    )


def test_1121_the_week_later_line_keeps_one_person_for_the_day(db_session):
    user = _user(db_session)
    first = _written_entry(db_session, user, days_ago=9, character="Camille Marchand", title="La gérance Marchand")
    _written_entry(db_session, user, days_ago=8, character="Lila Bonnet", title="Le pigeon")
    service = _service(db_session)
    asked = service.followup_due(user, now=NOW)
    assert asked is not None and asked.id == first.id
    first.followup_text = "La semaine dernière, Camille a cherché un papier pour Odile."
    first.followup_answered_at = NOW
    db_session.add(first)
    db_session.commit()

    later = service.followup_due(user, now=NOW + timedelta(hours=1))
    assert later is None, (
        f"after answering «{first.followup_prompt_fr}» the week-later line now asks «{later.followup_prompt_fr}»"
    )
    tomorrow = datetime.combine(TODAY + timedelta(days=1), datetime.min.time(), tzinfo=UTC) + timedelta(hours=9)
    assert service.followup_due(user, now=tomorrow) is not None
