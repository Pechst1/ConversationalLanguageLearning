"""Grammar review service with SRS scheduling."""
from __future__ import annotations

import re
from datetime import UTC, datetime
from uuid import UUID

from loguru import logger
from sqlalchemy import case, func
from sqlalchemy.orm import Session

from app.core.srs import memory
from app.core.srs.memory import Evidence, EvidenceFormat, MemoryDecision, MemoryState
from app.db.models.grammar import GrammarConcept, UserGrammarProgress
from app.db.models.user import User
from app.services.grammar_catalog import FrenchCoreGrammarCatalog, active_catalog_version

# WP-L3: grammar is scheduled by the one memory model (`app.core.srs.memory`),
# the FSRS-style stability/difficulty model vocabulary already uses, with the
# evidence weight of the format that produced the observation. Every grammar
# credit path — the Atelier, the journey, an erratum repair, a Rappel card, a
# live-session reply, an in-context mention — goes through
# `apply_grammar_evidence`; nothing else writes `next_review`.


def grammar_memory_state(progress: UserGrammarProgress) -> MemoryState:
    """The stored memory of a concept, seeded from SM-2-era fields if absent.

    A row written before the WP-L3 migration (or built without the new columns)
    has ``reps > 0`` and no stability: it is read with the migration's seed
    formula, so it continues from the interval it was last given.
    """

    reps = int(getattr(progress, "reps", 0) or 0)
    stability = float(getattr(progress, "stability", 0.0) or 0.0)
    if reps > 0 and stability <= 0.0:
        return memory.seed_from_legacy(
            score=getattr(progress, "score", 0.0),
            reps=reps,
            last_review=getattr(progress, "last_review", None),
            next_review=getattr(progress, "next_review", None),
        )
    return MemoryState(
        stability=stability,
        difficulty=float(getattr(progress, "difficulty", None) or memory.DEFAULT_DIFFICULTY),
        reps=reps,
        lapses=int(getattr(progress, "lapses", 0) or 0),
    )


def apply_grammar_evidence(
    progress: UserGrammarProgress,
    evidence: Evidence,
    *,
    now: datetime,
    score: float | None = None,
    interval_multiplier: float = 1.0,
    weight_scale: float = 1.0,
    withdraw: bool = False,
) -> MemoryDecision | None:
    """The one door through which grammar evidence reaches the schedule.

    ``withdraw`` (WP-149 §A.2) gives back the advance a released success bought
    when the grade is found false afterwards: ``evidence`` is the withdrawn
    observation, the concept is due now, and nothing else moves (no lapse, no
    stability change). Returns ``None``.

    ``weight_scale`` (WP-S3, La Forge) scales the format's evidence weight:
    the forge's second, third… schedule-moving success of one rule inside one
    séance is massed practice and buys less of the rating's stability gain.

    Writes stability/difficulty/lapses/reps and the review pair from
    :func:`app.core.srs.memory.review`; ``score`` (0–10, display only) and the
    derived ``state`` move when a score is given. Returns ``None`` — and changes
    nothing about the schedule — for evidence that does not schedule (a
    mention). Never commits.
    """

    # The contact before this one (WP-138), read before the review overwrites it.
    previous_contact_at = progress.last_review
    decision: MemoryDecision | None = None
    if not withdraw:
        graded: Evidence | memory.EvidenceGrade = evidence
        if weight_scale != 1.0:
            grade = memory.grade_evidence(evidence)
            if grade is not None:
                graded = memory.EvidenceGrade(
                    rating=grade.rating,
                    weight=grade.weight * max(0.0, min(1.0, float(weight_scale))),
                    step=grade.step,
                )
        decision = memory.review(
            grammar_memory_state(progress),
            graded,
            now=now,
            interval_multiplier=interval_multiplier,
        )
        if decision is None:
            return None
        progress.stability = decision.stability
        progress.difficulty = decision.difficulty
        progress.lapses = decision.lapses
        progress.reps = decision.reps
        progress.last_review = now
    progress.next_review = decision.due_at if decision is not None else now
    if decision is None:  # withdrawn: due now, nothing else moves
        progress.updated_at = now
        return None
    if score is not None:
        progress.score = max(0.0, min(10.0, float(score)))
    progress.state = determine_state(float(progress.score or 0.0), progress.reps)
    progress.updated_at = now
    # WP-L4: the concept's life (introduced, free use, spaced success, held)
    # sees every observation that reaches the schedule.
    from app.services.concept_life import note_concept_evidence

    note_concept_evidence(progress, evidence, now=now, previous_contact_at=previous_contact_at)
    return decision


