"""The line to the next level: nine stops of learning and the exam as its terminus.

The percent beside the level counts only what is finished, a word understood and a rule held, and a rule cannot be
held before its second week. So it stands still for a fortnight, and whoever has just worked for a quarter of an hour
sees nothing move. The line counts the way there as well: a word that was met is half a word, a rule goes in four
steps (:func:`_rule_share`). It claims nothing about the level: at the ninth stop exactly the same is there that opens
the exam, and the numbers of the level stay beside it.

After every day the round keeps where the line was (:func:`note`). What moved today, how far the next stop is and when
the level can be reached are read from those days; before there are enough of them, from the speed that was chosen.
"""
from __future__ import annotations

import math
from collections.abc import Iterable
from datetime import date
from typing import Any

from app.db.models.atelier import AtelierSession
from app.db.models.user import User
from app.services.jour.tempo import Tempo, tempo_of

KEY = "ligne"
#: The last stop is the exam; the ones before it are words and rules, weighed as the level weighs them.
STOPS = 10
LEARNT = STOPS - 1
#: A word that was met and is not understood yet.
MET = 0.5
#: The steps of a rule: met, two sentences of one's own a week apart, still known after two weeks.
RULE_STEPS = 3
#: How far back the days speak for the speed of the words, and from how many days on they do.
WINDOW_DAYS = 21
MEASURED_FROM = 6
#: Until then, and beside the learner's own days, the speed that was chosen counts for so many days: one good week
#: does not halve the way to the level.
CHOSEN_DAYS = 14
#: The next stop is told from the last two weeks, with the way as a whole counting for some days beside them and a
#: little on top. In the simulation a stop then comes a little before it was announced, not after it.
STOP_WINDOW_DAYS, WHOLE_WAY_DAYS, ON_TOP = 14, 5, 1.15
#: Words of the level that become understood on a day of the calendar, before the learner's own days can say it: so
#: many for each new word of the speed, and the story's. Two days in seven bring nothing new, what is due takes its
#: places in the deck first, and not every word is of the level. From a simulated learner over twelve weeks at all
#: three speeds (December 2026): 1.5, 4.6 and about 9 a day.
OF_THE_DOSE, OF_THE_STORY = 0.4, 0.6
#: Around an estimate: a good run and a slow one.
EARLY, LATE = 0.85, 1.3
#: Further away than this nobody can say anything useful.
FAR_WEEKS = 52
FAR_STOP_DAYS = 28


def _rule_share(item: dict[str, Any]) -> float:
    """How much of a rule is there: one of four steps when it was met, all of them when it is held."""

    from app.services.concept_life import MISSING_FIRST_FREE_USE, STAGE_HELD, STAGE_NEW

    if item["stage"] == STAGE_HELD:
        return 1.0
    if item["stage"] == STAGE_NEW:
        return 0.0
    return (1 + steps_done(item, first=MISSING_FIRST_FREE_USE)) / (1 + RULE_STEPS)


def steps_done(item: dict[str, Any], *, first: str) -> int:
    left = sum(2 if gap["code"] == first else 1 for gap in item["missing"])
    return max(0, RULE_STEPS - left)


def position(plan: dict[str, Any]) -> float:
    """Where the learner is, 0 to 9. The ninth stop is reached when the words and the rules of the level are there."""

    from app.services.level_coverage import PERCENT_WEIGHT_UNITS, PERCENT_WEIGHT_WORDS

    words, rules = plan["words"], plan["rules"]
    parts: list[tuple[float, float]] = []
    if (need := int(rules["required"])) > 0:
        shares = sorted((_rule_share(item) for item in rules["items"]), reverse=True)
        parts.append((PERCENT_WEIGHT_UNITS, min(1.0, sum(shares[:need]) / need)))
    if (need := int(words["required"])) > 0:
        known = min(int(words["known"]), need)
        parts.append((PERCENT_WEIGHT_WORDS, (known + MET * min(int(words["on_the_way"]), need - known)) / need))
    if not parts:
        return 0.0
    share = sum(weight * part for weight, part in parts) / sum(weight for weight, _part in parts)
    # rounded down: nobody stands at a stop they have not reached
    return math.floor(share * LEARNT * 100 + 1e-6) / 100


