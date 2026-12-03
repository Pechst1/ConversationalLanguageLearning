"""WP-30 — «Le journal de bord»: the learner writes the recap.

Every recap in the app so far was written *for* the learner. The evidence says
that is the weakest of the three retrieval formats: free recall beats cued
recall beats recognition, and retrieval practice buys nothing at all over plain
restudy **unless corrective feedback follows**. So this package does both halves
or it does neither — the learner writes 2–4 sentences from memory about
yesterday's scene, with the scene text hidden, and what they wrote is corrected.

Five properties, each with a test:

* **The scene is not on screen while they write.** The offer carries a *cue*
  (who, where, which evening) and no authored line. :class:`JournalCue` has no
  field that could hold one, and the reveal is a separate object the router only
  attaches once ``entry_text`` exists.
* **Two scores, never one.** Content recall — did they remember the commitment
  and how the evening ended — is measured against the scene's stored facts by
  :func:`score_content_recall`, deterministically, and lives in its own column.
  The French is graded by the Séance corrector. Merging them would let good
  grammar hide a forgotten promise, which is precisely the thing worth knowing.
* **One correction in the foreground.** Through the journey's own policy
  (:func:`app.services.journey_learning.select_foreground_correction`), so the
  journal cannot be a second, louder corrector. The full list is returned as
  well and the client shows it on demand; a stored "strict" preference is never
  silently downgraded to nothing.
* **Failure is a state, not a verdict.** No provider, no concept to check
  against, or a provider that does not answer ⇒ ``assessment_status =
  "unavailable"``. The learner's text is kept, no erratum is invented, no
  vocabulary is credited, and the screen says so in French.
* **The story is read, never written.** Scene facts come from the journey's own
  public snapshot fields, from what the scene showed on screen
  (:func:`app.services.scene_ledger.on_screen`) and from
  :func:`app.services.living_story.story_context`, which is a pure read. Nothing here
  touches serial state, ``private_task``, or the living-story thread.

Spacing follows the same evidence: +1 day for the entry, +7 days for a one-line
follow-up whose answer is the ``used_again_later`` signal — the only number that
says a memory survived a week rather than a sitting.
"""
from __future__ import annotations

import os
import re
import time
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta
from functools import lru_cache
from typing import Any
from uuid import UUID

from loguru import logger
from sqlalchemy.orm import Session

from app.db.models.daily_journey import DailyJourney, DailyJourneyStep
from app.db.models.grammar import GrammarConcept
from app.db.models.journal import JournalEntry
from app.db.models.progress import UserVocabularyProgress
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.services import correction_contract, scene_ledger, scene_record, verdicts
from app.services.atelier import AtelierCorrectionService
from app.services.atelier_correction_cost import bound_learner_answer
from app.services.chrome_language import user_mother_tongue
from app.services.closing_filler import (
    is_closing_filler,
    is_memory_praise,
    is_stock_exit_reply,
    scene_fact,
)
from app.services.daily_journey import asked_line, local_date_for
from app.services.error_memory import ErrorMemoryService
from app.services.journey_contracts import Correction, JourneyStatus, StepKind
from app.services.journey_learning import (
    build_correction,
    fold_for_comparison,
    select_foreground_correction,
    validate_correction,
)
from app.services.learner_facts import looks_misspelled, reads_as_sentence
from app.services.pilot_events import PilotEventService
from app.services.progress import vocabulary_due_filter
from app.services.vocabulary_credit import VocabularyCreditService

JOURNAL_VERSION = "journal-v1"
RECALL_VERSION = "journal-recall-v1"

#: The pilot-ledger event types. ``scripts/pilot_digest.py`` reads them by name
#: exactly as it reads ``atelier_correction`` and ``placement_grading``.
JOURNAL_EVENT_TYPE = "journal_correction"
JOURNAL_FOLLOWUP_EVENT_TYPE = "journal_followup"

#: The entry is offered the day *after* the scene: the interval is the point.
RECALL_OFFSET_DAYS = 1
#: And the same scene is asked about again a week later, in one line.
FOLLOWUP_OFFSET_DAYS = 7

#: How far back the offer will reach for an un-journalled scene. A learner who
#: comes back after a fortnight is asked about a scene they can plausibly still
#: recall, not about the last one that happens to have no entry.
RECALL_WINDOW_DAYS = 14
#: And how long the +7 follow-up stays askable before it stops being a week.
FOLLOWUP_WINDOW_DAYS = 14

#: Ceiling on the learner text sent to the paid checker, shared with the Séance
#: correction so one pasted document cannot size a paid request.
ENTRY_MAX_CHARS = 1200
#: The follow-up is one line by construction.
FOLLOWUP_MAX_CHARS = 400

#: Below this the entry is not a recap. Two sentences is the brief's floor and
#: this is the word count that reliably carries two.
MIN_ENTRY_WORDS = 8

#: A fact with more cues than this needs two of them to count as recalled; a
#: short fact needs one. Otherwise a single common noun would "prove" a memory.
CUE_THRESHOLD_WIDTH = 2

#: Function words and the auxiliaries carry no evidence of recall. Kept
#: deliberately small: every word removed here is a word a learner cannot get
#: credit for remembering, so the list holds only what any French sentence
#: contains regardless of what happened in the scene.
_STOPWORDS = frozenset(
    """
    a ai as ait aux avec avais avait avez avions avons avoir ayant ce ces cet cette
    chez comme dans de des du elle elles en encore est etaient etais etait etant ete
    etes etre eux fait faire fais font ici il ils je la le les leur leurs lui ma mais
    me mes moi mon ne nos notre nous ont on ou par pas peu peut pour qu que qui quoi
    sa se ses soit son sommes sont suis sur ta te tes toi ton tout tous toute toutes
    tres tu un une vais vas vos votre vous y bien alors apres aussi
    """.split()
)

#: A cue and a written word are the same word when they fold identically, or
#: when one is a prefix of the other by at most this many characters. French
#: inflection is mostly suffixal — *rapporter / rapporté / rapportés* — and a
#: recall check that insisted on the infinitive would fail every learner who
#: wrote the sentence correctly.
CUE_SUFFIX_TOLERANCE = 3
#: Below this length a prefix match is noise (*port* / *portefeuille*).
CUE_STEM_FLOOR = 4


def cue_matches(cue: str, token: str) -> bool:
    """Whether one written token evidences one cue."""
    if not cue or not token:
        return False
    if cue == token:
        return True
    shorter, longer = (cue, token) if len(cue) <= len(token) else (token, cue)
    if len(shorter) < CUE_STEM_FLOOR:
        return False
    if len(longer) - len(shorter) > CUE_SUFFIX_TOLERANCE:
        return False
    return longer.startswith(shorter)


# ---------------------------------------------------------------------------
# Text handling
# ---------------------------------------------------------------------------


def _tokens(value: str | None) -> list[str]:
    """Folded content tokens. Accents, case and iOS smart quotes are gone."""
    return [token for token in fold_for_comparison(value).split() if token]


def content_cues(value: str | None, *, given: set[str] | None = None) -> list[str]:
    """The tokens of ``value`` that could evidence recall.

    ``given`` is what the learner was *told* — the character's name and the
    place. Those are on the prompt, so writing them back proves nothing and they
    are removed rather than counted.
    """
    skip = set(given or ())
    seen: list[str] = []
    for token in _tokens(value):
        if len(token) < 3 or token in _STOPWORDS or token in skip or token in seen:
            continue
        seen.append(token)
    return seen


def word_forms(word: VocabularyWord) -> set[str]:
    """Folded surface forms that count as "the learner used this word"."""
    forms = {
        fold_for_comparison(candidate)
        for candidate in (word.word, word.normalized_word, word.french_translation)
        if candidate
    }
    return {form for form in forms if form}


def french_only(text: Any) -> str:
    """``text`` stripped, or ``""`` when it is not French (#336).

    Every line the Journal prints as the scene (a quoted fact, the character's
    line, the reveal) is French by contract. Several of the scene's stored fields
    are not: ``objective_native`` and ``setup_native`` are the *learner's* language,
    and a re-read day's objective begins «Today, we re-read.». They sat one
    attribute away from ``text_fr`` and nothing checked which language a string was
    in before it was printed as Camille's quote. This is that check, in one place:
    a string a foreign-function-word count says is English or German is dropped,
    never translated or shown.
    """
    from app.services.season.turns import reply_is_not_french

    value = str(text or "").strip()
    return "" if value and reply_is_not_french(value) else value


def is_reprise_journey(journey: DailyJourney) -> bool:
    """A lost season day that re-read an old page: no scene of its own to recall."""
    from app.services.season.reprise import REPRISE_FALLBACK_KIND

    selection = journey.plan_selection if isinstance(journey.plan_selection, dict) else {}
    marker = selection.get("generation_fallback")
    return isinstance(marker, dict) and marker.get("kind") == REPRISE_FALLBACK_KIND


def sentence_count(text: str) -> int:
    parts = [part for part in re.split(r"[.!?…]+", str(text or "")) if part.strip()]
    return len(parts)


# ---------------------------------------------------------------------------
# Scene facts — read from public paths, snapshotted at offer time
# ---------------------------------------------------------------------------


@dataclass(frozen=True, slots=True)
class SceneFact:
    """One thing the scene established that a recap could remember."""

    key: str
    kind: str
    text_fr: str
    cues: tuple[str, ...]
    #: Who said it on screen, for a line of the scene (#1081); ``None`` for anything else.
    speaker_name: str | None = None

    def as_dict(self) -> dict[str, Any]:
        out = {
            "key": self.key,
            "kind": self.kind,
            "text_fr": self.text_fr,
            "cues": list(self.cues),
        }
        if self.speaker_name:
            out["speaker_name"] = self.speaker_name
        return out

    @property
    def needed_cues(self) -> int:
        return 2 if len(self.cues) > CUE_THRESHOLD_WIDTH else 1


# ROOT CAUSE #145/#539/#597: what counts as a closing caption or an exit stub (and not
# an event of the scene) is decided once, in ``closing_filler``; the Journal reads it.


