"""La Forge — the séance as the grammar engine (WP-S3). The pure core.

WORK-PACKAGES-2026-09-24-seance §2 / WP-S3. No database here: the service
(:mod:`app.services.forge`) stores this state on the Atelier session and turns
its evidence decisions into ``apply_grammar_evidence`` calls; the simulation
(:mod:`app.core.srs.simulation`) runs the very same objects.

**Per-rule staircase.** Six rungs, weakest first::

    recognise → discriminate → build → transform → produce → free_use

A checked correct answer moves the rule up one rung. A checked error keeps the
rung (owner decision #88: a miss never steps down inside a séance) and books a
**reprise**: the same rule comes back 3–5 items later, with a different item
(the item provider is asked to exclude what was served). A partial answer keeps
the rung. What a right and a wrong answer do is :data:`RIGHT_STEP` /
:data:`MISS_STEP`, the one place the page's level legend reads it from
(:func:`level_rule`). An unchecked answer (the grader could not look)
moves nothing and counts for nothing. A correct ``free_use`` *tops the rule
out* for this séance: it has nothing left to prove today, so it stops taking
slots. That is the old adaptive lock folded in — every clean answer retires its
rung, and a rule that is clean at the top retires altogether.

**Composition.** A séance is ≈ 40 % today's rule, ≈ 40 % due rules, ≈ 20 %
contrast partners (shares renormalised over the roles that are present, and
over the rules still able to take a slot). Never two items of one rule back to
back (the one exception: a single rule left able to take a slot). A séance
serves at least :data:`MIN_SEANCE_ITEMS` items even when its rules retire
early (#443): they come back to fill it, and one that ends by itself before its
planned length is as long as what it served (:attr:`ForgeState.shown_length`).
An unchecked answer takes its own slot: the séance ends where the counter
said when it was posed, and only a checked answer moves that end (#826).
At most
:data:`MAX_NEW_RULES` brand-new rule per séance. The day's step («Forge
today's rule», #169) sets ``review_share`` instead: today's rule throughout,
review rules only within that share (:meth:`ForgeState._today_first_slot`).

**Evidence, with caps.** Every checked answer yields exactly one evidence
entry. Within one séance only the first success per rule per rung — and the
first failure per rule — moves the schedule; the rest *fold*: they still feed
the concept's life (WP-L4 «Tenue») and the staircase, never the interval.
Successive schedule-moving successes of one rule inside one séance are massed
practice, not spacing, so their weight halves each time
(:data:`MASSED_WEIGHT_DECAY`): practice counts without inflating the memory.
"""
from __future__ import annotations

import math
from collections.abc import Iterable, Sequence
from dataclasses import asdict, dataclass, field
from enum import IntEnum, StrEnum
from typing import Any

from app.core.srs.memory import Evidence, EvidenceFormat


class Rung(IntEnum):
    RECOGNISE = 0
    DISCRIMINATE = 1
    BUILD = 2
    TRANSFORM = 3
    PRODUCE = 4
    FREE_USE = 5


RUNG_NAMES: dict[Rung, str] = {
    Rung.RECOGNISE: "recognise",
    Rung.DISCRIMINATE: "discriminate",
    Rung.BUILD: "build",
    Rung.TRANSFORM: "transform",
    Rung.PRODUCE: "produce",
    Rung.FREE_USE: "free_use",
}
TOP_RUNG = Rung.FREE_USE

#: The WP-L3 evidence format each rung proves, and whether it is assisted.
#: ``produce`` is short, guided production (a model and a frame are given), so
#: it is production *with help*; ``free_use`` is the learner's own line in a
#: mini-situation — the only rung that counts as free use for «Tenue».
RUNG_EVIDENCE: dict[Rung, tuple[EvidenceFormat, bool]] = {
    Rung.RECOGNISE: (EvidenceFormat.RECOGNISE, False),
    Rung.DISCRIMINATE: (EvidenceFormat.RECOGNISE, False),
    Rung.BUILD: (EvidenceFormat.GUIDED, False),
    Rung.TRANSFORM: (EvidenceFormat.TRANSFORM, False),
    Rung.PRODUCE: (EvidenceFormat.PRODUCE, True),
    Rung.FREE_USE: (EvidenceFormat.PRODUCE, False),
}

#: Rungs whose success is a *spaced item* for WP-L4 (not a reply-like use).
SPACED_RUNGS = frozenset({Rung.RECOGNISE, Rung.DISCRIMINATE, Rung.BUILD, Rung.TRANSFORM})


class Role(StrEnum):
    TODAY = "today"
    DUE = "due"
    CONTRAST = "contrast"


ROLE_SHARES: dict[Role, float] = {Role.TODAY: 0.4, Role.DUE: 0.4, Role.CONTRAST: 0.2}

#: A reprise comes back this many items after the error (inclusive range).
REPRISE_MIN_GAP = 3
REPRISE_MAX_GAP = 5

#: Never more than this many brand-new rules in one séance.
MAX_NEW_RULES = 1

#: Weight factor of the k-th schedule-moving success of one rule in one séance.
MASSED_WEIGHT_DECAY = 0.5

