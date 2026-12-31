"""«Le jour» — the live conversations: a character answers what the learner has really said.

The plot stays written by hand. A talk is a few turns; in each the learner says something of their
own, the character answers it in one or two short lines, and the scene goes on with its written
line. What a character knows, wants and must keep to themselves is in ``app/data/jour/talks.json``.

Every answer is checked here before anybody sees it (length, the way the learner is addressed,
the secrets of the scene, French). Whatever fails — the model, a check, the day's budget — is
answered with ``None``, and the session plays the written answer of that turn instead.

What was said is kept in the learner's round (:mod:`app.services.jour.practice`), so a character
can come back to it days later and only a line that was really said here can be voiced.
"""
from __future__ import annotations

import json
import re
from functools import lru_cache
from importlib import resources
from typing import Any
from uuid import UUID

from loguru import logger
from sqlalchemy.orm import Session

from app.db.models.atelier import AtelierSession
from app.db.models.user import User
from app.services.jour.practice import KEY, _meta, language_of, native_of, recent_rounds, round_of
from app.services.season.turns import reply_is_not_french

COST_EVENT = "jour_talk_cost"
#: How a character may look at the learner while answering. Nobody is ever angry with them.
FACES = ("neutre", "joie", "malice", "fier", "surprise", "emu", "fatigue")
MAX_TRANSLATION = 260
#: Sentences one round may have answered: a day has at most a dozen, and it can be played again.
MAX_ANSWERS = 40
MEMORY = 4
TIMEOUT_SECONDS = 9.0

_TU = re.compile(r"\b(tu|te|toi|ton|ta|tes)\b|\bt['’]", re.IGNORECASE)
_VOUS = re.compile(r"\b(vous|votre|vos)\b", re.IGNORECASE)
#: The formal German a hint slips into although the rules say «du».
_SIE = re.compile(r"\b(Sie|Ihnen|Ihr|Ihre[mnrs]?)\b")


@lru_cache(maxsize=1)
def book() -> dict[str, Any]:
    text = resources.files("app").joinpath("data/jour/talks.json").read_text(encoding="utf-8")
    data = json.loads(text)
    # The same scene for another level names only what is its own.
    talks = data["talks"]
    data["talks"] = {key: {"band": "A2", **talks.get(talk.get("like"), {}), **talk} for key, talk in talks.items()}
    return data


def rules_for(key: str) -> str:
    """What the model is told, with the length and the level of this talk."""

    band = book()["bands"][book()["talks"][key]["band"]]
    return "\n".join(book()["rules"]).replace("{length}", band["length"]).replace("{help}", band["help"])


def scene(key: str) -> str:
    """The scene behind a talk: the same evening can be played at two levels."""

    return str((book()["talks"].get(key) or {}).get("like") or key)


def turn_of(key: str, turn: int) -> dict[str, Any] | None:
    talk = book()["talks"].get(key)
    if talk is None or not 0 <= turn < len(talk["turns"]):
        return None
    return talk["turns"][turn]


def payload(
    key: str,
    turn: int,
    text: str,
    *,
    so_far: list[dict[str, str]],
    chosen: dict[str, str],
    memory: list[str],
    native: str,
    again: bool = False,
) -> dict[str, Any]:
    """What the character has in front of them. The learner's words are only ever data.

    ``again``: the learner has already been asked twice, so this answer lets it be.
    """

    talk = book()["talks"][key]
    character = book()["characters"][talk["who"]]
    step = talk["turns"][turn]
    decisions = [
        line for name in talk["choices"] if (line := book()["choices"][name].get(str(chosen.get(name) or "")))
    ]
    return {
        "character": f"{character['name']}: {character['how']}",
        "sounds_like": [{"somebody": said, "you": answer} for said, answer in character["sounds_like"]],
        "address": character["address"],
        "scene": talk["scene"],
        "facts": [*talk["facts"], *decisions],
        "kept_to_themselves": talk["secret"],
        "said_to_you_on_earlier_days": memory,
        "conversation_so_far": so_far,
        "the_learner_was_asked_to": step["asked"],
        "must": step["must"] if step["next"] == "judge" or not again else None,
        "learner_says": text,
        "then": "goodbye" if again and step["next"] == "follow" else step["next"],
        "lead": step["lead"],
        "translation": "German" if native == "de" else "English",
    }