#: The scene's own lines a retell is held to, at most, so a long scene is not scored out of ten.
_SAID_FACTS = 2
_SCENE_LINES = 2


def _said_in_scene(journey: DailyJourney) -> list[tuple[str, str, str, str | None]]:
    """What was said on screen: ``(key, kind, text, speaker)``, the learner's facts first.

    #622: ``callback_fr`` is the hook, the line that opens tomorrow, and on the 9 Nov walk
    it said «L'appartement est un souvenir de ta grand-mère» on a day at the notary's.
    What the scene kept is in its record, read through ``scene_ledger.on_screen``.

    #918/#971: whose line it is decides whether it may be a target. A character's line is
    the scene's. A learner's reply is held to only as the checked correction of it
    (:func:`_their_sentence`), never as they typed it: «Je pense elle est une femme très
    fort…» was listed as a detail to remember, and a retell that repeated the learner's
    own replies scored «everything the scene kept».

    #1081: a scene detail is one sentence one person said (``scene_ledger.spoken_lines``),
    never a turn's words run together. A reply of five voices was held to as «Tu as peur de
    Marchand. Merci. Merci. Et Marchand signe à dix heures. Oui.», and quoted as one
    thing the cue's character said. A sentence too thin to be remembered («Merci.»,
    «Oui.») is no detail, and a sentence said twice is one.

    #1121: nor is a piece of a sentence or a line that quotes a word back
    (:func:`reads_as_detail`): the scene's events go before them.
    """

    character = str((journey.scenario_snapshot or {}).get("character_name") or "").strip() or None
    said: list[tuple[str, str, str, str | None]] = []
    lines: list[tuple[str, str, str, str | None]] = []
    seen: set[str] = set()
    for step in sorted(journey.steps or [], key=lambda item: item.ordinal):
        shown = scene_ledger.on_screen(step)
        for fact in shown["established"]:
            at = fact.get("at")
            turn = shown["turns"][at] if isinstance(at, int) and 0 <= at < len(shown["turns"]) else {}
            line = _their_sentence(turn)
            if line and reads_as_detail(line):
                said.append((f"said:{fact.get('key') or at}", "said", line, None))
        for index, turn in enumerate(shown["turns"]):
            if turn["stock_exit"] or is_stock_exit_reply(turn["character"]):
                continue
            count = 0
            for spoken in turn["lines"]:
                said_lines = scene_ledger.sentences(spoken["text_fr"])
                reaction = _reaction_to(turn.get("noticed_word"), said_lines)
                for at, sentence in enumerate(said_lines):
                    folded = _fold_line(sentence)
                    if (
                        at in reaction
                        or sentence.endswith("?")
                        or folded in seen
                        or not reads_as_sentence(sentence)
                        or not reads_as_detail(sentence)
                        or is_closing_filler(sentence)
                    ):
                        continue
                    seen.add(folded)
                    lines.append(
                        (f"scene:{step.ordinal}:{index}:{count}", "scene", sentence, spoken["speaker_name"] or character)
                    )
                    count += 1
    return said[-_SAID_FACTS:] + _from_different_turns(lines, _SCENE_LINES)


def _reaction_to(word: Any, said: list[str]) -> set[int]:
    """Which of a line's sentences are its reaction to the reviewed word the turn noticed
    (#1121): the first sentence that quotes the word back and the one right after it
    («Tiens, « carte » ! Tu l'as bien retenu.»), whatever words the praise is in.

    The reaction is marked on the turn (``scene_ledger.on_screen``, ``noticed_word``), not
    recognised by its words. A line that names the word without quoting it («Odile a cassé
    un verre hier.») reacted to nothing, and keeps every sentence."""

    cues = content_cues(str(word or "")) or _tokens(str(word or ""))
    if not cues:
        return set()
    for at, sentence in enumerate(said):
        quoted = " ".join(re.findall(r"[«“\"„‹]([^»”\"‹›]*)[»”\"›]", sentence))
        tokens = _tokens(quoted)
        if quoted and all(any(cue_matches(cue, token) for token in tokens) for cue in cues):
            return {at, at + 1}
    return set()


def _from_different_turns(
    lines: list[tuple[str, str, str, str | None]], limit: int
) -> list[tuple[str, str, str, str | None]]:
    """The scene's last ``limit`` details, one per turn first (#1081 review): a scene's
    final reply is often its goodbye, and two of its sentences are no two moments of
    the scene. A turn gives a second sentence only when the scene has too few turns."""

    def turn_of(line: tuple[str, str, str, str | None]) -> str:
        return line[0].rsplit(":", 1)[0]

    picked: list[int] = []
    turns: set[str] = set()
    for at in range(len(lines) - 1, -1, -1):
        if len(picked) < limit and turn_of(lines[at]) not in turns:
            picked.append(at)
            turns.add(turn_of(lines[at]))
    for at in range(len(lines) - 1, -1, -1):
        if len(picked) < limit and at not in picked:
            picked.append(at)
    return [lines[at] for at in sorted(picked)]


def _fold_line(text: Any) -> str:
    """A line as it reads aloud: no case, no accents, no punctuation («Dix heures» and
    «« Dix heures »» are one line)."""

    return " ".join(_tokens(str(text or "")))


def _their_sentence(turn: dict[str, Any]) -> str:
    """The learner's fact in French that was checked: the corrected reply of a turn the
    check read, else nothing.

    Never the quote as typed (#971): a reply with no correction is not a reply known to
    be right (the check may have failed, #333, or let a slip through, #919), and the
    Journal shows its targets as what the scene kept. A fact's ``fact_fr`` is a note for
    the writers («L'apprenant a faim»), never something to show them either."""

    if not turn.get("checked", True):
        return ""
    line = str(turn.get("corrected_fr") or "").strip()
    return line if reads_as_sentence(line) and not looks_misspelled(line) else ""


def scene_lines(journey: DailyJourney) -> list[str] | None:
    """Everything said in the scene: its setup, its opening line, every character line
    (questions included) and every reply of the learner, as typed and as corrected.

    What a retell is checked *against* for made-up events (:func:`invented_clauses`), never
    what it is held to: the targets stay the few lines :func:`scene_facts_for` keeps, and a
    learner's reply is one only once checked and corrected (#971). The learner's replies
    are here because a first-person retell tells what *they* said: «Je ne veux pas vendre
    la carte» remembers their «Non, je ne vends pas la carte», and calling it made up took
    its words out of the score and the confirmation away from a true retell (review of
    #1009). ``None`` for a scene with no record of its turns (a day from before the
    record): known only by its setup and its hook, it cannot tell a retell's own words
    from an invention."""

    lines: list[str] = []
    said = False
    for step in sorted(journey.steps or [], key=lambda item: item.ordinal):
        prompt = step.public_prompt if isinstance(step.public_prompt, dict) else {}
        for key in ("setup_fr", "character_line_fr"):
            line = french_only(prompt.get(key))
            if line:
                lines.append(line)
        for turn in scene_ledger.on_screen(step)["turns"]:
            if turn["stock_exit"] or is_stock_exit_reply(turn["character"]):
                continue
            line = french_only(turn["character"])
            if line:
                lines.append(line)
                said = True
            lines.extend(
                reply
                for reply in (turn["learner"].strip(), turn["corrected_fr"].strip())
                if reply
            )
    return lines if said else None


def scene_facts_for(
    journey: DailyJourney, *, story_context: dict[str, Any] | None = None
) -> list[SceneFact]:
    """What this scene established.

    What was said in it comes first, then what the story remembers from this episode.
    How the evening ended is the hook's field, so it counts only when the scene left no
    record of its own (a day from before the record). The situation the scene set up is
    the last resort.

    #1138: the card names the scene by its title, so a detail made only of the title's
    words («La valise est vide» under «Lila et la valise vide») is no detail: the card
    said it. The title's words stay in a detail's cues, so it is held to as many words as
    before, and never count as remembered (:func:`given_by_cue`).
    """
    scenario = dict(journey.scenario_snapshot or {})
    recap = dict(journey.recap_snapshot or {})
    names = set(content_cues(" ".join(str(scenario.get(key) or "") for key in _CUE_NAMES)))
    titled = set(content_cues(scene_title(journey), given=names))

    def cues_of(text: str) -> tuple[str, ...]:
        cues = tuple(content_cues(text, given=names))
        return cues if set(cues) - titled else ()

    facts: list[SceneFact] = []

    for key, kind, line, speaker in _said_in_scene(journey) if scene_record.enabled() else []:
        text_fr = french_only(line)
        cues = cues_of(text_fr)
        if cues and all(fact.text_fr != text_fr for fact in facts):
            facts.append(SceneFact(key=key, kind=kind, text_fr=text_fr, cues=cues, speaker_name=speaker))

    outcome = recap.get("story_outcome") or {}
    callback = french_only(outcome.get("callback_fr"))
    if (not facts or not scene_record.enabled()) and callback and not is_closing_filler(callback):
        facts.append(
            SceneFact(
                key="outcome",
                kind="outcome",
                text_fr=callback,
                cues=cues_of(callback),
            )
        )

    episode_id = str(journey.serial_episode_id or "") or None
    for raw in (story_context or {}).get("commitments") or []:
        if not isinstance(raw, dict):
            continue
        summary = french_only(raw.get("summary_fr") or raw.get("summary"))
        if not summary:
            continue
        # Only this scene's commitments. A promise made three evenings ago is
        # not what "did you remember what happened yesterday" is asking about.
        source = str(raw.get("episode_id") or raw.get("source_episode_id") or "")
        if episode_id and source and source != episode_id:
            continue
        cues = cues_of(summary)
        if not cues:
            continue
        facts.append(
            SceneFact(
                key=f"commitment:{raw.get('id') or len(facts)}",
                kind="commitment",
                text_fr=summary,
                cues=cues,
            )
        )

    if not facts:
        # Last resort so a scene always has something to be recalled against: the
        # situation the scene set up, in French. Not ``objective_native``: that is
        # an instruction in the learner's language, not something that happened,
        # and never *in addition* to real story facts (it is a paraphrase of them).
        premise = ""
        for step in sorted(journey.steps or [], key=lambda item: item.ordinal):
            if StepKind(step.kind) is StepKind.SCENE:
                premise = french_only((step.public_prompt or {}).get("setup_fr"))
                break
        cues = cues_of(premise)
        # #1081: a page planned before #1074 has its title for a setup; a heading is no event.
        if cues and _fold_line(premise) != _fold_line(scenario.get("title_fr")):
            facts.append(SceneFact(key="setup", kind="setup", text_fr=premise, cues=cues))

    return facts