#: Séance length bounds (items) and the rhythm's séance budget (seconds).
MIN_SEANCE_ITEMS = 6
MAX_SEANCE_ITEMS = 24
#: P6: a séance for a learner on a stored pace (Ruhig, Normal, Schnell) deals at
#: most this many items, reprises included: «about five minutes» is eight items,
#: not twelve. A miss still earns its reprise inside the eight (``reprise_at`` is
#: clamped to the length), and the séance never grows past it.
PACE_MAX_SEANCE_ITEMS = 8
#: 4 Dec 2026: the day's séance fits the day. On Léger and Régulier the grammar step
#: comes after the scene and before fifteen words, and a default day was quoted at
#: 22 minutes for a learner on «10 minutes»: the séance alone was 6 to 8 items. It is
#: now at most this many. A new rule climbs recognise, tell apart, build, rewrite on
#: its first day; the whole sentence of the learner's own comes when the rule returns
#: (a fresh A1 was asked for one on the rule's first day, issue 1101). Soutenu and
#: Intensif fold the forge into the day and keep the pace's eight.
DAY_SEANCE_ITEMS_BY_RHYTHM: dict[str, int] = {"leger": 4, "regulier": 5}
DEFAULT_SECONDS_PER_ITEM = 25.0
SEANCE_SECONDS_BY_RHYTHM: dict[str, int] = {
    "leger": 240,
    "regulier": 360,
    "soutenu": 480,
    "intensif": 600,
}

#: «Épreuve de la règle»: five mixed items including production.
TEST_OUT_RUNGS: tuple[Rung, ...] = (
    Rung.RECOGNISE,
    Rung.DISCRIMINATE,
    Rung.BUILD,
    Rung.TRANSFORM,
    Rung.FREE_USE,
)
TEST_OUT_PASS_CORRECT = 4
#: SPEED-3: the journey's short check («Je connais déjà — vérifier»): three
#: items — tell right from wrong, repair, use it freely. A pass needs all three
#: (``min(TEST_OUT_PASS_CORRECT, 3)``), production included.
TEST_OUT_SHORT_RUNGS: tuple[Rung, ...] = (
    Rung.DISCRIMINATE,
    Rung.TRANSFORM,
    Rung.FREE_USE,
)

MODE_SEANCE = "seance"
MODE_TEST_OUT = "test_out"
#: WP-S7 Éclair: the discriminate rung only, with the forge's evidence caps and
#: no staircase (an Éclair never moves a rule's rung).
MODE_ECLAIR = "eclair"


def rung_name(rung: int) -> str:
    return RUNG_NAMES[Rung(clamp_rung(rung))]


def clamp_rung(rung: int | None) -> int:
    return int(max(Rung.RECOGNISE, min(TOP_RUNG, int(rung or 0))))


def seance_length(
    budget_seconds: float | None, seconds_per_item: float | None, *, max_items: int = MAX_SEANCE_ITEMS
) -> int:
    """Items in a séance: the rhythm's budget over the learner's measured pace,
    at most ``max_items`` (:data:`PACE_MAX_SEANCE_ITEMS` on a stored pace)."""

    budget = float(budget_seconds or SEANCE_SECONDS_BY_RHYTHM["regulier"])
    pace = float(seconds_per_item or DEFAULT_SECONDS_PER_ITEM)
    pace = max(8.0, pace)
    ceiling = max(1, min(MAX_SEANCE_ITEMS, int(max_items)))
    return int(min(ceiling, max(MIN_SEANCE_ITEMS, min(MAX_SEANCE_ITEMS, round(budget / pace)))))


# ---------------------------------------------------------------------------
# Verdicts and the staircase
# ---------------------------------------------------------------------------

OUTCOME_CORRECT = "correct"
OUTCOME_PARTIAL = "partial"
OUTCOME_INCORRECT = "incorrect"


@dataclass(frozen=True, slots=True)
class Verdict:
    """What the grader said about one answer (WP-S1 makes it arrive fast).

    ``checked`` is False when nobody could actually look at the answer (the
    checker was unavailable, or only a placeholder verdict exists): such an
    answer never counts — not for the staircase, the schedule or the combo.
    """

    outcome: str
    checked: bool = True
    confidence: str | None = None
    #: An unchecked answer's instant local reading (WP-S1: free production's
    #: detector check while the relecture runs). It only keeps the staircase
    #: moving — a sentence that uses the rule steps up at once — and is never
    #: evidence: the relecture's verdict is (``ForgeService.amend_attempt``).
    local: str | None = None

    @property
    def correct(self) -> bool:
        return self.outcome == OUTCOME_CORRECT

    @property
    def partial(self) -> bool:
        return self.outcome == OUTCOME_PARTIAL

    @classmethod
    def right(cls, *, confidence: str | None = None) -> Verdict:
        return cls(OUTCOME_CORRECT, confidence=confidence)

    @classmethod
    def wrong(cls, *, confidence: str | None = None) -> Verdict:
        return cls(OUTCOME_INCORRECT, confidence=confidence)


#: What one checked answer does to a rule's level: the single statement of the
#: staircase's rule. :func:`step_rung` applies it and :func:`level_rule` hands it
#: to the page, so the level legend cannot say something else (#402).
RIGHT_STEP = 1
MISS_STEP = 0


def level_rule() -> dict[str, int]:
    """The staircase's rule as the page's legend reads it: the step of a right and of a wrong answer."""

    return {"right": RIGHT_STEP, "wrong": MISS_STEP}


def step_rung(rung: int, verdict: Verdict) -> int:
    """The staircase: up on correct, stay on anything else.

    #88 (owner decision, 15 Oct): the ladder never steps backwards inside a
    session. A miss keeps the learner on the same step and the item comes back
    (``reprise_at``); losing ground is the spaced review's job on a later day.
    Stepping down read as punishment and made «Step N of 6» jump back.
    """

    rung = clamp_rung(rung)
    if not verdict.checked:
        # A provisional «uses the rule» moves on; a provisional miss is only a
        # hint and never takes a rung away.
        return clamp_rung(rung + RIGHT_STEP) if verdict.local == OUTCOME_CORRECT else rung
    if verdict.correct:
        return clamp_rung(rung + RIGHT_STEP)
    return clamp_rung(rung + MISS_STEP)


