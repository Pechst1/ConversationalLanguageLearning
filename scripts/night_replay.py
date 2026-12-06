#!/usr/bin/env python
"""Replay the night writer's first attempt on days a walk already played.

    # 1. free: rebuild the writer's and the critic's inputs for stored gap days
    venv/bin/python scripts/night_replay.py capture --db atelier_walk_firstweek_a1de_2963620854 \\
        --days g1.1,g1.2,g1.3 --out var/night_replay/contexts
    # 2. paid: one planner + author call and one critic reading per day, nothing retried
    venv/bin/python scripts/night_replay.py run --contexts var/night_replay/contexts \\
        --live --max-usd 1.0 --label baseline --out var/night_replay/baseline.json
    # 3. free: the table (and two runs side by side)
    venv/bin/python scripts/night_replay.py report var/night_replay/baseline.json [after.json]

Why: on the first-week walk (4 Dec) the critic accepted 1 of 30 first drafts; each
night spent two or three refused drafts and then served the first one anyway, or
nothing. This measures what the night writer's FIRST attempt does on the walk's own
days, before and after a change, without playing a walk again.

**capture** never writes to the walk database. It copies it (``createdb -T``, a
database named ``atelier_walk_replay_<random>``), and for each day rewinds the
learner's thread in an uncommitted transaction to the evening before that day
(:func:`rewind_state`), freezes the clock on that day, and builds the context the
night's ``generate_scene`` builds; the writer's call is stopped before it leaves.
The copy is dropped at the end, whatever happens. A day the learner never reached
(the walk's next night) needs no rewind and is exact. The rewind is close, not exact:
it removes everything the thread stores per day (played days, premises, memory,
events, agreements, hooks, world marks, the obstacle is yesterday's complication), and
a flag the learner set in the gap is kept only from the day whose premise settles it
(the gap's first day when none does); a chapter resolved later is reopened, but its
developments, moods and relationships stay as the walk left them.

**run** refuses without ``--live`` and ``--max-usd`` and without the API keys. Every
call is priced before it is sent and refused once it could pass the cap
(``tests/gold_transcripts/runner.Meter``). The reading aids are not written (the
critic does not need them); the deterministic guards run on the page as at night and
their verdict is reported, never acted on. Models and parameters are render.yaml's.
"""

from __future__ import annotations

import argparse
import copy
import json
import os
import re
import secrets
import subprocess
import sys
import time
from datetime import UTC, datetime, timedelta
from pathlib import Path
from types import SimpleNamespace
from typing import Any

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO))
os.environ.setdefault("SECRET_KEY", "night-replay")

#: The walk databases this may read (never write); the copies it makes.
SOURCE_PREFIX = "atelier_walk_"
COPY_PREFIX = "atelier_walk_replay_"
#: The capture's settings beside render.yaml's model profile: what decides the context.
CAPTURE_FLAGS = (
    "ATELIER_SEASON_SCRIPT",
    "SEASON_AGENCY_PILOT",
    "ATELIER_SEASON_WRITER_ENABLED",
    "SERIAL_WORLD_ENABLED",
    "ATELIER_DAILY_JOURNEY_ENABLED",
    "ATELIER_DAILY_JOURNEY_COHORT",
)
#: Keys of story_context() that are not JSON (rebuilt in :func:`load_context`).
DROPPED = ("thread_id", "revision")


# ---------------------------------------------------------------------------
# The rewind (pure)
# ---------------------------------------------------------------------------


def _event_of(item: dict) -> str:
    for key in ("event_id", "source_event_id", "source_turn", "id", "resolved_by"):
        value = item.get(key)
        if isinstance(value, str) and value.startswith("journey:"):
            return value
    return ""


def _later(item: dict, events: set[str], when: str, day: int) -> bool:
    """Whether a stored row belongs to the target day or after it."""

    event = _event_of(item)
    if event and any(event.startswith(gone) for gone in events):
        return True
    stamp = item.get("date")
    if isinstance(stamp, str) and len(stamp) >= 10 and stamp[:10] >= when:
        return True
    at = item.get("at")
    if isinstance(at, str) and len(at) >= 10 and at[:10] >= when and ("id" in item or "event_id" in item):
        return True
    found = item.get("day")
    return isinstance(found, int) and not isinstance(found, bool) and "gap" in item and found >= day


