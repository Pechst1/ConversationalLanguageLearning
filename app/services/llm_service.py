"""LLM service with provider fallback and cost tracking."""
from __future__ import annotations

import base64
import re
import threading
import time
import unicodedata
from collections import Counter
from collections.abc import Callable, Sequence
from dataclasses import dataclass
from difflib import SequenceMatcher
from typing import Any, ClassVar, Protocol, TypeVar

import httpx
from loguru import logger

from app.config import settings
from app.services.cast_voices import (
    ELEVEN_FORMAT,
    ELEVEN_LOUDER,
    ELEVEN_SETTINGS,
    FALLBACK_SPEECH_MODEL,
    LIVE_SPEECH_MODEL,
    provider_voice,
    speech_provider_for,
)
from app.services.mp3_gain import louder

_T = TypeVar("_T")

_AUDIO_EXTENSION_BY_MIME = {
    "audio/aac": "aac",
    "audio/flac": "flac",
    "audio/m4a": "m4a",
    "audio/mp3": "mp3",
    "audio/mp4": "mp4",
    "audio/mpeg": "mp3",
    "audio/ogg": "ogg",
    "audio/wav": "wav",
    "audio/webm": "webm",
    "audio/x-flac": "flac",
    "audio/x-m4a": "m4a",
    "audio/x-wav": "wav",
}
_AUDIO_MIME_BY_EXTENSION = {
    extension: mime_type for mime_type, extension in _AUDIO_EXTENSION_BY_MIME.items()
}
_AUDIO_MIME_BY_EXTENSION.update({"m4a": "audio/mp4", "mp3": "audio/mpeg"})


def _audio_upload_metadata(
    filename: str | None,
    content_type: str | None,
) -> tuple[str, str]:
    """Return safe multipart metadata without lying about iOS MP4 recordings."""
    mime_type = (content_type or "").partition(";")[0].strip().lower()
    extension = _AUDIO_EXTENSION_BY_MIME.get(mime_type)

    if not extension and filename:
        candidate = filename.replace("\\", "/").rsplit("/", 1)[-1].rsplit(".", 1)
        if len(candidate) == 2:
            candidate_extension = candidate[-1].lower()
            candidate_mime = _AUDIO_MIME_BY_EXTENSION.get(candidate_extension)
            if candidate_mime:
                extension = candidate_extension
                mime_type = candidate_mime

    if not extension:
        # Preserve the historical default for internal callers that do not provide metadata.
        extension = "webm"
        mime_type = "audio/webm"

    return f"audio.{extension}", mime_type


@dataclass
class LLMResult:
    """Structured response returned by the :class:`LLMService`."""

    provider: str
    model: str
    content: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    cost: float
    raw_response: dict[str, Any]
    #: The part of ``prompt_tokens`` that was written to, or read from, Anthropic's prompt cache.
    cache_write_tokens: int = 0
    cache_read_tokens: int = 0


class LLMProviderError(RuntimeError):
    """Raised when a provider returns an error response.

    ``retryable`` is true only for failures a second attempt can fix: timeouts,
    dropped connections, HTTP 429 and 5xx. A 400/401/403/404 is our request or
    our key, and asking again only pays again.
    """

    def __init__(
        self,
        message: str = "",
        *,
        status_code: int | None = None,
        retryable: bool = False,
    ) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.retryable = retryable


class ProviderCircuitOpenError(LLMProviderError):
    """The provider failed repeatedly; calls are refused until it cools down."""


class DailyBudgetReached(LLMProviderError):
    """The day's money is spent, so nobody is asked and nothing is paid (``spend_ledger``).

    A caller that can do without the provider does, as in an outage. Uncaught, it is the
    ``429 daily_budget_reached`` of every paid route (``app.main``).
    """

    def __init__(self, retry_after_seconds: int = 1) -> None:
        super().__init__("the daily budget is reached", status_code=429, retryable=False)
        self.retry_after_seconds = max(1, int(retry_after_seconds))


# ---------------------------------------------------------------------------
# WP-70 — prices. Every priced call must carry a price; an unknown model is
# billed at the highest known rate (and logged once), never at $0.
# ---------------------------------------------------------------------------

#: US$ per 1,000 tokens. Sources: the rates this table already carried, plus the
#: OpenAI list prices for the gpt-5 family members the config can select
#: (gpt-5: $1.25/$10 per 1M; gpt-5-nano: $0.05/$0.40 per 1M). The story-model
#: rows (2026-10-15, plan decisions 9 and 10) are the list prices per 1M:
#: gpt-5.5 $5/$30, gpt-6.1-sol $2/$10, gpt-6-luna $0.10/$0.50, claude-sonnet-5-5
#: and claude-sonnet-5-6 $2/$10, claude-haiku-5-5 $0.10/$0.50 (prompts up to 100K tokens; the story
#: prompts are far below that). claude-opus-5-5 $4/$20 (2026-10-31, the writer comparison
#: of story plan Phase 2).
TEXT_PRICES_PER_1K_TOKENS: dict[str, dict[str, float]] = {
    "gpt-6.1-sol": {"prompt": 0.002, "completion": 0.01},
    "gpt-6-luna": {"prompt": 0.0001, "completion": 0.0005},
    "gpt-5.5": {"prompt": 0.005, "completion": 0.03},
    "gpt-5": {"prompt": 0.00125, "completion": 0.01},
    "gpt-5-mini": {"prompt": 0.00025, "completion": 0.002},
    "gpt-5-nano": {"prompt": 0.00005, "completion": 0.0004},
    "gpt-5.4-mini": {"prompt": 0.00075, "completion": 0.0045},
    "gpt-5.4-nano": {"prompt": 0.0002, "completion": 0.00125},
    "gpt-4o-mini": {"prompt": 0.00015, "completion": 0.0006},
    "gpt-4o": {"prompt": 0.0025, "completion": 0.01},
    "gpt-3.5-turbo": {"prompt": 0.0005, "completion": 0.0015},
    "claude-haiku-5-5": {"prompt": 0.0001, "completion": 0.0005},
    "claude-sonnet-5-5": {"prompt": 0.002, "completion": 0.01},
    "claude-sonnet-5-6": {"prompt": 0.002, "completion": 0.01},
    "claude-opus-5-5": {"prompt": 0.004, "completion": 0.02},
    "claude-3-5-sonnet": {"prompt": 0.003, "completion": 0.015},
    "claude-3-sonnet": {"prompt": 0.003, "completion": 0.015},
}

#: Anthropic's prompt cache, as a multiple of the model's input price (list prices, 31 December
#: 2026): writing an entry that lives five minutes, and reading one. The newest models read
#: cheaper than the rest.
CACHE_WRITE_FACTOR = 1.25
CACHE_READ_FACTOR = 0.1
CACHE_READ_FACTORS: dict[str, float] = {
    "claude-sonnet-5-5": 0.05,
    "claude-sonnet-5-6": 0.05,
    "claude-opus-5-5": 0.05,
}

