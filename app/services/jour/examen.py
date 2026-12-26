"""«Le jour» — the exam at the end of a level: ten questions, no help, eight right.

It opens when the level's words and rules are there (:mod:`app.services.level_checkpoint` keeps that state, and
once it is open it stays open). Half of it are words of the level in a sentence, half are sentences of its rules;
everything is typed. It asks no model, so it can always be taken. A failed one comes back after a week, and
nothing is ever lost by it: no word, no rule, no level.

An exam is an ``AtelierSession`` with a status of its own, like a round of practice. The questions are fixed when
it is opened: left and opened again it is the same one, and the phone is never told the answers before it is over.
"""
from __future__ import annotations

import math
import random
import re
from datetime import UTC, datetime, time
from typing import Any
from uuid import UUID, uuid4
from zoneinfo import ZoneInfo

from sqlalchemy.orm import Session

from app.db.models.atelier import AtelierSession
from app.db.models.grammar import GrammarConcept
from app.db.models.progress import UserVocabularyProgress
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.services.jour.items import RIGHT, grade, meaning

KEY = "examen"
OPENED, DONE = "jour_exam", "jour_exam_done"
TASKS, RULES = 10, 5
PASS_SHARE = 0.8


class NotOpen(Exception):
    """The level's words and rules are not there yet, or a failed exam is less than a week old."""


def to_pass(tasks: int) -> int:
    return math.ceil(tasks * PASS_SHARE)


def open_exam(db: Session, *, user: User) -> dict[str, Any]:
    """The exam of the level in force; asked for again, the same questions. Never commits."""

    from app.services.journey_learning import lock_learning_credit
    from app.services.level_checkpoint import current_checkpoint

    # two taps must not make two exams
    lock_learning_credit(db, user)
    checkpoint = current_checkpoint(db, user)
    if not checkpoint.get("checkpoint_ready"):
        raise NotOpen
    band = str(checkpoint["band"])
    for session in db.query(AtelierSession).filter(AtelierSession.user_id == user.id, AtelierSession.status == OPENED):
        if _meta(session).get("band") == band:
            return view(session)
        session.status = DONE  # of a level that was reached some other way
    tasks = _tasks(db, user=user, band=band)
    if len(tasks) < TASKS:
        raise NotOpen
    session = AtelierSession(
        user_id=user.id, selected_concept_ids=[], quote_payload={KEY: {"band": band, "tasks": tasks}}, status=OPENED, recap_payload={}
    )
    db.add(session)
    db.flush([session])
    return view(session)


def exam_of(db: Session, *, user: User, exam_id: UUID) -> AtelierSession | None:
    return (
        db.query(AtelierSession)
        .filter(AtelierSession.id == exam_id, AtelierSession.user_id == user.id, AtelierSession.status.in_([OPENED, DONE]))
        .with_for_update()
        .populate_existing()
        .one_or_none()
    )


def view(session: AtelierSession) -> dict[str, Any]:
    """The questions as the phone gets them: without an answer in them."""

    meta = _meta(session)
    shown = ("id", "ask", "a", "b", "tr", "word", "verb", "wrong")
    return {
        "id": str(session.id),
        "band": meta["band"],
        "pass": to_pass(len(meta["tasks"])),
        "tasks": [{key: task[key] for key in shown} for task in meta["tasks"]],
    }


def hand_in(db: Session, *, user: User, session: AtelierSession, answers: dict[str, str], now: datetime | None = None) -> dict[str, Any]:
    """Marks the exam and moves the level; handed in twice, the first time counts. Never commits."""

    from app.services.cefr_progress import measure_up, next_cefr_level
    from app.services.level_checkpoint import CheckpointError, record_checkpoint_result

    meta = _meta(session)
    if meta.get("result"):
        return dict(meta["result"])
    if session.status != OPENED:
        raise NotOpen
    now = now or datetime.now(UTC)
    band = str(meta["band"])
    marked = [_mark(task, str(answers.get(task["id"]) or "")) for task in meta["tasks"]]
    right = sum(task["ok"] for task in marked)
    passed = right >= to_pass(len(marked))
    try:
        row = record_checkpoint_result(
            db, user, band=band, passed=passed, now=now, evidence={"exam": str(session.id), "right": right, "asked": len(marked)}, source="jour"
        )
    except CheckpointError as exc:
        raise NotOpen from exc
    if row.retry_after is not None:
        # a day is promised, so it opens with the day and not at the hour of the first try
        zone = _zone(user)
        day = (row.retry_after if row.retry_after.tzinfo else row.retry_after.replace(tzinfo=UTC)).astimezone(zone).date()
        row.retry_after = datetime.combine(day, time.min, tzinfo=zone).astimezone(UTC)
    measure_up(db, user, source="jour")
    result = {
        "passed": passed,
        "right": right,
        "asked": len(marked),
        "band": band,
        "next": next_cefr_level(band),
        "retry_on": _local_day(user, row.retry_after),
        "tasks": marked,
    }
    session.status = DONE
    session.completed_at = now
    session.quote_payload = {**(session.quote_payload or {}), KEY: {**meta, "result": result}}
    db.flush()
    return result


def _meta(session: AtelierSession) -> dict[str, Any]:
    payload = session.quote_payload if isinstance(session.quote_payload, dict) else {}
    return dict(payload.get(KEY) or {})


def _local_day(user: User, moment: Any) -> str | None:
    """The first day on which it can be taken again, on the learner's own calendar."""

    if moment is None:
        return None
    when = datetime.fromisoformat(moment) if isinstance(moment, str) else moment
    return (when if when.tzinfo else when.replace(tzinfo=UTC)).astimezone(_zone(user)).date().isoformat()


