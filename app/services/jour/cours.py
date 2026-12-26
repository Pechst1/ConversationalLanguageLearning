"""«Le jour» — whose house we are in: one person, and the language of the session being played.

What belongs to the person is shared by every house: the account, the day's dose of new words, the streak,
the gold. What belongs to a language is its own: words, rules, rounds, the weekly check, the level. The house
decides the language, never the setting of the account, and a session that names no house is French: that is
what every phone sends that knows of only one.

The services of the app read the language and the level from the ``User`` row. :func:`at_home` hands them that
row as it is in the French house, and in another one the same person as somebody who is new there.
"""
from __future__ import annotations

from typing import Any, cast

from sqlalchemy import ColumnElement, and_, func, not_, or_

from app.db.models.atelier import AtelierSession
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord

FRENCH = "fr"
#: Where everybody begins in a house that has not measured them, whatever they can do in another one.
BEGINS = "A1.1"
#: The imported decks are French ones, and half of their cards show the German side: those are stored as German words.
FRENCH_DECKS = ("fr_to_de", "de_to_fr")


class _Resident:
    """Somebody in one house. Read-only: what is written goes to the account or to the house's own records."""

    __slots__ = ("_own", "_user")

    def __init__(self, user: User, own: dict[str, Any]) -> None:
        object.__setattr__(self, "_user", user)
        object.__setattr__(self, "_own", own)

    def __getattr__(self, name: str) -> Any:
        own = object.__getattribute__(self, "_own")
        return own[name] if name in own else getattr(object.__getattribute__(self, "_user"), name)

    def __setattr__(self, name: str, value: Any) -> None:
        raise AttributeError(f"{name} is not written through a house")


def at_home(user: User, language: str) -> User:
    """The learner as the app's services are to see them in this house."""

    if language == FRENCH:
        if (user.target_language or FRENCH).strip() == FRENCH:
            return user
        return cast(User, _Resident(user, {"target_language": FRENCH}))
    return cast(
        User,
        _Resident(
            user,
            {
                "target_language": language,
                "cefr_estimate": BEGINS,
                "cefr_estimate_payload": None,
                "cefr_target_level": None,
                "proficiency_level": BEGINS[:2],
                "placed_in_french": False,
            },
        ),
    )


def words_of(language: str) -> ColumnElement[bool]:
    """Which rows of the catalogue are this house's words."""

    from_a_french_deck = func.coalesce(VocabularyWord.direction, "").in_(FRENCH_DECKS)
    if language == FRENCH:
        return or_(VocabularyWord.language == FRENCH, from_a_french_deck)
    return and_(VocabularyWord.language == language, not_(from_a_french_deck))


def is_word_of(language: str, word: Any) -> bool:
    """:func:`words_of`, for a row that is already there."""

    if getattr(word, "direction", None) in FRENCH_DECKS:
        return language == FRENCH
    return str(getattr(word, "language", None) or FRENCH) == language


def rounds_of(language: str, *, key: str) -> ColumnElement[bool]:
    """Which sessions were played in this house; the ones from before there were houses are French."""

    return func.coalesce(AtelierSession.quote_payload[(key, "language")].as_string(), FRENCH) == language


__all__ = ["BEGINS", "FRENCH", "at_home", "is_word_of", "rounds_of", "words_of"]