def _prune(value: Any, events: set[str], when: str, day: int, keys: set[str]) -> Any:
    if isinstance(value, list):
        kept = []
        for item in value:
            if isinstance(item, str) and any(item.startswith(gone) for gone in events):
                continue
            if isinstance(item, dict) and _later(item, events, when, day):
                continue
            kept.append(_prune(item, events, when, day, keys))
        return kept
    if isinstance(value, dict):
        out = {}
        for key, item in value.items():
            if key in keys:
                continue
            if isinstance(item, dict) and item.get("event_id") in keys:
                continue
            out[key] = _prune(item, events, when, day, keys)
        # A question a later day closed is open again.
        if isinstance(out.get("closed_by"), str) and any(out["closed_by"].startswith(gone) for gone in events):
            out["status"] = "open"
            out.pop("closed_by", None)
            out.pop("closed_day", None)
        return out
    return value


def rewind_state(
    state: dict,
    day_key: str,
    *,
    yesterday_complication: str | None = None,
    settled_on: dict[str, int] | None = None,
) -> dict:
    """``state`` (a serial thread's) as it stood the evening before ``day_key``.

    ``yesterday_complication``: the complication the day before left (its served page's
    checklist), which is today's obstacle. ``settled_on``: the season day each flag the
    learner set in this gap was settled on. A day not played yet is returned unchanged."""

    state = copy.deepcopy(state)
    live = state.get("living_story") or {}
    season = live.get("season_script") or {}
    played = [row for row in season.get("played") or [] if isinstance(row, dict)]
    target = next((row for row in played if row.get("key") == day_key), None)
    if target is None:
        return state
    day = int(target["season_day"])
    when = str(target["date"])
    later = [row for row in played if int(row.get("season_day") or 0) >= day]
    events = {str(row["event_id"]) for row in later if row.get("event_id")}
    agency = season.get("agency") or {}
    keys = {
        str(row.get("event_id"))
        for row in agency.get("events") or []
        if isinstance(row, dict) and any(str(row.get("source_turn") or "").startswith(gone) for gone in events)
    }
    flags = dict(season.get("flags") or {})
    learner_set = dict(season.get("learner_set") or {})
    for flag, gap in list(learner_set.items()):
        if gap != target.get("segment"):
            continue
        if (settled_on or {}).get(flag, day) >= day:
            flags.pop(flag, None)
            learner_set.pop(flag, None)
    kept_situations = max(0, day - 1) if len(live.get("recent_situations") or []) == len(played) else None
    pruned = _prune({k: v for k, v in live.items() if k != "season_script"}, events, when, day, keys)
    if kept_situations is not None:
        pruned["recent_situations"] = list(live.get("recent_situations") or [])[:kept_situations]
    chapter = pruned.get("chapter")
    if isinstance(chapter, dict) and any(str(chapter.get("resolved_by") or "").startswith(gone) for gone in events):
        chapter["resolved"] = False
        chapter.pop("resolved_by", None)
    if isinstance(pruned.get("teasers"), list):
        pruned["next_teaser"] = pruned["teasers"][-1] if pruned["teasers"] else None
    season_out = _prune({k: v for k, v in season.items() if k not in ("flags", "played", "obstacle")}, events, when, day, keys)
    season_out["played"] = [row for row in played if int(row.get("season_day") or 0) < day]
    season_out["flags"] = flags
    season_out["learner_set"] = learner_set
    previous = next((row for row in played if int(row.get("season_day") or 0) == day - 1), None)
    if yesterday_complication and previous and previous.get("segment") == target.get("segment"):
        season_out["obstacle"] = {
            "gap": target.get("segment"),
            "text": yesterday_complication[:240],
            "day": day - 1,
            "event_id": previous.get("event_id"),
        }
    pruned["season_script"] = season_out
    state["living_story"] = pruned
    return state


# ---------------------------------------------------------------------------
# capture
# ---------------------------------------------------------------------------


#: What a day key and a journey id may hold (they go into a read-only query).
_SAFE = re.compile(r"^[A-Za-z0-9.:_-]+$")


def _psql(database: str, sql: str) -> str:
    return subprocess.run(  # noqa: S603 - fixed argv
        ["psql", "-h", "/tmp", "-d", database, "-Atc", sql],  # noqa: S607, S108 - local socket
        capture_output=True, text=True, check=True,
    ).stdout


