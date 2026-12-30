"""«Getting ready»: what this learner practises today, between the scene and the conversation.

Nothing is planned here. The words come from the word schedule, the day's rule and the rule due
for review from La Forge's picker, a rule's starting rung from its own progress; the story adds
the words it has just used, inside the day's new-word dose. Every answer is graded again on the
server and goes straight back into those records.

A round is an ``AtelierSession`` with a status of its own (:data:`OPEN` → :data:`DONE`), so
nothing that counts séances sees it. There is one round per house, story day and local date: opening
it again returns the same round with the answers already given, so a reload never repeats a word and
never counts it twice.

Most cards are turned and swiped. A few a day (``Tempo.asked``) are asked for in French instead, typed or
spoken (``ask`` on the card): only that makes a word *nailed* (:mod:`app.services.jour.preuve`).

A round belongs to one house (:mod:`app.services.jour.cours`) and holds only the words, rules and
checked claims of its language. The day's dose of new words and new rules is the person's, whatever
house they play in.

Once a week the round also carries a *check* (:data:`CHECK_EVERY_DAYS`): a random handful of the
nailed words that are not due, asked cold and answered the same way. The result is shown beside the
claim (:mod:`app.services.jour.standing`).

One sentence of the learner's own may come back with its mistake in it (``retour``, :mod:`app.services.jour.retour`).
"""
from __future__ import annotations

import random
from collections.abc import Iterable
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta
from typing import Any
from uuid import UUID

from sqlalchemy.orm import Session

from app.core import forge as core
from app.core.forge import ForgeState
from app.db.models.atelier import AtelierSession
from app.db.models.grammar import GrammarConcept, UserGrammarProgress
from app.db.models.progress import UserVocabularyProgress
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.services.jour.cours import FRENCH, at_home, rounds_of, words_of
from app.services.jour.familles import famille_de, units_beside
from app.services.jour.items import FORMATS, OPEN, RIGHT, akin, grade, meaning, rule_item
from app.services.jour.niveau import WRITES_FROM, band_of, below_level, owes_sentence, owing
from app.services.jour.preuve import (
    DAYS,
    asked_since,
    day_end,
    is_word_nailed,
    may_ask,
    recall_of,
    zone_of,
)
from app.services.jour.retour import CARDS, SENTENCE, TRY, pick, same, tried
from app.services.jour.rythme import OPENS, STORY, Rappel, episode_of, rappels
from app.services.jour.saison import lesson
from app.services.jour.tempo import room_for_new, tempo_of
from app.services.word_examples import Example, example_of

KEY = "jour"
OPENED, DONE = "jour", "jour_done"

#: One deck of cards to turn, a few words to answer, then the rules; how big the deck is and how many rules,
#: the learner's speed says (:mod:`app.services.jour.tempo`). The story's words come first, then what is due.
STORY_WORDS = 5
#: The words to answer in French (``Tempo.asked``) lie on top of the deck. In their place on the day of the check: its
#: words. Taken out of the deck instead they would cost the level twice its time (simulated), because the cards of the
#: words already understood would not be turned.
#: Sentences for the day's rule, for the one from the time before (the round begins with it), and for any other.
RULE_ITEMS, OPENING_ITEMS, REVIEW_ITEMS = 5, 3, 2
#: On a free day between two weeks (``review``): so many rules at most, each with as many sentences as an opening one.
REVIEW_RULES = 5
#: How the session poses a word → the review format it is graded and scheduled as. A card is
#: turned and rated by the learner; the other formats are answered.
CARD = "card"
KNEW, FORGOT = "knew", "again"
WORD_FORMATS = {CARD: "flashcard", "choose": "choice", "type": "typed", "line": "cloze", "hear": "audio"}
#: The two buttons of the deck (``SWIPE_RATING`` in ``components/lexique/swipe.ts``).
CARD_RATING = {KNEW: 2, FORGOT: 0}
CHECK_EVERY_DAYS, CHECK_WORDS, CHECK_NEEDS = 7, 5, 10
_BLANK = "_____"
_MAX_TRIES = 200


@dataclass(slots=True)
class StoryWord:
    """A word the story day teaches, as its script names it."""

    fr: str
    tr: str
    line: str
    line_tr: str = ""
    #: The form it has in the line, when that is not the word itself.
    form: str | None = None


# -- opening -------------------------------------------------------------------


def open_round(
    db: Session,
    *,
    user: User,
    day: int,
    rules: Iterable[str] = (),
    words: Iterable[StoryWord] = (),
    language: str = FRENCH,
    now: datetime | None = None,
    review: bool = False,
) -> dict[str, Any]:
    """Today's round of a day of the story or of a journey; asked for again, the same one.

    ``review``: the story rests today. The round has what was learned, the rules of the week and the words that are
    due or shaky, and neither a new word nor a new rule.

    Whoever plays in both places on one day practises in full once: the second round has the words of
    its own story and an episode's own rule, and nothing else, neither words that are due nor older rules. The
    first episode of two houses has the same number, so a round is looked for in its own house only.
    """

    from app.services.pilot_events import PilotEventService
    from app.services.streak import local_today

    now = now or datetime.now(UTC)
    today = local_today(user, now)
    learner = at_home(user, language)
    rounds = recent_rounds(db, user, language=language)
    for session in rounds:
        meta = _meta(session)
        if meta.get("day") == day and meta.get("date") == today.isoformat():
            if session.status == OPENED and not meta.get("answers") and not meta.get("review") and _practised_today(rounds, day=day, today=today):
                _shorten(session)
                db.flush([session])
            return view(session)

    short = _practised_today(rounds, day=day, today=today)
    native = native_of(user)
    seed = f"{user.id}:jour:{day}:{today.isoformat()}"
    cards = _word_cards(db, user=learner, words=list(words), native=native, now=now, review=review)
    rule_sets, state, fingerprints = _rule_sets(
        db, user=learner, day=day, rules=list(rules), played=[_meta(session) for session in rounds], native=native, seed=seed, now=now,
        today=today, short=short, review=review,
    )
    if short:
        cards, check, retour = _own_words(cards), [], None
    else:
        taken = {card["word_id"] for card in cards if card["word_id"]}
        check = _check_cards(db, user=learner, rounds=rounds, taken=taken, native=native, seed=seed, today=today, now=now)
        if check:
            cards = [card for card in cards if "ask" not in card]
        retour = pick(db, user=user, rounds=rounds, today=today)
    cards = cards[: tempo_of(user).deck - (CARDS if retour else 0) + sum("ask" in card for card in cards)]

    session = AtelierSession(
        user_id=user.id,
        selected_concept_ids=[rule["concept_id"] for rule in rule_sets],
        quote_payload={
            KEY: {
                "language": language,
                "day": day,
                "date": today.isoformat(),
                "words": cards,
                "rules": rule_sets,
                "check": check,
                "retour": retour,
                # a second round of a day is cut down to its own story; this one has none
                "review": review,
                "state": state.to_dict(),
                "answers": {},
            }
        },
        status=OPENED,
        recap_payload={},
    )
    db.add(session)
    db.flush([session])
    _remember_sentences(db, user=user, session=session, fingerprints=fingerprints)
    PilotEventService(db).record(
        "jour_started",
        user_id=user.id,
        entity_type="atelier_session",
        entity_id=session.id,
        payload={"day": day, "words": len(cards), "rules": len(rule_sets), "check": len(check), "retour": bool(retour), "review": review},
    )
    return view(session)


