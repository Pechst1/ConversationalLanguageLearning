"""The games of «Le jour» (``components/jour/salle``): what this learner gets wrong, to play with. Read-only.

Three things, the worst first: sentences of their rules that were wrong the last time, with fresh ones of the same
rules (:mod:`app.services.item_bank`); their words that are not safe yet; and mistakes from their own sentences
(:mod:`app.services.jour.retour`). Someone who has hardly begun gets little or nothing here, and the phone fills up
with the season's words and the easiest rules (``serveur.ts``).

A game proves nothing: nothing is written, no word, rule or level moves and no gold is paid. A sentence seen in one
is not marked as used either.
"""
from __future__ import annotations

from collections.abc import Iterable
from datetime import UTC, date, datetime
from typing import Any

from sqlalchemy.orm import Session

from app.db.models.atelier import AtelierSession
from app.db.models.grammar import GrammarConcept, UserGrammarProgress
from app.db.models.user import User

#: How far back a mistake is looked for, in rounds: about a month.
ROUNDS = 40
RULES, ITEMS, MISSED = 5, 9, 6
WORDS, MINE = 40, 8


def play(db: Session, *, user: User, now: datetime | None = None) -> dict[str, Any]:
    from app.services.jour.practice import recent_rounds
    from app.services.streak import local_today

    now = now or datetime.now(UTC)
    rounds = recent_rounds(db, user, limit=ROUNDS)
    items, words = _missed(rounds)
    return {
        "words": _words(db, user=user, missed=words, now=now),
        "rules": _rules(db, user=user, missed=items, now=now),
        "mine": _mine(db, user=user, rounds=rounds, today=local_today(user, now)),
    }


def _missed(rounds: Iterable[AtelierSession]) -> tuple[list[dict[str, Any]], set[int]]:
    """The sentences and the words whose latest answer was wrong, newest first."""

    from app.services.jour.items import WRONG
    from app.services.jour.practice import _meta

    items: list[dict[str, Any]] = []
    words: set[int] = set()
    seen: set[str] = set()
    for session in rounds:
        meta = _meta(session)
        answers = meta.get("answers") or {}
        asked = [(item, None) for rule in meta.get("rules") or [] for item in rule.get("items") or []]
        asked += [(card, card.get("word_id")) for card in [*(meta.get("words") or []), *(meta.get("check") or [])]]
        for one, word_id in asked:
            answer = answers.get(one["id"])
            # a word has one card in the day and another in the weekly check: the latest answer to either counts
            key = one["id"] if word_id is None else f"w:{int(word_id)}"
            if answer is None or key in seen:
                continue
            seen.add(key)
            if answer.get("result") != WRONG:
                continue
            if word_id is not None:
                words.add(int(word_id))
            elif "concept_id" in one:
                items.append(one)
    return items, words


def _rules(db: Session, *, user: User, missed: list[dict[str, Any]], now: datetime) -> list[dict[str, Any]]:
    from app.services.concept_life import is_held
    from app.services.concept_titles import concept_title
    from app.services.jour.practice import (
        _bank_items,
        _language,
        _met,
        _practised,
        native_of,
        rule_note,
    )

    native = native_of(user)
    wrong: dict[int, list[dict[str, Any]]] = {}
    for item in missed:
        wrong.setdefault(int(item["concept_id"]), []).append(item)
    rows = (
        db.query(UserGrammarProgress, GrammarConcept)
        .join(GrammarConcept, GrammarConcept.id == UserGrammarProgress.concept_id)
        .filter(UserGrammarProgress.user_id == user.id, GrammarConcept.active.is_(True), GrammarConcept.language == _language(user))
        .all()
    )
    # most mistakes first, then what is forgotten soonest; a rule that is held comes only when nothing else is left
    rows = [(progress, concept) for progress, concept in rows if _met(progress) or concept.id in wrong]
    rows.sort(key=lambda row: (-len(wrong.get(row[1].id, [])), is_held(row[0]), row[0].stability or 0.0, row[1].id))
    out: list[dict[str, Any]] = []
    for _progress, concept in rows:
        if len(out) >= RULES:
            break
        if not _practised(concept):
            continue
        again = [{**item, "missed": True} for item in wrong.get(concept.id, [])[:MISSED]]
        blocked = {item["id"][2:] for item in again}
        # another hour, other sentences
        seed = f"{user.id}:{now:%Y%m%d%H}:jeux"
        fresh = _bank_items(db, user=user, concept=concept, count=ITEMS - len(again), blocked=blocked, native=native, seed=seed)
        if again or fresh:
            out.append(
                {
                    "unit": str(concept.external_id),
                    "title": concept_title(concept, native),
                    "card": rule_note(concept.external_id, native),
                    "items": [*again, *fresh],
                }
            )
    return out


def _words(db: Session, *, user: User, missed: set[int], now: datetime) -> list[dict[str, Any]]:
    """What was missed, what is shaky, then what is understood and not nailed yet."""

    from app.services.jour.practice import native_of
    from app.services.jour.standing import grouped_words, word_line

    native = native_of(user)
    groups = grouped_words(db, user=user, now=now)
    rows = [*groups["shaky"], *groups["understood"]]
    rows.sort(key=lambda row: int(row[2].id) not in missed)
    out = []
    for row in rows:
        line = word_line(row, native=native)
        if not line["tr"]:
            continue
        kept = {key: line[key] for key in ("fr", "gender", "number", "tr")}
        out.append({"id": f"w:{row[2].id}", **kept, "missed": int(row[2].id) in missed})
        if len(out) >= WORDS:
            break
    return out


def _mine(db: Session, *, user: User, rounds: Iterable[AtelierSession], today: date) -> list[dict[str, Any]]:
    """Mistakes from what the learner said in a conversation, the latest first; never from today."""

    from app.services.jour.retour import _reported, card, sayings

    wrong = _reported(db, user)
    out = []
    for name, day, key, entry in sorted(sayings(rounds), key=lambda one: one[1], reverse=True):
        if day >= today or entry["better"] in wrong:
            continue
        if (made := card(name, day, key, entry)) is not None:
            out.append(made)
        if len(out) >= MINE:
            break
    return out


__all__ = ["play"]
