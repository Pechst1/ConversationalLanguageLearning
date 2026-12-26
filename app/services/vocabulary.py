"""Service helpers for vocabulary endpoints."""
from __future__ import annotations

import unicodedata
import uuid
from typing import Any

from sqlalchemy import Text, and_, cast, func, or_, select
from sqlalchemy.orm import Session

from app.db.models.progress import UserVocabularyProgress
from app.db.models.session import WordInteraction
from app.db.models.vocabulary import VocabularyWord

#: Rows that came out of one learner's own texts (a document they brought in, a mistake,
#: a gap in a sentence). The catalogue is shared, so such a row holds a word and its
#: meaning and no sentence, and it is shown only to learners who have a card for it or have met it.
LEARNER_WORD_TAGS = ("learner_artefact", "error_memory", "atelier-gap")


def from_the_catalogue() -> Any:
    """SQL condition: a word of the catalogue, not one out of a learner's own text."""

    tags = func.coalesce(cast(VocabularyWord.topic_tags, Text), "")
    return and_(*(tags.notlike(f"%{tag}%") for tag in LEARNER_WORD_TAGS))


def shown_to(viewer_id: uuid.UUID | None) -> Any:
    """SQL condition: the catalogue, and the words this learner has a card for or has met."""

    if viewer_id is None:
        return from_the_catalogue()
    own = select(UserVocabularyProgress.word_id).where(UserVocabularyProgress.user_id == viewer_id)
    met = select(WordInteraction.word_id).where(WordInteraction.user_id == viewer_id)
    return or_(from_the_catalogue(), VocabularyWord.id.in_(own), VocabularyWord.id.in_(met))


def is_shown_to(db: Session, word_id: int, viewer_id: uuid.UUID | None) -> bool:
    """Whether a word id that came in with a request is one this learner may use."""

    return db.scalar(select(VocabularyWord.id).where(VocabularyWord.id == word_id, shown_to(viewer_id))) is not None


def outgoing_tags(word: Any) -> list[str]:
    """The row's topics as a page gets them: that it came from a learner's text stays here."""

    tags = [str(tag) for tag in (word.topic_tags or [])]
    return [] if set(tags) & set(LEARNER_WORD_TAGS) else tags


class VocabularyNotFoundError(ValueError):
    """Raised when a vocabulary item cannot be located."""


class VocabularyService:
    """Provide querying utilities for vocabulary datasets."""

    def __init__(self, db: Session):
        self.db = db

    def list_words(
        self,
        *,
        language: str | None,
        limit: int,
        offset: int,
        search: str | None = None,
        viewer_id: uuid.UUID | None = None,
    ) -> list[VocabularyWord]:
        """Return a slice of vocabulary ordered by frequency rank."""

        stmt = self._filtered_select(language=language, search=search).where(shown_to(viewer_id)).order_by(
            VocabularyWord.frequency_rank.asc().nullslast(),
            VocabularyWord.id.asc(),
        )
        stmt = stmt.offset(offset).limit(limit)
        return list(self.db.scalars(stmt))

    def count_words(
        self, *, language: str | None, search: str | None = None, viewer_id: uuid.UUID | None = None
    ) -> int:
        """Return the number of vocabulary items matching the filter."""

        stmt = select(func.count()).select_from(VocabularyWord).where(shown_to(viewer_id))
        if language:
            stmt = stmt.where(VocabularyWord.language == language)
        search_filter = self._search_filter(search)
        if search_filter is not None:
            stmt = stmt.where(search_filter)
        return int(self.db.scalar(stmt) or 0)

    def _filtered_select(self, *, language: str | None, search: str | None = None):
        stmt = select(VocabularyWord)
        if language:
            stmt = stmt.where(VocabularyWord.language == language)
        search_filter = self._search_filter(search)
        if search_filter is not None:
            stmt = stmt.where(search_filter)
        return stmt

    @staticmethod
    def _search_filter(search: str | None):
        value = (search or "").strip()
        if not value:
            return None
        normalized = _normalize(value)
        like = f"%{value.lower()}%"
        normalized_like = f"%{normalized}%"
        return or_(
            func.lower(VocabularyWord.word).like(like),
            VocabularyWord.normalized_word.like(normalized_like),
            func.lower(func.coalesce(VocabularyWord.german_translation, "")).like(like),
            func.lower(func.coalesce(VocabularyWord.english_translation, "")).like(like),
            func.lower(func.coalesce(VocabularyWord.french_translation, "")).like(like),
            func.lower(func.coalesce(VocabularyWord.definition, "")).like(like),
        )

    def get_word(self, word_id: int, *, viewer_id: uuid.UUID | None = None) -> VocabularyWord:
        """Retrieve a single vocabulary word by identifier."""

        word = self.db.scalars(
            select(VocabularyWord).where(VocabularyWord.id == word_id, shown_to(viewer_id))
        ).first()
        if not word:
            raise VocabularyNotFoundError("Vocabulary word not found")
        return word

    def lookup_word(
        self, *, term: str, language: str | None = None, viewer_id: uuid.UUID | None = None
    ) -> VocabularyWord:
        """Return the first vocabulary entry matching the supplied surface form."""

        value = term.strip().lower()
        if not value:
            raise VocabularyNotFoundError("Vocabulary word not found")

        shown = shown_to(viewer_id)
        stmt = select(VocabularyWord).where(func.lower(VocabularyWord.word) == value, shown)
        if language:
            stmt = stmt.where(VocabularyWord.language == language)

        word = self.db.scalars(stmt.limit(1)).first()
        if not word:
            stmt = select(VocabularyWord).where(VocabularyWord.normalized_word == value, shown)
            if language:
                stmt = stmt.where(VocabularyWord.language == language)
            word = self.db.scalars(stmt.limit(1)).first()
        if not word:
            word = self._lemma_row(value, language, among=shown)
        if not word:
            raise VocabularyNotFoundError("Vocabulary word not found")
        return word

    def _lemma_row(self, value: str, language: str | None, *, among: Any = None) -> VocabularyWord | None:
        """An inflected form the catalogue has no row for («venez», «étais») is the
        lemma's word (owner decision 2026-10-08: a word kept at its form is the
        lemma's card, the form is context). The curated form table first, then the
        lemma candidates (spaCy, cached), the first one the catalogue has."""

        if language and not str(language).lower().startswith("fr"):
            return None
        try:
            from app.services.lexical_coverage import default_resolver, fold, load_lexicon

            key = fold(value)
            ordered = [load_lexicon().forms.get(key), *default_resolver().candidates(key)]
        except Exception:  # pragma: no cover - a broken pipeline is a miss, not an error
            return None
        candidates = [c for c in dict.fromkeys(ordered) if c and c != value and len(c) > 1]
        if not candidates or " " in value:
            return None
        stmt = select(VocabularyWord).where(func.lower(VocabularyWord.word).in_(candidates))
        if language:
            stmt = stmt.where(VocabularyWord.language == language)
        if among is not None:
            stmt = stmt.where(among)
        rows: dict[str, VocabularyWord] = {}
        for row in self.db.scalars(stmt.order_by(VocabularyWord.id)):
            rows.setdefault(str(row.word).lower(), row)
        return next((rows[c] for c in candidates if c in rows), None)


def _normalize(value: str) -> str:
    decomposed = unicodedata.normalize("NFKD", value or "")
    ascii_form = decomposed.encode("ascii", "ignore").decode("ascii")
    return " ".join(ascii_form.lower().split())
