"""«Le jour»: who in the house may be seen by the others, and the news told about them.

Only adds three tables.

Revision ID: c4a7e1f93b52
Revises: b9d2e5f70c18
Create Date: 2026-12-29
"""

from __future__ import annotations

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision = "c4a7e1f93b52"
down_revision = "b9d2e5f70c18"
branch_labels = None
depends_on = None

_JSON = postgresql.JSONB().with_variant(sa.JSON(), "sqlite")
_UUID = postgresql.UUID(as_uuid=True)


def _user(**kwargs: bool) -> sa.Column:
    return sa.Column("user_id", _UUID, sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, **kwargs)


def upgrade() -> None:
    op.create_table(
        "jour_neighbours",
        _user(primary_key=True),
        sa.Column("public_id", _UUID, nullable=False, unique=True),
        sa.Column("name", sa.String(40), nullable=False),
        sa.Column("name_key", sa.String(80), nullable=False, unique=True),
        sa.Column("joined_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("agreed", sa.String(20), nullable=False),
        sa.Column("evening_on", sa.Date(), nullable=True),
        sa.Column("memo", _JSON, nullable=False),
    )
    op.create_table(
        "jour_news",
        sa.Column("id", _UUID, primary_key=True),
        _user(),
        sa.Column("kind", sa.String(20), nullable=False),
        sa.Column("key", sa.String(80), nullable=False),
        sa.Column("payload", _JSON, nullable=False),
        sa.Column("state", sa.String(8), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("user_id", "key", name="uq_jour_news_user_key"),
    )
    op.create_index("ix_jour_news_created_at", "jour_news", ["created_at"])
    op.create_table(
        "jour_news_reads",
        sa.Column("news_id", _UUID, sa.ForeignKey("jour_news.id", ondelete="CASCADE"), primary_key=True),
        _user(primary_key=True),
        sa.Column("read_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("hat", sa.Boolean(), nullable=False),
        sa.Column("hat_told", sa.Boolean(), nullable=False),
    )
    op.create_index("ix_jour_news_reads_user_id", "jour_news_reads", ["user_id"])


def downgrade() -> None:
    op.drop_table("jour_news_reads")
    op.drop_table("jour_news")
    op.drop_table("jour_neighbours")
