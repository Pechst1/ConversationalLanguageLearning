#!/usr/bin/env python3
"""Write the example sentences of the word cards: ``app/data/lexical/fr_examples.json``.

One short sentence per word of the base list up to B2, for exactly the meaning on the card, in French
(the word in *asterisks*), German and English. Words that have one are left alone, so a second run
only fills what is missing. Every sentence is checked by rule and read once more by the model; what
that reading objects to is thrown away and written again on the next run.

    OPENAI_API_KEY=… python3 scripts/word_examples.py            # fill the gaps
    python3 scripts/word_examples.py --check                     # rules only, no network
"""
from __future__ import annotations

import json
import os
import re
import sys
import urllib.request
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "app/data/lexical/fr_examples.json"
LEXICON = ROOT / "app/data/lexical/fr_core_lexicon.json"
MODEL = os.environ.get("OPENAI_MODEL", "gpt-6-luna")
WORDS = {"A1": "4 to 7", "A2": "5 to 8", "B1": "6 to 11", "B2": "7 to 13"}
LONGEST = 16

WRITE = (
    "You write the example sentence on the back of a French vocabulary card. For every word: one natural sentence somebody in "
    "France would really say or write today, vivid and concrete, dry humour welcome, never a definition. Use exactly the meaning "
    "given. Every other word must be easier than the card's word or very common. Inflect the word when natural. Mark the word as it "
    "stands in the sentence with asterisks: «Il a *raté* son bus.» For a verb mark only the verb form itself. Speak of 'je' or 'tu' "
    "only in forms that do not show a gender. No names except Gus, Marin, Lila, Margaux, Romy (rarely). No quotation marks around "
    "the sentence. French typography: ’ as apostrophe, a space before ? ! : ;. Then the sentence in German (informal, natural) and in "
    'English. Answer JSON: {"items":[{"w":word,"fr":...,"de":...,"en":...}]} in the order given.'
)
READ = (
    "You are a strict native French proof-reader who also speaks German and English. Each line is a vocabulary card: number | word = "
    "meaning | French sentence with the word in asterisks | German | English. Flag a line only for a real fault: wrong French, a "
    "sentence nobody would say, the word used in another meaning than the one given, the marked word not being the card's word, a "
    "translation that is wrong or ungrammatical, a vulgar or offensive sentence, a form that reveals the gender of 'je' or 'tu'. Do "
    'not flag taste. Answer JSON {"bad":[{"n":number,"why":"max 12 words"}]}, an empty list if all are fine.'
)


def ask(system: str, user: str) -> dict[str, Any]:
    body = {"model": MODEL, "response_format": {"type": "json_object"}, "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}]}
    request = urllib.request.Request(  # noqa: S310 - a fixed https address
        "https://api.openai.com/v1/chat/completions",
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {os.environ['OPENAI_API_KEY']}"},
    )
    with urllib.request.urlopen(request, timeout=180) as answer:  # noqa: S310
        return json.loads(json.load(answer)["choices"][0]["message"]["content"])


def tidy(fr: str, de: str, en: str) -> list[str]:
    def bare(text: str) -> str:
        text = text.strip()
        for a, b in (("«", "»"), ("„", "“"), ("“", "”"), ('"', '"')):
            if text.startswith(a) and text.endswith(b) and text[1:-1].count(a) == 0:
                text = text[1:-1].strip()
        return text.replace("'", "’")

    # the space before a mark is French only
    return [bare(fr), *(re.sub(r"\s+([?!:;.,])", r"\1", bare(text)) for text in (de, en))]


def fault(sentence: list[str]) -> str | None:
    fr, de, en = sentence
    if len(re.findall(r"\*[^*]+\*", fr)) != 1:
        return "the word is not marked once"
    if not de or not en or "*" in de + en:
        return "no clean translation"
    if len(fr.split()) > LONGEST:
        return "too long for a card"
    if re.search(r"[^\s][?!:;]", fr) or "'" in fr:
        return "typography"
    return None


def each(run: Callable[[list], list], items: list, size: int) -> list:
    batches = [items[i : i + size] for i in range(0, len(items), size)]
    with ThreadPoolExecutor(24) as pool:
        return [x for got in pool.map(run, batches) for x in got]


def main() -> int:
    lemmas = json.loads(LEXICON.read_text(encoding="utf-8"))["lemmas"]
    wanted = {w: e for w, e in lemmas.items() if e["band"] in WORDS and not e["numeral"]}
    have: dict[str, list[str]] = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    bad = {w: why for w, s in have.items() if (why := fault(s)) or w not in wanted}
    print(f"{len(have)} of {len(wanted)} words have a sentence, {len(bad)} faulty {bad if bad else ''}")
    if "--check" in sys.argv:
        return 1 if bad else 0

    def write(batch: list[str]) -> list[tuple[str, list[str]]]:
        band = wanted[batch[0]]["band"]
        lines = "\n".join(f"{w} ({wanted[w]['pos']}): {wanted[w]['gloss']['de']} / {wanted[w]['gloss']['en']}" for w in batch)
        items = ask(WRITE, f"Level {band}, {WORDS[band]} words a sentence.\n{lines}")["items"]
        got = {x["w"]: tidy(x["fr"], x["de"], x["en"]) for x in items if x.get("w") in batch and x.get("fr") and x.get("de") and x.get("en")}
        return [(w, s) for w, s in got.items() if not fault(s)]

    def read(batch: list[tuple[str, list[str]]]) -> list[tuple[str, list[str]]]:
        lines = "\n".join(f"{i} | {w} = {wanted[w]['gloss']['de']} / {wanted[w]['gloss']['en']} | {' | '.join(s)}" for i, (w, s) in enumerate(batch))
        out = {x.get("n"): x.get("why") for x in ask(READ, lines)["bad"]}
        for i, why in out.items():
            print("  again:", batch[i][0], "–", why)
        return [pair for i, pair in enumerate(batch) if i not in out]

    missing = sorted((w for w in wanted if w not in have or w in bad), key=lambda w: wanted[w]["band"])
    fresh = [pair for band in WORDS for pair in each(write, [w for w in missing if wanted[w]["band"] == band], 25)]
    have = {**{w: s for w, s in have.items() if w not in bad}, **dict(each(read, fresh, 40))}
    save(have)
    print(f"now {len(have)} of {len(wanted)}")
    return 0


def save(have: dict[str, list[str]]) -> None:
    rows = ",\n".join(f"{json.dumps(w, ensure_ascii=False)}: {json.dumps(have[w], ensure_ascii=False)}" for w in sorted(have))
    OUT.write_text("{\n" + rows + "\n}\n", encoding="utf-8")


if __name__ == "__main__":
    sys.exit(main())
