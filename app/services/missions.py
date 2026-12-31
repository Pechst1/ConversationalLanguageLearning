"""Real-world scenario mission services."""
from __future__ import annotations

import hashlib
import json
import re
import unicodedata
from datetime import UTC, date, datetime, timedelta
from types import SimpleNamespace
from typing import Any
from uuid import UUID

from loguru import logger
from sqlalchemy import and_, or_
from sqlalchemy.orm import Session, object_session

from app.config import settings
from app.core.observability import outline, ruled
from app.db.models.atelier import AtelierSession
from app.db.models.error import UserError
from app.db.models.grammar import GrammarConcept, GrammarConceptLocalization
from app.db.models.mission import RealWorldMission, RealWorldMissionAttempt, RealWorldMissionTurn
from app.db.models.serial import SerialEpisode, SerialThread
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.db.savepoint import best_effort
from app.services import (
    cast_registry,
    correction_contract,
    learner_facts,
    scene_ledger,
    scene_record,
    slip_concept,
    verdict_cutover,
    verdict_ledger,
    verdicts,
)
from app.services import story_correspondence as courrier
from app.services.address import address_instruction, known_register, relation_register
from app.services.answer_acceptance import is_preference_swap
from app.services.atelier_assets import AtelierAssetService
from app.services.atelier_rewards import AtelierRewardService
from app.services.cast_roles import ROLES as CAST_ROLES
from app.services.cast_roles import role_of
from app.services.chrome_language import user_mother_tongue

# WP-64 — every write into `thread.state["living_story"]` on behalf of a letter
# goes through this module, and nothing here reaches into that ledger directly.
from app.services.concept_titles import concept_title, concept_title_fr
from app.services.daily_words import DailyWordSlateService
from app.services.error_memory import ErrorMemoryService, serialize_error_memory
from app.services.forge_item_validator import cast_names, reaction_problems
from app.services.glosses import (
    DEFAULT_GLOSS_LANGUAGE,
    EXPLANATION_LANGUAGE_NAMES,
    gloss_from_map,
    gloss_payload,
    normalize_language,
    resolve_gloss,
    word_gloss,
)
from app.services.learner_copy import copy_language, learner_text
from app.services.letter_voice import (
    above_band_tenses,
    band_style_line,
    contradicted_things,
    register_word,
    situation_problem,
    tense_way_out,
    voice_problems,
)
from app.services.llm_service import LLMProviderError, LLMService, fast_reply_effort
from app.services.news_service import NewsService
from app.services.pragmatics import address_markers, address_register
from app.services.progress import ProgressService
from app.services.serial_arc_planner import cefr_generation_profile
from app.services.vocabulary import outgoing_tags, shown_to
from app.services.vocabulary_coverage import (
    VocabularyCoverageService,
    normalize_category,
    primary_category,
)
from app.services.vocabulary_credit import (
    LETTER_OMISSION_POLICY,
    UNUSED_TARGET_EVENT,
    UNUSED_TARGET_EVENT_TYPES,
    VocabularyCreditService,
)
from app.services.word_match import target_occurs_in
from app.utils.timestamps import local_clock, utc_iso

MISSION_CORRECTION_PROMPT_VERSION = "mission-correction-v2"

#: WP-138 — a provider erratum whose type only says a target was not used. Such a
#: row is target practice that did not happen, never a language error.
_TARGET_ABSENCE_MARKERS = ("missing_target", "target_missing", "unused_target", "target_unused", "target_not_used")
MISSION_FAST_CORRECTION_PROMPT_VERSION = "mission-correction-fast-v1"
MISSION_TEMPLATES = ("message", "explain_plan", "news_summary", "travel_work", "conversation")
MISSION_FUEL_SOURCES = ("vocab", "theme", "news_seed")

#: Every shape a letter can arrive in. The frontend renders all five.
MISSION_FORMATS = ("chat_message", "voicemail_reply", "email_formal", "admin_form", "phone_call")

#: The shapes the seeded format die may deal *against* a channel's natural one.
#: `admin_form` needs its own paperwork and `phone_call` opens a live-voice UI, so
#: neither is handed out as a surprise: they arrive only from their own channels.
MISSION_FORMAT_ALTERNATIVES = ("chat_message", "email_formal", "voicemail_reply")


# ---------------------------------------------------------------------------
# WP-125B — credible fallback letters
# ---------------------------------------------------------------------------
#
# The canned letters below are what a learner reads whenever the model cannot
# write one (and, provider-off, every day). The review found them repeated —
# «Plus de pain blanc» six times in a month to a B1 learner — and far below the
# learner — the same A1 bread question sent to a C1 learner. Three rules now
# decide whether a fallback letter is sent at all; when none passes, the day has
# no new letter rather than a repeat:
#
# * **level** — every fallback letter carries the band it is written at. A
#   *closed* letter (one question, one transaction) reaches one band above its
#   own; an *open* one (the learner tells their own story at any length) two.
#   Nothing is sent to a learner beyond its reach.
# * **recency** — a request the learner completed in the last
#   ``COMPLETED_REQUEST_DAYS`` is not asked again (by any letter, generated or
#   not), and a canned letter is not reprinted within ``CANNED_REUSE_DAYS``. A
#   deliberate follow-up is allowed only with its own authored text, which names
#   the earlier exchange (``follow_ups``); without one the affair ends quietly.
# * **story** — while a season is running, a canned letter whose premise the
#   season contradicts (``season_safe: False``: a job, a cat, a friend who already
#   says «tu») is not sent; the season's cast and registers stand.

#: The CEFR bands a letter is written at and a learner is placed in (C1 ends the scale).
LETTER_BANDS: tuple[str, ...] = ("A1", "A2", "B1", "B2", "C1")
#: How far above its own band a letter stays credible: a closed request one band,
#: an open invitation (the learner's own account, any length) two.
CLOSED_LETTER_REACH = 1
OPEN_LETTER_REACH = 2
#: And how far above the learner a letter may be written: one band of stretch.
LETTER_STRETCH = 1
#: A completed request is not asked again within this many days (unless as a follow-up).
COMPLETED_REQUEST_DAYS = 7
#: A canned letter's exact text is not reprinted within this many days.
CANNED_REUSE_DAYS = 28
#: #777 / #994: a situation (a letter's request: the shop, the size problem) the learner
#: has had is not served again, whoever writes it, while one they have not had is in
#: reach; then the one served longest ago. The model is handed the situation's title,
#: contact and opening, so its letter on a played situation is that letter again. A
#: 28-day window used to end this: on day 35 «Trois jours sans internet» counted as
#: never played and came back under its own title (#994).
#: #777: words of general use fit any letter; a topical word (food, clothes, a place)
#: fits only a situation of its own topic.
GENERAL_WORD_CATEGORIES = frozenset(
    {"verbs", "adjectives_adverbs", "function_words", "uncategorized", "time_calendar", "communication"}
)
#: Where the fit of a letter is stamped on its ``prompt_payload``.
LETTER_FIT_KEY = "letter_fit"


def letter_band_index(value: Any) -> int:
    """``A1`` → 0 … ``C1`` → 4; C2 counts as C1, anything unreadable as A1."""

    code = str(value or "").strip().upper()[:2]
    if code == "C2":
        code = "C1"
    return LETTER_BANDS.index(code) if code in LETTER_BANDS else 0


def letter_reach(level: Any, *, open_ended: bool = False) -> str:
    """The highest learner band a letter written at ``level`` stays credible for."""

    reach = letter_band_index(level) + (OPEN_LETTER_REACH if open_ended else CLOSED_LETTER_REACH)
    return LETTER_BANDS[min(len(LETTER_BANDS) - 1, reach)]


def letter_reaches(level: Any, learner_band: Any, *, open_ended: bool = False) -> bool:
    return letter_band_index(learner_band) <= letter_band_index(letter_reach(level, open_ended=open_ended))


class NoCredibleLetter(Exception):
    """No letter today: every fallback left is a repeat, below the learner, or off-story."""

    def __init__(self, reason: str, *, chain_id: str | None = None) -> None:
        super().__init__(reason)
        self.reason = reason
        self.chain_id = chain_id


def letter_printed_lines(item: dict[str, Any]) -> list[str]:
    """Every line a letter prints in a character's voice or around it: the setting line,
    the opening, the P.S. and each authored follow-up's opening."""

    lines = [item.get("scene_anchor"), item.get("opening_message"), item.get("twist")]
    lines.extend(entry["opening_message"] for entry in follow_ups_of(item))
    return [str(line) for line in lines if line]


def letter_register_mixed(item: dict[str, Any]) -> bool:
    """#520: whether the lines of one letter address the learner in both «tu» and «vous».

    The generated letter was held to one register (#117); the authored table was not, and
    six of its letters said «avez-vous» in the opening and «à ta taille» in the P.S.
    Each line is read alone, so one line that mixes counts too."""

    seen_tu = seen_vous = False
    for line in letter_printed_lines(item):
        tu, vous = address_markers(line)
        seen_tu, seen_vous = seen_tu or tu, seen_vous or vous
    return seen_tu and seen_vous


#: The words of someone who has met you. Narrow on purpose: this refuses a letter, so a
#: phrase that also fits a stranger («hier soir», «l'autre jour») does not belong here.
_CLAIMS_TO_KNOW = re.compile(
    r"\b(?:on s['’]est (?:vus?|vues?|croisés?|croisées?|rencontrés?|rencontrées?|parlé)"
    r"|on se conna[iî]t"
    r"|nous nous (?:sommes (?:vus?|vues?|croisés?|croisées?|rencontrés?|rencontrées?|parlé)|connaissons)"
    r"|la dernière fois"
    r"|notre (?:dernière )?rencontre"
    r"|tu te (?:souviens|rappelles)"
    r"|vous vous (?:souvenez|rappelez)"
    r"|je (?:te|vous) connais"
    r"|je (?:t['’]ai|vous ai) (?:vu|vue|vus|vues|croisé|croisée|rencontré|rencontrée|reconnu|reconnue)\b)",
    re.IGNORECASE,
)


def extra_claims_to_know(name: Any, lines: Any) -> bool:
    """Decision of 9 Nov (#626's family): a letter from outside the cast may come, from
    someone who has never met the learner. A first letter of theirs that says otherwise
    is refused. A cast member's letter is not read here: the registry answers for them."""

    if cast_registry.people_named(str(name or "")):
        return False
    return any(_CLAIMS_TO_KNOW.search(str(line or "")) for line in lines)


def canned_letter_problem(
    item: dict[str, Any],
    rotation: dict[str, Any],
    *,
    follow_up: bool = False,
) -> str | None:
    """Why this canned letter may not be printed for this learner today, or ``None``.

    ``rotation`` is :meth:`MissionScheduler._letter_rotation`'s view. A follow-up
    (letter 2+ of an affair, with its own authored text) is exempt from the two
    recency rules: it is the same request on purpose, and it says so.
    """

    domain = str(item.get("domain") or "")
    if scene_record.enabled() and letter_register_mixed(item):
        # #520: a letter that says «vous» in its opening and «ta taille» in its P.S. is
        # not printed, whoever wrote it.
        return "mixed_register"
    if scene_record.enabled() and not follow_up and extra_claims_to_know(
        item.get("contact_name"), [item.get("scene_anchor"), item.get("opening_message"), item.get("twist")]
    ):
        return "claims_to_know"
    if not letter_reaches(item.get("level"), rotation.get("band"), open_ended=bool(item.get("open_ended"))):
        return "below_band"
    if letter_band_index(item.get("level")) > letter_band_index(rotation.get("band")) + LETTER_STRETCH:
        return "above_band"
    if rotation.get("season_active") and not item.get("season_safe", True):
        return "off_story"
    if not follow_up and domain in rotation.get("completed_recent", ()):
        return "completed_recently"
    if not follow_up and domain in rotation.get("canned_recent", ()):
        return "reprinted_recently"
    if not follow_up and item.get("once") and domain in rotation.get("canned_ever", ()):
        # A letter about a one-off moment (the end of a stay) is never reprinted.
        return "sent_once"
    return None


def canned_letter_credible(item: dict[str, Any], rotation: dict[str, Any]) -> bool:
    return canned_letter_problem(item, rotation) is None


def situation_categories(domain: Any) -> set[str]:
    """The vocabulary categories a catalogue situation is about (#777)."""

    for item in REAL_WORLD_MISSION_DOMAINS:
        if str(item.get("domain")) == str(domain or ""):
            return set(item.get("categories") or ())
    return set()


def word_fits_situation(word_categories: set[str], situation: set[str]) -> bool:
    """#777: whether a word belongs on a letter about ``situation``.

    A word of general use (a verb, a number, «demain») fits any letter; a topical word
    («restaurant», «marché») fits only a situation of its own topic."""

    topical = set(word_categories) - GENERAL_WORD_CATEGORIES
    return not topical or not situation or bool(topical & situation)


def least_recently_served(catalogue: list[dict[str, Any]], served: dict[str, datetime]) -> list[dict[str, Any]]:
    """#777 / #994: the catalogue without a situation the learner has had; when every one
    was served, those served longest ago, never a recent one."""

    if not served or not catalogue:
        return catalogue
    unserved = [item for item in catalogue if str(item.get("domain")) not in served]
    if unserved:
        return unserved
    oldest = min(served[str(item.get("domain"))] for item in catalogue)
    return [item for item in catalogue if served[str(item.get("domain"))] == oldest]


def follow_ups_of(item: dict[str, Any]) -> list[dict[str, str]]:
    """A canned letter's authored follow-ups as ``{opening_message, brief?}`` (letters 2, 3…).

    An entry is the follow-up's opening, or a dict with its own ``brief`` too.
    """

    result: list[dict[str, str]] = []
    for entry in item.get("follow_ups") or []:
        if isinstance(entry, dict):
            opening = str(entry.get("opening_message") or "").strip()
            brief = str(entry.get("brief") or "").strip()
        else:
            opening, brief = str(entry or "").strip(), ""
        if opening:
            result.append({"opening_message": opening, **({"brief": brief} if brief else {})})
    return result


def canned_follow_ups(domain: Any) -> list[dict[str, str]]:
    """The authored follow-ups of the canned letter for ``domain``."""

    for item in REAL_WORLD_MISSION_DOMAINS:
        if str(item.get("domain")) == str(domain or ""):
            return follow_ups_of(item)
    return []


def _aware(moment: datetime | None) -> datetime | None:
    if moment is None:
        return None
    return moment if moment.tzinfo else moment.replace(tzinfo=UTC)


def _parse_moment(value: Any) -> datetime | None:
    try:
        return _aware(datetime.fromisoformat(str(value))) if value else None
    except ValueError:
        return None


#: WP-125B: what a letter costs, so the day can offer it as an optional extension
#: with an honest number (WP-128 shows it). The same reading and composing speeds
#: the life walk times a learner with (tests/experience_walk.py), per band.
LETTER_READ_WPM: dict[str, int] = {"A1": 45, "A2": 70, "B1": 100, "B2": 140, "C1": 180}
LETTER_COMPOSE_WPM: dict[str, int] = {"A1": 5, "A2": 8, "B1": 11, "B2": 15, "C1": 19}
#: Reading the answer back and the feedback, and moving through the screens.
LETTER_FEEDBACK_SECONDS = 45


def letter_estimate_seconds(
    *,
    band: Any,
    french: list[Any],
    objectives: list[dict[str, Any]],
    reply_words: int,
) -> int:
    """Reading the letter and its asks, writing a reply of ``reply_words``, the answer back."""

    code = LETTER_BANDS[letter_band_index(band)]

    def count(value: Any) -> int:
        return len(re.findall(r"\S+", str(value or "")))

    read_words = sum(count(text) for text in french) + sum(
        count(item.get("label")) for item in objectives if isinstance(item, dict)
    )
    seconds = (
        read_words / LETTER_READ_WPM[code] * 60
        + max(0, int(reply_words)) / LETTER_COMPOSE_WPM[code] * 60
        + LETTER_FEEDBACK_SECONDS
    )
    return int(round(seconds))


#: Each entry: ``level`` (the band its French is written at) and, where Season 1
#: contradicts its premise, ``season_safe: False`` with the reason. Optional:
#: ``open_ended`` (the learner's own account, reach two bands), ``once`` (a
#: one-off moment, never reprinted) and ``follow_ups``, authored openings for
#: letters 2, 3… of the same affair, each naming the earlier exchange. None of
#: the optional texts exist yet: new letter text waits for the owner (WP-125B
#: proposal).
REAL_WORLD_MISSION_DOMAINS: tuple[dict[str, Any], ...] = (
    {
        "domain": "food_dining",
        "level": "A1",
        # Season 1: the season's quartier baker is Mme Diallo (cast); a second «boulangère du quartier» contradicts her.
        "season_safe": False,
        "label": "Manger dehors",
        "categories": {"food_drink"},
        "title": "Plus de pain blanc",
        "contact_name": "Samira",
        "contact_role": "boulangère du quartier",
        "contact_initials": "SA",
        "channel": "counter_chat",
        "channel_label": "Au comptoir",
        "tone": "warm_practical",
        "register": "polite neutral",
        "scene_anchor": "À la boulangerie, avant midi",
        "opening_message": "Bonjour ! Il n'y a plus de pain blanc. Vous voulez un autre pain ?",
        "brief": "Il n'y a plus ton pain. Choisis un autre pain et demande quelque chose.",
        "success_signal": "Samira knows what you want and whether to slice or set anything aside.",
        "twist": "Samira a une idée : son pain aux fruits.",
        "ambient_cues": ["l'odeur du pain chaud", "des gens derrière toi", "un petit choix"],
        "quick_replies": ["D'accord, je prends...", "Est-ce que vous avez aussi...", "Qu'est-ce que vous aimez ?"],
    },
    {
        "domain": "housing",
        "level": "A2",
        "label": "Le logement",
        "categories": {"home_objects", "nature_weather"},
        "title": "Le radiateur est froid",
        "contact_name": "M. Marchand",
        "contact_role": "propriétaire",
        "contact_initials": "MM",
        "channel": "sms",
        "channel_label": "SMS",
        "tone": "polite_firm",
        "register": "vous / polite formal",
        "scene_anchor": "À la maison, avec un manteau",
        "opening_message": "Bonjour, j'ai lu votre message. Le radiateur ne marche plus du tout ?",
        "brief": "Le radiateur ne marche plus. Dis le problème et demande un jour pour réparer.",
        "success_signal": "The landlord understands the issue and proposes a concrete time.",
        "twist": "Quelqu'un peut venir le matin, pas après midi.",
        "ambient_cues": ["un appartement froid", "on dit « vous »", "un rendez-vous"],
        "quick_replies": ["Bonjour Monsieur, le radiateur...", "Est-ce que quelqu'un peut venir...", "Je suis là le matin..."],
        # WP-125B proposal: letter 2 names the earlier exchange, without guessing its content.
        "follow_ups": [
            {
                "opening_message": "Bonjour, merci pour votre message sur le radiateur. Le technicien peut venir mardi à dix heures. Vous êtes là, ou je laisse la clé à la gardienne ?",
                "brief": "Le technicien peut venir mardi. Dis si tu es là, ou qui peut ouvrir.",
            }
        ],
    },
    {
        "domain": "neighbours",
        "level": "A2",
        "label": "Les voisins",
        "categories": {"people_relationships", "communication", "home_objects"},
        "title": "Un mot de la voisine",
        "contact_name": "Mme Vidal",
        "contact_role": "voisine d'en bas",
        "contact_initials": "MV",
        "channel": "note_reply",
        "channel_label": "Mot dans l'immeuble",
        "tone": "soothing",
        "register": "polite formal",
        "scene_anchor": "Devant les boîtes aux lettres, un petit mot",
        "opening_message": "Bonsoir, il y a eu beaucoup de bruit hier soir. C'est fini maintenant ?",
        "brief": "La voisine parle du bruit. Réponds et dis ce que tu vas faire.",
        "success_signal": "Your neighbour feels heard and knows what will change.",
        "twist": "Elle n'est pas contente, mais il y a un petit sourire sous son mot.",
        "ambient_cues": ["des murs fins", "le même escalier", "rester amis"],
        "quick_replies": ["Bonsoir Madame, je suis désolé...", "Ce soir, je vais faire moins de bruit...", "Merci pour votre mot..."],
        # WP-125B proposal: letter 2 names the earlier exchange, without guessing its content.
        "follow_ups": [
            {
                "opening_message": "Bonsoir, merci pour votre petit mot d'hier. C'est plus calme maintenant. Samedi, je fais un gâteau : vous voulez passer prendre un café ?",
                "brief": "Madame Vidal te remercie et t’invite. Réponds à son invitation.",
            }
        ],
    },
    {
        "domain": "deliveries_admin",
        "level": "A2",
        "label": "Colis et papiers",
        "categories": {"communication", "technology_media", "places_infrastructure"},
        "title": "Le colis perdu",
        "contact_name": "Service Client",
        "contact_role": "service client du magasin",
        "contact_initials": "SC",
        "channel": "support_message",
        "channel_label": "Messagerie du service client",
        "tone": "calm_specific",
        "register": "polite neutral",
        "scene_anchor": "Sur le téléphone, une photo : ce n'est pas la bonne porte",
        "opening_message": "Bonjour, votre paquet est arrivé, mais pas chez vous. Quelle est votre rue ?",
        "brief": "Le colis n'est pas chez toi. Explique et demande une solution.",
        "success_signal": "Support has the right address and a clear next step.",
        "twist": "Sur la photo, la porte est bleue. Celle de l'immeuble est verte.",
        "ambient_cues": ["une photo du colis", "la mauvaise porte", "un numéro de commande"],
        "quick_replies": ["Bonjour, j'habite rue...", "La photo, ce n'est pas ma porte...", "Vous pouvez envoyer le paquet..."],
        # WP-125B proposal: letter 2 names the earlier exchange, without guessing its content.
        "follow_ups": [
            {
                "opening_message": "Bonjour, merci pour votre réponse. Nous avons maintenant votre adresse. Le paquet arrive demain matin. Comment est-ce qu'on entre dans votre immeuble ?",
                "brief": "Le paquet arrive demain. Dis comment on entre chez toi.",
            }
        ],
    },
    {
        "domain": "health",
        "level": "A2",
        # Season 1: a week-long visitor has no standing dentist appointment, nor «cours» on Friday.
        "season_safe": False,
        "label": "La santé",
        "categories": {"body_health", "time_calendar"},
        "title": "Un message du dentiste",
        "contact_name": "Cabinet Martin",
        "contact_role": "secrétaire du dentiste",
        "contact_initials": "CM",
        "channel": "voice_note",
        "channel_label": "Message vocal",
        "tone": "clear_courteous",
        "register": "polite formal",
        "scene_anchor": "Devant le métro, un petit message sur le téléphone",
        "opening_message": "Bonjour, votre rendez-vous de jeudi n'est pas possible. Vendredi matin, c'est bien pour vous ?",
        "brief": "Le dentiste change ton rendez-vous. Dis oui ou propose une autre heure.",
        "success_signal": "The reception desk can book the right slot without calling again.",
        "twist": "Mais vendredi matin, il y a cours.",
        "ambient_cues": ["un message court", "ta semaine", "on dit « vous »"],
        "quick_replies": ["Bonjour, merci pour votre message...", "Vendredi matin...", "Est-ce possible plutôt..."],
    },
    {
        "domain": "transport",
        "level": "A1",
        "label": "Les transports",
        "categories": {"transport_travel", "time_calendar", "places_infrastructure"},
        "title": "Pas de train",
        "contact_name": "Agent Moreau",
        "contact_role": "agent de la gare",
        "contact_initials": "AM",
        "channel": "counter_chat",
        "channel_label": "Guichet de la gare",
        "tone": "urgent_polite",
        "register": "vous / polite formal",
        "scene_anchor": "Au guichet de la gare, le tableau change encore",
        "opening_message": "Votre train ne part pas. Vous voulez partir aujourd'hui ou avoir votre argent ?",
        "brief": "Ton train ne part pas. Demande le prochain train ou ton argent.",
        "success_signal": "The agent knows whether to reroute or refund you.",
        "twist": "Il y a un autre train, mais il part d'une autre gare.",
        "ambient_cues": ["le tableau des départs", "des gens derrière toi", "une question d'argent"],
        "quick_replies": ["Je dois arriver aujourd'hui...", "Le prochain train part à quelle heure ?", "Et pour mon argent..."],
        # WP-125B proposal: letter 2 names the earlier exchange, without guessing its content.
        "follow_ups": [
            {
                "opening_message": "Bonjour, j'ai bien reçu votre réponse. Il y a un train demain matin, à huit heures. Vous voulez une place près de la fenêtre ?",
                "brief": "Il y a un train demain matin. Dis quelle place tu veux.",
            }
        ],
    },
    {
        "domain": "social_plans",
        "level": "A1",
        # Season 1: a friend outside the cast who already says «tu»; the protagonist has just arrived.
        "season_safe": False,
        "label": "Sorties entre amis",
        "categories": {"people_relationships", "arts_leisure", "food_drink"},
        "title": "Au parc ce midi",
        "contact_name": "Noémie",
        "contact_role": "une amie",
        "contact_initials": "NO",
        "channel": "whatsapp",
        "channel_label": "WhatsApp",
        "tone": "light_warm",
        "register": "tu / warm informal",
        "scene_anchor": "Un jour de soleil, ton téléphone sonne",
        "opening_message": "On mange dans le parc des Buttes-Chaumont dans une heure. Tu viens ?",
        "brief": "Une amie te propose de venir. Dis oui et demande où.",
        "success_signal": "Noémie knows you are coming and where to wait for you.",
        "twist": "Tout le monde apporte quelque chose, mais personne n'a de verres.",
        "ambient_cues": ["le parc au soleil", "dans une heure", "apporter quelque chose"],
        "quick_replies": ["Oui, avec plaisir !", "J'apporte...", "On se voit où ?"],
    },
    {
        "domain": "work",
        "level": "A1",
        # Season 1: the protagonist has no job or colleague in Paris.
        "season_safe": False,
        "label": "Le travail",
        "categories": {"work_money", "time_calendar", "communication"},
        "title": "Vingt minutes de retard",
        "contact_name": "Nadia",
        "contact_role": "collègue",
        "contact_initials": "NA",
        "channel": "work_chat",
        "channel_label": "Messagerie du travail",
        "tone": "calm_practical",
        "register": "polite neutral",
        "scene_anchor": "Dans le bus, pour aller au travail",
        "opening_message": "Tu es là pour la réunion de neuf heures ? On commence bientôt.",
        "brief": "Dis à Nadia que tu arrives vingt minutes plus tard, et pourquoi.",
        "success_signal": "Nadia knows when you arrive and what to do meanwhile.",
        "twist": "Le bus ne va pas vite, et on va dans une autre salle.",
        "ambient_cues": ["un matin difficile", "au travail", "une idée simple"],
        "quick_replies": ["Je suis désolé, j'arrive dans...", "Le bus est en retard...", "Vous pouvez commencer sans moi..."],
    },
    {
        "domain": "services",
        "level": "A2",
        "label": "Les services",
        "categories": {"technology_media", "communication", "work_money"},
        "title": "Trois jours sans internet",
        "contact_name": "Assistance Fibre",
        "contact_role": "service internet",
        "contact_initials": "AF",
        "channel": "support_chat",
        "channel_label": "Messagerie du service",
        "tone": "polite_firm",
        "register": "polite formal",
        "scene_anchor": "À la maison, internet sur le téléphone",
        "opening_message": "Bonjour, internet ne marche pas dans votre rue. Depuis quand vous n'avez plus internet ?",
        "brief": "Tu n'as pas internet depuis trois jours. Écris un message poli et clair.",
        "success_signal": "Support logs the duration and gives a repair or compensation step.",
        "twist": "Pour eux, c'est « un petit problème ». C'est le troisième jour.",
        "ambient_cues": ["internet sur le téléphone", "le troisième jour", "poli mais clair"],
        "quick_replies": ["Bonjour, je n'ai pas internet depuis...", "Ça fait trois jours...", "Qu'est-ce que vous pouvez faire pour moi ?"],
        # WP-125B proposal: letter 2 names the earlier exchange, without guessing its content.
        "follow_ups": [
            {
                "opening_message": "Bonjour, merci pour votre message. Un technicien vient chez vous jeudi entre 14 h et 18 h. Pour les trois jours sans internet, nous vous offrons un mois. C'est bon pour vous ?",
                "brief": "Un technicien vient jeudi. Dis si l'heure va, et si tu acceptes le mois offert.",
            }
        ],
    },
    {
        "domain": "shopping",
        "level": "A1",
        "label": "Les achats",
        "categories": {"clothing", "work_money", "communication"},
        "title": "Pas la bonne taille",
        "contact_name": "Boutique Anaïs",
        "contact_role": "vendeuse",
        "contact_initials": "BA",
        "channel": "email",
        "channel_label": "Court e-mail",
        "tone": "polite_clear",
        "register": "polite formal",
        "scene_anchor": "Au bureau, avec le paquet à renvoyer",
        "opening_message": "Bonjour, quelle taille avez-vous et quelle taille voulez-vous ?",
        "brief": "Ce n'est pas la bonne taille. Demande un échange.",
        "success_signal": "The shop can send the correct size or confirm the return.",
        "twist": "Il reste un seul article de cette taille, jusqu'à ce soir.",
        "ambient_cues": ["le numéro de commande", "le paquet à renvoyer", "une seule taille"],
        "quick_replies": ["Bonjour, j'ai la taille...", "Je voudrais la taille...", "Est-ce que vous pouvez..."],
        # WP-125B proposal: letter 2 names the earlier exchange, without guessing its content.
        "follow_ups": [
            {
                "opening_message": "Bonjour, merci pour votre réponse. Nous avons la bonne taille. Vous préférez l'échange par la poste ou à la boutique ?",
                "brief": "La boutique a ta taille. Choisis : par la poste ou à la boutique.",
            }
        ],
    },
    {
        "domain": "bureaucracy",
        "level": "A2",
        "label": "La mairie",
        "categories": {"society_politics", "places_infrastructure", "communication"},
        "title": "Un papier pour la mairie",
        "contact_name": "Accueil Mairie",
        "contact_role": "accueil de la mairie",
        "contact_initials": "AM",
        "channel": "formal_email",
        "channel_label": "E-mail officiel",
        "tone": "formal_precise",
        "register": "vous / administrative formal",
        "scene_anchor": "À la table de la cuisine, un papier pas fini",
        "opening_message": "Bonjour, il nous faut encore une chose : où habitez-vous ?",
        "brief": "Il manque une chose pour la mairie. Demande ce qu'il faut.",
        "success_signal": "The clerk tells you which document or detail will complete the file.",
        "twist": "Le papier est bon, mais l'adresse n'est pas la même.",
        "ambient_cues": ["un formulaire", "des mots difficiles", "une chose qui manque"],
        "quick_replies": ["Bonjour Madame, Monsieur...", "Qu'est-ce qu'il faut ?", "J'habite..."],
        # WP-125B proposal: letter 2 names the earlier exchange, without guessing its content.
        "follow_ups": [
            {
                "opening_message": "Bonjour, merci pour votre message. Avec votre adresse, le dossier est presque complet. Il faut encore un papier avec votre adresse, par exemple une facture. Vous pouvez l'envoyer par e-mail ?",
                "brief": "Il manque un dernier papier. Dis quel papier tu peux envoyer, et quand.",
            }
        ],
    },
    {
        "domain": "everyday_warmth",
        "level": "A2",
        # Season 1: the protagonist has no cat, and a stranger would not say «tu».
        "season_safe": False,
        "label": "Petits bonheurs",
        "categories": {"people_relationships", "emotions_abstract", "communication"},
        "title": "Un mot sur le chat",
        "contact_name": "Luc",
        "contact_role": "voisin du dessus",
        "contact_initials": "LU",
        "channel": "sms",
        "channel_label": "SMS",
        "tone": "kind_playful",
        "register": "tu / friendly neighbour",
        "scene_anchor": "Dans l'escalier, le voisin parle de ton chat",
        "opening_message": "Ton chat est encore venu chez moi. Il est très mignon, mais il veut toujours entrer !",
        "brief": "Le voisin écrit un gentil mot sur ton chat. Réponds et dis ce que tu vas faire.",
        "success_signal": "Luc smiles instead of feeling annoyed and knows what you will do.",
        "twist": "Chez Luc, le chat a déjà sa chaise préférée.",
        "ambient_cues": ["un mot dans l'escalier", "un voisin sympa", "un petit pardon"],
        "quick_replies": ["Oh non, désolé !", "Je vais fermer ma porte...", "Merci pour ton mot..."],
    },
    # --- WP-125B proposal: letters at B1, B2 and C1 (owner approval) ---
    {
        "domain": "return_ticket",
        "level": "B1",
        # The end of a stay: a one-off moment, never reprinted.
        "once": True,
        "label": "Le billet retour",
        "categories": {"transport_travel", "time_calendar"},
        "title": "Ton train retour est supprimé",
        "contact_name": "Service voyageurs",
        "contact_role": "service clients des trains",
        "contact_initials": "SV",
        "channel": "email",
        "channel_label": "E-mail",
        "tone": "polite_practical",
        "register": "vous / polite neutral",
        "scene_anchor": "Un e-mail le matin, entre deux cafés",
        "opening_message": (
            "Bonjour, en raison d'une grève, votre train retour de dimanche est supprimé. Nous pouvons "
            "vous proposer un départ samedi soir ou lundi matin, sans frais, ou bien le remboursement de "
            "votre billet. Merci de nous indiquer votre choix avant vendredi midi ; si aucune de ces "
            "solutions ne vous convient, expliquez-nous ce qui vous poserait problème."
        ),
        "brief": "Ton train retour est supprimé. Choisis une solution, ou explique ce qui ne te convient pas.",
        "success_signal": "The service knows which option you take, or what you need instead.",
        "twist": "Le lundi matin, le train part à 6 h 04.",
        "ambient_cues": ["un billet retour", "une grève", "trois solutions"],
        "quick_replies": ["Je préférerais partir...", "Le samedi soir ne me convient pas, parce que...", "Est-ce que je pourrais plutôt..."],
    },
    {
        "domain": "lost_property",
        "level": "B1",
        "label": "Objets trouvés",
        "categories": {"places_infrastructure", "clothing", "communication"},
        "title": "Un sac aux objets trouvés",
        "contact_name": "Objets trouvés",
        "contact_role": "service des objets trouvés du métro",
        "contact_initials": "OT",
        "channel": "email",
        "channel_label": "E-mail",
        "tone": "calm_specific",
        "register": "vous / polite neutral",
        "scene_anchor": "Un e-mail inattendu, avec un numéro de dossier",
        "opening_message": (
            "Bonjour, un sac de sport a été déposé chez nous hier soir, avec dans la poche intérieure une "
            "carte à votre nom. Avant de vous le rendre, nous devons vérifier qu'il vous appartient : "
            "pourriez-vous nous décrire le sac et ce qu'il contient, et nous dire quand vous pourriez "
            "passer le chercher ?"
        ),
        "brief": "On a retrouvé un sac avec ton nom. Décris-le et propose un moment pour passer.",
        "success_signal": "The office can check the bag is yours and knows when you will come.",
        "twist": "Le bureau ferme à 17 h, et il est fermé le samedi.",
        "ambient_cues": ["un sac retrouvé", "une description précise", "des horaires d'ouverture"],
        "quick_replies": ["C'est un sac... avec...", "À l'intérieur, il y a...", "Je pourrais passer..."],
    },
    {
        "domain": "quartier_council",
        "level": "B1",
        "open_ended": True,
        "label": "Le quartier",
        "categories": {"society_politics", "places_infrastructure", "people_relationships"},
        "title": "Le conseil de quartier t’écrit",
        "contact_name": "Conseil de quartier",
        "contact_role": "conseil de quartier du canal",
        "contact_initials": "CQ",
        "channel": "email",
        "channel_label": "E-mail",
        "tone": "warm_civic",
        "register": "vous / polite neutral",
        "scene_anchor": "Un e-mail glissé entre deux publicités",
        "opening_message": (
            "Bonjour, le conseil de quartier prépare une réunion sur la vie autour du canal, et nous "
            "aimerions entendre aussi les personnes qui viennent d'arriver. Qu'est-ce qui vous a plu dans "
            "le quartier, et qu'est-ce qui vous a manqué ou étonné ? Quelques lignes suffisent."
        ),
        "brief": "Le conseil de quartier veut ton avis. Raconte ce qui te plaît ici, et ce qui te manque.",
        "success_signal": "The council has one thing you like and one thing you miss in the area.",
        "twist": "La réunion a lieu jeudi soir, dans la cour d'une école.",
        "ambient_cues": ["le canal", "une réunion de quartier", "quelques lignes"],
        "quick_replies": ["Ce qui me plaît ici, c'est...", "Ce qui me manque, c'est...", "Ce qui m'a étonné, c'est..."],
    },
    {
        "domain": "short_let_stay",
        "level": "B2",
        # The end of this stay: a one-off moment, never reprinted.
        "once": True,
        "label": "Le studio",
        "categories": {"home_objects", "time_calendar", "work_money"},
        "title": "Rester ou partir samedi",
        "contact_name": "Hélène",
        "contact_role": "ton hôte pour le studio",
        "contact_initials": "HE",
        "channel": "booking_message",
        "channel_label": "Messagerie de location",
        "tone": "polite_firm",
        "register": "vous / polite neutral",
        "scene_anchor": "Un message de l'hôte, un soir de semaine",
        "opening_message": (
            "Bonjour, j'espère que le studio vous convient, malgré ce radiateur capricieux. Votre "
            "réservation se termine samedi. J'ai une demande pour la semaine suivante, mais si vous "
            "envisagez de rester plus longtemps, je préférerais vous donner la priorité. Pourriez-vous me "
            "dire d'ici jeudi ce que vous comptez faire, quitte à me donner une réponse provisoire ?"
        ),
        "brief": "Ton hôte doit savoir si tu restes. Explique tes projets, même s'ils ne sont pas encore décidés.",
        "success_signal": "Hélène knows whether you leave on Saturday or want to stay, and what it depends on.",
        "twist": "Pour une semaine de plus, elle peut faire un prix, mais pas changer le radiateur.",
        "ambient_cues": ["une réservation qui se termine", "une décision pas encore prise", "une réponse provisoire"],
        "quick_replies": ["Merci de me donner la priorité...", "Tout dépend de...", "Pourriez-vous me garder le studio jusqu'à..."],
    },
    {
        "domain": "building_works",
        "level": "B2",
        "label": "L'immeuble",
        "categories": {"home_objects", "places_infrastructure", "communication"},
        "title": "Travaux de ravalement",
        "contact_name": "Le syndic",
        "contact_role": "syndic de l'immeuble",
        "contact_initials": "SY",
        "channel": "formal_email",
        "channel_label": "E-mail officiel",
        "tone": "formal_precise",
        "register": "vous / administrative formal",
        "scene_anchor": "Un avis officiel, aussi affiché dans le hall",
        "opening_message": (
            "Madame, Monsieur, des travaux de ravalement de la façade commenceront lundi et dureront trois "
            "semaines. Un échafaudage sera installé devant les fenêtres côté rue, et les ouvriers devront "
            "accéder ponctuellement aux balcons. Nous vous remercions de nous indiquer vos disponibilités "
            "pour une visite, ainsi que toute contrainte particulière dont nous devrions tenir compte."
        ),
        "brief": "Des travaux commencent dans l'immeuble. Donne tes disponibilités et signale ce qui te gêne.",
        "success_signal": "The managing agent has your availability for a visit and knows your constraint.",
        "twist": "Les travaux commencent à 7 h 30, même le samedi.",
        "ambient_cues": ["un échafaudage", "trois semaines de bruit", "un ton administratif"],
        "quick_replies": ["Madame, Monsieur, je serai disponible...", "Je tiens toutefois à vous signaler que...", "Serait-il possible de..."],
    },
    {
        "domain": "gazette_debate",
        "level": "B2",
        "open_ended": True,
        "label": "La gazette",
        "categories": {"society_politics", "communication", "arts_leisure"},
        "title": "Des quais sans voitures ?",
        "contact_name": "La Gazette du canal",
        "contact_role": "journal de quartier",
        "contact_initials": "GC",
        "channel": "email",
        "channel_label": "E-mail",
        "tone": "lively_curious",
        "register": "vous / polite neutral",
        "scene_anchor": "Un e-mail de la petite gazette distribuée au marché",
        "opening_message": (
            "Bonjour, notre prochain numéro porte sur une question qui divise le quartier : faut-il fermer "
            "les quais aux voitures tous les dimanches ? Les commerçants craignent de perdre des clients, "
            "les familles réclament de l'espace. Accepteriez-vous de nous écrire quelques lignes pour notre "
            "courrier des lecteurs, avec votre point de vue et ce qui le justifie ?"
        ),
        "brief": "Un journal de quartier te demande ton avis sur les quais sans voitures. Donne ta position et tes arguments.",
        "success_signal": "The editor has your position and at least one reason for it.",
        "twist": "Le numéro sort samedi ; il leur faut le texte jeudi.",
        "ambient_cues": ["un débat de quartier", "des commerçants inquiets", "le courrier des lecteurs"],
        "quick_replies": ["À mon avis...", "Je comprends l'inquiétude des commerçants, mais...", "Ce qui me paraît décisif, c'est..."],
    },
    {
        "domain": "parcel_dispute",
        "level": "C1",
        "label": "La réclamation",
        "categories": {"communication", "technology_media", "work_money"},
        "title": "Le transporteur conteste",
        "contact_name": "Service réclamations",
        "contact_role": "service réclamations du magasin en ligne",
        "contact_initials": "SR",
        "channel": "formal_email",
        "channel_label": "E-mail officiel",
        "tone": "formal_precise",
        "register": "vous / administrative formal",
        "scene_anchor": "Une réponse type, signée d'un simple prénom",
        "opening_message": (
            "Madame, Monsieur, le transporteur nous indique que votre colis a été remis en main propre "
            "mardi à 14 h 12, signature à l'appui. Nous ne pouvons donc pas, en l'état, procéder à un "
            "remboursement. Si vous contestez cette livraison, il vous appartient de nous exposer "
            "précisément les faits ; nous ouvrirons alors une enquête auprès du transporteur, dont les "
            "conclusions nous parviennent généralement sous quinze jours."
        ),
        "brief": "Le transporteur affirme t’avoir remis le colis. Conteste-le avec précision et dis ce que tu attends.",
        "success_signal": "The service has a precise account of what happened and knows what you ask for.",
        "twist": "La signature sur le bon de livraison ne ressemble pas du tout à la vôtre.",
        "ambient_cues": ["une réponse type", "une signature qui n'est pas la vôtre", "quinze jours d'attente"],
        "quick_replies": ["Je conteste formellement cette livraison :", "Ce jour-là, à cette heure-là...", "Je vous saurais gré de..."],
    },
    {
        "domain": "round_table",
        "level": "C1",
        "open_ended": True,
        "label": "La table ronde",
        "categories": {"society_politics", "work_money", "people_relationships"},
        "title": "Une table ronde jeudi",
        "contact_name": "Vivre le canal",
        "contact_role": "association de quartier",
        "contact_initials": "VC",
        "channel": "email",
        "channel_label": "E-mail",
        "tone": "warm_civic",
        "register": "vous / polite neutral",
        "scene_anchor": "Une invitation, envoyée à toute la liste du marché",
        "opening_message": (
            "Bonjour, notre association organise jeudi une table ronde sur ce que deviennent les commerces "
            "de quartier quand les loyers flambent et que des investisseurs rachètent les murs. Le regard "
            "de quelqu'un qui découvre le quartier nous serait précieux : accepteriez-vous d'intervenir "
            "cinq minutes, ou, à défaut, de nous envoyer quelques lignes que nous lirions en ouverture ?"
        ),
        "brief": "Une association t’invite à parler des commerces de quartier. Dis si tu interviens, et donne ton regard.",
        "success_signal": "The association knows whether you will speak and has your view in a few lines.",
        "twist": "Une librairie du quai a fermé la semaine dernière.",
        "ambient_cues": ["des loyers qui flambent", "une table ronde", "un regard neuf"],
        "quick_replies": ["Je vous remercie de votre invitation ;", "Ce qui frappe, quand on arrive, c'est...", "Il me semble que..."],
    },
    {
        "domain": "public_consultation",
        "level": "C1",
        "open_ended": True,
        "label": "La consultation",
        "categories": {"society_politics", "nature_weather", "places_infrastructure"},
        "title": "Consultation sur les berges",
        "contact_name": "Mairie d'arrondissement",
        "contact_role": "service de la démocratie locale",
        "contact_initials": "MA",
        "channel": "formal_email",
        "channel_label": "E-mail officiel",
        "tone": "formal_precise",
        "register": "vous / administrative formal",
        "scene_anchor": "Un e-mail officiel, une pièce jointe de quarante pages",
        "opening_message": (
            "Madame, Monsieur, dans le cadre de la consultation sur la végétalisation des berges du canal, "
            "la mairie d'arrondissement recueille l'avis des habitants, y compris de ceux qui ne résident "
            "ici que depuis peu. Le projet prévoit de supprimer une partie des places de stationnement au "
            "profit de plantations et de bancs. Quels effets en attendez-vous sur la vie du quartier, et "
            "quelles réserves éventuelles souhaiteriez-vous formuler ?"
        ),
        "brief": "La mairie consulte les habitants sur les berges du canal. Donne un avis nuancé, avec tes réserves.",
        "success_signal": "The town hall has your view of the project's effects and any reservation.",
        "twist": "La consultation ferme dimanche à minuit.",
        "ambient_cues": ["une consultation publique", "des places de stationnement", "un avis nuancé"],
        "quick_replies": ["Le projet me paraît...", "J'émettrais toutefois une réserve :", "Encore faudrait-il que..."],
    },
)


# ---------------------------------------------------------------------------
# WP-99 (W13) — the Courrier belongs to the cast from day 1
# ---------------------------------------------------------------------------

#: Who may write a story-born first letter: only someone who witnessed a scene the ledger
#: holds (``courrier.first_letter_candidate``), so the learner has met them by then. The
#: authored first letters below come from Margaux at every band, because she is the one
#: person a learner has certainly met on day 1 who has a reason to write (#626).
FIRST_LETTER_WRITERS: tuple[str, ...] = ("margaux_barman", "romy_tremblay")

#: The cast's roles as the Courrier prints them (French, the letter's language).
#: #265: read from the one role per person in ``cast_roles``, never typed here.
CAST_ROLES_FR: dict[str, str] = {cast_id: role_of(cast_id, "fr") for cast_id in CAST_ROLES}

#: The authored first letter per band group (``A`` = A1–A2, ``B`` = B1 and up),
#: served without a model call when the story has nothing yet to write about.
#: French only, «vous» unless the two already agreed on «tu» (``*_tu``).
FIRST_LETTERS: dict[str, dict[str, Any]] = {
    "A": {
        "domain": "cast_first_letter",
        # WP-125B: one closed question (when do you come by?), A1 French.
        "level": "A1",
        "label": "Le Mistral",
        "character_id": "margaux_barman",
        # No «ton» / «votre»: the title is shown with either opening, so it names no
        # register (it said «Ton écharpe» over a «Vous avez oublié» letter, #506).
        "title": "Une écharpe oubliée au Mistral",
        "contact_name": "Margaux",
        "contact_role": role_of("margaux_barman", "fr"),
        "contact_initials": "MA",
        "channel": "sms",
        "channel_label": "SMS",
        "tone": "light_warm",
        "register": "vous / warm but polite",
        "scene_anchor": "Le soir, un message du café Le Mistral",
        # Round 4 (walk of 19 Nov, item 2): the letter asked nothing and stated a scarf
        # the learner never had («Tu as oublié ton écharpe»). Margaux asks; the learner
        # says whether it is theirs.
        "opening_message": "Bonsoir ! C'est Margaux, du Mistral. Une écharpe est restée sur la table. C'est la vôtre ? Vous passez demain ?",
        "opening_message_tu": "Salut ! C'est Margaux, du Mistral. Une écharpe est restée sur la table. C'est la tienne ? Tu passes demain ?",
        "brief": "Margaux a trouvé une écharpe au Mistral. Réponds : c'est la tienne ou pas, et quand tu passes.",
        "brief_tu": "Margaux a trouvé une écharpe au Mistral. Réponds : c'est la tienne ou pas, et quand tu passes.",
        "success_signal": "Margaux sait quand tu passes.",
        "success_signal_i18n": {
            "fr": "Margaux sait quand tu passes.",
            "en": "Margaux knows when you are coming by.",
            "de": "Margaux weiß, wann du vorbeikommst.",
        },
        "twist": "Demain, le premier café est pour moi.",
        "ambient_cues": ["une écharpe bleue", "le café Le Mistral", "un petit message"],
        # No vocative in a sentence the learner sends («Merci, Margaux !», owner rule of
        # 12 Nov), and no answer chosen for them: yes and no are both offered.
        "quick_replies": ["Oui, c'est mon écharpe.", "Non, ce n'est pas à moi.", "Je passe demain à..."],
    },
    "B": {
        "domain": "cast_first_letter",
        # WP-125B: B1 French, and open — three questions about the learner's own
        # arrival, answered at whatever length and level the learner writes.
        "level": "B1",
        "open_ended": True,
        "label": "Le Mistral",
        "character_id": "margaux_barman",
        # #626: Margaux says the fewest words in the cast, so a letter from her is an event.
        # It keeps WP-125B's three open questions, in her voice.
        "title": "Trois questions de Margaux",
        "contact_name": "Margaux",
        "contact_role": role_of("margaux_barman", "fr"),
        "contact_initials": "MA",
        "channel": "sms",
        "channel_label": "SMS",
        "tone": "light_warm",
        "register": "vous / warm but polite",
        "scene_anchor": "Le soir, un message du café Le Mistral",
        "opening_message": (
            "C'est Margaux, du Mistral. Je n'écris jamais. D'où venez-vous ? Pourquoi Paris ? "
            "Et qu'est-ce qui vous surprend ici ?"
        ),
        "opening_message_tu": (
            "C'est Margaux, du Mistral. Je n'écris jamais. D'où tu viens ? Pourquoi Paris ? "
            "Et qu'est-ce qui te surprend ici ?"
        ),
        "brief": "Margaux n'écrit jamais, mais là, si. Réponds à ses trois questions.",
        "brief_tu": "Margaux n'écrit jamais, mais là, si. Réponds à ses trois questions.",
        "success_signal": "Margaux sait d'où tu viens et pourquoi tu es à Paris.",
        "success_signal_i18n": {
            "fr": "Margaux sait d'où tu viens et pourquoi tu es à Paris.",
            "en": "Margaux knows where you are from and why you are in Paris.",
            "de": "Margaux weiß, woher du kommst und warum du in Paris bist.",
        },
        "twist": "Ce qu'on écrit ici reste ici. J'ai rien lu.",
        "ambient_cues": ["un message du soir", "trois questions", "le café Le Mistral"],
        "quick_replies": ["Je viens de...", "Je suis à Paris parce que...", "Ici, ce qui me surprend, c'est..."],
    },
}


def first_letter_for(user: User, *, register: str = "vous", band: str | None = None) -> dict[str, Any]:
    """The authored first letter for this learner's band, in their register with the writer.

    ``band`` is the scheduler's letter band (WP-125B: the higher of declared and
    measured); without it the stored estimate is read, as before.
    """

    band = band or str(getattr(user, "cefr_estimate", None) or getattr(user, "proficiency_level", None) or "A1")
    band = band.strip().upper()[:2]
    letter = dict(FIRST_LETTERS["B" if band.startswith(("B", "C")) else "A"])
    if register == "tu":
        letter["opening_message"] = letter["opening_message_tu"]
        letter["brief"] = letter["brief_tu"]
        letter["register"] = "tu / warm informal"
    for key in ("opening_message_tu", "brief_tu"):
        letter.pop(key, None)
    return letter


#: WP-125B: the frame a story-born letter is printed in when no model wrote it,
#: keyed by the band its French is written at. Open: the learner gives their view
#: of a scene they played. The highest frame at or below the learner's band is
#: used, and a learner beyond every frame's reach gets no frame letter.
STORY_FRAMES: dict[str, dict[str, Any]] = {
    "A2": {
        "open_ended": True,
        "vous": "Bonjour, c'est {name}. Je pense encore à notre dernière rencontre : « {situation} ». Et vous, qu'en pensez-vous ?",
        "tu": "Salut, c'est {name}. Je pense encore à notre dernière rencontre : « {situation} ». Et toi, tu en penses quoi ?",
    },
    # WP-125B proposal: richer frames for B1 and up (owner approval).
    "B1": {
        "open_ended": True,
        "vous": "Bonjour, c'est {name}. Je repense à ce qui s'est passé l'autre jour (« {situation} »), et j'aimerais savoir ce que vous en avez pensé. Qu'est-ce que vous comptez faire, maintenant ?",
        "tu": "Salut, c'est {name}. Je repense à ce qui s'est passé l'autre jour : « {situation} ». Toi, tu en as pensé quoi ? Et tu comptes faire quoi, maintenant ?",
    },
    "B2": {
        "open_ended": True,
        "vous": "Bonjour, c'est {name}. Je n'arrête pas de repenser à notre dernière conversation (« {situation} ») ; j'ai l'impression qu'on ne s'est pas tout dit. Avec un peu de recul, comment voyez-vous les choses ?",
        "tu": "Salut, c'est {name}. Je n'arrête pas de repenser à la dernière fois (« {situation} ») ; j'ai l'impression qu'on ne s'est pas tout dit. Avec le recul, tu vois ça comment ?",
    },
    "C1": {
        "open_ended": True,
        "vous": "Bonjour, c'est {name}. Certains moments ne prennent leur sens qu'après coup, et notre dernière rencontre (« {situation} ») en fait partie. Qu'en retenez-vous, avec le recul, et qu'avez-vous envie d'en faire ?",
        "tu": "Salut, c'est {name}. Il y a des moments qui ne prennent leur sens qu'après coup, et la dernière fois (« {situation} ») en fait partie. Toi, qu'est-ce que tu en retiens, et qu'est-ce que tu as envie d'en faire ?",
    },
}


#: R2-3 (agency walk run 2): the frame when the scene ended with its question still
#: open. «Et toi, tu en penses quoi ?» asked the learner something else entirely.
OPEN_QUESTION_FRAME: dict[str, str] = {
    "vous": "Bonjour, c'est {name}. Je repense à notre dernière rencontre. Je vous repose ma question : « {question} »",
    "tu": "Salut, c'est {name}. Je repense à la dernière fois. Je te repose ma question : « {question} »",
}


def story_frame_for(learner_band: Any) -> tuple[str, dict[str, Any]]:
    """``(level, frame)``: the richest story frame at or below the learner's band."""

    learner = letter_band_index(learner_band)
    eligible = [level for level in STORY_FRAMES if letter_band_index(level) <= learner]
    level = (
        max(eligible, key=letter_band_index)
        if eligible
        else min(STORY_FRAMES, key=letter_band_index)
    )
    return level, STORY_FRAMES[level]


#: The frame's slot for the scene, with its punctuation, dropped when nothing names it.
_SITUATION_SLOT = re.compile(r"\s*(?:\(« \{situation\} »\)|: « \{situation\} »)")


def story_situation(title: Any, summary: Any) -> str:
    """#1168: what a story-born letter names its scene by: the scene's headline («La
    fête chez Lila»), else what happened, unless that sentence addresses the learner
    («Vous avez répondu à Romy.») — in the writer's mouth it would change the register."""

    headline = _compact_text(title, max_length=80)
    if headline:
        return headline.rstrip(" .")
    happened = _compact_text(summary, max_length=160).rstrip(" .")
    tu_seen, vous_seen = address_markers(happened)
    return "" if tu_seen or vous_seen else happened


def story_frame_text(frame: str, *, name: str, situation: str) -> str:
    """#1168: a story frame names the scene it is about. «Je pense encore à notre
    dernière rencontre. Et toi, tu en penses quoi ?» left the learner to invent which
    meeting and what to think of it; with nothing to name it by, the frame is as before."""

    if not situation:
        frame = _SITUATION_SLOT.sub("", frame)
    return frame.format(name=name, situation=situation)


def letter_level_brief(known: Any, level: Any) -> dict[str, Any]:
    """WP-99: the WP-84 level check, handed to the writer *before* it writes.

    The same limits :func:`letter_level_verdict` applies after the fact —
    ``lexical_coverage.check_copy_level`` — so an A1 letter can pass on the
    first try instead of burning two rejected drafts: up to A2 the band's own
    core word list (by frequency, at most ``LETTER_ALLOWED_WORDS_MAX``), the
    number of words allowed outside it, and the known-word floor.
    """

    from app.services.lexical_coverage import (
        COPY_COVERAGE_FLOOR,
        accidental_budget,
        band_index,
        band_of,
        load_lexicon,
    )

    band = getattr(known, "band", None) or band_of(str(level or "A1"))
    brief: dict[str, Any] = {
        "band": band,
        "max_words_outside_the_list": accidental_budget(band),
        "known_word_floor_percent": int(COPY_COVERAGE_FLOOR * 100),
        "max_words_per_sentence": {"A1": 10, "A2": 14}.get(band, 20),
        "rules": [
            "Names, numbers and due_vocabulary are always allowed.",
            "Short sentences, present tense and passé composé, everyday verbs.",
            "No idioms, no administrative or commercial jargon.",
        ],
    }
    if band_index(band) <= band_index("A2"):
        lexicon = load_lexicon()
        words = sorted(lexicon.core_lemmas(band), key=lambda lemma: (lexicon.rank(lemma) or 10**6, lemma))
        brief["allowed_words"] = words[:LETTER_ALLOWED_WORDS_MAX]
    return brief


#: The longest word list a letter prompt carries (A1's whole core list fits).
LETTER_ALLOWED_WORDS_MAX = 900


# Concrete, real-life sub-goals per scenario domain. The mission is "solved" — and
# the character closes the scene — the moment ALL of these are handled, so the
# conversation never drags on past the goal.
MISSION_SUCCESS_OBJECTIVES: dict[str, list[str]] = {
    "food_dining": ["Say what you want to order or cook", "Handle the one constraint they raise"],
    "housing": ["Describe the broken thing clearly", "Ask for a repair time", "Confirm when you are available"],
    "neighbours": ["Acknowledge their complaint", "Say what you will change"],
    # #114: no goal asks the learner for a number or an address they were never given; the
    # scene's own opening asks for the street where it needs it.
    "deliveries_admin": ["Explain what went wrong (the wrong door)", "Say what you want done with the parcel", "Say when you are at home to receive it"],
    "health": ["React to the proposed time", "Confirm a slot or propose a workable one"],
    "transport": ["Say whether you want to travel today or get a refund", "Confirm the next concrete step"],
    "social_plans": ["Say yes or no to the plan", "Confirm the time and the place"],
    "work": ["Say you will be late and by how long", "Give the reason and what you will do"],
    "services": ["Describe the problem and how long it has lasted", "Ask for a repair or compensation"],
    "shopping": ["Say what is wrong with the order", "Ask for an exchange or refund"],
    "bureaucracy": ["State what you need", "Confirm the missing document or detail"],
    "everyday_warmth": ["Reply warmly to their note", "Say one concrete next step"],
    "cast_first_letter": ["Answer their question", "Say one concrete next step"],
    # WP-125B proposal letters.
    "return_ticket": ["Choose one of the options or say none fits", "Give the constraint that decides it"],
    "lost_property": ["Describe the bag and one thing inside", "Say when you can come"],
    "quartier_council": ["Say one thing you like in the area", "Say one thing you miss or would change"],
    "short_let_stay": ["Say whether you leave or want to stay", "Explain what the decision depends on"],
    "building_works": ["Give a time when the workers can come in", "Name one constraint and ask for an arrangement"],
    "gazette_debate": ["Take a position", "Give a reason and answer the other side"],
    "parcel_dispute": ["State precisely why the delivery is disputed", "Say what you expect and by when"],
    "round_table": ["Accept or decline, with a reason", "Give your view of what the area risks losing"],
    "public_consultation": ["Say what the project would change", "Formulate one reservation or condition"],
}


# The authored letters' objectives (``success_signal``) are written in English;
# these are their French and German versions so the objective can follow the
# one-language rule. Keyed by the English text so every authored variant — the
# twelve domains, the mission-type fallbacks, the serial default — is covered.
AUTHORED_SUCCESS_SIGNAL_I18N: dict[str, dict[str, str]] = {
    "Samira knows what you want and whether to slice or set anything aside.": {
        "fr": "Samira sait quel pain tu veux.",
        "de": "Samira weiß, was du möchtest und ob sie etwas schneiden oder zurücklegen soll.",
    },
    "The landlord understands the issue and proposes a concrete time.": {
        "fr": "Monsieur Marchand comprend le problème et donne un jour et une heure.",
        "de": "Der Vermieter versteht das Problem und schlägt einen konkreten Termin vor.",
    },
    "Your neighbour feels heard and knows what will change.": {
        "fr": "Madame Vidal est contente et sait ce que tu vas faire.",
        "de": "Dein Nachbar fühlt sich gehört und weiß, was sich ändern wird.",
    },
    "Support has the right address and a clear next step.": {
        "fr": "Ils savent où tu habites et ce qu'ils vont faire.",
        "de": "Der Kundendienst hat die richtige Adresse und einen klaren nächsten Schritt.",
    },
    "The reception desk can book the right slot without calling again.": {
        "fr": "Le cabinet a le bon jour et la bonne heure pour toi.",
        "de": "Die Rezeption kann den richtigen Termin buchen, ohne noch einmal anzurufen.",
    },
    "The agent knows whether to reroute or refund you.": {
        "fr": "L'agent sait si tu veux un autre train ou ton argent.",
        "de": "Der Mitarbeiter weiß, ob er dich umbuchen oder dir das Geld erstatten soll.",
    },
    "Noémie knows you are coming and where to wait for you.": {
        "fr": "Noémie sait que tu viens et où te trouver.",
        "de": "Noémie weiß, dass du kommst und wo sie auf dich warten soll.",
    },
    "Nadia knows when you arrive and what to do meanwhile.": {
        "fr": "Nadia sait quand tu arrives.",
        "de": "Nadia weiß, wann du ankommst und was sie bis dahin tun soll.",
    },
    "Support logs the duration and gives a repair or compensation step.": {
        "fr": "Ils savent depuis quand tu n'as pas internet et quand ça va marcher.",
        "de": "Der Kundendienst notiert die Dauer und bietet eine Reparatur oder Entschädigung an.",
    },
    "The shop can send the correct size or confirm the return.": {
        "fr": "La boutique sait quelle taille tu veux.",
        "de": "Der Laden kann die richtige Größe schicken oder die Rücksendung bestätigen.",
    },
    "The clerk tells you which document or detail will complete the file.": {
        "fr": "La mairie te dit ce qu'il faut.",
        "de": "Die Sachbearbeitung sagt dir, welches Dokument oder welche Angabe die Akte vervollständigt.",
    },
    "Luc smiles instead of feeling annoyed and knows what you will do.": {
        "fr": "Luc sourit et sait ce que tu vas faire.",
        "de": "Luc lächelt, statt sich zu ärgern, und weiß, was du tun wirst.",
    },
    # WP-125B proposal letters.
    "The service knows which option you take, or what you need instead.": {
        "fr": "Le service sait quelle solution tu choisis, ou ce qu'il te faut.",
        "de": "Der Kundendienst weiß, welche Lösung du wählst oder was du stattdessen brauchst.",
    },
    "The office can check the bag is yours and knows when you will come.": {
        "fr": "Le service peut vérifier que le sac est à toi et sait quand tu passes.",
        "de": "Das Fundbüro kann prüfen, dass die Tasche dir gehört, und weiß, wann du vorbeikommst.",
    },
    "The council has one thing you like and one thing you miss in the area.": {
        "fr": "Le conseil sait ce qui te plaît et ce qui te manque dans le quartier.",
        "de": "Der Quartiersrat weiß, was dir im Viertel gefällt und was dir fehlt.",
    },
    "Hélène knows whether you leave on Saturday or want to stay, and what it depends on.": {
        "fr": "Hélène sait si tu pars samedi ou si tu veux rester, et de quoi cela dépend.",
        "de": "Hélène weiß, ob du am Samstag abreisen oder bleiben möchtest und wovon das abhängt.",
    },
    "The managing agent has your availability for a visit and knows your constraint.": {
        "fr": "Le syndic connaît tes disponibilités et ce qui te gêne.",
        "de": "Die Hausverwaltung kennt deine Verfügbarkeit für einen Besuch und weiß, was dich einschränkt.",
    },
    "The editor has your position and at least one reason for it.": {
        "fr": "Le journal connaît ta position et au moins une raison.",
        "de": "Die Redaktion kennt deine Position und mindestens einen Grund dafür.",
    },
    "The service has a precise account of what happened and knows what you ask for.": {
        "fr": "Le service dispose d'un récit précis des faits et sait ce que tu demandes.",
        "de": "Der Kundendienst hat eine genaue Darstellung des Geschehens und weiß, was du verlangst.",
    },
    "The association knows whether you will speak and has your view in a few lines.": {
        "fr": "L'association sait si tu interviens et connaît ton regard en quelques lignes.",
        "de": "Der Verein weiß, ob du sprichst, und kennt deine Sicht in ein paar Zeilen.",
    },
    "The town hall has your view of the project's effects and any reservation.": {
        "fr": "La mairie connaît ton avis sur les effets du projet et tes éventuelles réserves.",
        "de": "Das Bezirksamt kennt deine Einschätzung der Folgen des Projekts und deine Vorbehalte.",
    },
    "They know what to do next.": {
        "fr": "L'autre personne sait ce qu'il faut faire après.",
        "de": "Dein Gegenüber weiß, was als Nächstes zu tun ist.",
    },
    "Nadia can repeat your plan without asking three follow-up questions.": {
        "fr": "Nadia comprend ton plan et n'a pas de questions.",
        "de": "Nadia kann deinen Plan wiederholen, ohne drei Rückfragen zu stellen.",
    },
    "Mina understands what happened, why it matters, and what changes next.": {
        "fr": "Mina comprend ce qui se passe et pourquoi c'est important.",
        "de": "Mina versteht, was passiert ist, warum es wichtig ist und was sich als Nächstes ändert.",
    },
    "The agent knows the problem, the request, and the exact next step.": {
        "fr": "L'agent comprend le problème et sait ce qu'il faut faire.",
        "de": "Der Mitarbeiter kennt das Problem, die Bitte und den genauen nächsten Schritt.",
    },
    "The conversation can continue without sounding scripted.": {
        "fr": "Tu peux parler encore, comme dans la vie.",
        "de": "Das Gespräch kann weitergehen, ohne auswendig gelernt zu klingen.",
    },
    "The next person in the story knows exactly what to do.": {
        "fr": "La prochaine personne de l'histoire sait quoi faire.",
        "de": "Die nächste Person in der Geschichte weiß genau, was zu tun ist.",
    },
}


def success_signal_i18n(messenger: dict[str, Any]) -> dict[str, str]:
    """A letter's objective as ``{fr, en, de}`` (whichever are known).

    * generated letters carry ``success_signal_i18n`` from the writer;
    * authored letters are matched against ``AUTHORED_SUCCESS_SIGNAL_I18N``;
    * anything else (a learner-typed custom outcome, an artefact's French task,
      an older letter) comes back under ``fr`` only — the labelled fallback the
      client shows as French content with its translate button.
    """
    signal = str(messenger.get("success_signal") or "").strip()
    known = messenger.get("success_signal_i18n")
    if signal and isinstance(known, dict) and str(known.get("fr") or "").strip() == signal:
        return {k: str(v).strip() for k, v in known.items() if isinstance(v, str) and v.strip()}
    if signal in AUTHORED_SUCCESS_SIGNAL_I18N:
        return {"en": signal, **AUTHORED_SUCCESS_SIGNAL_I18N[signal]}
    return {"fr": signal} if signal else {}


def success_objectives_for(domain: Any, *, success_signal: str | None = None) -> list[str]:
    objectives = MISSION_SUCCESS_OBJECTIVES.get(str(domain or ""))
    if objectives:
        return list(objectives)
    if success_signal:
        return [str(success_signal)]
    return ["Handle the situation clearly", "Make the next step concrete"]


class SerialEpisodeNotReadyError(ValueError):
    """Raised when a serial mission is requested ahead of the story's filed beat."""

    def __init__(
        self,
        *,
        thread_id: UUID,
        episode_index: int | None,
        current_episode_index: int,
        blocking_episode: SerialEpisode | None = None,
    ) -> None:
        message = "Complete the current serial episode before starting the next mission."
        super().__init__(message)
        self.detail = {
            "code": "serial_episode_not_ready",
            "message": message,
            "thread_id": str(thread_id),
            "episode_index": episode_index,
            "current_episode_index": current_episode_index,
            "blocking_episode_index": blocking_episode.episode_index if blocking_episode else None,
            "blocking_kind": blocking_episode.kind if blocking_episode else None,
            "blocking_status": blocking_episode.status if blocking_episode else None,
        }


MISSION_SCENARIO_RESPONSE_FORMAT: dict[str, Any] = {
    "type": "json_schema",
    "json_schema": {
        "name": "mission_scenario",
        "strict": True,
        "schema": {
            "type": "object",
            "additionalProperties": False,
            "properties": {
                "title": {"type": "string"},
                "brief": {"type": "string"},
                "contact_name": {"type": "string"},
                "contact_role": {"type": "string"},
                "contact_initials": {"type": "string"},
                "scene_anchor": {"type": "string"},
                "thread_title": {"type": "string"},
                "opening_message": {"type": "string"},
                "ambient_cues": {"type": "array", "items": {"type": "string"}},
                "quick_replies": {"type": "array", "items": {"type": "string"}},
                "success_signal": {"type": "string"},
                "success_signal_en": {"type": "string"},
                "success_signal_de": {"type": "string"},
                "inbox_context": {"type": "string"},
                "domain": {"type": "string"},
                "channel": {"type": "string"},
                "tone": {"type": "string"},
                "twist": {"type": "string"},
                "mission_format": {"type": "string"},
            },
            "required": [
                "title", "brief", "contact_name", "contact_role", "contact_initials",
                "scene_anchor", "thread_title", "opening_message", "ambient_cues",
                "quick_replies", "success_signal", "success_signal_en", "success_signal_de",
                "inbox_context", "domain",
                "channel", "tone", "twist", "mission_format",
            ],
        },
    },
}


MISSION_CORRECTION_RESPONSE_FORMAT: dict[str, Any] = {
    "type": "json_schema",
    "json_schema": {
        "name": "real_world_mission_correction",
        "strict": True,
        "schema": {
            "type": "object",
            "additionalProperties": False,
            "properties": {
                "verdict": {"type": "string", "enum": ["accepted", "partial", "needs_revision"]},
                "score_0_4": {"type": "number"},
                "corrected_answer": {"type": "string"},
                "objective_progress": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "additionalProperties": False,
                        "properties": {
                            "id": {"type": "string"},
                            "label": {"type": "string"},
                            "met": {"type": "boolean"},
                            "note": {"type": "string"},
                        },
                        "required": ["id", "label", "met", "note"],
                    },
                },
                "concept_hits": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "additionalProperties": False,
                        "properties": {
                            "external_id": {"type": "string"},
                            "label": {"type": "string"},
                            "detected_count": {"type": "integer"},
                            "target_count": {"type": "integer"},
                        },
                        "required": ["external_id", "label", "detected_count", "target_count"],
                    },
                },
                "missing_targets": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "additionalProperties": False,
                        "properties": {
                            "external_id": {"type": "string"},
                            "label": {"type": "string"},
                            "detected_count": {"type": "integer"},
                            "target_count": {"type": "integer"},
                            "missing_count": {"type": "integer"},
                        },
                        "required": ["external_id", "label", "detected_count", "target_count", "missing_count"],
                    },
                },
                "errata": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "additionalProperties": False,
                        "properties": {
                            "display_label": {"type": "string"},
                            "learner_text": {"type": "string"},
                            "corrected_target": {"type": "string"},
                            "why_wrong": {"type": "string"},
                            "repair_hint": {"type": "string"},
                            "severity": {"type": "integer"},
                            "recurring": {"type": "boolean"},
                            "task_error_type": {"type": "string"},
                            "external_id": {"type": "string"},
                        },
                        "required": [
                            "display_label",
                            "learner_text",
                            "corrected_target",
                            "why_wrong",
                            "repair_hint",
                            "severity",
                            "recurring",
                            "task_error_type",
                            "external_id",
                        ],
                    },
                },
                "vocabulary_links": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "additionalProperties": False,
                        "properties": {
                            "learner_text": {"type": "string"},
                            "target": {"type": "string"},
                            "translation": {"type": "string"},
                        },
                        "required": ["learner_text", "target", "translation"],
                    },
                },
            },
            "required": [
                "verdict",
                "score_0_4",
                "corrected_answer",
                "objective_progress",
                "concept_hits",
                "missing_targets",
                "errata",
                "vocabulary_links",
            ],
        },
    },
}


MISSION_LLM_COST_EVENT_TYPE = "mission_llm_cost"

#: The English placeholders the pre-WP-74 phrase bank wrote as "glosses".
MISSION_PLACEHOLDER_GLOSSES = frozenset(
    {
        "mission-ready phrase",
        "reusable opening or reply fragment",
        "polished mission dispatch",
        "conversation reply from a mission",
    }
)


def is_polluted_mission_word(word: Any) -> bool:
    """A catalogue row the old mission phrase bank invented (placeholder gloss or tag)."""

    tags = {str(tag) for tag in (getattr(word, "topic_tags", None) or [])}
    gloss = str(getattr(word, "english_translation", "") or "").strip().lower()
    return "mission_phrase" in tags or gloss in MISSION_PLACEHOLDER_GLOSSES


def _record_mission_llm_cost(
    db: Session,
    *,
    user_id: Any,
    result: Any,
    purpose: str,
    mission_id: Any = None,
) -> None:
    """WP-74 — every paid mission call lands on the ``PilotEvent`` ledger.

    ``spend_guard.spend_today_usd`` only sees what is written there; mission
    scenario, correction, character and hook calls used to be invisible to it.
    """

    if user_id is None or result is None:
        return
    try:
        from app.services.pilot_events import PilotEventService

        PilotEventService(db).record(
            MISSION_LLM_COST_EVENT_TYPE,
            user_id=user_id,
            entity_type="real_world_mission" if mission_id is not None else None,
            entity_id=mission_id,
            payload={
                "purpose": purpose,
                "provider": getattr(result, "provider", None),
                "model": getattr(result, "model", None),
                "prompt_tokens": int(getattr(result, "prompt_tokens", 0) or 0),
                "completion_tokens": int(getattr(result, "completion_tokens", 0) or 0),
            },
            cost_usd=float(getattr(result, "cost", 0.0) or 0.0),
        )
    except Exception:  # pragma: no cover - a ledger row is never worth the reply
        logger.warning("Mission cost row could not be written", purpose=purpose)


#: What «the model call did not give an answer» means for every Courrier call (#333). Each call
#: site used to list its own exceptions, so a timeout that did not arrive as an
#: ``LLMProviderError`` took the learner's turn down at one site and was a quiet fallback at the
#: next. A call that raised any of these is a failed call: the caller says so, it never
#: reads it as an empty result.
MODEL_CALL_FAILED = (LLMProviderError, TimeoutError, OSError, ValueError, TypeError, KeyError, AttributeError)


def _safe_llm() -> LLMService | None:
    if not settings.ATELIER_LLM_ENABLED:
        return None
    try:
        return LLMService()
    except ValueError:
        return None


# ---------------------------------------------------------------------------
# WP-84 — a letter at the learner's level
# ---------------------------------------------------------------------------

#: Every French field of a generated letter the Courrier prints.
LETTER_FRENCH_FIELDS: tuple[str, ...] = (
    "title",
    "brief",
    "scene_anchor",
    "thread_title",
    "contact_role",
    "opening_message",
    "ambient_cues",
    "quick_replies",
    "success_signal",
    "inbox_context",
    "twist",
)
#: One rewrite with the guard's hint, then the authored letter (A1-safe).
LETTER_LEVEL_ATTEMPTS = 2


def letter_french_text(fields: dict[str, Any]) -> str:
    parts: list[str] = []
    for key in LETTER_FRENCH_FIELDS:
        value = fields.get(key)
        if isinstance(value, str) and value.strip():
            parts.append(value.strip())
        elif isinstance(value, list | tuple):
            parts.extend(str(item).strip() for item in value if str(item or "").strip())
    return " ".join(parts)


def letter_level_verdict(
    known: Any,
    fields: dict[str, Any],
    *,
    targets: Any = (),
    names: Any = (),
) -> Any:
    """The WP-84 lexical-level check of one letter against the learner's band."""

    from app.services.lexical_coverage import (
        LearnerLexicon,
        SceneText,
        _target_keys,
        check_copy_level,
    )

    proper = [fields.get("contact_name"), *list(names or ())]
    scene = SceneText(text=letter_french_text(fields), proper_nouns=_target_keys([p for p in proper if p]))
    return check_copy_level(scene, LearnerLexicon(known=known, targets=_target_keys(targets)))


def _objective_language_gap(data: dict[str, Any], user: User) -> str | None:
    """WP-68 §8: a generated letter's objective must exist in the learner's
    own language (en/de); the French one alone is not enough up to A2."""

    language = user_mother_tongue(user)
    if language not in {"en", "de"}:
        return None
    value = data.get(f"success_signal_{language}")
    if isinstance(value, str) and value.strip():
        return None
    return f"success_signal_{language}"


def _clean_feedback(text: Any) -> str:
    cleaned = str(text or "").strip()
    cleaned = re.sub(r"\b[Tt]he learner\b", "you", cleaned)
    cleaned = re.sub(r"\b[Tt]he user\b", "you", cleaned)
    # Providers sprinkle markdown into prose that is printed as plain text on the
    # page; a trailing "**" read as a typo in the correction itself.
    cleaned = re.sub(r"`([^`]+)`", r"« \1 »", cleaned)
    cleaned = cleaned.replace("`", "")
    cleaned = re.sub(r"\*{1,3}", "", cleaned)
    return re.sub(r"\s{2,}", " ", cleaned).strip(" -–—:;,")


def _concept_title(concept: GrammarConcept, asset_service: AtelierAssetService | None = None) -> str:
    if asset_service:
        try:
            blueprint = asset_service.approved_blueprint_payload(concept)
            title = blueprint.get("display_title")
            if title:
                return str(title)
        except Exception as exc:
            logger.debug(
                "Could not load approved concept title",
                concept_id=concept.id,
                error=str(exc),
            )
    return concept_title(concept, "fr")


def _source_ids(rows: list[Any]) -> list[str]:
    return [str(row.id) for row in rows if getattr(row, "id", None)]


def _dedupe_ints(values: list[Any]) -> list[int]:
    result: list[int] = []
    seen: set[int] = set()
    for value in values:
        if value is None:
            continue
        try:
            number = int(value)
        except (TypeError, ValueError):
            continue
        if number in seen:
            continue
        seen.add(number)
        result.append(number)
    return result


def _has_word(text: str, words: tuple[str, ...]) -> bool:
    """Whole-word (not substring) match, so "tu" is not found in "attitude" nor "formal" in "informal"."""
    lowered = (text or "").lower()
    return any(re.search(rf"(?<!\w){re.escape(word)}(?!\w)", lowered) for word in words)


def register_kind(register: str) -> str | None:
    """Read a free-text register description as "informal", "formal" or None.

    Informal wins: "informal" must never be read as "formal" (it contains it).
    """
    if _has_word(register, ("informal", "informel", "informelle", "casual", "tu", "tutoiement")):
        return "informal"
    if _has_word(register, ("formal", "formel", "formelle", "polite", "vous", "vouvoiement")):
        return "formal"
    return None


#: The shapes only a formal writer sends (#953): a person who says «tu» to the learner
#: writes a message or leaves a voice note, never a formal e-mail or a form.
FORMAL_FORMATS = frozenset({"email_formal", "admin_form"})


def format_for_writer(mission_format: Any, register: Any) -> str:
    """``mission_format`` as this writer would send it.

    #953 (child of #147): the letter's shape used to be drawn from the Courrier domain's
    channel and the format die, apart from who writes, so Marin's two-line note in tu over
    a shop's e-mail domain opened «Deine E-Mail · Ein Betreff, eine Anrede…». Every place
    that settles a letter's shape passes it through here with the writer's register: a
    formal shape from a writer in tu becomes a chat message; a writer in vous keeps it.
    """

    shape = str(mission_format or "chat_message")
    if shape in FORMAL_FORMATS and register_kind(str(register or "")) == "informal":
        return "chat_message"
    return shape


def _compact_text(value: Any, *, max_length: int = 800) -> str:
    return re.sub(r"\s+", " ", str(value or "")).strip()[:max_length]


def _normalize_phrase(value: Any) -> str:
    text = unicodedata.normalize("NFKD", str(value or ""))
    ascii_text = text.encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", " ", ascii_text.lower()).strip()


_QUOTE_VARIANTS = re.compile(r"[’‘‚‛`´]")


def _slim_frame_and_ask(messenger: dict[str, Any], brief: str) -> tuple[str, str, dict[str, str]]:
    """The Courrier's frame line, its ask and the ask per language, from the letter."""

    frame_parts = [
        _compact_text(messenger.get("contact_role") or messenger.get("contact_name"), max_length=80),
        _compact_text(messenger.get("scene_anchor") or messenger.get("inbox_context") or brief, max_length=180),
    ]
    frame = " · ".join(part for part in frame_parts if part)
    ask = (
        _compact_text(messenger.get("success_signal"), max_length=160)
        or _compact_text(brief, max_length=160)
        or "Une réponse en français qui règle la situation."
    )
    ask_by_language = {
        language: _compact_text(text, max_length=160)
        for language, text in success_signal_i18n(messenger).items()
    }
    return frame, ask, {key: value for key, value in ask_by_language.items() if value}


def reframe_slim_payload(slim: Any, *, messenger: dict[str, Any], brief: str) -> dict[str, Any]:
    """A generated letter rewritten for the serial keeps none of its old frame.

    WALK 2026-10-12: «Reach the landlord» printed the neighbour letter's P.S.
    («Elle n'est pas contente…») under M. Marchand, and a frame without the
    radiator: the serial rewrote the messenger but not the slim payload built
    from the generated variety.
    """

    frame, ask, ask_by_language = _slim_frame_and_ask(messenger, brief)
    return {
        **(slim if isinstance(slim, dict) else {}),
        "frame": frame,
        "ask": ask,
        "ask_by_language": ask_by_language,
        "channel": messenger.get("channel_label") or "message",
        "domain": None,
        "tone": None,
        "twist": messenger.get("twist") or None,
    }


def _normalized_repair_text(value: Any) -> str:
    """Case/whitespace/punctuation-insensitive form for echo detection.

    Curly and straight apostrophes fold together (iOS types U+2019), but accents
    stay significant — "probleme" -> "problème" is a real correction and must not
    compare equal, so this deliberately does NOT reuse `_normalize_phrase`.
    """
    text = unicodedata.normalize("NFC", str(value or "")).casefold()
    text = _QUOTE_VARIANTS.sub("'", text)
    text = re.sub(r"[^\w']+", " ", text)
    return " ".join(text.split())


# A correction card shows ONE short fragment. Anything wider is a rewrite of the
# learner's message, not a repair — the live corrector kept returning whole
# sentences (and, for a one-word reply, an entirely invented message) under the
# "corrected_target" key.
MISSION_FRAGMENT_MAX_WORDS = 6

# Corrector-internal / task-and-style commentary that must never reach the page.
# These are judgments about the *reply* (too short, too vague, off topic) or
# leaks of the correction prompt itself — neither is a French language error.
_META_FEEDBACK_MARKERS: tuple[str, ...] = (
    "short fragment",
    "fragment should",
    "should be corrected",
    "corrected_target",
    "learner_text",
    "why_wrong",
    "repair_hint",
    "task_error_type",
    "too short",
    "too long",
    "too vague",
    "lacks content",
    "lacks detail",
    "not specific enough",
    "off topic",
    "off-topic",
    "does not answer",
    "doesn't answer",
    "no answer yet",
    "keep a concrete",
    "add a concrete",
    "needs address",
    "empty response",
    # Same complaints, in the learner's language (the prose is no longer English).
    "phrase incomplète",
    "phrase incomplete",
    "pas assez",
    "trop court",
    "trop vague",
    "trop long",
    "manque de contenu",
    "hors sujet",
    "zu kurz",
    "zu vage",
    "unvollständig",
)

# "[votre adresse]", "{name}", "XXX" — scaffolding a provider slipped into a
# "polished" answer. Printing it as the learner's corrected reply is worse than
# printing nothing.


def _repair_tokens(value: Any) -> list[str]:
    return _normalized_repair_text(value).split()


def _narrow_repair_span(learner: str, corrected: str) -> tuple[str, str] | None:
    """Shrink a sentence-wide "correction" to the fragment that actually changed.

    Returns the (learner, corrected) fragment pair, or None when there is
    nothing to show: either the two texts are identical (an echo) or the change
    is so wide it is a rewrite rather than a repair.
    """
    learner_words = learner.split()
    corrected_words = corrected.split()
    learner_keys = _repair_tokens(learner)
    corrected_keys = _repair_tokens(corrected)
    if len(learner_words) != len(learner_keys) or len(corrected_words) != len(corrected_keys):
        # Punctuation split the two views apart; fall back to a size check only.
        if max(len(learner_words), len(corrected_words)) > MISSION_FRAGMENT_MAX_WORDS:
            return None
        return learner.strip(), corrected.strip()

    start = 0
    while start < len(learner_keys) and start < len(corrected_keys) and learner_keys[start] == corrected_keys[start]:
        start += 1
    end = 0
    while (
        end < len(learner_keys) - start
        and end < len(corrected_keys) - start
        and learner_keys[len(learner_keys) - 1 - end] == corrected_keys[len(corrected_keys) - 1 - end]
    ):
        end += 1
    learner_span = learner_words[start : len(learner_words) - end]
    corrected_span = corrected_words[start : len(corrected_words) - end]
    if not learner_span and not corrected_span:
        return None
    if max(len(learner_span), len(corrected_span)) > MISSION_FRAGMENT_MAX_WORDS:
        return None
    return " ".join(learner_span).strip(), " ".join(corrected_span).strip()


class MissionGenerator:
    """Create realistic mission briefs from concepts, errata, vocabulary, and news."""

    def __init__(self, db: Session, news_service: NewsService | None = None) -> None:
        self.db = db
        self.news_service = news_service or NewsService()

    async def build_payload(
        self,
        *,
        user: User,
        mission_type: str,
        cadence: str,
        atelier_session: AtelierSession | None = None,
        preferred_concept_ids: list[int] | None = None,
        preferred_errata_ids: list[UUID] | None = None,
        preferred_vocabulary_ids: list[int] | None = None,
        use_news: bool = True,
        custom_context: dict[str, Any] | None = None,
        stakes_level: int | None = None,
        active_category: str | None = None,
        recent_variety: list[dict[str, Any]] | None = None,
        fuel_source: str | None = None,
        seed: tuple[Any, ...] = (),
        chain: dict[str, Any] | None = None,
        correspondence: dict[str, Any] | None = None,
        authored_letter: dict[str, Any] | None = None,
        rotation: dict[str, Any] | None = None,
        withhold: bool = False,
    ) -> dict[str, Any]:
        """The letter's whole payload.

        WP-125B: ``rotation`` (the learner's band, recent letters and season, from
        :meth:`MissionScheduler._letter_rotation`) steers the choice; with
        ``withhold`` a fallback letter that is not credible for this learner raises
        :class:`NoCredibleLetter` instead of being sent.
        """
        mission_type = mission_type if mission_type in MISSION_TEMPLATES else "message"
        authored_letter = authored_letter if isinstance(authored_letter, dict) else None
        # A caller without a rotation still has a learner: the letter's subject is
        # never chosen above their reach (the B1–C1 letters, WP-125B proposal).
        rotation = rotation or {"band": self._letter_band(user)}
        custom_context = self._custom_context(custom_context)
        stakes_level = self._stakes_level(stakes_level, cadence=cadence)
        active_category = normalize_category(active_category) if active_category else None
        fuel_source = fuel_source if fuel_source in MISSION_FUEL_SOURCES else "vocab"
        chain = chain if isinstance(chain, dict) else None
        correspondence = correspondence if isinstance(correspondence, dict) else {}
        concepts = self._select_concepts(
            user=user,
            atelier_session=atelier_session,
            preferred_concept_ids=preferred_concept_ids,
            limit=3,
        )
        errata = self._select_errata(user=user, preferred_errata_ids=preferred_errata_ids, limit=3)
        vocabulary = self._select_vocabulary(
            user=user,
            preferred_vocabulary_ids=preferred_vocabulary_ids,
            active_category=active_category,
            limit=4,
        )
        variety_category = active_category
        if preferred_vocabulary_ids:
            # #777: words the learner asked to use choose the situation; the coverage
            # category only steps in when they have no topic of their own.
            variety_category = (
                self._dominant_vocabulary_category([item for item in vocabulary if item.get("bucket") == "preferred"])
                or variety_category
            )
        if not variety_category and (fuel_source == "vocab" or preferred_vocabulary_ids):
            variety_category = self._dominant_vocabulary_category(vocabulary)
        if authored_letter:
            # WP-99 (W13): the learner's first letter, authored, from the cast.
            variety = {
                key: value
                for key, value in authored_letter.items()
                if key not in {"success_signal_i18n", "character_id"}
            }
            variety.update(
                active_category=variety_category,
                fuel_source=fuel_source,
                fuel_detail=self._fuel_detail(fuel_source=fuel_source, active_category=variety_category),
                mission_format=self._mission_format_for_channel(variety.get("channel")),
            )
        else:
            variety = self._choose_variety(
                active_category=variety_category,
                recent_variety=recent_variety or [],
                fuel_source=fuel_source,
                seed=tuple(seed),
                forced_domain=(chain or {}).get("domain"),
                rotation=rotation,
            )
            if not custom_context:
                # #777: the situation is chosen; the «Use:» words are its words.
                vocabulary = self._vocabulary_for_situation(
                    user=user, vocabulary=vocabulary, domain=variety.get("domain"), limit=4
                )
        source_snapshot = await self._source_snapshot(
            user=user,
            mission_type=mission_type,
            use_news=use_news,
        )
        source_snapshot = {
            **source_snapshot,
            "mission_variety": {
                "domain": variety["domain"],
                "domain_label": variety["label"],
                "channel": variety["channel"],
                "tone": variety["tone"],
                "fuel_source": fuel_source,
                "active_category": variety_category,
            },
        }
        objectives = self._objectives(
            mission_type=mission_type,
            concepts=concepts,
            errata=errata,
            vocabulary=vocabulary,
            source_snapshot=source_snapshot,
            stakes_level=stakes_level,
        )
        title, brief = self._brief(
            mission_type=mission_type,
            cadence=cadence,
            source_snapshot=source_snapshot,
            concepts=concepts,
            variety=variety,
        )
        messenger = self._messenger_payload(
            mission_type=mission_type,
            source_snapshot=source_snapshot,
            concepts=concepts,
            variety=variety,
        )
        if authored_letter and authored_letter.get("success_signal_i18n"):
            messenger["success_signal_i18n"] = dict(authored_letter["success_signal_i18n"])
        scenario: dict[str, Any] | None = None
        if mission_type != "news_summary" and not authored_letter:
            scenario = self._llm_scenario(
                user=user,
                mission_type=mission_type,
                concepts=concepts,
                vocabulary=vocabulary,
                variety=variety,
                recent_variety=recent_variety or [],
                correspondence=correspondence,
                chain=chain,
                story_context=custom_context if custom_context.get("source") == "story_born" else None,
            )
            if scenario:
                title = scenario.get("title") or title
                brief = scenario.get("brief") or brief
                messenger = {**messenger, **scenario["messenger"]}
                variety = {**variety, **scenario.get("variety", {})}
        if vocabulary:
            messenger = self._with_vocabulary_focus(messenger, vocabulary)
        messenger = self._with_correspondence(messenger, correspondence=correspondence, chain=chain)
        band = (rotation or {}).get("band") or self._letter_band(user)
        if custom_context:
            title, brief, messenger, custom_objectives = self._customize_mission(
                mission_type=mission_type,
                title=title,
                brief=brief,
                messenger=messenger,
                custom_context=custom_context,
                concepts=concepts,
                learner_band=band,
            )
            objectives = [*custom_objectives, *objectives]
            if custom_context.get("source") == "story_born":
                # #117: a cast member's note is not the domain's letter, so the domain's
                # complication («Il reste un seul article à ta taille») is not their P.S.
                variety = {**variety, "twist": None}
        letter_fit, messenger = self._letter_fit(
            band=band,
            rotation=rotation,
            variety=variety,
            messenger=messenger,
            generated=bool(scenario),
            authored_letter=authored_letter,
            custom_context=custom_context,
            chain=chain,
        )
        brief = str(letter_fit.pop("follow_up_brief", None) or brief)
        if withhold and letter_fit.get("withheld"):
            raise NoCredibleLetter(
                str(letter_fit["withheld"]),
                chain_id=str((chain or {}).get("chain_id") or "") or None,
            )
        conversation_opening = messenger.get("opening_message") or self._conversation_opening(
            mission_type=mission_type,
            source_snapshot=source_snapshot,
        )
        # #953: the shape is the writer's. A cast member's note laid over an e-mail domain,
        # or a format the model returned, is held to the register the letter is written in.
        variety = {
            **variety,
            "mission_format": format_for_writer(
                variety.get("mission_format") or self._mission_format_for_channel(variety.get("channel")),
                messenger.get("target_register") or variety.get("register"),
            ),
        }
        prompt_payload = {
            "version": "real-world-mission-v3",
            "mission_type": mission_type,
            "cadence": cadence,
            "stakes_level": stakes_level,
            "experience": "reality_messenger",
            "custom_context": custom_context,
            "mission_format": variety["mission_format"],
            "variety": {
                "domain": variety.get("domain"),
                "domain_label": variety.get("label"),
                "contact": messenger.get("contact_name") or variety.get("contact_name"),
                "channel": variety.get("channel"),
                "channel_label": messenger.get("channel_label") or variety.get("channel_label"),
                "tone": variety.get("tone"),
                "twist": messenger.get("twist") or variety.get("twist"),
                "fuel_source": fuel_source,
                "active_category": variety_category,
                "recently_avoided": recent_variety or [],
                "mission_format": variety.get("mission_format"),
            },
            # WP-64 — the letter knows who it is from, what was said last time, and
            # where it sits in the affair. WP-65 renders these; the actor reads them.
            "chain": dict(chain) if chain else None,
            "correspondence": {
                "correspondent_id": correspondence.get("correspondent_id")
                or courrier.slug(messenger.get("contact_name") or variety.get("contact_name")),
                "thread_history": list(correspondence.get("thread_history") or []),
                "mood_line": correspondence.get("mood_line"),
                "mood": correspondence.get("mood"),
                "cooling_note": correspondence.get("cooling_note"),
                "origin": correspondence.get("origin") or "courrier",
            },
            "messenger": messenger,
            "success_objectives": success_objectives_for(
                variety.get("domain"), success_signal=messenger.get("success_signal")
            ),
            "conversation_opening": conversation_opening,
            "conversation_title": self._conversation_title(mission_type),
            "conversation_instruction": self._conversation_instruction(mission_type),
            "writing_title": self._writing_title(mission_type),
            "writing_instruction": self._writing_instruction(mission_type),
            "writing_placeholder": self._placeholder(mission_type),
            "min_words": max(
                self._min_words(mission_type=mission_type, stakes_level=stakes_level),
                int(cefr_generation_profile(user.proficiency_level).get("min_words") or 0),
            ),
            "max_words": self._max_words(stakes_level=stakes_level),
            "target_register": messenger.get("target_register") or variety.get("register") or "natural French; formal only when the scenario requires it",
            "show_source_context": mission_type == "news_summary",
            "source_context_card": self._source_context_card(source_snapshot) if mission_type == "news_summary" else None,
            "branching": {
                "enabled": True,
                "signals": ["understood", "needs_detail", "too_vague", "tone_mismatch"],
                "stakes_level": stakes_level,
                "tone_failures_matter": stakes_level >= 3,
            },
            "target_vocabulary": vocabulary,
            "slim_payload": self._slim_payload(
                user=user,
                brief=brief,
                messenger=messenger,
                mission_type=mission_type,
                vocabulary=vocabulary,
                variety=variety,
            ),
        }
        # WP-125B: the letter's own cost, read by the day as an optional extension.
        letter_fit["estimated_seconds"] = letter_estimate_seconds(
            band=band,
            french=[messenger.get("opening_message"), brief],
            objectives=objectives,
            reply_words=int(cefr_generation_profile(band).get("min_words") or 0),
        )
        prompt_payload[LETTER_FIT_KEY] = letter_fit
        target_vocabulary_ids = [item["word_id"] for item in vocabulary]
        target_vocabulary_ids.extend(error.linked_word_id for error in errata if error.linked_word_id)
        return {
            "title": title,
            "brief": brief,
            "selected_concept_ids": [concept.id for concept in concepts],
            "target_errata_ids": _source_ids(errata),
            "target_vocabulary_ids": _dedupe_ints(target_vocabulary_ids),
            "source_snapshot": source_snapshot,
            "objectives": objectives,
            "prompt_payload": prompt_payload,
            "stakes_level": stakes_level,
        }

    @staticmethod
    def _stakes_level(value: int | None, *, cadence: str) -> int:
        if value is not None:
            try:
                return max(1, min(3, int(value)))
            except (TypeError, ValueError):
                return 1
        if cadence == "post_session":
            return 2
        return 1

    def _letter_band(self, user: User) -> str:
        """The band a letter must not fall far below (WP-125B).

        The highest of what the learner declared and what was measured: a C1
        learner whose measured estimate has not caught up yet is still not sent
        an A1 bread question.
        """

        values = (
            getattr(user, "proficiency_level", None),
            getattr(user, "cefr_estimate", None),
            _learner_level_code(self.db, user),
        )
        index = max((letter_band_index(value) for value in values if value), default=0)
        return LETTER_BANDS[index]

    def _letter_fit(
        self,
        *,
        band: str,
        rotation: dict[str, Any] | None,
        variety: dict[str, Any],
        messenger: dict[str, Any],
        generated: bool,
        authored_letter: dict[str, Any] | None,
        custom_context: dict[str, Any],
        chain: dict[str, Any] | None,
    ) -> tuple[dict[str, Any], dict[str, Any]]:
        """``(letter_fit, messenger)``: what this letter is, at which level, for whom.

        ``letter_fit`` is stamped on the payload: ``source`` (``generated``,
        ``canned``, ``story_frame``, ``authored`` or ``custom``), ``level`` and
        ``reach`` (the band its French is at, and the highest learner band it is
        credible for), ``request_key`` (what it asks, for the recency rule),
        ``follow_up_of`` (the earlier letter of the same affair it answers) and
        ``withheld`` — the reason a fallback letter is not credible today, or
        ``None``. A canned follow-up gets its own authored opening, which names
        the earlier exchange; without one it is withheld.
        """

        fit: dict[str, Any] = {
            "band": band,
            "served_at": datetime.now(UTC).isoformat(),
            "follow_up_of": str((chain or {}).get("after_mission_id") or "") or None,
            "withheld": None,
        }
        source = (custom_context or {}).get("source")
        if authored_letter:
            fit.update(
                source="authored",
                level=str(authored_letter.get("level") or band),
                open_ended=bool(authored_letter.get("open_ended")),
                request_key=str(authored_letter.get("domain") or "cast_first_letter"),
            )
        elif source == "story_born":
            about = f"{custom_context.get('character_name')}|{custom_context.get('summary_fr')}"
            key = "story:" + hashlib.sha256(about.encode("utf-8")).hexdigest()[:12]
            if generated:
                fit.update(source="generated", level=band, open_ended=True, request_key=key)
            else:
                level, frame = story_frame_for(band)
                open_ended = bool(frame.get("open_ended", True))
                fit.update(source="story_frame", level=level, open_ended=open_ended, request_key=key)
                if not letter_reaches(level, band, open_ended=open_ended):
                    fit["withheld"] = "below_band"
            if rotation and key in rotation.get("completed_recent", ()):
                # The same person about the same thing, answered this week.
                fit["withheld"] = "completed_recently"
        elif custom_context:
            fit.update(source="custom", level=band, open_ended=True, request_key=None)
        elif generated:
            fit.update(
                source="generated",
                level=band,
                open_ended=False,
                request_key=str(variety.get("domain") or "") or None,
            )
        else:
            fit.update(
                source="canned",
                level=str(variety.get("level") or "A1"),
                open_ended=bool(variety.get("open_ended")),
                request_key=str(variety.get("domain") or "") or None,
            )
            if chain:
                # A follow-up reprinting letter 1 word for word asks the learner the
                # question they just answered. Only an authored follow-up, written
                # for letter 1's canned text, may carry the affair on.
                follow_ups = follow_ups_of(variety)
                step = int(chain.get("index") or 2) - 2
                if chain.get("after_source") == "canned" and 0 <= step < len(follow_ups):
                    messenger = {**messenger, "opening_message": follow_ups[step]["opening_message"]}
                    if follow_ups[step].get("brief"):
                        fit["follow_up_brief"] = follow_ups[step]["brief"]
                    problem = canned_letter_problem(variety, rotation, follow_up=True) if rotation else None
                else:
                    problem = "follow_up_unwritten"
            else:
                problem = canned_letter_problem(variety, rotation) if rotation else None
            fit["withheld"] = problem
        fit["reach"] = letter_reach(fit["level"], open_ended=fit["open_ended"])
        return fit, messenger

    @staticmethod
    def _min_words(*, mission_type: str, stakes_level: int) -> int:
        base = 35 if mission_type == "message" else 50
        return base + {1: 0, 2: 20, 3: 40}.get(stakes_level, 0)

    @staticmethod
    def _max_words(*, stakes_level: int) -> int:
        return {1: 150, 2: 190, 3: 230}.get(stakes_level, 150)

    def _select_concepts(
        self,
        *,
        user: User,
        atelier_session: AtelierSession | None,
        preferred_concept_ids: list[int] | None,
        limit: int,
    ) -> list[GrammarConcept]:
        concept_ids: list[int] = []
        ordered: list[GrammarConcept] = []
        seen: set[int] = set()
        if preferred_concept_ids:
            preferred_ids = [int(item) for item in preferred_concept_ids if item]
            preferred_rows = self.db.query(GrammarConcept).filter(GrammarConcept.id.in_(preferred_ids)).all()
            by_id = {row.id: row for row in preferred_rows}
            for concept_id in preferred_ids:
                concept = by_id.get(concept_id)
                if concept and concept.id not in seen:
                    ordered.append(concept)
                    seen.add(concept.id)
                if len(ordered) >= limit:
                    return ordered
            concept_ids.extend(preferred_ids)
        if atelier_session:
            concept_ids.extend(int(item) for item in (atelier_session.selected_concept_ids or []) if item)
        for error in ErrorMemoryService(self.db).due_error_records(user, limit=limit):
            if error.concept_id:
                concept_ids.append(error.concept_id)
        if concept_ids:
            rows = (
                self.db.query(GrammarConcept)
                .filter(GrammarConcept.id.in_(concept_ids), GrammarConcept.active.is_(True))
                .all()
            )
            by_id = {row.id: row for row in rows}
            for concept_id in concept_ids:
                concept = by_id.get(concept_id)
                if concept and concept.id not in seen:
                    ordered.append(concept)
                    seen.add(concept.id)
                if len(ordered) >= limit:
                    return ordered

        # EXPERIENCE-REVIEW 2026-10-04: the fallback was the catalogue's first units —
        # a C1 learner's letter asked to «Placer une fois : Je suis, tu es». It is now
        # the units the learner has met, latest first, then their own level's.
        from app.db.models.grammar import UserGrammarProgress

        met = (
            self.db.query(GrammarConcept)
            .join(UserGrammarProgress, UserGrammarProgress.concept_id == GrammarConcept.id)
            .filter(
                UserGrammarProgress.user_id == user.id,
                GrammarConcept.active.is_(True),
                ~GrammarConcept.id.in_(seen) if seen else True,
            )
            .order_by(UserGrammarProgress.last_review.desc().nullslast(), GrammarConcept.difficulty_order.desc())
            .limit(max(0, limit - len(ordered)))
            .all()
        )
        ordered.extend(met)
        seen.update(concept.id for concept in met)
        if len(ordered) >= limit:
            return ordered[:limit]
        level = _learner_level_code(self.db, user)
        fallback = (
            self.db.query(GrammarConcept)
            .filter(
                GrammarConcept.active.is_(True),
                GrammarConcept.external_id.isnot(None),
                GrammarConcept.external_id != "",
                GrammarConcept.level == level if level else True,
                ~GrammarConcept.id.in_(seen) if seen else True,
            )
            .order_by(GrammarConcept.difficulty_order.asc(), GrammarConcept.id.asc())
            .limit(max(0, limit - len(ordered)))
            .all()
        )
        return [*ordered, *fallback][:limit]

    def _select_errata(
        self,
        *,
        user: User,
        preferred_errata_ids: list[UUID] | None,
        limit: int,
    ) -> list[UserError]:
        ordered: list[UserError] = []
        seen: set[UUID] = set()
        if preferred_errata_ids:
            preferred = (
                self.db.query(UserError)
                .filter(UserError.user_id == user.id, UserError.id.in_(preferred_errata_ids))
                .all()
            )
            by_id = {row.id: row for row in preferred}
            for error_id in preferred_errata_ids:
                row = by_id.get(error_id)
                if row and row.id not in seen:
                    ordered.append(row)
                    seen.add(row.id)
        for row in ErrorMemoryService(self.db).due_error_records(user, limit=limit * 2):
            if row.id not in seen:
                ordered.append(row)
                seen.add(row.id)
            if len(ordered) >= limit:
                break
        return ordered[:limit]

    def _select_vocabulary(
        self,
        *,
        user: User,
        limit: int,
        preferred_vocabulary_ids: list[int] | None = None,
        active_category: str | None = None,
    ) -> list[dict[str, Any]]:
        selected: list[dict[str, Any]] = []
        seen_word_ids: set[int] = set()

        def add_item(item: dict[str, Any]) -> None:
            if len(selected) >= limit:
                return
            try:
                word_id = int(item.get("word_id"))
            except (TypeError, ValueError):
                return
            word = _compact_text(item.get("word"), max_length=80)
            if not word or word_id in seen_word_ids:
                return
            translations = item.get("translations") if isinstance(item.get("translations"), dict) else {}
            translation = (
                _compact_text(item.get("translation"), max_length=90)
                or _compact_text(gloss_from_map(translations, user_mother_tongue(user)), max_length=90)
            )
            selected.append(
                {
                    "word_id": word_id,
                    "word": word,
                    "translation": translation,
                    "bucket": item.get("bucket") or "due",
                    "scheduler": item.get("scheduler") or "fsrs",
                    "priority_score": item.get("priority_score") or 0,
                    "part_of_speech": item.get("part_of_speech"),
                    "topic_tags": item.get("topic_tags") or [],
                    "example_sentence": item.get("example_sentence"),
                    "example_translation": item.get("example_translation"),
                }
            )
            seen_word_ids.add(word_id)

        preferred_ids = _dedupe_ints(preferred_vocabulary_ids or [])
        if preferred_ids:
            rows = self.db.query(VocabularyWord).filter(VocabularyWord.id.in_(preferred_ids), shown_to(user.id)).all()
            by_id = {row.id: row for row in rows}
            for word_id in preferred_ids:
                word = by_id.get(word_id)
                if not word:
                    continue
                add_item(
                    {
                        "word_id": word.id,
                        "word": word.word,
                        **gloss_payload(word, user_mother_tongue(user)),
                        "bucket": "preferred",
                        "scheduler": "explicit",
                        "priority_score": 1.0,
                        "part_of_speech": word.part_of_speech,
                        "topic_tags": outgoing_tags(word),
                        "example_sentence": word.example_sentence,
                        "example_translation": word.example_translation,
                    }
                )

        # "Les mots du jour": the day's due/fragile slate words lead the
        # default daily mission (capped so recently-nailed words keep a slot),
        # so the same vocabulary crosses read → retrieve → produce in one day.
        # Seeded (preferred) and category-themed missions keep their own
        # identity and are left alone.
        if len(selected) < limit and not preferred_ids and not active_category:
            slate_ids = [
                word_id
                for word_id in DailyWordSlateService(self.db).focus_word_ids(user=user)
                if word_id not in seen_word_ids
            ][: max(1, limit - 1)]
            if slate_ids:
                rows = self.db.query(VocabularyWord).filter(VocabularyWord.id.in_(slate_ids)).all()
                by_id = {row.id: row for row in rows}
                for word_id in slate_ids:
                    word = by_id.get(word_id)
                    if not word:
                        continue
                    add_item(
                        {
                            "word_id": word.id,
                            "word": word.word,
                            **gloss_payload(word, user_mother_tongue(user)),
                            "bucket": "mot_du_jour",
                            "scheduler": "slate",
                            "priority_score": 0.9,
                            "part_of_speech": word.part_of_speech,
                            "topic_tags": outgoing_tags(word),
                            "example_sentence": word.example_sentence,
                            "example_translation": word.example_translation,
                        }
                    )

        if len(selected) < limit:
            recently_nailed = VocabularyCoverageService(self.db).recently_nailed_vocabulary(
                user=user,
                category=active_category,
                limit=limit * 2,
            )
            for item in recently_nailed:
                add_item(item)
                if len(selected) >= limit:
                    break

        if len(selected) < limit and active_category and not preferred_ids:
            # Pull common words from the deck and match tags in Python so the selector
            # behaves the same on SQLite tests and PostgreSQL production.
            scan_limit = max(limit * 40, 200)
            category_rows = (
                self.db.query(VocabularyWord)
                .filter(VocabularyWord.direction == "fr_to_de")
                .order_by(VocabularyWord.frequency_rank.asc().nullslast())
                .limit(scan_limit)
                .all()
            )
            for word in category_rows:
                categories = {normalize_category(str(tag)) for tag in (word.topic_tags or [])}
                if active_category not in categories:
                    continue
                add_item(
                    {
                        "word_id": word.id,
                        "word": word.word,
                        **gloss_payload(word, user_mother_tongue(user)),
                        "bucket": "topic",
                        "scheduler": "explicit",
                        "priority_score": 0.5,
                        "part_of_speech": word.part_of_speech,
                        "topic_tags": outgoing_tags(word),
                    }
                )
                if len(selected) >= limit:
                    break

        if len(selected) < limit:
            if active_category:
                remaining = limit - len(selected)
                due_limit = max(1, min(remaining, 2))
                fragile_limit = max(0, min(remaining - due_limit, 1))
                new_limit = 0
            else:
                due_limit = max(1, min(limit, 2))
                fragile_limit = max(0, min(limit, 1))
                new_limit = 0 if preferred_ids else max(0, limit - 3)
            recommendations = ProgressService(self.db).get_vocabulary_recommendations(
                user=user,
                limit=limit * 2,
                due_limit=due_limit,
                fragile_limit=fragile_limit,
                new_limit=new_limit,
                direction="fr_to_de",
            )
            for item in recommendations.get("items") or []:
                add_item(item)
                if len(selected) >= limit:
                    break
        return selected[:limit]

    def _slim_payload(
        self,
        *,
        user: User,
        brief: str,
        messenger: dict[str, Any],
        mission_type: str,
        vocabulary: list[dict[str, Any]],
        variety: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        variety = variety or {}
        frame, ask, ask_by_language = _slim_frame_and_ask(messenger, brief)
        used_word_ids = _dedupe_ints([item.get("word_id") for item in vocabulary])
        used_verb_lemmas = [
            str(item.get("word") or "").strip().lower()
            for item in vocabulary
            if str(item.get("part_of_speech") or "").lower() in {"verb", "verbe"}
        ]
        return {
            "frame": frame,
            "ask": ask,
            # The objective as chrome: {fr, en, de} when known. The client picks
            # by the one-language rule; a letter with only one version falls back
            # to `ask` (see web-frontend/pages/missions.tsx `missionAsk`).
            "ask_by_language": ask_by_language,
            "input_kind": "chat" if mission_type == "conversation" else "message",
            "channel": variety.get("channel") or messenger.get("channel_label") or "message",
            "domain": variety.get("domain"),
            "tone": variety.get("tone"),
            "twist": messenger.get("twist") or variety.get("twist"),
            "cefr_band": getattr(user, "cefr_estimate", None) or getattr(user, "proficiency_level", None) or "A1",
            "used_word_ids": used_word_ids,
            "used_verb_lemmas": used_verb_lemmas,
        }

    def _choose_variety(
        self,
        *,
        active_category: str | None,
        recent_variety: list[dict[str, Any]],
        fuel_source: str,
        seed: tuple[Any, ...] = (),
        forced_domain: str | None = None,
        rotation: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        """Seeded weighted sampling over domain × contact × format (WP-64).

        What this replaces was ``ordered[0]`` over an alphabetical tiebreak: every
        learner in the product walked the same catalogue in the same order, which
        is the most visible kind of "this is a content list, not a world".

        Recency is applied in two tiers, and the difference matters. Domain and
        contact are *excluded* while they are in the recent window — meeting the
        same baker two days running is not variety, it is a bug — whereas channel
        and tone only lose weight, because there are fewer of them than there are
        domains and a hard ban on them would empty the pool. When a chain is
        running, ``forced_domain`` pins the setup: letter 2 of an affair is from
        the same person about the same thing, and that is the point.

        WP-125B narrows the catalogue first (``rotation``, see
        :meth:`MissionScheduler._letter_rotation`): a request completed in the
        last week is out, a premise the running season contradicts is out, and
        when no model can write the letter, only the canned letters still
        credible for this learner (band, reprint window) are in. Each narrowing
        steps aside when it would empty the catalogue; :meth:`build_payload`
        then withholds a canned letter that is not credible.
        """

        category = active_category
        recent_domains = {str(item.get("domain") or "") for item in recent_variety}
        recent_contacts = {str(item.get("contact") or item.get("contact_name") or "") for item in recent_variety}
        recent_channels = {str(item.get("channel") or "") for item in recent_variety}
        recent_tones = {str(item.get("tone") or "") for item in recent_variety}
        recent_formats = {
            str(item.get("mission_format") or "") for item in recent_variety if item.get("mission_format")
        }

        def fresh(item: dict[str, Any]) -> bool:
            return (
                str(item.get("domain") or "") not in recent_domains
                and str(item.get("contact_name") or "") not in recent_contacts
            )

        catalogue = list(REAL_WORLD_MISSION_DOMAINS)
        if rotation:
            for keep in (
                lambda item: str(item.get("domain")) not in rotation.get("completed_recent", ()),
                lambda item: not rotation.get("season_active") or item.get("season_safe", True),
                # Never a letter above the learner's reach, model or not: when the
                # model's draft is refused twice, the authored text itself is printed.
                lambda item: letter_band_index(item.get("level")) <= letter_band_index(rotation.get("band")) + LETTER_STRETCH,
                lambda item: rotation.get("model_available", True) or canned_letter_credible(item, rotation),
            ):
                catalogue = [item for item in catalogue if keep(item)] or catalogue
            # #777 / #994: a situation the learner has had is not served again, by the
            # model or the canned text, until every other one has been.
            catalogue = least_recently_served(catalogue, rotation.get("served") or {})
        pool: list[dict[str, Any]] = []
        if forced_domain:
            pool = [item for item in REAL_WORLD_MISSION_DOMAINS if str(item.get("domain")) == str(forced_domain)]
        if not pool:
            matching = [
                item
                for item in catalogue
                if category and category in item.get("categories", set())
            ]
            if matching:
                # A domain whose whole subject *is* this category beats one that
                # merely touches it: food words belong at the bakery counter, not at
                # a picnic that happens to mention food.
                sharpest = min(len(item.get("categories") or ()) for item in matching)
                matching = [item for item in matching if len(item.get("categories") or ()) == sharpest]
            fresh_matching = [item for item in matching if fresh(item)]
            pool = (
                fresh_matching
                or [item for item in catalogue if fresh(item)]
                or matching
                or catalogue
            )
        # Channels are kept out by recency, as far back as the pool allows: first
        # every channel in the recent window, then all but the oldest, down to the
        # last letter's alone. The same channel twice in a row reads as a repeat
        # even when the setup changed, and keeping out only the last one let eight
        # letters land on five channels for some seeds.
        recent_channel_order = [str(seen.get("channel") or "") for seen in recent_variety]
        for depth in range(len(recent_channel_order), 0, -1):
            banned = set(recent_channel_order[:depth]) - {""}
            if not banned:
                continue
            other_channel = [item for item in pool if str(item.get("channel") or "") not in banned]
            if other_channel:
                pool = other_channel
                break
        weighted = [
            (
                item,
                1.0
                * (0.45 if str(item.get("channel") or "") in recent_channels else 1.0)
                * (0.7 if str(item.get("tone") or "") in recent_tones else 1.0),
            )
            for item in pool
        ]
        pick = courrier.weighted_pick(weighted, "variety", *seed) or pool[0]
        variety = {key: value for key, value in pick.items() if key != "categories"}
        variety["active_category"] = category
        variety["fuel_source"] = fuel_source
        variety["fuel_detail"] = self._fuel_detail(fuel_source=fuel_source, active_category=category)
        variety["mission_format"] = self._choose_format(
            channel=variety.get("channel"),
            recent_formats=recent_formats,
            seed=seed,
            register=variety.get("register"),
        )
        return variety

    @staticmethod
    def _choose_format(
        *,
        channel: Any,
        recent_formats: set[str],
        seed: tuple[Any, ...] = (),
        register: Any = None,
    ) -> str:
        """The shape of the letter: usually the channel's own, sometimes not.

        A support chat is normally a chat message, but an operator who leaves a
        voicemail is a real thing that happens, and the third identical chat bubble
        in a row is what makes the Courrier feel like a form rather than a life.
        Only shapes the writer would send are dealt (#953): no formal e-mail from a
        writer in tu.
        """

        natural = format_for_writer(MissionGenerator._mission_format_for_channel(channel), register)
        alternatives = [
            item
            for item in MISSION_FORMAT_ALTERNATIVES
            if item != natural and format_for_writer(item, register) == item
        ]
        weighted = [(natural, 4.0 if natural not in recent_formats else 1.4)]
        weighted.extend(
            (item, (0.5 if item not in recent_formats else 0.15)) for item in alternatives
        )
        return str(courrier.weighted_pick(weighted, "format", *seed) or natural)

    def _word_categories(self, vocabulary: list[dict[str, Any]]) -> dict[int, set[str]]:
        """Each word's vocabulary categories: its topic tags and the category the
        coverage map files it under (keywords included: «marché» is food)."""

        ids = _dedupe_ints([item.get("word_id") for item in vocabulary])
        rows = self.db.query(VocabularyWord).filter(VocabularyWord.id.in_(ids)).all() if ids else []
        by_id = {row.id: row for row in rows}
        result: dict[int, set[str]] = {}
        for item in vocabulary:
            try:
                word_id = int(item.get("word_id"))
            except (TypeError, ValueError):
                continue
            tags = list(item.get("topic_tags") or [])
            row = by_id.get(word_id)
            categories = {normalize_category(str(tag)) for tag in tags}
            if row is not None:
                categories |= {normalize_category(str(tag)) for tag in row.topic_tags or []}
                categories.add(primary_category(row))
            result[word_id] = categories
        return result

    def _vocabulary_for_situation(
        self,
        *,
        user: User,
        vocabulary: list[dict[str, Any]],
        domain: Any,
        limit: int,
    ) -> list[dict[str, Any]]:
        """#777: the «Use:» words of a letter about ``domain``.

        The words used to be picked from the learner's coverage category and the
        situation from wherever the catalogue fell back to, so a clothes-shop letter
        said «Use: restaurant, marche». A word the learner asked for stays (it chose the
        situation, see :meth:`build_payload`); any other topical word off the situation
        gives its place to one of the situation's own words."""

        situation = situation_categories(domain)
        if not situation or not vocabulary:
            return vocabulary

        def fits(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
            categories = self._word_categories(items)
            return [
                item
                for item in items
                if item.get("bucket") == "preferred"
                or word_fits_situation(categories.get(int(item.get("word_id") or 0), set()), situation)
            ]

        kept = fits(vocabulary)
        if len(kept) == len(vocabulary):
            return vocabulary
        seen = {item.get("word_id") for item in vocabulary}
        for category in sorted(situation - GENERAL_WORD_CATEGORIES) or sorted(situation):
            if len(kept) >= limit:
                break
            more = [
                item
                for item in self._select_vocabulary(user=user, limit=limit, active_category=category)
                if item.get("word_id") not in seen
            ]
            for item in fits(more):
                if len(kept) >= limit:
                    break
                kept.append(item)
                seen.add(item.get("word_id"))
        return kept

    @staticmethod
    def _dominant_vocabulary_category(vocabulary: list[dict[str, Any]]) -> str | None:
        counts: dict[str, int] = {}
        for item in vocabulary:
            for tag in item.get("topic_tags") or []:
                category = normalize_category(str(tag))
                if category and category != "uncategorized":
                    counts[category] = counts.get(category, 0) + 1
        if not counts:
            return None
        return sorted(counts.items(), key=lambda item: (-item[1], item[0]))[0][0]

    @staticmethod
    def _mission_format_for_channel(channel: Any) -> str:
        normalized = str(channel or "").strip().lower()
        if normalized in {"voice_note", "phone_call"}:
            return "voicemail_reply"
        if normalized in {"email", "formal_email"}:
            return "email_formal"
        if normalized == "admin_form":
            return "admin_form"
        return "chat_message"

    @staticmethod
    def _fuel_detail(*, fuel_source: str, active_category: str | None) -> dict[str, Any]:
        month = datetime.now(UTC).month
        seasonal_seed = {
            1: "January paperwork and winter errands",
            2: "grey-weather routines",
            3: "early spring plans",
            4: "Easter travel and changing schedules",
            5: "bank holidays and terraces reopening",
            6: "heat, exams, and end-of-year plans",
            7: "summer closures and visitors",
            8: "August absences and reduced opening hours",
            9: "la rentree",
            10: "rainy commutes and autumn admin",
            11: "strike notices and darker evenings",
            12: "holiday logistics",
        }.get(month, "ordinary Paris errands")
        if fuel_source == "theme":
            return {"theme": active_category or "everyday city life", "seed": seasonal_seed}
        if fuel_source == "news_seed":
            return {"theme": "light French current-life seed", "seed": seasonal_seed}
        return {"theme": "recently nailed vocabulary", "seed": active_category or "learner vocabulary"}

    @staticmethod
    def _with_vocabulary_focus(messenger: dict[str, Any], vocabulary: list[dict[str, Any]]) -> dict[str, Any]:
        words = [str(item.get("word") or "").strip() for item in vocabulary[:3] if item.get("word")]
        if not words:
            return messenger
        focus_label = ", ".join(words)
        realism_rules = list(messenger.get("realism_rules") or [])
        realism_rules.append(f"Make the situation genuinely need one of these learner words, without presenting them as a list: {focus_label}.")
        return {
            **messenger,
            "realism_rules": realism_rules,
            "vocabulary_focus": vocabulary,
        }

    @staticmethod
    def _with_correspondence(
        messenger: dict[str, Any],
        *,
        correspondence: dict[str, Any],
        chain: dict[str, Any] | None,
    ) -> dict[str, Any]:
        """Give the letter its history: same person, same affair, same grudge (WP-64).

        Three things the Courrier could not say before this package. Letter 2 of an
        affair is written by the *same* person as letter 1 (so the contact identity
        is pinned, not re-rolled). Someone who has written three times remembers the
        three times. And someone the learner left on read says so — once, without
        reproach, because an ignored letter cools a person; it does not fail a
        learner.
        """

        messenger = dict(messenger)
        rules = list(messenger.get("realism_rules") or [])
        correspondent = (chain or {}).get("correspondent") or {}
        if not correspondent.get("name") and correspondence.get("correspondent_name"):
            # A story-born letter: the writer is the cast member who was in the scene,
            # not whichever generic contact the custom-scenario templates invented.
            correspondent = {"name": correspondence["correspondent_name"]}
        if correspondent.get("name"):
            messenger["contact_name"] = correspondent["name"]
            if correspondent.get("role"):
                messenger["contact_role"] = correspondent["role"]
            if correspondent.get("initials"):
                messenger["contact_initials"] = correspondent["initials"]
        history = list(correspondence.get("thread_history") or [])
        if history:
            recap = " · ".join(
                f"{_compact_text(item.get('summary_fr'), max_length=90)}"
                f"{' (réglé)' if item.get('outcome') == 'kept' else ''}"
                for item in history[-3:]
                if item.get("summary_fr")
            )
            if recap:
                messenger["thread_recap"] = recap
                rules.append(
                    "You have written to this person before; you both remember it. "
                    f"Earlier exchanges, oldest first: {recap}. Refer to at most one of them, in passing."
                )
        if chain:
            previous = _compact_text((chain or {}).get("after_summary_fr"), max_length=120)
            outcome = str((chain or {}).get("after_outcome") or "")
            messenger["chain_note"] = (
                f"Lettre {chain.get('index')} sur {chain.get('total')}"
                + (f" · suite de « {previous} »" if previous else "")
            )
            rules.append(
                f"This is letter {chain.get('index')} of {chain.get('total')} in the same affair. "
                + {
                    "kept": "Last time they handled it, so open warmly and raise the next complication.",
                    "partial": "Last time they half-handled it, so start from the loose end.",
                    "missed": "Last time the essential thing went unsaid, so ask for it plainly.",
                    "ignored": "They never answered you, so write once more, more briefly.",
                }.get(outcome, "Continue the same matter one step further.")
            )
        note = _compact_text(correspondence.get("cooling_note"), max_length=220)
        if note:
            rules.append(note)
        if rules:
            messenger["realism_rules"] = rules
        mood_line = _compact_text(correspondence.get("mood_line"), max_length=160)
        if mood_line:
            messenger["mood_line"] = mood_line
        return messenger

    def _custom_context(self, value: dict[str, Any] | None) -> dict[str, Any]:
        scenario = _compact_text((value or {}).get("scenario"), max_length=1200)
        if not scenario:
            return {}
        desired_outcome = _compact_text((value or {}).get("desired_outcome"), max_length=400)
        relationship = _compact_text((value or {}).get("relationship"), max_length=120)
        register = _compact_text((value or {}).get("register"), max_length=80)
        source = "story_born" if (value or {}).get("source") == "story_born" else "learner_custom"
        context = {
            "scenario": scenario,
            "desired_outcome": desired_outcome,
            "relationship": relationship,
            "register": register or self._infer_register(scenario=scenario, relationship=relationship),
            "source": source,
        }
        if source == "story_born":
            context["character_name"] = _compact_text((value or {}).get("character_name"), max_length=80)
            context["summary_fr"] = _compact_text((value or {}).get("summary_fr"), max_length=240)
            title = _compact_text((value or {}).get("title_fr"), max_length=80)
            if title:
                context["title_fr"] = title
            question = _compact_text((value or {}).get("open_question_fr"), max_length=240)
            if question:
                context["open_question_fr"] = question
            known = (value or {}).get("desired_outcome_i18n")
            if isinstance(known, dict) and known.get("fr") == desired_outcome:
                context["desired_outcome_i18n"] = {
                    str(key): _compact_text(text, max_length=400)
                    for key, text in known.items()
                    if key in ("fr", "en", "de") and isinstance(text, str)
                }
        return context

    def _customize_mission(
        self,
        *,
        mission_type: str,
        title: str,
        brief: str,
        messenger: dict[str, Any],
        custom_context: dict[str, Any],
        concepts: list[GrammarConcept],
        learner_band: Any = None,
    ) -> tuple[str, str, dict[str, Any], list[dict[str, Any]]]:
        if custom_context.get("source") == "story_born":
            return self._story_born_mission(
                title=title,
                brief=brief,
                messenger=messenger,
                custom_context=custom_context,
                learner_band=learner_band,
            )
        scenario = custom_context["scenario"]
        relationship = custom_context.get("relationship") or self._infer_relationship(scenario)
        register = custom_context.get("register") or self._infer_register(scenario=scenario, relationship=relationship)
        outcome = custom_context.get("desired_outcome") or self._infer_outcome(scenario)
        contact = self._custom_contact(relationship=relationship, scenario=scenario)
        scene_anchor = self._custom_scene_anchor(scenario)
        grammar_hint = self._grammar_goal(concepts)
        custom_messenger = {
            **messenger,
            **contact,
            "channel_label": "Custom reality mission",
            "thread_title": f"{contact['contact_name']} · {self._thread_topic(scenario)}",
            "scene_anchor": scene_anchor,
            "dispatch_note": f"Make this usable for your real situation: {outcome}",
            "inbox_context": scenario,
            "opening_message": self._custom_opening(
                relationship=relationship,
                register=register,
                outcome=outcome,
                scenario=scenario,
            ),
            "ambient_cues": self._custom_cues(scenario=scenario, register=register),
            "quick_replies": self._custom_quick_replies(register=register, mission_type=mission_type),
            "success_signal": outcome,
            "realism_rules": [
                f"Use a {register} register.",
                "Name the practical constraint before asking for help.",
                grammar_hint,
            ],
            # The register the learner asked for, not the drawn domain's: the branch check
            # reads ``target_register`` first, and a «tu / friendly neighbour» left over from
            # the domain told a polite letter to the landlord to «reformuler plus poliment».
            "target_register": register,
        }
        custom_title = f"Real Mission: {self._thread_topic(scenario)}"
        custom_brief = (
            f"You asked to practise this real situation: {scenario} "
            f"Your target outcome: {outcome} Keep the French natural, specific, and register-aware."
        )
        objectives = [
            {
                "id": "custom_real_life_outcome",
                # EXPERIENCE-REVIEW 2026-10-04: the label is French (it is read back in
                # the correspondent's reply); «Achieve: …» leaked English into it.
                "label": str(outcome).strip().rstrip("."),
                "target_count": 1,
                "kind": "pragmatics",
                "required": True,
            },
            {
                "id": "custom_register",
                "label": f"Use a {register} register with {relationship}",
                "target_count": 1,
                "kind": "register",
                "required": True,
            },
        ]
        return custom_title or title, custom_brief or brief, custom_messenger, objectives

    def _story_born_mission(
        self,
        *,
        title: str,
        brief: str,
        messenger: dict[str, Any],
        custom_context: dict[str, Any],
        learner_band: Any = None,
    ) -> tuple[str, str, dict[str, Any], list[dict[str, Any]]]:
        """A cast member's letter about a scene (WP-64), printed in French only (WP-99).

        The generic custom-mission frame («Real Mission: …», an English scene
        anchor and cues, the character id as a role) is not used: the writer is
        a person from the story, and everything the Courrier prints is French.
        A generated letter keeps its own French title, opening and P.S.; without
        one, the letter says plainly who writes and about what.
        """

        character_id = str(custom_context.get("relationship") or "")
        from app.services.serial_notifications import CHARACTER_NAMES, portrait_character

        key = portrait_character(character_id) or character_id
        # #217: a person of the cast is named by the registry on every line of the letter,
        # whatever the model or an older context carried («Augustin « Gus » de Roncourt»).
        name = (
            cast_registry.display_name(character_id)
            or str(messenger.get("contact_name") or "").strip()
            or custom_context.get("character_name")
            or CHARACTER_NAMES.get(key)
            or "Un personnage"
        )
        # What they say about themselves («Bonjour, c'est Monsieur Marchand.»).
        spoken = cast_registry.spoken_name(character_id) or name
        tu = str(custom_context.get("register") or "").lower().startswith("tu")
        writer_register = register_word(custom_context.get("register")) or ("tu" if tu else "vous")
        question = str(custom_context.get("open_question_fr") or "").strip()
        generated = bool(messenger.get("success_signal_i18n"))
        # The goal is the app speaking to the learner: «tu» whatever the letter writer's
        # own register is (``tu`` below only picks the writer's quick replies and opening).
        outcome = custom_context.get("desired_outcome") or f"{name} sait ce que tu en penses."
        story_messenger = {
            **messenger,
            "contact_name": name,
            "contact_role": CAST_ROLES_FR.get(key) or "",
            "contact_initials": (messenger.get("contact_initials") if generated else None) or name[:2].upper(),
            "channel_label": "Message",
            "thread_title": f"{name} · après la scène",
            "scene_anchor": (messenger.get("scene_anchor") if generated else None)
            or "Un message, après la dernière scène du feuilleton",
            "inbox_context": custom_context["scenario"],
            # WP-125B: without a model, the frame for the learner's band; R2-3: a scene
            # left open is asked again in its own words.
            "opening_message": (messenger.get("opening_message") if generated else None)
            or (
                str(OPEN_QUESTION_FRAME["tu" if tu else "vous"]).format(name=spoken, question=question)
                if question
                else story_frame_text(
                    str(story_frame_for(learner_band)[1]["tu" if tu else "vous"]),
                    name=spoken,
                    situation=story_situation(custom_context.get("title_fr"), custom_context.get("summary_fr")),
                )
            ),
            "ambient_cues": (messenger.get("ambient_cues") if generated else None)
            or [f"un message {cast_registry.with_de(name)}", "la dernière scène", "une réponse courte"],
            "quick_replies": (messenger.get("quick_replies") if generated else None)
            or (
                ["Salut ! Moi, je pense que...", "Pour la suite, je...", "Merci pour ton message !"]
                if tu
                else ["Bonjour ! Moi, je pense que...", "Pour la suite, je...", "Merci pour votre message !"]
            ),
            # A P.S. that contradicts the writer's address form is dropped, not printed.
            "twist": (
                messenger.get("twist")
                if generated
                and not voice_problems(
                    [
                        *([messenger.get("scene_anchor")] if scene_record.enabled() else []),
                        messenger.get("opening_message"),
                        messenger.get("twist"),
                    ],
                    register=writer_register,
                    level=None,
                )
                and not contradicted_things(messenger.get("opening_message"), messenger.get("twist"))
                else None
            ),
            "success_signal": (messenger.get("success_signal") if generated else None) or outcome,
        }
        # The one P.S. the writer wrote themselves (in their own address form, checked
        # above); an authored letter's complication is the narrator's note, not a P.S.
        story_messenger["twist_is_ps"] = bool(story_messenger["twist"])
        # #117: the writer's own address form, not the Courrier domain's the frame was
        # drawn from; the reply's actor and its guard both read it.
        story_messenger["target_register"] = (
            "tu / registre familier" if writer_register == "tu" else "vous / registre poli"
        )
        known = custom_context.get("desired_outcome_i18n")
        if not generated and isinstance(known, dict) and known.get("fr") == story_messenger["success_signal"]:
            story_messenger["success_signal_i18n"] = dict(known)
        story_title = (title if generated and title else None) or f"Un mot {cast_registry.with_de(name)}"
        summary = str(custom_context.get("summary_fr") or "").strip()
        if summary and summary[-1] not in ".!?…":
            summary += "."
        about = f" : {summary}" if summary else "."
        story_brief = f"{name} t'écrit après ce qui s'est passé{about} Réponds-lui en français."
        objectives = [
            {
                "id": "custom_real_life_outcome",
                # EXPERIENCE-REVIEW 2026-10-04: the label is French (it is read back in
                # the correspondent's reply); «Achieve: …» leaked English into it.
                "label": str(outcome).strip().rstrip("."),
                "target_count": 1,
                "kind": "pragmatics",
                "required": True,
            }
        ]
        return story_title, story_brief, story_messenger, objectives

    def _infer_relationship(self, scenario: str) -> str:
        marker = scenario.lower()
        if any(token in marker for token in ("landlord", "owner", "apartment", "heating", "rent")):
            return "landlord"
        if any(token in marker for token in ("boss", "manager", "colleague", "work", "client")):
            return "work contact"
        if any(token in marker for token in ("doctor", "pharmacy", "appointment", "medical")):
            return "health professional"
        if any(token in marker for token in ("teacher", "professor", "school", "university")):
            return "teacher"
        if any(token in marker for token in ("friend", "parents", "family", "dinner", "date")):
            return "friend or host"
        return "local contact"

    def _infer_register(self, *, scenario: str, relationship: str) -> str:
        marker = f"{scenario} {relationship}".lower()
        if any(token in marker for token in ("friend", "family", "date", "text my partner")):
            return "warm informal"
        if any(token in marker for token in ("landlord", "doctor", "admin", "office", "client", "teacher", "manager", "boss")):
            return "polite formal"
        return "polite neutral"

    def _infer_outcome(self, scenario: str) -> str:
        marker = scenario.lower()
        if "heating" in marker or "broken" in marker or "repair" in marker:
            return "The other person understands the problem and agrees on a next step."
        if "delay" in marker or "late" in marker:
            return "They understand the delay and know when to expect you."
        if "appointment" in marker or "booking" in marker or "reservation" in marker:
            return "The appointment or booking is confirmed without ambiguity."
        if "parents" in marker or "dinner" in marker:
            return "You sound considerate, prepared, and easy to respond to."
        return "The other person knows what happened, what you need, and what to do next."

    def _custom_contact(self, *, relationship: str, scenario: str) -> dict[str, Any]:
        marker = f"{relationship} {scenario}".lower()
        if "landlord" in marker:
            return {"contact_name": "Mme Laurent", "contact_role": "landlord", "contact_initials": "ML", "presence": "usually replies in the evening"}
        if any(token in marker for token in ("boss", "manager", "colleague", "client", "work")):
            return {"contact_name": "Nadia", "contact_role": relationship, "contact_initials": "NA", "presence": "at work now"}
        if any(token in marker for token in ("doctor", "pharmacy", "medical")):
            return {"contact_name": "Cabinet Martin", "contact_role": relationship, "contact_initials": "CM", "presence": "desk open until 18:30"}
        if any(token in marker for token in ("parents", "family", "dinner", "host")):
            return {"contact_name": "Claire", "contact_role": relationship, "contact_initials": "CL", "presence": "planning tonight"}
        return {"contact_name": "Camille", "contact_role": relationship, "contact_initials": "CA", "presence": "available now"}

    def _thread_topic(self, scenario: str) -> str:
        words = [word for word in re.findall(r"[A-Za-zÀ-ÿ']+", scenario) if len(word) > 3]
        stop = {"need", "want", "about", "with", "that", "this", "text", "message", "french", "please"}
        topic = " ".join(word for word in words if word.lower() not in stop)[:34].strip()
        return topic or "real situation"

    def _custom_scene_anchor(self, scenario: str) -> str:
        marker = scenario.lower()
        if any(token in marker for token in ("heating", "apartment", "landlord")):
            return "At home, before sending a message that needs a concrete response"
        if any(token in marker for token in ("work", "colleague", "client", "boss")):
            return "Work chat, with someone waiting for a clear update"
        if any(token in marker for token in ("station", "train", "airport", "hotel")):
            return "On the move, with one practical constraint"
        if any(token in marker for token in ("dinner", "parents", "family")):
            return "Before a social moment where tone matters"
        return "A real-life moment where clarity and tone both matter"

    def _custom_opening(self, *, relationship: str, register: str, outcome: str, scenario: str) -> str:
        if register_kind(register) == "formal":
            return "Bonjour, expliquez-moi la situation clairement. Quel résultat souhaitez-vous obtenir ?"
        if register_kind(register) == "informal":
            return "D'accord, raconte-moi vite la situation. Qu'est-ce que tu veux obtenir exactement ?"
        return f"D'accord, explique-moi le contexte. Le but, c'est bien: {outcome}"

    def _custom_cues(self, *, scenario: str, register: str) -> list[str]:
        cues = [f"{register} register", "real person on the other side", "one concrete next step"]
        marker = scenario.lower()
        if "urgent" in marker or "today" in marker:
            cues[2] = "time pressure today"
        if "angry" in marker or "complain" in marker:
            cues[0] = "firm but calm tone"
        return cues

    def _custom_quick_replies(self, *, register: str, mission_type: str) -> list[str]:
        if register_kind(register) == "formal":
            return [
                "Bonjour, je vous contacte parce que...",
                "Serait-il possible de...",
                "Je vous remercie par avance...",
            ]
        if register_kind(register) == "informal":
            return [
                "Coucou, je voulais te dire que...",
                "Est-ce que ça te va si...",
                "Merci, ça m'aiderait beaucoup...",
            ]
        if mission_type == "conversation":
            return [
                "Je voudrais expliquer la situation...",
                "Le point important, c'est que...",
                "Qu'est-ce que vous me conseillez ?",
            ]
        return [
            "Bonjour, je voulais vous prévenir que...",
            "Le plus important, c'est que...",
            "Est-ce que vous pourriez me confirmer...",
        ]

    async def _source_snapshot(self, *, user: User, mission_type: str, use_news: bool) -> dict[str, Any]:
        if mission_type != "news_summary":
            return {
                "mode": "none",
                "digest": "",
                "items": [],
                "source_policy": "No live source context is needed for this mission type.",
            }
        if not use_news:
            return {
                "mode": "curated_prompt",
                "digest": "Paris is preparing for a busy week of transport, work, and cultural events. Use this as a neutral current-affairs prompt rather than a live article.",
                "items": [
                    {
                        "title": "Curated France scenario",
                        "summary": "A fixed France-focused context used when live news is disabled.",
                        "source": "Atelier curated fallback",
                        "url": "",
                    }
                ],
                "source_policy": "Curated prompt; live news disabled for this news mission.",
            }
        interests = [item.strip() for item in (user.interests or "").split(",") if item.strip()]
        return await self.news_service.fetch_france_context(interests=interests, limit=3)

    def _objectives(
        self,
        *,
        mission_type: str,
        concepts: list[GrammarConcept],
        errata: list[UserError],
        vocabulary: list[dict[str, Any]],
        source_snapshot: dict[str, Any],
        stakes_level: int = 1,
    ) -> list[dict[str, Any]]:
        asset_service = AtelierAssetService(self.db)
        # Objective labels are printed on the resolved dossier, so the concept
        # names follow the publication-language contract (authored `name_fr`,
        # same source La Une and l'Épreuve read) and fall back to the catalog
        # name only when no 'fr' row exists.
        titles_fr = self._concept_titles_fr(concepts[:3])
        concept_limit = 3
        errata_limit = 2
        vocabulary_limit = 3
        objectives = [
            {
                "id": "real_world_task",
                "label": self._task_label(mission_type),
                "target_count": 1,
                "kind": "communication",
                "required": True,
                "stakes_level": stakes_level,
            }
        ]
        if stakes_level >= 2:
            objectives.append(
                {
                    "id": "follow_up_move",
                    "label": "Rendre la suite assez explicite pour que l'autre puisse agir",
                    "target_count": 1,
                    "kind": "pragmatics",
                    "required": stakes_level >= 3,
                    "stakes_level": stakes_level,
                }
            )
        if stakes_level >= 3:
            objectives.append(
                {
                    "id": "register_pressure",
                    "label": "Tenir le registre sous pression",
                    "target_count": 1,
                    "kind": "register",
                    "required": True,
                    "stakes_level": stakes_level,
                }
            )
        # The enumeration index used to print as the count ("Use 1... / Use 2... /
        # Use 3 clear instance of ..."), so three objectives that each ask for one
        # instance read like an escalating quota. The count is `target_count`.
        for concept in concepts[:concept_limit]:
            objectives.append(
                {
                    "id": f"concept_{concept.id}",
                    "label": f"Placer une fois : {titles_fr.get(concept.id) or _concept_title(concept, asset_service)}",
                    "target_count": 1,
                    "kind": "grammar",
                    "concept_id": concept.id,
                    "external_id": concept.external_id,
                    "required": False,
                }
            )
        for error in errata[:errata_limit]:
            objectives.append(
                {
                    "id": f"erratum_{error.id}",
                    "label": f"Réparer : {error.display_label or error.error_pattern or 'une erreur retenue'}",
                    "target_count": 1,
                    "kind": error.review_mode or "grammar",
                    "error_id": str(error.id),
                    "concept_id": error.concept_id,
                    "required": False,
                }
            )
        for item in vocabulary[:vocabulary_limit]:
            objectives.append(
                {
                    "id": f"vocabulary_{item['word_id']}",
                    "label": f"Placer « {item['word']} » naturellement",
                    "target_count": 1,
                    "kind": "vocabulary",
                    "word_id": item["word_id"],
                    "translation": item.get("translation"),
                    "bucket": item.get("bucket"),
                    "required": False,
                }
            )
        if mission_type == "news_summary" and source_snapshot.get("items"):
            objectives.append(
                {
                    "id": "source_context",
                    "label": "Reprendre un détail attribué de la dépêche",
                    "target_count": 1,
                    "kind": "source",
                    "required": False,
                }
            )
        return objectives

    def _concept_titles_fr(self, concepts: list[GrammarConcept]) -> dict[int, str]:
        concept_ids = [concept.id for concept in concepts if getattr(concept, "id", None)]
        if not concept_ids:
            return {}
        rows = (
            self.db.query(GrammarConceptLocalization)
            .filter(
                GrammarConceptLocalization.concept_id.in_(concept_ids),
                GrammarConceptLocalization.locale == "fr",
            )
            .all()
        )
        by_id = {row.concept_id: row for row in rows if row.title}
        return {concept.id: concept_title_fr(concept, by_id.get(concept.id)) for concept in concepts if concept.id in by_id}

    def _letter_known_words(self, user: User) -> Any:
        """What this learner can read (WP-29's known set), or None when unreadable."""

        try:
            from app.services.lexical_coverage import known_word_set

            with self.db.begin_nested():
                return known_word_set(self.db, user=user)
        except Exception:  # noqa: BLE001 - a level check is never worth the letter
            logger.exception("Courrier: known-word set unavailable")
            return None

    def _llm_scenario(
        self,
        *,
        user: User,
        mission_type: str,
        concepts: list[GrammarConcept],
        vocabulary: list[dict[str, Any]],
        variety: dict[str, Any],
        recent_variety: list[dict[str, Any]],
        correspondence: dict[str, Any] | None = None,
        chain: dict[str, Any] | None = None,
        story_context: dict[str, Any] | None = None,
    ) -> dict[str, Any] | None:
        """A vivid, personalized texting scenario. Returns None if the LLM is unavailable,
        so the canned templates remain the deterministic fallback."""
        llm = _safe_llm()
        if llm is None:
            return None
        grammar = [concept.name for concept in concepts if getattr(concept, "name", None)]
        vocab = [str(item.get("word")) for item in vocabulary if item.get("word")]
        cefr = getattr(user, "cefr_estimate", None) or getattr(user, "proficiency_level", None) or "A1"
        flavor = {
            "message": "a short text-message exchange with someone before or instead of meeting",
            "explain_plan": "explaining a plan, change, or decision to someone by message",
            "travel_work": "sorting out a practical problem at a desk, station, hotel, shop, or office",
            "conversation": "a back-and-forth real-life conversation that keeps moving",
        }.get(mission_type, "a short, realistic text-message exchange")
        system_prompt = (
            "You design realistic, everyday French texting scenarios for a language learner. "
            "Invent ONE FUN, REAL, CREATIVE situation the learner would actually face in France. "
            "Use the provided domain, channel, contact type, tone, and twist; do not switch to a different setup. "
            "opening_message is the OTHER person's first French text: short, natural, phone-style, in "
            "character. Weave target vocabulary naturally into the situation so the learner needs it, but never "
            "show a vocabulary list. EVERY prose field you return is printed on a French page, so write them all "
            "in French — title, brief, scene_anchor, success_signal, inbox_context and twist included — plainly "
            "enough for the learner's CEFR level. Avoid all recent "
            "domains, contacts, channels, and tones. Never reuse a train-station arrival. "
            "If letters_with_this_person is non-empty, this is the SAME person writing again: keep their name and "
            "role exactly, do not re-introduce them, and refer to at most one earlier exchange in passing. If chain "
            "is present, this is that numbered instalment of one continuing affair — carry the previous outcome "
            "forward rather than starting a new situation. "
            + (
                "Anyone not in story_context writing here for the first time has never met the learner: they write "
                "as a stranger with a reason to write, and never say you have met, seen or know each other. "
                if scene_record.enabled()
                else ""
            )
            + "level_limits is binding and checked by machine "
            "after you write: use only words from level_limits.allowed_words when it is given (plus names, "
            "numbers and due_vocabulary), at most level_limits.max_words_outside_the_list other words in the "
            "whole letter, and sentences no longer than level_limits.max_words_per_sentence; a letter that "
            "breaks a limit is thrown away. If rewrite_because is present, your previous "
            "letter was too hard or incomplete: rewrite it fixing exactly that. "
            # The page speaks to the learner in the one register setting; only the other
            # person's opening_message follows the `register` field.
            f"{address_instruction('fr')} The other person's opening_message is the exception: it follows the "
            "`register` field. Return JSON only."
        )
        # WP-99: the WP-84 check's limits go into the prompt, so the first draft
        # is written at the learner's band rather than rejected at it.
        known = self._letter_known_words(user)
        user_payload = {
            "cefr_level": cefr,
            "level_limits": letter_level_brief(known, cefr),
            "scenario_flavor": flavor,
            "mission_type": mission_type,
            "target_grammar": grammar,
            "due_vocabulary": vocab,
            "chosen_variety": variety,
            "recent_variety_to_avoid": recent_variety[-8:],
            # WP-64 — continuity the writer must honour rather than invent. The
            # history is the *learner's own* past letters; the chain says which
            # instalment this is. A writer given neither invents a first meeting
            # every single time, which is what the Courrier used to do.
            "letters_with_this_person": list((correspondence or {}).get("thread_history") or [])[-3:],
            "how_they_feel_about_the_learner": (correspondence or {}).get("mood_line"),
            "unanswered_letter_to_mention_once": (correspondence or {}).get("cooling_note"),
            "chain": dict(chain) if chain else None,
            # WP-99: a story-born letter is written by that cast member about
            # that scene — the chosen variety's contact and situation give way.
            "story_letter": (
                {
                    "writer": story_context.get("character_name") or story_context.get("relationship"),
                    "about": story_context.get("scenario"),
                    "register": story_context.get("register") or "vous",
                    "rule": "The letter is from this person about this scene only: ignore chosen_variety's "
                    "contact and situation, invent no new fact.",
                }
                if story_context
                else None
            ),
            # Every field below is printed on Le Courrier, a French publication
            # surface: the headline, the situation, the "on attend de vous" line
            # and the P.S. all sit in the same French fiction as the chrome, with
            # a translate glyph beside them for anyone who needs it.
            "fields": {
                "title": "French, the mission-card headline (max 6 words, no final period)",
                "brief": "French, one or two sentences: what the learner must accomplish",
                "contact_name": "the other person's name",
                "contact_role": "French, who they are to the learner (propriétaire, collègue, voisine...)",
                "contact_initials": "two uppercase letters from contact_name",
                "scene_anchor": "French, one line of where/when this is happening",
                "thread_title": "short French label for the message thread",
                "opening_message": "French, the other person's first text",
                "ambient_cues": "2-3 short real-world details, in French",
                "quick_replies": "2-3 French reply starters at the CEFR level",
                "success_signal": "French, what a good outcome looks like",
                # The letter's objective is the app's own words — up to A2 it is
                # shown in the learner's language (the one-language rule), so the
                # writer returns it in all three control languages at once.
                "success_signal_en": "the same success_signal, in plain English",
                "success_signal_de": "the same success_signal, in plain German, addressing the learner with «du»",
                "inbox_context": "French, one line on what the other person actually needs",
                "domain": "same domain id as chosen_variety",
                "channel": "same channel id as chosen_variety",
                "tone": "same tone id as chosen_variety",
                "twist": "French, tiny believable complication",
                "mission_format": "chat_message, voicemail_reply, email_formal, admin_form, or phone_call",
            },
        }
        # WP-84: the letter is checked against the learner's band (the lexical
        # coverage guard's copy rule) and must carry its objective in the
        # learner's language. One rewrite with the guard's hint; then the
        # authored letter, which is written at A1.
        data: dict[str, Any] | None = None
        for attempt in range(LETTER_LEVEL_ATTEMPTS):
            try:
                result = llm.generate_chat_completion(
                    [{"role": "user", "content": json.dumps(user_payload, ensure_ascii=False)}],
                    system_prompt=system_prompt,
                    response_format=MISSION_SCENARIO_RESPONSE_FORMAT,
                    max_tokens=2000,
                    model=settings.ATELIER_EXERCISE_LLM_MODEL,
                    reasoning_effort=settings.ATELIER_EXERCISE_LLM_REASONING_EFFORT,
                    disable_retries=True,
                )
                _record_mission_llm_cost(self.db, user_id=getattr(user, "id", None), result=result, purpose="scenario")
                candidate = json.loads(result.content)
            except MODEL_CALL_FAILED as exc:
                logger.info("Mission scenario generation unavailable", error=str(exc))
                return None
            if not isinstance(candidate, dict) or not candidate.get("opening_message"):
                return None
            problems: list[str] = []
            if known is not None:
                verdict = letter_level_verdict(known, candidate, targets=vocab)
                if verdict.rejected:
                    problems.append(ruled(str(verdict.reason), str(verdict.hint or verdict.reason)))
            # #117: the character's own words (opening and P.S.) keep one address form
            # and stay inside the learner's band; the lexical check above sees neither.
            problems.extend(
                voice_problems(
                    [
                        *([candidate.get("scene_anchor")] if scene_record.enabled() else []),
                        candidate.get("opening_message"),
                        candidate.get("twist"),
                    ],
                    register=register_word((story_context or {}).get("register")),
                    level=str(cefr)[:2],
                )
            )
            # #1168: a letter about a scene names that scene, not «notre dernière rencontre».
            if story_context:
                unnamed = situation_problem(
                    candidate.get("opening_message"),
                    about=[story_context.get("title_fr"), story_context.get("summary_fr")],
                    writer=story_context.get("character_name"),
                )
                if unnamed:
                    problems.append(ruled("scene_not_named", unnamed))
            # #747: the twist is printed under the letter; it may not move what the letter placed.
            moved = contradicted_things(candidate.get("opening_message"), candidate.get("twist"))
            if moved:
                problems.append(ruled(
                    "twist_moves_things",
                    f"The twist puts «{'», «'.join(moved)}» somewhere else than opening_message does: "
                    "keep every thing where the letter says it is.",
                ))
            gap = _objective_language_gap(candidate, user)
            if gap:
                problems.append(ruled("objective_language", f"Return {gap}: the objective in the learner's own language."))
            if (
                scene_record.enabled()
                and not chain
                and not (correspondence or {}).get("thread_history")
                and extra_claims_to_know(
                    candidate.get("contact_name"),
                    [candidate.get("scene_anchor"), candidate.get("opening_message"), candidate.get("twist")],
                )
            ):
                problems.append(ruled(
                    "claims_to_know",
                    "This person has never met the learner: write as a stranger, without saying you have met, "
                    "seen or know each other.",
                ))
            if not problems:
                data = candidate
                break
            logger.info(
                "Courrier letter rejected at the learner's level",
                attempt=attempt + 1,
                problems=outline(problems),
            )
            user_payload = {**user_payload, "rewrite_because": " ".join(problems)}
        if data is None:
            return None
        messenger_keys = (
            "contact_name", "contact_role", "contact_initials", "scene_anchor",
            "thread_title", "opening_message", "ambient_cues", "quick_replies",
            "success_signal", "inbox_context", "twist",
        )
        messenger = {key: data[key] for key in messenger_keys if data.get(key)}
        if data.get("success_signal"):
            messenger["success_signal_i18n"] = {
                language: str(value).strip()
                for language, value in (
                    ("fr", data.get("success_signal")),
                    ("en", data.get("success_signal_en")),
                    ("de", data.get("success_signal_de")),
                )
                if isinstance(value, str) and value.strip()
            }
        return {
            "title": data.get("title"),
            "brief": data.get("brief"),
            "messenger": messenger,
            "variety": {
                "domain": data.get("domain") or variety.get("domain"),
                "channel": data.get("channel") or variety.get("channel"),
                "tone": data.get("tone") or variety.get("tone"),
                "twist": data.get("twist") or variety.get("twist"),
                "mission_format": data.get("mission_format") or variety.get("mission_format"),
            },
        }

    def _brief(
        self,
        *,
        mission_type: str,
        cadence: str,
        source_snapshot: dict[str, Any],
        concepts: list[GrammarConcept],
        variety: dict[str, Any],
    ) -> tuple[str, str]:
        first_source = ((source_snapshot.get("items") or [{}])[0] or {}).get("title", "")
        grammar_goal = self._grammar_goal(concepts)
        if mission_type == "news_summary":
            return (
                "Turn One French Headline Into a Brief",
                f"Write a compact French briefing from the source card. State what happened, why it matters, and one practical consequence. Use your current grammar targets naturally; do not copy the article wording. Focus: {first_source or 'the source card'}.",
            )
        if mission_type == "explain_plan":
            return (
                "Explain Tomorrow's Plan",
                f"A colleague asks how you will handle a small schedule change tomorrow. Explain the first step, the backup plan, and one condition that would change your decision. {grammar_goal}",
            )
        if mission_type == "travel_work":
            return (
                "Solve a Desk Problem",
                f"You are at a station, hotel, or office desk in France. Say what the problem is, ask for a concrete solution, and confirm the next step politely. {grammar_goal}",
            )
        if mission_type == "conversation":
            return (
                "Back-and-Forth Scenario",
                f"Hold a short French conversation with the assistant. Reply to each question as if the scene were real, add one useful detail, and let the assistant continue the exchange. {grammar_goal}",
            )
        return (
            str(variety.get("title") or "Real-World Moment"),
            str(variety.get("brief") or "Handle one believable French situation with a clear, human reply."),
        )

    def _conversation_opening(self, *, mission_type: str, source_snapshot: dict[str, Any]) -> str:
        if mission_type == "travel_work":
            return "Bonjour, je suis à l'accueil. Expliquez-moi le problème, et je vais vous proposer une solution."
        if mission_type == "news_summary":
            first_source = ((source_snapshot.get("items") or [{}])[0] or {}).get("title")
            if first_source:
                return f"J'ai vu ce titre: « {first_source} ». Tu peux me résumer l'idée principale en français ?"
            return "J'ai vu une information française ce matin. Tu peux me résumer ce qui se passe et pourquoi c'est important ?"
        if mission_type == "explain_plan":
            return "D'accord, explique-moi ton plan. Qu'est-ce que tu vas faire d'abord, et pourquoi ?"
        if mission_type == "conversation":
            return "Bonjour, on joue une scène réaliste. Vous arrivez avec une petite contrainte de temps: qu'est-ce que vous me dites ?"
        return "Lis-moi ton message comme si tu allais l'envoyer. Qu'est-ce que tu veux dire exactement ?"

    def _source_context_card(self, source_snapshot: dict[str, Any]) -> dict[str, Any] | None:
        items = source_snapshot.get("items") or []
        if not items:
            return None
        first = items[0] or {}
        return {
            "headline": first.get("title") or "France context",
            "summary": first.get("summary") or source_snapshot.get("digest") or "",
            "source": first.get("source") or "Source",
            "url": first.get("url") or "",
            "supporting_sources": [
                {
                    "title": item.get("title"),
                    "source": item.get("source"),
                    "url": item.get("url"),
                }
                for item in items[1:3]
            ],
        }

    def _messenger_payload(
        self,
        *,
        mission_type: str,
        source_snapshot: dict[str, Any],
        concepts: list[GrammarConcept],
        variety: dict[str, Any],
    ) -> dict[str, Any]:
        grammar_hint = self._grammar_goal(concepts)
        first_source = ((source_snapshot.get("items") or [{}])[0] or {}).get("title", "")
        defaults: dict[str, Any] = {
            "channel_label": variety.get("channel_label") or "Message",
            "contact_name": variety.get("contact_name") or "Camille",
            "contact_role": variety.get("contact_role") or "quelqu'un du quartier",
            "contact_initials": variety.get("contact_initials") or "CA",
            "presence": "en ligne",
            "time_label": "17:42",
            "thread_title": f"{variety.get('contact_name') or 'Camille'} · {variety.get('title') or 'un vrai moment'}",
            "scene_anchor": variety.get("scene_anchor") or "Un moment de la vraie vie, en France",
            "dispatch_note": variety.get("brief") or "Une réponse naturelle en français.",
            "inbox_context": variety.get("twist") or "L'autre personne a besoin d'une vraie réponse.",
            "opening_message": variety.get("opening_message") or "Bonjour, dites-moi ce que vous voulez.",
            "ambient_cues": list(variety.get("ambient_cues") or ["un petit problème", "quelqu'un attend", "un message court"]),
            "quick_replies": list(variety.get("quick_replies") or ["Bonjour, je voudrais...", "Est-ce que vous pouvez...", "Merci beaucoup..."]),
            "success_signal": variety.get("success_signal") or "They know what to do next.",
            "twist": variety.get("twist"),
            "target_register": variety.get("register"),
            "realism_rules": [
                f"Use a {variety.get('register') or 'natural'} register.",
                f"Keep the {variety.get('channel_label') or 'message'} short enough for the channel.",
                "Add one concrete detail before asking for help.",
                grammar_hint,
            ],
        }
        variants: dict[str, dict[str, Any]] = {
            "message": defaults,
            "explain_plan": {
                **defaults,
                "contact_name": "Nadia",
                "contact_role": "collègue",
                "contact_initials": "NA",
                "time_label": "08:15",
                "thread_title": "Nadia · le plan de demain",
                "scene_anchor": "Messagerie du travail, avant un changement de planning",
                "dispatch_note": "Explique ton plan, simplement.",
                "inbox_context": "Nadia veut savoir ce que tu fais d'abord, et après.",
                "opening_message": "Tu peux me dire ce que tu fais demain ? Je veux savoir.",
                "ambient_cues": ["le planning change", "une collègue absente", "une décision avant midi"],
                "quick_replies": [
                    "D'abord, je vais...",
                    "Si ça ne marche pas...",
                    "Après, je...",
                ],
                "success_signal": "Nadia can repeat your plan without asking three follow-up questions.",
            },
            "news_summary": {
                **defaults,
                "contact_name": "Mina",
                "contact_role": "une amie curieuse",
                "contact_initials": "MI",
                "time_label": "12:03",
                "thread_title": "Mina · un titre du jour",
                "scene_anchor": "À midi, un titre dans le journal",
                "dispatch_note": "Résume l'information en quelques phrases.",
                "inbox_context": first_source or "Mina a vu un titre et veut comprendre.",
                "opening_message": (
                    f"J'ai vu ce titre : « {first_source} ». Tu peux me résumer l'idée principale ?"
                    if first_source
                    else "J'ai vu une nouvelle ce matin. Tu peux me dire ce qui se passe ?"
                ),
                "ambient_cues": ["un article", "sans recopier", "ce que ça change"],
                "quick_replies": [
                    "C'est une histoire de...",
                    "Pour nous, ça veut dire...",
                    "Je pense que...",
                ],
                "success_signal": "Mina understands what happened, why it matters, and what changes next.",
            },
            "travel_work": {
                **defaults,
                "contact_name": "Agent Moreau",
                "contact_role": "agent d'accueil",
                "contact_initials": "AM",
                "time_label": "19:28",
                "thread_title": "Agent Moreau · un problème",
                "scene_anchor": "À l'accueil, des gens attendent derrière toi",
                "dispatch_note": "Explique le problème poliment et demande la suite.",
                "inbox_context": "L'agent peut aider si ta demande est claire.",
                "opening_message": "Bonjour, dites-moi le problème et je regarde ce que je peux faire.",
                "ambient_cues": ["des gens derrière toi", "ton billet", "on dit « vous »"],
                "quick_replies": [
                    "Bonjour, j'ai un problème avec...",
                    "Est-ce que c'est possible de...",
                    "Je voudrais savoir si...",
                ],
                "success_signal": "The agent knows the problem, the request, and the exact next step.",
            },
            "conversation": {
                **defaults,
                "contact_name": "Noémie",
                "contact_role": "une amie",
                "contact_initials": "NO",
                "time_label": "21:06",
                "thread_title": "Noémie · on se parle",
                "scene_anchor": "Une petite conversation, avec peu de temps",
                "dispatch_note": "Continue l'échange avec des détails et des questions.",
                "inbox_context": "Noémie répond si tu lui donnes un vrai détail.",
                "opening_message": "On parle un peu : tu arrives et tu n'as pas beaucoup de temps. Tu me dis quoi ?",
                "ambient_cues": ["peu de temps", "une vraie réaction", "une autre question"],
                "quick_replies": [
                    "Je n'ai pas beaucoup de temps...",
                    "Je préfère...",
                    "Qu'est-ce que vous aimez ici ?",
                ],
                "success_signal": "The conversation can continue without sounding scripted.",
            },
        }
        return variants.get(mission_type, defaults)

    def _grammar_goal(self, concepts: list[GrammarConcept]) -> str:
        if not concepts:
            return "Use at least one repaired grammar form from your recent practice."
        asset_service = AtelierAssetService(self.db)
        names = [_concept_title(concept, asset_service) for concept in concepts[:3]]
        if len(names) == 1:
            return f"Try to include one natural use of {names[0]}."
        return f"Try to include: {', '.join(names[:-1])}, and {names[-1]}."

    # The composer scaffold below is printed verbatim above the learner's draft
    # box (missions.tsx `formatComposerCopy` prefers the payload over its own
    # French defaults), so it belongs to the French publication surface.
    def _writing_title(self, mission_type: str) -> str:
        return {
            "message": "Votre dépêche",
            "explain_plan": "Ton plan",
            "news_summary": "Ta brève",
            "travel_work": "Ce que tu dirais",
            "conversation": "Ta première réponse",
        }.get(mission_type, "Ta réponse")

    def _writing_instruction(self, mission_type: str) -> str:
        return {
            "message": "Garde la longueur d'un vrai message : salutation, détail utile, une question, formule de politesse.",
            "explain_plan": "Enchaîne les étapes : première étape, solution de repli, puis ce qui se passera ensuite.",
            "news_summary": "Ne recopie pas la source. Résume l'essentiel et ajoute la conséquence concrète pour toi.",
            "travel_work": "Sois précis et poli : le problème, la demande, la confirmation.",
            "conversation": "Écris la première réponse que tu dirais à voix haute, puis continue l'échange.",
        }.get(mission_type, "Écris une réponse réaliste.")

    def _conversation_title(self, mission_type: str) -> str:
        return "L'échange" if mission_type == "conversation" else "Une réponse de plus"

    def _conversation_instruction(self, mission_type: str) -> str:
        if mission_type == "conversation":
            return "Réponds, puis continue sur plusieurs tours. Chaque réponse doit faire avancer la situation."
        return "À utiliser pour rejouer la même situation en quelques répliques, à l'oral ou à l'écrit."

    def _task_label(self, mission_type: str) -> str:
        return {
            "message": "Écrire un message qu'on pourrait vraiment envoyer",
            "explain_plan": "Expliquer un plan concret",
            "news_summary": "Résumer l'actualité française avec une conséquence",
            "travel_work": "Régler une situation de voyage ou de travail",
            "conversation": "Faire avancer la conversation",
        }.get(mission_type, "Mener la situation à son terme")

    def _placeholder(self, mission_type: str) -> str:
        if mission_type == "news_summary":
            return "Résume l'information, puis explique ce que cela change..."
        if mission_type == "travel_work":
            return "Bonjour, je vous écris parce que..."
        if mission_type == "explain_plan":
            return "D'abord, je vais..."
        return "Ta réponse en français…"


class MissionCorrectionService:
    """Correct mission writing and turns, then persist durable error memory."""

    def __init__(self, db: Session, llm_service: LLMService | None = None) -> None:
        self.db = db
        self.llm = llm_service or _safe_llm()

    def correct_submission(
        self,
        *,
        user: User,
        mission: RealWorldMission,
        text: str,
        mode: str,
        near_realtime: bool = False,
    ) -> dict[str, Any]:
        # The authored fallback prose is an *explanation*, so it follows the
        # learner's native language; the Courrier's fiction around it stays French.
        language = user_mother_tongue(user)
        deterministic_errata, deterministic_answer = self._deterministic_errata(text, language=language)
        self._correction_failure = "no_model" if near_realtime else None
        if near_realtime:
            correction = self._fallback_correction(
                mission=mission,
                text=text,
                corrected_answer=deterministic_answer,
                deterministic_errata=deterministic_errata,
                language=language,
            )
            correction["_prompt_version"] = MISSION_FAST_CORRECTION_PROMPT_VERSION
        else:
            correction = self._llm_correction(user=user, mission=mission, text=text, mode=mode) or self._fallback_correction(
                mission=mission,
                text=text,
                corrected_answer=deterministic_answer,
                deterministic_errata=deterministic_errata,
                language=language,
            )
            correction = self._separate_target_practice(correction=correction, mission=mission, language=language)
            if deterministic_errata:
                correction = self._merge_deterministic_errata(
                    correction=correction,
                    deterministic_errata=deterministic_errata,
                    corrected_answer=deterministic_answer,
                )
        correction["errata"] = self._clean_errata(
            correction.get("errata") or [],
            mission=mission,
            submission_text=text,
            language=language,
        )
        correction["correction_debug"] = {
            "prompt_version": correction.get("_prompt_version") or MISSION_CORRECTION_PROMPT_VERSION,
            "fallback_used": correction.get("_fallback_used", False),
            "model": correction.get("_model"),
            # #333: why no model verdict exists. The screen and the failure log read it.
            "failure": getattr(self, "_correction_failure", None) if correction.get("_fallback_used") else None,
            "deterministic_rule_count": len(deterministic_errata),
            "near_realtime": near_realtime,
        }
        correction = self._apply_vocabulary_feedback(
            mission=mission, text=text, correction=correction, language=language
        )
        # #133: the sentence the learner copies is their own, with every listed fix in it.
        # A model sentence is read for fixes it did not list, and never printed as it came.
        checked = correction_contract.verify_correction(
            text,
            None if correction.get("verdict") == "accepted" else correction.get("corrected_answer"),
            correction.get("errata") or [],
            language=copy_language(language),
        )
        correction["errata"] = checked.errata
        correction["corrected_answer"] = checked.corrected
        if checked.refused:
            correction["dropped_errata"] = checked.refused
        # Design contract, principle 4: a card headed "Correction" has to be backed
        # by a repair. When every erratum failed the gates, the provider's polished
        # rewrite is a style preference — hand back the learner's own sentence so
        # the page prints no card, no erratum and no "réparation enregistrée".
        if not self._has_language_repair(correction):
            correction["corrected_answer"] = text.strip()
        correction.pop("_fallback_used", None)
        correction.pop("_model", None)
        correction.pop("_prompt_version", None)
        return correction

    @staticmethod
    def _is_target_absence_erratum(erratum: Any) -> bool:
        """An "erratum" that only says a target (word, rule, old mistake) was not used."""
        if not isinstance(erratum, dict):
            return False
        task_type = str(erratum.get("task_error_type") or "").casefold().replace("-", "_").replace(" ", "_")
        return any(marker in task_type for marker in _TARGET_ABSENCE_MARKERS)

    def _separate_target_practice(
        self,
        *,
        correction: dict[str, Any],
        mission: RealWorldMission,
        language: Any = None,
    ) -> dict[str, Any]:
        """Keep communication, optional target practice and language errors apart.

        WP-138 (status plan 2026-10-06, item 3): the provider sees the letter's
        optional targets — a grammar point to place, an old mistake to repair, a
        suggested word — and may report one it did not find as a missing target,
        as an erratum, or by lowering its verdict. None of that is a language
        error. An unused target is noted once as "not practised" (no negative
        evidence), it opens no erratum, and it cannot turn a letter that handled
        every required objective without a real mistake into a partial one.
        WP-125A already does this for suggested words; this is the same contract
        for grammar and repair targets, and for the verdict itself.
        """
        if not isinstance(correction, dict):
            return correction
        merged = {**correction}
        raw_errata = [item for item in merged.get("errata") or [] if isinstance(item, dict)]
        absence_errata = [item for item in raw_errata if self._is_target_absence_erratum(item)]
        language_errata = [item for item in raw_errata if not self._is_target_absence_erratum(item)]
        merged["errata"] = language_errata

        unused_targets = list(merged.get("unused_targets") or [])
        seen = {
            str(item.get("external_id") or item.get("word_id") or "")
            for item in unused_targets
            if isinstance(item, dict)
        }
        for item in merged.get("missing_targets") or []:
            if not isinstance(item, dict):
                continue
            key = str(item.get("external_id") or item.get("label") or "")
            # Suggested words are WP-125A's to record (with their own event);
            # here they are only taken off the missing list.
            if key.startswith("VOCAB_") or key in seen:
                continue
            seen.add(key)
            unused_targets.append(
                {"external_id": item.get("external_id"), "label": item.get("label"), "kind": "grammar"}
            )
        merged["missing_targets"] = []
        merged["unused_targets"] = unused_targets

        optional_ids = {
            str(item.get("id"))
            for item in mission.objectives or []
            if isinstance(item, dict) and item.get("id") and not item.get("required")
        }
        required_ids = {
            str(item.get("id"))
            for item in mission.objectives or []
            if isinstance(item, dict) and item.get("id") and item.get("required")
        }
        progress = [item for item in merged.get("objective_progress") or [] if isinstance(item, dict)]
        unpractised = False
        rewritten: list[dict[str, Any]] = []
        for row in progress:
            row_id = str(row.get("id") or "")
            if row_id in optional_ids and not row.get("met") and not row_id.startswith("vocabulary_"):
                unpractised = True
                row = {
                    **row,
                    "observed": False,
                    "note": learner_text("mission.target_unpractised", language),
                }
            rewritten.append(row)
        if progress:
            merged["objective_progress"] = rewritten

        target_signal = bool(absence_errata or correction.get("missing_targets") or unpractised)
        verdict = str(merged.get("verdict") or "")
        if target_signal and verdict in {"partial", "needs_revision"} and not language_errata and required_ids:
            met_required = {
                str(row.get("id"))
                for row in rewritten
                if row.get("met") and row.get("assessed", True) is not False
            }
            if required_ids <= met_required:
                merged["verdict"] = "accepted"
                merged["score_0_4"] = max(float(merged.get("score_0_4") or 0), 3.0)
        return merged

    @staticmethod
    def _has_language_repair(correction: dict[str, Any]) -> bool:
        return any(
            str(item.get("task_error_type") or "") != "task_compliance"
            and not MissionCorrectionService._is_vocabulary_erratum(item)
            for item in correction.get("errata") or []
            if isinstance(item, dict)
        )

    def _clean_errata(
        self,
        errata: list[Any],
        *,
        mission: RealWorldMission,
        submission_text: str,
        language: Any = None,
    ) -> list[dict[str, Any]]:
        """The three gates every erratum must pass before it can become a card.

        1. echo — a "correction" identical to what the learner wrote;
        2. meta — commentary about the reply or about the corrector itself;
        3. fragment — the fix must be a short span the learner can actually
           read as a repair, quoted from the message they really sent.

        Vocabulary and task-compliance notes carry their own contract (they
        deliberately echo the reply and drive credit events), so they skip
        gates 1 and 3 but still have to be grounded.
        """
        cleaned: list[dict[str, Any]] = []
        quoted: set[str] = set()
        for raw in errata:
            if not isinstance(raw, dict):
                continue
            erratum = self._normalize_erratum(raw, mission, submission_text=submission_text)
            if self._is_echo_erratum(erratum, submission_text=submission_text):
                continue
            if is_preference_swap(erratum.get("learner_text"), erratum.get("corrected_target")):
                # WALK 2026-10-12: «Vous êtes disponible jeudi matin ?» was "fixed"
                # to an inversion, twice; «sans mon nom» to «pas mon nom». Both
                # were correct French, so neither is an error to drill.
                continue
            key = _normalized_repair_text(erratum.get("learner_text"))
            if key and key in quoted:
                continue  # the same fragment noted twice, in other words
            if key:
                quoted.add(key)
            task_type = str(erratum.get("task_error_type") or "")
            if task_type == "task_compliance" or self._is_vocabulary_erratum(erratum):
                # These two are authored here, not by the provider: they may
                # legitimately talk about the reply itself and quote all of it.
                cleaned.append(erratum)
                continue
            if self._is_meta_erratum(erratum):
                continue
            if not self._quote_is_grounded(erratum, submission_text=submission_text):
                continue
            verified = correction_contract.verify_erratum(submission_text, erratum, strict_span=False)
            if verified is None:
                # #250: the note cites a subject that is not in the reply, the swapped
                # form is wrong for the subject in front of it, the fix rewrites who
                # acts («il est» -> «ils sont»), or it does not settle into French the
                # rules accept. A fix that settles is shown settled (#318: «le
                # appartement» reaches the learner as «l'appartement»).
                continue
            narrowed = self._narrow_erratum(verified, submission_text=submission_text)
            if narrowed is None:
                continue
            # #369: the explanation is held to the corrected form it explains
            # («an accent on « hui »» for aujourd'hui is replaced, not shown).
            cleaned.append(
                correction_contract.reconcile_notes(
                    narrowed, language=copy_language(language), context=submission_text
                )
            )
        return cleaned

    @staticmethod
    def _is_meta_erratum(erratum: dict[str, Any]) -> bool:
        """True when the feedback judges the reply (or the corrector) rather than the French."""
        blob = " ".join(
            str(erratum.get(key) or "")
            for key in ("why_wrong", "repair_hint", "display_label")
        ).casefold()
        return any(marker in blob for marker in _META_FEEDBACK_MARKERS)

    @staticmethod
    def _quote_is_grounded(erratum: dict[str, Any], *, submission_text: str) -> bool:
        """The quoted wrong fragment must come from the message the learner sent.

        Providers paraphrase: they quote "une photo" when the learner typed
        "un photo". A near-quote is fine (the fix is still real); a fragment
        with no anchor in the submission is a hallucination and is dropped
        before it can be persisted into error memory.
        """
        quoted = _repair_tokens(erratum.get("learner_text"))
        if not quoted:
            return True
        submitted = set(_repair_tokens(submission_text))
        if not submitted:
            return False
        hits = sum(1 for token in quoted if token in submitted)
        return hits * 5 >= len(quoted) * 3  # at least 60% of the quote is real

    @staticmethod
    def _is_append_only_suggestion(learner: str, corrected: str) -> bool:
        """"Oui," -> "Oui, bonsoir Madame Vidal." — nothing was wrong, the
        corrector just wants more said. That is a remark about the reply, and it
        arrives in whatever language the provider felt like, so the marker list
        cannot catch it; the shape can.
        """
        learner_keys = _repair_tokens(learner)
        corrected_keys = _repair_tokens(corrected)
        if not learner_keys or len(corrected_keys) - len(learner_keys) < 2:
            return False
        return corrected_keys[: len(learner_keys)] == learner_keys

    @staticmethod
    def _is_write_more_suggestion(learner: str, corrected: str, *, submission_text: str) -> bool:
        """"Oui." -> "Oui, c'est" is not a repair of "Oui." — it is a request for
        a longer message. Whenever the quote covers the learner's entire reply
        and the "fix" only extends it, the note is about the task, not the French.
        """
        learner_keys = _repair_tokens(learner)
        corrected_keys = _repair_tokens(corrected)
        if not learner_keys or learner_keys != _repair_tokens(submission_text):
            return False
        return len(corrected_keys) > len(learner_keys) and corrected_keys[: len(learner_keys)] == learner_keys

    @staticmethod
    def _fragment_is_contiguous(fragment: str, submission_text: str) -> bool:
        fragment_keys = _repair_tokens(fragment)
        if not fragment_keys:
            return True
        submitted = _repair_tokens(submission_text)
        window = len(fragment_keys)
        return any(
            submitted[index : index + window] == fragment_keys
            for index in range(0, max(0, len(submitted) - window + 1))
        )

    def _narrow_erratum(self, erratum: dict[str, Any], *, submission_text: str) -> dict[str, Any] | None:
        learner = str(erratum.get("learner_text") or "").strip()
        corrected = str(erratum.get("corrected_target") or "").strip()
        if not learner or not corrected:
            # A one-sided note (no quote, or no fix) is only useful while it stays short.
            widest = max(len(learner.split()), len(corrected.split()))
            return None if widest > MISSION_FRAGMENT_MAX_WORDS else erratum
        if self._is_append_only_suggestion(learner, corrected):
            return None
        if self._is_write_more_suggestion(learner, corrected, submission_text=submission_text):
            return None
        if (
            len(learner.split()) <= MISSION_FRAGMENT_MAX_WORDS
            and len(corrected.split()) <= MISSION_FRAGMENT_MAX_WORDS
        ):
            return erratum
        span = _narrow_repair_span(learner, corrected)
        if span is None:
            return None
        narrowed_learner, narrowed_corrected = span
        if not narrowed_corrected:
            return None
        # Trimming a sentence pair with several separate changes can splice two
        # distant words into one nonsense fragment ("un porte" -> "une photo").
        # A fragment this method synthesised has to be readable back in the
        # learner's own message, word for word.
        if not self._fragment_is_contiguous(narrowed_learner, submission_text):
            return None
        return {**erratum, "learner_text": narrowed_learner, "corrected_target": narrowed_corrected}

    def persist_errata(
        self,
        *,
        user: User,
        mission: RealWorldMission,
        correction: dict[str, Any],
        mode: str,
        source_id: str,
        include_vocabulary: bool = True,
        submission_text: str | None = None,
    ) -> list[dict[str, Any]]:
        """Save a letter's errata. #1098: ``submission_text`` is the letter; each slip is
        saved with the sentence of it that it sat in (``context_fr``, by
        ``ErrorMemoryService.record_erratum``), so a repair later prints «Je passe demain
        a 10 heure.», never the bare «a 10»."""

        memory = ErrorMemoryService(self.db)
        persisted: list[dict[str, Any]] = []
        saved_changes: set[str] = set()
        for index, erratum in enumerate(correction.get("errata") or []):
            if self._is_vocabulary_erratum(erratum):
                continue
            # "Too little context" / "Missing mission response" are notes about the
            # task, not French the learner got wrong. Filing them as errata polluted
            # the review deck and inflated the "N réparations enregistrées" line
            # under a card that showed no repair at all.
            if str(erratum.get("task_error_type") or "") == "task_compliance":
                continue
            # #1027: «j ai → j'ai» written twice in one letter is one slip, saved once;
            # it recurs when another letter makes it again.
            change = slip_concept.change_identity(erratum.get("learner_text"), erratum.get("corrected_target"))
            if change in saved_changes:
                continue
            saved_changes.add(change)
            update = memory.record_erratum(
                user=user,
                erratum=erratum,
                source_type="mission",
                submission_text=submission_text,
                concept_id=erratum.get("concept_id"),
                source_payload={
                    "mission_id": str(mission.id),
                    "mission_type": mission.mission_type,
                    "mode": mode,
                    "source_id": source_id,
                    "erratum_index": index,
                },
            )
            if update:
                persisted.append(update)
        if not include_vocabulary:
            return persisted
        persisted.extend(
            self._apply_vocabulary_events(
                user=user,
                mission=mission,
                correction=correction,
                mode=mode,
                source_id=source_id,
            )
        )
        return persisted

    def _taught_rules(self, user: User) -> dict[str, Any] | None:
        """The day's rule and the week's, as the scene's tutor reads them (P3); never raises."""

        from app.services import day_rules

        if self.db is None:  # the gold gate's offline fingerprint builds the prompt without a session
            return None
        try:
            return day_rules.for_model(
                day_rules.for_turn(self.db, user, control_language=user_mother_tongue(user))
            )
        except Exception:  # pragma: no cover - a hint, never a letter
            logger.exception("missions: the day's rules are unavailable")
            return None

    def _llm_correction(self, *, user: User, mission: RealWorldMission, text: str, mode: str) -> dict[str, Any] | None:
        self._correction_failure = None
        if not self.llm:
            self._correction_failure = "no_model"
            return None
        # An explanation the learner cannot read teaches nothing: follow the same
        # contract as the Atelier corrector — French stays French, the prose that
        # explains the mistake follows the learner's own language.
        gloss_language = EXPLANATION_LANGUAGE_NAMES.get(
            user_mother_tongue(user),
            EXPLANATION_LANGUAGE_NAMES[DEFAULT_GLOSS_LANGUAGE],
        )
        payload = {
            "mission": serialize_mission(mission, include_children=False),
            "mode": mode,
            "learner_text": text,
            "learner_level": user.proficiency_level or "A2",
            "explanation_language": gloss_language,
            # P3 walk 2 (B1, days 3–6): the plus-que-parfait the learner was taught that week
            # passed four letters in a row. The rules the scene's tutor is told, here too.
            **({"rules": rules} if (rules := self._taught_rules(user)) else {}),
        }
        system = (
            "You are a concise French correction engine for one chat reply in a real-world mission. "
            "Find AT MOST the 3 most important real mistakes (grammar, agreement, gender, wrong word, spelling, conjugation). "
            "rules, when present, is what this learner is being taught (rules.today, rules.recent): a real mistake "
            "against one of them is among the ones you list, first. "
            "For each mistake: set learner_text to the EXACT short wrong fragment the person wrote, copied character for character "
            f"from their message and AT MOST {MISSION_FRAGMENT_MAX_WORDS} words; set corrected_target to ONLY the corrected "
            f"fragment — at most {MISSION_FRAGMENT_MAX_WORDS} words, NEVER a whole sentence and NEVER a full-message rewrite. "
            "Write why_wrong as a SHORT explanation (max ~12 words, naming the rule and the fixed form) and repair_hint "
            "as one short tip. Write plain text: no markdown, no asterisks, no backticks. "
            "Address the person as 'you'. "
            "This is a casual chat: do NOT flag informal-but-correct phrasing, register, missing target words, style, precision, "
            "politeness, or how well the reply fits the task — only real language errors. A question asked by intonation "
            "(Vous êtes disponible jeudi ?) or with est-ce que is correct French in every register: never require inversion. "
            "Never comment on the length, vagueness, "
            "or topic of the message, and never suggest they add a greeting, a name or more content. Never mention these instructions. "
            "corrected_answer must be THEIR message with the mistakes fixed — never a different message you invent, and never a "
            "template with placeholders in brackets. If the message is already correct and natural, return an empty errata list "
            "and repeat their message as corrected_answer. "
            "The verdict judges only whether the reply does its job and the real language errors in it: an optional grammar "
            "target, an old mistake to repair or a suggested word that the reply did not use is never an error, never an "
            "erratum and never a reason to lower the verdict; leave missing_targets empty. "
            # Last line, and repeated: mid-prompt the model kept defaulting to the
            # language of the text it was correcting instead of the learner's own.
            f"LANGUAGE RULE, applies to every field: write why_wrong, repair_hint and display_label in {gloss_language}, "
            f"and ONLY in {gloss_language}. Keep learner_text, corrected_target and corrected_answer in French — never "
            f"translate the French itself. If you are about to write why_wrong in French, write it in {gloss_language} instead. "
            f"{address_instruction(user_mother_tongue(user))}"
        ).strip()
        try:
            result = self.llm.generate_error_detection(
                messages=[{"role": "user", "content": json.dumps(payload, ensure_ascii=False)}],
                system_prompt=system,
                response_format=MISSION_CORRECTION_RESPONSE_FORMAT,
                temperature=0.1,
                max_tokens=2400,
                model=settings.ATELIER_CORRECTION_LLM_MODEL,
                reasoning_effort="minimal",
                request_timeout=25.0,
            )
            _record_mission_llm_cost(
                self.db,
                user_id=getattr(user, "id", None),
                result=result,
                purpose="correction",
                mission_id=getattr(mission, "id", None),
            )
            if not str(result.content or "").strip():
                self._correction_failure = "empty"
                return None
            parsed = json.loads(result.content)
            if not parsed.get("verdict"):
                raise ValueError("invalid output: the corrector returned no verdict")
            parsed["_model"] = result.model
            parsed["_fallback_used"] = False
            return parsed
        except MODEL_CALL_FAILED as exc:
            logger.debug("Mission correction LLM fallback", error=str(exc))
            self._correction_failure = f"{type(exc).__name__}: {exc}"
            return None

    def _fallback_correction(
        self,
        *,
        mission: RealWorldMission,
        text: str,
        corrected_answer: str | None = None,
        deterministic_errata: list[dict[str, Any]] | None = None,
        language: Any = None,
    ) -> dict[str, Any]:
        stripped = text.strip()
        objectives = mission.objectives or []
        words = re.findall(r"\S+", stripped)
        # WP-74 — no grader ran. A sent reply is not a met objective: the flags
        # say "not assessed" (``assessed: False``) and claim nothing either way.
        objective_progress = [
            {
                "id": obj.get("id"),
                "label": obj.get("label"),
                "met": False,
                "assessed": False if stripped else True,
                "note": (
                    learner_text("mission.objective_unassessed", language)
                    if stripped
                    else learner_text("mission.objective_no_answer", language)
                ),
            }
            for obj in objectives
        ]
        # WP-125B: no grader looked for the letter's grammar targets, so none is
        # reported missing. «detected 0, missing 1» for every target was a claim
        # the fallback never measured — the same claim F-18 removed from the reply.
        missing_targets: list[dict[str, Any]] = []
        errata: list[dict[str, Any]] = list(deterministic_errata or [])
        if not stripped:
            errata.append(
                {
                    "display_label": learner_text("mission.empty_label", language),
                    "learner_text": "",
                    "corrected_target": learner_text("mission.empty_target", language),
                    "why_wrong": learner_text("mission.empty_why", language),
                    "repair_hint": learner_text("mission.empty_hint", language),
                    "severity": 2,
                    "recurring": False,
                    "task_error_type": "task_compliance",
                    "external_id": "MISSION_TASK",
                }
            )
        elif len(words) < 8:
            errata.append(
                {
                    "display_label": learner_text("mission.short_label", language),
                    "learner_text": stripped,
                    "corrected_target": stripped,
                    "why_wrong": learner_text("mission.short_why", language),
                    "repair_hint": learner_text("mission.short_hint", language),
                    "severity": 2,
                    "recurring": False,
                    "task_error_type": "task_compliance",
                    "external_id": "MISSION_TASK",
                }
            )
        # WP-74 / #333 — the grader was unavailable (or never asked, on the fast path):
        # a non-empty answer is ``unassessed``, whatever the rules found. Their fixes are
        # real and stay listed, but rules add fixes, never a verdict or a score.
        score = None if stripped else 1
        verdict = "unassessed" if stripped else "needs_revision"
        return {
            "verdict": verdict,
            "score_0_4": score,
            "corrected_answer": corrected_answer if corrected_answer is not None else stripped,
            "objective_progress": objective_progress,
            "concept_hits": [],
            "missing_targets": missing_targets[:4],
            "errata": errata,
            "vocabulary_links": [],
            "_fallback_used": True,
            "_model": None,
        }

    def _deterministic_errata(self, text: str, *, language: Any = None) -> tuple[list[dict[str, Any]], str]:
        contract_edits = correction_contract.deterministic_edits(text)
        corrected = correction_contract.apply_edits(text, contract_edits)
        errata: list[dict[str, Any]] = []

        def preserve_case(original: str, replacement: str) -> str:
            if original.isupper():
                return replacement.upper()
            if original[:1].isupper():
                return replacement[:1].upper() + replacement[1:]
            return replacement

        avet_pattern = re.compile(r"\b(?:(vous)\s+)?(avet)\b", re.IGNORECASE)
        avet_match = avet_pattern.search(text)
        if avet_match:
            wrong_fragment = avet_match.group(0)
            corrected_target = re.sub(
                r"\bavet\b",
                lambda match: preserve_case(match.group(0), "avez"),
                wrong_fragment,
                flags=re.IGNORECASE,
            )
            errata.append(
                {
                    "display_label": learner_text("mission.rule_avoir_vous_label", language),
                    "learner_text": wrong_fragment,
                    "corrected_target": corrected_target,
                    "why_wrong": learner_text("mission.rule_avoir_vous_why", language),
                    "repair_hint": learner_text("mission.rule_avoir_vous_hint", language),
                    "severity": 2,
                    "recurring": False,
                    "task_error_type": "verb_conjugation",
                    "external_id": "FR_ORTHO_AVOIR_VOUS",
                }
            )
            corrected = re.sub(
                r"\bavet\b",
                lambda match: preserve_case(match.group(0), "avez"),
                corrected,
                flags=re.IGNORECASE,
            )

        probleme_pattern = re.compile(r"\b(probleme)(s?)\b", re.IGNORECASE)
        probleme_match = probleme_pattern.search(text)
        if probleme_match:
            wrong_fragment = probleme_match.group(0)
            base = preserve_case(probleme_match.group(1), "problème")
            corrected_target = f"{base}{probleme_match.group(2)}"
            errata.append(
                {
                    "display_label": learner_text("mission.rule_probleme_label", language),
                    "learner_text": wrong_fragment,
                    "corrected_target": corrected_target,
                    "why_wrong": learner_text("mission.rule_probleme_why", language),
                    "repair_hint": learner_text("mission.rule_probleme_hint", language),
                    "severity": 1,
                    "recurring": False,
                    "task_error_type": "orthography",
                    "external_id": "FR_ORTHO_PROBLEME_ACCENT",
                }
            )
            corrected = re.sub(
                r"\b(probleme)(s?)\b",
                lambda match: f"{preserve_case(match.group(1), 'problème')}{match.group(2)}",
                corrected,
                flags=re.IGNORECASE,
            )

        # #250: the model-free pass of the shared corrector contract. The same rules
        # serve the scene reply and the Journal, so a model that fails (or is rejected)
        # leaves real corrections here, never an "unavailable" card.
        for edit in contract_edits:
            if any(
                edit.span.casefold() in item["learner_text"].casefold()
                or item["learner_text"].casefold() in edit.span.casefold()
                for item in errata
            ):
                continue
            errata.append(correction_contract.to_erratum(edit, language=copy_language(language)))
        return errata, corrected.strip()

    def _merge_deterministic_errata(
        self,
        *,
        correction: dict[str, Any],
        deterministic_errata: list[dict[str, Any]],
        corrected_answer: str,
    ) -> dict[str, Any]:
        if not deterministic_errata:
            return correction
        merged = {**correction}
        existing = list(merged.get("errata") or [])
        existing_keys = {
            (
                str(item.get("learner_text") or "").casefold(),
                str(item.get("corrected_target") or "").casefold(),
                str(item.get("task_error_type") or ""),
            )
            for item in existing
        }
        quoted = [str(item.get("learner_text") or "").casefold() for item in existing]
        for item in deterministic_errata:
            key = (
                str(item.get("learner_text") or "").casefold(),
                str(item.get("corrected_target") or "").casefold(),
                str(item.get("task_error_type") or ""),
            )
            span = key[0]
            # #250: the model already quoted this fragment (or a longer one around it):
            # one card per fragment, not «Mon carte» and «Mon» both.
            if span and any(span in other or (other and other in span) for other in quoted):
                continue
            if key not in existing_keys:
                existing.append(item)
                existing_keys.add(key)
        merged["errata"] = existing
        merged["corrected_answer"] = merged.get("corrected_answer") or corrected_answer or ""
        if merged.get("verdict") == "unassessed":
            return merged  # #333: rules add fixes, never a score
        max_severity = max(int(item.get("severity") or 1) for item in deterministic_errata)
        if max_severity >= 2 and merged.get("verdict") == "accepted":
            merged["verdict"] = "needs_revision"
        elif merged.get("verdict") == "accepted":
            merged["verdict"] = "partial"
        current_score = float(merged.get("score_0_4") or 0)
        score_cap = 2.0 if max_severity >= 2 else 3.0
        merged["score_0_4"] = min(current_score or score_cap, score_cap)
        return merged

    def _is_echo_erratum(self, erratum: dict[str, Any], *, submission_text: str) -> bool:
        """True when a "correction" changes nothing the learner wrote.

        Observed live: the LLM echoed the learner's sentence as corrected_target and
        leaked a meta note about its own constraints into why_wrong. Such an erratum
        must vanish entirely — no correction card, no persisted repair. Task-compliance
        notes deliberately echo the reply and vocabulary errata carry credit events,
        so both are exempt.
        """
        task_type = str(erratum.get("task_error_type") or "")
        if task_type == "task_compliance" or self._is_vocabulary_erratum(erratum):
            return False
        corrected = _normalized_repair_text(erratum.get("corrected_target"))
        if corrected == _normalized_repair_text(erratum.get("learner_text")):
            return True
        return bool(corrected) and corrected == _normalized_repair_text(submission_text)

    def _normalize_erratum(
        self, erratum: dict[str, Any], mission: RealWorldMission, *, submission_text: str | None = None
    ) -> dict[str, Any]:
        external_id = erratum.get("external_id")
        concept_id = None
        # #119: «le appartement → l'appartement» and «de Odile → d'Odile» went to the
        # letter's own rule (Un, une, des). The slip is the rule that teaches l' and d',
        # whatever the letter practised and whatever the corrector called it. The
        # letter's text tells an object pronoun («je le aime») from the article.
        elision = ErrorMemoryService(self.db).elision_concept_id(
            erratum.get("learner_text"), erratum.get("corrected_target"), context=submission_text
        )
        if elision is not None:
            return self._normalized(erratum, elision)
        if external_id:
            concept = self.db.query(GrammarConcept).filter(GrammarConcept.external_id == external_id).first()
            concept_id = concept.id if concept else None
        if not concept_id and external_id and str(external_id).startswith("FR_ORTHO_"):
            concept_id = None
        elif not concept_id:
            # #697/#973: the letter's rule is lent, not imposed. «cafe → café» is no
            # rule's slip, «sa amie → son amie» the possessives': the change decides.
            lent = int((mission.selected_concept_ids or [0])[0] or 0) or None
            concept_id = ErrorMemoryService(self.db).concept_for_slip(
                erratum.get("learner_text"),
                erratum.get("corrected_target"),
                lent_concept_id=lent,
                context=submission_text,
            )
        return self._normalized(erratum, concept_id)

    @staticmethod
    def _normalized(erratum: dict[str, Any], concept_id: int | None) -> dict[str, Any]:
        return {
            **erratum,
            "why_wrong": _clean_feedback(erratum.get("why_wrong")),
            "repair_hint": _clean_feedback(erratum.get("repair_hint")),
            "concept_id": concept_id,
            "error_category": erratum.get("error_category") or "grammar",
            "linked_word_id": erratum.get("linked_word_id"),
        }

    def _apply_vocabulary_feedback(
        self,
        *,
        mission: RealWorldMission,
        text: str,
        correction: dict[str, Any],
        language: Any = None,
    ) -> dict[str, Any]:
        """Merge the printed target words into the correction.

        WP-125A (owner decision 6, 2026-10-04): a suggested word the learner did
        not use is an *unobserved learning opportunity*. It opens no erratum,
        lowers no verdict, adds no ``missing_targets`` row, charges no lapse and
        leaves the word's schedule alone. It is recorded once per mission as an
        ``unused_target`` event so the dossier can say so, neutrally, and so an
        audit can tell it apart from the pre-WP-125A ``missed_target`` rows.
        What still counts is genuinely wrong use — the learner reached for the
        word's meaning in another language instead of the French word.
        """
        vocabulary = self._shown_vocabulary_items(mission)
        # A provider (or an older payload) may still name an unused word as a
        # missing target or an erratum; neither is a language error.
        correction = {
            **correction,
            "missing_targets": [
                item
                for item in correction.get("missing_targets") or []
                if not (isinstance(item, dict) and str(item.get("external_id") or "").startswith("VOCAB_"))
            ],
            "errata": [
                item
                for item in correction.get("errata") or []
                if not (isinstance(item, dict) and str(item.get("task_error_type") or "") == "vocabulary_missing_target")
            ],
        }
        if not vocabulary:
            correction.setdefault("vocabulary_events", [])
            correction.setdefault("unused_targets", [])
            return correction
        if language is None:
            language = self._mission_native_language(mission)
        already_flagged = self._already_flagged_word_ids(mission, UNUSED_TARGET_EVENT_TYPES)
        already_wrong = self._already_flagged_word_ids(mission, {"produced_incorrect"})

        merged = {**correction}
        objective_progress = list(merged.get("objective_progress") or [])
        objectives_by_id = {
            str(item.get("id")): item
            for item in objective_progress
            if isinstance(item, dict) and item.get("id")
        }
        missing_targets = list(merged.get("missing_targets") or [])
        unused_targets = list(merged.get("unused_targets") or [])
        errata = list(merged.get("errata") or [])
        vocabulary_links = list(merged.get("vocabulary_links") or [])
        vocabulary_events = list(merged.get("vocabulary_events") or [])
        existing_vocab_error_ids = {
            int(item.get("linked_word_id"))
            for item in errata
            if item.get("linked_word_id") and str(item.get("error_category") or "").lower() == "vocabulary"
        }
        normalized_text = _normalize_phrase(text)
        added_vocab_erratum = False

        for item in vocabulary[:3]:
            word_id = item.get("word_id")
            if not word_id:
                continue
            objective_id = f"vocabulary_{word_id}"
            word = str(item.get("word") or "target word").strip()
            translation = str(item.get("translation") or "").strip()
            used_target = self._contains_vocabulary_form(normalized_text, item)
            translation_hit = self._translation_hit(normalized_text, item)
            if used_target:
                objectives_by_id[objective_id] = {
                    "id": objective_id,
                    "label": f"Placer « {word} »",
                    "met": True,
                    "observed": True,
                    "note": learner_text("mission.vocabulary_used", language, word=word),
                }
                vocabulary_links.append(
                    {
                        "learner_text": word,
                        "target": word,
                        "translation": translation,
                        "word_id": word_id,
                        "event_type": "produced_correct",
                    }
                )
                vocabulary_events.append(
                    {
                        "word_id": word_id,
                        "event_type": "produced_correct",
                        "reason": "target_vocabulary_used",
                        "learner_text": word,
                    }
                )
                continue

            if translation_hit and normalized_text:
                # Genuinely wrong use: the meaning, written instead of the word.
                objectives_by_id[objective_id] = {
                    "id": objective_id,
                    "label": f"Placer « {word} »",
                    "met": False,
                    "observed": True,
                    "note": learner_text(
                        "mission.vocabulary_translation_why", language, word=word, meaning=translation_hit
                    ),
                }
                if (
                    added_vocab_erratum
                    or int(word_id) in existing_vocab_error_ids
                    or int(word_id) in already_wrong
                ):
                    # One nudge per word per mission: a four-turn conversation
                    # must not be charged four times for the same word.
                    continue
                errata.append(
                    self._target_vocabulary_erratum(
                        item=item,
                        learner_text=translation_hit,
                        reason="translation_instead_of_target",
                        language=language,
                    )
                )
                vocabulary_events.append(
                    {
                        "word_id": word_id,
                        "event_type": "produced_incorrect",
                        "reason": "translation_instead_of_target",
                        "learner_text": translation_hit,
                        # None, so vocabulary_credit writes the why and the hint
                        # in the learner's language (EXPERIENCE-REVIEW 2026-10-04).
                        "explanation": None,
                        "repair_hint": None,
                    }
                )
                added_vocab_erratum = True
                continue

            # Not used: unobserved, not missed. The objective stays unmet (it was
            # not done) but says so neutrally, and nothing else follows from it.
            previous = objectives_by_id.get(objective_id) or {}
            if not previous.get("met"):
                objectives_by_id[objective_id] = {
                    "id": objective_id,
                    "label": f"Placer « {word} »",
                    "met": False,
                    "observed": False,
                    "note": learner_text("mission.vocabulary_unused", language, word=word),
                }
            if not normalized_text:
                continue
            unused_targets.append({"word_id": word_id, "word": word})
            if int(word_id) in already_flagged or any(
                isinstance(event, dict)
                and event.get("word_id") == word_id
                and str(event.get("event_type") or "") in UNUSED_TARGET_EVENT_TYPES
                for event in vocabulary_events
            ):
                continue
            vocabulary_events.append(
                {
                    "word_id": word_id,
                    "event_type": UNUSED_TARGET_EVENT,
                    "reason": "suggested_word_not_used",
                    "policy": LETTER_OMISSION_POLICY,
                }
            )

        if objectives_by_id:
            seen_ids: set[str] = set()
            merged_progress: list[dict[str, Any]] = []
            for item in objective_progress:
                item_id = str(item.get("id") or "")
                if item_id in objectives_by_id:
                    merged_progress.append(objectives_by_id[item_id])
                    seen_ids.add(item_id)
                else:
                    merged_progress.append(item)
            for item_id, item in objectives_by_id.items():
                if item_id not in seen_ids:
                    merged_progress.append(item)
            merged["objective_progress"] = merged_progress
        # Only a genuinely wrong use of a word can lower an accepted letter.
        if added_vocab_erratum and merged.get("verdict") == "accepted":
            merged["verdict"] = "partial"
            merged["score_0_4"] = min(float(merged.get("score_0_4") or 3), 3)
        merged["missing_targets"] = missing_targets[:8]
        merged["unused_targets"] = unused_targets
        merged["letter_omission_policy"] = LETTER_OMISSION_POLICY
        merged["errata"] = errata
        merged["vocabulary_links"] = vocabulary_links
        merged["vocabulary_events"] = vocabulary_events
        return merged

    def _shown_vocabulary_items(self, mission: RealWorldMission) -> list[dict[str, Any]]:
        """Only the target words the Courrier actually prints in its « À placer » ribbon.

        `target_vocabulary_ids` also collects the words linked to the mission's
        errata, which never reach `prompt_payload.target_vocabulary` and so are
        never shown. Scoring a learner on a word the page never named is the
        opposite of the honest-data rule, so the penalty side is limited to the
        printed slate; positive credit still applies to every target.
        """
        shown_ids = _dedupe_ints(
            item.get("word_id")
            for item in ((mission.prompt_payload or {}).get("target_vocabulary") or [])
            if isinstance(item, dict)
        )
        items = self._mission_vocabulary_items(mission)
        if not shown_ids:
            return items
        allowed = set(shown_ids)
        return [item for item in items if int(item.get("word_id") or 0) in allowed]

    def _already_flagged_word_ids(self, mission: RealWorldMission, event_types: set[str] | frozenset[str]) -> set[int]:
        """Words this mission already recorded an event of these types for, in an earlier turn."""
        flagged: set[int] = set()
        payloads = [
            *[turn.correction_payload or {} for turn in mission.turns or []],
            *[attempt.correction_payload or {} for attempt in mission.attempts or []],
        ]
        for payload in payloads:
            for event in payload.get("vocabulary_events") or []:
                if not isinstance(event, dict):
                    continue
                if str(event.get("event_type") or "") not in event_types:
                    continue
                for word_id in _dedupe_ints([event.get("word_id")]):
                    flagged.add(word_id)
        return flagged

    def _mission_native_language(self, mission: RealWorldMission) -> str:
        """The language this mission's learner reads glosses in."""
        user = self.db.get(User, mission.user_id) if mission.user_id else None
        return user_mother_tongue(user)

    def _mission_vocabulary_items(self, mission: RealWorldMission) -> list[dict[str, Any]]:
        payload_items = [
            item
            for item in ((mission.prompt_payload or {}).get("target_vocabulary") or [])
            if isinstance(item, dict) and item.get("word_id")
        ]
        by_id: dict[int, dict[str, Any]] = {}
        for item in payload_items:
            try:
                word_id = int(item.get("word_id"))
            except (TypeError, ValueError):
                continue
            by_id[word_id] = {
                **item,
                "word_id": word_id,
                "word": item.get("word") or item.get("target") or "",
                "translation": item.get("translation") or item.get("english_translation") or "",
            }

        missing_ids = [word_id for word_id in _dedupe_ints(mission.target_vocabulary_ids or []) if word_id not in by_id]
        if missing_ids:
            words = self.db.query(VocabularyWord).filter(VocabularyWord.id.in_(missing_ids)).all()
            for word in words:
                by_id[word.id] = {
                    "word_id": word.id,
                    "word": word.word,
                    "normalized_word": word.normalized_word,
                    "translation": word_gloss(word, self._mission_native_language(mission)),
                    "example_sentence": word.example_sentence,
                    "example_translation": word.example_translation,
                }

        ordered_ids = _dedupe_ints(
            [
                *[item.get("word_id") for item in payload_items],
                *(mission.target_vocabulary_ids or []),
            ]
        )
        return [by_id[word_id] for word_id in ordered_ids if word_id in by_id]

    def _contains_vocabulary_form(self, normalized_text: str, item: dict[str, Any]) -> bool:
        forms = [
            item.get("word"),
            item.get("normalized_word"),
            item.get("french_translation"),
        ]
        # #236: the word or one of its inflections, never a longer word that starts like it.
        return any(target_occurs_in(form, normalized_text) for form in forms)

    def _translation_hit(self, normalized_text: str, item: dict[str, Any]) -> str:
        translation = str(item.get("translation") or "")
        candidates = [
            part.strip()
            for part in re.split(r"[,;/|()]+", translation)
            if len(_normalize_phrase(part.strip())) >= 4
        ]
        for candidate in candidates[:4]:
            if self._contains_normalized_phrase(normalized_text, candidate):
                return candidate
        return ""

    @staticmethod
    def _contains_normalized_phrase(normalized_text: str, phrase: Any) -> bool:
        normalized_phrase = _normalize_phrase(phrase)
        if not normalized_text or not normalized_phrase:
            return False
        if " " in normalized_phrase:
            return f" {normalized_phrase} " in f" {normalized_text} "
        return normalized_phrase in set(normalized_text.split())

    def _target_vocabulary_erratum(
        self,
        *,
        item: dict[str, Any],
        learner_text: str,
        reason: str,
        language: Any = None,
    ) -> dict[str, Any]:
        """The one vocabulary erratum a letter can still carry: a wrong use.

        WP-125A: an unused word never reaches here (it is an unobserved
        opportunity, not an error). The prose follows the learner's language.
        """
        from app.services.learner_copy import learner_text as copy_text

        word = str(item.get("word") or "").strip()
        translation = str(item.get("translation") or "").strip()
        meaning = learner_text or translation or word
        return {
            "display_label": copy_text("vocabulary.erratum.wrong.label", language, word=word),
            "learner_text": learner_text,
            "corrected_target": word,
            "why_wrong": copy_text("mission.vocabulary_translation_why", language, word=word, meaning=meaning),
            "repair_hint": copy_text("mission.vocabulary_translation_hint", language, word=word),
            "severity": 2,
            "recurring": True,
            "task_error_type": "vocabulary_incorrect_use",
            "reason": reason,
            "external_id": f"VOCAB_{item.get('word_id')}",
            "error_category": "vocabulary",
            "linked_word_id": item.get("word_id"),
            "translation": translation,
        }

    @staticmethod
    def _is_vocabulary_erratum(erratum: dict[str, Any]) -> bool:
        marker = f"{erratum.get('error_category') or ''} {erratum.get('task_error_type') or ''} {erratum.get('display_label') or ''}".lower()
        return bool(erratum.get("linked_word_id")) or "vocab" in marker

    def _apply_vocabulary_events(
        self,
        *,
        user: User,
        mission: RealWorldMission,
        correction: dict[str, Any],
        mode: str,
        source_id: str,
    ) -> list[dict[str, Any]]:
        events = [event for event in correction.get("vocabulary_events") or [] if isinstance(event, dict)]
        if not events:
            return []
        word_ids = _dedupe_ints([event.get("word_id") for event in events])
        words = self.db.query(VocabularyWord).filter(VocabularyWord.id.in_(word_ids)).all()
        by_id = {word.id: word for word in words}
        target_items = {item.get("word_id"): item for item in self._mission_vocabulary_items(mission)}
        credit_service = VocabularyCreditService(self.db)
        persisted: list[dict[str, Any]] = []
        for event in events:
            word_id = _dedupe_ints([event.get("word_id")])
            if not word_id:
                continue
            word = by_id.get(word_id[0])
            if not word:
                continue
            item = target_items.get(word.id) or {}
            result = credit_service.apply(
                user=user,
                word=word,
                event_type=str(event.get("event_type") or "seen_context"),
                source_type="mission",
                learner_text=str(event.get("learner_text") or ""),
                corrected_text=word.word,
                context=str(item.get("example_sentence") or mission.title or ""),
                explanation=str(event.get("explanation") or ""),
                repair_hint=str(event.get("repair_hint") or ""),
                source_payload={
                    "mission_id": str(mission.id),
                    "mission_type": mission.mission_type,
                    "mode": mode,
                    "source_id": source_id,
                    "reason": event.get("reason"),
                },
            )
            if result.erratum_id:
                try:
                    error = self.db.get(UserError, UUID(result.erratum_id))
                except (TypeError, ValueError):
                    error = None
                if error:
                    persisted.append(serialize_error_memory(error))
        return persisted


class MissionSRSService:
    """Turn useful mission language into reviewable vocabulary/phrase items."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def seed_phrase_bank(self, *, user: User, mission: RealWorldMission) -> dict[str, Any]:
        """Queue the corrected French a mission surfaced — honestly (WP-74).

        ``VocabularyWord`` is a catalogue shared by every learner. This used to
        write each learner's own (often uncorrected) sentence into it with a
        placeholder English gloss («Polished mission dispatch») and mark it as
        answered correctly without any review. Now:

        * only French a grader actually produced — a repaired fragment or a
          vocabulary link — is a candidate; quick-reply scaffolds and the
          learner's unrepaired text are not;
        * a candidate is queued only when the catalogue already holds it with a
          real gloss in the learner's own language; missions never create rows;
        * queuing is not a review: no correct/seen counts are credited.
        """

        now = datetime.now(UTC)
        native = user_mother_tongue(user)
        saved: list[dict[str, Any]] = []
        for phrase in self._phrase_bank(mission)[:5]:
            normalized = _normalize_phrase(phrase["phrase"])
            if not normalized or len(normalized) < 2:
                continue
            word = self._catalogue_word(user=user, normalized=normalized)
            if word is None:
                continue
            gloss, gloss_language = resolve_gloss(word, native)
            if not gloss or gloss_language != normalize_language(native):
                continue
            progress = ProgressService(self.db).get_or_create_progress(user_id=user.id, word_id=word.id)
            if progress.state in (None, "", "new"):
                progress.state = "new"
                progress.due_at = now
                progress.next_review_date = now
                progress.due_date = now.date()
            progress.scheduler = progress.scheduler or "fsrs"
            progress.updated_at = now
            existing_types = list(progress.error_types or [])
            marker = f"mission_phrase:{mission.mission_type}"
            if marker not in existing_types:
                existing_types.append(marker)
            progress.error_types = existing_types
            self.db.add(progress)
            saved.append(
                {
                    "word_id": word.id,
                    "progress_id": str(progress.id),
                    "phrase": word.word,
                    "translation": gloss,
                    "due_at": progress.due_at.isoformat() if progress.due_at else None,
                    "source": "mission_phrase_bank",
                }
            )
        return {
            "saved_count": len(saved),
            "phrase_bank": saved,
            # /daily-practice is a legacy home screen that no longer appears in the
            # product shell; saved mission phrases are reviewed in the Lexique queue.
            "review_route": "/vocabulary/review?focus=mission",
            "queue_note": "Saved mission phrases are due in the unified SRS queue.",
        }

    def _catalogue_word(self, *, user: User, normalized: str) -> VocabularyWord | None:
        language = (user.target_language or "fr").strip() or "fr"
        rows = (
            self.db.query(VocabularyWord)
            .filter(VocabularyWord.language == language, VocabularyWord.normalized_word == normalized)
            .limit(5)
            .all()
        )
        return next((row for row in rows if not is_polluted_mission_word(row)), None)

    def _phrase_bank(self, mission: RealWorldMission) -> list[dict[str, Any]]:
        """Corrected French only: repaired fragments and vocabulary links a grader wrote."""

        corrections: list[dict[str, Any]] = []
        for attempt in sorted(mission.attempts or [], key=lambda item: item.created_at):
            corrections.append(attempt.correction_payload or {})
        for turn in sorted(mission.turns or [], key=lambda item: item.turn_index):
            if turn.role == "user":
                corrections.append(turn.correction_payload or {})
        phrases: list[dict[str, Any]] = []
        for correction in corrections:
            if not isinstance(correction, dict) or correction.get("verdict") == "unassessed":
                continue
            for erratum in correction.get("errata") or []:
                if not isinstance(erratum, dict) or erratum.get("task_error_type") == "task_compliance":
                    continue
                target = _compact_text(erratum.get("corrected_target"), max_length=140)
                if target and _normalize_phrase(target) != _normalize_phrase(erratum.get("learner_text")):
                    phrases.append({"phrase": target, "mission_type": mission.mission_type})
            for link in correction.get("vocabulary_links") or []:
                if isinstance(link, dict):
                    target = _compact_text(link.get("target"), max_length=140)
                    if target:
                        phrases.append({"phrase": target, "mission_type": mission.mission_type})
        unique: list[dict[str, Any]] = []
        seen: set[str] = set()
        for phrase in phrases:
            key = _normalize_phrase(phrase["phrase"])
            if key in seen:
                continue
            seen.add(key)
            unique.append(phrase)
        return unique


class MissionDebriefService:
    """Build a human-readable completion debrief from mission traces."""

    def build(
        self,
        *,
        mission: RealWorldMission,
        attempts: list[RealWorldMissionAttempt],
        turns: list[RealWorldMissionTurn],
        errata_count: int,
        srs_result: dict[str, Any],
        reply_pending: bool = False,
        unchecked: bool = False,
    ) -> dict[str, Any]:
        # An objective met in turn 1 stays met: reading only the LAST correction
        # scored a whole conversation on its closing "Oui." and reported 0%
        # task fit for a mission the learner had actually completed.
        progress_by_id = self._merged_objective_progress(attempts=attempts, turns=turns)
        objectives = mission.objectives or []
        objective_results = [
            {
                "id": item.get("id"),
                "label": item.get("label") or item.get("id") or "Mission objective",
                "required": bool(item.get("required")),
                "met": bool(progress_by_id.get(str(item.get("id")), {}).get("met")),
                # WP-74 — False when no grader ever looked at this objective.
                "assessed": progress_by_id.get(str(item.get("id")), {}).get("assessed") is not False,
                # WP-125A — False for a suggested word the learner did not use:
                # an opportunity nobody observed, not a shortfall.
                "observed": progress_by_id.get(str(item.get("id")), {}).get("observed") is not False,
                "note": progress_by_id.get(str(item.get("id")), {}).get("note"),
            }
            for item in objectives
        ]
        scored_objectives = [item for item in objectives if item.get("required")] or objectives
        met_required = sum(
            1
            for item in scored_objectives
            if progress_by_id.get(str(item.get("id")), {}).get("met")
        )
        required_total = max(1, len(scored_objectives))
        # WP-64 — honest numbers only. What the debrief used to print as
        # "readiness" was four figures, three of which were formulas over word
        # count and mistake count: `naturalness = 55 + words * 0.45` told a learner
        # who wrote eighty words that their French was 91 % natural, which nothing
        # in this system had measured. They are gone. What is left is counted:
        # which objectives the corrector marked met, how many repairs were filed,
        # how many phrases went to the review queue, how much was written.
        courrier_outcome = courrier.outcome_from_objectives(
            objectives=objectives,
            progress_by_id=progress_by_id,
            had_submission=bool(attempts or turns),
            reply_pending=reply_pending or unchecked,
        )
        measured = {
            "objectives_met": met_required,
            "objectives_total": required_total,
            "objectives_met_all": sum(
                1 for item in objectives if progress_by_id.get(str(item.get("id")), {}).get("met")
            ),
            "objectives_all": len(objectives),
            "repairs": errata_count,
            "phrases_saved": int((srs_result or {}).get("saved_count") or 0),
            "replies": len(turns),
            "words_written": self._word_total(attempts, turns),
        }
        label = self._outcome_label(outcome=courrier_outcome, errata_count=errata_count, turns=len(turns))
        # WP-74 — the grader never looked: say so instead of «partly settled».
        unassessed = bool(scored_objectives) and all(
            progress_by_id.get(str(item.get("id")), {}).get("assessed") is False for item in scored_objectives
        )
        if unassessed:
            label = "Pas encore corrigée : le correcteur n’était pas disponible."
        measured["assessed"] = not unassessed
        if reply_pending:
            # #590: the correspondent never answered one of the learner's messages. Nothing
            # was settled or missed; the letter says so rather than printing a verdict.
            label = "Pas de réponse : un de tes messages est resté sans réponse."
            measured["reply_pending"] = True
        elif unchecked:
            # #333: nobody read one of the learner's messages, so nothing here is a verdict.
            label = "Pas vérifiée : un de tes messages n'a pas pu être relu."
            measured["unchecked"] = True
        return {
            "debrief_version": "mission-debrief-v2",
            "outcome": courrier_outcome,
            "measured": measured,
            "branch_outcome": {
                "state": "resolved" if courrier_outcome == "kept" else "needs_follow_up",
                "label": label,
                "next_best_move": self._next_best_move(
                    mission=mission, errata_count=errata_count, outcome=courrier_outcome
                ),
            },
            "objective_results": objective_results,
            "saved_to_srs": srs_result,
            "next_mission_seed": self._next_mission_seed(
                mission=mission, outcome=courrier_outcome, errata_count=errata_count
            ),
        }

    # `_latest_correction` lived here and fed only the deleted readiness score: the
    # highest `score_0_4` any correction had returned, weighted into a percentage.
    # Nothing measured reads a single correction's score any more — the objective
    # flags are merged across the whole mission by `_merged_objective_progress`.

    @staticmethod
    def _all_corrections(
        *,
        attempts: list[RealWorldMissionAttempt],
        turns: list[RealWorldMissionTurn],
    ) -> list[dict[str, Any]]:
        return [
            *[attempt.correction_payload or {} for attempt in attempts if attempt.correction_payload],
            *[turn.correction_payload or {} for turn in turns if turn.correction_payload],
        ]

    def _merged_objective_progress(
        self,
        *,
        attempts: list[RealWorldMissionAttempt],
        turns: list[RealWorldMissionTurn],
    ) -> dict[str, dict[str, Any]]:
        """Best result per objective across the whole mission (met once = met)."""
        merged: dict[str, dict[str, Any]] = {}
        for correction in self._all_corrections(attempts=attempts, turns=turns):
            for item in correction.get("objective_progress") or []:
                if not isinstance(item, dict) or not item.get("id"):
                    continue
                key = str(item["id"])
                current = merged.get(key)
                if (
                    current is None
                    or (item.get("met") and not current.get("met"))
                    # WP-74 — a graded "not met" outranks an ungraded reply.
                    or (current.get("assessed") is False and item.get("assessed") is not False)
                ):
                    merged[key] = item
        return merged

    def _word_total(self, attempts: list[RealWorldMissionAttempt], turns: list[RealWorldMissionTurn]) -> int:
        texts = [(attempt.answer_payload or {}).get("text", "") for attempt in attempts]
        texts.extend(turn.text for turn in turns)
        return sum(len(re.findall(r"\S+", text or "")) for text in texts)

    # This label and the next move are printed on the resolved dossier, which is a
    # publication surface — they speak French like the rest of Le Courrier. They now
    # describe what happened in the situation, not a score: «tout était réglé» is a
    # fact about the objectives, «91 % naturel» was not a fact about anything.
    def _outcome_label(self, *, outcome: str, errata_count: int, turns: int) -> str:
        if outcome == "kept":
            return (
                "Tout était réglé."
                if not errata_count
                else "Réglé — il reste quelques tournures à revoir."
            )
        if outcome == "partial":
            return "Réglé à moitié : un point est resté en suspens."
        if turns == 0:
            return "Rien n'a été réglé cette fois. Réponds une fois en direct."
        return "Rien n'a été réglé cette fois : l'essentiel n'a pas été dit."

    def _next_best_move(self, *, mission: RealWorldMission, errata_count: int, outcome: str) -> str:
        if errata_count:
            return "Revois les corrections dans la séance du jour, puis renvoie une version plus nette."
        if outcome != "kept":
            return "Ajoute un détail concret et pose une question plus claire sur la suite."
        return "Refaites la même situation à l'oral, puis replacez la phrase gardée dans la séance."

    def _next_mission_seed(self, *, mission: RealWorldMission, outcome: str, errata_count: int) -> dict[str, Any]:
        messenger = (mission.prompt_payload or {}).get("messenger") or {}
        if errata_count:
            prompt = f"Repair the same situation with fewer mistakes: {messenger.get('success_signal') or mission.title}"
        elif outcome != "kept":
            prompt = f"Make the next reply more specific in: {messenger.get('thread_title') or mission.title}"
        else:
            prompt = f"Do a voice-note version of: {messenger.get('thread_title') or mission.title}"
        return {
            "mission_type": "conversation" if outcome == "kept" else mission.mission_type,
            "custom_scenario": prompt,
            "reason": "Generated from your mission debrief and SRS trace.",
        }


class MissionScheduler:
    """Create, retrieve, and complete missions."""

    def __init__(self, db: Session, generator: MissionGenerator | None = None) -> None:
        self.db = db
        self.generator = generator or MissionGenerator(db)

    async def today(self, user: User) -> dict[str, Any]:
        # WP-64 — two things happen before the Courrier is read. A letter whose soft
        # deadline has passed stops waiting (the correspondent cools, and says so the
        # next time they write); and a character who was in a recent journey scene may
        # pick up a pen about it. Both are seeded, both are capped, and neither is
        # allowed to fail the day: the Courrier must open even when the story cannot.
        self._sweep_correspondence(user)
        story_mission: RealWorldMission | None = None
        weekly: RealWorldMission | None
        if self._standalone_count(user=user) == 0:
            # WP-99 (W13): the very first letter is the cast's, and it arrives
            # alone — story-born from Romy or Margaux when a scene gives them
            # something to write about (an ad-hoc letter, so the journey can
            # answer it), else the week's letter, authored for the band.
            candidate, _authored = self._first_letter(user)
            if candidate:
                try:
                    story_mission = await self.create(
                        user=user,
                        mission_type="message",
                        cadence="ad_hoc",
                        use_news=False,
                        story_letter=candidate,
                        withhold_if_not_credible=True,
                    )
                    weekly = None
                except NoCredibleLetter:
                    # WP-125B: the story's frame is below this learner; the
                    # authored first letter for their band is not.
                    weekly = await self.ensure_weekly(user, story_first_letter=False)
            else:
                weekly = await self.ensure_weekly(user)
        elif self._first_letter_waiting(user):
            # The week's letter waits until the first one is answered: one letter.
            weekly = self._this_weeks_letter(user)
        else:
            story_mission = await self._ensure_ad_hoc_letter(user)
            weekly = await self.ensure_weekly(user)
        active = self._open_courrier_mission(user)
        post_session = (
            self.db.query(RealWorldMission)
            .filter(
                RealWorldMission.user_id == user.id,
                RealWorldMission.cadence == "post_session",
                RealWorldMission.status.in_(["available", "in_progress"]),
                RealWorldMission.serial_thread_id.is_(None),
            )
            .order_by(RealWorldMission.created_at.desc())
            .first()
        )
        recent = (
            self.db.query(RealWorldMission)
            .filter(
                RealWorldMission.user_id == user.id,
                RealWorldMission.status == "completed",
                RealWorldMission.serial_thread_id.is_(None),
            )
            .order_by(RealWorldMission.completed_at.desc().nullslast(), RealWorldMission.created_at.desc())
            .limit(5)
            .all()
        )
        return {
            "weekly_mission": serialize_mission(weekly) if weekly else None,
            "post_session_recommendation": serialize_mission(post_session) if post_session else None,
            "active_mission": serialize_mission(active or story_mission) if (active or story_mission) else None,
            "recent_completed": [serialize_mission(row, include_children=False) for row in recent],
        }

    @staticmethod
    def _last_touched(mission: RealWorldMission) -> datetime:
        """When the mission last had any life: made, changed or answered in."""

        moments = [_aware(mission.created_at), _aware(mission.updated_at)]
        moments.extend(_aware(turn.created_at) for turn in mission.turns or [])
        return max((moment for moment in moments if moment is not None), default=datetime.min.replace(tzinfo=UTC))

    def _open_courrier_mission(self, user: User) -> RealWorldMission | None:
        """The one mission the Courrier opens (#397).

        Every open thread competes on its last sign of life, newest first, and
        a thread already begun wins a tie. It used to be «any thread in
        progress, most recently updated», so a thread answered three nights ago
        outranked the message opened after tonight's scene: the page reopened
        old replies instead of the day's mission. A mission set aside this way
        is not lost: it is the open one with the freshest life again as soon as
        the newer one is finished.
        """

        rows = (
            self.db.query(RealWorldMission)
            .filter(
                RealWorldMission.user_id == user.id,
                RealWorldMission.serial_thread_id.is_(None),
                or_(
                    RealWorldMission.status == "in_progress",
                    and_(
                        RealWorldMission.status == "available",
                        RealWorldMission.cadence.in_(["ad_hoc", "post_session"]),
                    ),
                ),
            )
            .all()
        )
        return max(rows, key=lambda row: (self._last_touched(row), row.status == "in_progress"), default=None)

    def _sweep_correspondence(self, user: User) -> list[RealWorldMission]:
        """Let overdue letters lapse. Never blocks the Courrier from opening."""

        # WP-69: inside a SAVEPOINT, so a failed sweep rolls back only itself —
        # never whatever the caller already has pending in this transaction.
        lapsed: list[RealWorldMission] = []
        with best_effort(self.db, "Courrier expiry sweep"):
            lapsed = courrier.lapse_overdue_letters(self.db, user=user)
        return lapsed

    #: #397: an ad-hoc letter nobody has touched for this long stops holding back the next.
    AD_HOC_LETTER_STALE_DAYS = 2

    def _open_ad_hoc_letter(self, user: User) -> RealWorldMission | None:
        """The ad-hoc letter that is still alive: the one reason no second letter is written.

        «One letter at a time» used to mean «while any ad-hoc row is open», and only
        chain letters ever lapse, so a thread answered once and left for days held
        every later letter back for ever: the scene's message was never written and
        the Courrier reopened the old replies. A letter untouched for
        ``AD_HOC_LETTER_STALE_DAYS`` no longer counts; chain letters lapse on their
        own deadline and keep counting until then.
        """

        rows = (
            self.db.query(RealWorldMission)
            .filter(
                RealWorldMission.user_id == user.id,
                RealWorldMission.cadence == "ad_hoc",
                RealWorldMission.status.in_(["available", "in_progress"]),
                RealWorldMission.serial_thread_id.is_(None),
            )
            .order_by(RealWorldMission.created_at.desc())
            .all()
        )
        horizon = datetime.now(UTC) - timedelta(days=self.AD_HOC_LETTER_STALE_DAYS)
        return next(
            (row for row in rows if row.chain_id is not None or self._last_touched(row) >= horizon),
            None,
        )

    async def _ensure_ad_hoc_letter(self, user: User) -> RealWorldMission | None:
        """The day's second letter, when the story has one to send (WP-64).

        Two kinds, in that order of priority: the next instalment of an affair
        somebody is waiting on, and a letter born from a journey scene. Only ever
        one at a time — the one-CTA rule means the Courrier shows the learner a
        single letter, and a queue of four is a chore, not a correspondence.
        """

        if self._open_ad_hoc_letter(user) is not None:
            return None
        if courrier.withheld_today(self.db, user=user, kind="extra"):
            return None
        # WP-69: the day's Courrier outranks the extra, so a failure here rolls
        # back to a SAVEPOINT (only this attempt), never the whole session.
        created: RealWorldMission | None = None
        with best_effort(self.db, "Extra Courrier letter"):
            story_letter = None
            if courrier.pending_chain_step(self.db, user=user) is None:
                story_letter = courrier.story_letter_candidate(self.db, user=user)
                if not story_letter:
                    return None
            try:
                created = await self.create(
                    user=user,
                    mission_type="message",
                    cadence="ad_hoc",
                    use_news=False,
                    story_letter=story_letter,
                    withhold_if_not_credible=True,
                )
            except NoCredibleLetter as exc:
                # WP-125B: fewer letters, never a repeat or a beginner prompt.
                logger.info("Courrier: no extra letter today ({})", exc.reason)
                if not exc.chain_id:
                    courrier.note_withheld(self.db, user=user, kind="extra", reason=exc.reason)
                created = None
        return created

    def _this_weeks_letter(self, user: User) -> RealWorldMission | None:
        iso = date.today().isocalendar()
        return (
            self.db.query(RealWorldMission)
            .filter(
                RealWorldMission.user_id == user.id,
                RealWorldMission.cadence == "weekly",
                RealWorldMission.iso_year == iso.year,
                RealWorldMission.iso_week == iso.week,
            )
            .first()
        )

    #: WP-99: how long an unanswered first letter keeps the week's letter back.
    FIRST_LETTER_ALONE_DAYS = 7

    def _first_letter_waiting(self, user: User) -> bool:
        """The learner's story-born first letter is still open (and recent)."""

        rows = (
            self.db.query(RealWorldMission)
            .filter(
                RealWorldMission.user_id == user.id,
                RealWorldMission.cadence == "ad_hoc",
                RealWorldMission.status.in_(["available", "in_progress"]),
                RealWorldMission.serial_thread_id.is_(None),
            )
            .all()
        )
        horizon = datetime.now(UTC) - timedelta(days=self.FIRST_LETTER_ALONE_DAYS)
        for row in rows:
            if not (row.prompt_payload or {}).get("first_letter"):
                continue
            created = row.created_at
            if created is not None and created.tzinfo is None:
                created = created.replace(tzinfo=UTC)
            if created is None or created >= horizon:
                return True
        return False

    async def ensure_weekly(self, user: User, *, story_first_letter: bool = True) -> RealWorldMission | None:
        """The week's letter — or ``None`` when no credible one is left (WP-125B).

        A canned fallback that would repeat a request, sit far below the learner
        or contradict the season is not sent; the Courrier then has no new letter
        today rather than a repeat, and tries again tomorrow.
        """

        existing = self._this_weeks_letter(user)
        if existing:
            return existing
        if courrier.withheld_today(self.db, user=user, kind="weekly"):
            return None
        first_letter = self._standalone_count(user=user) == 0
        # WP-115d «La lettre à répondre»: the week's letter needs the learner's due
        # words — the hardest first. The ribbon shows their meaning, never the French,
        # so using a word in the reply is recalling it (the composition task).
        recall_ids: list[int] = []
        if not first_letter:
            with best_effort(self.db, "Courrier: the week's due words"):
                from app.services.story_words import letter_due_words

                recall_ids = letter_due_words(self.db, user=user)
        mission: RealWorldMission | None = None
        # Twice at most: an affair whose next letter cannot be written ends on the
        # first try (NoCredibleLetter closes it), and the week's own letter follows.
        for _attempt in range(2):
            try:
                mission = await self.create(
                    user=user,
                    mission_type="message",
                    cadence="weekly",
                    use_news=False,
                    # WP-99 (W13): the learner's very first letter is the cast's.
                    first_letter=first_letter,
                    preferred_vocabulary_ids=recall_ids or None,
                    withhold_if_not_credible=True,
                    story_first_letter=story_first_letter,
                )
                break
            except NoCredibleLetter as exc:
                logger.info("Courrier: no weekly letter today ({})", exc.reason)
                if not exc.chain_id:
                    courrier.note_withheld(self.db, user=user, kind="weekly", reason=exc.reason)
                    return None
        if mission is None:
            return None
        if recall_ids:
            payload = dict(mission.prompt_payload or {})
            asked = {int(item.get("word_id") or 0) for item in payload.get("target_vocabulary") or [] if isinstance(item, dict)}
            if asked & set(recall_ids):
                payload["recall_ribbon"] = True
                mission.prompt_payload = payload
                self.db.commit()
        return mission

    def _first_letter(
        self, user: User, *, story: bool = True
    ) -> tuple[dict[str, Any] | None, dict[str, Any] | None]:
        """``(story_letter, authored_letter)`` for a learner's first letter — one is set.

        A story-born letter from Romy or Margaux when the ledger has a scene one
        of them witnessed (and ``story``); else the authored first letter for the
        learner's band, which is Margaux's.
        """

        candidate = None
        if story:
            with best_effort(self.db, "Courrier: first-letter candidate"):
                candidate = courrier.first_letter_candidate(
                    self.db, user=user, writers=FIRST_LETTER_WRITERS
                )
        if candidate:
            return candidate, None
        thread = courrier.active_thread(self.db, user)
        band = self.generator._letter_band(user)
        letter = first_letter_for(user, register="vous", band=band)
        register = courrier.learner_register(thread, letter["character_id"])
        return None, first_letter_for(user, register=register, band=band)

    async def create(
        self,
        *,
        user: User,
        mission_type: str,
        cadence: str,
        atelier_session_id: UUID | None = None,
        preferred_concept_ids: list[int] | None = None,
        preferred_errata_ids: list[UUID] | None = None,
        preferred_vocabulary_ids: list[int] | None = None,
        use_news: bool = True,
        custom_scenario: str | None = None,
        desired_outcome: str | None = None,
        relationship: str | None = None,
        register: str | None = None,
        serial_thread_id: UUID | None = None,
        episode_index: int | None = None,
        stakes_level: int | None = None,
        story_letter: dict[str, Any] | None = None,
        first_letter: bool = False,
        withhold_if_not_credible: bool = False,
        story_first_letter: bool = True,
    ) -> RealWorldMission:
        """Build and store one letter.

        WP-125B: the scheduler's own letters pass ``withhold_if_not_credible``; a
        fallback letter that is a repeat, far below the learner or off-story then
        raises :class:`NoCredibleLetter` (and ends an affair it could not carry
        on) instead of being sent. A letter the learner asked for is never withheld.
        """
        authored_letter: dict[str, Any] | None = None
        if (
            first_letter
            and not story_letter
            and serial_thread_id is None
            and not _compact_text(custom_scenario)
        ):
            story_letter, authored_letter = self._first_letter(user, story=story_first_letter)
        else:
            first_letter = False
        # WP-64 — a story-born letter: a character who was in yesterday's scene
        # writes about it. The scenario is built from the stored event, never from
        # a model's memory of one, so the letter cannot invent a past.
        story_context: dict[str, Any] = {}
        if story_letter and not _compact_text(custom_scenario):
            story_context = courrier.story_letter_context(story_letter)
            custom_scenario = story_context["scenario"]
            desired_outcome = desired_outcome or story_context["desired_outcome"]
            relationship = relationship or story_context["relationship"]
            # WP-97: a character the learner now tutoies writes in «tu».
            register = register or story_context.get("register")
        custom_context = {
            "scenario": custom_scenario,
            "desired_outcome": desired_outcome,
            "relationship": relationship,
            "register": register,
        }
        if story_letter:
            # WP-99: the letter is the cast member's, printed in French only.
            custom_context["source"] = "story_born"
            custom_context["character_name"] = story_letter.get("character_name")
            custom_context["summary_fr"] = story_letter.get("summary_fr")
            # #1168: the scene's headline, which the letter names its situation by.
            if story_letter.get("title_fr"):
                custom_context["title_fr"] = story_letter["title_fr"]
            if story_letter.get("open_question_fr"):
                custom_context["open_question_fr"] = story_letter["open_question_fr"]
            # EXPERIENCE-REVIEW 2026-10-04: the objective's translations travel with it.
            if story_context and desired_outcome == story_context.get("desired_outcome"):
                custom_context["desired_outcome_i18n"] = story_context.get("desired_outcome_i18n")
        has_custom_context = bool(_compact_text(custom_scenario))
        serial_thread = self.db.get(SerialThread, serial_thread_id) if serial_thread_id else None
        if serial_thread and serial_thread.user_id != user.id:
            serial_thread = None
            serial_thread_id = None
        if serial_thread and episode_index is None:
            episode_index = serial_thread.current_episode_index
        if serial_thread:
            self._ensure_serial_mission_slot_ready(thread=serial_thread, episode_index=episode_index)
            existing_mission = self._existing_serial_mission(thread=serial_thread, episode_index=episode_index)
            if existing_mission:
                return existing_mission
            if not has_custom_context:
                custom_context = self._serial_custom_context(thread=serial_thread, episode_index=episode_index)
                has_custom_context = True
        if cadence == "weekly" and not has_custom_context:
            iso = date.today().isocalendar()
            existing = (
                self.db.query(RealWorldMission)
                .filter(
                    RealWorldMission.user_id == user.id,
                    RealWorldMission.cadence == "weekly",
                    RealWorldMission.iso_year == iso.year,
                    RealWorldMission.iso_week == iso.week,
                )
                .first()
            )
            if existing:
                return existing
        atelier_session = self.db.get(AtelierSession, atelier_session_id) if atelier_session_id else None
        if atelier_session and atelier_session.user_id != user.id:
            atelier_session = None
        standalone = serial_thread is None
        recent_variety = self._recent_variety(user=user, limit=8) if standalone else []
        fuel_source = (
            self._next_fuel_source(user=user, recent_variety=recent_variety) if standalone else "theme"
        )
        # Always anchor a standalone mission to a real vocabulary category so the
        # scenario and its target words come from the same theme (food words -> a
        # market scene), instead of generic mid-frequency junk like "abaisser".
        active_category = (
            self._active_coverage_category(user=user)
            if standalone and not has_custom_context
            else None
        )
        # WP-64 — one affair at a time. A queued chain step outranks a fresh setup:
        # someone is waiting for letter 2, and giving the learner an unrelated
        # bakery instead is exactly the amnesia this package removes.
        chain_step = (
            courrier.pending_chain_step(self.db, user=user)
            if standalone and not story_letter
            else None
        )
        if chain_step:
            stakes_level = stakes_level or int(chain_step.get("stakes_level") or 2)
            active_category = None
        if authored_letter:
            chain_step = None
            active_category = None
        correspondence = self._correspondence_context(
            user=user,
            chain_step=chain_step,
            story_letter=story_letter
            or (
                {"character_id": authored_letter["character_id"], "character_name": authored_letter["contact_name"]}
                if authored_letter
                else None
            ),
            origin="story_born" if story_letter else ("cast" if authored_letter else ("chain" if chain_step else "courrier")),
        )
        # WP-125B: the learner's band, recent letters and season steer and gate
        # the scheduler's letters; a learner's own scenario is theirs to ask for.
        rotation = (
            self._letter_rotation(user)
            if standalone and (not has_custom_context or story_letter)
            else None
        )
        ordinal = self._standalone_count(user=user) if standalone else 0
        seed = (
            (user.id, courrier.iso_week_key(), ordinal, cadence)
            if standalone
            else (user.id, str(serial_thread_id), episode_index)
        )
        try:
            payload = await self.generator.build_payload(
                user=user,
                mission_type=mission_type,
                cadence=cadence,
                atelier_session=atelier_session,
                preferred_concept_ids=preferred_concept_ids,
                preferred_errata_ids=preferred_errata_ids,
                preferred_vocabulary_ids=preferred_vocabulary_ids,
                use_news=use_news,
                custom_context=custom_context if has_custom_context else None,
                stakes_level=stakes_level,
                active_category=active_category,
                recent_variety=recent_variety,
                fuel_source=fuel_source,
                seed=seed,
                chain=chain_step,
                correspondence=correspondence,
                authored_letter=authored_letter,
                rotation=rotation,
                withhold=withhold_if_not_credible and not authored_letter,
            )
        except NoCredibleLetter as exc:
            # An affair whose next letter cannot be written credibly ends here, so
            # it does not hold every later letter back behind it.
            if exc.chain_id:
                courrier.close_chain(self.db, user=user, chain_id=exc.chain_id)
                self.db.commit()
            raise
        # The first letter is still the week's letter when it is story-born.
        iso = (
            date.today().isocalendar()
            if cadence == "weekly" and (not has_custom_context or first_letter)
            else None
        )
        mission = RealWorldMission(
            user_id=user.id,
            atelier_session_id=atelier_session.id if atelier_session else None,
            serial_thread_id=serial_thread_id,
            episode_index=episode_index,
            status="available",
            cadence=cadence,
            mission_type=mission_type if mission_type in MISSION_TEMPLATES else "message",
            iso_year=iso.year if iso else None,
            iso_week=iso.week if iso else None,
            **payload,
        )
        self.db.add(mission)
        self.db.commit()
        self.db.refresh(mission)
        self._stamp_correspondence(
            user=user,
            mission=mission,
            chain_step=chain_step,
            story_letter=story_letter,
            standalone=standalone,
            has_custom_context=has_custom_context,
            author_id=(authored_letter or {}).get("character_id"),
        )
        if serial_thread:
            self._apply_serial_mission_contract(
                mission=mission,
                thread=serial_thread,
                episode_index=episode_index if episode_index is not None else serial_thread.current_episode_index,
            )
            self._link_serial_episode(
                mission=mission,
                thread=serial_thread,
                episode_index=episode_index if episode_index is not None else serial_thread.current_episode_index,
            )
        if mission.mission_type == "conversation":
            opening = (mission.prompt_payload or {}).get("conversation_opening")
            if opening:
                self.db.add(
                    RealWorldMissionTurn(
                        mission_id=mission.id,
                        user_id=user.id,
                        turn_index=1,
                        role="assistant",
                        mode="chat",
                        text=str(opening),
                        audio_payload={},
                        correction_payload={},
                    )
                )
                self.db.commit()
                self.db.refresh(mission)
        return mission

    def _correspondence_context(
        self,
        *,
        user: User,
        chain_step: dict[str, Any] | None = None,
        story_letter: dict[str, Any] | None = None,
        origin: str = "courrier",
    ) -> dict[str, Any]:
        """Everything the writer and the card need about *this* person (WP-64).

        Resolved before generation, because the correspondent's identity decides
        what the letter may refer to. For a chain the person is already known; for a
        story-born letter it is the cast member who witnessed the scene; otherwise
        there is nobody yet and the history is empty until the scenario names them.
        """

        correspondent_id = ""
        correspondent_name = ""
        if chain_step:
            correspondent = chain_step.get("correspondent") or {}
            correspondent_id = str(correspondent.get("id") or "")
            correspondent_name = str(correspondent.get("name") or "")
        elif story_letter:
            correspondent_id = str(story_letter.get("character_id") or "")
            correspondent_name = str(story_letter.get("character_name") or "")
        thread = courrier.active_thread(self.db, user)
        return {
            "correspondent_id": correspondent_id or None,
            "correspondent_name": correspondent_name or None,
            "origin": origin,
            "thread_history": courrier.thread_history(
                self.db, user=user, correspondent_id=correspondent_id, limit=3
            ),
            "mood_line": courrier.mood_line(thread, correspondent_id),
            "mood": courrier.mood_value(thread, correspondent_id),
            "cooling_note": courrier.cooling_note(thread, correspondent_id),
        }

    def _stamp_correspondence(
        self,
        *,
        user: User,
        mission: RealWorldMission,
        chain_step: dict[str, Any] | None,
        story_letter: dict[str, Any] | None,
        standalone: bool,
        has_custom_context: bool,
        author_id: str | None = None,
    ) -> None:
        """Give the freshly built letter its identity, its affair and its deadline.

        Runs *after* the first commit because the correspondent is only knowable
        once the scenario exists — the model may have named the contact. Everything
        here is a column, not a payload key, because all three are queried later:
        the thread with one person, the affair still waiting, the overdue letters.
        """

        correspondent = courrier.correspondent_of(mission)
        # A story-born letter's author is a cast member with an id of their own; a
        # slug of their display name would open a second, parallel thread with the
        # same person, which is exactly the amnesia this package removes.
        mission.correspondent_id = (
            str((story_letter or {}).get("character_id") or "")
            or str(author_id or "")
            or correspondent.get("id")
            or None
        )
        if chain_step:
            mission.chain_id = str(chain_step.get("chain_id"))
            mission.chain_index = int(chain_step.get("index") or 2)
            mission.chain_total = int(chain_step.get("total") or 2)
            courrier.close_chain(self.db, user=user, chain_id=mission.chain_id)
        elif standalone and not has_custom_context and mission.correspondent_id and not author_id:
            opened = courrier.plan_chain(
                user=user,
                correspondent_id=mission.correspondent_id,
                ordinal=self._standalone_count(user=user),
                week=courrier.iso_week_key(),
            )
            fit = (mission.prompt_payload or {}).get(LETTER_FIT_KEY) or {}
            if opened and fit.get("source") == "canned":
                # WP-125B: a canned letter carries an affair only as far as it has
                # authored follow-ups; reprinting letter 1 is not a letter 2.
                written = len(canned_follow_ups(fit.get("request_key")))
                opened = {**opened, "total": min(int(opened["total"]), 1 + written)} if written else None
            if opened:
                mission.chain_id = opened["chain_id"]
                mission.chain_index = opened["index"]
                mission.chain_total = opened["total"]
        if mission.chain_id and mission.created_at and mission.cadence != "weekly":
            # Only an affair carries a deadline, and never the weekly letter: that
            # one is the learner's standing invitation for the whole week, and the
            # unique constraint means a lapsed week cannot be replaced. A person
            # waiting on letter 2 of 3, by contrast, eventually stops waiting.
            mission.expires_at = courrier.expiry_for(
                user=user,
                mission_id=mission.id,
                created_at=mission.created_at,
                stakes_level=int(getattr(mission, "stakes_level", None) or 1),
            )
        prompt = dict(mission.prompt_payload or {})
        correspondence = dict(prompt.get("correspondence") or {})
        correspondence["correspondent_id"] = mission.correspondent_id
        prompt["correspondence"] = correspondence
        if mission.chain_id:
            prompt["chain"] = {
                **(prompt.get("chain") or {}),
                "chain_id": mission.chain_id,
                "index": mission.chain_index,
                "total": mission.chain_total,
            }
        mission.prompt_payload = prompt
        self.db.add(mission)
        if (story_letter or {}).get("first_letter") or author_id:
            # WP-99 (W13): the learner's first letter, the cast's.
            prompt["first_letter"] = True
            mission.prompt_payload = prompt
        if story_letter:
            courrier.note_story_letter(self.db, user=user, candidate=story_letter, mission_id=mission.id)
        self.db.commit()
        self.db.refresh(mission)

    def _letter_rotation(self, user: User) -> dict[str, Any]:
        """What the learner's recent letters and story allow today (WP-125B).

        ``band`` (see :meth:`MissionGenerator._letter_band`), ``completed_recent``
        (requests answered in the last ``COMPLETED_REQUEST_DAYS``),
        ``canned_recent`` (canned letters printed in the last
        ``CANNED_REUSE_DAYS``), ``served`` (each request served in the learner's
        recent letters by any writer, and when it last was: #777, #994), ``season_active``
        and ``model_available``. Dates
        are the app's own clock (``completed_at`` and the stamped ``served_at``),
        never the database's ``created_at`` default.
        """

        now = datetime.now(UTC)
        rows = (
            self.db.query(RealWorldMission)
            .filter(RealWorldMission.user_id == user.id, RealWorldMission.serial_thread_id.is_(None))
            .order_by(RealWorldMission.created_at.desc())
            .limit(60)
            .all()
        )
        completed_recent: set[str] = set()
        canned_recent: set[str] = set()
        canned_ever: set[str] = set()
        served_at: dict[str, datetime] = {}
        for row in rows:
            prompt = row.prompt_payload or {}
            fit = prompt.get(LETTER_FIT_KEY) if isinstance(prompt.get(LETTER_FIT_KEY), dict) else {}
            custom = prompt.get("custom_context") if isinstance(prompt.get("custom_context"), dict) else {}
            variety = prompt.get("variety") if isinstance(prompt.get("variety"), dict) else {}
            # An older letter without a fit: a scenario letter's request is its domain;
            # a story-born or learner-written one asked something of its own.
            key = fit.get("request_key") if fit else (None if custom else variety.get("domain"))
            if not key:
                continue
            done = _aware(row.completed_at)
            if row.status == "completed" and done and now - done < timedelta(days=COMPLETED_REQUEST_DAYS):
                completed_recent.add(str(key))
            served = _parse_moment(fit.get("served_at")) if fit else None
            if served:
                # #777 / #994: whoever wrote it, and however long ago, the latest time
                # this situation was served. No window: an old letter is still a letter
                # the learner has had, and its title is still in «Your previous letters».
                served_at[str(key)] = max(served, served_at.get(str(key), served))
            if fit.get("source") == "canned":
                canned_ever.add(str(key))
                if served and now - served < timedelta(days=CANNED_REUSE_DAYS):
                    canned_recent.add(str(key))
        return {
            "band": self.generator._letter_band(user),
            "completed_recent": completed_recent,
            "canned_recent": canned_recent,
            "canned_ever": canned_ever,
            "served": served_at,
            "season_active": self._season_active(user),
            # Read from the switch, not by building a client: asking is not free.
            "model_available": bool(settings.ATELIER_LLM_ENABLED),
        }

    def _season_active(self, user: User) -> bool:
        """The learner plays a scripted season (or will, once their story begins)."""

        try:
            from app.services.living_story import STATE_KEY
            from app.services.season.runtime import season_id_for

            thread = courrier.active_thread(self.db, user)
            live = (thread.state or {}).get(STATE_KEY) if thread is not None else None
            return season_id_for(live if isinstance(live, dict) else None) is not None
        except Exception:  # noqa: BLE001 - a letter is never lost to a season read
            logger.debug("Courrier: season state unreadable")
            return False

    def _active_coverage_category(self, *, user: User) -> str | None:
        excluded = {"verbs", "uncategorized", "complete", "adjectives_adverbs", "function_words"}
        try:
            coverage = VocabularyCoverageService(self.db).coverage(user=user)
        except Exception as exc:  # noqa: BLE001 - coverage should not block mission creation
            logger.debug("Mission coverage category unavailable", error=str(exc))
            coverage = {}
        if isinstance(coverage, dict):
            next_best = coverage.get("next_best_set")
            if isinstance(next_best, dict):
                category_id = normalize_category(str(next_best.get("id") or ""))
                if category_id and category_id not in excluded:
                    return category_id
            # Otherwise the lowest-progress real topic category — the one most worth working.
            candidates = [
                track
                for track in (coverage.get("categories") or [])
                if isinstance(track, dict) and normalize_category(str(track.get("id") or "")) not in excluded
            ]
            if candidates:
                candidates.sort(key=lambda track: float(track.get("percent") or 0))
                category_id = normalize_category(str(candidates[0].get("id") or ""))
                if category_id:
                    return category_id
        # New user / no coverage yet: a beginner-friendly theme the scenario bank covers.
        return "food_drink"

    def _recent_variety(self, *, user: User, limit: int) -> list[dict[str, Any]]:
        rows = (
            self.db.query(RealWorldMission)
            .filter(RealWorldMission.user_id == user.id, RealWorldMission.serial_thread_id.is_(None))
            .order_by(RealWorldMission.created_at.desc())
            .limit(limit)
            .all()
        )
        result: list[dict[str, Any]] = []
        for row in rows:
            prompt = row.prompt_payload or {}
            variety = prompt.get("variety") if isinstance(prompt.get("variety"), dict) else {}
            messenger = prompt.get("messenger") if isinstance(prompt.get("messenger"), dict) else {}
            if not variety and not messenger:
                continue
            result.append(
                {
                    "domain": variety.get("domain"),
                    "contact": variety.get("contact") or messenger.get("contact_name"),
                    "channel": variety.get("channel"),
                    "tone": variety.get("tone"),
                    # WP-64: the seeded dice penalise a recent fuel source and a
                    # recent letter shape too, so the rotation is a tendency rather
                    # than a modulo the learner can feel.
                    "fuel_source": variety.get("fuel_source"),
                    "mission_format": variety.get("mission_format") or prompt.get("mission_format"),
                    "mission_id": str(row.id),
                }
            )
        return result

    def _standalone_count(self, *, user: User) -> int:
        return (
            self.db.query(RealWorldMission)
            .filter(RealWorldMission.user_id == user.id, RealWorldMission.serial_thread_id.is_(None))
            .count()
        )

    def _next_fuel_source(self, *, user: User, recent_variety: list[dict[str, Any]]) -> str:
        """What this letter is built out of, seeded per learner (WP-64).

        ``MISSION_FUEL_SOURCES[count % 3]`` handed every learner in the product the
        same three-beat cycle starting on the same beat. What replaces it keeps the
        one good property — all three sources come round, so the Courrier never
        spends a fortnight on due vocabulary alone — and drops the shared order: the
        permutation is drawn from the learner's own seed and re-drawn each week.

        Deliberately not a recency read over ``recent_variety``: ``created_at`` has
        one-second resolution on SQLite, so six letters made in the same second have
        no reliable order, and an exclusion built on that ordering silently decays
        into "whatever came back first".
        """

        rotation = courrier.seeded_order(MISSION_FUEL_SOURCES, "fuel", user.id, courrier.iso_week_key())
        return str(rotation[self._standalone_count(user=user) % len(rotation)])

    def _existing_serial_mission(
        self,
        *,
        thread: SerialThread,
        episode_index: int | None,
    ) -> RealWorldMission | None:
        if episode_index is None:
            return None
        episode = (
            self.db.query(SerialEpisode)
            .filter(
                SerialEpisode.thread_id == thread.id,
                SerialEpisode.episode_index == episode_index,
                SerialEpisode.kind == "mission",
                SerialEpisode.mission_id.isnot(None),
            )
            .first()
        )
        if not episode or not episode.mission_id:
            return None
        mission = self.db.get(RealWorldMission, episode.mission_id)
        if not mission or mission.user_id != thread.user_id:
            return None
        return mission

    def _ensure_serial_mission_slot_ready(self, *, thread: SerialThread, episode_index: int | None) -> None:
        if episode_index is None:
            return
        current_episode_index = int(thread.current_episode_index or 0)
        current_episode = self._serial_episode_at(thread=thread, episode_index=current_episode_index)
        existing_episode = self._serial_episode_at(thread=thread, episode_index=episode_index)
        if episode_index > current_episode_index:
            raise SerialEpisodeNotReadyError(
                thread_id=thread.id,
                episode_index=episode_index,
                current_episode_index=current_episode_index,
                blocking_episode=current_episode,
            )
        if existing_episode and existing_episode.kind != "mission":
            raise SerialEpisodeNotReadyError(
                thread_id=thread.id,
                episode_index=episode_index,
                current_episode_index=current_episode_index,
                blocking_episode=existing_episode,
            )
        previous_episode = self._previous_serial_episode(thread=thread, episode_index=episode_index)
        if previous_episode and previous_episode.status != "completed":
            raise SerialEpisodeNotReadyError(
                thread_id=thread.id,
                episode_index=episode_index,
                current_episode_index=current_episode_index,
                blocking_episode=previous_episode,
            )

    def _serial_episode_at(self, *, thread: SerialThread, episode_index: int) -> SerialEpisode | None:
        return (
            self.db.query(SerialEpisode)
            .filter(SerialEpisode.thread_id == thread.id, SerialEpisode.episode_index == episode_index)
            .first()
        )

    def _previous_serial_episode(self, *, thread: SerialThread, episode_index: int) -> SerialEpisode | None:
        return (
            self.db.query(SerialEpisode)
            .filter(SerialEpisode.thread_id == thread.id, SerialEpisode.episode_index < episode_index)
            .order_by(SerialEpisode.episode_index.desc())
            .first()
        )

    def _serial_custom_context(
        self,
        *,
        thread: SerialThread,
        episode_index: int | None,
    ) -> dict[str, Any]:
        index = episode_index if episode_index is not None else thread.current_episode_index
        if index == 0:
            return {
                "scenario": (
                    "Your first night in Paris. The radiator in your new studio is dead. "
                    "Write a short formal message to the landlord to report the heating problem "
                    "and ask for a repair time."
                ),
                "desired_outcome": "The landlord understands the problem and confirms a repair appointment.",
                "relationship": "landlord_marchand",
                "register": "vous / polite formal",
                "source": "serial_thread",
            }

        brief = self._serial_episode_brief(thread=thread, episode_index=index)
        if brief:
            hook = self._serial_previous_hook(thread=thread, episode_index=index)
            teaser = (
                _compact_text(hook.get("teaser"), max_length=240)
                or _compact_text(hook.get("text"), max_length=240)
                or _compact_text(hook.get("unresolved_question"), max_length=240)
                or "The previous episode left a practical question unanswered."
            )
            a_plot = brief.get("a_plot") if isinstance(brief.get("a_plot"), dict) else {}
            b_plot = brief.get("b_plot") if isinstance(brief.get("b_plot"), dict) else {}
            addressed = self._serial_brief_character(brief)
            register = self._serial_register_for_character(thread=thread, character_id=addressed)
            recap = self._serial_story_so_far(thread)
            scenario = (
                f"Story so far: {recap} " if recap else ""
            ) + (
                f"The last episode ended here: {teaser} Write the next French message to "
                f"{self._serial_character_name(thread, addressed)}. Advance this beat: "
                f"{a_plot.get('stage_summary') or 'move the story forward'}. "
                f"Keep this as texture: {b_plot.get('seed') or 'one everyday Paris complication'}."
            )
            return {
                "scenario": scenario,
                "desired_outcome": f"{self._serial_character_name(thread, addressed)} understands the next concrete step.",
                "relationship": addressed,
                "register": register,
                "source": "serial_thread",
                "episode_brief": brief,
            }

        hook = self._serial_previous_hook(thread=thread, episode_index=index)
        teaser = (
            _compact_text(hook.get("teaser"), max_length=240)
            or _compact_text(hook.get("text"), max_length=240)
            or _compact_text(hook.get("unresolved_question"), max_length=240)
            or "The previous episode left a practical question unanswered."
        )
        recap = self._serial_story_so_far(thread)
        scenario = (
            f"Story so far: {recap} " if recap else ""
        ) + f"The last episode ended here: {teaser} Write the next French message that moves the Paris story forward."
        return {
            "scenario": scenario,
            "desired_outcome": "The other person understands what you propose and knows the next concrete step.",
            "relationship": self._serial_relationship(hook),
            "register": self._serial_register(hook),
            "source": "serial_thread",
        }

    def _apply_serial_mission_contract(
        self,
        *,
        mission: RealWorldMission,
        thread: SerialThread,
        episode_index: int,
    ) -> None:
        if (mission.prompt_payload or {}).get("serial_reference") == "episode-01-beat-a":
            return
        hook = self._serial_previous_hook(thread=thread, episode_index=episode_index)
        brief = self._serial_episode_brief(thread=thread, episode_index=episode_index)
        title = self._serial_mission_title(hook=hook, episode_index=episode_index)
        episode_label = f"Episode {episode_index + 1}"
        prompt = dict(mission.prompt_payload or {})
        messenger = dict(prompt.get("messenger") or {})
        addressed = self._serial_brief_character(brief) if brief else self._serial_relationship(hook)
        profile = cefr_generation_profile(thread.user.proficiency_level)
        prompt.update(
            {
                "serial_reference": f"episode-{episode_index + 1:02d}-mission",
                "display_title": title,
                "episode_title": f"{episode_label} — {title}",
                "serial_beat": "act",
                "serial_character_id": addressed,
                "serial_episode_brief": brief or {},
                "serial_relationships": self._serial_relationship_payload(thread=thread, brief=brief or {}),
                "target_register": self._serial_register_for_character(thread=thread, character_id=addressed),
                "min_words": max(int(prompt.get("min_words") or 0), int(profile.get("min_words") or 0)),
                "serial_context": {
                    "thread_id": str(thread.id),
                    "episode_index": episode_index,
                    "hook_from_previous": hook,
                    "story_so_far": self._serial_story_so_far(thread),
                    "episode_brief": brief or {},
                },
            }
        )
        prompt["messenger"] = {
            **messenger,
            "channel_label": f"{episode_label} · Act",
            "thread_title": messenger.get("thread_title") or title,
            "dispatch_note": (
                hook.get("unresolved_question")
                or hook.get("text")
                or "Answer the story beat with one concrete next step."
            ),
            "inbox_context": mission.brief,
            "opening_message": messenger.get("opening_message")
            or hook.get("text")
            or "Le fil continue. Réponds avec un message clair et utile.",
            "success_signal": messenger.get("success_signal")
            or "The next person in the story knows exactly what to do.",
        }
        mission.title = title
        mission.prompt_payload = prompt
        self.db.add(mission)
        self.db.commit()
        self.db.refresh(mission)

    def _serial_episode_brief(self, *, thread: SerialThread, episode_index: int) -> dict[str, Any]:
        episode = (
            self.db.query(SerialEpisode)
            .filter(SerialEpisode.thread_id == thread.id, SerialEpisode.episode_index == episode_index)
            .first()
        )
        if episode and isinstance(episode.brief_payload, dict):
            return episode.brief_payload
        return {}

    @staticmethod
    def _serial_brief_character(brief: dict[str, Any]) -> str:
        required_cast = [str(item) for item in brief.get("required_cast") or [] if str(item or "").strip()]
        for preferred in ("landlord_marchand", "romy_tremblay", "lila_bonnet", "marin_leveque", "augustin_de_roncourt", "margaux_barman"):
            if preferred in required_cast:
                return preferred
        return required_cast[0] if required_cast else "margaux_barman"

    @staticmethod
    def _serial_character_name(thread: SerialThread, character_id: str) -> str:
        """#147: the registry names its people; a world's own row names anyone else."""

        known = cast_registry.display_name(character_id) if scene_record.enabled() else None
        if known:
            return known
        world = thread.world_bible if isinstance(thread.world_bible, dict) else {}
        for member in world.get("cast") or []:
            if isinstance(member, dict) and member.get("id") == character_id:
                return str(member.get("name") or character_id)
        if scene_record.enabled():
            return character_id.replace("_", " ").title()
        return {
            "landlord_marchand": "M. Marchand",
            "margaux_barman": "Margaux",
            "augustin_de_roncourt": "Gus",
            "romy_tremblay": "Romy",
            "marin_leveque": "Marin",
            "lila_bonnet": "Lila",
        }.get(character_id, character_id.replace("_", " ").title())

    @staticmethod
    def _serial_register_for_character(*, thread: SerialThread, character_id: str) -> str:
        if character_id == "landlord_marchand":
            return "vous / polite formal"
        if courrier.learner_register(thread, character_id) == "tu":
            return "tu / warm informal"
        return "vous / cautious newcomer"

    @staticmethod
    def _serial_relationship_payload(*, thread: SerialThread, brief: dict[str, Any]) -> dict[str, Any]:
        relationships = (thread.state or {}).get("relationships") if isinstance((thread.state or {}).get("relationships"), dict) else {}
        # WP-61: one relationship, two surfaces. The living story's mood and trust ride
        # along so the Courrier's character answers as the person the Feuilleton left.
        living = (thread.state or {}).get("living_story")
        moods = living.get("moods") if isinstance(living, dict) and isinstance(living.get("moods"), dict) else {}
        payload: dict[str, Any] = {}
        for character_id in brief.get("required_cast") or []:
            entry = dict(
                relationships.get(str(character_id))
                or {"closeness": 0, "register": courrier.learner_register(thread, str(character_id)), "callbacks": []}
            )
            feeling = moods.get(str(character_id))
            if isinstance(feeling, dict):
                entry["mood"] = max(-2, min(2, int(feeling.get("mood") or 0)))
                entry["trust"] = max(0, min(5, int(feeling.get("trust") or 0)))
            payload[str(character_id)] = entry
        return payload

    @staticmethod
    def feeling_toward_learner(prompt_payload: dict[str, Any] | None) -> str | None:
        """In-world stage direction for the addressed character, or None when neutral/unknown."""

        payload = prompt_payload or {}
        entry = (payload.get("serial_relationships") or {}).get(str(payload.get("serial_character_id") or ""))
        if not isinstance(entry, dict) or "mood" not in entry:
            return None
        mood, trust = int(entry.get("mood") or 0), int(entry.get("trust") or 0)
        parts = []
        if mood <= -2:
            parts.append("you are still hurt by your last exchange with them; be curt until they make amends")
        elif mood == -1:
            parts.append("you are a little cool with them since your last exchange")
        elif mood == 1:
            parts.append("you are in a warm mood with them")
        elif mood >= 2:
            parts.append("you are delighted to hear from them")
        if trust >= 4:
            parts.append("you trust them and can confide a small detail")
        elif trust <= 1:
            parts.append("you do not trust them much yet; stay guarded")
        return "; ".join(parts) or None

    def _link_serial_episode(
        self,
        *,
        mission: RealWorldMission,
        thread: SerialThread,
        episode_index: int,
    ) -> None:
        existing = (
            self.db.query(SerialEpisode)
            .filter(SerialEpisode.thread_id == thread.id, SerialEpisode.episode_index == episode_index)
            .first()
        )
        if existing and existing.kind != "mission":
            return
        hook = self._serial_previous_hook(thread=thread, episode_index=episode_index)
        if existing:
            existing.mission_id = mission.id
            existing.scene_id = None
            existing.hook_from_previous = existing.hook_from_previous or hook or {}
            self.db.add(existing)
        else:
            self.db.add(
                SerialEpisode(
                    thread_id=thread.id,
                    episode_index=episode_index,
                    kind="mission",
                    mission_id=mission.id,
                    scene_id=None,
                    hook={},
                    hook_from_previous=hook or {},
                    state_delta={},
                    status="available",
                )
            )
        self.db.commit()

    def _serial_previous_hook(self, *, thread: SerialThread, episode_index: int) -> dict[str, Any]:
        previous = (
            self.db.query(SerialEpisode)
            .filter(SerialEpisode.thread_id == thread.id, SerialEpisode.episode_index < episode_index)
            .order_by(SerialEpisode.episode_index.desc())
            .first()
        )
        return previous.hook or {} if previous else {}

    @staticmethod
    def _serial_story_so_far(thread: SerialThread) -> str:
        history = (thread.state or {}).get("story_so_far") or []
        if not isinstance(history, list):
            return ""
        return _compact_text(" ".join(str(item) for item in history[-6:]), max_length=700)

    @staticmethod
    def _serial_relationship(hook: dict[str, Any]) -> str:
        text = " ".join(str(hook.get(key) or "") for key in ("speaker", "text", "teaser", "unresolved_question")).lower()
        if "marchand" in text or "propriétaire" in text or "radiateur" in text:
            return "landlord_marchand"
        if "romy" in text:
            return "Romy"
        if "lila" in text:
            return "Lila"
        if "marin" in text:
            return "Marin"
        if "gus" in text or "augustin" in text:
            return "Gus"
        return "friend group"

    @staticmethod
    def _serial_register(hook: dict[str, Any]) -> str:
        relationship = MissionScheduler._serial_relationship(hook).lower()
        if "landlord" in relationship or "marchand" in relationship:
            return "vous / polite formal"
        return "warm informal"

    @staticmethod
    def _serial_mission_title(*, hook: dict[str, Any], episode_index: int) -> str:
        if episode_index == 0:
            return "Reach the landlord"
        raw = (
            _compact_text(hook.get("teaser"), max_length=80)
            or _compact_text(hook.get("unresolved_question"), max_length=80)
            or _compact_text(hook.get("text"), max_length=80)
        )
        if not raw:
            return "Answer the Thread"
        cleaned = re.sub(r"^(demain|next)\s*[:·-]\s*", "", raw, flags=re.IGNORECASE).strip()
        return cleaned[:1].upper() + cleaned[1:] if cleaned else "Answer the Thread"

    def get(self, *, user: User, mission_id: UUID) -> RealWorldMission | None:
        return (
            self.db.query(RealWorldMission)
            .filter(RealWorldMission.id == mission_id, RealWorldMission.user_id == user.id)
            .first()
        )

    def _apply_target_vocabulary_credit(
        self,
        *,
        user: User,
        mission: RealWorldMission,
        attempts: list[RealWorldMissionAttempt],
        turns: list[RealWorldMissionTurn],
    ) -> dict[str, int]:
        target_ids = _dedupe_ints(mission.target_vocabulary_ids or [])
        if not target_ids:
            return {
                "seen_context": 0,
                "recognized": 0,
                "produced_correct": 0,
                "produced_incorrect": 0,
                "missed_target": 0,
                "unobserved": 0,
                "errata_created": 0,
            }

        words = self.db.query(VocabularyWord).filter(VocabularyWord.id.in_(target_ids)).all()
        by_id = {word.id: word for word in words}
        correction_payloads = [
            *[(attempt.correction_payload or {}) for attempt in attempts],
            *[(turn.correction_payload or {}) for turn in turns],
        ]
        summary = {
            "seen_context": 0,
            "recognized": 0,
            "produced_correct": 0,
            "produced_incorrect": 0,
            "missed_target": 0,
            "unobserved": 0,
            "errata_created": 0,
        }
        explicit_event_ids: set[int] = set()
        produced_word_ids: set[int] = set()
        for correction in correction_payloads:
            for event in correction.get("vocabulary_events") or []:
                if not isinstance(event, dict):
                    continue
                event_ids = _dedupe_ints([event.get("word_id")])
                if not event_ids or event_ids[0] not in by_id:
                    continue
                credit_kind = self._vocabulary_credit_kind(str(event.get("event_type") or "seen_context"))
                explicit_event_ids.add(event_ids[0])
                if credit_kind == "produced_correct":
                    produced_word_ids.add(event_ids[0])
                summary[credit_kind] = summary.get(credit_kind, 0) + 1
        if produced_word_ids:
            DailyWordSlateService(self.db).record_encounters(
                user=user, word_ids=sorted(produced_word_ids), kind="place"
            )

        credit_service = VocabularyCreditService(self.db)
        seen_results = []
        for word_id in target_ids:
            word = by_id.get(word_id)
            if not word or word_id in explicit_event_ids:
                continue
            seen_results.append(
                credit_service.apply(
                    user=user,
                    word=word,
                    event_type="seen_context",
                    source_type="mission",
                    context=mission.title,
                    source_payload={
                        "mission_id": str(mission.id),
                        "mission_type": mission.mission_type,
                        "reason": "mission_target_context",
                    },
                )
            )
        for key, value in credit_service.summarize(seen_results).items():
            summary[key] = summary.get(key, 0) + value
        return summary

    @staticmethod
    def _vocabulary_credit_kind(event_type: str) -> str:
        normalized = str(event_type or "seen_context").lower()
        if normalized in {"produced_correct", "used_correctly", "free_production_correct"}:
            return "produced_correct"
        if normalized in {"produced_incorrect", "used_incorrectly", "incorrect", "incorrect_production"}:
            return "produced_incorrect"
        if normalized in UNUSED_TARGET_EVENT_TYPES:
            return "unobserved"
        if normalized in {"missed_target", "missing_target", "avoided_target"}:
            # WP-125A: a letter has no failed-recall event; an omission recorded
            # before the policy changed is counted as what it was — unobserved.
            return "unobserved"
        if normalized in {"recognized", "translated", "recognition", "context_translation"}:
            return "recognized"
        return "seen_context"

    def complete(self, *, user: User, mission: RealWorldMission) -> RealWorldMission:
        if mission.status == "completed":
            return mission

        attempts = mission.attempts or []
        turns = [turn for turn in (mission.turns or []) if turn.role == "user"]

        def _language_errata(payload: dict[str, Any] | None) -> int:
            # The dossier prints this as "N erreurs repérées". Vocabulary nudges
            # and task notes are neither errors nor repairs on any card, so
            # counting them made the number contradict the repair slips above it.
            return sum(
                1
                for item in (payload or {}).get("errata") or []
                if isinstance(item, dict)
                and str(item.get("task_error_type") or "") != "task_compliance"
                and not MissionCorrectionService._is_vocabulary_erratum(item)
            )

        errata_count = sum(_language_errata(attempt.correction_payload) for attempt in attempts)
        errata_count += sum(_language_errata(turn.correction_payload) for turn in turns)
        srs_result = MissionSRSService(self.db).seed_phrase_bank(user=user, mission=mission)
        vocabulary_credit = self._apply_target_vocabulary_credit(
            user=user,
            mission=mission,
            attempts=attempts,
            turns=turns,
        )
        # Package V: old rows keep what they counted for; newer ones count by their ledger record.
        legacy = verdict_ledger.counting(self.db, [*attempts, *(mission.turns or [])])
        reply_pending = bool(unanswered_user_turns(mission.turns, cut=legacy))
        unchecked = bool(unchecked_messages(attempts, mission.turns, cut=legacy))
        debrief = MissionDebriefService().build(
            mission=mission,
            attempts=attempts,
            turns=turns,
            errata_count=errata_count,
            srs_result=srs_result,
            reply_pending=reply_pending,
            unchecked=unchecked,
        )
        outcome: dict[str, Any] | None = None
        if getattr(mission, "serial_thread_id", None):
            conversation_service = MissionConversationService(self.db)
            state_delta = conversation_service.resolve_outcome(mission=mission, attempts=attempts, turns=mission.turns or [])
            hook = conversation_service.resolve_hook(mission=mission, state_delta=state_delta)
            reply_text = self._serial_reply_text(
                mission=mission,
                state_delta=state_delta,
                turns=mission.turns or [],
                register_now=live_register(self.db, user, mission),
            )
            if state_delta or hook or reply_text:
                outcome = {
                    "reply_text": reply_text,
                    "state_delta": state_delta,
                    "hook": hook,
                }
        courrier_outcome = str(debrief.get("outcome") or "partial")
        mission.status = "completed"
        mission.completed_at = datetime.now(UTC)
        mission.outcome = courrier_outcome
        if not mission.correspondent_id:
            # Letters written before WP-64 shipped, and serial acts, get their
            # identity here rather than staying outside every future thread.
            mission.correspondent_id = courrier.correspondent_of(mission).get("id") or None
        # #590 / #333: a token is the reward for a letter that was answered and read.
        minted_collectibles = (
            AtelierRewardService(self.db).mint_logo_token_for_mission(mission)
            if not getattr(mission, "serial_thread_id", None) and not reply_pending and not unchecked
            else []
        )
        mission.recap_payload = {
            "attempts": len(attempts),
            "turns": len(turns),
            "errata_logged": errata_count,
            "vocabulary_credit": vocabulary_credit,
            "minted_collectibles": minted_collectibles,
            "objectives": mission.objectives or [],
            "completed_at": mission.completed_at.isoformat(),
            **debrief,
            "courrier_outcome": courrier_outcome,
            "courrier_summary_fr": courrier.summarise_letter(mission),
        }
        if outcome:
            # The legacy serial state delta. Kept under its own key for the existing
            # reader; `courrier_outcome` above is the per-letter verdict WP-65 reads.
            mission.recap_payload["outcome"] = outcome
        story_event = self._write_letter_into_story(
            user=user,
            mission=mission,
            outcome=courrier_outcome,
            attempts=attempts,
            turns=turns,
            reply_pending=reply_pending or unchecked,
        )
        if story_event:
            mission.recap_payload["story_event"] = {
                "id": story_event.get("id"),
                "summary_fr": story_event.get("summary_fr"),
                "witnesses": story_event.get("witnesses") or [],
            }
            # The mood line on the payload was stamped when the letter was written;
            # the debrief wants what the correspondent thinks now that it is answered.
            story_thread = courrier.living_story_thread(self.db, user)
            mood_after = courrier.mood_line(story_thread, mission.correspondent_id)
            if mood_after:
                mission.recap_payload["correspondent_mood_after"] = mood_after
            # The seal draws the mood as a face; the number is what it reads.
            mood_value_after = courrier.mood_value(story_thread, mission.correspondent_id)
            if mood_value_after is not None:
                mission.recap_payload["correspondent_mood_value_after"] = mood_value_after
        from app.services.pilot_events import PilotEventService

        PilotEventService(self.db).record(
            "plan_completed",
            user_id=user.id,
            entity_type="mission",
            entity_id=mission.id,
            payload={
                "attempts": len(attempts),
                "turns": len(turns),
                "errata_logged": errata_count,
                "serial": bool(getattr(mission, "serial_thread_id", None)),
            },
        )
        # O-1: l'or in shadow — the letter's first written attempt (best effort).
        from app.services import gold_ledger

        if not unchecked:
            gold_ledger.record_letter(self.db, user=user, mission=mission, attempts=attempts)
        self.db.add(mission)
        self.db.commit()
        self.db.refresh(mission)
        return mission

    def _write_letter_into_story(
        self,
        *,
        user: User,
        mission: RealWorldMission,
        outcome: str,
        attempts: list[RealWorldMissionAttempt],
        turns: list[RealWorldMissionTurn],
        reply_pending: bool = False,
    ) -> dict[str, Any] | None:
        """WP-64 — the Courrier's half of the coupling that never existed.

        The story already coloured the letter (WP-61 carried mood and trust into the
        actor's voice). Nothing went back: a rude message to Romy changed nothing
        about tomorrow. This writes the letter into the same ledger the Feuilleton
        reads — one event witnessed by the correspondent, one mood/trust step, and
        the promises the learner actually made, opened or closed.

        It runs for any learner who has a living story, with no reference to
        ``SERIAL_WORLD_ENABLED``: that flag gates the legacy serial surface, and a
        living-story thread keeps its ledger either way.

        Never fatal. A mission the learner finished must complete even if the story
        cannot be written, so a failure here is a warning and a missing event row.
        """

        try:
            learner_text = " ".join(
                text
                for text in [
                    *[str((attempt.answer_payload or {}).get("text") or "") for attempt in attempts],
                    *[turn.text or "" for turn in turns],
                ]
                # #590: what nobody answered is not a promise the story keeps.
                if text and not reply_pending
            )
            event = courrier.record_letter(
                self.db,
                user=user,
                mission=mission,
                outcome=outcome,
                learner_text=learner_text,
            )
            courrier.clear_cooling(self.db, user=user, correspondent_id=mission.correspondent_id)
            courrier.open_chain_step(self.db, user=user, mission=mission, outcome=outcome)
            return event
        except Exception as exc:  # noqa: BLE001 — a finished letter always finishes
            logger.warning("Courrier story writeback failed: {}", str(exc))
            return None

    @staticmethod
    def _serial_reply_text(
        *,
        mission: RealWorldMission,
        state_delta: dict[str, Any],
        turns: list[RealWorldMissionTurn],
        register_now: str | None = None,
    ) -> str:
        latest_assistant = [
            turn.text for turn in sorted(turns or [], key=lambda item: item.turn_index) if turn.role == "assistant" and turn.text
        ]
        if latest_assistant:
            return latest_assistant[-1]
        updates = state_delta.get("set") if isinstance(state_delta, dict) else {}
        if isinstance(updates, dict) and updates.get("heating_fixed") in {True, "pending_tomorrow"}:
            return "Bien reçu. J'envoie un plombier demain matin entre 8 h et 10 h. Bonne installation."
        if isinstance(updates, dict) and updates.get("marchand_trust") == "cold":
            return "On ne se connaît pas. Reformulez correctement, s'il vous plaît."
        if cast_correspondent(mission):
            # Pilot P0: a person of the story never closes on the help-desk line.
            return _unassessed_acknowledgement(mission, register_now=register_now)
        return "Je peux vous aider, mais il me manque un détail concret. Reformulez et dites-moi exactement ce qu'il faut faire."




def _learner_level_code(db: Session, user: Any) -> str | None:
    """The learner's CEFR level as the catalogue writes it («A1» … «C1»), or None."""

    try:
        from app.services.lexical_coverage import _cefr_estimate

        level, _source = _cefr_estimate(db, user)
    except Exception:  # noqa: BLE001 - a letter is never lost to a level read
        return None
    code = str(level or "").strip().upper()[:2]
    return code if code in {"A1", "A2", "B1", "B2", "C1", "C2"} else None

def cast_correspondent(mission: Any) -> str | None:
    """The registry id of the letter's correspondent when they are in the story's cast
    (Margaux, Gus, the landlord), ``None`` for a contact outside it (a clerk, the mairie)."""

    correspondent = courrier.correspondent_of(mission)
    raw = str(correspondent.get("id") or "")
    name = str(correspondent.get("name") or "")
    return cast_registry.resolve_id(raw) or (cast_registry.people_named(name) or [None])[0]


#: #1043: the relations (``cast_registry`` kinds) of a person of the story who is not a
#: trade: a friend, family, a neighbour, a fellow regular. Margaux (``host``, the café),
#: the landlord and a lawyer keep the words of their trade.
PERSONAL_RELATIONS = frozenset({"friend", "family", "neighbour", "regular"})


def personal_correspondent(mission: Any) -> bool:
    """#1043 (root cause #147): is the letter's writer the learner's friend or a person of
    the story who is not a trade? Then a refund, a delivery or an order is not theirs to
    bring in (Lila, whose card letter came back with «un remboursement»). A shop, a parcel
    service or a clerk (``contact_role`` «vendeuse», «service client») is not."""

    payload = getattr(mission, "prompt_payload", None) or {}
    messenger = payload.get("messenger") or {}
    if relation_register(messenger.get("contact_role")) == "tu":
        return True
    cast_id = cast_correspondent(mission)
    found = cast_registry.person(cast_id, None) if cast_id else None
    return bool(found and found.relation and found.relation.kind in PERSONAL_RELATIONS)


def live_register(db: Session | None, user: Any, mission: Any) -> str | None:
    """How the letter's correspondent addresses the learner *today*, when they are in the
    cast: «tu» or «vous» from the one resolver the scene reads (#147 / #350).

    A letter stores the register it was written in. A thread that reopens days later
    (31 Oct: a letter from before T3) kept Gus on «vous» while the scenes had moved to
    «tu». ``None`` for a contact outside the cast (a clerk, a shop): its letter decides.
    """

    cast_id = cast_correspondent(mission)
    user_id = getattr(user, "id", None) or getattr(mission, "user_id", None)
    if not cast_id or db is None or user_id is None:
        return None
    try:
        thread = courrier.active_thread(db, SimpleNamespace(id=user_id))
    except Exception:  # noqa: BLE001 - a reply never fails on a register read
        return None
    if thread is not None:
        return courrier.learner_register(thread, cast_id)
    # No thread yet: the cast's own register answers when it has one (a season row, the
    # always-«vous» landlord), as in the scene. ``known_register``, not the resolver's
    # «vous» default: with nothing known the letter's own register decides (#506).
    return known_register(None, cast_id)


def correspondent_register(mission: Any, *, register_now: str | None = None) -> str | None:
    """#747: «tu» or «vous» for everything the correspondent writes in this thread.

    The story's register for a cast member today (``register_now``) first; then the
    address form of the correspondent's own letter, which the learner has already read;
    then the form the letter was stored with («tu …» / «vous …»); only then who they are
    to the learner (a friend says «tu», #920). A letter written from a domain stores a
    description, not a form («natural French; formal only when the scenario requires
    it»): the reply's actor read that, wrote «Avez-vous une idée ?» to a colleague whose
    letter said «Tu as la commande ?», and its guard, holding the reply to no register at
    all, let it through. ``None`` only when nothing settles it."""

    payload = getattr(mission, "prompt_payload", None) or {}
    messenger = payload.get("messenger") or {}
    return (
        register_now
        or address_register(thread_opening(mission))
        or register_word(messenger.get("target_register") or messenger.get("register") or payload.get("target_register"))
        # #920 (root cause #147): who they are to the learner, when the letter stored a
        # description and no form. A friend whose letter named no form («Salut ! On se
        # retrouve à midi ?») was held to nothing, and asked «Quel endroit préférez-vous ?».
        # A form stored on purpose («vous / registre poli») keeps its rank (#257).
        or relation_register(messenger.get("contact_role"))
    )


def _unassessed_acknowledgement(mission: Any, *, register_now: str | None = None) -> str:
    """The correspondent's honest answer when nothing could assess the letter: it was
    read, and nothing is claimed about it (EXPERIENCE-REVIEW 2026-10-04)."""

    payload = getattr(mission, "prompt_payload", None) or {}
    messenger = payload.get("messenger") or {}
    register = str(messenger.get("register") or "")
    opening = str(messenger.get("opening_message") or "")
    # #350: the register the letter was written in outranks a guess from its first words
    # (a tu letter from Gus opening «Bonjour, c'est Gus» was answered «votre message»);
    # the register the story has today outranks both (#147).
    declared = correspondent_register(mission, register_now=register_now)
    tu = (
        declared == "tu"
        if declared
        else "tu" in register.split()
        or "tu /" in register
        or opening.startswith(("Salut", "Coucou"))
        or " toi" in opening
    )
    return STOCK_ACKNOWLEDGEMENT_TU if tu else STOCK_ACKNOWLEDGEMENT_VOUS


#: The line nobody wrote. It is what ``respond`` returns when no character reply could be
#: produced: the endpoint reads it as «no reply» (#397/#333). It is never stored as a turn
#: and never sent to the page: printed under the learner's message in the character's
#: name (pilot P0, 17 Nov) it read as Lila's answer to a real reply (#1025). The page says
#: «not answered yet» and offers «Ask again» instead.
STOCK_ACKNOWLEDGEMENT_TU = "Merci pour ton message, je l'ai bien lu. Je te réponds vite."
STOCK_ACKNOWLEDGEMENT_VOUS = "Merci pour votre message, je l'ai bien lu. Je vous réponds rapidement."


def is_stock_reply(text: Any) -> bool:
    """Whether ``text`` is the stock acknowledgement rather than something a character said."""

    folded = " ".join(str(text or "").split())
    return folded in {STOCK_ACKNOWLEDGEMENT_TU, STOCK_ACKNOWLEDGEMENT_VOUS}


def is_echo_reply(reply: Any, message: Any) -> bool:
    """Whether a reply only says the learner's own message back to them (#333)."""

    def folded(text: Any) -> str:
        return " ".join(str(text or "").split()).casefold().strip(" .,;:!?…«»\"'’")

    return bool(folded(reply)) and folded(reply) == folded(message)


def _stored_check(correction: Any, text: Any, *, row: Any = None, subject_type: str | None = None) -> dict[str, Any]:
    """The ``check`` field of a stored message. A row never sent for correction has none.

    With ``row`` (package V stage 3), the check says when it was checked since it was saved
    unread (``checked_since``).
    """

    if not correction:
        return {}
    check = verdicts.from_courrier(correction, text=str(text or "")).to_dict()
    if row is not None and subject_type:
        from app.services import verdict_settle

        since = verdict_settle.checked_since(object_session(row), subject_type, row.id)
        check["checked_since"] = since.isoformat() if since else None
    return {"check": check}


def erratum_key(item: dict) -> tuple[str, str]:
    return (str(item.get("learner_text") or "").casefold(), str(item.get("corrected_target") or "").casefold())


def correction_with_persistence(correction: dict, persisted: list[dict]) -> dict:
    """``correction`` with the errata rows it filed (``persistence``), as every message stores it."""

    saved = [item for item in persisted if item.get("id")]
    # `saved_count` also counts the vocabulary credit rows, which the repair card
    # never shows — printing it as "N réparations enregistrées" claimed repairs
    # that were not on screen. `repair_count` is the honest one for that line.
    repairs = [
        item
        for item in saved
        if not item.get("linked_word_id") and str(item.get("error_category") or "") != "vocabulary"
    ]
    return {
        **correction,
        "persistence": {
            "saved_count": len(saved),
            "repair_count": len(repairs),
            "error_ids": [str(item["id"]) for item in saved],
            "records": saved,
        },
    }


def recheck_message(db: Session, *, user: User, row: Any) -> list[dict]:
    """#251 / package V stage 3: ask the corrector again for a message it could not read.

    ``row`` is a learner's Courrier attempt or turn. Only an ``unassessed`` message is asked
    again (the model failed and the model-free pass found nothing); anything else is left as
    it stands. When the model fails again, the message keeps its first correction. The first
    pass already credited the words and filed the rule fixes (#333): only what the model adds
    is filed now, so one mistake is counted once. Returns the errata filed now. Commits.
    """

    previous = dict(row.correction_payload or {})
    if previous.get("verdict") != "unassessed":
        return []
    mission = row.mission
    is_turn = isinstance(row, RealWorldMissionTurn)
    text = row.text if is_turn else str((row.answer_payload or {}).get("text") or "")
    service = MissionCorrectionService(db)
    correction = service.correct_submission(user=user, mission=mission, text=text or "", mode=row.mode, near_realtime=False)
    if correction.get("verdict") == "unassessed":
        return []
    filed = {erratum_key(item) for item in previous.get("errata") or [] if isinstance(item, dict)}
    persisted = service.persist_errata(
        user=user,
        mission=mission,
        correction={**correction, "errata": [item for item in correction.get("errata") or [] if erratum_key(item) not in filed]},
        mode=row.mode,
        source_id=str(row.id),
        include_vocabulary=False,
        submission_text=text,
    )
    already = [record for record in (previous.get("persistence") or {}).get("records") or [] if isinstance(record, dict)]
    row.correction_payload = correction_with_persistence(correction, [*persisted, *already])
    if not is_turn:
        row.verdict = correction.get("verdict", "needs_revision")
        row.score_0_4 = float(correction.get("score_0_4") or 0)
    db.add(row)
    db.commit()
    db.refresh(row)
    return persisted


#: The debrief's line once a letter nobody could read has been read since.
CHECKED_SINCE_LABEL = "Vérifiée depuis : tes messages ont été relus."


def settle_finished_letter(db: Session, *, user: User, mission: Any, now: datetime | None = None) -> bool:
    """Package V stage 3: a finished letter whose last unread message was read since pays now.

    At «Terminer», a letter with a message nobody could read paid no gold and no token
    (#333). When the settlement job (or «Ask again») reads that message later, the letter is
    paid what it was due, once: the gold through the first attempt's ledger record
    (:func:`gold_ledger.record_letter`), the token by its own key. The debrief says it was
    checked since. Returns whether it paid. Does not commit.
    """

    if mission is None or getattr(mission, "status", None) != "completed" or getattr(mission, "serial_thread_id", None):
        return False
    recap = dict(mission.recap_payload or {})
    measured = dict(recap.get("measured") or {})
    if recap.get("checked_since") or not measured.get("unchecked"):
        return False  # paid at «Terminer», or already settled
    attempts = sorted(mission.attempts or [], key=lambda item: item.created_at)
    counting = verdict_ledger.counting(db, [*attempts, *(mission.turns or [])])
    if unanswered_user_turns(mission.turns, cut=counting) or unchecked_messages(attempts, mission.turns, cut=counting):
        return False
    from app.services import gold_ledger

    when = now or datetime.now(UTC)
    gold_ledger.record_letter(db, user=user, mission=mission, attempts=attempts, now=when)
    minted = AtelierRewardService(db).mint_logo_token_for_mission(mission)
    measured["unchecked"] = False
    measured["checked_since"] = when.isoformat()
    branch = dict(recap.get("branch_outcome") or {})
    if branch:
        branch["label"] = CHECKED_SINCE_LABEL
        recap["branch_outcome"] = branch
    mission.recap_payload = {
        **recap,
        "measured": measured,
        "minted_collectibles": [*(recap.get("minted_collectibles") or []), *minted],
        "checked_since": when.isoformat(),
    }
    db.add(mission)
    return True


def unchecked_messages(
    attempts: Any, turns: Any, *, cut: verdict_cutover.Cutover | verdict_ledger.Counting | None = None
) -> list[Any]:
    """Every message of this letter a failed check left unread (#333).

    Read once here, like :func:`unanswered_user_turns`: the verdict, the mood, the token
    and l'or all read this list, so they cannot disagree. One unread message is enough:
    a letter is judged as a whole, so a part nobody read can't be called kept. A row with
    no correction stored was never sent for one, and it is not a failed check.

    ``cut`` (package V): a row stored before the cut-over keeps what it counted for, so it
    is never «unchecked» here; the token and l'or of a letter begun before the deploy are
    paid as main's code paid them.
    """

    rows = [*(attempts or []), *[turn for turn in turns or [] if getattr(turn, "role", None) == "user"]]
    def read(row: Any) -> Any:
        return verdicts.from_courrier(row.correction_payload, verdict=getattr(row, "verdict", None))

    if isinstance(cut, verdict_ledger.Counting):
        # Package V stage 2: a message with a ledger record is read from its record.
        return [row for row in rows if getattr(row, "correction_payload", None) and not cut.counts(row, read=read)]
    return [
        row
        for row in rows
        if getattr(row, "correction_payload", None)
        and not (cut is not None and cut.keeps(row))
        and not read(row).counts
    ]


def unanswered_user_turns(
    turns: Any, *, cut: verdict_cutover.Cutover | verdict_ledger.Counting | None = None
) -> list[Any]:
    """Every learner message nobody answered, in thread order (#590 / #145).

    A reply nobody wrote is not stored (#397), so «answered» was a fact the thread only
    implied. It is read here, once, for each learner turn: a learner turn is answered when
    the turn that follows it is the correspondent's. The page's retry line, the retry
    endpoint, the finish guard, the token and the story writeback all read this list, so
    they cannot disagree. A gap in the middle counts as much as one at the end: the
    learner who wrote again because the reply failed did not choose to write past it.

    ``cut`` (package V): where it is given (the token and l'or), a turn stored before the
    cut-over is not counted as unanswered; main paid a letter whatever its gaps.
    """

    ordered = sorted(turns or [], key=lambda turn: int(getattr(turn, "turn_index", 0) or 0))
    return [
        turn
        for position, turn in enumerate(ordered)
        if getattr(turn, "role", None) == "user"
        and (position + 1 >= len(ordered) or getattr(ordered[position + 1], "role", None) != "assistant")
        and not (cut is not None and cut.keeps(turn))
    ]


def thread_opening(mission: Any) -> str:
    """The letter that opens a Courrier thread: what the correspondent wrote first.

    A letter is kept in the payload, not as a turn (only a ``conversation`` mission stores
    its opening as turn 1), so everything that reads "the thread so far" starts here."""

    payload = getattr(mission, "prompt_payload", None) or {}
    messenger = payload.get("messenger") or {}
    return str(messenger.get("opening_message") or payload.get("conversation_opening") or "").strip()


def thread_exchanges(mission: Any, user_text: str) -> list[dict[str, str]]:
    """The thread's turns as exchanges, before the reply being answered: what the ledger and
    the checks read. A turn the writer sent first is the letter's own, already its opening."""

    exchanges: list[dict[str, str]] = []
    for turn in sorted(getattr(mission, "turns", None) or [], key=lambda item: item.turn_index):
        text = str(turn.text or "").strip()
        if turn.role == "user":
            exchanges.append({"learner": text, "character": ""})
        elif exchanges:
            exchanges[-1]["character"] = f"{exchanges[-1]['character']} {text}".strip()
    if exchanges and not exchanges[-1]["character"] and exchanges[-1]["learner"] == str(user_text or "").strip():
        exchanges.pop()
    return exchanges


def who_they_are(db: Session | None, user: Any, mission: Any) -> dict[str, Any]:
    """#147: what the correspondent is to the learner, from the one read of a person.

    Anyone the registry does not hold is a one-letter extra: they have never met the learner,
    and nothing in their letter or reply may say they have (decision of 9 Nov)."""

    correspondent = courrier.correspondent_of(mission)
    name = str(correspondent.get("name") or "")
    cast_id = cast_registry.resolve_id(str(correspondent.get("id") or "")) or (cast_registry.people_named(name) or [None])[0]
    state: dict[str, Any] | None = None
    if cast_id and db is not None and getattr(user, "id", None) is not None:
        try:
            thread = courrier.active_thread(db, SimpleNamespace(id=user.id))
            state = dict(thread.state or {}) if thread is not None else None
        except Exception:  # noqa: BLE001 - a reply never fails on who someone is
            state = None
    found = cast_registry.person(cast_id, state)
    if found is None:
        return {"you_have_never_met_them": True}
    relation = found.relation.label("en") if found.relation else ""
    return {**({"who_they_are_to_you": relation} if relation else {}), **({} if found.met else {"you_have_never_met_them": True})}


#: Pilot P9: what a second Courrier draft is told after the first asked again what the
#: learner had just answered — in plain words, beside the finding itself.
REASK_WAY_OUT = "Do not ask again what was just asked, in any words."


def second_draft_hint(
    problems: list[str],
    *,
    tenses: list[str] | tuple[str, ...] = (),
    codes: list[str] | tuple[str, ...] = (),
) -> str:
    """Pilot P9: the first draft's refusal reasons as the second draft's rewrite hint, each
    with its plain way out — a refused tense: «aller + infinitif» or the present; a question
    asked again: do not ask it again."""

    parts = [str(problem) for problem in problems if str(problem or "").strip()]
    if way_out := tense_way_out(tenses):
        parts.append(way_out)
    if "reply_reasks_answered_question" in codes:
        parts.append(REASK_WAY_OUT)
    return " Rewrite your reply fixing exactly this: " + " ".join(parts)


class MissionConversationService:
    """Generate mission chat responses without duplicating the old audio route."""

    def __init__(self, db: Session, llm_service: LLMService | None = None) -> None:
        self.db = db
        self.llm = llm_service or _safe_llm()

    def respond(
        self,
        *,
        user: User,
        mission: RealWorldMission,
        user_text: str,
        through_turn_index: int | None = None,
    ) -> str:
        """The correspondent's reply to ``user_text``.

        ``through_turn_index`` (#590): asking again for an earlier message answers it from
        the thread as it stood then, not from what the learner wrote after it.
        """
        latest_progress = self._latest_objective_progress(mission)
        preliminary_branch = self.branch_state(mission=mission, user_text=user_text, assistant_text="")
        if not self.llm:
            return self._fallback_response(
                mission,
                branch=preliminary_branch,
                objective_progress=latest_progress,
                register_now=live_register(self.db, user, mission),
            )
        messenger = (mission.prompt_payload or {}).get("messenger") or {}
        contact_name = _compact_text(messenger.get("contact_name"), max_length=80) or "the other person in the scene"
        contact_role = _compact_text(messenger.get("contact_role"), max_length=120)
        persona_bits = [f"You ARE {contact_name}"]
        if contact_role:
            persona_bits.append(f"({contact_role})")
        persona = " ".join(persona_bits) + "."
        # The character does not know this is a lesson, so we keep only in-world
        # context out of the prompt — no target vocabulary, learner level, or
        # teaching instructions that would tempt the model into tutor mode.
        success_objectives = (mission.prompt_payload or {}).get("success_objectives") or []
        feeling = MissionScheduler.feeling_toward_learner(mission.prompt_payload)
        # #147 / #350: a cast member's register is read now, from the record the scene
        # reads, not from the letter's copy of it.
        register_now = live_register(self.db, user, mission)
        # #747: one register per character, read once: the actor is told it and the reply's
        # guard holds the reply to it.
        expected = correspondent_register(mission, register_now=register_now)
        register_phrase = (
            ("tu / registre familier" if expected == "tu" else "vous / registre poli")
            if expected
            else messenger.get("target_register") or (mission.prompt_payload or {}).get("target_register")
        )
        # #145: what was asked, what they said to it, what stands. The letter is its opening.
        record = scene_record.enabled()
        exchanges = thread_exchanges(mission, user_text) if record else []
        ledger = (
            scene_ledger.build(opening_line_fr=thread_opening(mission), history=exchanges, learner_text=user_text)
            if record
            else {}
        )
        context = json.dumps(
            {
                "scene_title": mission.title,
                "scene_brief": mission.brief,
                "your_goals_for_this_scene": success_objectives,
                "stakes_level": int(getattr(mission, "stakes_level", None) or 1),
                "scene_so_far": mission.source_snapshot,
                "register": register_phrase,
                "branch_state": preliminary_branch,
                **({"ledger": scene_ledger.for_writer(ledger), **who_they_are(self.db, user, mission)} if record else {}),
                **({"how_you_feel_about_them": feeling} if feeling else {}),
            },
            ensure_ascii=False,
        )
        history = [
            {"role": turn.role if turn.role in {"user", "assistant"} else "assistant", "content": turn.text}
            for turn in sorted(mission.turns or [], key=lambda item: item.turn_index)
            if through_turn_index is None or turn.turn_index <= through_turn_index
        ][-10:]
        # #538 (root cause #145): the letter is the first line of the thread. A letter is
        # not stored as a turn, so the actor used to answer a reply to a question it had
        # never been shown («Tu préfères la poste ou la boutique ?»).
        letter = thread_opening(mission) if record else ""
        if letter and not any(item["role"] == "assistant" and item["content"] == letter for item in history):
            history = [{"role": "assistant", "content": letter}, *history]
        messages = [
            {"role": "user", "content": f"Scene context: {context}"},
            *history,
        ]
        if not history or history[-1].get("content") != user_text:
            messages.append({"role": "user", "content": user_text})
        system = (
            "You are an actor playing ONE character inside an ongoing French story (a feuilleton). "
            f"{persona} "
            "Reply only in first person as this character, in natural French, in 1-3 short sentences, and move the scene forward: "
            "react to what the other person just said, add one concrete in-world detail, and end on a natural line or question. "
            "ABSOLUTE RULE — you are a person in a story, NEVER a language teacher. Do NOT correct, grade, praise, or comment on the "
            "other person's grammar, spelling, vocabulary, or register. Never say things like 'bonne phrase', 'utilise X au lieu de Y', "
            "or 'essaie de reformuler'. If their French is imperfect but you can understand the meaning, simply respond in character as if "
            "you understood. Only ask them to clarify when the actual MEANING (not the grammar) is genuinely unclear, and do it as a real "
            "person would ('Pardon, quel jour exactement ?'). "
            "If branch_state is needs_detail, missing_next_step, or tone_mismatch, stay in character but be confused, blocked, or socially "
            "cool, and ask for the missing thing. "
            "If how_you_feel_about_them is present, let it colour your tone — never state it outright and never let it block the goals. "
            "RESOLUTION: `your_goals_for_this_scene` lists the concrete things that must be settled for this situation to be solved. "
            "Looking at the whole conversation so far, if the other person has handled ALL of those goals, you MUST wrap up now: give "
            "one warm, satisfying closing line that confirms the outcome and the next concrete step, and end with «Bonne journée !» or a "
            "natural sign-off — do NOT ask any further questions. If one or more goals are still open, steer toward the most important "
            "missing one with a single natural question. Never drag the scene out once everything is settled. "
            "Never break character; never mention lessons, scores, levels, exercises, or vocabulary."
        )
        if record:
            system += (
                " ANSWER WHAT THEY WROTE: take up the decision, the question or the detail they gave (a pet, a key, a refusal) before "
                "anything else. Invent no order, parcel, delivery, tracking or reference number, and never ask for their home address, "
                "phone number or e-mail, unless this scene's own first message already did. "
                "THE THREAD IS YOUR MEMORY: the conversation starts with your own letter, and ledger is this thread's record. asked lists "
                "each question and whether it was answered, last_turn says what their last reply did (a yes, a no, a question, or something "
                "else), stands lists what was put to them and how they took it, established what their own words settled. Take an answer up "
                "before anything else and never ask that question again; a no stays a no; never raise a problem, an exchange or a refund "
                "that nobody mentioned. "
                "who_they_are_to_you, when present, is what you are to each other; never make it warmer than that. "
                "you_have_never_met_them, when present, means exactly that: you only know them from this thread, so never say you "
                "have met or seen them, or that you know them."
            )
        # #117: the reply is the character's own voice, so it keeps the letter's address
        # form and the learner's band (a deterministic check, then one rewrite, then the
        # register-aware acknowledgement).
        level = _learner_level_code(self.db, user)
        # The actor is told which French to write, never that its reader is a beginner.
        style = band_style_line(level)
        if style:
            system += f" {style}"
        soft_found: list[str] = []
        try:
            hint = ""

            def finish(reply: str, prompt: str) -> str:
                return self._keep_relatives_with_their_owner(
                    reply,
                    mission=mission,
                    user_text=user_text,
                    user=user,
                    register=register_phrase,
                    call=lambda extra, prompt=prompt: self.llm.generate_chat_completion(
                        messages=messages,
                        system_prompt=f"{prompt} {extra}",
                        temperature=0.7,
                        max_tokens=220,
                        model=settings.OPENAI_MISSION_FAST_MODEL,
                        **fast_reply_effort(settings.OPENAI_MISSION_FAST_MODEL),
                        request_timeout=settings.MISSION_CHAT_TIMEOUT_SECONDS,
                    ),
                )

            for attempt in range(2):
                try:
                    result = self.llm.generate_chat_completion(
                        messages=messages,
                        system_prompt=system + hint,
                        temperature=0.7,
                        max_tokens=220,
                        model=settings.OPENAI_MISSION_FAST_MODEL,
                        **fast_reply_effort(settings.OPENAI_MISSION_FAST_MODEL),
                        request_timeout=settings.MISSION_CHAT_TIMEOUT_SECONDS,
                    )
                except MODEL_CALL_FAILED as exc:
                    # Pilot P0: a timeout used to end the reply on the first call (the
                    # provider's own retries share the one deadline it spent). It takes the
                    # loop's second call instead; a second failure falls back below.
                    if attempt:
                        raise
                    logger.info("Courrier reply call failed, asking once more", error=str(exc)[:200])
                    continue
                _record_mission_llm_cost(self.db, user_id=getattr(user, "id", None), result=result, purpose="character_reply", mission_id=getattr(mission, "id", None))
                problems = voice_problems([result.content], register=expected, level=level)
                refused_tenses = above_band_tenses(result.content, level)
                if not problems and record:
                    problems = self._logistics_problems(result.content, mission=mission, user_text=user_text)
                # #145: compared with the thread's record. A veto, never an edit: a reply that
                # asks an answered question again or quotes words they never wrote is asked
                # for once more, and if the second says it too the authored line is served.
                checked = self._against_the_record(result.content, ledger, exchanges, user_text) if record and not problems else []
                if not problems and not checked:
                    if soft_found:
                        self._count_soft_findings(user, soft_found, "corrected")
                    return finish(result.content, system + hint)
                if checked:
                    soft_found = [finding.code for finding in checked]
                    problems = [ruled(finding.code, finding.hint) for finding in checked]
                logger.info(
                    "Courrier reply rejected",
                    attempt=attempt + 1,
                    codes=[finding.code for finding in checked],
                    problems=outline(problems),
                )
                hint = second_draft_hint(
                    problems,
                    tenses=refused_tenses if not checked else (),
                    codes=[finding.code for finding in checked],
                )
            if soft_found:
                self._count_soft_findings(user, soft_found, "vetoed")
            return _unassessed_acknowledgement(mission, register_now=register_now)
        except MODEL_CALL_FAILED as exc:
            logger.debug("Mission conversation fallback", error=str(exc))
            if soft_found:
                # The re-roll after a veto failed outright: the authored line, as when it
                # came back wanting. Never the vetoed reply, never the letter again.
                self._count_soft_findings(user, soft_found, "vetoed")
                return _unassessed_acknowledgement(mission, register_now=register_now)
            return self._fallback_response(
                mission, branch=preliminary_branch, objective_progress=latest_progress, register_now=register_now
            )

    @staticmethod
    def _against_the_record(reply: str, ledger: dict[str, Any], exchanges: list[dict[str, str]], user_text: str) -> list[Any]:
        """What ``reply`` says against the thread's record, each finding carrying the reply to
        serve. ``scene_findings`` is what a scene's reply is held to; this is the same read."""

        from app.services import lane_guards  # late: lane_guards imports the story engine

        return lane_guards.scene_findings(reply, {"ledger": ledger, "history": exchanges, "learner_text": user_text})

    def _count_soft_findings(self, user: Any, codes: list[str], outcome: str) -> None:
        """Code and outcome, no text: how often a check fires is visible in production."""

        if not codes or self.db is None:
            return
        from app.services.pilot_events import PilotEventService

        with best_effort(self.db, "Courrier: soft finding count"):
            for code in codes:
                PilotEventService(self.db).record(
                    "reply_guard_fired", user_id=getattr(user, "id", None), entity_type="mission",
                    payload={"code": code, "outcome": outcome, "stage": "courrier"}, cost_usd=0.0,
                )

    def _logistics_problems(self, reply: str, *, mission: RealWorldMission, user_text: str) -> list[str]:
        """#114 (root cause #145): the reply may not bring in an order, a tracking or
        reference number, or a request for the learner's address that the thread never
        held; from a friend or a person of the story, no refund, delivery or order either
        (#1043). Returned as the rewrite hint, so it rides the same retry as the voice check."""

        from app.services import lane_guards  # late: lane_guards imports the story engine

        payload = mission.prompt_payload or {}
        messenger = payload.get("messenger") or {}
        authored = [
            payload.get("conversation_opening"),
            messenger.get("opening_message"),
            messenger.get("brief"),
            getattr(mission, "brief", None),
        ]
        turns = sorted(mission.turns or [], key=lambda item: item.turn_index)
        grounded = [
            *authored,
            getattr(mission, "title", None),
            messenger.get("twist"),
            " ".join(str(cue) for cue in messenger.get("ambient_cues") or []),
            json.dumps(getattr(mission, "source_snapshot", None) or {}, ensure_ascii=False),
            user_text,
            *[turn.text for turn in turns],
        ]
        found = lane_guards.invented_logistics(
            reply, grounded=grounded, authored=authored, personal=personal_correspondent(mission)
        )
        if found:
            logger.info("Courrier reply invents logistics", problems=outline(found))
            return [ruled("invented_logistics", lane_guards.invented_logistics_hint(found))]
        return []

    def _keep_relatives_with_their_owner(
        self,
        reply: str,
        *,
        mission: RealWorldMission,
        user_text: str,
        user: User,
        call: Any,
        register: Any = None,
    ) -> str:
        """#253 (root cause #145): the thread's established facts bind the next line.

        Once the thread has said «ta grand-mère» (the character) or «ma grand-mère»
        (the learner), the character does not say «ma grand-mère» of her own: one retry
        with the reason, then the possessive is handed back to the learner."""

        from app.services import lane_guards  # late: lane_guards imports the story engine

        payload = mission.prompt_payload or {}
        turns = sorted(mission.turns or [], key=lambda item: item.turn_index)
        messenger = payload.get("messenger") or {}
        learner_texts = [user_text, *[t.text for t in turns if t.role == "user"]]
        speaker_texts = [
            str(payload.get("conversation_opening") or ""),
            str(messenger.get("opening_message") or ""),
            *[t.text for t in turns if t.role != "user"],
        ]
        learner_texts = [str(t) for t in learner_texts if t]
        speaker_texts = [str(t) for t in speaker_texts if t]
        hits = lane_guards.kin_owner_flips(reply, learner_texts=learner_texts, speaker_texts=speaker_texts)
        if hits:
            try:
                retry = call(lane_guards.kin_owner_hint(hits))
                _record_mission_llm_cost(
                    self.db, user_id=getattr(user, "id", None), result=retry,
                    purpose="character_reply", mission_id=getattr(mission, "id", None),
                )
                reply = retry.content
            except MODEL_CALL_FAILED:
                logger.debug("Mission relative-owner retry failed")
        return lane_guards.settle_kin_owner(
            reply,
            learner_texts=learner_texts,
            speaker_texts=speaker_texts,
            register=str(register or messenger.get("target_register") or payload.get("target_register") or ""),
        )

    def respond_for_atelier(
        self,
        *,
        character: dict[str, Any],
        opener: str,
        scene_context: str,
        user_text: str,
        user_id: Any = None,
    ) -> str:
        """Run an Atelier final turn through the same in-character world engine.

        Corrections remain in Atelier so they are filed quietly to its errata. This
        method owns only the fictional reply and deliberately carries no tutor voice.
        """
        name = _compact_text(character.get("name"), max_length=80) or "Ton interlocuteur"
        role = _compact_text(character.get("role"), max_length=120)
        register = _compact_text(character.get("register"), max_length=40) or "vous"

        def calm_acknowledgement() -> str:
            # Says nothing that could be wrong: no fact, no name, no number.
            if register == "tu":
                return f"{name} hoche la tête. « Je comprends. Et maintenant, qu'est-ce que tu proposes ? »"
            return f"{name} acquiesce. « Je comprends. Et maintenant, qu'est-ce que vous proposez ? »"

        if not self.llm:
            return calm_acknowledgement()

        context = json.dumps(
            {
                "character": {"name": name, "role": role, "register": register},
                "scene": _compact_text(scene_context, max_length=800),
                "opening_line": _compact_text(opener, max_length=500),
            },
            ensure_ascii=False,
        )
        system = (
            "You are an actor playing ONE character inside an ongoing French feuilleton. "
            f"You ARE {name}{f' ({role})' if role else ''}. "
            f"Use the {register} register with the learner. Reply only in first person as this "
            "character, in natural French, in 1-3 short sentences. React to the learner's meaning, "
            "add one concrete in-world detail, and move the scene forward. You are never a language "
            "teacher: never correct, grade, praise, mention grammar, or reveal that this is an exercise. "
            "If the French is imperfect but understandable, simply answer in character. "
            "Keep the learner's own person and number: if they said «il», you speak of «il», not «ils», and "
            "the other way round. Name only people the learner or the scene already named, or these: "
            f"{', '.join(sorted(cast_names()))}. Never invent a person, a place or a fact."
        )
        try:
            result = self.llm.generate_chat_completion(
                messages=[
                    {"role": "user", "content": f"Scene context: {context}"},
                    {"role": "assistant", "content": opener},
                    {"role": "user", "content": user_text},
                ],
                system_prompt=system,
                temperature=0.7,
                max_tokens=180,
                model=settings.OPENAI_MISSION_FAST_MODEL,
                **fast_reply_effort(settings.OPENAI_MISSION_FAST_MODEL),
                request_timeout=settings.MISSION_CHAT_TIMEOUT_SECONDS,
            )
            _record_mission_llm_cost(self.db, user_id=user_id, result=result, purpose="atelier_character_reply")
            reply = _compact_text(result.content, max_length=600)
            # ROOT CAUSE #145/#147: the reaction had no ledger. A reply that invents a
            # person or changes the learner's person/number is not shown: the character
            # nods instead, which is always true.
            problems = reaction_problems(reply, learner_text=user_text, grounded=(scene_context, opener, name))
            if problems:
                logger.info("Atelier reaction held back", problems=[problem.kind for problem in problems])
                return calm_acknowledgement()
            from app.services import lane_guards  # late: lane_guards imports the story engine

            if scene_record.enabled() and lane_guards.invented_logistics(reply, grounded=(scene_context, opener, user_text), authored=(opener, scene_context)):
                logger.info("Atelier reaction held back: invented logistics")
                return calm_acknowledgement()
            return reply
        except LLMProviderError as exc:
            logger.debug("Atelier serial conversation fallback", error=str(exc))
            if register == "tu":
                return f"{name} répond : « D'accord. Et toi, qu'est-ce que tu ferais ensuite ? »"
            return f"{name} répond : « D'accord. Et vous, que feriez-vous ensuite ? »"

    def _fallback_response(
        self,
        mission: RealWorldMission,
        *,
        branch: dict[str, Any] | None = None,
        objective_progress: list[dict[str, Any]] | None = None,
        register_now: str | None = None,
    ) -> str:
        # Pilot P0 (review 17 Nov, finding 7): a person of the story whose reply could not
        # be written answers with the authored acknowledgement in their own register,
        # never a help-desk line («Je peux vous aider, mais il me manque…») in «vous» to a
        # learner they tutoie. Contacts outside the cast (the mairie) keep the lines below.
        if cast_correspondent(mission):
            return _unassessed_acknowledgement(mission, register_now=register_now)
        user_turns = [turn for turn in (mission.turns or []) if turn.role == "user"]
        branch_state = (branch or {}).get("state")
        all_met = bool(objective_progress) and all(bool(item.get("met")) for item in objective_progress)
        # EXPERIENCE-REVIEW 2026-10-04: an objective nobody assessed (no corrector
        # answered) is not missing. The fallback told a flawless C1 letter «il me
        # manque encore ceci : Écrire un message qu'on pourrait vraiment envoyer».
        assessed = [item for item in objective_progress or [] if item.get("assessed", True)]
        if user_turns and objective_progress and not assessed and branch_state not in {"tone_mismatch"}:
            return _unassessed_acknowledgement(mission)
        if user_turns:
            if branch_state == "tone_mismatch":
                return "On ne se connaît pas encore. Reformulez plus poliment, s'il vous plaît, et je pourrai vous aider."
            # The correspondent asks for what the letter is *about*; a word or a rule
            # to place («Placer « évidemment »») is the Courrier's note, not a reply.
            asked = [
                item for item in assessed
                if not str(item.get("id") or "").startswith(("vocabulary_", "concept_"))
            ]
            if objective_progress and not asked:
                return _unassessed_acknowledgement(mission) if not all_met else (
                    "C'est clair, merci. Je m'en occupe et je vous confirme la suite dès que possible."
                )
            if asked and not all(bool(item.get("met")) for item in asked):
                missing = next((item for item in asked if not item.get("met")), {})
                label = _compact_text(missing.get("label"), max_length=120) or "un détail important"
                return f"Je comprends l'idée, mais il me manque encore ceci : {label}. Ajoutez ce point et je pourrai avancer."
            if branch_state in {"needs_detail", "missing_next_step"}:
                return "Je peux vous aider, mais il me manque un détail concret. Quel est le problème exact et que souhaitez-vous que je fasse ?"
            if all_met or (asked and all(bool(item.get("met")) for item in asked)) or branch_state == "understood":
                if "heating" in f"{mission.title} {mission.brief} {(mission.prompt_payload or {}).get('messenger', {})}".lower():
                    return "Bien reçu. J'envoie quelqu'un demain matin entre 8 h et 10 h. Bonne installation."
                return "C'est clair, merci. Je m'en occupe et je vous confirme la suite dès que possible."
            if mission.mission_type == "travel_work":
                return "Très bien. Pour vous aider, j'ai besoin d'un détail: à quelle heure devez-vous repartir ?"
            if mission.mission_type == "news_summary":
                return "D'accord. Et selon toi, quelle conséquence concrète cette information peut avoir cette semaine ?"
            if mission.mission_type == "explain_plan":
                return "Je comprends. Quelle partie de ton plan pourrait changer si la situation devient plus compliquée ?"
            if mission.mission_type == "conversation":
                return "D'accord, je note la contrainte. Quelle solution préférez-vous maintenant ?"
            return "D'accord. Ajoute un détail pratique, puis dis-moi ce que tu veux demander à l'autre personne."
        opening = (mission.prompt_payload or {}).get("conversation_opening")
        if opening:
            return str(opening)
        return "D'accord. Donne-moi un détail de plus, et on continue la situation."

    def _latest_objective_progress(self, mission: RealWorldMission) -> list[dict[str, Any]]:
        candidates: list[tuple[datetime | None, dict[str, Any]]] = []
        for attempt in mission.attempts or []:
            payload = attempt.correction_payload or {}
            if payload.get("objective_progress"):
                candidates.append((attempt.created_at, payload))
        for turn in mission.turns or []:
            if turn.role != "user":
                continue
            payload = turn.correction_payload or {}
            if payload.get("objective_progress"):
                candidates.append((turn.created_at, payload))
        if not candidates:
            return []
        payload = sorted(candidates, key=lambda item: item[0] or datetime.min.replace(tzinfo=UTC))[-1][1]
        return [item for item in payload.get("objective_progress") or [] if isinstance(item, dict)]

    def _latest_score(self, *, attempts: list[RealWorldMissionAttempt], turns: list[RealWorldMissionTurn]) -> float:
        candidates: list[tuple[datetime | None, float]] = []
        for attempt in attempts:
            candidates.append((attempt.created_at, float(attempt.score_0_4 or 0)))
        for turn in turns:
            if turn.role == "user":
                payload = turn.correction_payload or {}
                candidates.append((turn.created_at, float(payload.get("score_0_4") or 0)))
        if not candidates:
            return 0.0
        return sorted(candidates, key=lambda item: item[0] or datetime.min.replace(tzinfo=UTC))[-1][1]

    def resolve_outcome(
        self,
        *,
        mission: RealWorldMission,
        attempts: list[RealWorldMissionAttempt],
        turns: list[RealWorldMissionTurn],
    ) -> dict[str, Any]:
        """What this letter changed in the world, from the corrector's own flags.

        WP-64 replaced a stub. What stood here was written for episode 1 of the
        authored Paris pilot and never generalised: two hard-coded keys —
        ``heating_fixed`` and ``marchand_trust`` — set by matching the words
        "radiateur" / "chauffage" / "propriétaire" against the mission text. Every
        other story in the product fell through to ``mission.last_outcome``, a key
        nothing read, and success itself was decided by a keyword heuristic over the
        learner's message ("does it contain a question mark?").

        Now the outcome is ``kept | partial | missed``, taken from the per-objective
        ``met`` flags the corrector already returns. ``branch_state`` survives one
        rung lower, as a conversational nudge inside the delta — it is a decent read
        on *why* a message did not land (no detail, no next step, wrong register) and
        a poor one on whether the situation was settled.

        The radiator keys are still written when the story genuinely tracks them, so
        an existing pilot thread keeps working; they are simply no longer the shape
        of every mission's outcome.
        """

        if not getattr(mission, "serial_thread_id", None):
            return {}
        thread = self.db.get(SerialThread, mission.serial_thread_id)
        if not thread:
            return {}
        progress = self._latest_objective_progress(mission)
        legacy = verdict_ledger.counting(self.db, [*(attempts or []), *(turns or [])])
        outcome = courrier.outcome_from_objectives(
            objectives=mission.objectives or [],
            progress_by_id={str(item.get("id")): item for item in progress if item.get("id")},
            had_submission=bool(attempts or turns),
            reply_pending=bool(unanswered_user_turns(turns, cut=legacy))
            or bool(unchecked_messages(attempts, turns, cut=legacy)),
        )
        success = outcome == "kept"
        score = self._latest_score(attempts=attempts, turns=turns)
        latest_user_text = self._latest_user_text(attempts=attempts, turns=turns)
        latest_assistant_text = self._latest_assistant_text(turns=turns)
        branch = self.branch_state(mission=mission, user_text=latest_user_text, assistant_text=latest_assistant_text)
        tone_failed = branch.get("state") == "tone_mismatch"
        known_state = thread.state or {}
        topic_text = f"{mission.title} {mission.brief} {mission.prompt_payload}".lower()
        is_episode_one = (mission.prompt_payload or {}).get("serial_reference") == "episode-01-beat-a"
        updates: dict[str, Any] = {"mission.last_outcome": outcome, "user.last_mission_success": success}
        tracks_heating = "heating_fixed" in known_state or any(
            token in topic_text for token in ("heating", "radiateur", "chauffage")
        )
        if is_episode_one or tracks_heating:
            updates["heating_fixed"] = "pending_tomorrow" if success else False
            if is_episode_one or "marchand_trust" in known_state or "landlord" in topic_text or "propriétaire" in topic_text:
                updates["marchand_trust"] = "ok" if success else ("cold" if tone_failed else "neutral")
        reason = {
            "kept": "Every required objective was handled; the situation is settled.",
            "partial": "Part of the situation was handled; one required objective is still open.",
            "missed": "None of the required objectives was handled yet.",
        }.get(outcome, "The situation is not settled yet.")
        return {
            "set": updates,
            "outcome": outcome,
            "reason": reason,
            # A nudge, not a verdict: what the message was missing, in the world's words.
            "nudge": {"state": branch.get("state"), "pressure": branch.get("pressure")},
            "source": {"type": "mission", "id": str(mission.id), "score_0_4": score},
        }

    def resolve_hook(self, *, mission: RealWorldMission, state_delta: dict[str, Any]) -> dict[str, Any]:
        if not getattr(mission, "serial_thread_id", None) or not state_delta:
            return {}
        if self.llm:
            payload = {
                "mission": serialize_mission(mission, include_children=False),
                "state_delta": state_delta,
                "instructions": "Write a 1-2 sentence unresolved hook for the next Feuilleton beat.",
            }
            try:
                result = self.llm.generate_chat_completion(
                    messages=[{"role": "user", "content": json.dumps(payload, ensure_ascii=False)}],
                    system_prompt=(
                        "Return JSON with text, unresolved_question, next_beat_kind='feuilleton', and teaser. "
                        "The hook must be in-fiction, concrete, and unresolved."
                    ),
                    temperature=0.65,
                    max_tokens=260,
                    model=settings.OPENAI_MISSION_FAST_MODEL,
                    **fast_reply_effort(settings.OPENAI_MISSION_FAST_MODEL),
                    request_timeout=settings.MISSION_CHAT_TIMEOUT_SECONDS,
                )
                _record_mission_llm_cost(
                    self.db,
                    user_id=getattr(mission, "user_id", None),
                    result=result,
                    purpose="story_hook",
                    mission_id=getattr(mission, "id", None),
                )
                parsed = json.loads(result.content)
                if isinstance(parsed, dict) and parsed.get("text") and parsed.get("unresolved_question"):
                    return {
                        "text": str(parsed.get("text") or ""),
                        "unresolved_question": str(parsed.get("unresolved_question") or ""),
                        "next_beat_kind": "feuilleton",
                        "teaser": str(parsed.get("teaser") or ""),
                    }
            except MODEL_CALL_FAILED as exc:
                logger.debug("Mission hook fallback", error=str(exc))
        updates = state_delta.get("set") if isinstance(state_delta, dict) else {}
        if isinstance(updates, dict) and updates.get("heating_fixed") in {True, "pending_tomorrow"}:
            return {
                "text": "Tu raccroches. L'appartement est glacé, le silence total. Six étages plus bas, il y a de la lumière, du bruit, des rires — un café, encore ouvert.",
                "unresolved_question": "Who's down there, and what happens if you go in?",
                "next_beat_kind": "feuilleton",
                "teaser": "Tu n'as pas envie de rester seul ce soir.",
            }
        return {
            "text": "Tu relis le message. Rien n'est réglé encore, et dehors Paris continue comme si ta première nuit n'avait pas besoin d'aide.",
            "unresolved_question": "Who will help now, and what does this mistake change?",
            "next_beat_kind": "feuilleton",
            "teaser": "Il faut sortir de l'appartement.",
        }

    def turn_outcome(
        self,
        *,
        mission: RealWorldMission,
        user_text: str,
        assistant_text: str,
    ) -> dict[str, Any]:
        """Per-turn, in-fiction outcome the act screen can show before completion.

        Always returns the character reply + branch state. For serial missions it
        also reports whether the learner can advance, and (only when ready) the
        forward hook — so the costly hook generation is not paid on every turn.
        """
        reply_text = _compact_text(assistant_text, max_length=600)
        branch = self.branch_state(mission=mission, user_text=user_text, assistant_text=assistant_text)
        outcome: dict[str, Any] = {"reply_text": reply_text, "branch": branch}
        if not getattr(mission, "serial_thread_id", None):
            return outcome
        progress = self._latest_objective_progress(mission)
        # WP-64: the corrector's flags decide whether the story may move on. The old
        # gate also demanded `branch_state == "understood"`, which is a keyword read
        # on the learner's punctuation — a message that settled every objective but
        # ended on a statement rather than a question could not advance the story.
        letter_outcome = courrier.outcome_from_objectives(
            objectives=mission.objectives or [],
            progress_by_id={str(item.get("id")): item for item in progress if item.get("id")},
            had_submission=bool(progress),
        )
        ready = bool(progress) and letter_outcome == "kept"
        outcome["ready_to_advance"] = ready
        outcome["letter_outcome"] = letter_outcome
        if ready:
            state_delta = self.resolve_outcome(
                mission=mission,
                attempts=mission.attempts or [],
                turns=mission.turns or [],
            )
            hook = self.resolve_hook(mission=mission, state_delta=state_delta)
            if state_delta:
                outcome["state_delta"] = state_delta
            if hook:
                outcome["hook"] = hook
        return outcome

    @staticmethod
    def _latest_user_text(
        *,
        attempts: list[RealWorldMissionAttempt],
        turns: list[RealWorldMissionTurn],
    ) -> str:
        candidates: list[tuple[datetime | None, str]] = []
        for attempt in attempts:
            candidates.append((attempt.created_at, str((attempt.answer_payload or {}).get("text") or "")))
        for turn in turns:
            if turn.role == "user":
                candidates.append((turn.created_at, turn.text))
        if not candidates:
            return ""
        return sorted(candidates, key=lambda item: item[0] or datetime.min.replace(tzinfo=UTC))[-1][1]

    @staticmethod
    def _latest_assistant_text(*, turns: list[RealWorldMissionTurn]) -> str:
        assistant_turns = [turn for turn in turns if turn.role == "assistant"]
        if not assistant_turns:
            return ""
        return sorted(assistant_turns, key=lambda item: item.created_at or datetime.min.replace(tzinfo=UTC))[-1].text

    def branch_state(self, *, mission: RealWorldMission, user_text: str, assistant_text: str) -> dict[str, Any]:
        text = _compact_text(user_text, max_length=500)
        words = re.findall(r"\S+", text)
        has_question = "?" in text or any(token in text.lower() for token in ("est-ce", "pouvez", "peux", "pourriez"))
        has_detail = len(words) >= 10 or any(char.isdigit() for char in text)
        messenger = (mission.prompt_payload or {}).get("messenger") or {}
        # The resolved register of this correspondent (``tu / …`` or ``vous / …``, from
        # ``app.services.address``) outranks a guess from the prose of ``realism_rules``.
        # #147: a cast member's register is today's (``live_register``), not the letter's copy.
        register_now = live_register(getattr(self, "db", None), None, mission)
        declared_register = str(
            register_now
            or messenger.get("target_register")
            or (mission.prompt_payload or {}).get("target_register")
            or ""
        ).strip().lower()
        expected_register = (
            declared_register
            if declared_register.startswith(("tu", "vous"))
            else " ".join(messenger.get("realism_rules") or []).lower()
        )
        stakes_level = int(getattr(mission, "stakes_level", None) or (mission.prompt_payload or {}).get("stakes_level") or 1)
        formal_markers = _has_word(text, ("vous", "pourriez", "serait-il", "merci par avance"))
        informal_markers = _has_word(text, ("tu", "coucou", "bisous"))
        tone_ok = True
        expected_kind = register_kind(expected_register)
        if expected_kind == "formal" and informal_markers and not formal_markers:
            tone_ok = False
        if expected_kind == "informal" and formal_markers and not informal_markers:
            tone_ok = False
        if not has_detail:
            state = "needs_detail"
            label = "The other person needs one concrete detail."
            pressure = "Add time, place, number, reason, or constraint."
        elif not has_question:
            state = "missing_next_step"
            label = "The message explains, but does not invite the next move."
            pressure = "Ask for confirmation, permission, or a specific action."
        elif not tone_ok:
            state = "tone_mismatch"
            label = "The register does not quite fit the relationship."
            pressure = "Adjust tu/vous and warmth before using it."
        else:
            state = "understood"
            label = "They can respond without guessing."
            pressure = "Now keep the thread moving naturally."
        return {
            "state": state,
            "label": label,
            "pressure": pressure,
            "has_detail": has_detail,
            "has_question": has_question,
            "tone_ok": tone_ok,
            "stakes_level": stakes_level,
            "tone_critical": stakes_level >= 3,
            "assistant_continuation": _compact_text(assistant_text, max_length=240),
        }


# ===========================================================================
# WP-34 — a Courrier task derived from a document the learner brought in
#
# Additive. Nothing above this line is touched, and in particular
# `MissionCorrectionService` is not: an artefact mission is corrected by the
# same `correct_submission`, through the same `POST /missions/{id}/submit`, with
# the same six gates fixed on 2026-09-05. The whole point of building a real
# `RealWorldMission` row here — rather than a parallel grader in `intake.py` —
# is that "graded exactly like an existing Courrier mission" should be true by
# construction and not by resemblance.
#
# The mission is built **deterministically**. `MissionGenerator.build_payload`
# would call the scenario model a second time, and WP-34 buys one model call per
# artefact: the intake read already returned the scenario, so this function only
# has to shape it.
# ===========================================================================

#: An artefact mission's cadence. Deliberately not "ad_hoc": `today()` promotes
#: an available ad-hoc mission to `active_mission`, and a document the learner
#: brought in must not silently displace the Courrier's own weekly mission.
ARTEFACT_CADENCE = "artefact"
ARTEFACT_MISSION_VERSION = "real-world-mission-artefact-v1"

#: How many of the artefact's own words are printed in the « À placer » ribbon.
#: Only printed words may ever cost the learner anything (the 2026-09-05 fix in
#: `_shown_vocabulary_items`), so this bound is also the penalty bound.
ARTEFACT_TARGET_WORDS = 3

#: An artefact task's title and default instruction are the app's own words to
#: the learner, so they follow the one-language rule: served as ``{fr, en, de}``
#: (``*_by_language`` on the prompt payload) beside the French the corrector and
#: the stored payload keep reading.
_ARTEFACT_TASK_TITLES: dict[str, dict[str, str]] = {
    "reply": {
        "fr": "Répondre au document",
        "en": "Reply to the document",
        "de": "Auf das Dokument antworten",
    },
    "decide": {
        "fr": "Choisir dans le document",
        "en": "Choose from the document",
        "de": "Im Dokument auswählen",
    },
    "ask": {
        "fr": "Poser la question qui manque",
        "en": "Ask the missing question",
        "de": "Die fehlende Frage stellen",
    },
}
_ARTEFACT_TASK_TITLES_FR: dict[str, str] = {k: v["fr"] for k, v in _ARTEFACT_TASK_TITLES.items()}

_ARTEFACT_TASK_INSTRUCTIONS: dict[str, dict[str, str]] = {
    "reply": {
        "fr": "Écris ta réponse en français.",
        "en": "Write your reply in French.",
        "de": "Schreib deine Antwort auf Französisch.",
    },
    "decide": {
        "fr": "Écris ton choix en français, et dis pourquoi en une phrase.",
        "en": "Write your choice in French, and say why in one sentence.",
        "de": "Schreib deine Wahl auf Französisch und sag in einem Satz, warum.",
    },
    "ask": {
        "fr": "Écris ta question en français.",
        "en": "Write your question in French.",
        "de": "Schreib deine Frage auf Französisch.",
    },
}
_ARTEFACT_TASK_INSTRUCTIONS_FR: dict[str, str] = {
    k: v["fr"] for k, v in _ARTEFACT_TASK_INSTRUCTIONS.items()
}

_ARTEFACT_SUCCESS_FALLBACK: dict[str, str] = {
    "fr": "L'autre personne sait ce qu'il faut faire après.",
    "en": "Your correspondent knows what to do next.",
    "de": "Dein Gegenüber weiß, was als Nächstes zu tun ist.",
}


def _artefact_table(value: Any, *, french: str, max_length: int) -> dict[str, str]:
    """A stored ``{fr, en, de}`` table whose French still matches ``french``;
    otherwise the labelled French-only fallback."""

    if isinstance(value, dict):
        table = {
            key: _compact_text(text, max_length=max_length)
            for key, text in value.items()
            if key in ("fr", "en", "de") and isinstance(text, str) and text.strip()
        }
        if table.get("fr") == french:
            return table
    return {"fr": french} if french else {}


def artefact_mission_payload(
    db: Session,
    *,
    user: User,
    artefact_payload: dict[str, Any],
    task: dict[str, Any],
    source_text: str,
    target_word_ids: list[int] | None = None,
) -> dict[str, Any]:
    """The `RealWorldMission` column payload for one brought-in document.

    Same shape `MissionGenerator.build_payload` returns, so every reader —
    `serialize_mission`, the correction service, the debrief, the Courrier page —
    sees an ordinary mission. What it is *not* is a generated scenario: the
    contact is the document's real counterpart and the brief quotes the
    document, because the learner already knows what it says.
    """

    kind = str(task.get("kind") or "reply")
    if kind not in ("reply", "decide", "ask"):
        kind = "reply"
    register = "vous" if str(task.get("register") or "vous") == "vous" else "tu"
    counterpart = _compact_text(task.get("counterpart_fr"), max_length=80) or "ton correspondant"
    instruction = _compact_text(task.get("instruction_fr"), max_length=280)
    type_label = _compact_text(artefact_payload.get("type_label_fr"), max_length=40) or "Un document"
    title_fr = _compact_text(artefact_payload.get("title_fr"), max_length=120) or type_label
    summary = _compact_text(artefact_payload.get("summary_fr"), max_length=400)

    vocabulary: list[dict[str, Any]] = []
    allowed = set(_dedupe_ints(target_word_ids or []))
    for item in (artefact_payload.get("glossed_words") or [])[:ARTEFACT_TARGET_WORDS]:
        if not isinstance(item, dict):
            continue
        word_id = item.get("word_id")
        try:
            word_id = int(word_id)
        except (TypeError, ValueError):
            continue
        if allowed and word_id not in allowed:
            continue
        word = _compact_text(item.get("lemma") or item.get("word"), max_length=80)
        if not word:
            continue
        vocabulary.append(
            {
                "word_id": word_id,
                "word": word,
                "translation": _compact_text(item.get("gloss"), max_length=90),
                "bucket": "learner_artefact",
                "scheduler": "artefact",
                "priority_score": 1.0,
                "part_of_speech": None,
                "topic_tags": ["learner_artefact"],
                "example_sentence": _compact_text(item.get("example_fr"), max_length=200),
                "example_translation": None,
            }
        )

    brief = " ".join(
        part
        for part in (
            f"{type_label} que tu as apporté : « {title_fr} ».",
            summary,
            instruction,
        )
        if part
    )

    # The instruction to the learner doubles as the opening line of the thread.
    # It is chrome, not a letter: the corrector keeps the French
    # `opening_message`; the page says `opening_message_by_language`.
    if instruction:
        instruction_by_language = _artefact_table(
            task.get("instruction_by_language"), french=instruction, max_length=280
        )
    else:
        instruction_by_language = dict(_ARTEFACT_TASK_INSTRUCTIONS[kind])
    success_fr = _compact_text(task.get("success_fr"), max_length=160)
    if success_fr:
        success_by_language = _artefact_table(
            task.get("success_by_language"), french=success_fr, max_length=160
        )
    else:
        success_by_language = dict(_ARTEFACT_SUCCESS_FALLBACK)

    messenger = {
        "contact_name": counterpart,
        "contact_role": type_label.lower(),
        "contact_initials": "".join(word[:1].upper() for word in counterpart.split()[:2]) or "DO",
        "channel": "artefact",
        "channel_label": "Ton document",
        "tone": "calm_specific",
        "register": register,
        "target_register": "vous / registre poli" if register == "vous" else "tu / registre familier",
        "scene_anchor": f"{type_label} sous les yeux",
        # The learner already read the document on the artefact card above; the
        # opening line names the ask rather than replaying the whole text.
        "opening_message": instruction or _ARTEFACT_TASK_INSTRUCTIONS_FR[kind],
        "opening_message_by_language": instruction_by_language,
        "opening_is_chrome": True,
        "brief": brief,
        "success_signal": success_fr or _ARTEFACT_SUCCESS_FALLBACK["fr"],
        # Read by `success_signal_i18n` → `slim_payload.ask_by_language`.
        "success_signal_i18n": success_by_language,
        "twist": "",
        "ambient_cues": [type_label.lower(), f"registre : {register}"],
        "quick_replies": [],
        "inbox_context": summary,
    }

    objectives: list[dict[str, Any]] = [
        {
            "id": "real_world_task",
            "label": _ARTEFACT_TASK_TITLES_FR[kind],
            "label_by_language": dict(_ARTEFACT_TASK_TITLES[kind]),
            "target_count": 1,
            "kind": "communication",
            "required": True,
            "stakes_level": 1,
        }
    ]
    for item in vocabulary:
        objectives.append(
            {
                "id": f"vocabulary_{item['word_id']}",
                "label": f"Placer « {item['word']} » naturellement",
                "target_count": 1,
                "kind": "vocabulary",
                "word_id": item["word_id"],
                "translation": item.get("translation"),
                "bucket": item.get("bucket"),
                "required": False,
            }
        )

    generator = MissionGenerator(db)
    prompt_payload = {
        "version": ARTEFACT_MISSION_VERSION,
        "mission_type": "message",
        "cadence": ARTEFACT_CADENCE,
        "stakes_level": 1,
        "experience": "reality_messenger",
        "custom_context": {
            "scenario": brief,
            "desired_outcome": messenger["success_signal"],
            "relationship": counterpart,
            "register": register,
        },
        "mission_format": "chat_message",
        "artefact_task_kind": kind,
        "variety": {
            "domain": "learner_artefact",
            "domain_label": type_label,
            "contact": counterpart,
            "channel": "artefact",
            "channel_label": "Ton document",
            "tone": "calm_specific",
            "twist": "",
            "fuel_source": "learner_artefact",
            "active_category": None,
            "recently_avoided": [],
        },
        "messenger": messenger,
        "success_objectives": success_objectives_for(
            "learner_artefact", success_signal=messenger["success_signal"]
        ),
        "conversation_opening": messenger["opening_message"],
        "conversation_title": generator._conversation_title("message"),
        "conversation_instruction": generator._conversation_instruction("message"),
        "writing_title": _ARTEFACT_TASK_TITLES_FR[kind],
        "writing_instruction": instruction or _ARTEFACT_TASK_INSTRUCTIONS_FR[kind],
        "title_by_language": dict(_ARTEFACT_TASK_TITLES[kind]),
        "writing_title_by_language": dict(_ARTEFACT_TASK_TITLES[kind]),
        "writing_instruction_by_language": instruction_by_language,
        "writing_placeholder": generator._placeholder("message"),
        "min_words": max(
            generator._min_words(mission_type="message", stakes_level=1),
            int(cefr_generation_profile(user.proficiency_level).get("min_words") or 0),
        ),
        "max_words": generator._max_words(stakes_level=1),
        "target_register": messenger["target_register"],
        "show_source_context": False,
        "source_context_card": None,
        "branching": {
            "enabled": True,
            "signals": ["understood", "needs_detail", "too_vague", "tone_mismatch"],
            "stakes_level": 1,
            "tone_failures_matter": False,
        },
        "target_vocabulary": vocabulary,
        "slim_payload": generator._slim_payload(
            user=user,
            brief=brief,
            messenger=messenger,
            mission_type="message",
            vocabulary=vocabulary,
        ),
    }

    return {
        "title": _ARTEFACT_TASK_TITLES_FR[kind],
        "brief": brief,
        "selected_concept_ids": [],
        "target_errata_ids": [],
        "target_vocabulary_ids": _dedupe_ints([item["word_id"] for item in vocabulary]),
        # The document's own text is kept on the mission because the corrector
        # and the debrief both read `source_snapshot`, and because a reply is
        # graded against what it answers. It is the learner's own document and it
        # goes no further: deleting the artefact deletes this row with it.
        "source_snapshot": {
            "source": "learner_artefact",
            "artefact_type": artefact_payload.get("type"),
            "artefact_title_fr": title_fr,
            "artefact_summary_fr": summary,
            "artefact_text": _compact_text(source_text, max_length=2000),
            "key_facts": artefact_payload.get("key_facts") or [],
        },
        "objectives": objectives,
        "prompt_payload": prompt_payload,
        "stakes_level": 1,
    }


def create_artefact_mission(
    db: Session,
    *,
    user: User,
    artefact_payload: dict[str, Any],
    task: dict[str, Any],
    source_text: str,
    target_word_ids: list[int] | None = None,
) -> RealWorldMission:
    """Persist the derived task as an ordinary Courrier mission.

    No commit here: the caller owns the transaction, so an artefact and its
    mission are written together or not at all. A half-written pair would be a
    document with no task, or a task quoting a document the learner cannot see.
    """

    payload = artefact_mission_payload(
        db,
        user=user,
        artefact_payload=artefact_payload,
        task=task,
        source_text=source_text,
        target_word_ids=target_word_ids,
    )
    mission = RealWorldMission(
        user_id=user.id,
        status="available",
        cadence=ARTEFACT_CADENCE,
        mission_type="message",
        iso_year=None,
        iso_week=None,
        **payload,
    )
    db.add(mission)
    db.flush([mission])
    return mission


def _courrier_fields(mission: RealWorldMission) -> dict[str, Any]:
    """The WP-64 surface WP-65 renders: who, which letter, by when, how it went.

    ``outcome`` lives inside the ``courrier`` block rather than at the top level,
    where the key is already taken by the legacy serial state delta and typed as an
    object. Everything else is also mirrored flat, because a card reads
    ``mission.chain`` more naturally than ``mission.courrier.chain``.
    """

    prompt = mission.prompt_payload or {}
    recap = mission.recap_payload or {}
    correspondence = prompt.get("correspondence") if isinstance(prompt.get("correspondence"), dict) else {}
    identity = courrier.correspondent_of(mission)
    correspondent = (
        {
            "id": getattr(mission, "correspondent_id", None) or identity.get("id"),
            "name": identity.get("name"),
            "role": identity.get("role"),
            "initials": identity.get("initials"),
            # WP-61's feeling, as one French line. None when the story has no
            # opinion yet — an absent line is honest; a neutral one is filler.
            "mood_line": correspondence.get("mood_line"),
            # The same feeling as a number (−2..+2), so the client can say it
            # in the learner's chrome language and draw it as a face.
            "mood": correspondence.get("mood"),
        }
        if (getattr(mission, "correspondent_id", None) or identity.get("id"))
        else None
    )
    chain = (
        {
            "id": mission.chain_id,
            "index": int(mission.chain_index or 1),
            "total": int(mission.chain_total or 1),
        }
        if getattr(mission, "chain_id", None)
        else None
    )
    expires_at = mission.expires_at.isoformat() if getattr(mission, "expires_at", None) else None
    history = list(correspondence.get("thread_history") or [])
    letter_outcome = str(recap.get("courrier_outcome") or getattr(mission, "outcome", None) or "") or None
    fields: dict[str, Any] = {
        "correspondent": correspondent,
        "chain": chain,
        "expires_at": expires_at,
        "thread_history": history,
        "courrier": {
            "correspondent": correspondent,
            "chain": chain,
            "expires_at": expires_at,
            "thread_history": history,
            "outcome": letter_outcome,
            "origin": correspondence.get("origin") or "courrier",
        },
    }
    return fields


def _mission_chrome_language(mission: RealWorldMission) -> str:
    """The one-language rule for this letter's reader (French when unknown)."""
    from app.services.chrome_language import user_chrome_language

    try:
        return user_chrome_language(getattr(mission, "user", None))
    except Exception:  # a detached row cannot lazy-load its user
        return "fr"


def learner_zone(mission: RealWorldMission | None) -> str | None:
    """The IANA zone of the mission's learner, or ``None`` when the user is not at hand.

    One clock for every message in the Courrier: the account's zone (the one the
    streak day and the gold day already use), not the device's.
    """
    from app.services.streak import user_timezone

    try:
        user = mission.user if mission is not None else None
    except Exception:  # a detached row: no user to ask, so the page keeps its fallback
        return None
    return user_timezone(user) if user is not None else None


def stamp_fields(value: datetime | None, zone: str | None) -> dict[str, Any]:
    """The wire form of one stored time: the UTC instant, and the learner's wall clock."""
    return {"created_at": utc_iso(value), "local_time": local_clock(value, zone)}


def serialize_mission(mission: RealWorldMission | None, *, include_children: bool = True) -> dict[str, Any] | None:
    if not mission:
        return None
    from app.services.recommendation_reasons import recommendation_reason

    zone = learner_zone(mission)
    payload = {
        "id": str(mission.id),
        "status": mission.status,
        "cadence": mission.cadence,
        "mission_type": mission.mission_type,
        "mission_format": (mission.prompt_payload or {}).get("mission_format")
        or (mission.prompt_payload or {}).get("serial_mission_format")
        or "chat_message",
        "stakes_level": int(getattr(mission, "stakes_level", None) or 1),
        "atelier_session_id": str(mission.atelier_session_id) if mission.atelier_session_id else None,
        "serial_thread_id": str(mission.serial_thread_id) if getattr(mission, "serial_thread_id", None) else None,
        "episode_index": mission.episode_index,
        "iso_year": mission.iso_year,
        "iso_week": mission.iso_week,
        "title": mission.title,
        "brief": mission.brief,
        "selected_concept_ids": mission.selected_concept_ids or [],
        "target_errata_ids": mission.target_errata_ids or [],
        "target_vocabulary_ids": mission.target_vocabulary_ids or [],
        "target_vocabulary": (mission.prompt_payload or {}).get("target_vocabulary") or [],
        "source_snapshot": mission.source_snapshot or {},
        "objectives": mission.objectives or [],
        "prompt_payload": mission.prompt_payload or {},
        "recap": mission.recap_payload or {},
        "recommendation_reason": recommendation_reason(
            "mission",
            language=_mission_chrome_language(mission),
            serial_thread_id=str(mission.serial_thread_id) if getattr(mission, "serial_thread_id", None) else None,
            target_errata_count=len(mission.target_errata_ids or []),
            target_vocabulary_count=len(mission.target_vocabulary_ids or []),
            concept_ids=mission.selected_concept_ids or [],
        ),
        "created_at": utc_iso(mission.created_at),
        "started_at": utc_iso(mission.started_at),
        "completed_at": utc_iso(mission.completed_at),
    }
    outcome = (mission.recap_payload or {}).get("outcome") if mission.recap_payload else None
    if getattr(mission, "serial_thread_id", None) and isinstance(outcome, dict):
        payload["outcome"] = outcome
    payload.update(_courrier_fields(mission))
    # WP-125B: the letter's own time estimate (WP-128 offers it as an optional
    # extension), and how it fits the learner. ``None`` on letters written before.
    fit = (mission.prompt_payload or {}).get(LETTER_FIT_KEY)
    fit = fit if isinstance(fit, dict) else {}
    seconds = fit.get("estimated_seconds")
    payload["estimated_seconds"] = int(seconds) if isinstance(seconds, (int, float)) else None
    payload["letter_fit"] = {
        key: fit.get(key) for key in ("source", "level", "reach", "request_key", "follow_up_of")
    } if fit else None
    if include_children:
        payload["attempts"] = [
            {
                "id": str(attempt.id),
                "mode": attempt.mode,
                "answer_payload": attempt.answer_payload or {},
                "correction": attempt.correction_payload or {},
                "verdict": attempt.verdict,
                "score_0_4": attempt.score_0_4,
                **_stored_check(
                    attempt.correction_payload,
                    (attempt.answer_payload or {}).get("text"),
                    row=attempt,
                    subject_type="courrier_attempt",
                ),
                **stamp_fields(attempt.created_at, zone),
            }
            for attempt in sorted(mission.attempts or [], key=lambda item: item.created_at)
        ]
        unanswered_ids = {id(turn) for turn in unanswered_user_turns(mission.turns)}
        payload["turns"] = [
            {
                "id": str(turn.id),
                "turn_index": turn.turn_index,
                "role": turn.role,
                "mode": turn.mode,
                "text": turn.text,
                "audio_payload": turn.audio_payload or {},
                "correction": turn.correction_payload or {},
                **(
                    _stored_check(turn.correction_payload, turn.text, row=turn, subject_type="courrier_turn")
                    if turn.role == "user"
                    else {}
                ),
                # #590: every learner message nobody answered says so on the thread itself.
                # #1025: only the state; no line is put in the character's mouth.
                **({"reply_state": "pending"} if id(turn) in unanswered_ids else {}),
                **stamp_fields(turn.created_at, zone),
            }
            for turn in sorted(mission.turns or [], key=lambda item: item.turn_index)
        ]
        payload["used_target_word_ids"] = used_target_word_ids(mission)
        if scene_record.enabled():
            payload["prompt_payload"] = _prompt_payload_for_thread(mission, payload["prompt_payload"])
    payload["prompt_payload"] = _without_a_twist_against_the_letter(payload["prompt_payload"])
    return payload


def used_target_word_ids(mission: RealWorldMission) -> list[int]:
    """#928: the target words the learner's writing on this letter used, as the corrector recorded them.

    Every learner message is checked against the ribbon's words when it is stored
    (`_apply_vocabulary_feedback`, through `word_match.target_occurs_in`: any accent,
    any real inflection, never a longer word), and the check leaves a ``produced_correct``
    event per word used. That record is the one answer; the Courrier's ribbon and its
    «2/3» read it here instead of testing the raw text against the lemma on the page.
    """

    corrections = [
        *[attempt.correction_payload or {} for attempt in mission.attempts or []],
        *[turn.correction_payload or {} for turn in mission.turns or [] if turn.role == "user"],
    ]
    return _dedupe_ints(
        [
            event.get("word_id")
            for correction in corrections
            if isinstance(correction, dict)
            for event in correction.get("vocabulary_events") or []
            if isinstance(event, dict) and event.get("event_type") == "produced_correct"
        ]
    )


def _without_a_twist_against_the_letter(prompt_payload: dict[str, Any]) -> dict[str, Any]:
    """#747: the note under a letter never puts a thing somewhere the letter does not.

    The writer is held to this when the letter is written; a letter stored before that
    (Nina's «ma serviette est au travail» over «la serviette est restée chez Nina») is
    served without its note. The stored letter is untouched: the filter runs on every read."""

    messenger = prompt_payload.get("messenger") if isinstance(prompt_payload.get("messenger"), dict) else {}
    opening = str(messenger.get("opening_message") or prompt_payload.get("conversation_opening") or "")
    served = dict(prompt_payload)
    for key in ("messenger", "variety", "slim_payload"):
        block = served.get(key)
        if isinstance(block, dict) and block.get("twist") and contradicted_things(opening, block.get("twist")):
            served[key] = {**block, "twist": None}
    return served


def _prompt_payload_for_thread(mission: RealWorldMission, prompt_payload: dict[str, Any]) -> dict[str, Any]:
    """#557 (root cause #145): the suggested replies follow the thread, not the letter's opening.

    The chips are written with the letter, before the learner has said anything. Once
    they have, a chip that asserts the opposite of what they said («Oui, je viens à ta
    fête !» after «Non, je ne peux pas venir») or repeats it is not offered. The stored
    letter is untouched: the filter runs on every read, so a new turn is a new set."""

    messenger = prompt_payload.get("messenger")
    chips = messenger.get("quick_replies") if isinstance(messenger, dict) else None
    turns = sorted(mission.turns or [], key=lambda item: item.turn_index)
    learner = [str(t.text) for t in turns if t.role == "user" and t.text]
    if not chips or not learner:
        return prompt_payload
    fitting = learner_facts.chips_for_thread([str(c) for c in chips], learner)
    return {**prompt_payload, "messenger": {**messenger, "quick_replies": fitting}}


__all__ = [
    "ARTEFACT_CADENCE",
    "ARTEFACT_MISSION_VERSION",
    "ARTEFACT_TARGET_WORDS",
    "MissionConversationService",
    "MissionCorrectionService",
    "MissionDebriefService",
    "MissionGenerator",
    "MissionSRSService",
    "MissionScheduler",
    "SerialEpisodeNotReadyError",
    "artefact_mission_payload",
    "create_artefact_mission",
    "is_echo_reply",
    "serialize_mission",
]
