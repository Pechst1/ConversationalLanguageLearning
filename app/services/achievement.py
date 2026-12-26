"""Achievements — a small, honest set tied to the story (WP-79).

Before WP-79, 19 of the 20 achievements could not be earned: they read
``total_xp`` (never written by the V2 app), a vocabulary state ``mastered``
(never written), ``LearningSession.accuracy_rate`` (never written),
``review_champion`` had no check at all, the grammar ones hung off an endpoint
no screen calls, and the seed script was never run on deploy.

The catalogue below replaces them. Every entry is measured from a row the app
really writes, and each one is reachable by a test learner
(``tests/test_wp79_achievements.py``):

=====================  =====================================================
measure                source
=====================  =====================================================
``scenes``             days finished: ``DailyJourney`` rows ``completed``, plus the
                       days played in «Le jour»
``streak``             the practice streak's record (WP-80 writes it)
``letters``            answers in the learner's own words: Courrier letters
                       (``RealWorldMission`` done), plus the sentences somebody
                       in «Le jour» understood and answered
``words``              the learner's own Lexique rows (``UserVocabularyProgress``)
``chapters``           chapters the living story closed (its chronicle), plus
                       the first week of «Le jour» once it is told
``helps``              times the learner answered or helped someone: all of
                       ``letters`` plus story replies done
                       (``DailyJourneyStep`` of kind ``respond``,
                       ``completed``, on the learner's journeys)
``story``              one decision or one ending of «Le jour» (``told``)
``luck``               found on a day played in «Le jour» (``trouvailles.py``)
``long_talks``         conversations of «Le jour» in which the learner said much
                       more than they usually do (``jour/causeries.py``)
``straight_talks``     conversations in which every answer was understood at once
=====================  =====================================================

The decisions and endings of «Le jour» each bring a piece of their own: whatever
the learner decides, there is one, and no option has a rarer one than another.
A story begun again forgets its decisions, so these are unlocked in the very
write that tells of them (:meth:`AchievementService.unlock_story`), for good.

How rare a piece is (``tier``: ``commun``, ``rare``, ``epique``, ``legendaire``)
follows what it takes to get it: a day or two, a week, much more than that, or
luck. The app frames and names it by that.

Some achievements carry a ``reward``: the avatar item they unlock
(:data:`REWARD_SLOTS` names the slot each item is worn in). ``/avatar``
refuses a locked item until the achievement is earned.

No XP is awarded: nothing on screen spends or shows it, and a number that only
grows is not a reward. Retired keys stay in the table (their rows are history)
but are never listed or unlocked again.

The catalogue seeds itself: :meth:`AchievementService.ensure_catalogue` is an
idempotent upsert run before any read or check, so a fresh deploy has the set
without anyone remembering ``scripts/seed_achievements.py``.
"""
from __future__ import annotations

import uuid
from collections.abc import Iterable
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Any, Literal

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.models.achievement import Achievement, UserAchievement
from app.db.models.user import User
from app.services.trouvailles import trouvailles

AchievementCategory = Literal["story", "streak", "courrier", "vocabulary", "entraide"]
Measure = Literal["scenes", "streak", "letters", "words", "chapters", "helps", "story", "luck", "long_talks", "straight_talks"]
Tier = Literal["commun", "rare", "epique", "legendaire"]


@dataclass(frozen=True)
class AchievementDefinition:
    """One achievement: what it is called and what earns it."""

    key: str
    name: str
    description: str
    category: str
    tier: Tier
    xp_reward: int = 0
    icon_url: str | None = None
    unlock_criteria: dict[str, Any] | None = None
    #: What is counted, and how many earn it. ``None`` for a definition seeded
    #: by hand (tests); it is never unlocked automatically.
    measure: Measure | None = None
    target: int = 1
    #: The avatar item this achievement unlocks (a key of :data:`REWARD_SLOTS`),
    #: or ``None``.
    reward: str | None = None
    #: For ``story``: the decision and the option taken, as the phone names them
    #: (``web-frontend/components/jour/script``), or ``("fins", <ending>)``.
    told: tuple[str, str] | None = None
    #: The learner's own answer the piece remembers: the conversation and its turn (:mod:`app.services.jour.causeries`).
    quotes: tuple[str, int] | None = None


