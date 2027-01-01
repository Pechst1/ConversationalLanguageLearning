"""WP-L8 — an honest forecast: when will the current sub-band be covered?

Two paths, one formula (:func:`forecast_days`):

* **prior** — before :data:`MIN_ACTIVE_DAYS` (7) active days, the intake the
  learner's rhythm plans (§2.2: words a day, units a week) and a planning
  retention of :data:`PRIOR_RETENTION`. It is labelled an estimate and never
  shown as a promise.
* **measured** — after that: the learner's own intake over the last 14 days
  (words introduced a day, units introduced a week) scaled by their measured
  retention (the share of items introduced 7–60 days ago that stuck).

The formula::

    words_days = words_needed / (words_per_day · word_retention)
    units_days = to_introduce / units_per_day + hold_lag / unit_retention
                 (to_introduce = units required − units already introduced;
                  hold_lag = days a new unit takes to be held on a clean run;
                  a unit once held stays counted, so lapses stretch the lag)
    base       = max(words_days, units_days, checkpoint_floor) + 1 day (the épreuve)
    range      = [0.8 · base, 1.3 · base], capped at 730 days (two years)

``checkpoint_floor`` is the lower bound set by the épreuve: a failed épreuve
cannot be retaken before its week of consolidation is over.

2026-10-24 (level plan): the prior is the learner's own plan — a pace picked on
the Tempo sheet, else their words-a-day setting, else the rhythm's
(:func:`planned_intake`) — and the range never starts before the **earliest**
day the rules allow (:func:`earliest_cover_days`: every opportunity taken and
right, a unit cannot be held sooner than its «Tenue» conditions open). Units
already on their way spend the part of their hold lag they have already lived
(``pending_elapsed_days``).

Pure arithmetic, except :func:`measured_intake` and :func:`build_forecast`, which read.
"""
from __future__ import annotations

import datetime as dt
import math
import random
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from functools import lru_cache
from typing import Any

from sqlalchemy.orm import Session

from app.db.models.grammar import UserGrammarProgress
from app.db.models.progress import UserVocabularyProgress
from app.services.journey_rhythm import RHYTHMS, Rhythm, rhythm_of
from app.services.level_coverage import (
    SUB_BANDS,
    UNITS_HELD_SHARE,
    WORDS_KNOWN_SHARE,
    band_words,
    is_word_known,
)

#: §2.2 — what each rhythm plans to introduce: (new words a day, new units a week).
#: 2026-10-03: the rhythm's own daily word quota and weekly unit quota
#: (vocabulary_pace.RHYTHM_NEW_WORDS, concept_life.NEW_CONCEPTS_PER_WEEK).
PRIOR_INTAKE: dict[Rhythm, tuple[float, float]] = {
    "leger": (5.0, 2.0),
    "regulier": (10.0, 4.0),
    "soutenu": (18.0, 6.0),
    "intensif": (30.0, 8.0),
}
#: The planning retention before anything is measured (§2.2 keeps review
#: accuracy ≥ 80 % with the throttle; 0.9 is the scheduler's own target).
PRIOR_RETENTION = 0.9
MIN_ACTIVE_DAYS = 7
INTAKE_WINDOW_DAYS = 14
RETENTION_MIN_AGE_DAYS = 7
RETENTION_MAX_AGE_DAYS = 60
RETENTION_MIN_SAMPLE = 10
RETENTION_FLOOR = 0.3
RANGE_LOW = 0.8
RANGE_HIGH = 1.3
CAP_DAYS = 730
#: The épreuve is an episode of its own: one more day once coverage is met.
CHECKPOINT_DAYS = 1


#: Monte-Carlo sizes: lag samples per accuracy, trials per forecast. Seeded.
HOLD_LAG_SAMPLES = 400
FORECAST_TRIALS = 200


