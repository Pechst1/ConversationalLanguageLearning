"""#1122 (live walk of 28 Nov 2026): one rule, one standing on every screen.

La Forge's header showed «Level 6» for «On = we» under a full bar; the Cahier listed the
same rule as «practising · shaky in practice · to review»; the end sheet then offered
«Ready for the test? … Pass, and the rule is yours». Root cause #143: the three screens
read a rule's state from three places — the forge view sent no stage at all, the end
sheet read ``concept_life.concept_stage``, the Cahier's register ``progress_stage`` and
its map its own ``map_stage``.

Here one learner's ``UserGrammarProgress`` is read by each surface the learner sees,
from the server: the séance's rule (``ForgeService.view``), the end sheet's rule
(``AtelierSRSService._forge_rule_progress``), the Cahier map's row (``grammar_map``) and
the Cahier register's row (``progress_stage``, the notebook's word). They must give the
same stage and the same level, for the walk's state and for a rule met but not practised
yet (the reviewer's case on #1149: La Forge «introduced», the Cahier «practising»).
"""
from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Any

import pytest
from sqlalchemy.orm import Session

from app.core.forge import Rung
from app.db.models.grammar import UserGrammarProgress
from app.services.concept_life import progress_stage
from app.services.forge import ForgeService

NOW = datetime.now(UTC)

#: Each learner state: the progress row's fields, and the stage every screen must name.
STATES: dict[str, tuple[dict[str, Any], str]] = {
    # The walk: «On = we» at the top level (Level 6), met days ago and practised, not held.
    "walk-top-level-practising": (
        {"forge_rung": int(Rung.FREE_USE), "reps": 4, "introduced_at": NOW - timedelta(days=5), "stability": 6.0},
        "practising",
    ),
    # Seen in the Règle today, its first forge about to start: met, nothing practised.
    "met-not-practised": (
        {"forge_rung": int(Rung.DISCRIMINATE), "reps": 0, "introduced_at": NOW - timedelta(hours=1)},
        "introduced",
    ),
    # A forge level stored, never introduced by the journey, nothing practised.
    "forge-level-only": (
        {"forge_rung": int(Rung.BUILD), "reps": 0, "introduced_at": None},
        "new",
    ),
    # Both «Tenue» conditions on the row but no «Tenue» recorded (an older row): the level
    # does not count it held, so no screen may call it held.
    "held-conditions-unrecorded": (
        {
            "forge_rung": int(Rung.PRODUCE),
            "reps": 9,
            "introduced_at": NOW - timedelta(days=40),
            "free_use_first_at": NOW - timedelta(days=20),
            "free_use_last_at": NOW - timedelta(days=2),
            "spaced_success_at": NOW - timedelta(days=3),
        },
        "practising",
    ),
    "held": (
        {"forge_rung": int(Rung.FREE_USE), "reps": 9, "introduced_at": NOW - timedelta(days=40), "held_at": NOW - timedelta(days=1)},
        "held",
    ),
}


def _learner_with(db_session: Session, fields: dict[str, Any]):
    from tests.test_forge_integration import _forge_session

    user, concept, session, _shared = _forge_session(db_session)
    progress = (
        db_session.query(UserGrammarProgress)
        .filter(UserGrammarProgress.user_id == user.id, UserGrammarProgress.concept_id == concept.id)
        .one_or_none()
    ) or UserGrammarProgress(user_id=user.id, concept_id=concept.id)
    for name, value in fields.items():
        setattr(progress, name, value)
    db_session.add(progress)
    db_session.commit()
    forge = ForgeService(db_session)
    forge.attach(user=user, session=session, keep_concepts=True)
    db_session.commit()
    return user, concept, session, forge, progress


def _screens(db_session: Session, user, concept, session, forge, progress) -> dict[str, dict[str, Any]]:
    from app.services.atelier import AtelierSRSService
    from app.services.grammar_map import grammar_map

    forge_rule = next(rule for rule in forge.view(user=user, session=session)["rules"] if rule["concept_id"] == concept.id)
    sheet_rule = AtelierSRSService(db_session)._forge_rule_progress(
        user=user, concept_id=concept.id, stage_before=None, attempts=[], started_at=None
    )
    map_row = next(
        rule
        for band in grammar_map(db_session, user)["bands"]
        for rule in band["rules"]
        if rule["concept_id"] == concept.id
    )
    return {
        "forge header": {"stage": forge_rule.get("stage"), "rung": forge_rule["rung"]},
        "end sheet": {"stage": sheet_rule.get("stage")},
        "cahier map": {"stage": map_row.get("life_stage"), "rung": map_row["rung"]},
        "cahier register": {"stage": progress_stage(progress)},
    }


@pytest.mark.parametrize("state", sorted(STATES))
def test_every_screen_names_one_stage_for_one_rule(db_session: Session, state: str):
    fields, expected = STATES[state]
    screens = _screens(db_session, *_learner_with(db_session, fields))
    stages = {screen: shown["stage"] for screen, shown in screens.items()}
    assert set(stages.values()) == {expected}, f"{state}: one rule, {len(set(stages.values()))} stages: {stages}"
    # One level too: the séance's header and the Cahier's sheet read the same rung.
    assert screens["forge header"]["rung"] == screens["cahier map"]["rung"] == int(fields["forge_rung"]), screens


def test_no_test_is_offered_for_a_rule_at_the_top_level(db_session: Session):
    """«Pass, and the rule is yours» under «Level 6 of 6»: two levels for one rule."""

    from app.services.forge import test_out_candidate

    fields, _stage = STATES["walk-top-level-practising"]
    user, concept, _session, _forge, progress = _learner_with(db_session, fields)
    assert test_out_candidate(db_session, user=user, concept_ids=[concept.id], now=NOW) is None
    # One step below the top keeps its offer.
    progress.forge_rung = int(Rung.PRODUCE)
    db_session.add(progress)
    db_session.commit()
    offer = test_out_candidate(db_session, user=user, concept_ids=[concept.id], now=NOW)
    assert offer is not None and offer["concept_id"] == concept.id
