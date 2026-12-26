"""Wire schemas for the Atelier V2 daily journey (contract_version 1).

Field-for-field implementation of
``docs/implementation/atelier-v2/CONTRACT-FREEZE.md``. Two rules hold everywhere
in this module:

1. Public payloads are **real** discriminated models, never ``dict[str, Any]``.
2. Private evaluator material (rubric, accepted answers, correct option id,
   solution text, allowed outcomes) has no field on any response model, so it
   cannot leak by construction.
"""
from __future__ import annotations

from datetime import date
from typing import Annotated, Any, Literal, get_args
from urllib.parse import quote

from pydantic import BaseModel, ConfigDict, Field, model_serializer, model_validator

from app.schemas.revue_relecture import RelectureOffer
from app.schemas.verdict import VerdictView
from app.services.journey_contracts import (
    AssistanceLevel,
    CapabilityKey,
    CapabilityState,
    ControlLanguage,
    EvidenceKind,
    HelpKind,
    InputMode,
    JourneyErrorCode,
    JourneyStatus,
    StepKind,
    StepStatus,
    TargetKind,
    TaskOutcome,
)

CONTRACT_VERSION = 1
BUDGET_SECONDS = 300

#: WP-16 / decision D-0. The legacy exercise Séance is the «Plus de pratique»
#: drill activity; it is entered by grammar concept or by the errata queue,
#: never as "today". Kept here so the schema, the service and the tests agree
#: on one spelling.
PRACTICE_HREF = "/atelier?mode=practice"
#: The drill loop's other legitimate entry: the learner's errata queue.
PRACTICE_ERRATA_HREF = "/atelier?mode=practice&queue=errata"


def practice_href_for(concept_id: object | None = None) -> str:
    """`/atelier?mode=practice[&concept=<id>]`."""

    value = "" if concept_id is None else str(concept_id).strip()
    return f"{PRACTICE_HREF}&concept={quote(value, safe='')}" if value else PRACTICE_HREF


#: WP-S4 — La Forge's one entry: ``/atelier?mode=forge[&concept=<id>]…``. The
#: after-day chip (Léger, Régulier) and the folded step (Soutenu, Intensif)
#: both open it; the page starts the séance through the forge picker.
FORGE_HREF = "/atelier?mode=forge"


def forge_href_for(
    concept_id: object | None = None,
    *,
    budget_seconds: int | None = None,
    step_id: object | None = None,
) -> str:
    """`/atelier?mode=forge[&concept=<id>][&budget=<s>][&step=<journey step id>]`."""

    parts = [FORGE_HREF]
    value = "" if concept_id is None else str(concept_id).strip()
    if value:
        parts.append(f"concept={quote(value, safe='')}")
    if budget_seconds:
        parts.append(f"budget={int(budget_seconds)}")
    if step_id:
        parts.append(f"step={quote(str(step_id), safe='')}")
    return "&".join(parts)


ContractVersion = Literal[1]
#: WP-L6: the four rhythms — Léger 5, Régulier 10, Soutenu 20, Intensif 30 min.
BudgetSeconds = Literal[300, 600, 1200, 1800]


class JourneyModel(BaseModel):
    """Response base: no extra keys may sneak into a public payload."""

    # Responses serialize defaults too; OpenAPI must describe the emitted keys.
    model_config = ConfigDict(extra="forbid", json_schema_serialization_defaults_required=True)


class JourneyRequest(BaseModel):
    """Request base: unknown client fields are rejected, not silently accepted."""

    model_config = ConfigDict(extra="forbid")


# ---------------------------------------------------------------------------
# Shared value objects
# ---------------------------------------------------------------------------


class TargetRef(JourneyModel):
    kind: TargetKind
    id: str
    label_fr: str
    label_native: str | None = None
    #: WP-L1: ``label_fr`` is a grammar concept's title, not a phrase to say.
    concept_title: bool = False


class EpreuveCanDo(JourneyModel):
    id: str
    title_fr: str | None = None
    title_native: str | None = None


class EpreuveView(JourneyModel):
    """WP-94 «Numéro spécial» — the band the épreuve closes and its can-dos."""

    band: str | None = None
    can_dos: list[EpreuveCanDo] = Field(default_factory=list)


class ScenarioDescriptor(JourneyModel):
    scenario_key: str
    content_version: str
    title_fr: str
    objective_key: str
    objective_native: str
    # WP-59: C1 is a band of its own.
    level_band: Literal["A1", "A2", "B1", "B2", "C1"]
    character_id: str
    character_name: str
    location_id: str
    location_name: str
    image_url: str | None = None
    serial_thread_id: str | None = None
    serial_episode_id: str | None = None
    estimated_seconds: int
    #: WP-94. On the offered scenario (``TodayEnvelope.available``) only: the
    #: épreuve is due, so Home can show the special edition before Start.
    #: ``None`` on a created journey's scenario — that one's are on the snapshot.
    special: Literal["epreuve"] | None = None
    epreuve: EpreuveView | None = None


# ---------------------------------------------------------------------------
# Step prompts
# ---------------------------------------------------------------------------


class ScenePanelLine(JourneyModel):
    character_id: str
    character_name: str | None = None
    text_fr: str
    #: WP-124a: the line in the learner's language (A1–A2, English and German
    #: learners), as a story-engine episode's line carries it (WP-90).
    text_native: str | None = None
    #: WP-124a: the speaker's face for this line (WP-90's moods).
    mood: str | None = None


class ScenePanel(JourneyModel):
    """One panel of an authored scene's page (2026-09-25)."""

    id: str
    index: int
    narration_fr: str = ""
    dialogue: list[ScenePanelLine] = Field(default_factory=list)
    image_url: str | None = None
    image_status: Literal["panel_art", "setting_reference", "unavailable"] = "unavailable"
    #: WP-116: the scene's location plate, under the drawn cast.
    plate_url: str | None = None
    #: WP-124a: what the picture shows, in the learner's language (WP-90).
    alt_native: str | None = None


class MarginNote(JourneyModel):
    """WP-97 «Les suites»: a consequence or callback paid back on this page,
    printed as a dated note in the margin («Parce que vous avez dit … — Nº 4»).
    Read from the scene's ``script_payload.margin_notes`` (the story lane)."""

    text_fr: str
    cause_scene_id: str | None = None
    cause_date: str | None = None
    character_id: str | None = None
    #: The edition the cause was played in, when its day is known.
    cause_edition_no: int | None = None
    #: The panel of *this* page the note sits beside (0-based index, and the
    #: reader's public panel id), when the story lane placed it.
    panel_index: int | None = None
    panel_id: str | None = None


class SeasonPart(JourneyModel):
    """Which part of a scripted season a page belongs to (``t1``, ``g1``, ``e1``…)."""

    season_id: str
    segment: str
    kind: Literal["tentpole", "gap"] | None = None
    day_in_segment: int | None = None


# ---------------------------------------------------------------------------
# Le Quartier phase 1 (owner decision 2026-10-28): the season page as the 3D
# stages it. Additive: ``None`` (or empty) off an authored season page.
# ---------------------------------------------------------------------------


class StageLine(JourneyModel):
    """One line of an authored page, as the page writes it."""

    who: str
    name: str | None = None
    kind: Literal["speech", "caption", "sms", "letter", "card", "toi", "all"] = "speech"
    mood: str | None = None
    direction: str | None = None
    text_fr: str
    #: Only for an A1/A2 learner reading English or German.
    text_native: str | None = None


class StagePanel(JourneyModel):
    kind: Literal["panel"] = "panel"
    id: str
    location_id: str | None = None
    in_frame: list[str] = Field(default_factory=list)
    #: The art direction (English), never printed.
    visual: str | None = None
    silence: bool = False
    flashback: bool = False
    #: Text written in the picture (a sign, a door's «1»).
    diegetic: list[str] = Field(default_factory=list)
    lines: list[StageLine] = Field(default_factory=list)


class StageTurn(JourneyModel):
    """A question, answered through the attempts endpoint: a free turn, or a «Le
    choix» asked as one (``choice``: the 2D shows its cards; French text routes too)."""

    kind: Literal["turn"] = "turn"
    id: str
    to: str
    to_name: str | None = None
    task_native: str | None = None
    choice: bool = False
    #: Asked only when the answer to an earlier question of the day took one of
    #: these replies (``{"a.turn1": ["a", "c"]}``); otherwise passed over.
    only_after: dict[str, list[str]] | None = None
    panel: StagePanel


class StageHook(JourneyModel):
    kind: Literal["hook"] = "hook"
    id: str
    role: Literal["midpoint", "a_suivre"]
    #: The whole hook panel, «À suivre…» caption included.
    panel: StagePanel


StageMovement = Annotated[StagePanel | StageTurn | StageHook, Field(discriminator="kind")]


