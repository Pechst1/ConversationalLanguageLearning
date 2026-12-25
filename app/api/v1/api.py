"""API router for version 1."""
from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.api.v1.endpoints import (
    achievements,
    analytics,
    anki,
    appels,
    atelier,
    audio,
    audio_session,
    auth,
    avatar,
    bilan,
    can_dos,
    daily_journey,
    dossier,
    episode_audio,
    feedback,
    forge,
    gold,
    grammar,
    graphic_novel,
    intake,
    jour,
    journal,
    line_audio,
    missions,
    notifications,
    npcs,
    placement,
    progress,
    rehearsal,
    revue,
    revue_admin,
    revue_carte,
    revue_correcteur,
    revue_radio,
    revue_relecture,
    revue_rendez_vous,
    revue_vignettes,
    revue_voix,
    serial,
    sessions,
    sessions_ws,
    stories,
    story_engine,
    users,
    vocabulary,
)
from app.api.v1.endpoints.atelier import get_atelier_user
from app.core.rate_limit import auth_rate_limit, paid_route_guard

# WP-70: the password doors are limited per IP, and every paid route per learner
# (rate + daily spend cap), at the include so the endpoint modules stay as they
# are. Each guard resolves the same user dependency its router's routes already
# use; FastAPI caches it per request, so nothing is resolved twice.
_paid = [Depends(paid_route_guard(get_current_user))]
_paid_atelier = [Depends(paid_route_guard(get_atelier_user))]

api_router = APIRouter()
api_router.include_router(auth.router, dependencies=[Depends(auth_rate_limit)])
api_router.include_router(feedback.router)
api_router.include_router(users.router)
api_router.include_router(progress.router)
api_router.include_router(can_dos.router)
api_router.include_router(sessions.router, dependencies=_paid)
api_router.include_router(sessions_ws.router)
api_router.include_router(vocabulary.router)
api_router.include_router(analytics.router)
api_router.include_router(gold.router)  # O-2 l'or on screen
api_router.include_router(achievements.router)
# The learner's avatar: free for everyone, onboarding included (no paid guard).
api_router.include_router(avatar.router)
api_router.include_router(anki.router)
api_router.include_router(audio.router, prefix="/audio", tags=["audio"], dependencies=_paid)
api_router.include_router(grammar.router)
api_router.include_router(atelier.router, dependencies=_paid_atelier)
api_router.include_router(forge.router, dependencies=_paid_atelier)  # WP-S3 La Forge
api_router.include_router(jour.router)  # Le jour: the daily session (no model call)
api_router.include_router(missions.router, dependencies=_paid_atelier)
api_router.include_router(graphic_novel.router, dependencies=_paid_atelier)
api_router.include_router(serial.router, dependencies=_paid_atelier)
api_router.include_router(audio_session.router, dependencies=_paid)
api_router.include_router(stories.router, prefix="/stories", tags=["stories"], dependencies=_paid)
api_router.include_router(npcs.router, prefix="/npcs", tags=["npcs"])
api_router.include_router(notifications.router)
# WP-91: before the journey's router, so `/daily-journeys/line-audio/…` is never
# read as a journey id.
api_router.include_router(line_audio.router, dependencies=_paid)
# Les appels: the router carries its flag check (404 while ATELIER_CALLS_ENABLED is
# off, before auth) and the paid-route guard, in that order.
api_router.include_router(appels.router)
api_router.include_router(daily_journey.router, dependencies=_paid)
api_router.include_router(dossier.router)
api_router.include_router(placement.router, dependencies=_paid)
api_router.include_router(rehearsal.router, dependencies=_paid)
api_router.include_router(journal.router, dependencies=_paid)
api_router.include_router(intake.router, dependencies=_paid_atelier)

api_router.include_router(story_engine.router)
api_router.include_router(episode_audio.router, dependencies=_paid)
# WP-119: La Revue de Romy. The router carries its own flag check (404 while
# REVUE_ENABLED is off, before auth) and the paid-route guard, in that order.
api_router.include_router(revue.router)
# WP-120: the learner's vignettes (same flag gate; a read, no paid guard).
api_router.include_router(revue_vignettes.router)
# WP-120 phase C: La Carte (same flag gate; a cached read, no paid guard).
api_router.include_router(revue_carte.router)
# WP-121 B: La Relecture (same flag gate; the POST carries the paid-route guard).
api_router.include_router(revue_relecture.router)
# «Papier · les rendez-vous» (2026-11-21): 404 unless REVUE_ENABLED and each route's own switch; reads
# and a deterministic round, no model call, no paid guard.
api_router.include_router(revue_rendez_vous.router)
# WP-122 B: Le Correcteur (its own flag, REVUE_CORRECTEUR_ENABLED; 404 before auth while off).
api_router.include_router(revue_correcteur.router)
# «Le bilan» (BILAN_ENABLED; 404 before auth while off; a read, no paid guard).
api_router.include_router(bilan.router)
# WP-122 A: La Radio (404 unless REVUE_ENABLED and REVUE_RADIO_ENABLED; no paid guard: not a PAID_ROUTE).
api_router.include_router(revue_radio.router)
# «Papier · la voix» (2026-11-22): 404 unless REVUE_ENABLED and REVUE_VOIX_ENABLED; the line route pays for speech.
api_router.include_router(revue_voix.router)
api_router.include_router(revue_admin.router)
