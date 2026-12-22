"""The pictures of «Pourquoi Odile est partie» (the five hand-written days, 2026-12-22).

    python scripts/art/enquete_art.py cast               # Camille, Odile, Bastien (no approved portrait yet)
    python scripts/art/enquete_art.py panels             # every panel that is not on disk
    python scripts/art/enquete_art.py panels d1-margaux  # redraw these panels

Same house style and the same approved cast references as ``atelier_art.py``; the difference is that
a panel here draws the *action* of the script, not the room it happens in. Lettering that the
learner must read (the page, the ticket, the envelope) is never drawn: the player sets it as type.

Needs OPENAI_API_KEY in the environment or `.env`. About US$0.05-0.08 a panel.
"""

from __future__ import annotations

import base64
import io
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import httpx
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from atelier_art import _ENV, CAST_STYLE, PALETTE_WORDS, REFERENCES, REPO  # noqa: E402

OUT = REPO / "web-frontend/public/enquete/img"
OWN_CAST = REPO / "docs/design-reference/cast-enquete"
PLACES = REPO / "web-frontend/public/assets/serial/locations"
MODEL = os.environ.get("OPENAI_IMAGE_MODEL") or _ENV.get("OPENAI_IMAGE_MODEL") or "gpt-image-2.5-flare"
KEY = os.environ.get("OPENAI_API_KEY") or _ENV.get("OPENAI_API_KEY") or ""
BASE = "https://api.openai.com/v1"

NEW_CAST = {
    "camille": (
        "Camille, a man of about thirty, an urban planner. A lean face with a long straight nose, level grey-green "
        "eyes with a direct gaze, dark straight eyebrows, short dark hair flattened and slightly damp from a bicycle "
        "helmet, a close-trimmed dark beard, light olive skin. Precise, dry, quietly decent. A dark ink-grey waxed "
        "jacket with raindrops on the shoulders over a plain white shirt, a pale bicycle helmet held under one arm."
    ),
    "odile": (
        "Odile, a small upright woman of seventy-four. Short white hair cut straight at the jaw, large dark eyes with "
        "deep laugh lines, a round chin, fair lined skin, a wide laughing mouth. She laughs at something outside the "
        "frame. A moss-green cardigan over a cream blouse, an old instant camera on a strap around her neck."
    ),
    "bastien": (
        "Bastien, a property buyer of forty. A smooth square face, small pale blue eyes, thin fair eyebrows, neatly "
        "side-parted sandy hair, a very even polite smile that does not reach his eyes, fair skin. A beautiful camel "
        "overcoat over a dark suit and a cobalt tie, a black fountain pen in one hand."
    ),
}

STYLE = (
    "One full-bleed panel of a French graphic novel, vertical format, in a flat screen-printed poster style, like a "
    "vintage travel poster: large flat colour shapes, faces modelled in three or four flat planes, hair as one "
    "sculpted mass, no outlines, slight print misregistration and paper grain. " + PALETTE_WORDS + ", and natural "
    "skin tones. {people}Cinematic framing. Keep heads and the important action in the upper two thirds; let the bottom quarter be "
    "simple and dark. No speech bubbles, no captions, no readable lettering anywhere: papers, labels and signs are "
    "blank or a few abstract strokes. No white border around the picture. Scene: "
)
WITH_CAST = (
    "The people are exactly the people in the reference images: same faces, hair, ages and clothes. They are caught "
    "in the middle of an action, never posing, never looking at the camera unless told. Nobody else is in the picture. "
)
NO_CAST = "There are no people in this picture, no passers-by, no figures, except a hand or a silhouette the scene names. "
SILENT = " The picture is quiet: one strong shape, a lot of calm space."

MARGAUX, MARCHAND, LILA, GUS, MARIN = (
    "margaux_barman", "landlord_marchand", "lila_bonnet", "augustin_de_roncourt", "marin_leveque")
BAR = "@le_mistral-counter"
ZINC = "a narrow Paris corner cafe with a pale zinc counter, ochre lamps, bottles, a long mirror"