class StageCueLine(StageLine):
    """A line of a gesture's storylet: ``asked`` as the learner turns to the door,
    ``back`` when they come back (during the panel ``during``, when one is named),
    ``text`` a message while they are away, ``answer`` the reply to theirs."""

    id: str
    role: Literal["asked", "back", "text", "answer"]
    during: str | None = None
    #: An SMS's sender, as the phone shows it («Numéro inconnu»).
    from_fr: str | None = None


class StagePerson(JourneyModel):
    """Someone the learner may talk to in their own French."""

    model_config = ConfigDict(populate_by_name=True, serialize_by_alias=True)

    who: str
    name: str | None = None
    #: ``register`` on the wire: how they speak to the learner, and expect back.
    register_value: Literal["tu", "vous"] = Field(alias="register")
    #: What they say as the learner passes (the choices answer refreshes it).
    hello: StageLine | None = None
    bye: StageLine | None = None


class StageStorylet(JourneyModel):
    """A gesture that is not an answer, sent with ``POST …/choices``."""

    id: str
    cue: Literal["walk_out", "away", "talk"]
    who: str | None = None
    #: ``away``: how long the learner stays out before it plays.
    after_seconds: int | None = None
    lines: list[StageCueLine] = Field(default_factory=list)
    chips: list[str] = Field(default_factory=list)
    people: list[StagePerson] = Field(default_factory=list)


class SceneStage(JourneyModel):
    """Le Quartier phase 1: today's authored page, movement by movement, each with
    its id, for the 3D to stage."""

    season_id: str
    segment: str
    day: str
    key: str
    number: int | None = None
    title_fr: str
    story_date_fr: str | None = None
    location_id: str | None = None
    band: str | None = None
    language: str | None = None
    can_do_native: str | None = None
    movements: list[StageMovement] = Field(default_factory=list)
    storylets: list[StageStorylet] = Field(default_factory=list)


class AttemptStage(JourneyModel):
    """Le Quartier phase 1: what one answer staged on an authored page."""

    turn_id: str
    #: ``None`` when the scene asked again (or asked for French).
    reply_id: str | None = None
    #: In order: the addressee's first line back (``<turn>.ack``), the reply's own
    #: beats or the line asking again (``<turn>.ask_again``, ``<turn>.en_francais``),
    #: the turn's ``after``, and on closing the page's tail (the hook panel's voices,
    #: under the hook panel's id). The panels between questions are the page's.
    beats: list[StagePanel] = Field(default_factory=list)
    #: The question now asked; ``None`` once the conversation is over.
    next_turn_id: str | None = None
    closing: bool = False
    #: The answer was one of the turn's «Le choix» cards, word for word. Only then is
    #: the route what the learner said; a free answer the engine routed is its reading.
    chosen: bool = False


class ScenePrompt(JourneyModel):
    setup_fr: str
    setup_native: str
    objective_native: str
    character_line_fr: str | None = None
    character_line_audio_url: str | None = None
    image_url: str | None = None
    # WP-49: whether «Écouter d'abord» can be honoured on this deployment. The
    # client offers the listening-first cycle only when this is true, so a
    # learner is never invited into a mode that answers "audio is off".
    audio_available: bool = False
    #: WP-66 «jour d'écoute»: the planner dealt a listening day, so the client
    #: opens on the audio rather than on the text. Additive and defaulted —
    #: every scene persisted before WP-66 reads ``False``. Still subject to
    #: ``audio_available``: a listening day on a deployment whose audio has
    #: since been switched off is read aloud by nobody and must not claim to be.
    listen_first: bool = False
    #: An authored scene's graphic-novel page (story-engine scenes publish theirs as
    #: an episode). Additive: absent on every scene planned before 2026-09-25.
    panels: list[ScenePanel] | None = None
    #: WP-96 «Précédemment»: up to three chronicle lines above an engine scene,
    #: read at projection time from the bound scene. ``None`` on authored days.
    previously_fr: list[str] | None = None
    #: Walk 2026-10-12 (#77): the season's premise in the learner's language —
    #: who they are and what is at stake. ``None`` off a scripted season.
    premise_native: str | None = None
    #: #314: on a re-read day, one sentence said before panel 1 («Today we read it
    #: again, then you answer»). ``None`` on every other day.
    reread_native: str | None = None
    #: WP-97: the margin notes this page prints. ``None`` on authored days.
    margin_notes: list[MarginNote] | None = None
    #: The part of the season this page belongs to: the client draws that part's
    #: object, and its carrier walks in when a new part begins. ``None`` off a
    #: scripted season.
    season_part: SeasonPart | None = None
    #: Le Quartier phase 1: the authored page as the 3D stages it, with the day's
    #: gestures. ``None`` off an authored season page.
    stage: SceneStage | None = None


class RecallOption(JourneyModel):
    """Never carries correctness: an option id says nothing about the answer."""

    model_config = ConfigDict(json_schema_serialization_defaults_required=False)

    id: str
    text_fr: str
    #: WP-78. Which language the card's text is in: ``"fr"`` or ``"native"``
    #: (the learner's language). A matching item shows both sides; a
    #: listen-and-tap item's cards are meanings. ``None`` on every older format,
    #: whose cards are all French.
    side: Literal["fr", "native"] | None = None
    #: WP-86. «Qui a dit ça ?»: the cast member this card names, so the device
    #: draws their face. ``None`` (and omitted) on every other format.
    character_id: str | None = None

    @model_serializer(mode="wrap")
    def _omit_absent_side(self, handler: Any):
        # WP-78: additive means byte-identical for every older format.
        data = handler(self)
        if isinstance(data, dict) and data.get("side") is None:
            data.pop("side", None)
        if isinstance(data, dict) and data.get("character_id") is None:
            data.pop("character_id", None)
        return data


class RecallAnswerKey(JourneyModel):
    """WP-76. A key the client can check a pick against but cannot read.

    ``digests`` are SHA-256 of ``salt + ":" + material`` (see
    ``app/services/journey_answer_key.py``). A preview only: the server's
    verdict on the attempt stays authoritative.
    """

    version: int = 1
    salt: str
    digests: list[str] = Field(default_factory=list)


def _drop_required(schema: dict[str, Any], *keys: str) -> None:
    """Keys a serializer omits when absent are not ``required`` in OpenAPI."""

    for key in keys:
        if key in schema.get("required", []):
            schema["required"].remove(key)


class RecallMet(JourneyModel):
    """WP-121 A.4: the Papier a recalled word was kept in, as one French line."""

    place_label_fr: str


class RecallSpeaker(JourneyModel):
    """#155: who says the line of today's scene a recall item is cut from — the
    face that asks the item and the name in «… te sourit» under a right answer.
    ``name`` is the cast registry's short name («Gus», never the world bible's
    «Augustin « Gus » de Roncourt»)."""

    id: str
    name: str