def step_level(level: int, item_rung: int, verdict: Verdict) -> int:
    """A rule's level after an item posed at ``item_rung``.

    An item posed *below* the level (a due rule's warm-up, a contrast partner's
    minimal pair) is a way of posing the question, not the learner's level: it
    neither lifts the level nor takes it away (#402). At or above the level it is
    the ordinary staircase step.
    """

    level = clamp_rung(level)
    after = step_rung(item_rung, verdict)
    return max(level, after) if clamp_rung(item_rung) < level else after


def owns_level(entry: dict[str, Any]) -> bool:
    """Whether a history entry is a *read* answer that had the say over the rule's level (#471).

    Being read is not enough. An item posed below the level it found (a warm-up, a
    minimal pair, a due rule's entry item) neither lifts nor lowers it
    (:func:`step_level`), so reading it settles nothing about an earlier answer's
    provisional step: that step is still the unread answer's. Entries written
    before ``level_before`` was kept read as owners, as they always did.
    """

    if not entry.get("checked"):
        return False
    before = entry.get("level_before")
    return before is None or clamp_rung(entry.get("rung")) >= clamp_rung(before)


def evidence_for(rung: int, verdict: Verdict) -> Evidence | None:
    """The WP-L3 observation one answered item is. ``None``: unchecked."""

    if not verdict.checked:
        return None
    fmt, assisted = RUNG_EVIDENCE[Rung(clamp_rung(rung))]
    if verdict.partial:
        return Evidence(fmt, correct=True, assisted=True)
    return Evidence(fmt, correct=verdict.correct, assisted=assisted)


def reprise_gap(concept_id: int, position: int) -> int:
    """3–5 items: deterministic, so a resumed séance agrees with itself."""

    span = REPRISE_MAX_GAP - REPRISE_MIN_GAP + 1
    return REPRISE_MIN_GAP + (int(concept_id) * 7 + int(position) * 3) % span


# ---------------------------------------------------------------------------
# The séance's state
# ---------------------------------------------------------------------------


@dataclass(slots=True)
class ForgeUnit:
    """One rule entering a séance (from the picker, WP-S4)."""

    concept_id: int
    role: str = Role.TODAY.value
    #: The rung the rule stands on (``UserGrammarProgress.forge_rung``).
    rung: int = 0
    #: Never practised: no progress history at all.
    is_new: bool = False
    #: Introduced ≥ 14 days ago, not held, no spaced success yet: its first
    #: item today is posed in a spaced format (WP-L4 «Tenue» needs one).
    needs_spaced: bool = False
    #: The rung of the rule's first item when it is posed *below* the level (a
    #: due rule's warm-up, a contrast partner's minimal pair). The level itself
    #: stays ``rung``: it is what the learner ended the last séance on.
    warmup: int | None = None


@dataclass(slots=True)
class RuleTrack:
    concept_id: int
    role: str
    rung: int
    served: int = 0
    last_position: int = -1
    reprise_at: int | None = None
    topped: bool = False
    needs_spaced: bool = False
    #: Rungs whose success already moved the schedule this séance.
    scheduled_success_rungs: list[int] = field(default_factory=list)
    scheduled_failure: bool = False
    exhausted_rungs: list[int] = field(default_factory=list)
    #: See :attr:`ForgeUnit.warmup`; cleared by the first right answer on it.
    warmup: int | None = None
    #: #443: the item provider had nothing left for this rule. Unlike ``topped``
    #: (the mix retires a rule clean at the top), a dry rule takes no slot at all,
    #: not even to fill the séance's :attr:`ForgeState.minimum`.
    dry: bool = False

    def entry_rung(self) -> int:
        """The rung an item of this rule is posed at: the level, or its easier entry."""

        rung = self.rung
        if self.warmup is not None:
            rung = min(rung, clamp_rung(self.warmup))
        if self.needs_spaced:
            rung = min(rung, int(Rung.TRANSFORM))
        return rung


@dataclass(slots=True)
class Slot:
    position: int
    concept_id: int
    rung: int
    role: str
    reprise: bool = False

    def to_dict(self) -> dict[str, Any]:
        return {**asdict(self), "rung_name": rung_name(self.rung)}


@dataclass(slots=True)
class EvidenceDecision:
    """What one answered item does to the memory model."""

    concept_id: int
    rung: int
    evidence: Evidence | None
    #: Moves the schedule (``apply_grammar_evidence``); else it folds.
    schedule: bool = False
    #: Weight factor for the schedule move (massed practice decays).
    weight_scale: float = 1.0
    #: Counted at all (checked). Unchecked answers are never evidence.
    counted: bool = False
    new_rung: int = 0

    def ledger(self) -> dict[str, Any]:
        return {
            "concept_id": self.concept_id,
            "rung": self.rung,
            "format": self.evidence.format.value if self.evidence else None,
            "correct": bool(self.evidence.correct) if self.evidence else None,
            "assisted": bool(self.evidence.assisted) if self.evidence else None,
            "schedule": self.schedule,
            "weight_scale": round(self.weight_scale, 4),
            "counted": self.counted,
        }


def _pose_rung(track: RuleTrack) -> int:
    """The rung of the rule's next item: its easier entry on the first item and
    while the warm-up is still open (a miss on it brings back an easy item, not a
    hard one), else the level."""

    return track.entry_rung() if track.served == 0 or track.warmup is not None else track.rung


