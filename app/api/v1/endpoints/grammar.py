"""Grammar review API endpoints."""
from __future__ import annotations

import re
from datetime import UTC, datetime
from typing import Any
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel, Field, ValidationError
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.api.deps import (
    get_current_user,
    get_db,
    harden_demo_user_password,
)
from app.config import settings
from app.core.security import (
    InvalidTokenError,
    decode_token,
    get_unusable_password_hash,
)
from app.db.models.error import UserError
from app.db.models.grammar import GrammarConcept, GrammarConceptLocalization, UserGrammarProgress
from app.db.models.user import User
from app.schemas import TokenPayload
from app.services.atelier_assets import AtelierAssetService
from app.services.chrome_language import user_chrome_language
from app.services.concept_life import (
    STAGE_HELD,
    STAGE_NEW,
    held_missing,
    progress_stage,
    stage_counts,
    stage_label,
)
from app.services.concept_titles import concept_title, localizations_by_concept_id
from app.services.error_memory import serialize_error_memory
from app.services.grammar import GrammarService, personal_note
from app.services.grammar_catalog import (
    FrenchCoreGrammarCatalog,
    active_catalog_version,
    concept_sub_band,
)
from app.services.grammar_map import card_with_partner_titles, unit_xray
from app.services.level_coverage import unit_bands
from app.services.rule_cards import rule_card_for

router = APIRouter(prefix="/grammar", tags=["grammar"])
grammar_notebook_oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login", auto_error=False)
GRAMMAR_NOTEBOOK_DEMO_EMAIL = "atelier-demo@local.test"


# ─────────────────────────────────────────────────────────────────
# Request/Response Schemas
# ─────────────────────────────────────────────────────────────────


class GrammarNotebookProgressRead(BaseModel):
    """Personal progress payload for the grammar notebook."""
    score: float
    reps: int
    state: str
    state_label: str
    notes: str | None
    last_review: str | None
    next_review: str | None


class GrammarNotebookItemRead(BaseModel):
    """Concept list item for the personal grammar notebook."""
    id: int
    external_id: str | None
    language: str
    name: str
    display_title: str
    localized_title: str | None = None
    localized_category: str | None = None
    localized_subskill: str | None = None
    # French publication titles — the Cahier index speaks French regardless of
    # the learner's instructional locale.
    title_fr: str | None = None
    # #561: the rule's name in the learner's chrome language, ``concept_title(concept,
    # chrome)``: the title the rule card, La Forge and the map show. The Cahier's list
    # and rule page put it first; ``title_fr`` stays for the French line.
    title_native: str | None = None
    category_label_fr: str | None = None
    level: str
    category: str | None
    subskill: str | None
    catalog_version: str | None = None
    source_refs: dict[str, Any] = Field(default_factory=dict)
    is_foundation: bool
    active: bool
    mastery: float
    state: str
    state_label: str
    next_review: str | None
    due_errata_count: int
    recent_errata_count: int
    motif: dict[str, Any] = Field(default_factory=dict)
    blueprint_status: str | None = None
    blueprint_quality: dict[str, Any] = Field(default_factory=dict)
    # F-1: the v2 sub-band («A2.1»), so the index can group A1.1 … C1.2; None for v1 rows.
    sub_band: str | None = None
    # WP-130 A: the unit's state in the words the level uses — ``new`` ·
    # ``introduced`` · ``practising`` · ``held`` (held = the «Tenue» the level
    # counts) — its label in ``locale``, the band it counts for in the level
    # (v1 included), and the «Tenue» evidence it still lacks.
    stage: str = "new"
    stage_label: str | None = None
    level_band: str | None = None
    held_missing: list[dict[str, Any]] = Field(default_factory=list)


class GrammarNotebookDetailRead(GrammarNotebookItemRead):
    """Full notebook detail for one grammar concept."""
    core_rule: str | None
    main_traps: list[str] = Field(default_factory=list)
    anchor_examples: list[str] = Field(default_factory=list)
    exercise_tags: list[str] = Field(default_factory=list)
    description: str | None
    examples: str | None
    atelier_blueprint: dict[str, Any] = Field(default_factory=dict)
    progress: GrammarNotebookProgressRead | None = None
    due_errata: list[dict[str, Any]] = Field(default_factory=list)
    recent_errata: list[dict[str, Any]] = Field(default_factory=list)
    personal_notes: str | None = None
    # F-1: the unit page shows the full authored card (all learner languages,
    # «Compare with» partners titled) and the x-ray sentence with its marks.
    rule_card: dict[str, Any] | None = None
    xray: dict[str, Any] | None = None