#: Every avatar item an achievement unlocks -> the avatar config key (slot) it
#: is worn in. Each item belongs to exactly one achievement in the catalogue.
REWARD_SLOTS: dict[str, str] = {
    "pins_atelier": "pin",
    "montre": "wrist",
    "soleil": "glasses",
    "canotier": "hat",
    "crayon": "ears",
    "mariniere": "top",
    "collier_cle": "neck",
    "badge_presse": "neck",
    "foulard": "neck",
    "bracelet": "wrist",
    "boucles_or": "ears",
    "cadenas": "pin",
    "bulle": "pin",
    "noeud": "neck",
    "demi_lune": "glasses",
    "kepi_46": "hat",
    "chapeau_papier": "hat",
    "feutre": "hat",
    "croissants": "ears",
    "croissant": "pin",
    "cadre": "pin",
    "pinceau": "ears",
    "bouton": "pin",
    "ticket": "pin",
    "plume": "ears",
    "monocle": "glasses",
    "couronne": "hat",
    "pochette": "pin",
    "cravate": "neck",
    "sablier": "neck",
    "enveloppe": "pin",
    "fourchettes": "ears",
    "saliere": "pin",
    "tasse": "hat",
    "moustache": "glasses",
    "echarpe_longue": "neck",
    "eponge": "wrist",
    "panache": "hat",
}


def _of_the_story(
    key: str, told: tuple[str, str], name: str, description: str, reward: str, tier: Tier, quotes: tuple[str, int] | None = None
) -> AchievementDefinition:
    """What a decision or an ending brings: every option of one decision has the same tier, since none is better."""

    return AchievementDefinition(
        key=key, name=name, description=description, category="story", tier=tier, measure="story", reward=reward, told=told, quotes=quotes
    )


def _found(reward: str, name: str, tier: Tier) -> AchievementDefinition:
    """What turns up by luck on a day played (:mod:`app.services.trouvailles`)."""

    return AchievementDefinition(
        key=f"trouvaille_{reward}",
        name=name,
        description="Une trouvaille, un jour de chance.",
        category="story",
        tier=tier,
        measure="luck",
        reward=reward,
    )