#: Speech, US$ per 1,000 input characters. ``eleven_v4_turbo`` is ElevenLabs' list
#: price (27 December 2026). ``gpt-audio-1.5`` is billed by tokens ($2.50/1M text in,
#: $64/1M audio out); 45 short French lines came to $0.129 per 1,000 characters, so
#: 0.13 is an estimate and the ledger row says so. The three OpenAI models below them
#: were shut down on 6 January 2027 and only price old rows.
TTS_PRICES_PER_1K_CHARS: dict[str, float] = {
    "eleven_v4_turbo": 0.04,
    "gpt-audio-1.5": 0.13,
    "tts-1": 0.015,
    "tts-1-hd": 0.030,
    "gpt-4o-mini-tts": 0.020,
}

#: OpenAI transcription, US$ per minute of audio (mirrors transcription_cost.py and jour/ear.py).
TRANSCRIPTION_PRICES_PER_MINUTE: dict[str, float] = {"whisper-1": 0.006, "gpt-4o-mini-transcribe": 0.003}

#: US$ per generated image at the app's default 1024px medium quality. The
#: gpt-image rate is ``GRAPHIC_NOVEL_IMAGE_COST_USD_PER_PANEL`` (the documented
#: gpt-image-2.5 price, same list price for -flare and -sunburst); dall-e-3 is
#: the standard 1024x1024 list price used by the story visualisations.
IMAGE_PRICES_PER_IMAGE: dict[str, float] = {
    "gpt-image": float(getattr(settings, "GRAPHIC_NOVEL_IMAGE_COST_USD_PER_PANEL", 0.053) or 0.053),
    "dall-e-3": 0.04,
}

#: A dated snapshot ("gpt-4o-mini-2024-07-18", "claude-3-5-sonnet-20241022",
#: "...-latest") is priced as its family. Only a date or "latest" suffix counts:
#: "gpt-5.5" must never be priced as "gpt-5".
_SNAPSHOT_SUFFIX = re.compile(r"^-(\d{4}-\d{2}-\d{2}|\d{8}|latest|preview)$")

_unknown_price_lock = threading.Lock()
_unknown_price_logged: set[str] = set()


def _log_unknown_price_once(kind: str, model: str, fallback: Any) -> None:
    key = f"{kind}:{model}"
    with _unknown_price_lock:
        if key in _unknown_price_logged:
            return
        _unknown_price_logged.add(key)
    logger.warning(
        "No {} price for model {!r}; billing it at the highest known rate {} until it is added",
        kind,
        model,
        fallback,
    )


def _lookup_price(table: dict[str, _T], model: str) -> _T | None:
    normalized = (model or "").strip().lower()
    if normalized in table:
        return table[normalized]
    best: str | None = None
    for key in table:
        if normalized.startswith(key) and _SNAPSHOT_SUFFIX.match(normalized[len(key):]):
            if best is None or len(key) > len(best):
                best = key
    return table[best] if best is not None else None


def conservative_text_price() -> dict[str, float]:
    """The highest known per-token rates, billed for a model with no price."""

    return {
        "prompt": max(rates["prompt"] for rates in TEXT_PRICES_PER_1K_TOKENS.values()),
        "completion": max(rates["completion"] for rates in TEXT_PRICES_PER_1K_TOKENS.values()),
    }


def text_price_for(model: str) -> tuple[dict[str, float], bool]:
    """``(rates per 1K tokens, known)`` for a chat model."""

    rates = _lookup_price(TEXT_PRICES_PER_1K_TOKENS, model)
    if rates is not None:
        return rates, True
    fallback = conservative_text_price()
    _log_unknown_price_once("text", model, fallback)
    return fallback, False


def estimate_text_cost_usd(
    model: str,
    prompt_tokens: int,
    completion_tokens: int,
    *,
    cache_write_tokens: int = 0,
    cache_read_tokens: int = 0,
) -> float:
    """``prompt_tokens`` are the ones paid in full: cached ones are handed over beside them."""

    rates, _known = text_price_for(model)
    read_factor = _lookup_price(CACHE_READ_FACTORS, model) or CACHE_READ_FACTOR
    prompt = (
        max(0, int(prompt_tokens or 0))
        + max(0, int(cache_write_tokens or 0)) * CACHE_WRITE_FACTOR
        + max(0, int(cache_read_tokens or 0)) * read_factor
    )
    cost = (prompt / 1000) * rates["prompt"] + (max(0, int(completion_tokens or 0)) / 1000) * rates["completion"]
    return round(cost, 6)


def estimate_tts_cost_usd(model: str, char_count: int) -> float:
    """Declared estimate for ``char_count`` synthesised characters on ``model``."""

    rate = _lookup_price(TTS_PRICES_PER_1K_CHARS, model)
    if rate is None:
        rate = max(TTS_PRICES_PER_1K_CHARS.values())
        _log_unknown_price_once("tts", model, rate)
    return round(max(0, int(char_count or 0)) / 1000.0 * rate, 6)


def _transcription_cost_usd(model: str, upload: Any, content_type: str | None) -> float:
    """What listening to ``upload`` costs: the same estimate the callers put on the ledger."""

    if not isinstance(upload, bytes | bytearray):
        return 0.0
    from app.services.audio_duration import audio_seconds
    from app.services.transcription_cost import estimate_transcription_cost_usd

    rate = _lookup_price(TRANSCRIPTION_PRICES_PER_MINUTE, model)
    if rate is None:
        rate = max(TRANSCRIPTION_PRICES_PER_MINUTE.values())
        _log_unknown_price_once("transcription", model, rate)
    content = bytes(upload)
    return estimate_transcription_cost_usd(
        len(content), content_type, measured_seconds=audio_seconds(content), usd_per_minute=rate
    )


def provider_for_model(model: str | None) -> str | None:
    """The provider that serves ``model``: a Claude model is Anthropic's, any other
    name OpenAI's (or an OpenAI-compatible gateway's). ``None`` for no model."""

    if not model:
        return None
    return "anthropic" if str(model).strip().lower().startswith("claude") else "openai"


#: gpt-6 models take ``none`` as their lowest reasoning effort and refuse
#: ``minimal``, which the gpt-5 family's fast paths send (lanes, classifiers,
#: error detection). Asked for ``minimal``, a gpt-6 model gets ``none``.
_GPT6_PREFIX = "gpt-6"


def takes_reasoning_effort(model: Any) -> bool:
    """An OpenAI reasoning model (gpt-5, gpt-6): it takes ``reasoning_effort``, and
    without one it spends a small token budget on reasoning and returns nothing."""

    return str(model or "").startswith(("gpt-5", _GPT6_PREFIX))


def fast_reply_effort(model: Any) -> dict[str, str]:
    """The call argument that keeps a short, quick reply from being spent on reasoning:
    the lowest effort for a reasoning model, nothing for a model that takes none."""

    return {"reasoning_effort": "minimal"} if takes_reasoning_effort(model) else {}