def _practised_today(rounds: Iterable[AtelierSession], *, day: int, today: date) -> bool:
    """Whether something was practised today already, for another day of the story or of a journey."""

    return any(
        meta.get("date") == today.isoformat() and meta.get("day") != day and (session.status == DONE or meta.get("answers"))
        for session in rounds
        for meta in [_meta(session)]
    )


def _own_words(cards: Iterable[dict[str, Any]]) -> list[dict[str, Any]]:
    return [card for card in cards if card["kind"] == "story"]


def _shorten(session: AtelierSession) -> None:
    """A round that was opened and not begun, and by now it is the second one of its day."""

    meta = _meta(session)
    rules = [rule for rule in meta.get("rules") or [] if rule.get(STORY)]
    own = {"words": _own_words(meta.get("words") or []), "rules": rules, "check": [], "retour": None}
    session.selected_concept_ids = [rule["concept_id"] for rule in rules]
    session.quote_payload = {**(session.quote_payload or {}), KEY: {**meta, **own}}


def view(session: AtelierSession) -> dict[str, Any]:
    from app.services.jour.ear import enabled

    meta = _meta(session)
    return {
        "id": str(session.id),
        "day": meta.get("day"),
        "done": session.status == DONE,
        "words": meta.get("words") or [],
        "rules": meta.get("rules") or [],
        "check": meta.get("check") or [],
        "retour": meta.get("retour"),
        "answers": {key: value["result"] for key, value in (meta.get("answers") or {}).items()},
        # whether the learner may say things aloud today: speech is on, and so is «Laut antworten» in the settings
        "aloud": enabled() and session.user.voice_input_enabled is not False,
    }


def native_of(user: User) -> str:
    """The session is written in German and English."""

    from app.services.chrome_language import user_mother_tongue

    return "de" if user_mother_tongue(user) == "de" else "en"


def recent_rounds(db: Session, user: User, *, language: str = FRENCH, limit: int = 60) -> list[AtelierSession]:
    """The learner's rounds in one house, newest first."""

    return (
        db.query(AtelierSession)
        .filter(
            AtelierSession.user_id == user.id,
            AtelierSession.status.in_([OPENED, DONE]),
            rounds_of(language, key=KEY),
        )
        .order_by(AtelierSession.started_at.desc(), AtelierSession.id.desc())
        .limit(limit)
        .all()
    )


def round_of(db: Session, *, user: User, round_id: UUID, lock: bool = True) -> AtelierSession | None:
    """The learner's own round; locked to write to it, since answers may arrive two at a time."""

    query = db.query(AtelierSession).filter(
        AtelierSession.id == round_id,
        AtelierSession.user_id == user.id,
        AtelierSession.status.in_([OPENED, DONE]),
    )
    return (query.with_for_update() if lock else query).one_or_none()


def language_of(session: AtelierSession) -> str:
    """The language of the house this round was played in."""

    return str(_meta(session).get("language") or FRENCH)


def _meta(session: AtelierSession) -> dict[str, Any]:
    payload = session.quote_payload if isinstance(session.quote_payload, dict) else {}
    return dict(payload.get(KEY) or {})


def meta_of(session: AtelierSession) -> dict[str, Any]:
    """What the round keeps: its cards, its rules, the answers, and where the line was when it ended."""

    return _meta(session)


# -- words ---------------------------------------------------------------------


def _word_cards(
    db: Session, *, user: User, words: list[StoryWord], native: str, now: datetime, review: bool = False
) -> list[dict[str, Any]]:
    from app.services.kept_words import catalogue_row_for
    from app.services.level_coverage import WORD_KNOWN_RETRIEVABILITY, is_word_known
    from app.services.progress import ProgressService
    from app.services.streak import local_today
    from app.services.vocabulary_pace import journey_reservation

    service = ProgressService(db)
    language = _language(user)
    room = 0 if review else room_for_new(db, user, now=now)
    tempo = tempo_of(user)

    story: list[dict[str, Any]] = []
    story_ids: set[int] = set()
    for spoken in words:
        if len(story) >= STORY_WORDS:
            break
        row = catalogue_row_for(db, term=_bare(spoken.fr), language=language, native=native, among=words_of(language))
        progress = service.get_progress(user_id=user.id, word_id=row.id) if row is not None else None
        if progress is not None and is_word_known(progress, now=now):
            continue
        if row is not None and progress is None:
            # Past the day's dose the word is still practised, but it adds no review to come.
            row, room = (row, room - 1) if room > 0 else (None, 0)
        story.append(_story_card(spoken, row, is_new=progress is None))
        if row is not None:
            story_ids.add(int(row.id))

    _planned, reserved = journey_reservation(db, user, now=now)
    context = service.get_vocabulary_due_context(
        user=user,
        limit=tempo.due + tempo.asked + tempo.shaky + tempo.new + len(story_ids),
        due_limit=tempo.due + tempo.asked + len(story_ids),
        fragile_limit=tempo.shaky + len(story_ids),
        new_limit=min(tempo.new, room) + (len(story_ids) if room > 0 else 0),
        topic_limit=0,
        linked_limit=0,
        now=now,
        exclude_new_word_ids=reserved,
        due_by=day_end(local_today(user, now), zone_of(user)),
    )
    out = _asked_cards(db, service, user=user, language=language, without=story_ids, now=now)
    asked = {card["word_id"] for card in out}
    for bucket, kind, count in (
        ("due_words", "due", tempo.due),
        ("fragile_words", "shaky", tempo.shaky),
        ("new_words", "new", min(tempo.new, room)),
    ):
        picked = [
            item
            for item in context.get(bucket) or []
            if int(item["word_id"]) not in story_ids | asked
            # A word that is still remembered well takes nobody's place.
            and not (kind == "shaky" and float(item.get("retrievability") or 0.0) >= WORD_KNOWN_RETRIEVABILITY)
        ]
        out.extend(card for item in picked[:count] if (card := _deck_card(item, kind=kind)) is not None)
    return [*story, *out]