def _held_after(accuracy: float, rng: random.Random, avoidance: float = 0.0) -> int:
    """Days from one unit's introduction until WP-L4's «Tenue» first holds it."""

    from app.core.srs.memory import Evidence, EvidenceFormat, MemoryState, review
    from app.core.srs.simulation import (
        SIMULATION_START,
        new_unit_life,
        note_unit_life,
        rappel_format,
    )

    state = MemoryState()
    life = new_unit_life()
    day = 0
    interval = 0

    def observe(fmt: EvidenceFormat) -> None:
        nonlocal state, interval
        evidence = Evidence(fmt, correct=rng.random() < accuracy)
        decision = review(state, evidence, now=SIMULATION_START + dt.timedelta(days=day))
        if decision is None:  # pragma: no cover - a graded observation always schedules
            raise RuntimeError("a graded observation must schedule")
        state = MemoryState(decision.stability, decision.difficulty, decision.reps, decision.lapses)
        interval = decision.interval_days
        note_unit_life(life, evidence, day=day)

    observe(EvidenceFormat.GUIDED)  # Essai
    observe(EvidenceFormat.PRODUCE)  # Emploi, the reply
    while life.held_at is None and day < 365:
        day += interval
        fmt = rappel_format(state.stability, spaced_done=life.spaced_success_at is not None)
        # WP-99: a free-use Rappel the learner answers *around* the unit (the
        # pilot's measured avoidance) counts as a transform, not as free use.
        if avoidance > 0 and fmt is EvidenceFormat.PRODUCE and rng.random() < avoidance:
            fmt = EvidenceFormat.TRANSFORM
        observe(fmt)
    return day


@lru_cache(maxsize=64)
def hold_lag_samples(accuracy_percent: int, avoidance_percent: int = 0) -> tuple[int, ...]:
    """How long units take to be held at this accuracy (sorted, seeded sample).

    Replays the memory model: guided Essai + Emploi on the day of introduction,
    every Rappel on its due day in the format its stability calls for, each
    observation right with probability ``accuracy``; «held» is WP-L4's «Tenue»
    through the app's own bookkeeping (``concept_life.note_concept_evidence``):
    free use on two days ≥ 7 apart plus a spaced item ≥ 14 days in. Free use
    here comes only from the Rappel's production format, so the lag is
    conservative for a learner whose scenes weave the unit into replies.

    ``avoidance_percent`` (WP-99): the share of those free-use Rappels in which
    the learner avoids the unit — measured on the pilot
    (``journey_learning.measured_avoidance_rate``) — which then count as a
    transform and cannot hold the unit.
    """

    accuracy = max(RETENTION_FLOOR, min(1.0, accuracy_percent / 100.0))
    avoidance = max(0.0, min(1.0, avoidance_percent / 100.0))
    seed = f"hold-lag:{accuracy_percent}" + (f":avoid:{avoidance_percent}" if avoidance_percent else "")
    rng = random.Random(seed)  # noqa: S311 - a seeded model
    return tuple(sorted(_held_after(accuracy, rng, avoidance) for _ in range(HOLD_LAG_SAMPLES)))


