"""The season, played by the story engine (WP-111).

``living_story`` calls in at five points and nowhere else:

* ``story_context`` → :func:`context_block` — which season this life is on, where
  it stands today, and on a generated day the gap's brief for the director;
* ``generate_scene`` → :func:`tentpole_brief` — on a tentpole day the authored page,
  with no model call at all;
* ``bind_journey`` → :func:`payload_for_scene` — the resolved page stored on the scene;
* ``evaluate_turn`` → :func:`evaluate_tentpole_turn` — the learner's reply routed to
  the bible's likely reply, and the bible's reaction;
* ``settle_resolution`` → :func:`settle` — flags, Lila's gate signals and the played log.

A learner is on a season when their thread says so (``live["season_script"]``), or
when they have not started a story yet and ``ATELIER_SEASON_SCRIPT`` names one. A
life already under way on the generated serial keeps it: the season never rewrites a
story a learner is in the middle of.
"""

from __future__ import annotations

import hashlib
import json
import logging
import time
from collections import OrderedDict
from dataclasses import dataclass
from dataclasses import replace as dc_replace
from datetime import date, timedelta
from functools import lru_cache
from typing import Any

from app.config import settings
from app.services import address, scene_ledger, scene_record, story_memory
from app.services.cast_registry import display_names
from app.services.season.clock import SEASON_KEY, Position, played_log, record_played
from app.services.season.dates import shift_for
from app.services.season.director import (
    TOMORROW_KEY,
    beat_hook,
    beats_for,
    dropped_beats,
    gap_brief,
    learner_pick,
    must_not_rows,
    pattern_hits,
    tomorrow_options,
    used_premises,
)
from app.services.season.epilogue import after_settle, context_extra, position_for, season_finished
from app.services.season.flags import (
    add_signal,
    apply_sets,
    conditional_sets,
    effective_flags,
    holds,
)
from app.services.season.format import Gap, Season, load_season
from app.services.season.page import (
    asked_after,
    choice_cards,
    convince_outcome,
    exchanges_for,
    hook_caption,
    option_by_id,
    posed_as_turn,
    posed_choice,
    project,
    reply_by_id,
    resolve_day,
    solves_of,
    spoken_lines,
    turns_of,
)
from app.services.season.turns import (
    MATCH_THRESHOLD,
    ReplyChoice,
    ack_panel,
    answers_question,
    classifier_payload,
    classifier_prompt,
    clean_ack,
    gate_signal,
    generic_ask_again_panel,
    match_reply,
    reaction_native,
    reaction_text,
    reply_is_not_french,
    turn_address,
)
from app.services.season.world import location_name_fr, plate_for

logger = logging.getLogger(__name__)

#: ``brief.story_context[SEASON_CONTEXT_KEY]`` — the season part of a served day.
SEASON_CONTEXT_KEY = "season"
#: Holidays and the real-calendar window in which their dated wording is kept (S-12).
HOLIDAY_WINDOWS = {"noel": ((12, 18), (12, 27)), "reveillon": ((12, 26), (1, 3))}
_ROUTE_CACHE: OrderedDict[tuple[str, str, str], ReplyChoice] = OrderedDict()
_ROUTE_CACHE_LIMIT = 512


# ---------------------------------------------------------------------------
# Which season, and where
# ---------------------------------------------------------------------------


def enabled_season() -> str | None:
    value = str(getattr(settings, "ATELIER_SEASON_SCRIPT", "") or "").strip()
    return value or None


def _started(live: dict | None) -> bool:
    live = live or {}
    return bool(live.get("day_index") or live.get("events") or live.get("chapter"))


def season_id_for(live: dict | None) -> str | None:
    """The season this life plays: its own, or the enabled one for a life not yet begun."""

    state = (live or {}).get(SEASON_KEY)
    if isinstance(state, dict) and state.get("id"):
        return str(state["id"])
    if not _started(live):
        return enabled_season()
    return None


def learner_date(user: Any, now: Any = None) -> date:
    from app.services.daily_journey import _utcnow, local_date_for

    return local_date_for(getattr(user, "timezone", None) or "UTC", now=now or _utcnow())


def off_calendar(holiday: str | None, today: date | None) -> bool:
    """S-12: a date-bound day reads its neutral wording away from that date."""

    if not holiday or holiday not in HOLIDAY_WINDOWS or today is None:
        return False
    (m0, d0), (m1, d1) = HOLIDAY_WINDOWS[holiday]
    key = (today.month, today.day)
    inside = (m0, d0) <= key <= (m1, d1) if (m0, d0) <= (m1, d1) else key >= (m0, d0) or key <= (m1, d1)
    return not inside


@dataclass(frozen=True)
class Today:
    season: Season
    pos: Position
    state: dict
    flags: dict
    seed: str
    band: str
    language: str
    local_date: date

    @property
    def neutral(self) -> bool:
        if not self.pos.is_tentpole or self.pos.segment is None:
            return False
        tentpole = self.season.tentpoles.get(self.pos.segment.id)
        day = next((d for d in (tentpole.days if tentpole else []) if d.day == self.pos.tentpole_day), None)
        return off_calendar(day.holiday if day else None, self.local_date)


def today_for(live: dict | None, *, user: Any, seed: str, now: Any = None) -> Today | None:
    season_id = season_id_for(live)
    if not season_id:
        return None
    try:
        season = load_season(season_id)
    except Exception:  # noqa: BLE001 - a broken season file must not cost a day
        logger.exception("season: %s could not be loaded; the generated serial serves the day", season_id)
        return None
    from app.services.chrome_language import user_chrome_language
    from app.services.living_story import learner_level_band

    state = dict((live or {}).get(SEASON_KEY) or {"id": season_id})
    state.setdefault("id", season_id)
    local = learner_date(user, now)
    pos = position_for(season, state, today=local)
    flags = effective_flags(season, state, seed=seed)
    if scene_record.enabled() and pos.is_tentpole and pos.segment is not None:
        # #147: what the tentpole's pages are written with holds from its first page.
        flags = {**flags, **(getattr(pos.segment, "opens_with", None) or {})}
    return Today(
        season=season,
        pos=pos,
        state=state,
        flags=flags,
        seed=seed,
        band=learner_level_band(user),
        # The one-language rule: the page's own words (the task, the hint) are in the
        # learner's language up to A2 and in French from B1. The story is French.
        language=user_chrome_language(user),
        local_date=local,
    )


def context_block(today: Today | None) -> dict[str, Any] | None:
    """``context["season_script"]``: the director's view of the season today."""

    if today is None:
        return None
    block: dict[str, Any] = {
        "id": today.season.id,
        "title_fr": today.season.title_fr,
        "position": today.pos.as_dict(),
    }
    if today.pos.is_gap:
        block["brief"] = gap_brief(
            today.season,
            today.pos,
            flags=today.flags,
            state=today.state,
            seed=today.seed,
            band=today.band,
        )
    # WP-132B: after the finale, what this life's ending leaves the continuation.
    block.update(context_extra(today))
    return block


# ---------------------------------------------------------------------------
# A tentpole day: the authored page, served
# ---------------------------------------------------------------------------


def page_for(today: Today) -> dict[str, Any] | None:
    """Today's authored page for this learner. P11: a page authored only for another
    band is served in the nearest band's variant rather than lost to the director."""

    if not today.pos.is_tentpole or today.pos.segment is None:
        return None
    for band in (today.band, *_nearest_other_bands(today.band)):
        page = resolve_day(
            today.season,
            today.pos.segment.id,
            str(today.pos.tentpole_day),
            flags=today.flags,
            band=band,
            language=today.language,
            neutral=today.neutral,
            shift=shift_for(getattr(today, "state", None), getattr(today, "local_date", None)),
        )
        if page is not None:
            if band != today.band:
                logger.warning(
                    "season: %s has no variant for %s; served in %s", today.pos.key, today.band, band
                )
            return page
    return None


#: The bands a day's variant may be conditioned on, lowest first (``flags._band_key``
#: folds them into «a1a2» and «b1»).
_BAND_LADDER = ("A1", "A2", "B1", "B2", "C1")


def _nearest_other_bands(band: str | None) -> list[str]:
    here = str(band or "")[:2].upper()
    index = _BAND_LADDER.index(here) if here in _BAND_LADDER else 1
    others = [b for b in _BAND_LADDER if b != here]
    return sorted(others, key=lambda b: (abs(_BAND_LADDER.index(b) - index), _BAND_LADDER.index(b)))


def projected_turns(page: dict[str, Any]) -> list[dict[str, Any]]:
    """The day's turns in order, each with the lines that lead into it.

    Until WP-110 draws the page, the reply step is one conversation: the panels
    between two turns (and the default beats of a solve on the way) are said as the
    lead-in to the next question.
    """

    projection = project(page)
    first = projection["turn"]
    turns: list[dict[str, Any]] = []
    movements = list(page.get("movements") or [])
    if first is not None and first.get("from_solve") and not any(row.get("kind") == "turn" or posed_choice(row) for row in movements):
        # A day with nothing but a solve WP-112 has not posed yet: that solve is the question.
        return [{**first, "lead_in": []}]
    lead: list[dict[str, Any]] = []
    started = False
    for movement in page.get("movements") or []:
        kind = movement.get("kind")
        if kind == "turn":
            if started:
                turns.append({**movement, "lead_in": list(lead)})
            else:
                turns.append({**movement, "lead_in": []})
                started = True
            lead = []
        elif posed_choice(movement):
            # WP-113: «Le choix» and «Convaincre» are asked, not defaulted; one met
            # before any free question opens the conversation itself.
            turns.append({**posed_as_turn(movement), "lead_in": list(lead) if started else []})
            started = True
            lead = []
        elif not started:
            continue
        elif kind == "panel":
            lead.append(movement)
        elif kind == "solve":
            if movement.get("mechanic") == "enquete":
                lead.extend(movement.get("nudge") or [])
            else:
                option = option_by_id(movement, movement.get("default")) or next(
                    iter(movement.get("options") or []), None
                )
                lead.extend((option or {}).get("beats") or [])
        elif kind == "hook":
            break
    return turns


def page_tail(page: dict[str, Any]) -> list[dict[str, Any]]:
    """What the page says after its last turn — panels, the default beats of a solve,
    and the hook's own voices (not its «À suivre…» caption, which is the ending)."""

    movements = list(page.get("movements") or [])
    last = max((i for i, row in enumerate(movements) if row.get("kind") == "turn" or posed_choice(row)), default=None)
    if last is None:
        return []
    tail: list[dict[str, Any]] = []
    for movement in movements[last + 1 :]:
        kind = movement.get("kind")
        if kind == "panel":
            tail.append(movement)
        elif kind == "solve":
            if movement.get("mechanic") == "enquete":
                tail.extend(movement.get("nudge") or [])
            else:
                option = option_by_id(movement, movement.get("default"))
                tail.extend((option or {}).get("beats") or [])
        elif kind == "hook":
            panel = dict(movement.get("panel") or {})
            panel["lines"] = [line for line in panel.get("lines") or [] if line.get("kind") != "caption"]
            tail.append(panel)
            break
    return tail