def openai_reasoning_effort(model: str, effort: str | None) -> str | None:
    if effort == "minimal" and str(model).startswith(_GPT6_PREFIX):
        return "none"
    return effort


# ---------------------------------------------------------------------------
# WP-70 — retries under one deadline, and a circuit breaker per provider.
# ---------------------------------------------------------------------------


def _note_unseen(cost_usd: float) -> None:
    """A call that was paid and gave nothing to use: the day owes it, and no caller can book it."""

    from app.services import spend_ledger

    with spend_ledger.own_books(False):
        spend_ledger.note_paid_call(cost_usd)


def _status_error(provider: str, label: str, status_code: int, message: str, body: str = "") -> LLMProviderError:
    """The error for a refused call. ``body``: the whole answer, where ``message`` is only a part."""

    from app.services.spend_ledger import note_refusal

    note_refusal(provider, status_code, body or message)
    return LLMProviderError(
        f"{label} error {status_code}: {message}",
        status_code=status_code,
        retryable=status_code == 429 or status_code >= 500,
    )


def _transport_error(provider_label: str, exc: httpx.HTTPError) -> LLMProviderError:
    kind = "timeout" if isinstance(exc, httpx.TimeoutException) else "transport error"
    return LLMProviderError(f"{provider_label} {kind}: {exc}", retryable=True)


class CircuitBreaker:
    """Open after ``threshold`` consecutive provider failures, for ``open_seconds``.

    A failure is a *call* that ended on a retryable error (timeout, connection,
    429, 5xx) after its retries — a 4xx proves the provider is up and resets the
    count. While open, calls are refused at once, so a provider outage costs a
    learner a fast fallback instead of a 90-second wait on every request. After
    the cool-down one call is let through; its failure re-opens the breaker.
    State is per process (each uvicorn worker keeps its own).
    """

    def __init__(self, name: str) -> None:
        self.name = name
        self._lock = threading.Lock()
        self._consecutive_failures = 0
        self._open_until = 0.0

    @staticmethod
    def _threshold() -> int:
        return max(1, int(getattr(settings, "LLM_CIRCUIT_BREAKER_THRESHOLD", 5) or 5))

    @staticmethod
    def _open_seconds() -> float:
        return max(0.0, float(getattr(settings, "LLM_CIRCUIT_BREAKER_OPEN_SECONDS", 60.0) or 0.0))

    def before_call(self) -> None:
        with self._lock:
            remaining = self._open_until - time.monotonic()
        if remaining > 0:
            raise ProviderCircuitOpenError(
                f"{self.name} circuit open for another {remaining:.0f}s after repeated failures",
                retryable=False,
            )

    def record_success(self) -> None:
        with self._lock:
            self._consecutive_failures = 0
            self._open_until = 0.0

    def record_failure(self) -> None:
        with self._lock:
            self._consecutive_failures += 1
            if self._consecutive_failures >= self._threshold():
                self._open_until = time.monotonic() + self._open_seconds()
                opened = True
            else:
                opened = False
        if opened:
            logger.warning(
                "LLM circuit for {} opened after {} consecutive failures",
                self.name,
                self._consecutive_failures,
            )

    @property
    def is_open(self) -> bool:
        with self._lock:
            return self._open_until > time.monotonic()


_breakers_lock = threading.Lock()
_breakers: dict[str, CircuitBreaker] = {}


def circuit_breaker_for(name: str) -> CircuitBreaker:
    with _breakers_lock:
        breaker = _breakers.get(name)
        if breaker is None:
            breaker = _breakers[name] = CircuitBreaker(name)
        return breaker


def reset_circuit_breakers() -> None:
    """Close every breaker (tests, and an operator who knows the outage ended)."""

    with _breakers_lock:
        _breakers.clear()


#: The first retry waits 1 s, then 2 s, 4 s … capped at 8 s — the old tenacity curve.
_BACKOFF_BASE_SECONDS = 1.0
_BACKOFF_MAX_SECONDS = 8.0
#: No attempt is started with less than this left on the deadline.
_MIN_ATTEMPT_SECONDS = 1.0


def call_with_retries(
    attempt: Callable[[float], _T],
    *,
    breaker: CircuitBreaker,
    attempts: int,
    deadline_seconds: float,
    backoff_base_seconds: float = _BACKOFF_BASE_SECONDS,
    sleep: Callable[[float], None] | None = None,
    price: Callable[[], float] | None = None,
) -> _T:
    """Run ``attempt(timeout)`` until it succeeds, under one total deadline.

    Every text, voice and transcription call goes through here, so this is where the day's
    budget is asked (``DailyBudgetReached`` before the provider hears of the call) and where the
    call is noted as owed. ``price`` says what an answer costs that does not carry its ``cost``.

    Only :class:`LLMProviderError` with ``retryable`` set is retried; any other
    error is raised at once. Each attempt is handed the time still left on the
    deadline as its timeout, and no retry is started (or slept towards) that
    could not finish inside it — ``attempts × request_timeout`` is gone.
    """

    from app.services.spend_ledger import ask_before_paying, note_paid_call

    breaker.before_call()
    ask_before_paying()
    total_attempts = max(1, int(attempts or 1))
    deadline = max(_MIN_ATTEMPT_SECONDS, float(deadline_seconds or 0.0))
    started = time.monotonic()
    last_error: LLMProviderError | None = None
    for index in range(1, total_attempts + 1):
        remaining = deadline - (time.monotonic() - started)
        if remaining <= 0 or (index > 1 and remaining < _MIN_ATTEMPT_SECONDS):
            break
        try:
            result = attempt(remaining)
        except LLMProviderError as exc:
            last_error = exc
            if not exc.retryable:
                # The provider answered; the request was wrong. Not an outage.
                breaker.record_success()
                raise
            if index == total_attempts:
                break
            wait = min(_BACKOFF_MAX_SECONDS, backoff_base_seconds * (2 ** (index - 1)))
            if (time.monotonic() - started) + wait + _MIN_ATTEMPT_SECONDS > deadline:
                break
            logger.warning(
                "{} attempt {}/{} failed, retrying in {:.0f}s: {}",
                breaker.name,
                index,
                total_attempts,
                wait,
                str(exc)[:200],
            )
            (sleep or time.sleep)(wait)
            continue
        breaker.record_success()
        # E1: the provider answered, so this request owes the call whatever happens next.
        note_paid_call(price() if price is not None else getattr(result, "cost", 0.0))
        return result
    breaker.record_failure()
    raise last_error or LLMProviderError(
        f"{breaker.name}: deadline of {deadline:.0f}s exhausted", retryable=True
    )


class BaseLLMProvider(Protocol):
    """Protocol shared by provider implementations."""

    name: str

    def generate(self, messages: Sequence[dict[str, str]], **kwargs: Any) -> LLMResult:  # pragma: no cover - interface definition
        """Generate a chat completion."""


