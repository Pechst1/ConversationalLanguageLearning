"""La Forge (WP-S3): the séance as the grammar engine — service and interfaces.

The pure engine lives in :mod:`app.core.forge` (staircase, composition,
evidence caps, test-out); this module connects it to the app:

* **State** is kept on the Atelier session, ``quote_payload["forge"]``
  (:meth:`ForgeState.to_dict`), so a resumed séance agrees with itself. A
  rule's rung between séances is ``UserGrammarProgress.forge_rung``.
* **Evidence**: every checked answer becomes one ``apply_grammar_evidence``
  call (a schedule move) or one ``note_concept_evidence`` call (a fold: the
  concept's life and «Tenue» still see it). The end-of-session single evidence
  of the legacy ladder is not written for a forge séance
  (``AtelierSRSService.complete_session``), so nothing is counted twice.

Interfaces for the parallel packages — each has a default adapter that works
on today's code, and is replaced by passing another implementation:

* :class:`ItemProvider` (WP-S2 item bank): ``item_for(concept, rung,
  exclude)`` → a :class:`ForgeItem` with its answer key. Default:
  :class:`BankItemProvider`: the session's exercise set, topped up from the
  item bank when a rung runs dry (:class:`PayloadItemProvider` alone reads the
  set). A provider with ``supports_drills`` also takes ``drill`` (how the item
  is posed, :mod:`app.services.forge_drills`): the séance asks for the drills
  the recommender ranks for this learner, best first.
* :class:`Composer` (WP-S4 picker): ``pick(user, now=…)`` → a list of
  :class:`PickedUnit` ``(concept_id, role: today | due | contrast)``. Default:
  :class:`ForgePlanComposer`, WP-S4's one picker
  (:func:`app.services.forge_picker.forge_plan`), read back from the plan the
  séance start stored in ``quote_payload["forge"]``.
* **Grading** (WP-S1): the forge consumes a :class:`app.core.forge.Verdict`
  (``correct | partial | incorrect`` + ``checked``). Default:
  :func:`verdict_from_attempt` over the existing submit path's attempt row; a
  correction that carries an explicit ``"checked": bool`` wins. When an
  asynchronous verdict lands later, :meth:`ForgeService.amend_attempt` turns a
  previously unchecked answer into evidence.
"""
from __future__ import annotations

import hashlib
import re
from collections.abc import Callable, Iterable
from dataclasses import dataclass, field, replace
from datetime import UTC, datetime, timedelta
from typing import Any, Protocol
from uuid import UUID

from loguru import logger
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

from app.core import forge as core
from app.core.forge import ForgeState, ForgeUnit, Role, Rung, Verdict
from app.db.models.atelier import AtelierAttempt, AtelierSession
from app.db.models.grammar import GrammarConcept, UserGrammarProgress
from app.db.models.user import User
from app.services import forge_drills as drills
from app.services import gold_ledger
from app.services.chrome_language import user_chrome_language, user_mother_tongue
from app.services.concept_titles import concept_title
from app.services.forge_coaches import (
    coach_for_concept,
    coach_mood,
    names_unmet,
    only_met,
    recast_scene,
    story_state_of,
)
from app.services.item_bank import MINE_INSTRUCTION_L10N

FORGE_KEY = "forge"
#: Session status of a running / finished «Épreuve de la règle». Kept apart from
#: ``in_progress`` / ``completed`` so a test-out is never mistaken for the day's
#: séance (the active-session lookup, the day progress, the streak).
TEST_OUT_STATUS = "test_out"
TEST_OUT_DONE_STATUS = "test_out_done"

#: Where each rung's items come from in today's exercise-set payload,
#: in preference order: ``(round, mode)``.
RUNG_POOLS: dict[Rung, tuple[tuple[str, str], ...]] = {
    Rung.RECOGNISE: (("recognize", "fill"),),
    Rung.DISCRIMINATE: (("recognize", "classify"),),
    Rung.BUILD: (("recognize", "word_bank"),),
    Rung.TRANSFORM: (("transform", "rewrite"),),
    Rung.PRODUCE: (("sentence", "sentence"),),
    Rung.FREE_USE: (("conversation", "conversation"),),
}

#: An attempt's ``(round, mode)`` → the rung it is evidence for.
_RUNG_BY_ROUND_MODE: dict[tuple[str, str], Rung] = {
    ("recognize", "fill"): Rung.RECOGNISE,
    ("recognize", "classify"): Rung.DISCRIMINATE,
    ("recognize", "word_bank"): Rung.BUILD,
}
_RUNG_BY_ROUND: dict[str, Rung] = {
    "transform": Rung.TRANSFORM,
    "sentence": Rung.PRODUCE,
    "speak": Rung.PRODUCE,
    "conversation": Rung.FREE_USE,
}

#: Rounds graded by a model; a placeholder verdict there is unchecked.
_MODEL_ROUNDS = frozenset({"sentence", "speak", "conversation", "produce"})


def rung_for_attempt(round_name: str | None, mode: str | None) -> Rung | None:
    round_key = str(round_name or "")
    if round_key == "recognize":
        return _RUNG_BY_ROUND_MODE.get((round_key, str(mode or "")), Rung.RECOGNISE)
    return _RUNG_BY_ROUND.get(round_key)


def verdict_from_attempt(attempt: AtelierAttempt) -> Verdict:
    """The grader's verdict, as the forge reads it (the WP-S1 seam).

    WP-S1's semantics, in order:

    * an explicit ``correction["checked"]`` wins (a test-out's local grade);
    * ``assessment_status``: ``checked`` — the key (recognise, transform) or a
      model that actually read the answer decided, so it counts at once;
      ``provisional`` — free production's instant local check, a hint until
      the relecture lands (then :meth:`ForgeService.amend_attempt` counts it,
      once); ``unavailable`` — nobody could read it, it never counts;
    * rows without a status (older clients): a placeholder verdict of a
      model-graded round is unchecked.
    """

    correction = attempt.correction_payload if isinstance(attempt.correction_payload, dict) else {}
    confidence = (attempt.answer_payload or {}).get("confidence") if isinstance(attempt.answer_payload, dict) else None
    explicit = correction.get("checked")
    status = correction.get("assessment_status")
    if isinstance(explicit, bool):
        checked = explicit
    elif status in {"provisional", "unavailable"} or correction.get("evidence_hold"):
        checked = False
    elif status == "checked":
        checked = attempt.verdict != "needs_review"
    else:
        debug = correction.get("correction_debug") if isinstance(correction.get("correction_debug"), dict) else {}
        checked = not (
            correction.get("assessment_status") == "unavailable"
            or attempt.verdict == "needs_review"
            or (str(attempt.round) in _MODEL_ROUNDS and bool(debug.get("fallback_used")))
        )
    verdict = str(attempt.verdict or "")
    if verdict in {"correct", "accepted"}:
        outcome = core.OUTCOME_CORRECT
    elif verdict == "partial":
        outcome = core.OUTCOME_PARTIAL
    else:
        outcome = core.OUTCOME_INCORRECT
    local: str | None = None
    # «unavailable»: nobody could read it. The local detector's hit was a hint for
    # the pending relecture; with none coming it is nothing (#281).
    if not checked and status != "unavailable":
        local_check = correction.get("local_check") if isinstance(correction.get("local_check"), dict) else {}
        if local_check.get("detector") == "hit":
            local = core.OUTCOME_CORRECT
        elif local_check.get("detector") == "miss":
            local = core.OUTCOME_INCORRECT
    return Verdict(
        outcome=outcome,
        checked=checked,
        confidence=confidence if confidence in {"sure", "unsure"} else None,
        local=local,
    )


# ---------------------------------------------------------------------------
# ItemProvider — WP-S2's item bank replaces the default adapter
# ---------------------------------------------------------------------------


@dataclass(frozen=True, slots=True)
class ForgeItem:
    """One item to pose: what the Épreuve renders and how it is checked."""

    concept_id: int
    rung: int
    round: str
    mode: str
    item_id: str
    item_index: int
    #: Stable identity for "never the same item twice" (reprise, variety).
    fingerprint: str
    payload: dict[str, Any] = field(default_factory=dict)
    #: The expected answer when the provider knows it (WP-S2 always does).
    answer_key: Any = None
    #: How the item is posed (:mod:`app.services.forge_drills`).
    drill: str | None = None
    #: A burst's other items: posed with this one, graded in one attempt.
    group: tuple[ForgeItem, ...] = ()

    def to_dict(self) -> dict[str, Any]:
        out: dict[str, Any] = {
            "concept_id": self.concept_id,
            "rung": self.rung,
            "rung_name": core.rung_name(self.rung),
            "round": self.round,
            "mode": self.mode,
            "item_id": self.item_id,
            "item_index": self.item_index,
            "fingerprint": self.fingerprint,
        }
        if self.drill:
            out["drill"] = self.drill
        if self.group:
            members = (self, *self.group)
            out["group_item_ids"] = [member.item_id for member in members]
            out["group_fingerprints"] = [member.fingerprint for member in members]
        return out


def _posed(item: ForgeItem, drill: str | None) -> ForgeItem:
    """``item`` as the drill chosen for it (its own, when the provider set one).

    #755: what the drill's card says (how many words a spot fixes) is read from
    the item here, where the drill is chosen, not left to whichever builder made it.
    """

    chosen = item.drill or drill
    return replace(item, drill=chosen, payload=drills.posed_item(chosen, item.payload or {}))


#: ``accept(drill, item)``: may this item be posed as this drill?
DrillCheck = Callable[[str | None, dict[str, Any]], bool]


class ItemProvider(Protocol):
    def item_for(self, *, concept_id: int, rung: int, exclude: set[str]) -> ForgeItem | None:
        """An item of this rule at this rung that is not in ``exclude``.

        May answer with a neighbouring rung when the asked one has nothing
        left; the returned item's ``rung`` is the rung actually posed.

        A provider with ``supports_drills = True`` also takes ``drill`` and
        ``accept``: then only an item of exactly this rung that the drill can
        pose (``accept(drill, item)``), or ``None``.
        """


def unmet_word_help(db: Session, user: User | None, item: dict[str, Any]) -> dict[str, Any]:
    """``item`` with its word help cut to the words this learner has not met (issue 1101).

    A word with a row in the learner's vocabulary was shown to them: a card, the scene,
    a letter. Asking for it is recall, and it gets no help."""

    help_words = item.get("word_help")
    if not isinstance(help_words, list) or not help_words or user is None:
        return item
    from sqlalchemy import select

    from app.db.models.progress import UserVocabularyProgress
    from app.db.models.vocabulary import VocabularyWord

    wanted = [str(row.get("fr") or "") for row in help_words if isinstance(row, dict)]
    met = {
        str(word).casefold()
        for word in db.scalars(
            select(VocabularyWord.normalized_word)
            .join(UserVocabularyProgress, UserVocabularyProgress.word_id == VocabularyWord.id)
            .where(UserVocabularyProgress.user_id == user.id, VocabularyWord.normalized_word.in_(wanted))
        )
    }
    left = [row for row in help_words if isinstance(row, dict) and str(row.get("fr") or "").casefold() not in met]
    out = dict(item)
    if left:
        out["word_help"] = left
    else:
        out.pop("word_help", None)
    return out


def _public_item(payload: dict[str, Any], user: User | None) -> dict[str, Any]:
    """An item as the Forge serves it (WP-103 T3/T8/T11): ``goal_native`` in the
    learner's language, ``source_fr`` on a repair, no pseudo-scene frame, and no
    ``follow_up_key`` (the classify follow-up's key stays on the server)."""

    from app.services.item_bank import public_item

    return public_item(payload, user_chrome_language(user), user_mother_tongue(user))


#: A quoted meaning: an opening quote, then words (``Complete: "…"``, „…“, « … »).
_QUOTED_MEANING = re.compile(r"[\"“„«]\s*[^\s\"“”„«»]")
_GLOSS = re.compile(r"\(\s*[^\s)][^)]*\)\s*$")


def _meaning_on_screen(item: dict[str, Any]) -> bool:
    """Does a served item tell the learner what its sentence means?

    Every goal that carries a meaning quotes it; a fill's prompt may carry it
    as a gloss in brackets instead («Hier, j'___ (I ate)»).
    """

    if _QUOTED_MEANING.search(str(item.get("goal_native") or "")):
        return True
    return _GLOSS.search(str(item.get("prompt") or "")) is not None


