"""«Le jour» — the neighbours: what the learners of the house see of each other.

Only somebody who has said yes is there at all, under a name they chose, and only they see the others. Two things come
of it: their best scores stand on the slate of the games among the people of the café, and at the end of a day somebody
of the house may tell one thing about one of them (``app/data/jour/voisins.json``, every line written by hand).

What may be told is what somebody has done well. Never told: who was away, slow, wrong, at which level, how far in the
story, or a word anybody wrote. Two things need more care. Whoever says «tu» to somebody who is addressed with «vous»
is asked first, and is the only one who learns of it unless they say yes. That others got the same sentence wrong is
told as a number, and only while the number leaves open who it was.

Nothing is noted about anybody before they moved in, and moving out takes everything along (:func:`move_out`).
All of them live in one house of :data:`MOST` people: before the app is open to everybody it needs several.
"""
from __future__ import annotations

import json
import re
import secrets
import unicodedata
import uuid
from collections import Counter
from collections.abc import Iterable
from datetime import UTC, date, datetime, timedelta
from functools import lru_cache
from importlib import resources
from typing import Any

from sqlalchemy import delete, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.models.jour import JourNeighbour, JourNews, JourNewsRead, JourState
from app.db.models.user import User

#: So many of the others stand on somebody's slate, whoever played last first.
MOST = 24
NAME = 20
#: The highest score that is believed.
TOP = 99_999
#: Older news is no news, and after a while it is gone altogether.
STALE, GONE = timedelta(days=14), timedelta(days=60)
#: What was said and missed since then belongs to the day that has just ended.
A_DAY = timedelta(hours=36)
#: Nobody is asked «Je le raconte ?» more often, and nobody a third time about the same thing.
ASK_EVERY, ASK_TIMES = timedelta(days=7), 2
PEARL_EVERY = timedelta(days=3)
#: So many have to have missed the sentence, and as many who practise too must not have: else the number says who it was.
SAME = 2
#: The sentences somebody was last told this about; none of them twice.
SAME_KEPT = 20
MISSES = 80

#: Whom one passes at how many points; the slate itself is ``components/jour/salle/tableau.ts``.
SLATE: dict[str, tuple[tuple[str, int], ...]] = {
    "canal": (("marin", 250), ("gus", 600), ("marchand", 950), ("camille", 1250), ("romy", 1550), ("margaux", 1900), ("lila", 2400)),
    "coquilles": (("marin", 400), ("gus", 1000), ("marchand", 1700), ("margaux", 2400), ("lila", 3200), ("camille", 4200), ("romy", 5500)),
    "valises": (("gus", 200), ("lila", 600), ("marchand", 1100), ("margaux", 1800), ("romy", 2600), ("camille", 3600), ("marin", 5000)),
    "toits": (("marin", 300), ("gus", 800), ("marchand", 1500), ("camille", 2300), ("margaux", 3300), ("romy", 4600), ("lila", 6200)),
    "service": (("gus", 300), ("marin", 800), ("lila", 1500), ("camille", 2300), ("romy", 3300), ("marchand", 4600), ("margaux", 6200)),
    "trou": (("marchand", 300), ("camille", 800), ("marin", 1500), ("romy", 2300), ("margaux", 3300), ("lila", 4600), ("gus", 6200)),
}
_TU = re.compile(r"\btu\b", re.IGNORECASE)
_VOUS = re.compile(r"\b(vous|votre|vos)\b", re.IGNORECASE)
_QUOTE = re.compile(r"[«»\"“”„]")
#: Letters that are no other letter with a mark, and look like one.
_ALIKE = str.maketrans("ıłøđħŧ", "ilodht")
_NUMBERS = {
    "fr": ("deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"),
    "de": ("zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn"),
    "en": ("two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"),
}
_AND = {"fr": ("et", "autres"), "de": ("und", "andere"), "en": ("and", "others")}