#: The one catalogue. French: the Relevé is French, and so is the story.
CATALOGUE: tuple[AchievementDefinition, ...] = (
    AchievementDefinition(
        key="first_scene",
        name="Première scène",
        description="La première journée bouclée.",
        category="story",
        tier="commun",
        measure="scenes",
        target=1,
        reward="pins_atelier",
    ),
    AchievementDefinition(
        key="scenes_10",
        name="Dix scènes",
        description="Dix journées bouclées.",
        category="story",
        tier="rare",
        measure="scenes",
        target=10,
        reward="badge_presse",
    ),
    AchievementDefinition(
        key="session_streak_3",
        name="Trois jours de suite",
        description="Trois jours d’affilée à l’Atelier.",
        category="streak",
        tier="commun",
        measure="streak",
        target=3,
        reward="montre",
    ),
    AchievementDefinition(
        key="session_streak_7",
        name="Une semaine de suite",
        description="Sept jours d’affilée à l’Atelier.",
        category="streak",
        tier="rare",
        measure="streak",
        target=7,
        reward="soleil",
    ),
    AchievementDefinition(
        key="session_streak_30",
        name="Trente jours de suite",
        description="Trente jours d’affilée à l’Atelier.",
        category="streak",
        tier="legendaire",
        measure="streak",
        target=30,
        reward="canotier",
    ),
    AchievementDefinition(
        key="first_letter",
        name="Première réponse",
        description="Une première réponse avec tes propres mots.",
        category="courrier",
        tier="commun",
        measure="letters",
        target=1,
        reward="crayon",
    ),
    AchievementDefinition(
        key="helps_10",
        name="Un coup de main",
        description="Dix réponses avec tes propres mots.",
        category="entraide",
        tier="rare",
        measure="helps",
        target=10,
        reward="foulard",
    ),
    AchievementDefinition(
        key="helps_50",
        name="L’entraide",
        description="Cinquante réponses avec tes propres mots.",
        category="entraide",
        tier="epique",
        measure="helps",
        target=50,
        reward="bracelet",
    ),
    AchievementDefinition(
        key="helps_100",
        name="Le cœur sur la main",
        description="Cent réponses avec tes propres mots.",
        category="entraide",
        tier="legendaire",
        measure="helps",
        target=100,
        reward="boucles_or",
    ),
    AchievementDefinition(
        key="words_kept_50",
        name="Cinquante mots gardés",
        description="Cinquante mots dans votre Lexique.",
        category="vocabulary",
        tier="rare",
        measure="words",
        target=50,
        reward="mariniere",
    ),
    AchievementDefinition(
        key="first_chapter",
        name="Premier chapitre bouclé",
        description="La première semaine de l’histoire est racontée.",
        category="story",
        tier="rare",
        measure="chapters",
        target=1,
        reward="collier_cle",
    ),
    _of_the_story("secret_garder", ("secret", "garder"), "Motus", "Une décision de l’épisode 1.", "cadenas", "commun"),
    _of_the_story("secret_dire", ("secret", "dire"), "Franc-parler", "Une décision de l’épisode 1.", "bulle", "commun"),
    _of_the_story("page_rendre", ("page", "rendre"), "Règle numéro deux", "Une décision de l’épisode 3.", "noeud", "rare"),
    _of_the_story("page_lire", ("page", "lire"), "Entre les lignes", "Une décision de l’épisode 3.", "demi_lune", "rare"),
    _of_the_story("fin_bus", ("fins", "bus"), "Terminus", "Une fin de la première semaine.", "kepi_46", "epique"),
    _of_the_story("fin_lettre", ("fins", "lettre"), "Chère Odile", "Une fin de la première semaine.", "chapeau_papier", "epique"),
    _of_the_story("fin_cafes", ("fins", "cafes"), "Deux cafés", "Une fin de la première semaine.", "feutre", "epique"),
    _of_the_story("croissant_couper", ("croissant", "couper"), "Moitié-moitié", "Une décision de l’épisode 8.", "croissants", "rare"),
    _of_the_story("croissant_donner", ("croissant", "donner"), "Bon appétit", "Une décision de l’épisode 8.", "croissant", "rare"),
    _of_the_story("portrait_attendre", ("portrait", "attendre"), "Une place au milieu", "Une décision de l’épisode 10.", "cadre", "rare"),
    _of_the_story("portrait_lila", ("portrait", "lila"), "D’abord les mains", "Une décision de l’épisode 10.", "pinceau", "rare"),
    # how somebody is treated: gently or plainly, and each has its piece
    _of_the_story("promesse_oui", ("promesse", "oui"), "Promis", "Ce que tu as dit à Monsieur Marchand, à l’épisode 2.", "pochette", "commun", ("marchand-2", 1)),
    _of_the_story("promesse_non", ("promesse", "non"), "Parole mesurée", "Ce que tu as dit à Monsieur Marchand, à l’épisode 2.", "cravate", "commun", ("marchand-2", 1)),
    _of_the_story("attente_garder", ("attente", "garder"), "Pas aujourd’hui", "Ce que tu as dit à Lucien, à l’épisode 6.", "sablier", "rare", ("lucien-6", 1)),
    _of_the_story("attente_dire", ("attente", "dire"), "Point final", "Ce que tu as dit à Lucien, à l’épisode 6.", "enveloppe", "rare", ("lucien-6", 1)),
    _of_the_story("serment_cafe", ("serment", "cafe"), "Un café par mensonge", "La règle que tu as donnée à Gus.", "tasse", "rare", ("gus-901", 1)),
    _of_the_story("serment_un", ("serment", "un"), "Un seul par jour", "La règle que tu as donnée à Gus.", "moustache", "rare", ("gus-901", 1)),
    _of_the_story("sel_doux", ("sel", "doux"), "Pas une miette", "Ce que tu as dit à Marin de son far.", "fourchettes", "rare", ("marin-911", 0)),
    _of_the_story("sel_vrai", ("sel", "vrai"), "Le grain de sel", "Ce que tu as dit à Marin de son far.", "saliere", "rare", ("marin-911", 0)),
    # effort, measured against the learner's own usual
    AchievementDefinition(
        key="longue_1",
        name="Une longue conversation",
        description="Une conversation où tu en as dit bien plus que d’habitude.",
        category="entraide",
        tier="epique",
        measure="long_talks",
        target=1,
        reward="echarpe_longue",
    ),
    AchievementDefinition(
        key="directe_5",
        name="Du tac au tac",
        description="Cinq conversations où chaque réponse a été comprise du premier coup.",
        category="entraide",
        tier="rare",
        measure="straight_talks",
        target=5,
        reward="eponge",
    ),
    AchievementDefinition(
        key="longue_10",
        name="Le panache",
        description="Dix conversations où tu en as dit bien plus que d’habitude.",
        category="entraide",
        tier="legendaire",
        measure="long_talks",
        target=10,
        reward="panache",
    ),
    _found("bouton", "Un bouton perdu", "rare"),
    _found("ticket", "Ticket poinçonné", "rare"),
    _found("plume", "La plume du héron", "epique"),
    _found("monocle", "Un œil de trop", "epique"),
    _found("couronne", "J’ai la fève !", "legendaire"),
)
CATALOGUE_KEYS: frozenset[str] = frozenset(item.key for item in CATALOGUE)
_BY_KEY: dict[str, AchievementDefinition] = {item.key: item for item in CATALOGUE}


