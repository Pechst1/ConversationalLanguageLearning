"""Application configuration management."""
import re
from functools import lru_cache
from pathlib import Path
from typing import Any

from pydantic import AnyUrl, Field, ValidationError, field_validator
from pydantic_core import InitErrorDetails, PydanticCustomError
from pydantic_settings import BaseSettings, SettingsConfigDict, SettingsError

_MISSING = PydanticCustomError("setting_missing", "This setting is missing.")
_NOT_VALID = PydanticCustomError("setting_not_valid", "This setting is not valid.")


def _named_only(title: str, exc: ValidationError | SettingsError) -> ValidationError:
    """The same refusal with the names of the settings and no value of any of them.

    Pydantic repeats what it was given, and for a missing setting that is all the others, keys
    included. A start that fails writes this into the log of the server.
    """

    rows: list[InitErrorDetails] = []
    if isinstance(exc, ValidationError):
        for row in exc.errors(include_url=False, include_context=False, include_input=False):
            kind = _MISSING if row["type"] == "missing" else _NOT_VALID
            rows.append({"type": kind, "loc": row["loc"][:1], "input": None})
    else:
        # A list or a mapping that could not be read: only the sentence names the setting.
        named = re.search(r'field "(\w+)"', str(exc))
        rows.append({"type": _NOT_VALID, "loc": (named.group(1),) if named else (), "input": None})
    return ValidationError.from_exception_data(title, rows, hide_input=True)