class NameRefused(ValueError):
    """Not a name the others can be shown."""


class NameTaken(ValueError):
    """Somebody in the house has it already."""


@lru_cache(maxsize=1)
def book() -> dict[str, Any]:
    return json.loads(resources.files("app").joinpath("data/jour/voisins.json").read_text(encoding="utf-8"))


def enabled() -> bool:
    from app.config import settings

    return bool(settings.JOUR_VOISINS_ENABLED)


def _utc(when: datetime) -> datetime:
    return when if when.tzinfo else when.replace(tzinfo=UTC)


# -- moving in and out ---------------------------------------------------------


def clean(name: str) -> str:
    text = " ".join(unicodedata.normalize("NFC", name).split())
    if not 0 < len(text) <= NAME or not any(ch.isalpha() for ch in text) or not all(_plain(ch) for ch in text) or re.search(r"\.\S", text):
        raise NameRefused(name)
    return text.replace("'", "’")


def _plain(ch: str) -> bool:
    """Latin letters only: with others somebody could look like somebody else, or like nobody."""

    return ch in " -.'’0123456789" or (ch.isalpha() and unicodedata.name(ch, "").startswith("LATIN "))


def _fold(name: str) -> str:
    bare = "".join(ch for ch in unicodedata.normalize("NFKD", name.casefold()) if not unicodedata.combining(ch))
    return re.sub(r"\W+", "", bare.casefold().translate(_ALIKE))


def _row(db: Session, user: User, *, lock: bool = False) -> JourNeighbour | None:
    query = db.query(JourNeighbour).filter(JourNeighbour.user_id == user.id)
    return (query.with_for_update().populate_existing() if lock else query).one_or_none()


def move_in(db: Session, *, user: User, name: str, now: datetime | None = None) -> JourNeighbour:
    """The learner said yes, under this name; or has another name from now on."""

    from app.api.legal import policy_version

    now = now or datetime.now(UTC)
    name = clean(name)
    row = _row(db, user, lock=True)
    fresh = row is None
    try:
        with db.begin_nested():
            if row is None:
                kept = db.get(JourState, user.id)
                games = _games(kept.etat if kept else None)
                # what was there before is known, and not told
                row = JourNeighbour(
                    user_id=user.id, public_id=uuid.uuid4(), name=name, name_key=_fold(name), joined_at=now,
                    agreed=policy_version(), memo={"best": _best(games), "perles": _pearls(games)},
                )
                db.add(row)
            else:
                row.name, row.name_key = name, _fold(name)
    except IntegrityError as exc:
        raise NameTaken(name) from exc
    if fresh:
        _note(db, user=user, kind="emmenage", key="emmenage", lines=book()["emmenage"], now=now)
        _count(db, user, "in")
    return row


def move_out(db: Session, *, user: User) -> None:
    """Nobody sees them any more, and nothing about them stays: not the news, not who raised a hat."""

    row = _row(db, user, lock=True)
    if row is None:
        return
    mine = select(JourNews.id).where(JourNews.user_id == user.id)
    db.execute(delete(JourNewsRead).where((JourNewsRead.user_id == user.id) | JourNewsRead.news_id.in_(mine)))
    db.execute(delete(JourNews).where(JourNews.user_id == user.id))
    db.delete(row)
    _count(db, user, "out")
    db.flush()


def _count(db: Session, user: User, what: str, kind: str | None = None) -> None:
    from app.services.pilot_events import PilotEventService

    PilotEventService(db).record("jour_neighbours", user_id=user.id, entity_type="jour", payload={"code": what, **({"kind": kind} if kind else {})})


# -- the slate -----------------------------------------------------------------


def _games(etat: Any) -> dict[str, Any]:
    games = etat.get("jeux") if isinstance(etat, dict) else None
    return games if isinstance(games, dict) else {}


def _number(value: Any) -> int:
    return int(value) if isinstance(value, (int, float)) and not isinstance(value, bool) and 0 < value <= TOP else 0