@dataclass
class OpenAIProvider:
    """Generate chat completions using the OpenAI API."""

    api_key: str
    model: str
    base_url: str = "https://api.openai.com/v1"
    request_timeout: float = 30.0
    max_retries: int = 3

    name: str = "openai"

    #: WP-70: one shared table (unknown models are priced conservatively, never $0).
    COST_PER_1K_TOKENS: ClassVar[dict[str, dict[str, float]]] = TEXT_PRICES_PER_1K_TOKENS

    @property
    def breaker(self) -> CircuitBreaker:
        return circuit_breaker_for(f"{self.name}@{self.base_url}")

    def _build_headers(self) -> dict[str, str]:
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        # Optionally set organization header when supplied
        if settings and getattr(settings, "OPENAI_ORG_ID", None):  # type: ignore[truthy-bool]
            headers["OpenAI-Organization"] = settings.OPENAI_ORG_ID  # type: ignore[attr-defined]
        return headers

    def _estimate_cost(self, usage: dict[str, Any], model: str | None = None) -> float:
        return estimate_text_cost_usd(
            model or self.model,
            usage.get("prompt_tokens", 0),
            usage.get("completion_tokens", 0),
        )

    @staticmethod
    def _uses_completion_token_limit(model: str) -> bool:
        """Newer OpenAI reasoning models reject the legacy max_tokens field."""

        return takes_reasoning_effort(model)

    def generate(self, messages: Sequence[dict[str, str]], **kwargs: Any) -> LLMResult:
        """One chat completion, retried only on retryable errors.

        ``request_timeout`` is the call's *total* budget (WP-70): every attempt
        gets what is left of it. ``max_retries`` — ``LLM_MAX_RETRIES`` — is the
        total number of attempts, the first included (the old tenacity policy
        stopped after 3); ``disable_retries`` makes it one.
        """

        disable_retries = bool(kwargs.pop("disable_retries", False))
        deadline = float(kwargs.pop("request_timeout", None) or self.request_timeout)
        return call_with_retries(
            lambda remaining: self._generate_once(messages, request_timeout=remaining, **kwargs),
            breaker=self.breaker,
            attempts=1 if disable_retries else self.max_retries,
            deadline_seconds=deadline,
        )

    def _generate_once(self, messages: Sequence[dict[str, str]], **kwargs: Any) -> LLMResult:
        model = kwargs.get("model", self.model)
        payload: dict[str, Any] = {
            "model": model,
            "messages": list(messages),
        }
        if not self._uses_completion_token_limit(model):
            payload["temperature"] = kwargs.get("temperature", 0.7)
        if "response_format" in kwargs:
            payload["response_format"] = kwargs["response_format"]
        if "max_tokens" in kwargs:
            if self._uses_completion_token_limit(model):
                payload["max_completion_tokens"] = kwargs["max_tokens"]
            else:
                payload["max_tokens"] = kwargs["max_tokens"]
        if kwargs.get("reasoning_effort"):
            payload["reasoning_effort"] = openai_reasoning_effort(model, kwargs["reasoning_effort"])
        if kwargs.get("prompt_cache_key") and "api.openai.com" in self.base_url:
            # A compatible gateway may reject unknown fields; only OpenAI gets it.
            payload["prompt_cache_key"] = kwargs["prompt_cache_key"]

        request_timeout = kwargs.get("request_timeout", self.request_timeout)
        try:
            with httpx.Client(base_url=self.base_url, timeout=request_timeout) as client:
                response = client.post("/chat/completions", json=payload, headers=self._build_headers())
        except httpx.HTTPError as exc:
            raise _transport_error("OpenAI", exc) from exc

        if response.status_code >= 400:
            try:
                error_data = response.json()
                error_msg = error_data.get("error", {}).get("message", response.text)
            except Exception:
                error_msg = response.text

            # Escape braces to prevent log format errors
            safe_error_msg = str(error_msg).replace("{", "{{").replace("}", "}}")

            logger.error("OpenAI returned error", status=response.status_code, body=safe_error_msg)
            raise _status_error(self.name, "OpenAI", response.status_code, safe_error_msg, response.text)

        data = response.json()
        choice = data.get("choices", [{}])[0]
        content = choice.get("message", {}).get("content")
        if not content:
            _note_unseen(self._estimate_cost(data.get("usage") or {}, payload["model"]))
            raise LLMProviderError("OpenAI response did not include content")

        usage = data.get("usage", {})
        result = LLMResult(
            provider=self.name,
            model=payload["model"],
            content=content.strip(),
            prompt_tokens=usage.get("prompt_tokens", 0),
            completion_tokens=usage.get("completion_tokens", 0),
            total_tokens=usage.get("total_tokens", usage.get("prompt_tokens", 0) + usage.get("completion_tokens", 0)),
            cost=self._estimate_cost(usage, payload["model"]),
            raw_response=data,
        )
        logger.info(
            "OpenAI completion success",
            model=result.model,
            tokens=result.total_tokens,
            cost=result.cost,
        )
        return result

    def transcribe_audio(
        self,
        file: Any,
        *,
        filename: str | None = None,
        content_type: str | None = None,
        model: str = "whisper-1",
        language: str | None = None,
        prompt: str | None = None,
        deadline_seconds: float | None = None,
    ) -> str:
        """Transcribe audio using OpenAI (Whisper unless another model is named).

        ``deadline_seconds``: how long the caller can wait, retries included; the
        provider's own timeout where nobody says.

        Retried (WP-70 policy) only when the upload is bytes — a file object
        cannot be re-sent — and only on a retryable error.
        """
        upload_filename, upload_content_type = _audio_upload_metadata(filename, content_type)
        if isinstance(file, (bytes, bytearray)) and bytes(file[4:12]) == b"ftypM4A ":
            # Whisper checks the name against the brand: an «M4A » file named
            # audio.mp4 is refused (400) while iOS Safari's «iso5» one is accepted.
            upload_filename = "audio.m4a"

        def attempt(timeout: float) -> str:
            try:
                with httpx.Client(base_url=self.base_url, timeout=timeout) as client:
                    files = {"file": (upload_filename, file, upload_content_type)}
                    data = {"model": model, **({"language": language} if language else {}), **({"prompt": prompt} if prompt else {})}
                    response = client.post(
                        "/audio/transcriptions",
                        files=files,
                        data=data,
                        headers={"Authorization": f"Bearer {self.api_key}"},
                    )
            except httpx.HTTPError as exc:
                raise _transport_error("OpenAI Whisper", exc) from exc

            if response.status_code >= 400:
                logger.error(f"OpenAI Whisper error: status={response.status_code} body={response.text}")
                raise _status_error(self.name, "OpenAI Whisper", response.status_code, response.text)

            return response.json().get("text", "")

        return call_with_retries(
            attempt,
            breaker=self.breaker,
            attempts=self.max_retries if isinstance(file, bytes | bytearray) else 1,
            deadline_seconds=deadline_seconds or self.request_timeout,
            price=lambda: _transcription_cost_usd(model, file, content_type),
        )

    #: One deadline for a spoken line. A phone stops waiting for a live answer's voice
    #: after 6 s and shows the line; the clip is kept for the next time.
    TTS_DEADLINE_SECONDS: ClassVar[float] = 15.0

    def text_to_speech(
        self,
        text: str,
        voice: str = "sage",
        model: str = FALLBACK_SPEECH_MODEL,
        instructions: str | None = None,
    ) -> bytes:
        """One line read aloud (mp3) by an audio chat model.

        OpenAI has no speech endpoint any more: a chat model is asked to read, so it
        can also *answer* the line. Its own transcript is compared with the text, and
        a take that says something else is an error. (The transcript does not show a
        word that is only pronounced badly.)
        """
        line = re.sub(r"[<>]", " ", text)
        payload: dict[str, Any] = {
            "model": model,
            "modalities": ["text", "audio"],
            "audio": {"voice": voice, "format": "mp3"},
            "messages": [
                {"role": "system", "content": "\n".join(filter(None, (READ_ALOUD, instructions)))},
                {"role": "user", "content": f"<texte>{line}</texte>"},
            ],
        }

        def attempt(timeout: float) -> bytes:
            try:
                with httpx.Client(base_url=self.base_url, timeout=timeout) as client:
                    response = client.post("/chat/completions", json=payload, headers=self._build_headers())
            except httpx.HTTPError as exc:
                raise _transport_error("OpenAI speech", exc) from exc
            if response.status_code >= 400:
                logger.error("OpenAI speech error", status=response.status_code, body=response.text)
                raise _status_error(self.name, "OpenAI speech", response.status_code, response.text)
            try:
                spoken = response.json()["choices"][0]["message"]["audio"]
                audio = base64.b64decode(spoken["data"])
            except (KeyError, IndexError, TypeError, ValueError) as exc:
                raise LLMProviderError("OpenAI speech: the answer carries no audio") from exc
            if not _same_words(line, str(spoken.get("transcript") or "")):
                # Refused, but paid for: the request still owes it (the daily cap counts it).
                _note_unseen(estimate_tts_cost_usd(model, len(text)))
                raise LLMProviderError("OpenAI speech: other words than the line were spoken")
            logger.info("Speech generated", provider=self.name, chars=len(text), voice=voice, model=model)
            return audio

        return call_with_retries(
            attempt,
            # Its own breaker: a bad hour of the voices must not stop the written answers.
            breaker=circuit_breaker_for(f"{self.name}-speech@{self.base_url}"),
            attempts=2,
            deadline_seconds=self.TTS_DEADLINE_SECONDS,
            backoff_base_seconds=0.6,
            price=lambda: estimate_tts_cost_usd(model, len(text)),
        )