def fingerprint_for(concept_id: int, round_name: str, mode: str, item_id: str) -> str:
    return f"{int(concept_id)}:{round_name}:{mode}:{item_id}"


def _payload_items(payload: dict[str, Any], round_name: str, mode: str) -> list[dict[str, Any]]:
    if round_name == "recognize":
        container = ((payload.get("recognize") or {}).get(mode) or {})
    elif round_name == "transform":
        container = payload.get("transform") or {}
    else:
        container = ((payload.get("output_ladder") or {}).get(round_name) or {})
    items = container.get("items") if isinstance(container, dict) else None
    return [item for item in (items or []) if isinstance(item, dict)]


def _rung_search_order(rung: int) -> list[int]:
    """The asked rung, then downwards, then upwards: never harder by surprise."""

    rung = core.clamp_rung(rung)
    below = list(range(rung - 1, -1, -1))
    above = list(range(rung + 1, int(core.TOP_RUNG) + 1))
    return [rung, *below, *above]


class PayloadItemProvider:
    """Default :class:`ItemProvider`: today's per-session exercise set.

    Each rung draws from its round/mode of the concept's payload (fill →
    recognise, classify → discriminate, word bank → build, transform,
    sentence → produce, conversation → free use).
    """

    supports_drills = True

    def __init__(self, payloads: dict[int, dict[str, Any]]) -> None:
        self.payloads = payloads
        #: (concept id, item) -> may this learner be posed it? #147: BankItemProvider's gate.
        self.keep: Callable[[int, dict[str, Any]], bool] | None = None

    @classmethod
    def for_session(cls, db: Session, *, user: User, session: AtelierSession) -> PayloadItemProvider:
        from app.services.atelier import AtelierExerciseGenerationError, session_exercise_set

        payloads: dict[int, dict[str, Any]] = {}
        concept_ids = [int(item) for item in (session.selected_concept_ids or [])]
        concepts = {c.id: c for c in db.query(GrammarConcept).filter(GrammarConcept.id.in_(concept_ids)).all()}
        for concept_id in concept_ids:
            concept = concepts.get(concept_id)
            if concept is None:
                continue
            try:
                exercise_set = session_exercise_set(db, user=user, session=session, concept=concept, fast_path=True)
            except AtelierExerciseGenerationError:  # pragma: no cover - fallback always exists
                continue
            payloads[concept_id] = dict(exercise_set.payload or {})
        return cls(payloads)

    def candidates(
        self,
        *,
        concept_id: int,
        rung: int,
        exclude: set[str],
        drill: str | None = None,
        accept: DrillCheck | None = None,
    ) -> Iterable[ForgeItem]:
        """Every unused item of this rung (that ``drill`` can pose), in set order."""

        payload = self.payloads.get(int(concept_id))
        if not payload:
            return
        rung = core.clamp_rung(rung)
        check = accept or drills.item_fits
        pools = (drills.DRILL_POOL[drill],) if drill else RUNG_POOLS[Rung(rung)]
        for round_name, mode in pools:
            for index, item in enumerate(_payload_items(payload, round_name, mode)):
                item_id = str(item.get("id") or f"{round_name}-{index}")
                fingerprint = fingerprint_for(concept_id, round_name, mode, item_id)
                if fingerprint in exclude or not check(drill, item):
                    continue
                if self.keep is not None and not self.keep(int(concept_id), item):
                    continue
                yield ForgeItem(
                    concept_id=int(concept_id),
                    rung=int(rung),
                    round=round_name,
                    mode=mode,
                    item_id=item_id,
                    item_index=index,
                    fingerprint=fingerprint,
                    payload=item,
                    answer_key=item.get("answer") or item.get("expected_answer") or item.get("correct_answer"),
                    drill=drill,
                )

    def item_at(
        self,
        *,
        concept_id: int,
        rung: int,
        exclude: set[str],
        drill: str | None = None,
        accept: DrillCheck | None = None,
    ) -> ForgeItem | None:
        """An unused item of exactly this rung (that ``drill`` can pose), or ``None``.

        Without a drill, a learner's own sentence («mine») is never served: it
        is posed only as itself.
        """

        found = self.candidates(concept_id=concept_id, rung=rung, exclude=exclude, drill=drill, accept=accept)
        return next(iter(found), None)

    def burst_at(
        self, *, concept_id: int, rung: int, exclude: set[str], accept: DrillCheck | None = None
    ) -> list[ForgeItem]:
        """Every unused judgement a burst («rafale») could take, mixed (see :func:`burst_selection`)."""

        found = self.candidates(
            concept_id=concept_id, rung=rung, exclude=exclude, drill=drills.DRILL_RAFALE, accept=accept
        )
        return list(found)

    def item_for(
        self,
        *,
        concept_id: int,
        rung: int,
        exclude: set[str],
        drill: str | None = None,
        accept: DrillCheck | None = None,
    ) -> ForgeItem | None:
        if not self.payloads.get(int(concept_id)):
            return None
        if drill == drills.DRILL_MINE:
            return None  # a learner's own sentences come from their saved mistakes (BankItemProvider)
        if drill == drills.DRILL_RAFALE:
            burst = burst_selection(self.burst_at(concept_id=concept_id, rung=rung, exclude=exclude, accept=accept))
            return burst_item(burst)
        if drill is not None:
            return self.item_at(concept_id=concept_id, rung=rung, exclude=exclude, drill=drill, accept=accept)
        for candidate_rung in _rung_search_order(rung):
            item = self.item_at(concept_id=concept_id, rung=candidate_rung, exclude=exclude)
            if item is not None:
                return item
        return None


def _judgement_says_correct(item: ForgeItem) -> bool:
    from app.services.answer_acceptance import fold_typography

    label = (item.payload or {}).get("correct_label") or (item.payload or {}).get("correct_answer")
    return fold_typography(label) == fold_typography("Correct")


def burst_selection(found: list[ForgeItem], size: int = drills.RAFALE_SIZE) -> list[ForgeItem]:
    """``size`` judgements for a burst, both answers among them when the set has both.

    Right and wrong sentences alternate (so a burst is never four of a kind
    when it need not be), then a stable hash orders them, so the pattern is not
    predictable either.
    """

    right = [item for item in found if _judgement_says_correct(item)]
    wrong = [item for item in found if not _judgement_says_correct(item)]
    picked: list[ForgeItem] = []
    while len(picked) < size and (right or wrong):
        for pool in (wrong, right):
            if pool and len(picked) < size:
                picked.append(pool.pop(0))
    return sorted(picked, key=lambda item: hashlib.sha256(item.fingerprint.encode()).hexdigest())


def burst_item(picked: list[ForgeItem], size: int = drills.RAFALE_SIZE) -> ForgeItem | None:
    """The burst as one :class:`ForgeItem`: its lead, with the others as its group."""

    if len(picked) < size:
        return None
    lead, *rest = picked[:size]
    return replace(
        lead,
        drill=drills.DRILL_RAFALE,
        group=tuple(replace(member, drill=drills.DRILL_RAFALE) for member in rest),
    )


#: Session-owned copies of a shared exercise set (copy-on-write for a top-up).
FORGE_SESSION_SET_SOURCE = "forge_session"


def _sentence_fingerprints(payload: dict[str, Any]) -> set[str]:
    """Every exercise sentence a concept's set already holds (bank fingerprints)."""

    from app.services.item_bank import fingerprint as bank_fingerprint

    found: set[str] = set(((payload.get("forge") or {}).get("fingerprints") or []) if isinstance(payload.get("forge"), dict) else [])
    containers: list[list[dict[str, Any]]] = []
    for pools in RUNG_POOLS.values():
        for round_name, mode in pools:
            containers.append(_payload_items(payload, round_name, mode))
    containers.append(_payload_items(payload, "speak", "speak"))
    for items in containers:
        for item in items:
            if item.get("bank_fingerprint"):
                found.add(str(item["bank_fingerprint"]))
            for key in ("expected_answer", "example_answer"):
                if item.get(key):
                    found.add(bank_fingerprint(str(item[key])))
            if item.get("correct_answer") and len(str(item["correct_answer"]).split()) > 2:
                found.add(bank_fingerprint(str(item["correct_answer"])))
    return found


def _held_item_ids(payload: dict[str, Any]) -> set[str]:
    """The id of every item a concept's set already holds, in any round."""

    containers = [_payload_items(payload, round_name, mode) for pools in RUNG_POOLS.values() for round_name, mode in pools]
    containers.append(_payload_items(payload, "speak", "speak"))
    return {str(item["id"]) for items in containers for item in items if item.get("id")}


