"""Which sentences of a rule are asked together: not five times «tu», and not the same answer again.

The bank draws at random, so of five sentences three or more had the same person in two rounds of five, and in every
second round two of them stood next to each other (December 2026). Whoever has just written «tu as fini» writes «tu as
trouvé» without thinking about the rule. So a few more sentences are drawn than are needed, and each place goes to the
one that is least like those before it. It is still the bank's order that decides between equals.
"""
from __future__ import annotations

from collections.abc import Callable, Iterable
from itertools import islice
from typing import Any

from app.services.jour.items import fold

#: So many sentences are looked at for each place. More bring hardly any more variety, and every one is rendered.
WINDOW = 18
_PERSONS = {
    "je": 1, "j": 1, "tu": 2, "il": 3, "elle": 3, "on": 3, "ça": 3, "c": 3, "ce": 3, "nous": 4, "vous": 5, "ils": 6, "elles": 6,
}


def form(item: Any) -> dict[str, Any]:
    """What makes two sentences feel alike: the answer, who does it, how it begins and ends, and what is around it."""

    target, before = fold(item.target), fold(item.prefix)
    said = target.split()
    return {
        "answer": target,
        "person": _person(target) or _person(before) or 0,
        "verb": said[-1] if said else "",
        "begins": said[0].split("'")[0] if said else "",
        "ends": said[-1][-1:] if said else "",
        "opening": " ".join(before.split()[:2]),
        "rest": fold(item.suffix),
    }


def _person(text: str) -> int | None:
    return next((_PERSONS[word] for word in text.replace("'", " ").replace("-", " ").split() if word in _PERSONS), None)


#: What a likeness costs. The same verb or the same rest of the sentence is a repeat to a learner, and only taken when
#: nothing else is left.
_COSTS = {"verb": 60, "rest": 60, "answer": 20, "person": 4, "begins": 1, "opening": 2, "ends": 1}
_NEXT_TO = {"answer": 10, "person": 3}


def likeness(one: dict[str, Any], others: list[dict[str, Any]]) -> int:
    cost = 0
    for what, price in _COSTS.items():
        # the third «tu» is worse than the second
        same = sum(1 for other in others if one[what] and one[what] == other[what])
        cost += price * same * (same + 1) // 2
    if others:
        cost += sum(price for what, price in _NEXT_TO.items() if one[what] and one[what] == others[-1][what])
    return cost


def varied(
    stream: Iterable[Any], *, count: int, build: Callable[[Any], dict[str, Any] | None], tries: int, beside: Iterable[dict[str, Any]] = ()
) -> list[dict[str, Any]]:
    """``count`` sentences out of ``stream``, as ``build`` makes them; one it cannot make is left out."""

    source = islice(iter(stream), tries)
    window = list(islice(source, WINDOW))
    chosen, out = list(beside), []
    while window and len(out) < count:
        forms = [form(item) for item in window]
        # the first of the cheapest: the bank's own order
        at = min(range(len(window)), key=lambda i: (likeness(forms[i], chosen), i))
        item = window.pop(at)
        window.extend(islice(source, 1))
        if (built := build(item)) is None:
            continue
        chosen.append(forms[at])
        out.append(built)
    return out


__all__ = ["WINDOW", "form", "likeness", "varied"]
