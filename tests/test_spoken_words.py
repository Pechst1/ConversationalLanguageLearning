"""``POST /audio/speak``: what the app itself wrote is bought once for everybody, and nothing else is kept."""
from __future__ import annotations

import subprocess
import sys
import threading
import uuid
from collections.abc import Iterator
from datetime import UTC, datetime, timedelta
from pathlib import Path
from types import SimpleNamespace

import pytest
import sqlalchemy as sa
from fastapi import Depends, Request
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session, sessionmaker

from app.api.deps import get_current_user, get_db, get_llm_service
from app.config import settings
from app.db.base import Base
from app.db.models.line_audio import LineAudioClip
from app.db.models.pilot_event import PilotEvent
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.main import create_app
from app.services import cast_voices, spoken_words
from app.services.gdpr_export import user_linked_tables

LIVE = "eleven_v4_turbo"
WORD = "fromage"
#: A line of the game «Service compris», as the phone sends it.
ORDER = "Deux croissants, s’il te plaît\u00a0!"
OWN = "Je m’appelle Zoé et j’habite à Brême."


class Studio:
    """A provider that is never called for real. ``down``: the models that refuse."""

    def __init__(self) -> None:
        self.calls: list[tuple[str, str]] = []
        self.down: set[str] = set()
        self.silent = False
        self.gate: threading.Event | None = None
        self.entered = threading.Event()

    def text_to_speech(self, text: str, voice: str = "", model: str | None = None, instructions: str | None = None) -> bytes:
        self.calls.append((text, str(model)))
        self.entered.set()
        if self.gate is not None:
            assert self.gate.wait(10)
        if model in self.down:
            raise RuntimeError("refused")
        return b"" if self.silent else f"{len(self.calls)}:{text}".encode()

    @property
    def said(self) -> list[str]:
        return [text for text, _model in self.calls]


@pytest.fixture
def house(tmp_path, monkeypatch) -> Iterator[SimpleNamespace]:
    """The app with two learners at the same level, each request on its own connection."""

    monkeypatch.setattr(settings, "FEUILLETON_AUDIO_TTS_MODEL", LIVE)
    monkeypatch.setattr(settings, "RATE_LIMIT_ENABLED", False)
    engine = sa.create_engine(f"sqlite:///{tmp_path / 'house.db'}", connect_args={"check_same_thread": False, "timeout": 20})
    user_linked_tables()  # every model is imported
    Base.metadata.create_all(engine)
    make = sessionmaker(bind=engine, expire_on_commit=False, autoflush=False)
    with make() as db:
        learners = [
            User(id=uuid.uuid4(), email=f"{name}@example.test", hashed_password="x", target_language="fr", cefr_estimate="A2.1")
            for name in ("one", "two")
        ]
        db.add_all(learners)
        db.commit()
        ids = [learner.id for learner in learners]
    studio, app = Studio(), create_app()

    def one_session() -> Iterator[Session]:
        with make() as db:
            yield db

    def me(request: Request, db: Session = Depends(get_db)) -> User:
        return db.get(User, ids[int(request.headers["x-learner"])])

    def speak(learner: int, text: str, **more) -> SimpleNamespace:
        client = TestClient(app, headers={"x-learner": str(learner)})
        answer = client.post("/api/v1/audio/speak", json={"text": text, **more})
        return SimpleNamespace(status=answer.status_code, audio=answer.content, type=answer.headers.get("content-type"))

    app.dependency_overrides[get_current_user] = me
    app.dependency_overrides[get_db] = one_session
    app.dependency_overrides[get_llm_service] = lambda: studio

    def kept() -> list[LineAudioClip]:
        with make() as db:
            return list(db.scalars(sa.select(LineAudioClip).order_by(LineAudioClip.created_at)))

    def paid() -> int:
        with make() as db:
            return int(db.scalar(sa.select(sa.func.count()).select_from(PilotEvent).where(PilotEvent.event_type == "audio_speech")) or 0)

    yield SimpleNamespace(speak=speak, studio=studio, kept=kept, paid=paid, make=make, ids=ids, engine=engine)
    engine.dispose()


