"""One mail to the owner when the money or a provider runs out.

Without it nobody notices until the characters turn quiet: every caller has something to fall
back on, and the reason stands only in the log. There are two kinds of cause:

* a provider refuses for lack of credit, or because of the key. Every call that is refused
  passes :func:`app.services.spend_ledger.note_refusal`; the work it belongs to writes the cause
  down when it is over, so no learner waits for it;
* the service's own day (``SERVICE_DAILY_SPEND_CAP_USD``): half of it is used before noon in
  Berlin, or all of it. :func:`watch_the_day` looks every ten minutes, in the worker.

**Once per cause and day.** A cause is one ``owner_alert`` row of the event ledger whose primary
key is made from the cause and its day (the owner's in Berlin; for the limit the limit's own, UTC), so the database itself refuses the second one. (The
mail outbox holds mail *to an account*; the owner's address is a setting and need not be one.)

The worker sends, over the SMTP the app already has, to ``OWNER_ALERT_EMAIL``. With the setting
empty nothing is sent. A mail the server did not take is tried again, for about ten hours and ever more rarely, each
time under the same ``Message-ID``: should the first have arrived after all, a mailbox can tell
that the second is the same.

Neither the row nor the mail says who was playing or what they wrote, or repeats a word of the
provider's answer. Never report any of this where the public reads: an issue, a run log.
"""
from __future__ import annotations

import uuid
from datetime import UTC, datetime, timedelta
from email.message import EmailMessage
from email.utils import parseaddr
from zoneinfo import ZoneInfo

from loguru import logger
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import settings
from app.db.models.pilot_event import PilotEvent

ALERT_EVENT_TYPE = "owner_alert"

CREDIT = "credit"
KEY = "key"
HALF_BY_NOON = "half_by_noon"
ALL_USED = "all_used"
#: The «provider» of the two causes that are about our own limit.
SERVICE = "service"

#: After 5, 10, 20 … minutes: the eighth comes ten hours after the first.
MAX_ATTEMPTS = 8
#: Two workers run side by side during a deploy: what one has just tried the other leaves alone.
_RETRY_AFTER = timedelta(minutes=5)
#: A cause older than this is not news any more.
_NEWS_FOR = timedelta(hours=24)
_OWNER_ZONE = ZoneInfo("Europe/Berlin")

#: How the three providers say that an account has no money left, or has reached the limit set in
#: it. Two of them send it as the 429 of an ordinary rate limit, so the status is not enough.
_NO_CREDIT = (
    "insufficient_quota", "credit_balance_exhausted", "exceeded your current quota", "billing_hard_limit",
    "billing hard limit", "usage_limit_exceeded", "billing_not_active", "account is not active",  # OpenAI
    "billing_error", "credit balance is too low", "your specified api usage limits",
    "your specified workspace api usage limits", "reached your api usage limits",  # Anthropic
    "spend_limit_",  # both: organization_spend_limit_exceeded, enforced_spend_limit_reached
    "quota_exceeded", "insufficient_credits", "payment_issue",  # ElevenLabs, whose status for it is 401
)
#: The same for an account or a key that may not (any more), where the status is not a 401.
_NO_RIGHT = ("organization has been disabled", "does not have permission", "permission_error", "missing_permissions",
             "does not have access to model")


def refusal_reason(status_code: int, body: str) -> str | None:
    """:data:`CREDIT`, :data:`KEY`, or ``None`` for a refusal that is not the owner's to repair."""

    if status_code not in (400, 401, 402, 403, 429):
        return None
    said = (body or "").lower()
    if status_code == 402 or any(sign in said for sign in _NO_CREDIT):
        return CREDIT
    if status_code == 401 or (status_code in (400, 403) and any(sign in said for sign in _NO_RIGHT)):
        return KEY
    return None


def address() -> str:
    return (settings.OWNER_ALERT_EMAIL or "").strip()


