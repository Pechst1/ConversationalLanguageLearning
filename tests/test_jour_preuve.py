"""Le jour: a word is nailed once the learner has written or said it on three days, and some are asked every day."""
from __future__ import annotations

from datetime import UTC, datetime, timedelta
from zoneinfo import ZoneInfo

import pytest
from sqlalchemy import event

from app.db.models.gold import GoldLedgerEntry
from app.db.models.jour import JourState
from app.db.models.progress import ReviewLog, UserVocabularyProgress
from app.services.jour import etat, maison, practice, preuve
from app.services.jour.items import RIGHT, WRONG
from app.services.jour.standing import standing
from app.services.jour.tempo import TEMPI
from app.services.level_coverage import is_word_known
from app.services.progress import ProgressService
from app.services.word_review import review_card
from tests.test_jour import _learner, _open, _progress, _word, catalog  # noqa: F401

NOW = datetime(2026, 12, 26, 12, tzinfo=UTC)
PARIS = ZoneInfo("Europe/Paris")


def _row(*reviews: tuple[datetime, str, int], stability: float = 60, seen: float = 2, now: datetime = NOW) -> UserVocabularyProgress:
    row = UserVocabularyProgress(
        stability=stability, reps=4, state="reviewing", phase="review", last_review_date=now - timedelta(days=seen),
        due_at=now + timedelta(days=30),
    )
    row.reviews = [ReviewLog(review_date=at, format=fmt, rating=rating) for at, fmt, rating in reviews]
    return row


def _recalled(db, progress, *days_ago: float, fmt: str = "typed", rating: int = 2) -> None:
    for days in days_ago:
        db.add(ReviewLog(progress_id=progress.id, review_date=datetime.now(UTC) - timedelta(days=days), rating=rating, format=fmt))
    db.flush()
    db.expire(progress)


def _ago(days: float) -> datetime:
    return NOW - timedelta(days=days)


@pytest.mark.parametrize(
    ("reviews", "nailed"),
    [
        ([(9, "typed", 2), (6, "spoken", 2), (2, "cloze", 2)], True),
        ([(9, "typed", 2), (6, "typed", 2)], False),
        # swiped, picked among options or only heard: understood, however often
        ([(9, "flashcard", 2), (6, "choice", 1), (4, "audio", 2), (2, "flashcard", 2)], False),
        ([(9, "typed", 2), (6, "typed", 2), (2, "flashcard", 2)], False),
        # three times on one day is one day
        ([(6.1, "typed", 2), (6.05, "typed", 2), (6, "typed", 2)], False),
        # after a miss it takes one more right answer, and the days before it still count
        ([(20, "typed", 2), (15, "typed", 2), (10, "typed", 2), (5, "typed", 0), (2, "flashcard", 2)], False),
        ([(20, "typed", 2), (15, "typed", 2), (10, "typed", 2), (5, "flashcard", 0), (2, "typed", 2)], True),
    ],
)
def test_three_days_of_writing_or_saying_it_nail_a_word(reviews, nailed):
    row = _row(*[(_ago(days), fmt, rating) for days, fmt, rating in reviews])
    assert is_word_known(row, now=NOW), "understood in every case: the level still counts it"
    assert preuve.is_word_nailed(row, now=NOW, zone=PARIS) is nailed


def test_a_day_is_the_learners_own_and_a_word_that_has_faded_is_not_nailed():
    late, early = datetime(2026, 12, 20, 22, 30, tzinfo=UTC), datetime(2026, 12, 20, 23, 30, tzinfo=UTC)
    row = _row((late, "typed", 2), (early, "typed", 2))
    assert preuve.recall_of(row, zone=PARIS).days == 2 and preuve.recall_of(row, zone=ZoneInfo("UTC")).days == 1
    faded = _row((_ago(90), "typed", 2), (_ago(85), "typed", 2), (_ago(80), "typed", 2), stability=5, seen=80)
    assert not preuve.is_word_nailed(faded, now=NOW, zone=PARIS)


