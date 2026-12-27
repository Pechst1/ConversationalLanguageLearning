"""What a day played in «Le jour» may turn up by luck: the finds.

One draw for each day played, from the second on (the first brings enough already). The draw is worked out from the
learner and the number of the day, never stored and never repeated: loading the page again changes nothing, and what
was found once is kept by the achievement that stands for it. Luck costs nothing and cannot be bought.

Two promises keep bad luck short: after :data:`DRY` days without a find the next one brings a rare piece while there is
one left, and from day :data:`SURE` on every day brings one of whatever is still missing.
"""
from __future__ import annotations

import hashlib
from collections.abc import Mapping

#: The rarest first: the chance of one day.
CHANCES: tuple[tuple[str, float], ...] = (("legendaire", 0.01), ("epique", 0.04), ("rare", 0.13))
DRY = 7
SURE = 100


def _roll(who: str, day: int, what: str) -> float:
    digest = hashlib.sha256(f"trouvaille:{who}:{day}:{what}".encode()).digest()
    return int.from_bytes(digest[:8], "big") / 2**64


def _tiers(roll: float) -> list[str]:
    """What this draw may bring: its own rarity, or a lesser one when nothing of that is left."""

    reached = 0.0
    for at, (_, chance) in enumerate(CHANCES):
        reached += chance
        if roll < reached:
            return [tier for tier, _ in CHANCES[at:]]
    return []


def trouvailles(who: str, days: int, finds: Mapping[str, str]) -> list[str]:
    """The finds of a learner who has played so many days, in the order they turned up. ``finds``: each one's rarity."""

    left = dict(finds)
    found: list[str] = []
    dry = 0
    for day in range(2, days + 1):
        if not left:
            break
        tiers = _tiers(_roll(who, day, "tier"))
        if day >= SURE:
            tiers = [tier for tier, _ in CHANCES]
        elif not tiers and dry >= DRY:
            tiers = ["rare"]
        there = next((some for tier in tiers if (some := sorted(key for key, t in left.items() if t == tier))), [])
        if not there:
            dry += 1
            continue
        dry = 0
        found.append(there[int(_roll(who, day, "piece") * len(there))])
        del left[found[-1]]
    return found