def _prepare_units(units: Iterable[ForgeUnit]) -> list[ForgeUnit]:
    """De-duplicate, and keep at most :data:`MAX_NEW_RULES` brand-new rules."""

    seen: set[int] = set()
    out: list[ForgeUnit] = []
    new_count = 0
    # Today's rule first, so the one new rule allowed is today's.
    order = {Role.TODAY.value: 0, Role.DUE.value: 1, Role.CONTRAST.value: 2}
    for unit in sorted(units, key=lambda item: order.get(str(item.role), 3)):
        cid = int(unit.concept_id)
        if cid in seen:
            continue
        if unit.is_new:
            if new_count >= MAX_NEW_RULES or unit.role != Role.TODAY.value:
                continue
            new_count += 1
        seen.add(cid)
        out.append(unit)
    return out


@dataclass(slots=True)
class ForgeState:
    """One séance (or one test-out): its rules, its history, its evidence."""

    mode: str
    length: int
    tracks: list[RuleTrack]
    history: list[dict[str, Any]] = field(default_factory=list)
    pending: dict[str, Any] | None = None
    served_fingerprints: list[str] = field(default_factory=list)
    #: Test-out: the fixed rung order of the five items.
    plan: list[int] = field(default_factory=list)
    finished: bool = False
    result: dict[str, Any] | None = None
    #: #169: the day's step («Forge today's rule»): the share of items the
    #: non-today rules may take at most (``None``: :data:`ROLE_SHARES`).
    review_share: float | None = None
    #: #826: the séance ends here at the latest: the length the counter showed
    #: when an answer came back unchecked. Only a checked answer moves it
    #: (:meth:`record`, :meth:`settle`); ``None`` until an answer was unchecked.
    horizon: int | None = None

    # -- construction ------------------------------------------------------

    @classmethod
    def seance(cls, units: Iterable[ForgeUnit], *, length: int, review_share: float | None = None) -> ForgeState:
        prepared = _prepare_units(units)
        tracks = [
            RuleTrack(
                concept_id=int(unit.concept_id),
                role=str(unit.role),
                rung=clamp_rung(unit.rung),
                needs_spaced=bool(unit.needs_spaced),
                warmup=(
                    clamp_rung(unit.warmup)
                    if unit.warmup is not None and clamp_rung(unit.warmup) < clamp_rung(unit.rung)
                    else None
                ),
            )
            for unit in prepared
        ]
        share = None if review_share is None else max(0.0, min(1.0, float(review_share)))
        return cls(mode=MODE_SEANCE, length=max(1, int(length)), tracks=tracks, review_share=share)

    @classmethod
    def test_out(cls, concept_id: int, *, short: bool = False) -> ForgeState:
        rungs = TEST_OUT_SHORT_RUNGS if short else TEST_OUT_RUNGS
        track = RuleTrack(concept_id=int(concept_id), role=Role.TODAY.value, rung=0)
        return cls(
            mode=MODE_TEST_OUT,
            length=len(rungs),
            tracks=[track],
            plan=[int(rung) for rung in rungs],
        )

    # -- (de)serialisation, for the session's JSON column --------------------

    def to_dict(self) -> dict[str, Any]:
        return {
            "version": 1,
            "mode": self.mode,
            "length": self.length,
            "tracks": [asdict(track) for track in self.tracks],
            "history": list(self.history),
            "pending": self.pending,
            "served_fingerprints": list(self.served_fingerprints),
            "plan": list(self.plan),
            "finished": self.finished,
            "result": self.result,
            "review_share": self.review_share,
            "horizon": self.horizon,
        }

    @classmethod
    def from_dict(cls, raw: dict[str, Any]) -> ForgeState:
        tracks = [RuleTrack(**dict(track)) for track in raw.get("tracks") or []]
        return cls(
            mode=str(raw.get("mode") or MODE_SEANCE),
            length=int(raw.get("length") or 0),
            tracks=tracks,
            history=list(raw.get("history") or []),
            pending=raw.get("pending"),
            served_fingerprints=list(raw.get("served_fingerprints") or []),
            plan=[int(item) for item in raw.get("plan") or []],
            finished=bool(raw.get("finished")),
            result=raw.get("result"),
            review_share=float(raw["review_share"]) if isinstance(raw.get("review_share"), (int, float)) else None,
            horizon=int(raw["horizon"]) if isinstance(raw.get("horizon"), int) else None,
        )

    # -- reading -----------------------------------------------------------

    def track(self, concept_id: int) -> RuleTrack | None:
        return next((track for track in self.tracks if track.concept_id == int(concept_id)), None)

    def level_read(self, concept_id: int) -> int:
        """The rule's level with every move the grader has not read yet taken back.

        The level has one writer (:meth:`record`, :meth:`settle`); this only
        subtracts a provisional climb («uses the rule», the instant detector) whose
        relecture is still running, the way :meth:`settle` will if the model says
        «not yet» (#370). A climb followed by a checked answer that had the say over the
        level (:func:`owns_level`, not a warm-up posed below it, #471) is owned by
        that answer and stays. The end sheet reads this, so the level it shows
        and the stored level the next day opens on are one number (#402).
        """

        track = self.track(concept_id)
        if track is None:
            return 0
        entries = sorted(
            (entry for entry in self.history if int(entry.get("concept_id", -1)) == track.concept_id),
            key=lambda entry: int(entry.get("position", 0)),
        )
        pending = 0
        for entry in entries:
            if owns_level(entry):
                pending = 0
            elif not entry.get("settled") and not entry.get("checked") and int(entry.get("rung_move") or 0) > 0:
                pending += int(entry.get("rung_move") or 0)
        return clamp_rung(track.rung - pending)

    @property
    def position(self) -> int:
        """Items answered so far (unchecked ones included: they were served)."""

        return len(self.history)

    @property
    def counted_items(self) -> int:
        return sum(1 for entry in self.history if entry.get("counted"))

    @property
    def evidence_written(self) -> int:
        return sum(1 for entry in self.history if entry.get("counted"))

    def served_by_role(self) -> dict[str, int]:
        counts = {role.value: 0 for role in Role}
        for entry in self.history:
            counts[str(entry.get("role"))] = counts.get(str(entry.get("role")), 0) + 1
        return counts

    def last_concept_id(self) -> int | None:
        return int(self.history[-1]["concept_id"]) if self.history else None

    @property
    def minimum(self) -> int:
        """#443: the items a séance serves before the mix may end it (fewer only when
        the planned length is shorter, or the item provider runs dry)."""

        return min(MIN_SEANCE_ITEMS, self.length)

    @property
    def shown_length(self) -> int:
        """#443: the séance's length as every screen reads it (counter, end sheet, Done).

        One number, read from the mix itself: the items the séance deals from here
        if every one is answered right (:meth:`dealable_length`). A checked miss
        books a reprise and keeps the rung, so the count can grow after one; an
        answer nobody could check never grows it (:attr:`horizon`, #826); it never
        promises an item the mix would not deal, so the item the séance ends on is
        the counter's last («Finish» under «6/6», never under «6/16», #443). A
        séance that ended by itself is as long as what it served. A learner who
        stops is not ``finished``: the length stays, and the sheet reads «early».
        """

        if self.mode != MODE_SEANCE:
            return self.length
        if self.finished:
            return self.position
        return self.dealable_length()

    def dealable_length(self) -> int:
        """#443: the séance's length if every item from here is answered right.

        A dry run of the very composer that deals the items (:meth:`_slot_ahead`
        and :meth:`record` on a copy), so the counter and the slots cannot tell two
        stories: today's rule topping out, the day's review cap (#169) and the
        :attr:`minimum` all shorten it exactly as they will end the séance. A rule
        the item provider ran dry on (``dry``) is already out of the copy.
        """

        probe = ForgeState.from_dict(self.to_dict())
        probe.pending = None
        while (slot := probe._slot_ahead()) is not None:
            probe._apply(concept_id=slot.concept_id, rung=slot.rung, verdict=Verdict.right(), role=slot.role)
        return max(probe.position, min(self.position + 1, self.end))

    @property
    def end(self) -> int:
        """#826: the item the séance ends on at the latest: its planned length, or
        the :attr:`horizon` an unchecked answer left, whichever comes first."""

        return self.length if self.horizon is None else min(self.length, self.horizon)

    def _mix_length(self) -> int:
        """#826: :meth:`dealable_length` as the mix alone reads it, no :attr:`horizon`.

        What a *checked* answer did to the séance is the change it made here; the
        horizon moves by exactly that, and by nothing an unchecked answer did.
        """

        probe = ForgeState.from_dict(self.to_dict())
        probe.horizon = None
        return probe.dealable_length()

    def _move_horizon(self, mix_before: int, verdict: Verdict, shown_before: int) -> None:
        """#826: the séance's end after one answer (or one relecture) on it.

        An unchecked answer is neither right nor the learner's miss: it does not
        climb, so the dry run after it needs one more item to take the rule where
        a right answer would have. That item is not the learner's doing, so the
        séance ends where the counter said when the item was posed. A checked miss
        keeps the rung and books a reprise: the séance grows by what it costs
        (:meth:`_mix_length` after against before), as it did without a horizon.
        """

        if self.mode != MODE_SEANCE:
            return
        if not verdict.checked:
            if self.horizon is None:
                self.horizon = shown_before
            return
        if self.horizon is not None:
            self.horizon += max(0, self._mix_length() - mix_before)

    # -- composing the next item ---------------------------------------------

    def next_slot(self) -> Slot | None:
        """The rule and rung of the next item, or ``None``: the séance is over."""

        if self.finished:
            return None
        return self._slot_ahead()

    def _slot_ahead(self) -> Slot | None:
        """The next slot from the tracks alone, whatever ``finished`` says.

        ``finished`` is a stored copy of «no slot ahead» (#443): whoever moves a
        track after it was written (:meth:`settle` takes a provisional top-out
        back) must re-read it from here, or the séance stays over.
        """

        position = self.position
        if position >= self.end:
            return None
        if self.mode == MODE_TEST_OUT:
            track = self.tracks[0]
            return Slot(position=position, concept_id=track.concept_id, rung=self.plan[position], role=track.role)

        live = [track for track in self.tracks if not track.topped and not track.dry]
        slot = self._mixed_slot(position, live) if live else None
        if slot is None and position < self.minimum:
            # #443: the mix retiring its rules does not end a séance short of its
            # minimum (a rule at Level 6 tops out on its first right line).
            slot = self._filling_slot(position)
        return slot

    def _filling_slot(self, position: int) -> Slot | None:
        """#443: under :attr:`minimum`, a rule the mix retired comes back.

        The day's step stays on today's rule (the review cap of #169 holds);
        otherwise the least-served rule other than the one just served, unless it
        is the only one. Posed at its level: the item provider falls back to the
        lower rungs when that rung has nothing new. A dry rule never comes back.
        """

        pool = [track for track in self.tracks if not track.dry]
        if self.review_share is not None:
            pool = [track for track in pool if track.role == Role.TODAY.value]
        elif len(pool) > 1:
            pool = [track for track in pool if track.concept_id != self.last_concept_id()]
        if not pool:
            return None
        role_order = {Role.TODAY.value: 0, Role.DUE.value: 1, Role.CONTRAST.value: 2}
        pick = min(pool, key=lambda track: (track.served, role_order.get(track.role, 3), track.concept_id))
        return Slot(position, pick.concept_id, pick.rung, pick.role)

    def _mixed_slot(self, position: int, live: list[RuleTrack]) -> Slot | None:
        """The mix's next slot among the rules still able to take one, or ``None``."""

        if self.review_share is not None:
            return self._today_first_slot(position, live)
        last = self.last_concept_id()
        # Never back to back, unless one rule is all the mix has left (#443: a
        # séance of two whose first rule retired went on, alone, with the other).
        single_rule = len(live) == 1
        eligible = [track for track in live if single_rule or track.concept_id != last]
        if not eligible:
            # Only the rule just served could go on: never back to back.
            return None

        due_reprises = [
            track for track in eligible if track.reprise_at is not None and track.reprise_at <= position
        ]
        if due_reprises:
            pick = min(due_reprises, key=lambda track: (track.reprise_at, track.served))
            return Slot(position, pick.concept_id, _pose_rung(pick), pick.role, reprise=True)

        # A rule waiting for its reprise sits out until then, when it can.
        waiting = [track for track in eligible if track.reprise_at is None or track.reprise_at <= position]
        pool = waiting or eligible

        roles_present = {track.role for track in pool}
        weights = {role: ROLE_SHARES.get(Role(role), 0.0) for role in roles_present}
        total = sum(weights.values()) or 1.0
        served = self.served_by_role()
        # Deficit against the renormalised share of the items served so far
        # plus this one: the role furthest behind its share goes next.
        deficits = {
            role: (weights[role] / total) * (position + 1) - served.get(role, 0)
            for role in roles_present
        }
        role_order = {Role.TODAY.value: 0, Role.DUE.value: 1, Role.CONTRAST.value: 2}
        role = max(roles_present, key=lambda item: (deficits[item], -role_order.get(item, 3)))
        candidates = [track for track in pool if track.role == role]
        pick = min(candidates, key=lambda track: (track.served, track.rung, track.concept_id))
        rung = _pose_rung(pick)
        return Slot(position, pick.concept_id, rung, pick.role)

    def _today_first_slot(self, position: int, live: list[RuleTrack]) -> Slot | None:
        """#169 — the day's step: today's rule, with review items as a capped share.

        A review rule takes a slot only while the review items served stay
        within ``review_share`` of the séance so far *including* this one
        (``floor``: 0.25 puts them at items 4, 8, 12 — never item 2), and never
        right after another review item. Today's rule may follow itself: the
        day's step is about it. The cap holds even once today's rule is topped
        out: the séance then ends rather than turn into a review séance, once
        today's rule has filled its minimum (:meth:`_filling_slot`, #443).
        """

        today = [track for track in live if track.role == Role.TODAY.value]
        side = [track for track in live if track.role != Role.TODAY.value]
        last = self.last_concept_id()
        side_served = sum(1 for entry in self.history if str(entry.get("role")) != Role.TODAY.value)
        room = math.floor((self.review_share or 0.0) * (position + 1) + 1e-9) - side_served
        last_was_side = bool(self.history) and str(self.history[-1].get("role")) != Role.TODAY.value
        eligible_side = [track for track in side if track.concept_id != last]
        if eligible_side and room > 0 and not last_was_side:
            reprises = [t for t in eligible_side if t.reprise_at is not None and t.reprise_at <= position]
            if reprises:
                pick = min(reprises, key=lambda track: (track.reprise_at, track.served))
                return Slot(position, pick.concept_id, pick.rung, pick.role, reprise=True)
            pick = min(eligible_side, key=lambda track: (track.served, track.rung, track.concept_id))
            rung = pick.entry_rung() if pick.served == 0 else pick.rung
            return Slot(position, pick.concept_id, rung, pick.role)
        if not today:
            return None
        pick = today[0]
        reprise = pick.reprise_at is not None and pick.reprise_at <= position
        rung = pick.entry_rung() if pick.served == 0 else pick.rung
        return Slot(position, pick.concept_id, rung, pick.role, reprise=reprise)

    # -- settling a provisional answer ----------------------------------------

    def settle(self, entry: dict[str, Any], verdict: Verdict) -> int:
        """The real verdict of an answer ``record`` moved provisionally (#281).

        The level has one writer. An unchecked answer with a local «uses the rule»
        reading stepped the rule up at once (``entry["rung_move"]``); when the
        model's reading lands, or is known never to (``verdict`` stays unchecked),
        that step is replaced by the one the real verdict makes: a miss goes down,
        an unread answer stays where it was. Returns the rule's new rung.
        """

        track = self.track(int(entry["concept_id"]))
        if track is None:
            return clamp_rung(entry.get("rung"))
        # #826: the relecture is this answer's check: a miss it reads grows the
        # séance as a checked miss does; one that never lands moves nothing.
        mix_before = self._mix_length() if self.horizon is not None else 0
        rung = clamp_rung(entry.get("rung"))
        moved = int(entry.get("rung_move") or 0)
        position = int(entry.get("position", -1))
        later_checked = any(
            other is not entry
            and int(other.get("concept_id", -1)) == track.concept_id
            and int(other.get("position", -1)) > position
            and owns_level(other)
            for other in self.history
        )
        if self.mode == MODE_SEANCE and later_checked:
            # A later answer on this rule was read and moved the level from where
            # this one left it: that verified step owns the level now, and taking
            # this one's delta off a capped or topped rung would undo it.
            entry["rung_move"] = 0
            if verdict.checked and verdict.correct:
                track.warmup = None
        elif self.mode == MODE_SEANCE:
            # The level before this answer moved it (a provisional move taken back),
            # then the one step the real verdict makes from there.
            base = clamp_rung(track.rung - moved)
            # The item's rung is no floor here: it may have been chosen from a
            # provisional climb an earlier settlement has since taken back. Posed
            # above ``base``, it is read as posed at ``base`` (a miss keeps it, a
            # right answer is the one step up); posed below, it is a warm-up.
            posed = min(rung, base)
            after = step_level(base, posed, Verdict(verdict.outcome, checked=verdict.checked)) if verdict.checked else base
            final = after - base
            track.rung = after
            confirmed = verdict.checked and verdict.correct
            if confirmed:
                # A right answer read late warms the rule up and tops it out exactly
                # as one read at once does (``record``).
                track.warmup = None
                if rung == TOP_RUNG and track.rung == TOP_RUNG:
                    track.topped = True
            elif rung == TOP_RUNG and not any(
                other is not entry
                and int(other.get("concept_id", -1)) == track.concept_id
                and other.get("checked")
                and other.get("outcome") == OUTCOME_CORRECT
                and clamp_rung(other.get("rung")) == TOP_RUNG
                for other in self.history
            ):
                # Its provisional top-out is withdrawn with it: the rule goes on.
                track.topped = False
            if verdict.checked and not (verdict.correct or verdict.partial) and not self.finished:
                gap = reprise_gap(track.concept_id, int(entry.get("position", self.position)))
                track.reprise_at = min(self.position + gap, self.length - 1)
                if track.reprise_at <= self.position:
                    track.reprise_at = None
            entry["rung_move"] = final
        if self.horizon is not None:
            self._move_horizon(mix_before, verdict, self.horizon)
        if self.mode == MODE_SEANCE:
            # #443: a provisional top-out may have ended the séance; withdrawing it
            # (or confirming it) re-reads the end from the tracks.
            self.finished = self._slot_ahead() is None
        # Its move is final now: :meth:`level_read` no longer takes it back.
        entry["settled"] = True
        return track.rung

    # -- recording one answer ------------------------------------------------

    def record(
        self,
        *,
        concept_id: int,
        rung: int,
        verdict: Verdict,
        fingerprint: str | None = None,
        role: str | None = None,
    ) -> EvidenceDecision:
        """One answered item: move the staircase, decide the evidence, keep the
        séance's end where only a checked answer moves it (#826)."""

        was_finished = self.finished
        shown_before = self.shown_length
        mix_before = self._mix_length() if self.horizon is not None else 0
        decision = self._apply(concept_id=concept_id, rung=rung, verdict=verdict, fingerprint=fingerprint, role=role)
        if self.mode == MODE_SEANCE:
            self._move_horizon(mix_before, verdict, shown_before)
            if not was_finished:
                # The end is re-read with the horizon where this answer left it.
                self.finished = self._slot_ahead() is None
        return decision

    def _apply(
        self,
        *,
        concept_id: int,
        rung: int,
        verdict: Verdict,
        fingerprint: str | None = None,
        role: str | None = None,
    ) -> EvidenceDecision:
        """One answered item on the staircase alone (the dry run's step too)."""

        track = self.track(concept_id)
        if track is None:
            # An item of a rule the forge did not seat (a legacy client):
            # it is still evidence, graded at its own rung.
            track = RuleTrack(concept_id=int(concept_id), role=str(role or Role.DUE.value), rung=clamp_rung(rung))
            self.tracks.append(track)
        position = self.position
        rung = clamp_rung(rung)
        rung_before = track.rung
        evidence = evidence_for(rung, verdict)
        decision = EvidenceDecision(
            concept_id=track.concept_id,
            rung=rung,
            evidence=evidence,
            counted=evidence is not None,
            new_rung=track.rung,
        )
        if evidence is not None:
            if evidence.correct:
                if rung not in track.scheduled_success_rungs:
                    decision.schedule = True
                    decision.weight_scale = MASSED_WEIGHT_DECAY ** len(track.scheduled_success_rungs)
                    track.scheduled_success_rungs.append(rung)
                if rung in SPACED_RUNGS:
                    track.needs_spaced = False
            elif not track.scheduled_failure:
                decision.schedule = True
                track.scheduled_failure = True

            if self.mode == MODE_SEANCE:
                track.rung = step_level(track.rung, rung, verdict)
                if verdict.correct:
                    track.warmup = None  # warmed up: the next item is posed at the level
                if verdict.correct and rung == TOP_RUNG:
                    track.topped = True
                if verdict.correct or verdict.partial:
                    if track.reprise_at is not None and track.reprise_at <= position:
                        track.reprise_at = None
                else:
                    gap = reprise_gap(track.concept_id, position)
                    track.reprise_at = min(position + gap, self.length - 1)
                    if track.reprise_at <= position:
                        track.reprise_at = None
        elif self.mode == MODE_SEANCE and verdict.local == OUTCOME_CORRECT:
            # Unchecked but the local check reads the rule: the staircase moves
            # on (no evidence, no reprise); the relecture decides the evidence.
            track.rung = step_level(track.rung, rung, verdict)
            if rung == TOP_RUNG:
                track.topped = True
        decision.new_rung = track.rung
        track.served += 1
        track.last_position = position
        if fingerprint:
            self.served_fingerprints.append(str(fingerprint))
        self.history.append(
            {
                "position": position,
                "concept_id": track.concept_id,
                "role": track.role,
                "rung": rung,
                "outcome": verdict.outcome,
                "checked": verdict.checked,
                "fingerprint": fingerprint,
                # How far this answer moved the rule's level: :meth:`settle` takes
                # a provisional move back when the real verdict disagrees.
                "rung_move": track.rung - rung_before,
                # The level this answer found: :func:`owns_level` tells a warm-up
                # (posed below it) from an answer that had the say over it.
                "level_before": rung_before,
                **decision.ledger(),
            }
        )
        self.pending = None
        if self.mode == MODE_TEST_OUT and self.position >= self.length:
            self.finished = True
            self.result = evaluate_test_out(
                [(int(entry["rung"]), entry.get("outcome") == OUTCOME_CORRECT and bool(entry.get("checked"))) for entry in self.history]
            ).to_dict()
        elif self.mode == MODE_SEANCE and self.next_slot() is None:
            self.finished = True
        return decision