def _plain(value: Any) -> Any:
    if isinstance(value, set | frozenset):
        return sorted(value)
    if isinstance(value, SimpleNamespace):
        return vars(value)
    return str(value)


def _jsonable(context: dict) -> dict:
    out = {key: value for key, value in context.items() if key not in DROPPED and key != "_season"}
    today = context.get("_season")
    if today is not None:
        out["_season"] = {"season_id": today.season.id, "flags": dict(today.flags), "seed": str(today.seed)}
    return json.loads(json.dumps(out, ensure_ascii=False, default=_plain))


def _complication(database: str, row: dict) -> str:
    journey = str(row.get("event_id") or "").split(":")[1] if str(row.get("event_id") or "").startswith("journey:") else ""
    if not journey:
        return ""
    if not _SAFE.match(journey):
        sys.exit(f"unexpected journey id {journey!r}")
    return _psql(
        database,
        "select script_payload->'season'->'checklist'->>'complication' from graphic_novel_scenes "  # noqa: S608 - id checked above
        f"where source_snapshot->>'journey_id' = '{journey}' order by created_at desc limit 1",
    ).strip()


def _obstacle(args: argparse.Namespace, played: list[dict], target: dict) -> str | None:
    """The obstacle the evening before ``target`` held: the day before's complication as
    the walk stored it, or (``--fresh-obstacles``) as today's settle keeps it, each day
    of the gap dropping what it carried over from the obstacle it faced."""

    day = int(target["season_day"])
    previous = next((r for r in played if int(r.get("season_day") or 0) == day - 1), None)
    if previous is None or previous.get("segment") != target.get("segment"):
        return None
    if not args.fresh_obstacles:
        return _complication(args.db, previous) or None
    from app.services.season.director import fresh_complication

    obstacle: str | None = None
    for row in sorted(played, key=lambda r: int(r.get("season_day") or 0)):
        if row.get("segment") != target.get("segment") or int(row.get("season_day") or 0) >= day:
            continue
        obstacle = fresh_complication(_complication(args.db, row), obstacle) or None
    return obstacle


class _Captured(BaseException):
    """Stops the night's generate_scene once the writer's context is built."""


def capture(args: argparse.Namespace) -> int:
    source = args.db
    if not source.startswith(SOURCE_PREFIX) or source.startswith(COPY_PREFIX):
        sys.exit(f"Refusing {source!r}: capture reads an {SOURCE_PREFIX}* walk database only.")
    copy_name = f"{COPY_PREFIX}{secrets.token_hex(4)}"
    subprocess.run(["createdb", "-h", "/tmp", "-T", source, copy_name], check=True)  # noqa: S603, S607, S108
    print(f"copy: {copy_name}")
    try:
        return _capture_on(copy_name, args)
    finally:
        # Every engine connection is closed before the copy goes.
        try:
            from app.db.session import engine as db_engine

            db_engine.dispose()
        except Exception as exc:  # noqa: BLE001 - the copy is dropped whatever happens
            print(f"engine not disposed ({type(exc).__name__})")
        subprocess.run(["dropdb", "-h", "/tmp", "--if-exists", copy_name], check=True)  # noqa: S603, S607, S108
        print(f"dropped: {copy_name}")


