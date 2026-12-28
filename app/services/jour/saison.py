"""«Le jour» — the season's episodes, as the phone fetches them.

The scripts are written in ``web-frontend/components/jour/script`` and put here by
``web-frontend/scripts/jour-saison.mjs``; their voices by ``scripts/art/jour_voices.py``. A new week needs no
new version of the app: the phone reads the list, fetches the next episodes and their voices, and keeps them.
"""
from __future__ import annotations

import json
from functools import cache, lru_cache
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2] / "data" / "jour"
VERSIONS = ("A2", "B1")
#: The first week comes with the app: its rounds and its voices are numbered on from here (``voix`` in the scripts).
BROUGHT = {"A2": 0, "B1": 20, "A1": 40}
FIRST_WEEK = 5


@lru_cache(maxsize=1)
def season() -> dict[str, Any]:
    """The list of episodes: titles, last lines, and for those that are fetched which text and which voices."""

    return json.loads((ROOT / "saison" / "index.json").read_text(encoding="utf-8"))


def episode(n: int) -> dict[str, Any] | None:
    return next((entry for entry in season()["episodes"] if entry["n"] == n), None)


def place(number: int) -> tuple[int, str] | None:
    """Which episode a round belongs to, and in which text; ``None``: a journey, or a day without an episode.

    A round carries the number of its text (``voix ?? n``), because the versions of an episode have other words.
    """

    for version, before in BROUGHT.items():
        if 0 < number - before <= FIRST_WEEK:
            return number - before, version
    return next(
        ((entry["n"], version) for entry in season()["episodes"] for version in VERSIONS if entry.get(version, {}).get("voix") == number), None
    )


@cache
def lesson(number: int) -> dict[str, Any] | None:
    """The sentences an episode practises its rule on, where it has its own (``Lecon`` in ``types.ts``)."""

    at = place(number)
    path = script(*at) if at else None
    if path is None:
        return None
    return (json.loads(path.read_text(encoding="utf-8"))["day"]["learn"]).get("lecon")


def script(n: int, version: str) -> Path | None:
    entry = episode(n)
    return ROOT / "saison" / f"{n:02}-{version}.json" if entry and version in VERSIONS and entry.get(version) else None


def voices(pack: int) -> Path | None:
    known = {entry[version]["voix"] for entry in season()["episodes"] for version in VERSIONS if entry.get(version)}
    path = ROOT / "voix" / f"{pack}.mp3"
    return path if pack in known and path.is_file() else None


__all__ = ["VERSIONS", "episode", "lesson", "place", "script", "season", "voices"]