def _asked_cards(
    db: Session, service: Any, *, user: User, language: str, without: set[int], now: datetime
) -> list[dict[str, Any]]:
    """The words to answer in French today: those that need the fewest more days come first.

    Before them, once, the ones that got a pearl in the games: what was practised there is proven here. The pearl
    itself counts for nothing, and it does not make a word ripe that is not (``may_ask``).
    """

    from app.services.jour import etat
    from app.services.streak import local_today

    zone, today = zone_of(user), local_today(user, now)
    state = etat.read(db, user=user)
    pearls = etat.pearls(state.etat if state else None)
    rows = (
        db.query(UserVocabularyProgress, VocabularyWord)
        .join(VocabularyWord, VocabularyWord.id == UserVocabularyProgress.word_id)
        .filter(
            UserVocabularyProgress.user_id == user.id, UserVocabularyProgress.reps >= 1,
            VocabularyWord.language == language, words_of(language),
        )
        .all()
    )
    waiting = [
        (
            int(word.id) not in pearls or asked_since(progress, pearls[int(word.id)]),
            recall_of(progress, zone=zone).missing, str(progress.due_date or ""), int(word.id), word,
        )
        for progress, word in rows
        if int(word.id) not in without and may_ask(progress, now=now, today=today, zone=zone)
    ]
    out: list[dict[str, Any]] = []
    for _pearl, missing, _due, _id, word in sorted(waiting, key=lambda row: row[:4]):
        if len(out) >= tempo_of(user).asked:
            break
        item = service._serialize_vocabulary_word_for_context(user=user, word=word, bucket="due", now=now)
        card = _deck_card(item, kind="due")
        if card is not None:
            # so many of the three days are there: a right answer today is the next one
            out.append({**_asked(card, word), "days": DAYS - missing})
    return out


def _asked(card: dict[str, Any], word: VocabularyWord) -> dict[str, Any]:
    """The card as a question: into its own sentence where the word stands there as it is learned, else alone."""

    from app.services.recall_ladder import is_inflected
    from app.services.vocab_fsrs import card_french

    line = card.get("line")
    fits = bool(line) and not is_inflected(line["w"], str(word.word))
    return {**card, "front": "tr", "ask": "line" if fits else "type", "accept": list(dict.fromkeys([str(word.word), *card_french(word)]))}


def _language(learner: User) -> str:
    """The language of the house somebody is in (:func:`app.services.jour.cours.at_home`)."""

    return str(learner.target_language or FRENCH).strip() or FRENCH


def _bare(term: str) -> str:
    """The word without the article the script shows it with («la clé» → «clé»)."""

    from app.services.answer_acceptance import _strip_article, fold_typography

    return _strip_article(fold_typography(term))[1] or term


def _story_card(spoken: StoryWord, row: VocabularyWord | None, *, is_new: bool) -> dict[str, Any]:
    from app.services.recall_ladder import scene_form

    blank = scene_form(spoken.line, _bare(spoken.fr), spoken.form)
    return {
        "id": f"w:{row.id}" if row is not None else f"s:{spoken.fr}",
        "word_id": int(row.id) if row is not None else None,
        "kind": "story",
        "is_new": is_new,
        "fr": spoken.fr,
        "tr": spoken.tr,
        "accept": list(dict.fromkeys([spoken.fr, _bare(spoken.fr)])),
        "line": _line(blank, spoken.line_tr),
        "front": "fr" if is_new else "tr",
        "context": {"sentence": spoken.line, "form": spoken.form},
    }


def _line(blank: dict[str, Any] | None, translation: str | None) -> dict[str, Any] | None:
    if not blank or _BLANK not in str(blank.get("sentence_fr") or ""):
        return None
    before, after = str(blank["sentence_fr"]).split(_BLANK, 1)
    return {
        "a": before.strip(),
        "b": after.strip(),
        "w": blank["expected_fr"],
        "accept": list(blank.get("accepted") or [blank["expected_fr"]]),
        "tr": translation or "",
    }


def _deck_card(item: dict[str, Any], *, kind: str) -> dict[str, Any] | None:
    from app.services.recall_ladder import blank_word

    gloss = meaning(str(item.get("translation") or ""))
    word = str(item.get("word") or "").strip()
    if not gloss or not word:
        return None
    cue = item.get("scene_cue") or {}
    example = str(item.get("example_sentence") or "").strip()
    form = str(item.get("example_form") or "")
    own_line = str(cue.get("sentence_fr") or "")
    if own_line:
        blank = {"sentence_fr": own_line, "expected_fr": cue.get("expected_fr") or word}
        translation = None
    else:
        head = word.split()[-1] if " " not in word or word.split()[0].lower() in {"le", "la", "les", "un", "une"} else word
        blank = {"sentence_fr": blank_word(example, form or word) or "", "expected_fr": form or head}
        translation = item.get("example_translation")
    return {
        "id": f"w:{item['word_id']}",
        "word_id": int(item["word_id"]),
        "kind": kind,
        "is_new": bool(item.get("is_new")),
        **noun_fields(word, item.get("gender"), item.get("number")),
        "tr": gloss,
        "accept": [word],
        "line": _line(blank, translation),
        # an example in which the word was not found as it stands («il secoue» for «secouer»)
        "example": {"fr": example, "tr": str(item.get("example_translation") or "")} if example else None,
        # the side the word drill would ask from at this point of the ladder
        "front": "fr" if item.get("ladder") in {None, "recognition", "audio"} else "tr",
    }


