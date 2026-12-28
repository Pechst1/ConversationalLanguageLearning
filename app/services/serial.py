"""Serial World orchestration service."""
from __future__ import annotations

import base64
import json
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any
from uuid import UUID

from loguru import logger
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import settings
from app.db.models.graphic_novel import GraphicNovelScene
from app.db.models.mission import RealWorldMission
from app.db.models.serial import SerialEpisode, SerialThread
from app.db.models.user import User
from app.schemas.serial import EpisodeBrief
from app.services import cast_registry
from app.services.address import character_register
from app.services.atelier_rewards import AtelierRewardService
from app.services.cast_registry import card_line
from app.services.cast_voices import speech_provider_for
from app.services.chrome_language import user_chrome_language
from app.services.closing_filler import scene_fact
from app.services.episode_audio import speak_text
from app.services.graphic_novel import (
    GraphicNovelGenerationError,
    GraphicNovelScheduler,
    scene_matches_current_contract,
)
from app.services.llm_service import LLMService, estimate_tts_cost_usd, fast_reply_effort
from app.services.missions import (
    MissionScheduler,
    format_for_writer,
    reframe_slim_payload,
    register_kind,
)
from app.services.revue import feuilleton_bridge
from app.services.revue.dossier import EditorialDossier
from app.services.serial_arc_planner import (
    SEASON_FINALE_ARC_ID,
    SerialArcPlanner,
    cefr_generation_profile,
)
from app.services.serial_notifications import enqueue_serial_edition_notification

#: Bumped when episode 1's letter contract changes, so a letter already written
#: under an older one is rewritten (2: the Courrier frame and P.S. are its own).
EPISODE_ONE_CONTRACT_VERSION = 2


def _is_engine_version(value) -> bool:
    from app.services.living_story import is_engine_version

    return is_engine_version(value)


def _engine_version() -> str:
    from app.services.living_story import VERSION

    return VERSION


WORLD_BIBLE_PATH = Path(__file__).resolve().parent.parent / "prompts" / "serial" / "world_bible_paris_v2.json"
WORLD_BIBLE_V1_PATH = Path(__file__).resolve().parent.parent / "prompts" / "serial" / "world_bible_paris_v1.json"
WORLD_BIBLE_S2_PATH = Path(__file__).resolve().parent.parent / "prompts" / "serial" / "world_bible_paris_s2.json"
WORLD_BIBLE_S3_PATH = Path(__file__).resolve().parent.parent / "prompts" / "serial" / "world_bible_paris_s3.json"
# WP-98: every authored season after the first, by number. A season with no file here
# is either written by `season_writer` (behind ATELIER_SEASON_WRITER_ENABLED) or waited
# for in a named interlude with a return date — never an unbounded one.
AUTHORED_SEASON_PATHS: dict[int, Path] = {2: WORLD_BIBLE_S2_PATH, 3: WORLD_BIBLE_S3_PATH}
# Keys of a season file that are directives to the merge, not world-bible content.
SEASON_MERGE_DIRECTIVES = frozenset({"cast_updates", "cast_additions", "locations_fr"})


def _compact(value: Any, max_length: int) -> str:
    text = " ".join(str(value or "").split()).strip()
    return text if len(text) <= max_length else text[: max_length - 1].rstrip() + "…"


def _int_or(value: Any, default: int) -> int:
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


CALLBACK_SALUTATION_PREFIXES = (
    "bonjour",
    "bonsoir",
    "salut",
    "coucou",
    "hello",
    "merci",
    "monsieur",
    "madame",
)