class RecallPrompt(JourneyModel):
    # This serializer drops audio_url on silent formats, leaving all other defaults.
    model_config = ConfigDict(
        json_schema_extra=lambda schema: _drop_required(
            schema, "audio_url", "met", "retry", "role", "slip_fr", "speaker"
        ),
    )
    #: WP-66 brought three Séance formats into the daily loop. Additive: the
    #: three originals are unchanged, so a step persisted before this package
    #: still validates. `classify` renders as a two-label pick and is answered
    #: with `ChoiceAttemptInput`; `word_bank` renders as tiles with chips that
    #: are not part of the answer and is answered with `TilesAttemptInput`;
    #: `transform` renders as a short answer over a printed source sentence.
    #: WP-78 added three quick formats, again additively: `match_pairs` is
    #: answered with `TilesAttemptInput` (the pairs the learner made, as
    #: consecutive fr/native ids), `listen_tap` with `ChoiceAttemptInput`, and
    #: `unscramble` with `TilesAttemptInput`.
    task_type: Literal[
        "choice",
        "tiles",
        "short_answer",
        "transform",
        "classify",
        "word_bank",
        "match_pairs",
        "listen_tap",
        "unscramble",
        # WP-86: «Qui a dit ça ?», answered with `ChoiceAttemptInput`.
        "who_said",
        # WP-91: «Dictée» — a line of today's scene is heard and typed,
        # answered with `TextAttemptInput`. Its prompt carries the instruction
        # and `audio_url` only: never the line.
        "dictation",
    ]
    instruction_native: str
    prompt_fr: str | None = None
    options: list[RecallOption] = Field(default_factory=list)
    target: TargetRef
    optional: bool
    help_available: list[HelpKind] = Field(default_factory=list)
    #: WP-76. Choice, classify, tiles and word bank only; added at projection
    #: time, never stored. ``None`` for written formats and older servers.
    #: WP-78: listen-and-tap and unscramble too, and one digest *per pair* for
    #: a matching item, so each pair is coloured the moment it is made.
    answer_key: RecallAnswerKey | None = None
    #: WP-78. A listen-and-tap item's clip. ``None`` when the deployment does
    #: not speak: the phrase is then printed and the item is read-and-tap.
    #: WP-91: with audio on, a listen-and-tap or dictation item carries
    #: ``/api/v1/daily-journeys/line-audio/{clip_id}`` — an authenticated path,
    #: synthesised on its first request and cached — and a listen-and-tap
    #: item's ``prompt_fr`` is then ``None`` (the phrase is heard, not read).
    audio_url: str | None = None
    #: WP-103 T3 (additive): what to produce, in the learner's language — the
    #: meaning of the sentence to build, or which line of the scene to rebuild.
    #: Always set for word_bank, tiles, unscramble and transform; ``None`` elsewhere
    #: and on steps planned before WP-103.
    goal_native: str | None = None
    #: WP-103 T3 (additive): the French the item starts from when it is shown (the
    #: sentence to correct, the learner's own wording to repair). Never the answer.
    source_fr: str | None = None
    #: #278 (additive): on a repair, the wrong part of ``source_fr`` the learner
    #: wrote, to be marked. Omitted on every other card.
    slip_fr: str | None = None
    #: WP-121 A.4 (additive): where a card kept in a Papier was met — the small
    #: context line under the prompt («vu au marché d'Aligre, semaine 41»).
    #: Omitted for every other card.
    met: RecallMet | None = None
    #: Owner request 2026-10-17 (additive): a drill missed earlier in the same run,
    #: asked once more at the run's end. Omitted on every first ask.
    retry: bool | None = None
    #: #155 (additive): who says the scene line this item is cut from. The device
    #: draws this face beside the item and names this person under a right answer;
    #: without it, it keeps the rule's coach or the day's character. Omitted on an
    #: item that is not cut from a character's line, and on «Qui a dit ça ?».
    speaker: RecallSpeaker | None = None
    #: #469/#975 (additive): what the drill is for in the day, as the planner dealt it
    #: (``journey_planner.recall_role``): the learner's own ``mistake``, the ``day_rule``
    #: taught today, or another rule to ``review``. The device names the drill by it
    #: (sticker and header), never by the target's kind. Omitted on a word drill and on
    #: steps planned before it.
    role: Literal["mistake", "day_rule", "review"] | None = None

    @model_serializer(mode="wrap")
    def _omit_absent_audio(self, handler: Any):
        # WP-78: only a listening item speaks of audio at all.
        data = handler(self)
        if (
            isinstance(data, dict)
            and data.get("audio_url") is None
            and self.task_type not in ("listen_tap", "dictation")
        ):
            data.pop("audio_url", None)
        if isinstance(data, dict) and data.get("met") is None:
            data.pop("met", None)
        if isinstance(data, dict) and not data.get("slip_fr"):
            data.pop("slip_fr", None)
        if isinstance(data, dict) and not data.get("retry"):
            data.pop("retry", None)
        if isinstance(data, dict) and data.get("speaker") is None:
            data.pop("speaker", None)
        if isinstance(data, dict) and data.get("role") is None:
            data.pop("role", None)
        return data


class RespondLetter(JourneyModel):
    """WP-66 «jour de lettre»: the letter the learner is answering.

    Public by construction — it is what the learner reads — and deliberately
    flat strings rather than a mission model: WP-64 owns the Courrier and this
    contract must not depend on its internals. ``None`` on every other shape.
    """

    mission_id: str
    correspondent_id: str
    correspondent_name: str
    subject_fr: str
    body_fr: str
    objective_native: str


class JourneySolution(JourneyModel):
    """P5 (owner, 2026-11-13): a drill's solution waits for its retry.

    La Forge's vocabulary (``app/services/solution_gate.py``): ``withheld`` while the
    item is still to be asked again. The correction then carries the learner's own
    span and the reason, and ``corrected_fr`` is empty.
    """

    state: Literal["withheld", "shown"]


class MoreCorrection(JourneyModel):
    """P3: one more correction of a scene reply, of other words than the first («A → B»)."""

    model_config = ConfigDict(json_schema_serialization_defaults_required=False)
    span_fr: str
    corrected_fr: str
    note_native: str
    notes_native: list[str] = Field(default_factory=list)

    @model_validator(mode="after")
    def _one_note_per_issue(self) -> MoreCorrection:
        if not self.notes_native and self.note_native:
            from app.services.forge_grading import notes_native

            self.notes_native = notes_native([{"why_wrong": self.note_native}])
        return self


class JourneyCorrection(JourneyModel):
    # Persisted corrections predating WP-103 do not carry the additive notes list.
    model_config = ConfigDict(json_schema_serialization_defaults_required=False)
    span_fr: str
    corrected_fr: str
    note_native: str
    #: WP-103 (additive): one note per issue, deduplicated, at most two sentences
    #: each, in the learner's language — a journey correction is one issue, so one
    #: note: ``note_native`` with any sentence it repeats removed.
    notes_native: list[str] = Field(default_factory=list)
    #: #240: ``edit`` is «span → corrected» (the corrected sentence is the learner's, made
    #: right); ``pick`` is a wrong tap among different sentences, where ``corrected_fr``
    #: is the one that carries the rule and the screen must not draw an arrow.
    #: #167: ``meaning`` is a wrong meaning tapped for a French word: ``corrected_fr``
    #: is the word, the note says what it means, and the tapped meaning (``span_fr``,
    #: not French) is never drawn as a correction of it.
    #: #624: ``example`` is a model sentence shown after a free sentence missed the
    #: rule. It is not the learner's sentence made right: the screen draws no arrow.
    kind: Literal["edit", "pick", "meaning", "example"] = "edit"
    #: P5 (additive): ``{"state": "withheld"}`` while the item's retry is still to come.
    #: Absent (``None``) when the solution is on the payload.
    solution: JourneySolution | None = None
    #: P3 (additive): from B1 a scene reply's other corrections, shown collapsed under
    #: this one, in the order the tutor ranked them. Empty below B1 and elsewhere.
    more: list[MoreCorrection] = Field(default_factory=list)

    @model_validator(mode="after")
    def _one_note_per_issue(self) -> JourneyCorrection:
        if not self.notes_native and self.note_native:
            from app.services.forge_grading import notes_native

            self.notes_native = notes_native([{"why_wrong": self.note_native}])
        return self


class ThreadLine(JourneyModel):
    """One spoken line of a many-voiced reply: who says it and what."""

    speaker_id: str | None = None
    speaker_name: str | None = None
    text_fr: str


class ThreadExchange(JourneyModel):
    """WP-89 «Le fil»: one exchange of the reply conversation, as it happened.

    ``character_fr`` is the character's answer to ``learner_fr``; ``correction``
    is the one public correction that turn earned, if any. Additive to contract
    v1: a reloaded client redraws the conversation from it.
    """

    learner_fr: str
    character_fr: str
    correction: JourneyCorrection | None = None
    #: #333: nobody read this reply, so it counted for nothing.
    unchecked: bool = False
    #: The reply as its speakers' lines, when several people answer (an authored
    #: season page); empty for a one-voiced reply.
    character_lines: list[ThreadLine] = Field(default_factory=list)
    #: #664: the line this exchange answered, with the speaker who said it. The
    #: prompt's ``character_id`` names whoever the open question is put to and moves
    #: on with it (#594); a past line never reads it. ``None`` on an older exchange.
    prompt_line: ThreadLine | None = None


class RespondChoice(JourneyModel):
    """WP-113 «Le choix»: one card the learner can tap to answer the question."""

    id: str
    label_fr: str
    label_native: str | None = None


class RespondPrompt(JourneyModel):
    turn_index: int
    max_turns: int
    repair_allowed: bool
    character_id: str
    character_name: str
    character_line_fr: str
    character_line_audio_url: str | None = None
    objective_native: str
    input_modes: list[InputMode]
    targets: list[TargetRef] = Field(default_factory=list)
    help_available: list[HelpKind] = Field(default_factory=list)
    #: WP-66. Present only on a «jour de lettre»; ``None`` is the shipping
    #: value until WP-64 registers a letter provider.
    letter: RespondLetter | None = None
    #: WP-89. The exchanges so far, oldest first; empty on turn 0. The last
    #: entry's ``character_fr`` is the ``character_line_fr`` above.
    thread: list[ThreadExchange] = Field(default_factory=list)
    #: WP-113. The current question is «Le choix»: tap one of these cards (its
    #: label is the answer). Empty for a free reply.
    choices: list[RespondChoice] = Field(default_factory=list)
    #: WP-158. «Parler» is offered beside the text field: the learner may answer
    #: aloud, and the transcript is sent through this same reply. Read at
    #: projection time from ``ATELIER_SPOKEN_REPLY_ENABLED``, never stored.
    spoken_reply: bool = False