@pytest.mark.parametrize("text", [WORD, ORDER])
def test_what_the_app_wrote_is_bought_once_for_everybody(house, text) -> None:
    first = house.speak(0, text)
    later = [house.speak(1, text), house.speak(0, text)]
    assert (first.status, first.type) == (200, "audio/mpeg")
    assert [(one.status, one.audio, one.type) for one in later] == [(200, first.audio, first.type)] * 2
    assert len(house.studio.calls) == 1
    assert house.paid() == 1, "and it is counted once"


@pytest.mark.parametrize(
    "text",
    [
        OWN,
        f"{WORD} Zoé",
        f"{WORD}.",
        "Fromage",
        f"[whispers] {WORD}",
        ORDER.replace("Deux", "Zwei"),
        "",
        " ",
    ],
)
def test_anything_else_is_kept_nowhere(house, text) -> None:
    for learner in (0, 1, 0):
        assert house.speak(learner, text).status == (200 if text else 422)
    assert len(house.studio.calls) == (3 if text else 0), "as before: whoever asks for it has it made"
    assert house.kept() == []


def test_the_phone_cannot_say_that_a_sentence_is_the_apps(house) -> None:
    for claim in ({"shared": True}, {"source": "app"}, {"kind": "word"}, {"voice": "sage", "provider": "app"}):
        assert house.speak(0, OWN, **claim).status == 200
    assert house.kept() == [] and len(house.studio.calls) == 4


def test_a_word_out_of_a_learners_own_paper_is_not_the_apps(house) -> None:
    """The word list in the database also holds words learners brought with them."""

    with house.make() as db:
        db.add(VocabularyWord(language="fr", word="Zoé Brême", normalized_word="zoé brême", topic_tags=["learner_artefact"]))
        db.commit()
    house.speak(0, "Zoé Brême")
    house.speak(1, "Zoé Brême")
    assert house.kept() == [] and len(house.studio.calls) == 2


def test_a_clip_made_for_one_learner_by_another_door_stays_theirs(house) -> None:
    """A live answer is stored for its learner; the same words here do not take it from there."""

    spec = cast_voices.speech_spec(cast_voices.NARRATOR_ID, "A2.1", model=LIVE)
    with house.make() as db:
        db.add(LineAudioClip(
            user_id=house.ids[0], clip_id=cast_voices.clip_id_for(cast_voices.NARRATOR_VOICE, WORD), voice=cast_voices.NARRATOR_VOICE,
            model=spec.cache_key, character_id="narrator", text_fr=WORD, char_count=len(WORD), audio=b"theirs",
        ))
        db.commit()
    assert house.speak(1, WORD).audio != b"theirs"
    assert house.speak(0, WORD).audio != b"theirs"
    assert len(house.studio.calls) == 1
    ours = next(clip for clip in house.kept() if clip.audio != b"theirs")
    assert ours.clip_id.startswith("app-") and ours.character_id == spoken_words.SPEAKER, "no other door finds it by its id"
    assert cast_voices.voice_of_clip_id(ours.clip_id) is None


def test_the_apps_spelling_is_spoken_not_the_one_that_was_sent(house) -> None:
    """What everybody hears must not depend on how the first one wrote it."""

    house.speak(0, f"  {WORD}\n\n\n " + " " * 900)
    assert house.studio.said == [WORD]
    with house.make() as db:
        assert db.scalar(sa.select(PilotEvent.payload).where(PilotEvent.event_type == "audio_speech"))["chars"] == len(WORD), "and that is what it costs"
    house.speak(1, ORDER.replace("’", "'").replace("\u00a0", " "))
    house.speak(0, ORDER)
    assert house.studio.said == [WORD, ORDER]


def test_a_new_voice_a_new_model_or_another_pace_is_another_clip(house, monkeypatch) -> None:
    house.speak(0, WORD)
    monkeypatch.setitem(cast_voices.ELEVEN_VOICES, cast_voices.NARRATOR_VOICE, "somebody-else")
    house.speak(0, WORD)
    assert len(house.studio.calls) == 2, "the voice"
    monkeypatch.setattr(cast_voices, "SPEECH_INSTRUCTIONS_VERSION", "next")
    house.speak(0, WORD)
    assert len(house.studio.calls) == 3, "how it is told to speak"
    monkeypatch.setattr(settings, "FEUILLETON_AUDIO_TTS_MODEL", "eleven_next")
    house.speak(0, WORD)
    assert len(house.studio.calls) == 4, "the model"
    with house.make() as db:
        db.get(User, house.ids[1]).cefr_estimate = "B1.1"
        db.commit()
    house.speak(1, WORD)
    house.speak(0, WORD)
    assert len(house.studio.calls) == 5, "the pace"
    monkeypatch.setitem(cast_voices.ELEVEN_SETTINGS, "stability", 0.9)
    house.speak(0, WORD)
    assert len(house.studio.calls) == 6, "the settings"
    monkeypatch.setitem(cast_voices.ELEVEN_LOUDER, "somebody-else", 2)
    house.speak(0, WORD)
    assert len(house.studio.calls) == 7, "how loud it is made"