def _capture_on(copy_name: str, args: argparse.Namespace) -> int:
    os.environ["DATABASE_URL"] = f"postgresql+psycopg2:///{copy_name}?host=/tmp"
    from sqlalchemy import select
    from sqlalchemy.orm.attributes import flag_modified

    from tests.gold_transcripts import runner as R
    from tests.gold_transcripts.runner import render_values

    applied = R.apply_profile({key: value for key, value in render_values().items() if key in CAPTURE_FLAGS})
    from app.db.models.grammar import GrammarConcept
    from app.db.models.user import User
    from app.db.session import SessionLocal
    from app.services import concept_life, daily_journey, story_split
    from app.services import living_story as engine
    from app.services.journey_contracts import InputMode
    from app.services.season.format import load_season
    from app.services.serial import SerialThreadService

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    tag = args.tag or args.db.removeprefix(SOURCE_PREFIX).rsplit("_", 1)[0]
    written = 0
    try:
        for day_key in [key.strip() for key in args.days.split(",") if key.strip()]:
            db = SessionLocal()
            try:
                thread = db.scalar(select(engine.SerialThread).where(engine.SerialThread.status == "active"))
                user = db.get(User, thread.user_id)
                state = dict(thread.state or {})
                season_state = (state.get("living_story") or {}).get("season_script") or {}
                played = [row for row in season_state.get("played") or [] if isinstance(row, dict)]
                target = next((row for row in played if row.get("key") == day_key), None)
                if target is not None:
                    season = load_season(str(season_state.get("id") or "s1"))
                    gap = season.gaps.get(str(target.get("segment")))
                    settled_on: dict[str, int] = {}
                    for row in season_state.get("premises") or []:
                        premise = next((p for p in (gap.premises if gap else []) if p.id == row.get("premise")), None)
                        for flag in (premise.settles if premise else {}) or {}:
                            settled_on.setdefault(flag, int(row.get("day") or 0))
                    first_gap_day = min(
                        (int(r["season_day"]) for r in played if r.get("segment") == target.get("segment")), default=0
                    )
                    for flag in season_state.get("learner_set") or {}:
                        settled_on.setdefault(flag, first_gap_day)
                    complication = _obstacle(args, played, target)
                    thread.state = rewind_state(
                        state, day_key, yesterday_complication=complication, settled_on=settled_on
                    )
                    flag_modified(thread, "state")
                    db.flush()
                    when = datetime.fromisoformat(str(target["date"])).replace(hour=5, tzinfo=UTC)
                else:
                    if args.fresh_obstacles and played:
                        # The walk's next night: its stored obstacle is the old rule's.
                        nxt = {"segment": played[-1].get("segment"), "season_day": int(played[-1]["season_day"]) + 1}
                        live = dict(state.get("living_story") or {})
                        season_now = dict(live.get("season_script") or {})
                        text = _obstacle(args, played, nxt)
                        if text:
                            season_now["obstacle"] = {**(season_now.get("obstacle") or {}), "text": text}
                        else:
                            season_now.pop("obstacle", None)
                        thread.state = {**state, "living_story": {**live, "season_script": season_now}}
                        flag_modified(thread, "state")
                        db.flush()
                    last = max((str(r["date"]) for r in played if r.get("date")), default=None)
                    when = (
                        datetime.fromisoformat(last).replace(hour=5, tzinfo=UTC) + timedelta(days=1)
                        if last
                        else datetime.now(UTC)
                    )
                seen: dict[str, dict] = {}
                real_draw = story_split.draw

                def stop(writer, seen=seen):
                    seen["writer"] = writer
                    raise _Captured

                real_applies = story_split.applies

                def applies(context, seen=seen, real=real_applies):
                    seen.setdefault("context", context)
                    return real(context)

                # The rule the walk's night introduced that day (its page's grammar_focus):
                # the learner's grammar progress in the copy is the walk's last day's.
                # A day the walk never served (a lost night) reads the learner's own plan.
                if not _SAFE.match(day_key):
                    sys.exit(f"unexpected day key {day_key!r}")
                unit = _psql(
                    args.db,
                    "select coalesce(script_payload->'grammar_focus'->>'unit_id', 'none') from graphic_novel_scenes "  # noqa: S608 - key checked above
                    f"where script_payload->'season'->>'key' = '{day_key}' order by created_at desc limit 1",
                ).strip()
                real_intro = concept_life.introduction_for_today

                def introduction(db, user, *, now=None, control_language="en", units=None, unit=unit, real=real_intro):
                    if not unit:
                        return real(db, user, now=now, control_language=control_language, units=units)
                    concept = db.get(GrammarConcept, int(unit)) if unit.isdigit() else None
                    return concept_life.concept_brief(db, concept, control_language=control_language) if concept else None

                story_split.draw, story_split.applies = stop, applies
                concept_life.introduction_for_today = introduction
                daily_journey._utcnow, real_now = (lambda when=when: when), daily_journey._utcnow
                try:
                    with engine.written_ahead_of_time():
                        engine.generate_scene(db, user=user, input_mode=InputMode.TEXT, now=when)
                except _Captured:
                    pass
                finally:
                    story_split.draw, story_split.applies = real_draw, real_applies
                    concept_life.introduction_for_today = real_intro
                    daily_journey._utcnow = real_now
                if "writer" not in seen:
                    print(f"{day_key}: no night page was asked for (a tentpole, or the split does not apply)")
                    continue
                context = _jsonable(seen["context"])
                position = (context.get("season_script") or {}).get("position") or {}
                if position.get("key") != day_key:
                    print(f"{day_key}: the rewound day reads as {position.get('key')!r}; skipped")
                    continue
                writer = _jsonable(seen["writer"]) if seen["writer"] is not seen["context"] else None
                item = {
                    "_captured": (
                        f"story_context() of {args.db} rewound to the evening before {day_key} "
                        f"({'exact' if target is None else 'rewound'}), {datetime.now(UTC):%Y-%m-%d}"
                    ),
                    "id": f"{tag}-{day_key}",
                    "day": day_key,
                    "exact": target is None,
                    "context": context,
                    **({"writer": writer} if writer else {}),
                }
                (out / f"{tag}-{day_key}.json").write_text(json.dumps(item, ensure_ascii=False) + "\n", encoding="utf-8")
                written += 1
                print(f"{day_key}: captured ({'exact' if target is None else 'rewound'})")
            finally:
                db.rollback()
                db.close()
    finally:
        R.restore_profile(applied)
        _ = SerialThreadService  # imported for its mapper
    print(f"{written} context(s) in {out}")
    return 0