def hold_lag_days(accuracy: float = 1.0, *, avoidance: float = 0.0) -> int:
    """Median days from a unit's introduction to «held» (27 on a clean run since O-4)."""

    samples = hold_lag_samples(_percent(accuracy), _avoidance_percent(avoidance))
    return samples[len(samples) // 2]


def _percent(value: float) -> int:
    """Accuracy bucketed to 5 points, so the lag samples stay cached."""

    return int(round(max(RETENTION_FLOOR, min(1.0, value)) * 20)) * 5


def _avoidance_percent(value: float | None) -> int:
    """Avoidance bucketed to 5 points (0 when unmeasured)."""

    return int(round(max(0.0, min(1.0, float(value or 0.0))) * 20)) * 5


def measured_avoidance(db: Session) -> float | None:
    """The pilot's measured avoidance rate, or ``None`` under its sample floor.

    WP-99 / O-4: fed into every forecast's hold-lag samples. Read-only, and a
    failure reads as unmeasured rather than costing the forecast.
    """

    from app.db.savepoint import run_best_effort
    from app.services.journey_learning import measured_avoidance_rate

    view = run_best_effort(db, "level_forecast: avoidance rate", lambda: measured_avoidance_rate(db), default={})
    rate = (view or {}).get("rate")
    return float(rate) if isinstance(rate, int | float) else None


@dataclass(frozen=True)
class ForecastInputs:
    words_needed: int
    words_per_day: float
    #: Share of introduced words that stay known.
    word_retention: float
    units_required: int
    units_held: int
    units_total: int
    #: Band units already introduced (held or on their way).
    units_introduced: int
    units_per_week: float
    #: The learner's accuracy on unit reviews: picks the hold-lag distribution.
    unit_retention: float
    #: Days before the épreuve can be (re)taken (a failed one waits a week).
    checkpoint_floor_days: float = 0.0
    #: Days since introduction of each band unit introduced but not yet held.
    pending_elapsed_days: tuple[float, ...] = ()
    #: WP-99: the pilot's measured avoidance rate (0 when unmeasured).
    avoidance: float = 0.0


def forecast_days(inputs: ForecastInputs) -> tuple[float, bool]:
    """``(base_days, capped)`` until the band is covered and its épreuve taken.

    Capped at two years, and capped when there is no intake at all.
    """

    word_retention = max(RETENTION_FLOOR, min(1.0, inputs.word_retention))
    days = max(0.0, float(inputs.checkpoint_floor_days))
    if inputs.words_needed > 0:
        if inputs.words_per_day <= 0:
            return float(CAP_DAYS), True
        days = max(days, inputs.words_needed / (inputs.words_per_day * word_retention))
    units_days = _units_days(inputs)
    if units_days is None:
        return float(CAP_DAYS), True
    days = max(days, units_days)
    days += CHECKPOINT_DAYS
    if days >= CAP_DAYS:
        return float(CAP_DAYS), True
    return days, False


def _units_days(inputs: ForecastInputs) -> float | None:
    """Days until the band's required units are held; ``None`` if never at this intake.

    Once held, a unit stays counted (WP-L7), so the band is covered when the
    ``needed``-th of the units in flight is first held. Units already introduced
    have already spent part of their lag (``pending_elapsed_days``); the rest
    arrive at the measured intake. Each unit's lag is drawn from :func:`hold_lag_samples` at the
    learner's unit retention, and the answer is the median over seeded trials —
    the time the *slowest needed* unit takes matters, not the average one.
    """

    needed = inputs.units_required - inputs.units_held
    if needed <= 0:
        return 0.0
    pending = max(0, inputs.units_introduced - inputs.units_held)
    remaining = (
        max(0, inputs.units_total - inputs.units_introduced) if inputs.units_total else needed
    )
    per_day = inputs.units_per_week / 7.0
    if per_day <= 0:
        remaining = 0
    if pending + remaining < needed:
        return None
    samples = hold_lag_samples(_percent(inputs.unit_retention), _avoidance_percent(inputs.avoidance))
    rng = random.Random(  # noqa: S311 - a seeded model, not security
        f"forecast:{needed}:{pending}:{remaining}:{per_day:.3f}:{len(samples)}"
    )
    results: list[float] = []
    elapsed = list(inputs.pending_elapsed_days)[:pending]
    elapsed += [0.0] * (pending - len(elapsed))
    tails = [[lag - spent for lag in samples if lag > spent] or [1.0] for spent in elapsed]
    for _ in range(FORECAST_TRIALS):
        done = [rng.choice(tail) for tail in tails]
        done += [(k + 1) / per_day + rng.choice(samples) for k in range(remaining)]
        done.sort()
        results.append(done[needed - 1])
    results.sort()
    return results[len(results) // 2]


def forecast_range(base_days: float, *, capped: bool, earliest_days: float | None = None) -> tuple[int, int]:
    """``[0.8 · base, 1.3 · base]``, never starting before ``earliest_days`` (the rules' floor)."""

    if capped:
        return CAP_DAYS, CAP_DAYS
    low = max(1, int(round(base_days * RANGE_LOW)))
    if earliest_days is not None:
        low = max(low, int(math.ceil(earliest_days - 1e-9)))
    high = min(CAP_DAYS, max(low, int(round(base_days * RANGE_HIGH))))
    return min(low, CAP_DAYS), high


def earliest_cover_days(
    *,
    units_needed: int,
    pending_earliest_days: tuple[float, ...] = (),
    units_remaining: int = 0,
    units_per_week: float = 0.0,
    words_needed: int = 0,
    words_on_the_way: int = 0,
    words_per_day: float = 0.0,
    checkpoint_floor_days: float = 0.0,
) -> float | None:
    """The fewest days the rules allow until the band is covered and its épreuve taken.

    Every opportunity taken, every answer right — a floor, not a forecast:

    * a unit on its way is held when its last «Tenue» condition opens
      (``pending_earliest_days``, from ``concept_life.earliest_held_at``);
    * a unit not met yet is introduced at the planned intake (the first today)
      and held :data:`~app.services.concept_life.HELD_SPACED_AFTER_DAYS` later;
    * the band needs ``units_needed`` of them, the soonest first;
    * a word on its way (a card, not known yet) can count at its next review;
      a new word is met at the day's quota (the first today) and confirmed the
      day after it was met;
    * the épreuve is one more day, after a failed one's week of consolidation.

    ``None`` when the rules cannot cover the band at this intake.
    """

    from app.services.concept_life import HELD_SPACED_AFTER_DAYS

    days = max(0.0, float(checkpoint_floor_days))
    if units_needed > 0:
        offsets = [max(0.0, float(value)) for value in pending_earliest_days]
        per_day = units_per_week / 7.0
        if per_day > 0:
            offsets += [k / per_day + HELD_SPACED_AFTER_DAYS for k in range(max(0, units_remaining))]
        offsets.sort()
        if len(offsets) < units_needed:
            return None
        days = max(days, offsets[units_needed - 1])
    new_words = max(0, words_needed - max(0, words_on_the_way))
    if new_words > 0:
        if words_per_day <= 0:
            return None
        days = max(days, float(math.ceil(new_words / words_per_day - 1e-9)))
    return days + CHECKPOINT_DAYS


def _months(days: int) -> float:
    return round(days / 30.4, 1)


def forecast_payload(
    inputs: ForecastInputs,
    *,
    status: str,
    band: str,
    target: str | None,
    now: datetime,
    rhythm: str,
    basis: dict[str, Any],
    earliest_days: float | None = None,
) -> dict[str, Any]:
    base, capped = forecast_days(inputs)
    if earliest_days is not None and not capped:
        base = max(base, earliest_days)
    low, high = forecast_range(base, capped=capped, earliest_days=earliest_days)
    earliest = None if earliest_days is None or capped else int(math.ceil(earliest_days - 1e-9))
    return {
        # "prior": planned intake, not measured; "available": measured.
        "status": status,
        "kind": "estimate",
        "band": band,
        "target": target,
        "rhythm": rhythm,
        "base_days": int(round(base)),
        "range_days": [low, high],
        "range_months": [_months(low), _months(high)],
        "projected_dates": [
            (now + timedelta(days=low)).date().isoformat(),
            (now + timedelta(days=high)).date().isoformat(),
        ],
        "capped": capped,
        # The rules' floor: no sooner than this, whatever the practice.
        "earliest_days": earliest,
        "earliest_date": (now + timedelta(days=earliest)).date().isoformat() if earliest is not None else None,
        "basis": {
            **basis,
            "words_needed": inputs.words_needed,
            "units_needed": max(0, inputs.units_required - inputs.units_held),
            "units_introduced": inputs.units_introduced,
            "words_per_day": round(inputs.words_per_day, 2),
            "units_per_week": round(inputs.units_per_week, 2),
            "word_retention": round(inputs.word_retention, 3),
            "unit_retention": round(inputs.unit_retention, 3),
            "hold_lag_days": hold_lag_days(inputs.unit_retention, avoidance=inputs.avoidance),
            "avoidance_rate": round(inputs.avoidance, 3),
            "checkpoint_floor_days": round(inputs.checkpoint_floor_days, 1),
        },
    }


# ---------------------------------------------------------------------------
# The prior per rhythm (Réglages' cards)
# ---------------------------------------------------------------------------


def static_band_unit_count(band: str) -> int:
    """Units in a band, from the active catalogue file (no DB): the card's prior."""

    from app.services.grammar_catalog import active_catalog_version, catalog_path

    version = active_catalog_version()
    path = catalog_path(version)
    return _band_unit_count(version, band, path.stat().st_mtime_ns if path.exists() else 0)


@lru_cache(maxsize=64)
def _band_unit_count(version: str, band: str, mtime_ns: int) -> int:  # noqa: ARG001 - cache key
    """Counted once per catalogue file. `catalog_rows` hands out a deep copy of the
    whole catalogue, and the planner asks for these counts dozens of times a day:
    in the 100-day harness that copy was a third of the run."""

    import math as _math

    from app.services.grammar_catalog import FRENCH_CORE_CATALOG_V2_VERSION, catalog_rows

    rows = catalog_rows(version)
    if version == FRENCH_CORE_CATALOG_V2_VERSION:
        return sum(1 for row in rows if ((row.get("source_refs") or {}).get("syllabus") or {}).get("sub_band") == band)
    level = band[:2]
    in_level = sum(1 for row in rows if str(row.get("level") or "").upper()[:2] == level)
    half = _math.ceil(in_level / 2)
    return half if band.endswith(".1") else in_level - half


@lru_cache(maxsize=32)
def _prior_days(inputs: ForecastInputs) -> tuple[float, bool]:
    """:func:`forecast_days` for a plan nobody has lived yet, worked out once per plan.

    Every read of a level shows the priors, and 800 simulated trials gave the same four answers each time: the trials
    are seeded by the inputs, and the inputs hold no learner and no clock. Other inputs are another entry.
    """

    return forecast_days(inputs)


def rhythm_prior(rhythm: Rhythm, *, bands: tuple[str, ...] = ("A1.1", "A1.2"), now: datetime | None = None) -> dict[str, Any]:
    """From zero to the end of ``bands`` (default: A1) at a rhythm's planned intake."""

    words_per_day, units_per_week = PRIOR_INTAKE[rhythm]
    units_total = sum(static_band_unit_count(band) for band in bands)
    units_required = sum(math.ceil(static_band_unit_count(band) * UNITS_HELD_SHARE) for band in bands)
    words = sum(math.ceil(len(band_words(band)) * WORDS_KNOWN_SHARE) for band in bands)
    inputs = ForecastInputs(
        words_needed=words,
        words_per_day=words_per_day,
        word_retention=PRIOR_RETENTION,
        units_required=units_required,
        units_held=0,
        units_total=units_total,
        units_introduced=0,
        units_per_week=units_per_week,
        unit_retention=PRIOR_RETENTION,
    )
    base, capped = _prior_days(inputs)
    # One épreuve per band; the last one is already in forecast_days.
    base += CHECKPOINT_DAYS * (len(bands) - 1)
    low, high = forecast_range(base, capped=capped)
    same_level = len({band[:2] for band in bands}) == 1 and len(bands) > 1
    return {
        "rhythm": rhythm,
        "target": bands[-1][:2] if same_level else bands[-1],
        "status": "prior",
        "kind": "estimate",
        "range_days": [low, high],
        "range_months": [_months(low), _months(high)],
        "words_per_day": words_per_day,
        "units_per_week": units_per_week,
    }


def rhythm_priors(*, now: datetime | None = None) -> dict[str, dict[str, Any]]:
    return {rhythm: rhythm_prior(rhythm, now=now) for rhythm in RHYTHMS}


# ---------------------------------------------------------------------------
# Measurement
# ---------------------------------------------------------------------------


def _aware(value: datetime | None) -> datetime | None:
    if value is None:
        return None
    return value if value.tzinfo else value.replace(tzinfo=UTC)


@dataclass(frozen=True)
class MeasuredIntake:
    words_per_day: float
    units_per_week: float
    word_retention: float
    unit_retention: float
    word_sample: int
    unit_sample: int


#: A handful of units is a thin sample (two a week at Régulier): their
#: retention is shrunk toward the words' by this many pseudo-observations.
UNIT_RETENTION_PRIOR_WEIGHT = 5


def shrunk_retention(kept: int, sample: int, *, prior: float) -> float:
    weight = UNIT_RETENTION_PRIOR_WEIGHT
    return (kept + prior * weight) / (sample + weight)


def measured_intake(db: Session, user: Any, *, now: datetime) -> MeasuredIntake:
    """Intake over the last 14 days and retention of what was introduced 7–60 days ago.

    * words: the share of cards introduced 7–60 days ago that are known today;
    * units: the share of units introduced 7–60 days ago whose last review was
      not a lapse, shrunk toward the words' retention while the sample is small.
    """

    start = now - timedelta(days=INTAKE_WINDOW_DAYS)
    # WP-123b: a card the vocabulary check credited (WP-127: sampled or inferred
    # recognition) was not learnt at the learner's pace and was "known" by
    # construction: counting it made a placed B2 learner's first fortnight read as
    # ~200 words a day and their retention as perfect. Intake and retention are
    # measured on the words the learner actually met.
    from app.services.band_check import CHECK_PROVENANCES

    words = [
        row
        for row in db.query(UserVocabularyProgress).filter(UserVocabularyProgress.user_id == user.id).all()
        if row.provenance not in CHECK_PROVENANCES
    ]
    units = db.query(UserGrammarProgress).filter(UserGrammarProgress.user_id == user.id).all()
    words_recent = sum(1 for row in words if row.created_at is not None and _aware(row.created_at) >= start)
    units_recent = sum(1 for row in units if row.created_at is not None and _aware(row.created_at) >= start)

    old_lo = now - timedelta(days=RETENTION_MAX_AGE_DAYS)
    old_hi = now - timedelta(days=RETENTION_MIN_AGE_DAYS)
    word_kept = word_sample = 0
    for row in words:
        created = _aware(row.created_at)
        if created is None or not (old_lo <= created <= old_hi):
            continue
        word_sample += 1
        word_kept += 1 if is_word_known(row, now=now) else 0
    unit_kept = unit_sample = 0
    for row in units:
        created = _aware(row.created_at)
        if created is None or not (old_lo <= created <= old_hi):
            continue
        unit_sample += 1
        last, nxt = _aware(row.last_review), _aware(row.next_review)
        lapsed = last is not None and nxt is not None and (nxt - last).total_seconds() <= 1.5 * 86_400
        unit_kept += 0 if lapsed else 1
    word_retention = word_kept / word_sample if word_sample >= RETENTION_MIN_SAMPLE else PRIOR_RETENTION
    unit_retention = shrunk_retention(unit_kept, unit_sample, prior=word_retention)
    return MeasuredIntake(
        words_per_day=words_recent / INTAKE_WINDOW_DAYS,
        units_per_week=units_recent / (INTAKE_WINDOW_DAYS / 7.0),
        word_retention=max(RETENTION_FLOOR, min(1.0, word_retention)),
        unit_retention=max(RETENTION_FLOOR, min(1.0, unit_retention)),
        word_sample=word_sample,
        unit_sample=unit_sample,
    )


def planned_intake(user: Any) -> tuple[float, float]:
    """``(new words a day, new units a week)`` the learner's plan introduces, unthrottled.

    The day's own quotas: a pace picked on the Tempo sheet (Round 3), else the
    learner's words-a-day setting, else the rhythm's (``vocabulary_pace.
    planned_new_words``; ``concept_life.weekly_concept_rate`` before the
    throttle). Until 2026-10-24 the prior read :data:`PRIOR_INTAKE` (the
    rhythm's alone), so a learner who picked «Schnell» read Régulier's forecast.
    """

    from app.services.concept_life import NEW_CONCEPTS_PER_WEEK
    from app.services.daily_session import pace_rules_per_week
    from app.services.vocabulary_pace import planned_new_words

    rules = pace_rules_per_week(user) or NEW_CONCEPTS_PER_WEEK.get(
        rhythm_of(user), NEW_CONCEPTS_PER_WEEK["regulier"]
    )
    return float(planned_new_words(user)), float(rules)


def build_forecast(
    db: Session,
    user: Any,
    *,
    coverage: Any,
    checkpoint: dict[str, Any],
    active_days: int,
    target: str | None,
    now: datetime,
    words_on_the_way: int = 0,
) -> dict[str, Any] | None:
    """The forecast for the learner's current band (``coverage`` is a BandCoverage).

    ``words_on_the_way``: the band's words with a card that is not known yet
    (``level_coverage.lemma_states``), for the rules' floor.
    """

    from app.services.concept_life import earliest_held_at

    if coverage is None or coverage.band not in SUB_BANDS:
        return None
    rhythm = rhythm_of(user)
    state = str(checkpoint.get("state") or "")
    if state in {"passed", "credited"}:
        return None
    floor = 0.0
    if state == "failed" and checkpoint.get("retry_after"):
        try:
            retry = datetime.fromisoformat(str(checkpoint["retry_after"]))
            floor = max(0.0, (_aware(retry) - now).total_seconds() / 86_400)
        except ValueError:  # pragma: no cover - defensive
            floor = 7.0
    band_units = [int(unit) for unit in coverage.unit_ids]
    rows = (
        db.query(UserGrammarProgress)
        .filter(UserGrammarProgress.user_id == user.id, UserGrammarProgress.concept_id.in_(band_units))
        .all()
        if band_units
        else []
    )
    in_flight = [row for row in rows if row.held_at is None]
    elapsed: list[float] = []
    earliest_offsets: list[float] = []
    for row in in_flight:
        introduced = _aware(row.introduced_at) or _aware(row.created_at)
        if introduced is not None:
            elapsed.append(max(0.0, (now - introduced).total_seconds() / 86_400))
        soonest = earliest_held_at(row, now=now)
        if soonest is not None:
            earliest_offsets.append(max(0.0, (soonest - now).total_seconds() / 86_400))
    words_needed = max(0, coverage.words_required - coverage.words_known)
    planned_words, planned_units = planned_intake(user)
    earliest = earliest_cover_days(
        units_needed=max(0, coverage.units_required - coverage.units_held),
        pending_earliest_days=tuple(earliest_offsets),
        units_remaining=max(0, coverage.units_total - len(rows)),
        units_per_week=planned_units,
        words_needed=words_needed,
        words_on_the_way=words_on_the_way,
        words_per_day=planned_words,
        checkpoint_floor_days=floor,
    )
    common: dict[str, Any] = {
        "words_needed": words_needed,
        "units_required": coverage.units_required,
        "units_held": coverage.units_held,
        "units_total": coverage.units_total,
        "units_introduced": len(rows),
        "checkpoint_floor_days": floor,
        # The lag the units on their way have already lived (sorted: the
        # simulation pairs them with their own tails).
        "pending_elapsed_days": tuple(sorted(elapsed)),
        # WP-99 / O-4: the measured avoidance slows every unit's «Tenue».
        "avoidance": measured_avoidance(db) or 0.0,
    }
    if active_days < MIN_ACTIVE_DAYS:
        inputs = ForecastInputs(
            **common,
            words_per_day=planned_words,
            word_retention=PRIOR_RETENTION,
            units_per_week=planned_units,
            unit_retention=PRIOR_RETENTION,
        )
        return forecast_payload(
            inputs,
            status="prior",
            band=coverage.band,
            target=target,
            now=now,
            rhythm=rhythm,
            basis={"source": "plan_prior", "active_days": active_days, "active_days_required": MIN_ACTIVE_DAYS},
            earliest_days=earliest,
        )
    measured = measured_intake(db, user, now=now)
    inputs = ForecastInputs(
        **common,
        words_per_day=measured.words_per_day,
        word_retention=measured.word_retention,
        units_per_week=measured.units_per_week,
        unit_retention=measured.unit_retention,
    )
    return forecast_payload(
        inputs,
        status="available",
        band=coverage.band,
        target=target,
        now=now,
        rhythm=rhythm,
        basis={
            "source": "measured",
            "active_days": active_days,
            "window_days": INTAKE_WINDOW_DAYS,
            "word_sample": measured.word_sample,
            "unit_sample": measured.unit_sample,
        },
        earliest_days=earliest,
    )


__all__ = [
    "CAP_DAYS",
    "MIN_ACTIVE_DAYS",
    "PRIOR_INTAKE",
    "PRIOR_RETENTION",
    "ForecastInputs",
    "MeasuredIntake",
    "build_forecast",
    "earliest_cover_days",
    "forecast_days",
    "forecast_range",
    "hold_lag_days",
    "hold_lag_samples",
    "measured_avoidance",
    "measured_intake",
    "planned_intake",
    "shrunk_retention",
    "rhythm_prior",
    "rhythm_priors",
    "static_band_unit_count",
]
