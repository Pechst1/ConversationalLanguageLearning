"""What counts as «something that happened» in a story recap line.

ROOT CAUSE #145/#539/#597. ``story_outcome.callback_fr`` is the story's *hook*: the
line that opens tomorrow. Most of the time it states something that happened, but
two authored lines travel in the same field and say nothing about the scene: the
exit stub written when the actor could not answer («Margaux a dû partir avant de
répondre.») and a season page's closing caption («Deux clés pour la même porte. À
suivre…»). Nothing marked which kind a callback was, so each reader that printed it
as «what happened» had to know, and the Journal (#539) knew while the next day's
«Bisher» line (#597) did not.

The rule lives here, once. A reader that presents the hook, the event summary or the
chronicle line as a fact of the scene takes it through :func:`scene_fact`; a reader
that only carries the field from one record to another (the hook of the episode, the
ledger of the serial) leaves it alone. ``tests/test_bisher_closing_filler.py`` lists
the readers and fails when one is added without the rule.
"""

from __future__ import annotations

import re
import unicodedata
from typing import Any

from app.services.story_memory import address_placeholder

_TO_BE_CONTINUED = re.compile(r"\bà\s+suivre\b", re.IGNORECASE)
_EXIT_STUB = re.compile(
    r"^(?:\S+\s+){1,5}?(?:a répondu,?\s+puis\s+)?(?:a|doit)\s+(?:dû\s+)?partir"
    r"(?:\s+avant\s+de\s+répondre)?\s*[.…]*$",
    re.IGNORECASE,
)


#: The character's half of the stock exit, as stored on the days it played. Nothing writes
#: it or ``_EXIT_STUB`` any more (#518): both stay for the rows that hold them, and a new
#: authored ending is marked on the turn (``authored_ending``), not recognised by its words.
_EXIT_REPLY = re.compile(r"\bon m['’]appelle\b", re.IGNORECASE)


def is_stock_exit_reply(text: Any) -> bool:
    """Whether a stored reply is the stock «Attends, on m'appelle», not something the scene said."""
    return bool(_EXIT_REPLY.search(str(text or "")))


def is_closing_filler(text: Any) -> bool:
    """Whether a recap line is a closing caption or an exit stub, not an event."""
    line = " ".join(str(text or "").split())
    if not line:
        return False
    return bool(_TO_BE_CONTINUED.search(line) or _EXIT_STUB.match(line))


#: #1121: words that praise the learner's memory of a word, and the words such a line is
#: built with (folded: no accents, no case). A sentence made only of these says nothing
#: happened: «Tu l'as bien retenu.», «Bien joué, tu t'en souviens !», «Tu as bonne mémoire».
_PRAISE_WORDS = frozenset(
    """
    retenu retenue retenus retenues retiens retient souviens souvient souvenu souvenue
    rappelles rappelle rappelez memoire oublie oubliee oublies oubliez appris
    bien bon bonne joue bravo super parfait parfaite excellent genial chapeau
    """.split()
)
_PRAISE_FRAME = frozenset(
    """
    tu t te toi vous v je j me m moi l le la les en y n ne pas jamais as a avez ai es etes
    est c ce ca que qu si oh ah eh tiens hein alors et donc tres vraiment encore deja
    toujours tout quelle quel une un de d
    """.split()
)


def is_memory_praise(text: Any) -> bool:
    """Whether a sentence only praises the learner's memory: no object of its own.

    ROOT CAUSE #145/#1121. A character who notices a word the learner reviewed reacts to it
    («Tiens, « carte » ! Tu l'as bien retenu.», the voice prompt's ``noticed_word``), and
    the reaction goes into the reply text. A turn stored since #1121 marks it
    (``heard.noticed_word``); a turn stored before has only its words, so this reads them:
    praise is a sentence made of praise and nothing it is about. «Tu as appris la vérité»
    and «Tu as retenu la leçon de Gus» name a thing, and stay events."""

    bare = unicodedata.normalize("NFKD", str(text or "")).encode("ascii", "ignore").decode()
    words = re.findall(r"[a-z]+", bare.casefold())
    praise = [word for word in words if word in _PRAISE_WORDS]
    return bool(praise) and all(word in _PRAISE_WORDS or word in _PRAISE_FRAME for word in words)


def scene_fact(*candidates: Any, fallback: Any = "") -> str:
    """The first candidate that states something that happened, else ``fallback``.

    Candidates are tried in order («the callback, else the resolution»); a closing
    caption or an exit stub is skipped, never returned; so is a line that keeps the
    prompts' role word («Le learner garde la carte»), and «la carte du learner» is
    filed as «ta carte» (#917). ``fallback`` is what the
    scene itself established (its title), and is returned as it is: it is the
    caller's own line, not a hook.
    """

    for candidate in candidates:
        line = address_placeholder(" ".join(str(candidate or "").split())) or ""
        if line and not is_closing_filler(line):
            return line
    return " ".join(str(fallback or "").split())


def what_happened(turn: Any, fallback: Any = "") -> str:
    """What this turn adds to the story's record: its fact, else ``fallback``.

    #518: an authored ending is what the character says to close, in the first person
    («Ce que tu m'as dit, je le garde.»), when no model wrote what happened. It is printed
    in their bubble and never filed as an event.
    """

    from app.services import scene_record

    if getattr(turn, "authored_ending", False) and scene_record.enabled():
        return " ".join(str(fallback or "").split())
    return scene_fact(turn.callback_fr, turn.resolution_fr, fallback=fallback)


__all__ = ["is_closing_filler", "is_memory_praise", "is_stock_exit_reply", "scene_fact", "what_happened"]