#: What an audio chat model is told before the character's own instructions.
READ_ALOUD = (
    "Tu lis à voix haute, mot pour mot, le texte placé entre <texte> et </texte>. N'ajoute rien, "
    "n'enlève rien, ne change aucun mot, ne réponds pas au texte et ne lis pas les balises."
)


_UNITS = (
    "zero un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize "
    "dix-sept dix-huit dix-neuf"
).split()
_TENS = {2: "vingt", 3: "trente", 4: "quarante", 5: "cinquante", 6: "soixante", 8: "quatre-vingt"}
#: What else a number is called in a clock time, an address or a plural.
_NUMBER_NAMES = {
    "demi": "trente", "demie": "trente", "quart": "quinze", "cents": "cent", "vingts": "vingt",
    "deuxieme": "deux", "troisieme": "trois", "quatrieme": "quatre", "cinquieme": "cinq", "sixieme": "six",
    "septieme": "sept", "huitieme": "huit", "neuvieme": "neuf", "dixieme": "dix",
}
#: «un» is an article too, and nobody says every nought, so these two are not compared.
_NUMBER_WORDS = {part for name in (*_UNITS[2:], *_TENS.values(), "cent", "mille") for part in name.split("-")}


def _spell(number: int) -> str:
    """A number as French says it, without accents: 98 is «quatre-vingt-dix-huit»."""

    if number < 20:
        return _UNITS[number]
    if number < 100:
        tens, rest = divmod(number, 10)
        if tens in (7, 9):
            tens, rest = tens - 1, rest + 10
        return _TENS[tens] + (f"-{_UNITS[rest]}" if rest else "")
    for size, name in ((1000, "mille"), (100, "cent")):
        if number >= size:
            many, rest = divmod(number, size)
            return " ".join(filter(None, (_spell(many) if many > 1 else "", name, _spell(rest) if rest else "")))
    raise AssertionError(number)


def _numbers(text: str) -> Counter[str]:
    """The number words of a sentence, whether it has them in figures or written out."""

    flat = unicodedata.normalize("NFD", text.lower())
    flat = "".join(c for c in flat if not unicodedata.combining(c))
    flat = re.sub(r"(?<=\d)\s(?=\d{3}(?!\d))", "", flat)
    flat = re.sub(r"\d+", lambda m: f" {_spell(int(m[0]))} " if len(m[0]) < 7 else f" {m[0]} ", flat)
    named = (_NUMBER_NAMES.get(word, word) for word in re.findall(r"[a-z]+|\d+", flat))
    return Counter(word for word in named if word in _NUMBER_WORDS or word.isdigit())


def _same_words(line: str, said: str) -> bool:
    """Was the line read, and nothing else? Accents, case and punctuation do not count, and a
    number («8 h 30», «12,50 €») may be written out, but it has to be the same number; a dropped,
    added or answered sentence counts."""

    def words(text: str) -> list[str]:
        flat = unicodedata.normalize("NFD", text.lower().replace("œ", "oe"))
        flat = "".join(c for c in flat if not unicodedata.combining(c))
        return re.findall(r"[a-z]+|\d+", flat)

    if _numbers(line) != _numbers(said):
        return False
    wanted, heard = words(line), words(said)
    if not any(word.isdigit() for word in wanted):
        return SequenceMatcher(None, "".join(wanted), "".join(heard), autojunk=False).ratio() >= 0.8
    # With a number: the words around it (one letter may be a unit or «M.») have to be there,
    # and there may be a few more, for the number.
    spelled = sum(2 * len(word) for word in wanted if word.isdigit())
    around = [word for word in wanted if len(word) > 1 and not word.isdigit()]
    there = sum(block.size for block in SequenceMatcher(None, around, heard, autojunk=False).get_matching_blocks())
    return there >= 0.75 * len(around) and len(heard) <= len(wanted) + spelled


#: The lines this process may ask ElevenLabs for at the same time. One phone that opens a
#: round wants a dozen words at once; what is over the subscription's limit was refused, and
#: a word came in the backup's voice (28 and 29 December 2026).
_speech_slots = threading.BoundedSemaphore(settings.ELEVENLABS_MAX_CONCURRENT)
#: What a line needs once it is its turn (a whole one takes 0.8 s): nobody waits into this.
_SPEECH_SECONDS = 1.5


