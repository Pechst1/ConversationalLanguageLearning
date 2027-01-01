"""«Where you stand»: what is nailed, understood, shaky, and what is still ahead. Read-only.

A word is *understood* exactly when the level counts it (:func:`app.services.level_coverage.is_word_known`:
reviewed at least twice and, by the forgetting curve, still remembered with a probability of 85 % or
more). It is *nailed* when the learner has also written or said it on three separate days
(:mod:`app.services.jour.preuve`), a rule when it is held (:mod:`app.services.concept_life`). Everything
else that was met is *shaky*. The weekly check stands beside the claim: so many nailed words asked
cold, so many still known.

``level.line`` is the way to the next level as a line with stops, and how long it still takes
(:mod:`app.services.jour.ligne`); ``today`` is what this day has added.

Everything is counted at the last answer of the day (:func:`app.services.jour.preuve.seen_at`), so the page reads
the same until something is answered. What was missed today is shaky, whatever a later try said (the level may count
it again already), and comes first. Only where the exam would be said to be open and its door (which counts now) is
shut, the page counts now as well.

It speaks of the French house: words and checks of another one are not counted. The level itself
(:mod:`app.services.level_plan`) does not tell the houses apart yet.
"""
from __future__ import annotations

from datetime import UTC, date, datetime, timedelta
from typing import Any

from sqlalchemy.orm import Session

from app.db.models.progress import UserVocabularyProgress
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.services.jour.cours import FRENCH, words_of
from app.services.jour.items import meaning

#: How far back the check speaks for today's claims.
CHECK_WINDOW_DAYS = 30
LISTED = 60


def standing(db: Session, *, user: User, now: datetime | None = None) -> dict[str, Any]:
    from app.services.jour.allure import speeds
    from app.services.jour.ligne import line
    from app.services.jour.practice import check_results, meta_of, native_of, recent_rounds
    from app.services.jour.preuve import seen_at
    from app.services.jour.tempo import ready_seconds
    from app.services.level_checkpoint import STATE_READY
    from app.services.level_plan import build_level_plan
    from app.services.streak import local_today, read_streak

    now = now or datetime.now(UTC)
    today = local_today(user, now)
    native = native_of(user)
    counted = seen_at(db, user=user, now=now)
    plan = build_level_plan(db, user, now=now, words_at=counted)
    if plan["epreuve"]["state"] == STATE_READY:  # as `examen.open_exam` will find it
        present = build_level_plan(db, user, now=now)
        if present["epreuve"]["state"] != STATE_READY:
            plan, counted = present, now
    rounds = recent_rounds(db, user)
    metas = [meta_of(session) for session in rounds]
    checks = check_results(rounds, since=today - timedelta(days=CHECK_WINDOW_DAYS), answered=True)
    streak = read_streak(user, today=today)
    fresh: list[Row] = []
    words = _words(db, user=user, native=native, now=counted, today=today, fresh=fresh)
    trace = line(plan, user=user, metas=metas, today=today)
    return {
        "level": {
            "band": plan["band"],
            "next": plan["next_band"],
            "percent": plan["percent"],
            "verified": plan["verified"],
            "words": {key: plan["words"][key] for key in ("known", "required", "on_the_way", "not_met")},
            "rules": {
                **{key: plan["rules"][key] for key in ("held", "required", "total")},
                # above A2 not every rule has exercises yet: said, so that nobody waits for a level that cannot come
                "practised": _practisable(db, plan["rules"]["items"]),
            },
            "exam": _exam(plan["epreuve"], user=user),
            "line": trace,
        },
        "today": _today(
            [meta for meta in metas if meta.get("date") == today.isoformat()], items=plan["rules"]["items"], fresh=fresh, native=native
        ),
        "words": words,
        "rules": _rules(plan["rules"]["items"], native=native, today=today),
        "check": {"asked": len(checks), "known": sum(right for _day, right in checks)} if checks else None,
        "streak": {"days": streak.days, "today": streak.today_done},
        "ready_seconds": ready_seconds(user),
        "speeds": speeds(plan, user=user, weeks=trace["weeks"]),
    }


Row = tuple[int, float, VocabularyWord]


def grouped_words(
    db: Session, *, user: User, now: datetime | None = None, today: date | None = None, due: dict[str, int] | None = None,
    fresh: list[Row] | None = None,
) -> dict[str, list[Row]]:
    """Every word that was met, ``(days it was written or said, chance to know it now, word)``, in its group.

    The understood ones that are nearly nailed first, of the others the weakest; before all shaky ones those missed
    ``today``. ``due`` is filled with how many are due now and tomorrow, ``fresh`` with the words nailed today.
    """

    from app.services.jour.preuve import DAYS, day_end, missed_on, proofs_of, recall_of, zone_of
    from app.services.level_coverage import is_word_known, word_retrievability
    from app.services.progress import vocabulary_progress_is_due
    from app.services.streak import local_today

    now = now or datetime.now(UTC)
    rows = (
        db.query(UserVocabularyProgress, VocabularyWord)
        .join(VocabularyWord, VocabularyWord.id == UserVocabularyProgress.word_id)
        .filter(UserVocabularyProgress.user_id == user.id, UserVocabularyProgress.reps >= 1, words_of(FRENCH))
        .all()
    )
    # every answer of every word is looked at: in one go, not word by word
    proofs = proofs_of(db, user=user) if rows else {}
    zone = zone_of(user)
    today = today or local_today(user, now)
    tonight, tomorrow = day_end(today, zone), day_end(today + timedelta(days=1), zone)
    missed = missed_on(db, user=user, day=today) if rows else set()
    first: set[int] = set()
    groups: dict[str, list[Row]] = {"nailed": [], "understood": [], "shaky": []}
    for progress, word in rows:
        chance = word_retrievability(progress, now=now)
        recall = recall_of(progress, zone=zone, proofs=proofs)
        if progress.id in missed:
            first.add(int(word.id))
        group = "shaky" if progress.id in missed or not is_word_known(progress, now=now) else "nailed" if recall.proven else "understood"
        row = (DAYS - recall.missing, 1.0 if chance is None else chance, word)
        groups[group].append(row)
        if fresh is not None and group == "nailed" and not recall_of(progress, zone=zone, before=today, proofs=proofs).proven:
            fresh.append(row)
        if due is None:
            continue
        if vocabulary_progress_is_due(progress, tonight):
            due["due_now"] += 1
        elif vocabulary_progress_is_due(progress, tomorrow):
            due["due_tomorrow"] += 1
    return {
        group: sorted(found, key=(lambda row: (-row[0], row[1], row[2].id)) if group == "understood" else (lambda row: (int(row[2].id) not in first, row[1], row[2].id)))
        for group, found in groups.items()
    }


