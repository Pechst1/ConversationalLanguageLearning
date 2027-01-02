"""Deterministic CEFR estimate and forecast service.

WP-L7 (2026-09-24): the level is **syllabus coverage plus a checkpoint**. The
level shown is the sub-band the learner is working through; it rises when the
band's épreuve is passed (:mod:`app.services.level_checkpoint`), which the
story engine stages once the band's coverage is met
(:mod:`app.services.level_coverage`: ≥ 85 % of its units held, ≥ 80 % of its
core words known). The absolute counts that used to promote (``CEFR_THRESHOLDS``)
could not be reached past A2.1 with the catalogue; their performance half
survives as :data:`PERFORMANCE_GATES`, which only decides whether a placement or
declaration still stands once in-app evidence exists.

Kept from before: the placement / declaration prior is the floor (P2, pilot
2026-11-17: for good — a measurement below it is recorded as
``measured_below_floor`` and only a placement moves a learner down); the
down-step smoothing; and nobody's
shown level drops on release day (the level shown before this rule is credited
once, as ``release_floor``). WP-L8's forecast is
:mod:`app.services.level_forecast`.
"""
from __future__ import annotations

import logging
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from typing import Any

from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.db.models.atelier import AtelierAttempt
from app.db.models.cefr import UserCEFRProgressHistory
from app.db.models.daily_journey import DailyJourney
from app.db.models.error import UserError
from app.db.models.grammar import UserGrammarProgress
from app.db.models.graphic_novel import GraphicNovelAttempt
from app.db.models.mission import RealWorldMissionAttempt
from app.db.models.progress import UserVocabularyProgress
from app.db.models.user import User
from app.services import verdict_ledger, verdicts
from app.services.chrome_language import user_mother_tongue
from app.services.journey_rhythm import rhythm_of

logger = logging.getLogger(__name__)

CEFR_PROGRESS_VERSION = "cefr-progress-v2"
#: The payload version written before the coverage rule (release-day compat).
LEGACY_PROGRESS_VERSIONS = frozenset({"cefr-progress-v1"})
CEFR_LEVELS = (
    "A1.1", "A1.2", "A2.1", "A2.2", "B1.1", "B1.2", "B2.1", "B2.2", "C1.1", "C1.2",
)

#: WP-L7: the performance half of the old thresholds. It no longer promotes
#: anyone; once there is enough in-app evidence it decides how much of a
#: placement or declaration still stands (the highest band at or below the prior
#: whose gate the recent work meets).
PERFORMANCE_GATES: dict[str, dict[str, float]] = {
    "A1.1": {"avg_score": 0.0, "max_error_rate": 1.0},
    "A1.2": {"avg_score": 2.6, "max_error_rate": 0.42},
    "A2.1": {"avg_score": 2.8, "max_error_rate": 0.38},
    "A2.2": {"avg_score": 3.0, "max_error_rate": 0.34},
    "B1.1": {"avg_score": 3.1, "max_error_rate": 0.3},
    "B1.2": {"avg_score": 3.2, "max_error_rate": 0.26},
    "B2.1": {"avg_score": 3.3, "max_error_rate": 0.22},
    "B2.2": {"avg_score": 3.4, "max_error_rate": 0.18},
    "C1.1": {"avg_score": 3.5, "max_error_rate": 0.14},
    "C1.2": {"avg_score": 3.6, "max_error_rate": 0.11},
}


@dataclass(frozen=True)
class CEFRSignals:
    mastered_vocabulary: int
    mastered_grammar: int
    recent_error_count: int
    recent_attempt_count: int
    recent_error_rate: float
    recent_average_score: float
    active_days_14: int
    words_mastered_14: int
    concepts_mastered_14: int
    today_words_active: int
    today_concepts_active: int
    today_attempts: int

    def as_dict(self) -> dict[str, Any]:
        return {
            "mastered_vocabulary": self.mastered_vocabulary,
            "mastered_grammar": self.mastered_grammar,
            "recent_error_count": self.recent_error_count,
            "recent_attempt_count": self.recent_attempt_count,
            "recent_error_rate": self.recent_error_rate,
            "recent_average_score": self.recent_average_score,
            "active_days_14": self.active_days_14,
            "words_mastered_14": self.words_mastered_14,
            "concepts_mastered_14": self.concepts_mastered_14,
            "today_words_active": self.today_words_active,
            "today_concepts_active": self.today_concepts_active,
            "today_attempts": self.today_attempts,
        }


def level_index(level: str | None) -> int:
    try:
        return CEFR_LEVELS.index(str(level or "A1.1"))
    except ValueError:
        return 0


def next_cefr_level(level: str | None) -> str | None:
    index = level_index(level)
    return CEFR_LEVELS[index + 1] if index + 1 < len(CEFR_LEVELS) else None


