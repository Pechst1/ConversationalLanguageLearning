"""WP-S7 — the grammar map: the syllabus as the four shapes, ghost → ink.

Read-only. One row per active French rule, grouped by sub-band (catalogue v2:
the unit's own ``sub_band``; v1: the CEFR level halved by teaching order, as
WP-L7's coverage does), each with one of four stages:

* ``ghost`` — not introduced (never met);
* ``introduced`` — met and practising, below the produce rung;
* ``proficient`` — the forge's rung (0-based) is ≥ 4 (``produce``/``free use``):
  the learner builds the rule themselves;
* ``held`` — WP-L4's «Tenue» (or a passed test-out).

That stage is the map's *fill* (how much of the shape is inked). What the rule's
standing is called — the word La Forge's header, its end sheet and the Cahier's
register print — is ``life_stage``, ``concept_life.concept_stage`` itself (#1122):
the map never derives a second reading of it from the fill.

Also returned: rung, next review, whether a review is due, the tested-out
stamp, the rule card (the map's sheet shows it), the Éclair pairs and the
feature switches.
"""
from __future__ import annotations

import math
from datetime import UTC, datetime
from functools import lru_cache
from typing import Any

from sqlalchemy.orm import Session

from app.core import forge as core
from app.core.forge import Rung
from app.db.models.grammar import GrammarConcept, UserGrammarProgress
from app.db.models.user import User
from app.services.chrome_language import user_chrome_language
from app.services.concept_titles import concept_title, concept_title_fr, localizations_by_concept_id

STAGE_GHOST = "ghost"
STAGE_INTRODUCED = "introduced"
STAGE_PROFICIENT = "proficient"
STAGE_HELD = "held"
MAP_STAGES = (STAGE_GHOST, STAGE_INTRODUCED, STAGE_PROFICIENT, STAGE_HELD)

#: «Proficient»: the learner produces the rule (the forge's produce rung).
PROFICIENT_RUNG = int(Rung.PRODUCE)


def map_stage(progress: UserGrammarProgress | None) -> str:
    """One rule's stage on the map."""

    from app.services.concept_life import STAGE_HELD as LIFE_HELD
    from app.services.concept_life import concept_stage
    from app.services.forge import initial_rung

    if progress is None:
        return STAGE_GHOST
    # #1122: inked exactly when every other screen calls the rule held.
    if concept_stage(progress) == LIFE_HELD:
        return STAGE_HELD
    met = (
        progress.introduced_at is not None
        or int(progress.reps or 0) > 0
        or progress.forge_rung is not None
    )
    if not met:
        return STAGE_GHOST
    if initial_rung(progress) >= PROFICIENT_RUNG:
        return STAGE_PROFICIENT
    return STAGE_INTRODUCED


def _aware(value: datetime | None) -> datetime | None:
    if value is None:
        return None
    return value if value.tzinfo else value.replace(tzinfo=UTC)


def _is_french(concept: GrammarConcept) -> bool:
    return str(getattr(concept, "language", "") or "fr").strip().casefold().startswith(("fr", "français"))


def _bands(concepts: list[GrammarConcept], *, v2: bool) -> list[tuple[str, list[GrammarConcept]]]:
    from app.services.grammar_catalog import concept_sub_band
    from app.services.level_coverage import SUB_BANDS

    if v2:
        grouped: dict[str, list[GrammarConcept]] = {}
        for concept in concepts:
            band = concept_sub_band(concept) or str(concept.level or "").strip().upper()[:2] or "—"
            grouped.setdefault(band, []).append(concept)
        order = {band: index for index, band in enumerate(SUB_BANDS)}
        return sorted(grouped.items(), key=lambda pair: (order.get(pair[0], len(order)), pair[0]))
    # v1: the CEFR level, halved by teaching order (level_coverage.band_unit_ids).
    by_level: dict[str, list[GrammarConcept]] = {}
    for concept in concepts:
        by_level.setdefault(str(concept.level or "").strip().upper()[:2], []).append(concept)
    out: list[tuple[str, list[GrammarConcept]]] = []
    for level in ("A1", "A2", "B1", "B2", "C1", "C2"):
        rows = by_level.get(level) or []
        if not rows:
            continue
        half = math.ceil(len(rows) / 2)
        out.append((f"{level}.1", rows[:half]))
        if rows[half:]:
            out.append((f"{level}.2", rows[half:]))
    return out


