"""Writes the list of the lines the games of «Le jour» say, for the server.

The server buys the voice of a line the app itself wrote once for everybody
(:mod:`app.services.spoken_words`). The lines of the games are written in the phone's part of the
repository, which the server does not have; this list is how it knows them. A line that is missing here
is heard all the same, it is only bought again for everybody.

    python3 scripts/spoken_lines.py            # writes app/data/spoken_lines.json
    python3 scripts/spoken_lines.py --check    # fails when the file is out of date
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GAMES = ROOT / "web-frontend/components/jour/salle"
OUT = ROOT / "app/data/spoken_lines.json"


def every_way(line: str) -> list[str]:
    """``{a|b}`` stands for more than one good way to say it (``ouvrir`` in ``repliques.ts``)."""

    choice = re.search(r"\{([^{}]*)\}", line)
    if choice is None:
        return [line]
    return [said for way in choice[1].split("|") for said in every_way(line[: choice.start()] + way + line[choice.end():])]


def lines() -> list[str]:
    orders = json.loads((GAMES / "bons.json").read_text(encoding="utf-8"))
    parts = json.loads((GAMES / "pieces.json").read_text(encoding="utf-8"))
    said = [variant["fr"] for family in orders for variant in family["v"]]
    said += [way for part in parts for line in part["l"] for way in every_way(line["fr"])]
    return sorted(set(said))


def main() -> int:
    text = json.dumps(lines(), ensure_ascii=False, indent=0) + "\n"
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != text:
            print("Out of date: app/data/spoken_lines.json. Run python3 scripts/spoken_lines.py.")
            return 1
        return 0
    OUT.write_text(text, encoding="utf-8")
    print(f"{len(lines())} lines")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