class ResolutionPrompt(JourneyModel):
    outcome_key: str
    character_line_fr: str
    summary_native: str
    image_url: str | None = None
    #: WP-66 «jour de reprise»: one French paragraph recapping the chapter that
    #: just closed. ``None`` on every other shape, and ``None`` when the story
    #: had nothing to recap — an empty recap block is worse than none.
    chapter_recap_fr: str | None = None
    #: WP-33 / WP-66. The graded register dimension, finally shown: one French
    #: line about what the learner held (or let slip) in this conversation…
    register_note_fr: str | None = None
    #: …and why it matters, in the learner's own language. Both are ``None``
    #: together whenever register was *not evaluated* — nothing observable
    #: happened, which is never dressed up as a pass or as a failure.
    register_reason_native: str | None = None
    #: WP-87: the story lane is still writing this ending. The client shows a short
    #: waiting state and polls ``GET /daily-journeys/{id}``; the line and summary are
    #: empty until it turns false (the lane's ending, or today's authored one).
    story_pending: bool = False
    #: The ending is narration (an authored page's «À suivre…» caption): drawn
    #: without a speaker's name or face.
    narrated: bool = False


class _RuleCardModel(JourneyModel):
    """A WP-L10 card field. ``None`` fields are omitted on the wire."""

    model_config = ConfigDict(json_schema_serialization_defaults_required=False)

    @model_serializer(mode="wrap")
    def _omit_none(self, handler: Any):
        data = handler(self)
        if isinstance(data, dict):
            return {key: value for key, value in data.items() if value is not None}
        return data


class RuleCardExample(_RuleCardModel):
    #: French, with the WP-L10 marks: ``[x]`` carries the rule, ``{x}`` is silent.
    fr: str
    tr: dict[str, str] | None = None


class RuleCardRow(_RuleCardModel):
    #: ``rows`` patterns: a gender shape and a label; ``table`` patterns: a person.
    shape: str | None = None
    label: str | None = None
    p: str | None = None
    fr: str


class RuleCardPattern(_RuleCardModel):
    kind: Literal["rows", "table"]
    rows: list[RuleCardRow] = Field(default_factory=list)
    verb: str | None = None
    note: dict[str, str] | None = None


class RuleCardContrast(_RuleCardModel):
    wrong: str
    right: str
    #: #774: why the lead pair is wrong, as a trap says it (read by the recall's miss note).
    why: dict[str, str] | None = None


class RuleCardTrap(_RuleCardModel):
    """A real learner mistake, its fix and why (content program 2026-10-03)."""

    wrong: str
    right: str
    why: dict[str, str] | None = None


class RuleCardLink(_RuleCardModel):
    """A partner unit to compare with, by id, with its note and (when known) titles."""

    id: str
    note: dict[str, str] | None = None
    title: dict[str, str] | None = None


class RuleCardPayload(_RuleCardModel):
    """The card, every authored language at once; the client picks the learner's."""

    speaker: str | None = None
    example: RuleCardExample
    rule: dict[str, str]
    pattern: RuleCardPattern | None = None
    contrast: RuleCardContrast | None = None
    more: dict[str, str] | None = None
    #: 2026-10-03 reviewed cards: how to build it (numbered steps, ``\n``), more
    #: examples, the real traps and the partner units to compare with.
    how: dict[str, str] | None = None
    examples: list[RuleCardExample] | None = None
    traps: list[RuleCardTrap] | None = None
    contrast_with: list[RuleCardLink] | None = None
    #: The headline is a line of today's scene, not the catalogue's example.
    from_scene: bool | None = None
    #: #1049: the example states its speaker's age, job or family, so before that speaker
    #: is met the card names nobody rather than a stand-in of whom it is false.
    keeps_speaker: bool | None = None
    #: The met gate withheld the speaker: no face on the card, not even the coach's.
    unvoiced: bool | None = None


class RulePrompt(JourneyModel):
    """WP-L4 «Règle»: the day's new grammar unit as its WP-L10 rule card.

    What the learner reads, so it carries no answer key. The step is advanced,
    not answered; advancing it introduces the unit.
    """

    concept_id: int
    title_native: str = ""
    title_fr: str = ""
    rule_card: RuleCardPayload
    #: WP-92: a cast line of today's scene that uses the unit (its
    #: ``grammar_marks`` name it, or the unit's detector finds it), the form in
    #: the card's ``[…]`` marks («Je [suis allé] au marché»), and the cast id of
    #: who says it — the form as the learner is about to meet it. ``None`` when
    #: the scene holds none (or the day was planned before WP-92).
    scene_example_fr: str | None = None
    scene_example_speaker: str | None = None
    #: WP-129 (content program D7): after a tentpole's ending, a unit the learner
    #: met on an earlier day, in a line of the page they just read
    #: (scene_example_fr). Read, never answered: it introduces nothing and
    #: credits nothing. False for the day's new rule.
    review: bool = False


class ForgePrompt(JourneyModel):
    """WP-S4 «La Forge», folded into the day: a hand-off, not an exercise.

    ``href`` opens the forge block on today's rule; ``forged`` turns true once
    a forge block started from this step was completed, so the step reads
    «Continue» when the learner comes back. Both are projected, never stored.
    """

    concept_id: int | None = None
    title_native: str = ""
    title_fr: str = ""
    budget_seconds: int
    href: str = FORGE_HREF
    forged: bool = False


class ReadPrompt(JourneyModel):
    """WP-93 «Lecture»: a second page on a long rhythm, after the ending.

    ``relecture`` is yesterday's page again (heard when ``audio_available``);
    ``coulisses`` is today's evening from another cast member's side, written
    after the day is planned. ``scene_id`` opens it through
    ``GET /api/v1/story-engine/episodes/{scene_id}`` once ``status`` is
    ``ready``; ``writing`` means poll the journey, ``unavailable`` means there
    is nothing to read today (the step is optional). Advanced, not answered.
    Projected on every read, never trusted from the stored plan alone.
    """

    variant: Literal["relecture", "coulisses"]
    title_fr: str
    scene_id: str | None = None
    status: Literal["ready", "writing", "unavailable"]
    audio_available: bool = False
    #: «coulisses»: the cast member whose evening it is (the page's point of
    #: view), once the page is written; ``None`` while it is being written and
    #: on a «relecture».
    character_id: str | None = None
    character_name: str | None = None


class DeskPrompt(JourneyModel):
    """«Le bureau» (WP-121/122): one of the Revue's other desks, folded into an
    ordinary practice day after the ending. Advanced, not answered — each desk
    grades through its own routes. The client mounts:

    * ``relecture`` — ``CarteRelecture`` on ``relecture`` (the offer of
      ``GET /revue/relecture/offer``), answered with ``POST /revue/relecture/{session_id}``;
    * ``radio`` — the Radio bulletin of ``dossier_id`` (``GET /revue/radio/{id}``),
      listen first, then the dictée, then «C'est entendu»;
    * ``correcteur`` — ``CorrecteurDesk`` on a new draft of ``dossier_id``
      (``POST /revue/correcteur/{id}``);
    * ``papier`` (``REVUE_PLANNED_STEP_ENABLED``) — the Papier itself, on the Papier
      day only, after its ending: the player opens the week's Papier there
      (``RvJourneyPapier``); ``seconds`` is what the plan priced it at.
    """

    desk: Literal["relecture", "radio", "correcteur", "papier"]
    title_fr: str
    dossier_id: str | None = None
    relecture: RelectureOffer | None = None
    #: The Radio's bulletin length, rounded to 5 s, when known.
    seconds: int | None = None


class _PublicStepBase(JourneyModel):
    id: str
    ordinal: int
    status: StepStatus
    estimated_seconds: int
    assistance_used: list[AssistanceLevel] = Field(default_factory=list)
    #: Phase 2 «Folge in Akten»: the act a scene, reply or ending belongs to, 1 to 3 in
    #: play order. Every other step, and every step of a one-act day, is act 1.
    act: int = Field(default=1, ge=1, le=3)


class SceneStep(_PublicStepBase):
    kind: Literal[StepKind.SCENE] = StepKind.SCENE
    prompt: ScenePrompt


class RecallStep(_PublicStepBase):
    kind: Literal[StepKind.RECALL] = StepKind.RECALL
    prompt: RecallPrompt


class RespondStep(_PublicStepBase):
    kind: Literal[StepKind.RESPOND] = StepKind.RESPOND
    prompt: RespondPrompt


class ResolutionStep(_PublicStepBase):
    kind: Literal[StepKind.RESOLUTION] = StepKind.RESOLUTION
    prompt: ResolutionPrompt


class RuleStep(_PublicStepBase):
    kind: Literal[StepKind.RULE] = StepKind.RULE
    prompt: RulePrompt


class ForgeStep(_PublicStepBase):
    kind: Literal[StepKind.FORGE] = StepKind.FORGE
    prompt: ForgePrompt