def _best(games: Any) -> dict[str, int]:
    best = games.get("best") if isinstance(games, dict) else None
    return {game: points for game in SLATE if (points := _number(best.get(game)))} if isinstance(best, dict) else {}


def _pearls(games: dict[str, Any]) -> int:
    named = games.get("perles")
    return max(_number(games.get("total")), len(named) if isinstance(named, list) else 0)


def _who(row: JourNeighbour, avatar: Any) -> dict[str, Any]:
    return {"id": str(row.public_id), "name": row.name, "avatar": avatar if isinstance(avatar, dict) else None}


def house(db: Session, *, user: User) -> dict[str, Any]:
    """Who lives here. Whoever has not moved in learns only how many there are."""

    if not enabled():
        return {"on": False, "joined": False, "name": "", "count": 0, "people": []}
    row = _row(db, user)
    count = db.scalar(select(func.count()).select_from(JourNeighbour).where(JourNeighbour.user_id != user.id)) or 0
    if row is None:
        return {"on": True, "joined": False, "name": _first_name(user), "count": count, "people": []}
    rows = db.execute(
        select(JourNeighbour, User.avatar, JourState.etat[("jeux", "best")])
        .join(User, User.id == JourNeighbour.user_id)
        .outerjoin(JourState, JourState.user_id == JourNeighbour.user_id)
        .where(JourNeighbour.user_id != user.id)
        .order_by(JourState.updated_at.desc().nulls_last(), JourNeighbour.joined_at)
        .limit(MOST)
    )
    # by name: the order they come in would say who was here last
    people = sorted(({**_who(other, avatar), "best": _best({"best": best})} for other, avatar, best in rows), key=lambda one: _fold(one["name"]))
    return {"on": True, "joined": True, "name": row.name, "count": count, "people": people}


def _first_name(user: User) -> str:
    try:
        return clean((user.full_name or "").split()[0][:NAME])
    except (IndexError, NameRefused):
        return ""


# -- what is worth telling -----------------------------------------------------


def _note(db: Session, *, user: User, kind: str, key: str, lines: list[Any], now: datetime, about: str | None = None, state: str = "open") -> None:
    if db.scalar(select(JourNews.id).where(JourNews.user_id == user.id, JourNews.key == key)) is not None:
        return
    db.add(JourNews(
        id=uuid.uuid4(), user_id=user.id, kind=kind, key=key, state=state, created_at=now,
        # one line for everybody: two learners who know each other have heard the same
        payload={"line": secrets.randbelow(len(lines)), **({"about": about} if about else {})},
    ))
    db.flush()


def notice(db: Session, *, user: User, etat: dict[str, Any], now: datetime | None = None) -> None:
    """The learner's state was written: has somebody on the slate been passed, or a mistake become a pearl?"""

    if not enabled() or (row := _row(db, user, lock=True)) is None:
        return
    now = now or datetime.now(UTC)
    games, memo = _games(etat), dict(row.memo or {})
    before, best = memo.get("best") or {}, _best(games)
    for game, points in best.items():
        passed = [who for who, at in SLATE[game] if before.get(game, 0) < at <= points]
        if passed:
            _note(db, user=user, kind="passe", key=f"passe:{game}:{passed[-1]}", lines=book()["passe"][passed[-1]], about=passed[-1], now=now)
    pearls = _pearls(games)
    if pearls > (memo.get("perles") or 0):
        last = db.scalar(select(func.max(JourNews.created_at)).where(JourNews.user_id == user.id, JourNews.kind == "perle"))
        if last is None or now - _utc(last) >= PEARL_EVERY:
            _note(db, user=user, kind="perle", key=f"perle:{pearls}", lines=book()["perle"], now=now)
    memo |= {"best": {game: max(before.get(game, 0), best.get(game, 0)) for game in {*before, *best}}, "perles": max(pearls, memo.get("perles") or 0)}
    if memo != row.memo:
        row.memo = memo
        db.flush()