class BankItemProvider:
    """The forge's :class:`ItemProvider`: the session's set, topped up from the bank.

    A rule that needs another item at a rung when every item of that rung in
    the session's exercise set is used gets a fresh one from WP-S2's item bank
    (:mod:`app.services.item_bank`), generated in-process:

    * never a sentence the learner saw in the last seven days
      (``atelier_served_items``), never one already in this séance's set, never
      the rule card's own example; the new sentence is recorded as served;
    * the item is **appended to the concept's exercise set of this session**
      (``payload["forge"]["appended"]``), so the ordinary submit path finds it
      by its exercise id and grades it against its key. A set shared with other
      sessions (the curated fallback, a shared LLM set) is copied first
      (copy-on-write), the copy is seated on this session only.

    A concept without templates, or a rung the bank cannot pose, falls back to
    :class:`PayloadItemProvider` (the neighbouring rungs, then retirement).

    Asked for a drill (``supports_drills``), it answers only with an item of
    exactly the slot's rung that the drill can pose — from the set, else one
    bank top-up built for that drill — so the séance can try the next drill
    the recommender ranks. A burst takes four judgements (the set's, then the
    bank's in one write); «mine» is one of the learner's own saved mistakes of
    the rule, seated in the set as a repair (:meth:`mine_item`).
    """

    supports_drills = True

    #: Candidates tried per top-up before the rung gives up.
    MAX_CANDIDATES = 40
    #: Saved mistakes of one rule read for «Ta phrase».
    MINE_MAX_ERRORS = 12
    MINE_WINDOW_DAYS = 60

    def __init__(
        self,
        db: Session,
        *,
        user: User,
        session: AtelierSession,
        sets: dict[int, Any],
        concepts: dict[int, GrammarConcept],
    ) -> None:
        self.db = db
        self.user = user
        self.session = session
        self.sets = sets
        self.concepts = concepts
        self.payloads = PayloadItemProvider({cid: dict(item.payload or {}) for cid, item in sets.items()})
        self.payloads.keep = self._fits_story
        self._story: frozenset[str] | None = None
        self._story_state: dict[str, Any] | None = None
        self._story_state_read = False
        self._mine: dict[int, list[dict[str, Any]]] = {}

    @property
    def story(self) -> frozenset[str]:
        """WP-S5: what the learner's story has lately been about (read once)."""

        if self._story is None:
            from app.services.forge_story import story_focus

            self._story = story_focus(self.db, self.user)
        return self._story

    @property
    def story_state(self) -> dict[str, Any] | None:
        """#147: the thread state that says who this learner has met (read once)."""

        if not self._story_state_read:
            self._story_state = story_state_of(self.db, self.user)
            self._story_state_read = True
        return self._story_state

    def _fits_story(self, concept_id: int, item: dict[str, Any]) -> bool:
        """#147: nothing posed names someone this learner has not met.

        Read as the item will be served: a shared scene is said by this learner's coach
        first, so a scene the coach takes over is not refused for its old speaker.
        """

        from app.services import scene_record

        state = self.story_state
        if state is None or not scene_record.enabled():
            return True
        concept = self.concepts.get(int(concept_id))
        coach = coach_for_concept(concept.external_id, state=state) if concept is not None else None
        return not names_unmet(recast_scene(item, coach), state)

    @classmethod
    def for_session(cls, db: Session, *, user: User, session: AtelierSession) -> BankItemProvider:
        from app.services.atelier import AtelierExerciseGenerationError, session_exercise_set

        sets: dict[int, Any] = {}
        concept_ids = [int(item) for item in (session.selected_concept_ids or [])]
        concepts = {c.id: c for c in db.query(GrammarConcept).filter(GrammarConcept.id.in_(concept_ids or [-1])).all()}
        for concept_id in concept_ids:
            concept = concepts.get(concept_id)
            if concept is None:
                continue
            try:
                sets[concept_id] = session_exercise_set(db, user=user, session=session, concept=concept, fast_path=True)
            except AtelierExerciseGenerationError:  # pragma: no cover - fallback always exists
                continue
        return cls(db, user=user, session=session, sets=sets, concepts=concepts)

    def item_for(
        self,
        *,
        concept_id: int,
        rung: int,
        exclude: set[str],
        drill: str | None = None,
        accept: DrillCheck | None = None,
    ) -> ForgeItem | None:
        concept_id = int(concept_id)
        rung = int(core.clamp_rung(rung))
        if drill == drills.DRILL_MINE:
            return self.mine_item(concept_id=concept_id, exclude=exclude)
        if drill == drills.DRILL_RAFALE:
            return self.burst(concept_id=concept_id, rung=rung, exclude=exclude, accept=accept)
        item = self.payloads.item_at(concept_id=concept_id, rung=rung, exclude=exclude, drill=drill, accept=accept)
        if item is not None:
            return item
        topped = next(iter(self._safe_top_up(concept_id=concept_id, rung=rung, drill=drill, accept=accept)), None)
        if topped is not None and topped.fingerprint not in exclude:
            return topped
        if drill is not None:
            return None  # the séance tries the next drill
        return self.payloads.item_for(concept_id=concept_id, rung=rung, exclude=exclude)

    def _safe_top_up(
        self,
        *,
        concept_id: int,
        rung: int,
        drill: str | None = None,
        accept: DrillCheck | None = None,
        count: int = 1,
    ) -> list[ForgeItem]:
        try:
            return self.top_up_many(concept_id=concept_id, rung=rung, drill=drill, accept=accept, count=count)
        except Exception as exc:  # pragma: no cover - the bank never breaks a séance
            logger.warning("La Forge bank top-up failed", concept_id=concept_id, rung=rung, drill=drill, error=str(exc))
            self.db.rollback()
            return []

    def burst(
        self, *, concept_id: int, rung: int, exclude: set[str], accept: DrillCheck | None = None
    ) -> ForgeItem | None:
        """Four judgements in one go, or ``None`` when the rule cannot have four.

        The set's unused judgements first; the rest comes from the bank in one
        top-up (one write), right and wrong sentences in turn.
        """

        found = self.payloads.burst_at(concept_id=concept_id, rung=rung, exclude=exclude, accept=accept)
        missing = drills.RAFALE_SIZE - len(found)
        if missing > 0:
            extra = self._safe_top_up(
                concept_id=concept_id, rung=rung, drill=drills.DRILL_RAFALE, accept=accept, count=missing
            )
            known = {item.fingerprint for item in found} | set(exclude)
            found.extend(item for item in extra if item.fingerprint not in known)
        return burst_item(burst_selection(found))

    # -- «Ta phrase»: the learner's own mistakes ----------------------------------

    def mine_candidates(self, concept_id: int) -> list[dict[str, Any]]:
        """The learner's saved mistakes of this rule worth posing as a repair (read once).

        Open or repairing errors of the last weeks, due first, then the most
        repeated; never a recognise-round answer (those sentences are the
        Atelier's, not the learner's) and never a "correction" that is another
        answer altogether (:func:`forge_drills.mine_fits`).
        """

        concept_id = int(concept_id)
        if concept_id in self._mine:
            return self._mine[concept_id]
        from app.db.models.error import UserError

        now = datetime.now(UTC)
        found: list[dict[str, Any]] = []
        try:
            rows = (
                self.db.query(UserError)
                .filter(
                    UserError.user_id == self.user.id,
                    UserError.concept_id == concept_id,
                    UserError.state != "mastered",
                    UserError.updated_at >= now - timedelta(days=self.MINE_WINDOW_DAYS),
                )
                .order_by(UserError.updated_at.desc())
                .limit(self.MINE_MAX_ERRORS * 3)
                .all()
            )
        except Exception as exc:  # pragma: no cover - a read never blocks a séance
            logger.warning("La Forge could not read the learner's mistakes", error=str(exc))
            rows = []
        # Round 3: «Ta phrase» never replays a half-finished edit as the learner's line.
        from app.services.fault_quality import drillable_errors

        rows = drillable_errors(self.db, rows)
        far = now + timedelta(days=3650)

        def urgency(row: Any) -> tuple[datetime, int]:
            due = _aware(row.next_review_date) or far
            return due, -int(row.occurrences or 1)

        seen: set[str] = set()
        origins: set[str] = set()
        for row in sorted(rows, key=urgency):
            source_payload = ((row.error_metadata or {}).get("source_payload") or {}) if isinstance(
                row.error_metadata, dict
            ) else {}
            if str(row.source_type or "") == "atelier" and str(source_payload.get("round") or "") == "recognize":
                continue
            if not _mine_on_schedule(row, now):
                continue
            origin = str(row.source_attempt_id or row.message_id or "")
            if origin and origin in origins:
                # Walk 14: two mistakes of one line are one «Ta phrase», not the same
                # sentence twice (the line already shows the other one repaired).
                continue
            source, expected = _mine_sentence(self.db, row)
            if not drills.mine_fits(source, expected):
                continue
            key = drills.fold_key(source)
            if key in seen:
                continue
            seen.add(key)
            if origin:
                origins.add(origin)
            found.append({"error_id": str(row.id), "source": source, "expected": expected})
            if len(found) >= self.MINE_MAX_ERRORS:
                break
        self._mine[concept_id] = found
        return found

    def has_mine(self, *, concept_id: int, exclude: set[str]) -> bool:
        return any(
            _mine_fingerprint(concept_id, candidate["error_id"]) not in exclude
            for candidate in self.mine_candidates(concept_id)
        )

    def mine_item(self, *, concept_id: int, exclude: set[str]) -> ForgeItem | None:
        """The learner's own sentence, seated in the set as a repair («Ta phrase»)."""

        concept = self.concepts.get(int(concept_id))
        if concept is None or self.sets.get(int(concept_id)) is None:
            return None
        for candidate in self.mine_candidates(concept_id):
            item_id = _mine_item_id(candidate["error_id"])
            fingerprint = _mine_fingerprint(concept_id, candidate["error_id"])
            if fingerprint in exclude:
                continue
            payload = self.payloads.payloads.get(int(concept_id)) or {}
            items = _payload_items(payload, "transform", "rewrite")
            index = next((i for i, item in enumerate(items) if str(item.get("id")) == item_id), None)
            if index is None:
                built = mine_payload_item(
                    item_id=item_id,
                    error_id=candidate["error_id"],
                    source=candidate["source"],
                    expected=candidate["expected"],
                    lesson_external_id=concept.external_id,
                )
                index = self._seat(concept, round_name="transform", mode="rewrite", built=built, rung=int(Rung.TRANSFORM))
                item = built
            else:
                item = items[index]
            return ForgeItem(
                concept_id=int(concept_id),
                rung=int(Rung.TRANSFORM),
                round="transform",
                mode="rewrite",
                item_id=item_id,
                item_index=index,
                fingerprint=fingerprint,
                payload=item,
                answer_key=item.get("expected_answer"),
                drill=drills.DRILL_MINE,
            )
        return None

    # -- the top-up ---------------------------------------------------------------

    def _build(
        self,
        rung: int,
        candidate: Any,
        *,
        concept: GrammarConcept,
        requirement: dict[str, Any],
        index: int,
        drill: str | None = None,
    ):
        from app.services import item_bank

        lesson = concept.external_id
        round_name, mode = drills.DRILL_POOL[drill] if drill else RUNG_POOLS[Rung(core.clamp_rung(rung))][0]
        if mode == "fill":
            return item_bank.fill_item(candidate, lesson_external_id=lesson)
        if mode == "classify":
            if drill == drills.DRILL_RAFALE:
                # A burst is judgements only, right and wrong sentences in turn.
                return item_bank.classify_item(candidate, show_correct=index % 2 == 0, lesson_external_id=lesson)
            return item_bank.pair_item(candidate, lesson_external_id=lesson) or item_bank.classify_item(
                candidate, show_correct=index % 2 == 0, lesson_external_id=lesson
            )
        if mode == "word_bank":
            return item_bank.word_bank_item(candidate, lesson_external_id=lesson)
        if round_name == "transform":
            return item_bank.transform_item(candidate)
        if round_name == "sentence":
            return item_bank.output_item(candidate, round_name="sentence", requirement=requirement)
        # WP-S5: free use is a two-line scene with the rule's coach when the item
        # carries its own question; otherwise it is the plain task, with no line (#176).
        return item_bank.output_item(
            candidate,
            round_name="conversation",
            requirement=requirement,
            coach=coach_for_concept(concept.external_id, state=story_state_of(self.db, self.user)),
        )

    def _requirement(self, concept: GrammarConcept, payload: dict[str, Any]) -> dict[str, Any]:
        from app.services.atelier import _concept_label

        for round_name in ("sentence", "conversation", "speak"):
            for item in _payload_items(payload, round_name, round_name):
                requirements = item.get("requirements")
                if isinstance(requirements, list) and requirements and isinstance(requirements[0], dict):
                    return dict(requirements[0])
        return {"concept_id": concept.id, "external_id": concept.external_id, "label": _concept_label(concept), "target_count": 1}

    def _owned_set(self, concept: GrammarConcept, exercise_set: Any) -> Any:
        """This session's own copy of the set (copy-on-write for a shared one)."""

        from app.db.models.atelier import AtelierExerciseSet
        from app.services.atelier import (
            ATELIER_ITEM_BANK_SOURCE,
            _payload_hash,
            _store_session_exercise_set_id,
        )

        payload = dict(exercise_set.payload or {})
        forge = payload.get("forge") if isinstance(payload.get("forge"), dict) else {}
        owner = forge.get("owner_session_id")
        if owner == str(self.session.id) or (owner is None and exercise_set.source == ATELIER_ITEM_BANK_SOURCE):
            # Bank sets are built per séance (their hash carries the session).
            return exercise_set
        copy_payload = json_copy(payload)
        copy_payload["forge"] = {**dict(copy_payload.get("forge") or {}), "owner_session_id": str(self.session.id),
                                 "copied_from": str(exercise_set.id)}
        copy = AtelierExerciseSet(
            concept_id=exercise_set.concept_id,
            generator_version=exercise_set.generator_version,
            model=exercise_set.model,
            source=FORGE_SESSION_SET_SOURCE,
            content_hash=_payload_hash({"copied_from": str(exercise_set.id), "session_id": str(self.session.id)}),
            payload=copy_payload,
            validation_notes=f"La Forge: this séance's copy of set {exercise_set.id} (bank top-ups appended).",
        )
        self.db.add(copy)
        self.db.flush([copy])
        _store_session_exercise_set_id(self.session, concept, copy)
        self.db.add(self.session)
        return copy

    def top_up(
        self, *, concept_id: int, rung: int, drill: str | None = None, accept: DrillCheck | None = None
    ) -> ForgeItem | None:
        """Generate one more item of this rule at this rung and seat it in the set.

        With a ``drill``, the item is built for that drill's pool and must be
        one the drill can pose (``accept``, else :func:`forge_drills.item_fits`).
        """

        found = self.top_up_many(concept_id=concept_id, rung=rung, drill=drill, accept=accept, count=1)
        return found[0] if found else None

    def top_up_many(
        self,
        *,
        concept_id: int,
        rung: int,
        drill: str | None = None,
        accept: DrillCheck | None = None,
        count: int = 1,
    ) -> list[ForgeItem]:
        """Up to ``count`` new items of this rule at this rung, seated in one write."""

        import random

        from app.services import item_bank
        from app.services.atelier import served_fingerprints
        from app.services.grammar_units import examples as unit_examples

        concept = self.concepts.get(concept_id)
        exercise_set = self.sets.get(concept_id)
        if concept is None or exercise_set is None or drill == drills.DRILL_MINE or count < 1:
            return []
        units = item_bank.units_for_external_id(concept.external_id)
        if not units:
            return []
        payload = dict(exercise_set.payload or {})
        forge_meta = payload.get("forge") if isinstance(payload.get("forge"), dict) else {}
        appended = list(forge_meta.get("appended") or [])
        blocked = (
            served_fingerprints(self.db, self.user)
            | _sentence_fingerprints(payload)
            | item_bank._rule_card_sentences(payload, unit_examples(concept))
        )
        # #771: a build is said to nobody (``item_bank.without_vocative``), so a bank
        # sentence and its vocative twin («Tu es à la rédaction, Lila ?») are two
        # fingerprints and ONE item, with one id. Seating the twin put that id in
        # the set twice: the set then failed its own shape check, the next submit
        # rebuilt it, and the item on screen was graded as blank against sentences
        # the learner never saw.
        held = _held_item_ids(payload)
        requirement = self._requirement(concept, payload)
        bank = item_bank.default_bank()
        seed = f"{self.user.id}:{self.session.id}:{concept_id}:topup:{len(appended)}:{rung}"
        if drill:
            seed = f"{seed}:{drill}"
        check = accept or drills.item_fits
        order = units[len(appended) % len(units):] + units[: len(appended) % len(units)]
        made: list[tuple[dict[str, Any], Any]] = []
        round_name, mode = drills.DRILL_POOL[drill] if drill else RUNG_POOLS[Rung(rung)][0]
        # An item's id names its sentence said to nobody (``item_bank.without_vocative``),
        # while ``blocked`` holds the bank's own fingerprints, the name included: «Ils ont
        # faim ce soir, Lila.» passes a set that holds «…, Marin.» and is seated under the
        # same id. Two items of one id break the set's shape (``base_count`` in
        # ``_payload_validation_errors``), the séance's next read builds a new set without
        # them, and the item on screen is graded against sentences the learner never saw:
        # «You left this item blank», and its «Copy the correction» is never accepted
        # (the 30 s «Build» stalls of the browser walks, 17-18 Nov). An id the set holds
        # is taken.
        taken = {str(item.get("id")) for item in _payload_items(payload, round_name, mode) if item.get("id")}
        for unit in order:
            if len(made) >= count:
                break
            stream = bank.sample(
                unit,
                random.Random(f"{seed}:{unit}"),  # noqa: S311 - reproducible variety, not security
                exclude=blocked,
                detector=only_met(item_bank.unit_detector(unit), self.story_state),
                story=self.story,
                # #1029: the learner is the «je» / «tu» of the item, as they gave their gender.
                speaker=item_bank.speaker_of(self.user),
            )
            for tries, candidate in enumerate(stream):
                if tries >= self.MAX_CANDIDATES * count or len(made) >= count:
                    break
                if candidate.fingerprint in blocked:
                    continue
                built = self._build(
                    rung,
                    candidate,
                    concept=concept,
                    requirement=requirement,
                    index=len(appended) + len(made),
                    drill=drill,
                )
                if built is None or (drill is not None and not check(drill, built)):
                    continue
                if str(built.get("id")) in taken:
                    continue
                if not self._fits_story(concept_id, built):
                    continue
                if str(built.get("id")) in held:
                    continue
                held.add(str(built.get("id")))
                blocked = blocked | {candidate.fingerprint}
                taken.add(str(built.get("id")))
                made.append((built, candidate))
        if not made:
            return []

        indexes = self._seat_many(concept, round_name=round_name, mode=mode, rows=made, rung=int(rung))
        return [
            ForgeItem(
                concept_id=concept_id,
                rung=int(rung),
                round=round_name,
                mode=mode,
                item_id=str(built["id"]),
                item_index=index,
                fingerprint=fingerprint_for(concept_id, round_name, mode, str(built["id"])),
                payload=built,
                answer_key=built.get("expected_answer") or built.get("correct_answer") or built.get("example_answer"),
                drill=drill,
            )
            for (built, _candidate), index in zip(made, indexes, strict=True)
        ]

    def _seat(self, concept: GrammarConcept, *, round_name: str, mode: str, built: dict[str, Any], rung: int) -> int:
        """Seat one item that is not a bank sentence (a learner's own line). Commits."""

        return self._seat_many(concept, round_name=round_name, mode=mode, rows=[(built, None)], rung=rung)[0]

    def _seat_many(
        self,
        concept: GrammarConcept,
        *,
        round_name: str,
        mode: str,
        rows: list[tuple[dict[str, Any], Any]],
        rung: int,
    ) -> list[int]:
        """Append items to this session's own copy of the set; their indexes there. Commits.

        ``rows`` pairs each item with its bank item (``None`` for a learner's
        own sentence). A bank sentence is recorded as served, so it is never
        posed again within the week; a learner's own sentence is not.
        """

        from app.services.atelier import _record_served_items

        concept_id = int(concept.id)
        owned = self._owned_set(concept, self.sets[concept_id])
        new_payload = json_copy(dict(owned.payload or {}))
        container = _payload_container(new_payload, round_name, mode)
        items = container.setdefault("items", [])
        meta = dict(new_payload.get("forge") or {})
        meta.setdefault("owner_session_id", str(self.session.id))
        appended = list(meta.get("appended") or [])
        fingerprints = list(meta.get("fingerprints") or [])
        indexes: list[int] = []
        served: dict[str, list[str]] = {}
        for built, bank_item in rows:
            items.append(built)
            indexes.append(len(items) - 1)
            entry: dict[str, Any] = {"id": built["id"], "round": round_name, "mode": mode, "rung": int(rung)}
            if bank_item is not None:
                entry["fingerprint"] = bank_item.fingerprint
                fingerprints.append(bank_item.fingerprint)
                served.setdefault(str(bank_item.unit), []).append(bank_item.fingerprint)
            if built.get("personal"):
                entry["personal"] = True
            appended.append(entry)
        meta["appended"] = appended
        meta["fingerprints"] = fingerprints
        new_payload["forge"] = meta
        owned.payload = new_payload
        flag_modified(owned, "payload")
        self.db.add(owned)
        for unit, unit_fingerprints in served.items():
            _record_served_items(self.db, user=self.user, session=self.session, fingerprints=unit_fingerprints, unit=unit)
        self.db.commit()
        self.sets[concept_id] = owned
        self.payloads.payloads[concept_id] = dict(new_payload)
        return indexes