@dataclass
class AchievementProgress:
    """Current progress toward an achievement."""

    achievement_id: int
    achievement_key: str
    name: str
    description: str | None
    tier: str
    xp_reward: int
    icon_url: str | None
    current_progress: int
    target_progress: int
    completed: bool
    unlocked_at: datetime | None
    #: The avatar item this achievement unlocks, if any.
    reward_item: str | None = None


class AchievementNotFoundError(ValueError):
    """Raised when an achievement cannot be located."""


# ---------------------------------------------------------------------------
# Measures — each one a count of rows the app really writes
# ---------------------------------------------------------------------------


def _jour_etat(db: Session, user: User) -> tuple[dict[str, Any], dict[str, Any]]:
    """What «Le jour» remembers of the learner: the state of the story, and the record of each episode."""

    from app.db.models.jour import JourState

    row = db.execute(select(JourState.etat, JourState.bilans).where(JourState.user_id == user.id)).first()
    etat, bilans = row or (None, None)
    return (etat if isinstance(etat, dict) else {}), (bilans if isinstance(bilans, dict) else {})


def _jour_days(db: Session, user: User) -> int:
    """Days played in «Le jour»: the rounds brought to their end, or the days the story knows, whichever knows more.

    A day played without a net has no round; a story begun again has forgotten its days.
    """

    from app.db.models.atelier import AtelierSession
    from app.services.jour.practice import DONE

    rounds = db.scalar(
        select(func.count(AtelierSession.id)).where(AtelierSession.user_id == user.id, AtelierSession.status == DONE)
    )
    etat, bilans = _jour_etat(db, user)
    done = etat.get("done")
    return max(int(rounds or 0), len(set(bilans) | set(done if isinstance(done, dict) else {})))


def _jour_replies(db: Session, user: User) -> int:
    """Sentences of the learner's own that somebody in «Le jour» understood and answered.

    The rounds hold every conversation a model answered, the records what an episode was told in all: when the
    written answers are played (no model, no net), only the records know. Whichever knows more.
    """

    from app.db.models.atelier import AtelierSession
    from app.services.jour.practice import DONE, KEY, OPENED

    # only the conversations leave the database: a round holds a day's cards and rules as well
    talks = db.scalars(
        select(AtelierSession.quote_payload[(KEY, "talks")]).where(
            AtelierSession.user_id == user.id, AtelierSession.status.in_([OPENED, DONE])
        )
    )
    answered = sum(
        1
        for talk in talks
        if isinstance(talk, dict)
        for entries in talk.values()
        for entry in entries or ()
        if isinstance(entry, dict) and entry.get("on")
    )
    bilans = _jour_etat(db, user)[1].values()
    return max(answered, sum(len(bilan.get("sentences") or ()) for bilan in bilans if isinstance(bilan, dict)))