def _look_back(db: Session, *, user: User, row: JourNeighbour, now: datetime) -> list[dict[str, Any]]:
    """The day that has just ended: a long conversation, a «tu» that slipped out. Gives back the sentences that were missed."""

    from app.services.jour.causeries import causeries, lire, longues
    from app.services.jour.jeux import _missed
    from app.services.jour.practice import _meta, recent_rounds
    from app.services.jour.talk import book as talks
    from app.services.jour.talk import scene

    since = max(now - A_DAY, _utc(row.joined_at))
    rounds = [one for one in recent_rounds(db, user, limit=6) if _utc(one.started_at) >= since]
    spoken = {key: entries for one in reversed(rounds) for key, entries in (_meta(one).get("talks") or {}).items() if key in talks()["talks"]}
    if spoken:
        # all of them say what is usual for somebody; told is only one that was itself had since then
        lately = [had for one in rounds for key, entries in (_meta(one).get("talks") or {}).items() if (had := lire(key, entries))]
        for one in longues(causeries(db, user)):
            if one in lately and one.who in book()["causerie"]:
                _note(db, user=user, kind="causerie", key=f"causerie:{one.scene}", lines=book()["causerie"][one.who], about=one.who, now=now)
    memo = dict(row.memo or {})
    for key, entries in spoken.items():
        who = talks()["talks"][key]["who"]
        if who in book()["tu"] and any(_slipped(entry) for entry in entries) and _may_ask(db, user=user, memo=memo, now=now):
            _note(db, user=user, kind="tu", key=f"tu:{scene(key)}", lines=[book()["tu"][who]], about=who, now=now, state="ask")
    missed, _words = _missed(rounds)
    today = now.date()
    kept = {key: day for key, day in (memo.get("missed") or {}).items() if today - date.fromisoformat(day) <= STALE}
    kept |= {item["id"]: today.isoformat() for item in missed}
    row.memo = {**memo, "missed": dict(sorted(kept.items(), key=lambda pair: pair[1], reverse=True)[:MISSES])}
    return missed


def _slipped(entry: Any) -> bool:
    """«Tu» to somebody one says «vous» to, in a sentence of the learner's own that was understood."""

    if not isinstance(entry, dict) or not entry.get("on") or entry.get("helped"):
        return False
    said = str(entry.get("said") or "")
    return bool(_TU.search(said)) and not _VOUS.search(said) and not _QUOTE.search(said)


def _may_ask(db: Session, *, user: User, memo: dict[str, Any], now: datetime) -> bool:
    asked = memo.get("asked")
    if asked and now - datetime.fromisoformat(asked) < ASK_EVERY:
        return False
    return db.scalar(select(JourNews.id).where(JourNews.user_id == user.id, JourNews.state == "ask").limit(1)) is None


# -- the end of a day ----------------------------------------------------------


def evening(db: Session, *, user: User, now: datetime | None = None) -> dict[str, Any] | None:
    """The one thing somebody tells the learner at the end of their day, or nothing: then nobody says anything."""

    from app.services.streak import local_today

    if not enabled() or (row := _row(db, user, lock=True)) is None:
        return None
    now = now or datetime.now(UTC)
    today = local_today(user, now)
    if row.evening_on == today:
        return None
    db.execute(delete(JourNewsRead).where(JourNewsRead.news_id.in_(select(JourNews.id).where(JourNews.user_id == user.id, JourNews.created_at < now - GONE))))
    db.execute(delete(JourNews).where(JourNews.user_id == user.id, JourNews.created_at < now - GONE))
    missed = _look_back(db, user=user, row=row, now=now)
    last = (row.memo or {}).get("last")
    told = _question(db, user=user, row=row, now=now) or _hats(db, user=user)
    if told is None and last != "pareil":
        told = _same(db, user=user, row=row, missed=missed)
    told = told or _news(db, user=user, row=row, last=last, now=now) or _same(db, user=user, row=row, missed=missed)
    if told is not None:
        row.evening_on = today
        row.memo = {**row.memo, "last": told["kind"]}
        _count(db, user, "told", told["kind"])
    db.flush()
    return told