def _the_same_all_talk(ask: dict[str, Any]) -> int:
    """How many characters at the start of the written-out :func:`payload` are the same in every
    turn of a talk: all that stands before the conversation, whose sentences grow and change."""

    before = list(ask)[: list(ask).index("conversation_so_far")] if "conversation_so_far" in ask else []
    return len(json.dumps({name: ask[name] for name in before}, ensure_ascii=False)) - 1 if before else 0


def checked(raw: Any, *, key: str, turn: int, text: str, again: bool = False) -> dict[str, Any] | None:
    """The answer as the learner may see it, or ``None`` when it breaks a rule of the scene."""

    talk, step = book()["talks"][key], book()["talks"][key]["turns"][turn]
    if not isinstance(raw, dict):
        return None
    on = raw.get("on") is not False or (again and step["next"] != "judge")
    better, why = _line(raw.get("better")), _line(raw.get("why"))
    if not better or len(better) > 300 or _bare(better) == _bare(text):
        better, why = None, None
    # A reason that is not one («null») or that is broken off is worse than none.
    if why and (len(why) < 8 or len(why) > MAX_TRANSLATION or not why.endswith((".", "!", "?", "»", "“", "”", ")"))):
        why = None
    hint = _with_du(_line(raw.get("hint"))) if better else None
    if hint and (not 8 <= len(hint) <= MAX_TRANSLATION or _gives_away(hint, better=better, text=text)):
        hint = None
    mended = {"better": _typeset(better) if better else None, "why": why, "hint": hint}
    if step["next"] == "judge" and (on or again):
        return {"on": on, "fr": None, "tr": None, "face": None, "help": None, **mended}
    fr, tr = _line(raw.get("fr")), _line(raw.get("tr"))
    if not fr or not tr or len(tr) > MAX_TRANSLATION or not _speakable(fr, talk):
        return None
    if on and fr.endswith("?") and (step["next"] == "react" or again):
        # Two questions in a row leave the learner with the wrong one to answer.
        return None
    help_ = None
    if on and step["next"] == "follow" and not again:
        # A question of the character's own needs something that can be said to it.
        offered = raw.get("help") if isinstance(raw.get("help"), dict) else {}
        said, meant = _line(offered.get("fr")), _line(offered.get("tr"))
        if "?" not in fr or not said or not meant or len(said.split()) > 12 or reply_is_not_french(said):
            return None
        help_ = {"fr": _typeset(said), "tr": meant}
    face = _bare(raw.get("face") or "")
    return {"on": on, "fr": _typeset(fr), "tr": tr, "face": face if face in FACES else "neutre", "help": help_, **mended}


def _speakable(fr: str, talk: dict[str, Any]) -> bool:
    """Short, French, in this character's way of addressing the learner, and none of their secrets."""

    band = book()["bands"][talk["band"]]
    if len(fr) > band["chars"] or len(fr.split()) > band["words"] or reply_is_not_french(fr):
        return False
    if re.search(talk["never"].replace("’", "'"), fr.replace("’", "'"), re.IGNORECASE):
        return False
    return not (_VOUS if book()["characters"][talk["who"]]["address"] == "tu" else _TU).search(fr)


def _line(value: Any) -> str | None:
    text = re.sub(r"\s+", " ", value).strip() if isinstance(value, str) else ""
    return text or None


def _typeset(text: str) -> str:
    return text.replace("'", "’")


def _with_du(hint: str | None) -> str | None:
    """The app says «du». The model's two formal openings are put right, a hint with any other «Sie» is dropped."""

    hint = re.sub(r"\b(Prüf|Acht)en Sie\b", r"\1e", hint or "")
    return None if not hint or _SIE.search(hint) else hint


def _gives_away(hint: str, *, better: str, text: str) -> bool:
    """The learner tries first: a hint that names a word of the right sentence they did not write is an answer."""

    return bool((set(_bare(better).split()) - set(_bare(text).split())) & set(_bare(hint).split()))


