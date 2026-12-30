"""«Le jour» — what the learner's own conversations say about their effort, and the sentence a piece remembers.

Read from what the rounds already keep (:mod:`app.services.jour.talk`); no model is asked and nothing new is stored.

Effort is measured against the learner's own usual, never against others: a conversation is a long one when its
answers have half as many different words again as this learner's conversations before it. Mistakes do not count against
it, or everybody would write short, safe sentences. Whoever always says a lot has a high usual: from :data:`PLENTY`
words an answer it is a long one in any case.
"""
from __future__ import annotations

import re
from collections.abc import Iterable
from dataclasses import dataclass
from statistics import median

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.atelier import AtelierSession
from app.db.models.user import User
from app.services.jour.practice import DONE, KEY, OPENED
from app.services.jour.talk import book, scene

#: Different words an answer: how much more than usual is a lot, what is never a lot, and what always is.
MORE, LEAST, PLENTY = 1.5, 9, 18
#: The usual is what the last conversations were like; before there are a few, nobody has one.
USUAL_FROM, USUAL_OF = 3, 10
_WORD = re.compile(r"[^\W\d_]+")

#: The answers a piece may remember: about the story and about everyday things. Never one to a question about whom
#: somebody misses, loves or takes after, about what makes them sad, or about what embarrassed them.
QUOTABLE: dict[str, tuple[int, ...]] = {
    "margaux-1": (0,),
    "marchand-2": (0, 1),
    "margaux-3": (0,),
    "camille-4": (0, 1),
    "marchand-5": (0,),
    "gus-6": (0, 1, 2),
    "marin-7": (0, 1),
    "lila-8": (2,),
    "margaux-9": (1, 2),
    "marchand-10": (1,),
    "camille-11": (0, 1),
    "margaux-12": (1, 2),
    "gus-901": (0, 1),
    "marchand-902": (0,),
    "gus-903": (1,),
    "gus-904": (0,),
    "lila-905": (2,),
    "marin-911": (0,),
    "margaux-912": (0, 2),
    "marin-913": (2,),
    "marchand-914": (2,),
    "marin-915": (0, 2),
    "lucien-6": (1, 2),
    "marchand-8": (0, 1),
    "lila-9": (2,),
    "lucien-10": (2,),
}


@dataclass(frozen=True, slots=True)
class Causerie:
    """One conversation somebody has had to its end."""

    #: the scene it belongs to, whichever level it was played at
    scene: str
    who: str
    #: what was understood, by turn, with its mistakes put right
    said: tuple[tuple[int, str], ...]
    #: different words an answer
    words: float
    #: every turn answered, and every answer understood at once
    straight: bool


def causeries(db: Session, user: User) -> list[Causerie]:
    """The learner's conversations, the oldest first."""

    # only the conversations leave the database: a round holds a day's cards and rules as well
    rows = db.scalars(
        select(AtelierSession.quote_payload[(KEY, "talks")])
        .where(AtelierSession.user_id == user.id, AtelierSession.status.in_([OPENED, DONE]))
        .order_by(AtelierSession.started_at, AtelierSession.id)
    )
    return [had for talks in rows if isinstance(talks, dict) for key in sorted(talks) if (had := lire(key, talks[key]))]


def lire(key: str, entries: object) -> Causerie | None:
    """One conversation as it was kept, or nothing while it says nothing yet."""

    talk = book()["talks"].get(key)
    if talk is None or not isinstance(entries, list):
        return None
    entries = [entry for entry in entries if isinstance(entry, dict) and isinstance(entry.get("turn"), int) and entry.get("said")]
    understood = {entry["turn"]: entry for entry in entries if entry.get("on")}
    turns = len(talk["turns"])
    # one that is still going on, or that nobody answered, says nothing yet
    if turns - 1 not in {entry["turn"] for entry in entries} or len(understood) < 2:
        return None
    counted = [len(set(_WORD.findall(str(entry["said"]).lower()))) for entry in understood.values()]
    return Causerie(
        scene=scene(key),
        who=talk["who"],
        said=tuple((turn, str(entry.get("better") or entry["said"])) for turn, entry in sorted(understood.items())),
        words=sum(counted) / len(counted),
        straight=len(entries) == turns == len(understood),
    )


def longues(had: Iterable[Causerie]) -> list[Causerie]:
    """The conversations in which the learner said much more than they usually do."""

    out: list[Causerie] = []
    before: list[float] = []
    for one in had:
        usual = median(before[-USUAL_OF:]) if len(before) >= USUAL_FROM else PLENTY
        if one.words >= min(max(usual * MORE, LEAST), PLENTY):
            out.append(one)
        before.append(one.words)
    return out


def phrase(one: Causerie, turn: int | None = None) -> dict[str, str] | None:
    """What was said and to whom, by name, for the piece to remember: the answer of this turn, or the longest that may be quoted."""

    allowed = QUOTABLE.get(one.scene, ())
    said = [text for at, text in one.said if at in allowed and turn in (None, at)]
    return {"who": book()["characters"][one.who]["name"], "fr": max(said, key=len)} if said else None