def _said(line: dict[str, Any], **words: dict[str, str] | str) -> dict[str, str]:
    """The line in its three languages, with the names and numbers in it."""

    out = {}
    for lang in ("fr", "de", "en"):
        text = line[lang]
        for name, value in words.items():
            text = text.replace(f"{{{name}}}", value if isinstance(value, str) else value[lang])
        out[lang] = text[0].upper() + text[1:]
    return out


def _item(kind: str, line: dict[str, Any], said: dict[str, str], **more: Any) -> dict[str, Any]:
    return {"kind": kind, "id": None, "who": line["who"], "face": line["face"], "line": said, "told": None, "person": None, "sentence": None, "hat": False, **more}


def _line_of(news: JourNews) -> dict[str, Any] | None:
    """The written line of this news; ``None`` where the book does not have it any more."""

    about = news.payload.get("about")
    lines: Any = book().get(news.kind)
    if about is not None:
        lines = (lines or {}).get(about)
    if news.kind == "tu":
        return (lines or {}).get("told")
    return lines[int(news.payload.get("line") or 0) % len(lines)] if lines else None


def _question(db: Session, *, user: User, row: JourNeighbour, now: datetime) -> dict[str, Any] | None:
    news = db.scalar(select(JourNews).where(JourNews.user_id == user.id, JourNews.state == "ask").order_by(JourNews.created_at).limit(1))
    if news is None or (line := _line_of(news)) is None:
        return None
    asked = int(news.payload.get("asked") or 0) + 1
    if asked > ASK_TIMES:
        news.state = "kept"
        return None
    news.payload = {**news.payload, "asked": asked}
    row.memo = {**row.memo, "asked": now.isoformat()}
    question = book()["tu"][news.payload["about"]]["ask"]
    return _item("ask", question, _said(question), id=str(news.id), told=_said(line, nom=row.name))


def _hats(db: Session, *, user: User) -> dict[str, Any] | None:
    rows = db.execute(
        select(JourNewsRead, JourNeighbour.name)
        .join(JourNews, JourNews.id == JourNewsRead.news_id)
        .join(JourNeighbour, JourNeighbour.user_id == JourNewsRead.user_id)
        .where(JourNews.user_id == user.id, JourNewsRead.hat.is_(True), JourNewsRead.hat_told.is_(False))
        .order_by(JourNewsRead.read_at, JourNeighbour.name)
    ).all()
    if not rows:
        return None
    for read, _name in rows:
        read.hat_told = True
    names = list(dict.fromkeys(name for _read, name in rows))
    line = secrets.choice(book()["chapeau"])
    return _item("chapeau", line, _said(line, noms={lang: _together(names, lang) for lang in _AND}))


def _together(names: list[str], lang: str) -> str:
    both, others = _AND[lang]
    if len(names) == 1:
        return names[0]
    if len(names) > 3:
        names = [*names[:2], f"{_counted(len(names) - 2, lang)} {others}"]
    return f"{', '.join(names[:-1])} {both} {names[-1]}"


def _counted(n: int, lang: str) -> str:
    words = _NUMBERS[lang]
    return words[n - 2] if 2 <= n < len(words) + 2 else str(n)