# ---------------------------------------------------------------------------
# run
# ---------------------------------------------------------------------------


def load_context(raw: dict) -> dict:
    from app.services.season.format import load_season

    # The learner's lexicon is not JSON (its coverage guard is skipped, as on the gold
    # page surface); everything else the night reads is kept.
    context = {key: value for key, value in copy.deepcopy(raw).items() if key not in ("lexicon", "mots_a_placer")}
    today = context.pop("_season", None)
    if today:
        context["_season"] = SimpleNamespace(
            season=load_season(today["season_id"]), flags=dict(today["flags"]), seed=today["seed"]
        )
    return context


def page_stats(draft: Any) -> dict:
    """Words on the page (premise, captions, lines) and how many people speak."""

    texts = [draft.premise_fr or ""]
    voices: set[str] = set()
    for panel in draft.panels:
        texts.append(panel.narration_fr or "")
        for line in panel.dialogue:
            texts.append(line.text_fr or "")
            voices.add(line.character_id)
    return {"words": sum(len(text.split()) for text in texts), "voices": len(voices), "panels": len(draft.panels)}


def page_text(draft: Any) -> list[str]:
    rows = [f"# {draft.title_fr}", f"_{draft.premise_fr}_"]
    for index, panel in enumerate(draft.panels, 1):
        if panel.narration_fr:
            rows.append(f"{index}. [{panel.narration_fr}]")
        for line in panel.dialogue:
            rows.append(f"{index}. {line.character_id}: {line.text_fr}")
    rows.append(f"→ {draft.character_id}: {draft.opening_line_fr}")
    rows.append(f"task: {draft.objective_native}")
    hook = (draft.season_checklist.hook_fr if draft.season_checklist else "") or ""
    if hook:
        rows.append(f"hook: {hook}")
    return rows