#: name -> (references, scene). ``@x`` is a location plate.
PANELS: dict[str, tuple[list[str], str]] = {
    "cover": ([], "A narrow Paris corner building by the Canal Saint-Martin on a December night, seen from across the "
        "black water, light snow falling. The corner cafe on the ground floor is dark, a vertical vermilion neon sign "
        "glows without letters. On the first floor above it one single window is lit sunflower yellow, and in it the "
        "small dark silhouette of a person stands. Red and yellow reflections broken on the water, an iron footbridge. "
        "No people outside."),
    # ---- samedi
    "d1-affiche": ([GUS, MARIN], "Grey-blue winter dawn on the pavement outside the cafe. A sheet of white paper is "
        "taped to the inside of the glass door. Gus, in his navy suit and a scarf, jabs a finger at the sheet, "
        "outraged; Marin, behind him in the green sweater, holds a tray covered with a cloth and has stopped dead, "
        "reading over his shoulder, worried."),
    "d1-lila": ([LILA], "An old small Paris flat on the first floor, dusty morning light pouring through one tall "
        "window over a canal. Lila, in an ochre shirt with paint on her thumb, has jumped up from her easel and holds "
        "out an open worn black notebook towards the viewer with both hands, eyes wide, urgent. Behind her an old "
        "woman's green coat hangs on a hook."),
    "d1-carnet": ([], "Extreme close-up from above of a worn black notebook lying open on a wooden table in slanting "
        "morning light. In the spine between the two pages one page has been cut out: a narrow clean stub of paper "
        "remains. The remaining pages are blank cream paper. A small paper till receipt, blank, sticks out as a "
        "bookmark. A woman's freckled fingertip with a smear of ochre paint points at the cut edge."),
    "d1-margaux": ([MARGAUX, BAR], "Early morning in " + ZINC + ", chairs still upside down on the tables. Margaux "
        "alone behind the counter, seen from the customer's side, drying a wine glass with a cloth, one eyebrow up, "
        "looking straight at the viewer, guarded and dry. The blue dawn in the window."),
    "d1-margaux-touchee": ([MARGAUX, BAR], "Close, behind the zinc of the same cafe at dawn. Margaux has put the glass "
        "down; both her hands lie empty and flat on the counter and she looks down at a small blank till receipt lying "
        "between them. Her face has opened: tired, caught, almost tender."),
    "d1-ticket": ([], "Close-up of the wall behind a cafe till: an old brass till drawer, and pinned to the dark green "
        "wood above it an old instant photograph with a thick white border showing a laughing old woman with short "
        "white hair, and beside it, held by the same pin, a small yellowed bus ticket, blank. Warm lamp light, deep "
        "shadow." + SILENT),
    "d1-gus": ([GUS, MARGAUX], "The cafe door flies open and Gus strides in, coat flying, one arm raised like an actor "
        "making an entrance, snow behind him; Margaux behind the counter has already picked up her glass again and "
        "looks at him flatly."),
    # ---- dimanche
    "d2-arret": ([MARCHAND], "A Paris bus stop on a cold Sunday morning, bare plane trees, pale yellow sky. Monsieur "
        "Marchand in a long dark overcoat, green scarf and an old hat waits alone, very upright, holding a small flat "
        "folded paper bag, the size of two croissants, carefully in both hands as if it were fragile; no baguette. A "
        "modern green and white Paris city bus arrives far behind. Seen from a little way off, from behind a tree "
        "trunk that fills the left edge."),
    "d2-bus": ([MARCHAND], "Inside a half-empty Paris bus, winter sun. Monsieur Marchand in overcoat and green scarf "
        "sits by the window; outside only ordinary apartment buildings and bare trees, no monuments. On the empty seat beside him he has placed a small paper bakery bag, and his hand rests "
        "on it protectively. He looks up at the viewer over his round glasses, stern, bushy eyebrows raised."),
    "d2-cle": ([MARCHAND], "Close, in the bus seat by the window, winter light on his face. Monsieur Marchand looks "
        "down at his heavy ring of old keys and holds one of them apart between two fingers: a small shiny new brass "
        "key with a blank paper label on a string. His face is softened, sad, almost young."),
    "d2-descend": ([MARCHAND], "Low angle at pavement level beside a parked Paris city bus. In the foreground, large and "
        "sharp on the grey paving stones, lies a small shiny new brass key with a blank paper label on a string. "
        "Beyond it Monsieur Marchand walks away from us along the pavement, seen from behind, in a grey overcoat, "
        "green scarf and hat, very upright, offended, a small paper bag in his hand. No monuments."),
    "d2-banc": ([MARCHAND], "Seen from far behind: a lone old man in a dark overcoat and green scarf sits on the left "
        "half of a long green park bench facing a pale winter lake with bare trees and a small island. On the empty "
        "right half of the bench beside him lies one croissant on a paper napkin. A single duck. Huge pale sky." + SILENT),
    "d2-photo": ([MARCHAND, "+odile"], "A square instant photograph taken at arm's length, flash-lit colours: Odile, "
        "with short white hair and moss-green cardigan, and Monsieur Marchand squeezed together on a green park bench "
        "by a lake in spring, cheek to cheek, both laughing helplessly, a croissant in his raised hand. The picture "
        "fills the whole frame."),
    # ---- lundi
    "d3-plan": ([GUS, MARIN], "The corner booth of a cafe, red leather. Gus leans over the table like a general, a fan "
        "of index cards in one hand, drawing an invisible plan on the table with a teaspoon between sugar cubes and "
        "salt cellars; Marin, enormous beside him, hides half his face behind a menu, horrified and thrilled."),
    "d3-bar": ([MARGAUX, GUS, BAR], "In " + ZINC + ", evening. In the foreground Margaux leans on the end of the "
        "counter facing the viewer, listening with one sceptical eyebrow raised, chin on her hand. Far behind her, "
        "where she cannot see him, Gus in his navy suit crawls on all fours behind the counter towards the brass till, "
        "shoes in his hand."),
    "d3-bar-2": ([MARGAUX, GUS, BAR], "The same cafe in the evening. In the foreground Margaux, facing the viewer, is "
        "almost smiling, talking with one hand in the air. Behind her back Gus, half risen behind the counter in his "
        "navy suit, has the till drawer open and one arm in it up to the shoulder, index cards falling out of his "
        "breast pocket all around him, his face a mask of silent panic."),
    "d3-boite": ([], "Close-up from above on a dark zinc counter: an old round biscuit tin in faded red and gold, open. "
        "Inside it one single folded sheet of plain cream paper, no spiral holes, and a yellowed sealed envelope, blank. A man's hand with a "
        "navy suit cuff is just pulling back. Scattered blank index cards."),
    "d3-enveloppe": ([MARGAUX], "Behind the counter at night, one lamp. Margaux holds a yellowed envelope flat against "
        "her dark apron with both hands, protecting it, and looks straight at the viewer, stern and very serious, "
        "with something soft underneath."),
    "d3-dehors": ([GUS], "Outside on the quay at night, snow falling, a street lamp. Gus, hair undone, no tie, grins "
        "like a schoolboy and holds up between two fingers a small folded cream page he has just pulled from his "
        "sleeve. The canal and the footbridge behind him."),
    "d3-pris": ([GUS, MARGAUX, BAR], "Behind the cafe counter. Gus sits on the floor among dozens of scattered blank "
        "index cards, shoes in his lap, caught, smiling weakly. Margaux stands over him, arms folded, pointing at the "
        "door with one straight arm without looking at him."),
    # ---- mardi
    "d4-page": ([], "Night, an old kitchen table by a dark window over a canal. One small lamp makes a circle of yellow "
        "light. In it a single cream notebook page with fold marks lies flat, blank, next to an old instant camera and "
        "a cup with a dried ring of coffee. A green coat hangs in the dark behind." + SILENT),
    "d4-margaux": ([MARGAUX], "Night in an old small Paris flat, one lamp on a kitchen table. Margaux, a dark coat over "
        "her apron, sits on the edge of a chair as if she had never sat there before, reading glasses on, holding a "
        "single cream page in both hands. She does not look at us; her lips are pressed together."),
    "d4-camille": ([], "A narrow old Paris stairwell at night, worn wooden steps, one timed lamp. Camille stands in "
        "front of a tall dark door on the landing with his arm across it, bicycle helmet under the other arm, looking "
        "down at the viewer, tired, polite, not moving aside."),
    "d4-camille-assis": ([], "The same old stairwell at night, one lamp. Camille has sat down on the top step, the "
        "helmet beside him, elbows on his knees, rubbing his forehead with one hand, all his certainty gone; warm "
        "light falls from the half-open door behind him."),
    "d4-lit": ([MARCHAND], "Seen through a half-open door from a dark landing: a small old office with walls of hanging "
        "keys and grey filing cabinets, one lamp. In the middle a narrow camp bed made with perfect corners. Monsieur "
        "Marchand in cardigan and scarf sleeps in the desk chair beside it, chin on his chest, a small framed photo "
        "held in his lap." + SILENT),
    "d4-noir": ([], "An old Paris stairwell in darkness: the timed lamp has just gone out. Only a thin line of yellow "
        "light under a tall closed door, and blue night from a small window." + SILENT),
    # ---- mercredi
    "d5-notaire": ([MARCHAND, "+bastien", "+camille"], "A formal Paris notary's office, tall windows, winter morning, a "
        "long polished dark table. Monsieur Marchand in his best dark suit and green scarf sits before a thick "
        "document. On his right Bastien in the camel coat leans in and offers him a black fountain pen with an even "
        "smile. On his left Camille stands with folded arms, looking at the door."),
    "d5-marchand": ([MARCHAND], "Across the polished dark table in the notary's office. Monsieur Marchand, black fountain "
        "pen in his hand above a thick document, has stopped and looks straight up at the viewer through his round "
        "glasses, cold and polite and very tired. Pale window light."),
    "d5-marchand-2": ([MARCHAND], "The same table, closer. Monsieur Marchand has lowered the pen. He has forgotten the "
        "document; he leans forward towards us, eyebrows lifted in the middle, listening with his whole face, afraid of the "
        "answer. He is alone in the picture: only bookshelves and a window behind him."),
    "d5-margaux": ([MARGAUX], "The tall double door of a notary's office has just opened. Margaux stands on the "
        "threshold in a dark coat with snow on the shoulders, out of breath, no apron, no glass, her hands empty, very "
        "straight."),
    "d5-lit": ([MARCHAND], "Close. Monsieur Marchand, glasses on, reads a single small cream page held in both "
        "trembling hands. His eyes shine with tears behind the glasses and the corner of his mouth has begun to "
        "smile. Pale winter light, everything else falls away." + SILENT),
    "d5-stylo": ([], "Extreme close-up on a polished dark table: a black fountain pen, closed, lies across an unsigned "
        "thick document. An old man's hand has just let it go. In the blurred background a camel-coloured sleeve." + SILENT),
    "d5-signe": ([MARCHAND], "The notary's table. Monsieur Marchand bends over the document and signs, his face hidden "
        "by his white hair; a single small cream page sticks out of his breast pocket over his heart. A camel "
        "coat sleeve reaches for the document." + SILENT),
    "d5-creme": ([MARCHAND, MARGAUX, BAR], "The cafe in the late morning, snow light in the window. Monsieur Marchand sits, "
        "hat on his knees, a little stiff, on a small round stool at the far end of the zinc. Margaux sets a cup of "
        "coffee with cream before him, and beside it lies one croissant on a small plate. They do not look at each "
        "other and both are almost smiling."),
    "d5-ferme": ([MARGAUX, GUS, MARIN], "The cafe at midday, grey light. Margaux behind the counter, Gus and Marin on the "
        "customers' side, all three silent, looking at three small glasses she has just filled. Nobody drinks."),
    "d5-lettre": ([MARGAUX], "The zinc counter at dusk, one lamp. Margaux, seen close, slides a yellowed sealed envelope "
        "across the counter towards the viewer with two fingers. For the first time she gives a real, small, warm "
        "smile."),
    "d5-fin": ([], "Rue de Lancry in Paris at blue dusk, a narrow street of tall pale facades and iron balconies with snow. All "
        "windows are dark but one on the third floor, lit sunflower yellow: behind it an easel and the small "
        "silhouette of an old man standing, looking down into the street." + SILENT),
}
CAMILLE_IN = {"d4-camille", "d4-camille-assis"}


