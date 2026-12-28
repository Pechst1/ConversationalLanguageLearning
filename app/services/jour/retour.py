"""«Le jour» — a sentence of the learner's own comes back: said in a conversation, put right by somebody, and now theirs to mend.

Two days later it stands among the exercises with one mistake in it, the place underlined and no answer beside it.
Mended without help it is asked once more a week later, else after two days; :data:`TIMES` in all. Everything comes
from what the rounds already keep (:mod:`app.services.jour.talk`); no model is asked.

It proves nothing: neither a word nor a rule nor the level moves, and it brings no gold. Nobody is told off for it.

Only a clear correction comes back. Where most of the sentence had to change, the app guessed what was meant. Of
several mistakes one is left in. What was *said* comes back only for a mistake that can be heard, since its spelling
is the recogniser's. A dropped «ne» is how people talk. And only the answers a piece may quote
(:data:`app.services.jour.causeries.QUOTABLE`) are asked again: never whom somebody misses.
"""
from __future__ import annotations

import re
from collections.abc import Iterable
from dataclasses import dataclass
from datetime import date, timedelta
from difflib import SequenceMatcher
from typing import Any

from sqlalchemy.orm import Session

from app.db.models.atelier import AtelierSession
from app.db.models.user import User

#: Days until it comes, and after how many it is too late for a first time.
FIRST, LAST = 2, 14
#: Days until it comes again: mended alone, or not.
AFTER_RIGHT, AFTER_MISS = 7, 2
#: Mended alone so often it is done; and so often is it asked in all.
DONE_AFTER, TIMES = 2, 4
#: It takes about as long as so many cards to turn, and takes their place.
CARDS = 4
#: How much of the learner's sentence has to stand, how many places may differ, and how long one may be.
STANDS, PLACES, WIDE = 2 / 3, 3, 3
#: Letters: a longer one is no exercise any more, on a telephone.
LONG = 160
#: The ids of its answers: the exercise, and the second try on the evening itself (``t:margaux-3:0``).
SENTENCE, TRY = "s:", "t:"

_AROUND = "'’\"“”«»().,!?…:;"
_SAME_SOUND = {"ont": "on", "est": "é", "es": "é", "et": "é", "ai": "é", "ses": "sé", "ces": "sé", "c'est": "sé", "s'est": "sé"}


@dataclass(frozen=True, slots=True)
class _Place:
    was: str
    fr: str
    #: where it stands in the right sentence
    start: int
    end: int


def same(a: str, b: str) -> bool:
    """The same words, whatever the accents, capitals and commas (``pareille`` in ``reprise.ts``)."""

    from app.services.jour.talk import _bare

    return _bare(a) == _bare(b)


def _words(text: str) -> list[tuple[str, int, int]]:
    """The words, and where each begins and ends without the marks around it."""

    from app.services.jour.talk import _bare

    out = []
    for found in re.finditer(r"\S+", text):
        word = found[0].lstrip(_AROUND)
        start = found.end() - len(word)
        if key := _bare(word):
            out.append((key, start, start + len(word.rstrip(_AROUND[2:]))))
    return out


def _places(said: str, better: str) -> list[_Place] | None:
    """Where the two differ; None where that is not a clear correction."""

    a, b = _words(said), _words(better)
    row = SequenceMatcher(None, [key for key, *_ in a], [key for key, *_ in b], autojunk=False)
    if not a or not b or sum(block.size for block in row.get_matching_blocks()) < STANDS * len(a):
        return None
    spans = _whole([code[1:] for code in row.get_opcodes() if code[0] != "equal"], [key for key, *_ in a], [key for key, *_ in b])
    out = []
    for i, i_end, j, j_end in spans:
        if max(i_end - i, j_end - j) > WIDE:
            return None
        was = said[a[i][1] : a[i_end - 1][2]] if i_end > i else ""
        if j_end > j:
            start, end = b[j][1], b[j_end - 1][2]
        else:
            # a word too many: it stood before this one, or at the end
            start = end = b[j][1] if j < len(b) else b[-1][2]
        out.append(_Place(was=was, fr=better[start:end], start=start, end=end))
    return out if 0 < len(out) <= PLACES else None


