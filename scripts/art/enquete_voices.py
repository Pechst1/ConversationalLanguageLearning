"""The voices of «Pourquoi Odile est partie»: records every spoken line that has no clip yet.

    python scripts/art/enquete_voices.py                       # what is missing
    python scripts/art/enquete_voices.py lila-7383c6ad ...     # these clips again

Every take is transcribed and compared with its line; a take that swallows words is recorded again and the
best of four is kept.

The lines and the clip names come from ``story.js`` itself (``spokenLines``/``clipId``), so a line that is
edited is simply a new clip, and one that is gone is dropped. All clips of a day are one file,
``audio/day-<n>.mp3``; ``audio/voices.json`` says where each clip starts: ``{id: [day, first byte, length]}``.
Voices and how they speak are the app's own (``app.services.cast_voices``); Odile, Camille and Bastien have no
pinned voice there, so theirs are set here.
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from difflib import SequenceMatcher
from pathlib import Path

import httpx

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO))
from app.services import cast_voices as cv  # noqa: E402

ROOT = REPO / "web-frontend/public/enquete"
OUT = ROOT / "audio"
KEY = os.environ.get("OPENAI_API_KEY", "")
WHO = {"margaux": "margaux_barman", "marchand": "landlord_marchand", "lila": "lila_bonnet",
       "gus": "augustin_de_roncourt", "marin": "marin_leveque"}
OWN = {
    "camille": ("ash", "Personnage : Camille, trente ans, urbaniste. Voix posée, précise, un peu fatiguée ; "
                       "sèche mais jamais méprisante. Il vouvoie."),
    "bastien": ("verse", "Personnage : Bastien, quarante ans, acheteur d'immeubles. Voix lisse, aimable, pressée ; "
                         "un sourire qui ne veut rien dire."),
    "odile": ("coral", "Personnage : Odile, soixante-quinze ans, qui lit à voix basse ce qu'elle vient d'écrire. Voix "
                       "âgée, fine, un peu tremblante, tendre et malicieuse. Elle parle lentement, elle hésite "
                       "parfois avant un mot, avec de vraies pauses entre les phrases."),
}


def spec(who: str) -> tuple[str, str]:
    if who in OWN:
        voice, persona = OWN[who]
        return voice, "\n".join((cv._ACCENT_PARIS, persona, cv._PACE_TEXT["a2"]))
    return cv.voice_for_character(WHO[who]), cv.speech_instructions(WHO[who], "A2")


def post(path: str, **kwargs) -> httpx.Response | None:
    for _ in range(4):
        r = httpx.post(f"https://api.openai.com/v1/audio/{path}", timeout=90,
                       headers={"Authorization": f"Bearer {KEY}"}, **kwargs)
        if r.status_code == 200:
            return r
    print("FAILED", path, r.status_code, r.text[:160], flush=True)
    return None


def spoken(text: str) -> str:
    """«M.» is a letter in this story. Read as «Monsieur» it would give the secret away."""
    return re.sub(r"\bM\.(?= [a-zà-ÿ])", "Emme", text)


def plain(text: str) -> str:
    text = re.sub(r"\b(monsieur|emme)\b", lambda m: {"emme": "m"}.get(m[0], m[0]), text.lower())
    flat = unicodedata.normalize("NFD", text)
    return " ".join(re.findall("[a-z0-9]+", "".join(c for c in flat if not unicodedata.combining(c))))


def likeness(line: str, clip: bytes) -> float:
    r = post("transcriptions", data={"model": "gpt-4o-mini-transcribe", "language": "fr"},
             files={"file": ("take.mp3", clip, "audio/mpeg")})
    return SequenceMatcher(None, plain(line), plain(r.json()["text"])).ratio() if r else 0.0


def record(line: dict) -> bytes | None:
    voice, how = spec(line["who"])
    best: tuple[float, bytes | None] = (-1.0, None)
    for _ in range(4):
        r = post("speech", json={"model": cv.STEERABLE_SPEECH_MODEL, "voice": voice, "input": spoken(line["fr"]),
                                 "instructions": how})
        if not r:
            continue
        clip = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "-", "-ac", "1", "-ar", "24000", "-b:a", "40k",  # noqa: S603, S607
                               "-f", "mp3", "-"], input=r.content, check=True, capture_output=True).stdout
        best = max(best, (likeness(line["fr"], clip), clip), key=lambda take: take[0])
        if best[0] > 0.97:
            break
    print(f"{best[0]:.2f}  {line['id']}  {line['fr'][:70]}", flush=True)
    return best[1]


def recorded() -> dict[str, bytes]:
    index = OUT / "voices.json"
    if not index.exists():
        return {}
    where = json.loads(index.read_text())
    packs = {day: (OUT / f"day-{day}.mp3").read_bytes() for day in {w[0] for w in where.values()}}
    return {clip: packs[day][start:start + size] for clip, (day, start, size) in where.items()}


if __name__ == "__main__":
    js = ("import('./story.js').then(s => console.log(JSON.stringify("
          "s.spokenLines().map(l => ({...l, id: s.clipId(l.who, l.fr)})))))")
    lines = json.loads(subprocess.run(["node", "--no-warnings", "-e", js], cwd=ROOT, check=True,  # noqa: S603, S607
                                      capture_output=True, text=True).stdout)
    OUT.mkdir(parents=True, exist_ok=True)
    have = recorded()
    new = [line for line in lines if line["id"] not in have or line["id"] in sys.argv[1:]]
    with ThreadPoolExecutor(max_workers=12) as pool:
        for line, clip in zip(new, pool.map(record, new), strict=True):
            if clip:
                have[line["id"]] = clip
    where, packs = {}, {}
    for line in lines:
        if line["id"] in have:
            pack = packs.setdefault(line["day"], bytearray())
            where[line["id"]] = [line["day"], len(pack), len(have[line["id"]])]
            pack += have[line["id"]]
    for day, pack in packs.items():
        (OUT / f"day-{day}.mp3").write_bytes(pack)
    (OUT / "voices.json").write_text(json.dumps(where, indent=0) + "\n")
    print(f"{len(new)} recorded, {len(where)} of {len(lines)} lines have a voice")