def note(db: Session, provider: str, reason: str, *, now: datetime | None = None) -> bool:
    """Write a cause down, and commit. ``False``: it is known today already."""

    moment = (now or datetime.now(UTC)).astimezone(UTC)
    day = moment.astimezone(UTC if provider == SERVICE else _OWNER_ZONE).date()
    key = uuid.uuid5(uuid.NAMESPACE_URL, f"atelier:{ALERT_EVENT_TYPE}:{provider}:{reason}:{day}")
    if db.scalar(select(PilotEvent.id).where(PilotEvent.id == key)) is not None:
        return False
    db.add(
        PilotEvent(
            id=key,
            event_type=ALERT_EVENT_TYPE,
            entity_type="provider",
            entity_id=provider,
            payload={"provider": provider, "reason": reason, "attempts": 0},
            occurred_at=moment,
        )
    )
    try:
        db.commit()
    except IntegrityError:  # somebody was quicker
        db.rollback()
        return False
    logger.error("The owner has to know: {} ({})", provider, reason)
    return True


def watch_the_day(db: Session, *, now: datetime | None = None) -> None:
    """Is half of the service's day used before noon, or all of it at any hour?"""

    from app.services import spend_guard, spend_ledger

    cap = spend_guard.service_daily_cap_usd()
    if cap <= 0:
        return
    moment = (now or datetime.now(UTC)).astimezone(UTC)
    used, next_call = spend_guard.service_spend_today_usd(db, now=moment), 0.0
    if spend_ledger.enabled():
        used += spend_ledger.outstanding_usd(db, now=moment)
        next_call = spend_ledger.request_bound_usd()
    here = moment.astimezone(_OWNER_ZONE)
    if used + next_call > cap or used >= cap:  # as ``spend_ledger.reserve`` refuses
        note(db, SERVICE, ALL_USED, now=moment)
    # The limit's day begins at midnight UTC. Before that it is already tomorrow in Berlin,
    # and what is counted is a whole day.
    elif used >= cap / 2 and here.hour < 12 and here.date() == moment.date():
        note(db, SERVICE, HALF_BY_NOON, now=moment)


def send_due(db: Session, *, now: datetime | None = None) -> int:
    """Send what has not gone out yet. The attempt is written down before it is made."""

    from app.services.mail_outbox import send_message

    to = address()
    if not to:
        return 0
    moment = (now or datetime.now(UTC)).astimezone(UTC)
    waiting = [
        row.id
        for row in db.scalars(
            select(PilotEvent).where(
                PilotEvent.event_type == ALERT_EVENT_TYPE, PilotEvent.occurred_at >= moment - _NEWS_FOR
            )
        )
        if _is_due(row, moment)
    ]
    sent = 0
    for alert_id in waiting:
        row = db.scalar(
            select(PilotEvent)
            .where(PilotEvent.id == alert_id)
            .with_for_update(skip_locked=True)
            .execution_options(populate_existing=True)
        )
        if row is None or not _is_due(row, moment):
            db.rollback()
            continue
        tried = {**row.payload, "attempts": int(row.payload.get("attempts") or 0) + 1, "tried_at": moment.isoformat()}
        row.payload = tried
        message = _message(row, to)
        db.commit()
        if send_message(message, kind=ALERT_EVENT_TYPE):
            row.payload = {**tried, "sent": True}
            db.commit()
            sent += 1
    return sent


def _is_due(row: PilotEvent, now: datetime) -> bool:
    said = row.payload or {}
    attempts = int(said.get("attempts") or 0)
    if said.get("sent") or attempts >= MAX_ATTEMPTS:
        return False
    tried_at = said.get("tried_at")
    return not tried_at or now - datetime.fromisoformat(tried_at) >= _RETRY_AFTER * 2 ** (attempts - 1)


# -- what the mail says -----------------------------------------------------------------