def noun_fields(word: str, gender: Any, number: Any) -> dict[str, Any]:
    """The word and what its article is drawn from (``lib/french-noun.ts`` owns that rule)."""

    return {"fr": word, "gender": gender or None, "number": number or None}


# -- the weekly check ------------------------------------------------------------


def check_results(
    rounds: Iterable[AtelierSession], *, since: date | None = None, answered: bool = False
) -> list[tuple[date, bool]]:
    """Every checked claim, ``(day, was it right)``, newest first; ``answered``: without those only swiped."""

    out: list[tuple[date, bool]] = []
    for session in rounds:
        meta = _meta(session)
        day = date.fromisoformat(str(meta.get("date") or "1970-01-01"))
        if since is not None and day < since:
            continue
        answers = meta.get("answers") or {}
        out.extend(
            (day, answers[c["id"]]["result"] == RIGHT)
            for c in meta.get("check") or []
            if c["id"] in answers and not (answered and answers[c["id"]]["format"] == CARD)
        )
    return out


def _check_cards(
    db: Session,
    *,
    user: User,
    rounds: list[AtelierSession],
    taken: set[int],
    native: str,
    seed: str,
    today: date,
    now: datetime,
) -> list[dict[str, Any]]:
    from app.services.glosses import resolve_gloss
    from app.services.lexicon_grammar import word_grammar, word_number
    from app.services.progress import vocabulary_progress_is_due

    zone = zone_of(user)
    if check_results(rounds, since=today - timedelta(days=CHECK_EVERY_DAYS - 1)):
        return []
    rows = (
        db.query(UserVocabularyProgress, VocabularyWord)
        .join(VocabularyWord, VocabularyWord.id == UserVocabularyProgress.word_id)
        .filter(
            UserVocabularyProgress.user_id == user.id, UserVocabularyProgress.reps >= 2, words_of(_language(user))
        )
        .order_by(UserVocabularyProgress.word_id)
        .all()
    )
    known = [
        (word, gloss)
        for progress, word in rows
        if int(word.id) not in taken
        and not vocabulary_progress_is_due(progress, day_end(today, zone))
        and is_word_nailed(progress, now=now, zone=zone)
        and (gloss := resolve_gloss(word, native)[0])
    ]
    if len(known) < CHECK_NEEDS:
        return []
    picked = random.Random(f"{seed}:check").sample(known, CHECK_WORDS)  # noqa: S311 - a sample, not a secret
    return [
        _asked({
            "id": f"c:{word.id}",
            "word_id": int(word.id),
            "kind": "check",
            "is_new": False,
            **noun_fields(str(word.word), word_grammar(word)[1], word_number(word)),
            "tr": meaning(gloss),
            "accept": [str(word.word)],
            "line": _line_of(example, str(word.word)),
            "example": {"fr": example.fr, "tr": example.tr} if example else None,
        }, word)
        for word, gloss in picked
        for example in [example_of(word, native)]
    ]


def _line_of(example: Example | None, word: str) -> dict[str, Any] | None:
    from app.services.recall_ladder import blank_word

    form = (example and example.form) or word
    return _line({"sentence_fr": blank_word(example.fr, form) or "", "expected_fr": form}, example.tr) if example else None


# -- rules -----------------------------------------------------------------------


