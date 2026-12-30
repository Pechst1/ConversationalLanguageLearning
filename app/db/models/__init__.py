"""Database models package."""
from app.db.models.achievement import Achievement, UserAchievement
from app.db.models.analytics import AnalyticsSnapshot
from app.db.models.anki_import_record import AnkiImportRecord
from app.db.models.answer_memo import AnswerMemo
from app.db.models.atelier import (
    AtelierAttempt,
    AtelierCollectible,
    AtelierConceptBlueprint,
    AtelierExerciseSet,
    AtelierGenerationEvent,
    AtelierLanguagePack,
    AtelierServedItem,
    AtelierSession,
)
from app.db.models.cefr import UserCanDoStamp, UserCEFRProgressHistory, UserLevelCheckpoint
from app.db.models.daily_journey import (
    DailyJourney,
    DailyJourneyMutation,
    DailyJourneyStep,
)
from app.db.models.episode_audio import EpisodeAudioClip
from app.db.models.error import UserError, UserErrorConcept
from app.db.models.feedback import UserFeedbackReport
from app.db.models.gold import GoldBalance, GoldLedgerEntry
from app.db.models.grammar import (
    GrammarConcept,
    GrammarConceptArchive,
    GrammarConceptLocalization,
    UserGrammarProgress,
)
from app.db.models.graphic_novel import (
    GraphicNovelAttempt,
    GraphicNovelPanel,
    GraphicNovelScene,
    PersonalInputItem,
)
from app.db.models.intake import LearnerArtefact
from app.db.models.jour import JourNeighbour, JourNews, JourNewsRead, JourState
from app.db.models.journal import JournalEntry
from app.db.models.library import BookEpisode, UserBook
from app.db.models.line_audio import LineAudioClip
from app.db.models.mail_delivery import MailDelivery
from app.db.models.mission import RealWorldMission, RealWorldMissionAttempt, RealWorldMissionTurn
from app.db.models.npc import NPC, NPCMemory, NPCRelationship
from app.db.models.password_reset_delivery import PasswordResetDelivery
from app.db.models.pilot_event import PilotEvent
from app.db.models.placement import PlacementSession
from app.db.models.progress import ReviewLog, UserVocabularyProgress
from app.db.models.push_subscription import PushSubscription
from app.db.models.rehearsal import Rehearsal
from app.db.models.revue_correcteur import RevueCorrection
from app.db.models.revue_place import RevuePlace
from app.db.models.revue_relecture import RevueRelecture
from app.db.models.revue_session import RevueSession
from app.db.models.revue_story_media import RevueStoryMedia
from app.db.models.revue_story_picture import RevueStoryPicture
from app.db.models.revue_vignette import RevuePictogram, RevueVignette
from app.db.models.scenario import UserScenarioState
from app.db.models.serial import SerialEpisode, SerialThread
from app.db.models.session import (
    ConversationMessage,
    LearningSession,
    SessionLearningMoment,
    WordInteraction,
)
from app.db.models.spend_reservation import SpendReservation
from app.db.models.story import Chapter, Scene, Story, StoryProgress
from app.db.models.story_pool import StoryPoolPage
from app.db.models.streak_day import StreakDay
from app.db.models.user import RefreshToken, User
from app.db.models.verdict_appeal import VerdictAppeal
from app.db.models.verdict_cutover import VerdictCutover
from app.db.models.verdict_record import VerdictRecord
from app.db.models.verdict_settlement import VerdictSettlement
from app.db.models.vocabulary import (
    UserConjugationProgress,
    VerbConjugation,
    VocabularyDrillBatch,
    VocabularyWord,
)

__all__ = [
    "RevueSession",
    "RevueRelecture",
    "RevueCorrection",
    "RevuePlace",
    "RevueStoryMedia",
    "RevueStoryPicture",
    "RevuePictogram",
    "RevueVignette",
    "MailDelivery",
    "PasswordResetDelivery",
    "User",
    "StreakDay",
    "StoryPoolPage",
    "RefreshToken",
    "VocabularyWord",
    "VocabularyDrillBatch",
    "VerbConjugation",
    "UserConjugationProgress",
    "UserVocabularyProgress",
    "ReviewLog",
    "LearningSession",
    "ConversationMessage",
    "WordInteraction",
    "SessionLearningMoment",
    "Achievement",
    "UserAchievement",
    "AtelierAttempt",
    "AtelierCollectible",
    "AtelierConceptBlueprint",
    "AtelierExerciseSet",
    "AtelierGenerationEvent",
    "AtelierLanguagePack",
    "AtelierSession",
    "AtelierServedItem",
    "GoldBalance",
    "GoldLedgerEntry",
    "RealWorldMission",
    "RealWorldMissionAttempt",
    "RealWorldMissionTurn",
    "BookEpisode",
    "EpisodeAudioClip",
    "LineAudioClip",
    "LearnerArtefact",
    "JournalEntry",
    "UserBook",
    "SerialEpisode",
    "SerialThread",
    "SpendReservation",
    "VerdictCutover",
    "VerdictRecord",
    "VerdictSettlement",
    "AnswerMemo",
    "VerdictAppeal",
    "GraphicNovelAttempt",
    "GraphicNovelPanel",
    "GraphicNovelScene",
    "PersonalInputItem",
    "AnalyticsSnapshot",
    "AnkiImportRecord",
    "UserError",
    "UserErrorConcept",
    "UserScenarioState",
    "GrammarConcept",
    "GrammarConceptArchive",
    "GrammarConceptLocalization",
    "UserGrammarProgress",
    "UserCEFRProgressHistory",
    "UserLevelCheckpoint",
    "UserCanDoStamp",
    # Story RPG models
    "Story",
    "Chapter",
    "Scene",
    "StoryProgress",
    "NPC",
    "NPCRelationship",
    "NPCMemory",
    "UserFeedbackReport",
    "PushSubscription",
    "PilotEvent",
    "JourNeighbour",
    "JourNews",
    "JourNewsRead",
    "JourState",
    "PlacementSession",
    "Rehearsal",
    "DailyJourney",
    "DailyJourneyStep",
    "DailyJourneyMutation",
]

# S2.1: the stored day plan is written as flushes land (DAY_PLAN_STORED; off by default).
# Package V stage 2: the verdict ledger is written on every flush.
from app.db import day_plan_listener as _day_plan_listener  # noqa: E402,F401
from app.db import verdict_listener as _verdict_listener  # noqa: E402,F401