def scene_title(journey: DailyJourney) -> str | None:
    """The scene's one name in the Journal: the card's label and the reveal's heading (#1138).

    The card called «Lila et la valise vide» by its place («L'appartement de Marin et
    Lila»), where a scene's name reads, and the reveal by its title: two names for one
    scene, from two builders reading two fields. Both read this."""

    return french_only((journey.scenario_snapshot or {}).get("title_fr")) or None


#: The names the card shows the learner before they write (who, where): never a cue.
_CUE_NAMES = ("character_name", "location_name")


def given_by_cue(cue: dict[str, Any] | None) -> set[str]:
    """The words the card gave away: its names (who, where) and the scene's title
    (#1138). A retell that copies them recalls nothing (:func:`score_content_recall`)."""

    cue = cue if isinstance(cue, dict) else {}
    return set(content_cues(" ".join(str(cue.get(key) or "") for key in (*_CUE_NAMES, "title_fr"))))


def scene_cue(journey: DailyJourney, *, today: date) -> dict[str, Any]:
    """What the learner is shown *before* writing. No authored scene text.

    Who, where, which scene and how long ago. The setup and the character's lines are
    the scene's text, and a free-recall prompt that shows them is a copying exercise.
    The title is the scene's name (#1138), the one the reveal is headed with: it is on
    the card so the learner knows which evening is meant, and its words are given
    (:func:`given_by_cue`), so copying it remembers nothing.
    """
    scenario = dict(journey.scenario_snapshot or {})
    scene_day = journey.local_date
    return {
        "character_name": scenario.get("character_name") or None,
        "location_name": scenario.get("location_name") or None,
        "title_fr": scene_title(journey),
        "scene_date": scene_day.isoformat() if scene_day else None,
        "days_ago": (today - scene_day).days if scene_day else None,
    }


def entry_cue(entry: JournalEntry) -> dict[str, Any]:
    """An entry's stored cue as the card shows it. An entry offered before #1138 stored
    no title; it takes the title its stored reveal is headed with, so its card and its
    reveal name the scene the same way too."""

    cue = dict(entry.cue or {}) if isinstance(entry.cue, dict) else {}
    if not cue.get("title_fr"):
        reveal = entry.scene_reveal if isinstance(entry.scene_reveal, dict) else {}
        cue["title_fr"] = french_only(reveal.get("title_fr")) or None
    return cue


def recall_kept(entry: JournalEntry) -> list[dict[str, Any]]:
    """The details ``entry``'s recall check holds a retell to, as it scores them: the
    ones «The scene as it was» marks (#1063)."""

    return recall_targets(list(entry.scene_facts or []), given=given_by_cue(entry_cue(entry)))


def followup_line(entry: JournalEntry) -> str:
    """The week-later question for ``entry``, as it is shown and as the checker is told
    (#1121): its scene's name and its person, both read from the entry's own cue.

    The line asked «Et la semaine dernière, avec Camille Marchand ?» and, once answered,
    the next due scene's «… avec Lila Bonnet ?»: a different person on every render and
    never a word about which evening was meant. An entry offered before this kept its
    line without the scene's name; it is said again from its cue."""

    cue = entry_cue(entry)
    return followup_prompt(cue.get("character_name"), title=cue.get("title_fr"))


def scene_reveal(journey: DailyJourney) -> dict[str, Any]:
    """The scene as it was, shown only after the learner has written.

    #1081: its opening line with who says it, then every line the scene said after it, each
    with its own speaker (``scene_ledger.spoken_lines``), once (:func:`reveal_view`)."""
    scenario = dict(journey.scenario_snapshot or {})
    recap = dict(journey.recap_snapshot or {})
    character = str(scenario.get("character_name") or "").strip() or None
    setup_fr = ""
    character_line_fr = ""
    opener: dict[str, Any] = {}
    steps = sorted(journey.steps or [], key=lambda item: item.ordinal)
    for step in steps:
        if StepKind(step.kind) is not StepKind.SCENE:
            continue
        prompt = dict(step.public_prompt or {})
        setup_fr = french_only(prompt.get("setup_fr"))
        character_line_fr = french_only(prompt.get("character_line_fr"))
        opener = asked_line(prompt) or {}
        break
    lines: list[dict[str, Any]] = []
    for step in steps:
        for turn in scene_ledger.on_screen(step)["turns"]:
            if turn["stock_exit"] or is_stock_exit_reply(turn["character"]):
                continue
            for spoken in turn["lines"]:
                text = french_only(spoken["text_fr"])
                if text:
                    lines.append({"speaker_name": spoken["speaker_name"] or character, "text_fr": text})
    return reveal_view(
        {
            "title_fr": scene_title(journey),
            "setup_fr": setup_fr or None,
            "character_line_fr": character_line_fr or None,
            "character_line_speaker": (opener.get("speaker_name") or character) if character_line_fr else None,
            "lines": lines,
            "callback_fr": french_only(scene_fact((recap.get("story_outcome") or {}).get("callback_fr"))) or None,
        }
    )


#: How many of the scene's lines «The scene as it was» prints, at most.
_REVEAL_LINES = 16


def reveal_view(
    stored: dict[str, Any] | None, *, kept: list[dict[str, Any]] | None = None
) -> dict[str, Any]:
    """«The scene as it was» as the learner reads it: the title as its heading only, and
    every other line once, in the order the screen prints them (#1081).

    An authored page planned before #1074 had its title for its setup and its opening
    line, and the Journal printed «Dix heures», «Dix heures», «« Dix heures »». Read on
    every view, so a reveal stored before this reads the same.

    #1063: ``kept`` is what the recall check held the retell to (:func:`recall_targets`).
    Each comes back under ``kept`` with where the card prints it (``at``: ``"line:3"``,
    ``"setup"``, ``"character_line"``, ``"callback"``), or ``None`` when no printed line
    holds it (a commitment, the learner's own corrected reply), so the card prints it too.
    The walk's card counted one line and quoted two others, and the two cards read as
    disagreeing about what the scene kept."""

    stored = dict(stored or {})
    title = french_only(stored.get("title_fr")) or None
    seen: set[str] = {_fold_line(title)} if title else set()

    def once(text: Any) -> str | None:
        line = str(text or "").strip()
        folded = _fold_line(line)
        if not folded or folded in seen:
            return None
        seen.add(folded)
        return line

    setup = once(stored.get("setup_fr"))
    character_line = once(stored.get("character_line_fr"))
    lines: list[dict[str, Any]] = []
    for raw in stored.get("lines") or []:
        if not isinstance(raw, dict) or len(lines) >= _REVEAL_LINES:
            continue
        text = once(raw.get("text_fr"))
        if text:
            lines.append({"speaker_name": str(raw.get("speaker_name") or "").strip() or None, "text_fr": text})
    speaker = str(stored.get("character_line_speaker") or "").strip() or None
    callback = once(scene_fact(stored.get("callback_fr")))
    printed = [("setup", setup), ("character_line", character_line)]
    printed += [(f"line:{index}", line["text_fr"]) for index, line in enumerate(lines)]
    printed.append(("callback", callback))
    marked: list[dict[str, Any]] = []
    for raw in kept or []:
        text = str(raw.get("text_fr") or "").strip()
        folded = _fold_line(text)
        if not folded:
            continue
        at = next((where for where, line in printed if line and folded in _fold_line(line)), None)
        marked.append(
            {"text_fr": text, "speaker_name": str(raw.get("speaker_name") or "").strip() or None, "at": at}
        )
    return {
        "title_fr": title,
        "setup_fr": setup,
        "character_line_fr": character_line,
        "character_line_speaker": speaker if character_line else None,
        "lines": lines,
        "callback_fr": callback,
        "kept": marked,
    }


# ---------------------------------------------------------------------------
# Content recall — the half that is not grammar
# ---------------------------------------------------------------------------


@lru_cache(maxsize=1)
def _rarity_table() -> dict[str, int]:
    """Accent-folded core word -> how common it is (0 = A1 … 5 = C2).

    Read from the vendored core lexicon (lemmas and their inflected forms). A word
    the lexicon does not know is rarer than any word it does.
    """
    from app.services.lexical_coverage import BAND_ORDER, load_lexicon

    lexicon = load_lexicon()
    table: dict[str, int] = {}

    def put(word: str, band: str) -> None:
        key = fold_for_comparison(word)
        rank = BAND_ORDER.index(band) if band in BAND_ORDER else len(BAND_ORDER)
        if key and rank < table.get(key, len(BAND_ORDER) + 1):
            table[key] = rank

    for lemma, entry in lexicon.lemmas.items():
        put(lemma, str(entry.get("band") or ""))
    for form, lemma in lexicon.forms.items():
        entry = lexicon.lemmas.get(lemma)
        if entry:
            put(form, str(entry.get("band") or ""))
    return table


#: How rare a word the core lexicon does not know is, and how common its A1 words are.
_UNKNOWN_RANK = 6
_COMMONEST_RANK = 0


def anchor_cue(cues: list[str]) -> str | None:
    """The cue a fact turns on: its rarest word, the longest on a tie.

    «Marin se souvient que le sac chaud s’appelle une bouillotte» is about the
    *bouillotte*. A learner who writes the word has remembered the fact, whether or
    not they also repeat «sac» and «chaud» (#252: the check wanted the whole kept
    sentence, not the fact).
    """
    if not cues:
        return None
    table = _rarity_table()
    return max(cues, key=lambda cue: (table.get(cue, _UNKNOWN_RANK), len(cue)))