class GrammarNotebookNotesRequest(BaseModel):
    """Personal note update for one grammar concept."""
    notes: str = ""


class GrammarSummaryResponse(BaseModel):
    """Summary of grammar progress."""
    total_concepts: int
    started: int
    due_today: int
    new_available: int
    state_counts: dict[str, int]
    level_counts: dict[str, int]
    # WP-130 A: the catalogue's units by the stage the notebook and the level
    # name (``introduced`` · ``practising`` · ``held``). ``state_counts`` are
    # the scheduler's score states, not what the learner holds.
    stage_counts: dict[str, int] = Field(default_factory=dict)


class AchievementRead(BaseModel):
    """Achievement with unlock status."""
    id: int
    key: str
    name: str
    description: str | None
    icon_url: str | None
    xp_reward: int
    tier: str
    category: str | None
    is_unlocked: bool
    unlocked_at: str | None
    progress: int


class ChapterConceptRead(BaseModel):
    """Grammar concept for a chapter."""
    id: int
    name: str
    level: str
    category: str | None
    description: str | None
    visualization_type: str | None
    state: str
    score: float
    reps: int
    is_due: bool


# ─────────────────────────────────────────────────────────────────
# Dependency
# ─────────────────────────────────────────────────────────────────

def get_grammar_service(db: Session = Depends(get_db)) -> GrammarService:
    return GrammarService(db)