def run_one(item: dict, client: Any, *, retry: bool = False) -> dict:
    """One first attempt and its critic reading; with ``retry``, a refused first draft
    is written again with the critic's issues (as ``living_story._approved`` does) and
    read once more as the final reading."""

    from app.services import living_story as engine
    from app.services import story_split
    from tests.gold_transcripts.surfaces import _patched

    context = load_context(item["context"])
    writer = load_context(item["writer"]) if item.get("writer") else context
    usage: list[dict] = []
    reviews: list[dict] = []
    started = time.monotonic()
    before = float(getattr(client, "spent_usd", 0.0) or 0.0)
    plain_call = engine._json_call

    def no_aids(system, payload, schema, record, **kwargs):
        if schema.__name__ == "PageAids":
            raise engine.StoryUnavailable("aids_skipped_in_replay")
        return plain_call(system, payload, schema, record, **kwargs)

    def attempt(feedback: list[str], *, final: bool, deadline: float) -> dict:
        out: dict[str, Any] = {}
        try:
            draft = story_split.draw(writer)({"previous_rejections": feedback}, usage.append, deadline=deadline)
        except engine.StoryUnavailable as exc:
            return {"lost": str(exc), "hint": (exc.hint or "")[:300]}
        try:
            engine._validate_scene(draft, context)
            out["guards"] = "passed"
        except engine.SoftRejection as exc:
            out["guards"] = f"soft: {exc}"
            out["guard_hint"] = (exc.feedback or "")[:300]
        except engine.StoryUnavailable as exc:
            out["guards"] = f"refused: {exc}"
            out["guard_hint"] = (exc.feedback or "")[:300]
        except Exception as exc:  # noqa: BLE001 - a guard the replay cannot run is reported
            out["guards"] = f"unavailable: {type(exc).__name__}"
        review = engine._season_story_review(writer, reviews)
        verdict = review(draft, deadline=deadline, record=usage.append, final=final) if review else None
        reading = reviews[-1] if reviews else {}
        out.update(
            {
                # The critic's own reading; on a final reading a storytelling refusal is
                # still served (``served``), as the night serves it.
                "accepted": bool(reading.get("accepted")) if reading else bool(verdict and verdict.get("accepted")),
                "served": bool(verdict and verdict.get("accepted")),
                "failed": list((verdict or {}).get("failed") or reading.get("failed") or []),
                "class": (verdict or {}).get("class"),
                "hook": reading.get("hook"),
                "issues": list(reading.get("issues") or []),
                "rewrite_issues": list((verdict or {}).get("issues") or []),
                **page_stats(draft),
                "page": page_text(draft),
            }
        )
        return out

    row: dict[str, Any] = {"id": item["id"], "day": item["day"], "exact": item.get("exact", False)}
    with _patched(engine, "_client", lambda: client), _patched(engine, "_json_call", no_aids), engine.written_ahead_of_time():
        first = attempt([], final=False, deadline=time.monotonic() + 300)
        row.update(first)
        if retry and not first.get("lost") and not first.get("accepted") and not getattr(client, "exhausted", False):
            feedback = first.get("rewrite_issues") or ["story_critic_refused"]
            row["retry"] = attempt(list(feedback), final=True, deadline=time.monotonic() + 300)
    row["seconds"] = round(time.monotonic() - started, 1)
    after = float(getattr(client, "spent_usd", 0.0) or 0.0)
    row["cost_usd"] = round(after - before, 4) if after or before else round(engine.usage_cost_usd(usage), 4)
    row["calls"] = [
        {k: entry.get(k) for k in ("model", "seconds", "cost_usd", "tokens")} for entry in usage
    ]
    return row