# ---------------------------------------------------------------------------
# Test-out
# ---------------------------------------------------------------------------


@dataclass(frozen=True, slots=True)
class TestOutResult:
    passed: bool
    correct: int
    total: int
    production_correct: bool
    #: Where the rule enters the forge (the top on a pass).
    placement_rung: int

    def to_dict(self) -> dict[str, Any]:
        return {
            "passed": self.passed,
            "correct": self.correct,
            "total": self.total,
            "production_correct": self.production_correct,
            "placement_rung": self.placement_rung,
            "placement_rung_name": rung_name(self.placement_rung),
        }


def evaluate_test_out(results: Sequence[tuple[int, bool]]) -> TestOutResult:
    """Pass: ≥ 4 of 5 with the production item correct.

    Fail: the rule enters the forge at the lowest rung it failed — the first
    step the learner could not take. A production failure alone places it on
    guided ``produce`` (one below free use). Unchecked items count as not
    proven.
    """

    total = len(results)
    correct = sum(1 for _rung, ok in results if ok)
    production = [ok for rung, ok in results if rung >= Rung.PRODUCE]
    production_correct = bool(production) and all(production)
    passed = correct >= min(TEST_OUT_PASS_CORRECT, total) and production_correct
    if passed:
        return TestOutResult(True, correct, total, True, int(TOP_RUNG))
    failed = [rung for rung, ok in results if not ok]
    placement = min(failed) if failed else int(Rung.PRODUCE)
    placement = min(placement, int(Rung.PRODUCE))
    return TestOutResult(False, correct, total, production_correct, clamp_rung(placement))


