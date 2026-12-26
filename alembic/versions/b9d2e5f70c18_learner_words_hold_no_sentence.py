"""A catalogue row out of a learner's text holds the word and its meaning.

The rows ``intake`` and ``error_memory`` enter carry no example sentence and no note any
more (``app.services.vocabulary.LEARNER_WORD_TAGS``); this makes the stored ones equal.
Changes rows, no schema.

Revision ID: b9d2e5f70c18
Revises: a3f8c1d6e4b7
Create Date: 2026-12-26
"""

from __future__ import annotations

import sqlalchemy as sa

from alembic import op

revision = "b9d2e5f70c18"
down_revision = "a3f8c1d6e4b7"
branch_labels = None
depends_on = None

WORDS = sa.table(
    "vocabulary_words",
    sa.column("topic_tags", sa.Text()),
    sa.column("example_sentence", sa.Text()),
    sa.column("example_translation", sa.Text()),
    sa.column("usage_notes", sa.Text()),
)


def upgrade() -> None:
    tags = sa.func.coalesce(sa.cast(WORDS.c.topic_tags, sa.Text()), "")
    op.execute(
        sa.update(WORDS)
        .where(sa.or_(tags.like("%learner_artefact%"), tags.like("%error_memory%")))
        .values(example_sentence=None, example_translation=None, usage_notes=None)
    )


def downgrade() -> None:
    """Nothing to undo: the schema is the same."""