def _same(db: Session, *, user: User, row: JourNeighbour, missed: Iterable[dict[str, Any]]) -> dict[str, Any] | None:
    """How many others missed the same sentence: a number, and only while it leaves open who."""

    heard = list((row.memo or {}).get("pareil") or [])
    items = {item["id"]: item for item in missed if item["id"] not in heard}
    if not items:
        return None
    # whoever has not practised lately cannot be the one, and everybody knows who is new
    memos = db.scalars(select(JourNeighbour.memo).where(JourNeighbour.user_id != user.id))
    others = [theirs for memo in memos if (theirs := set((memo or {}).get("missed") or {}))]
    counts = Counter(key for theirs in others for key in theirs if key in items)
    for key, n in counts.most_common():
        if SAME <= n <= len(others) - SAME:
            row.memo = {**row.memo, "pareil": [key, *heard][:SAME_KEPT]}
            line = secrets.choice(book()["pareil"])
            item = items[key]
            return _item(
                "pareil", line, _said(line, n={lang: _counted(n, lang) for lang in _NUMBERS}),
                sentence={"fr": item["fr"], "tr": str(item.get("tr") or "").split("\n")[-1]},
            )
    return None


def _news(db: Session, *, user: User, row: JourNeighbour, last: str | None, now: datetime) -> dict[str, Any] | None:
    heard = select(JourNewsRead.news_id).where(JourNewsRead.user_id == user.id)
    rows = db.execute(
        select(JourNews, JourNeighbour, User.avatar)
        .join(JourNeighbour, JourNeighbour.user_id == JourNews.user_id)
        .join(User, User.id == JourNews.user_id)
        .where(JourNews.user_id != user.id, JourNews.state == "open", JourNews.created_at >= now - STALE, JourNews.id.not_in(heard))
        .order_by(JourNews.created_at.desc())
        .limit(120)
    ).all()
    often = Counter(db.scalars(select(JourNews.user_id).join(JourNewsRead, JourNewsRead.news_id == JourNews.id).where(JourNewsRead.user_id == user.id)))
    found = []
    for news, who, avatar in rows:
        line = _line_of(news)
        if line is None or (news.kind == "emmenage" and _utc(news.created_at) < _utc(row.joined_at)) or _namesake(who.name, news, line):
            continue
        found.append(((news.kind == last, news.kind != "tu", often[news.user_id], -_utc(news.created_at).timestamp()), news, who, avatar, line))
    if not found:
        return None
    # something else than yesterday, then whoever one has heard least about
    _order, news, who, avatar, line = min(found, key=lambda one: one[0])
    db.add(JourNewsRead(news_id=news.id, user_id=user.id, read_at=now, hat=False, hat_told=False))
    return _item(news.kind, line, _said(line, nom=who.name), id=str(news.id), person=_who(who, avatar), hat=news.kind != "emmenage")


def _namesake(name: str, news: JourNews, line: dict[str, Any]) -> bool:
    """«Camille a dépassé Camille» tells nobody anything."""

    return not {_fold(name), *map(_fold, name.split())}.isdisjoint({_fold(line["who"]), _fold(str(news.payload.get("about") or ""))} - {""})


# -- what the learner answers --------------------------------------------------


def permit(db: Session, *, user: User, news_id: uuid.UUID, yes: bool, now: datetime | None = None) -> bool:
    """«Je le raconte ?» False where nothing of theirs was waiting for an answer."""

    news = db.scalar(select(JourNews).where(JourNews.id == news_id, JourNews.user_id == user.id, JourNews.state == "ask").with_for_update())
    if news is None:
        return False
    news.state, news.created_at = ("open", now or datetime.now(UTC)) if yes and enabled() else ("kept", news.created_at)
    _count(db, user, "yes" if news.state == "open" else "no", news.kind)
    db.flush()
    return True


def raise_hat(db: Session, *, user: User, news_id: uuid.UUID) -> bool:
    """For something the learner was told; False for anything else."""

    read = db.get(JourNewsRead, (news_id, user.id), with_for_update=True)
    if read is None or not enabled():
        return False
    if not read.hat:
        read.hat = True
        _count(db, user, "hat")
        db.flush()
    return True


__all__ = ["SLATE", "NameRefused", "NameTaken", "book", "enabled", "evening", "house", "move_in", "move_out", "notice", "permit", "raise_hat"]