class ReadStep(_PublicStepBase):
    kind: Literal[StepKind.READ] = StepKind.READ
    prompt: ReadPrompt


class DeskStep(_PublicStepBase):
    kind: Literal[StepKind.DESK] = StepKind.DESK
    prompt: DeskPrompt


PublicStep = Annotated[
    SceneStep | RecallStep | RespondStep | ResolutionStep | RuleStep | ForgeStep | ReadStep | DeskStep,
    Field(discriminator="kind"),
]


# ---------------------------------------------------------------------------
# Recap and snapshot
# ---------------------------------------------------------------------------


class PracticedTarget(JourneyModel):
    target: TargetRef
    evidence_kind: EvidenceKind
    assistance_level: AssistanceLevel
    #: WP-16 / decision D-0. Where «Plus de pratique» — the legacy exercise
    #: Séance, now the explicit drill activity — opens for this target.
    #: ``None`` for a target the drill loop cannot seat: it is keyed by a
    #: grammar concept or by the errata queue, never by a bare vocabulary id.
    practice_href: str | None = None


class CapabilityEvidence(JourneyModel):
    capability_key: CapabilityKey
    state: CapabilityState
    modality: InputMode
    observed_on: date
    context_native: str


class NextFocus(JourneyModel):
    target: TargetRef
    reason_native: str


class StoryOutcome(JourneyModel):
    serial_thread_id: str | None = None
    serial_episode_id: str | None = None
    outcome_key: str
    callback_fr: str | None = None


# --- WP-79 (begin): the end-of-day reward, every field read, none invented ---


class RecapWord(JourneyModel):
    """One vocabulary target the day actually practised (not a "not yet")."""

    id: str
    label_fr: str
    label_native: str | None = None
    evidence_kind: EvidenceKind


class RecapMood(JourneyModel):
    """The day's character, as the living story's WP-61 mood ledger left them.

    ``shift`` is ``None`` unless the ledger's last move was *this* journey's
    exchange (``last_event_id``), so a face never claims a change the day did
    not make. ``mood`` is the ledger's −2 … +2.
    """

    character_id: str
    character_name: str
    mood: int = 0
    shift: Literal["warmer", "colder", "steady"] | None = None


class RecapKeepsake(JourneyModel):
    """The vignette minted for a completed day (WP-09 §4), finally shown."""

    collectible_id: str
    title_fr: str
    location_name: str | None = None
    image_url: str | None = None
    local_date: date


class RecapTeaser(JourneyModel):
    """«La suite demain» — one French line in a character's voice.

    ``source``: ``engine`` (the living story's ``next_teaser``), ``resolution``
    (the resolution's last forward-looking line) or ``authored`` (a line per
    band that promises no plot point). Same order as WP-80's morning push.
    """

    text_fr: str
    #: What the hook leaves open, as a whole sentence (#466): what «Tomorrow» prints, so
    #: no surface cuts the character's voice out of ``text_fr`` to stand for it.
    open_fr: str | None = None
    character_id: str | None = None
    character_name: str | None = None
    source: Literal["engine", "resolution", "authored"]


class RecapLevelUp(JourneyModel):
    """The CEFR estimate moved up since the previous recap (shown once)."""

    from_level: str
    to_level: str
    mastered_vocabulary: int = 0
    mastered_grammar: int = 0


class RecapForecastLine(JourneyModel):
    """WP-L8 — «At this rhythm: A1.2 around <month>» (the client writes it)."""

    target: str
    band: str | None = None
    #: ``YYYY-MM``: the month of the forecast's central day.
    month: str
    range_days: list[int] = Field(default_factory=list)
    rhythm: str | None = None
    measured: bool = True


# --- WP-79 (end) -------------------------------------------------------------


class RecapChapterClosed(JourneyModel):
    """WP-96: the chapter today closed, for the «Fin du chapitre» colophon."""

    index: int
    title_fr: str = ""
    digest_fr: str | None = None


class RecapSeasonFinished(JourneyModel):
    """WP-96: the season today finished — it becomes «Tome N»."""

    number: int
    title_fr: str = ""


class RecapTomorrowOption(JourneyModel):
    """One thread the season's next day may follow, in short French."""

    premise_id: str
    label_fr: str
    #: The plan's own thread: what tomorrow follows when the learner picks nothing.
    planned: bool = False


class RecapTomorrow(JourneyModel):
    """«Demain» (steering read 2026-10-24): the threads the finished day offers
    for the season's next day, the plan's own first. ``picked`` is the learner's
    pick once made (``POST /daily-journeys/{id}/tomorrow``), else ``None``."""

    options: list[RecapTomorrowOption] = Field(default_factory=list)
    picked: str | None = None


class JourneyRecap(JourneyModel):
    completion_kind: Literal["complete", "early"]
    objective_outcome: TaskOutcome
    practiced_targets: list[PracticedTarget] = Field(default_factory=list)
    capability_evidence: list[CapabilityEvidence] = Field(default_factory=list)
    next_focus: NextFocus | None = None
    collectible_ids: list[str] = Field(default_factory=list)
    story_outcome: StoryOutcome | None = None
    #: Measured active seconds. ``None`` when the runtime was not measurable.
    active_seconds: int | None = None
    #: WP-128. The core estimate the day was planned at — the same number Home
    #: and the plan showed — so the ending can set the measured minutes beside it.
    estimated_core_seconds: int | None = None
    # WP-79. All additive and defaulted: a recap persisted before WP-79 reads
    # with none of them, and the client derives nothing it was not sent.
    #: Steps the learner completed (not skipped) — the honest count shown
    #: when ``active_seconds`` is not measurable.
    steps_done: int = 0
    words: list[RecapWord] = Field(default_factory=list)
    mood: RecapMood | None = None
    keepsake: RecapKeepsake | None = None
    teaser: RecapTeaser | None = None
    #: The story-written teaser only (engine or resolution), never an authored
    #: line: WP-80's morning push reads this key and calls it the engine's.
    teaser_fr: str | None = None
    #: The CEFR estimate when this recap was written; the next recap compares.
    level: str | None = None
    level_up: RecapLevelUp | None = None
    #: WP-L6 §2.2: the auto-throttle is on — «Cette semaine, on consolide.»
    consolidating: bool = False
    #: WP-L8: once a week at the Seal, from a *measured* forecast only.
    forecast_line: RecapForecastLine | None = None
    #: WP-94: ``passed`` / ``failed`` when today was a «Numéro spécial».
    epreuve_result: Literal["passed", "failed"] | None = None
    #: WP-94: the engine's pass (or kind fail) line, in a character's voice.
    epreuve_line_fr: str | None = None
    #: WP-95: can-do ids this day pressed into the Carnet (first stamps only).
    can_dos_stamped: list[str] = Field(default_factory=list)
    #: WP-97: the margin notes today's page printed (a consequence paid back).
    margin_notes: list[MarginNote] = Field(default_factory=list)
    #: WP-96: «Fin du chapitre» — today closed a chapter.
    chapter_closed: RecapChapterClosed | None = None
    #: WP-96: «Tome N» — today closed the season.
    season_finished: RecapSeasonFinished | None = None
    #: «Demain»: the threads tomorrow may follow, when the season's plan leaves
    #: the learner a choice; ``None`` on every other day.
    tomorrow: RecapTomorrow | None = None


class RetryHint(JourneyModel):
    allowed: bool
    after_seconds: int


class CastIntroEntry(JourneyModel):
    """WP-75. One face of the cast, introduced on the learner's first day.

    ``character_id`` names a directory under
    ``web-frontend/public/assets/serial/characters/``; ``role_native`` and
    ``line_native`` are in the learner's language, ``line_fr`` is one short A1
    line the character says.
    """

    character_id: str
    name: str
    role_native: str
    line_fr: str
    line_native: str


class StreakView(JourneyModel):
    """WP-80. The practice streak, checked against the learner's local date.

    ``days`` is 0 the moment a day was missed without a banked «jour de
    relâche»; ``freeze_used_on`` is the local day the last one covered.
    """

    days: int
    today_done: bool
    freeze_available: bool
    freeze_used_on: date | None = None


class EntreTempsItem(JourneyModel):
    """WP-99. One off-screen beat the cast lived while the learner was away."""

    text_fr: str
    date: str | None = None
    character_id: str | None = None


class LapsedLetter(JourneyModel):
    """WP-99. A letter that went cold during the absence."""

    mission_id: str
    correspondent_name: str | None = None


