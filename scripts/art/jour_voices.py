"""The voices of «Le jour» (web-frontend/components/jour): records every spoken line that has no clip yet.

    python scripts/art/jour_voices.py                       # what is missing
    python scripts/art/jour_voices.py lila-7383c6ad ...     # these clips again

Every take is transcribed and compared with its line; a take that swallows words is recorded again and the
best of four is kept. Silence at both ends is cut, so the scene keeps its pace.

The lines, the clip names and the face a line is said with come from the script itself
(``web-frontend/scripts/jour-lines.mjs``), so an edited line is simply a new clip, and one that is gone is dropped.
All clips of a day are one file, ``day-<n>.mp3``; ``voices.json`` says where each clip starts and how open the
mouth is, ten times a second: ``{id: [day, first byte, length, "0132…"]}``. The files of the episodes the phone
fetches (from 200 on, ``script/index.ts``) lie with the server, ``app/data/jour/voix``.
Voices and how they speak are the app's own (``app.services.cast_voices``), so a recorded line and a live one
sound the same; Odile only ever reads out what she wrote, so her voice is set here.
"""

from __future__ import annotations

import json
import os
import re
import struct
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

ROOT = REPO / "web-frontend"
OUT = ROOT / "public/jour/audio"
#: From here on a file is fetched, not brought along.
FETCHED = 200
SERVED = REPO / "app/data/jour/voix"
KEY = os.environ.get("OPENAI_API_KEY", "")
WHO = {"margaux": "margaux_barman", "marchand": "landlord_marchand", "lila": "lila_bonnet",
       "gus": "augustin_de_roncourt", "marin": "marin_leveque", "camille": "camille_marchand",
       "romy": "romy_tremblay", "lucien": "lucien_aubry"}
#: The recorded lines were all made with this model. It ends on 6 January 2027; who speaks
#: the lines written after that is decided with the new cast of voices.
RECORDED_WITH = "gpt-4o-mini-tts"
OWN = {
    "toi": (cv.LEARNER_VOICE, "Une personne qui parle bien français, avec naturel. Voix chaleureuse, simple, nette, ni très "
                     "grave ni très aiguë. Une seule phrase, dite à quelqu'un, comme dans une vraie conversation."),
    "odile": ("marin", "Personnage : Odile, soixante-dix-huit ans, qui lit à voix basse ce qu'elle vient d'écrire. Voix "
                       "âgée, fine, un peu tremblante, tendre et malicieuse. Elle parle lentement, elle hésite "
                       "parfois avant un mot, avec de vraies pauses entre les phrases."),
}
FACES = {
    "joie": "Ton joyeux, on entend le sourire.", "malice": "Ton malicieux, amusé.", "fier": "Ton très fier.",
    "surprise": "Ton surpris.", "panique": "Ton paniqué, rapide, presque un cri.", "emu": "Ton ému, plus doux.",
    "amour": "Ton tendre, timide.", "fatigue": "Ton las, avec un petit soupir.",
    "fache": "Ton fâché : plus sec, plus bas, sans crier.",
}
TRIM = "silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.04"
CUT = f"{TRIM},areverse,{TRIM.replace('0.04', '0.14')},areverse"


def spec(who: str, band: str) -> tuple[str, str]:
    if who in OWN:
        voice, persona = OWN[who]
        return voice, "\n".join((cv._ACCENT_PARIS, persona, cv._PACE_TEXT[band.lower()]))
    return cv.voice_for_character(WHO[who]), cv.speech_instructions(WHO[who], band)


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
    voice, how = spec(line["who"], line["band"])
    alone = "" if " " in line["fr"] else "Un seul mot, dit nettement, voyelles bien ouvertes, comme dans un dictionnaire parlé."
    how = "\n".join(filter(None, (how, FACES.get(line["face"]), alone)))
    best: tuple[float, bytes | None] = (-1.0, None)
    for _ in range(4):
        r = post("speech", json={"model": RECORDED_WITH, "voice": voice, "input": spoken(line["fr"]),
                                 "instructions": how})
        if not r:
            continue
        clip = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "-", "-af", CUT, "-ac", "1", "-ar", "24000", "-b:a", "40k",  # noqa: S603, S607
                               "-f", "mp3", "-"], input=r.content, check=True, capture_output=True).stdout
        best = max(best, (likeness(line["fr"], clip), clip), key=lambda take: take[0])
        if best[0] > 0.97:
            break
    print(f"{best[0]:.2f}  {line['id']}  {line['fr'][:70]}", flush=True)
    return best[1]


def mouth(clip: bytes) -> str:
    """How loud the voice is, ten times a second, from 0 (closed) to 3 (wide open)."""
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "-", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"],  # noqa: S603, S607
                         input=clip, check=True, capture_output=True).stdout
    beats = [struct.unpack(f"<{len(part) // 2}h", part[:len(part) // 2 * 2])
             for part in (pcm[i:i + 1600] for i in range(0, len(pcm), 1600))]
    loud = [(sum(x * x for x in beat) / max(1, len(beat))) ** 0.5 for beat in beats]
    top = sorted(loud)[int(len(loud) * 0.92)] if loud else 1
    return "".join(str(sum(level > top * step for step in (0.12, 0.42, 0.74))) for level in loud)


def file(day: int) -> Path:
    return SERVED / f"{day}.mp3" if day >= FETCHED else OUT / f"day-{day}.mp3"


def recorded() -> tuple[dict[str, bytes], dict[str, str]]:
    """What is there already: the clips, and how the mouth moves with them."""
    where = {}
    for index in (OUT / "voices.json", SERVED / "voices.json"):
        where |= json.loads(index.read_text()) if index.exists() else {}
    packs = {day: file(day).read_bytes() for day in {w[0] for w in where.values()}}
    return {clip: packs[day][start:start + size] for clip, (day, start, size, _) in where.items()}, {clip: w[3] for clip, w in where.items()}


if __name__ == "__main__":
    lines = json.loads(subprocess.run(["node", "scripts/jour-lines.mjs"], cwd=ROOT, check=True,  # noqa: S607
                                      capture_output=True, text=True).stdout)
    OUT.mkdir(parents=True, exist_ok=True)
    SERVED.mkdir(parents=True, exist_ok=True)
    have, mouths = recorded()
    new = [line for line in lines if line["id"] not in have or line["id"] in sys.argv[1:]]
    with ThreadPoolExecutor(max_workers=12) as pool:
        for line, clip in zip(new, pool.map(record, new), strict=True):
            if clip:
                have[line["id"]] = clip
        fresh = [line["id"] for line in lines if line["id"] in have and (line in new or line["id"] not in mouths)]
        mouths |= dict(zip(fresh, pool.map(mouth, [have[clip] for clip in fresh]), strict=True))
    where, packs = {}, {}
    for line in lines:
        if line["id"] in have:
            pack = packs.setdefault(line["day"], bytearray())
            where[line["id"]] = [line["day"], len(pack), len(have[line["id"]]), mouths[line["id"]]]
            pack += have[line["id"]]
    for day, pack in packs.items():
        file(day).write_bytes(pack)
    for folder, mine in ((OUT, {c: w for c, w in where.items() if w[0] < FETCHED}), (SERVED, {c: w for c, w in where.items() if w[0] >= FETCHED})):
        (folder / "voices.json").write_text(json.dumps(mine, indent=0) + "\n")
    print(f"{len(new)} recorded, {len(where)} of {len(lines)} lines have a voice")
