"""«Le jour» — the way to the next level: what a rule still needs, and where it gets it.

A level is reached with three things (owner, 25 December 2026): eight words in ten of the level are understood,
about seventeen of its rules are held, and the short exam is passed (:mod:`app.services.jour.examen`). The
counting is the app's own (:mod:`app.services.level_coverage`, :mod:`app.services.concept_life`). What lives
here is the evidence only this session can give:

* a rule is *used by oneself* in a sentence of a conversation (:func:`note_sentence`), or in a whole sentence
  written in the exercises without a word to tap (``write``, :func:`owes_sentence`);
* the exercises bring back the rules of the level that lack something today (:func:`owing`).
"""
from __future__ import annotations

from collections.abc import Iterable
from datetime import UTC, date, datetime
from typing import Any

from sqlalchemy.orm import Session

from app.core.forge import Rung
from app.db.models.grammar import GrammarConcept, UserGrammarProgress
from app.db.models.user import User
from app.services.jour.cours import FRENCH

#: From how many words on an answer in a conversation is a sentence.
SENTENCE = 4
#: From this rung on a learner is asked for the whole sentence.
WRITES_FROM = int(Rung.TRANSFORM)


def band_of(db: Session, user: User) -> str:
    """The level in force as it was last stored; the end of every session refreshes it."""

    from app.services.cefr_progress import CEFRProgressService

    return str(CEFRProgressService(db).current(user, recompute_if_missing=False).get("estimate") or "A1.1")


def below_level(db: Session, *, band: str) -> set[str]:
    """The rules of the levels below this one: whoever started here is taken to know them."""

    from app.services.level_coverage import band_index, unit_bands

    ids = [unit_id for unit_id, own in unit_bands(db).items() if band_index(own) < band_index(band)]
    rows = db.query(GrammarConcept.external_id).filter(GrammarConcept.id.in_(ids or [-1]))
    return {external_id for (external_id,) in rows if external_id}


def owes_sentence(progress: Any, *, now: datetime) -> bool:
    """Would a sentence of the learner's own move this rule today? The second one counts a week after the first."""

    from app.services.concept_life import HELD_FREE_USE_GAP_DAYS, held_conditions

    if getattr(progress, "held_at", None) is not None or held_conditions(progress)[0]:
        return False
    first = progress.free_use_first_at
    return first is None or (now.date() - first.date()).days >= HELD_FREE_USE_GAP_DAYS


def owing(db: Session, user: User, *, band: str, now: datetime, language: str = FRENCH) -> list[int]:
    """The rules of the level that something can be done for today, the one longest untouched first."""

    from app.services.concept_life import spaced_item_owed
    from app.services.level_coverage import band_unit_ids

    rows = (
        db.query(UserGrammarProgress)
        .join(GrammarConcept, GrammarConcept.id == UserGrammarProgress.concept_id)
        .filter(
            UserGrammarProgress.user_id == user.id, UserGrammarProgress.concept_id.in_(band_unit_ids(db, band) or [-1]),
            GrammarConcept.language == language,
        )
        .all()
    )
    found = [
        row
        for row in rows
        if row.held_at is None and int(row.reps or 0) > 0 and (spaced_item_owed(row, now=now) or owes_sentence(row, now=now))
    ]
    never = datetime.min.replace(tzinfo=UTC)

    def touched(row: UserGrammarProgress) -> datetime:
        last = row.last_review
        return never if last is None else last if last.tzinfo else last.replace(tzinfo=UTC)

    return [int(row.concept_id) for row in sorted(found, key=lambda row: (touched(row), row.concept_id))]


def note_sentence(
    db: Session, *, user: User, text: str, better: str | None, language: str = FRENCH, now: datetime | None = None
) -> list[int]:
    """A sentence of the learner's own, understood in a conversation: which rules in work it uses rightly.

    Only what stands is counted: where the sentence was corrected, the form has to be there in the corrected one
    as well. A mistake counts for nothing here, a conversation is not a test. Never commits.
    """

    from app.core.srs.memory import Evidence, EvidenceFormat
    from app.services.concept_life import note_concept_evidence
    from app.services.grammar_items import detector_span
    from app.services.grammar_units import regex_patterns, unit_detectors

    if len(text.split()) < SENTENCE:
        return []
    now = now or datetime.now(UTC)
    rows = (
        db.query(UserGrammarProgress, GrammarConcept)
        .join(GrammarConcept, GrammarConcept.id == UserGrammarProgress.concept_id)
        .filter(
            UserGrammarProgress.user_id == user.id, UserGrammarProgress.held_at.is_(None), UserGrammarProgress.reps > 0,
            GrammarConcept.active.is_(True), GrammarConcept.language == language,
        )
        .all()
    )
    used: list[int] = []
    for progress, concept in rows:
        patterns = regex_patterns(unit_detectors(concept))
        said = detector_span(patterns, text)
        if not said:
            continue
        if better and (detector_span(patterns, better) or "").casefold() != said.casefold():
            continue
        note_concept_evidence(progress, Evidence(EvidenceFormat.PRODUCE, correct=True, assisted=False), now=now)
        used.append(int(concept.id))
    db.flush()
    return used


def steps(items: Iterable[dict[str, Any]], *, today: date) -> list[dict[str, Any]]:
    """What each rule in work still needs, from the level plan's ``missing``; ``on`` only where it has to wait."""

    from app.services.concept_life import MISSING_FIRST_FREE_USE, MISSING_SPACED

    out = []
    for item in items:
        needs = [
            {
                "what": "pause" if gap["code"] == MISSING_SPACED else "write",
                "times": 2 if gap["code"] == MISSING_FIRST_FREE_USE else 1,
                "on": gap["not_before"] if gap["not_before"] and gap["not_before"] > today.isoformat() else None,
            }
            for gap in item["missing"]
        ]
        out.append({"id": item["id"], "needs": needs})
    return out


__all__ = ["band_of", "note_sentence", "owes_sentence", "owing", "steps"]