def _call(prompt: str, size: str, refs: list[Image.Image], transparent: bool = False) -> Image.Image:
    data: dict = {"model": MODEL, "prompt": prompt, "size": size, "quality": "medium", "n": 1}
    if transparent:
        data.update(background="transparent", output_format="png")
    headers = {"Authorization": f"Bearer {KEY}"}
    files = []
    for i, ref in enumerate(refs):
        buf = io.BytesIO()
        ref.convert("RGBA").resize((768, int(768 * ref.height / ref.width))).save(buf, "PNG")
        files.append(("image[]", (f"ref{i}.png", buf.getvalue(), "image/png")))
    resp = None
    for attempt in range(6):
        with httpx.Client(timeout=400) as client:
            if files:
                resp = client.post(f"{BASE}/images/edits", headers=headers,
                                   data={k: str(v) for k, v in data.items()}, files=files)
            else:
                resp = client.post(f"{BASE}/images/generations", headers=headers, json=data)
        if resp.status_code not in (429, 500, 502, 503):
            break
        time.sleep(15 * (attempt + 1))
    if resp.status_code >= 400:
        raise RuntimeError(f"image API {resp.status_code}: {resp.text[:300]}")
    return Image.open(io.BytesIO(base64.b64decode(resp.json()["data"][0]["b64_json"])))