class AbsenceView(JourneyModel):
    """WP-99 «Pendant votre absence». Present from two missed days, else ``null``.

    ``greeting_fr`` is the scene's own line for the gap (the engine writes
    ``script_payload.absence``), ``null`` when there is none; ``entre_temps`` is
    at most five beats, oldest first, since the last finished day.
    """

    days: int
    greeting_fr: str | None = None
    #: Pilot P9: up to two lines in the learner's interface language — where the story
    #: stood when they left (the last played day's stored end summary, then its open
    #: hook). Empty when no summary is stored.
    where_left: list[str] = Field(default_factory=list)
    entre_temps: list[EntreTempsItem] = Field(default_factory=list)
    lapsed_letters: list[LapsedLetter] = Field(default_factory=list)


class SeasonPremiereView(JourneyModel):
    """WP-98/99. Today's scene opens a season: «Nouvelle saison»."""

    number: int
    title_fr: str
    logline_fr: str | None = None


class InterludeView(JourneyModel):
    """WP-98/99. The story is between seasons, named honestly, with its return date."""

    returns_on: str | None = None
    reason_fr: str | None = None


class MasteryToday(JourneyModel):
    """WP-S7: mastery earned on the journey's local day."""

    held_concept_ids: list[int] = Field(default_factory=list)
    tested_out_concept_ids: list[int] = Field(default_factory=list)


class TimeExtension(JourneyModel):
    """WP-128 — one optional extension of the day, with its own estimate.

    ``words`` (the drill), ``letter`` (one Courrier reply), ``forge`` (La Forge's
    block), ``reading`` (the «Lecture») and ``desk`` (a Revue desk). None of them
    is part of the core the rhythm budgets, and none is a completion requirement.
    ``in_day``: planned inside today's journey (Soutenu/Intensif's folded forge
    and «Lecture», a desk); otherwise an activity of its own, offered beside it.
    """

    kind: Literal["words", "letter", "forge", "reading", "desk"]
    seconds: int
    in_day: bool = False


class DayTimeEstimate(JourneyModel):
    """WP-128 — the one estimate every surface shows: Home, the entry, the plan, the ending.

    ``core_seconds`` is the recommended core path — the story and its practice —
    which the selected rhythm (``budget_seconds``) budgets. ``basis`` says where
    it comes from: ``plan`` (today's planned day) or ``forecast`` (before the
    day is planned: the learner's recent planned cores, else the rhythm's prior).
    ``longer_day``: the story alone does not fit the rhythm; it is planned
    whole, never cut, and said before the learner starts.
    """

    budget_seconds: int
    core_seconds: int
    basis: Literal["plan", "forecast"]
    longer_day: bool = False
    extensions: list[TimeExtension] = Field(default_factory=list)


class JourneySnapshot(JourneyModel):
    #: Current learner estimate, independent of the persisted scene's band.
    learner_level: str | None = None
    id: str
    contract_version: ContractVersion = CONTRACT_VERSION
    revision: int
    status: JourneyStatus
    local_date: date
    timezone: str
    budget_seconds: BudgetSeconds = BUDGET_SECONDS
    estimated_active_seconds: int
    current_step_id: str | None = None
    scenario: ScenarioDescriptor
    steps: list[PublicStep] = Field(default_factory=list)
    recap: JourneyRecap | None = None
    retry: RetryHint | None = None
    #: WP-66. Which kind of day this is: ``standard``, ``letter``,
    #: ``listening``, ``reprise`` or ``short``. A free string on the wire on
    #: purpose — a client that meets a shape a newer server deals must render
    #: the steps it was sent, not refuse the day. Journeys planned before
    #: WP-66 read ``standard``, which is what they are.
    day_shape: str = "standard"
    #: WP-75. Three faces, one line each — only on the learner's first
    #: (authored) day; ``None`` on every other day and on every journey
    #: planned before WP-75.
    cast_intro: list[CastIntroEntry] | None = None
    #: STORY-ORIENTATION: on the learner's first season day, the situation (who
    #: they are, where) and how to play, in their language. Null every other day.
    story_premise_native: str | None = None
    story_how_native: str | None = None
    #: WP-80. Additive; ``None`` only when the learner row is unreadable.
    streak: StreakView | None = None
    #: WP-80. Whole local days with no practice before this day. From 2, the
    #: day is labelled «Reprise en douceur».
    missed_days: int = 0
    #: WP-D4. The edition this day played (the serial episode's
    #: ``episode_index + 1``; the learner's own day count when there is no
    #: episode). Its seal composition is fixed by this number.
    edition_no: int | None = None
    #: WP-S7. The rules that became held on this local day (a Seal ring each)
    #: and those among them that a test-out held. ``None`` with the flag off.
    mastery_today: MasteryToday | None = None
    #: WP-94. ``"epreuve"`` on a «Numéro spécial» day, else ``None``.
    special: Literal["epreuve"] | None = None
    #: WP-94. What the épreuve asks: its band and can-dos, in the learner's language.
    epreuve: EpreuveView | None = None
    #: WP-99. «Pendant votre absence» from two missed days, else ``None``.
    absence: AbsenceView | None = None
    #: WP-99. Set on the day whose scene opens a season.
    season_premiere: SeasonPremiereView | None = None
    #: WP-99. Set while the story is between seasons.
    interlude: InterludeView | None = None
    #: WP-128. The day's core estimate and its in-day extensions, from the plan.
    #: ``None`` for a journey not yet planned.
    time_estimate: DayTimeEstimate | None = None


class LegacyResume(JourneyModel):
    href: str
    session_id: str


class JourneyBecause(JourneyModel):
    """Why today's scene is this scene (WP-24, wired by WP-28).

    Structured, never a rendered sentence: the server names the mistake and the
    component writes the French. ``kind`` is the only field a renderer may
    branch on, and an unknown kind must print nothing rather than guess —
    ``app/services/journey_errata.py::ErrataTarget.as_because`` produces it and
    ``app/services/journey_planner.py::plan_because`` decides whether the plan
    actually kept the target it names.
    """

    #: ``"erratum"`` today. Deliberately a free string, like ``target_reason``.
    kind: str
    #: Machine-readable, e.g. ``"erratum:2f9c…"``. Telemetry, never printed.
    reason: str | None = None
    #: The mistake's own label, in the learner's control language where stored.
    label: str
    #: ``"une homme → un homme"``, when both halves were recorded.
    example: str | None = None


class ForgeEntry(JourneyModel):
    """WP-S4 — where «Forge today's rule» opens, and how the day carries it.

    ``folded``: Soutenu and Intensif carry the forge inside the day (a step in
    the Scène movement); Home then keeps «More practice» after the day.
    Léger and Régulier (``folded`` false) get the forge as the after-day chip.
    """

    href: str = FORGE_HREF
    concept_id: int | None = None
    budget_seconds: int
    folded: bool = False
    #: CONTINUE (owner, 2026-10-12): forge séances finished on the learner's own
    #: day, so Home's one Continue button moves on to the words once La Forge is done.
    blocks_today: int = 0


class HeadlineCastMember(JourneyModel):
    id: str
    name: str


class HeadlineArc(JourneyModel):
    """Red-thread design: where the gap is going and how far it is."""

    #: The gap's own title («Avant la fête»).
    gap_title_fr: str
    #: What it leads to, in the learner's words («Les 25 ans du Mistral»).
    title_fr: str
    #: The day it happens, as the pages say it («samedi»).
    when_fr: str
    #: Days until then (1 = tomorrow).
    days_left: int


class HeadlineStage(JourneyModel):
    """P12: where today's planned page plays, known before the day is opened: a tentpole's,
    or a gap day's once the night has written it (round 3: the prefetched scene's place)."""

    #: The page's key («t1.a»), as the Quartier's stage names it.
    key: str
    #: The place the page opens at (a season location id, «le_mistral»).
    location_id: str | None = None
    #: Each movement's place, in order; ``None`` where a movement names none.
    locations: list[str | None] = Field(default_factory=list)


class EpisodeHeadline(JourneyModel):
    """WP-109: today's episode as Home and the Feuilleton headline it."""

    edition_no: int | None = None
    #: #314: today is a re-read of an earlier page; the title is that page's.
    reread: bool = False
    #: The day's title when known: the scene's, or an authored tentpole's. A generated
    #: day not yet written has none — the teaser leads.
    title_fr: str | None = None
    #: Yesterday's «À suivre…».
    teaser_fr: str | None = None
    #: What it left open, as a whole sentence (#466): the line Home prints.
    teaser_open_fr: str | None = None
    season_title_fr: str | None = None
    #: ``STORY_DAY_CONTRACT``: the gap's destination and the days left to it; ``None``
    #: on a tentpole day, in a gap without one, and with the flag off.
    arc: HeadlineArc | None = None
    #: The episode's picture: the scene's first panel, else its opening place.
    image_url: str | None = None
    cast: list[HeadlineCastMember] = Field(default_factory=list)
    #: WP-116: the drawn cast's per-learner looks, e.g. ``{"camille_marchand": "f"}``.
    #: Only choices the learner has made; empty before them.
    cast_variants: dict[str, str] = Field(default_factory=dict)
    #: P12: where today's page plays, before the day is opened (Home's «Play in the Quartier»);
    #: ``None`` once the day is opened (the journey's own stage says it), and on a gap day.
    stage: HeadlineStage | None = None


