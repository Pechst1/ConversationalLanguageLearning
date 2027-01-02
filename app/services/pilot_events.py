"""Trusted instrumentation and one-day pilot reporting."""
from __future__ import annotations

import json
import re
from collections import Counter
from datetime import UTC, date, datetime, time, timedelta
from typing import Any
from uuid import UUID
from zoneinfo import ZoneInfo

from loguru import logger
from sqlalchemy import Text, and_, cast, func, or_, select, update
from sqlalchemy.orm import Session, joinedload

from app.db.models.atelier import AtelierGenerationEvent
from app.db.models.graphic_novel import GraphicNovelScene
from app.db.models.pilot_event import PilotEvent
from app.db.models.serial import SerialEpisode, SerialThread
from app.services.serial_costs import serial_generation_cost_event

#: Events that mean "something went wrong", counted in the ``failures`` total.
#: The two journey entries are infrastructure failures (WP-11), never learner
#: mistakes.
_FAILURE_EVENT_TYPES = frozenset(
    {
        "client_crash",
        "generation_fallback",
        "episode_delayed",
        "journey_generation_fallback",
        "journey_provider_failed",
    }
)


#: Cost rows the engine writes per accepted scene/turn (WP-17). Their amount is also
#: persisted on the scene's ``script_payload.estimated_cost``, where the serial cost
#: service and the weekly guardrail read it, so the daily rollup must not add it a
#: second time from the event row. The rows themselves stay the queryable ledger.
_SCENE_ATTRIBUTED_COST_EVENT_TYPES = frozenset(
    {"journey_story_scene_cost", "journey_story_turn_cost"}
)


def _day_bounds(day: date) -> tuple[datetime, datetime]:
    local_tz = ZoneInfo("Europe/Berlin")
    start_local = datetime.combine(day, time.min, tzinfo=local_tz)
    end_local = datetime.combine(day + timedelta(days=1), time.min, tzinfo=local_tz)
    return start_local.astimezone(UTC), end_local.astimezone(UTC)


#: Where an event keeps a code (a model, a level, a status). A one-word name looks like a
#: code, so the key decides: the text under any other key goes.
_CODE_KEYS = frozenset(
    {
        "band", "code", "conflict_kind", "cost_basis", "failure", "format", "generator_version", "help_kind", "kind",
        "language", "level", "mode", "model", "outcome", "phase", "prompt_version", "provider", "reason", "reasons", "release",
        "round", "rung", "since", "source", "stage", "state", "status", "step_kind", "surface", "timezone",
        "verdict", "version",
    }
)
#: The id of a thing (a journey, an item), never of a person.
_THING_ID = re.compile(r"(?!user_|learner_|account_)[a-z_]+_id")
_ONE_TOKEN = re.compile(r"\S{1,120}")


def counts_and_codes(value: Any, key: str = "") -> Any:
    """An event's payload without its words: numbers, flags and codes stay, texts go."""

    if isinstance(value, dict):
        kept = {name: counts_and_codes(item, name) for name, item in value.items()}
        return {name: item for name, item in kept.items() if item is not None}
    if isinstance(value, list):
        return [kept for item in value if (kept := counts_and_codes(item, key)) is not None]
    if isinstance(value, str):
        named = key in _CODE_KEYS or _THING_ID.fullmatch(key)
        return value if named and _ONE_TOKEN.fullmatch(value) else None
    return value


