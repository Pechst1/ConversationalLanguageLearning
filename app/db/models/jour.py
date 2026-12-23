"""«Le jour»: how far a learner is in the story, kept with their account."""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, ForeignKey, Integer
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func
from sqlalchemy.types import JSON

from app.db.base import Base

_JSON = JSONB().with_variant(JSON(), "sqlite")


class JourState(Base):
    """One row per learner (:mod:`app.services.jour.etat`)."""

    __tablename__ = "jour_states"

    user_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    #: What the session remembers (``web-frontend/components/jour/carnet.ts``, ``Etat``): the days
    #: played, the decisions, the learner's own sentences somebody comes back to.
    etat: Mapped[dict[str, Any]] = mapped_column(_JSON, nullable=False, default=dict)
    #: Goes up with every write, so that a second phone cannot overwrite what it has not seen.
    rev: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    #: Episode → what the learner understood and wrote the first time, and where they stood that day.
    bilans: Mapped[dict[str, Any]] = mapped_column(_JSON, nullable=False, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now())


__all__ = ["JourState"]