#: The day's steps IN THEIR ORDER (owner, 1 Nov 2026: the scene, then La Forge,
#: then the words, then the seal). This literal is the one place the order is
#: written: ``app.services.daily_session.session_view`` lays the day out by it,
#: the generated ``types/generated/api.ts`` union keeps its order, and the
#: frontend's ``lib/day-order.ts`` is checked against that union
#: (``day-order.test.js``), as is the backend (``test_round3_daily_session``).
DaySessionStepKind = Literal["scene", "grammar", "words", "finish"]
#: :data:`DaySessionStepKind` as a tuple, for code that walks the day.
DAY_STEP_ORDER: tuple[str, ...] = get_args(DaySessionStepKind)
DaySessionStepState = Literal["done", "next", "todo"]
PaceName = Literal["ruhig", "normal", "schnell"]


class DaySessionStep(JourneyModel):
    """Round 3: one of the day's four steps, in order."""

    kind: DaySessionStepKind
    state: DaySessionStepState
    #: What the step still costs; 0 once done.
    minutes: int = 0
    #: Where the step opens. The scene has none: Home's own button starts it.
    href: str | None = None
    #: Words: the day's new words. Grammar: the séance's items.
    count: int | None = None
    #: Words only: new words still to meet today, and reviews waiting.
    new_left: int | None = None
    reviews: int | None = None


class DaySessionTally(JourneyModel):
    scenes: int = 0
    words: int = 0
    exercises: int = 0
    #: Phase 2 «Folge in Akten»: the acts the day opened, 0 to 3 (the Fertig
    #: screen says «2 Akte» for more than one).
    acts: int = 0
    #: The phase's number: the story's words read or heard today — each opened
    #: act's page, its character's lines and its ending (``story_reading``).
    story_words: int = 0


class DaySessionWeek(JourneyModel):
    """Issue 1102: the Done screen of every seventh finished day says a week is done."""

    #: The week just finished: 1 after seven finished days, 2 after fourteen.
    number: int
    #: Days finished so far.
    days: int
    #: Words the learner has met so far (their vocabulary's rows).
    words: int = 0


class DaySession(JourneyModel):
    """Round 3 (owner, 2026-10-14): the day as one sequence — Szene, Grammatik
    (La Forge), Wörter, Fertig (order: owner, 1 Nov 2026) — at the learner's pace. See ``app.services.daily_session``."""

    pace: PaceName
    steps: list[DaySessionStep]
    #: The step Home's one button opens; ``None`` once the day is done.
    next_kind: DaySessionStepKind | None = None
    minutes_left: int = 0
    done: bool = False
    tally: DaySessionTally
    #: Set on the Done screen of every seventh finished day (issue 1102), else ``None``.
    week: DaySessionWeek | None = None


class PaceOption(JourneyModel):
    pace: PaceName
    words: int
    rules_per_week: int
    exercises: int
    minutes_today: int
    minutes_week_8: int
    reviews_week_8: int
    #: Weeks to the goal level at this pace (an estimate).
    goal_weeks: float


class PaceOptions(JourneyModel):
    """Round 3: the Tempo sheet — what each pace costs and when it reaches the goal."""

    current: PaceName
    #: ``False`` while the learner never picked a pace (it is read off their words).
    chosen: bool
    goal: str
    words_left: int
    units_left: int
    options: list[PaceOption]


class PaceUpdate(JourneyRequest):
    pace: PaceName


class TodayEnvelope(JourneyModel):
    learner_level: str | None = None
    contract_version: ContractVersion = CONTRACT_VERSION
    enabled: bool
    control_language: ControlLanguage
    local_date: date
    timezone: str
    journey: JourneySnapshot | None = None
    available: ScenarioDescriptor | None = None
    legacy_resume: LegacyResume | None = None
    #: WP-16 / decision D-0. The one entry to the legacy exercise Séance, which
    #: is now the explicit «Plus de pratique» activity rather than the day's
    #: primary action. Carries the learner's current grammar focus when the
    #: scheduler has one, so the drill loop starts from a concept and never
    #: from "today". Additive: ``contract_version`` is unchanged.
    practice_href: str = PRACTICE_HREF
    #: WP-S4. La Forge's entry for today (``None`` with the capability off).
    forge: ForgeEntry | None = None
    #: WP-24 / WP-28. Why today's scene is this scene, when the plan actually
    #: kept a target that exists because of a recorded mistake. ``None`` means
    #: today owes nothing to an erratum and Home prints no line at all. Read
    #: from the persisted plan, never recomputed: the claim is about the scene
    #: the learner has, not about the queue as it stands this second.
    because: JourneyBecause | None = None
    #: WP-26. ``True`` when a prefetched scene is waiting for this learner, so
    #: the client knows the draft will be warm instead of inferring it from how
    #: fast the answer came back. A warm scene whose preconditions changed is
    #: still discarded at serve time, so this is a promise about the cache, not
    #: about the wire: the client must stay honest if the draft turns cold.
    is_warm: bool = False
    #: WP-80. The streak on this read, a missed day already settled.
    streak: StreakView | None = None
    #: WP-80. Whole local days with no practice before today.
    missed_days: int = 0
    #: WP-99. «Pendant votre absence» from two missed days, else ``None``
    #: (before today's journey exists too, so Home can say it first).
    absence: AbsenceView | None = None
    #: WP-99. Today's scene opens a season (``None`` before the journey exists).
    season_premiere: SeasonPremiereView | None = None
    #: WP-99. The story is between seasons, with its return date.
    interlude: InterludeView | None = None
    #: WP-109. Today's episode, headlined (``None`` once it is over, or with no story).
    headline: EpisodeHeadline | None = None
    #: WP-128. The one estimate Home shows: today's core (the plan's once the
    #: day is planned, else the forecast ``available.estimated_seconds`` says)
    #: and each optional extension with its own minutes.
    time_estimate: DayTimeEstimate | None = None
    #: Round 3. The day as one sequence at the learner's pace (``None`` with the
    #: journey off).
    session: DaySession | None = None


# ---------------------------------------------------------------------------
# Mutation results
# ---------------------------------------------------------------------------


class NextTurn(JourneyModel):
    step_id: str
    prompt: RespondPrompt


#: Provenance of ``character_reply_fr``. An authored line must never be
#: presented to the learner as a live model response (WP-06, ratified as an
#: additive field 2026-09-05). Optional so the frozen v1 fixtures still validate.
ReplySource = Literal["authored", "model", "none"]


class AttemptResult(JourneyModel):
    contract_version: ContractVersion = CONTRACT_VERSION
    evidence_ref: str
    task_outcome: TaskOutcome
    assistance_level: AssistanceLevel
    correction: JourneyCorrection | None = None
    character_reply_fr: str | None = None
    #: The reply as its speakers' lines, when several people answer; empty otherwise.
    character_lines: list[ThreadLine] = Field(default_factory=list)
    #: Where ``character_reply_fr`` came from. ``"none"`` when there is no reply.
    reply_source: ReplySource = "none"
    next_turn: NextTurn | None = None
    #: ``True`` means grading is retryable; the outcome is then ``unscored``.
    pending: bool = False
    #: The one verdict shape (#333): who checked this and whether it counts.
    check: VerdictView | None = None
    #: QA-CLOSE: a forgiven slip on a hit, named in one line in the learner's
    #: language («Richtig — kleiner Tippfehler: «appartement»»). Never a correction.
    slip_note_native: str | None = None
    #: WP-158: on the turn that closes a story reply, the one useful line the
    #: recap offers to hear and repeat aloud. ``None`` mid-conversation and
    #: while spoken replies are off.
    repeat_line_fr: str | None = None
    #: Le Quartier phase 1: what this answer staged on an authored season page.
    #: ``None`` on every other day.
    stage: AttemptStage | None = None
    journey: JourneySnapshot


class HelpResult(JourneyModel):
    contract_version: ContractVersion = CONTRACT_VERSION
    step_id: str
    help_kind: HelpKind
    content_fr: str | None = None
    content_native: str | None = None
    #: Recorded before the content is returned, never client-asserted.
    assistance_level: AssistanceLevel
    journey: JourneySnapshot


class CapabilitySummary(JourneyModel):
    capability_key: CapabilityKey
    title_native: str
    state: CapabilityState
    modalities: list[InputMode] = Field(default_factory=list)
    latest_qualifying_on: date | None = None
    evidence: list[CapabilityEvidence] = Field(default_factory=list)


class CapabilityProgress(JourneyModel):
    contract_version: ContractVersion = CONTRACT_VERSION
    rubric_version: str
    capabilities: list[CapabilitySummary] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# Error bodies
# ---------------------------------------------------------------------------


