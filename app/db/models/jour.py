"""«Le jour»: how far a learner is in the story, and what the learners of the house see of each other."""
from __future__ import annotations

import uuid
from datetime import date, datetime
from typing import Any

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, String, UniqueConstraint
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


class JourNeighbour(Base):
    """A learner whom the others in the house may see (:mod:`app.services.jour.voisins`): there from the day they
    said yes until the day they leave. Whoever has no row here is seen by nobody and nothing about them is noted."""

    __tablename__ = "jour_neighbours"

    user_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    #: What the others are told instead of the account's id.
    public_id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), nullable=False, unique=True, default=uuid.uuid4)
    #: The name they chose for the others, and the same one folded: nobody has a name twice.
    name: Mapped[str] = mapped_column(String(40), nullable=False)
    name_key: Mapped[str] = mapped_column(String(80), nullable=False, unique=True)
    joined_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    #: The version of the privacy text they had in front of them.
    agreed: Mapped[str] = mapped_column(String(20), nullable=False)
    #: The learner's own day on which somebody last told them something.
    evening_on: Mapped[date | None] = mapped_column(Date, nullable=True)
    #: What has been looked at already, so that nothing is told twice; read by :mod:`app.services.jour.voisins` alone.
    memo: Mapped[dict[str, Any]] = mapped_column(_JSON, nullable=False, default=dict)


class JourNews(Base):
    """Something about a neighbour that somebody of the house may tell the others."""

    __tablename__ = "jour_news"
    __table_args__ = (UniqueConstraint("user_id", "key", name="uq_jour_news_user_key"),)

    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    kind: Mapped[str] = mapped_column(String(20), nullable=False)
    #: What it is about, once for each learner: ``passe:canal:gus``.
    key: Mapped[str] = mapped_column(String(80), nullable=False)
    #: Which of the written lines it is (``app/data/jour/voisins.json``); never a word of the learner's.
    payload: Mapped[dict[str, Any]] = mapped_column(_JSON, nullable=False, default=dict)
    #: ``open``: may be told. ``ask``: only once its own learner has said yes. ``kept``: they said no.
    state: Mapped[str] = mapped_column(String(8), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)


class JourNewsRead(Base):
    """Who has been told which news, and whether they raised their hat."""

    __tablename__ = "jour_news_reads"

    news_id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("jour_news.id", ondelete="CASCADE"), primary_key=True)
    user_id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True, index=True)
    read_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    hat: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    #: The one the hat was raised to has heard of it.
    hat_told: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)


__all__ = ["JourNeighbour", "JourNews", "JourNewsRead", "JourState"]