def note(session: AtelierSession, *, stand: dict[str, Any], today: date) -> None:
    """Keep with a round that is over where the line was. Written once; never commits."""

    from app.services.jour.practice import KEY as ROUND

    level = stand.get("level") or {}
    payload = session.quote_payload if isinstance(session.quote_payload, dict) else {}
    meta = dict(payload.get(ROUND) or {})
    if "line" not in level or KEY in meta:
        return
    meta[KEY] = {
        "on": today.isoformat(), "band": level["band"], "at": level["line"]["at"],
        "known": level["words"]["known"], "held": level["rules"]["held"],
    }
    session.quote_payload = {**payload, ROUND: meta}


def kept(metas: Iterable[dict[str, Any]], *, band: str) -> list[dict[str, Any]]:
    """The days of this level, oldest first, one a day: the last round of a day says where it ended."""

    days: dict[str, dict[str, Any]] = {}
    # newest first
    for meta in metas:
        mark = meta.get(KEY)
        if isinstance(mark, dict) and mark.get("band") == band and mark.get("on"):
            days.setdefault(str(mark["on"]), mark)
    return [days[on] for on in sorted(days)]


def line(plan: dict[str, Any], *, user: User, metas: list[dict[str, Any]], today: date) -> dict[str, Any]:
    """``at`` and where it was before today, when the next stop and the exam are likely to come."""

    at = position(plan)
    band = str(plan["band"])
    before = [mark for mark in kept(metas, band=band) if mark["on"] < today.isoformat()]
    # the first day of all starts at the beginning; a learner from before the line has no yesterday to compare with
    first = not any(meta.get("date") and str(meta["date"]) < today.isoformat() for meta in metas)
    begun = float(before[-1]["at"]) if before else 0.0 if first else None
    recent = [mark for mark in before if (today - date.fromisoformat(mark["on"])).days <= WINDOW_DAYS]
    weeks = _weeks(plan, user=user, days=recent, today=today)
    return {
        "at": at,
        "stops": STOPS,
        "from": begun,
        "next_days": _next_stop(at, days=recent, weeks=weeks, today=today),
        "weeks": weeks,
    }


def words_a_day(tempo: Tempo) -> float:
    """Words of the level that become understood on a day of the calendar, as far as the speed can say it."""

    return tempo.new * OF_THE_DOSE + OF_THE_STORY


def _span(days: list[dict[str, Any]], today: date) -> int:
    return (today - date.fromisoformat(days[0]["on"])).days if days else 0


def _next_stop(at: float, *, days: list[dict[str, Any]], weeks: list[int] | None, today: date) -> int | None:
    """In how many days the next stop comes; None at the ninth and where it is too far to say."""

    if at >= LEARNT:
        return None
    days = [mark for mark in days if (today - date.fromisoformat(mark["on"])).days <= STOP_WINDOW_DAYS]
    span, gained = _span(days, today), at - float(days[0]["at"]) if days else 0.0
    if weeks:
        gained += WHOLE_WAY_DAYS * (LEARNT - at) / (sum(weeks) / 2 * 7)
        span += WHOLE_WAY_DAYS
    if gained <= 0 or not span:
        return None
    found = max(1, math.ceil((math.floor(at) + 1 - at) * span / gained * (ON_TOP if days else 1)))
    return found if found <= FAR_STOP_DAYS else None


def _weeks(plan: dict[str, Any], *, user: User, days: list[dict[str, Any]], today: date) -> list[int] | None:
    """From when to when the level is likely to be reached, in weeks.

    The slower of the two decides. For the rules it is the level plan's own range, which knows how long a rule takes.
    For the words it is what this session really brings: its forecast reckons with the dose of the speed, and that is
    more than a deck of Le jour holds.
    """

    words, time = plan["words"], plan["time"]
    left = max(0, int(words["required"]) - int(words["known"]))
    rate = words_a_day(tempo_of(user))
    span = _span(days, today)
    if len(days) >= MEASURED_FROM and span >= MEASURED_FROM and (learnt := int(words["known"]) - int(days[0]["known"])) > 0:
        rate = (learnt + rate * CHOSEN_DAYS) / (span + CHOSEN_DAYS)
    need = left / rate
    low, high = need * EARLY, need * LATE
    if int(plan["rules"]["to_go"]) > 0:
        ahead = time.get("range_days")
        if not ahead:
            return None
        low, high = max(low, float(ahead[0])), max(high, float(ahead[1]))
    early = max(1, math.ceil(low / 7))
    late = max(early, math.ceil(high / 7))
    return [early, late] if early <= FAR_WEEKS else None


__all__ = ["KEY", "LEARNT", "STOPS", "kept", "line", "note", "position", "steps_done", "words_a_day"]
