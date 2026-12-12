"""#1202: the finished page of Nº 51 «Huit heures» (T7 day b) and what it reads aloud.

Live walk, 4 Dec, A1: panel 10 of the recap was the empty flat's plate with one grey
bubble, «avril 2023» «janvier 2027» «8». Those are the two calendars and the circled
date drawn on the bible's last panel (``b.last``); the reader's page shows the place's
plate, not that drawing, so the marks were read under it as if somebody said them.

A date, a number or an initial written on a prop means something only in its picture.
Under a plate the page keeps the inscriptions that read alone (a Polaroid's caption, a
sign) and leaves the bare marks out.
"""

from __future__ import annotations

import re
from types import SimpleNamespace

import pytest

from app.services import story_page
from app.services.season.flags import effective_flags
from app.services.season.format import load_season
from app.services.season.page import project, resolve_day

#: What the walk saw, as the page printed it.
WALK_PANEL_10 = "«avril 2023» «janvier 2027» «8»"

_QUOTED = re.compile(r"«([^»]*)»")
_MONTHS_AND_DAYS = (
    "janvier février mars avril mai juin juillet août septembre octobre novembre décembre "
    "lundi mardi mercredi jeudi vendredi samedi dimanche"
).split()


def _reads_alone(text: str) -> bool:
    """The test's own reading: a word of two letters or more that is not a month or a day."""

    words = re.findall(r"[^\W\d_]{2,}", text)
    return any(word.casefold() not in _MONTHS_AND_DAYS for word in words)


def _huit_heures_page(band: str) -> dict:
    """T7 day b as the reader's finished page: «non» to Margaux, then the choice."""

    season = load_season("s1")
    flags = effective_flags(season, {"s1.evidence_shared": "kept"}, seed="x")
    day = resolve_day(season, "t7", "b", flags=flags, band=band, language="en")
    ending = project(day)["ending"]["text_fr"]
    choice = next(m for m in day["movements"] if m["kind"] == "solve")
    routing = [
        {"turn_id": "b.turn1", "reply_id": "a", "learner": "non"},
        {"turn_id": choice["id"], "reply_id": choice["options"][0]["id"], "learner": ""},
    ]
    scene = SimpleNamespace(
        status="completed",
        script_payload={
            "season_page": day,
            "season_routing": routing,
            story_page.HOOK_PAYLOAD_KEY: ending,
        },
        recap_payload={"resolution_fr": ending},
    )
    page = story_page.episode_page(scene, [], {})
    assert page is not None
    return page


@pytest.mark.parametrize("band", ["A1", "A2", "B1"])
def test_no_bare_marks(band):
    """Panel 10 of the walk: the calendars' marks, with no sentence, as the panel's text."""

    page = _huit_heures_page(band)
    narrations = [row["narration_fr"] for row in page["rows"]]
    assert WALK_PANEL_10 not in narrations, narrations
    bare = [
        (row["id"], mark)
        for row in page["rows"]
        for mark in _QUOTED.findall(row["narration_fr"] or "")
        if not _reads_alone(mark)
    ]
    assert bare == [], f"marks read under a plate with nothing to say: {bare}"


def test_ending_keeps_the_flat():
    """The drawn ending stays the page's last panel (the flat), and its caption, the
    hook, is the finale's: not repeated in the panel, not lost."""

    page = _huit_heures_page("A1")
    last = page["rows"][-1]
    assert last["movement"] == "ending"
    assert last["image_url"] and "user_apartment" in last["image_url"]
    assert "Lila part" not in (last["narration_fr"] or "")


@pytest.mark.parametrize(
    ("mark", "reads_alone"),
    [
        ("avril 2023", False),
        ("janvier 2027", False),
        ("8", False),
        ("1", False),
        ("4 000 €", False),
        ("M.", False),
        ("L.", False),
        ("Lila. Elle part ou elle reste ? — juin 2021", True),
        ("Mardi. Marin pleure devant une pub. Encore.", True),
        ("Gérance Marchand", True),
        ("ON RES…", True),
        ("Margaux sourit. Si, si. 14 h 02.", True),
    ],
    ids=[f"m{index}" for index in range(12)],
)
def test_mark_reads_alone(mark, reads_alone):
    """The exact marks of the season's panels: the calendars and the circled «8» of
    #1202, the Polaroids of #254, the signs."""

    panel = {"id": "p", "location_id": "odile_flat", "diegetic": [mark], "lines": []}
    builder = story_page._Tentpole({}, "")
    builder.panel(panel, "act")
    narration = builder.rows[-1]["narration_fr"]
    assert (narration == f"«{mark}»") is reads_alone, narration
