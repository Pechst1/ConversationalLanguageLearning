"""Tell the owner when the money or a provider runs out (``app/services/owner_alert.py``)."""
from app.celery_app import celery_app
from app.db.session import SessionLocal
from app.services import owner_alert


@celery_app.task(name="app.tasks.owner_alert.tell_the_owner", ignore_result=True, expires=540)
def tell_the_owner() -> int:
    """How many mails went out. Without ``OWNER_ALERT_EMAIL`` nothing is asked and nothing sent."""

    if not owner_alert.address():
        return 0
    with SessionLocal() as db:
        owner_alert.watch_the_day(db)
        return owner_alert.send_due(db)