def _stands_out(anchor: str | None) -> bool:
    """Whether a fact's anchor is a word the fact can turn on (#1063): rarer than the
    words every beginner's sentence is made of.

    The anchor alone proves the memory because it is the word the fact is about
    (*bouillotte*). In a line made of first-year words («Votre grand-mère ne vous a rien
    dit») the anchor was only the longest of them, and «ma grand-mère» alone recalled the
    line: a common word alone proves nothing (:data:`CUE_THRESHOLD_WIDTH`)."""

    if anchor is None:
        return False
    return _rarity_table().get(anchor, _UNKNOWN_RANK) > _COMMONEST_RANK


#: A clause is judged for made-up content only when it says this much: two content words
#: are a paraphrase as often as an invention, so they are never called made up.
INVENTED_MIN_CUES = 3

_CLAUSE_SPLIT = re.compile(
    r"[.!?…;:,«»()\n]+|\s(?:et|puis|mais|ou|donc|alors|ensuite|parce\s+que|car)\s", re.IGNORECASE
)
_CLAUSE_EDGE = " '’\"-"

#: Words that frame a memory rather than tell one: when (*hier*, *l'année dernière*), why
#: (*à cause de*), who said it (*j'ai dit*, *il a demandé*) and what was wanted (*je ne
#: veux pas*). A retell says them in its own way, so they are never what makes a clause
#: made up: «Marin était triste à cause de son père décédé l'année dernière» retells «Oui,
#: il y a un an… je suis triste» (review of #1009).
_FRAME_WORDS = frozenset(
    """
    hier aujourd hui demain matin soir nuit jour jours journee semaine semaines mois annee
    annees dernier derniere derniers dernieres prochain prochaine avant depuis pendant
    quand puis ensuite toujours jamais souvent maintenant deja longtemps moment fois
    cause parce pourquoi comment donc car enfin
    dit dis dire disait demande demander demandait repond repondu repondre raconte
    raconter explique pense penser crois croit sais sait savoir
    veux veut voulais voulait vouloir voudrais peux pouvoir pouvais pouvait dois doit
    devoir devais devait faut
    """.split()
)
#: Two forms of one verb share at least this much of their start (*vend-re* / *vend-s*).
_SHARED_STEM = CUE_STEM_FLOOR


def _backs(cue: str, word: str) -> bool:
    """Whether a word of the scene backs a cue of the retell: the recall match, or two
    inflections of one stem («vendre» / «vends»). Looser than :func:`cue_matches` on
    purpose: a miss here calls a true memory made up."""

    if cue_matches(cue, word):
        return True
    stem = len(os.path.commonprefix([cue, word]))
    return (
        stem >= _SHARED_STEM
        and len(cue) - stem <= CUE_SUFFIX_TOLERANCE
        and len(word) - stem <= CUE_SUFFIX_TOLERANCE
    )


def _clauses(text: str) -> list[str]:
    parts = _CLAUSE_SPLIT.split(f" {text or ''} ")
    return [part.strip(_CLAUSE_EDGE) for part in parts if part.strip(_CLAUSE_EDGE)]


def invented_clauses(
    text: str, scene: list[str], *, given: set[str] | None = None
) -> list[str]:
    """The clauses of a retell that the scene does not back: made-up events.

    #918: «… puis le chat a mangé un perroquet» was from another day. A clause with at
    least :data:`INVENTED_MIN_CUES` content words of which fewer than half appear anywhere
    in ``scene`` (everything the scene said, :func:`scene_lines`) is not a memory of it.
    Short clauses, the names the learner was given and the words that only frame a
    memory (:data:`_FRAME_WORDS`) are never judged.
    """
    skip = {fold_for_comparison(word) for word in given or ()} | _FRAME_WORDS
    backing = set(content_cues(" ".join(scene)))
    invented: list[str] = []
    for clause in _clauses(text):
        cues = content_cues(clause, given=skip)
        if len(cues) < INVENTED_MIN_CUES:
            continue
        backed = [cue for cue in cues if any(_backs(cue, word) for word in backing)]
        if 2 * len(backed) < len(cues):
            invented.append(clause)
    return invented


def counted_cues(cues: list[str]) -> list[str]:
    """The cues of a kept line a retell can be credited with (#1063).

    The words that only frame a memory (:data:`_FRAME_WORDS`) prove none: a retell says
    «Marchand a dit» in its own way, so it never recalls «… ne vous a rien dit» with
    «dit». :func:`invented_clauses` already holds them out of what makes a clause made
    up; the score holds them out of what makes a line recalled. A line made of nothing
    else keeps them, or it could never be recalled at all.

    How *many* hits a line needs is still read from its full width (review of #1077):
    «Hier, le café a fermé» needs two words, and «café» alone is not two.
    """
    content = [cue for cue in cues if cue not in _FRAME_WORDS]
    return content or list(cues)


def _written_words(text: str) -> list[set[str]]:
    """The retell's words, each as the folded tokens it is written with: «grand-mère»
    is one word of two tokens, «n'est» one word of two."""

    words = [set(_tokens(word)) for word in str(text or "").split()]
    return [word for word in words if word]


def evidenced_cues(cues: list[str], words: list[set[str]]) -> list[str]:
    """The cues the retell evidences, each by a written word of its own (#1063).

    One written word is one memory. «ma grand-mère» folds to «grand» and «mere», and
    counting both let one word meet the two cues a long line needs. A maximum matching
    of cues to the words that back them, so a word that could back two cues is spent
    where it leaves the most cues backed."""

    owner: dict[int, str] = {}

    def place(cue: str, tried: set[int]) -> bool:
        for index, word in enumerate(words):
            if index in tried or not any(cue_matches(cue, token) for token in word):
                continue
            tried.add(index)
            if index not in owner or place(owner[index], tried):
                owner[index] = cue
                return True
        return False

    for cue in cues:
        place(cue, set())
    backed = set(owner.values())
    return [cue for cue in cues if cue in backed]


#: Quotation marks: a detail with one inside quotes a word back (#1121).
_QUOTE_MARKS = "«»“”\"„‹›"
_DETAIL_EDGE = " «»“”\"„‹›'’-–—…"


def reads_as_detail(text: Any) -> bool:
    """Whether a line can be a detail a retell is held to (#1121): one whole sentence, in
    the speaker's own words.

    A piece of a sentence that «…» cut off («ça me touche.») is no sentence, and a line
    that quotes a word back («Tiens, « café », tu t'en souviens.», «« Vide », oui…»)
    echoes what the learner said rather than telling what happened: the 28 Nov walk was
    held to both, and the pigeon and the name on the card counted for nothing. Read where
    the details are chosen (:func:`scene_facts_for`) and where a stored entry's details
    are scored (:func:`score_content_recall`), so an entry offered before this reads the
    same."""

    line = str(text or "").strip().strip(_DETAIL_EDGE)
    if not line:
        return False
    if line[0].isalpha() and line[0].islower():
        return False
    # #1121 (2 Dec walk): nor the praise half of a reaction to the learner's word («Tu l'as
    # bien retenu.»), in a turn stored before the reaction was marked on it.
    return not any(mark in line for mark in _QUOTE_MARKS) and not is_memory_praise(line)


def recall_targets(
    facts: list[dict[str, Any]] | None, *, given: set[str] | None = None
) -> list[dict[str, Any]]:
    """The stored details a retell is held to, in order: the ones the check scores and the
    ones «The scene as it was» marks (#1063), read through one rule.

    Entries offered before #336 may hold an English instruction as a «fact», and before
    #1121 a fragment or a quoted word as a line of the scene. A detail made only of the
    words the card ``given`` (#1138) is no target either."""

    told = set(given or ())
    targets: list[dict[str, Any]] = []
    for raw in facts or []:
        if not isinstance(raw, dict) or not french_only(raw.get("text_fr")):
            continue
        if not [cue for cue in raw.get("cues") or [] if cue and cue not in told]:
            continue
        if raw.get("kind") in {"scene", "said"} and not reads_as_detail(raw.get("text_fr")):
            continue
        targets.append(raw)
    return targets


def score_content_recall(
    text: str,
    facts: list[dict[str, Any]],
    *,
    scene: list[str] | None = None,
    given: set[str] | None = None,
) -> dict[str, Any]:
    """How much of the scene the writing actually remembered.

    Deterministic and cheap on purpose: this is a *content* measure, and paying
    a model to decide whether "le livre" refers to the promised book would make
    the one honest number in the package depend on a provider being up.

    A scene with no stored facts scores ``None``, not zero. "We had nothing to
    check against" and "they remembered nothing" are different sentences.

    ``scene`` is everything the scene said (:func:`scene_lines`). A clause it does not
    back (:func:`invented_clauses`) is listed as ``invented`` and its words prove no
    memory: «le chat a mangé un perroquet» does not recall the scene's parrot photo
    (#918). Without ``scene`` nothing is called invented.
    """
    support = list(scene or []) + [str(raw.get("text_fr") or "") for raw in facts or []]
    told = set(given or ())
    invented = invented_clauses(text, support, given=given) if scene else []
    kept = text or ""
    for clause in invented:
        kept = kept.replace(clause, " ")
    words = _written_words(kept)
    matched: list[dict[str, Any]] = []
    missed: list[dict[str, Any]] = []
    for raw in recall_targets(facts, given=told):
        cues = [str(cue) for cue in raw.get("cues") or [] if cue]
        # #1138: a word the card showed (the scene's title) proves no memory, and a detail
        # is never held to more of its words than the card left the learner to recall.
        # #1063: nor is a word that only frames a memory, and one written word is one hit;
        # how many hits a detail needs is still read from all of its words.
        countable = counted_cues([cue for cue in cues if cue not in told])
        needed = min(2 if len(cues) > CUE_THRESHOLD_WIDTH else 1, len(countable))
        hits = evidenced_cues(countable, words)
        entry = {
            "key": raw.get("key"),
            "kind": raw.get("kind"),
            "text_fr": raw.get("text_fr"),
            "cues_hit": hits,
        }
        if raw.get("speaker_name"):
            entry["speaker_name"] = raw["speaker_name"]
        anchor = anchor_cue(countable)
        # The fact's own word is evidence enough when it is one (:func:`_stands_out`);
        # otherwise the usual cue count.
        anchored = _stands_out(anchor) and any(
            cue_matches(str(anchor), token) for word in words for token in word
        )
        recalled = len(hits) >= needed or anchored
        (matched if recalled else missed).append(entry)

    total = len(matched) + len(missed)
    if total == 0:
        return {
            "version": RECALL_VERSION,
            "status": "no_facts",
            "score": None,
            "matched": [],
            "missed": [],
            "facts_total": 0,
            "invented": invented,
        }
    return {
        "version": RECALL_VERSION,
        "status": "scored",
        "score": round(len(matched) / total, 3),
        "matched": matched,
        "missed": missed,
        "facts_total": total,
        "invented": invented,
    }