# ---------------------------------------------------------------------------
# WP-S7 — the combo
# ---------------------------------------------------------------------------


def _combo_step(entry: dict[str, Any]) -> str:
    """``extends`` · ``breaks`` · ``skips`` for one answered item (S1 semantics).

    Only a checked verdict settles an answer: a checked right one extends the
    run, a checked wrong or partial one resets it, an unchecked or provisional
    one (its relecture still running) does neither.
    """

    if not entry.get("checked"):
        return "skips"
    return "extends" if entry.get("outcome") == OUTCOME_CORRECT else "breaks"


def combo_runs(history: Sequence[dict[str, Any]]) -> tuple[int, int]:
    """``(current, best)``: the run of checked right answers, newest last."""

    current = best = 0
    for entry in sorted(history, key=lambda item: int(item.get("position", 0))):
        step = _combo_step(entry)
        if step == "extends":
            current += 1
            best = max(best, current)
        elif step == "breaks":
            current = 0
    return current, best


def distinct_rule_runs(concept_ids: Sequence[int]) -> int:
    """How many times one rule is served twice in a row (0 is the rule)."""

    return sum(1 for left, right in zip(concept_ids, concept_ids[1:], strict=False) if left == right)


def role_shares(history: Sequence[dict[str, Any]]) -> dict[str, float]:
    total = len(history)
    if not total:
        return {}
    counts: dict[str, int] = {}
    for entry in history:
        counts[str(entry.get("role"))] = counts.get(str(entry.get("role")), 0) + 1
    return {role: count / total for role, count in counts.items()}