def _zone(user: User) -> ZoneInfo:
    from app.services.streak import user_timezone

    return ZoneInfo(user_timezone(user))


def _mark(task: dict[str, Any], given: str) -> dict[str, Any]:
    from app.services.answer_acceptance import judge
    from app.services.item_bank import normalize

    if task["ask"] == "word":
        ok = judge(given, task["accept"], article_optional=True).correct
    elif task["ask"] == "fix":
        # «prendent» is one letter from «prennent»: left as it stood, it is the mistake and not a slip of the finger
        kept = normalize(given) == normalize(task["wrong"])
        ok = not kept and grade(task["item"], "fix", given) == RIGHT
    else:
        ok = grade(task["item"], "type", given) == RIGHT
    return {"id": task["id"], "ok": bool(ok), "given": given.strip(), "fr": task["fr"], "tr": task["tr"]}


# -- the questions -----------------------------------------------------------------


def _tasks(db: Session, *, user: User, band: str) -> list[dict[str, Any]]:
    from app.services.jour.practice import native_of

    native = native_of(user)
    rng = random.Random(uuid4().int)  # noqa: S311 - another exam next time, not a secret
    rules = _rules(db, user=user, band=band, native=native, count=RULES, rng=rng)
    words = _words(db, user=user, band=band, native=native, count=TASKS - len(rules), rng=rng)
    if len(rules) + len(words) < TASKS:  # too few words with a sentence of their own: more rules, so that the level never stays shut
        rules = _rules(db, user=user, band=band, native=native, count=TASKS - len(words), rng=rng)
    out: list[dict[str, Any]] = []
    while rules or words:  # one after the other
        out.extend([*words[:1], *rules[:1]])
        words, rules = words[1:], rules[1:]
    return out


def _words(db: Session, *, user: User, band: str, native: str, count: int, rng: random.Random) -> list[dict[str, Any]]:
    from app.services.glosses import resolve_gloss
    from app.services.jour.practice import _line_of
    from app.services.level_coverage import band_words, is_word_known, lemmas_of_card, read_words
    from app.services.word_examples import example_of

    now, wanted = datetime.now(UTC), band_words(band)
    rows = (
        db.query(UserVocabularyProgress, VocabularyWord)
        .join(VocabularyWord, VocabularyWord.id == UserVocabularyProgress.word_id)
        .filter(UserVocabularyProgress.user_id == user.id, UserVocabularyProgress.reps >= 2)
        .order_by(UserVocabularyProgress.word_id)
        .all()
    )
    known = [word for progress, word in rows if lemmas_of_card(word) & wanted and is_word_known(progress, now=now)]
    rng.shuffle(known)
    # words met often enough in reading count for the level as well; they are asked where the practised ones run out
    asked = {word.id for word in known}
    read = [word for word in read_words(db, user) if word.id not in asked and lemmas_of_card(word) & wanted]
    rng.shuffle(read)
    out: list[dict[str, Any]] = []
    for word in [*known, *read]:
        if len(out) >= count:
            break
        gloss, line = resolve_gloss(word, native)[0], _line_of(example_of(word, native), str(word.word))
        if not gloss or line is None or not line["tr"]:
            continue
        said = re.sub(r"\s+(?=[.,…])|(?<=['’])\s+", "", f"{line['a']} {line['w']} {line['b']}").strip()
        out.append(
            {
                "id": f"w:{word.id}", "ask": "word", "a": line["a"], "b": line["b"], "tr": line["tr"], "word": meaning(gloss), "verb": None,
                "wrong": None, "fr": said, "accept": list(line["accept"]),
            }
        )
    return out


def _one_answer(item: dict[str, Any]) -> bool:
    """Whether the gap can be filled in one way only.

    Without the verb it cannot («Je voudrais», «J’aimerais»), nor where the meaning leaves the person open
    («sie»: ils or elles; «wir»: nous or on). Such a sentence is shown with its mistake instead.
    """

    words = re.findall(r"\w+", str(item["w"]).casefold())
    return bool(item["verb"]) and len(words) <= 3 and not {"ils", "elles", "on", "nous"} & set(words)


def _rules(db: Session, *, user: User, band: str, native: str, count: int, rng: random.Random) -> list[dict[str, Any]]:
    from app.services.atelier import served_fingerprints
    from app.services.concept_life import held_concept_ids
    from app.services.jour.practice import _bank_items, _practised
    from app.services.level_coverage import band_unit_ids

    held = held_concept_ids(db, user.id) & set(band_unit_ids(db, band))
    concepts = [c for c in db.query(GrammarConcept).filter(GrammarConcept.id.in_(held or {-1})).order_by(GrammarConcept.id) if _practised(c)]
    rng.shuffle(concepts)
    blocked = set(served_fingerprints(db, user))
    out: list[dict[str, Any]] = []
    for concept in concepts:
        if len(out) >= count:
            break
        items = _bank_items(db, user=user, concept=concept, count=4, blocked=blocked, native=native, seed=f"examen:{rng.random()}")
        fair = [item for item in items if item["wrong"] or _one_answer(item)]
        for item in fair[:1]:
            fix = not _one_answer(item)
            out.append(
                {
                    "id": item["id"], "ask": "fix" if fix else "gap", "a": item["a"], "b": item["b"], "tr": item["tr"], "word": None,
                    "verb": None if fix else item["verb"], "wrong": item["wrong"] if fix else None, "fr": item["fr"], "item": item,
                }
            )
    return out


__all__ = ["NotOpen", "exam_of", "hand_in", "open_exam", "to_pass", "view"]