def json_copy(value: Any) -> Any:
    import json

    return json.loads(json.dumps(value))


def _payload_container(payload: dict[str, Any], round_name: str, mode: str) -> dict[str, Any]:
    """The dict whose ``items`` hold this round/mode's items (created if missing)."""

    if round_name == "recognize":
        recognize = payload.setdefault("recognize", {})
        return recognize.setdefault(mode, {"items": []})
    if round_name == "transform":
        return payload.setdefault("transform", {"items": []})
    ladder = payload.setdefault("output_ladder", {})
    return ladder.setdefault(round_name, {"items": []})


# ---------------------------------------------------------------------------
# «Ta phrase»: a saved mistake as a repair
# ---------------------------------------------------------------------------


#: Walk 14: a saved mistake reviewed this recently is not posed again the same day.
MINE_REST = timedelta(hours=12)


def _mine_on_schedule(row: Any, now: datetime) -> bool:
    """May this saved mistake be posed now? (walk 14, A1 days 11–14 and B1 days 8–11)

    Not when it was reviewed in the last hours (the warm-up or an earlier séance today
    already asked it), and not when the learner got it right last time and its own
    «next review» date is still ahead: the end card promised that date.
    """

    last = _aware(getattr(row, "last_review_date", None))
    if last is not None and now - last < MINE_REST:
        return False
    due = _aware(getattr(row, "next_review_date", None))
    right_last = _aware(getattr(row, "last_correct_date", None))
    if due is not None and due > now and last is not None and right_last is not None and right_last >= last:
        return False
    return True


def _mine_item_id(error_id: Any) -> str:
    return f"mine-{str(error_id).replace('-', '')[:12]}"


def _mine_fingerprint(concept_id: int, error_id: Any) -> str:
    return fingerprint_for(int(concept_id), "transform", "rewrite", _mine_item_id(error_id))


_SENTENCE_END = re.compile(r"(?<=[.!?…])\s+")


def _answer_text(answer_payload: Any) -> str:
    """The learner's own words in an attempt: a free text, else the first typed answer."""

    if not isinstance(answer_payload, dict):
        return ""
    text = answer_payload.get("text")
    if isinstance(text, str) and text.strip():
        return text.strip()
    answers = answer_payload.get("answers")
    if isinstance(answers, dict):
        for value in answers.values():
            if isinstance(value, str) and value.strip():
                return value.strip()
    return ""


def _mine_sentence(db: Session, error: Any) -> tuple[str, str]:
    """``(the learner's line, the line corrected)`` for one saved mistake.

    The error keeps the span («j'ai allé» → «je suis allé»); when the answer it
    came from is at hand (an Atelier attempt, a conversation message) and holds
    the span, the whole sentence around it is used, so the learner meets their
    own line again — not a fragment.
    """

    learner = re.sub(r"\s+", " ", str(error.original_text or "")).strip()
    corrected = re.sub(r"\s+", " ", str(error.correction or "")).strip()
    if not learner or not corrected:
        return learner, corrected
    context = ""
    try:
        if getattr(error, "source_attempt_id", None):
            attempt = db.get(AtelierAttempt, error.source_attempt_id)
            context = _answer_text(attempt.answer_payload) if attempt is not None else ""
        elif getattr(error, "message_id", None):
            from app.db.models.session import ConversationMessage

            message = db.get(ConversationMessage, error.message_id)
            context = str(getattr(message, "content", "") or "") if message is not None else ""
    except Exception:  # pragma: no cover - a context is a nicety
        context = ""
    context = re.sub(r"\s+", " ", context).strip()
    if not context:
        return learner, corrected
    pattern = re.compile(rf"(?<![\w']){re.escape(learner)}(?![\w'])", re.IGNORECASE)
    for sentence in _SENTENCE_END.split(context):
        match = pattern.search(sentence)
        if match is None:
            continue
        head, tail = sentence[: match.start()], sentence[match.end():]
        # Walk 14 (A1 days 11–14): «Lila a un valise dans le chambre.» held two saved
        # mistakes. Posed for «le chambre», the key kept «un valise», so fixing both was
        # refused, the wrong key was taught, and the item failed back into the queue every
        # day. The line's other saved mistakes are repaired in the line *and* the key: the
        # learner meets their own line with this one slip, and the key is right French.
        for wrong, right in _sibling_fixes(db, error):
            head, tail = _repair_once(head, wrong, right), _repair_once(tail, wrong, right)
        # #1105 (live walk 27 Nov): «Ta chambre est très grand et tes murs sont blanc»
        # was saved with one mistake, «blanc» (the correction missed «grand»), and the key
        # «… très grand et tes murs sont blancs …» refused the right fix. The key is read
        # by the rule pass too: what it still finds around the slip is a sibling mistake.
        head, tail = _rules_repair_around(head, corrected, tail)
        line = (head + str(match.group(0)) + tail).strip()
        fixed = (head + corrected + tail).strip()
        if drills.mine_fits(line, fixed):
            return line, fixed
        break
    return learner, corrected


def _rules_repair_around(head: str, corrected: str, tail: str) -> tuple[str, str]:
    """#1105: ``head`` and ``tail`` with what the model-free rule pass finds in the key
    line (``head + corrected + tail``) repaired, the slip's own stretch left alone.

    A «Ta phrase» key is the learner's line with one saved slip fixed; the rest of the
    line was trusted as right French. Whatever the rules still find around the slip is
    repaired in the line *and* the key, as another saved mistake of the line is."""

    from app.services.correction_contract import deterministic_edits

    key = head + corrected + tail
    try:
        edits = deterministic_edits(key)
    except Exception:  # noqa: BLE001 - the rules are a check, never a crash
        return head, tail
    start, end = len(head), len(head) + len(corrected)
    for edit in sorted(edits, key=lambda e: e.start, reverse=True):
        if edit.end <= start:
            head = head[: edit.start] + edit.replacement + head[edit.end :]
        elif edit.start >= end:
            at = edit.start - end
            tail = tail[:at] + edit.replacement + tail[at + edit.end - edit.start :]
    return head, tail


def _repair_once(text: str, wrong: str, right: str) -> str:
    pattern = re.compile(rf"(?<![\w']){re.escape(wrong)}(?![\w'])", re.IGNORECASE)
    return pattern.sub(lambda _m: right, text, count=1)