#: The name, what goes quiet without it, and where its account is.
_PROVIDERS = {
    "anthropic": ("Anthropic", "Die Figuren haben nur noch Ersatztexte oder bleiben still.", "console.anthropic.com → Billing"),
    "openai": (
        "OpenAI",
        "Gesprochenes wird nicht mehr erkannt, Bilder und ein Teil der Antworten fehlen.",
        "platform.openai.com → Settings → Billing",
    ),
    "elevenlabs": (
        "ElevenLabs",
        "Die Figuren sprechen mit der Ersatzstimme von OpenAI.",
        "elevenlabs.io → Subscription",
    ),
}
_KEY_PLACE = "dort unter «API Keys» und bei Render die Einstellung mit dem Schlüssel, beim Server und beim Worker"


def _words(provider: str, reason: str) -> tuple[str, str]:
    if provider == SERVICE:
        cap = float(settings.SERVICE_DAILY_SPEND_CAP_USD or 0.0)
        if reason == ALL_USED:
            return (
                "Das Tageslimit ist aufgebraucht",
                f"Das Limit von {cap:.2f} $ für alle zusammen ist für heute aufgebraucht. Bis Mitternacht UTC "
                "(1 Uhr, im Sommer 2 Uhr in Berlin) antwortet keine KI mehr; die Figuren haben nur Ersatztexte.\n\n"
                "Nachsehen: bei den Anbietern, was heute so viel gekostet hat. Das Limit heißt bei Render "
                "SERVICE_DAILY_SPEND_CAP_USD.",
            )
        return (
            "Das halbe Tageslimit ist schon am Vormittag weg",
            f"Vor 12 Uhr ist schon die Hälfte des Limits von {cap:.2f} $ für alle zusammen verbraucht. Noch läuft "
            "alles. Geht es so weiter, antwortet am Abend keine KI mehr.\n\n"
            "Nachsehen: Spielen heute viel mehr Leute als sonst? Wenn nicht, läuft etwas im Kreis.",
        )
    name, quiet, place = _PROVIDERS.get(provider, (provider, "Ein Teil der Antworten fehlt.", "das Konto beim Anbieter"))
    if reason == CREDIT:
        return (
            f"{name}: kein Guthaben mehr",
            f"{name} lehnt Anfragen ab, weil Guthaben fehlt, ein Limit im Konto erreicht ist oder eine "
            f"Zahlung nicht durchging. {quiet}\n\n"
            f"Nachsehen und aufladen: {place}",
        )
    return (
        f"{name}: der Schlüssel wird abgelehnt",
        f"{name} nimmt den Schlüssel der App nicht an, ihm fehlt ein Recht oder das Konto ist gesperrt. "
        f"{quiet}\n\n"
        f"Nachsehen: {place.split(' → ')[0]}, {_KEY_PLACE}.",
    )


def _message(row: PilotEvent, to: str) -> EmailMessage:
    provider, reason = str(row.payload.get("provider")), str(row.payload.get("reason"))
    subject, text = _words(provider, reason)
    seen = row.occurred_at if row.occurred_at.tzinfo else row.occurred_at.replace(tzinfo=UTC)
    message = EmailMessage()
    message["Subject"] = f"L’Atelier: {subject}"
    message["From"] = settings.SMTP_FROM_EMAIL or ""
    message["To"] = to
    home = parseaddr(settings.SMTP_FROM_EMAIL or "")[1].partition("@")[2] or "localhost"
    message["Message-ID"] = f"<{ALERT_EVENT_TYPE}.{row.id}@{home}>"
    message.set_content(
        f"{text}\n\nZum ersten Mal bemerkt: {seen.astimezone(_OWNER_ZONE):%d.%m.%Y, %H:%M} Uhr. "
        "Zu dieser Ursache kommt heute keine weitere Nachricht."
    )
    return message


__all__ = [
    "ALERT_EVENT_TYPE",
    "address",
    "note",
    "refusal_reason",
    "send_due",
    "watch_the_day",
]