@dataclass
class ElevenLabsProvider:
    """Generate speech audio using the ElevenLabs API."""

    api_key: str
    base_url: str = "https://api.elevenlabs.io/v1"

    name: str = "elevenlabs"

    @property
    def breaker(self) -> CircuitBreaker:
        return circuit_breaker_for(f"{self.name}@{self.base_url}")

    @staticmethod
    def deadline_seconds(text: str) -> float:
        """A line is there in about a second. The deadline is short, so that the backup
        can still speak before the phone stops waiting (6 s); a long narration gets more."""

        return 3.0 + max(0, len(text) - 150) / 60.0

    def text_to_speech(
        self,
        text: str,
        voice: str,
        model: str = LIVE_SPEECH_MODEL,
        instructions: str | None = None,
    ) -> bytes:
        """One line (mp3). ``voice`` is an ElevenLabs voice id, ``instructions`` a cue in
        brackets («[slowly] [ironic]»), which is acted on and not read out."""

        payload = {
            "text": f"{instructions} {text}" if instructions else text,
            "model_id": model,
            "language_code": "fr",
            "voice_settings": ELEVEN_SETTINGS,
        }

        def attempt(timeout: float) -> bytes:
            try:
                with httpx.Client(base_url=self.base_url, timeout=timeout) as client:
                    response = client.post(
                        f"/text-to-speech/{voice}?output_format={ELEVEN_FORMAT}",
                        json=payload,
                        headers={"xi-api-key": self.api_key, "Accept": "audio/mpeg"},
                    )
            except httpx.HTTPError as exc:
                raise _transport_error("ElevenLabs speech", exc) from exc
            if response.status_code >= 400:
                logger.error("ElevenLabs speech error", status=response.status_code, body=response.text)
                raise _status_error(self.name, "ElevenLabs speech", response.status_code, response.text)
            logger.info("Speech generated", provider=self.name, chars=len(text), voice=voice, model=model)
            return louder(response.content, ELEVEN_LOUDER.get(voice, 0))

        # Waiting for a free place is part of the deadline: the phone does not wait longer
        # because others are speaking. No place in time says nothing about the provider, so
        # the breaker does not hear of it; the backup speaks.
        self.breaker.before_call()
        deadline = self.deadline_seconds(text)
        started = time.monotonic()
        if not _speech_slots.acquire(timeout=deadline - _SPEECH_SECONDS):
            raise LLMProviderError("ElevenLabs speech: no free place in time", retryable=True)
        try:
            return call_with_retries(
                attempt,
                breaker=self.breaker,
                attempts=2,
                deadline_seconds=deadline - (time.monotonic() - started),
                backoff_base_seconds=0.3,
                price=lambda: estimate_tts_cost_usd(model, len(text)),
            )
        finally:
            _speech_slots.release()


#: Floor for an Anthropic call's max_tokens (see ``AnthropicProvider._generate_once``).
ANTHROPIC_MIN_MAX_TOKENS = 16000
#: The Claude 5 family takes no assistant prefill and no json_object mode: a JSON
#: call says so in the system prompt, and the answer is read as JSON by the caller.
ANTHROPIC_JSON_INSTRUCTION = (
    "Answer with exactly one JSON object and nothing else: no prose before or after it, no code fence."
)
_ANTHROPIC_EFFORTS = frozenset({"low", "medium", "high", "xhigh", "max"})


def anthropic_effort(effort: str | None) -> str | None:
    """An OpenAI reasoning effort as a Claude ``output_config.effort``: ``none`` and
    ``minimal`` become ``low``, the lowest Claude level; an unknown value is dropped."""

    if not effort:
        return None
    effort = {"none": "low", "minimal": "low"}.get(effort, effort)
    return effort if effort in _ANTHROPIC_EFFORTS else None


def _unfenced_json(content: str) -> str:
    """The JSON object in ``content``, without a code fence around it."""

    text = content.strip()
    if text.startswith("```"):
        text = text.split("\n", 1)[1] if "\n" in text else ""
        if text.rstrip().endswith("```"):
            text = text.rstrip()[:-3]
    return text.strip()


_CACHE_HERE: dict[str, Any] = {"cache_control": {"type": "ephemeral"}}


def _cached_blocks(text: str, stable_chars: int) -> list[dict[str, Any]]:
    """``text`` cut in two, with a cache breakpoint after its first ``stable_chars`` characters.
    Put together, the blocks are the text, character for character."""

    if not 0 < stable_chars < len(text):
        return [{"type": "text", "text": text}]
    return [
        {"type": "text", "text": text[:stable_chars], **_CACHE_HERE},
        {"type": "text", "text": text[stable_chars:]},
    ]