def _ref(name: str) -> Image.Image:
    if name.startswith("@"):
        return Image.open(PLACES / f"{name[1:]}.webp")
    if name.startswith("+"):
        return Image.open(OWN_CAST / f"{name[1:]}.webp")
    return Image.open(REFERENCES / name / "reference.webp")


def cast(name: str) -> None:
    OWN_CAST.mkdir(parents=True, exist_ok=True)
    image = _call(CAST_STYLE + NEW_CAST[name], "1024x1024", [], transparent=True)
    image.convert("RGBA").save(OWN_CAST / f"{name}.webp", quality=88)
    print("ok", name, flush=True)


def panel(name: str) -> None:
    refs, scene = PANELS[name]
    refs = refs + (["+camille"] if name in CAMILLE_IN else [])
    image = _call(STYLE.format(people=WITH_CAST if refs else NO_CAST) + scene, "1024x1536", [_ref(r) for r in refs]).convert("RGB")
    OUT.mkdir(parents=True, exist_ok=True)
    image.resize((900, 1350), Image.LANCZOS).save(OUT / f"{name}.webp", quality=80, method=6)
    print("ok", name, flush=True)


def _all(work, names: list[str]) -> None:
    def safe(name: str) -> None:
        try:
            work(name)
        except Exception as exc:  # one failed drawing must not stop the others
            print("FAILED", name, exc, flush=True)

    with ThreadPoolExecutor(max_workers=int(os.environ.get("ART_WORKERS", "5"))) as pool:
        list(pool.map(safe, names))


if __name__ == "__main__":
    what, names = sys.argv[1], sys.argv[2:]
    if what == "cast":
        _all(cast, names or list(NEW_CAST))
    else:
        _all(panel, names or [n for n in PANELS if not (OUT / f"{n}.webp").exists()])
