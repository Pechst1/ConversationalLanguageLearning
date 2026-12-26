"""Evergreen editorial dossiers (WP-119 §4.3).

Twelve authored dossiers in the §3.1 schema — la rentrée, le Beaujolais nouveau, la
galette des rois, les soldes, la Fête de la musique, le Tour, la Toussaint, le marché du
dimanche, une grève, le bac, le 14 juillet, Noël au marché — with real, dated public
sources. They fill a thin week and are the only content of the test and walk harnesses.

Files live next to this module in ``evergreen/``: one ``<id>.json`` per dossier and, in
``evergreen/sources/``, one ``<source_id>.txt`` excerpt per source (first line
``# <url> — fetched <date>``, then the paragraphs that hold the quotes) so the Anchor
check runs offline in CI. See ``evergreen/README.md``.

Which evergreen fits a week is decided by ``time_scope`` alone: a dossier's stored
``week`` (the ISO week its ``happening`` window starts in) only satisfies the schema. The
window comes back every year (:func:`edition`): the same days, or the days a rule gives
(:data:`MOVABLE`). A story in :data:`ONE_EDITION` tells one year's dates and plays in the
window stored on it, never in another year.

«Au comptoir» (WP-119, 2026-10-19): ``evergreen/comptoir/<id>.json`` holds the takes the desk
wrote for that evergreen (checked, read by eye, committed), loaded onto its dossier here, so
an evergreen week makes no desk call and the tests and the walk play real French offline.

«Le fil» (2026-11-20): ``evergreen/fil/<id>.json`` holds a wire written by hand for the
evergreens whose claims carry four events in a stated order (most do not: they describe a
custom, not a sequence). Read on demand (:func:`evergreen_wire`), never attached to the loaded
dossiers, so nothing an evergreen stores or snapshots changes while the assignments are off.
«Le titre» and «L'intox express» likewise read ``evergreen/titre/<id>.json`` and
``evergreen/intox/<id>.json`` (:func:`evergreen_titre`, :func:`evergreen_intox`); «La photo» and «Le
micro» (2026-11-21) ``evergreen/photo/<id>.json`` and ``evergreen/micro/<id>.json``
(:func:`evergreen_photo`, :func:`evergreen_micro`). An evergreen's photo desk is written against
the pictures its gallery would hold (its Commons subjects, ``photos.subjects_for``): it plays only
while the story's gallery holds exactly those (``photo.bind``).
"""

from __future__ import annotations

from collections.abc import Callable
from datetime import date, timedelta
from functools import lru_cache
from pathlib import Path

from app.services.revue.dossier import (
    ComptoirTakes,
    EditorialDossier,
    FilWire,
    IntoxExpress,
    MicroDesk,
    PhotoDesk,
    TimeScope,
    TitreDesk,
    week_bounds,
)

EVERGREEN_DIR = Path(__file__).with_name("evergreen")
SOURCES_DIR = EVERGREEN_DIR / "sources"
COMPTOIR_DIR = EVERGREEN_DIR / "comptoir"
FIL_DIR = EVERGREEN_DIR / "fil"
TITRE_DIR = EVERGREEN_DIR / "titre"
INTOX_DIR = EVERGREEN_DIR / "intox"
PHOTO_DIR = EVERGREEN_DIR / "photo"
MICRO_DIR = EVERGREEN_DIR / "micro"


@lru_cache(maxsize=1)
def _takes() -> dict[str, ComptoirTakes]:
    return {
        path.stem: ComptoirTakes.model_validate_json(path.read_text(encoding="utf-8"))
        for path in sorted(COMPTOIR_DIR.glob("*.json"))
    }


def evergreen_takes(dossier_id: str) -> ComptoirTakes | None:
    """The takes shipped with the evergreen ``dossier_id`` (a copy), or ``None``."""

    takes = _takes().get(dossier_id)
    return takes.model_copy(deep=True) if takes is not None else None


@lru_cache(maxsize=1)
def _wires() -> dict[str, FilWire]:
    return {path.stem: FilWire.model_validate_json(path.read_text(encoding="utf-8"))
            for path in sorted(FIL_DIR.glob("*.json"))}


def evergreen_wire(dossier_id: str) -> FilWire | None:
    """«Le fil» shipped with the evergreen ``dossier_id`` (a copy), or ``None``."""

    wire = _wires().get(dossier_id)
    return wire.model_copy(deep=True) if wire is not None else None


@lru_cache(maxsize=1)
def _titres() -> dict[str, TitreDesk]:
    return {path.stem: TitreDesk.model_validate_json(path.read_text(encoding="utf-8"))
            for path in sorted(TITRE_DIR.glob("*.json"))}


def evergreen_titre(dossier_id: str) -> TitreDesk | None:
    """«Le titre» shipped with the evergreen ``dossier_id`` (a copy), or ``None``."""

    titre = _titres().get(dossier_id)
    return titre.model_copy(deep=True) if titre is not None else None


@lru_cache(maxsize=1)
def _intoxes() -> dict[str, IntoxExpress]:
    return {path.stem: IntoxExpress.model_validate_json(path.read_text(encoding="utf-8"))
            for path in sorted(INTOX_DIR.glob("*.json"))}


def evergreen_intox(dossier_id: str) -> IntoxExpress | None:
    """«L'intox express» shipped with the evergreen ``dossier_id`` (a copy), or ``None``."""

    intox = _intoxes().get(dossier_id)
    return intox.model_copy(deep=True) if intox is not None else None


