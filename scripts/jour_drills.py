"""Writes the drills «Le jour» can do without the server.

The daily session asks the server for the learner's own words and rules. On the private page, or
with no connection, it falls back to the story day's own: these sentences, taken from the same
item bank through the same builder (:func:`app.services.jour.items.rule_item`).

    python3 scripts/jour_drills.py            # writes web-frontend/components/jour/script/drills.json
    python3 scripts/jour_drills.py --check    # fails when the file is out of date
"""
from __future__ import annotations

import csv
import json
import os
import random
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
os.environ.setdefault("SECRET_KEY", "drills")
os.environ.setdefault("DATABASE_URL", "sqlite://")

SCRIPT = ROOT / "web-frontend/components/jour/script"
OUT = SCRIPT / "drills.json"
CATALOGUE = ROOT / "app/data/grammar_catalog/french_core_grammar_v2.tsv"
PER_RULE = 14
#: The stories behind the doors of the house (``app/services/jour/maison.py``).
DOORS = ("gus", "marin")


def rules() -> list[str]:
    """Every rule a day the app brings along names, in the order of the days, the first version of the story before the second, then what is behind the doors, then the first words."""

    named: list[str] = []
    days = sorted([*SCRIPT.glob("day[1-5].ts"), *SCRIPT.glob("day[1-5]b.ts")], key=lambda day: (day.stem.endswith("b"), day.stem))
    for day in [*days, *(SCRIPT / f"{door}.ts" for door in DOORS), *sorted(SCRIPT.glob("day[1-5]a.ts"))]:
        for found in re.findall(r"learn: \{\s*rules: \[([^\]]*)\]", day.read_text(encoding="utf-8")):
            named += re.findall(r"'([^']+)'", found)
    return list(dict.fromkeys(named))


def titles(unit: str) -> dict[str, str]:
    with CATALOGUE.open(encoding="utf-8") as file:
        row = next(row for row in csv.DictReader(file, delimiter="\t") if row["external_id"] == unit)
    return {lang: row[f"name_{lang}"].replace("'", "’") for lang in ("de", "en")}


def drills(unit: str) -> dict[str, object]:
    from app.services import item_bank
    from app.services.jour.items import akin, rule_item
    from app.services.jour.practice import rule_note

    items: list[dict[str, object]] = []
    spare: list[dict[str, object]] = []
    for bare in item_bank.default_bank().sample(unit, random.Random(f"jour:{unit}"), detector=item_bank.unit_detector(unit)):  # noqa: S311 - a fixed choice, not a secret
        de = rule_item(bare, concept_id=0, native="de")
        en = rule_item(bare, concept_id=0, native="en")
        if de is None or en is None:
            continue
        keep = {key: de[key] for key in ("id", "a", "w", "b", "fr", "traps", "spare", "wrong", "fill", "accept", "strict", "verb")}
        item = {**keep, "de": de["tr"], "en": en["tr"]}
        (spare if akin(item, items) else items).append(item)
        if len(items) == PER_RULE or len(spare) > 400:
            break
    items += spare[: PER_RULE - len(items)]
    return {"title": titles(unit), "card": {lang: rule_note(unit, lang) for lang in ("de", "en")}, "items": items}


def main() -> int:
    text = json.dumps({unit: drills(unit) for unit in rules()}, ensure_ascii=False, separators=(",", ":")) + "\n"
    if "--check" in sys.argv:
        return 0 if OUT.exists() and OUT.read_text(encoding="utf-8") == text else 1
    OUT.write_text(text, encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)}: {len(text) // 1024} KB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
