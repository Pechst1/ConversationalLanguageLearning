"""«Le jour» — how much one round holds, by the speed the learner has chosen.

The speed is the one from Réglages (:data:`app.services.daily_session.PACES`): it already says how many
new words a day and how many new rules a week somebody takes in. A round of one fixed size could not
keep that promise, so its deck and its rules grow with the speed; the story stays the same.

In the larger decks what is due comes before what is new: when the reviews fill the deck, only the story's own
words are new, and nobody is buried who was away. The two larger ones were 35 and 60 until 28 December 2026: ten cards
fewer pay for the sentences with which the rules of the episodes come back (:mod:`app.services.jour.rythme`; owner).
The new words of a day stay inside the day's dose (:func:`app.services.vocabulary_pace.journey_new_word_room`).
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from app.services.daily_session import PaceName, pace_of

#: Seconds for a card to turn, for a word to write or say, and for a sentence of a rule.
CARD_SECONDS, WORD_SECONDS, ITEM_SECONDS = 6, 10, 14


@dataclass(frozen=True, slots=True)
class Tempo:
    #: Cards to turn, the story's words among them. The words to write or say come on top, as many at every speed.
    deck: int
    #: At most so many of them are due, shaky, or new without being in the story.
    due: int
    shaky: int
    new: int
    #: Rules beside the day's rule and the one from the time before; at most one of them is new.
    more_rules: int
    #: Rules whose last sentence is written by hand. A rule is held after two of them, days apart
    #: (:mod:`app.services.concept_life`), so one a day would hold three or four rules a week at any speed.
    written: int


TEMPI: dict[PaceName, Tempo] = {
    "ruhig": Tempo(deck=14, due=8, shaky=2, new=2, more_rules=1, written=1),
    "normal": Tempo(deck=25, due=25, shaky=3, new=10, more_rules=3, written=2),
    "schnell": Tempo(deck=50, due=50, shaky=4, new=20, more_rules=4, written=3),
}


def tempo_of(user: Any) -> Tempo:
    return TEMPI[pace_of(user)]


def ready_seconds(user: Any) -> int:
    """How long «Getting ready» takes at this speed once the deck is full, for the minutes on the button."""

    from app.services.jour.practice import ASKED_WORDS, OPENING_ITEMS, REVIEW_ITEMS, RULE_ITEMS

    tempo = tempo_of(user)
    items = RULE_ITEMS + OPENING_ITEMS + tempo.more_rules * REVIEW_ITEMS
    return tempo.deck * CARD_SECONDS + ASKED_WORDS * WORD_SECONDS + items * ITEM_SECONDS


__all__ = ["TEMPI", "Tempo", "ready_seconds", "tempo_of"]