@lru_cache(maxsize=1)
def _photos() -> dict[str, PhotoDesk]:
    return {path.stem: PhotoDesk.model_validate_json(path.read_text(encoding="utf-8"))
            for path in sorted(PHOTO_DIR.glob("*.json"))}


def evergreen_photo(dossier_id: str) -> PhotoDesk | None:
    """«La photo» shipped with the evergreen ``dossier_id`` (a copy), or ``None``."""

    photo = _photos().get(dossier_id)
    return photo.model_copy(deep=True) if photo is not None else None


@lru_cache(maxsize=1)
def _micros() -> dict[str, MicroDesk]:
    return {path.stem: MicroDesk.model_validate_json(path.read_text(encoding="utf-8"))
            for path in sorted(MICRO_DIR.glob("*.json"))}


def evergreen_micro(dossier_id: str) -> MicroDesk | None:
    """«Le micro» shipped with the evergreen ``dossier_id`` (a copy), or ``None``."""

    micro = _micros().get(dossier_id)
    return micro.model_copy(deep=True) if micro is not None else None


@lru_cache(maxsize=1)
def _load() -> tuple[EditorialDossier, ...]:
    dossiers = [
        EditorialDossier.model_validate_json(path.read_text(encoding="utf-8"))
        for path in sorted(EVERGREEN_DIR.glob("*.json"))
    ]
    takes = _takes()
    dossiers = [
        dossier.model_copy(update={"comptoir": takes[dossier.id]}) if dossier.id in takes else dossier
        for dossier in dossiers
    ]
    return tuple(sorted(dossiers, key=lambda dossier: dossier.id))


def load_evergreens() -> list[EditorialDossier]:
    """Every evergreen dossier, validated, sorted by id (copies: callers may mutate)."""

    return [dossier.model_copy(deep=True) for dossier in _load()]


def _excerpt(path: Path) -> str:
    lines = path.read_text(encoding="utf-8").splitlines()
    if lines and lines[0].startswith("#"):
        lines = lines[1:]
    return "\n".join(lines).strip()


@lru_cache(maxsize=1)
def _source_texts() -> dict[str, str]:
    return {path.stem: _excerpt(path) for path in sorted(SOURCES_DIR.glob("*.txt"))}


def evergreen_source_texts() -> dict[str, str]:
    """``source_id`` → excerpt text (header line stripped), for the Anchor check."""

    return dict(_source_texts())


def _beaujolais_nouveau(year: int) -> tuple[date, date]:
    """From the third Thursday of November to the Sunday of the week after."""

    first = date(year, 11, 1)
    third_thursday = first + timedelta(days=(3 - first.weekday()) % 7 + 14)
    return third_thursday, third_thursday + timedelta(days=10)


#: Stories whose days move by a rule that has no exceptions: id → the window of a year.
MOVABLE: dict[str, Callable[[int], tuple[date, date]]] = {"evergreen-beaujolais-nouveau": _beaujolais_nouveau}

#: Stories that tell one year's dates, which somebody decides anew every year: the Tour's
#: organisers, and for the sales the state (the 2027 winter sales were made a week longer by a
#: decree of 22 December 2026, so no rule gives them). They play only in the window stored on them
#: and come back when somebody has renewed the window **and** the words (README, «Every year»).
ONE_EDITION: frozenset[str] = frozenset({"evergreen-soldes-d-hiver", "evergreen-tour-de-france"})


def _in_year(day: date, year: int) -> date:
    """The same day of ``year`` (the 28th for a 29 February)."""

    return day.replace(year=year, day=28) if (day.month, day.day) == (2, 29) else day.replace(year=year)


def edition(dossier: EditorialDossier, year: int) -> EditorialDossier | None:
    """``dossier`` with the window that starts in ``year``, or ``None`` when it has none then."""

    scope = dossier.time_scope
    if dossier.id in ONE_EDITION:
        return dossier if scope.start.year == year else None
    if dossier.id in MOVABLE:
        start, end = MOVABLE[dossier.id](year)
    else:
        start = _in_year(scope.start, year)
        end = _in_year(scope.end, year + scope.end.year - scope.start.year)
    iso_year, iso_week, _ = start.isocalendar()
    return dossier.model_copy(update={
        "week": f"{iso_year}-W{iso_week:02d}",
        "time_scope": TimeScope(happening=f"{start.isoformat()}/{end.isoformat()}",
                                relevant_until=end + (scope.relevant_until - scope.end)),
    })


def evergreens_for_week(week: str) -> list[EditorialDossier]:
    """The evergreens whose window overlaps the ISO ``week``, dated for that year.

    The stored ``week`` is ignored. Seasonal dossiers come before the year-round ones
    (shorter windows first, then by id), so the first match is the most specific one.
    """

    monday, sunday = week_bounds(week)
    # The week around New Year touches two years: a story is offered once, with its earlier window.
    years = sorted({monday.year, sunday.year})
    matches = []
    for dossier in load_evergreens():
        editions = (edition(dossier, year) for year in years)
        match = next((e for e in editions if e is not None and e.time_scope.start <= sunday
                      and e.time_scope.end >= monday), None)
        if match is not None:
            matches.append(match)
    return sorted(
        matches, key=lambda dossier: (dossier.time_scope.end - dossier.time_scope.start, dossier.id)
    )


def evergreen_for(week: str, topic: str | None = None) -> EditorialDossier | None:
    """The first evergreen for ``week`` (most specific first), of ``topic`` when given."""

    for dossier in evergreens_for_week(week):
        if topic is None or dossier.topic == topic:
            return dossier
    return None