def _bare(text: str) -> str:
    """Letters and apostrophes only, without accents: a correction has to correct something."""

    import unicodedata

    flat = unicodedata.normalize("NFD", text.lower())
    return " ".join(re.findall(r"[a-z0-9']+", re.sub("[’‘`´]", "'", "".join(c for c in flat if not unicodedata.combining(c)))))


# -- one turn --------------------------------------------------------------------


def respond(
    db: Session,
    *,
    user: User,
    round_id: UUID,
    key: str,
    turn: int,
    text: str,
    chosen: dict[str, str],
    again: bool = False,
    helped: bool = False,
    spoken: bool | None = None,
    llm: Any = None,
) -> dict[str, Any] | None:
    """The character's answer to one sentence, or ``None``: then the written one is played."""

    session = round_of(db, user=user, round_id=round_id, lock=False)
    step = turn_of(key, turn)
    if session is None or step is None or not text.strip():
        return None
    if int(_meta(session).get("answers_given") or 0) >= MAX_ANSWERS:
        return None
    place = {"user": user, "round_id": round_id, "key": key, "turn": turn, "text": text.strip(), "again": again, "helped": helped, "spoken": spoken}
    if reply_is_not_french(text) and step["next"] != "judge":
        line = book()["characters"][book()["talks"][key]["who"]]["french_please"]
        said = {"on": False, "fr": line["fr"], "tr": line[native_of(user)], "face": "surprise", "help": None, "better": None, "why": None, "hint": None}
        return None if again else _keep(db, answer=said, **place)
    if _budget_reached(db, user):
        return None
    ask = payload(
        key,
        turn,
        text.strip(),
        so_far=[{"learner": entry["said"], "you": entry["fr"] or "…"} for entry in _so_far(session, key, turn, again)],
        chosen=chosen,
        memory=_memory(db, user=user, session=session, key=key),
        native=native_of(user),
        again=again,
    )
    # The answer takes a second or two: nothing is held in the meantime.
    db.commit()
    try:
        result = _ask(ask, rules=rules_for(key), llm=llm)
    except Exception as exc:  # noqa: BLE001 - the written answer is always there
        logger.warning("Le jour talk {}:{} unanswered: {}", key, turn, str(exc)[:200])
        return None
    _record_cost(db, user=user, round_id=round_id, key=key, turn=turn, result=result)
    kind = "breaks the scene"
    try:
        answer = checked(json.loads(result.content or ""), key=key, turn=turn, text=text, again=again)
    except ValueError:
        answer, kind = None, "is not JSON"
    if answer is None:
        # Never the answer itself: it has the learner's sentence in it, put right.
        logger.info(
            "Le jour talk {}:{} answer refused: it {} ({} characters, {}, round {})",
            key, turn, kind, len(result.content or ""), result.model, round_id,
        )
        db.commit()
        return None
    return _keep(db, answer=answer, **place)


def _so_far(session: AtelierSession, key: str, turn: int, again: bool) -> list[dict[str, Any]]:
    """This conversation up to here. A day can be played again: then it starts afresh."""

    said = list((_meta(session).get("talks") or {}).get(key) or [])
    return [entry for entry in said if entry["turn"] < turn or (again and entry["turn"] == turn)]


def _keep(
    db: Session, *, user: User, round_id: UUID, key: str, turn: int, text: str, again: bool, answer: dict[str, Any],
    helped: bool = False, spoken: bool | None = None,
) -> dict[str, Any] | None:
    """Files what was said, and gives the answer the name of its voice."""

    locked = round_of(db, user=user, round_id=round_id)
    if locked is None:
        return None
    db.refresh(locked)
    meta = _meta(locked)
    clip = _clip(key, answer["fr"]) if answer["fr"] else None
    entry = {
        "turn": turn, "said": text[:300], "better": answer["better"], "on": answer["on"], "fr": answer["fr"], "clip": clip,
        # what the sentence needs to come back one day (app/services/jour/retour.py)
        "why": answer["why"], "hint": answer["hint"], "helped": helped, "spoken": spoken,
    }
    talks = {**(meta.get("talks") or {}), key: [*_so_far(locked, key, turn, again), entry]}
    given = int(meta.get("answers_given") or 0) + 1
    locked.quote_payload = {**(locked.quote_payload or {}), KEY: {**meta, "talks": talks, "answers_given": given}}
    db.commit()
    return {**answer, "clip": clip}


