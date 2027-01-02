"""Tell the owner when the money or a provider runs out (``app/services/owner_alert.py``)."""
from loguru import logger

from app.celery_app import celery_app
from app.db.session import SessionLocal
from app.services import owner_alert


@celery_app.task(name="app.tasks.owner_alert.tell_the_owner", ignore_result=True, expires=540)
def tell_the_owner() -> int:
    """How many mails went out. Without ``OWNER_ALERT_EMAIL`` nothing is asked and nothing sent."""

    if not owner_alert.address():
        return 0
    with SessionLocal() as db:
        try:
            owner_alert.watch_the_day(db)
        except Exception as exc:  # noqa: BLE001 - what is known already still goes out
            db.rollback()
            logger.error("The day's spending could not be read: {}", type(exc).__name__)
        return owner_alert.send_due(db)