# The coarse level a learner picks at signup, mapped onto the internal half-step
# scale. C2 clamps to the top of the scale this service models (C1.2).
DECLARED_LEVEL_FLOOR: dict[str, str] = {
    "A1": "A1.1",
    "A2": "A2.1",
    "B1": "B1.1",
    "B2": "B2.1",
    "C1": "C1.1",
    "C2": "C1.2",
    "BEGINNER": "A1.1",
    "INTERMEDIATE": "B1.1",
    "ADVANCED": "B2.1",
}
# How much in-app work it takes before measured evidence is allowed to contradict
# what the learner said about themselves. Below this the app has simply not seen
# enough of them to argue.
DECLARED_LEVEL_EVIDENCE_ATTEMPTS = 40
#: The ``recompute`` source of a finished placement (``endpoints/placement.py``):
#: the only one allowed to move a learner below their floor.
PLACEMENT_SOURCE = "placement"


def declared_level_floor(user: User) -> str | None:
    """The internal level implied by the learner's own statement at signup."""
    raw = str(getattr(user, "proficiency_level", None) or "").strip().upper()
    if not raw:
        return None
    if raw in CEFR_LEVELS:
        return raw
    return DECLARED_LEVEL_FLOOR.get(raw) or DECLARED_LEVEL_FLOOR.get(raw[:2])


def placement_prior(db: Session, user: User) -> dict[str, Any] | None:
    """WP-25 — the placement result, when there is one worth trusting.

    Imported lazily because :mod:`app.services.placement` reads this module's
    ladder; a module-level import would close the cycle. The placement service
    owns the "is this worth trusting" decision (level present, status complete,
    confidence above its floor) and this module never second-guesses it.
    """
    try:
        from app.services.placement import latest_placement_prior
    except Exception:  # pragma: no cover - defensive
        return None
    try:
        return latest_placement_prior(db, user)
    except Exception:  # pragma: no cover - a level must never 500 an endpoint
        return None