# ---------------------------------------------------------------------------
# F-1 (content program 2026-10-03): what the unit page needs beside the card.
# ---------------------------------------------------------------------------


def unit_xray(concept: Any) -> dict[str, Any] | None:
    """The unit's x-ray sentence, ``{sentence, marks: [{token, role, label, note}]}``.

    ``label`` and ``note`` are ``{en, de, fr}`` blocks, like the rule card's text: the
    client reads them in the learner's chrome language and draws no x-ray in a
    language a mark has no text in (#730). Read from the catalogue seed the concept was stored with
    (``source_refs.blueprint_seed.sentence_xray``). A token may be
    discontinuous (``ne...que``); the client finds its pieces in the sentence.
    ``None`` when the unit has no sentence or no mark.
    """

    refs = getattr(concept, "source_refs", None) or {}
    seed = refs.get("blueprint_seed") if isinstance(refs, dict) else None
    xray = seed.get("sentence_xray") if isinstance(seed, dict) else None
    if not isinstance(xray, dict):
        return None
    sentence = str(xray.get("sentence") or "").strip()
    marks = [
        _xray_mark(mark)
        for mark in xray.get("marks") or []
        if isinstance(mark, dict) and str(mark.get("token") or "").strip()
    ]
    if not sentence or not marks:
        return None
    return {"sentence": sentence, "marks": marks}


def _role_words(role: str) -> str:
    """``subject_verb`` -> ``Subject verb``: the English label, never the key."""

    words = " ".join(role.replace("_", " ").replace("-", " ").split())
    return words[:1].upper() + words[1:]


def _xray_mark(mark: dict[str, Any]) -> dict[str, Any]:
    """One mark, its role label and note as ``{en, de, fr}`` blocks (#730).

    ``role`` stays the catalogue key (data, never shown). A language the catalogue
    has no text for is left out of the blocks, never filled with the English text:
    the client then does not draw the x-ray in that language.
    """

    role = str(mark.get("role") or "").strip()
    label: dict[str, str] = {}
    note: dict[str, str] = {}
    english_label, english_note = _role_words(role), str(mark.get("explanation") or "").strip()
    if english_label and english_note:
        label["en"], note["en"] = english_label, english_note
    localized = mark.get("localized") if isinstance(mark.get("localized"), dict) else {}
    for locale, text in localized.items():
        if not isinstance(text, dict):
            continue
        role_text, note_text = str(text.get("role") or "").strip(), str(text.get("explanation") or "").strip()
        if role_text and note_text:
            label[str(locale)], note[str(locale)] = role_text, note_text
    return {"token": str(mark.get("token") or "").strip(), "role": role, "label": label, "note": note}


@lru_cache(maxsize=2)
def _v2_titles(mtime_ns: int) -> dict[str, dict[str, str]]:
    from app.services.grammar_catalog import FRENCH_CORE_CATALOG_V2_VERSION, catalog_rows

    titles: dict[str, dict[str, str]] = {}
    for row in catalog_rows(FRENCH_CORE_CATALOG_V2_VERSION):
        names = {"en": row.get("name"), "de": row.get("title_de"), "fr": row.get("title_fr")}
        clean = {locale: str(name).strip() for locale, name in names.items() if str(name or "").strip()}
        if clean:
            titles[str(row["external_id"])] = clean
    return titles


def unit_titles() -> dict[str, dict[str, str]]:
    """Every v2 unit's title per locale (``{external_id: {en, de, fr}}``), from the catalogue."""

    from app.services.grammar_catalog import FRENCH_CORE_CATALOG_V2_VERSION, catalog_path

    path = catalog_path(FRENCH_CORE_CATALOG_V2_VERSION)
    if not path.exists():
        return {}
    return _v2_titles(path.stat().st_mtime_ns)


def card_with_partner_titles(
    card: dict[str, Any] | None, titles: dict[str, dict[str, str]] | None = None
) -> dict[str, Any] | None:
    """The card with each ``contrast_with`` partner's ``title`` ({en, de, fr}) filled in.

    Additive: a partner the catalogue does not know keeps no title, and the
    client leaves it out. A card without partners comes back unchanged.
    """

    if not isinstance(card, dict):
        return card
    partners = card.get("contrast_with")
    if not isinstance(partners, list) or not partners:
        return card
    titles = unit_titles() if titles is None else titles
    enriched: list[dict[str, Any]] = []
    for partner in partners:
        if not isinstance(partner, dict) or not str(partner.get("id") or "").strip():
            continue
        entry = dict(partner)
        title = titles.get(str(partner["id"]).strip())
        if title and not entry.get("title"):
            entry["title"] = dict(title)
        enriched.append(entry)
    return {**card, "contrast_with": enriched}