class SerialThreadService:
    """Create and advance the lightweight story spine shared by Missions and Feuilleton."""

    STALE_GENERATION_TIMEOUT = timedelta(minutes=15)

    def __init__(self, db: Session) -> None:
        self.db = db

    async def get_or_create_thread(
        self,
        user: User,
        *,
        world_bible: dict[str, Any] | None = None,
        state: dict[str, Any] | None = None,
        news_seed: dict[str, Any] | None = None,
    ) -> SerialThread:
        self.db.execute(select(User.id).where(User.id == user.id).with_for_update())
        existing = (
            self.db.query(SerialThread)
            .filter(SerialThread.user_id == user.id, SerialThread.status == "active")
            .order_by(SerialThread.created_at.desc())
            .populate_existing()
            .with_for_update()
            .first()
        )
        if existing:
            self._sync_world_bible_assets(existing)
            return existing
        seeded_world = world_bible or self._load_world_bible()
        seeded_state = state or dict(seeded_world.get("initial_state") or {})
        seeded_news = news_seed or await self._news_seed(user)
        thread = SerialThread(
            user_id=user.id,
            status="active",
            world_bible=seeded_world,
            state=seeded_state,
            news_seed=seeded_news,
            current_episode_index=0,
        )
        self.db.add(thread)
        self.db.commit()
        self.db.refresh(thread)
        self._sync_world_bible_assets(thread)
        return thread

    def _sync_world_bible_assets(self, thread: SerialThread) -> None:
        """Upgrade active threads with locked assets and v2 arc contracts without resetting story state."""
        current = thread.world_bible if isinstance(thread.world_bible, dict) else {}
        seeded_world = self._load_world_bible()
        next_world = dict(current or {})
        changed = False
        for key in ("setting", "protagonist", "cast", "register_map", "ensemble_dynamics", "season_one_situation", "cold_open", "generation_guardrails"):
            if key not in next_world and key in seeded_world:
                next_world[key] = seeded_world[key]
                changed = True
        seeded_visual = seeded_world.get("visual_design") if isinstance(seeded_world.get("visual_design"), dict) else None
        if seeded_visual:
            synced_visual = self._visual_design_with_user_avatar_override(
                seeded_visual=seeded_visual,
                current_visual=next_world.get("visual_design") if isinstance(next_world.get("visual_design"), dict) else {},
            )
        else:
            synced_visual = None
        if synced_visual and next_world.get("visual_design") != synced_visual:
            next_world["visual_design"] = synced_visual
            changed = True
        season_number = _int_or(next_world.get("season_number"), 1)
        seeded_arcs = seeded_world.get("season_arcs") if isinstance(seeded_world.get("season_arcs"), list) else []
        if season_number <= 1 and seeded_arcs and next_world.get("season_arcs") != seeded_arcs:
            next_world["season_arcs"] = seeded_arcs
            changed = True
        if (
            season_number <= 1
            and seeded_world.get("world_bible_version")
            and next_world.get("world_bible_version") != seeded_world.get("world_bible_version")
        ):
            next_world["world_bible_version"] = seeded_world.get("world_bible_version")
            changed = True
        if changed:
            thread.world_bible = next_world
        state_changed = self._initialize_thread_story_state(thread)
        if changed or state_changed:
            self.db.add(thread)
            self.db.commit()
            self.db.refresh(thread)

    @staticmethod
    def _visual_design_with_user_avatar_override(
        *,
        seeded_visual: dict[str, Any],
        current_visual: dict[str, Any],
    ) -> dict[str, Any]:
        """Refresh locked assets while preserving the learner-owned model sheet slot."""
        next_visual = json.loads(json.dumps(seeded_visual))
        current_characters = current_visual.get("characters") if isinstance(current_visual.get("characters"), dict) else {}
        current_user = current_characters.get("user") if isinstance(current_characters, dict) else None
        if not isinstance(current_user, dict):
            return next_visual
        references = current_user.get("reference_images") if isinstance(current_user.get("reference_images"), list) else []
        has_override = any(str(item).startswith("assets/serial/characters/user/") for item in references)
        if not has_override and not current_user.get("avatar_builder"):
            return next_visual
        characters = next_visual.setdefault("characters", {})
        if isinstance(characters, dict):
            characters["user"] = current_user
        return next_visual

    async def today(self, user: User) -> dict[str, Any]:
        from app.services.living_story import _active_thread, manages_story
        if manages_story(self.db, user):
            thread = _active_thread(self.db, user)
            episode = self._current_episode(thread) if thread else None
            return {
                **(self.serialize_episode(episode) if episode else {"status": "journey_required", "kind": "feuilleton", "scene_id": None}),
                "story_engine": _engine_version(), "continue_href": "/atelier",
                "episodes_href": "/api/v1/story-engine/episodes",
                "thread": self.serialize_thread(thread) if thread else None,
                "cast": self.cast_payload(thread, language=user_chrome_language(user)) if thread else [],
                "active_cast_member": None,
            }
        thread = await self.get_or_create_thread(user)
        self.expire_stale_generations(thread)
        episode = self._current_episode(thread)
        if not episode:
            episode = await self.start_next_beat(thread)
        elif not (episode.brief_payload or {}).get("story_engine"):
            self._ensure_episode_contract(episode)
            self._supersede_incompatible_scene(episode)
        cast = self.cast_payload(thread, language=user_chrome_language(user))
        required = self._episode_required_cast(episode)
        by_id = {str(member.get("id")): member for member in cast}
        active_cast_member = next(
            (by_id[character_id] for character_id in required if character_id in by_id),
            cast[0] if cast else None,
        )
        return {
            **self.serialize_episode(episode),
            "thread": self.serialize_thread(thread),
            "cast": cast,
            "active_cast_member": active_cast_member,
        }

    def _supersede_incompatible_scene(self, episode: SerialEpisode) -> bool:
        """Detach a pre-rebuild scene from the CURRENT feuilleton episode.

        The reader refuses scenes whose prompt_version predates the current contract
        (409 feuilleton_scene_superseded). Handing such a scene_id out from today()
        stranded the learner on a spinner. A completed episode keeps its scene as
        history; an unread one drops the stale scene and goes back to "available" so
        the next open recomposes it under the current prompt.
        """
        if not episode or episode.kind != "feuilleton" or not episode.scene_id:
            return False
        if episode.status == "completed":
            return False
        scene = self.db.get(GraphicNovelScene, episode.scene_id)
        if scene is not None and scene_matches_current_contract(scene):
            return False
        logger.info(
            "Superseding incompatible feuilleton scene %s on episode %s (prompt_version=%s)",
            episode.scene_id,
            episode.id,
            getattr(scene, "prompt_version", None),
        )
        episode.scene_id = None
        if episode.status in {"generating", "delayed", "planned"}:
            episode.status = "available"
        elif episode.status != "available":
            episode.status = "available"
        self.db.commit()
        self.db.refresh(episode)
        return True

    def expire_stale_generations(
        self,
        thread: SerialThread | None = None,
        *,
        now: datetime | None = None,
        timeout: timedelta | None = None,
    ) -> int:
        cutoff = (now or datetime.now(UTC)) - (timeout or self.STALE_GENERATION_TIMEOUT)
        query = self.db.query(GraphicNovelScene).filter(
            GraphicNovelScene.status == "generating",
            GraphicNovelScene.updated_at < cutoff,
            GraphicNovelScene.serial_thread_id.isnot(None),
        )
        if thread:
            query = query.filter(GraphicNovelScene.serial_thread_id == thread.id)
        scenes = query.all()
        if not scenes:
            return 0

        for scene in scenes:
            episode = (
                self.db.query(SerialEpisode)
                .filter(SerialEpisode.thread_id == scene.serial_thread_id, SerialEpisode.scene_id == scene.id)
                .first()
            )
            script = scene.script_payload if isinstance(scene.script_payload, dict) else {}
            script_panels = script.get("panels") if isinstance(script.get("panels"), list) else []
            has_readable_edition = bool(script_panels and scene.panels)
            if has_readable_edition:
                payload = dict(script)
                payload["generation_phase"] = "ready"
                payload["art_generation_error"] = "Artwork timed out; the readable edition was recovered."
                scene.script_payload = payload
                scene.status = "available"
                scene.completed_at = now or datetime.now(UTC)
                for panel in scene.panels:
                    metadata = dict(panel.generation_metadata or {})
                    if not panel.image_url:
                        metadata["image_status"] = "failed"
                    panel.generation_metadata = metadata
                    self.db.add(panel)
                if episode and episode.status in {"writing", "generating", "delayed"}:
                    episode.status = "available"
                    episode.scene_id = scene.id
                    episode.location_id = payload.get("location_id") or episode.location_id
                    episode.hook = payload.get("hook") or episode.hook or {}
                    self.db.add(episode)
                self.db.add(scene)
                continue

            scene.status = "generation_failed"
            scene.completed_at = now or datetime.now(UTC)
            if episode and episode.status == "generating":
                episode.status = "delayed"
                episode.scene_id = None
                episode.hook = {
                    "text": "L'édition de demain est retardée.",
                    "unresolved_question": "Quand l'imprimerie relancera-t-elle l'épisode ?",
                    "teaser": "Demain : l'édition reprend dès que la salle de rédaction revient.",
                    "next_beat_kind": "feuilleton",
                }
                self.db.add(episode)
            self.db.add(scene)
        self.db.commit()
        if thread:
            self.db.refresh(thread)
        return len(scenes)

    async def start_mission_beat(self, thread: SerialThread) -> SerialEpisode:
        hook_from_previous = self._previous_hook(thread)
        episode_index = thread.current_episode_index
        brief = self._episode_brief(thread, "act")
        brief_payload = brief.model_dump(mode="json")
        self._upsert_planned_episode(
            thread=thread,
            episode_index=episode_index,
            kind="mission",
            hook_from_previous=hook_from_previous,
            brief_payload=brief_payload,
            status="available",
        )
        custom_scenario, desired_outcome, relationship, target_register = self._mission_seed(
            thread,
            hook_from_previous,
            brief_payload,
        )
        mission_format = self._mission_format_from_brief(brief_payload)
        mission = await MissionScheduler(self.db).create(
            user=thread.user,
            mission_type=self._mission_type_for_format(mission_format),
            cadence="ad_hoc",
            use_news=False,
            custom_scenario=custom_scenario,
            desired_outcome=desired_outcome,
            relationship=relationship,
            register=target_register,
            serial_thread_id=thread.id,
            episode_index=episode_index,
            stakes_level=brief.stakes_level,
        )
        if episode_index == 0:
            self._apply_episode_one_mission_contract(mission)
        else:
            self._apply_brief_mission_contract(mission=mission, thread=thread, brief_payload=brief_payload)
        episode = (
            self.db.query(SerialEpisode)
            .filter(SerialEpisode.thread_id == thread.id, SerialEpisode.episode_index == episode_index)
            .first()
        )
        if episode:
            episode.kind = "mission"
            episode.mission_id = mission.id
            episode.scene_id = None
            episode.hook_from_previous = episode.hook_from_previous or hook_from_previous or {}
            episode.brief_payload = brief_payload
        else:
            episode = SerialEpisode(
                thread_id=thread.id,
                episode_index=episode_index,
                kind="mission",
                mission_id=mission.id,
                scene_id=None,
                hook={},
                hook_from_previous=hook_from_previous or {},
                state_delta={},
                brief_payload=brief_payload,
                status="available",
            )
        self.db.add(episode)
        self.db.commit()
        self.db.refresh(episode)
        enqueue_serial_edition_notification(self.db, episode, user=thread.user)
        return episode

    def _upsert_planned_episode(
        self,
        *,
        thread: SerialThread,
        episode_index: int,
        kind: str,
        hook_from_previous: dict[str, Any] | None,
        brief_payload: dict[str, Any],
        status: str,
    ) -> SerialEpisode:
        episode = (
            self.db.query(SerialEpisode)
            .filter(SerialEpisode.thread_id == thread.id, SerialEpisode.episode_index == episode_index)
            .first()
        )
        if episode:
            episode.kind = kind
            episode.hook_from_previous = episode.hook_from_previous or hook_from_previous or {}
            episode.brief_payload = brief_payload
            episode.location_id = brief_payload.get("location_id") or episode.location_id
            episode.status = status if episode.status not in {"completed"} else episode.status
        else:
            episode = SerialEpisode(
                thread_id=thread.id,
                episode_index=episode_index,
                kind=kind,
                hook={},
                hook_from_previous=hook_from_previous or {},
                state_delta={},
                brief_payload=brief_payload,
                location_id=brief_payload.get("location_id"),
                status=status,
            )
        self.db.add(episode)
        self.db.commit()
        self.db.refresh(episode)
        return episode

    def _apply_brief_mission_contract(
        self,
        *,
        mission: RealWorldMission,
        thread: SerialThread,
        brief_payload: dict[str, Any],
    ) -> None:
        prompt = dict(mission.prompt_payload or {})
        messenger = dict(prompt.get("messenger") or {})
        addressed = self._addressed_character_from_brief(brief_payload)
        episode_label = f"Episode {int(mission.episode_index or 0) + 1}"
        cefr_profile = brief_payload.get("cefr_profile") if isinstance(brief_payload.get("cefr_profile"), dict) else {}
        min_words = int(cefr_profile.get("min_words") or prompt.get("min_words") or 35)
        register = self._register_for_character(thread, addressed)
        # #953: the planner rotates its formats by episode; the act is still its writer's
        # (Lila in tu sends no formal e-mail and no form).
        mission_format = format_for_writer(self._mission_format_from_brief(brief_payload), register)
        format_payload = self._mission_format_payload(
            mission=mission,
            thread=thread,
            brief_payload=brief_payload,
            mission_format=mission_format,
            addressed=addressed,
        )
        prompt.update(
            {
                "serial_episode_brief": brief_payload,
                "serial_character_id": addressed,
                "serial_mission_format": mission_format,
                "mission_format": mission_format,
                "mission_format_payload": format_payload,
                "experience": f"serial_{mission_format}",
                "serial_relationships": self._relationship_payload(thread=thread, character_ids=brief_payload.get("required_cast") or []),
                "target_register": register,
                "min_words": min_words,
                "conversation_instruction": (
                    f"Stay in character as {self._character_name(thread, addressed)}. "
                    "Respect the current register and use shared callbacks only if they fit naturally."
                ),
            }
        )
        prompt["messenger"] = {
            **messenger,
            "channel_label": f"{episode_label} · Act",
            "contact_name": self._character_name(thread, addressed),
            "contact_role": self._character_role(thread, addressed),
            "contact_initials": self._character_initials(thread, addressed),
            "thread_title": messenger.get("thread_title") or self._character_name(thread, addressed),
            "dispatch_note": brief_payload.get("hook_guidance") or messenger.get("dispatch_note"),
            "inbox_context": mission.brief,
            "success_signal": messenger.get("success_signal") or "The addressee has a concrete next step and the story can move.",
            "quick_replies": format_payload.get("quick_replies") or messenger.get("quick_replies") or [],
            "opening_message": format_payload.get("opening_message") or messenger.get("opening_message") or prompt.get("conversation_opening"),
            # The generated letter's P.S. belongs to another contact.
            "twist": None,
        }
        prompt["slim_payload"] = reframe_slim_payload(
            prompt.get("slim_payload"), messenger=prompt["messenger"], brief=mission.brief or ""
        )
        if mission_format == "email_formal":
            prompt["writing_title"] = format_payload.get("title") or "Formal email"
            prompt["writing_instruction"] = "Write the email with a subject, greeting, body, and closing."
            prompt["writing_placeholder"] = "Objet : ...\n\nMadame, Monsieur,\n..."
        elif mission_format == "admin_form":
            prompt["writing_title"] = format_payload.get("title") or "Administrative form"
            prompt["writing_instruction"] = "Fill the form fields in French; use complete phrases where the field asks for details."
            prompt["writing_placeholder"] = "Nom :\nAdresse :\nDemande :"
        mission.prompt_payload = prompt
        mission.stakes_level = int(brief_payload.get("stakes_level") or mission.stakes_level or 1)
        self.db.add(mission)
        self.db.commit()
        self.db.refresh(mission)

    def _ensure_episode_contract(self, episode: SerialEpisode) -> None:
        if episode.kind != "mission" or episode.episode_index != 0 or not episode.mission_id:
            return
        mission = self.db.get(RealWorldMission, episode.mission_id)
        if not mission:
            return
        payload = mission.prompt_payload or {}
        if (
            payload.get("serial_reference") == "episode-01-beat-a"
            and payload.get("serial_contract_version") == EPISODE_ONE_CONTRACT_VERSION
        ):
            return
        self._apply_episode_one_mission_contract(mission)

    def _apply_episode_one_mission_contract(self, mission: RealWorldMission) -> None:
        prompt = dict(mission.prompt_payload or {})
        messenger = dict(prompt.get("messenger") or {})
        episode_vocabulary = [
            "le radiateur",
            "le chauffage",
            "en panne",
            "emménager",
            "l'appartement",
            "réparer",
            "le propriétaire",
        ]
        mission.title = "Reach the landlord"
        mission.brief = (
            "Your first night in Paris. The radiator in your new studio is dead and the flat is freezing. "
            "Write a short message to your landlord, M. Marchand, to report the problem and get it fixed."
        )
        mission.stakes_level = 1
        mission.source_snapshot = {
            "mode": "serial_episode_01",
            "title": "Episode 1 — Le radiateur",
            "source_policy": "Fixed season opener from docs/serial-episode-01-reference.md.",
            "items": [],
            "digest": "The learner must contact M. Marchand about the broken radiator.",
            "cold_open": self._load_world_bible().get("cold_open") or {},
        }
        mission.objectives = [
            {
                "id": "intro_self",
                "label": "Say who you are and that you just moved in",
                "kind": "communication",
                "target_count": 1,
                "required": True,
                "maps_to": ["present tense", "emménager", "l'appartement"],
            },
            {
                "id": "describe_problem",
                "label": "Describe the problem concretely: the heating does not work",
                "kind": "communication",
                "target_count": 1,
                "required": True,
                "maps_to": ["ne...pas", "le radiateur", "le chauffage", "en panne"],
            },
            {
                "id": "make_request",
                "label": "Ask clearly when or if he can fix it",
                "kind": "pragmatics",
                "target_count": 1,
                "required": True,
                "maps_to": ["pouvoir + infinitive", "réparer"],
            },
            {
                "id": "formal_register",
                "label": "Use the correct formal register with M. Marchand",
                "kind": "register",
                "target_count": 1,
                "required": True,
                "maps_to": ["vous", "pourriez-vous", "je vous remercie"],
            },
        ]
        prompt.update(
            {
                "serial_reference": "episode-01-beat-a",
                "serial_contract_version": EPISODE_ONE_CONTRACT_VERSION,
                "display_title": "Le radiateur",
                "episode_title": "Episode 1 — Le radiateur",
                "serial_beat": "act",
                "serial_character_id": "landlord_marchand",
                "stakes_level": 1,
                "custom_context": {
                    "scenario": mission.brief,
                    "desired_outcome": "M. Marchand understands the heating problem and confirms a repair appointment.",
                    "relationship": "landlord_marchand",
                    "register": "vous / polite formal",
                    "source": "serial_episode_01",
                },
                "writing_title": "Reach the landlord",
                "writing_instruction": (
                    "Write the first message to M. Marchand: introduce yourself, describe the broken radiator, "
                    "ask for a repair time, and keep the register formal."
                ),
                "writing_placeholder": "Bonjour Monsieur Marchand, je viens d'emménager...",
                "min_words": int(cefr_generation_profile(getattr(mission.user, "proficiency_level", None)).get("min_words") or 35),
                "max_words": 140,
                "target_register": "vous / polite formal",
                "target_vocabulary_terms": episode_vocabulary,
            }
        )
        prompt["messenger"] = {
            **messenger,
            "channel_label": "Episode 1 · Act",
            "contact_name": "M. Marchand",
            "contact_role": "propriétaire",
            "contact_initials": "M·",
            "presence": "répond brièvement, surtout le soir",
            "time_label": "21:48",
            "thread_title": "M. Marchand · chauffage",
            "scene_anchor": "Première nuit dans le studio : le radiateur est froid, manteau encore sur les épaules",
            "twist": "Le technicien peut venir le matin, pas l'après-midi.",
            "dispatch_note": "The reply only works if M. Marchand knows who you are, what is broken, and what you need.",
            "inbox_context": mission.brief,
            "opening_message": "M. Marchand est votre propriétaire. Il répond vite, mais seulement si le message est précis et formel.",
            "ambient_cues": ["studio glacé", "radiateur froid", "premier soir à Paris"],
            "quick_replies": [
                "Bonjour Monsieur Marchand...",
                "Je viens d'emménager...",
                "Le radiateur ne fonctionne pas...",
                "Pourriez-vous le faire réparer ?",
            ],
            "success_signal": "M. Marchand confirms a repair window instead of asking for basic details.",
            "realism_rules": [
                "Use vous with M. Marchand.",
                "Name the apartment/heating problem concretely.",
                "Ask for a repair time, not just sympathy.",
            ],
            "vocabulary_focus_terms": episode_vocabulary,
        }
        prompt["slim_payload"] = reframe_slim_payload(
            prompt.get("slim_payload"), messenger=prompt["messenger"], brief=mission.brief or ""
        )
        mission.prompt_payload = prompt
        self.db.add(mission)
        self.db.commit()
        self.db.refresh(mission)

    async def start_feuilleton_beat(self, thread: SerialThread, *, retry_delayed: bool = False) -> SerialEpisode:
        hook_from_previous = self._previous_hook(thread)
        episode_index = thread.current_episode_index
        existing_episode = self._current_episode(thread)
        if existing_episode is not None:
            self._supersede_incompatible_scene(existing_episode)
        if (
            existing_episode
            and existing_episode.kind == "feuilleton"
            and existing_episode.scene_id
            and not (retry_delayed and existing_episode.status == "delayed")
        ):
            return existing_episode
        if (
            existing_episode
            and existing_episode.kind == "feuilleton"
            and existing_episode.status == "delayed"
            and not retry_delayed
        ):
            return existing_episode
        if (
            retry_delayed
            and existing_episode
            and existing_episode.kind == "feuilleton"
            and isinstance(existing_episode.brief_payload, dict)
            and existing_episode.brief_payload
        ):
            brief_payload = existing_episode.brief_payload
        else:
            brief = self._episode_brief(thread, "see")
            brief_payload = brief.model_dump(mode="json")
        episode = self._upsert_planned_episode(
            thread=thread,
            episode_index=episode_index,
            kind="feuilleton",
            hook_from_previous=hook_from_previous,
            brief_payload=brief_payload,
            status="generating",
        )
        latest_mission = self._latest_completed_mission(thread)
        # News is only fetched for episodes whose authored brief explicitly opts into a
        # news-led panel. Ordinary feuilleton episodes stay fully fictional.
        include_news_panel = bool(brief_payload.get("include_news_panel"))
        dossier: EditorialDossier | None = None
        if include_news_panel:
            # WP-119 phase 5: the week's editorial dossier, the same one La Revue reads.
            dossier = self._feuilleton_dossier(thread.user)
            thread.news_seed = self._seed_from_dossier(dossier)
            self.db.add(thread)
            self.db.commit()
        try:
            scene = await GraphicNovelScheduler(self.db).create(
                user=thread.user,
                cadence="ad_hoc",
                mission_id=latest_mission.id if latest_mission else None,
                serial_thread_id=thread.id,
                episode_index=episode_index,
                dossier=dossier,
                panel_count=6,
                story_quality="standard",
                experience_mode="study",
                force_new=True,
            )
        except GraphicNovelGenerationError as exc:
            if "serial_story_llm_unavailable" not in exc.errors:
                raise
            episode.status = "delayed"
            episode.hook = {
                "text": "L'édition de demain est retardée.",
                "unresolved_question": "Quand l'imprimerie relancera-t-elle l'épisode ?",
                "teaser": "Demain : l'édition reprend dès que la salle de rédaction revient.",
                "next_beat_kind": "feuilleton",
            }
            episode.scene_id = None
            episode.brief_payload = brief_payload
            self.db.add(episode)
            self.db.commit()
            self.db.refresh(episode)
            return episode
        location_id = (scene.script_payload or {}).get("location_id") or None
        episode = (
            self.db.query(SerialEpisode)
            .filter(SerialEpisode.thread_id == thread.id, SerialEpisode.episode_index == episode_index)
            .first()
        )
        if episode:
            episode.kind = "feuilleton"
            episode.mission_id = latest_mission.id if latest_mission else None
            episode.scene_id = scene.id
            episode.location_id = location_id
            episode.hook = (scene.script_payload or {}).get("hook") or {}
            episode.hook_from_previous = episode.hook_from_previous or hook_from_previous or {}
            episode.brief_payload = brief_payload
            episode.status = scene.status
        else:
            episode = SerialEpisode(
                thread_id=thread.id,
                episode_index=episode_index,
                kind="feuilleton",
                mission_id=latest_mission.id if latest_mission else None,
                scene_id=scene.id,
                location_id=location_id,
                hook=(scene.script_payload or {}).get("hook") or {},
                hook_from_previous=hook_from_previous or {},
                state_delta={},
                brief_payload=brief_payload,
                status=scene.status,
            )
        self.db.add(episode)
        try:
            self.db.commit()
        except IntegrityError:
            self.db.rollback()
            episode = (
                self.db.query(SerialEpisode)
                .filter(SerialEpisode.thread_id == thread.id, SerialEpisode.episode_index == episode_index)
                .first()
            )
            if not episode:
                raise
        self.db.refresh(episode)
        enqueue_serial_edition_notification(self.db, episode, user=thread.user)
        return episode

    async def apply_completion(
        self,
        thread: SerialThread,
        *,
        mission: RealWorldMission | None = None,
        scene: GraphicNovelScene | None = None,
        state_delta: dict[str, Any] | None = None,
        hook: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        thread = self._lock_story_thread(thread)
        episode = self._episode_for_completion(thread=thread, mission=mission, scene=scene)
        if not episode:
            raise ValueError("No serial episode found for completion")
        if (episode.brief_payload or {}).get("story_engine"):
            raise ValueError("Continue this story through its daily journey; reading does not complete it")
        if episode.status == "completed":
            return self.serialize_episode(episode)
        emitted_delta = state_delta or self._completion_state_delta(mission=mission, scene=scene)
        emitted_hook = hook or self._completion_hook(mission=mission, scene=scene)
        self._merge_state(thread, emitted_delta)
        self._record_story_beat(thread, episode=episode, mission=mission, scene=scene, hook=emitted_hook)
        self._apply_episode_brief_completion(thread=thread, episode=episode, mission=mission, scene=scene, hook=emitted_hook)
        episode.state_delta = emitted_delta or {}
        episode.hook = emitted_hook or {}
        episode.status = "completed"
        episode.completed_at = datetime.now(UTC)
        if scene and (scene.script_payload or {}).get("location_id"):
            episode.location_id = (scene.script_payload or {}).get("location_id")
        thread.current_episode_index = max(thread.current_episode_index, episode.episode_index + 1)
        self.db.add_all([thread, episode])
        self.db.commit()
        self.db.refresh(thread)
        self.db.refresh(episode)
        minted_collectibles = AtelierRewardService(self.db).mint_story_seal_for_serial_episode(
            user_id=thread.user_id,
            thread=thread,
            episode=episode,
            scene=scene,
        )
        self._enqueue_next_beat(thread.id)
        existing_next = self._current_episode(thread)
        if existing_next:
            payload = self.serialize_episode(existing_next)
            payload["minted_collectibles"] = minted_collectibles
            return payload
        next_kind = str((emitted_hook or {}).get("next_beat_kind") or ("mission" if thread.current_episode_index % 2 == 0 else "feuilleton"))
        return {
            "thread_id": str(thread.id),
            "episode_index": thread.current_episode_index,
            "episode_label": f"Episode {thread.current_episode_index + 1}",
            "kind": "feuilleton" if next_kind == "feuilleton" else "mission",
            "beat": "see" if next_kind == "feuilleton" else "act",
            "status": "generation_queued",
            "minted_collectibles": minted_collectibles,
        }

    def _episode_lead_image_url(self, episode: SerialEpisode) -> str | None:
        """First printed panel of the episode's scene — La Une's lead art."""
        if not episode.scene_id:
            return None
        scene = self.db.get(GraphicNovelScene, episode.scene_id)
        if scene is None or not scene.panels:
            return None
        for panel in sorted(scene.panels, key=lambda item: item.panel_index):
            url = panel.image_url or (panel.image_payload or {}).get("url")
            if isinstance(url, str) and url and not url.startswith("data:"):
                return url
        return None

    def serialize_episode(self, episode: SerialEpisode) -> dict[str, Any]:
        previously = (episode.hook_from_previous or {}).get("text") if isinstance(episode.hook_from_previous, dict) else None
        brief = episode.brief_payload or {}
        if brief.get("story_engine"):
            brief = {"story_engine": brief["story_engine"], "journey_id": brief.get("journey_id"), "required_cast": brief.get("required_cast", [])}
        return {
            "id": str(episode.id),
            "thread_id": str(episode.thread_id),
            "episode_index": episode.episode_index,
            "episode_label": f"Episode {episode.episode_index + 1}",
            "beat": "act" if episode.kind == "mission" else "see",
            "kind": episode.kind,
            "mission_id": str(episode.mission_id) if episode.mission_id else None,
            "scene_id": str(episode.scene_id) if episode.scene_id else None,
            "lead_image_url": self._episode_lead_image_url(episode),
            "hook_from_previous": episode.hook_from_previous or None,
            "previously": previously,
            "hook": episode.hook or {},
            "state_delta": episode.state_delta or {},
            "brief_payload": brief,
            "status": episode.status,
            "location_id": episode.location_id,
            "created_at": episode.created_at.isoformat() if episode.created_at else None,
            "completed_at": episode.completed_at.isoformat() if episode.completed_at else None,
        }

    def serialize_thread(self, thread: SerialThread) -> dict[str, Any]:
        episodes = sorted(thread.episodes or [], key=lambda item: item.episode_index)
        return {
            "id": str(thread.id),
            "user_id": str(thread.user_id),
            "status": thread.status,
            "world_bible": thread.world_bible or {},
            "state": {key: value for key, value in (thread.state or {}).items() if key != "living_story"},
            "news_seed": thread.news_seed or {},
            "current_episode_index": thread.current_episode_index,
            "episodes": [self.serialize_episode(episode) for episode in episodes],
            "created_at": thread.created_at.isoformat() if thread.created_at else None,
            "updated_at": thread.updated_at.isoformat() if thread.updated_at else None,
        }

    # -----------------------------------------------------------------
    # WP-44 — the Feuilleton tab's season page
    # -----------------------------------------------------------------

    def season_page(self, user: User) -> dict[str, Any]:
        """Everything the Feuilleton tab shows, read and never written.

        This is a projection, not a controller. It opens no thread, starts no
        beat, generates nothing and touches no story state: a learner who taps
        the tab must not thereby advance their own story, and the season page
        is exactly the screen someone opens out of curiosity. Where there is
        nothing yet it says so — the empty state is the honest answer, not a
        reason to manufacture an episode.

        Numbers are the season's own: the Nth engine scene of this thread is
        episode N, and the chapter number is how many chapters have been
        retired plus the one that is open.
        """

        from app.services.living_story import ENGINE_VERSION_PREFIX, STATE_KEY

        thread = self.db.scalars(
            select(SerialThread)
            .where(SerialThread.user_id == user.id, SerialThread.status == "active")
            .order_by(SerialThread.created_at.desc())
        ).first()
        world = thread.world_bible if thread and isinstance(thread.world_bible, dict) else {}
        state = thread.state if thread and isinstance(thread.state, dict) else {}
        live = state.get(STATE_KEY) or {}
        chapter = live.get("chapter") or {}

        query = select(GraphicNovelScene).where(
            GraphicNovelScene.user_id == user.id,
            GraphicNovelScene.prompt_version.like(f"{ENGINE_VERSION_PREFIX}%"),
        )
        if thread:
            query = query.where(GraphicNovelScene.serial_thread_id == thread.id)
        scenes = list(
            self.db.scalars(
                query.order_by(GraphicNovelScene.created_at.asc(), GraphicNovelScene.id.asc())
            )
        )
        numbers = {scene.id: index + 1 for index, scene in enumerate(scenes)}

        read = [
            self._season_episode_payload(scene, world, numbers[scene.id])
            for scene in reversed(scenes)
            if scene.status == "completed"
        ]
        today = next(
            (
                self._season_episode_payload(scene, world, numbers[scene.id])
                for scene in reversed(scenes)
                if scene.status not in {"completed", "abandoned", "superseded"}
            ),
            None,
        )
        commitments = [
            {"id": str(item.get("id") or ""), "text_fr": str(item.get("text_fr") or "").strip()}
            for item in (live.get("commitments") or [])
            if isinstance(item, dict)
            and item.get("status") == "open"
            and str(item.get("text_fr") or "").strip()
        ][:3]

        # WP-63: the season's long questions, with the state this life has put them
        # in. Additive and read-only, like everything else on this page: the text is
        # the world bible's French line, the state is what the story actually played.
        from app.services.living_story import threads_projection

        threads = [
            {"key": row["key"], "text_fr": row["text_fr"], "state": row["state"]}
            for row in threads_projection(world, live)
            if str(row.get("text_fr") or "").strip()
        ]

        return {
            "thread_id": str(thread.id) if thread else None,
            "season_number": _int_or(world.get("season_number"), 1),
            "chapter": {
                "number": len(live.get("resolved_chapter_questions") or []) + 1,
                "title_fr": str(chapter.get("title_fr") or "").strip(),
            }
            if chapter
            else None,
            "today": today,
            "commitments": commitments,
            "threads": threads,
            "read_episodes": read,
        }

    def _season_episode_payload(
        self, scene: GraphicNovelScene, world: dict[str, Any], number: int
    ) -> dict[str, Any]:
        """One row of the season, from the scene the learner was actually served."""

        panels = sorted(scene.panels or [], key=lambda item: item.panel_index)
        art = next((panel.image_url for panel in panels if panel.image_url), None)
        character = ""
        for panel in panels:
            for line in (panel.overlay_payload or {}).get("dialogue", []) or []:
                identifier = str((line or {}).get("character_id") or "").strip()
                if not identifier or identifier.lower() in {"toi", "you", "learner", "vous"}:
                    continue
                character = self._season_cast_name(world, identifier)
                break
            if character:
                break
        location_id = str((scene.script_payload or {}).get("location_id") or "").strip()
        return {
            "scene_id": str(scene.id),
            "number": number,
            "title_fr": scene.title,
            "brief_fr": scene.brief or "",
            "image_url": art,
            "character": character,
            "location": self._season_location_name(world, location_id),
            "status": scene.status,
        }

    @staticmethod
    def _season_cast_name(world: dict[str, Any], character_id: str) -> str:
        for member in world.get("cast", []) or []:
            if isinstance(member, dict) and str(member.get("id") or "") == character_id:
                return str(member.get("name") or "").strip() or character_id
        return character_id

    @staticmethod
    def _season_location_name(world: dict[str, Any], location_id: str) -> str:
        if not location_id:
            return ""
        # WP-50: the learner reads the French name of a place, whatever the
        # world-bible copy stored on this thread calls it.
        from app.services.living_story import LOCATION_NAMES_FR, location_display_name

        setting = world.get("setting") if isinstance(world.get("setting"), dict) else {}
        for place in (setting or {}).get("recurring_locations", []) or []:
            if isinstance(place, dict) and str(place.get("id") or "") == location_id:
                return location_display_name(place) or location_id
        return LOCATION_NAMES_FR.get(location_id) or location_id

    def episode_archive(self, thread: SerialThread) -> list[dict[str, Any]]:
        episodes = (
            self.db.query(SerialEpisode)
            .filter(SerialEpisode.thread_id == thread.id, SerialEpisode.status == "completed")
            .order_by(SerialEpisode.episode_index.asc())
            .all()
        )
        return [self._archive_episode_payload(episode) for episode in episodes]

    def _archive_episode_payload(self, episode: SerialEpisode) -> dict[str, Any]:
        title = "Episode"
        thumbnail = None
        if episode.mission_id:
            mission = self.db.get(RealWorldMission, episode.mission_id)
            if mission:
                title = mission.title
        if episode.scene_id:
            scene = self.db.get(GraphicNovelScene, episode.scene_id)
            if scene:
                title = scene.title
                first_panel = sorted(scene.panels or [], key=lambda item: item.panel_index)[0] if scene.panels else None
                thumbnail = first_panel.image_url or (first_panel.image_payload or {}).get("url") if first_panel else None
        return {
            "id": str(episode.id),
            "episode_index": episode.episode_index,
            "episode_label": f"Season 1 · Episode {episode.episode_index + 1}",
            "kind": episode.kind,
            "title": title,
            "mission_id": str(episode.mission_id) if episode.mission_id else None,
            "scene_id": str(episode.scene_id) if episode.scene_id else None,
            "thumbnail_url": thumbnail,
            "hook_text": (episode.hook or {}).get("text") or (episode.hook or {}).get("teaser") or "",
            "completed_at": episode.completed_at.isoformat() if episode.completed_at else None,
            "status": episode.status,
            "required_cast": self._episode_required_cast(episode),
            "brief_payload": self.serialize_episode(episode)["brief_payload"],
        }

    def cast_author_notes(self, thread: SerialThread) -> dict[str, dict[str, str]]:
        """The story bible's briefs per character (``role``, ``dynamic_with_user``).

        For server-side prompts only. They are written for the author and carry plot
        and planning notation, so they are kept out of :meth:`cast_payload`, whose rows
        reach the learner's screen (#298).
        """

        world = thread.world_bible if isinstance(thread.world_bible, dict) else {}
        return {
            str(member["id"]): {
                "role": str(member.get("role") or ""),
                "dynamic_with_user": str(member.get("dynamic_with_user") or ""),
            }
            for member in world.get("cast") or []
            if isinstance(member, dict) and member.get("id")
        }

    def cast_payload(self, thread: SerialThread, *, language: str | None = None) -> list[dict[str, Any]]:
        """The cast as the learner sees it. ``language`` is the interface language of
        the card line (``role``); every row is safe to send to the browser."""

        world =thread.world_bible if isinstance(thread.world_bible, dict) else {}
        relationships = (thread.state or {}).get("relationships") if isinstance((thread.state or {}).get("relationships"), dict) else {}
        visual_characters = ((world.get("visual_design") or {}).get("characters") or {}) if isinstance(world.get("visual_design"), dict) else {}
        episodes_by_character = self._cast_episode_index(thread)
        # WP-61: the living story keeps how each character feels about the learner on the
        # same thread; the cast page is where the learner gets to read it.
        living = (thread.state or {}).get("living_story")
        moods = living.get("moods") if isinstance(living, dict) and isinstance(living.get("moods"), dict) else {}
        # WP-97 «Les suites»: the engine's trust (which can fall), what each one
        # knows about the learner, and the «tu» as the scene where it happened.
        try:
            from app.services.story_archive import cast_memory

            memory = cast_memory(self.db, thread)
        except Exception:  # pragma: no cover - the trombinoscope still renders
            import logging

            logging.getLogger(__name__).exception("serial: cast memory unreadable")
            memory = {}
        # #147 (re-test 31 Oct): the Trombinoscope listed the whole season, Maître Vasseur
        # and Mme Diallo before the story had put them on a page. A person is listed once
        # the learner has met them (the season's reach, or a scene with them).
        state = thread.state if isinstance(thread.state, dict) else {}
        met = cast_registry.met_ids(state)
        rows: list[dict[str, Any]] = []
        for member in world.get("cast") or []:
            if not isinstance(member, dict) or not member.get("id"):
                continue
            character_id = str(member.get("id"))
            if (
                met is not None
                and (cast_registry.resolve_id(character_id) or character_id) not in met
                and not episodes_by_character.get(character_id)
            ):
                continue
            relationship = relationships.get(character_id, {})
            # #147 / #350: one register per person, read where the scene and the Courrier read it.
            register = "tu" if (memory.get(character_id) or {}).get("tu_since") else character_register(state, character_id)
            visual = visual_characters.get(character_id, {}) if isinstance(visual_characters, dict) else {}
            episodes = episodes_by_character.get(character_id, [])
            feeling = moods.get(character_id) if isinstance(moods.get(character_id), dict) else None
            rows.append(
                {
                    "id": character_id,
                    "name": member.get("name"),
                    # #298: the learner's line, from the cast registry in the interface
                    # language. The bible's ``role`` / ``dynamic_with_user`` are the
                    # author's briefs: see ``cast_author_notes``, never this payload.
                    "role": card_line(character_id, language) or None,
                    # WP-D8: the drawn cast shows its approved portrait; only the learner keeps a model sheet.
                    # WP-98: a character added without art (`portrait_missing`, e.g.
                    # season 3's Tiago) gets None, so the face falls back to initials.
                    "model_sheet_url": _portrait_url(character_id, member),
                    "accent_colour": visual.get("accent_colour"),
                    # WP-97. `trust` 0..5 (None until the engine has met them);
                    # `known_about_you` [{text_fr, date, scene_id}], newest first;
                    # `register` "tu"|"vous"; `tu_since` {date, scene_id}|None.
                    "trust": (memory.get(character_id) or {}).get("trust"),
                    "known_about_you": (memory.get(character_id) or {}).get("known_about_you") or [],
                    "register": register,
                    "tu_since": (memory.get(character_id) or {}).get("tu_since"),
                    "relationship": {
                        # WP-97: DEPRECATED. The only-rising count is kept for old
                        # clients (and still gates the legacy tu-switch); the one
                        # relationship meter is now `trust` above.
                        "closeness": int((relationship or {}).get("closeness") or 0),
                        "closeness_deprecated": True,
                        # WP-97: the same four facts, where older clients look.
                        "trust": (memory.get(character_id) or {}).get("trust"),
                        "known_about_you": (memory.get(character_id) or {}).get("known_about_you") or [],
                        "tu_since": (memory.get(character_id) or {}).get("tu_since"),
                        "register": register,
                        "register_switch_episode": (relationship or {}).get("register_switch_episode"),
                        "last_summary": (relationship or {}).get("last_summary") or "",
                        "callbacks": (relationship or {}).get("callbacks") or [],
                        # None until the character has been spoken to in the living story.
                        "mood": max(-2, min(2, int(feeling.get("mood") or 0))) if feeling else None,
                    },
                    "episodes": episodes,
                }
            )
        return rows

    def set_user_avatar(
        self,
        thread: SerialThread,
        *,
        mode: str,
        description: str,
        reference_images: list[str],
        avatar_builder: dict[str, Any],
    ) -> dict[str, Any]:
        world = thread.world_bible if isinstance(thread.world_bible, dict) else {}
        next_world = json.loads(json.dumps(world or {}))
        visual_design = next_world.setdefault("visual_design", {})
        characters = visual_design.setdefault("characters", {})
        state = thread.state if isinstance(thread.state, dict) else {}
        next_state = json.loads(json.dumps(state or {}))
        if mode == "pov":
            if isinstance(characters, dict):
                characters.pop("user", None)
            next_state["protagonist_mode"] = "pov"
            next_state.pop("user_avatar", None)
        else:
            safe_references = [
                str(item).strip()
                for item in reference_images[:3]
                if str(item or "").strip().startswith("assets/serial/characters/user/")
            ]
            user_design = {
                "canonical_descriptor": _compact(description, 500) or "learner protagonist model sheet chosen by the user",
                "reference_images": safe_references,
                "style_ref": safe_references[0] if safe_references else "",
                "avatar_builder": avatar_builder or {},
                "ui_token": "user",
                "accent_colour": "#1d3a8a",
            }
            if isinstance(characters, dict):
                characters["user"] = user_design
            next_state["protagonist_mode"] = "avatar"
            next_state["user_avatar"] = user_design
        thread.world_bible = next_world
        thread.state = next_state
        self.db.add(thread)
        self.db.commit()
        self.db.refresh(thread)
        world_after = thread.world_bible if isinstance(thread.world_bible, dict) else {}
        visual_after = world_after.get("visual_design") if isinstance(world_after.get("visual_design"), dict) else {}
        characters_after = visual_after.get("characters") if isinstance(visual_after.get("characters"), dict) else {}
        return {
            "thread_id": str(thread.id),
            "protagonist_mode": (thread.state or {}).get("protagonist_mode") or "pov",
            "user_character": characters_after.get("user") if isinstance(characters_after, dict) else None,
        }

    def _episode_required_cast(self, episode: SerialEpisode) -> list[str]:
        brief = episode.brief_payload if isinstance(episode.brief_payload, dict) else {}
        values = [str(item) for item in brief.get("required_cast") or [] if str(item).strip()]
        prompt_character = None
        if episode.mission_id:
            mission = self.db.get(RealWorldMission, episode.mission_id)
            prompt = mission.prompt_payload if mission and isinstance(mission.prompt_payload, dict) else {}
            prompt_character = prompt.get("serial_character_id")
        if prompt_character:
            values.append(str(prompt_character))
        return sorted(set(values))

    def _cast_episode_index(self, thread: SerialThread) -> dict[str, list[dict[str, Any]]]:
        rows: dict[str, list[dict[str, Any]]] = {}
        episodes = (
            self.db.query(SerialEpisode)
            .filter(SerialEpisode.thread_id == thread.id, SerialEpisode.status == "completed")
            .order_by(SerialEpisode.episode_index.asc())
            .all()
        )
        for episode in episodes:
            cast_ids = self._episode_required_cast(episode)
            if not cast_ids:
                continue
            archive = self._archive_episode_payload(episode)
            item = {
                "episode_index": archive["episode_index"],
                "episode_label": archive["episode_label"],
                "kind": archive["kind"],
                "title": archive["title"],
                "href": f"/serial/episode/{archive['episode_index']}",
            }
            for character_id in cast_ids:
                rows.setdefault(character_id, []).append(item)
        return rows

    @staticmethod
    def _load_world_bible() -> dict[str, Any]:
        for path in (WORLD_BIBLE_PATH, WORLD_BIBLE_V1_PATH):
            try:
                return json.loads(path.read_text(encoding="utf-8"))
            except (OSError, json.JSONDecodeError):
                continue
        return {
            "logline": "A newcomer settles into Paris.",
            "setting": {"city": "Paris", "tone": "warm, wry", "recurring_locations": []},
            "initial_state": {"heating_fixed": False, "marchand_trust": "neutral"},
            "cast": [],
            "register_map": {},
            "season_arcs": [],
        }

    def _initialize_thread_story_state(self, thread: SerialThread) -> bool:
        world = thread.world_bible if isinstance(thread.world_bible, dict) else {}
        state = dict(thread.state or {})
        changed = False

        arcs_state = dict(state.get("arcs") or {})
        for arc in world.get("season_arcs") or []:
            if not isinstance(arc, dict) or not arc.get("id"):
                continue
            arc_id = str(arc.get("id"))
            if arc_id not in arcs_state:
                arcs_state[arc_id] = {"stage": None, "stage_index": -1, "advanced_at_episode": -1}
                changed = True
        if arcs_state != state.get("arcs"):
            state["arcs"] = arcs_state
            changed = True

        cast_ids = self._main_cast_ids(world) + ["landlord_marchand"]
        cast_last_seen = dict(state.get("cast_last_seen") or {})
        for character_id in cast_ids:
            if character_id not in cast_last_seen:
                cast_last_seen[character_id] = -1
                changed = True
        if cast_last_seen != state.get("cast_last_seen"):
            state["cast_last_seen"] = cast_last_seen
            changed = True

        relationships = dict(state.get("relationships") or {})
        for character_id in cast_ids:
            if character_id not in relationships:
                relationships[character_id] = {
                    "closeness": 0,
                    "register": "vous",
                    "register_switch_episode": None,
                    "last_summary": "",
                    "callbacks": [],
                }
                changed = True
        if relationships != state.get("relationships"):
            state["relationships"] = relationships
            changed = True

        if changed:
            thread.state = state
        return changed

    @staticmethod
    def _main_cast_ids(world: dict[str, Any]) -> list[str]:
        cast = world.get("cast") if isinstance(world.get("cast"), list) else []
        return [
            str(member.get("id"))
            for member in cast
            if isinstance(member, dict) and member.get("id") not in {"user", "landlord_marchand"}
        ]

    def _episode_brief(self, thread: SerialThread, beat: str) -> EpisodeBrief:
        if int(thread.current_episode_index or 0) == 0:
            return self._episode_one_brief(thread, beat)
        brief = SerialArcPlanner(thread).plan_next_episode(beat)
        self._persist_interlude_mode(thread, brief)
        return brief

    def _persist_interlude_mode(self, thread: SerialThread, brief: EpisodeBrief) -> None:
        """Remember an entre-deux-saisons thread so the mode survives restarts."""
        if not bool(getattr(brief, "interlude", False)):
            return
        state = dict(thread.state or {})
        if state.get("interlude_mode") is True:
            return
        state["interlude_mode"] = True
        state.setdefault("season_complete", True)
        state.setdefault("interlude_since_episode", int(thread.current_episode_index or 0))
        thread.state = state
        self.db.add(thread)

    def _episode_one_brief(self, thread: SerialThread, beat: str) -> EpisodeBrief:
        normalized_beat = "see" if beat in {"see", "feuilleton"} else "act"
        return EpisodeBrief(
            episode_index=0,
            beat=normalized_beat,
            a_plot={
                "arc_id": "user_settling_in",
                "stage_id": "arrival",
                "stage_index": 0,
                "stage_summary": "The radiator problem makes Paris practical before it becomes romantic.",
                "characters": ["user", "landlord_marchand"],
                "advance_on_completion": True,
                "sets": {"user.settling_thread": "arrival"},
            },
            b_plot={"kind": "everyday", "seed": "A cold apartment makes the first French message matter."},
            required_cast=["landlord_marchand"],
            location_id="user_apartment",
            structure="bottle",
            include_news_panel=False,
            include_choice_fork=False,
            stakes_level=1,
            hook_guidance="End with the radiator problem opening the door to Le Mistral.",
            next_beat_kind="feuilleton" if normalized_beat == "act" else "mission",
            relationship_context={"landlord_marchand": (thread.state or {}).get("relationships", {}).get("landlord_marchand", {})},
        )

    def _feuilleton_dossier(self, user: User) -> EditorialDossier | None:
        """The week's editorial dossier for this learner (WP-119 phase 5), or ``None``."""

        try:
            return feuilleton_bridge.dossier_for_feuilleton(user, db=self.db)
        except Exception as exc:  # noqa: BLE001 - the edition falls back to the curated seed
            logger.bind(user_id=str(user.id)).warning("serial: no dossier for the feuilleton ({})", exc)
            return None

    @staticmethod
    def _seed_from_dossier(dossier: EditorialDossier | None) -> dict[str, Any]:
        """``thread.news_seed``: a JSON snapshot of the dossier, or the curated town texture."""

        if dossier is not None:
            return feuilleton_bridge.thread_seed(dossier)
        return {
            "mode": "serial_curated",
            "title": "Paris parle de petites urgences quotidiennes",
            "summary": "A curated town-texture seed for the serial episode.",
            "source": "Atelier serial fallback",
            "items": [],
        }

    async def _news_seed(self, user: User) -> dict[str, Any]:
        return self._seed_from_dossier(self._feuilleton_dossier(user))

    def _current_episode(self, thread: SerialThread) -> SerialEpisode | None:
        return (
            self.db.query(SerialEpisode)
            .filter(
                SerialEpisode.thread_id == thread.id,
                SerialEpisode.episode_index == thread.current_episode_index,
            )
            .first()
        )

    def current_episode(self, thread: SerialThread) -> SerialEpisode | None:
        return self._current_episode(thread)

    async def start_next_beat(self, thread: SerialThread) -> SerialEpisode:
        if (thread.state or {}).get("living_story"):
            raise ValueError("New story scenes are created through the daily journey")
        hook = self._previous_hook(thread)
        next_kind = str((hook or {}).get("next_beat_kind") or ("mission" if thread.current_episode_index % 2 == 0 else "feuilleton"))
        if next_kind == "feuilleton":
            return await self.start_feuilleton_beat(thread)
        return await self.start_mission_beat(thread)

    def _previous_hook(self, thread: SerialThread) -> dict[str, Any]:
        previous = (
            self.db.query(SerialEpisode)
            .filter(SerialEpisode.thread_id == thread.id, SerialEpisode.episode_index < thread.current_episode_index)
            .order_by(SerialEpisode.episode_index.desc())
            .first()
        )
        return previous.hook or {} if previous else {}

    def _latest_completed_mission(self, thread: SerialThread) -> RealWorldMission | None:
        episode = (
            self.db.query(SerialEpisode)
            .filter(
                SerialEpisode.thread_id == thread.id,
                SerialEpisode.kind == "mission",
                SerialEpisode.mission_id.isnot(None),
            )
            .order_by(SerialEpisode.episode_index.desc())
            .first()
        )
        return self.db.get(RealWorldMission, episode.mission_id) if episode and episode.mission_id else None

    def _episode_for_completion(
        self,
        *,
        thread: SerialThread,
        mission: RealWorldMission | None,
        scene: GraphicNovelScene | None,
    ) -> SerialEpisode | None:
        query = self.db.query(SerialEpisode).filter(SerialEpisode.thread_id == thread.id)
        if mission:
            return query.filter(SerialEpisode.mission_id == mission.id).first()
        if scene:
            return query.filter(SerialEpisode.scene_id == scene.id).first()
        return None

    @staticmethod
    def _completion_state_delta(
        *,
        mission: RealWorldMission | None,
        scene: GraphicNovelScene | None,
    ) -> dict[str, Any]:
        if mission:
            return ((mission.recap_payload or {}).get("outcome") or {}).get("state_delta") or {}
        if scene:
            branch_deltas: list[dict[str, Any]] = []
            for attempt in scene.attempts or []:
                branch = (attempt.correction_payload or {}).get("branch_outcome") or {}
                delta = branch.get("state_delta") if isinstance(branch, dict) else {}
                if isinstance(delta, dict) and delta.get("set"):
                    branch_deltas.append(delta)
            merged: dict[str, Any] = {"set": {}, "reason": "Feuilleton choices completed.", "source": {"type": "feuilleton", "id": str(scene.id)}}
            for delta in branch_deltas:
                merged["set"].update(delta.get("set") or {})
            return merged if merged["set"] else {}
        return {}

    @staticmethod
    def _completion_hook(
        *,
        mission: RealWorldMission | None,
        scene: GraphicNovelScene | None,
    ) -> dict[str, Any]:
        if mission:
            return ((mission.recap_payload or {}).get("outcome") or {}).get("hook") or {}
        if scene:
            return (scene.script_payload or {}).get("hook") or (scene.recap_payload or {}).get("hook") or {}
        return {}

    @staticmethod
    def _merge_state(thread: SerialThread, state_delta: dict[str, Any] | None) -> None:
        if not state_delta:
            return
        updates = state_delta.get("set") if isinstance(state_delta, dict) else {}
        if not isinstance(updates, dict):
            return
        merged = dict(thread.state or {})
        merged.update(updates)
        thread.state = merged

    def _apply_episode_brief_completion(
        self,
        *,
        thread: SerialThread,
        episode: SerialEpisode,
        mission: RealWorldMission | None,
        scene: GraphicNovelScene | None,
        hook: dict[str, Any] | None,
    ) -> None:
        brief = self._episode_brief_payload_for_completion(thread=thread, episode=episode)
        state = dict(thread.state or {})
        a_plot = brief.get("a_plot") if isinstance(brief.get("a_plot"), dict) else {}
        arc_id = str(a_plot.get("arc_id") or "")
        stage_id = a_plot.get("stage_id")
        try:
            stage_index = int(a_plot.get("stage_index"))
        except (TypeError, ValueError):
            stage_index = -1
        if arc_id and a_plot.get("advance_on_completion") and stage_id and stage_index >= 0:
            arcs_state = dict(state.get("arcs") or {})
            arcs_state[arc_id] = {
                "stage": str(stage_id),
                "stage_index": stage_index,
                "advanced_at_episode": episode.episode_index,
            }
            state["arcs"] = arcs_state
            for key, value in (a_plot.get("sets") or {}).items():
                state[str(key)] = value

        required_cast = [str(item) for item in brief.get("required_cast") or [] if str(item or "").strip()]
        if required_cast:
            cast_last_seen = dict(state.get("cast_last_seen") or {})
            for character_id in required_cast:
                cast_last_seen[character_id] = episode.episode_index
            state["cast_last_seen"] = cast_last_seen

        addressed = self._addressed_character_for_completion(brief=brief, mission=mission)
        if addressed:
            self._update_relationship_state(
                state=state,
                thread=thread,
                episode=episode,
                character_id=addressed,
                mission=mission,
                scene=scene,
                hook=hook,
            )

        pending = state.get("pending_register_switch")
        if isinstance(pending, dict) and pending.get("character_id") in required_cast and "offers the tu" in str(brief.get("hook_guidance") or ""):
            state.pop("pending_register_switch", None)
        if self._is_season_finale_brief(brief):
            state = self._roll_over_completed_season(thread=thread, episode=episode, state=state, brief=brief)
        thread.state = state

    def _episode_brief_payload_for_completion(self, *, thread: SerialThread, episode: SerialEpisode) -> dict[str, Any]:
        brief = episode.brief_payload if isinstance(episode.brief_payload, dict) else {}
        if isinstance(brief.get("a_plot"), dict) and brief.get("required_cast"):
            return brief

        beat = "see" if episode.kind == "feuilleton" else "act"
        original_index = thread.current_episode_index
        try:
            thread.current_episode_index = episode.episode_index
            generated = self._episode_brief(thread, beat).model_dump(mode="json")
        finally:
            thread.current_episode_index = original_index

        payload = {**generated, **brief}
        payload["episode_index"] = episode.episode_index
        if not isinstance(payload.get("a_plot"), dict):
            payload["a_plot"] = generated.get("a_plot") or {}
        if not payload.get("required_cast"):
            payload["required_cast"] = generated.get("required_cast") or []
        episode.brief_payload = payload
        self.db.add(episode)
        return payload

    @staticmethod
    def _is_season_finale_brief(brief: dict[str, Any]) -> bool:
        a_plot = brief.get("a_plot") if isinstance(brief.get("a_plot"), dict) else {}
        return bool(brief.get("season_finale") or a_plot.get("season_finale") or a_plot.get("arc_id") == SEASON_FINALE_ARC_ID)

    def _roll_over_completed_season(
        self,
        *,
        thread: SerialThread,
        episode: SerialEpisode,
        state: dict[str, Any],
        brief: dict[str, Any],
    ) -> dict[str, Any]:
        current_world = thread.world_bible if isinstance(thread.world_bible, dict) else {}
        current_season = _int_or(
            brief.get("season_number") or state.get("season_number") or current_world.get("season_number"),
            1,
        )
        next_season = current_season + 1
        next_world = self._load_next_season_world_bible(current_world=current_world, next_season=next_season)
        previous = list(state.get("previous_seasons") or [])
        previous.append(
            {
                "season_number": current_season,
                "completed_at_episode": episode.episode_index,
                "world_bible_version": current_world.get("world_bible_version"),
            }
        )
        state["previous_seasons"] = previous[-5:]
        state["season_finale_completed"] = current_season
        if not next_world:
            # No authored season follows: enter "entre deux saisons" instead of looping finales.
            state["season_complete"] = True
            state["interlude_mode"] = True
            state["interlude_since_episode"] = episode.episode_index + 1
            return state

        thread.world_bible = next_world
        state["season_number"] = next_season
        state["season_complete"] = False
        state["interlude_mode"] = False
        state.pop("interlude_since_episode", None)
        state["arcs"] = self._empty_arc_state(next_world)
        thread.state = state
        self._initialize_thread_story_state(thread)
        return dict(thread.state or state)

    def _load_next_season_world_bible(self, *, current_world: dict[str, Any], next_season: int) -> dict[str, Any]:
        season_world = self.authored_season_world_bible(next_season)
        if not season_world:
            return {}
        return self.merge_season_world_bible(current_world, season_world, next_season=next_season)

    @staticmethod
    def authored_season_world_bible(season: int) -> dict[str, Any]:
        """The authored season file for ``season`` (2, 3, …), or ``{}`` when none exists."""

        path = AUTHORED_SEASON_PATHS.get(int(season))
        if path is None:
            return {}
        try:
            loaded = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            return {}
        return loaded if isinstance(loaded, dict) else {}

    @staticmethod
    def merge_season_world_bible(
        current_world: dict[str, Any], season_world: dict[str, Any], *, next_season: int
    ) -> dict[str, Any]:
        """Lay one season file over the world the life is already in (WP-63/WP-98).

        Top-level keys replace; the cast, the places and the art are carried. Three
        directives are applied instead of copied: ``cast_updates`` (per-character
        fields that change this season, e.g. a new secret), ``cast_additions`` (a
        character who joins — never one already present) and ``locations_fr`` (the
        French name of each place, filled where the carried setting lacks one).
        """

        next_world = dict(current_world or {})
        for key, value in season_world.items():
            if key in SEASON_MERGE_DIRECTIVES:
                continue
            next_world[key] = value
        cast = [dict(member) for member in next_world.get("cast") or [] if isinstance(member, dict)]
        updates = season_world.get("cast_updates") or {}
        if isinstance(updates, dict):
            for member in cast:
                patch = updates.get(str(member.get("id")))
                if isinstance(patch, dict):
                    member.update(patch)
        known = {str(member.get("id")) for member in cast}
        for member in season_world.get("cast_additions") or []:
            if isinstance(member, dict) and member.get("id") and str(member["id"]) not in known:
                cast.append(dict(member))
                known.add(str(member["id"]))
        if cast or "cast" in next_world:
            next_world["cast"] = cast
        names_fr = season_world.get("locations_fr") or {}
        setting = next_world.get("setting")
        if isinstance(names_fr, dict) and isinstance(setting, dict):
            places = []
            for place in setting.get("recurring_locations") or []:
                if isinstance(place, dict) and place.get("id") and not place.get("name_fr"):
                    name = names_fr.get(str(place["id"]))
                    place = {**place, **({"name_fr": name} if name else {})}
                places.append(place)
            next_world["setting"] = {**setting, "recurring_locations": places}
        next_world["season_number"] = next_season
        return next_world

    @staticmethod
    def _empty_arc_state(world: dict[str, Any]) -> dict[str, dict[str, Any]]:
        arcs: dict[str, dict[str, Any]] = {}
        for arc in world.get("season_arcs") or []:
            if isinstance(arc, dict) and arc.get("id"):
                arcs[str(arc.get("id"))] = {"stage": None, "stage_index": -1, "advanced_at_episode": -1}
        return arcs

    def _update_relationship_state(
        self,
        *,
        state: dict[str, Any],
        thread: SerialThread,
        character_id: str,
        episode: SerialEpisode | None = None,
        episode_index: int | None = None,
        mission: RealWorldMission | None = None,
        scene: GraphicNovelScene | None = None,
        hook: dict[str, Any] | None = None,
        success: bool | None = None,
        summary_override: str | None = None,
        callback_override: str | None = None,
    ) -> None:
        """Single owner of relationship closeness, register and callback bounds.

        Episode completion passes the episode plus its mission/scene. A non-episode
        side effect (WP-06's daily-journey story outcome) passes ``episode_index``
        with explicit ``success`` / ``summary_override`` / ``callback_override``
        instead, so the 0..5 closeness clamp, the tu-switch eligibility rule and
        the five-callback cap stay implemented exactly once.
        """
        if episode_index is None:
            episode_index = episode.episode_index if episode else thread.current_episode_index
        relationships = dict(state.get("relationships") or {})
        entry = dict(relationships.get(character_id) or {})
        entry["closeness"] = max(0, min(5, int(entry.get("closeness") or 0)))
        entry["register"] = str(entry.get("register") or "vous")
        if success is None:
            success = self._completion_success(mission=mission, scene=scene)
        if success:
            entry["closeness"] = min(5, entry["closeness"] + 1)
        summary = summary_override or self._relationship_summary(
            mission=mission, scene=scene, hook=hook
        )
        if summary:
            entry["last_summary"] = summary
        callback = (
            callback_override
            if callback_override is not None
            else self._harvest_callback(mission=mission)
        )
        # #597: the relationship's shared callbacks are what a character may quote
        # later; a season page's «À suivre…» is nobody's memory.
        callback = scene_fact(callback)
        if callback:
            callbacks = [str(item) for item in entry.get("callbacks") or [] if str(item or "").strip()]
            if callback not in callbacks:
                callbacks.append(callback)
            entry["callbacks"] = callbacks[-5:]
        if (
            entry["closeness"] >= 3
            and entry.get("register") != "tu"
            and self._tu_eligible(thread=thread, character_id=character_id)
        ):
            entry["register"] = "tu"
            entry["register_switch_episode"] = episode_index + 1
            state["pending_register_switch"] = {
                "character_id": character_id,
                "name": self._character_name(thread, character_id),
                "episode_index": episode_index + 1,
            }
        relationships[character_id] = entry
        state["relationships"] = relationships

    @staticmethod
    def _completion_success(*, mission: RealWorldMission | None, scene: GraphicNovelScene | None) -> bool:
        if scene:
            return True
        if not mission:
            return False
        outcome_source = (((mission.recap_payload or {}).get("outcome") or {}).get("state_delta") or {}).get("source") or {}
        try:
            score = float(outcome_source.get("score_0_4"))
        except (TypeError, ValueError):
            score = 0.0
        for attempt in mission.attempts or []:
            score = max(score, float(attempt.score_0_4 or 0.0))
        return score >= 3

    @staticmethod
    def _relationship_summary(
        *,
        mission: RealWorldMission | None,
        scene: GraphicNovelScene | None,
        hook: dict[str, Any] | None,
    ) -> str:
        if mission:
            reply = ((mission.recap_payload or {}).get("outcome") or {}).get("reply_text")
            if reply:
                return _compact(reply, 220)
        if scene and scene.title:
            return _compact(f"You shared the episode '{scene.title}'.", 220)
        return _compact((hook or {}).get("text"), 220)

    def _harvest_callback(self, *, mission: RealWorldMission | None) -> str:
        if not mission:
            return ""
        candidates: list[str] = []
        for attempt in sorted(mission.attempts or [], key=lambda item: item.created_at):
            text = (attempt.answer_payload or {}).get("text") or (attempt.answer_payload or {}).get("answer")
            if text:
                candidates.append(str(text))
        for turn in sorted(mission.turns or [], key=lambda item: item.turn_index):
            if turn.role == "user" and turn.text:
                candidates.append(turn.text)
        if not candidates:
            return ""
        return self._extract_callback_phrase(candidates[-1])

    def _extract_callback_phrase(self, text: str) -> str:
        candidate = _compact(text, 700)
        if not candidate or not settings.ATELIER_LLM_ENABLED or not (settings.OPENAI_API_KEY or settings.ANTHROPIC_API_KEY):
            return ""
        try:
            result = LLMService().generate_chat_completion(
                [
                    {
                        "role": "user",
                        "content": (
                            "Learner message:\n"
                            f"{candidate}\n\n"
                            "Return exactly one memorable, funny, or reusable phrase from the learner's message "
                            "that friends could later quote back as an in-joke. Use at most 6 words. "
                            "Do not return greetings, names, polite openers, or generic task wording. "
                            "Return NONE if there is no distinctive phrase."
                        ),
                    }
                ],
                system_prompt="You extract tiny callback phrases for an episodic language-learning story.",
                temperature=0,
                max_tokens=24,
                model=settings.OPENAI_MISSION_FAST_MODEL if settings.OPENAI_API_KEY else None,
                **(fast_reply_effort(settings.OPENAI_MISSION_FAST_MODEL) if settings.OPENAI_API_KEY else {}),
                request_timeout=8,
                disable_retries=True,
            )
        except Exception as exc:  # noqa: BLE001 - callback capture is optional story color
            logger.debug("Serial callback extraction skipped", error=str(exc))
            return ""
        return self._clean_callback_phrase(result.content)

    @staticmethod
    def _clean_callback_phrase(value: str) -> str:
        phrase = str(value or "").strip().strip("\"'“”‘’«»")
        phrase = _compact(phrase, 80)
        if not phrase or phrase.upper() == "NONE":
            return ""
        words = [word.strip(" ,.;:!?\"'()[]“”‘’«»") for word in phrase.split() if word.strip(" ,.;:!?\"'()[]“”‘’«»")]
        if not words or len(words) > 6:
            return ""
        normalized = " ".join(words).lower()
        if any(normalized.startswith(prefix) for prefix in CALLBACK_SALUTATION_PREFIXES):
            return ""
        return " ".join(words)

    # --- WP-G3: rolling "story so far" memory (lifetime continuity) ---
    STORY_SO_FAR_MAX = 12

    def _record_story_beat(
        self,
        thread: SerialThread,
        *,
        episode: SerialEpisode,
        mission: RealWorldMission | None,
        scene: GraphicNovelScene | None,
        hook: dict[str, Any] | None,
    ) -> None:
        """Append a short beat summary so long-running threads stay coherent without
        replaying full history into the generator. Capped to the last N beats."""
        beat_kind = "You acted" if mission else "You saw"
        if mission:
            title = mission.title or "a message"
            summary = ((mission.recap_payload or {}).get("outcome") or {}).get("reply_text") or ""
        else:
            title = (scene.title if scene else "") or "an episode"
            summary = ""
        hook_text = (hook or {}).get("text") or ""
        line = f"Ep {episode.episode_index + 1} · {beat_kind}: {title}."
        if summary:
            line += f" Outcome: {_compact(str(summary), 120)}"
        if hook_text:
            line += f" Left on: {hook_text}"
        state = dict(thread.state or {})
        history = list(state.get("story_so_far") or [])
        history.append(_compact(line, 240))
        state["story_so_far"] = history[-self.STORY_SO_FAR_MAX :]
        state["episodes_completed"] = int(state.get("episodes_completed") or 0) + 1
        thread.state = state

    # --- WP-06: daily-journey story outcomes (side scenes, never episode completion) ---
    JOURNEY_OUTCOME_STATE_KEY = "journey_outcomes"
    JOURNEY_OUTCOME_MAX = 20

    @staticmethod
    def _journey_source_prefix(source_key: str) -> str:
        """``journey:{journey_id}:`` — the once-per-journey dedup scope.

        The frozen source-key grammar is ``journey:{journey_id}:{effect}``, so
        the first two segments identify the journey whatever effect name the
        caller chose. One journey may warm a relationship once, not once per
        effect label.
        """
        parts = str(source_key or "").split(":")
        return ":".join(parts[:2]) + ":" if len(parts) >= 3 else ""

    def journey_outcome_record(
        self, thread: SerialThread, *, source_key: str
    ) -> dict[str, Any] | None:
        """The already-applied ledger entry for this journey's effect, or ``None``.

        Matches the exact key first, then any entry from the same journey, so a
        replayed finish cannot apply a second consequence under a different
        effect label.
        """
        ledger = (thread.state or {}).get(self.JOURNEY_OUTCOME_STATE_KEY)
        if not isinstance(ledger, dict):
            return None
        entry = ledger.get(source_key)
        if isinstance(entry, dict):
            return dict(entry)
        prefix = self._journey_source_prefix(source_key)
        if not prefix:
            return None
        for key, value in ledger.items():
            if str(key).startswith(prefix) and isinstance(value, dict):
                return dict(value)
        return None

    def bindable_journey_episode(
        self, thread: SerialThread, episode_id: str | UUID | None
    ) -> SerialEpisode | None:
        """The episode a journey side scene may still *reference*, or ``None``.

        Reuses the reader's existing safeguards instead of forking them: an episode
        the thread has moved past, a completed one, one that is not readable yet, a
        feuilleton whose scene predates the current prompt contract
        (:func:`scene_matches_current_contract`), and a season finale are all
        refused. A refused episode does not cancel the outcome — the callback is
        still recorded on the thread, just without an episode reference.
        """
        if not episode_id:
            return None
        try:
            resolved_id = episode_id if isinstance(episode_id, UUID) else UUID(str(episode_id))
        except (TypeError, ValueError):
            return None
        episode = self.db.get(SerialEpisode, resolved_id)
        if episode is None or episode.thread_id != thread.id:
            return None
        if episode.episode_index != thread.current_episode_index:
            return None
        if episode.status != "available":
            return None
        if episode.kind == "feuilleton" and episode.scene_id:
            scene = self.db.get(GraphicNovelScene, episode.scene_id)
            if not scene_matches_current_contract(scene):
                return None
        if self._is_season_finale_brief(episode.brief_payload or {}):
            return None
        return episode

    def _record_journey_beat(self, state: dict[str, Any], *, line: str) -> None:
        """Append a side-scene line to the rolling memory.

        Deliberately does **not** touch ``episodes_completed``: a daily journey is
        not an episode, so it must never inflate the serial's completion count.
        """
        history = list(state.get("story_so_far") or [])
        history.append(_compact(line, 240))
        state["story_so_far"] = history[-self.STORY_SO_FAR_MAX :]

    def apply_journey_story_outcome(
        self,
        thread: SerialThread,
        *,
        source_key: str,
        outcome_key: str,
        character_id: str,
        summary: str | None = None,
        callback: str | None = None,
        episode_id: str | UUID | None = None,
        success: bool = True,
        beat_line: str | None = None,
    ) -> dict[str, Any]:
        """Record one daily-journey consequence in the canonical serial memory.

        Exactly once per ``source_key``, without committing — the daily-journey
        state machine owns the transaction. This is a *side scene*: it updates the
        relationship (through the shared bounds in
        :meth:`_update_relationship_state`) and the rolling memory, and it never
        completes an episode, advances ``current_episode_index``, moves an arc
        stage, or rolls a season over.
        """
        thread = self._lock_story_thread(thread)
        state = json.loads(json.dumps(thread.state or {}))
        ledger = dict(state.get(self.JOURNEY_OUTCOME_STATE_KEY) or {})
        existing = self.journey_outcome_record(thread, source_key=source_key)
        if isinstance(existing, dict):
            return {
                "applied": True,
                "already_applied": True,
                "outcome_key": str(existing.get("outcome_key") or outcome_key),
                "thread_id": str(thread.id),
                "episode_id": existing.get("episode_id"),
                "callback": existing.get("callback"),
            }

        episode = self.bindable_journey_episode(thread, episode_id)
        cleaned_callback = self._clean_callback_phrase(callback or "")
        self._update_relationship_state(
            state=state,
            thread=thread,
            character_id=character_id,
            episode_index=episode.episode_index if episode else thread.current_episode_index,
            success=success,
            summary_override=_compact(summary, 220) if summary else None,
            callback_override=cleaned_callback,
        )
        if beat_line:
            self._record_journey_beat(state, line=beat_line)

        record = {
            "source_key": source_key,
            "outcome_key": outcome_key,
            "character_id": character_id,
            "episode_id": str(episode.id) if episode else None,
            "callback": cleaned_callback or None,
            "applied_at": datetime.now(UTC).isoformat(),
        }
        ledger[source_key] = record
        state[self.JOURNEY_OUTCOME_STATE_KEY] = dict(
            list(ledger.items())[-self.JOURNEY_OUTCOME_MAX :]
        )
        thread.state = state
        self.db.add(thread)
        return {
            "applied": True,
            "already_applied": False,
            "outcome_key": outcome_key,
            "thread_id": str(thread.id),
            "episode_id": record["episode_id"],
            "callback": record["callback"],
        }

    @staticmethod
    def _story_so_far_text(thread: SerialThread) -> str:
        history = (thread.state or {}).get("story_so_far") or []
        return " ".join(str(item) for item in history[-6:])

    @staticmethod
    def _stakes_level(thread: SerialThread) -> int:
        completed = [episode for episode in thread.episodes or [] if episode.kind == "mission"]
        return max(1, min(3, 1 + len(completed) // 2))

    def _mission_seed(
        self,
        thread: SerialThread,
        hook: dict[str, Any],
        brief_payload: dict[str, Any] | None = None,
    ) -> tuple[str, str, str, str]:
        if thread.current_episode_index == 0:
            return (
                "Your first night in Paris. The radiator in your new studio is dead. Write a short formal message to the landlord to report the heating problem and ask for a repair time.",
                "The landlord understands the problem and confirms a repair appointment.",
                "landlord_marchand",
                "vous / polite formal",
            )
        brief = brief_payload or {}
        addressed = self._addressed_character_from_brief(brief)
        a_plot = brief.get("a_plot") if isinstance(brief.get("a_plot"), dict) else {}
        b_plot = brief.get("b_plot") if isinstance(brief.get("b_plot"), dict) else {}
        teaser = hook.get("teaser") or hook.get("text") or "Continue the thread with a concrete message."
        recap = self._story_so_far_text(thread)
        prefix = f"Story so far: {recap} " if recap else ""
        stage = a_plot.get("stage_summary") or "Move the relationship one concrete step forward."
        b_seed = b_plot.get("seed") or "Keep one everyday Paris complication alive."
        target_name = self._character_name(thread, addressed)
        return (
            (
                f"{prefix}The last episode ended here: {teaser} Write the next French message to {target_name}. "
                f"Advance this A-plot beat: {stage} Keep the B-plot as texture: {b_seed}"
            ),
            f"{target_name} understands what you propose and knows the next concrete step.",
            addressed,
            self._register_for_character(thread, addressed),
        )

    @staticmethod
    def _mission_format_from_brief(brief_payload: dict[str, Any] | None) -> str:
        raw = str((brief_payload or {}).get("mission_format") or "chat_message").strip()
        allowed = {"chat_message", "voicemail_reply", "email_formal", "admin_form", "phone_call"}
        return raw if raw in allowed else "chat_message"

    @staticmethod
    def _mission_type_for_format(mission_format: str) -> str:
        if mission_format == "phone_call":
            return "conversation"
        return "message"

    def _mission_format_payload(
        self,
        *,
        mission: RealWorldMission,
        thread: SerialThread,
        brief_payload: dict[str, Any],
        mission_format: str,
        addressed: str,
    ) -> dict[str, Any]:
        contact = self._character_name(thread, addressed)
        register = self._register_for_character(thread, addressed)
        stage = ""
        a_plot = brief_payload.get("a_plot") if isinstance(brief_payload.get("a_plot"), dict) else {}
        if a_plot:
            stage = str(a_plot.get("stage_summary") or "")
        if mission_format == "voicemail_reply":
            voicemail_text = (
                f"Salut, c'est {contact}. J'ai besoin d'une reponse claire aujourd'hui. "
                f"{stage or mission.brief} Tu peux me dire ce que tu proposes ?"
            )
            return {
                "kind": "voicemail_reply",
                "title": "Voice note",
                "caller": contact,
                "transcript_hidden": True,
                "transcript": voicemail_text,
                "opening_message": "[Voice note]",
                "audio_payload": self._mission_voice_audio_payload(
                    text=voicemail_text,
                    voice=self._voice_for_character(thread, addressed),
                ),
                "quick_replies": [
                    "Je viens d'ecouter votre message...",
                    "Je peux vous repondre clairement :",
                    "Voici ce que je propose...",
                ],
            }
        if mission_format == "email_formal":
            formal = register_kind(register) == "formal"
            salutation = "Madame, Monsieur," if formal else f"Bonjour {contact},"
            return {
                "kind": "email_formal",
                "title": "Formal email",
                "to": contact,
                "subject": f"Suite a notre episode {int(mission.episode_index or 0) + 1}",
                "salutation": salutation,
                "closing": "Cordialement," if formal else "A bientot,",
                "required_parts": ["subject", "salutation", "specific request", "next step", "closing"],
                "opening_message": f"{contact} attend un email structure, pas un simple SMS.",
                "quick_replies": [salutation, "Je vous ecris au sujet de...", "Serait-il possible de..."],
            }
        if mission_format == "admin_form":
            return {
                "kind": "admin_form",
                "title": "French form",
                "agency": "Bureau des petites urgences parisiennes",
                "fields": [
                    {"id": "nom", "label": "Nom complet", "type": "text", "required": True},
                    {"id": "adresse", "label": "Adresse a Paris", "type": "text", "required": True},
                    {"id": "motif", "label": "Motif de la demande", "type": "short_text", "required": True},
                    {"id": "details", "label": "Details utiles", "type": "long_text", "required": True},
                    {"id": "disponibilite", "label": "Disponibilites", "type": "short_text", "required": False},
                ],
                "free_text_field": "details",
                "opening_message": "Le guichet veut des champs clairs et une phrase complete pour la demande.",
                "quick_replies": ["Motif : ...", "Je souhaite...", "Mes disponibilites sont..."],
            }
        if mission_format == "phone_call":
            return {
                "kind": "phone_call",
                "title": "Phone call",
                "enabled": False,
                "opening_message": f"{contact} decroche; garde la reponse courte et orale.",
                "quick_replies": ["Bonjour, je vous appelle parce que...", "Je voulais confirmer...", "Merci, je repete :"],
            }
        return {
            "kind": "chat_message",
            "title": "Chat message",
            "opening_message": None,
            "quick_replies": [],
        }

    def _voice_for_character(self, thread: SerialThread, character_id: str) -> str:
        member = self._cast_member(thread, character_id) or {}
        voice = member.get("voice") if isinstance(member.get("voice"), dict) else {}
        return str(voice.get("id") or voice.get("provider_voice") or "nova")

    @staticmethod
    def _mission_voice_audio_payload(*, text: str, voice: str) -> dict[str, Any]:
        if not settings.FEUILLETON_AUDIO_ENABLED:
            return {"status": "skipped", "reason": "mission_voice_tts_disabled", "text": text, "voice": voice}
        try:
            spoken = speak_text(
                LLMService(),
                text=text,
                voice=voice,
                character_id=f"voice:{voice}",
                band=None,
                model=settings.FEUILLETON_AUDIO_TTS_MODEL,
            )
            if not spoken.audio:
                raise RuntimeError("no audio came back")
        except Exception as exc:
            logger.warning("Serial mission voicemail TTS failed", error=str(exc))
            return {"status": "failed", "reason": str(exc), "text": text, "voice": voice}
        encoded = base64.b64encode(spoken.audio).decode("ascii")
        return {
            "status": "available",
            "url": f"data:audio/mpeg;base64,{encoded}",
            "content_type": "audio/mpeg",
            "provider": speech_provider_for(spoken.model),
            "model": spoken.model,
            "voice": voice,
            "text": text,
            "char_count": len(text),
            "estimated_cost_usd": estimate_tts_cost_usd(spoken.model, len(text)),
        }

    @staticmethod
    def _addressed_character_from_brief(brief_payload: dict[str, Any] | None) -> str:
        brief = brief_payload or {}
        required_cast = [str(item) for item in brief.get("required_cast") or [] if str(item or "").strip()]
        for preferred in ("landlord_marchand", "romy_tremblay", "lila_bonnet", "marin_leveque", "augustin_de_roncourt", "margaux_barman"):
            if preferred in required_cast:
                return preferred
        return required_cast[0] if required_cast else "margaux_barman"

    def _addressed_character_for_completion(
        self,
        *,
        brief: dict[str, Any],
        mission: RealWorldMission | None,
    ) -> str:
        if mission:
            prompt = mission.prompt_payload or {}
            if prompt.get("serial_character_id"):
                return str(prompt.get("serial_character_id"))
        return self._addressed_character_from_brief(brief)

    def _relationship_payload(self, *, thread: SerialThread, character_ids: list[Any]) -> dict[str, Any]:
        relationships = (thread.state or {}).get("relationships") if isinstance((thread.state or {}).get("relationships"), dict) else {}
        return {
            str(character_id): relationships.get(
                str(character_id),
                {
                    "closeness": 0,
                    "register": character_register(thread.state if isinstance(thread.state, dict) else None, str(character_id)),
                    "callbacks": [],
                },
            )
            for character_id in character_ids
        }

    def _register_for_character(self, thread: SerialThread, character_id: str) -> str:
        if character_id == "landlord_marchand" or character_id.startswith("office_"):
            return "vous / polite formal"
        if character_register(thread.state if isinstance(thread.state, dict) else None, character_id) == "tu":
            return "tu / warm informal"
        return "vous / cautious newcomer"

    def _tu_eligible(self, *, thread: SerialThread, character_id: str) -> bool:
        if character_id in {"landlord_marchand", "user"}:
            return False
        member = self._cast_member(thread, character_id)
        raw = str((member or {}).get("register_with_user") or "").lower()
        return "tu" in raw or character_id in self._main_cast_ids(thread.world_bible or {})

    def _character_name(self, thread: SerialThread, character_id: str) -> str:
        member = self._cast_member(thread, character_id)
        if member and member.get("name"):
            return str(member.get("name"))
        return cast_registry.display_name(character_id, character_id.replace("_", " ").title())

    def _character_role(self, thread: SerialThread, character_id: str) -> str:
        # #265: the registry's role, the one every other surface prints; the bible's
        # `role` is a paragraph for the director, not a header for the learner.
        from app.services.cast_registry import role

        if role(character_id):
            return role(character_id)
        member = self._cast_member(thread, character_id)
        if member and member.get("role"):
            return _compact(member.get("role"), 80)
        return "propriétaire" if character_id == "landlord_marchand" else "Paris thread"

    def _character_initials(self, thread: SerialThread, character_id: str) -> str:
        name = self._character_name(thread, character_id)
        parts = [part for part in name.replace("«", " ").replace("»", " ").split() if part[:1].isalpha()]
        return "·".join(part[:1].upper() for part in parts[:2]) or "S"

    @staticmethod
    def _cast_member(thread: SerialThread, character_id: str) -> dict[str, Any] | None:
        world = thread.world_bible if isinstance(thread.world_bible, dict) else {}
        for member in world.get("cast") or []:
            if isinstance(member, dict) and member.get("id") == character_id:
                return member
        return None

    def _enqueue_next_beat(self, thread_id: UUID) -> None:
        thread = self.db.get(SerialThread, thread_id)
        if thread and (thread.state or {}).get("living_story"):
            return
        try:
            from app.tasks.serial_generation import create_next_serial_beat

            create_next_serial_beat.delay(str(thread_id))
        except Exception as exc:  # pragma: no cover - broker-less dev/test fallback
            logger.info("Serial next beat queued for lazy generation", thread_id=str(thread_id), error=str(exc))

    def _lock_story_thread(self, thread: SerialThread) -> SerialThread:
        """Use the same owner → thread lock order as the living-story writer."""
        self.db.execute(select(User.id).where(User.id == thread.user_id).with_for_update())
        # A caller can apply several outcomes within one transaction. Persist those
        # pending changes before populate_existing refreshes the identity-map row.
        self.db.flush()
        return self.db.scalars(select(SerialThread).where(SerialThread.id == thread.id)
                               .with_for_update().execution_options(populate_existing=True)).one()


__all__ = ["SerialThreadService"]


_WEB_PUBLIC = Path(__file__).resolve().parents[2] / "web-frontend" / "public"


def _portrait_url(character_id: str, member: dict[str, Any]) -> str | None:
    """The cast member's approved portrait, or None when there is no art for them."""

    if character_id == "user":
        return f"/assets/serial/characters/{character_id}/model-sheet.webp"
    if member.get("portrait_missing"):
        return None
    relative = f"assets/serial/characters/{character_id}/portrait-neutral.webp"
    if _WEB_PUBLIC.is_dir() and not (_WEB_PUBLIC / relative).is_file():
        return None
    return "/" + relative