def _sibling_fixes(db: Session, error: Any) -> list[tuple[str, str]]:
    """The other saved mistakes of the same answer (``(wrong, right)``), the learner's own only."""

    from app.db.models.error import UserError
    from app.services.fault_quality import learner_own_fault

    attempt_id = getattr(error, "source_attempt_id", None)
    message_id = getattr(error, "message_id", None)
    if attempt_id is None and message_id is None:
        return []
    try:
        query = db.query(UserError).filter(UserError.user_id == error.user_id, UserError.id != error.id)
        query = query.filter(
            UserError.source_attempt_id == attempt_id if attempt_id is not None else UserError.message_id == message_id
        )
        rows = query.all()
    except Exception:  # pragma: no cover - a context is a nicety
        return []
    out: list[tuple[str, str]] = []
    for row in rows:
        wrong = re.sub(r"\s+", " ", str(row.original_text or "")).strip()
        right = re.sub(r"\s+", " ", str(row.correction or "")).strip()
        if wrong and right and wrong != right and learner_own_fault(wrong=wrong, correct=right):
            out.append((wrong, right))
    return out


#: The goal of «Ta phrase», in the three chrome languages: its instruction.
MINE_GOAL_L10N: dict[str, str] = MINE_INSTRUCTION_L10N


def mine_payload_item(
    *, item_id: str, error_id: Any, source: str, expected: str, lesson_external_id: str | None
) -> dict[str, Any]:
    """A saved mistake as a repair item: graded by the transform key like any other."""

    from app.services.item_bank import fingerprint as bank_fingerprint

    item: dict[str, Any] = {
        "id": item_id,
        "type": "rewrite",
        "instruction": MINE_GOAL_L10N["en"],
        "instruction_key": "forge.mine",
        "source": source,
        "source_fr": source,
        "expected_answer": expected,
        "accepted_answers": [expected],
        "goal_native": MINE_GOAL_L10N["en"],
        "goal_l10n": dict(MINE_GOAL_L10N),
        "personal": True,
        "error_id": str(error_id),
        "bank_fingerprint": bank_fingerprint(expected),
    }
    window = drills.spot_window(source, expected)
    if window is not None:
        item["wrong_span"] = " ".join(drills.fold_key(source).split()[window[0]:window[1]])
        if window[1] - window[0] > 1:
            item["fix_words"] = window[1] - window[0]
    if lesson_external_id:
        item["lesson_external_id"] = lesson_external_id
    return item


# ---------------------------------------------------------------------------
# Composer — WP-S4's picker replaces the default adapter
# ---------------------------------------------------------------------------


@dataclass(frozen=True, slots=True)
class PickedUnit:
    concept_id: int
    role: str  # Role.TODAY | Role.DUE | Role.CONTRAST


class Composer(Protocol):
    def pick(self, user: User, *, now: datetime) -> list[PickedUnit]:
        """The séance's rules and why each is there."""


def _aware(value: datetime | None) -> datetime | None:
    if value is None:
        return None
    return value if value.tzinfo else value.replace(tzinfo=UTC)


#: The keys of WP-S4's plan payload (``ForgePlan.as_payload()`` + the start's
#: ``origin`` / ``journey_step_id``). They share ``quote_payload["forge"]`` with
#: the engine's state (:meth:`ForgeState.to_dict`) — one source of truth for the
#: séance's rules; no key of one names a key of the other.
PLAN_KEYS = (
    "units",
    "budget_seconds",
    "reason",
    "rhythm",
    "new_concept_id",
    "origin",
    "journey_step_id",
    "review_share",
)


def _plan_payload_of(session: AtelierSession) -> dict[str, Any]:
    quote = session.quote_payload if isinstance(session.quote_payload, dict) else {}
    raw = quote.get(FORGE_KEY) if isinstance(quote, dict) else None
    if not isinstance(raw, dict):
        return {}
    return {key: raw[key] for key in PLAN_KEYS if key in raw}


class ForgePlanComposer:
    """The :class:`Composer`: WP-S4's one picker (:func:`forge_picker.forge_plan`).

    A séance started through ``POST /atelier/sessions`` already carries the
    plan the start seated (``quote_payload["forge"]``); the composer reads it
    back so the start and the engine can never disagree. A session without one
    (a pregenerated «prepared» row, a service caller) gets a fresh plan, which
    is then stored on the session by :meth:`ForgeService.attach`.
    """

    def __init__(
        self,
        db: Session,
        *,
        plan: dict[str, Any] | None = None,
        preferred_concept_id: int | None = None,
        budget_seconds: int | None = None,
        origin: str | None = None,
    ) -> None:
        self.db = db
        self.plan = dict(plan) if isinstance(plan, dict) and plan.get("units") is not None else None
        self.preferred_concept_id = preferred_concept_id
        self.budget_seconds = budget_seconds
        #: #169: the step that opened the séance («Forge today's rule» keeps to today's rule).
        self.origin = origin

    def pick(self, user: User, *, now: datetime) -> list[PickedUnit]:
        if self.plan is None:
            from app.services.forge_picker import forge_plan

            fresh = forge_plan(
                self.db,
                user,
                now,
                preferred_concept_id=self.preferred_concept_id,
                budget_seconds=self.budget_seconds,
                origin=self.origin,
            )
            self.plan = fresh.as_payload()
        units: list[PickedUnit] = []
        for unit in self.plan.get("units") or []:
            if not isinstance(unit, dict) or unit.get("concept_id") is None:
                continue
            role = str(unit.get("role") or Role.DUE.value)
            if role not in {Role.TODAY.value, Role.DUE.value, Role.CONTRAST.value}:
                role = Role.DUE.value
            units.append(PickedUnit(int(unit["concept_id"]), role))
        return units

    @property
    def budget(self) -> int | None:
        value = (self.plan or {}).get("budget_seconds")
        return int(value) if isinstance(value, (int, float)) and value > 0 else None


def initial_rung(progress: UserGrammarProgress | None) -> int:
    """A rule's rung before the forge first saw it, from its memory."""

    if progress is None:
        return int(Rung.RECOGNISE)
    if progress.forge_rung is not None:
        return core.clamp_rung(progress.forge_rung)
    stability = float(progress.stability or 0.0)
    if int(progress.reps or 0) <= 0 or stability < 1:
        return int(Rung.RECOGNISE)
    if stability < 3:
        return int(Rung.DISCRIMINATE)
    if stability < 7:
        return int(Rung.BUILD)
    if stability < 15:
        return int(Rung.TRANSFORM)
    return int(Rung.PRODUCE)


def forge_units(db: Session, user: User, picked: Iterable[PickedUnit], *, now: datetime) -> list[ForgeUnit]:
    """Picked rules → the engine's units: rung, novelty, the «Tenue» need."""

    from app.services.concept_life import HELD_SPACED_AFTER_DAYS, is_held

    picked = list(picked)
    rows = {
        row.concept_id: row
        for row in db.query(UserGrammarProgress)
        .filter(
            UserGrammarProgress.user_id == user.id,
            UserGrammarProgress.concept_id.in_([unit.concept_id for unit in picked] or [-1]),
        )
        .all()
    }
    now = _aware(now) or datetime.now(UTC)
    units: list[ForgeUnit] = []
    for unit in picked:
        progress = rows.get(unit.concept_id)
        rung = initial_rung(progress)
        is_new = progress is None or (int(progress.reps or 0) <= 0 and progress.introduced_at is None)
        introduced = _aware(progress.introduced_at) if progress is not None else None
        needs_spaced = bool(
            progress is not None
            and not is_held(progress)
            and introduced is not None
            and now - introduced >= timedelta(days=HELD_SPACED_AFTER_DAYS)
            and progress.spaced_success_at is None
        )
        # #402: the rule's level is the stored one, the level the learner ended the
        # last séance on. How its first item is posed (a warm-up step after the
        # spacing, minimal pairs first) is the unit's ``warmup``, never a lower level:
        # lowering the level here made «Level 5» on the end sheet open as «Level 4».
        warmup: int | None = None
        if unit.role == Role.DUE.value:
            warmup = max(0, rung - 1)
        elif unit.role == Role.CONTRAST.value:
            warmup = min(rung, int(Rung.DISCRIMINATE))
        units.append(
            ForgeUnit(unit.concept_id, unit.role, rung, is_new=is_new, needs_spaced=needs_spaced, warmup=warmup)
        )
    return units


# ---------------------------------------------------------------------------
# The service
# ---------------------------------------------------------------------------


def forge_state_of(session: AtelierSession) -> ForgeState | None:
    quote = session.quote_payload if isinstance(session.quote_payload, dict) else {}
    raw = quote.get(FORGE_KEY) if isinstance(quote, dict) else None
    return ForgeState.from_dict(raw) if isinstance(raw, dict) and raw.get("tracks") is not None else None


def is_forge_session(session: AtelierSession) -> bool:
    return forge_state_of(session) is not None


def _store_state(session: AtelierSession, state: ForgeState, *, plan: dict[str, Any] | None = None) -> None:
    """Write the engine's state next to the picker's plan (never over it)."""

    quote = dict(session.quote_payload or {})
    merged = {**_plan_payload_of(session), **(plan or {})}
    quote[FORGE_KEY] = {**merged, **state.to_dict()}
    session.quote_payload = quote
    flag_modified(session, "quote_payload")


def seconds_per_item(db: Session, user: User) -> float:
    from app.services.atelier import measured_seconds_per_drill

    try:
        measured = measured_seconds_per_drill(db, user)
    except Exception:  # pragma: no cover - a read never blocks a séance
        measured = None
    return float(measured or core.DEFAULT_SECONDS_PER_ITEM)


def seance_max_items(user: User) -> int:
    """P6: a learner on a stored pace gets at most :data:`core.PACE_MAX_SEANCE_ITEMS` items."""

    from app.services.daily_session import stored_pace

    return core.PACE_MAX_SEANCE_ITEMS if stored_pace(user) is not None else core.MAX_SEANCE_ITEMS


def day_rhythm_max_items(user: User) -> int:
    """The most items the day's grammar step deals this learner: the pace's cap, and
    on Léger and Régulier the rhythm's (:data:`core.DAY_SEANCE_ITEMS_BY_RHYTHM`).
    A séance the learner opens from La Forge itself keeps :func:`seance_max_items`."""

    from app.services.journey_rhythm import rhythm_of

    cap = seance_max_items(user)
    by_rhythm = core.DAY_SEANCE_ITEMS_BY_RHYTHM.get(rhythm_of(user))
    return cap if by_rhythm is None else min(cap, by_rhythm)


def day_seance_max_items(db: Session, user: User, concept_id: int | None) -> int:
    """R2: the day's séance on ``concept_id`` — a short review when the rule is learned.

    A rule the learner holds (its épreuve passed) or has at rest comes back as the
    day's rule only when nothing else qualifies or its review is due: then at most
    :data:`forge_picker.SHORT_REVIEW_ITEMS` items. Home's quote reads the same number.
    """

    from app.services.forge_picker import SHORT_REVIEW_ITEMS, short_review_anchor

    cap = day_rhythm_max_items(user)
    if short_review_anchor(db, user, concept_id):
        return min(cap, SHORT_REVIEW_ITEMS)
    return cap


def seance_budget_seconds(user: User) -> int:
    from app.services.journey_rhythm import rhythm_of

    rhythm = str(getattr(rhythm_of(user), "value", rhythm_of(user)))
    return core.SEANCE_SECONDS_BY_RHYTHM.get(rhythm, core.SEANCE_SECONDS_BY_RHYTHM["regulier"])


_FORGE_ROLE_TO_LEGACY = {Role.TODAY.value: "new", Role.DUE.value: "fragile", Role.CONTRAST.value: "contrast"}