class PilotEventService:
    """Write slim events and produce the answer to “what happened yesterday?”."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def record(
        self,
        event_type: str,
        *,
        user_id: UUID | None,
        entity_type: str | None = None,
        entity_id: str | UUID | int | None = None,
        payload: dict[str, Any] | None = None,
        cost_usd: float = 0.0,
        occurred_at: datetime | None = None,
    ) -> PilotEvent:
        event = PilotEvent(
            user_id=user_id,
            event_type=event_type,
            entity_type=entity_type,
            entity_id=str(entity_id) if entity_id is not None else None,
            payload=payload or {},
            cost_usd=max(0.0, float(cost_usd or 0.0)),
        )
        if occurred_at is not None:
            # WP-11: the column's ``func.now()`` default is the *transaction*
            # clock in PostgreSQL, so every row written inside one transaction
            # would share an instant. Duration measurement needs the real one.
            event.occurred_at = occurred_at
        self.db.add(event)
        return event

    def anonymise(self, user_id: UUID | str) -> int:
        """Account deletion: the learner's events stay as counts and name nobody.

        ``user_id`` itself is cleared by its foreign key; here the id leaves the keys that
        were built from it, also in the reports that belong to nobody, and of the learner's
        own events only the counts and codes stay (:func:`counts_and_codes`). What the
        exercise generator noted for them, and their reports about an exercise, too. Call before the account goes, while
        ``user_id`` still says whose events they are. Never commits.
        """

        identifier = str(user_id)
        owner = UUID(identifier)
        # A report names several learners: two deletions at once must not write each
        # other's id back from an old copy, hence the lock and the order.
        rows = self.db.execute(
            select(PilotEvent.id, PilotEvent.user_id, PilotEvent.entity_id, PilotEvent.payload)
            .where(
                or_(
                    PilotEvent.user_id == owner,
                    and_(PilotEvent.user_id.is_(None), cast(PilotEvent.payload, Text).contains(identifier)),
                )
            )
            .order_by(PilotEvent.id)
            .with_for_update()
        ).all()
        changed = []
        for row in rows:
            payload = json.loads(json.dumps(row.payload or {}).replace(identifier, "deleted"))
            if row.user_id is not None:
                payload = counts_and_codes(payload)
            entity_id = row.entity_id.replace(identifier, "deleted") if row.entity_id else row.entity_id
            if payload != (row.payload or {}) or entity_id != row.entity_id:
                changed.append({"id": row.id, "entity_id": entity_id, "payload": payload})
        if changed:
            self.db.execute(update(PilotEvent), changed)
        # A refused set of theirs is described by a critic, a report by themselves: both in words.
        reports = self.db.scalars(select(AtelierGenerationEvent).where(AtelierGenerationEvent.user_id == owner)).all()
        for report in reports:
            spoken = {}
            if report.event_type in {"user_report", "ai_critique"}:  # a reason of one word looks like a code
                verdicts = [row for row in (report.payload or {}).get("verdicts") or [] if isinstance(row, dict)]
                spoken = {"reason": None, "verdicts": [{**row, "reason": None} for row in verdicts] or None}
            report.payload = counts_and_codes({**(report.payload or {}), **spoken})
        self.db.flush()
        return len(changed) + len(reports)

    def daily_rollup(
        self,
        day: date,
        *,
        user_id: UUID | str | None = None,
    ) -> dict[str, Any]:
        start, end = _day_bounds(day)
        event_query = self.db.query(PilotEvent).filter(
            PilotEvent.occurred_at >= start,
            PilotEvent.occurred_at < end,
        )
        scene_query = (
            self.db.query(GraphicNovelScene)
            .options(joinedload(GraphicNovelScene.panels), joinedload(GraphicNovelScene.user))
            .filter(
                GraphicNovelScene.serial_thread_id.isnot(None),
                GraphicNovelScene.created_at >= start,
                GraphicNovelScene.created_at < end,
            )
        )
        if user_id:
            normalized_user_id = UUID(str(user_id))
            event_query = event_query.filter(PilotEvent.user_id == normalized_user_id)
            scene_query = scene_query.filter(GraphicNovelScene.user_id == normalized_user_id)

        events = event_query.order_by(PilotEvent.occurred_at).all()
        scenes = scene_query.order_by(GraphicNovelScene.created_at).all()
        users: dict[str, dict[str, Any]] = {}

        def bucket(uid: str, email: str | None = None) -> dict[str, Any]:
            return users.setdefault(
                uid,
                {
                    "user_id": uid,
                    "user_email": email,
                    "events": Counter(),
                    "event_count": 0,
                    "serial_scenes": 0,
                    "story_usd": 0.0,
                    "image_usd": 0.0,
                    "audio_usd": 0.0,
                    "other_llm_usd": 0.0,
                    "total_usd": 0.0,
                    "failures": 0,
                },
            )

        for event in events:
            uid = str(event.user_id or "system")
            row = bucket(uid, getattr(event.user, "email", None) if event.user else None)
            row["events"][event.event_type] += 1
            row["event_count"] += 1
            if event.event_type not in _SCENE_ATTRIBUTED_COST_EVENT_TYPES:
                row["other_llm_usd"] += float(event.cost_usd or 0.0)
                row["total_usd"] += float(event.cost_usd or 0.0)
            if event.event_type in _FAILURE_EVENT_TYPES:
                row["failures"] += 1

        for scene in scenes:
            cost = serial_generation_cost_event(scene)
            uid = str(scene.user_id)
            row = bucket(uid, getattr(scene.user, "email", None))
            row["serial_scenes"] += 1
            for field in ("story_usd", "image_usd", "audio_usd", "total_usd"):
                row[field] += float(cost[field] or 0.0)

        fallback_rows = (
            self.db.query(AtelierGenerationEvent.user_id, func.count(AtelierGenerationEvent.id))
            .filter(
                AtelierGenerationEvent.created_at >= start,
                AtelierGenerationEvent.created_at < end,
                AtelierGenerationEvent.source == "fallback",
            )
        )
        delayed_rows = (
            self.db.query(SerialThread.user_id, func.count(SerialEpisode.id))
            .join(SerialThread, SerialThread.id == SerialEpisode.thread_id)
            .filter(
                SerialEpisode.created_at >= start,
                SerialEpisode.created_at < end,
                SerialEpisode.status == "delayed",
            )
        )
        if user_id:
            normalized_user_id = UUID(str(user_id))
            fallback_rows = fallback_rows.filter(AtelierGenerationEvent.user_id == normalized_user_id)
            delayed_rows = delayed_rows.filter(SerialThread.user_id == normalized_user_id)
        for uid, count in fallback_rows.group_by(AtelierGenerationEvent.user_id).all():
            bucket(str(uid or "system"))["failures"] += int(count)
        for uid, count in delayed_rows.group_by(SerialThread.user_id).all():
            bucket(str(uid or "system"))["failures"] += int(count)

        rows: list[dict[str, Any]] = []
        for row in users.values():
            row["events"] = dict(sorted(row["events"].items()))
            for field in ("story_usd", "image_usd", "audio_usd", "other_llm_usd", "total_usd"):
                row[field] = round(float(row[field]), 6)
            rows.append(row)
        rows.sort(key=lambda value: (value["user_email"] or value["user_id"]))
        # WP-11: additive section. Existing keys keep their exact meaning, so
        # every non-journey pilot report continues to read the same numbers.
        from app.services.journey_events import journey_daily_rollup

        try:
            journey_section = journey_daily_rollup(self.db, day, user_id=user_id)
        except Exception as exc:  # noqa: BLE001 - one odd row never costs the whole report
            self.db.rollback()
            logger.opt(exception=exc).error("The journey section of the daily report could not be computed")
            journey_section = None
        return {
            "day": day.isoformat(),
            "currency": "USD",
            "users": rows,
            "journey": journey_section,
            "totals": {
                "learners": len([row for row in rows if row["user_id"] != "system"]),
                "events": sum(row["event_count"] for row in rows),
                "failures": sum(row["failures"] for row in rows),
                "cost_usd": round(sum(row["total_usd"] for row in rows), 6),
            },
        }


def format_daily_digest(report: dict[str, Any]) -> str:
    """Format a rollup for terminal/email use without optional dependencies."""
    lines = [
        f"Pilot digest · {report['day']}",
        f"Learners {report['totals']['learners']} · events {report['totals']['events']} · "
        f"failures {report['totals']['failures']} · cost ${report['totals']['cost_usd']:.4f}",
    ]
    for row in report["users"]:
        activity = ", ".join(f"{name}:{count}" for name, count in row["events"].items()) or "no events"
        lines.append(
            f"- {row['user_email'] or row['user_id']}: ${row['total_usd']:.4f}; "
            f"failures {row['failures']}; {activity}"
        )
    journey_section = report.get("journey")
    if journey_section:
        from app.services.journey_events import format_journey_digest

        lines.extend(format_journey_digest(journey_section))
    elif "journey" in report:
        lines.append("Daily journey: could not be computed")
    return "\n".join(lines)


__all__ = ["PilotEventService", "format_daily_digest"]