def _story_facts(etat: dict[str, Any]) -> set[tuple[str, str]]:
    """The decisions that stand and every ending ever reached, as :attr:`AchievementDefinition.told` names them."""

    chosen, fins = etat.get("chosen"), etat.get("fins")
    decided = chosen.items() if isinstance(chosen, dict) else ()
    reached = fins if isinstance(fins, list) else ()
    return {(str(key), str(value)) for key, value in decided} | {("fins", str(fin)) for fin in reached}


def _scenes(db: Session, user: User) -> int:
    from app.db.models.daily_journey import DailyJourney

    return _jour_days(db, user) + int(
        db.scalar(
            select(func.count(DailyJourney.id)).where(
                DailyJourney.user_id == user.id, DailyJourney.status == "completed"
            )
        )
        or 0
    )


def _streak(db: Session, user: User) -> int:
    from app.services.streak import read_streak

    try:
        current = read_streak(user).days
    except Exception:  # pragma: no cover - a bad timezone never costs a badge
        current = 0
    return max(
        int(current or 0),
        int(getattr(user, "grammar_longest_streak", 0) or 0),
        int(getattr(user, "longest_streak", 0) or 0),
    )


def _letters(db: Session, user: User) -> int:
    from app.db.models.mission import RealWorldMission

    return _jour_replies(db, user) + int(
        db.scalar(
            select(func.count(RealWorldMission.id)).where(
                RealWorldMission.user_id == user.id, RealWorldMission.status == "completed"
            )
        )
        or 0
    )


def _words(db: Session, user: User) -> int:
    from app.db.models.progress import UserVocabularyProgress

    return int(
        db.scalar(
            select(func.count(UserVocabularyProgress.id)).where(
                UserVocabularyProgress.user_id == user.id
            )
        )
        or 0
    )


#: The endings of episode 5; the evenings of a journey have endings of their own.
FIRST_WEEK_ENDINGS = ("bus", "lettre", "cafes")


def _chapters(db: Session, user: User) -> int:
    from app.db.models.serial import SerialThread

    total = 0
    for state in db.scalars(select(SerialThread.state).where(SerialThread.user_id == user.id)):
        live = (state or {}).get("living_story") if isinstance(state, dict) else None
        chronicle = (live or {}).get("chronicle") if isinstance(live, dict) else None
        if isinstance(chronicle, list):
            total += len(chronicle)
    etat, bilans = _jour_etat(db, user)
    # the first week ends with its fifth episode, whichever ending it has
    ended = any(("fins", fin) in _story_facts(etat) for fin in FIRST_WEEK_ENDINGS)
    return total + (1 if ended or "5" in bilans else 0)


def _helps(db: Session, user: User) -> int:
    """Times the learner answered or helped someone: missions, conversations of «Le jour» and story replies done."""

    from app.db.models.daily_journey import DailyJourney, DailyJourneyStep
    from app.services.journey_contracts import StepKind, StepStatus

    replies = db.scalar(
        select(func.count(DailyJourneyStep.id))
        .select_from(DailyJourneyStep)
        .join(DailyJourney, DailyJourney.id == DailyJourneyStep.journey_id)
        .where(
            DailyJourney.user_id == user.id,
            DailyJourneyStep.kind == str(StepKind.RESPOND),
            DailyJourneyStep.status == str(StepStatus.COMPLETED),
        )
    )
    return _letters(db, user) + int(replies or 0)


def _long_talks(db: Session, user: User) -> int:
    from app.services.jour.causeries import causeries, longues

    return len(longues(causeries(db, user)))


def _straight_talks(db: Session, user: User) -> int:
    from app.services.jour.causeries import causeries

    return sum(1 for had in causeries(db, user) if had.straight)