def _whole(spans: list[tuple[int, ...]], a: list[str], b: list[str]) -> list[tuple[int, ...]]:
    """A word that has moved differs in two places and is one mistake: from the first to the last of them."""

    def bits(words: list[str]) -> set[str]:
        return set(re.split(r"[ ']", " ".join(words))) - {""}

    out: list[tuple[int, ...]] = []
    for span in spans:
        out.append(span)
        for at, one in enumerate(out[:-1]):
            if bits(a[one[0] : one[1]]) & bits(b[span[2] : span[3]]) or bits(b[one[2] : one[3]]) & bits(a[span[0] : span[1]]):
                out[at:] = [(one[0], span[1], one[2], span[3])]
                break
    return out


def _sound(words: str) -> str:
    """Roughly how it sounds: enough to tell «la» from «le» and not «parlé» from «parler»."""

    def one(word: str) -> str:
        if word in _SAME_SOUND:
            return _SAME_SOUND[word]
        if len(word) <= 3:
            return word
        if vowel := re.sub(r"(er|ez|ée?s?|ai[st]?|aient)$", "é", word):
            word = vowel
        # an «e» at the end is silent, and lets the consonant before it be heard
        if heard := re.fullmatch(r"(.*[^aeiouyàâéèêëîïôöûü])(e|es|ent)", word):
            return heard[1]
        return re.sub(r"[stdxpz]+$", "", re.sub(r"es?$", "", word))

    return " ".join(one(word) for word in words.lower().replace("’", "'").split())


def _only_ne(place: _Place) -> bool:
    def rest(text: str) -> list[str]:
        return ["je" if word == "j" else word for word in re.split(r"[\s'’]+", text.lower()) if word not in {"ne", "n", ""}]

    return rest(place.was) == rest(place.fr)


def _named(place: _Place, why: str | None) -> bool:
    from app.services.jour.talk import _bare

    told = f" {_bare(why or '')} "
    return any(words and f" {words} " in told for words in (_bare(place.was), _bare(place.fr)))


def exercise(entry: dict[str, Any]) -> dict[str, str | None] | None:
    """The sentence with one mistake left in it, or None where it does not make an exercise."""

    said, better = str(entry.get("said") or ""), str(entry.get("better") or "")
    places = _places(said, better)
    if places is None or len(better) > LONG:
        return None
    why, hint = entry.get("why"), entry.get("hint")
    alike = [place for place in places if _sound(place.was) == _sound(place.fr)]
    # an older round does not say whether it was typed
    open_ = [place for place in places if not _only_ne(place) and (entry.get("spoken") is False or place not in alike)]
    if not open_:
        return None
    named = [place for place in open_ if _named(place, why)]
    if len(places) == 1:
        place = open_[0]
    elif len(named) == 1:
        place = named[0]
    else:
        # the reason speaks of several places or of none that is left: then it explains nothing here
        place, why, hint = next((place for place in open_ if place not in alike), open_[0]), None, None
    return {"was": _with(better, place), "fr": better, "hint": hint, "why": why}


def _with(better: str, place: _Place) -> str:
    was = place.was
    if place.start == 0 and was:
        was = was[0].upper() + was[1:]
    before, after = better[: place.start], better[place.end :]
    if not place.fr:
        # a word too many goes in with a space of its own
        was = f"{was} " if after[:1].isalnum() else f" {was}"
    elif not was:
        after = after.lstrip(" ") if not before or before.endswith(" ") else after
    out = f"{before}{was}{after}".strip()
    return out[:1].upper() + out[1:]


def _due(past: list[tuple[date, bool]], *, said_on: date, today: date) -> bool:
    if not past:
        return FIRST <= (today - said_on).days <= LAST
    if len(past) >= TIMES or sum(alone for _, alone in past) >= DONE_AFTER:
        return False
    last, alone = max(past)
    return today >= last + timedelta(days=AFTER_RIGHT if alone else AFTER_MISS)


