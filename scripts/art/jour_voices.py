"""The voices of «Le jour» (web-frontend/components/jour): records every spoken line that has no clip yet.

    python scripts/art/jour_voices.py                       # what is missing
    python scripts/art/jour_voices.py lila-7383c6ad ...     # these clips again
    python scripts/art/jour_voices.py --into DIR --day 1    # one day anew, apart from the app's own files
    ... --credits 1000                                      # stop there (ElevenLabs credits)
    ... --figures                                           # the characters only; the learner's lines stay as they are
    ... --lui                                               # also the learner's lines in a man's voice (726 lines)
    ... --days 211 311 --keep DIR           # only what these days need; every clip is written down in DIR at once
    ... --scenes                            # only what is said in the scenes that move (components/jour/mouvement)

With --into (DIR/clips) or --keep (DIR) every clip is written down at once, so a run that was stopped goes on where it was.

Needs ELEVENLABS_API_KEY (the voices), OPENAI_API_KEY (the check) and ffmpeg (or FFMPEG=/path/to/it).
Every take is transcribed and compared with its line; a take that swallows words is recorded again and the
best of three is kept. Silence at both ends is cut, so the scene keeps its pace.

The lines, the clip names and the face a line is said with come from the script itself
(``web-frontend/scripts/jour-lines.mjs``), so an edited line is simply a new clip, and one that is gone is dropped.
All clips of a day are one file, ``day-<n>.mp3``; ``voices.json`` says where each clip starts and how open the
mouth is, ten times a second: ``{id: [day, first byte, length, "0132…"]}``. The files of the episodes the phone
fetches (from 200 on, ``script/index.ts``) lie with the server, ``app/data/jour/voix``.
Voices and how they speak are the app's own (``app.services.cast_voices``), so a recorded line and a live one
sound the same; a recorded line also has the feeling of the face it is said with. Odile only ever reads out
what she wrote, so her voice is set here.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import struct
import subprocess
import sys
import threading
import time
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
       "romy": "romy_tremblay", "lucien": "lucien_aubry", "roux": "bastien_roux"}
FFMPEG = os.environ.get("FFMPEG", "ffmpeg")
#: Odile, soixante-dix-huit ans, a voice designed for her («Old rebel», the owner's choice).
ODILE = ("ShahqWzPMu7AreyEcqrH", "[bossy]")
#: The feeling of a face, after the person's own manner. The others need none.
FACES = {"joie": "happy", "fier": "proud", "surprise": "surprised", "panique": "panicked", "emu": "moved",
         "amour": "tender", "fatigue": "weary", "fache": "cross"}
#: Two of the voices are quieter than the rest: so many decibels louder.
LOUDER = {"lila": 3, "toi": 4.5, "lui": -2.5}
#: The learner in a man's voice (Paul), for whoever is addressed as one; «toi» is the other.
LUI = "RAFNgKBJ8SavtpwF6uUV"
#: ElevenLabs answers this many calls at once on the plan we have.
AT_ONCE = 3
TAKES = 3
TRIM = "silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.04"
CUT = f"{TRIM},areverse,{TRIM.replace('0.04', '0.14')},areverse"


class Purse:
    """What the takes cost, as ElevenLabs says with each one. Nothing is asked for beyond the limit."""

    def __init__(self, limit: float) -> None:
        self.limit, self.spent, self.held, self.lock = limit, 0.0, 0.0, threading.Lock()

    def hold(self, chars: int) -> float:
        """0.2 credits a character were measured; a quarter more is held until the bill is there."""
        cost = chars * 0.25 + 1
        with self.lock:
            if self.spent + self.held + cost > self.limit:
                return 0.0
            self.held += cost
            return cost

    def pay(self, held: float, cost: float) -> None:
        with self.lock:
            self.held -= held
            self.spent += cost


PURSE = Purse(float("inf"))
#: Where each clip is kept until the days are put together, if anywhere.
CLIPS: Path | None = None


def spec(line: dict) -> tuple[str, str]:
    """Whose voice, and the cues before the line."""
    who = line["who"]
    if who == "odile":
        voice, cues = ODILE
    elif who == "lui":
        voice, cues = LUI, ""
    else:
        said = cv.speech_spec(WHO.get(who, f"voice:{cv.LEARNER_VOICE}"), line["band"], model=cv.LIVE_SPEECH_MODEL)
        voice, cues = said.voice, said.instructions or ""
    feeling = FACES.get(line["face"])
    if feeling:
        cues = f"{cues[:-1]}, {feeling}]" if cues else f"[{feeling}]"
    return voice, cues


def clip_id(who: str, fr: str) -> str:
    """As ``clipId`` in components/jour/voice.ts."""
    h = 2166136261
    for ch in f"{who}|{fr}":
        h = (h ^ ord(ch)) * 16777619 & 0xFFFFFFFF
    return f"{who}-{h:08x}"


def post(url: str, headers: dict[str, str], **kwargs) -> httpx.Response | None:
    status: object = None
    for wait in (1, 3, 8, 0):
        try:
            r = httpx.post(url, timeout=90, headers=headers, **kwargs)
        except httpx.HTTPError as error:
            status = type(error).__name__
        else:
            if r.status_code == 200:
                return r
            status = r.status_code
        time.sleep(wait)
    # Only the status: an answer or an exception may repeat what was sent with it.
    print("FAILED", url.split("/v1/")[1].split("/")[0], status, flush=True)
    return None


def take(line: dict) -> bytes | None:
    """One take as ElevenLabs sends it, or None: refused, or the purse is empty."""
    voice, cues = spec(line)
    text = f"{cues} {spoken(line['fr'])}".strip()
    held = PURSE.hold(len(text))
    if not held:
        return None
    r = post(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128",
             {"xi-api-key": os.environ["ELEVENLABS_API_KEY"]},
             json={"text": text, "model_id": cv.LIVE_SPEECH_MODEL, "language_code": "fr",
                   "voice_settings": {"stability": 0.4, "similarity_boost": 0.75}})
    PURSE.pay(held, float(r.headers.get("character-cost") or held) if r else 0.0)
    return r.content if r else None


def spoken(text: str) -> str:
    """«M.» is a letter in this story. Read as «Monsieur» it would give the secret away."""
    return re.sub(r"\bM\.(?! [A-ZÀ-Ý])", "Emme", text)


def plain(text: str) -> str:
    text = re.sub(r"\b(monsieur|emme)\b", lambda m: {"emme": "m"}.get(m[0], m[0]), text.lower())
    flat = unicodedata.normalize("NFD", text)
    # The bus has a number, and whoever writes down what they hear may spell it out.
    return " ".join(re.findall("[a-z0-9]+", "".join(c for c in flat if not unicodedata.combining(c)))).replace("quarante six", "46").replace("margot", "margaux")


def likeness(line: str, clip: bytes) -> tuple[float, str]:
    """How much of the line a listener without the text hears, and what they heard."""
    r = post("https://api.openai.com/v1/audio/transcriptions", {"Authorization": f"Bearer {KEY}"},
             data={"model": "gpt-4o-mini-transcribe", "language": "fr"}, files={"file": ("take.mp3", clip, "audio/mpeg")})
    heard = r.json()["text"] if r else ""
    return SequenceMatcher(None, plain(line), plain(heard)).ratio(), heard


def record(line: dict, before: bytes | None = None) -> bytes | None:
    """The best take. A clip asked for again (``before``) stays if no new one is clearer."""
    best: tuple[float, bytes | None, str] = (-1.0, None, "")
    if before:
        like, heard = likeness(line["fr"], before)
        best = (like, before, heard)
    takes = 0
    for _ in range(TAKES):
        raw = take(line)
        if not raw:
            break
        takes += 1
        clip = subprocess.run([FFMPEG, "-loglevel", "error", "-i", "-", "-af", f"{CUT},volume={LOUDER.get(line['who'], 0)}dB,alimiter=limit=0.97:level=false", "-ac", "1", "-ar", "24000", "-b:a", "40k",  # noqa: S603
                               "-f", "mp3", "-"], input=raw, check=True, capture_output=True).stdout
        like, heard = likeness(line["fr"], clip)
        best = max(best, (like, clip, heard), key=lambda t: t[0])
        if best[0] > (0.97 if before else 0.9):
            break
    if best[1] and CLIPS:
        (CLIPS / f"{line['id']}.mp3").write_bytes(best[1])
    print(f"{best[0]:.2f}  {takes}  {line['id']}  {line['fr']}" + (f"  → {best[2]}" if best[0] <= 0.97 else ""), flush=True)
    return best[1]


def mouth(clip: bytes) -> str:
    """How loud the voice is, ten times a second, from 0 (closed) to 3 (wide open)."""
    pcm = subprocess.run([FFMPEG, "-loglevel", "error", "-i", "-", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"],  # noqa: S603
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
    asked = argparse.ArgumentParser()
    asked.add_argument("clips", nargs="*")
    asked.add_argument("--into", type=Path)
    asked.add_argument("--day", type=int)
    asked.add_argument("--days", type=int, nargs="+")
    asked.add_argument("--keep", type=Path)
    asked.add_argument("--credits", type=float, default=1000)
    asked.add_argument("--takes", type=int, default=TAKES)
    asked.add_argument("--figures", action="store_true")
    asked.add_argument("--lui", action="store_true")
    asked.add_argument("--scenes", action="store_true")
    args = asked.parse_args()
    if args.day is not None and not args.into:
        asked.error("--day needs --into: the app's own files always hold every day")
    if args.into:
        OUT = args.into.resolve()
        SERVED = OUT / "serveur"
    PURSE, TAKES = Purse(args.credits), args.takes
    lines = json.loads(subprocess.run(["node", "scripts/jour-lines.mjs"], cwd=ROOT, check=True,  # noqa: S607
                                      capture_output=True, text=True).stdout)
    lines += [{**line, "who": "lui", "id": clip_id("lui", line["fr"])} for line in lines if line["who"] == "toi"]
    if args.day is not None:
        lines = [line for line in lines if line["day"] == args.day]
    OUT.mkdir(parents=True, exist_ok=True)
    SERVED.mkdir(parents=True, exist_ok=True)
    have, mouths = recorded()
    if args.into or args.keep:
        CLIPS = args.keep.resolve() if args.keep else OUT / "clips"
        CLIPS.mkdir(parents=True, exist_ok=True)
        have |= {clip.stem: clip.read_bytes() for clip in CLIPS.glob("*.mp3")}
    new = [line for line in lines if (line["id"] not in have or line["id"] in args.clips)
           and not (args.figures and line["who"] in ("toi", "lui")) and (args.lui or line["who"] != "lui")
           and (not args.days or line["day"] in args.days) and (not args.scenes or line.get("scene"))]
    with ThreadPoolExecutor(max_workers=AT_ONCE) as pool:
        for line, clip in zip(new, pool.map(record, new, [have.get(line["id"]) for line in new]), strict=True):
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
    print(f"{len(new)} asked for, {len(where)} of {len(lines)} lines have a voice, {PURSE.spent:.0f} credits")