MEASURES = {
    "scenes": _scenes,
    "streak": _streak,
    "letters": _letters,
    "words": _words,
    "chapters": _chapters,
    "helps": _helps,
    "long_talks": _long_talks,
    "straight_talks": _straight_talks,
}


def _measured(defn: AchievementDefinition, measured: dict[str, int]) -> int:
    return measured.get(defn.key if defn.measure in ("story", "luck") else defn.measure or "", 0)


class AchievementService:
    """Seed, measure and unlock the catalogue."""

    def __init__(self, db: Session) -> None:
        self.db = db

    # ------------------------------------------------------------------
    # Catalogue
    # ------------------------------------------------------------------
    def seed_achievements(self, definitions: Iterable[AchievementDefinition]) -> None:
        """Upsert ``definitions`` and commit. Idempotent."""

        if self._upsert(definitions):
            self.db.commit()

    def ensure_catalogue(self) -> None:
        """The WP-79 catalogue is in the table — an upsert, safe on every call."""

        if self._upsert(CATALOGUE):
            self.db.commit()

    def _upsert(self, definitions: Iterable[AchievementDefinition]) -> bool:
        definitions = list(definitions)
        keys = [item.key for item in definitions]
        existing = {
            row.achievement_key: row
            for row in self.db.scalars(select(Achievement).where(Achievement.achievement_key.in_(keys)))
        }
        changed = False
        for defn in definitions:
            fields = {
                "name": defn.name,
                "description": defn.description,
                "tier": defn.tier,
                "xp_reward": defn.xp_reward,
                "icon_url": defn.icon_url,
                "category": defn.category,
                "trigger_type": defn.measure,
                "trigger_value": defn.target if defn.measure else None,
            }
            row = existing.get(defn.key)
            if row is None:
                try:
                    with self.db.begin_nested():
                        self.db.add(Achievement(achievement_key=defn.key, **fields))
                        self.db.flush()
                except IntegrityError:  # a concurrent seeder won the insert
                    pass
                changed = True
                continue
            for name, value in fields.items():
                if getattr(row, name) != value:
                    setattr(row, name, value)
                    changed = True
        return changed

    def _catalogue_rows(self) -> list[Achievement]:
        self.ensure_catalogue()
        order = {item.key: index for index, item in enumerate(CATALOGUE)}
        rows = list(
            self.db.scalars(select(Achievement).where(Achievement.achievement_key.in_(CATALOGUE_KEYS)))
        )
        return sorted(rows, key=lambda row: order.get(row.achievement_key, len(order)))

    def list_all_achievements(self) -> list[Achievement]:
        """The catalogue, in its own order. Retired keys are never listed."""

        return self._catalogue_rows()

    # ------------------------------------------------------------------
    # Progress
    # ------------------------------------------------------------------
    def measures(self, user: User) -> dict[str, int]:
        """Every count by its name, and what the story tells of or luck has brought by the entry it earns."""

        finds = {item.key: item.tier for item in CATALOGUE if item.measure == "luck"}
        facts = _story_facts(_jour_etat(self.db, user)[0])
        return {
            **{name: fn(self.db, user) for name, fn in MEASURES.items()},
            **{item.key: 1 for item in CATALOGUE if item.told in facts},
            **dict.fromkeys(trouvailles(str(user.id), _jour_days(self.db, user), finds), 1),
        }

    def get_user_achievements(
        self, user_id: uuid.UUID, *, include_locked: bool = False
    ) -> list[AchievementProgress]:
        rows = self._catalogue_rows()
        unlocked = {
            ua.achievement_id: ua
            for ua in self.db.scalars(select(UserAchievement).where(UserAchievement.user_id == user_id))
        }
        user = self.db.get(User, user_id) if include_locked else None
        measured = self.measures(user) if user is not None else {}
        items: list[AchievementProgress] = []
        for row in rows:
            defn = _BY_KEY[row.achievement_key]
            held = unlocked.get(row.id)
            completed = bool(held and held.completed)
            if not completed and not include_locked:
                continue
            current = (
                int(held.progress or defn.target)
                if completed
                else min(_measured(defn, measured), defn.target)
            )
            items.append(
                AchievementProgress(
                    achievement_id=row.id,
                    achievement_key=row.achievement_key,
                    name=row.name,
                    description=row.description,
                    tier=row.tier,
                    xp_reward=row.xp_reward or 0,
                    icon_url=row.icon_url,
                    current_progress=current,
                    target_progress=defn.target,
                    completed=completed,
                    unlocked_at=held.unlocked_at if completed else None,
                    reward_item=defn.reward,
                )
            )
        return items

    # ------------------------------------------------------------------
    # Unlock
    # ------------------------------------------------------------------
    def check_and_unlock(self, *, user: User, commit: bool = True) -> list[Achievement]:
        """Unlock every catalogue entry the learner has earned. Idempotent."""

        rows = self._catalogue_rows()
        return self._unlock(user, rows, self.measures(user), commit=commit)

    def unlock_story(self, *, user: User, etat: dict[str, Any]) -> list[Achievement]:
        """Unlock what this state of «Le jour» tells of. Never commits, and looks at nothing else.

        Called with every write that decides something: begun again, the story no longer knows what was decided.
        """

        facts = _story_facts(etat)
        earned = [item for item in CATALOGUE if item.told in facts]
        if not earned:
            return []
        self._upsert(earned)
        self.db.flush()
        rows = self.db.scalars(select(Achievement).where(Achievement.achievement_key.in_([item.key for item in earned])))
        return self._unlock(user, list(rows), {item.key: 1 for item in earned}, commit=False)

    def _unlock(self, user: User, rows: list[Achievement], measured: dict[str, int], *, commit: bool) -> list[Achievement]:
        held = {
            ua.achievement_id: ua
            for ua in self.db.scalars(select(UserAchievement).where(UserAchievement.user_id == user.id))
        }
        newly: list[Achievement] = []
        now = datetime.now(UTC)
        for row in rows:
            defn = _BY_KEY[row.achievement_key]
            value = _measured(defn, measured)
            existing = held.get(row.id)
            if existing is not None and existing.completed:
                continue
            if defn.measure is None or value < defn.target:
                continue
            if existing is None:
                self.db.add(
                    UserAchievement(
                        user_id=user.id,
                        achievement_id=row.id,
                        progress=value,
                        completed=True,
                        unlocked_at=now,
                    )
                )
            else:
                existing.progress = value
                existing.completed = True
                existing.unlocked_at = now
            newly.append(row)
        if newly:
            if commit:
                self.db.commit()
            else:
                self.db.flush()
        return newly