def _lexicon(page: dict[str, Any], language: str, draft_text: str) -> list[dict[str, Any]]:
    """The words the scene needs (``11-pedagogie.md``), for the day's word drills —
    below B1 only: they are A1–A2 words, glossed in the learner's own language."""

    if str(page.get("band") or "")[:2].upper() not in {"A1", "A2"}:
        return []
    entries = []
    folded = draft_text.casefold()
    for row in page.get("lexicon") or []:
        surface = str(row.get("surface_fr") or "")
        if not surface or surface.casefold() not in folded:
            continue
        entries.append(
            {
                "surface_fr": surface,
                "lemma": row.get("lemma") or surface,
                "gloss_native": (row.get("gloss") or {}).get(language) or (row.get("gloss") or {}).get("en") or "",
                "part_of_speech": row.get("part_of_speech"),
                "gender": row.get("gender"),
                "line_ref": "premise",
            }
        )
    return entries[:5]


def _engine_panel(panel: dict[str, Any], *, language: str) -> dict[str, Any]:
    captions = [line for line in panel.get("lines") or [] if line.get("kind") != "speech"]
    speech = [line for line in panel.get("lines") or [] if line.get("kind") == "speech"]
    narration = " ".join(str(line.get("text_fr") or "") for line in captions).strip()
    return {
        "narration_fr": narration,
        "dialogue": [
            {
                "character_id": line["who"],
                "text_fr": line["text_fr"],
                "mood": line.get("mood") or "neutral",
                "text_native": line.get("text_native"),
            }
            for line in speech
        ],
        "visual_direction": panel.get("visual") or "Same framing as the panel before.",
        "alt_native": (panel.get("visual") or "")[:159] if language == "en" and panel.get("visual") else None,
    }


_EXAMPLE_LEAD = {"en": "For example:", "de": "Zum Beispiel:", "fr": "Par exemple :"}


def turn_example(turn: dict[str, Any] | None) -> str | None:
    """A turn's example reply for the hint: a polished one first, else any."""

    replies = (turn or {}).get("replies") or []
    return next(
        (reply["examples"][0] for reply in replies if reply.get("examples") and not reply.get("clumsy")),
        next((reply["examples"][0] for reply in replies if reply.get("examples")), None),
    )


def turn_addressee(turn: dict[str, Any] | None, scenario) -> str:
    """Who the learner is answering on this turn: the turn's own addressee (a posed
    «choix» is put by Lila even on Camille's day), else the scene's character."""

    return str((turn or {}).get("to") or scenario.character_id)


def is_tap_target(turn: dict[str, Any] | None) -> bool:
    """Whether the turn is a clue: its replies are things to point at, not sentences."""

    return bool(turn and turn.get("from_solve") and not turn.get("choice"))


def routed_sentence(reply: dict[str, Any], understood: bool, turn: dict[str, Any] | None = None) -> str | None:
    """The sentence the learner's answer amounts to, for the line they repeat aloud.

    The routed reply's own first example (a card's label for a «Le choix»), only
    when the page really heard that reply and it is not the clumsy-but-sincere one:
    a fallback route says nothing the learner meant.

    #535: the options of a clue (``enquete``, ``dechiffrer``) are things to point at:
    «LARTSIM» is the reversed neon sign, not words anyone says."""

    if not understood or reply.get("clumsy") or (scene_record.enabled() and is_tap_target(turn)):
        return None
    examples = [str(example).strip() for example in reply.get("examples") or [] if str(example).strip()]
    return examples[0] if examples else None


#: The most words of an example the hint may give before the learner's first attempt.
HINT_START_WORDS = 3