def test_an_error_is_not_kept(house) -> None:
    house.studio.down = {LIVE, cast_voices.FALLBACK_SPEECH_MODEL}
    assert house.speak(0, WORD).status == 500
    house.studio.down, house.studio.silent = set(), True
    assert house.speak(0, WORD).status == 500
    assert house.kept() == [] and house.paid() == 0
    house.studio.silent = False
    assert house.speak(0, WORD).status == 200
    assert len(house.kept()) == 1


def test_the_backup_voice_is_heard_and_not_kept(house) -> None:
    house.studio.down = {LIVE}
    assert house.speak(0, WORD).status == 200
    assert house.kept() == [] and house.paid() == 1
    house.studio.down = set()
    assert house.speak(1, WORD).status == 200
    assert [model for _text, model in house.studio.calls] == [LIVE, cast_voices.FALLBACK_SPEECH_MODEL, LIVE]
    assert len(house.kept()) == 1


def _together(house, texts: list[str]) -> list[SimpleNamespace]:
    house.studio.gate = threading.Event()
    out: list[SimpleNamespace | None] = [None] * len(texts)

    def ask(at: int) -> None:
        out[at] = house.speak(at % 2, texts[at])

    threads = [threading.Thread(target=ask, args=(at,)) for at in range(len(texts))]
    threads[0].start()
    assert house.studio.entered.wait(10)
    for thread in threads[1:]:
        thread.start()
    # the others are under way while the first one is still being made
    deadline = datetime.now(UTC) + timedelta(seconds=10)
    while spoken_words.waiting() < len(texts) - 1 and len(house.studio.calls) < len(texts) and datetime.now(UTC) < deadline:
        threading.Event().wait(0.01)
    house.studio.gate.set()
    for thread in threads:
        thread.join(20)
    house.studio.gate = None
    return [one for one in out if one is not None]


def test_two_at_once_buy_it_once(house) -> None:
    heard = _together(house, [WORD] * 4)
    assert len(heard) == 4 and {(one.status, one.audio) for one in heard} == {(200, heard[0].audio)}
    assert len(house.studio.calls) == 1 and house.paid() == 1
    assert spoken_words.waiting() == 0


def test_two_at_once_at_different_levels_each_hear_their_own_pace(house) -> None:
    with house.make() as db:
        db.get(User, house.ids[1]).cefr_estimate = "A1.1"
        db.commit()
    assert [one.status for one in _together(house, [WORD, WORD])] == [200, 200]
    assert len(house.studio.calls) == 2 and len({clip.model for clip in house.kept()}) == 2


def test_two_at_once_with_a_sentence_of_their_own_each_have_it_made(house) -> None:
    assert [one.status for one in _together(house, [OWN, OWN])] == [200, 200]
    assert len(house.studio.calls) == 2 and house.kept() == []


def test_when_it_fails_for_one_it_fails_for_who_waited_and_the_next_one_tries_again(house) -> None:
    house.studio.down = {LIVE, cast_voices.FALLBACK_SPEECH_MODEL}
    assert [one.status for one in _together(house, [WORD] * 3)] == [500] * 3
    assert len(house.studio.calls) == 2, "the voice and its backup, once"
    house.studio.down = set()
    assert house.speak(0, WORD).status == 200


def test_nobody_holds_the_database_while_the_provider_speaks_or_somebody_else_waits(house) -> None:
    """The pool has thirty connections for every route; thirty people waiting for one word must not have them all."""

    busy: list[int] = []
    speak = house.studio.text_to_speech

    def slow(*args, **kwargs) -> bytes:
        out = speak(*args, **kwargs)  # behind the gate: by now the others wait
        busy.append(house.engine.pool.checkedout())
        return out

    house.studio.text_to_speech = slow
    assert [one.status for one in _together(house, [WORD] * 5)] == [200] * 5
    assert busy == [0]