class CEFRProgressService:
    """Compute, smooth, persist, and serialize CEFR estimates."""

    def __init__(self, db: Session) -> None:
        self.db = db
        #: What the last recompute read for the band in force: the coverage
        #: (a ``level_coverage.BandCoverage``) and the learner's lemma states.
        #: The level plan spells them out without reading them a second time.
        self.coverage: Any = None
        self.lemmas: Any = None
        #: The moment a page counts the known words at, when that is not now
        #: (``jour.preuve.seen_at``). Only read without writing: what is stored is measured now.
        self.words_at: datetime | None = None

    def recompute(
        self,
        user: User,
        *,
        source: str = "recompute",
        persist: bool = True,
        track: bool | None = None,
    ) -> dict[str, Any]:
        """Compute the estimate. ``persist`` stores it and commits; ``track``
        (default: ``persist``) writes the checkpoint rows — the band in force
        turning ``ready``, the release-day and confirmed-prior credits — with a
        flush only, for callers that own their transaction."""

        from app.services import level_checkpoint as checkpoints

        track = persist if track is None else track
        now = datetime.now(UTC)
        signals = self._signals(user=user, now=now)
        placement = placement_prior(self.db, user)
        rows = checkpoints.rows_by_band(self.db, user.id)
        release_floor = self._release_floor(user=user, placement=placement)
        confirmed_prior = self._confirmed_prior(user=user, signals=signals, placement=placement)
        computed_level = self._computed_level(
            rows=rows, release_floor=release_floor, confirmed_prior=confirmed_prior
        )
        # P2: a placement the learner just finished is a deliberate test and
        # moves the level either way at once; the down-step smoothing (which
        # would hold the previous level) is for the in-app evidence only.
        if source == PLACEMENT_SOURCE:
            measured_level = computed_level
        else:
            measured_level = self._smooth_level(user=user, computed_level=computed_level)
        estimate_level, estimate_source, below_floor = self._estimate_with_declaration(
            user=user,
            signals=signals,
            measured_level=measured_level,
            placement=placement,
        )
        target_level = self._target_level(user=user, estimate_level=estimate_level)
        if track:
            # Durable credits: the release-day level and a confirmed prior close
            # the band below them for good, whatever later happens to the payload.
            for level, credit_source in (
                (release_floor, checkpoints.SOURCE_RELEASE),
                (confirmed_prior, checkpoints.SOURCE_PRIOR_CONFIRMED),
            ):
                below = _band_below(level)
                if below and (below not in rows or rows[below].status not in checkpoints.CLOSED_STATES):
                    rows[below] = checkpoints.credit_band(self.db, user.id, below, source=credit_source, now=now)
        level_state = self._level_state(
            user=user,
            band=estimate_level,
            rows=rows,
            signals=signals,
            now=now,
            persist=track,
        )
        payload = self._payload(
            user=user,
            signals=signals,
            computed_level=computed_level,
            estimate_level=estimate_level,
            estimate_source=estimate_source,
            target_level=target_level,
            placement=placement,
            level_state=level_state,
            release_floor=release_floor,
            measured_below_floor=below_floor,
            now=now,
        )
        if persist:
            user.cefr_estimate = estimate_level
            user.cefr_estimate_payload = payload
            self.db.add(user)
            self.db.add(
                UserCEFRProgressHistory(
                    user_id=user.id,
                    estimate_level=estimate_level,
                    source=source,
                    signal_snapshot=signals.as_dict(),
                    payload={**payload, "computed_level": computed_level},
                )
            )
            self.db.commit()
            self.db.refresh(user)
        return payload

    def current(self, user: User, *, recompute_if_missing: bool = True) -> dict[str, Any]:
        payload = user.cefr_estimate_payload if isinstance(getattr(user, "cefr_estimate_payload", None), dict) else {}
        if payload and payload.get("version") == CEFR_PROGRESS_VERSION:
            return payload
        if recompute_if_missing:
            return self.recompute(user, source="lazy")
        placement = placement_prior(self.db, user)
        estimate = str(
            getattr(user, "cefr_estimate", None)
            or (placement or {}).get("level")
            or declared_level_floor(user)
            or "A1.1"
        )
        target = self._target_level(user=user, estimate_level=estimate)
        if placement and estimate == placement.get("level"):
            source = "placement"
        elif estimate == declared_level_floor(user):
            source = "declared"
        else:
            source = "measured"
        return {
            "version": CEFR_PROGRESS_VERSION,
            "estimate": estimate,
            "estimate_source": source,
            "declared_level": declared_level_floor(user),
            "placement": placement,
            "computed_estimate": estimate,
            "target": target,
            "next_level": next_cefr_level(estimate),
            "signals": {},
            "thresholds": PERFORMANCE_GATES,
            "forecast": None,
            "coverage": None,
            "checkpoint": None,
            "level_label": estimate,
            "today_delta": {"words_active": 0, "concepts_active": 0, "attempts": 0},
        }

    # ------------------------------------------------------------------
    # Signals
    # ------------------------------------------------------------------

    def _signals(self, *, user: User, now: datetime) -> CEFRSignals:
        start_14 = now - timedelta(days=14)
        start_today = now.replace(hour=0, minute=0, second=0, microsecond=0)
        mastered_vocabulary = int(
            self.db.query(func.count(UserVocabularyProgress.id))
            .filter(UserVocabularyProgress.user_id == user.id)
            .filter(
                or_(
                    UserVocabularyProgress.mastered_date.isnot(None),
                    UserVocabularyProgress.proficiency_score >= 90,
                    UserVocabularyProgress.state == "mastered",
                )
            )
            .scalar()
            or 0
        )
        mastered_grammar = int(
            self.db.query(func.count(UserGrammarProgress.id))
            .filter(UserGrammarProgress.user_id == user.id)
            .filter(or_(UserGrammarProgress.state == "gemeistert", UserGrammarProgress.score >= 8))
            .scalar()
            or 0
        )
        recent_error_count = int(
            self.db.query(func.count(UserError.id))
            .filter(UserError.user_id == user.id, UserError.created_at >= start_14)
            .scalar()
            or 0
        )
        recent_scores = self._recent_scores(user=user, start=start_14)
        recent_attempt_count = len(recent_scores)
        recent_average_score = round(sum(recent_scores) / recent_attempt_count, 3) if recent_scores else 0.0
        denominator = max(recent_attempt_count + recent_error_count, 1)
        recent_error_rate = round(recent_error_count / denominator, 3)
        active_days = set(self._active_days(user=user, start=start_14))
        words_mastered_14 = int(
            self.db.query(func.count(UserVocabularyProgress.id))
            .filter(UserVocabularyProgress.user_id == user.id, UserVocabularyProgress.mastered_date >= start_14)
            .scalar()
            or 0
        )
        concepts_mastered_14 = int(
            self.db.query(func.count(UserGrammarProgress.id))
            .filter(UserGrammarProgress.user_id == user.id, UserGrammarProgress.updated_at >= start_14)
            .filter(or_(UserGrammarProgress.state == "gemeistert", UserGrammarProgress.score >= 8))
            .scalar()
            or 0
        )
        today_words_active = int(
            self.db.query(func.count(UserVocabularyProgress.id))
            .filter(UserVocabularyProgress.user_id == user.id, UserVocabularyProgress.updated_at >= start_today)
            .scalar()
            or 0
        )
        today_concepts_active = int(
            self.db.query(func.count(UserGrammarProgress.id))
            .filter(UserGrammarProgress.user_id == user.id, UserGrammarProgress.updated_at >= start_today)
            .scalar()
            or 0
        )
        today_attempts = 0
        for model in (AtelierAttempt, RealWorldMissionAttempt, GraphicNovelAttempt):
            today_attempts += int(
                self.db.query(func.count(model.id))
                .filter(model.user_id == user.id, model.created_at >= start_today)
                .scalar()
                or 0
            )
        return CEFRSignals(
            mastered_vocabulary=mastered_vocabulary,
            mastered_grammar=mastered_grammar,
            recent_error_count=recent_error_count,
            recent_attempt_count=recent_attempt_count,
            recent_error_rate=recent_error_rate,
            recent_average_score=recent_average_score,
            active_days_14=len(active_days),
            words_mastered_14=words_mastered_14,
            concepts_mastered_14=concepts_mastered_14,
            today_words_active=today_words_active,
            today_concepts_active=today_concepts_active,
            today_attempts=today_attempts,
        )

    def _recent_scores(self, *, user: User, start: datetime) -> list[float]:
        """Scores of checked attempts only (#333). An attempt nobody read says nothing about
        the learner: it may neither raise the average that gates a level nor drag it down."""

        scores: list[float] = []
        # Package V: a row stored before the verdict stack keeps what it counted for
        # (stage 1); a row with a ledger record counts as its record says (stage 2), so
        # neither a deploy nor a judge change moves a level.
        for model, subject_type, read in (
            (AtelierAttempt, "forge_attempt", lambda row: verdicts.from_forge(row.correction_payload, verdict=row.verdict)),
            (
                RealWorldMissionAttempt,
                "courrier_attempt",
                lambda row: verdicts.from_courrier(row.correction_payload, verdict=row.verdict),
            ),
            (
                GraphicNovelAttempt,
                "feuilleton_attempt",
                lambda row: verdicts.from_feuilleton(row.correction_payload, verdict=row.verdict),
            ),
        ):
            rows = (
                self.db.query(model.id, model.score_0_4, model.correction_payload, model.verdict, model.created_at)
                .filter(model.user_id == user.id, model.created_at >= start)
                .all()
            )
            ledger = verdict_ledger.counting(self.db, rows, subject_type=subject_type)
            scores.extend(
                float(row.score_0_4 or 0.0)
                for row in rows
                if ledger.counts(row, subject_type=subject_type, read=read)
            )
        return scores

    def _active_days(self, *, user: User, start: datetime) -> list[str]:
        days: set[str] = set()
        for model in (AtelierAttempt, RealWorldMissionAttempt, GraphicNovelAttempt):
            rows = self.db.query(model.created_at).filter(model.user_id == user.id, model.created_at >= start).all()
            for row in rows:
                created = row[0]
                if created:
                    days.add(created.date().isoformat())
        # WP-L8: a finished daily journey is an active day too — it is where
        # most of the learning now happens.
        journeys = (
            self.db.query(DailyJourney.local_date)
            .filter(
                DailyJourney.user_id == user.id,
                DailyJourney.completed_at.isnot(None),
                DailyJourney.completed_at >= start,
            )
            .all()
        )
        days.update(row[0].isoformat() for row in journeys if row[0])
        return sorted(days)

    # ------------------------------------------------------------------
    # The level
    # ------------------------------------------------------------------

    def _release_floor(self, *, user: User, placement: dict[str, Any] | None) -> str | None:
        """The level this learner was shown before the coverage rule, if it must hold.

        WP-L7's release rule: **no learner's shown level drops on release day**.
        A level the old threshold walk *measured* is credited once. A level that
        only stands on a placement or declaration is not: it keeps its existing
        rule (a floor until 40 attempts, then the evidence decides). Carried
        forward in every payload (``release_floor``) and written as a
        ``credited`` checkpoint row on the first persisted recompute.
        """

        payload = user.cefr_estimate_payload if isinstance(getattr(user, "cefr_estimate_payload", None), dict) else {}
        if payload.get("version") == CEFR_PROGRESS_VERSION:
            carried = payload.get("release_floor")
            return str(carried) if carried in CEFR_LEVELS else None
        shown = str(getattr(user, "cefr_estimate", None) or "A1.1")
        if shown not in CEFR_LEVELS or level_index(shown) <= 0:
            return None
        if payload:
            # A payload from before the coverage rule (v1, or older and unversioned).
            return shown if payload.get("estimate_source") == "measured" else None
        # No payload at all: the shown level stands on the column. Above the
        # prior, nothing but a measurement can have put it there.
        prior = (placement or {}).get("level") or declared_level_floor(user)
        if prior is None or level_index(shown) > level_index(str(prior)):
            return shown
        return None

    def _confirmed_prior(
        self,
        *,
        user: User,
        signals: CEFRSignals,
        placement: dict[str, Any] | None,
    ) -> str | None:
        """How much of a placement / declaration the in-app evidence confirms.

        Only once :data:`DECLARED_LEVEL_EVIDENCE_ATTEMPTS` exist: the highest band
        at or below the prior whose :data:`PERFORMANCE_GATES` the recent work
        meets (walking up from A1.1, stopping at the first gate missed). A B1 who
        writes like a B1 is not sent back to prove A1.1's épreuve; one who does
        not falls back, as the old walk made them fall.
        """

        if signals.recent_attempt_count < DECLARED_LEVEL_EVIDENCE_ATTEMPTS:
            return None
        prior = str(placement["level"]) if placement and placement.get("level") else declared_level_floor(user)
        if not prior or prior not in CEFR_LEVELS:
            return None
        confirmed = None
        for level in CEFR_LEVELS[: level_index(prior) + 1]:
            gate = PERFORMANCE_GATES[level]
            if (
                signals.recent_average_score >= gate["avg_score"]
                and signals.recent_error_rate <= gate["max_error_rate"]
            ):
                confirmed = level
            else:
                break
        return confirmed if confirmed and level_index(confirmed) > 0 else None

    @staticmethod
    def _computed_level(
        *,
        rows: dict[str, Any],
        release_floor: str | None,
        confirmed_prior: str | None,
    ) -> str:
        """The band the evidence puts the learner in: one above the highest closed band."""

        from app.services.level_checkpoint import highest_closed_band

        level = "A1.1"
        closed = highest_closed_band(rows)
        if closed:
            level = next_cefr_level(closed) or closed
        for floor in (release_floor, confirmed_prior):
            if floor and level_index(floor) > level_index(level):
                level = floor
        return level

    def _level_state(
        self,
        *,
        user: User,
        band: str,
        rows: dict[str, Any],
        signals: CEFRSignals,
        now: datetime,
        persist: bool,
    ) -> dict[str, Any]:
        """Coverage of the band in force, its checkpoint and the forecast. Never raises."""

        from app.services import level_checkpoint as checkpoints
        from app.services.level_coverage import (
            band_coverage,
            band_words,
            held_unit_ids,
            lemma_states,
        )
        from app.services.level_forecast import build_forecast, rhythm_priors

        state: dict[str, Any] = {"coverage": None, "checkpoint": None, "forecast": None, "rhythm_priors": None}
        try:
            row = rows.get(band)
            closed = row is not None and row.status in checkpoints.CLOSED_STATES
            lemmas = lemma_states(self.db, user, now=now if persist or self.words_at is None else self.words_at)
            # «Held» is WP-L4's Tenue (``held_at``, never cleared): a lapse makes
            # a unit fragile and it comes back, it does not uncover the band.
            coverage = band_coverage(
                self.db,
                user,
                band,
                now=now,
                held=held_unit_ids(self.db, user, now=now),
                known=set(lemmas.known),
                checkpoint_passed=closed,
            )
            if persist and coverage.coverage_met and (row is None or row.status == checkpoints.STATE_OPEN):
                row = checkpoints.mark_ready(self.db, user.id, band, now=now)
                rows[band] = row
            view = checkpoints.checkpoint_view(band, row, coverage_met=coverage.coverage_met, now=now)
            self.coverage, self.lemmas = coverage, lemmas
            state["coverage"] = coverage
            state["checkpoint"] = view
            state["forecast"] = build_forecast(
                self.db,
                user,
                coverage=coverage,
                checkpoint=view,
                active_days=signals.active_days_14,
                target=next_cefr_level(band),
                now=now,
                words_on_the_way=len((lemmas.carded - lemmas.known) & band_words(band)),
            )
        except Exception:  # pragma: no cover - a level must never 500 an endpoint
            logger.exception("cefr_progress: coverage could not be computed")
        try:
            state["rhythm_priors"] = rhythm_priors(now=now)
        except Exception:  # pragma: no cover - defensive
            logger.exception("cefr_progress: rhythm priors could not be computed")
        return state

    def _estimate_with_declaration(
        self,
        *,
        user: User,
        signals: CEFRSignals,
        measured_level: str,
        placement: dict[str, Any] | None = None,
    ) -> tuple[str, str, dict[str, Any] | None]:
        """Reconcile what the learner said, what a placement measured, and what
        the app has actually seen. Returns the level, its source, and — when the
        measurement fell below the floor — that measurement (else ``None``).

        A self-declared B1 who has just signed up has covered nothing *in this
        app*, so the evidence alone puts them at A1.1 and the front page would
        tell them they are a beginner. That is not an estimate, it is an
        artefact of an empty database.

        The **prior** is the floor of the stored level. WP-25 gives it a better
        source than the learner's own guess: the order is placement, then
        declaration, then nothing: a placement is five minutes of graded French,
        a declaration is a dropdown. The placement service already refused to
        hand over anything it could not stand behind (no level, too little
        confidence), so a prior that arrives here is one worth using, and its
        source is named "placement" so no surface can present it as either a
        self-declaration or a measurement of in-app work.

        P2 (pilot 2026-11-17): the floor holds for good, not only until
        :data:`DECLARED_LEVEL_EVIDENCE_ATTEMPTS`. The measured level is one band
        above the highest closed épreuve, so a declared B1 who closed none was
        measured A1.1 at her 40th answer and silently stored there — chrome
        language, Forge level and scene length all changed with no word. A
        measurement below the floor is now returned as ``measured_below_floor``
        (for the ops view) and changes nothing the learner sees. Only a
        placement moves a learner down: it *is* the floor once it stands (see
        ``recompute``'s ``PLACEMENT_SOURCE``). Upward, the measurement wins as
        before.
        """
        prior_level = None
        prior_source = "declared"
        if placement and placement.get("level"):
            prior_level = str(placement["level"])
            prior_source = "placement"
        else:
            prior_level = declared_level_floor(user)
        if not prior_level or prior_level not in CEFR_LEVELS:
            return measured_level, "measured", None
        if level_index(measured_level) < level_index(prior_level):
            below = None
            if signals.recent_attempt_count >= DECLARED_LEVEL_EVIDENCE_ATTEMPTS:
                # Enough work that the old rule would have stored this level.
                below = {
                    "level": measured_level,
                    "floor": prior_level,
                    "floor_source": prior_source,
                    "attempts": signals.recent_attempt_count,
                    "errors": signals.recent_error_count,
                    "error_rate": signals.recent_error_rate,
                    "average_score": signals.recent_average_score,
                }
            return prior_level, prior_source, below
        if signals.recent_attempt_count >= DECLARED_LEVEL_EVIDENCE_ATTEMPTS:
            return measured_level, "measured", None
        # ``>=`` and not ``>``: below the evidence threshold a measurement equal
        # to the prior has not *confirmed* anything -- a day-one A1.1 learner
        # with zero attempts is still self-declared, and every surface that
        # says "mesuré" or "vérifié" on that basis lies (found on the
        # 2026-09-11 QA walk).
        if level_index(prior_level) >= level_index(measured_level):
            return prior_level, prior_source, None
        return measured_level, "measured", None

    def _smooth_level(self, *, user: User, computed_level: str) -> str:
        previous = str(getattr(user, "cefr_estimate", None) or "A1.1")
        if level_index(computed_level) >= level_index(previous):
            return computed_level
        recent = (
            self.db.query(UserCEFRProgressHistory)
            .filter(UserCEFRProgressHistory.user_id == user.id)
            .order_by(UserCEFRProgressHistory.created_at.desc())
            .limit(3)
            .all()
        )
        recent_computed = [
            str((row.payload or {}).get("computed_level") or row.estimate_level)
            for row in recent
            if isinstance(row.payload, dict) or row.estimate_level
        ]
        if len(recent_computed) >= 3 and all(level_index(level) < level_index(previous) for level in recent_computed):
            return computed_level
        return previous

    @staticmethod
    def _target_level(*, user: User, estimate_level: str) -> str:
        raw = str(getattr(user, "cefr_target_level", None) or "").strip().upper()
        if raw in CEFR_LEVELS and level_index(raw) > level_index(estimate_level):
            return raw
        return next_cefr_level(estimate_level) or estimate_level

    def _payload(
        self,
        *,
        user: User,
        signals: CEFRSignals,
        computed_level: str,
        estimate_level: str,
        estimate_source: str,
        target_level: str,
        now: datetime,
        level_state: dict[str, Any],
        release_floor: str | None = None,
        placement: dict[str, Any] | None = None,
        measured_below_floor: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        coverage = level_state.get("coverage")
        coverage_dict = coverage.as_dict() if coverage is not None else None
        return {
            "version": CEFR_PROGRESS_VERSION,
            "estimate": estimate_level,
            # "declared" means the learner told us and the app has not yet seen
            # enough work to agree or disagree; surfaces must not present that
            # as a measurement.
            "estimate_source": estimate_source,
            "declared_level": declared_level_floor(user),
            # WP-25: present whenever a placement stands, whether or not it is
            # the estimate in force -- a surface that says "niveau estime
            # (placement)" needs the date and the confidence behind it.
            "placement": placement,
            "computed_estimate": computed_level,
            "target": target_level,
            "next_level": next_cefr_level(estimate_level),
            # WP-L6: the rhythm's minutes (10 = Régulier when nothing is stored).
            "daily_minutes": int(getattr(user, "daily_goal_minutes", None) or 10),
            "rhythm": rhythm_of(user),
            "signals": signals.as_dict(),
            "thresholds": PERFORMANCE_GATES,
            # WP-L7: «A1.1 · 60 %», the coverage behind it, and the épreuve.
            "level_label": coverage_dict["label"] if coverage_dict else estimate_level,
            "coverage": coverage_dict,
            "checkpoint": level_state.get("checkpoint"),
            "release_floor": release_floor,
            # P2: the in-app measurement when it fell below the declared /
            # placed floor ({level, floor, floor_source, attempts, errors,
            # error_rate, average_score}); ``None`` otherwise. Ops-only: no
            # learner surface reads it, and it moves nothing.
            "measured_below_floor": measured_below_floor,
            "breakdown": self._breakdown(
                signals=signals,
                coverage=coverage_dict,
                estimate_source=estimate_source,
            ),
            # WP-L8: an estimate — the rhythm's prior before 7 active days,
            # measured after. Never a promise.
            "forecast": level_state.get("forecast"),
            "rhythm_priors": level_state.get("rhythm_priors"),
            "today_delta": {
                "words_active": signals.today_words_active,
                "concepts_active": signals.today_concepts_active,
                "attempts": signals.today_attempts,
            },
            "generated_at": now.isoformat(),
        }

    @staticmethod
    def _breakdown(
        *,
        signals: CEFRSignals,
        coverage: dict[str, Any] | None,
        estimate_source: str = "measured",
    ) -> dict[str, Any]:
        coverage = coverage or {}
        units = coverage.get("units") or {}
        words = coverage.get("words") or {}
        return {
            # These counters only ever count what this app has verified. Against a
            # self-declared level they are not a measure of the learner's French,
            # and a surface must not draw them as if they were.
            # A placement measured the learner's French, but these counters
            # count in-app work, of which a freshly-placed learner has none --
            # so a placement estimate leaves them unverified too, and says why.
            "status": "unverified" if estimate_source in {"declared", "placement"} else "measured",
            "band": coverage.get("band"),
            "percent": coverage.get("percent"),
            # WP-L7: words known / the band's words needed; units held / needed.
            "vocabulary": {
                "current": int(words.get("known") or 0),
                "target": int(words.get("required") or 0),
                "total": int(words.get("total") or 0),
            },
            "grammar": {
                "current": int(units.get("held") or 0),
                "target": int(units.get("required") or 0),
                "total": int(units.get("total") or 0),
            },
            "score": {"current": signals.recent_average_score},
            "error_rate": {"current": signals.recent_error_rate},
        }


def with_can_do_line(db: Session, user: User, payload: dict[str, Any]) -> dict[str, Any]:
    """WP-95: Home's level line — ``next_can_do``, ``can_dos_stamped``, ``can_dos_total``.

    Read live (a stamp lands mid-day), for the band in force. Home shows the
    next can-do instead of a day-1 «A1.1 · 0 %». Never raises.
    """

    from app.services.can_do import next_can_do_summary

    band = str(payload.get("estimate") or getattr(user, "cefr_estimate", None) or "A1.1")
    try:
        line = next_can_do_summary(
            db, user.id, band=band, native_language=user_mother_tongue(user)
        )
    except Exception:  # pragma: no cover - a level line must never 500 an endpoint
        logger.exception("cefr_progress: can-do line could not be computed")
        return payload
    return {**payload, **line}


def with_live_grammar(db: Session, user: User, payload: dict[str, Any]) -> dict[str, Any]:
    """WP-130 A: the band's grammar read live, so the level and the notebook agree.

    The stored payload is a snapshot (written when a session, a letter or a
    scene completes); the notebook reads the units as they are now. The band's
    units are counted with the notebook's own function
    (``concept_life.unit_stage_counts``). When a unit came to be held since the
    snapshot, the level is recomputed (without writing) so its percent moves
    with it; otherwise only the «introduced» and «practising» counts, which the
    percent does not use, are refreshed. Never raises.
    """

    coverage = payload.get("coverage")
    if not isinstance(coverage, dict) or not coverage.get("band"):
        return payload
    from app.services.concept_life import (
        STAGE_HELD,
        STAGE_INTRODUCED,
        STAGE_PRACTISING,
        unit_stage_counts,
    )
    from app.services.level_coverage import band_unit_ids

    try:
        stages = unit_stage_counts(db, user.id, band_unit_ids(db, str(coverage["band"])))
    except Exception:  # pragma: no cover - a level line must never 500 an endpoint
        logger.exception("cefr_progress: live grammar counts could not be read")
        return payload
    units = coverage.get("units") if isinstance(coverage.get("units"), dict) else {}
    if int(units.get("held") or 0) != stages[STAGE_HELD]:
        try:
            fresh = CEFRProgressService(db).recompute(user, source="grammar_held", persist=False, track=False)
        except Exception:  # pragma: no cover - defensive
            logger.exception("cefr_progress: level could not be recomputed for a newly held unit")
        else:
            if isinstance(fresh.get("coverage"), dict):
                return fresh
    return {
        **payload,
        "coverage": {
            **coverage,
            "units": {
                **units,
                STAGE_PRACTISING: stages[STAGE_PRACTISING],
                STAGE_INTRODUCED: stages[STAGE_INTRODUCED],
            },
        },
    }


def live_level(
    db: Session,
    user: User,
    *,
    write_first: bool = True,
    service: CEFRProgressService | None = None,
) -> dict[str, Any]:
    """The level as it stands now, for every surface that shows it. Never raises.

    2026-10-24 (owner: «we always know exactly at which level the learner is»):
    the stored payload is a snapshot, written when a day, an épreuve or a
    recompute ends, so the words a learner settled in the deck since, or a rule
    La Forge held, were missing from it until the next one — and Home, the
    Dossier and Fortschritt could each print a different count. Every read now
    runs the engine's own arithmetic without writing (``persist=False,
    track=False``), so they all agree with each other and with the last answer.

    ``write_first``: a learner with no payload on the coverage rule yet gets the
    engine's lazy, persisted first one, as ``current`` always gave it. A page
    that must never write (the Dossier, the level plan) passes ``False``.
    ``service``: the caller's, to read what the recompute read (``coverage``,
    ``lemmas``).
    """

    from app.db.savepoint import run_best_effort

    service = service or CEFRProgressService(db)
    stored = user.cefr_estimate_payload if isinstance(getattr(user, "cefr_estimate_payload", None), dict) else {}
    if write_first and stored.get("version") != CEFR_PROGRESS_VERSION:
        return service.current(user)
    payload = run_best_effort(
        db,
        "cefr_progress: live level",
        lambda: service.recompute(user, source="live", persist=False, track=False),
        default=None,
        log=logger,
    )
    if isinstance(payload, dict):
        return payload
    if stored.get("version") == CEFR_PROGRESS_VERSION:
        return with_live_grammar(db, user, stored)
    return service.current(user, recompute_if_missing=False)


def measure_up(db: Session, user: User, *, source: str) -> None:
    """Let the CEFR engine move the estimate *up* on the day's evidence.

    The engine's own rule (``CEFRProgressService.recompute``), without its
    commit: the finish transaction owns that. Only an upward, measured move is
    written as a new level — a downward move keeps its own smoothing at the
    engine's other recompute points, and the engine itself never stores a
    level below the declared / placed floor (P2: its ``measured_below_floor``),
    so this guard only adds the day's own no-downgrade. WP-L7: a day that leaves the level where it
    was still refreshes the stored payload (coverage, the épreuve's state, the
    forecast) and the band's checkpoint row, so «A1.1 · 60 %» and
    ``checkpoint_ready`` follow the day that moved them.
    """

    previous = str(getattr(user, "cefr_estimate", None) or "A1.1")
    with db.begin_nested():
        payload = CEFRProgressService(db).recompute(user, source=source, persist=False, track=True)
        estimate = str(payload.get("estimate") or previous)
        if level_index(estimate) < level_index(previous):
            return
        if payload.get("estimate_source") != "measured" or level_index(estimate) == level_index(previous):
            stored = user.cefr_estimate_payload if isinstance(user.cefr_estimate_payload, dict) else {}
            # Refresh only a payload already on the coverage rule: an older one
            # is migrated by the engine's own persisted recompute (with its
            # history row), never silently here.
            if estimate == previous and stored.get("version") == payload.get("version"):
                user.cefr_estimate_payload = payload
                db.flush()
            return
        user.cefr_estimate = estimate
        user.cefr_estimate_payload = payload
        db.add(
            UserCEFRProgressHistory(
                user_id=user.id,
                estimate_level=estimate,
                source=source,
                signal_snapshot=dict(payload.get("signals") or {}),
                payload={**payload, "computed_level": payload.get("computed_estimate")},
            )
        )
        db.flush()


def _band_below(level: str | None) -> str | None:
    if not level or level not in CEFR_LEVELS:
        return None
    index = level_index(level)
    return CEFR_LEVELS[index - 1] if index > 0 else None


__all__ = [
    "live_level",
    "measure_up",
    "with_can_do_line",
    "with_live_grammar",
    "CEFR_LEVELS",
    "CEFR_PROGRESS_VERSION",
    "DECLARED_LEVEL_EVIDENCE_ATTEMPTS",
    "DECLARED_LEVEL_FLOOR",
    "LEGACY_PROGRESS_VERSIONS",
    "PERFORMANCE_GATES",
    "PLACEMENT_SOURCE",
    "CEFRProgressService",
    "declared_level_floor",
    "placement_prior",
    "next_cefr_level",
]
