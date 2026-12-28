"""«Le jour» — when the rule of an episode comes back.

An episode turns on one rule. It is practised on the day itself, and then it has a rhythm of its own, whatever
level it belongs to (owner, 28 December 2026): the next day played, at the end of its week mixed with the other
rules of the week, after a week and after two. A miss brings it back the next time. Before that only the rules
of the learner's own level came back for certain, and a rule from the next one was met once and never again.

Between two weeks the story rests for two days. Whoever wants to practise then gets a round of review: all the rules of
the week, and nothing new (owner, 28 December 2026).

Nothing is stored for this: the rounds that were played say what was asked, and when. It is counted from the last
day the episode practised its rule: an episode that took two days, or is played again, starts it there. Whoever was
away for a while is asked once for all the times that were missed.
"""
from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from datetime import date, timedelta
from typing import Any

from app.services.jour.saison import place

#: Episodes in a week of the story (``SEMAINE`` in ``carnet.ts``).
SEMAINE = 5
#: So many days after its episode a rule is asked again, after the next day and the end of the week.
WAITS = (7, 14)
#: The mark on the rule a round is built around, and on the one from the time before.
STORY, OPENS = "story", "opens"


@dataclass(frozen=True, slots=True)
class Rappel:
    """A rule that is asked again today."""

    concept_id: int
    #: Since when it has been waiting; of two alike, whichever waits longer comes first.
    since: date
    #: It is the rule of the last episode: the round begins with it.
    opens: bool = False
    #: Its last sentence is written by hand. At the end of the week it is only mixed in.
    write: bool = True
    #: One of this week's, on the day of its last episode. That day comes once, so it goes before what can wait.
    week: bool = False


def episode_of(day: Any) -> int | None:
    """The episode a round was for; ``None`` for a journey's chapter and for a day without an episode."""

    at = place(int(day or 0))
    return at[0] if at else None


def rappels(rounds: Iterable[dict[str, Any]], *, day: int, today: date, review: bool = False) -> list[Rappel]:
    """The rules of earlier episodes that are due, from what the rounds have kept (any order). ``day`` is today's.

    A round counts for a rule once one of its sentences was answered: opened and left is not practised.

    ``review``: a free day between two weeks, on which nothing new is told. All the rules of the week behind it come
    back, those that went wrong the last time first; none of them opens the round, they are mixed.
    """

    asked: dict[int, dict[date, list[str]]] = {}
    taught: dict[int, tuple[date, int]] = {}
    for meta in rounds:
        try:
            on = date.fromisoformat(str(meta.get("date")))
        except ValueError:
            continue
        if on >= today:
            continue
        answers = meta.get("answers") or {}
        for rule in meta.get("rules") or []:
            results = [answers[item["id"]]["result"] for item in rule["items"] if item["id"] in answers]
            if not results:
                continue
            concept_id = int(rule["concept_id"])
            asked.setdefault(concept_id, {}).setdefault(on, []).extend(results)
            if rule.get(STORY):
                at = (on, episode_of(meta.get("day")) or 0)
                taught[concept_id] = max(at, taught.get(concept_id, at))
    last = max(taught.values(), default=None)
    now = episode_of(day) or 0
    ends_week = now > 0 and now % SEMAINE == 0
    told = last[1] if last else 0
    missed = {concept_id for concept_id in taught if "wrong" in asked[concept_id][max(asked[concept_id])]}
    out = []
    for concept_id, (first, episode) in taught.items():
        days = asked[concept_id]
        latest = max(days)
        due = [first + timedelta(days=wait) for wait in WAITS if latest < first + timedelta(days=wait) <= today]
        week = (ends_week and now - SEMAINE < episode < now) or (review and (episode - 1) // SEMAINE == (told - 1) // SEMAINE)
        if latest == first:
            out.append(Rappel(concept_id, first + timedelta(days=1), opens=not review and (first, episode) == last, week=week))
        elif due:
            out.append(Rappel(concept_id, due[0], week=week))
        elif "wrong" in days[latest]:
            out.append(Rappel(concept_id, latest + timedelta(days=1), write=False, week=week))
        elif week:
            out.append(Rappel(concept_id, today, write=False, week=True))
    return sorted(out, key=lambda r: (not r.opens, not r.week, review and r.concept_id not in missed, r.since, r.concept_id))


__all__ = ["OPENS", "SEMAINE", "STORY", "WAITS", "Rappel", "episode_of", "rappels"]