# ---------------------------------------------------------------------------
# The character's one line
# ---------------------------------------------------------------------------


#: How the journal's characters speak to the learner. The scenes they come out
#: of use «tu» (the owner's decision, #144), so a line pasted next to a scene
#: quote («Ton ordre habituel : un café») must not switch to «vous». One place
#: to change it until #144 gives the whole app a single per-language setting.
JOURNAL_ADDRESS = "tu"

_REACTION_FORMS = {
    "tu": {
        "remembered": "Tu n’as pas oublié",
        "looks": "te regarde",
        "i_said": "Je t’ai dit",
        "you_said": "Tu m’as dit",
    },
    "vous": {
        "remembered": "Vous n’avez pas oublié",
        "looks": "vous regarde",
        "i_said": "Je vous ai dit",
        "you_said": "Vous m’avez dit",
    },
}


def character_reaction(
    *,
    character_name: str | None,
    recall: dict[str, Any],
    address: str = JOURNAL_ADDRESS,
    checked: bool = True,
) -> str | None:
    """One line, about the *content*, composed from public story context.

    Authored rather than generated: a second paid call for one sentence would
    double the package's per-entry cost and add a second failure mode to a line
    that has exactly three things to say. What it says is real — it names the
    fact the learner remembered, or the one they did not — and it never praises
    a recap that recalled nothing.

    ``address`` is the register the line speaks in; it must agree with the
    scene fact it quotes, which is written in the scene's own register.

    ``None`` when there is nothing honest to say (no facts, or no name to say it
    with). An empty compliment is worse than silence.

    #918/#971: «Oui, c’est bien comme ça que ça s’est passé» is a verdict, so it is said
    only of a retell that recalled every fact, invented nothing and was ``checked``. A
    retell that missed something hears what it missed; one whose check failed (#333) or
    that made something up is confirmed by no one.
    """
    name = str(character_name or "").strip()
    if not name or recall.get("status") != "scored":
        return None
    forms = _REACTION_FORMS.get(address, _REACTION_FORMS[JOURNAL_ADDRESS])
    matched = list(recall.get("matched") or [])
    missed = list(recall.get("missed") or [])

    def short(fact: dict[str, Any]) -> str:
        text = french_only(fact.get("text_fr")).rstrip(".…")
        return text[:90]

    matched = [item for item in matched if short(item)]
    missed = [item for item in missed if short(item)]
    vouches = checked and not recall.get("invented")
    commitments = [item for item in matched if item.get("kind") == "commitment"]
    if commitments and vouches:
        return f"{name} hoche la tête. « {forms['remembered']} : {short(commitments[0])}. »"
    if matched and not missed and vouches:
        return f"{name} sourit. « Oui, c’est bien comme ça que ça s’est passé. »"
    if missed:
        said_by = _whose_words(missed[0], name=name, forms=forms)
        if said_by is None:
            return f"{name} {forms['looks']}. « Il manque quelque chose : {short(missed[0])}. »"
        # #1121: a line said in the scene is quoted as said, never pasted after «:» as the
        # character's new sentence («Il manque quelque chose : Je crois que Lila veut…»).
        line = french_only(missed[0].get("text_fr"))[:90].rstrip()
        line = line if line.endswith(("!", "?", ".", "…")) else f"{line}."
        return f"{name} {forms['looks']}. « Il manque quelque chose. {said_by} : “{line}” »"
    return None


def _whose_words(fact: dict[str, Any], *, name: str, forms: dict[str, str]) -> str | None:
    """Who said a missed detail, as the character names them: themself («Je t’ai dit»),
    the learner («Tu m’as dit», a checked reply of theirs) or another person («Lila Bonnet
    a dit», #1081). ``None`` for what nobody said (the hook, a commitment, the setup)."""

    kind = fact.get("kind")
    if kind == "said":
        return forms["you_said"]
    if kind != "scene":
        return None
    speaker = str(fact.get("speaker_name") or "").strip()
    if not speaker or speaker.casefold() in name.casefold() or name.casefold() in speaker.casefold():
        return forms["i_said"]
    return f"{speaker} a dit"


#: What the checker is told the retell was (the Séance corrector's ``prompt``).
RETELL_BRIEF = (
    "Le journal de bord : la personne raconte de mémoire, en deux à quatre "
    "phrases, ce qui s’est passé dans la scène de la veille. Corrigez le "
    "français ; ne jugez pas ce dont elle se souvient."
)


def followup_brief(question: str | None) -> str:
    """What the checker is told the week-later answer was (#1151)."""

    asked = f" à la question « {question.strip()} »" if str(question or "").strip() else ""
    return (
        f"Le journal de bord, une semaine plus tard : la personne répond en une phrase{asked}, "
        "de mémoire, sur une scène d’il y a une semaine. Corrigez le français ; ne jugez pas "
        "ce dont elle se souvient."
    )


def followup_prompt(character_name: str | None, *, title: str | None = None) -> str:
    """The +7-day line. One question, no scene text, no options.

    #1121: it names the scene by its title, the name the card and the reveal call it by
    (#1138), so the learner knows which evening a week ago is meant."""
    name = str(character_name or "").strip()
    scene = french_only(title)
    if name and scene:
        return f"Et la semaine dernière, « {scene} », avec {name} ?"
    if scene:
        return f"Et la semaine dernière, « {scene} » : que s’est-il passé ?"
    if name:
        return f"Et la semaine dernière, avec {name} ?"
    return "Et la semaine dernière, que s’est-il passé ?"


# ---------------------------------------------------------------------------
# Cost
# ---------------------------------------------------------------------------


def record_journal_cost(
    db: Session,
    result: Any,
    *,
    user_id: UUID | None,
    entry_id: UUID | None,
    answer_truncated: bool = False,
) -> None:
    """One priced pilot-ledger row per real journal correction call.

    Same policy as :func:`app.services.atelier_correction_cost.record_correction_cost`
    and its placement sibling: the provider's own usage metadata, written
    through the caller's transaction, never committed here, and every telemetry
    failure swallowed — a learner must never lose their entry to a bookkeeping
    error. Its own event type because the digest's cost-per-surface line cannot
    tell a journal entry from a Séance check otherwise.
    """
    try:
        PilotEventService(db).record(
            JOURNAL_EVENT_TYPE,
            user_id=user_id,
            entity_type="journal_entry",
            entity_id=entry_id,
            payload={
                "provider": getattr(result, "provider", None),
                "model": getattr(result, "model", None),
                "prompt_tokens": int(getattr(result, "prompt_tokens", 0) or 0),
                "completion_tokens": int(getattr(result, "completion_tokens", 0) or 0),
                "total_tokens": int(getattr(result, "total_tokens", 0) or 0),
                "answer_truncated": bool(answer_truncated),
            },
            cost_usd=float(getattr(result, "cost", 0.0) or 0.0),
        )
    except Exception:  # pragma: no cover - defensive
        logger.warning("Journal correction cost row could not be written")


class _JournalCorrector(AtelierCorrectionService):
    """The Séance corrector, billed to the journal's own ledger line.

    One overridden hook and nothing else: the correction itself — the prompt,
    the schema, the no-op erratum filter, the ``fallback_used`` honesty rule —
    is the Séance's, so the journal cannot drift into being a second corrector
    with its own opinions about French.
    """

    def __init__(
        self,
        db: Session,
        *,
        user_id: UUID | None,
        entry_id: UUID | None,
        llm_service: Any = None,
        request_timeout: float | None = None,
    ) -> None:
        super().__init__(db, llm_service=llm_service)
        self._journal_user_id = user_id
        self._journal_entry_id = entry_id
        #: What is left of the Journal's check budget for this call (#1062).
        self._journal_request_timeout = request_timeout
        #: How many real paid calls this instance made. Read by the tests that
        #: pin "one priced event per correction call".
        self.paid_calls = 0

    def _correction_request_timeout(self) -> float:  # type: ignore[override]
        window = super()._correction_request_timeout()
        if self._journal_request_timeout is None:
            return window
        return min(window, self._journal_request_timeout)

    def _record_correction_cost(self, result: Any) -> None:  # type: ignore[override]
        self.paid_calls += 1
        record_journal_cost(
            self.db,
            result,
            user_id=self._journal_user_id,
            entry_id=self._journal_entry_id,
            answer_truncated=bool(getattr(self, "_answer_truncated", False)),
        )


# ---------------------------------------------------------------------------
# The service
# ---------------------------------------------------------------------------


#: Failure reasons asking again can never change (#754): no model, nothing to anchor on.
_NOT_RETRYABLE = frozenset({"no_model", "no_check_target"})

#: How long one Journal write (or «Check again») may spend on the full check, every call
#: included (#1062). The browser stops waiting at ``JOURNAL_CHECK_TIMEOUT_MS`` in
#: ``web-frontend/services/api.ts``; a check that outlasts it leaves the learner on «The
#: entry could not be sent» while the server saves the entry anyway. The second call only
#: gets what the first one left, and ``tests/test_journal_slips_1062.py`` pins the client's
#: wait above this budget, so moving either number has to move both.
CHECK_BUDGET_SECONDS = 75.0
#: The least a second call is worth starting with: a provider that just spent the budget
#: timing out will not answer in less.
RETRY_FLOOR_SECONDS = 10.0


def _monotonic() -> float:
    return time.monotonic()