def _model() -> str | None:
    """The model of these answers; the story's live one where it has none of its own or its key is missing."""

    from app.config import settings

    own = settings.JOUR_TALK_MODEL
    served = own and (settings.ANTHROPIC_API_KEY if own.startswith("claude") else settings.OPENAI_API_KEY)
    return own if served else settings.STORY_LIVE_MODEL


def _ask(ask: dict[str, Any], *, rules: str, llm: Any = None) -> Any:
    if llm is None:
        from app.services.llm_service import LLMService

        llm = LLMService()
    model = _model()
    return llm.generate_chat_completion(
        [{"role": "user", "content": json.dumps(ask, ensure_ascii=False)}],
        system_prompt=rules,
        temperature=0.6,
        max_tokens=900,
        response_format={"type": "json_object"},
        reasoning_effort="low",
        request_timeout=TIMEOUT_SECONDS,
        disable_retries=True,
        max_provider_attempts=1,
        prompt_cache_key="atelier-jour-talk",
        cached_message_chars=_the_same_all_talk(ask),
        **({"model": model} if model else {}),
    )


def _memory(db: Session, *, user: User, session: AtelierSession, key: str) -> list[str]:
    """What the learner has told this character on earlier days, newest last."""

    who = book()["talks"][key]["who"]
    out: list[str] = []
    for past in recent_rounds(db, user, language=language_of(session), limit=10):
        if past.id == session.id:
            continue
        for name, entries in (_meta(past).get("talks") or {}).items():
            if scene(name) != scene(key) and (book()["talks"].get(name) or {}).get("who") == who:
                out.extend(entry["better"] or entry["said"] for entry in reversed(entries) if entry.get("on"))
    return out[:MEMORY][::-1]


def _budget_reached(db: Session, user: User) -> bool:
    from fastapi import HTTPException

    from app.services.spend_guard import enforce_daily_budget

    try:
        enforce_daily_budget(db, user, open_day=True)
    except HTTPException:
        return True
    return False


def _record_cost(db: Session, *, user: User, round_id: UUID, key: str, turn: int, result: Any) -> None:
    from app.services.pilot_events import PilotEventService

    PilotEventService(db).record(
        COST_EVENT,
        user_id=user.id,
        entity_type="atelier_session",
        entity_id=round_id,
        payload={
            "talk": key, "turn": turn, "model": result.model, "provider": result.provider, "tokens": result.total_tokens,
            # The hit rate of the prompt cache is ``cache_read_tokens`` over ``prompt_tokens`` (which has all three kinds).
            **{name: int(getattr(result, name, 0) or 0) for name in ("prompt_tokens", "cache_write_tokens", "cache_read_tokens")},
        },
        cost_usd=float(result.cost or 0.0),
    )


# -- the voice ----------------------------------------------------------------------


def _clip(key: str, fr: str) -> str:
    from app.services.cast_voices import clip_id_for, voice_for_character

    return clip_id_for(voice_for_character(book()["characters"][book()["talks"][key]["who"]]["character_id"]), fr)


def voice(db: Session, *, user: User, session: AtelierSession, clip_id: str) -> Any:
    """The spoken answer, ``None`` while speech is off or fails. Only a line that was said in this
    round can be asked for (``KeyError``)."""

    from app.services.line_audio import StepLine, speak_line

    for key, entries in (_meta(session).get("talks") or {}).items():
        for entry in entries:
            if entry["clip"] and entry["clip"] == clip_id:
                talk = book()["talks"][key]
                character = book()["characters"][talk["who"]]["character_id"]
                return speak_line(db, user=user, line=StepLine(character, entry["fr"]), surface="jour", band=talk["band"]).clip
    raise KeyError(clip_id)


__all__ = ["book", "checked", "payload", "respond", "turn_of", "voice"]
