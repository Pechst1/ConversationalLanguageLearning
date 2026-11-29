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

#: A word held up in quotes («Tiens, « café », tu t'en souviens.»): one to three words,
#: lower case, so a name («Augustin « Gus » de Roncourt») or a quoted sentence is not one.
_HELD_UP_WORD = re.compile(r"[«“\"]\s*([a-zà-ÿœæ][^«»“”\".!?]{0,40}?)\s*[»”\"]")


def is_stock_exit_reply(text: Any) -> bool:
    """Whether a stored reply is the stock «Attends, on m'appelle», not something the scene said."""
    return bool(_EXIT_REPLY.search(str(text or "")))


def holds_up_a_word(text: Any) -> bool:
    """Whether a line holds up a word of French rather than telling the story (#1081).

    A character who brings back one of the learner's words says it in quotes: «Tiens,
    « café », tu t'en souviens.». The line is about vocabulary; nothing happened in it.
    The Journal held a retell to it and quoted it inside its own quotation («Il manque
    quelque chose : Tiens, « café », tu t'en souviens.»), which read as lines glued."""

    return any(
        len(match.group(1).split()) <= 3 for match in _HELD_UP_WORD.finditer(" ".join(str(text or "").split()))
    )


def is_closing_filler(text: Any) -> bool:
    """Whether a recap line is a closing caption, an exit stub or a word held up
    (:func:`holds_up_a_word`), not an event."""
    line = " ".join(str(text or "").split())
    if not line:
        return False
    return bool(_TO_BE_CONTINUED.search(line) or _EXIT_STUB.match(line) or holds_up_a_word(line))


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


__all__ = ["holds_up_a_word", "is_closing_filler", "is_stock_exit_reply", "scene_fact", "what_happened"]