class Settings(BaseSettings):
    """Global application settings loaded from environment variables."""

    def __init__(self, **values: Any) -> None:
        refused: ValidationError | None = None
        try:
            super().__init__(**values)
        except (ValidationError, SettingsError) as exc:
            refused = _named_only(type(self).__name__, exc)
        if refused is not None:
            # Outside the ``except``: raised inside it, the error would carry the first one along.
            raise refused

    APP_ENV: str = Field("development", description="Runtime environment name, e.g. development/staging/production.")
    PROJECT_NAME: str = "Conversational Language Learning"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = Field(..., description="JWT secret key")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30
    PASSWORD_RESET_TOKEN_TTL_MINUTES: int = Field(
        60,
        description="How long one-time password reset links remain valid.",
    )
    PASSWORD_RESET_BASE_URL: str = Field(
        "http://localhost:3000/auth/forgot-password",
        description="Frontend URL used as the base for password reset links.",
    )
    PASSWORD_RESET_RETURN_TOKEN_IN_RESPONSE: bool = Field(
        False,
        description="Dev/test only: include the raw reset token in the API response.",
    )
    SMTP_HOST: str | None = None
    SMTP_PORT: int = 587
    SMTP_USERNAME: str | None = None
    SMTP_PASSWORD: str | None = None
    SMTP_FROM_EMAIL: str | None = None
    SMTP_USE_TLS: bool = True

    DATABASE_URL: AnyUrl = Field(
        "postgresql+psycopg2://postgres:postgres@localhost:5432/language_learning",
        description="SQLAlchemy database URL",
    )

    REDIS_URL: AnyUrl = Field(
        "redis://localhost:6379/0", description="Redis connection string for cache and Celery"
    )

    BACKEND_CORS_ORIGINS: list[str] = Field(
        default_factory=lambda: [
            "http://localhost",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "capacitor://localhost",
            "ionic://localhost",
        ],
        description="Allowed CORS origins",
    )

    OPENAI_API_KEY: str | None = None
    OPENAI_ORG_ID: str | None = None
    ANTHROPIC_API_KEY: str | None = None
    PRIMARY_LLM_PROVIDER: str = Field("openai", description="Preferred LLM provider key")
    SECONDARY_LLM_PROVIDER: str | None = Field(
        None,
        description=(
            "Fallback LLM provider key for calls that name no model. None by default: "
            "an Anthropic key serves the story steps that name a Claude model, and only "
            "takes the app's other calls when this (or PRIMARY_LLM_PROVIDER) names it."
        ),
    )
    OPENAI_MODEL: str = Field("gpt-6-luna", description="Default OpenAI text model")
    OPENAI_ERROR_DETECTION_MODEL: str = Field(
        "gpt-6-luna",
        description="OpenAI model for exercise correction and error detection",
    )
    OPENAI_MISSION_FAST_MODEL: str = Field(
        "gpt-6-luna",
        description="Fast OpenAI model for near-real-time mission chat replies",
    )
    MISSION_CHAT_TIMEOUT_SECONDS: float = Field(
        2.0,
        description="Short timeout for mission chat replies before falling back locally",
    )
    PERPLEXITY_API_KEY: str | None = Field(None, description="API key for Perplexity search (optional)")
    SUBSTACK_FEED_URLS: str = Field(
        "",
        description="Comma-separated Substack RSS feed URLs for live content mode (optional)",
    )
    ELEVENLABS_API_KEY: str | None = Field(
        None, description="ElevenLabs key for the characters' voices. Without it OpenAI's backup model speaks."
    )
    ELEVENLABS_MAX_CONCURRENT: int = Field(
        3,
        ge=1,
        description=(
            "How many lines one server process asks ElevenLabs for at the same time. The subscription "
            "sets the limit (3 in December 2026) and refuses whatever comes on top; raise it with the plan."
        ),
    )
    OPENAI_API_BASE: AnyUrl | None = Field(
        None, description="Override base URL for OpenAI-compatible endpoints"
    )
    ANTHROPIC_MODEL: str = Field(
        "claude-haiku-5-5", description="Anthropic model for a call that names no model"
    )
    ANTHROPIC_API_BASE: AnyUrl | None = Field(
        None, description="Override base URL for Anthropic endpoints"
    )
    LLM_REQUEST_TIMEOUT_SECONDS: float = Field(90.0, description="Timeout for LLM HTTP calls")
    LLM_MAX_RETRIES: int = Field(3, description="Retry attempts for failed LLM calls")
    # ---- WP-70: resilience, rate limits, spend ceiling (begin) -------------
    # LLM_MAX_RETRIES above is the total attempt count per call (first try
    # included); only timeouts, connection errors, 429 and 5xx are retried, all
    # inside the call's one request_timeout deadline.
    LLM_CIRCUIT_BREAKER_THRESHOLD: int = Field(
        5,
        ge=1,
        description="Consecutive failed provider calls (after retries) that open the circuit.",
    )
    LLM_CIRCUIT_BREAKER_OPEN_SECONDS: float = Field(
        60.0,
        ge=0,
        description="How long an open provider circuit refuses calls before letting one through.",
    )
    RATE_LIMIT_ENABLED: bool = Field(True, description="Master switch for the WP-70 rate limits.")
    VERDICT_RECHECK_DAILY_LIMIT: int = Field(
        10,
        ge=0,
        description=(
            "Package V: how many times a learner may press «Check again» (Courrier reply, Journal "
            "paragraph) per UTC day. 0 switches the limit off."
        ),
    )
    VERDICT_LEDGER_ENABLED: bool = Field(
        True,
        description=(
            "Package V stage 2: append a verdict_records row whenever a stored answer is written or "
            "re-checked. Off, nothing is recorded and rows count by re-reading, as in stage 1."
        ),
    )
    VERDICT_SETTLE_ENABLED: bool = Field(
        True,
        description=(
            "Package V stage 3: an answer saved unread is queued and checked again later by "
            "app.tasks.verdict_settle. Off, it waits for the learner's «Check again» as before."
        ),
    )
    VERDICT_SETTLE_FORGE: bool = Field(
        False,
        description=(
            "Stage R1: a La Forge free sentence whose second check failed (refused call, timeout, "
            "invalid output) is queued and checked again by app.tasks.verdict_settle. Off, nothing "
            "of La Forge's is queued or settled; «Check again» stays the only way out."
        ),
    )
    VERDICT_SETTLE_MAX_ATTEMPTS: int = Field(
        5, ge=1, description="Package V stage 3: background attempts per unread answer before the job gives up."
    )
    VERDICT_SETTLE_DAILY_BUDGET: int = Field(
        20, ge=0, description="Package V stage 3: background check attempts per learner and UTC day (owner decision 5)."
    )
    VERDICT_SETTLE_BACKOFF_MINUTES: str = Field(
        "5,30,120,480,1440",
        description="Package V stage 3: minutes before attempt 1, 2, … (the last value repeats).",
    )
    ANSWER_MEMO_ENABLED: bool = Field(
        True,
        description=(
            "Package V stage 4: a model verdict on a keyed item (drill, Forge, placement) is remembered; "
            "once a second independent check confirms it, the same answer is settled without a model call."
        ),
    )
    VERDICT_APPEAL_ENABLED: bool = Field(
        True,
        description=(
            "Package V stage 5: under a «not yet» or «partly» drill verdict, the learner can say "
            "«I think this is right»; a stronger model re-judges it (owner decision 4: on)."
        ),
    )
    VERDICT_APPEAL_DAILY_LIMIT: int = Field(
        3, ge=0, description="Package V stage 5: appeals per learner and UTC day (owner decision 4)."
    )
    VERDICT_APPEAL_MODEL: str | None = Field(
        None,
        description="Package V stage 5: the stronger model that re-judges an appeal. Unset: STORY_CRITIC_MODEL, then OPENAI_MODEL.",
    )
    VERDICT_APPEAL_REASONING_EFFORT: str | None = Field(
        "medium", description="Package V stage 5: reasoning effort for the appeal model."
    )
    ANSWER_MEMO_CONFIRM_DELAY_SECONDS: int = Field(
        30, ge=0, description="Package V stage 4: seconds before the second check of a new memo runs."
    )
    VERDICT_LEGACY_ROWS: str = Field(
        "as_counted",
        description=(
            "Package V cut-over: rows stored before the verdict stack keep what they counted for "
            "(as_counted). The other value, rejudge, reads them through the verdict adapters; "
            "scripts/verdict_level_report.py prints what that would change, per learner."
        ),
    )
    RATE_LIMIT_AUTH_MAX_REQUESTS: int = Field(
        10, ge=0, description="Per-IP requests to one auth door (login/register/reset) per window. 0 = off."
    )
    RATE_LIMIT_AUTH_WINDOW_SECONDS: int = Field(60, ge=1)
    RATE_LIMIT_PAID_MAX_REQUESTS: int = Field(
        60, ge=0, description="Per-learner requests to paid routes per window. 0 = off."
    )
    RATE_LIMIT_PAID_WINDOW_SECONDS: int = Field(60, ge=1)
    RATE_LIMIT_TRUSTED_PROXY_HOPS: int = Field(
        1,
        ge=0,
        description="Proxies we run in front of the API (Render = 1); the client IP is that many X-Forwarded-For entries from the right. 0 = trust only the socket peer.",
    )
    RATE_LIMIT_EXEMPT_PEERS: str = Field(
        "testclient",
        description="Comma-separated raw ASGI peers never limited (Starlette's TestClient reports 'testclient', which no socket can).",
    )
    USER_DAILY_SPEND_CAP_USD: float = Field(
        0.50,
        ge=0,
        description="Per-learner spend per local day across the cost ledgers (panel art excluded: it has its own allowance); paid routes answer 429 daily_budget_reached beyond it. 0 = off. A normal day costs ~US$0.05.",
    )
    SERVICE_DAILY_SPEND_CAP_USD: float = Field(
        0.0,
        ge=0,
        description=(
            "WP-138: what the whole service may spend per UTC day across every learner "
            "and every ledger (panel art included). At the cap, paid routes answer 429 "
            "daily_budget_reached, panels keep their plates and the prefetch beat skips. "
            "0 = off. The per-learner cap alone cannot bound the bill."
        ),
    )
    USER_DAILY_SPEND_OPEN_DAY_MULTIPLIER: float = Field(
        2.0,
        ge=1.0,
        description=(
            "WP-88: a day already started is never cut off at the cap. Its own routes "
            "(attempts, help, retry, scene audio) are refused only past cap × this ceiling, "
            "which still stops a loop."
        ),
    )
    SPEND_RESERVATIONS_ENABLED: bool = Field(
        False,
        description=(
            "E1: before a paid route runs, hold SPEND_RESERVATION_REQUEST_BOUND_USD under a "
            "database lock and count every open hold as already spent, so requests that start "
            "together cannot all pass the cap check. Off = the WP-70/WP-138 read-only check."
        ),
    )
    SPEND_RESERVATION_REQUEST_BOUND_USD: float = Field(
        0.02,
        ge=0,
        description="E1: what one paid request is assumed to cost at most while it runs.",
    )
    SPEND_RESERVATION_STALE_SECONDS: int = Field(
        300,
        ge=1,
        description=(
            "E1: a hold still open after this long is marked uncertain (the request died "
            "without closing it). It keeps counting until its day ends: never billed at zero."
        ),
    )
    # ---- WP-70 (end) -------------------------------------------------------
    FRENCH_NLP_MODEL: str = Field(
        "fr_core_news_sm",
        description="spaCy model used for French linguistic analysis",
    )



    # Web Push
    VAPID_SUBJECT: str = "mailto:admin@example.com"
    VAPID_PRIVATE_KEY: str | None = None
    VAPID_PUBLIC_KEY: str | None = None
    APNS_TEAM_ID: str | None = Field(
        None,
        description="Apple Developer team identifier used to sign APNs provider tokens.",
    )
    APNS_KEY_ID: str | None = Field(
        None,
        description="Apple Push Notifications authentication key identifier.",
    )
    APNS_PRIVATE_KEY: str | None = Field(
        None,
        description="Contents of the APNs .p8 private key; escaped newlines are accepted.",
    )
    APNS_BUNDLE_ID: str = Field(
        "com.pixellab.feuilleton",
        description="iOS application bundle identifier/APNs topic.",
    )
    APNS_USE_SANDBOX: bool = Field(
        True,
        description="Send native notifications through Apple's development APNs host.",
    )
    PILOT_SERIAL_WEEKLY_COST_GUARDRAIL_USD: float = Field(
        2.0,
        ge=0,
        description="Admin dashboard warning threshold for weekly Serial spend per learner.",
    )

    CELERY_BROKER_URL: AnyUrl | None = None
    CELERY_RESULT_BACKEND: AnyUrl | None = None
    #: Run every task in the calling process and never touch the broker. For local
    #: dev with no worker (WP-108): a queue nobody drains only fills up.
    CELERY_TASK_ALWAYS_EAGER: bool = False

    # ---- WP-138: pilot registration gate ------------------------------------
    # A journey cohort decides who gets the daily journey; it does not stop a
    # stranger creating an account and spending on the paid routes. This does.
    REGISTRATION_OPEN: bool = Field(
        True,
        description=(
            "Anyone may create an account. False restricts sign-up to "
            "REGISTRATION_ALLOWED_EMAILS (the private pilot). Existing accounts "
            "always sign in."
        ),
    )
    OWNER_ALERT_EMAIL: str = Field(
        "",
        description=(
            "Where the worker writes to when a provider refuses for lack of credit or because of "
            "the key, and when the service's day runs out of money (app/services/owner_alert.py). "
            "At most one mail per cause and UTC day. Read by the worker alone. Empty = no mail. "
            "Set it in the dashboard: the repository is public."
        ),
    )
    LEGAL_CONTACT_EMAIL: str = Field(
        "",
        description=(
            "WP-138: the contact address the privacy policy and the terms print. "
            "Kept out of the public repository; overrides legal_content.json's "
            "placeholder. Required in production."
        ),
    )
    REGISTRATION_ALLOWED_EMAILS: str = Field(
        "",
        description=(
            "Comma-separated emails (case-insensitive) allowed to sign up while "
            "REGISTRATION_OPEN is false. Empty with registration closed means nobody."
        ),
    )

    # Developer convenience: optionally auto-create users on first login attempt
    AUTO_CREATE_USERS_ON_LOGIN: bool = Field(
        False,
        description="If true, /auth/login will create the user on-the-fly when not found (dev only)",
    )
    SESSION_INLINE_MOMENTS_ENABLED: bool = Field(
        True,
        description="Enable inline grammar and vocabulary learning moments inside sessions",
    )
    ATELIER_LLM_ENABLED: bool = Field(
        True,
        description="Use LLM-backed generation and correction for Atelier when a provider is configured.",
    )
    ATELIER_EXERCISE_LLM_MODEL: str = Field(
        "gpt-6-luna",
        description="Fast capable model for generating Atelier exercise payloads.",
    )
    ATELIER_EXERCISE_LLM_TIMEOUT_SECONDS: float = Field(
        90.0,
        description="Single-attempt timeout for Atelier exercise generation before deterministic fallback.",
    )
    ATELIER_EXERCISE_LLM_REASONING_EFFORT: str | None = Field(
        "minimal",
        description="Optional reasoning_effort override for Atelier exercise models that support it.",
    )
    ATELIER_EXERCISE_CRITIQUE_ENABLED: bool = Field(
        True,
        description="Use an AI critic to validate generated Atelier exercise payloads before serving them.",
    )
    ATELIER_CRITIQUE_LLM_MODEL: str = Field(
        "gpt-6-luna",
        description="Fast model for AI critique of generated Atelier exercises.",
    )
    ATELIER_CRITIQUE_LLM_TIMEOUT_SECONDS: float = Field(
        45.0,
        description="Single-attempt timeout for Atelier exercise critique.",
    )
    ATELIER_CRITIQUE_LLM_MAX_TOKENS: int = Field(
        1200,
        description="Output token cap for Atelier exercise critique.",
    )
    ATELIER_CRITIQUE_LLM_REASONING_EFFORT: str | None = Field(
        "minimal",
        description="Optional reasoning_effort override for Atelier critique models that support it.",
    )
    ATELIER_FORGE_ENABLED: bool = Field(
        True,
        description=(
            "WP-S3 La Forge: new séances are composed by the forge (staircase per rule, "
            "item-level evidence, reprise, interleaving). False keeps the legacy ladder."
        ),
    )
    # WP-S7 — momentum inside the design language. Each is on by default; the
    # owner switches one off without touching the others.
    ATELIER_FORGE_COMBO_ENABLED: bool = Field(
        True,
        description="WP-S7: the forge's combo (shape tokens light up on checked right answers, haptic + soft sound).",
    )
    ATELIER_ECLAIR_ENABLED: bool = Field(
        True,
        description="WP-S7: Éclair, the 60-second minimal-pair sprint between two introduced contrasting rules.",
    )
    ATELIER_GRAMMAR_MAP_ENABLED: bool = Field(
        True,
        description="WP-S7: the grammar map in Cahier → Règles (the syllabus as the four shapes, ghost → ink).",
    )
    ATELIER_MASTERY_REWARDS_ENABLED: bool = Field(
        True,
        description="WP-S7: a Seal ring per rule held today and a rare token for a passed test-out.",
    )
    ATELIER_GOLD_MODE: str = Field(
        "shadow",
        description=(
            "Package O-1 l'or: off writes nothing; shadow writes the gold ledger and the nightly "
            "report and shows nothing to learners; live is reserved for O-2 (until then it records "
            "like shadow)."
        ),
    )
    ATELIER_GOLD_UI: str = Field(
        "owner",
        description=(
            "Package O-2 l'or on screen: off shows it to nobody; owner shows it only to admin "
            "accounts (the pilot owner) while the numbers are checked; all shows it to every "
            "learner. Nothing is shown while ATELIER_GOLD_MODE is off."
        ),
    )
    ATELIER_BACKGROUND_PREGENERATION_ENABLED: bool = Field(
        True,
        description="Pre-generate the learner's next Atelier session in the background.",
    )
    ATELIER_ITEM_BANK_ENABLED: bool = Field(
        True,
        description=(
            "WP-S2 La Forge: build each séance concept's exercises from the generative item bank "
            "(app/data/grammar_templates) — no LLM on start, no sentence twice in 7 days — before the "
            "shared LLM pool and the curated fallback."
        ),
    )
    ATELIER_POOL_SETS_PER_BAND: int = Field(
        3,
        description="WP-S2: vetted shared LLM pool sets kept per (unit, learner band) by the batch pre-generation job.",
    )
    ATELIER_POOL_BACKGROUND_TOPUP_ENABLED: bool = Field(
        False,
        description="WP-S2: top up a thin shared LLM pool in the background after a séance starts (off the request path).",
    )
    ATELIER_LLM_FAILURE_BACKOFF_SECONDS: float = Field(
        120.0,
        description="How long Atelier skips live exercise generation after a provider outage.",
    )
    ATELIER_CORRECTION_LLM_ENABLED: bool = Field(
        True,
        description="Use AI assessment for open answers; provider failure saves them unassessed. Keyed drills retain deterministic checking.",
    )
    ATELIER_CORRECTION_LLM_MODEL: str = Field(
        "gpt-6-luna",
        description="Fast model for low-latency Atelier submit corrections.",
    )
    ATELIER_CORRECTION_LLM_TIMEOUT_SECONDS: float = Field(
        60.0,
        description="Single-attempt deadline for a complete paragraph assessment; provider failure remains unassessed.",
    )
    ATELIER_CORRECTION_LLM_MAX_TOKENS: int = Field(
        5000,
        description="Output token cap for live Atelier LLM correction.",
    )
    ATELIER_CORRECTION_LLM_REASONING_EFFORT: str | None = Field(
        "low",
        description="Optional reasoning_effort override for Atelier correction models that support it.",
    )
    OPENAI_IMAGE_MODEL: str = Field("gpt-image-2.5-flare", description="Default OpenAI image model (gpt-image-2.5-flare: the fast, high-quality everyday model; gpt-image-2.5-sunburst is the most capable one, same list price)")
    OPENAI_IMAGE_QUALITY: str = Field("medium", description="Default OpenAI image generation quality")
    OPENAI_IMAGE_SIZE: str = Field("1024x1024", description="Default OpenAI image generation size")
    OPENAI_IMAGE_TIMEOUT_SECONDS: float = Field(240.0, description="Timeout for OpenAI image generation calls")
    OPENAI_GRAPHIC_NOVEL_SCRIPT_MODEL: str = Field(
        "gpt-5.4-mini",
        description="OpenAI model for standard Feuilleton story/script generation",
    )
    OPENAI_GRAPHIC_NOVEL_PREMIUM_SCRIPT_MODEL: str = Field(
        "gpt-5.5",
        description="OpenAI model for premium Feuilleton story/script generation",
    )
    GRAPHIC_NOVEL_DEFAULT_PANEL_COUNT: int = Field(6, description="Default Feuilleton panel count")
    GRAPHIC_NOVEL_IMAGE_COST_USD_PER_PANEL: float = Field(
        0.053,
        description="Estimated image-generation cost per 1024x1024 medium gpt-image-2.5 panel",
    )
    GRAPHIC_NOVEL_IMAGE_CONCURRENCY: int = Field(
        3,
        description="Maximum number of Feuilleton panel images to generate concurrently",
    )
    GRAPHIC_NOVEL_IMAGE_GENERATION_ENABLED: bool = Field(
        False,
        description="Generate Feuilleton panel images through OpenAI. When false, deterministic SVG panels are used.",
    )
    ATELIER_ART_SET: str = Field(
        "drawn",
        description=(
            "WP-116: which art set shows the cast. 'painted' keeps the painted portraits and panel art; "
            "'drawn' uses the SVG rigs over the location plates, sends the drawn PNG faces in pushes, "
            "and switches per-panel character drawing off. Plates and the image pipeline stay either way."
        ),
    )
    ATELIER_PANEL_ART_ENABLED: bool = Field(
        False,
        description=(
            "Draw every story-engine panel from its own visual direction with the approved cast "
            "references (app/services/panel_art.py). Off: every panel shows the location plate."
        ),
    )
    # ---- WP-88: panel art made production-safe (begin) -------------------
    ATELIER_PANEL_ART_RENDER_TIMEOUT_SECONDS: float = Field(
        240.0,
        ge=1,
        description=(
            "A panel still «rendering» after this long is served as its plate (heal on read). "
            "Four panels take ~95 s with reference pacing and more under load."
        ),
    )
    ATELIER_PANEL_ART_COST_USD_PER_PANEL: float = Field(
        0.06,
        ge=0,
        description="Estimated price of one 1536x1024 medium panel; written to the ledger per drawing.",
    )
    ATELIER_PANEL_ART_DAILY_ALLOWANCE_USD: float = Field(
        0.25,
        ge=0,
        description=(
            "Per-learner art budget per local day, kept apart from USER_DAILY_SPEND_CAP_USD. "
            "Panels beyond it keep the location plate. 0 = no allowance (no art)."
        ),
    )
    ATELIER_PANEL_ART_BANDS: str = Field(
        "",
        description="Comma-separated CEFR bands that get drawn panels (e.g. 'A1,A2'); empty = every band.",
    )
    ATELIER_PANEL_ART_TEXT_PRESSURE: float = Field(
        0.7,
        ge=0,
        le=1,
        description="Above this share of the daily text cap already spent, today's panels keep their plates.",
    )
    # ---- WP-88 (end) --------------------------------------------------------
    ATELIER_PANEL_ART_CONCURRENCY: int = Field(3, description="Panels of one scene drawn at once")
    ATELIER_PANEL_ART_SCENES_IN_FLIGHT: int = Field(2, description="Scenes drawn at once per process")
    ATELIER_PANEL_ART_REFERENCES_PER_MINUTE: int = Field(
        5, description="The image API's limit on reference images per minute (edits endpoint)"
    )
    # "local" by default: inlining base64 panels made every episode payload ~64 MB.
    # Production sets "s3"; "data_uri" remains available for tests/one-off tooling.
    GRAPHIC_NOVEL_IMAGE_STORAGE: str = Field(
        "local",
        description="Feuilleton image persistence mode: data_uri, local, or s3.",
    )
    GRAPHIC_NOVEL_LOCAL_IMAGE_DIR: Path = Field(
        Path(__file__).resolve().parent.parent / "var" / "graphic-novel-images",
        description="Directory for locally persisted Feuilleton panel images.",
    )
    GRAPHIC_NOVEL_LOCAL_IMAGE_URL_PREFIX: str = Field(
        "/media/graphic-novel",
        description="Public URL prefix mounted for locally persisted Feuilleton panel images.",
    )
    GRAPHIC_NOVEL_IMAGE_S3_BUCKET: str | None = Field(
        None,
        description="S3-compatible bucket for persisted Feuilleton panel images.",
    )
    GRAPHIC_NOVEL_IMAGE_S3_KEY_PREFIX: str = Field(
        "graphic-novel",
        description="Object key prefix for persisted Feuilleton panel images.",
    )
    GRAPHIC_NOVEL_IMAGE_S3_REGION: str | None = Field(
        None,
        description="S3 region for Feuilleton panel image storage.",
    )
    GRAPHIC_NOVEL_IMAGE_S3_ENDPOINT_URL: str | None = Field(
        None,
        description="Optional S3-compatible endpoint URL for Feuilleton panel image storage.",
    )
    GRAPHIC_NOVEL_IMAGE_S3_ACCESS_KEY_ID: str | None = Field(
        None,
        description="Optional S3 access key for Feuilleton panel image storage.",
    )
    GRAPHIC_NOVEL_IMAGE_S3_SECRET_ACCESS_KEY: str | None = Field(
        None,
        description="Optional S3 secret key for Feuilleton panel image storage.",
    )
    GRAPHIC_NOVEL_IMAGE_S3_PUBLIC_BASE_URL: str | None = Field(
        None,
        description="Optional public base URL for S3-compatible Feuilleton panel images.",
    )
    GRAPHIC_NOVEL_IMAGE_S3_ACL: str | None = Field(
        None,
        description="Optional object ACL for S3-compatible Feuilleton panel images.",
    )
    GRAPHIC_NOVEL_DEMO_SCRIPT_ENABLED: bool = Field(
        False,
        description="Dev/QA only: generate a deterministic Feuilleton script when the story LLM is disabled.",
    )
    FEUILLETON_AUDIO_ENABLED: bool = Field(
        False,
        description="Generate pre-rendered serial Feuilleton narration/audio for panel captions and dialogue.",
    )
    FEUILLETON_AUDIO_TTS_MODEL: str = Field(
        "eleven_v4_turbo",
        description=(
            "Speech model for the characters' voices (Le jour's live answers, radio episode, tapped "
            "lines, listening items). A name that starts with «eleven» is spoken by ElevenLabs, any other "
            "by OpenAI's audio chat models. If it errors the line is spoken once by gpt-audio-1.5, logged "
            "(app/services/cast_voices.py)."
        ),
    )
    FEUILLETON_AUDIO_COST_USD_PER_1K_CHARS: float = Field(
        0.04,
        description=(
            "Estimated cost per 1,000 characters of FEUILLETON_AUDIO_TTS_MODEL, for the pilot ledger. "
            "eleven_v4_turbo's list price is US$0.04 (27 December 2026)."
        ),
    )
    FEUILLETON_AUDIO_MAX_CHARS_PER_SCENE: int = Field(
        2400,
        description="Maximum serial Feuilleton text-to-speech characters generated per scene.",
    )
    ATELIER_EPISODE_AUDIO_ENABLED: bool = Field(
        False,
        description=(
            "WP-32: synthesize the daily journey's scene as a radio episode for the "
            "opt-in listening-first cycle. Dark by default — with this off nothing is "
            "read, no speech call is made, and the scene is read as text as before."
        ),
    )
    # ---- WP-158: speaking inside the story (begin) ----------------------------
    ATELIER_SPOKEN_REPLY_ENABLED: bool = Field(
        False,
        description=(
            "WP-158: offer «Parler» beside the text field of a story reply. The learner "
            "records up to 30 s, the recording is transcribed through POST "
            "/audio/transcribe (surface story_reply) and the transcript is sent through "
            "the same reply endpoint as a typed answer, so grading and the met-gate are "
            "unchanged. Off: the story_reply surface is refused and nothing is offered."
        ),
    )
    ATELIER_SPOKEN_REPLY_MAX_SECONDS: float = Field(
        35.0,
        description=(
            "WP-158: the longest recording one spoken story turn may upload, in estimated "
            "seconds (the client stops at 30 s; the margin absorbs container overhead)."
        ),
    )
    ATELIER_SPOKEN_REPLY_MAX_USD_PER_TURN: float = Field(
        0.012,
        description=(
            "WP-158: the cost ceiling of one story turn's transcriptions, estimated as "
            "WP-27 prices them (four to five 30 s recordings). Above it "
            "the upload is refused before any provider call and the turn stays typed."
        ),
    )
    ATELIER_FAKE_TRANSCRIBER_ENABLED: bool = Field(
        False,
        description=(
            "WP-158: transcribe with the deterministic fake transcriber instead of a "
            "provider (dev stacks and tests only; refused in production)."
        ),
    )
    # ---- WP-158 (end) ------------------------------------------------------------
    # ---- Les appels: the cast phones the learner (begin) -------------------------
    ATELIER_CALLS_ENABLED: bool = Field(
        False,
        description=(
            "Les appels: once the day's scene is settled, someone who heard the learner "
            "phones them for a short spoken conversation (push to talk, their voice back). "
            "What the learner says goes into the story memory. Off: nothing rings and the "
            "routes answer 404."
        ),
    )
    ATELIER_CALLS_MAX_TURNS: int = Field(
        4, ge=1, le=8, description="Les appels: the learner's lines in one call before the caller says goodbye."
    )
    ATELIER_CALLS_MAX_USD: float = Field(
        0.06,
        description=(
            "Les appels: the estimated cost ceiling of one call (the caller's lines and the "
            "transcriptions; speech goes through line audio's own daily cap). Above it the "
            "caller says an authored goodbye and no provider is called."
        ),
    )
    # ---- Les appels (end) ----------------------------------------------------------
    SERIAL_WORLD_ENABLED: bool = Field(
        False,
        description="Enable the serial Missions x Feuilleton spine. Defaults dark for staged rollout.",
    )
    SERIAL_PHONE_CALL_MISSIONS_ENABLED: bool = Field(
        False,
        description="Enable experimental phone-call mission formats inside the serial planner.",
    )
    ATELIER_DAILY_JOURNEY_ENABLED: bool = Field(
        True,
        description=(
            "Enable the Atelier V2 five-minute daily journey. Owner decision 2026-09-10: "
            "the journey is the product's daily Séance, so it defaults ON and the legacy "
            "drill loop becomes «Plus de pratique». The server response stays "
            "authoritative, and already-created journeys keep draining if it is ever "
            "switched off again. Who actually gets it is still ATELIER_DAILY_JOURNEY_COHORT: "
            "outside production an empty cohort means everyone, in production it means "
            "nobody until the list says '*' or names them (journey_enabled_for)."
        ),
    )
    ATELIER_STORY_ENGINE_ENABLED: bool = Field(
        True, description="Generate new daily situations and semantic responses from shared serial state."
    )
    ATELIER_STORY_MAX_ATTEMPTS: int = Field(2, ge=1, le=3)
    # Story models per step (2026-10-15, plan decisions 9 and 10). Unset, every story
    # call keeps OPENAI_MODEL, as before. The paid measurement picks the values.
    STORY_WRITER_MODEL: str | None = Field(
        None,
        description=(
            "Model that writes a day's page ahead of time (the prefetch), e.g. "
            "claude-haiku-5-5 or gpt-6-luna. A Claude model needs ANTHROPIC_API_KEY; "
            "without it the page is written by the live model."
        ),
    )
    STORY_WRITER_REASONING_EFFORT: str | None = Field(
        None, description="Reasoning effort for STORY_WRITER_MODEL (low, medium, high). Unset: the engine's own."
    )
    STORY_CRITIC_MODEL: str | None = Field(
        None,
        description=(
            "Model that reviews a page written ahead of time (the season critic), e.g. "
            "gpt-6.1-sol: a different family from the writer, so it does not pass its "
            "own family's lines."
        ),
    )
    STORY_CRITIC_REASONING_EFFORT: str | None = Field(
        None, description="Reasoning effort for STORY_CRITIC_MODEL. Unset: the engine's own."
    )
    STORY_LIVE_MODEL: str | None = Field(
        None,
        description=(
            "Model for every story call a learner waits on (a page written live, the "
            "replies, the critic of a turn), e.g. gpt-6-luna. Unset: OPENAI_MODEL."
        ),
    )
    JOUR_TALK_MODEL: str | None = Field(
        None,
        description=(
            "Model that answers the learner's own sentence in «Le jour», e.g. claude-sonnet-5-6. "
            "Unset, or its provider has no key: STORY_LIVE_MODEL."
        ),
    )
    JOUR_VOISINS_ENABLED: bool = Field(
        True,
        description=(
            "Learners who said yes see each other in «Le jour»: names on the slate of the games, "
            "one line of news at the end of a day. Off: nobody sees anybody and nothing is noted. "
            "All of them live in one house, so it is for invited learners only."
        ),
    )
    STORY_PLAN_THEN_WRITE: bool = Field(
        False,
        description=(
            "Story plan, Phase 2: a season's generated day written ahead of time is "
            "planned first (who, where, the change, the one question; no French), then "
            "written from the plan, then given its reading aids. Off: one director call "
            "writes everything. Live pages keep the one call either way."
        ),
    )
    STORY_SCENE_RECORD: bool = Field(
        False,
        description=(
            "Story truth (#145, #147): a scene keeps a record of what each learner turn did "
            "(answered, said no, asked, went off the subject), the reply lanes are written "
            "from it, and a reply that asks an answered question again or quotes words the "
            "learner never wrote is vetoed: re-rolled once, then the authored line. The "
            "day's question is asked again only by the day contract (STORY_CONTRACT_REASK), "
            "which reads «answered» from this record. Also: one cast (address and relations "
            "live on the person), one scene per page, tomorrow's open question. Off: main's "
            "behaviour before the stack."
        ),
    )
    STORY_DAY_CONTRACT: bool = Field(
        False,
        description=(
            "Red-thread design (2026-11-10): a season's planned day that carries a "
            "contract (gaps.json, days[].contract) ends on the plan's own hook instead of "
            "a line drawn from old loose ends, and Home shows where the gap is going and "
            "the days left. Off: generated days end as before."
        ),
    )
    STORY_CONTRACT_STAND_IN: bool = Field(
        False,
        description=(
            "Red-thread design, slice 4b (needs STORY_DAY_CONTRACT): a contract day whose "
            "page no writer delivered is served as the day's own stand-in page, written in "
            "gaps.json (contract.stand_in), without a model, and lands on its contract. "
            "Off: such a day re-reads the last page, as before."
        ),
    )
    STORY_CONTRACT_REASK: bool = Field(
        False,
        description=(
            "Red-thread design (needs STORY_DAY_CONTRACT): on a contract day, a reply that "
            "does not answer the day's question is met once with the same question in the "
            "simpler French the contract wrote (turns[].ask_again_fr), not with a new one. "
            "Never over a question the learner asked, never twice. Off: the reply lane's own "
            "reply stands."
        ),
    )
    STORY_SHARED_PAGES: bool = Field(
        False,
        description=(
            "Red-thread design, slice 5 (needs STORY_DAY_CONTRACT): a contract day's page "
            "is written without the learner's own past, grammar plan and review words, "
            "kept in a pool (story_pool_pages) and served to every learner whose day gives "
            "the writer the same input; their own words fill its slots and every guard "
            "runs on what they read. Off: every learner's page is written for them."
        ),
    )
    DAY_BRIEF_ENABLED: bool = Field(
        False,
        description=(
            "S1.1 «one day brief», shadow stage: when a day is planned, its rule, page "
            "review, Forge anchor, test-out candidate, word-plan pointer and the scene's "
            "grammar pick are stored once in plan_selection['brief'] (app/services/"
            "day_brief.py), and every surface that still picks today's rule on its own "
            "logs a 'day_brief_disagreement' warning when its answer differs. Nothing "
            "reads the brief yet. Off: nothing is built, stored or compared."
        ),
    )
    ATELIER_SEASON_WRITER_ENABLED: bool = Field(
        False,
        description=(
            "WP-98: past the last authored season, draft the next season's arcs from the "
            "learner's own material (one director call, critic-gated). Off: a named "
            "interlude with a return date, then a reprise season built without a model."
        ),
    )
    ATELIER_SEASON_WRITER_MAX_ATTEMPTS: int = Field(
        4,
        ge=0,
        description=(
            "S5: the season writer job's attempts for one rollover (draft + critic each), "
            "across the interlude and the retry on its promised date. Spent: the reprise."
        ),
    )
    ATELIER_SEASON_WRITER_MAX_USD: float = Field(
        0.05,
        ge=0,
        description=(
            "S5: the season writer job's spend for one rollover, in US$. Once reached no "
            "further attempt starts; the promised date brings the reprise."
        ),
    )
    ATELIER_SEASON_SCRIPT: str = Field(
        "",
        description=(
            "WP-111: the authored season a learner who has not started a story yet begins "
            "on (\"s1\" = «La clé d'Odile», app/data/season/s1/). Its tentpoles are served "
            "as written and the days between them are generated inside the season's gap "
            "rules. Empty: the generated serial, as before. A life already under way keeps "
            "its story either way."
        ),
    )
    SEASON_AGENCY_PILOT: bool = Field(
        False,
        description=(
            "N1 pilot (research brief 2026-10-12): on the generated days whose premise has a "
            "contract in the season's agency.json (gap 1, «Romy enquête»), what the learner "
            "decides is committed to the season state and later days call back to it. Off: "
            "those days run exactly as before."
        ),
    )
    # WP-119 §9 — La Revue de Romy (docs/implementation/atelier-v2/WP-119-LA-REVUE-DE-ROMY.md).
    REVUE_ENABLED: bool = Field(
        False,
        description="WP-119: La Revue de Romy — the La Une card, the /revue page and the weekly intake beat.",
    )
    REVUE_MIN_BAND: str = Field(
        "A2",
        description=(
            "#149: the lowest CEFR band that is dealt a «jour du Papier». Below it the Papier is "
            "only ever an opt-in extra, never the day (a real-news text far above A1 must not "
            "replace the scene -> words -> Forge plan). One setting, reversible: set A1 to deal it to everyone."
        ),
    )
    REVUE_RADIO_ENABLED: bool = Field(
        False,
        description=(
            "WP-122 A: La Radio — the week's Papier as a 50-second bulletin in the cast's "
            "voices (/radio, the La Une chip, GET /revue/radio/*). Needs REVUE_ENABLED too."
        ),
    )
    REVUE_PLATE_GENERATION_ENABLED: bool = Field(
        False,
        description=(
            "WP-119 §8.1/§8.4: paint each Papier story's own picture (one per story, final) and a "
            "plate for a place the season has none for, each morning after the intake. Off: the "
            "stage shows the place's plate, or the nearest known one (policy.PLACE_FALLBACKS). "
            "Needs durable image storage (GRAPHIC_NOVEL_IMAGE_STORAGE=s3)."
        ),
    )
    REVUE_PICTURE_COST_USD: float = Field(
        0.06,
        ge=0,
        description=(
            "WP-119 §8.4: the price of one 1536x1024 medium Papier picture, written to the pilot "
            "ledger per painting (no learner) so the service's daily cap counts it."
        ),
    )
    REVUE_PICTURES_PER_STORY: int = Field(
        1,
        ge=1,
        le=3,
        description=(
            "«Papier · photos» (2026-11-20): how many generated illustrations each story gets. 1 is "
            "the story's one picture (WP-119 §8.4); 2-3 add other shots of the same story (the place "
            "wide, the thing close), each painted once and final, priced per picture like the first."
        ),
    )
    REVUE_PHOTOS_ENABLED: bool = Field(
        False,
        description=(
            "«Papier · photos» (2026-11-20): at the morning intake, look up real photos on Wikimedia "
            "Commons for each story's places and its main object (free licences only, never a "
            "portrait), and show them in the story's gallery with their credit and licence. Needs "
            "outbound access to commons.wikimedia.org and upload.wikimedia.org."
        ),
    )
    REVUE_PHOTOS_PER_STORY: int = Field(
        3,
        ge=0,
        le=6,
        description="«Papier · photos»: the most Commons photos one story keeps (one per subject).",
    )
    REVUE_ARTICLE_FETCH_ENABLED: bool = Field(
        True,
        description=(
            "WP-119 §4.1: fetch the article page to anchor claims in verbatim quotes "
            "(only quotes and a text hash are stored). Off: RSS title and summary only."
        ),
    )
    REVUE_STORIES_PER_WEEK: int = Field(
        6,
        ge=1,
        le=20,
        description="WP-119 §4.1: how many editorial dossiers the weekly intake aims to build.",
    )
    REVUE_STORIES_PER_DAY: int = Field(
        2,
        ge=1,
        le=10,
        description=(
            "WP-119 §12.2: under REVUE_CADENCE=daily, how many new stories each morning's intake "
            "builds (the kiosk shows the last seven days). Each one is painted once (~US$0.06)."
        ),
    )
    REVUE_CADENCE: str = Field(
        "weekly",
        pattern=r"^(weekly|daily)$",
        description="WP-119 §12: 'weekly' (six stories, choice on entry) or 'daily'.",
    )
    REVUE_CORRECTEUR_ENABLED: bool = Field(
        False,
        description=(
            "WP-122 B: Le Correcteur — Romy's draft seeded with the learner's own errata, "
            "marked before print (/correcteur, /revue/correcteur/*). Off: every route is a 404."
        ),
    )
    REVUE_COMPTOIR_ENABLED: bool = Field(
        False,
        description=(
            "WP-119 «Au comptoir» (owner 2026-10-19): the Papier as five short screens — read, "
            "three takes from Le Mistral's regulars, the false claim, the learner's opinion edited "
            "by Romy, the page. On: a new session whose story has takes starts there, and each "
            "morning the takes desk writes them. Off: nothing changes (no route, no field, no call)."
        ),
    )
    REVUE_POURQUOI_ENABLED: bool = Field(
        False,
        description=(
            "«Papier · Le pourquoi» (owner 2026-11-20): each of Romy's marks on «Ton avis» explains "
            "its rule in the learner's mother tongue (a hint without the answer while they fix it, "
            "the full rule and the story's own example once settled), and the slip is kept in the "
            "learner's error memory (source «revue») for La Forge. Off: the comptoir_edit prompt, "
            "its payload and the screens are exactly as before."
        ),
    )
    REVUE_TUTOR_MARKS_ENABLED: bool = Field(
        False,
        description=(
            "«Papier · La règle» (2026-11-22): every mark Romy shows passes the scene tutor's "
            "verification too (a mark it does not stand by is dropped, and the model-free edit stands "
            "in when none is left), and is tied to the app's grammar concept with its name; a mark "
            "under the day's or a recent rule says so and explains itself with the rule card's line. "
            "Off: the marks are the Papier's own, as before."
        ),
    )
    REVUE_COMPTOIR_MODEL: str = Field(
        "claude-haiku-5-5",
        description=(
            "WP-119 «Au comptoir»: the takes desk's model (one shared call per story each morning, "
            "about $0.006 a story). A Claude model needs ANTHROPIC_API_KEY. Chosen by the desk "
            "comparison of 2026-10-19 (claude-haiku-5-5 over gpt-6-luna and claude-sonnet-5-5)."
        ),
    )
    REVUE_ASSIGNMENTS_ENABLED: bool = Field(
        False,
        description=(
            "WP-119 «Le Papier · les rubriques» (owner 2026-11-20): the learner is Romy's trainee and "
            "each story is dealt one assignment it can carry («Au comptoir», «Le fil»…), never the "
            "shape of the learner's last two Papiers. On: a new session starts in the dealt "
            "assignment, and each morning the wire desk writes «Le fil» (one call per story). Off: "
            "nothing changes (no new mode, no field, no call)."
        ),
    )
    REVUE_ASSIGNMENTS_OFFERED: str = Field(
        "comptoir,titre",
        description=(
            "«Papier · le choix» (owner 2026-11-22): the assignments that are dealt, comma-separated "
            "(comptoir, fil, titre, intox, photo, micro). Only these are dealt, and only their desks are "
            "built each morning: the parked ones cost model money for nothing (first real run: «Le fil», "
            "«L'intox express», «La photo», «Le micro» flat or refused). Parked code stays, with its tests."
        ),
    )
    REVUE_PEDAGOGY_PICK_ENABLED: bool = Field(
        False,
        description=(
            "«Papier · le choix»: the stories are ranked by what the learner needs — their due words in "
            "the story's French at their band, an occasion to use the day's grammar rule (its detectors over "
            "the story), their interests (a real weight, not a tie-break) — and the assignment dealt prefers "
            "the one whose material exercises the rule. Deterministic; the pick carries a small ``why`` record. "
            "Off: the ranking by recency and the seeded deal, as before."
        ),
    )
    REVUE_CHOICE_ENABLED: bool = Field(
        False,
        description=(
            "«Papier · le choix»: a Papier opens on a front page of up to three stories (the top of the "
            "ranking, different rubrics where possible), each with its rubric and one honest line of why it "
            "is offered in the mother tongue; one tap starts it. Off: the journey's Papier starts Romy's pick "
            "and /revue shows its chooser, as before."
        ),
    )
    REVUE_MEMORY_ENABLED: bool = Field(
        False,
        description=(
            "«Papier · les rendez-vous» (owner 2026-11-21): the regulars remember. Each session gets ONE "
            "authored line (app/services/revue/souvenirs/lines.json) in the mouth of a regular, filled only "
            "from what the learner did in earlier Papiers (their side at the counter, their printed "
            "headline, their intox score, a weekday, a count); never twice the same line in a row; no model "
            "call. Off: GET /revue/sessions/{id}/souvenir is a 404 and nothing else changes."
        ),
    )
    REVUE_TROIS_MOTS_ENABLED: bool = Field(
        False,
        description=(
            "«Papier · les rendez-vous»: «Trois mots», a 30-second round on three words of the story as "
            "the first block of «La page» (match each to its picture or gloss, then one gap sentence from "
            "the story's own lead or summary; two tries; deterministic). Words the close did not keep are "
            "kept through the same path, once. Off: /revue/sessions/{id}/trois-mots is a 404."
        ),
    )
    REVUE_UNE_ENABLED: bool = Field(
        False,
        description=(
            "«Papier · les rendez-vous»: «La une de la semaine» (a front page composed only from the "
            "learner's own printed pieces of the week, /revue/une) and «La carte de presse» on the "
            "Relevé. Pure reads, no model call. Off: both routes are a 404."
        ),
    )
    REVUE_WORDS_IN_DECK_ENABLED: bool = Field(
        False,
        description=(
            "«Papier · l'écho»: words kept in a Papier (provenance kept_from_revue) count as words kept "
            "from the story: they open the next deck, the scene director may bring them back, and they "
            "are recent kept words for the planner. Off: only kept_from_story words do, as before."
        ),
    )
    REVUE_ECHO_ENABLED: bool = Field(
        False,
        description=(
            "«Papier · l'écho»: the learner's last finished Papier of the last three days (the story's "
            "headline, the desk, what they did there, who was there, the words kept, and at most two "
            "things the regulars remember of it) reaches the next day scene's director as one short "
            "block that a character who was there may mention once. Needs REVUE_ENABLED. Off: the "
            "scene context and prompt are exactly as before."
        ),
    )
    REVUE_PLANNED_STEP_ENABLED: bool = Field(
        False,
        description=(
            "Le Papier as an ordinary step of its day: on a Papier day the plan holds one optional "
            "`desk` step `papier` after the ending, priced in the day's minutes, and the player opens "
            "the Papier there (finished or skipped, it advances the day like any step). Off: the "
            "Papier is mounted after the day's ending with no minutes of its own."
        ),
    )
    REVUE_QUARTIER_AFFICHE_ENABLED: bool = Field(
        False,
        description=(
            "Le Quartier: today's Papier on the quai's Morris column (masthead, date, headline; «lu» "
            "once filed), and the poster opens the Papier. Off: the column keeps its posters."
        ),
    )
    REVUE_VOIX_ENABLED: bool = Field(
        False,
        description=(
            "«Papier · la voix» (2026-11-22): the paper is heard. The lead read by the newsroom's voice, "
            "each regular's line at the counter heard before it is read (in their own voice), and an "
            "optional one-sentence dictée from the lead. Clips are made lazily through "
            "/revue/sessions/{id}/voix/line and cached per line, voice and band pace in line_audio_clips "
            "(a second learner gets a copy, no call); synthesis also needs ATELIER_EPISODE_AUDIO_ENABLED, "
            "else the device voice reads and the text shows at once. Off: every /voix route is a 404."
        ),
    )
    VOCAB_TARGET_RETENTION: float = Field(
        0.87,
        ge=0.7,
        le=0.97,
        description=(
            "WP-115a: the probability of recalling a word when it comes due, which "
            "FSRS-4.5 schedules every vocabulary card for (owner decision 2026-09-30). "
            "Higher means more reviews: 0.90 → 0.95 roughly doubles them."
        ),
    )
    VOCAB_STORY_PILOT_ENABLED: bool = Field(
        False,
        description=(
            "WP-115e: the optional 4-week pilot. On: each learner's words are split in "
            "half by a stable hash, and only the 'story' half may be carried by the story "
            "(WP-115c); the 'cahier' half comes back in the practice and the drill only. "
            "The scheduler is one either way. Compare with scripts/vocab_retention_report.py."
        ),
    )
    ATELIER_STORY_TURN_LANES_ENABLED: bool = Field(
        True,
        description=(
            "WP-87: grade and answer a story turn in two small parallel lanes (tutor, "
            "voice) and write the ending, bookkeeping and critic in a third lane after "
            "the response. Off restores the single ACTOR + CRITIC turn."
        ),
    )
    # ---- WP-92 / WP-93: the rule in the story, words from the story (begin) ---
    ATELIER_STORY_GRAMMAR_PLAN_ENABLED: bool = Field(
        True,
        description=(
            "WP-92: hand the director today's grammar_plan (introduce, weave, allowed, "
            "avoid), require the new form once in the cast's lines with one hinted "
            "retry (then accept, woven=false), and mark it for «Rayons X»."
        ),
    )
    ATELIER_COULISSES_ENABLED: bool = Field(
        True,
        description=(
            "WP-93: on longer rhythms, write «Coulisses» after the day's scene is bound — "
            "the same evening from another cast member's view, same words, no new plot "
            "(app/services/coulisses.py). One cheap director call, after the commit."
        ),
    )
    # ---- WP-92 / WP-93 (end) ------------------------------------------------
    # ---- WP-78: a real day's worth of practice -------------------------------
    ATELIER_JOURNEY_PRACTICE_DAY_ENABLED: bool = Field(
        True,
        description=(
            "WP-78: plan each daily journey as a practice day — quick recall items "
            "(matching pairs, read-and-tap, unscramble, …) before the scene, between "
            "the scene and the reply, and one after it — inside the same stated "
            "budget. Off restores the pre-WP-78 day (scene, at most two recalls, "
            "reply, ending). Journeys already planned keep the shape they were built with."
        ),
    )
    # ---- WP-69: never lose a day (begin) -----------------------------------
    ATELIER_JOURNEY_AUTHORED_FALLBACK_ENABLED: bool = Field(
        True,
        description=(
            "When the story engine cannot write today's scene (both attempts rejected, "
            "provider down, story conflict), serve an authored scene for the learner's "
            "band instead of an 'unavailable' day. Recorded in "
            "plan_selection.generation_fallback only; the learner is not told. Off "
            "restores the pre-WP-69 honest dead end."
        ),
    )
    SCHEMA_GUARD_ENABLED: bool = Field(
        True,
        description=(
            "At startup compare the database's alembic revision with the migration head. "
            "APP_ENV=production refuses to start when they differ; other environments "
            "log loudly. /ready answers 503 while the database is behind."
        ),
    )
    # ---- WP-69 (end) -------------------------------------------------------
    # ---- WP-75: a win before an account (begin) ----------------------------
    ATELIER_JOURNEY_FIRST_DAY_AUTHORED_ENABLED: bool = Field(
        True,
        description=(
            "A learner with no completed day gets an authored first day for their "
            "band — the café at Le Mistral, two quick recall items, one reply, the "
            "cast introduced — with no model call, so it is ready the moment it is "
            "asked for. The story engine takes over from day 2. Off restores the "
            "pre-WP-75 first day (generated like any other)."
        ),
    )
    # ---- WP-75 (end) -------------------------------------------------------

    ATELIER_TEST_CLOCK_ENABLED: bool = Field(
        False,
        description=(
            "E-3: a TEST-ONLY server clock that can be advanced by whole days "
            "(POST /api/v1/dev/test-clock) so the browser walk harness plays days 2-7 in "
            "minutes. Never a product switch: the app refuses to start with it on when "
            "APP_ENV=production, and the endpoint is not mounted otherwise."
        ),
    )
    ATELIER_DAILY_JOURNEY_COHORT: str = Field(
        "",
        description="Comma-separated user emails or ids allowed into the V2 pilot.",
    )

    # ---- WP-26: latency as a product feature -----------------------------
    ATELIER_JOURNEY_PREFETCH_ENABLED: bool = Field(
        True,
        description=(
            "Generate the next journey scene ahead of time so the draft is served warm. "
            "Off means the previous behaviour exactly: generate on the request. The "
            "beat still refuses anyone outside ATELIER_DAILY_JOURNEY_COHORT and anyone "
            "already at the weekly cost guardrail."
        ),
    )
    ATELIER_JOURNEY_PREFETCH_TTL_SECONDS: int = Field(
        26 * 3600,
        ge=300,
        le=7 * 24 * 3600,
        description=(
            "How long a prefetched scene may wait to be served. Longer than a day so an "
            "overnight run still covers a late session; a scene older than this is "
            "discarded and its spend billed on the discard row."
        ),
    )
    ATELIER_JOURNEY_PREFETCH_MAX_LEARNERS: int = Field(
        25,
        ge=0,
        le=500,
        description="Hard bound on how many learners one prefetch beat may pay for.",
    )
    ATELIER_JOURNEY_PREFETCH_ACTIVE_DAYS: int = Field(
        7,
        ge=1,
        le=90,
        description="Only learners with a journey event this recent are prefetched for.",
    )
    ATELIER_STORY_ACTS: bool = Field(
        False,
        description=(
            "Phase 2 «Folge in Akten»: after the night writes a learner's page (act 1), "
            "it also writes «Le soir» and, on Intensif, «À côté», as many as the "
            "learner's rhythm and pace can play. Off: the night writes one page, as "
            "before. Who gets acts is ATELIER_STORY_ACTS_COHORT."
        ),
    )
    ATELIER_STORY_ACTS_COHORT: str = Field(
        "",
        description=(
            "Comma-separated user ids or emails the night writes acts for, or '*' for "
            "every prefetched learner. Empty: everyone in development, nobody in "
            "production (the same rule as ATELIER_DAILY_JOURNEY_COHORT)."
        ),
    )
    ATELIER_STORY_ACTS_ACCOUNTS: str = Field(
        "",
        description=(
            "Owner 2026-11-16: comma-separated user ids or emails (case-insensitive) the "
            "night writes acts for even while ATELIER_STORY_ACTS is off — the owner tries "
            "«Le soir» on his own account before any tester sees it. Names accounts only: "
            "'*' names nobody here (the global switch and its cohort are for everyone). "
            "Empty: nobody. Set in the dashboard on the API and the worker (sync: false)."
        ),
    )
    ATELIER_STORY_ACTS_DAILY_SPEND_CAP_USD: float = Field(
        0.0,
        ge=0,
        description=(
            "USER_DAILY_SPEND_CAP_USD for a learner the night writes acts for "
            "(ATELIER_STORY_ACTS and its cohort): the higher of the two holds, so the cap "
            "rises with the switch and only for those learners. Their night writes up to "
            "three pages for the day, billed on the day they are played. 0 = the plain cap; "
            "a plain cap of 0 stays off."
        ),
    )
    ATELIER_STORY_ACTS_WEEKLY_COST_GUARDRAIL_USD: float = Field(
        0.0,
        ge=0,
        description=(
            "PILOT_SERIAL_WEEKLY_COST_GUARDRAIL_USD for a learner the night writes acts "
            "for: the higher of the two holds. 0 = the plain guardrail; a plain guardrail "
            "of 0 stays off."
        ),
    )

    # ---- WP-31: rehearsing a real upcoming situation ---------------------
    ATELIER_REHEARSAL_WEEKLY_CAP: int = Field(
        2,
        ge=0,
        le=14,
        description=(
            "How many rehearsals («Répétition») one learner may start in a rolling "
            "seven days. Each one pays for a scene generation and a debrief correction, "
            "so this is a hard cost bound, not a nudge: at the cap the learner is told "
            "in French how long until the next one. 0 switches the feature off — the "
            "page then explains why rather than 500-ing."
        ),
    )

    # ---- S2.1: one stored day plan (shadow) ---------------------------------
    DAY_PLAN_STORED: bool = Field(
        False,
        description=(
            "S2.1: store the day's plan (scene, grammar, words) on the journey row when the "
            "day is planned, write each step's status from the events that already happen "
            "(journey started/paused/finished, a Forge séance finished, words done), and on "
            "every read of the day's session compare it with today's recomputed view, logging "
            "`day_plan_shadow_mismatch`. The API keeps serving the recomputed view. Off: nothing "
            "is stored or compared."
        ),
    )

    # ---- WP-34: bring your own French ------------------------------------
    ATELIER_INTAKE_ENABLED: bool = Field(
        True,
        description=(
            "Whether a learner may hand the app a real document — pasted text or a "
            "photograph — and get it read, glossed and turned into one Courrier task. "
            "Off means the page says so in French; it never 500s."
        ),
    )
    ATELIER_INTAKE_WEEKLY_CAP: int = Field(
        5,
        ge=0,
        le=50,
        description=(
            "How many artefacts one learner may submit in a rolling seven days. Each "
            "one pays for exactly one model call, so this is the volume half of the "
            "cost bound. 0 switches intake off for everybody."
        ),
    )
    ATELIER_INTAKE_WEEKLY_COST_CEILING_USD: float = Field(
        0.50,
        ge=0.0,
        description=(
            "The money half of the same bound: once a learner's intake calls have cost "
            "this much in a rolling seven days, the next submission is refused in French "
            "rather than paid for. 0.0 removes the money ceiling and leaves only the count."
        ),
    )
    ATELIER_INTAKE_VISION_MODEL: str = Field(
        "gpt-6-luna",
        description=(
            "The vision-capable model a photographed artefact is read with. It must accept "
            "OpenAI-shaped image_url content blocks; an Anthropic-primary deployment needs "
            "the block adapter written out in WP-34-INTAKE.md before it can read photos."
        ),
    )
    ATELIER_INTAKE_TEXT_MODEL: str = Field(
        "gpt-6-luna",
        description="The model a pasted (already textual) artefact is structured with.",
    )
    ATELIER_INTAKE_MAX_IMAGE_BYTES: int = Field(
        4_000_000,
        ge=10_000,
        le=20_000_000,
        description=(
            "Hard ceiling on one uploaded photograph. A learner-controlled payload sizes a "
            "paid request, so the bound is enforced before a byte reaches the provider."
        ),
    )
    ATELIER_INTAKE_MAX_TOKENS: int = Field(
        4000,
        ge=400,
        le=8000,
        description="Completion budget for the one intake call, reasoning included. Low values starve reasoning models (gpt-5, gpt-6) of content.",
    )
    ATELIER_INTAKE_TIMEOUT_SECONDS: float = Field(
        45.0,
        gt=0,
        description="Request timeout for the one intake call. A timeout is «non lu», never a fabricated reading.",
    )

    # ---- WP-L2: the syllabus ---------------------------------------------------
    ATELIER_GRAMMAR_CATALOG_VERSION: str = Field(
        "v2",
        description=(
            "WP-L2: which curated French grammar catalogue is seeded and served. "
            "'v2' (default since the 2026-10-03 content program, D3) = "
            "app/data/grammar_catalog/french_core_grammar_v2.tsv (fr-core-v2: 206 reviewed units "
            "A1.1–C1.2 with sub-bands, prerequisites, localized rules and authored "
            "rule cards); switching seeds v2, archives v1 and copies each learner's "
            "v1 progress onto the v2 unit that replaces it. 'v1' = "
            "app/data/grammar_catalog/french_core_grammar_v1.tsv (54 coarse concepts, the old product)."
        ),
    )

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parent.parent / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("OPENAI_API_BASE", "ANTHROPIC_API_BASE", mode="before")
    @classmethod
    def blank_urls_to_none(cls, value: object) -> object:
        """Treat blank optional URL settings as unset."""

        if isinstance(value, str) and not value.strip():
            return None
        return value

    @field_validator("REVUE_MIN_BAND")
    @classmethod
    def validate_revue_min_band(cls, value: str) -> str:
        """#149: a mistyped band must not silently let every learner be dealt the Papier."""

        normalized = value.strip().upper()
        if normalized not in {"A1", "A2", "B1", "B2"}:
            raise ValueError("REVUE_MIN_BAND must be one of: A1, A2, B1, B2")
        return normalized

    @field_validator("ATELIER_GOLD_MODE")
    @classmethod
    def validate_atelier_gold_mode(cls, value: str) -> str:
        """O-1: a mistyped mode must not silently switch the ledger off (or on)."""

        normalized = str(value or "").strip().lower()
        if normalized not in {"off", "shadow", "live"}:
            raise ValueError("ATELIER_GOLD_MODE must be one of: off, shadow, live")
        return normalized

    @field_validator("ATELIER_GOLD_UI")
    @classmethod
    def validate_atelier_gold_ui(cls, value: str) -> str:
        """O-2: a mistyped audience must not show l'or to everyone (or hide it)."""

        normalized = str(value or "").strip().lower()
        if normalized not in {"off", "owner", "all"}:
            raise ValueError("ATELIER_GOLD_UI must be one of: off, owner, all")
        return normalized

    @field_validator("GRAPHIC_NOVEL_IMAGE_STORAGE")
    @classmethod
    def validate_graphic_novel_image_storage(cls, value: str) -> str:
        """Restrict Feuilleton image storage to the supported backends."""

        normalized = value.strip().lower()
        if normalized not in {"data_uri", "local", "s3"}:
            raise ValueError("GRAPHIC_NOVEL_IMAGE_STORAGE must be one of: data_uri, local, s3")
        return normalized


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""

    return Settings()


settings = get_settings()