class ForgeService:
    def __init__(self, db: Session, *, item_provider: ItemProvider | None = None) -> None:
        self.db = db
        self._item_provider = item_provider

    # -- composing ------------------------------------------------------------

    def attach(
        self,
        *,
        user: User,
        session: AtelierSession,
        composer: Composer | None = None,
        now: datetime | None = None,
        keep_concepts: bool = False,
    ) -> ForgeState:
        """Compose a séance onto a fresh session (no attempts yet).

        The rules come from WP-S4's one picker: the plan the start stored in
        ``quote_payload["forge"]`` (or a fresh one); its ``budget_seconds`` is
        the séance's length (the fold's share of the day, or the rhythm's).
        """

        now = now or datetime.now(UTC)
        quote = session.quote_payload if isinstance(session.quote_payload, dict) else {}
        plan = _plan_payload_of(session)
        if composer is None:
            budget_hint = plan.get("budget_seconds")
            composer = ForgePlanComposer(
                self.db,
                plan=plan or None,
                preferred_concept_id=quote.get("forge_today_concept_id"),
                budget_seconds=int(budget_hint) if isinstance(budget_hint, (int, float)) and budget_hint > 0 else None,
                origin=plan.get("origin"),
            )
        picked = composer.pick(user, now=now)
        if isinstance(composer, ForgePlanComposer) and composer.plan is not None:
            plan = {**composer.plan, **{key: value for key, value in plan.items() if key in {"origin", "journey_step_id"}}}
        if keep_concepts:
            wanted = [int(cid) for cid in (session.selected_concept_ids or [])]
            by_id = {unit.concept_id: unit for unit in picked}
            picked = [by_id.get(cid) or PickedUnit(cid, Role.TODAY.value if i == 0 else Role.DUE.value)
                      for i, cid in enumerate(wanted)]
            # The plan on the session names what was seated: the learner's list.
            plan = {
                **plan,
                "units": [{"concept_id": unit.concept_id, "role": unit.role, "reason": "chosen"} for unit in picked],
                "reason": "chosen",
            }
        units = forge_units(self.db, user, picked, now=now)
        if keep_concepts:
            # The learner chose these rules: keep every one of them.
            units = [
                ForgeUnit(u.concept_id, u.role, u.rung, is_new=False, needs_spaced=u.needs_spaced, warmup=u.warmup)
                for u in units
            ]
        budget = plan.get("budget_seconds") if isinstance(plan.get("budget_seconds"), (int, float)) else None
        max_items = seance_max_items(user)
        from app.services.forge_picker import DAY_ORIGINS

        if not keep_concepts and plan.get("origin") in DAY_ORIGINS and units:
            # R2: the day's grammar step on a learned rule is a short review.
            max_items = day_seance_max_items(self.db, user, units[0].concept_id)
        length = core.seance_length(
            budget or seance_budget_seconds(user), seconds_per_item(self.db, user), max_items=max_items
        )
        share = plan.get("review_share")
        state = ForgeState.seance(
            units,
            length=length,
            # #169: the day's step caps the review items (``forge_picker.DAY_REVIEW_SHARE``).
            review_share=float(share) if isinstance(share, (int, float)) and not keep_concepts else None,
        )
        concept_ids = [track.concept_id for track in state.tracks]
        if concept_ids:
            session.selected_concept_ids = concept_ids
            quote = dict(session.quote_payload or {})
            quote["concept_roles"] = {
                str(track.concept_id): _FORGE_ROLE_TO_LEGACY.get(track.role, "fragile") for track in state.tracks
            }
            session.quote_payload = quote
            plan = {**plan, "stages_at_start": self._stages_of(user, concept_ids)}
        _store_state(session, state, plan=plan)
        self.db.add(session)
        return state

    def _stages_of(self, user: User, concept_ids: list[int]) -> dict[str, str]:
        """WP-S6: each rule's life stage when the séance starts, so the recap can
        say what changed today (introduced → practising → held)."""

        from app.services.concept_life import concept_stage

        rows = {
            progress.concept_id: progress
            for progress in self.db.query(UserGrammarProgress)
            .filter(UserGrammarProgress.user_id == user.id, UserGrammarProgress.concept_id.in_(concept_ids or [-1]))
            .all()
        }
        return {str(cid): concept_stage(rows.get(cid)) for cid in concept_ids}

    def ensure_attached(self, *, user: User, session: AtelierSession) -> ForgeState | None:
        """A fresh in-progress séance gets the forge (flag on); others keep theirs."""

        from app.config import settings

        state = forge_state_of(session)
        if state is not None:
            return state
        if not settings.ATELIER_FORGE_ENABLED or session.status not in {"in_progress", "prepared"}:
            return None
        has_attempt = (
            self.db.query(AtelierAttempt.id).filter(AtelierAttempt.atelier_session_id == session.id).first()
            is not None
        )
        if has_attempt:
            return None  # a legacy séance already under way finishes as it began
        quote = session.quote_payload if isinstance(session.quote_payload, dict) else {}
        state = self.attach(user=user, session=session, keep_concepts=bool(quote.get("forge_keep_concepts")))
        self.db.commit()
        self.db.refresh(session)
        return state

    def start_test_out(
        self,
        *,
        user: User,
        concept_id: int,
        now: datetime | None = None,
        short: bool = False,
        source: str | None = None,
    ) -> AtelierSession:
        """«Épreuve de la règle»: five mixed items, any rule, from day one.

        SPEED-3: ``short`` is the journey's three-item check (the Règle step's
        «Je connais déjà — vérifier»); ``source`` names the surface that
        started it (``journey`` · ``cahier`` · ``forge``) for the pilot events.
        """

        concept = self.db.get(GrammarConcept, int(concept_id))
        if concept is None or not concept.active:
            raise LookupError("concept not available")
        state = ForgeState.test_out(concept.id, short=short)
        quote: dict[str, Any] = {"concept_roles": {str(concept.id): "fragile"}, "forge_mode": core.MODE_TEST_OUT}
        if source:
            quote["test_out_source"] = str(source)
        session = AtelierSession(
            user_id=user.id,
            selected_concept_ids=[concept.id],
            quote_payload=quote,
            status=TEST_OUT_STATUS,
            recap_payload={},
        )
        _store_state(session, state)
        self.db.add(session)
        from app.services.pilot_events import PilotEventService

        PilotEventService(self.db).record(
            "forge_test_out_started",
            user_id=user.id,
            entity_type="grammar_concept",
            entity_id=concept.id,
            payload={
                "concept_id": concept.id,
                "external_id": concept.external_id,
                "length": state.length,
                "source": source,
            },
        )
        self.db.commit()
        self.db.refresh(session)
        return session

    # -- serving --------------------------------------------------------------

    def coach_for(self, concept_id: int, user: User | None = None) -> dict[str, Any] | None:
        """WP-S5: the rule's coach (cached per service). With the ``user`` (#147): only
        someone this learner has met, in the register their story has."""

        cache = self.__dict__.setdefault("_coaches", {})
        key = (concept_id, str(getattr(user, "id", "")))
        if key not in cache:
            concept = self.db.get(GrammarConcept, int(concept_id))
            cache[key] = (
                coach_for_concept(concept.external_id, state=story_state_of(self.db, user))
                if concept is not None
                else None
            )
        return cache[key]

    def provider(self, *, user: User, session: AtelierSession) -> ItemProvider:
        return self._item_provider or BankItemProvider.for_session(self.db, user=user, session=session)

    def signal_for(self, user: User) -> drills.LearnerSignal:
        """What kinds of mistakes this learner makes lately (read once per service)."""

        cache = self.__dict__.setdefault("_signals", {})
        key = str(getattr(user, "id", ""))
        if key not in cache:
            cache[key] = drills.learner_signal(self.db, user)
        return cache[key]

    def _acceptor(self, user: User) -> DrillCheck:
        """``accept(drill, item)`` for this learner: a typed form needs its meaning on screen.

        Without the options to pick from, «Tape la forme» is fair only when the
        learner reads what the sentence means (which verb, which person) in
        their own language; an item that shows no meaning is posed otherwise.
        """

        def accept(drill: str | None, item: dict[str, Any]) -> bool:
            if not drills.item_fits(drill, item):
                return False
            if drill == drills.DRILL_TYPED:
                return _meaning_on_screen(_public_item(dict(item), user))
            return True

        return accept

    def _item_for_slot(
        self,
        provider: ItemProvider,
        *,
        user: User,
        session: AtelierSession,
        state: ForgeState,
        slot: core.Slot,
        exclude: set[str],
    ) -> ForgeItem | None:
        """The slot's item, posed as the best drill the recommender ranks that can be served.

        A séance asks the provider for each ranked drill in turn (only items of
        the slot's own rung); when none can be posed, the rung's plain item —
        the neighbouring rungs, then retirement, as before. A test-out keeps
        each rung's own drill.
        """

        if state.mode == core.MODE_SEANCE and getattr(provider, "supports_drills", False):
            has_mine = getattr(provider, "has_mine", None)
            ranked = drills.rank_drills(
                rung=slot.rung,
                concept_id=slot.concept_id,
                history=state.history,
                signal=self.signal_for(user),
                reprise=slot.reprise,
                mine_ready=bool(has_mine and has_mine(concept_id=slot.concept_id, exclude=exclude)),
                seed=f"{session.id}:{slot.position}",
            )
            accept = self._acceptor(user)
            for drill in ranked:
                item = provider.item_for(  # type: ignore[call-arg]
                    concept_id=slot.concept_id, rung=slot.rung, exclude=exclude, drill=drill, accept=accept
                )
                if item is not None:
                    return _posed(item, drill)
        item = provider.item_for(concept_id=slot.concept_id, rung=slot.rung, exclude=exclude)
        if item is None:
            return None
        return _posed(item, drills.drill_of_item(item.rung, item.payload, item.round))

    def next_item(self, *, user: User, session: AtelierSession) -> dict[str, Any] | None:
        """The item the learner is on (pending) or the next one; stored as pending."""

        state = forge_state_of(session)
        if state is None or state.finished:
            return None
        if state.pending and int(state.pending.get("position", -1)) == state.position:
            return dict(state.pending)
        provider = self.provider(user=user, session=session)
        # ``session_exercise_set`` may commit and refresh the session: re-read.
        state = forge_state_of(session) or state
        exclude = set(state.served_fingerprints)
        for _ in range(len(state.tracks) + 1):
            slot = state.next_slot()
            if slot is None:
                break
            item = self._item_for_slot(provider, user=user, session=session, state=state, slot=slot, exclude=exclude)
            if item is not None:
                pending = {
                    **slot.to_dict(),
                    **item.to_dict(),
                    "position": slot.position,
                    "length": state.shown_length,
                    "role": slot.role,
                    "reprise": slot.reprise,
                    # The item itself: a bank top-up is not in the exercise
                    # set the client loaded at the start. WP-103: its goal in the
                    # learner's language, no retired frame, no server-only key.
                    # #147: a shared scene is said by this learner's coach.
                    "item": unmet_word_help(
                        self.db,
                        user,
                        recast_scene(_public_item(dict(item.payload or {}), user), self.coach_for(slot.concept_id, user)),
                    ),
                    # WP-S5: who teaches this rule.
                    "coach": self.coach_for(slot.concept_id, user),
                }
                if item.group:
                    # A burst: every judgement of it, the lead first.
                    pending["items"] = [_public_item(dict(member.payload or {}), user) for member in (item, *item.group)]
                if (item.payload or {}).get("personal"):
                    pending["personal"] = True
                state.pending = pending
                _store_state(session, state)
                self.db.add(session)
                self.db.commit()
                return dict(pending)
            # Nothing left for this rule: it retires from the séance, and is dry:
            # it does not come back to fill the minimum either (#443).
            track = state.track(slot.concept_id)
            if track is None:  # pragma: no cover - slots come from tracks
                break
            track.topped = True
            track.dry = True
        state.finished = True
        state.pending = None
        _store_state(session, state)
        self.db.add(session)
        self.db.commit()
        return None

    def view(self, *, user: User, session: AtelierSession) -> dict[str, Any]:
        """The forge's part of a session response (empty for a legacy séance)."""

        state = forge_state_of(session)
        if state is None:
            return {}
        upcoming = self.next_item(user=user, session=session)
        state = forge_state_of(session) or state
        if upcoming is not None:
            # #443: one length on every screen, re-read as the séance runs (a rule
            # topped out since this item was stored shortens it).
            upcoming = {**upcoming, "length": state.shown_length}
        combo, best_combo = core.combo_runs(state.history)
        # #1122: each rule's life stage, the word the Cahier and the end sheet print,
        # so the header names it beside the level («Level 6 of 6 · practising»).
        stages = self._stages_of(user, [track.concept_id for track in state.tracks])
        return {
            "mode": state.mode,
            "length": state.shown_length,
            "answered": state.position,
            "counted": state.counted_items,
            "finished": state.finished,
            "next": upcoming,
            "result": state.result,
            # WP-S7: the run of checked right answers (S1 semantics: an unchecked
            # or provisional answer neither extends nor breaks it) and the flags
            # the page reads, so the owner can switch each feature off.
            "combo": {"run": combo, "best": best_combo},
            # #402: what a right and a wrong answer do to the level, from the
            # staircase itself: the page's legend states this, not its own prose.
            "level_rule": core.level_rule(),
            "features": forge_features(),
            "rules": [
                {
                    "concept_id": track.concept_id,
                    "role": track.role,
                    "rung": track.rung,
                    "shown_rung": state.level_read(track.concept_id),
                    "stage": stages.get(str(track.concept_id)),
                    "rung_name": core.rung_name(track.rung),
                    "served": track.served,
                    "topped": track.topped,
                    "coach": self.coach_for(track.concept_id, user),
                }
                for track in state.tracks
            ],
        }

    # -- observing an answer ----------------------------------------------------

    def observe_attempt(
        self,
        *,
        user: User,
        session: AtelierSession,
        attempt: AtelierAttempt,
        now: datetime | None = None,
    ) -> dict[str, Any]:
        """One submitted attempt → staircase, evidence, test-out. Commits."""

        state = forge_state_of(session)
        if state is None or attempt.concept_id is None:
            return {}
        if state.finished or ":retest:" in str(attempt.exercise_id or ""):
            return self.view(user=user, session=session)
        rung = rung_for_attempt(attempt.round, attempt.mode)
        if rung is None:
            return self.view(user=user, session=session)
        exercise_key = _exercise_key(attempt)
        if exercise_key in state.served_fingerprints:
            # A resubmission («Try the line again»): the first answer counted.
            self._note_resubmission(state=state, attempt=attempt, exercise_key=exercise_key)
            return self.view(user=user, session=session)
        fingerprint = fingerprint_for(
            int(attempt.concept_id), str(attempt.round), _pool_mode(attempt), _attempt_item_id(attempt)
        )
        pending = state.pending or {}
        served = int(pending.get("concept_id", -1)) == int(attempt.concept_id) and (
            pending.get("fingerprint") == fingerprint or str(pending.get("round")) == str(attempt.round)
        )
        if served:
            # The item the forge served: its identity and rung are the forge's.
            fingerprint = str(pending.get("fingerprint") or fingerprint)
            rung = Rung(core.clamp_rung(pending.get("rung", rung)))
        drill = str(pending.get("drill") or "") if served else ""
        if not drill:
            drill = drills.drill_of_item(int(rung), None, str(attempt.round))
        verdict = verdict_from_attempt(attempt)
        decision = state.record(
            concept_id=int(attempt.concept_id),
            rung=int(rung),
            verdict=verdict,
            fingerprint=fingerprint,
        )
        state.served_fingerprints.append(exercise_key)
        if served:
            # A burst's other judgements were posed too: never again this séance.
            for member in pending.get("group_fingerprints") or []:
                if member not in state.served_fingerprints:
                    state.served_fingerprints.append(str(member))
        state.history[-1]["exercise_key"] = exercise_key
        state.history[-1]["drill"] = drill
        # #402: the level before this answer; an item posed below it is a warm-up.
        level_before = decision.new_rung - int(state.history[-1].get("rung_move") or 0)
        reprise = bool(served and pending.get("reprise"))
        below_level = state.mode == core.MODE_SEANCE and int(rung) < level_before
        # O-1: kept with the answer, so a relecture that lands later prices it the same.
        state.history[-1]["reprise"] = reprise
        state.history[-1]["below_level"] = below_level
        now = now or datetime.now(UTC)
        contact_before = gold_ledger.forge_contact_before(
            self.db, user=user, concept_id=attempt.concept_id, rung=int(rung), verdict=verdict
        )
        held = self._write_evidence(user=user, state=state, decision=decision, verdict=verdict, attempt=attempt, now=now)
        # O-1: l'or in shadow (R6: an unchecked answer is pending until its relecture).
        gold_ledger.record_forge_item(
            self.db,
            user=user,
            attempt=attempt,
            rung=int(rung),
            verdict=verdict,
            mode=state.mode,
            reprise=reprise,
            below_level=below_level,
            level_before=level_before,
            contact_before=contact_before,
            now=now,
        )
        if held:
            gold_ledger.record_rule_held(self.db, user=user, now=now)
        if served and pending.get("personal") and verdict.checked and verdict.correct:
            self._review_own_mistake(user=user, item=pending.get("item") or {}, now=now)
        if state.mode == core.MODE_TEST_OUT and state.finished:
            self._finish_test_out(user=user, session=session, state=state, now=now)
        _store_state(session, state)
        self.db.add(session)
        run, _best = core.combo_runs(state.history)
        correction = dict(attempt.correction_payload or {})
        correction["forge"] = {
            "rung": int(rung),
            "rung_name": core.rung_name(rung),
            "new_rung": decision.new_rung,
            # #402: the level before this answer. An item posed below it (a warm-up)
            # is not a climb, so the cheer compares with this, not with ``rung``.
            "level_before": level_before,
            "counted": decision.counted,
            "schedule": decision.schedule,
            # How the item was posed, and the run of right answers it leaves.
            "drill": drill,
            "run": run,
            # WP-S5: the rule's coach, and the face they make at this answer.
            "held": held,
            "coach": self.coach_for(int(attempt.concept_id), user),
            "coach_mood": coach_mood(correct=verdict.correct, checked=verdict.checked, held=held),
        }
        attempt.correction_payload = correction
        flag_modified(attempt, "correction_payload")
        self.db.add(attempt)
        self.db.commit()
        self.db.refresh(session)
        return self.view(user=user, session=session)

    def _note_resubmission(self, *, state: ForgeState, attempt: AtelierAttempt, exercise_key: str) -> None:
        """#699: a retried item keeps the way it was posed.

        The page reads how an answered item was posed from its answer's record
        (``correction.forge.drill``); the forge has moved on by then. A retry is
        not counted again, but its answer is the one the page shows: without the
        record a typed gap came back drawn the classic way, its choice cards
        (one a wrong form) printed under «Well done!». Only how it was posed is
        copied: no count, no climb, no run, which belong to the first answer.
        """

        first = next(
            (entry for entry in reversed(state.history) if entry.get("exercise_key") == exercise_key), None
        )
        drill = str((first or {}).get("drill") or "")
        if not drill:
            return
        correction = dict(attempt.correction_payload or {})
        correction["forge"] = {"drill": drill, "counted": False, "resubmission": True}
        attempt.correction_payload = correction
        flag_modified(attempt, "correction_payload")
        self.db.add(attempt)
        self.db.commit()

    def amend_attempt(
        self, *, user: User, session: AtelierSession, attempt: AtelierAttempt, commit: bool = True
    ) -> dict[str, Any]:
        """An asynchronous verdict landed (WP-S1): count a once-unchecked answer.

        Only an answer the forge recorded as unchecked is amended, once. Its level
        is settled here too (#281, :meth:`ForgeState.settle`): the local reading
        stepped the rule on provisionally, and the real verdict (a miss, or
        «unavailable» when nobody could read it) replaces that step in the
        séance, in the stored level and in the level shown under the answer.
        """

        state = forge_state_of(session)
        if state is None or attempt.concept_id is None:
            return {}
        exercise_key = _exercise_key(attempt)
        entry = next((e for e in state.history if e.get("exercise_key") == exercise_key), None)
        verdict = verdict_from_attempt(attempt)
        correction = attempt.correction_payload if isinstance(attempt.correction_payload, dict) else {}
        # An answer nobody could read ends its provisional move; one still being
        # read (or already counted) has nothing to settle yet.
        unread = not verdict.checked and correction.get("assessment_status") == "unavailable"
        if entry is None or entry.get("checked") or entry.get("amended") or not (verdict.checked or unread):
            return self.view(user=user, session=session) if commit else {}
        track = state.track(int(attempt.concept_id))
        rung = int(entry["rung"])
        evidence = core.evidence_for(rung, verdict)
        new_rung = state.settle(entry, verdict) if track is not None else rung
        decision = core.EvidenceDecision(
            concept_id=int(attempt.concept_id), rung=rung, evidence=evidence, counted=evidence is not None,
            new_rung=new_rung,
        )
        if evidence is not None and track is not None:
            if evidence.correct and rung not in track.scheduled_success_rungs:
                decision.schedule = True
                decision.weight_scale = core.MASSED_WEIGHT_DECAY ** len(track.scheduled_success_rungs)
                track.scheduled_success_rungs.append(rung)
            elif not evidence.correct and not track.scheduled_failure:
                decision.schedule = True
                track.scheduled_failure = True
        # An unread answer is settled (its provisional step taken back) but not
        # amended: a retried review that does read it still counts, once.
        entry.update({"amended": verdict.checked, "outcome": verdict.outcome, **decision.ledger(), "checked": verdict.checked})
        held = self._write_evidence(user=user, state=state, decision=decision, verdict=verdict, attempt=attempt,
                                    now=datetime.now(UTC))
        # O-1: the pending gold settles (or is pulped) with the relecture's verdict.
        gold_ledger.settle_forge_item(
            self.db, user=user, attempt=attempt, history_entry=entry, verdict=verdict, unread=unread
        )
        if held:
            gold_ledger.record_rule_held(self.db, user=user)
        shown = dict(correction.get("forge") or {})
        if shown:
            # The level shown under the answer is the settled one.
            shown.update({"new_rung": new_rung, "counted": decision.counted, "schedule": decision.schedule})
            attempt.correction_payload = {**correction, "forge": shown}
            flag_modified(attempt, "correction_payload")
            self.db.add(attempt)
        _store_state(session, state)
        self.db.add(session)
        if not commit:
            # An unread answer settled its level but wrote no evidence: nothing applied.
            return {"amended": evidence is not None, "counted": decision.counted, "schedule": decision.schedule}
        self.db.commit()
        return self.view(user=user, session=session)

    def _write_evidence(
        self,
        *,
        user: User,
        state: ForgeState,
        decision: core.EvidenceDecision,
        verdict: Verdict,
        attempt: AtelierAttempt,
        now: datetime,
        move_rung: bool = True,
    ) -> bool:
        """Write one answer's evidence; ``True`` when it made the rule held (WP-S5: the coach is moved)."""

        from app.services.atelier import atelier_calibration_adjustment
        from app.services.concept_life import note_concept_evidence
        from app.services.grammar import GrammarService, apply_grammar_evidence
        from app.services.journey_learning import journey_credited_today, record_drill_credit

        progress = GrammarService(self.db).get_or_create_progress(user_id=user.id, concept_id=decision.concept_id)
        was_held = getattr(progress, "held_at", None) is not None
        if move_rung and state.mode == core.MODE_SEANCE:
            progress.forge_rung = int(decision.new_rung)
        evidence = decision.evidence
        if evidence is None:
            self.db.add(progress)
            return False
        schedule = decision.schedule
        if schedule and evidence.correct and journey_credited_today(
            self.db, user=user, target_kind="grammar", target_id=str(decision.concept_id)
        ):
            # D-0: the journey moved this rule's schedule today already.
            schedule = False
        if schedule:
            _score, multiplier = atelier_calibration_adjustment(float(attempt.score_0_4 or 0.0), verdict.confidence)
            outcome_score = 10.0 if verdict.correct else 6.0 if verdict.partial else 0.0
            blended = round(0.7 * float(progress.score or 0.0) + 0.3 * outcome_score, 2)
            apply_grammar_evidence(
                progress,
                evidence,
                now=now,
                score=blended,
                interval_multiplier=multiplier,
                weight_scale=decision.weight_scale,
            )
            if evidence.correct:
                record_drill_credit(self.db, user=user, target_kind="grammar", target_id=str(decision.concept_id), now=now)
        else:
            note_concept_evidence(progress, evidence, now=now)
        self.db.add(progress)
        return not was_held and getattr(progress, "held_at", None) is not None

    def _review_own_mistake(self, *, user: User, item: dict[str, Any], now: datetime) -> None:
        """«Ta phrase» repaired: the saved mistake counts one spaced repair (never commits).

        A miss needs nothing here: the submit path already filed the wrong line
        against the same mistake (``ErrorMemoryService.record_atelier_attempt``).
        """

        from app.services.error_memory import ErrorMemoryService

        raw = item.get("error_id") if isinstance(item, dict) else None
        try:
            error_id = UUID(str(raw))
        except (TypeError, ValueError):
            return
        try:
            ErrorMemoryService(self.db).review_error(user=user, error_id=error_id, rating=4, repaired=True, now=now)
        except Exception as exc:  # pragma: no cover - a repair note never breaks a séance
            logger.warning("La Forge could not file an own-sentence repair", error=str(exc))

    def _finish_test_out(self, *, user: User, session: AtelierSession, state: ForgeState, now: datetime) -> None:
        from app.services.grammar import GrammarService

        result = dict(state.result or {})
        concept_id = state.tracks[0].concept_id
        progress = GrammarService(self.db).get_or_create_progress(user_id=user.id, concept_id=concept_id)
        if progress.introduced_at is None:
            progress.introduced_at = now
        if result.get("passed"):
            progress.tested_out_at = now
            if progress.held_at is None:
                progress.held_at = now  # WP-L4 «Tenue», at once (owner, 2026-09-24)
            progress.forge_rung = int(core.TOP_RUNG)
        else:
            progress.forge_rung = int(result.get("placement_rung") or 0)
        self.db.add(progress)
        if result.get("passed"):
            # WP-S7: a rare token for a rule tested out (once per rule), tied to
            # mastery, never to volume.
            token = mint_test_out_token(self.db, user=user, concept_id=concept_id, now=now)
            if token is not None:
                result["token"] = token
                state.result = dict(result)
        session.status = TEST_OUT_DONE_STATUS
        session.completed_at = now
        session.recap_payload = {"test_out": {**result, "concept_id": concept_id}}
        from app.services.pilot_events import PilotEventService

        PilotEventService(self.db).record(
            "forge_test_out_finished",
            user_id=user.id,
            entity_type="grammar_concept",
            entity_id=concept_id,
            payload={
                "concept_id": concept_id,
                "passed": bool(result.get("passed")),
                "correct": result.get("correct"),
                "total": result.get("total"),
                "placement_rung": result.get("placement_rung"),
            },
        )
        logger.info("Forge test-out finished", user_id=str(user.id), concept_id=concept_id, passed=result.get("passed"))

    # -- reading the forge ------------------------------------------------------

    def state_for_user(self, *, user: User, concept_ids: Iterable[int] | None = None) -> list[dict[str, Any]]:
        """Per rule: current rung, stage, next due, held / tested-out stamps."""

        from app.services.concept_life import concept_stage

        query = (
            self.db.query(UserGrammarProgress, GrammarConcept)
            .join(GrammarConcept, GrammarConcept.id == UserGrammarProgress.concept_id)
            .filter(UserGrammarProgress.user_id == user.id)
        )
        if concept_ids is not None:
            ids = [int(item) for item in concept_ids]
            query = query.filter(UserGrammarProgress.concept_id.in_(ids or [-1]))
        rows = []
        for progress, concept in query.order_by(GrammarConcept.difficulty_order.asc(), GrammarConcept.id.asc()).all():
            rung = initial_rung(progress)
            rows.append(
                {
                    "concept_id": concept.id,
                    "external_id": concept.external_id,
                    "title": concept_title(concept, user_chrome_language(user)),
                    "rung": rung,
                    "rung_name": core.rung_name(rung),
                    "forged": progress.forge_rung is not None,
                    "stage": concept_stage(progress),
                    "next_due": progress.next_review.isoformat() if progress.next_review else None,
                    "held_at": progress.held_at.isoformat() if progress.held_at else None,
                    "tested_out_at": progress.tested_out_at.isoformat() if progress.tested_out_at else None,
                }
            )
        return rows