def _utcnow() -> datetime:
    return datetime.now(UTC)


class JournalService:
    """Offer, write, correct and follow up on one learner's journal."""

    def __init__(self, db: Session, *, llm_service: Any = None) -> None:
        self.db = db
        self._llm_service = llm_service

    # -- schedule ---------------------------------------------------------

    def _timezone_for(self, user: User) -> str:
        journey = (
            self.db.query(DailyJourney)
            .filter(DailyJourney.user_id == user.id)
            .order_by(DailyJourney.local_date.desc())
            .first()
        )
        return str(getattr(journey, "timezone", None) or "UTC")

    def today_for(self, user: User, *, now: datetime | None = None) -> date:
        return local_date_for(self._timezone_for(user), now=now)

    def recallable_journeys(self, user: User, *, today: date) -> list[DailyJourney]:
        """Finished scenes old enough to be recalled and young enough to matter."""
        newest = today - timedelta(days=RECALL_OFFSET_DAYS)
        oldest = today - timedelta(days=RECALL_WINDOW_DAYS)
        rows = (
            self.db.query(DailyJourney)
            .filter(
                DailyJourney.user_id == user.id,
                DailyJourney.status.in_(
                    [str(JourneyStatus.COMPLETED), str(JourneyStatus.ENDED_EARLY)]
                ),
                DailyJourney.local_date <= newest,
                DailyJourney.local_date >= oldest,
            )
            .order_by(DailyJourney.local_date.desc())
            .all()
        )
        return [journey for journey in rows if not is_reprise_journey(journey)]

    def entry_for_journey(self, user: User, journey_id: UUID) -> JournalEntry | None:
        return (
            self.db.query(JournalEntry)
            .filter(
                JournalEntry.user_id == user.id,
                JournalEntry.journey_id == journey_id,
            )
            .first()
        )

    def open_entry(self, user: User) -> JournalEntry | None:
        """The offered-but-unwritten entry, if there is one."""
        return (
            self.db.query(JournalEntry)
            .filter(JournalEntry.user_id == user.id, JournalEntry.status == "offered")
            .order_by(JournalEntry.offered_on.desc())
            .first()
        )

    def _story_context(self, user: User) -> dict[str, Any]:
        from app.services.living_story import story_context

        try:
            return story_context(self.db, user)
        except Exception:  # pragma: no cover - the story is optional context
            logger.warning("Journal could not read story context; facts fall back")
            return {}

    def newest_unasked_scene(
        self, user: User, *, today: date
    ) -> tuple[DailyJourney, list[SceneFact]] | None:
        """The newest finished scene with no entry yet *and* something to recall.

        The one place that decides which scene the Journal asks about. It reads
        the journey log, the same rows the Feuilleton lists episodes from, and
        nothing the Journal stored earlier. A scene that established nothing a
        recap could remember (no outcome, no commitment, no setup) is passed
        over: asking about it can only produce «nothing noted to recall» (#444).
        """
        context: dict[str, Any] | None = None
        for journey in self.recallable_journeys(user, today=today):
            if self.entry_for_journey(user, journey.id) is not None:
                continue
            if context is None:
                context = self._story_context(user)
            facts = scene_facts_for(journey, story_context=context)
            if facts:
                return journey, facts
        return None

    def _open_entry_is_current(
        self, entry: JournalEntry, *, newest: DailyJourney | None, today: date
    ) -> bool:
        """Whether an offered-but-unwritten entry still asks about «yesterday».

        An offer is a cache of "the newest scene", so it is only as good as that
        scene is still the newest: a newer finished scene, a scene that has left
        the recall window, or a scene with nothing to recall all retire it.
        """
        if not entry.scene_facts:
            return False
        if entry.scene_date < today - timedelta(days=RECALL_WINDOW_DAYS):
            return False
        return newest is None or newest.local_date <= entry.scene_date

    def offer(self, user: User, *, now: datetime | None = None) -> JournalEntry | None:
        """The entry to write today, creating it on first ask. Idempotent.

        Returns ``None`` when nothing is due: no finished scene old enough, or
        every candidate already has an entry. Nothing is invented to fill the
        tab — an empty journal is a true statement about a learner's week.
        """
        today = self.today_for(user, now=now)
        newest = self.newest_unasked_scene(user, today=today)
        existing = self.open_entry(user)
        if existing is not None:
            if self._open_entry_is_current(
                existing, newest=newest[0] if newest else None, today=today
            ):
                return existing
            # Left unwritten while the story moved on: closed, never carried to
            # a later day under a cue that still says «Yesterday» (#444).
            existing.status = "expired"
            self.db.add(existing)
            self.db.commit()
        if newest is None:
            return None
        journey, facts = newest
        return self._create(user, journey, facts, today=today)

    def _create(
        self, user: User, journey: DailyJourney, facts: list[SceneFact], *, today: date
    ) -> JournalEntry:
        scene_day = journey.local_date
        entry = JournalEntry(
            user_id=user.id,
            journey_id=journey.id,
            status="offered",
            version=JOURNAL_VERSION,
            scene_date=scene_day,
            offered_on=scene_day + timedelta(days=RECALL_OFFSET_DAYS),
            followup_due_on=scene_day + timedelta(days=FOLLOWUP_OFFSET_DAYS),
            cue=scene_cue(journey, today=today),
            scene_facts=[fact.as_dict() for fact in facts],
            scene_reveal=scene_reveal(journey),
            correction={},
            content_recall={},
            vocabulary_credit={},
            errata_ids=[],
            followup_recall={},
            followup_prompt_fr=followup_prompt(
                (journey.scenario_snapshot or {}).get("character_name"), title=scene_title(journey)
            ),
        )
        self.db.add(entry)
        self.db.commit()
        self.db.refresh(entry)
        return entry

    def followup_due(self, user: User, *, now: datetime | None = None) -> JournalEntry | None:
        """The written entry whose week is up and whose line is unanswered.

        One week-later line a day (#1121). With two scenes due, answering the first put the
        second's line in its place: «… avec Camille Marchand ?» became «… avec Lila
        Bonnet ?» under the answer, a different person on every render. The next one waits
        for tomorrow, when it is the day's one question."""
        timezone = self._timezone_for(user)
        today = local_date_for(timezone, now=now)
        if self._followup_answered_on(user, today, timezone=timezone):
            return None
        return (
            self.db.query(JournalEntry)
            .filter(
                JournalEntry.user_id == user.id,
                JournalEntry.status.in_(["written", "unavailable"]),
                JournalEntry.followup_answered_at.is_(None),
                JournalEntry.followup_due_on <= today,
                JournalEntry.followup_due_on >= today - timedelta(days=FOLLOWUP_WINDOW_DAYS),
            )
            .order_by(JournalEntry.followup_due_on.asc())
            .first()
        )

    def _followup_answered_on(self, user: User, day: date, *, timezone: str) -> bool:
        """Whether the learner answered a week-later line on their own calendar ``day``."""

        since = datetime.combine(day - timedelta(days=1), datetime.min.time(), tzinfo=UTC)
        answered = (
            self.db.query(JournalEntry.followup_answered_at)
            .filter(
                JournalEntry.user_id == user.id,
                JournalEntry.followup_answered_at.isnot(None),
                JournalEntry.followup_answered_at >= since,
            )
            .all()
        )
        for (moment,) in answered:
            moment = moment if moment.tzinfo else moment.replace(tzinfo=UTC)
            if local_date_for(timezone, now=moment) == day:
                return True
        return False

    # -- writing ----------------------------------------------------------

    def skip(self, entry: JournalEntry) -> JournalEntry:
        """The learner declined this scene. Recorded, so it is asked once."""
        if entry.status == "offered":
            entry.status = "skipped"
            self.db.add(entry)
            self.db.commit()
            self.db.refresh(entry)
        return entry

    def write(self, user: User, entry: JournalEntry, *, text: str) -> JournalEntry:
        """Store the recap, correct it, score its content, credit what it used.

        Idempotent: an entry that already carries text is returned untouched, so
        a retried request never buys a second paid correction.
        """
        if entry.status != "offered":
            return entry
        bounded, truncated = bound_learner_answer({"text": text}, max_chars=ENTRY_MAX_CHARS)
        written = str(bounded.get("text") or "").strip()
        if not written:
            return entry

        # Written first, and never rolled back by a grading failure.
        entry.entry_text = written
        entry.written_at = _utcnow()

        self._settle_correction(user, entry, written, truncated=truncated)

        recall = score_content_recall(
            written, list(entry.scene_facts or []), **self._scene_support(entry)
        )
        entry.content_recall = recall
        entry.recall_score = recall.get("score")
        self._react(entry)

        self.db.add(entry)
        self.db.commit()
        self.db.refresh(entry)
        return entry

    def retry_correction(self, user: User, entry: JournalEntry) -> JournalEntry:
        """Run the check again on text that is already stored.

        Only an entry whose check failed (``unavailable``) buys another call; a
        checked entry is returned untouched, so a double tap never pays twice.
        The learner's paragraph is never re-sent or edited, and the content half
        (recall, the character's line) does not depend on the provider, so it
        stays as it was.
        """
        retryable = entry.status == "unavailable" or bool((entry.correction or {}).get("retryable"))
        if not retryable or not str(entry.entry_text or "").strip():
            return entry
        bounded, truncated = bound_learner_answer(
            {"text": entry.entry_text}, max_chars=ENTRY_MAX_CHARS
        )
        self._settle_correction(
            user, entry, str(bounded.get("text") or entry.entry_text), truncated=truncated
        )
        # The recall stays as it was; whether the character may confirm it follows the check.
        self._react(entry)
        self.db.add(entry)
        self.db.commit()
        self.db.refresh(entry)
        return entry

    def _scene_support(self, entry: JournalEntry) -> dict[str, Any]:
        """What a retell of ``entry``'s scene is checked against for made-up events: every
        line the scene said, its reveal, and the names the cue gave away."""

        journey = self.db.get(DailyJourney, entry.journey_id) if entry.journey_id else None
        reveal = entry.scene_reveal if isinstance(entry.scene_reveal, dict) else {}
        scene = scene_lines(journey) if journey is not None else None
        if scene is not None:
            scene += [str(value) for value in reveal.values() if value]
        return {"scene": scene, "given": given_by_cue(entry_cue(entry))}

    def _react(self, entry: JournalEntry) -> None:
        """The character's line, from the stored recall and whether a model checked it."""

        entry.reaction_fr = character_reaction(
            character_name=(entry.cue or {}).get("character_name"),
            recall=dict(entry.content_recall or {}),
            checked=entry.assessment_status == "checked",
        )

    def _settle_correction(
        self, user: User, entry: JournalEntry, written: str, *, truncated: bool
    ) -> None:
        """Correct ``written`` and set everything that hangs off the verdict.

        Shared by the first write and the retry, so a retried check lands in
        exactly the state a first-time success would have (errata, credit,
        status) and the two cannot drift apart.
        """
        correction, by_model, paid_calls = self._check_french(user, entry, written, truncated=truncated)
        # #333: the row says who read it. Rules that ran after a failed call are not a check.
        entry.assessment_status = "checked" if by_model else "unavailable"
        entry.status = "written"
        entry.errata_ids = self._record_errata(user, entry, correction)
        if by_model:
            entry.vocabulary_credit = self._credit_vocabulary(user, entry, written, correction)
        else:
            # A model-free pass can find mistakes but cannot certify a sentence as
            # right, so it earns no "produced correctly" credit.
            entry.vocabulary_credit = {"status": "skipped", "reason": "deterministic_check_only"}

        previous_calls = int((entry.correction or {}).get("paid_calls") or 0)
        entry.correction = {
            **correction,
            "paid_calls": previous_calls + paid_calls,
        }
        verdicts.note_failure(
            self.db, surface="journal", verdict=verdicts.from_journal(entry.correction, text=written), user_id=user.id
        )

    def _check_french(
        self,
        user: User,
        entry: JournalEntry,
        written: str,
        *,
        truncated: bool,
        brief: str | None = None,
        item_id: str | None = None,
    ) -> tuple[dict[str, Any], bool, int]:
        """The Journal's one check of the learner's French: ``(correction, by_model, paid_calls)``.

        ROOT CAUSE #1151: the Journal takes written French in two places, the retell and
        the week-later answer, and each had its own check: the retell went to the model,
        the week-later answer to the rules only (#775), so «la regle numero un» came back
        «only the basic check ran» a minute after the retell got the full check. Both
        read this: the model with one more try inside the budget (#1062), then the
        shared rules when no model answered (#250/#252). ``brief`` and ``item_id`` say
        which of the two the model is reading.
        """
        started = _monotonic()
        ask = {"brief": brief, "item_id": item_id}
        correction, corrector = self._correct(
            user, entry, written, truncated=truncated, request_timeout=CHECK_BUDGET_SECONDS, **ask
        )
        paid_calls = int(getattr(corrector, "paid_calls", 0))
        left = CHECK_BUDGET_SECONDS - (_monotonic() - started)
        if (
            correction.get("assessment_status") != "checked"
            and self._failure_reason(user, entry, corrector) not in _NOT_RETRYABLE
            and left >= RETRY_FLOOR_SECONDS
        ):
            # #1062: one failed call is not the learner's result. The provider is called
            # with its own retries off, so the full check is asked once more before the
            # rules' partial list is shown, with only the time the first call left: the
            # learner's browser is still waiting for this one answer.
            correction, corrector = self._correct(
                user, entry, written, truncated=truncated, request_timeout=left, **ask
            )
            paid_calls += int(getattr(corrector, "paid_calls", 0))
        by_model = correction.get("assessment_status") == "checked"
        if by_model:
            correction = {**correction, "checker": "model"}
        else:
            # #250/#252: a model that fails (or a scene with no grammar point to anchor
            # it) is not a dead end. The shared model-free pass still marks the
            # learner's real mistakes; the card says what it checked and offers the
            # model again when a retry could help.
            reason = self._failure_reason(user, entry, corrector)
            correction = self._deterministic_correction(
                user, written, truncated=truncated, reason=reason
            )
        return correction, by_model, paid_calls

    def _deterministic_correction(
        self, user: User, text: str, *, truncated: bool, reason: str
    ) -> dict[str, Any]:
        """The correction when no model verdict exists: the shared model-free pass."""
        language = user_mother_tongue(user)
        edits = correction_contract.deterministic_edits(text)
        shaped = self._shape_correction(
            user,
            {
                "assessment_status": "checked",
                "errata": [correction_contract.to_erratum(e, language=language) for e in edits],
                "corrected_answer": correction_contract.apply_edits(text, edits),
                "verdict": "needs_revision" if edits else None,
            },
            text,
            truncated=truncated,
            merge_deterministic=False,
        )
        return {
            **shaped,
            "checker": "deterministic",
            "failure_reason": reason,
            "retryable": reason not in _NOT_RETRYABLE,
        }

    def _failure_reason(self, user: User, entry: JournalEntry, corrector: Any) -> str:
        """Why the check did not happen: ``no_model`` | ``no_check_target`` | ``timeout`` | ``model_error``.

        ``no_model`` (no checker is configured, #754 / #724) and ``no_check_target``
        (the scene taught no grammar to anchor on) are the two a retry cannot fix, so
        the client offers no button for them.
        """
        reason = getattr(corrector, "_llm_failure_reason", None)
        if reason in {"timeout", "model_error"}:
            return reason
        if getattr(corrector, "has_no_model", False):
            return "no_model"
        if getattr(corrector, "paid_calls", 0) == 0 and self.concepts_for(user, entry) is None:
            return "no_check_target"
        return "model_error"

    def answer_followup(self, user: User, entry: JournalEntry, *, text: str) -> JournalEntry:
        """The +7-day line. Its answer is the ``used_again_later`` signal.

        Scored against the *same* stored facts as the entry, so the two numbers
        are comparable: whatever the learner still names a week later is what
        survived a night and then six more. The recall is deterministic; the French
        is read by the check the retell gets (:meth:`_check_french`, #1151).
        """
        if entry.followup_answered_at is not None:
            return entry
        bounded, truncated = bound_learner_answer({"text": text}, max_chars=FOLLOWUP_MAX_CHARS)
        written = str(bounded.get("text") or "").strip()
        if not written:
            return entry

        recall = score_content_recall(
            written, list(entry.scene_facts or []), **self._scene_support(entry)
        )
        # #775: the answer is the learner's own French; it was saved with no check at all
        # («sa travail»). #1151: and then with the rules only, while the retell a minute
        # earlier got the model: «la regle numero un» came back «only the basic check
        # ran». It is read by the retell's one check; the rules only when no model answered.
        correction, by_model, paid_calls = self._check_french(
            user,
            entry,
            written,
            truncated=truncated,
            brief=followup_brief(followup_line(entry)),
            item_id=f"journal:{entry.id}:followup",
        )
        recall = {
            **recall,
            "errata": [
                {
                    "learner_text": item.get("span_fr"),
                    "corrected_target": item.get("corrected_fr"),
                    "why_wrong": item.get("note_native"),
                }
                for item in correction.get("errata") or []
                if item.get("span_fr") and item.get("corrected_fr")
            ],
            "checked_by": "model" if by_model else "rules",
            "failure_reason": None if by_model else correction.get("failure_reason"),
            "paid_calls": paid_calls,
        }
        signal = (
            "used_again_later"
            if recall.get("status") == "scored" and (recall.get("score") or 0) > 0
            else "not_recalled"
        )
        entry.followup_text = written
        entry.followup_recall = recall
        entry.followup_signal = signal
        entry.followup_answered_at = _utcnow()
        try:
            PilotEventService(self.db).record(
                JOURNAL_FOLLOWUP_EVENT_TYPE,
                user_id=user.id,
                entity_type="journal_entry",
                entity_id=entry.id,
                payload={
                    "signal": signal,
                    "days_later": (
                        (entry.followup_due_on - entry.scene_date).days
                        if entry.followup_due_on and entry.scene_date
                        else None
                    ),
                    "facts_total": int(recall.get("facts_total") or 0),
                    "facts_matched": len(recall.get("matched") or []),
                    "version": RECALL_VERSION,
                },
            )
        except Exception:  # pragma: no cover - telemetry never costs an answer
            logger.warning("Journal follow-up event could not be written")
        self.db.add(entry)
        self.db.commit()
        self.db.refresh(entry)
        return entry

    # -- correction -------------------------------------------------------

    def concepts_for(self, user: User, entry: JournalEntry) -> GrammarConcept | None:
        """A grammar concept for the checker to anchor on, or ``None``.

        The Séance corrector's paid path needs a concept; without one it returns
        its deterministic fallback and the entry lands honestly on
        ``unavailable`` rather than on a fabricated pass. First choice is what
        the recalled scene itself taught, because that is what the recap is most
        likely to exercise.

        #1138: a scene with no grammar step («Lila et la valise vide») is still retold in
        written French, and «Je dit non a Lila» came back «not checked yet: this scene has
        no grammar point». The concept only anchors the check, so the next choice is the
        grammar the learner practised last, on any day. ``None`` only for a learner who
        never met a grammar point.
        """
        journey = (
            self.db.get(DailyJourney, entry.journey_id) if entry.journey_id else None
        )
        steps = sorted(journey.steps or [], key=lambda item: item.ordinal) if journey else []
        concept = self._first_concept(
            step.target_id for step in steps if str(step.target_kind or "") == "grammar"
        )
        if concept is not None:
            return concept
        practised = (
            self.db.query(DailyJourneyStep.target_id)
            .join(DailyJourney, DailyJourney.id == DailyJourneyStep.journey_id)
            .filter(
                DailyJourney.user_id == user.id,
                DailyJourneyStep.target_kind == "grammar",
                DailyJourneyStep.target_id.isnot(None),
            )
            .order_by(DailyJourney.local_date.desc(), DailyJourneyStep.ordinal.asc())
            .limit(20)
            .all()
        )
        return self._first_concept(row.target_id for row in practised)

    def _first_concept(self, target_ids: Any) -> GrammarConcept | None:
        for target_id in target_ids:
            try:
                concept = self.db.get(GrammarConcept, int(target_id)) if target_id else None
            except (TypeError, ValueError):
                concept = None
            if concept is not None:
                return concept
        return None

    def _correct(
        self,
        user: User,
        entry: JournalEntry,
        text: str,
        *,
        truncated: bool,
        request_timeout: float | None = None,
        brief: str | None = None,
        item_id: str | None = None,
    ) -> tuple[dict[str, Any], Any]:
        """One call to the Séance corrector. ``brief`` is what the learner was asked
        (the retell's by default; the week-later answer passes its own question) and
        ``item_id`` which of the two answers this is."""
        concept = self.concepts_for(user, entry)
        exercise_id = item_id or f"journal:{entry.id}"
        corrector = _JournalCorrector(
            self.db,
            user_id=user.id,
            entry_id=entry.id,
            llm_service=self._llm_service,
            request_timeout=request_timeout,
        )
        corrector.explanation_language = user_mother_tongue(user)
        corrector._answer_truncated = bool(truncated)
        prompt_payload = {
            "round": "produce",
            "mode": "journal",
            "prompt": brief or RETELL_BRIEF,
            "items": [
                {
                    "id": exercise_id,
                    "type": "free_recall",
                    "instruction": "Racontez, de mémoire, ce qui s’est passé.",
                }
            ],
        }
        try:
            correction = corrector.correct(
                concept=concept,
                round_name="produce",
                mode="journal",
                exercise_id=exercise_id,
                prompt_payload=prompt_payload,
                answer_payload={"text": text},
                # The journal waits for its reading; only the séance grades
                # locally first (WP-S1).
                force_llm=True,
            )
        except Exception as exc:  # pragma: no cover - defensive
            logger.warning("Journal correction failed: {}", exc)
            return {"assessment_status": "unavailable", "errata": []}, corrector
        return self._shape_correction(user, correction, text, truncated=truncated), corrector

    def _shape_correction(
        self,
        user: User,
        correction: dict[str, Any],
        text: str,
        *,
        truncated: bool,
        merge_deterministic: bool = True,
    ) -> dict[str, Any]:
        """The wire shape: one foreground correction and the full list behind it."""
        errata = [item for item in (correction.get("errata") or []) if isinstance(item, dict)]
        if merge_deterministic:
            # #250: the model's edits must be about this text, and the model-free pass
            # adds the mistakes it did not list.
            errata = correction_contract.merge_deterministic_errata(
                text, errata, language=user_mother_tongue(user)
            )
        # #133: the line is built from the fixes, so it holds nothing the card doesn't list.
        checked = correction_contract.verify_correction(
            text, correction.get("corrected_answer"), errata, language=user_mother_tongue(user)
        )
        # #754: the card's one correction, its list and the Relevé read one validated
        # list: what the shared validator refuses (a gender the learner never gave, a
        # right sentence re-ordered) is in none of them, and what it passes is in all.
        # The text is typed, so a restored accent or apostrophe is a fix (``written``).
        address = getattr(user, "address_preference", None)
        keep: list[dict[str, Any]] = []
        candidates: list[Correction] = []
        by_span: dict[str, dict[str, Any]] = {}
        for item in checked.errata:
            if str(item.get("task_error_type") or "") in {"task_compliance", "length_compliance"}:
                continue
            built = build_correction(
                learner_text=item.get("learner_text"),
                corrected_fr=item.get("corrected_target"),
                note_native=item.get("why_wrong"),
                written=True,
            )
            if not validate_correction(built, text, address=address, written=True):
                continue
            keep.append(item)
            candidates.append(built)
            by_span.setdefault(built.span_fr, item)
        foreground, _background = select_foreground_correction(
            user=user, learner_text=text, candidates=candidates, written=True
        )

        def view(item: dict[str, Any]) -> dict[str, Any]:
            return {
                "label": item.get("display_label") or "Correction",
                "span_fr": item.get("learner_text") or "",
                "corrected_fr": item.get("corrected_target") or "",
                "note_native": item.get("why_wrong") or "",
                "repair_hint": item.get("repair_hint") or "",
                "task_error_type": item.get("task_error_type") or "grammar_target",
            }

        foreground_view = None
        if foreground is not None:
            source = by_span.get(foreground.span_fr, {})
            foreground_view = {
                **view(source),
                "span_fr": foreground.span_fr,
                "corrected_fr": foreground.corrected_fr,
                "note_native": foreground.note_native or source.get("why_wrong") or "",
            }
        return {
            "version": JOURNAL_VERSION,
            "assessment_status": str(correction.get("assessment_status") or "unavailable"),
            "assessment_truncated": bool(truncated or correction.get("assessment_truncated")),
            "verdict": correction.get("verdict"),
            "score_0_4": correction.get("score_0_4"),
            "corrected_answer": checked.corrected,
            "explanation_language": correction.get("explanation_language"),
            "model": (correction.get("correction_debug") or {}).get("model"),
            "foreground": foreground_view,
            "errata": [view(item) for item in keep],
        }

    # -- what the correction feeds ---------------------------------------

    def _record_errata(
        self, user: User, entry: JournalEntry, correction: dict[str, Any]
    ) -> list[str]:
        """Every grammar error in the recap becomes a WP-24 erratum.

        Through :meth:`ErrorMemoryService.record_erratum`, so the entry's
        mistakes enter the same ``open → repairing → mastered`` lifecycle as the
        Séance's and reach tomorrow's scene through the errata planner. The
        journal owns no second mistake store.
        """
        memory = ErrorMemoryService(self.db)
        ids: list[str] = []
        for item in correction.get("errata") or []:
            span = str(item.get("span_fr") or "").strip()
            corrected = str(item.get("corrected_fr") or "").strip()
            if not span or not corrected:
                continue
            try:
                recorded = memory.record_erratum(
                    user=user,
                    erratum={
                        "display_label": item.get("label") or "Correction",
                        "learner_text": span,
                        "corrected_target": corrected,
                        "why_wrong": item.get("note_native") or "",
                        "repair_hint": item.get("repair_hint") or "",
                        "severity": 2,
                        "recurring": True,
                        "task_error_type": item.get("task_error_type") or "grammar_target",
                    },
                    source_type="journal",
                    # #1098: the slip is saved with the sentence of the entry it sat
                    # in, so tomorrow's repair prints that sentence, not «une homme».
                    submission_text=entry.entry_text,
                    source_payload={
                        "surface": "journal",
                        "journal_entry_id": str(entry.id),
                        "journey_id": str(entry.journey_id) if entry.journey_id else None,
                        "version": JOURNAL_VERSION,
                    },
                )
            except Exception:  # pragma: no cover - defensive
                logger.warning("Journal erratum could not be recorded")
                continue
            if recorded and recorded.get("id"):
                ids.append(str(recorded["id"]))
        return ids

    def due_vocabulary(self, user: User, *, limit: int = 60) -> list[VocabularyWord]:
        """The learner's due words, through the shared SRS read path."""
        return (
            self.db.query(VocabularyWord)
            .join(
                UserVocabularyProgress,
                UserVocabularyProgress.word_id == VocabularyWord.id,
            )
            .filter(
                UserVocabularyProgress.user_id == user.id,
                vocabulary_due_filter(),
            )
            .limit(limit)
            .all()
        )

    def _credit_vocabulary(
        self,
        user: User,
        entry: JournalEntry,
        text: str,
        correction: dict[str, Any],
    ) -> dict[str, Any]:
        """Due words the recap used correctly earn ordinary SRS credit.

        Through :class:`VocabularyCreditService`, at the unassisted rate — free
        recall with no text on screen is the strongest production evidence the
        app collects. A word the correction flagged is not credited: it was used
        and used wrongly, and the erratum already says so.
        """
        written = set(_tokens(text))
        flagged = set()
        for item in correction.get("errata") or []:
            flagged.update(_tokens(item.get("span_fr")))

        service = VocabularyCreditService(self.db)
        credited: list[str] = []
        skipped: list[str] = []
        for word in self.due_vocabulary(user):
            forms = word_forms(word)
            used = any(
                all(part in written for part in form.split()) for form in forms if form
            )
            if not used:
                continue
            if any(part in flagged for form in forms for part in form.split()):
                skipped.append(word.word)
                continue
            try:
                service.apply(
                    user=user,
                    word=word,
                    event_type="produced_correct",
                    source_type="journal",
                    learner_text=text,
                    context=str((entry.cue or {}).get("character_name") or ""),
                    source_payload={
                        "surface": "journal",
                        "journal_entry_id": str(entry.id),
                        "version": JOURNAL_VERSION,
                    },
                )
            except Exception:  # pragma: no cover - defensive
                logger.warning("Journal vocabulary credit failed for word {}", word.id)
                continue
            credited.append(word.word)
        return {
            "status": "applied",
            "credited": credited,
            "skipped_flagged": skipped,
            "event_type": "produced_correct",
        }


__all__ = [
    "CUE_STEM_FLOOR",
    "CUE_SUFFIX_TOLERANCE",
    "CUE_THRESHOLD_WIDTH",
    "ENTRY_MAX_CHARS",
    "FOLLOWUP_MAX_CHARS",
    "FOLLOWUP_OFFSET_DAYS",
    "FOLLOWUP_WINDOW_DAYS",
    "JOURNAL_EVENT_TYPE",
    "JOURNAL_FOLLOWUP_EVENT_TYPE",
    "JOURNAL_VERSION",
    "MIN_ENTRY_WORDS",
    "RECALL_OFFSET_DAYS",
    "RECALL_VERSION",
    "RECALL_WINDOW_DAYS",
    "JournalService",
    "SceneFact",
    "character_reaction",
    "content_cues",
    "cue_matches",
    "followup_line",
    "followup_prompt",
    "reads_as_detail",
    "recall_kept",
    "recall_targets",
    "record_journal_cost",
    "scene_cue",
    "is_closing_filler",
    "scene_facts_for",
    "scene_reveal",
    "score_content_recall",
    "sentence_count",
    "word_forms",
]