def get_grammar_notebook_user(
    token: str | None = Depends(grammar_notebook_oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Resolve a signed-in user, or use the local Atelier demo user for notebook review."""
    if token:
        try:
            payload = decode_token(token)
            if payload.get("type") != "access":
                raise InvalidTokenError("Token must be an access token")
            token_data = TokenPayload.model_validate(payload)
            user = db.get(User, UUID(str(token_data.sub)))
            if user and user.is_active and int(token_data.av or 0) == int(user.auth_version or 0):
                return user
        except (InvalidTokenError, ValidationError, ValueError, KeyError):
            pass
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Grammar notebook token is no longer valid",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not settings.AUTO_CREATE_USERS_ON_LOGIN:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Grammar notebook requires authentication",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.query(User).filter(User.email == GRAMMAR_NOTEBOOK_DEMO_EMAIL).first()
    if user:
        return harden_demo_user_password(db, user)

    user = User(
        email=GRAMMAR_NOTEBOOK_DEMO_EMAIL,
        hashed_password=get_unusable_password_hash(),
        full_name="Atelier Demo",
        native_language="en",
        target_language="fr",
        proficiency_level="intermediate",
        is_active=True,
        is_verified=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def _iso(value: datetime | None) -> str | None:
    return value.isoformat() if value else None


def _split_list(value: str | None) -> list[str]:
    if not value:
        return []
    return [item.strip() for item in re.split(r"\s*[;|]\s*", value) if item.strip()]


def _progress_payload(progress: UserGrammarProgress | None) -> GrammarNotebookProgressRead | None:
    if not progress:
        return None
    return GrammarNotebookProgressRead(
        score=progress.score,
        reps=progress.reps,
        state=progress.state,
        state_label=notebook_state_label(progress),
        notes=personal_note(progress.notes),
        last_review=_iso(progress.last_review),
        next_review=_iso(progress.next_review),
    )


#: WP-130 A — the notebook's French state label. The scheduler's score states
#: («Solide», «Acquis») read as *held*; the level counts a unit only once it is
#: «tenue». So the label is the unit's stage, and the score only qualifies the
#: practice («solide à l'entraînement»), never the unit.
_PRACTICE_QUALIFIER_FR = {
    "ausbaufähig": "fragile à l’entraînement",
    "gefestigt": "solide à l’entraînement",
    "gemeistert": "solide à l’entraînement",
}


def notebook_state_label(progress: UserGrammarProgress | None) -> str:
    stage = progress_stage(progress)
    if stage == STAGE_NEW:
        return "Nouveau"
    label = stage_label(stage, "fr") or ""
    label = label[:1].upper() + label[1:]
    qualifier = _PRACTICE_QUALIFIER_FR.get(str(getattr(progress, "state", "") or "")) if stage != STAGE_HELD else None
    return f"{label} · {qualifier}" if qualifier else label


def _progress_state(progress: UserGrammarProgress | None) -> tuple[float, str, str, str | None]:
    if not progress:
        return 0.0, "neu", "Nouveau", None
    return progress.score, progress.state, notebook_state_label(progress), _iso(progress.next_review)


def _notebook_item_payload(
    concept: GrammarConcept,
    progress: UserGrammarProgress | None,
    blueprint: dict[str, Any],
    due_count: int,
    recent_count: int,
    localization: GrammarConceptLocalization | None = None,
    fr_localization: GrammarConceptLocalization | None = None,
    *,
    locale: str = "en",
    level_band: str | None = None,
    title_native: str | None = None,
) -> dict[str, Any]:
    mastery, state, state_label, next_review = _progress_state(progress)
    stage = progress_stage(progress)
    localized_title = localization.title if localization else None
    return {
        "id": concept.id,
        "external_id": concept.external_id,
        "language": concept.language,
        "name": concept.name,
        "display_title": localized_title or blueprint.get("display_title") or concept.name,
        "localized_title": localized_title,
        "localized_category": localization.category_label if localization else None,
        "localized_subskill": localization.subskill_label if localization else None,
        "title_fr": fr_localization.title if fr_localization else None,
        "title_native": title_native,
        "category_label_fr": fr_localization.category_label if fr_localization else None,
        "level": concept.level,
        "category": concept.category,
        "subskill": concept.subskill,
        "catalog_version": concept.catalog_version,
        "source_refs": concept.source_refs or {},
        "is_foundation": concept.is_foundation,
        "active": concept.active,
        "mastery": mastery,
        "state": state,
        "state_label": state_label,
        "next_review": next_review,
        "due_errata_count": due_count,
        "recent_errata_count": recent_count,
        "motif": blueprint.get("visual_motif") or {},
        "blueprint_status": blueprint.get("blueprint_status") or "approved",
        "blueprint_quality": blueprint.get("blueprint_quality") or {},
        "sub_band": concept_sub_band(concept) or None,
        "stage": stage,
        "stage_label": stage_label(stage, locale),
        "level_band": level_band,
        "held_missing": held_missing(progress),
    }


def _matches_notebook_query(concept: GrammarConcept, blueprint: dict[str, Any], q: str | None) -> bool:
    if not q:
        return True
    needle = q.strip().casefold()
    if not needle:
        return True
    pedagogy = blueprint.get("pedagogy") or {}
    haystack = " ".join(
        str(part or "")
        for part in (
            concept.name,
            concept.category,
            concept.subskill,
            concept.external_id,
            concept.core_rule,
            blueprint.get("display_title"),
            pedagogy.get("core_rule"),
            pedagogy.get("pattern"),
            " ".join(pedagogy.get("main_traps") or []),
        )
    ).casefold()
    return needle in haystack


def _concept_errata(
    db: Session,
    user: User,
    concept_id: int,
    limit_recent: int = 8,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    now = datetime.now(UTC)
    base = (
        db.query(UserError)
        .filter(
            UserError.user_id == user.id,
            UserError.concept_id == concept_id,
            UserError.state != "mastered",
        )
    )
    due_rows = (
        base.filter(or_(UserError.next_review_date.is_(None), UserError.next_review_date <= now))
        .order_by(
            UserError.lapses.desc(),
            UserError.occurrences.desc(),
            UserError.next_review_date.asc().nullsfirst(),
            UserError.updated_at.desc().nullslast(),
        )
        .limit(limit_recent)
        .all()
    )
    due_ids = [row.id for row in due_rows]
    recent_query = base
    if due_ids:
        recent_query = recent_query.filter(UserError.id.notin_(due_ids))
    recent_rows = (
        recent_query.order_by(UserError.updated_at.desc().nullslast(), UserError.created_at.desc())
        .limit(limit_recent)
        .all()
    )
    return [serialize_error_memory(row) for row in due_rows], [serialize_error_memory(row) for row in recent_rows]


def _notebook_detail_payload(
    db: Session,
    user: User,
    concept: GrammarConcept,
    progress: UserGrammarProgress | None,
    asset_service: AtelierAssetService,
    localization: GrammarConceptLocalization | None = None,
    *,
    locale: str = "en",
) -> GrammarNotebookDetailRead:
    blueprint = asset_service.approved_blueprint_payload(concept)
    due_errata, recent_errata = _concept_errata(db, user, concept.id)
    fr_localization = (
        localization
        if localization is not None and localization.locale == "fr"
        else (
            db.query(GrammarConceptLocalization)
            .filter(
                GrammarConceptLocalization.concept_id == concept.id,
                GrammarConceptLocalization.locale == "fr",
            )
            .first()
        )
    )
    item = _notebook_item_payload(
        concept,
        progress,
        blueprint,
        len(due_errata),
        len(recent_errata),
        localization,
        fr_localization,
        locale=locale,
        level_band=unit_bands(db).get(concept.id),
        title_native=concept_title(concept, user_chrome_language(user)),
    )
    return GrammarNotebookDetailRead(
        **item,
        core_rule=concept.core_rule,
        main_traps=_split_list(concept.main_traps),
        anchor_examples=_split_list(concept.anchor_examples),
        exercise_tags=list(concept.exercise_tags or []),
        description=concept.description,
        examples=concept.examples,
        atelier_blueprint=blueprint,
        progress=_progress_payload(progress),
        due_errata=due_errata,
        recent_errata=recent_errata,
        personal_notes=personal_note(progress.notes) if progress else None,
        rule_card=card_with_partner_titles(rule_card_for(concept.external_id)),
        xray=unit_xray(concept),
    )


# ─────────────────────────────────────────────────────────────────
# Endpoints
# ─────────────────────────────────────────────────────────────────

@router.get("/notebook", response_model=list[GrammarNotebookItemRead])
def get_grammar_notebook(
    level: str | None = Query(None, pattern=r"^(A1|A2|B1|B2|C1|C2)$"),
    category: str | None = None,
    q: str | None = Query(None, max_length=120),
    locale: str = Query("en", min_length=2, max_length=10),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_grammar_notebook_user),
) -> list[GrammarNotebookItemRead]:
    """List concepts for the personal grammar notebook."""
    FrenchCoreGrammarCatalog(db).ensure_catalog(archive_legacy=True)
    query = db.query(GrammarConcept).filter(
        GrammarConcept.active.is_(True),
        GrammarConcept.catalog_version == active_catalog_version(),
    )
    if level:
        query = query.filter(GrammarConcept.level == level)
    if category:
        query = query.filter(GrammarConcept.category == category)
    ordered_query = query.order_by(GrammarConcept.level, GrammarConcept.difficulty_order, GrammarConcept.id)
    if not q:
        ordered_query = ordered_query.offset(offset).limit(limit)
    concepts = ordered_query.all()
    concept_ids = [concept.id for concept in concepts]
    if not concept_ids:
        return []

    progress_rows = (
        db.query(UserGrammarProgress)
        .filter(
            UserGrammarProgress.user_id == current_user.id,
            UserGrammarProgress.concept_id.in_(concept_ids),
        )
        .all()
    )
    progress_by_concept = {progress.concept_id: progress for progress in progress_rows}
    localization_by_concept: dict[int, GrammarConceptLocalization] = {}
    fr_by_concept: dict[int, GrammarConceptLocalization] = {}
    wanted_locales = {locale.lower(), "fr"} - {"en"}
    if wanted_locales:
        localization_rows = (
            db.query(GrammarConceptLocalization)
            .filter(
                GrammarConceptLocalization.concept_id.in_(concept_ids),
                GrammarConceptLocalization.locale.in_(sorted(wanted_locales)),
            )
            .all()
        )
        for row in localization_rows:
            if row.locale == "fr":
                fr_by_concept[row.concept_id] = row
            if row.locale == locale.lower():
                localization_by_concept[row.concept_id] = row

    now = datetime.now(UTC)
    due_counts = dict(
        db.query(UserError.concept_id, func.count(UserError.id))
        .filter(
            UserError.user_id == current_user.id,
            UserError.concept_id.in_(concept_ids),
            UserError.state != "mastered",
            or_(UserError.next_review_date.is_(None), UserError.next_review_date <= now),
        )
        .group_by(UserError.concept_id)
        .all()
    )
    recent_counts = dict(
        db.query(UserError.concept_id, func.count(UserError.id))
        .filter(
            UserError.user_id == current_user.id,
            UserError.concept_id.in_(concept_ids),
            UserError.state != "mastered",
            UserError.next_review_date > now,
        )
        .group_by(UserError.concept_id)
        .all()
    )

    asset_service = AtelierAssetService(db)
    bands = unit_bands(db)
    chrome = user_chrome_language(current_user)
    authored = localizations_by_concept_id(db, concept_ids)
    rows: list[GrammarNotebookItemRead] = []
    for concept in concepts:
        blueprint = asset_service.approved_blueprint_payload(concept)
        if not _matches_notebook_query(concept, blueprint, q):
            continue
        rows.append(
            GrammarNotebookItemRead(
                **_notebook_item_payload(
                    concept,
                    progress_by_concept.get(concept.id),
                    blueprint,
                    int(due_counts.get(concept.id, 0)),
                    int(recent_counts.get(concept.id, 0)),
                    localization_by_concept.get(concept.id),
                    fr_by_concept.get(concept.id),
                    locale=locale,
                    level_band=bands.get(concept.id),
                    title_native=concept_title(concept, chrome, localizations=authored.get(concept.id, {})),
                )
            )
        )
    if q:
        return rows[offset : offset + limit]
    return rows


@router.get("/notebook/{concept_id}", response_model=GrammarNotebookDetailRead)
def get_grammar_notebook_concept(
    concept_id: int,
    locale: str = Query("en", min_length=2, max_length=10),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_grammar_notebook_user),
) -> GrammarNotebookDetailRead:
    """Get one concept as a personal grammar notebook page."""
    FrenchCoreGrammarCatalog(db).ensure_catalog(archive_legacy=True)
    concept = db.get(GrammarConcept, concept_id)
    if not concept or not concept.active:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Concept {concept_id} not found")
    localization = None
    if locale.lower() != "en":
        localization = (
            db.query(GrammarConceptLocalization)
            .filter(
                GrammarConceptLocalization.concept_id == concept.id,
                GrammarConceptLocalization.locale == locale.lower(),
            )
            .first()
        )
    progress = (
        db.query(UserGrammarProgress)
        .filter(UserGrammarProgress.user_id == current_user.id, UserGrammarProgress.concept_id == concept.id)
        .first()
    )
    return _notebook_detail_payload(
        db, current_user, concept, progress, AtelierAssetService(db), localization, locale=locale
    )


@router.patch("/notebook/{concept_id}/notes", response_model=GrammarNotebookDetailRead)
def update_grammar_notebook_notes(
    concept_id: int,
    payload: GrammarNotebookNotesRequest,
    db: Session = Depends(get_db),
    service: GrammarService = Depends(get_grammar_service),
    current_user: User = Depends(get_grammar_notebook_user),
) -> GrammarNotebookDetailRead:
    """Update personal notes without recording a review."""
    concept = db.get(GrammarConcept, concept_id)
    if not concept:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Concept {concept_id} not found")

    progress = service.get_or_create_progress(user_id=current_user.id, concept_id=concept_id)
    progress.notes = payload.notes.strip() or None
    db.add(progress)
    db.commit()
    db.refresh(progress)
    return _notebook_detail_payload(db, current_user, concept, progress, AtelierAssetService(db))


@router.get("/summary", response_model=GrammarSummaryResponse)
def get_summary(
    service: GrammarService = Depends(get_grammar_service),
    current_user: User = Depends(get_current_user),
) -> GrammarSummaryResponse:
    """Get grammar progress summary for dashboard."""
    summary = service.get_summary(user=current_user)
    rows = (
        service.db.query(UserGrammarProgress)
        .join(GrammarConcept, UserGrammarProgress.concept_id == GrammarConcept.id)
        .filter(
            UserGrammarProgress.user_id == current_user.id,
            GrammarConcept.active.is_(True),
            GrammarConcept.catalog_version == active_catalog_version(),
        )
        .all()
    )
    return GrammarSummaryResponse(**{**summary, "stage_counts": stage_counts(rows)})


# ─────────────────────────────────────────────────────────────────
# Story-Grammar Integration Endpoints
# ─────────────────────────────────────────────────────────────────

@router.get("/for-chapter/{chapter_id}", response_model=list[ChapterConceptRead])
def get_concepts_for_chapter(
    chapter_id: str,
    service: GrammarService = Depends(get_grammar_service),
    current_user: User = Depends(get_current_user),
) -> list[ChapterConceptRead]:
    """Get grammar concepts associated with a story chapter."""
    concepts = service.get_concepts_for_chapter(chapter_id=chapter_id, user=current_user)
    return [ChapterConceptRead(**c) for c in concepts]


@router.post("/mark-practiced-in-context")
def mark_practiced_in_context(
    concept_ids: list[int],
    service: GrammarService = Depends(get_grammar_service),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Mark grammar concepts as practiced in story context."""
    service.mark_concepts_practiced_in_context(user=current_user, concept_ids=concept_ids)
    return {"marked": len(concept_ids)}