def word_line(row: Row, *, native: str) -> dict[str, Any]:
    from app.services.glosses import resolve_gloss
    from app.services.jour.practice import noun_fields
    from app.services.lexicon_grammar import word_grammar, word_number

    days, chance, word = row
    return {
        **noun_fields(str(word.word), word_grammar(word)[1], word_number(word)),
        "tr": meaning(resolve_gloss(word, native)[0] or ""),
        "chance": round(chance, 2),
        # so many of the three days are there
        "days": days,
    }


def _today(metas: list[dict[str, Any]], *, items: list[dict[str, Any]], fresh: list[Row], native: str) -> dict[str, Any] | None:
    """What this day was: cards turned, questions right at the first try, words met, words nailed, and how far the
    day's rule is. None before anything was answered."""

    from app.services.concept_life import MISSING_FIRST_FREE_USE, STAGE_HELD
    from app.services.jour.items import RIGHT, WRONG
    from app.services.jour.ligne import RULE_STEPS, steps_done
    from app.services.jour.practice import CARD
    from app.services.jour.retour import SENTENCE

    answered = [meta for meta in metas if meta.get("answers")]
    if not answered:
        return None
    met = {card["word_id"] for meta in answered for card in meta.get("words") or [] if card.get("is_new") and card.get("word_id") and card["id"] in meta["answers"]}
    # a card says what somebody thinks they know; a sentence of their own, and one no key can judge, is no question
    first = [entry for meta in answered for key, entry in meta["answers"].items() if not key.startswith(SENTENCE)]
    results = [entry["result"] for entry in first if entry.get("format") != CARD and entry["result"] in {RIGHT, WRONG}]
    played = [int(rule["concept_id"]) for meta in answered for rule in meta.get("rules") or [] if rule.get("role") == "today"]
    # the one that needs most is the one whose step is worth telling
    item = next((item for item in items if item["id"] in played), None)
    return {
        "cards": sum(entry.get("format") == CARD for entry in first),
        "right": results.count(RIGHT),
        "asked": len(results),
        "met": len(met),
        "nailed": [word_line(row, native=native) for row in fresh],
        "rule": None if item is None else {
            "title": _title(item, native),
            "done": RULE_STEPS if item["stage"] == STAGE_HELD else steps_done(item, first=MISSING_FIRST_FREE_USE),
            "steps": RULE_STEPS,
        },
    }


def _title(item: dict[str, Any], native: str) -> str:
    titles = item.get("titles") or {}
    return str(titles.get(native) or titles.get("en") or item.get("name") or "")


def _words(db: Session, *, user: User, native: str, now: datetime, today: date, fresh: list[Row]) -> dict[str, Any]:
    due = {"due_now": 0, "due_tomorrow": 0}
    groups = grouped_words(db, user=user, now=now, today=today, due=due, fresh=fresh)
    return {
        **{group: len(words) for group, words in groups.items()},
        **due,
        **{f"{group}_list": [word_line(row, native=native) for row in words[:LISTED]] for group, words in groups.items()},
    }


def _practisable(db: Session, items: list[dict[str, Any]]) -> int:
    from app.services import item_bank
    from app.services.concept_life import STAGE_HELD

    return sum(1 for item in items if item["stage"] == STAGE_HELD or item_bank.units_for_external_id(item["external_id"]))


def _exam(epreuve: dict[str, Any], *, user: User) -> dict[str, Any]:
    """The exam at the end of the level: ``locked`` until words and rules are there, ``failed`` for a week."""

    from app.services.jour.examen import TASKS, _local_day, to_pass

    return {"state": epreuve["state"], "retry_on": _local_day(user, epreuve["retry_after"]), "tasks": TASKS, "pass": to_pass(TASKS)}


def _rules(items: list[dict[str, Any]], *, native: str, today: date) -> dict[str, Any]:
    """The rules of the level in work: held, met (with what each still needs), ahead."""

    from app.services.concept_life import STAGE_HELD, STAGE_NEW
    from app.services.jour.niveau import steps

    groups: dict[str, list[str]] = {"nailed": [], "shaky": [], "ahead": []}
    for item in items:
        stage = item["stage"]
        groups["nailed" if stage == STAGE_HELD else "ahead" if stage == STAGE_NEW else "shaky"].append(_title(item, native))
    met = [item for item in items if item["stage"] not in {STAGE_HELD, STAGE_NEW}]
    return {
        **{key: len(names) for key, names in groups.items()},
        **{f"{key}_list": names for key, names in groups.items()},
        "steps": [{**step, "title": _title(item, native)} for step, item in zip(steps(met, today=today), met, strict=True)],
    }


__all__ = ["standing"]
