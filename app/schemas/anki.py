"""Anki import and synchronization schemas."""
from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator


class AnkiImportRequest(BaseModel):
    """Request schema for importing Anki cards from CSV text."""
    
    csv_content: str = Field(
        ..., 
        description="CSV content from Anki export",
        min_length=1
    )
    deck_name: str | None = Field(
        None,
        description="Optional deck name override"
    )
    preserve_scheduling: bool = Field(
        True,
        description="Whether to preserve existing Anki scheduling data"
    )
    
    @field_validator("csv_content")
    @classmethod
    def validate_csv_content(cls, v: str) -> str:
        """Validate that CSV content looks reasonable."""
        if not v.strip():
            raise ValueError("CSV content cannot be empty")
        
        # Basic CSV validation - should have at least one comma or tab
        if ',' not in v and '\t' not in v:
            raise ValueError("Content does not appear to be valid CSV format")
        
        return v


class AnkiImportStatistics(BaseModel):
    """Statistics about the Anki import operation."""
    
    total: int = Field(..., description="Total cards processed")
    imported: int = Field(..., description="Successfully imported cards")
    paired: int = Field(..., description="Cards that were paired with reverse cards")
    skipped: int = Field(..., description="Cards that were skipped")
    errors: int = Field(..., description="Cards that had errors during import")
    french_to_german: int = Field(..., description="French to German cards")
    german_to_french: int = Field(..., description="German to French cards")


class AnkiImportResponse(BaseModel):
    """Response schema for Anki import operations."""
    
    success: bool = Field(..., description="Whether the import was successful")
    message: str = Field(..., description="Human-readable result message")
    statistics: dict[str, Any] = Field(..., description="Detailed import statistics")


class AnkiCardVocabulary(BaseModel):
    """Vocabulary information for an Anki card."""
    
    word: str = Field(..., description="The vocabulary word")
    language: str = Field(..., description="Language code (fr/de)")
    direction: str | None = Field(None, description="Card direction (fr_to_de/de_to_fr)")
    french_translation: str | None = Field(None, description="French text")
    german_translation: str | None = Field(None, description="German text")
    deck_name: str | None = Field(None, description="Original Anki deck name")


class AnkiDueCard(BaseModel):
    """Information about a card due for review."""
    
    progress_id: str = Field(..., description="Progress entry ID")
    word_id: int = Field(..., description="Vocabulary word ID")
    scheduler: str = Field(..., description="Scheduler type (anki/fsrs)")
    phase: str | None = Field(None, description="Current learning phase")
    due_at: str | None = Field(None, description="Precise due date/time (ISO format)")
    next_review_date: str | None = Field(None, description="Next review date (ISO format)")
    proficiency_score: int | None = Field(None, description="Proficiency score (0-100)")
    reps: int = Field(0, description="Number of times reviewed")
    ease_factor: float | None = Field(None, description="Anki ease factor")
    interval_days: int | None = Field(None, description="Current interval in days")
    vocabulary: AnkiCardVocabulary | None = Field(None, description="Associated vocabulary")


class AnkiDueCardsResponse(BaseModel):
    """Response for due cards endpoint."""
    
    cards: list[AnkiDueCard] = Field(..., description="Cards due for review")
    total_count: int = Field(..., description="Number of cards returned")
    scheduler_type: str | None = Field(None, description="Filter applied for scheduler type")


class AnkiSyncRequest(BaseModel):
    """Request for synchronizing changes back to Anki format."""
    
    deck_name: str | None = Field(None, description="Specific deck to export")
    include_new_cards: bool = Field(True, description="Include cards created in the app")
    include_scheduling: bool = Field(True, description="Include current scheduling data")
    format_type: str = Field("csv", description="Export format (csv/apkg)")


class AnkiSyncResponse(BaseModel):
    """Response for Anki synchronization export."""
    
    success: bool = Field(..., description="Whether the export was successful")
    content: str | None = Field(None, description="Exported content (for CSV)")
    download_url: str | None = Field(None, description="Download URL (for binary formats)")
    cards_exported: int = Field(..., description="Number of cards included in export")
    format_type: str = Field(..., description="Format of the exported data")
    message: str = Field(..., description="Human-readable result message")


class AnkiHealthCheck(BaseModel):
    """Health check response for Anki integration."""
    
    anki_cards_imported: bool = Field(..., description="Whether any Anki cards have been imported")
    total_anki_vocabulary: int = Field(..., description="Total Anki vocabulary in system")
    active_users_with_anki: int = Field(..., description="Users with imported Anki cards")
    last_import_date: str | None = Field(None, description="Most recent import date (ISO format)")
    schedulers_supported: list[str] = Field(..., description="List of supported schedulers")
    features_available: list[str] = Field(..., description="Available Anki integration features")


class AnkiReviewRequest(BaseModel):
    """Payload for submitting an Anki-style review."""

    word_id: int = Field(..., ge=1)
    rating: int = Field(..., ge=0, le=3, description="Anki rating 0=Again,1=Hard,2=Good,3=Easy")
    response_time_ms: int | None = Field(None, ge=0)
    #: WP-115a: how the card was answered. ``flashcard`` is self-rated (the rating
    #: stands); ``typed``/``cloze``/``audio``/``choice`` are graded by the answer
    #: itself (``correct``), and the rating is then earned, not chosen.
    format: Literal["flashcard", "typed", "cloze", "audio", "choice", "spoken"] | None = None
    #: Deprecated (QA-CLOSE 2026-10-03): the server no longer trusts it. An answered
    #: card sends ``answer_text`` and is graded on the server; a request without it
    #: is a self-rated flashcard review (its ``rating`` stands).
    correct: bool | None = None
    #: QA-CLOSE: what the learner typed (or said), graded on the server against the
    #: card's French through ``answer_acceptance.judge``.
    answer_text: str | None = Field(None, max_length=300)
    direction: Literal["fr_to_native", "native_to_fr"] | None = None


class AnkiReviewResponse(BaseModel):
    """Response for an Anki review submission."""

    word_id: int
    scheduler: str = Field("anki")
    phase: str | None = None
    ease_factor: float | None = None
    interval_days: int | None = None
    due_at: str | None = None
    next_review: str | None = None
    #: QA-CLOSE: the server's verdict on ``answer_text`` (``None`` for a self-rated card).
    correct: bool | None = None
    #: The card's French the answer was measured against.
    expected: str | None = None
    #: One short line in the learner's language: a forgiven slip on a hit, or why
    #: a near miss was refused.
    note_native: str | None = None