class JourneyErrorDetail(JourneyModel):
    model_config = ConfigDict(json_schema_serialization_defaults_required=False)
    code: JourneyErrorCode
    message: str
    current_revision: int | None = None
    refresh_href: str | None = None
    retry_after_seconds: int | None = None


class JourneyErrorBody(JourneyModel):
    detail: JourneyErrorDetail


# ---------------------------------------------------------------------------
# Request bodies
# ---------------------------------------------------------------------------


class ChoiceAttemptInput(JourneyRequest):
    mode: Literal["choice"] = "choice"
    option_id: str


class TilesAttemptInput(JourneyRequest):
    mode: Literal["tiles"] = "tiles"
    tile_ids: list[str] = Field(default_factory=list)


class TextAttemptInput(JourneyRequest):
    mode: Literal["text"] = "text"
    text: str


class VoiceAttemptInput(JourneyRequest):
    mode: Literal["voice"] = "voice"
    text: str
    #: Contract revision 1 (2026-09-05): optional and nullable. The existing
    #: ``POST /audio/transcribe`` endpoint is stateless and persists no
    #: transcript row, so there is no id to reference. When a client does send
    #: one, the service still refuses a reference it cannot attribute to the
    #: caller, so the ownership check turns on if persistence is ever added.
    transcript_ref: str | None = None


AttemptInput = Annotated[
    ChoiceAttemptInput | TilesAttemptInput | TextAttemptInput | VoiceAttemptInput,
    Field(discriminator="mode"),
]


class JourneyCreateRequest(JourneyRequest):
    mutation_id: str = Field(min_length=1, max_length=80)
    timezone: str = Field(default="UTC", max_length=64)
    #: WP-L6: accepted for older clients and **ignored** — the server sizes
    #: the day from the learner's rhythm (``users.daily_goal_minutes``), so a
    #: build that still sends 300 cannot pin a Régulier learner to five minutes.
    budget_seconds: BudgetSeconds | None = None
    preferred_input_mode: InputMode = InputMode.TEXT


class JourneyHelpRequest(JourneyRequest):
    mutation_id: str = Field(min_length=1, max_length=80)
    expected_revision: int
    help_kind: HelpKind


class JourneyAttemptRequest(JourneyRequest):
    mutation_id: str = Field(min_length=1, max_length=80)
    expected_revision: int
    input: AttemptInput


class JourneyAdvanceRequest(JourneyRequest):
    mutation_id: str = Field(min_length=1, max_length=80)
    expected_revision: int
    current_step_id: str
    #: P11 «Passer à la scène»: from a step before the day's unplayed scene, skip
    #: every step left before it (a rule card, a drill, La Forge) and open the
    #: scene. The skipped steps are not done: a rule card is not read, a drill
    #: item books no lapse and stays due.
    skip_to_scene: bool = False


class JourneyRevisionRequest(JourneyRequest):
    """Body for pause and resume."""

    mutation_id: str = Field(min_length=1, max_length=80)
    expected_revision: int


class JourneyFinishRequest(JourneyRequest):
    mutation_id: str = Field(min_length=1, max_length=80)
    expected_revision: int
    finish_kind: Literal["complete", "early"]


class JourneyRetryRequest(JourneyRequest):
    mutation_id: str = Field(min_length=1, max_length=80)


class JourneyTomorrowRequest(JourneyRequest):
    """«Demain»: the thread the learner picks for the season's next day, one of
    the finished recap's ``tomorrow.options``."""

    mutation_id: str = Field(min_length=1, max_length=80)
    expected_revision: int
    premise_id: str = Field(min_length=1, max_length=80)


class JourneyChoiceRequest(JourneyRequest):
    """Le Quartier phase 1: a gesture that is not an answer — the learner walks out
    (``walk_out``, ``at`` the panel they left during), answers a text while away
    (``margaux_text``, with their ``text``), or talks to someone in the room
    (``talk``, ``to`` whom; no ``text`` for the hello). Allowed after the day is
    finished too: the walk after the end card is where most talk happens."""

    mutation_id: str = Field(min_length=1, max_length=80)
    storylet_id: str = Field(min_length=1, max_length=80)
    at: str | None = Field(default=None, max_length=80)
    to: str | None = Field(default=None, max_length=80)
    text: str | None = Field(default=None, max_length=500)


class StageLearned(JourneyModel):
    """Something the learner now knows from what they were told."""

    id: str
    text_fr: str
    text_native: str | None = None


class JourneyChoiceResult(JourneyModel):
    contract_version: ContractVersion = CONTRACT_VERSION
    storylet_id: str
    #: What is said back, in order, each panel with its id (``talk.margaux.odile``;
    #: ``talk.<who>.slip`` first when the learner used the other register).
    beats: list[StagePanel] = Field(default_factory=list)
    #: Help only, never shown first: what the learner might say next.
    chips: list[str] = Field(default_factory=list)
    #: The line the engine heard (an intent id); ``None`` when it heard none.
    heard: str | None = None
    learned: list[StageLearned] = Field(default_factory=list)
    #: The season flags this gesture sets (folded into the season when a day settles).
    sets: dict[str, bool | int | str] = Field(default_factory=dict)
    #: Everyone the learner may talk to today, their hello as things now stand.
    people: list[StagePerson] = Field(default_factory=list)
    #: P12: what the learner said to someone (``talk`` with a ``text``), corrected by the
    #: model-free rule pass: at most one edit with its note in the learner's language;
    #: ``None`` when the rules find nothing.
    correction: JourneyCorrection | None = None


# ---------------------------------------------------------------------------
# WP-91 «Les voix»: one line of a step, spoken in its character's voice
# ---------------------------------------------------------------------------


class LineAudioRequest(JourneyRequest):
    """``POST /daily-journeys/{journey_id}/steps/{step_id}/line-audio``.

    ``text_fr`` must be a line that actually appears in that step for this
    learner (404 otherwise): the route never speaks arbitrary text.
    ``character_id`` is a hint for which speaker is meant when two say the same
    words; the voice is always the server's, from the line it matched.
    """

    text_fr: str = Field(min_length=1, max_length=600)
    character_id: str | None = Field(default=None, max_length=80)


class LineAudioResult(JourneyModel):
    """``ready`` carries the clip to fetch; ``disabled`` means "use the device
    voice" (audio off on this deployment, the provider unavailable, or the
    learner's daily cap near). The four other fields are present only when
    ``ready``."""

    model_config = ConfigDict(json_schema_serialization_defaults_required=False)

    status: Literal["ready", "disabled"]
    clip_id: str | None = None
    content_type: str | None = None
    voice: str | None = None
    cached: bool | None = None

    @model_serializer(mode="wrap")
    def _only_what_the_status_carries(self, handler: Any):
        data = handler(self)
        if isinstance(data, dict) and self.status != "ready":
            return {"status": self.status}
        return data


__all__ = [
    "AttemptStage",
    "JourneyChoiceRequest",
    "JourneyChoiceResult",
    "SceneStage",
    "StageCueLine",
    "StageHook",
    "StageLearned",
    "StageLine",
    "StageMovement",
    "StagePanel",
    "StagePerson",
    "StageStorylet",
    "StageTurn",
    "LineAudioRequest",
    "LineAudioResult",
    "CastIntroEntry",
    "AttemptInput",
    "AttemptResult",
    "BUDGET_SECONDS",
    "CONTRACT_VERSION",
    "CapabilityEvidence",
    "CapabilityProgress",
    "CapabilitySummary",
    "ChoiceAttemptInput",
    "HelpResult",
    "JourneyAdvanceRequest",
    "JourneyAttemptRequest",
    "JourneyBecause",
    "JourneyCorrection",
    "JourneyCreateRequest",
    "JourneyErrorBody",
    "JourneyErrorDetail",
    "JourneyFinishRequest",
    "JourneyHelpRequest",
    "JourneyRecap",
    "JourneyRetryRequest",
    "JourneyRevisionRequest",
    "JourneySnapshot",
    "JourneyTomorrowRequest",
    "LegacyResume",
    "NextFocus",
    "NextTurn",
    "PracticedTarget",
    "PublicStep",
    "RecallOption",
    "RecallPrompt",
    "RecallStep",
    "ReplySource",
    "ResolutionPrompt",
    "ResolutionStep",
    "RespondLetter",
    "RespondPrompt",
    "RespondStep",
    "RetryHint",
    "MarginNote",
    "RecapChapterClosed",
    "RecapSeasonFinished",
    "RecapTomorrow",
    "RecapTomorrowOption",
    "ScenePrompt",
    "SceneStep",
    "ScenarioDescriptor",
    "StoryOutcome",
    "TargetRef",
    "TextAttemptInput",
    "ThreadExchange",
    "TilesAttemptInput",
    "TodayEnvelope",
    "VoiceAttemptInput",
]