@dataclass
class AnthropicProvider:
    """Generate chat completions using the Anthropic API."""

    api_key: str
    model: str
    base_url: str = "https://api.anthropic.com/v1"
    request_timeout: float = 30.0
    max_retries: int = 3

    name: str = "anthropic"

    #: WP-70: one shared table (unknown models are priced conservatively, never $0).
    COST_PER_1K_TOKENS: ClassVar[dict[str, dict[str, float]]] = TEXT_PRICES_PER_1K_TOKENS

    @property
    def breaker(self) -> CircuitBreaker:
        return circuit_breaker_for(f"{self.name}@{self.base_url}")

    def generate(self, messages: Sequence[dict[str, str]], **kwargs: Any) -> LLMResult:
        """Same policy as :meth:`OpenAIProvider.generate`."""

        disable_retries = bool(kwargs.pop("disable_retries", False))
        deadline = float(kwargs.pop("request_timeout", None) or self.request_timeout)
        return call_with_retries(
            lambda remaining: self._generate_once(messages, request_timeout=remaining, **kwargs),
            breaker=self.breaker,
            attempts=1 if disable_retries else self.max_retries,
            deadline_seconds=deadline,
        )

    def _generate_once(self, messages: Sequence[dict[str, str]], **kwargs: Any) -> LLMResult:
        # The Claude 5 family (2026-10-15): thinking is adaptive and counts toward
        # max_tokens, so a ceiling sized for an OpenAI answer would stop mid-thought;
        # only the tokens produced are paid. A temperature other than 1 is refused,
        # so none is sent. Effort goes to output_config.
        payload: dict[str, Any] = {
            "model": kwargs.get("model", self.model),
            "max_tokens": max(int(kwargs.get("max_tokens") or 0), ANTHROPIC_MIN_MAX_TOKENS),
            "messages": [
                {"role": message["role"], "content": message["content"]}
                for message in messages
            ],
        }
        system = str(kwargs.get("system") or "")
        wants_json = (kwargs.get("response_format") or {}).get("type") in {"json_object", "json_schema"}
        if wants_json:
            system = f"{system}\n\n{ANTHROPIC_JSON_INSTRUCTION}".strip()
        if system:
            payload["system"] = system
        stable_chars = kwargs.get("cached_message_chars")
        if stable_chars is not None:
            # The same words in the same order, only cut into blocks: the system prompt is one
            # cache entry, the start of the first message another.
            if system:
                payload["system"] = [{"type": "text", "text": system, **_CACHE_HERE}]
            first = payload["messages"][0]
            first["content"] = _cached_blocks(first["content"], stable_chars)
        effort = anthropic_effort(kwargs.get("reasoning_effort"))
        if effort:
            payload["output_config"] = {"effort": effort}

        headers = {
            "x-api-key": self.api_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
        }

        request_timeout = kwargs.get("request_timeout", self.request_timeout)
        try:
            with httpx.Client(base_url=self.base_url, timeout=request_timeout) as client:
                response = client.post("/messages", json=payload, headers=headers)
        except httpx.HTTPError as exc:
            raise _transport_error("Anthropic", exc) from exc

        if response.status_code >= 400:
            logger.error("Anthropic returned error", status=response.status_code, body=response.text)
            raise _status_error(self.name, "Anthropic", response.status_code, response.text)

        data = response.json()
        usage = data.get("usage") or {}
        # ``input_tokens`` leaves out what was written to or read from the cache.
        uncached_tokens = usage.get("input_tokens", 0)
        cache_write_tokens = usage.get("cache_creation_input_tokens") or 0
        cache_read_tokens = usage.get("cache_read_input_tokens") or 0
        prompt_tokens = uncached_tokens + cache_write_tokens + cache_read_tokens
        completion_tokens = usage.get("output_tokens", 0)
        cost = estimate_text_cost_usd(
            payload["model"],
            uncached_tokens,
            completion_tokens,
            cache_write_tokens=cache_write_tokens,
            cache_read_tokens=cache_read_tokens,
        )
        stop_reason = data.get("stop_reason")
        if stop_reason == "refusal":
            _note_unseen(cost)
            raise LLMProviderError("Anthropic declined the request (stop_reason: refusal)")
        contents = data.get("content", [])
        # Thinking blocks come first and carry no answer: only text blocks are read.
        content_chunks = [chunk.get("text", "") for chunk in contents if chunk.get("type") == "text"]
        content = "\n".join(filter(None, content_chunks)).strip()
        if not content:
            _note_unseen(cost)
            raise LLMProviderError(f"Anthropic response did not include content (stop_reason: {stop_reason})")
        if wants_json:
            content = _unfenced_json(content)

        result = LLMResult(
            provider=self.name,
            model=payload["model"],
            content=content,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=prompt_tokens + completion_tokens,
            cost=cost,
            raw_response=data,
            cache_write_tokens=cache_write_tokens,
            cache_read_tokens=cache_read_tokens,
        )
        logger.info(
            "Anthropic completion success",
            model=result.model,
            tokens=result.total_tokens,
            cost=result.cost,
        )
        return result