def _rule_sets(
    db: Session,
    *,
    user: User,
    day: int,
    rules: list[str],
    played: list[dict[str, Any]],
    native: str,
    seed: str,
    now: datetime,
    today: date,
    short: bool = False,
    review: bool = False,
) -> tuple[list[dict[str, Any]], ForgeState, list[tuple[str, str]]]:
    from app.services.atelier import served_fingerprints
    from app.services.concept_life import STAGE_INTRODUCED
    from app.services.concept_titles import concept_title
    from app.services.forge import PickedUnit, forge_units
    from app.services.forge_picker import ROLE_TODAY, forge_plan

    # an episode may practise its rule on sentences of its own
    own = lesson(day) or {}
    begun = {row.concept_id: row for row in db.query(UserGrammarProgress).filter(UserGrammarProgress.user_id == user.id)}
    story: int | None = None
    back: dict[int, Rappel] = {}
    picked: list[Any] = []
    if review:
        due = rappels(played, day=day, today=today, review=True)
        back = {r.concept_id: r for r in _coming_back(db, due, begun=begun, without=None)}
        picked = _to_review(db, user=user, back=back, begun=begun, now=now)
    if not picked:
        # whoever has met no rule yet has nothing to review
        review = False
        story = _story_rule(db, user, rules, now=now, episode=episode_of(day) is not None, fixed=own.get("unit"))
        plan = forge_plan(db, user, now, preferred_concept_id=story, origin="journey")
        picked = [PickedUnit(unit.concept_id, unit.role) for unit in plan.units]
        if story is not None and PickedUnit(story, ROLE_TODAY) not in picked:
            picked = [PickedUnit(story, ROLE_TODAY), *(unit for unit in picked if unit.role != ROLE_TODAY and unit.concept_id != story)]
        # the picker does not know which rules have exercises: a day is not left without one for that
        chosen = {unit.concept_id for unit in picked}
        todays = [db.get(GrammarConcept, unit.concept_id) for unit in picked if unit.role == ROLE_TODAY]
        if not any(concept is not None and _practised(concept) for concept in todays):
            other = _another_rule(db, user, without=chosen, now=now)
            if other is not None:
                picked = [PickedUnit(other, ROLE_TODAY), *(unit for unit in picked if unit.role != ROLE_TODAY)]
        picked = _towards_the_level(db, user=user, picked=picked, begun=begun, story=story, now=now)
        picked = _more_rules(db, user=user, picked=picked, begun=begun, now=now)
        back = {r.concept_id: r for r in _coming_back(db, rappels(played, day=day, today=today), begun=begun, without=story)}
        if not short and not any(unit.role == ROLE_TODAY and unit.concept_id not in back for unit in picked):
            # the day's rule is one that comes back anyway: another one is practised in its place
            other = _another_rule(db, user, without=set(back), now=now)
            if other is not None:
                picked = [PickedUnit(other, ROLE_TODAY), *(unit for unit in picked if unit.concept_id != other)]
        picked = _with_the_rhythm(picked, back, room=tempo_of(user).more_rules)
        if short:
            picked = [unit for unit in picked if unit.concept_id == story and episode_of(day) is not None]
    units = forge_units(db, user, picked, now=now)
    blocked = set(served_fingerprints(db, user))
    concepts = {
        concept.id: concept
        for concept in db.query(GrammarConcept).filter(GrammarConcept.id.in_([u.concept_id for u in units] or [-1]))
    }
    # some sentences are written by hand: for the rules that need it most, the second time before the first
    writers = [u for u in units if u.rung >= WRITES_FROM and u.concept_id in begun and owes_sentence(begun[u.concept_id], now=now)]
    writers.sort(key=lambda u: begun[u.concept_id].free_use_first_at is None)
    # and before those, one of each rule that comes back in its rhythm, once a sentence was put together right with it.
    # No more of all these than the speed has, or they stand in a row; the one the round begins with is on top
    returning = [u.concept_id for u in units if u.rung >= WRITES_FROM and u.concept_id in back and back[u.concept_id].write]
    first = {concept_id for concept_id in returning if back[concept_id].opens}
    by_hand = dict.fromkeys(concept_id for concept_id in [*returning, *(u.concept_id for u in writers)] if concept_id not in first)
    written = first | set([*by_hand][: tempo_of(user).written])
    stages = _stages_beside(db, concepts.values(), begun=begun)
    below = below_level(db, band=band_of(db, user)) if stages else set()
    sets: list[dict[str, Any]] = []
    fingerprints: list[tuple[str, str]] = []
    for unit in units:
        concept = concepts.get(unit.concept_id)
        opens = unit.concept_id in back and back[unit.concept_id].opens
        count = RULE_ITEMS if unit.role == ROLE_TODAY else OPENING_ITEMS if opens or review else REVIEW_ITEMS
        ours = concept is not None and unit.concept_id == story and own.get("unit") == concept.external_id
        items = _lesson_items(own, concept_id=unit.concept_id, native=native) if ours else (
            _bank_items(db, user=user, concept=concept, count=count, blocked=blocked, native=native, seed=seed)
            if concept is not None
            else []
        )
        if not items:
            continue
        if not ours:
            fingerprints.extend((item["id"][2:], item["unit"]) for item in items)
        famille = famille_de(concept.external_id, stages=stages, native=native, below=below)
        if unit.is_new:
            # a second new rule of the same round finds this one read
            stages[str(concept.external_id)] = STAGE_INTRODUCED
        sets.append(
            {
                "concept_id": int(concept.id),
                "role": "today" if unit.role == ROLE_TODAY else "due",
                "is_new": bool(unit.is_new),
                "rung": int(unit.rung if unit.warmup is None else min(unit.rung, unit.warmup)),
                "title": concept_title(concept, native),
                "card": (own.get("card") or {}).get(native) if ours and own.get("card") else rule_note(concept.external_id, native),
                # which form of what it is, and how much of that is there already
                "famille": famille,
                # its last sentence is written whole, without a word to tap
                "write": unit.concept_id in written,
                "items": items,
                # the rule this episode is built around, and the one of the episode before (rythme.py)
                **({STORY: True} if unit.concept_id == story and episode_of(day) else {}),
                **({OPENS: True} if opens else {}),
            }
        )
    kept = {rule["concept_id"] for rule in sets}
    state = ForgeState.seance(
        [unit for unit in units if unit.concept_id in kept], length=max(1, sum(len(rule["items"]) for rule in sets))
    )
    _seat(state, [unit for unit in units if unit.concept_id in kept])
    return sets, state, fingerprints


def _seat(state: ForgeState, units: Iterable[core.ForgeUnit]) -> None:
    """A séance of La Forge seats one new rule; the second one of a fast day starts from the bottom like the first."""

    for unit in units:
        if state.track(unit.concept_id) is None:
            state.tracks.append(core.RuleTrack(concept_id=int(unit.concept_id), role=str(unit.role), rung=int(unit.rung)))


def _coming_back(
    db: Session, due: list[Rappel], *, begun: dict[int, UserGrammarProgress], without: int | None
) -> list[Rappel]:
    """Of the rules that are due, those there are sentences for and that are not held yet."""

    from app.services.concept_life import is_held

    out = []
    for rappel in due:
        progress, concept = begun.get(rappel.concept_id), db.get(GrammarConcept, rappel.concept_id)
        if rappel.concept_id == without or concept is None or not concept.active or not _practised(concept):
            continue
        if progress is None or not is_held(progress):
            out.append(rappel)
    return out


def _to_review(
    db: Session, *, user: User, back: dict[int, Rappel], begun: dict[int, UserGrammarProgress], now: datetime
) -> list[Any]:
    """The rules of a free day: the week's, then those the level waits for, then the ones longest untouched. All of them were met before."""

    from app.services.concept_life import is_held
    from app.services.forge import PickedUnit
    from app.services.forge_picker import ROLE_DUE

    def touched(row: UserGrammarProgress) -> str:
        return row.last_review.isoformat() if row.last_review else ""

    room = min(REVIEW_RULES, 2 + tempo_of(user).more_rules)
    met = sorted((row for row in begun.values() if int(row.reps or 0) > 0 and not is_held(row)), key=touched)
    waiting = owing(db, user, band=band_of(db, user), language=_language(user), now=now)
    out: list[int] = [*back]
    for concept_id in [*waiting, *(row.concept_id for row in met)]:
        if len(out) >= room:
            break
        concept = db.get(GrammarConcept, concept_id)
        if concept_id not in out and concept is not None and concept.active and concept.language == _language(user) and _practised(concept):
            out.append(int(concept_id))
    return [PickedUnit(concept_id, ROLE_DUE) for concept_id in out[:room]]