# `UserGrammarProgress.notes` is written from two very different places: the
# learner types into "Notes en marge" on the Cahier fiche, and the review
# recorders stamp provenance ("Atelier session <uuid>", "[conversation] …").
# They shared one column, so the Cahier printed a session UUID as the learner's
# own note and every séance silently overwrote whatever they had written.
# Provenance is recognised here so it can be kept out of the learner's page and
# stopped from clobbering a real note.
_MACHINE_NOTE_PATTERNS = (
    re.compile(r"^atelier session\b", re.IGNORECASE),
    re.compile(r"^\[[a-z0-9_\- ]+\]", re.IGNORECASE),
)


def is_machine_note(value: str | None) -> bool:
    """True when a stored note is review provenance rather than learner writing."""
    text = str(value or "").strip()
    if not text:
        return False
    return any(pattern.match(text) for pattern in _MACHINE_NOTE_PATTERNS)


def personal_note(value: str | None) -> str | None:
    """The learner's own note, or None when the column only holds provenance."""
    text = str(value or "").strip()
    if not text or is_machine_note(text):
        return None
    return text


def determine_state(score: float, reps: int) -> str:
    """Determine the state label based on score and repetitions."""
    if reps == 0:
        return "neu"
    elif score >= 9 and reps >= 3:
        return "gemeistert"
    elif score >= 7:
        return "gefestigt"
    elif score >= 5:
        return "in_arbeit"
    else:
        return "ausbaufähig"