class LLMService:
    """Coordinate chat completion requests across providers."""

    def __init__(
        self,
        providers: Sequence[BaseLLMProvider] | None = None,
        primary: str | None = None,
        secondary: str | None = None,
    ) -> None:
        if providers is not None:
            self._providers = list(providers)
        else:
            self._providers = self._build_default_providers()
        if not self._providers:
            raise ValueError("LLMService requires at least one provider")

        self._providers_by_name = {provider.name: provider for provider in self._providers}
        resolved_primary = primary or settings.PRIMARY_LLM_PROVIDER
        resolved_secondary = secondary or settings.SECONDARY_LLM_PROVIDER
        self._provider_order = self._build_order(resolved_primary, resolved_secondary)

    def _build_default_providers(self) -> list[BaseLLMProvider]:
        provider_list: list[BaseLLMProvider] = []
        if settings.OPENAI_API_KEY:
            provider_list.append(
                OpenAIProvider(
                    api_key=settings.OPENAI_API_KEY,
                    model=settings.OPENAI_MODEL,
                    base_url=str(settings.OPENAI_API_BASE or "https://api.openai.com/v1").rstrip("/"),
                    request_timeout=settings.LLM_REQUEST_TIMEOUT_SECONDS,
                    max_retries=settings.LLM_MAX_RETRIES,
                )
            )
        if settings.ANTHROPIC_API_KEY:
            provider_list.append(
                AnthropicProvider(
                    api_key=settings.ANTHROPIC_API_KEY,
                    model=settings.ANTHROPIC_MODEL,
                    base_url=str(settings.ANTHROPIC_API_BASE or "https://api.anthropic.com/v1").rstrip("/"),
                    request_timeout=settings.LLM_REQUEST_TIMEOUT_SECONDS,
                    max_retries=settings.LLM_MAX_RETRIES,
                )
            )

        if settings.ELEVENLABS_API_KEY:
            provider_list.append(
                ElevenLabsProvider(
                    api_key=settings.ELEVENLABS_API_KEY,
                )
            )
        return provider_list

    def _build_order(self, primary: str | None, secondary: str | None) -> list[BaseLLMProvider]:
        ordered: list[BaseLLMProvider] = []
        seen: set[str] = set()

        def maybe_add(name: str | None) -> None:
            if not name:
                return
            provider = self._providers_by_name.get(name)
            if provider and provider.name not in seen:
                ordered.append(provider)
                seen.add(provider.name)

        maybe_add(primary)
        maybe_add(secondary)
        for provider in self._providers:
            # Anthropic answers the calls that name a Claude model (the story steps,
            # plan decisions 9 and 10). It is a fallback for every other call only
            # when PRIMARY/SECONDARY_LLM_PROVIDER names it: a key set for the story
            # must not quietly take over the app's OpenAI failures.
            if provider.name in seen or provider.name == "anthropic":
                continue
            ordered.append(provider)
        return ordered

    def _providers_for(self, model: str | None, order: Sequence[BaseLLMProvider]) -> list[BaseLLMProvider]:
        """The providers a call may reach: a named model goes only to the provider
        that serves it (an OpenAI model name sent to Anthropic is a certain 404)."""

        owner = provider_for_model(model)
        if owner is None:
            return list(order)
        if owner == "anthropic":
            provider = self._providers_by_name.get("anthropic")
            if provider is None:
                raise LLMProviderError(f"No Anthropic provider for model {model!r}: ANTHROPIC_API_KEY is not set")
            return [provider]
        return [provider for provider in order if provider.name != "anthropic"]

    def generate_chat_completion(
        self,
        messages: Sequence[dict[str, str]],
        *,
        temperature: float = 0.7,
        max_tokens: int = 512,
        response_format: dict[str, Any] | None = None,
        system_prompt: str | None = None,
        model: str | None = None,
        request_timeout: float | None = None,
        disable_retries: bool = False,
        reasoning_effort: str | None = None,
        max_provider_attempts: int | None = None,
        prompt_cache_key: str | None = None,
        cached_message_chars: int | None = None,
    ) -> LLMResult:
        """Generate a chat completion using the configured providers.

        ``prompt_cache_key`` (WP-87) is forwarded to api.openai.com only: it routes
        requests that share a static prefix to the same prompt cache.

        ``cached_message_chars`` switches Anthropic's prompt cache on for this call, and
        is forwarded to Anthropic only: the system prompt is kept for five minutes, and so
        are the first so many characters of the first message.
        """

        errors: list[str] = []
        providers = self._providers_for(model, self._provider_order)
        if max_provider_attempts is not None:
            providers = providers[: max(1, max_provider_attempts)]
        for provider in providers:
            if not hasattr(provider, "generate"):
                continue
            payload_kwargs: dict[str, Any] = {
                "temperature": temperature,
                "max_tokens": max_tokens,
            }
            # Anthropic reads it as "answer in JSON" (no json_object mode there).
            if response_format and provider.name in {"openai", "anthropic"}:
                payload_kwargs["response_format"] = response_format
            if model and provider.name == "openai":
                payload_kwargs["model"] = model
            elif model:
                payload_kwargs["model"] = model
            if request_timeout is not None:
                payload_kwargs["request_timeout"] = request_timeout
            if disable_retries:
                payload_kwargs["disable_retries"] = True
            if reasoning_effort:
                payload_kwargs["reasoning_effort"] = reasoning_effort
            if prompt_cache_key and provider.name == "openai":
                payload_kwargs["prompt_cache_key"] = prompt_cache_key
            if cached_message_chars is not None and provider.name == "anthropic":
                payload_kwargs["cached_message_chars"] = cached_message_chars
            if system_prompt and provider.name == "anthropic":
                payload_kwargs["system"] = system_prompt
            provider_messages = messages
            if system_prompt and provider.name == "openai":
                provider_messages = [{"role": "system", "content": system_prompt}, *messages]
            try:
                result = provider.generate(provider_messages, **payload_kwargs)
                logger.debug(
                    "LLM provider success",
                    provider=provider.name,
                    tokens=result.total_tokens,
                    cost=result.cost,
                )
                return result
            except DailyBudgetReached:
                raise  # the next provider costs money too
            except Exception as exc:  # pragma: no cover - defensive logging path
                logger.warning(
                    "LLM provider failure ({}): {}", provider.name, str(exc)[:300]
                )
                errors.append(f"{provider.name}: {exc}")
                continue
        raise LLMProviderError("; ".join(errors))

    def generate_error_detection(
        self,
        messages: Sequence[dict[str, str]],
        *,
        temperature: float = 0.1,
        max_tokens: int = 800,
        model: str | None = None,
        response_format: dict[str, Any] | None = None,
        system_prompt: str | None = None,
        request_timeout: float | None = None,
        disable_retries: bool = False,
        reasoning_effort: str | None = None,
    ) -> LLMResult:
        """Generate error detection using the dedicated error detection model.
        
        Uses the configured correction model for better grammar analysis.
        """
        errors: list[str] = []
        for provider in self._providers_for(model, self._provider_order):
            if not hasattr(provider, "generate"):
                continue
            payload_kwargs: dict[str, Any] = {
                "temperature": temperature,
                "max_tokens": max_tokens,
            }
            # Use the error detection model if available for OpenAI
            if provider.name == "openai":
                payload_kwargs["model"] = model or settings.OPENAI_ERROR_DETECTION_MODEL
                if response_format:
                    payload_kwargs["response_format"] = response_format
                # gpt-5 class models bill reasoning against the completion
                # ceiling: with no effort set they burned the whole budget and
                # returned empty content, so every detection call raised and the
                # spoken session silently reported zero mistakes.
                if not reasoning_effort and OpenAIProvider._uses_completion_token_limit(
                    str(payload_kwargs["model"])
                ):
                    payload_kwargs["reasoning_effort"] = "minimal"
            elif model:
                payload_kwargs["model"] = model
            if response_format and provider.name == "anthropic":
                payload_kwargs["response_format"] = response_format
            if request_timeout is not None:
                payload_kwargs["request_timeout"] = request_timeout
            if disable_retries:
                payload_kwargs["disable_retries"] = True
            if reasoning_effort:
                payload_kwargs["reasoning_effort"] = reasoning_effort
            
            if system_prompt and provider.name == "anthropic":
                payload_kwargs["system"] = system_prompt
            
            provider_messages = messages
            if system_prompt and provider.name == "openai":
                provider_messages = [{"role": "system", "content": system_prompt}, *messages]
            
            try:
                result = provider.generate(provider_messages, **payload_kwargs)
                logger.debug(
                    "Error detection LLM success",
                    provider=provider.name,
                    model=result.model,
                    tokens=result.total_tokens,
                    cost=result.cost,
                )
                return result
            except DailyBudgetReached:
                raise
            except Exception as exc:
                logger.warning("Error detection LLM failure", provider=provider.name, error=str(exc))
                errors.append(f"{provider.name}: {exc}")
                continue
        raise LLMProviderError("; ".join(errors))

    def transcribe_audio(
        self,
        file: Any,
        *,
        filename: str | None = None,
        content_type: str | None = None,
        **how: Any,
    ) -> str:
        """Transcribe audio using the primary provider (must be OpenAI)."""
        # Find OpenAI provider
        openai_provider = next((p for p in self._providers if isinstance(p, OpenAIProvider)), None)
        if not openai_provider:
            raise LLMProviderError("OpenAI provider not configured for transcription")
        
        return openai_provider.transcribe_audio(
            file,
            filename=filename,
            content_type=content_type,
            **how,
        )

    def text_to_speech(
        self,
        text: str,
        voice: str = "sage",
        model: str | None = None,
        instructions: str | None = None,
    ) -> bytes:
        """One line spoken by exactly this model; the model names its provider.

        ``voice`` is one of our own names (:mod:`app.services.cast_voices`); the
        provider's voice is looked up here. There is no second try with another model:
        that, and what it costs, is :func:`app.services.episode_audio.speak_text`.
        """
        model = model or LIVE_SPEECH_MODEL
        wanted = ElevenLabsProvider if speech_provider_for(model) == "elevenlabs" else OpenAIProvider
        provider = next((p for p in self._providers if isinstance(p, wanted)), None)
        if provider is None:
            raise LLMProviderError(f"No provider configured for speech model {model!r}")
        return provider.text_to_speech(
            text, voice=provider_voice(voice, model), model=model, instructions=instructions
        )


__all__ = [
    "CircuitBreaker",
    "IMAGE_PRICES_PER_IMAGE",
    "LLMProviderError",
    "LLMResult",
    "LLMService",
    "ProviderCircuitOpenError",
    "TEXT_PRICES_PER_1K_TOKENS",
    "TRANSCRIPTION_PRICES_PER_MINUTE",
    "TTS_PRICES_PER_1K_CHARS",
    "call_with_retries",
    "circuit_breaker_for",
    "conservative_text_price",
    "estimate_text_cost_usd",
    "estimate_tts_cost_usd",
    "fast_reply_effort",
    "provider_for_model",
    "reset_circuit_breakers",
    "text_price_for",
]