#: «L'épreuve de la règle» is offered from the recap, not on every screen
#: (owner, 2026-10-18: prompt the test every few days for a rule): a rule high on
#: its staircase, never offered or tested in the last few days, one offer a day.
TEST_OUT_OFFER_EVENT = "forge_test_out_offered"
TEST_OUT_OFFER_GAP_DAYS = 3
TEST_OUT_OFFER_MIN_RUNG = int(Rung.TRANSFORM)
#: #1122: the offer stops below the top level; a rule on free use is not offered a test.
TEST_OUT_OFFER_MAX_RUNG = int(Rung.FREE_USE)


def offer_test_out(
    db: Session, *, user: User, concept_ids: Iterable[int], now: datetime | None = None
) -> dict[str, Any] | None:
    """The one rule of this séance worth testing out now, or ``None``. Never commits.

    A rule qualifies when it stands on transform or above, is neither held nor
    tested out, was met on an earlier day (so today is its second day at
    least), and was neither offered nor tested in the last
    :data:`TEST_OUT_OFFER_GAP_DAYS` days. At most one offer a day across all
    rules; the highest rung (then the most stable) wins. The offer is recorded
    as a pilot event, which is what paces the next one.
    """

    from app.services.pilot_events import PilotEventService

    now = _aware(now) or datetime.now(UTC)
    offer = test_out_candidate(db, user=user, concept_ids=concept_ids, now=now)
    if offer is not None:
        PilotEventService(db).record(
            TEST_OUT_OFFER_EVENT,
            user_id=user.id,
            entity_type="grammar_concept",
            entity_id=offer["concept_id"],
            payload=offer,
            occurred_at=now,
        )
        # S1.1 shadow: an offer made on a rule the day brief did not name (flag off: no-op).
        from app.services import day_brief

        day_brief.shadow_today(
            db, user, "forge.offer_test_out", offer["concept_id"], field="test_out_concept_id", now=now
        )
    return offer