def test_nobody_waits_for_the_database_of_somebody_elses_request(house, monkeypatch) -> None:
    """Putting it away can take as long as somebody holds the buyer's row; the word is there before."""

    storing, go_on, keep = threading.Event(), threading.Event(), spoken_words._keep

    def stuck(*args, **kwargs) -> None:
        storing.set()
        assert go_on.wait(10)
        keep(*args, **kwargs)

    monkeypatch.setattr(spoken_words, "_keep", stuck)
    buyer = threading.Thread(target=house.speak, args=(0, WORD))
    buyer.start()
    assert storing.wait(10)
    try:
        assert house.speak(1, WORD).status == 200
        assert len(house.studio.calls) == 1, "and it is not bought a second time meanwhile"
    finally:
        go_on.set()
        buyer.join(20)
    assert len(house.kept()) == 1


def test_the_shelf_has_an_end_and_the_oldest_goes_first(house, monkeypatch) -> None:
    monkeypatch.setattr(spoken_words, "MAX_CLIPS", 3)
    with house.make() as db:
        db.add(LineAudioClip(user_id=house.ids[1], clip_id="sage-x", voice="sage", model="m", text_fr=OWN, audio=b"theirs", created_at=datetime(2020, 1, 1, tzinfo=UTC)))
        db.commit()
    for word in ("pain", "lait", "sel", "eau", "vin"):
        assert house.speak(0, word).status == 200
    assert [clip.text_fr for clip in house.kept()] == [OWN, "sel", "eau", "vin"], "and nobody's own clip is touched"


def test_something_far_too_long_is_heard_and_not_kept(house, monkeypatch) -> None:
    monkeypatch.setattr(spoken_words, "MAX_BYTES", 3)
    assert house.speak(0, WORD).status == 200
    assert house.kept() == []


@pytest.mark.parametrize("statement", ["INSERT INTO line_audio_clips", "SELECT line_audio_clips"])
def test_a_shelf_out_of_reach_costs_nobody_the_word(house, statement) -> None:
    """The database refuses: it is heard, and its cost is written down on the same connection."""

    def refuse(_conn, _cursor, sql, *_rest) -> None:
        if sql.startswith(statement):
            raise sa.exc.OperationalError(sql, {}, Exception("full"))

    sa.event.listen(house.engine, "before_cursor_execute", refuse)
    heard = [house.speak(0, WORD), house.speak(1, WORD)]
    sa.event.remove(house.engine, "before_cursor_execute", refuse)
    assert [one.status for one in heard] == [200, 200]
    assert len(house.studio.calls) == 2 == house.paid()
    assert house.kept() == []


def test_a_lost_connection_before_the_shelf_costs_nobody_the_word(house, monkeypatch) -> None:
    commit, lost = Session.commit, []

    def cut(self) -> None:
        if not lost:
            lost.append(1)
            raise sa.exc.OperationalError("COMMIT", {}, Exception("the server closed the connection"))
        commit(self)

    monkeypatch.setattr(Session, "commit", cut)
    assert house.speak(0, WORD).status == 200
    assert lost and len(house.studio.calls) == 1 == house.paid()


def test_what_is_paid_for_is_heard_whatever_goes_wrong_while_it_is_put_away(house, monkeypatch) -> None:
    def full(*_args, **_kwargs):
        raise OSError("full")

    monkeypatch.setattr(spoken_words, "LineAudioClip", type("Clip", (LineAudioClip,), {"__abstract__": True, "__init__": full}))
    assert house.speak(0, WORD).status == 200
    assert len(house.studio.calls) == 1 == house.paid()


def test_it_goes_with_the_account_it_was_bought_for_and_is_bought_again(house) -> None:
    house.speak(0, WORD)
    with house.make() as db:
        db.execute(sa.delete(LineAudioClip).where(LineAudioClip.user_id == house.ids[0]))
        db.commit()
    assert house.speak(1, WORD).status == 200
    assert [clip.user_id for clip in house.kept()] == [house.ids[1]]


def test_the_list_of_the_games_lines_is_what_the_games_say() -> None:
    root = Path(__file__).resolve().parents[1]
    done = subprocess.run([sys.executable, "scripts/spoken_lines.py", "--check"], cwd=root, capture_output=True, text=True, check=False)  # noqa: S603
    assert done.returncode == 0, done.stdout + done.stderr