def run(args: argparse.Namespace) -> int:
    if not args.live:
        sys.exit("run makes paid model calls: pass --live and --max-usd.")
    if not args.max_usd or args.max_usd <= 0:
        sys.exit("run needs --max-usd.")
    from dotenv import dotenv_values

    common = subprocess.run(  # noqa: S603
        ["git", "-C", str(REPO), "rev-parse", "--path-format=absolute", "--git-common-dir"],  # noqa: S607
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    values = dotenv_values(Path(common).parent / ".env")
    for key in ("OPENAI_API_KEY", "ANTHROPIC_API_KEY"):
        if values.get(key) and not os.environ.get(key):
            os.environ[key] = str(values[key])
    if not (os.environ.get("OPENAI_API_KEY") and os.environ.get("ANTHROPIC_API_KEY")):
        sys.exit("run needs OPENAI_API_KEY and ANTHROPIC_API_KEY.")
    from tests.gold_transcripts import runner as R

    applied = R.apply_profile()
    from app.services.llm_service import LLMService

    meter = R.Meter(inner=LLMService(), cap_usd=args.max_usd)
    files = sorted(Path(args.contexts).glob("*.json"))
    if args.only:
        wanted = {name.strip() for name in args.only.split(",")}
        files = [path for path in files if path.stem in wanted]
    rows = []
    ledger = Path(args.ledger) if args.ledger else None
    try:
        for path in files:
            item = json.loads(path.read_text(encoding="utf-8"))
            if meter.exhausted:
                rows.append({"id": item["id"], "day": item["day"], "not_run": "cap"})
                continue
            spent = meter.spent_usd
            try:
                row = run_one(item, meter, retry=args.retry)
            finally:
                if ledger is not None:
                    with ledger.open("a", encoding="utf-8") as handle:
                        handle.write(f"{args.label} {item['id']} {meter.spent_usd - spent:.4f}\n")
            rows.append(row)
            print(json.dumps({k: row.get(k) for k in ("id", "accepted", "failed", "words", "voices", "panels", "cost_usd", "seconds", "guards", "lost")}, ensure_ascii=False))
            if row.get("retry"):
                print("  retry:", json.dumps({k: row["retry"].get(k) for k in ("accepted", "served", "failed", "words", "lost")}, ensure_ascii=False))
    finally:
        R.restore_profile(applied)
    result = {
        "label": args.label,
        "at": datetime.now(UTC).isoformat(timespec="seconds"),
        "head": subprocess.run(["git", "rev-parse", "--short", "HEAD"], capture_output=True, text=True, check=False).stdout.strip(),  # noqa: S603, S607
        "spent_usd": round(meter.spent_usd, 4),
        "rows": rows,
    }
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(result, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"spent US${meter.spent_usd:.4f}; {args.out}")
    print("\n".join(table(result)))
    return 0


# ---------------------------------------------------------------------------
# report
# ---------------------------------------------------------------------------


def table(result: dict) -> list[str]:
    rows = [row for row in result.get("rows") or [] if not row.get("not_run")]
    lines = [
        f"## {result.get('label')} ({result.get('head')}, US${result.get('spent_usd')})",
        "| day | accepted | failed | words | voices | panels | cents | seconds | retry |",
        "|---|---|---|---|---|---|---|---|---|",
    ]
    for row in rows:
        failed = ", ".join(row.get("failed") or []) or ("lost: " + row["lost"] if row.get("lost") else "")
        lines.append(
            f"| {row['id']} | {'yes' if row.get('accepted') else 'no'} | {failed} | {row.get('words', '')} | "
            f"{row.get('voices', '')} | {row.get('panels', '')} | {round(100 * float(row.get('cost_usd') or 0), 1)} | "
            f"{row.get('seconds')} | {_retry_cell(row.get('retry'))} |"
        )
    done = len(rows)
    accepted = sum(1 for row in rows if row.get("accepted"))
    counted = [row for row in rows if row.get("words")]
    lines.append(
        f"| **{done} days** | **{accepted}/{done}** | | "
        f"{round(sum(r['words'] for r in counted) / max(1, len(counted)))} | "
        f"{round(sum(r['voices'] for r in counted) / max(1, len(counted)), 1)} | "
        f"{round(sum(r.get('panels') or 0 for r in counted) / max(1, len(counted)), 1)} | "
        f"{round(100 * sum(float(r.get('cost_usd') or 0) for r in rows) / max(1, done), 1)} | "
        f"{round(sum(float(r.get('seconds') or 0) for r in rows) / max(1, done), 1)} | "
        f"{sum(1 for r in rows if (r.get('retry') or {}).get('accepted'))}/{sum(1 for r in rows if r.get('retry'))} |"
    )
    return lines


def _retry_cell(retry: dict | None) -> str:
    if not retry:
        return ""
    if retry.get("lost"):
        return "lost: " + retry["lost"]
    if retry.get("accepted"):
        return "accepted"
    return ("served: " if retry.get("served") else "refused: ") + ", ".join(retry.get("failed") or [])


def report(args: argparse.Namespace) -> int:
    for name in args.results:
        print("\n".join(table(json.loads(Path(name).read_text(encoding="utf-8")))))
        print()
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = parser.add_subparsers(dest="command", required=True)
    cap = sub.add_parser("capture", help="free: rebuild the inputs of stored days from a walk database copy")
    cap.add_argument("--db", required=True)
    cap.add_argument("--days", required=True, help="comma-separated day keys, e.g. g1.1,g1.2")
    cap.add_argument("--out", required=True)
    cap.add_argument("--tag", help="file prefix (default: the database's walk name)")
    cap.add_argument(
        "--fresh-obstacles", action="store_true",
        help="each day's obstacle as the settle now keeps it (director.fresh_complication)",
    )
    go = sub.add_parser("run", help="paid: one first attempt and one critic reading per captured day")
    go.add_argument("--contexts", required=True)
    go.add_argument("--live", action="store_true")
    go.add_argument("--max-usd", type=float)
    go.add_argument("--label", default="run")
    go.add_argument("--only", help="comma-separated context ids")
    go.add_argument("--ledger", help="a file each day's spend is appended to")
    go.add_argument("--retry", action="store_true", help="a refused first draft is written again with the critic's issues")
    go.add_argument("--out", required=True)
    rep = sub.add_parser("report", help="free: the table of one or more runs")
    rep.add_argument("results", nargs="+")
    args = parser.parse_args(argv)
    return {"capture": capture, "run": run, "report": report}[args.command](args)


if __name__ == "__main__":
    sys.exit(main())