def test_out_candidate(
    db: Session, *, user: User, concept_ids: Iterable[int], now: datetime | None = None
) -> dict[str, Any] | None:
    """The rule :func:`offer_test_out` would offer now, or ``None``. Read-only:
    records nothing, so the day brief can ask it when the day is planned."""

    from app.db.models.pilot_event import PilotEvent

    wanted = list(dict.fromkeys(int(cid) for cid in concept_ids))
    if not wanted:
        return None
    now = _aware(now) or datetime.now(UTC)
    start_of_day = now.replace(hour=0, minute=0, second=0, microsecond=0)
    since = now - timedelta(days=TEST_OUT_OFFER_GAP_DAYS)
    try:
        events = (
            db.query(PilotEvent.entity_id, PilotEvent.event_type, PilotEvent.occurred_at)
            .filter(
                PilotEvent.user_id == user.id,
                PilotEvent.event_type.in_([TEST_OUT_OFFER_EVENT, "forge_test_out_started"]),
                PilotEvent.occurred_at >= since,
            )
            .all()
        )
    except Exception as exc:  # pragma: no cover - an offer never breaks a recap
        logger.warning("Test-out offer could not read its pace", error=str(exc))
        return None
    if any(kind == TEST_OUT_OFFER_EVENT and (_aware(at) or now) >= start_of_day for _cid, kind, at in events):
        return None
    recent = {str(cid) for cid, _kind, _at in events}
    rows = {
        row.concept_id: row
        for row in db.query(UserGrammarProgress)
        .filter(UserGrammarProgress.user_id == user.id, UserGrammarProgress.concept_id.in_(wanted))
        .all()
    }
    candidates: list[tuple[int, float, int]] = []
    for concept_id in wanted:
        progress = rows.get(concept_id)
        if progress is None or progress.held_at is not None or progress.tested_out_at is not None:
            continue
        if str(concept_id) in recent:
            continue
        rung = core.clamp_rung(progress.forge_rung or 0)
        introduced = _aware(progress.introduced_at)
        if rung < TEST_OUT_OFFER_MIN_RUNG or introduced is None or introduced >= start_of_day:
            continue
        # #1122: a rule at the top level («Level 6 of 6») has climbed the whole
        # staircase; «Pass, and the rule is yours» under a full bar reads as two
        # levels for one rule. What it still needs to be held (free use, a spaced
        # review) comes from practice, not from a test.
        if rung >= TEST_OUT_OFFER_MAX_RUNG:
            continue
        candidates.append((rung, float(progress.stability or 0.0), concept_id))
    if not candidates:
        return None
    rung, _stability, concept_id = max(candidates)
    return {"concept_id": concept_id, "rung": rung, "short": True, "items": len(core.TEST_OUT_SHORT_RUNGS)}


def forge_features() -> dict[str, bool]:
    """WP-S7's switches, as the page reads them (each on by default)."""

    from app.config import settings

    return {
        "combo": bool(getattr(settings, "ATELIER_FORGE_COMBO_ENABLED", True)),
        "eclair": bool(getattr(settings, "ATELIER_ECLAIR_ENABLED", True)),
        "grammar_map": bool(getattr(settings, "ATELIER_GRAMMAR_MAP_ENABLED", True)),
        "mastery_rewards": bool(getattr(settings, "ATELIER_MASTERY_REWARDS_ENABLED", True)),
    }


#: WP-S7: the rare token's source (a new source for the existing logo token,
#: as the daily journey's keepsake is — not a new collectible kind).
TEST_OUT_TOKEN_SOURCE_KIND = "test_out"  # noqa: S105 - a collectible source kind, not a secret


def mint_test_out_token(db: Session, *, user: User, concept_id: int, now: datetime) -> dict[str, Any] | None:
    """Mint the rare token for a passed test-out, once per rule. Never commits."""

    if not forge_features()["mastery_rewards"]:
        return None
    from app.services.atelier_rewards import LOGO_TOKEN, AtelierRewardService

    concept = db.get(GrammarConcept, int(concept_id))
    item, created = AtelierRewardService(db)._mint(
        user_id=user.id,
        kind=LOGO_TOKEN,
        source_kind=TEST_OUT_TOKEN_SOURCE_KIND,
        source_ref=str(int(concept_id)),
        metadata={
            "name": "Rule token",
            "rare": True,
            "concept_id": int(concept_id),
            "external_id": getattr(concept, "external_id", None),
            "date": now.date().isoformat(),
        },
        commit=False,
    )
    if not created:
        return None
    return {
        "id": str(item.id),
        "kind": item.kind,
        "source_kind": item.source_kind,
        "concept_id": int(concept_id),
        "rare": True,
    }


def _pool_mode(attempt: AtelierAttempt) -> str:
    """The attempt's mode as the item pools name it (transform posts «rewrite»)."""

    round_name = str(attempt.round or "")
    if round_name == "recognize":
        return str(attempt.mode or "fill")
    if round_name == "transform":
        return "rewrite"
    return round_name


def _exercise_key(attempt: AtelierAttempt) -> str:
    return f"ex:{attempt.concept_id}:{attempt.round}:{attempt.mode}:{attempt.exercise_id}"


def _attempt_item_id(attempt: AtelierAttempt) -> str:
    answers = (attempt.answer_payload or {}).get("answers") if isinstance(attempt.answer_payload, dict) else None
    if isinstance(answers, dict) and answers:
        return str(next(iter(answers.keys())))
    prompt = attempt.prompt_payload if isinstance(attempt.prompt_payload, dict) else {}
    items = prompt.get("items") if isinstance(prompt.get("items"), list) else []
    if items and isinstance(items[0], dict) and items[0].get("id"):
        return str(items[0]["id"])
    return str(attempt.exercise_id or attempt.id)


def session_for_user(db: Session, *, user: User, session_id: UUID) -> AtelierSession | None:
    session = db.get(AtelierSession, session_id)
    if session is None or session.user_id != user.id:
        return None
    return session


__all__ = [
    "FORGE_KEY",
    "RUNG_POOLS",
    "TEST_OUT_DONE_STATUS",
    "TEST_OUT_STATUS",
    "Composer",
    "ForgeItem",
    "ForgeService",
    "ItemProvider",
    "PayloadItemProvider",
    "PLAN_KEYS",
    "PickedUnit",
    "ForgePlanComposer",
    "BankItemProvider",
    "fingerprint_for",
    "forge_features",
    "forge_state_of",
    "mint_test_out_token",
    "forge_units",
    "initial_rung",
    "is_forge_session",
    "rung_for_attempt",
    "verdict_from_attempt",
]