class GrammarService:
    """Service for grammar concept management and SRS review."""

    def __init__(self, db: Session) -> None:
        self.db = db

    # ─────────────────────────────────────────────────────────────────
    # Concept Management
    # ─────────────────────────────────────────────────────────────────

    def get_concept(self, concept_id: int) -> GrammarConcept | None:
        """Get a single grammar concept by ID."""
        return self.db.get(GrammarConcept, concept_id)

    # ─────────────────────────────────────────────────────────────────
    # User Progress
    # ─────────────────────────────────────────────────────────────────

    def get_or_create_progress(
        self, *, user_id: UUID, concept_id: int
    ) -> UserGrammarProgress:
        """Get or create a user's progress for a concept."""
        progress = (
            self.db.query(UserGrammarProgress)
            .filter(
                UserGrammarProgress.user_id == user_id,
                UserGrammarProgress.concept_id == concept_id,
            )
            .first()
        )
        if not progress:
            progress = UserGrammarProgress(
                user_id=user_id,
                concept_id=concept_id,
                score=0.0,
                reps=0,
                state="neu",
            )
            self.db.add(progress)
            self.db.flush([progress])
        return progress

    def get_due_concepts(
        self,
        *,
        user: User,
        limit: int = 5,
        level: str | None = None,
    ) -> list[tuple[GrammarConcept, UserGrammarProgress | None]]:
        """Get concepts due for review, prioritizing overdue and new."""
        now = datetime.now(UTC)

        # First, get concepts with progress that are due
        due_query = (
            self.db.query(GrammarConcept, UserGrammarProgress)
            .outerjoin(
                UserGrammarProgress,
                (UserGrammarProgress.concept_id == GrammarConcept.id)
                & (UserGrammarProgress.user_id == user.id),
            )
            .filter(GrammarConcept.active.is_(True))
            .filter(
                (UserGrammarProgress.id.is_(None))  # New concepts
                | (UserGrammarProgress.next_review <= now)  # Due
                | (UserGrammarProgress.next_review.is_(None))  # Never reviewed
            )
            # WP-L1: mastered concepts are not excluded. Their interval is long,
            # but when it runs out they come back like any other review —
            # excluding them meant a mastered concept was never seen again.
        )

        if level:
            due_query = due_query.filter(GrammarConcept.level == level)

        # Prioritize concepts the learner has already started and that are due.
        # Brand-new concepts should only appear after active due work, otherwise
        # inline session moments can jump to unrelated grammar topics.
        due_query = due_query.order_by(
            case((UserGrammarProgress.id.is_(None), 1), else_=0),
            UserGrammarProgress.next_review.asc().nullsfirst(),
            UserGrammarProgress.score.asc().nullsfirst(),
            UserGrammarProgress.reps.asc().nullsfirst(),
            GrammarConcept.difficulty_order.asc(),
            GrammarConcept.id.asc(),
        )

        results = due_query.limit(limit).all()
        return [(concept, progress) for concept, progress in results]

    def record_review(
        self,
        *,
        user: User,
        concept_id: int,
        score: float,
        notes: str | None = None,
        interval_multiplier: float = 1.0,
        source_type: str | None = None,
        evidence: Evidence | None = None,
    ) -> UserGrammarProgress:
        """Record a grammar review with a 0-10 score.

        ``evidence`` says what the score was earned with (the format and whether
        it was right); without it the score is read as a self-rated Rappel card
        (``Evidence.from_score``). The score itself is kept for display.
        """
        if source_type == "atelier":
            from app.services.journey_learning import lock_learning_credit

            lock_learning_credit(self.db, user)
        score = max(0.0, min(10.0, score))  # Clamp to 0-10
        interval_multiplier = max(0.25, min(2.0, float(interval_multiplier)))
        progress = self.get_or_create_progress(user_id=user.id, concept_id=concept_id)

        # WP-16 / decision D-0: one daily Séance, one credit. The daily journey
        # is the day's séance and the legacy exercise loop is «Plus de pratique»;
        # both land here. A concept the journey already credited today keeps the
        # schedule the journey gave it — extra practice is welcome, but it does
        # not get to advance the interval a second time on the same day.
        # Imported lazily: journey_learning imports this module.
        from app.services.journey_learning import journey_credited_today

        if score >= 5.0 and journey_credited_today(
            self.db, user=user, target_kind="grammar", target_id=str(concept_id)
        ):
            logger.info(
                "Grammar review folded into today's journey credit",
                user_id=str(user.id),
                concept_id=concept_id,
                score=score,
            )
            return progress

        now = datetime.now(UTC)
        apply_grammar_evidence(
            progress,
            evidence if evidence is not None else Evidence.from_score(score),
            now=now,
            score=score,
            interval_multiplier=interval_multiplier,
        )
        if notes:
            # Provenance never overwrites something the learner wrote in the
            # Cahier; it only fills a column that is empty or already machine.
            if not is_machine_note(notes) or not personal_note(progress.notes):
                progress.notes = notes
        progress.updated_at = now

        if source_type == "atelier" and score >= 5.0:
            from app.services.journey_learning import record_drill_credit

            record_drill_credit(
                self.db, user=user, target_kind="grammar",
                target_id=str(concept_id), now=now,
            )
        self.db.commit()
        self.db.refresh(progress)

        logger.info(
            "Recorded grammar review",
            user_id=str(user.id),
            concept_id=concept_id,
            score=score,
            interval_multiplier=interval_multiplier,
            next_review=progress.next_review.isoformat(),
            state=progress.state,
        )
        return progress

    def record_context_review(
        self,
        *,
        user: User,
        concept_id: int,
        score: float,
        notes: str | None = None,
        source: str = "conversation",
        evidence: Evidence | None = None,
    ) -> UserGrammarProgress:
        """Record grammar evidence gathered inside a live session.

        By default a live-session observation is the learner's own line: free
        production, right when the score passes (``score >= 5``).
        """

        context_notes = notes.strip() if isinstance(notes, str) else None
        if context_notes:
            context_notes = f"[{source}] {context_notes}"
        else:
            context_notes = f"[{source}]"

        return self.record_review(
            user=user,
            concept_id=concept_id,
            score=score,
            notes=context_notes,
            evidence=evidence
            if evidence is not None
            else Evidence.from_score(score, fmt=EvidenceFormat.PRODUCE),
        )

    # ─────────────────────────────────────────────────────────────────
    # Statistics
    # ─────────────────────────────────────────────────────────────────

    def get_summary(self, *, user: User) -> dict:
        """Get grammar progress summary for dashboard."""
        # Le Relevé describes the same catalog as the Cahier index, including
        # when the summary is opened first. Other languages and archived progress
        # remain stored, but must not inflate its denominator or progress counts.
        FrenchCoreGrammarCatalog(self.db).ensure_catalog(archive_legacy=True)
        catalog_filters = (
            GrammarConcept.active.is_(True),
            GrammarConcept.catalog_version == active_catalog_version(),
        )
        total_concepts = (
            self.db.query(func.count(GrammarConcept.id))
            .filter(*catalog_filters)
            .scalar()
            or 0
        )

        # Progress counts by state
        state_counts = dict(
            self.db.query(UserGrammarProgress.state, func.count(UserGrammarProgress.id))
            .join(GrammarConcept, UserGrammarProgress.concept_id == GrammarConcept.id)
            .filter(UserGrammarProgress.user_id == user.id, *catalog_filters)
            .group_by(UserGrammarProgress.state)
            .all()
        )

        # Level breakdown
        level_counts = dict(
            self.db.query(GrammarConcept.level, func.count(GrammarConcept.id))
            .filter(*catalog_filters)
            .group_by(GrammarConcept.level)
            .all()
        )

        # Due today
        now = datetime.now(UTC)
        due_today = (
            self.db.query(func.count(UserGrammarProgress.id))
            .join(GrammarConcept, UserGrammarProgress.concept_id == GrammarConcept.id)
            .filter(
                UserGrammarProgress.user_id == user.id,
                *catalog_filters,
                UserGrammarProgress.next_review <= now,
            )
            .scalar()
            or 0
        )

        # New concepts (not started)
        started_ids = (
            self.db.query(UserGrammarProgress.concept_id)
            .filter(UserGrammarProgress.user_id == user.id)
        )
        new_available = (
            self.db.query(func.count(GrammarConcept.id))
            .filter(*catalog_filters, ~GrammarConcept.id.in_(started_ids))
            .scalar()
            or 0
        )

        return {
            "total_concepts": total_concepts,
            "started": sum(state_counts.values()),
            "due_today": due_today,
            "new_available": new_available,
            "state_counts": {
                "neu": state_counts.get("neu", 0),
                "ausbaufähig": state_counts.get("ausbaufähig", 0),
                "in_arbeit": state_counts.get("in_arbeit", 0),
                "gefestigt": state_counts.get("gefestigt", 0),
                "gemeistert": state_counts.get("gemeistert", 0),
            },
            "level_counts": level_counts,
        }

    # ─────────────────────────────────────────────────────────────────
    # Concept Graph & Chapter Integration
    # ─────────────────────────────────────────────────────────────────

    def get_concepts_for_chapter(
        self,
        *,
        chapter_id: str,
        user: User | None = None,
    ) -> list[dict]:
        """
        Get grammar concepts associated with a story chapter.

        Args:
            chapter_id: The chapter ID to get concepts for
            user: Optional user to include progress info

        Returns:
            List of concept dicts with optional user progress
        """
        from app.db.models.story import Chapter

        chapter = self.db.query(Chapter).filter(Chapter.id == chapter_id).first()
        if not chapter:
            return []

        # Get concept IDs from grammar_focus
        concept_ids = chapter.grammar_focus or []
        if not concept_ids:
            return []

        # Fetch concepts
        concepts = (
            self.db.query(GrammarConcept)
            .filter(GrammarConcept.id.in_(concept_ids))
            .all()
        )

        # Get user progress if user provided
        progress_map = {}
        if user:
            progress_list = (
                self.db.query(UserGrammarProgress)
                .filter(
                    UserGrammarProgress.user_id == user.id,
                    UserGrammarProgress.concept_id.in_(concept_ids),
                )
                .all()
            )
            progress_map = {p.concept_id: p for p in progress_list}

        result = []
        for concept in concepts:
            progress = progress_map.get(concept.id) if user else None
            result.append({
                "id": concept.id,
                "name": concept.name,
                "level": concept.level,
                "category": concept.category,
                "description": concept.description,
                "visualization_type": concept.visualization_type,
                "state": progress.state if progress else "neu",
                "score": progress.score if progress else 0,
                "reps": progress.reps if progress else 0,
                "is_due": (
                    progress.next_review is not None
                    and progress.next_review <= datetime.now(UTC)
                ) if progress else True,
            })

        return result

    def mark_concepts_practiced_in_context(
        self,
        *,
        user: User,
        concept_ids: list[int],
    ) -> None:
        """
        Mark grammar concepts as practiced in story context.

        This gives a small boost to the user's progress for practicing
        grammar in an immersive context rather than isolated exercises.
        """
        now = datetime.now(UTC)

        for concept_id in concept_ids:
            progress = self.get_or_create_progress(user_id=user.id, concept_id=concept_id)

            if int(progress.reps or 0) == 0:
                # A first meeting in a scene is exposure, the weakest evidence
                # there is: recognition with the form handed over (ladder step
                # 0, a one-day stability). Without a first schedule the row
                # would sit "due now" with nothing learned.
                apply_grammar_evidence(
                    progress,
                    Evidence(EvidenceFormat.RECOGNISE, correct=True, assisted=True),
                    now=now,
                    score=5.0,
                )
            else:
                # WP-L1/L3: a mention in the story is not a review. It goes
                # through the same door and is refused there (no schedule
                # change); only the display score is nudged.
                apply_grammar_evidence(progress, Evidence.mention(), now=now)
                new_score = min(10.0, float(progress.score or 0.0) + 0.5)
                progress.score = new_score
                progress.state = determine_state(new_score, progress.reps)

            progress.updated_at = now

        self.db.commit()
        logger.info(
            "Marked concepts practiced in context",
            user_id=str(user.id),
            concept_ids=concept_ids,
        )


__all__ = [
    "GrammarService",
    "apply_grammar_evidence",
    "determine_state",
    "grammar_memory_state",
]
