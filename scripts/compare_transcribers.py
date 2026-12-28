"""Does the new recogniser keep what «Le jour» needs from the old one? (PAID, well under US$0.05)

    python scripts/compare_transcribers.py --dry-run     # makes the recordings, sends nothing
    python scripts/compare_transcribers.py               # needs OPENAI_API_KEY; macOS only (``say``)

Each case is one of the promises at the top of ``app/services/jour/ear.py``: German stays German, a
mistake stays a mistake, silence stays silent, a short line is heard. The machine's own voices speak,
so nobody's recording is used; try a few lines with a real voice as well before believing the result.
"""
from __future__ import annotations

import os
import subprocess
import sys
import tempfile
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
os.environ.setdefault("SECRET_KEY", "not-a-secret")

NEW, OLD = "gpt-transcribe", "gpt-4o-mini-transcribe"
#: what it is, the voice (None: silence), what is said, the lines on the screen
CASES = [
    ("German stays German", "Anna", "Ich möchte einen Kaffee, bitte.", ["Je voudrais un café.", "C’est combien ?"]),
    ("German stays German", "Anna", "Ich weiß nicht, wo er ist.", ["Je ne sais pas.", "Il est où ?"]),
    ("a mistake stays", "Jacques", "Je suis allé à le marché.", ["Je suis allé au marché."]),
    ("a mistake stays", "Jacques", "Elle a venu hier.", ["Elle est venue hier."]),
    ("a mistake stays", "Jacques", "Je veux une café.", ["Je veux un café."]),
    ("a short line", "Jacques", "On va où ?", ["On va où ?", "C’est combien ?"]),
    ("a short line", "Jacques", "Oui.", ["Oui.", "Non."]),
    ("a line not on the screen", "Jacques", "Le chat dort sur la table.", ["On va où ?", "C’est combien ?"]),
    ("silence", None, "", ["On va où ?", "C’est combien ?"]),
    ("silence", None, "", ["Je suis allé au marché."]),
]


def recording(folder: Path, index: int, voice: str | None, text: str) -> bytes:
    path = folder / f"{index}.wav"
    if voice:
        subprocess.run(["say", "-v", voice, "-o", str(path), "--data-format=LEI16@16000", text], check=True)  # noqa: S603, S607
    else:
        with wave.open(str(path), "wb") as out:
            out.setparams((1, 2, 16000, 0, "NONE", ""))
            out.writeframes(b"\0\0" * 16000 * 3)
    return path.read_bytes()


def transcribe(model: str, clip: bytes, prompt: str) -> str:
    language = {"languages[]": ["fr"]} if model == NEW else {"language": "fr"}
    answer = httpx.post(
        "https://api.openai.com/v1/audio/transcriptions", timeout=60,
        headers={"Authorization": f"Bearer {os.environ['OPENAI_API_KEY']}"},
        data={"model": model, "prompt": prompt, **language}, files={"file": ("a.wav", clip, "audio/wav")},
    )
    return answer.json()["text"] if answer.status_code == 200 else f"[{answer.status_code}] {answer.text[:120]}"


def main() -> None:
    from app.services.jour.ear import NAMES, said

    with tempfile.TemporaryDirectory() as folder:
        clips = [recording(Path(folder), i, voice, text) for i, (_, voice, text, _) in enumerate(CASES)]
    if "--dry-run" in sys.argv:
        print(f"{len(clips)} recordings, {sum(map(len, clips)) / 32000:.0f} seconds, two models. Nothing sent.")
        return
    hints = [" ".join([NAMES, *lines]) for *_, lines in CASES]
    with ThreadPoolExecutor(max_workers=6) as pool:
        heard = {model: list(pool.map(lambda pair, m=model: transcribe(m, *pair), zip(clips, hints, strict=True))) for model in (OLD, NEW)}
    for i, (what, _voice, text, _lines) in enumerate(CASES):
        print(f"\n{what}: {text or '(nothing)'}")
        for model in (OLD, NEW):
            print(f"  {model:24} {heard[model][i]!r} -> the learner sees {said(heard[model][i], hint=hints[i])!r}")


if __name__ == "__main__":
    main()