def grammar_map(db: Session, user: User, *, now: datetime | None = None) -> dict[str, Any]:
    from app.services.atelier import fr_localizations_by_concept_id
    from app.services.concept_life import concept_stage
    from app.services.eclair import eclair_enabled, eclair_pairs
    from app.services.forge import forge_features, initial_rung
    from app.services.forge_coaches import card_for_learner, story_state_of
    from app.services.grammar_catalog import FRENCH_CORE_CATALOG_V2_VERSION, active_catalog_version
    from app.services.rule_cards import rule_card_for

    now = _aware(now) or datetime.now(UTC)
    story_state = story_state_of(db, user)
    v2 = active_catalog_version() == FRENCH_CORE_CATALOG_V2_VERSION
    concepts = [
        concept
        for concept in db.query(GrammarConcept)
        .filter(GrammarConcept.active.is_(True))
        .order_by(GrammarConcept.difficulty_order.asc(), GrammarConcept.id.asc())
        .all()
        if _is_french(concept)
    ]
    progress = {
        row.concept_id: row
        for row in db.query(UserGrammarProgress).filter(UserGrammarProgress.user_id == user.id).all()
    }
    fr = fr_localizations_by_concept_id(db, [concept.id for concept in concepts])
    # #561: each row also names the rule in the learner's chrome language, so the Cahier
    # and the rule card call it the same thing; `title_fr` stays for the French line.
    chrome = user_chrome_language(user)
    authored = localizations_by_concept_id(db, [concept.id for concept in concepts])
    counts = dict.fromkeys(MAP_STAGES, 0)
    titles = unit_titles()
    bands: list[dict[str, Any]] = []
    for band, rows in _bands(concepts, v2=v2):
        rules = []
        for concept in rows:
            row = progress.get(concept.id)
            stage = map_stage(row)
            counts[stage] += 1
            rung = initial_rung(row)
            next_due = _aware(row.next_review) if row is not None else None
            rules.append(
                {
                    "concept_id": concept.id,
                    "external_id": concept.external_id,
                    "title_fr": concept_title_fr(concept, fr.get(concept.id)),
                    "title_native": concept_title(concept, chrome, localizations=authored.get(concept.id, {})),
                    "name": concept.name,
                    "level": concept.level,
                    "category": concept.category,
                    "subskill": concept.subskill,
                    "stage": stage,
                    # #1122: the rule's standing, the one word La Forge, its end sheet
                    # and the Cahier's register print (new · introduced · practising · held).
                    "life_stage": concept_stage(row),
                    "rung": rung,
                    "rung_name": core.rung_name(rung),
                    "next_due": next_due.isoformat() if next_due else None,
                    "due": bool(stage != STAGE_GHOST and next_due is not None and next_due <= now),
                    "tested_out": bool(row is not None and row.tested_out_at is not None),
                    # F-1: the partners of «Compare with» carry their titles.
                    # #147: its face is someone this learner has met.
                    "rule_card": card_for_learner(
                        card_with_partner_titles(rule_card_for(concept.external_id), titles),
                        external_id=concept.external_id,
                        state=story_state,
                    ),
                    # WP-S5 fills the coach; the page falls back to the card's speaker.
                    "coach": None,
                }
            )
        bands.append({"band": band, "rules": rules})
    features = forge_features()
    pairs = eclair_pairs(db, user) if features["eclair"] and eclair_enabled() else []
    return {
        "catalog": "v2" if v2 else "v1",
        "bands": bands,
        "counts": counts,
        "total": sum(counts.values()),
        "eclair": {"unlocked": bool(pairs), "pairs": pairs},
        "features": features,
    }


__all__ = [
    "MAP_STAGES",
    "card_with_partner_titles",
    "PROFICIENT_RUNG",
    "STAGE_GHOST",
    "STAGE_HELD",
    "STAGE_INTRODUCED",
    "STAGE_PROFICIENT",
    "grammar_map",
    "map_stage",
    "unit_titles",
    "unit_xray",
]