def quotes_for(db: Session, user: User, keys: Iterable[str]) -> dict[str, dict[str, str]]:
    """What the learner said, and to whom, for each of these entries that remembers something."""

    from app.services.jour.causeries import causeries, longues, phrase

    wanted = [defn for key in keys if (defn := _BY_KEY.get(key)) and (defn.quotes or defn.measure == "long_talks")]
    if not wanted:
        return {}
    had = causeries(db, user)
    long = longues(had)
    out: dict[str, dict[str, str]] = {}
    for defn in wanted:
        if defn.quotes:
            scene, turn = defn.quotes
            said = next((line for one in reversed(had) if one.scene == scene and (line := phrase(one, turn))), None)
        else:
            said = phrase(long[defn.target - 1]) if len(long) >= defn.target else None
        if said:
            out[defn.key] = said
    return out


def reward_item_for(achievement_key: str) -> str | None:
    """The avatar item a catalogue entry unlocks; ``None`` for a retired or hand-seeded key."""

    defn = _BY_KEY.get(achievement_key)
    return defn.reward if defn is not None else None


def definition_for(key: str) -> AchievementDefinition:
    try:
        return _BY_KEY[key]
    except KeyError as exc:
        raise AchievementNotFoundError(key) from exc


__all__ = [
    "CATALOGUE",
    "CATALOGUE_KEYS",
    "MEASURES",
    "REWARD_SLOTS",
    "AchievementDefinition",
    "AchievementNotFoundError",
    "AchievementProgress",
    "AchievementService",
    "definition_for",
    "quotes_for",
    "reward_item_for",
]