def _reported(db: Session, user: User) -> set[str]:
    """Corrections the learner has called wrong («Hier stimmt etwas nicht»): those never come back."""

    from app.db.models.feedback import UserFeedbackReport

    rows = db.query(UserFeedbackReport.context_payload).filter(UserFeedbackReport.user_id == user.id, UserFeedbackReport.screen == "jour")
    found = ((payload or {}).get("correction") for (payload,) in rows)
    return {str(correction["corrected_fr"]) for correction in found if isinstance(correction, dict) and correction.get("corrected_fr")}


def sayings(rounds: Iterable[AtelierSession]) -> list[tuple[str, date, str, dict[str, Any]]]:
    """What was said alone, corrected, and may be asked again: ``(id, day, conversation, entry)``."""

    from app.services.jour.causeries import QUOTABLE
    from app.services.jour.practice import _meta
    from app.services.jour.talk import book, scene

    said: dict[str, tuple[date, str, dict[str, Any]]] = {}
    for session in rounds:
        meta = _meta(session)
        if (day := _day(meta)) is None:
            continue
        for key, entries in (meta.get("talks") or {}).items():
            if key not in book()["talks"] or not isinstance(entries, list):
                continue
            for entry in entries:
                if isinstance(entry, dict) and entry.get("on") and entry.get("better") and not entry.get("helped") and entry.get("turn") in QUOTABLE.get(scene(key), ()):
                    said[f"{SENTENCE}{day.isoformat()}:{key}:{entry['turn']}"] = (day, key, entry)
    return [(name, *rest) for name, rest in said.items()]


def _day(meta: dict[str, Any]) -> date | None:
    try:
        return date.fromisoformat(str(meta.get("date")))
    except ValueError:
        return None


def card(name: str, day: date, key: str, entry: dict[str, Any]) -> dict[str, Any] | None:
    """The sentence as the phone gets it; None where it makes no exercise."""

    from app.services.jour.talk import book

    if (made := exercise(entry)) is None:
        return None
    return {"id": name, "who": book()["characters"][book()["talks"][key]["who"]]["name"], "on": day.isoformat(), **made}


def pick(db: Session, *, user: User, rounds: Iterable[AtelierSession], today: date) -> dict[str, Any] | None:
    """The one sentence that comes back today: one that is on its way first, then the latest that was not mended at once."""

    from app.services.jour.practice import RIGHT, _meta

    rounds = list(rounds)
    past: dict[str, list[tuple[date, bool]]] = {}
    for session in rounds:
        meta = _meta(session)
        back = meta.get("retour")
        if (day := _day(meta)) and back and (answer := (meta.get("answers") or {}).get(back["id"])):
            past.setdefault(back["id"], []).append((day, answer["result"] == RIGHT))

    due = [one for one in sayings(rounds) if _due(past.get(one[0], []), said_on=one[1], today=today)]
    due.sort(key=lambda one: (one[0] not in past, one[3].get("mended") is True, (today - one[1]).days, one[0]))
    wrong = _reported(db, user) if due else set()
    for name, day, key, entry in due:
        if entry["better"] not in wrong and (made := card(name, day, key, entry)):
            return made
    return None


def tried(talks: dict[str, Any], *, name: str, text: str) -> tuple[dict[str, Any], bool] | None:
    """The second try on the evening itself, filed with the sentence it belongs to; None where there is no such sentence."""

    key, _, turn = name.removeprefix(TRY).rpartition(":")
    entries = list(talks.get(key) or [])
    at = next((i for i in range(len(entries) - 1, -1, -1) if str(entries[i]["turn"]) == turn and entries[i].get("better")), None)
    if at is None:
        return None
    alone = same(text, entries[at]["better"])
    # sent twice, the first one counts
    entries[at] = {"mended": alone, **entries[at]}
    return {**talks, key: entries}, bool(entries[at]["mended"])


__all__ = ["CARDS", "SENTENCE", "TRY", "card", "exercise", "pick", "same", "sayings", "tried"]