def hint_start(example: str | None) -> str | None:
    """The opening of an example reply, never the whole of it: at most
    :data:`HINT_START_WORDS` words and always fewer than the example has, ending «…».
    ``None`` for a one-word reply (its start would be the answer)."""

    words = str(example or "").split()
    if len(words) < 2:
        return None
    keep = min(HINT_START_WORDS, max(1, len(words) // 2))
    return " ".join(words[:keep]).rstrip(",;:") + " …"


def hint_for(turn: dict[str, Any] | None, language: str | None) -> str | None:
    """The turn's hint: the *opening* of an example reply to finish, never the whole
    reply — that is the «suggested response», one tap further (EXPERIENCE-REVIEW
    2026-10-04: hint and suggestion were the same sentence, so the hint taught
    nothing a learner could not copy).

    Round 2 (walk 17 Nov, Le Quartier day 1): an example of three words or fewer was
    given whole («Zum Beispiel: «Oui, ce soir.»» on the first tap, before any attempt).
    The hint is asked before the first attempt, so it is a start of at most three words
    and never a sentence the scene would accept as it is."""

    start = hint_start(turn_example(turn))
    if not start:
        return None
    return f"{_EXAMPLE_LEAD.get(str(language or ''), _EXAMPLE_LEAD['en'])} «{start}»"[:400]


def authored_draft(today: Today, page: dict[str, Any], turns: list[dict[str, Any]]) -> dict[str, Any]:
    """The page as a scene draft the engine can publish (``AuthoredSceneDraft``)."""

    projection = project(page)
    scene = projection["scene_panels"]
    first = turns[0] if turns else None
    opening = [
        line
        for line in ((first or {}).get("panel") or {}).get("lines") or []
        if line.get("kind") == "speech" and line.get("who") == (first or {}).get("to")
    ] or [line for line in ((first or {}).get("panel") or {}).get("lines") or [] if line.get("text_fr")]
    # #1064: the opening line is words the addressee says (``character_id`` says it: the
    # chat's first bubble, the grader's «character line», ``scene_items.scene_lines``).
    # A question asked in silence (Toi's balloon, T6 / T7 day B) has none, so the page
    # has no opening line. It used to take the page title, and «Dix heures», the panel
    # header, became something Margaux said, in the chat and on the rule card.
    opening_fr = " ".join(str(line.get("text_fr")) for line in opening).strip()
    opening_native = " ".join(str(line.get("text_native") or "") for line in opening).strip()
    example = turn_example(first) or opening_fr or page["title_fr"]
    captions = [
        line for panel in scene for line in panel.get("lines") or [] if line.get("kind") == "caption"
    ]
    premise = str((captions[0] if captions else {}).get("text_fr") or page["title_fr"])
    # A page whose scene has no caption (every day B, the epilogue, some B1 day A)
    # used to fall back to its French title as the «native» setup, so a German or
    # English learner read «La lumière est fausse». The page's own can-do is already
    # in the learner's language: it stands in. A French-chrome learner keeps the title.
    premise_native = str((captions[0] if captions else {}).get("text_native") or "") or (
        premise if today.language == "fr" else str(page.get("can_do_native") or premise)
    )
    ending = hook_caption(page) or {}
    hooks = [
        str((hook_caption(page) or {}).get("text_fr") or page["title_fr"]),
        str(page.get("tentpole_title_fr") or page["title_fr"]),
    ]
    panels = [_engine_panel(panel, language=today.language) for panel in scene] or [
        _engine_panel({"lines": [], "visual": page["title_fr"]}, language=today.language)
    ]
    text = " ".join(
        [premise, opening_fr]
        + [line["text_fr"] for panel in panels for line in panel["dialogue"]]
        + [panel["narration_fr"] for panel in panels]
    )
    to = str((first or {}).get("to") or "margaux_barman")
    return {
        "title_fr": page["title_fr"][:100],
        "premise_fr": premise[:600],
        "setup_native": premise_native[:600],
        "objective_native": str((first or {}).get("task_native") or page.get("can_do_native") or page["title_fr"])[:320],
        "objective_semantics": str((first or {}).get("listens_for") or "Any sincere reply.")[:700],
        "character_id": to,
        "location_id": page["location_id"],
        "causal_reason": f"Season {today.season.id}, {today.pos.key}: the owner-approved tentpole.",
        "source_event_ids": [],
        "novelty_key": f"{today.season.id}:{today.pos.key}",
        "chapter": {
            "title_fr": page["tentpole_title_fr"][:100],
            "dramatic_question": today.season.question.text(today.band)[:300],
            "possible_developments": hooks,
        },
        "beat": "setup" if today.pos.tentpole_day == "a" else "resolution",
        # A tentpole is not one of the director's practical problems: it records none,
        # so a generated day is never refused as a «stale problem» against it.
        "problem_key": "",
        "arc_id": None,
        "panels": panels,
        "opening_line_fr": opening_fr[:320],
        "suggested_response_fr": str(example)[:400],
        # never the whole example as the hint (it is asked before the first attempt): the
        # situation instead, in the learner's language
        "hint_native": (hint_for(first, today.language) or str((first or {}).get("task_native") or "") or premise_native)[:400],
        "translation_native": (opening_native or opening_fr)[:400],
        "capability_key": None,
        "lexicon": _lexicon(page, today.language, text),
        # T-1 (2026-10-03): the syllabus can-do this authored day practises.
        "can_do_id": tentpole_annotation(today.season.id, today.pos.key).get("can_do"),
        "_ending": ending,
    }


def panel_images(page: dict[str, Any], scene_panels: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Each scene panel's picture: its own location's plate (authored drawings are
    drawn once, offline, and replace these when they exist)."""

    images = []
    for panel in scene_panels:
        location = panel.get("location_id") or page.get("location_id")
        images.append({"panel_id": panel.get("id"), "image_url": plate_for(location), "location_id": location})
    return images


def asks_only_once(turns: list[dict[str, Any]]) -> bool:
    """Whether the page has one exchange: its scene then asks one more, written from what
    the learner said, before it closes (owner decision of 9 Nov 2026)."""

    return scene_record.enabled() and len(turns) == 1 and exchanges_for(turns[0]) == 1 and not any(
        reply.get("repeat_once") for reply in turns[0].get("replies") or []
    )


def sure_exchanges(turns: list[dict[str, Any]]) -> int:
    """#776: the exchanges the page plays whatever the learner says, the total the learner is
    shown. Each question asked on every route is one (a «Convaincre» the learner wins at once
    included); a deflection asked again, a further objection, a question that waits for an
    earlier answer (``only_after``) and the scene's own extra question (:func:`asks_only_once`)
    are played past it."""

    return max(1, sum(1 for turn in turns if not turn.get("only_after")))


def routes_the_story(turn: dict[str, Any]) -> bool:
    """Does what the learner answers here change the story? A «Le choix» or a
    «Convaincre», Lila's gate, a reply that sets (or conditionally sets) a flag,
    or a turn whose answer is a flag's value."""

    if turn.get("from_solve") in ("choix", "convaincre") or turn.get("gate") or turn.get("choice"):
        return True
    if turn.get("moment"):
        # WP-124b: a bridge's turn stages one of the gap's required moments.
        return True
    if turn.get("value_flag") or turn.get("sets_if"):
        return True
    return any(
        isinstance(reply, dict) and (reply.get("sets") or reply.get("sets_if"))
        for reply in turn.get("replies") or []
    )


def tentpole_brief(
    today: Today,
    context: dict[str, Any],
    *,
    page: dict[str, Any] | None = None,
    season_extra: dict[str, Any] | None = None,
):
    """Today's authored page as the brief the journey plans and binds. No model call.

    WP-124b: the recovery serves the next tentpole (``today.pos`` moved to it) or a
    bridge (``page`` given, a gap position) through here; ``season_extra`` marks the
    served day (``recovery`` / ``bridge``) so :func:`settle` records it honestly."""

    from app.services import living_story as engine

    page = page if page is not None else page_for(today)
    if page is None:
        return None
    turns = projected_turns(page)
    draft_dict = authored_draft(today, page, turns)
    ending = draft_dict.pop("_ending", {}) or {}
    draft = engine.AuthoredSceneDraft.model_validate(draft_dict)
    world = context.get("world") or {}
    if not any(member.get("id") == draft.character_id for member in world.get("cast") or []):
        logger.warning("season: %s is not in the world cast; the day falls back", draft.character_id)
        return None
    if not any(place.get("id") == draft.location_id for place in world.get("locations") or []):
        logger.warning("season: %s is not a world location; the day falls back", draft.location_id)
        return None
    brief = engine._brief(draft, context, usage=[])
    scene_panels = project(page)["scene_panels"]
    season_ctx = {
        "id": today.season.id,
        "kind": "tentpole",
        "position": today.pos.as_dict(),
        "page": page,
        "turns": turns,
        "ending": ending,
        "tail": page_tail(page),
        "panel_images": panel_images(page, scene_panels),
        "seed": today.seed,
        # #594: how each person of the cast speaks to the learner on this day. The check on a
        # reply reads the turn's addressee here, never the scene's first speaker.
        "registers": address.season_registers(today.season, today.flags),
        # T-1: the grammar units this page uses — the Règle step reviews one of
        # them instead of introducing a unit the authored page never says.
        "units": list(tentpole_annotation(today.season.id, today.pos.key).get("units") or []),
        **(season_extra or {}),
    }
    # One exchange per authored turn, plus one when a reply may ask the turn again
    # («Tu dis ça vite. Encore une fois ?»).
    repeats = any(reply.get("repeat_once") for turn in turns for reply in turn.get("replies") or [])
    # WP-113: the conversation must reach the day's last posed solve and Lila's gate
    # (both move the story), and a «Convaincre» can take one exchange per objection.
    # WP-129 (owner decision 2026-10-04): the A1/A2 core reply asks for fewer
    # exchanges, never fewer than the page needs — a turn whose answer routes the
    # story or sets a flag (its replies' ``sets`` / ``sets_if``, a ``value_flag``)
    # is never dropped either; only a turn whose ``sets`` hold whatever is said
    # may go unreached (``_settle_tentpole`` sets them).
    last_posed = max(
        (i for i, turn in enumerate(turns) if routes_the_story(turn)),
        default=-1,
    )
    exchanges = sum(exchanges_for(turn) for turn in turns)
    task = dc_replace(
        brief.response_task,
        min_turns=sum(exchanges_for(turn) for turn in turns[: last_posed + 1]),
        opening_choices=choice_cards(turns[0]) if turns else [],
        max_turns=max(1, exchanges + (1 if repeats else 0)) + (1 if asks_only_once(turns) else 0),
        sure_turns=sure_exchanges(turns),
        allowed_outcomes=["resolved", "open"],
        estimated_seconds=60 * max(1, len(turns)),
    )
    return dc_replace(
        brief,
        response_task=task,
        control_language=today.language,
        location_name=location_name_fr(draft.location_id),
        image_url=plate_for(draft.location_id) or brief.image_url,
        estimated_seconds=60 * int(page.get("minutes") or 6),
        story_context={**brief.story_context, SEASON_CONTEXT_KEY: season_ctx},
    )


def season_teaser(
    story_context: dict[str, Any], *, date: str | None, question: str | None = None
) -> dict[str, Any] | None:
    """Tomorrow's line on a tentpole day: the page's own «À suivre…», unvoiced. ``question``
    is what the closer left open, already checked: «Tomorrow» prints it (#466). Without
    one, a model down or a card tapped, the page's own line stands."""

    season_ctx = story_context.get(SEASON_CONTEXT_KEY) or {}
    if season_ctx.get("kind") != "tentpole":
        return None
    text = str((season_ctx.get("ending") or {}).get("text_fr") or "").strip()
    if not text:
        return None
    return {
        "text_fr": text,
        "character_id": None,
        "date": date,
        "ref": f"season:{(season_ctx.get('position') or {}).get('key')}",
        "kind": "season",
        **({"open_fr": question} if question else {}),
    }


def tomorrow_beat(live: dict | None, *, date_iso: str | None, seed: str) -> dict[str, Any] | None:
    """P8 (fourth commit): the next day's planned beat, once today is settled, as the
    brief will carry it (``director.beats_for``): ``{gap, day, beat, line_fr}``, where
    ``line_fr`` is the hook composed from it (``director.beat_hook``), with ``text_native``
    when the season's data has the line in the learner's languages. None when the
    next day is not a planned gap day (a tentpole, a gap without a day plan, the end).
    ``line_fr`` is ``""`` when no line can be said for the beat (its title is a label,
    «Règle n°1», #1136; or the line names something the gap must not): tomorrow is
    still a planned day, so a tentpole keeps its own line and the learner's plan is
    filed, and the hook comes from today's scene.

    The season's day plan is deterministic, so the settle knows tomorrow's beat; a hook
    composed from it is one tomorrow's page can take up (real play of 17 Nov: hooks
    taken from today's scene or the season's questions were taken up 2 times in 7)."""

    season_id = season_id_for(live)
    if not season_id or not isinstance((live or {}).get(SEASON_KEY), dict):
        return None
    try:
        season = load_season(season_id)
        today = date.fromisoformat(str(date_iso)[:10]) if date_iso else None
        state = dict((live or {}).get(SEASON_KEY) or {})
        pos = position_for(season, state, today=today + timedelta(days=1) if today else None)
        gap = season.gaps.get(pos.segment.id) if pos.is_gap and pos.segment is not None else None
        if gap is None or not gap.days:
            return None
        flags = effective_flags(season, state, seed=seed)
        beat, _plan = beats_for(gap, pos.day_in_segment, state, flags, length=pos.segment.days)
        if beat is None:
            return None
        # P8 (fifth commit): nobody the learner has not met is named in the hook.
        from app.services import cast_registry

        met_state = {"living_story": dict(live or {})}
        hook = beat_hook(gap, beat, met=lambda cast_id: cast_registry.has_met(met_state, cast_id)) or {}
        line = str(hook.get("text_fr") or "")
        if line and pattern_hits(must_not_rows(season, gap.id, flags), [line]):
            line, hook = "", {}
        return {
            "gap": gap.id,
            "day": pos.day_in_segment,
            "beat": beat,
            "line_fr": line,
            **({"text_native": hook["text_native"]} if hook.get("text_native") else {}),
        }
    except Exception:  # noqa: BLE001 - tomorrow's hook never costs today's ending
        logger.exception("season: tomorrow's beat is unavailable; the day's hook is chosen as before")
        return None


def tomorrow_choice(live: dict | None, *, user: Any, seed: str, event_id: str, now: Any = None) -> dict[str, Any] | None:
    """«Demain» (steering read 2026-10-24): what the finished day offers for the
    season's next day, once ``event_id`` (today's exchange) is played: the plan's own
    thread and up to two the learner may pull forward. None when the next day is a
    tentpole, the gap's last day, or a plan with nothing free to move."""

    today = today_for(live, user=user, seed=seed, now=now)
    if today is None:
        return None
    log = played_log(today.state)
    if not log or log[-1].get("event_id") != event_id:
        return None
    pos = position_for(today.season, today.state, today=today.local_date + timedelta(days=1))
    gap = today.season.gaps.get(pos.segment.id) if pos.is_gap and pos.segment is not None else None
    if gap is None:
        return None
    day = pos.day_in_segment
    options = tomorrow_options(
        gap,
        day,
        used_premises(today.state, gap.id),
        today.flags,
        length=pos.segment.days,
        dropped=dropped_beats(today.state, gap.id),
    )
    if not options:
        return None
    picked = learner_pick(today.state, gap.id, day)
    return {
        "gap": gap.id,
        "day": day,
        "options": [
            {"premise_id": beat.premise, "label_fr": beat.pick_fr, "planned": index == 0}
            for index, beat in enumerate(options)
        ],
        "picked": picked if picked in {beat.premise for beat in options} else None,
    }


def pick_tomorrow(
    live: dict[str, Any], premise_id: str, *, user: Any, seed: str, event_id: str, now: Any = None
) -> dict[str, Any] | None:
    """The life once the learner picked ``premise_id`` for the season's next day, or
    None when it is not one of the threads ``tomorrow_choice`` offers. Picking again
    replaces the pick; the plan's own thread is a pick like the others."""

    choice = tomorrow_choice(live, user=user, seed=seed, event_id=event_id, now=now)
    if choice is None or premise_id not in {row["premise_id"] for row in choice["options"]}:
        return None
    state = dict(live.get(SEASON_KEY) or {})
    state[TOMORROW_KEY] = {"gap": choice["gap"], "day": choice["day"], "premise": premise_id}
    return {**live, SEASON_KEY: state}


def payload_for_scene(story_context: dict[str, Any]) -> dict[str, Any]:
    """What ``bind_journey`` stores on the scene's ``script_payload``."""

    season_ctx = story_context.get(SEASON_CONTEXT_KEY) or {}
    if not season_ctx:
        return {}
    payload = {"season": {"id": season_ctx.get("id"), "kind": season_ctx.get("kind"), **(season_ctx.get("position") or {})}}
    if season_ctx.get("page"):
        payload["season_page"] = season_ctx["page"]
    if season_ctx.get("checklist"):
        payload["season"]["checklist"] = season_ctx["checklist"]
    return payload


@lru_cache(maxsize=8)
def _season_units(season_id: str) -> dict[str, Any]:
    from app.services.season.format import SEASON_ROOT

    path = SEASON_ROOT / season_id / "units.json"
    try:
        return dict(json.loads(path.read_text(encoding="utf-8")).get("days") or {})
    except (OSError, ValueError):
        return {}


def season_script_finished(live: dict | None) -> bool:
    """True once a life on a scripted season has played its last tentpole."""

    state = (live or {}).get(SEASON_KEY)
    if not isinstance(state, dict) or not state.get("id"):
        return False
    try:
        season = load_season(str(state["id"]))
    except Exception:  # noqa: BLE001 - an unreadable season is not a finished one
        return False
    return season_finished(season, state)


def tentpole_annotation(season_id: str, key: str) -> dict[str, Any]:
    """``{"units": [...], "can_do": id|None}`` for a tentpole day (``t1.a`` → ``t1a``),
    from ``scripts/season_units.py``; ``{}`` when the season has none."""

    return dict(_season_units(season_id).get(str(key).replace(".", ""), {}))


def tentpole_units(story_context: dict[str, Any] | None) -> list[str]:
    """The grammar units today's tentpole page uses ([] on any other day)."""

    season_ctx = (story_context or {}).get(SEASON_CONTEXT_KEY) or {}
    if season_ctx.get("kind") != "tentpole":
        return []
    return [str(unit) for unit in season_ctx.get("units") or []]


def is_tentpole(story_context: dict[str, Any] | None) -> bool:
    """Is today's reply answered by an authored page? Also true of a WP-124a reprise,
    which is a past page re-read (``season.reprise.is_reprise`` tells them apart)."""

    return ((story_context or {}).get(SEASON_CONTEXT_KEY) or {}).get("kind") == "tentpole"


# ---------------------------------------------------------------------------
# A tentpole turn
# ---------------------------------------------------------------------------


def heard_as_meant(choice: ReplyChoice) -> bool:
    """Whether the route is what the learner said (a route expressed), not the turn's
    fallback taken for a reply that said none of them (``clear`` false). Round 2: the
    classifier's unclear reading kept its default confidence (0.5) and counted as met,
    so Le Quartier's end card said «Tu as dit que…» of a fallback route."""

    return bool(choice.clear) and choice.confidence >= MATCH_THRESHOLD


def card_choice(turn: dict[str, Any], text: str) -> ReplyChoice | None:
    """WP-113: a «Le choix» card tapped — the answer is the card's label, so the route
    is certain and costs no model call. ``None`` for any other turn or text."""

    if not turn.get("choice"):
        return None
    said = " ".join(str(text or "").split()).casefold()
    for reply in turn.get("replies") or []:
        if said in {str(reply.get("label") or "").casefold(), str(reply.get("id") or "").casefold()}:
            return ReplyChoice(reply_id=str(reply["id"]), confidence=1.0)
    return None


def _cache_key(scene_id: str, turn_id: str, text: str) -> tuple[str, str, str]:
    return (scene_id, turn_id, hashlib.sha256(" ".join(str(text).split()).casefold().encode()).hexdigest())


def classify(
    db,
    user,
    *,
    scene_id: str,
    turn: dict[str, Any],
    text: str,
    history: list | None = None,
    use_model: bool = True,
    band: str | None = None,
    known: dict[str, Any] | None = None,
    ledger: dict[str, Any] | None = None,
    one_exchange: bool = False,
) -> ReplyChoice:
    """Which of the turn's replies the learner expressed (model, else matcher), and
    the addressee's first line back to what the learner actually wrote (model only).
    ``known``: what the addressee knows of the learner from earlier days (Phase 3)."""

    key = _cache_key(scene_id, str(turn.get("id")), text)
    cached = _ROUTE_CACHE.get(key)
    if cached is not None:
        _ROUTE_CACHE.move_to_end(key)
        return cached
    ids = {str(reply.get("id")) for reply in turn.get("replies") or []}
    choice: ReplyChoice | None = None
    if use_model:
        from app.services import living_story as engine

        usage: list[dict] = []
        try:
            parsed, _ = engine._json_call(
                classifier_prompt(),
                classifier_payload(turn, text, history, band=band, known=known, ledger=ledger, one_exchange=one_exchange),
                ReplyChoice,
                usage.append,
                deadline=time.monotonic() + 20,
                max_tokens=1200,
                reasoning_effort="minimal",
                window=15,
            )
            if isinstance(parsed, ReplyChoice) and parsed.reply_id in ids:
                choice = parsed
        except engine.StoryUnavailable as exc:
            logger.info("season: reply classifier unavailable (%s); matching instead", exc)
        except Exception:  # noqa: BLE001 - a reading never costs a turn
            logger.warning("season: reply classifier failed; matching instead", exc_info=True)
        if usage and db is not None and user is not None:
            _record_classifier_cost(db, user, usage)
    if choice is None:
        reply_id, score = match_reply(turn, text)
        reply = reply_by_id(turn, reply_id)
        choice = ReplyChoice(
            reply_id=str(reply.get("id")),
            expresses=(reply.get("path") or "none") if turn.get("gate") else "none",
            confidence=round(min(1.0, score), 3),
            # QA-STORY: below the threshold no route was expressed — the fallback is
            # where the scene goes, not what the learner said.
            clear=score >= MATCH_THRESHOLD,
        )
    _ROUTE_CACHE[key] = choice
    while len(_ROUTE_CACHE) > _ROUTE_CACHE_LIMIT:
        _ROUTE_CACHE.popitem(last=False)
    return choice


def _record_classifier_cost(db, user, usage: list[dict]) -> None:
    try:
        from app.services.pilot_events import PilotEventService

        PilotEventService(db).record(
            "journey_story_model_call",
            user_id=user.id,
            entity_type="season_script",
            payload={"stage": "ReplyChoice", **usage[-1], "call_cost_usd": usage[-1].get("cost_usd") or 0.0},
            cost_usd=float(sum(float(row.get("cost_usd") or 0.0) for row in usage)),
        )
    except Exception:  # noqa: BLE001 - telemetry never costs a turn
        logger.warning("season: classifier cost row not recorded", exc_info=True)


def _walk(turns: list[dict[str, Any]], routed: list[tuple[str, dict[str, Any]]]) -> tuple[int, dict[int, int]]:
    """Where the conversation stands after ``routed`` exchanges: the turn index now
    owed, and how many times each turn has been answered. Le Quartier: a question
    that waits for an earlier answer (``only_after``) is passed over when that
    answer went another way."""

    taken: dict[str, str] = {}
    index = _asked_from(turns, 0, taken)
    answered: dict[int, int] = {}
    for _text, reply in routed:
        if index >= len(turns):
            break
        answered[index] = answered.get(index, 0) + 1
        if reply.get("repeat_once") and answered[index] == 1:
            continue
        convince = turns[index].get("convince")
        if convince and reply.get("id") == "objection" and answered[index] < int(convince.get("attempts") or 1):
            continue  # WP-113: the next objection; the learner tries again
        taken[str(turns[index].get("id"))] = str(reply.get("id"))
        index = _asked_from(turns, index + 1, taken)
    return index, answered


def _asked_from(turns: list[dict[str, Any]], index: int, taken: dict[str, str]) -> int:
    """The first question from ``index`` on that is asked, given the replies today's
    earlier questions took (``taken``: turn id → reply id)."""

    while index < len(turns) and not asked_after(turns[index], taken):
        index += 1
    return index


def _replay(
    db, user, turns: list[dict[str, Any]], scene_id: str, history: list | None
) -> tuple[list[tuple[str, dict[str, Any]]], set[str]]:
    """Replay the conversation so far to know which turn is owed: the route each
    exchange took is kept with it (QA-STORY); older exchanges are re-read by the
    matcher (no model, so ``db`` and ``user`` may be ``None``). Returns the routed
    replies and the turns already asked again."""

    routed: list[tuple[str, dict[str, Any]]] = []
    asked: set[str] = set()
    for exchange in history or []:
        exchange = exchange or {}
        learner = str(exchange.get("learner") or "")
        route = exchange.get("route") if isinstance(exchange.get("route"), dict) else {}
        if exchange.get("free"):
            if route.get("reply") == ASK_AGAIN:
                asked.add(str(route.get("turn")))
            continue
        if not learner.strip():
            continue
        index, _ = _walk(turns, routed)
        if index >= len(turns):
            break
        kept = route.get("turn") == turns[index].get("id") and any(
            row.get("id") == route.get("reply") for row in turns[index].get("replies") or []
        )
        if kept:
            routed.append((learner, reply_by_id(turns[index], str(route.get("reply")))))
            continue
        choice = card_choice(turns[index], learner) or classify(db, user, scene_id=scene_id, turn=turns[index], text=learner, use_model=False)
        routed.append((learner, reply_by_id(turns[index], choice.reply_id)))
    return routed, asked


def _scene_id(scenario) -> str:
    """The reply router's cache key for this scene (a reprise has no scene of its own)."""

    season_ctx = scenario.story_context.get(SEASON_CONTEXT_KEY) or {}
    scene_id = str(scenario.story_context.get("scene_id") or "")
    reprise = season_ctx.get("reprise") if isinstance(season_ctx.get("reprise"), dict) else None
    if reprise is not None:
        scene_id = scene_id or f"reprise:{reprise.get('token') or ''}"
    return scene_id


def current_turn(scenario, history: list | None) -> dict[str, Any] | None:
    """The authored turn the learner is answering now, or ``None`` off an authored page."""

    season_ctx = (getattr(scenario, "story_context", None) or {}).get(SEASON_CONTEXT_KEY) or {}
    turns: list[dict[str, Any]] = list(season_ctx.get("turns") or [])
    if not turns:
        return None
    routed, _asked = _replay(None, None, turns, _scene_id(scenario), history)
    index, _answered = _walk(turns, routed)
    return turns[min(index, len(turns) - 1)]


@dataclass(frozen=True, slots=True)
class Addressee:
    """Who the turn now owed is for: id, the name the learner reads, how they speak to the learner."""

    id: str
    name: str
    register: str


def addressee_of(scenario, history: list | None) -> Addressee | None:
    """The person the learner is answering on this turn (#594), from the cast.

    A tentpole page has several addressees (Gus asks, then Margaux), and how each of them
    speaks to the learner is the *person's* (``address.known_register``), never the scene's:
    the scene's character is only whoever spoke first. ``None`` when the turn names nobody the
    cast knows (the learner, a narrator), so the caller keeps the scene's own reading.
    """

    from app.services.cast_registry import display_name

    turn = current_turn(scenario, history)
    person = str((turn or {}).get("to") or "").strip()
    if not person:
        return None
    season_ctx = scenario.story_context.get(SEASON_CONTEXT_KEY) or {}
    try:
        season = load_season(str(season_ctx.get("id") or "s1"))
    except Exception:  # noqa: BLE001 - a missing season file never costs the turn
        return None
    # The registers the day was planned with; a day planned before they were kept reads the
    # season's own (the cast's ``address``).
    registers = season_ctx.get("registers") or address.season_registers(season, effective_flags(season, None))
    register = address.known_register(None, person, registers=registers)
    name = display_name(person) or display_names(season.cast).get(person) or ""
    return Addressee(id=person, name=name, register=register) if register and name else None


def evaluate_tentpole_turn(db, *, user, scenario, task, answer, turn_index: int, assistance, history=None):
    """The learner's reply, routed; the bible's reaction; the day's close when due."""

    from app.services import living_story as engine
    from app.services.journey_contracts import (
        ResponseEvaluation,
        StoryOutcomeProposal,
        TaskOutcome,
    )

    season_ctx = scenario.story_context.get(SEASON_CONTEXT_KEY) or {}
    turns: list[dict[str, Any]] = list(season_ctx.get("turns") or [])
    scene_id = _scene_id(scenario)
    # WP-124a: a reprise re-reads a page on a day the model already failed — its
    # replies are routed by the matcher alone, under the reprise's own cache key.
    reprise = season_ctx.get("reprise") if isinstance(season_ctx.get("reprise"), dict) else None
    use_model = reprise is None
    if answer.is_blank or not turns:
        return ResponseEvaluation(
            outcome=TaskOutcome.UNSCORED,
            assistance=assistance,
            observations=[],
            turn_consumed=False,
            pending=True,
            failure_reason="empty_answer" if answer.is_blank else "season_turn_missing",
        )
    routed, asked = _replay(db, user, turns, scene_id, history)
    index, answered = _walk(turns, routed)
    if scene_record.enabled() and (first := _listening_route(history, index, turns)) is not None:
        # The page's one question has its answer, and the scene asked one of its own: this
        # reply answers that, and closes the day.
        return _listening_answer(
            db, user=user, scenario=scenario, task=task, answer=answer, turn_index=turn_index,
            assistance=assistance, history=history, turns=turns, routed=routed, first=first,
            use_model=use_model,
        )
    index = min(index, len(turns) - 1)
    turn = turns[index]
    carded = card_choice(turn, answer.text)
    if carded is None and reply_is_not_french(answer.text):
        # QA-CLOSE: a reply in German or English is never routed to a branch; the
        # addressee asks for it in French, in character, and the turn is still owed.
        return _ask_again_evaluation(
            db, user, scenario, task, answer, turn_index, assistance, history, turn, french_please=True
        )
    band = str((season_ctx.get("page") or {}).get("band") or "") or None
    # Story engine Phase 3: what the addressee knows of the learner from earlier days
    # (the day's source context, narrowed to them).
    known = story_memory.known_to(
        ((scenario.story_context or {}).get("source") or {}).get(story_memory.MEMORY_KEY),
        str(turn.get("to") or scenario.character_id),
    )
    # #145: what the scene has said so far, this turn included. The reader is told it, and
    # it decides below whether the turn's question has been answered.
    ledger = _ledger_now(scenario, task, turns, history, answer.text, db=db) if scene_record.enabled() else None
    planned = int(getattr(task, "max_turns", 0) or len(turns))
    # A day planned with the extra exchange asks it; one already under way keeps its count.
    may_listen = not routed and asks_only_once(turns) and planned > 1
    choice = carded or classify(
        db, user, scene_id=scene_id, turn=turn, text=answer.text, history=history, use_model=use_model, band=band,
        known=known, ledger=ledger, one_exchange=may_listen,
    )
    # STORY-LISTENS 2026-10-12: the addressee first answers what the learner actually
    # wrote (a name, a question, a joke), then the authored reaction plays. Only a
    # model reading carries one; a card tap or the matcher plays the page as written.
    if carded is not None:
        ack = None
    elif scene_record.enabled():
        ack = _checked_ack(
            db, user, choice.ack_fr, turn=turn, answer=answer, history=history, ledger=ledger, turn_index=turn_index
        )
    else:
        ack = clean_ack(choice.ack_fr, learner_text=answer.text, address=turn_address(turn))
    if (
        carded is None
        and not choice.clear
        # A «convaincre» counts its own attempts; any other posed solve — a «choix»
        # answered in free text rather than by its cards included — is asked again
        # like a turn (walk #78: a question back played Lila's «"Pas encore" ?»
        # as if the learner had said it).
        and turn.get("from_solve") != "convaincre"
        and str(turn.get("id")) not in asked
        and (turn.get("ask_again") or not (turn.get("gate") or turn.get("convince")))
        # #262: «matches none of the authored replies» is not «did not answer». A reply
        # that takes up the question's own subject («Je garde la cuisine», «Je reste
        # trois jours») was an answer: the scene hears it (the fallback route plays, the
        # ack answers the content) and moves on, never re-asking it.
        and not answers_question(turn, answer.text, intent=choice.learner_intent if scene_record.enabled() else None)
    ):
        # QA-STORY: the reply said none of what the turn is about (a name alone, a
        # greeting, another subject). The addressee asks once for the missing part;
        # nothing is assumed, nothing is spent. A second unclear reply takes the
        # turn's fallback. STORY-LISTENS: a turn with no authored «ask again» line
        # asks its own question again rather than playing the fallback as if the
        # learner had said it.
        evaluation = _ask_again_evaluation(
            db, user, scenario, task, answer, turn_index, assistance, history, turn, ack=ack,
            heard=_heard(choice, None),
        )
        if evaluation is not None:
            return evaluation
    reply = reply_by_id(turn, choice.reply_id)
    again = bool(reply.get("repeat_once") and answered.get(index, 0) >= 1)
    beats = list(reply.get("again") or []) if again and reply.get("again") else list(reply.get("beats") or [])
    if turn.get("convince"):
        # WP-113 «Convaincre»: the next objection, or the interlude and the outcome.
        beats = convince_outcome(turn, reply.get("id"), attempt=answered.get(index, 0))
    routed.append((answer.text, reply))
    next_index, _ = _walk(turns, routed)
    # #776: the reader's lines join the page's own in one reply; one that says a line of
    # the page again is dropped, and the page's words stand.
    after = list(turn.get("after") or []) if (not reply.get("repeat_once") or again) else []
    page_lines = _page_lines(scenario, [*beats, *after])
    if ack and scene_record.enabled() and _says_again(db, user, ack, page_lines, turn_index):
        ack = None
    # The day's rhythm may plan fewer exchanges than the page has turns: the
    # conversation then closes on this one, and the turns it did not reach keep
    # only what they set whatever is said (``_settle_tentpole``).
    closing = next_index >= len(turns) or int(turn_index) + 1 >= planned
    listen = (
        _checked_listen(db, user, choice.listen_fr, turn=turn, answer=answer, history=history, ledger=ledger, turn_index=turn_index)
        if carded is None and closing and may_listen
        else None
    )
    if listen and _says_again(db, user, listen, [*page_lines, *([ack] if ack else [])], turn_index):
        listen = None
    closing = closing and listen is None
    if ack:
        beats = [ack_panel(_named_turn(scenario, turn), ack), *beats]
    beats += after
    if listen:
        beats.append({**ack_panel(_named_turn(scenario, turn), listen), "id": f"{turn.get('id')}.listen"})
    closed_reading = None
    if closing and not scene_record.enabled():
        # Until WP-110 draws the page, the rest of the day is said here; the
        # ending is the «À suivre…» caption alone.
        beats += list(season_ctx.get("tail") or [])
    elif closing:
        # The conversation ends from what was said, then the rest of the day is said here;
        # the ending is the «À suivre…» caption alone.
        beats, closed_reading = _closed(
            db, user, scenario, turn=turn, ledger=ledger, history=history, beats=beats, band=band,
            learner_text=answer.text, turn_index=turn_index, use_model=use_model and carded is None,
        )
    from app.services.season.stage import attempt_stage

    stage = attempt_stage(
        str(turn.get("id")),
        str(reply.get("id")),
        beats,
        next_turn_id=None if closing else str((turns[next_index] if next_index < len(turns) and next_index != index else turn).get("id")),
        closing=closing,
        chosen=carded is not None,
    )
    from app.services.season.turns import reaction_lines

    addressee = str(scenario.character_id)
    # #313: the words only. Who says each line is ``reply_lines``; a «Lila : » in the
    # text was printed under the addressee's face (Camille speaking for Lila).
    reply_fr = reaction_text(beats, addressee=addressee, labelled=False)
    spoken_lines_out = reaction_lines(beats, addressee=addressee)
    if not closing and not listen:
        upcoming = turns[next_index] if next_index != index else turn
        # A question passed over (``only_after``) still has the panels that led to it.
        lead = (
            [panel for row in turns[index + 1 : next_index + 1] for panel in row.get("lead_in") or []]
            if next_index != index
            else []
        )
        asked = [*lead, upcoming["panel"]] if next_index != index else []
        question = reaction_text(asked, addressee=addressee, labelled=False) if asked else ""
        spoken_lines_out += reaction_lines(asked, addressee=addressee)
        reply_fr = "\n".join(part for part in (reply_fr, question) if part)
    reply_fr = reply_fr or "…"
    # WP-113: when the next question is «Le choix», its cards go with the reply.
    upcoming_turn = turns[next_index] if not closing and next_index < len(turns) and next_index != index else None
    next_choices = choice_cards(upcoming_turn) if upcoming_turn else []
    # QA-STORY: every next question brings its own task line (it was only a posed
    # solve's, so turn 2 was asked under turn 1's task).
    next_task = str(upcoming_turn.get("task_native") or "") if upcoming_turn else ""
    proposal = None
    if closing:
        proposal = _closing_proposal(
            engine, db, user, scenario, turns=turns, routed=routed, final_choice=choice, reading=closed_reading
        )
        proposal = StoryOutcomeProposal(
            outcome_key="resolved",
            callback_fr=proposal["callback_fr"],
            character_id=scenario.character_id,
            details=proposal,
        )
    # The story answers every reply; the verdict only says whether the learner's words
    # were understood as one of the scene's replies (never «right» or «wrong» plot).
    understood = heard_as_meant(choice)
    # The page answers what the learner meant; the form is corrected in the margin
    # (never punished in the plot — the bible's rule).
    from app.services.story_lanes import margin_correction, split_margin

    correction, margin_failure = split_margin(
        margin_correction(
            db, user=user, scenario=scenario, task=task, answer=answer, turn_index=turn_index, history=history
        )
    )
    return ResponseEvaluation(
        outcome=TaskOutcome.MET if understood else TaskOutcome.PARTIALLY_MET,
        assistance=assistance,
        observations=[],
        character_reply_fr=reply_fr,
        correction=correction,
        consequence=proposal,
        needs_repair=not closing,
        failure_reason="reply_source:authored_season",
        check_failure=margin_failure,
        reply_lines=spoken_lines_out,
        next_choices=next_choices,
        next_task_native=next_task or None,
        next_addressee=turn_addressee(upcoming_turn, scenario) if upcoming_turn else None,
        next_hint_native=hint_for(upcoming_turn, (season_ctx.get("page") or {}).get("language")) if upcoming_turn else None,
        next_suggested_fr=turn_example(upcoming_turn) if upcoming_turn else None,
        next_translation_native=" ".join(
            str(line.get("text_native") or "")
            for line in ((upcoming_turn or {}).get("panel") or {}).get("lines") or []
            if line.get("text_native")
        ).strip() or None,
        route={
            "turn": str(turn.get("id")),
            "reply": str(reply.get("id")),
            # What the learner meant, as a sentence they could say: the recap's
            # «une phrase à redire» is this, never the question's scripted example.
            **({"say_fr": said} if (said := routed_sentence(reply, understood, turn)) else {}),
            # #535: this route's label was a clue's tap target, so the page has no sentence
            # for it. Only then may the recap offer the learner's own corrected sentence; a
            # fallback or clumsy route says nothing the learner meant.
            **(
                {"tap": True}
                if scene_record.enabled() and understood and not reply.get("clumsy") and is_tap_target(turn)
                else {}
            ),
            # The scene asked one of its own: how the page's question was answered waits
            # with the exchange until the day closes on the next reply.
            **(
                {"listens": {"expresses": choice.expresses, "value": choice.value, "confidence": choice.confidence}}
                if listen
                else {}
            ),
        },
        heard=_heard(choice, reply),
        stage=stage,
    )


def _heard(choice: ReplyChoice | None, reply: dict[str, Any] | None) -> dict[str, Any] | None:
    """Story engine Phase 3: what this exchange tells the day's memory — the authored
    meaning of the reply the learner expressed, and what the reader says they
    established about themselves (checked against their words at settle)."""

    heard: dict[str, Any] = {}
    if choice is not None and choice.clear and reply and reply.get("means"):
        heard["meant"] = str(reply["means"])
    if choice is not None and choice.learned:
        heard["learned"] = [fact.model_dump() for fact in choice.learned]
    if choice is not None and choice.learner_intent and scene_record.enabled():
        heard["intent"] = choice.learner_intent
    return heard or None


#: The route of the reply to the scene's own question (:func:`asks_only_once`).
HEARD = "__heard__"


def _ledger_now(
    scenario, task, turns: list[dict[str, Any]], history: list | None, learner_text: str, *, db=None
) -> dict[str, Any]:
    return scene_ledger.build(
        opening_line_fr=getattr(task, "opening_line_fr", None) or _opening_of(turns),
        history=history,
        learner_text=learner_text,
        in_the_room=scene_ledger.room_of((scenario.story_context or {}).get("draft")),
        # #1167: what the page and its «Précédemment» box put in writing stays as they wrote
        # it, read as the free scene reads it (``living_story._turn_payload``).
        read_in=scene_ledger.page_texts((scenario.story_context or {}).get("draft"), _box_of(db, scenario)),
    )


def _box_of(db, scenario) -> list[str]:
    """The «Précédemment» box the learner read above this page (``script_payload``), or
    nothing when the scene cannot be read (no session, a reprise with no scene row).

    Review of #1174: a season day's ledger read only the page, so a card quoted only in the
    box («La carte « Règle n°1 : rester » est sous le sucrier.») could be read in other words."""

    scene_id = str((scenario.story_context or {}).get("scene_id") or "")
    if db is None or not scene_id:
        return []
    try:
        from uuid import UUID

        from app.db.models.graphic_novel import GraphicNovelScene

        scene = db.get(GraphicNovelScene, UUID(scene_id))
    except (ValueError, TypeError):
        return []
    box = (scene.script_payload or {}).get("previously_fr") if scene is not None else None
    return [str(line) for line in box if line] if isinstance(box, list) else []


def _listening_route(history: list | None, index: int, turns: list[dict[str, Any]]) -> dict[str, Any] | None:
    """The route of the exchange whose reply now answers the scene's own question, if one
    is owed: the page's questions are all answered and the last real answer asked it."""

    if index < len(turns):
        return None
    for exchange in reversed(history or []):
        if not isinstance(exchange, dict) or exchange.get("free"):
            continue
        route = exchange.get("route")
        return route if isinstance(route, dict) and isinstance(route.get("listens"), dict) else None
    return None


def _closed(
    db, user, scenario, *, turn, ledger, history, beats, band, learner_text, turn_index, use_model: bool
):
    """``beats`` with the conversation's last words and the page's tail after them, and what
    the closer made of the reply. The tail always plays, its jumps said as jumps."""

    from app.services.season.closing import with_cuts, written_close

    season_ctx = scenario.story_context.get(SEASON_CONTEXT_KEY) or {}
    tail = with_cuts(str(season_ctx.get("id") or "s1"), season_ctx.get("page") or {}, list(season_ctx.get("tail") or []))
    written, reading = written_close(
        db, user, scenario=scenario, turn=turn, ledger=ledger, history=history, beats=beats, tail=tail, band=band,
        learner_text=learner_text, use_model=use_model,
        on_problem=lambda code: _count_dropped_line(db, user, [code], turn_index),
        on_usage=lambda usage: _record_classifier_cost(db, user, usage) if db is not None and user is not None else None,
    )
    return [*beats, *written, *tail], reading


def _listening_answer(
    db, *, user, scenario, task, answer, turn_index, assistance, history, turns, routed, first, use_model
):
    """The learner answers the scene's own question: nothing is routed, the day closes."""

    from app.services import living_story as engine
    from app.services.journey_contracts import ResponseEvaluation, StoryOutcomeProposal, TaskOutcome
    from app.services.season.stage import attempt_stage
    from app.services.season.turns import reaction_lines
    from app.services.story_lanes import margin_correction

    season_ctx = scenario.story_context.get(SEASON_CONTEXT_KEY) or {}
    turn = turns[-1]
    held = first.get("listens") or {}
    ledger = _ledger_now(scenario, task, turns, history, answer.text, db=db)
    beats, reading = _closed(
        db, user, scenario, turn=turn, ledger=ledger, history=history, beats=[],
        band=str((season_ctx.get("page") or {}).get("band") or "") or None,
        learner_text=answer.text, turn_index=turn_index, use_model=use_model,
    )
    final_choice = ReplyChoice(
        reply_id=str(first.get("reply")),
        expresses=held.get("expresses") or "none",
        value=held.get("value"),
        confidence=float(held.get("confidence") or 0.0),
    )
    proposal = _closing_proposal(
        engine, db, user, scenario, turns=turns, routed=routed, final_choice=final_choice, also_said=[answer.text],
        reading=reading,
    )
    addressee = str(scenario.character_id)
    heard: dict[str, Any] = {}
    if reading is not None and reading.learned:
        heard["learned"] = [fact.model_dump() for fact in reading.learned]
    if reading is not None and reading.learner_intent:
        heard["intent"] = reading.learner_intent
    return ResponseEvaluation(
        outcome=TaskOutcome.MET if final_choice.confidence >= MATCH_THRESHOLD else TaskOutcome.PARTIALLY_MET,
        assistance=assistance,
        observations=[],
        character_reply_fr=reaction_text(beats, addressee=addressee, labelled=False) or "…",
        correction=margin_correction(
            db, user=user, scenario=scenario, task=task, answer=answer, turn_index=turn_index, history=history
        ),
        consequence=StoryOutcomeProposal(
            outcome_key="resolved",
            callback_fr=proposal["callback_fr"],
            character_id=scenario.character_id,
            details=proposal,
        ),
        needs_repair=False,
        failure_reason="reply_source:authored_season",
        reply_lines=reaction_lines(beats, addressee=addressee),
        next_choices=[],
        # The line to say aloud still follows the page's question.
        route={
            "turn": str(turn.get("id")),
            "reply": HEARD,
            **{key: first[key] for key in ("say_fr", "tap") if key in first},
        },
        heard=heard or None,
        stage=attempt_stage(str(turn.get("id")), None, beats, next_turn_id=None, closing=True),
    )


def _opening_of(turns: list[dict[str, Any]]) -> str:
    """The first question's words, for a task that carries no opening line."""

    panel = (turns[0].get("panel") if turns else None) or {}
    return " ".join(str(line.get("text_fr") or "") for line in panel.get("lines") or []).strip()


def _checked_ack(db, user, ack, *, turn, answer, history, ledger, turn_index) -> str | None:
    """The reader's first line back, when it is safe to play and holds to the scene's record.

    A line that does not is dropped and the authored reaction plays alone: the page always
    has its own words, so nothing is retried and no learner waits. Every drop is counted
    (code and outcome, no text), so a check that fires too often shows in production."""

    from app.services import lane_guards

    line = clean_ack(ack, learner_text=answer.text, address=turn_address(turn))
    if line is None:
        return None
    findings = lane_guards.scene_findings(line, {"ledger": ledger, "learner_text": answer.text, "history": history})
    if findings:
        _count_dropped_line(db, user, [finding.code for finding in findings], turn_index)
        return None
    return line


def _page_lines(scenario, panels: list[dict[str, Any]]) -> list[str]:
    """The words of ``panels`` as the learner reads them, one entry a line."""

    from app.services.season.turns import reaction_text

    return reaction_text(panels, addressee=str(scenario.character_id), labelled=False).splitlines()


def _says_again(db, user, line: str, said: list[str], turn_index: int) -> bool:
    """#776: whether a written line says a line of the same reply again (counted when it does)."""

    from app.services import lane_guards

    if lane_guards.repeated_line(line, said) is None:
        return False
    _count_dropped_line(db, user, ["reply_repeats_a_line"], turn_index)
    return True


def _checked_listen(db, user, line, *, turn, answer, history, ledger, turn_index) -> str | None:
    """The scene's own next question, when it is a question and holds to the record. A line
    that does not is dropped, and the page closes on this reply as it always has."""

    checked = _checked_ack(db, user, line, turn=turn, answer=answer, history=history, ledger=ledger, turn_index=turn_index)
    return checked if checked and checked.rstrip().endswith("?") else None


def _count_dropped_line(db, user, codes: list[str], turn_index: int) -> None:
    from app.services.pilot_events import PilotEventService
    from app.services.story_lanes import GUARD_FIRED_EVENT

    if db is None or user is None:
        return
    events = PilotEventService(db)
    for code in codes:
        events.record(
            GUARD_FIRED_EVENT, user_id=user.id, entity_type="living_story",
            payload={"code": code, "outcome": "dropped", "turn_index": turn_index, "lane": "authored"},
            cost_usd=0.0,
        )


#: The route an «ask again» exchange records: no reply of the turn was expressed.
ASK_AGAIN = "__ask_again__"


def _cast_names(scenario) -> set[str]:
    from app.services.cast_registry import name_words

    season_ctx = scenario.story_context.get(SEASON_CONTEXT_KEY) or {}
    names: set[str] = (
        name_words()
        if scene_record.enabled()
        else {"Odile", "Margaux", "Lila", "Marin", "Gus", "Augustin", "Romy", "Camille", "Marchand"}
    )
    try:
        season = load_season(str(season_ctx.get("id") or "s1"))
        for member in season.cast:
            names.update(part for part in member.name.replace("«", " ").replace("»", " ").split() if part[:1].isupper())
    except Exception:  # noqa: BLE001, S110 - a name filter never costs a turn
        pass
    return names


def _named_turn(scenario, turn: dict[str, Any]) -> dict[str, Any]:
    """The turn with its addressee's display name. A «choix» posed as a turn carries
    ``to_name: None``; without a name the ask-again line read «lila_bonnet : Pardon ?»
    (EXPERIENCE-REVIEW 2026-10-04, A1 day 27 of the walk)."""

    if turn.get("to_name") or not turn.get("to"):
        return turn
    season_ctx = scenario.story_context.get(SEASON_CONTEXT_KEY) or {}
    try:
        season = load_season(str(season_ctx.get("id") or "s1"))
    except Exception:  # noqa: BLE001 - a missing name never costs the turn
        return turn
    name = display_names(season.cast).get(str(turn.get("to")))
    return {**turn, "to_name": name} if name else turn


def _ask_again_evaluation(
    db, user, scenario, task, answer, turn_index, assistance, history, turn, *, french_please=False, ack=None,
    heard=None,
):
    from app.services.journey_contracts import ResponseEvaluation, TaskOutcome
    from app.services.season.page import translates
    from app.services.season.stage import attempt_stage
    from app.services.season.turns import (
        ask_again_panel,
        french_please_panel,
        learner_name,
        reaction_lines,
    )
    from app.services.story_lanes import margin_correction, split_margin

    turn = _named_turn(scenario, turn)
    if french_please:
        page = (scenario.story_context.get(SEASON_CONTEXT_KEY) or {}).get("page") or {}
        language = str(page.get("language") or "")
        panel = french_please_panel(turn, native=language if translates(page.get("band"), language) else None)
    else:
        panel = ask_again_panel(turn, answer.text, not_names=_cast_names(scenario))
        named = panel is not None and learner_name(answer.text, not_names=_cast_names(scenario)) is not None
        if panel is None:
            panel = generic_ask_again_panel(turn)
            named = False
        if panel is None:
            return None  # no question to ask again: the turn's fallback plays
        if ack and not named:
            # The authored named line already greets a name; any other reaction to
            # what was said comes first.
            panel = {**panel, "lines": [*ack_panel(turn, ack)["lines"], *panel["lines"]]}
    addressee = turn_addressee(turn, scenario)
    beats = [panel] if panel else []
    correction, margin_failure = split_margin(
        margin_correction(
            db, user=user, scenario=scenario, task=task, answer=answer, turn_index=turn_index, history=history
        )
    )
    return ResponseEvaluation(
        outcome=TaskOutcome.PARTIALLY_MET,
        assistance=assistance,
        observations=[],
        character_reply_fr=reaction_text(beats, addressee=addressee, labelled=False) or "…",
        correction=correction,
        needs_repair=True,
        # Free: the question is still owed, so the exchange it took is given back.
        turn_consumed=False,
        failure_reason="reply_source:authored_season",
        check_failure=margin_failure,
        reply_lines=reaction_lines(beats, addressee=addressee),
        # A «choix» asked again keeps its cards.
        next_choices=choice_cards(turn) if turn.get("choice") else [],
        next_task_native=str(turn.get("task_native") or "") or None,
        route={"turn": str(turn.get("id")), "reply": ASK_AGAIN},
        heard=heard,
        # Le Quartier: the question is still owed, so it is the one now asked.
        stage=attempt_stage(str(turn.get("id")), None, beats, next_turn_id=str(turn.get("id")), closing=False),
    )


def _closing_proposal(
    engine, db, user, scenario, *, turns, routed, final_choice: ReplyChoice, also_said: list[str] | None = None,
    reading: Any = None,
) -> dict[str, Any]:
    season_ctx = scenario.story_context.get(SEASON_CONTEXT_KEY) or {}
    ending = season_ctx.get("ending") or {}
    routing = []
    taken: dict[str, str] = {}
    index = _asked_from(turns, 0, taken)
    answered: dict[int, int] = {}
    for text, reply in routed:
        if index >= len(turns):
            break
        turn = turns[index]
        choice = final_choice if (text, reply) == routed[-1] else None
        routing.append(
            {
                "turn_id": turn.get("id"),
                "reply_id": reply.get("id"),
                "signal": gate_signal(turn, reply, choice),
                "gate": turn.get("gate"),
                "value": choice.value if choice else None,
                "learner": text[:300],
            }
        )
        answered[index] = answered.get(index, 0) + 1
        if not (reply.get("repeat_once") and answered[index] == 1):
            taken[str(turn.get("id"))] = str(reply.get("id"))
            index = _asked_from(turns, index + 1, taken)
    last_reply = reaction_text(list(routed[-1][1].get("beats") or []), addressee=str(scenario.character_id))
    resolution_fr = str(ending.get("text_fr") or scenario.title_fr)
    summary = str(ending.get("text_native") or ending.get("text_fr") or scenario.title_fr)
    return {
        "outcome": "met",
        "understood_intent": f"season:{season_ctx.get('position', {}).get('key')}:" + ",".join(
            f"{row['turn_id']}={row['reply_id']}" for row in routing
        ),
        "evidence_quotes": [*[text[:300] for text, _ in routed], *[text[:300] for text in also_said or []]][-6:],
        "reply_fr": (last_reply or "…")[:450],
        "needs_clarification": False,
        "resolution_fr": resolution_fr[:450],
        "summary_native": summary[:350],
        "callback_fr": resolution_fr[:220],
        "commitments": [],
        "resolved_commitment_ids": [],
        "chapter_resolved": season_ctx.get("position", {}).get("day_in_segment") == 2,
        "demonstrated_target_ids": [],
        "feeling_shift": "steady",
        "development_index": 0,
        "season_turns": routing,
        **({"tomorrow_question_fr": question} if (question := getattr(reading, "tomorrow_question_fr", "")) else {}),
        "usage": [],
        "revision": engine.story_revision(db, user),
    }


# ---------------------------------------------------------------------------
# Settling a day
# ---------------------------------------------------------------------------


def _position_of(season: Season, row: dict[str, Any]) -> Position | None:
    segment = next((seg for seg in season.segments if seg.id == row.get("segment")), None)
    if segment is None:
        return None
    return Position(
        season_id=season.id,
        segment=segment,
        segment_index=season.segments.index(segment),
        day_in_segment=int(row.get("day_in_segment") or 1),
        season_day=int(row.get("season_day") or 1),
        flex=int(row.get("flex") or 0),
    )


def settle(
    live: dict[str, Any],
    *,
    story_context: dict[str, Any],
    details: dict[str, Any],
    event_id: str,
    date_iso: str | None,
    day_index: int,
    relationships: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """The season state once a day's exchange is settled (idempotent per event)."""

    season_ctx = story_context.get(SEASON_CONTEXT_KEY) or {}
    if not season_ctx.get("id") or season_ctx.get("reprise"):
        # WP-124a: a reprise re-reads a settled page; it settles nothing again and
        # is not a played season day.
        return live
    season = load_season(str(season_ctx["id"]))
    state = dict(live.get(SEASON_KEY) or {"id": season.id})
    state.setdefault("id", season.id)
    if any(row.get("event_id") == event_id for row in state.get("played") or []):
        return live
    pos = _position_of(season, season_ctx.get("position") or {})
    seed = str(season_ctx.get("seed") or "")
    extra: dict[str, Any] | None = None
    if season_ctx.get("kind") == "tentpole":
        state = _settle_tentpole(season, state, season_ctx, details, event_id=event_id, day=day_index, seed=seed)
    else:
        state = _settle_gap(season, state, season_ctx, details, event_id=event_id, day=day_index)
    # WP-124b: a bridge stages the gap's missing moments (and may close the gap); a
    # tentpole served by the recovery closes the gap it cut short. Both say so.
    if isinstance(season_ctx.get("bridge"), dict):
        state, extra = _settle_bridge(season, state, season_ctx, details, event_id=event_id, day=day_index, date_iso=date_iso)
    elif isinstance(season_ctx.get("recovery"), dict):
        state, extra = _settle_recovered_tentpole(season, state, season_ctx, event_id=event_id, date_iso=date_iso)
    if pos is not None:
        state = record_played(state, pos, date_iso=date_iso, event_id=event_id, extra=extra)
    live = dict(live)
    live[SEASON_KEY] = state
    # WP-132B: the archive day or the epilogue's last page closes the season; a
    # finished season's ending is carried into the life the continuation reads.
    live = after_settle(live, season_ctx, date_iso=date_iso, event_id=event_id)
    if relationships is not None:
        _apply_registers(season, state, relationships)
    return live


def _settle_tentpole(season: Season, state: dict, season_ctx: dict, details: dict, *, event_id: str, day: int, seed: str) -> dict:
    page = season_ctx.get("page") or {}
    turns = {turn.get("id"): turn for turn in turns_of(page)}
    projected = {turn.get("id"): turn for turn in season_ctx.get("turns") or []}
    turns.update({key: value for key, value in projected.items() if key not in turns})
    routing = list(details.get("season_turns") or [])
    # Le Quartier: what each question of the day took, for the questions that wait
    # for an earlier answer (``only_after``): one passed over sets nothing.
    taken = {str(row.get("turn_id")): str(row.get("reply_id")) for row in routing if isinstance(row, dict)}
    answered = set()
    convinced: dict[str, set[str]] = {}
    for position_in_day, row in enumerate(routing):
        turn = turns.get(row.get("turn_id"))
        if not turn:
            continue
        answered.add(turn.get("id"))
        reply = reply_by_id(turn, row.get("reply_id"))
        if turn.get("convince"):
            convinced.setdefault(str(turn.get("id")), set()).add(str(reply.get("id")))
        if row.get("gate"):
            # The gate's own signal first: what this reply expressed colours the
            # path its conditional sets read (T5: «je veux toi ici» on the romance path).
            state = add_signal(
                state,
                gate=row.get("gate"),
                signal=row.get("signal") or "none",
                source=f"{event_id}:{turn.get('id')}:{position_in_day}",
                day=day,
            )
        flags = effective_flags(season, state, seed=seed)
        state = apply_sets(season, state, turn.get("sets"), source=f"{turn.get('id')}")
        state = apply_sets(season, state, reply.get("sets"), source=f"{turn.get('id')}/{reply.get('id')}")
        state = apply_sets(
            season,
            state,
            conditional_sets(_sets_if(turn) + _sets_if(reply), flags),
            source=f"{turn.get('id')}/{reply.get('id')}/if",
        )
        if row.get("value") and turn.get("value_flag"):
            state = apply_sets(season, state, {turn["value_flag"]: row["value"]}, source=f"{turn.get('id')}/value")
    # WP-113: a «Convaincre» argued to its last objection without landing fails.
    for turn_id, replies in convinced.items():
        if not replies & {"lands", "give_up"}:
            state = apply_sets(season, state, (turns.get(turn_id) or {}).get("convince", {}).get("sets_on_fail"), source=f"{turn_id}/fail")
    # Turns the day's reply did not reach still set what they set whatever is said.
    for turn in turns_of(page):
        if turn.get("id") not in answered and asked_after(turn, taken):
            state = apply_sets(season, state, turn.get("sets"), source=f"{turn.get('id')}/unplayed")
    # Solves the page could not pose yet (WP-112) take the story's default; a choice
    # the learner made (WP-113) was settled above with the turns.
    for solve in solves_of(page):
        if solve.get("id") in answered or not asked_after(solve, taken):
            continue
        option = option_by_id(solve, solve.get("default"))
        if option is None and solve.get("flag") == "s1.camille_gender":
            gender = effective_flags(season, state, seed=seed).get("s1.camille_gender")
            option = next(
                (row for row in solve.get("options") or [] if (row.get("sets") or {}).get("s1.camille_gender") == gender),
                None,
            )
        if option is not None:
            flags = effective_flags(season, state, seed=seed)
            state = apply_sets(season, state, option.get("sets"), source=f"{solve.get('id')}/default")
            state = apply_sets(season, state, conditional_sets(_sets_if(option), flags), source=f"{solve.get('id')}/default/if")
        elif solve.get("mechanic") == "convaincre" and solve.get("sets_on_fail"):
            state = apply_sets(season, state, solve.get("sets_on_fail"), source=f"{solve.get('id')}/default")
    position = season_ctx.get("position") or {}
    tentpole = season.tentpoles.get(str(position.get("segment")))
    if scene_record.enabled() and tentpole is not None and tentpole.opens_with:
        # The days until Day B read it too: Gus does not go back to «vous» in between.
        state = apply_sets(season, state, tentpole.opens_with, source=f"{tentpole.id}/opens_with")
    if tentpole is not None and int(position.get("day_in_segment") or 0) == 2:
        state = apply_sets(season, state, tentpole.state_out, source=f"{tentpole.id}/state_out")
    return state


def _sets_if(row: dict[str, Any]):
    from app.services.season.format import SetsIf

    return [SetsIf.model_validate(item) for item in row.get("sets_if") or []]


def _settle_gap(season: Season, state: dict, season_ctx: dict, details: dict, *, event_id: str, day: int) -> dict:
    position = season_ctx.get("position") or {}
    gap = season.gaps.get(str(position.get("segment")))
    if gap is None:
        return state
    allowed = set(gap.sets_allowed)
    wanted = {
        str(row.get("flag")): row.get("value")
        for row in details.get("season_flags") or []
        if isinstance(row, dict) and str(row.get("flag")) in allowed and row.get("value") not in (None, "")
    }
    if wanted:
        state = apply_sets(season, state, wanted, source=f"{gap.id}.{position.get('day_in_segment')}")
        state[LEARNER_SET_KEY] = {**_learner_set(state), **dict.fromkeys(wanted, gap.id)}
    # What the learner set in their own words on an earlier day of this gap: a later
    # beat's fact never overwrites it (a ticket they moved to the 30th stays the 30th).
    theirs = {flag for flag, where in _learner_set(state).items() if where == gap.id}
    checklist = season_ctx.get("checklist") or {}
    # Only what the day says it staged counts: a scheduled moment the draft skipped
    # stays owed (``director.gap_brief`` offers it again).
    premise = checklist.get("premise_id")
    if premise and not any(row.id == premise for row in gap.premises):
        premise = None
    # Steering read 2026-10-24: a planned beat the served page did not stage (a
    # fallback page about something else) comes back once; missed twice, the plan
    # moves on without it (``director.dropped_beats``) and its fact still settles.
    owed = season_ctx.get("required_premise")
    if owed and owed != premise and owed in {beat.premise for beat in gap.days} and not season_ctx.get("bridge"):
        state = _miss_beat(season, gap, state, str(owed), keep=theirs | set(wanted), day=day, event_id=event_id)
    # WP-113 (owner OK 2026-10-02): the in-between story moves on the learner's
    # engagement, not the calendar. A day the learner did not take up (the turn
    # ended «not_yet») leaves its scheduled moment owed; it is staged again.
    engaged = details.get("outcome") in (None, "met", "partially_met")
    # Story plan (gap-1 comparison runs, owner OK 2026-10-15): a planned beat is
    # staged once its page is served, taken up or not. Held back, it came back the
    # next day and the plan stood still (Marin's soup twice, the ticket twice). A
    # required moment the learner let pass still settles its fact, so the next
    # tentpole holds (``_settled_without_the_learner``).
    planned = premise in {beat.premise for beat in gap.days}
    if premise and not engaged and not planned:
        premise = None
    if premise and not engaged and premise in {need.premise for need in gap.required}:
        state = apply_sets(
            season,
            state,
            {
                flag: value
                for flag, value in _settled_without_the_learner(season, state, gap.id, premise).items()
                if flag not in theirs
            },
            source=f"{gap.id}/{premise}/not_taken_up",
        )
    staged = next((row for row in gap.premises if row.id == premise), None)
    if planned and staged is not None and staged.settles:
        # Gaps 1, 3, 5 and 7 move the ticket (owner hand-off 2026-10-16; gap 1 since the
        # steering read of 2026-10-24, where both learners took the ticket day up without
        # naming a date and on 26 November the ticket still said 18 November): a day that
        # passed without a date from the learner moves it to the story's own.
        settled = {flag: value for flag, value in staged.settles.items() if flag not in wanted and flag not in theirs}
        if settled:
            state = apply_sets(season, state, settled, source=f"{gap.id}/{premise}/settled")
    # WP-113: today's complication card is tomorrow's obstacle (faced today, it is
    # replaced by today's own, or cleared).
    complication = str(checklist.get("complication") or "").strip()
    if complication:
        state["obstacle"] = {"gap": gap.id, "text": complication[:240], "day": int(day), "event_id": event_id}
    else:
        state.pop("obstacle", None)
    if premise:
        rows = [row for row in state.get("premises") or [] if isinstance(row, dict)]
        if not any(row.get("gap") == gap.id and row.get("premise") == premise for row in rows):
            rows.append({"gap": gap.id, "premise": premise, "day": int(day), "event_id": event_id})
        state["premises"] = rows
    moment = checklist.get("small_moment_id")
    if moment:
        moments = list(state.get("moments") or [])
        if moment not in moments:
            moments.append(moment)
        state["moments"] = moments
    staged = next((row for row in gap.premises if row.id == premise), None) if premise else None
    gate = season_ctx.get("gate") or (staged.gate if staged else None)
    signal = details.get("season_signal")
    if gate and signal:
        state = add_signal(state, gate=gate, signal=signal, source=f"{event_id}:gap", day=day)
    # N1 pilot: what the learner decided is committed; a staged callback is played.
    from app.services.season.agency import settle_day

    return settle_day(state, season_ctx, details, event_id=event_id, engaged=engaged)


def _miss_beat(season: Season, gap: Gap, state: dict, premise: str, *, keep: set[str], day: int, event_id: str) -> dict:
    """One more day that did not stage ``premise``, today's planned beat. On its
    second miss the plan moves on without it, and what it settles still holds (a
    ticket day nobody wrote still moves the ticket), unless the learner set it."""

    from app.services.season.director import MISSED_KEY, dropped_beats

    rows = [row for row in state.get(MISSED_KEY) or [] if isinstance(row, dict)]
    rows.append({"gap": gap.id, "premise": premise, "day": int(day), "event_id": event_id})
    state[MISSED_KEY] = rows
    beat = next((row for row in gap.premises if row.id == premise), None)
    if beat is not None and beat.settles and premise in dropped_beats(state, gap.id):
        settled = {flag: value for flag, value in beat.settles.items() if flag not in keep}
        if settled:
            state = apply_sets(season, state, settled, source=f"{gap.id}/{premise}/dropped")
    return state


#: ``{flag: gap id}``: the gap flags the learner settled in their own words, and in
#: which gap (``_settle_gap``). A fact a later day of the same gap stages never
#: overwrites one of them.
LEARNER_SET_KEY = "learner_set"


def _learner_set(state: dict) -> dict[str, str]:
    rows = state.get(LEARNER_SET_KEY)
    return {str(flag): str(where) for flag, where in rows.items()} if isinstance(rows, dict) else {}


def _settled_without_the_learner(season: Season, state: dict, gap_id: str, premise: str) -> dict[str, Any]:
    """The facts a required moment leaves when the learner let it pass: its bridge's
    fixed facts (the ticket moves to 2 December), and for a flag the moment lets the
    learner choose (the usual order), the bridge's first option, unless already set."""

    from app.services.season.bridges import load_bridges
    from app.services.season.flags import stored_flags

    bridge = load_bridges(season.id).get(gap_id)
    moment = next((row for row in bridge.moments if row.premise == premise), None) if bridge else None
    staged = next((row for row in season.gaps[gap_id].premises if row.id == premise), None)
    if moment is None or staged is None:
        return {}
    known = stored_flags(state)
    facts: dict[str, Any] = {fact.flag: fact.value for fact in moment.fixed}

    def first_option(node: Any, flag: str) -> Any:
        if isinstance(node, dict):
            if node.get("flag") == flag and node.get("options"):
                return (node["options"][0].get("sets") or {}).get(flag)
            node = list(node.values())
        if isinstance(node, list):
            return next((value for item in node if (value := first_option(item, flag)) is not None), None)
        return None

    for flag in staged.sets:
        if flag not in facts and known.get(flag) in (None, ""):
            value = first_option(moment.model_dump(), flag)
            if value is not None:
                facts[flag] = value
    return facts


def _shorten(state: dict, row: dict[str, Any]) -> dict:
    """Record a gap the recovery closed early (once per gap)."""

    from app.services.season.clock import SHORTENED_KEY

    rows = [item for item in state.get(SHORTENED_KEY) or [] if isinstance(item, dict)]
    if not any(item.get("gap") == row.get("gap") for item in rows):
        rows.append(row)
    state[SHORTENED_KEY] = rows
    return state


def _settle_bridge(
    season: Season, state: dict, season_ctx: dict, details: dict, *, event_id: str, day: int, date_iso: str | None
) -> tuple[dict, dict[str, Any]]:
    """WP-124b: the bridge's moments the learner played are staged (their turns
    answered); each staged moment's fixed fact is applied. When nothing the gap
    requires is still owed, the gap is closed: tomorrow is the next tentpole."""

    from app.services.season.director import used_premises

    bridge = season_ctx.get("bridge") or {}
    gap = season.gaps.get(str(bridge.get("gap")))
    if gap is None:
        return state, {"bridge": True}
    answered = {str(row.get("turn_id")) for row in details.get("season_turns") or [] if isinstance(row, dict)}
    rows = [row for row in state.get("premises") or [] if isinstance(row, dict)]
    staged: list[str] = []
    for moment in bridge.get("moments") or []:
        premise = str(moment.get("premise") or "")
        if not premise or not answered & {str(turn) for turn in moment.get("turns") or []}:
            continue  # the learner never reached it: still owed
        staged.append(premise)
        if not any(row.get("gap") == gap.id and row.get("premise") == premise for row in rows):
            rows.append({"gap": gap.id, "premise": premise, "day": int(day), "event_id": event_id, "bridge": True})
        state = apply_sets(season, state, moment.get("fixed") or {}, source=f"{gap.id}/bridge/{premise}")
    state["premises"] = rows
    state.pop("obstacle", None)
    owed = [need.premise for need in gap.required if need.premise not in used_premises(state, gap.id)]
    if not owed:
        played = sum(1 for row in state.get("played") or [] if isinstance(row, dict) and row.get("segment") == gap.id)
        segment = next((seg for seg in season.segments if seg.id == gap.id), None)
        state = _shorten(
            state,
            {
                "gap": gap.id,
                # This bridge day is one of the gap's played days.
                "played_days": played + 1,
                "nominal_days": segment.days if segment else None,
                "via": "bridge",
                "moments_bridged": staged,
                "reason": str((season_ctx.get("recovery") or {}).get("reason") or "")[:120],
                "date": date_iso,
                "event_id": event_id,
            },
        )
    return state, {"bridge": True, "moments": staged, "recovery": "bridge"}


def _settle_recovered_tentpole(
    season: Season, state: dict, season_ctx: dict, *, event_id: str, date_iso: str | None
) -> tuple[dict, dict[str, Any]]:
    """WP-124b: a tentpole Day A served after repeated failures cuts its gap short."""

    recovery = season_ctx.get("recovery") or {}
    gap_id = str(recovery.get("gap") or "")
    segment = next((seg for seg in season.segments if seg.id == gap_id), None)
    if segment is None or segment.kind != "gap":
        return state, {"recovery": "tentpole"}
    played = sum(1 for row in state.get("played") or [] if isinstance(row, dict) and row.get("segment") == gap_id)
    state = _shorten(
        state,
        {
            "gap": gap_id,
            "played_days": played,
            "nominal_days": segment.days,
            "via": "tentpole",
            "moments_bridged": [],
            "reason": str(recovery.get("reason") or "")[:120],
            "date": date_iso,
            "event_id": event_id,
        },
    )
    return state, {"recovery": "tentpole", "after_gap": gap_id}


def _apply_registers(season: Season, state: dict, relationships: dict[str, Any]) -> None:
    """``register.<cast id>`` flags (Gus's vous until T3) onto the relationship map."""

    registers = address.season_registers(season, effective_flags(season, state))
    for member in season.cast:
        value = registers[member.id]
        entry = dict(relationships.get(member.id) or {})
        if entry.get("register") != value:
            entry["register"] = value
            relationships[member.id] = entry


def initial_state(season_id: str) -> dict[str, Any]:
    return {"id": season_id, "played": [], "flags": {}, "signals": []}


def initial_relationships(season_id: str) -> dict[str, Any]:
    season = load_season(season_id)
    return {member.id: {"register": member.address, "closeness": 0} for member in season.cast if not member.minor}


def holds_for(today: Today, cond: dict | None) -> bool:
    return holds(cond, today.flags, band=today.band)


def spoken(panels: list[dict[str, Any]]) -> list[dict[str, Any]]:
    return spoken_lines(panels)


__all__ = [
    "SEASON_CONTEXT_KEY",
    "SEASON_KEY",
    "Today",
    "context_block",
    "enabled_season",
    "evaluate_tentpole_turn",
    "initial_relationships",
    "initial_state",
    "is_tentpole",
    "page_for",
    "payload_for_scene",
    "projected_turns",
    "reaction_native",
    "season_id_for",
    "settle",
    "tentpole_brief",
    "today_for",
]
