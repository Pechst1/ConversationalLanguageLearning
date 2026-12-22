"""«Where you stand»: what is nailed, what is shaky, what is still ahead. Read-only.

One truth for the whole app: a word counts as *nailed* exactly when the level counts it
(:func:`app.services.level_coverage.is_word_known`: reviewed at least twice and, by the
forgetting curve, still remembered with a probability of 85 % or more), a rule when it is held
(:mod:`app.services.concept_life`). Everything met but not nailed is *shaky*. The weekly check
stands beside the claim: so many nailed words asked cold, so many still known.
"""
from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Any

from sqlalchemy.orm import Session

from app.db.models.progress import UserVocabularyProgress
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.services.jour.items import meaning

#: How far back the check speaks for today's claims.
CHECK_WINDOW_DAYS = 30
LISTED = 60


def standing(db: Session, *, user: User, now: datetime | None = None) -> dict[str, Any]:
    from app.services.jour.practice import check_results, native_of, recent_rounds
    from app.services.level_plan import build_level_plan
    from app.services.streak import local_today, read_streak

    now = now or datetime.now(UTC)
    today = local_today(user, now)
    native = native_of(user)
    plan = build_level_plan(db, user, now=now)
    checks = check_results(recent_rounds(db, user), since=today - timedelta(days=CHECK_WINDOW_DAYS))
    streak = read_streak(user, today=today)
    return {
        "level": {
            "band": plan["band"],
            "next": plan["next_band"],
            "percent": plan["percent"],
            "verified": plan["verified"],
            "words": {key: plan["words"][key] for key in ("known", "required", "on_the_way", "not_met")},
            "rules": {key: plan["rules"][key] for key in ("held", "required")},
        },
        "words": _words(db, user=user, native=native, now=now),
        "rules": _rules(plan["rules"]["items"], native=native),
        "check": {"asked": len(checks), "known": sum(right for _day, right in checks)} if checks else None,
        "streak": {"days": streak.days, "today": streak.today_done},
    }


def _words(db: Session, *, user: User, native: str, now: datetime) -> dict[str, Any]:
    from app.services.glosses import resolve_gloss
    from app.services.jour.practice import noun_fields
    from app.services.level_coverage import is_word_known, word_retrievability
    from app.services.lexicon_grammar import word_grammar, word_number
    from app.services.progress import vocabulary_progress_is_due

    rows = (
        db.query(UserVocabularyProgress, VocabularyWord)
        .join(VocabularyWord, VocabularyWord.id == UserVocabularyProgress.word_id)
        .filter(UserVocabularyProgress.user_id == user.id, UserVocabularyProgress.reps >= 1)
        .all()
    )
    nailed: list[tuple[float, VocabularyWord]] = []
    shaky: list[tuple[float, VocabularyWord]] = []
    due_now = due_tomorrow = 0
    for progress, word in rows:
        known = is_word_known(progress, now=now)
        chance = word_retrievability(progress, now=now)
        (nailed if known else shaky).append((1.0 if chance is None else chance, word))
        if vocabulary_progress_is_due(progress, now):
            due_now += 1
        elif vocabulary_progress_is_due(progress, now, include_upcoming_days=1):
            due_tomorrow += 1

    def listed(words: list[tuple[float, VocabularyWord]]) -> list[dict[str, Any]]:
        weakest = sorted(words, key=lambda pair: (pair[0], pair[1].id))[:LISTED]
        return [
            {
                **noun_fields(str(word.word), word_grammar(word)[1], word_number(word)),
                "tr": meaning(resolve_gloss(word, native)[0] or ""),
                "chance": round(chance, 2),
            }
            for chance, word in weakest
        ]

    return {
        "nailed": len(nailed),
        "shaky": len(shaky),
        "due_now": due_now,
        "due_tomorrow": due_tomorrow,
        "nailed_list": listed(nailed),
        "shaky_list": listed(shaky),
    }


def _rules(items: list[dict[str, Any]], *, native: str) -> dict[str, Any]:
    """The rules of the level in work: held, met, ahead."""

    from app.services.concept_life import STAGE_HELD, STAGE_NEW

    def title(item: dict[str, Any]) -> str:
        titles = item.get("titles") or {}
        return str(titles.get(native) or titles.get("en") or item.get("name") or "")

    groups: dict[str, list[str]] = {"nailed": [], "shaky": [], "ahead": []}
    for item in items:
        stage = item["stage"]
        groups["nailed" if stage == STAGE_HELD else "ahead" if stage == STAGE_NEW else "shaky"].append(title(item))
    return {**{key: len(names) for key, names in groups.items()}, **{f"{key}_list": names for key, names in groups.items()}}


__all__ = ["standing"]