@pytest.mark.parametrize(
    ("row", "asked"),
    [
        (_row(seen=2), True),
        (_row(seen=1), False),
        (_row(seen=0), False),
        (_row(seen=30, stability=6), False),
        (_row((_ago(9), "typed", 2), (_ago(6), "typed", 2), (_ago(3), "typed", 2), seen=3), False),
    ],
    ids=["two days ago", "yesterday", "today", "probably gone", "nailed already"],
)
def test_when_a_word_is_asked_for(row, asked):
    assert preuve.may_ask(row, now=NOW, today=NOW.date(), zone=PARIS) is asked


def test_a_word_seen_yesterday_is_asked_for_when_its_time_comes_later_today():
    row = _row(seen=1)
    row.due_at = NOW + timedelta(hours=8)
    assert preuve.may_ask(row, now=NOW, today=NOW.date(), zone=PARIS)
    row.due_at = NOW + timedelta(hours=12)
    assert not preuve.may_ask(row, now=NOW, today=NOW.date(), zone=PARIS), "one o'clock in the morning in Paris"


def test_five_words_are_answered_on_top_of_the_deck_and_the_nearest_come_first(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    user.daily_pace = "ruhig"
    for i in range(20):
        _progress(db, user, _word(db, f"dû{i}", f"fällig {i}", rank=100 + i), days_ago=9, stability=4)
    near = _word(db, "pont", "die Brücke", rank=300, gender="m", example="Voici le pont.")
    _recalled(db, _progress(db, user, near, days_ago=4, stability=60, due_in=30), 8, 4)
    db.commit()
    opened, session = _open(db, user)
    asked = [card for card in opened["words"] if "ask" in card]
    assert len(asked) == TEMPI["ruhig"].asked and opened["check"] == []
    assert len({card["id"] for card in opened["words"]}) == len(opened["words"]), "no word twice"
    assert sum(card["kind"] == "due" and "ask" not in card for card in opened["words"]) == TEMPI["ruhig"].due
    first = asked[0]
    assert (first["word_id"], first["ask"], first["front"], first["line"]["w"]) == (near.id, "line", "tr", "pont")
    assert {card["ask"] for card in asked[1:]} == {"type"}, "without a sentence it stands alone"

    where = standing(db, user=user)["words"]
    assert where["nailed"] == 0 and where["understood_list"][0]["fr"] == "pont" and where["understood_list"][0]["days"] == 2
    results = practice.record_answers(db, user=user, session=session, answers=[
        {"id": first["id"], "format": "line", "answer": "pont"},
        {"id": asked[1]["id"], "format": "type", "answer": "bateau"},
        {"id": asked[2]["id"], "format": "type", "answer": ""},
    ])
    db.commit()
    db.expire_all()
    assert list(results.values()) == [RIGHT, WRONG, WRONG]
    where = standing(db, user=user)["words"]
    assert where["nailed"] == 1 and where["nailed_list"][0]["fr"] == "pont"
    paid = db.query(GoldLedgerEntry).filter(GoldLedgerEntry.user_id == user.id).one()
    assert (paid.amount, paid.target["id"]) == (1, str(near.id)), "the word that is nailed brings a leaf, the two misses none"
    assert practice.gold_of(session, [card["id"] for card in asked]) == 1


def test_a_nailed_word_pays_once_for_good(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)

    def write(name: str, *before: float, rating: int = 2) -> int:
        word = _word(db, name, f"Wort {name}", rank=300 + len(name))
        row = _progress(db, user, word, days_ago=4, stability=60, due_in=30)
        _recalled(db, row, *before)
        _recalled(db, row, 0, rating=rating)
        return maison.pay_word(db, user=user, word_id=word.id, now=datetime.now(UTC))

    assert write("un") == 0 and write("deux", 8) == 0, "the first day and the second"
    assert write("trois", 8, 4) == 1
    assert write("quatre!", 12, 8, 4) == 0, "nailed before today: won back, or from the time when words paid nothing"
    assert write("cinqcinq", 8, 4, rating=0) == 0
    third = db.query(GoldLedgerEntry).filter(GoldLedgerEntry.user_id == user.id).one()
    assert maison.pay_word(db, user=user, word_id=int(third.target["id"]), now=datetime.now(UTC)) == 0, "asked twice"
    assert maison.house(db, user=user)["gold"] == {"balance": 1, "today": 1}


def test_whoever_goes_fast_writes_twice_as_many_words(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    for i in range(30):
        _progress(db, user, _word(db, f"vu{i}", f"gesehen {i}", rank=100 + i), days_ago=3, stability=60, due_in=30)
    db.commit()
    for day, (pace, count) in enumerate({"ruhig": 5, "normal": 5, "schnell": 10}.items(), start=1):
        user.daily_pace = pace
        db.commit()
        assert sum("ask" in card for card in practice.open_round(db, user=user, day=day)["words"]) == count == TEMPI[pace].asked


def test_the_check_asks_nailed_words_only_and_takes_the_place_of_the_others(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    for i in range(20):
        _progress(db, user, _word(db, f"dû{i}", f"fällig {i}", rank=100 + i), days_ago=9, stability=4)
    nailed = set()
    for i in range(12):
        word = _word(db, f"su{i}", f"gekonnt {i}", rank=300 + i)
        _recalled(db, _progress(db, user, word, days_ago=3, stability=60, due_in=30), 12, 7, 3)
        nailed.add(word.id)
    for i in range(12):
        _progress(db, user, _word(db, f"vu{i}", f"gesehen {i}", rank=400 + i), days_ago=1, stability=60, due_in=30)
    db.commit()
    opened, session = _open(db, user)
    assert len(opened["check"]) == practice.CHECK_WORDS and {card["word_id"] for card in opened["check"]} <= nailed
    assert all(card["ask"] == "type" for card in opened["check"]) and not any("ask" in card for card in opened["words"])
    # an app from before this rule turns them as cards: that is no check, and it does not come back every day
    practice.record_answers(db, user=user, session=session, answers=[{"id": card["id"], "format": "card", "answer": "knew"} for card in opened["check"]])
    db.commit()
    assert standing(db, user=user)["check"] is None
    assert practice.open_round(db, user=user, day=2, now=datetime.now(UTC) + timedelta(days=2))["check"] == []


def test_an_imported_card_remembers_how_it_was_answered(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    word = _word(db, "table", "der Tisch", rank=200, gender="f")
    review = review_card(db, user=user, word=word, rating=0, review_format="typed", answer_text="la table", earned=True)
    db.commit()
    assert review.progress.scheduler == "anki"
    assert [(log.format, log.rating) for log in db.query(ReviewLog).filter(ReviewLog.progress_id == review.progress.id)] == [("typed", 2)]


def test_a_word_with_a_pearl_from_the_games_is_asked_first_and_once(catalog):  # noqa: F811
    db, user, now = catalog, _learner(catalog), datetime.now(UTC)
    for i in range(8):
        _recalled(db, _progress(db, user, _word(db, f"près{i}", f"nah {i}", rank=100 + i), days_ago=4, stability=60, due_in=30), 8, 4)
    word = _word(db, "phare", "der Leuchtturm", rank=400)
    unripe = _word(db, "écluse", "die Schleuse", rank=401)
    progress = _progress(db, user, word, days_ago=9, stability=60, due_in=30)

    def asked(*perles) -> list[int]:
        db.merge(JourState(user_id=user.id, etat={"jeux": {"perles": list(perles)}}, bilans={}, rev=1))
        db.commit()
        cards = practice._asked_cards(db, ProgressService(db), user=user, language="fr", without=set(), now=now)
        return [card["word_id"] for card in cards]

    pearl = {"id": f"w:{word.id}", "fr": "le phare", "le": (now - timedelta(days=5)).isoformat().replace("+00:00", "Z")}
    assert word.id not in asked()
    first = asked(pearl, {"id": f"w:{unripe.id}", "fr": "l’écluse", "le": pearl["le"]})
    assert first[0] == word.id and unripe.id not in first and len(first) == TEMPI["normal"].asked
    _recalled(db, progress, 3)
    assert word.id not in asked(pearl), "it was asked since: it waits with the others again"


def test_what_the_phone_says_about_pearls_is_read_with_care():
    le = "2026-12-20T10:00:00.000Z"
    odd = [{"id": "w:7", "le": le}, {"id": "w:x", "le": le}, {"id": "i:3", "le": le}, {"id": "w:8", "le": "gestern"}, {"id": "w:9"}, None, "w:5"]
    assert list(etat.pearls({"jeux": {"perles": odd}})) == [7]
    for nothing in (None, {}, {"jeux": None}, {"jeux": {"perles": {}}}):
        assert etat.pearls(nothing) == {}


def _reads_of_the_answers(db, work) -> int:
    """How often ``work`` reads what the answers were (not how many), with nothing in the session, as in a request."""

    db.commit()
    db.expire_all()
    seen: list[str] = []

    def note(_conn, _cursor, statement, *_rest) -> None:
        if statement.lstrip().upper().startswith("SELECT") and "review_logs_format" in statement:
            seen.append(statement)

    engine = db.get_bind()
    event.listen(engine, "before_cursor_execute", note)
    try:
        work()
    finally:
        event.remove(engine, "before_cursor_execute", note)
    return len(seen)


def test_all_answers_in_one_go_say_the_same_as_each_cards_own(catalog):  # noqa: F811
    db, user, other = catalog, _learner(catalog), _learner(catalog)
    histories = [
        [], [(9, "flashcard", 2), (2, None, 2)], [(9, "typed", 2), (6, "spoken", 2), (2, "cloze", 2)], [(9, "typed", 2), (6, "typed", 2)],
        [(20, "typed", 2), (15, "typed", 2), (10, "typed", 2), (5, "flashcard", 0), (2, "flashcard", 2)],
        [(20, "typed", 2), (15, "typed", 2), (10, "typed", 2), (5, None, 0), (2, "typed", 2)],
        [(20, "typed", 1), (15, "typed", 2), (0, "typed", 2)], [(6, "choice", 1), (4, "audio", 3), (3, "typed", 0)],
    ]
    rows = []
    for i, history in enumerate(histories):
        word = _word(db, f"mot{i}", f"Wort {i}", rank=200 + i)
        rows.append(_progress(db, user, word, days_ago=4, stability=60, due_in=30))
        for days, fmt, rating in history:
            _recalled(db, rows[-1], days, fmt=fmt, rating=rating)
        # somebody else's answers to the same word are not this learner's
        _recalled(db, _progress(db, other, word, days_ago=4, stability=60, due_in=30), 9, 6, 3)
    db.commit()
    now, proofs = datetime.now(UTC), preuve.proofs_of(db, user=user)
    today = now.astimezone(PARIS).date()
    verdicts = set()
    for row in rows:
        for before in (None, today, today - timedelta(days=5)):
            one = preuve.recall_of(row, zone=PARIS, before=before)
            assert preuve.recall_of(row, zone=PARIS, before=before, proofs=proofs) == one
            verdicts.add(one.proven)
        for days in (0.5, 5, 30):
            at = now - timedelta(days=days)
            assert preuve.asked_since(row, at, proofs=proofs) == preuve.asked_since(row, at)
        assert preuve.is_word_nailed(row, now=now, zone=PARIS, proofs=proofs) == preuve.is_word_nailed(row, now=now, zone=PARIS)
        assert preuve.may_ask(row, now=now, today=today, zone=PARIS, proofs=proofs) == preuve.may_ask(row, now=now, today=today, zone=PARIS)
    assert verdicts == {True, False}


def test_opening_le_jour_reads_the_answers_once_however_many_words_there_are(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    for i in range(30):
        word = _word(db, f"lu{i}", f"gelesen {i}", rank=100 + i)
        _recalled(db, _progress(db, user, word, days_ago=4, stability=60 if i % 2 else 4, due_in=30 if i % 2 else -1), 9, 4)
    assert _reads_of_the_answers(db, lambda: standing(db, user=user)) == 1
    # the words to write, and the words of the weekly check
    assert _reads_of_the_answers(db, lambda: practice.open_round(db, user=user, day=1)) <= 2


def test_looking_at_a_card_does_not_bring_its_answers_along(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    _recalled(db, _progress(db, user, _word(db, "seul", "allein", rank=200), days_ago=4, stability=60), 9, 4)
    assert _reads_of_the_answers(db, lambda: db.query(UserVocabularyProgress).filter_by(user_id=user.id).all()) == 0