def median(values: Sequence[float]) -> float:
    ordered = sorted(values)
    if not ordered:
        return math.nan
    mid = len(ordered) // 2
    if len(ordered) % 2:
        return float(ordered[mid])
    return (ordered[mid - 1] + ordered[mid]) / 2.0


__all__ = [
    "DEFAULT_SECONDS_PER_ITEM",
    "MASSED_WEIGHT_DECAY",
    "MAX_NEW_RULES",
    "MODE_ECLAIR",
    "MODE_SEANCE",
    "MODE_TEST_OUT",
    "OUTCOME_CORRECT",
    "OUTCOME_INCORRECT",
    "OUTCOME_PARTIAL",
    "REPRISE_MAX_GAP",
    "REPRISE_MIN_GAP",
    "ROLE_SHARES",
    "RUNG_EVIDENCE",
    "RUNG_NAMES",
    "SEANCE_SECONDS_BY_RHYTHM",
    "SPACED_RUNGS",
    "TEST_OUT_RUNGS",
    "TEST_OUT_SHORT_RUNGS",
    "TOP_RUNG",
    "DAY_SEANCE_ITEMS_BY_RHYTHM",
    "PACE_MAX_SEANCE_ITEMS",
    "EvidenceDecision",
    "ForgeState",
    "ForgeUnit",
    "Role",
    "RuleTrack",
    "Rung",
    "Slot",
    "TestOutResult",
    "Verdict",
    "clamp_rung",
    "combo_runs",
    "distinct_rule_runs",
    "evaluate_test_out",
    "evidence_for",
    "median",
    "reprise_gap",
    "role_shares",
    "rung_name",
    "seance_length",
    "step_rung",
]