def _with_the_rhythm(picked: list[Any], back: dict[int, Rappel], *, room: int) -> list[Any]:
    """The rules of earlier episodes take the places of those that would only be looked at again.

    The rule from the time before has a place of its own, and is practised once. A new rule stays, and so does the day's.
    """

    from app.services.forge import PickedUnit
    from app.services.forge_picker import ROLE_DUE, ROLE_TODAY

    today = [unit for unit in picked if unit.role == ROLE_TODAY and unit.concept_id not in back]
    chosen = {unit.concept_id for unit in today}
    opening = [concept_id for concept_id, rappel in back.items() if rappel.opens and concept_id not in chosen]
    others = [concept_id for concept_id in back if concept_id not in opening and concept_id not in chosen]
    others += [unit.concept_id for unit in picked if unit.concept_id not in {*chosen, *back}]
    left = max(0, room + 1 - len(today))
    return [*today, *(PickedUnit(concept_id, ROLE_DUE) for concept_id in [*opening, *others[:left]])]


def _more_rules(
    db: Session, *, user: User, picked: list[Any], begun: dict[int, UserGrammarProgress], now: datetime
) -> list[Any]:
    """The rules a faster speed adds: a new one while the week has room for it, else one the level waits for."""

    from app.services.forge import PickedUnit
    from app.services.forge_picker import ROLE_DUE, ROLE_TODAY

    out = list(picked)
    more = tempo_of(user).more_rules
    waiting = owing(db, user, band=band_of(db, user), language=_language(user), now=now) if more else []
    for _ in range(more):
        chosen = {unit.concept_id for unit in out}
        fresh = sum(1 for concept_id in chosen if not _met(begun.get(concept_id)))
        new = _next_new_rule(db, user, without=chosen) if _room_for_new(db, user, taken=fresh, now=now) else None
        if new is not None:
            out.append(PickedUnit(new, ROLE_TODAY))
            continue
        owed = next((i for i in waiting if i not in chosen and _practised(db.get(GrammarConcept, i))), None)
        if owed is None:
            break
        out.append(PickedUnit(owed, ROLE_DUE))
    return out


def _met(progress: UserGrammarProgress | None) -> bool:
    return progress is not None and (int(progress.reps or 0) > 0 or progress.introduced_at is not None)


def _room_for_new(db: Session, user: User, *, taken: int, now: datetime) -> bool:
    """May this round hold one more new rule, when ``taken`` new ones are in it and none of them is answered yet?"""

    from app.services import concept_life

    if not taken:
        return concept_life.introduction_due(db, user, now=now)
    quota = concept_life.weekly_concept_quota(db, user, now=now)
    week = concept_life.introductions_in_window(db, user, now=now)
    today = sum(1 for stamp in week if stamp.date() == now.date())
    return today + taken < -(-quota // concept_life.INTAKE_WINDOW_DAYS) and len(week) + taken < quota


def _stages_beside(
    db: Session, concepts: Iterable[GrammarConcept], *, begun: dict[int, UserGrammarProgress]
) -> dict[str, str]:
    """How far this learner is with every rule that stands in a family with one of these."""

    from app.services.concept_life import concept_stage

    beside = units_beside(concept.external_id for concept in concepts)
    if not beside:
        return {}
    rows = db.query(GrammarConcept.external_id, GrammarConcept.id).filter(GrammarConcept.external_id.in_(beside))
    return {external_id: concept_stage(begun.get(concept_id)) for external_id, concept_id in rows}


def _towards_the_level(
    db: Session, *, user: User, picked: list[Any], begun: dict[int, UserGrammarProgress], story: int | None, now: datetime
) -> list[Any]:
    """A rule that lacks something for the level today comes before one that is only looked at again.

    What the picker chose stays where it is new, where the story turns on it, or where it lacks something itself.
    """

    from app.services.forge import PickedUnit
    from app.services.forge_picker import ROLE_DUE, ROLE_TODAY

    due = owing(db, user, band=band_of(db, user), language=_language(user), now=now)
    concepts = {c.id: c for c in db.query(GrammarConcept).filter(GrammarConcept.id.in_(due or [-1]))}
    fixed = {u.concept_id for u in picked if u.concept_id not in begun or u.concept_id == story or u.concept_id in due}
    waiting = [concept_id for concept_id in due if concept_id not in fixed and _practised(concepts[concept_id])]
    roles = {unit.role: unit for unit in picked}
    out = []
    for role in (ROLE_TODAY, ROLE_DUE):
        unit = roles.get(role)
        if (unit is None or unit.concept_id not in fixed) and waiting:
            unit = PickedUnit(waiting.pop(0), role)
        if unit is not None:
            out.append(unit)
    return out


def _story_rule(db: Session, user: User, rules: list[str], *, now: datetime, episode: bool = False, fixed: str | None = None) -> int | None:
    """The first of the story's rules that is this learner's next step, or ``None``: then the picker has its own.

    The first rule of an **episode** is the one its scene cannot do without. From A2 on it is practised that day
    whatever is under it and however many the week has begun already (owner, 28 December 2026), unless it is held.
    Where the episode brings its own sentences (``fixed``) it is that rule for everybody.

    The other rules, and all of a journey's, come from different places on the way. What a learner holds is
    left out, and so is what lies above their level, has something under it they have not met yet, or cannot be
    practised. One they have begun may go on; a new one only when the week still has room for it.
    """

    from app.services.concept_life import introduction_due, is_held

    if not rules:
        return None
    by_id = {
        concept.external_id: concept
        for concept in db.query(GrammarConcept).filter(
            GrammarConcept.external_id.in_(rules), GrammarConcept.active.is_(True), GrammarConcept.language == _language(user)
        )
    }
    if fixed in by_id:
        return int(by_id[fixed].id)
    begun = {
        progress.concept_id: progress
        for progress in db.query(UserGrammarProgress).filter(
            UserGrammarProgress.user_id == user.id, UserGrammarProgress.concept_id.in_([c.id for c in by_id.values()] or [-1])
        )
    }
    if episode and (first := by_id.get(rules[0])) is not None and _practised(first) and band_of(db, user) >= "A2":
        progress = begun.get(first.id)
        if progress is None or not is_held(progress):
            return int(first.id)
    fits = _next_step(db, user)
    room: bool | None = None
    for external_id in rules:
        concept = by_id.get(external_id)
        if concept is None or not _practised(concept):
            continue
        progress = begun.get(concept.id)
        if progress is not None:
            if not is_held(progress):
                return int(concept.id)
            continue
        if not fits(concept):
            continue
        if room is None:
            room = introduction_due(db, user, now=now)
        if room:
            return int(concept.id)
    return None


def _next_step(db: Session, user: User) -> Any:
    """``fits(concept)``: at or below the learner's level, with everything it stands on already met."""

    from app.services.atelier import AtelierScheduler, _cefr_levels_at_or_below, placement_band

    levels = set(_cefr_levels_at_or_below(user, placement=placement_band(db, user)))
    ready = AtelierScheduler(db)._readiness(user)
    return lambda concept: concept.level in levels and ready(concept)


def _practised(concept: GrammarConcept) -> bool:
    from app.services import item_bank

    return bool(item_bank.units_for_external_id(concept.external_id))


def _next_new_rule(db: Session, user: User, *, without: set[int]) -> int | None:
    from app.services.atelier import AtelierScheduler

    concepts = AtelierScheduler(db).next_new_concepts(user, limit=40, exclude_ids=without, language=_language(user))
    return next((int(concept.id) for concept in concepts if _practised(concept)), None)


def _another_rule(db: Session, user: User, *, without: set[int], now: datetime) -> int | None:
    """What to practise on a day whose own rule has no exercises: the next new one that has, else the one longest due."""

    from app.services.concept_life import introduction_due, is_held

    if introduction_due(db, user, now=now) and (new := _next_new_rule(db, user, without=without)) is not None:
        return new
    rows = (
        db.query(UserGrammarProgress, GrammarConcept)
        .join(GrammarConcept, GrammarConcept.id == UserGrammarProgress.concept_id)
        .filter(
            UserGrammarProgress.user_id == user.id, GrammarConcept.active.is_(True), GrammarConcept.id.notin_(without or {-1}),
            GrammarConcept.language == _language(user),
        )
        .order_by(UserGrammarProgress.next_review.asc().nulls_last(), GrammarConcept.id.asc())
        .all()
    )
    usable = [(progress, concept) for progress, concept in rows if _practised(concept)]
    pick = next((pair for pair in usable if not is_held(pair[0])), usable[0] if usable else None)
    return int(pick[1].id) if pick else None


def _lesson_items(own: dict[str, Any], *, concept_id: int, native: str) -> list[dict[str, Any]]:
    """The episode's own sentences, as the bank's look: how each is asked stands with it (``format``)."""

    return [
        {**{key: value for key, value in item.items() if key not in ("de", "en")}, "tr": item[native], "concept_id": concept_id, "unit": own["unit"], "help": []}
        for item in own["items"]
    ]


def _bank_items(
    db: Session, *, user: User, concept: GrammarConcept, count: int, blocked: set[str], native: str, seed: str
) -> list[dict[str, Any]]:
    from app.services import item_bank
    from app.services.forge_coaches import only_met, story_state_of

    state = story_state_of(db, user)
    bank = item_bank.default_bank()
    out: list[dict[str, Any]] = []
    spare: list[dict[str, Any]] = []
    for unit in item_bank.units_for_external_id(concept.external_id):
        stream = bank.sample(
            unit,
            random.Random(f"{seed}:{unit}"),  # noqa: S311 - reproducible variety, not security
            exclude=blocked,
            detector=only_met(item_bank.unit_detector(unit), state),
            speaker=item_bank.speaker_of(user),
        )
        for tries, candidate in enumerate(stream):
            if tries >= _MAX_TRIES or len(out) >= count:
                break
            built = rule_item(candidate, concept_id=concept.id, native=native)
            if built is None or candidate.fingerprint in blocked:
                continue
            if akin(built, out):
                spare.append(built)
                continue
            blocked.add(candidate.fingerprint)
            out.append(built)
        if len(out) >= count:
            break
    # a repeat is still better than a short round
    for built in spare[: max(0, count - len(out))]:
        blocked.add(built["id"][2:])
        out.append(built)
    _pose_as_judged(out, random.Random(f"{seed}:{concept.external_id}:lie"))  # noqa: S311 - variety, not security
    return out


def _pose_as_judged(items: list[dict[str, Any]], rng: random.Random) -> None:
    """Which sentences are shown with the rule's mistake in them when asked «right or wrong?».

    Decided here, so that the answer can be graded again from what was really on the screen.
    The first two are never both correct: a round without a mistake teaches nothing.
    """

    for item in items:
        item["lie"] = bool(item["wrong"]) and rng.random() < 0.5
    if len(items) >= 2 and not any(item["lie"] for item in items[:2]):
        for item in items[:2]:
            if item["wrong"]:
                item["lie"] = True
                break


def rule_note(external_id: str | None, native: str) -> dict[str, Any] | None:
    """The rule in one line, one example and one mistake; ``*`` marks what carries it."""

    from app.services.rule_cards import rule_card_for

    card = rule_card_for(external_id)
    if card is None:
        return None
    pick = lambda table: str((table or {}).get(native) or (table or {}).get("en") or "")  # noqa: E731
    marked = lambda text: str(text or "").replace("[", "*").replace("]", "*").replace("{", "").replace("}", "")  # noqa: E731
    contrast = card.get("contrast") or {}
    return {
        "fr": marked((card.get("example") or {}).get("fr")),
        "tr": pick((card.get("example") or {}).get("tr")),
        "rule": pick(card.get("rule")),
        "wrong": marked(contrast.get("wrong")),
        "right": marked(contrast.get("right")),
    }


def _remember_sentences(
    db: Session, *, user: User, session: AtelierSession, fingerprints: list[tuple[str, str]]
) -> None:
    from app.services.atelier import _record_served_items

    by_unit: dict[str, list[str]] = {}
    for fingerprint, unit in fingerprints:
        by_unit.setdefault(unit, []).append(fingerprint)
    for unit, prints in by_unit.items():
        _record_served_items(db, user=user, session=session, fingerprints=prints, unit=unit)


# -- answers -----------------------------------------------------------------------


def record_answers(
    db: Session, *, user: User, session: AtelierSession, answers: Iterable[dict[str, Any]], now: datetime | None = None
) -> dict[str, str]:
    """Grade and file answers; returns the server's result per item.

    The first answer to an item is the one that counts: a second try in the same session is
    practice, not proof, and a request sent twice changes nothing.
    """

    from app.services.jour.maison import pay_rule, pay_word, rule_contact

    now = now or datetime.now(UTC)
    meta = _meta(session)
    filed = dict(meta.get("answers") or {})
    words = {card["id"]: card for card in [*(meta.get("words") or []), *(meta.get("check") or [])]}
    rule_items = {item["id"]: item for rule in meta.get("rules") or [] for item in rule["items"]}
    retour = meta.get("retour") or {}
    state = ForgeState.from_dict(meta.get("state") or {})
    results: dict[str, str] = {}
    for answer in answers:
        paid = 0
        key, fmt = str(answer.get("id") or ""), str(answer.get("format") or "")
        given = answer.get("answer")
        if key in filed:
            results[key] = filed[key]["result"]
            continue
        if key in words and fmt in WORD_FORMATS:
            card = words[key]
            result = _file_word(db, user=user, card=card, fmt=fmt, given=given, ms=answer.get("ms"), now=now)
            if result == RIGHT and fmt != CARD and card.get("word_id"):
                paid = pay_word(db, user=user, word_id=int(card["word_id"]), now=now)
        elif key in rule_items and fmt in FORMATS:
            item, rung = rule_items[key], int(FORMATS[fmt])
            contact = rule_contact(db, user=user, item=item, rung=rung)
            result = _file_rule(db, user=user, state=state, item=item, fmt=fmt, given=given, now=now)
            if result == RIGHT:
                paid = pay_rule(db, user=user, session=session, item=item, rung=rung, contact_before=contact, now=now)
        elif key == retour.get("id"):
            # a sentence of one's own: what it is not is no mistake
            result = RIGHT if same(str(given or ""), retour["fr"]) else OPEN
        elif key.startswith(TRY):
            if (done := tried(meta.get("talks") or {}, name=key, text=str(given or ""))) is not None:
                meta["talks"], alone = done
                results[key] = RIGHT if alone else OPEN
            continue
        else:
            continue
        filed[key] = {"format": fmt, "result": result, "at": now.isoformat(), **({"gold": paid} if paid else {})}
        results[key] = result
    session.quote_payload = {**(session.quote_payload or {}), KEY: {**meta, "answers": filed, "state": state.to_dict()}}
    db.flush()
    return results


def gold_of(session: AtelierSession, keys: Iterable[str]) -> int:
    """The leaves these answers have brought (:mod:`app.services.jour.maison`)."""

    answers = _meta(session).get("answers") or {}
    return sum(int((answers.get(key) or {}).get("gold") or 0) for key in keys)


def _file_word(
    db: Session, *, user: User, card: dict[str, Any], fmt: str, given: Any, ms: Any, now: datetime
) -> str:
    from app.services.answer_acceptance import judge
    from app.services.kept_words import met_context
    from app.services.word_review import card_progress, review_card

    text = str(given or "").strip()
    line = card.get("line") or {}
    word = db.get(VocabularyWord, card["word_id"]) if card.get("word_id") else None
    rated = fmt == CARD
    if word is None:
        if rated:
            return RIGHT if text == KNEW else "wrong"
        keys = line["accept"] if fmt == "line" and line else card["accept"]
        return RIGHT if judge(text, keys, article_optional=True).correct else "wrong"
    if card.get("context"):
        progress = card_progress(db, user=user, word=word)
        if not progress.context:
            # The word comes back later in the line it was met in.
            progress.context = met_context(sentence=card["context"]["sentence"], journey_id=None, met=None, now=now)
            if card["context"].get("form"):
                progress.context = {**progress.context, "surface_fr": card["context"]["form"]}
    review = review_card(
        db,
        user=user,
        word=word,
        # Without an answer («I don't know») the word is simply forgotten.
        rating=CARD_RATING.get(text, 0) if rated else 0,
        review_format=WORD_FORMATS[fmt] if text else None,
        answer_text=None if rated else text or None,
        response_time_ms=int(ms) if isinstance(ms, int | float) and 0 < ms < 600_000 else None,
        source="check" if card["kind"] == "check" else "drill",
        earned=True,
        # Not the answer pays but the word that is nailed with it, once for good (maison.pay_word)
        pays=False,
        # The word may remember another line; the learner answered this one.
        shown={"expected_fr": line["w"], "accepted": line["accept"]} if fmt == "line" and line else None,
    )
    if rated:
        return RIGHT if text == KNEW else "wrong"
    return RIGHT if review.verdict is not None and review.verdict.correct else "wrong"


def _file_rule(
    db: Session, *, user: User, state: ForgeState, item: dict[str, Any], fmt: str, given: Any, now: datetime
) -> str:
    from types import SimpleNamespace

    from app.services.forge import ForgeService

    result = grade(item, fmt, given)
    if result == OPEN:
        # A sentence of the learner's own that no key can judge proves nothing either way.
        return result
    verdict = core.Verdict.right() if result == RIGHT else core.Verdict.wrong()
    # written whole, from the meaning alone: that is the learner's own use of the rule
    rung = int(core.Rung.FREE_USE if fmt == "write" else FORMATS[fmt])
    decision = state.record(
        concept_id=int(item["concept_id"]), rung=rung, verdict=verdict, fingerprint=item["id"][2:]
    )
    ForgeService(db)._write_evidence(
        user=user,
        state=state,
        decision=decision,
        verdict=verdict,
        attempt=SimpleNamespace(score_0_4=4.0 if verdict.correct else 0.0),  # type: ignore[arg-type]
        now=now,
    )
    return result


def finish_round(db: Session, *, user: User, session: AtelierSession, now: datetime | None = None) -> None:
    """The session is over. Idempotent."""

    from app.services.pilot_events import PilotEventService

    if session.status == DONE:
        return
    meta = _meta(session)
    results = [entry["result"] for key, entry in (meta.get("answers") or {}).items() if not key.startswith(SENTENCE)]
    session.status = DONE
    session.completed_at = now or datetime.now(UTC)
    PilotEventService(db).record(
        "jour_finished",
        user_id=user.id,
        entity_type="atelier_session",
        entity_id=session.id,
        payload={"day": meta.get("day"), "answered": len(results), "right": results.count(RIGHT)},
    )


__all__ = [
    "StoryWord",
    "check_results",
    "finish_round",
    "gold_of",
    "language_of",
    "meta_of",
    "native_of",
    "noun_fields",
    "open_round",
    "recent_rounds",
    "record_answers",
    "round_of",
    "rule_note",
    "view",
]
