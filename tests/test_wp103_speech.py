# ruff: noqa: F811 - the fixtures are imported by name and requested as arguments
"""WP-103 T1 «l'accent anglais» — the voices speak native French, at the band's pace.

The owner's first test: «everywhere the horrible English accent» and the radio
«too fast». Since 27 December 2026 ElevenLabs speaks and OpenAI's audio chat model
is the backup: OpenAI shut down every model of its speech endpoint on 6 January 2027.
What is pinned here is everything a test *can* pin:

* the instructions per character (native French, no English accent; Romy's
  light Montréal accent is the one exception) and the pace per band;
* what reaches the wire at either provider, and that a dead model, a missing key or
  an outage never leaves a character silent while the other provider works;
* the cache key — model, instructions version, pace and the instructions
  themselves — so audio spoken under any other spec is never served;
* the fallback when the live model errors (logged, and the clip records what
  really spoke it).

Whether it *sounds* French is not a test: it is the owner's listening sheet
(``docs/implementation/atelier-v2/listening-sheet-2026-09-29``).

**No paid call is made anywhere in this file.** Every synthesis goes to a fake
provider, and an autouse fixture puts a recorder in place of the HTTP client so
that even a path that reached the real provider could only record a request.
"""
from __future__ import annotations

import base64
import json
import threading
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

import pytest
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.db.models.episode_audio import EpisodeAudioClip
from app.db.models.line_audio import LineAudioClip
from app.db.models.pilot_event import PilotEvent
from app.services import cast_voices, episode_audio, line_audio
from app.services import llm_service as llm_module
from app.services.cast_voices import (
    CAST_VOICES,
    ELEVEN_VOICES,
    FALLBACK_SPEECH_MODEL,
    LIVE_SPEECH_MODEL,
    NARRATOR_ID,
    SPEECH_INSTRUCTIONS_VERSION,
    cache_key_is_current,
    pace_for_band,
    parse_cache_key,
    speech_instructions,
    speech_spec,
)
from app.services.mp3_gain import louder
from tests.test_episode_audio import (  # noqa: F401 - fixtures
    FakeSynthesizer,
    audio_on,
    cost_rows,
    learner,
    make_scene,
)

MODEL = LIVE_SPEECH_MODEL
SLOWLY = "[slowly]"
CAST = tuple(CAST_VOICES)


class _Recorder:
    """Stands in for ``httpx.Client``: records the request, returns fake audio."""

    posts: list[dict[str, Any]] = []
    #: ``(part of the address, status)``: what a provider refuses, if anything.
    refuse: dict[str, int] = {}
    transcript: str | None = None
    eleven_audio: bytes = b"mp3:eleven"

    def __init__(self, *args: Any, base_url: str = "", timeout: float = 0.0, **kwargs: Any) -> None:
        self.base_url, self.timeout = base_url, timeout

    def __enter__(self) -> _Recorder:
        return self

    def __exit__(self, *exc: object) -> None:
        return None

    def post(self, url: str, **kwargs: Any) -> Any:
        address = f"{self.base_url}{url}"
        _Recorder.posts.append({"url": address, "timeout": self.timeout, **kwargs})
        status = next((code for part, code in _Recorder.refuse.items() if part in address), 200)
        body = kwargs["json"]
        said = _Recorder.transcript
        if said is None and "messages" in body:
            said = body["messages"][-1]["content"].removeprefix("<texte>").removesuffix("</texte>")

        class Response:
            status_code = status
            content = _Recorder.eleven_audio
            text = "refused" if status >= 400 else ""

            @staticmethod
            def json() -> dict[str, Any]:
                audio = {"data": base64.b64encode(b"mp3:openai").decode(), "transcript": said}
                return {"choices": [{"message": {"audio": audio}}]}

        return Response()


@pytest.fixture(autouse=True)
def no_paid_call(monkeypatch: pytest.MonkeyPatch) -> list[dict[str, Any]]:
    """The HTTP client is a recorder for every test here; the speech model is
    the default the deployment ships."""

    _Recorder.posts, _Recorder.refuse, _Recorder.transcript = [], {}, None
    _Recorder.eleven_audio = b"mp3:eleven"
    monkeypatch.setattr(llm_module.httpx, "Client", _Recorder)
    monkeypatch.setattr(settings, "FEUILLETON_AUDIO_TTS_MODEL", MODEL)
    llm_module.reset_circuit_breakers()
    return _Recorder.posts


# ---------------------------------------------------------------------------
# 1. The deployment's default and the instructions per character
# ---------------------------------------------------------------------------


def test_the_shipped_default_is_the_live_model_and_the_backup_is_another_provider() -> None:
    field = type(settings).model_fields["FEUILLETON_AUDIO_TTS_MODEL"]
    assert field.default == LIVE_SPEECH_MODEL
    assert cast_voices.speech_provider_for(LIVE_SPEECH_MODEL) == "elevenlabs"
    assert cast_voices.speech_provider_for(FALLBACK_SPEECH_MODEL) == "openai"


def test_no_model_openai_shut_down_is_asked_for() -> None:
    gone = {"gpt-4o-mini-tts", "tts-1", "tts-1-hd"}
    assert not {LIVE_SPEECH_MODEL, FALLBACK_SPEECH_MODEL} & gone


def test_everybody_has_a_voice_of_their_own_at_the_live_provider() -> None:
    names = {*CAST_VOICES.values(), *cast_voices.GUEST_VOICES.values(), *cast_voices.CHARACTER_VOICES,
             cast_voices.NARRATOR_VOICE, cast_voices.LEARNER_VOICE}
    assert names == set(ELEVEN_VOICES)
    assert len(set(ELEVEN_VOICES.values())) == len(ELEVEN_VOICES), "two people were given one voice"
    # OpenAI's own list for audio chat models; nova, onyx and fable are not on it.
    known = {"alloy", "ash", "ballad", "coral", "echo", "sage", "shimmer", "verse", "marin", "cedar"}
    assert {cast_voices.provider_voice(name, FALLBACK_SPEECH_MODEL) for name in names} <= known
    assert cast_voices.provider_voice("nobody", MODEL) == ELEVEN_VOICES[cast_voices.NARRATOR_VOICE]


@pytest.mark.parametrize("person", [*CAST, NARRATOR_ID])
def test_every_person_is_told_to_speak_native_french_with_no_english_accent(person: str) -> None:
    text = speech_instructions(person, "B1")
    assert "français" in text and "locut" in text
    assert "accent anglais" in text, "the owner's complaint, named in every set of instructions"
    if person == "romy_tremblay":
        assert "Montréal" in text and "québécois" in text
        assert "accent parisien" not in text, "a Québécoise is not asked to fake a Paris accent"
    else:
        assert "accent parisien neutre" in text
        assert "sans aucun accent anglais" in text
        assert "québécois" not in text


def test_each_person_has_their_own_persona() -> None:
    texts = {person: speech_instructions(person, "B1") for person in [*CAST, NARRATOR_ID]}
    assert len(set(texts.values())) == len(texts), "two people were given the same instructions"
    # Age, warmth and register — the persona line names who is speaking.
    assert "Romy" in texts["romy_tremblay"] and "32 ans" in texts["romy_tremblay"]
    assert "Marin" in texts["marin_leveque"] and "douce" in texts["marin_leveque"]
    assert "Lila" in texts["lila_bonnet"]
    assert "Gus" in texts["augustin_de_roncourt"] and "théâtrale" in texts["augustin_de_roncourt"]
    assert "Margaux" in texts["margaux_barman"] and "sèche" in texts["margaux_barman"]
    assert "Marchand" in texts["landlord_marchand"] and "vouvoie" in texts["landlord_marchand"]
    assert "voix off" in texts[NARRATOR_ID]


def test_a_nickname_or_a_voice_only_id_is_the_same_person() -> None:
    assert speech_instructions("gus", "A2") == speech_instructions("augustin_de_roncourt", "A2")
    assert speech_instructions("marchand", "A2") == speech_instructions("landlord_marchand", "A2")
    assert speech_instructions(None, "A2") == speech_instructions("narrator", "A2")
    # A planned listening clip knows only its voice; the voice's owner speaks it.
    assert speech_instructions("voice:nova", "A1") == speech_instructions("romy_tremblay", "A1")
    assert speech_instructions("voice:sage", "A1") == speech_instructions(NARRATOR_ID, "A1")


def test_anyone_else_speaks_plain_native_french_not_a_cast_members_persona() -> None:
    stranger = speech_instructions("henriette_dubois", "B1")
    assert "accent parisien neutre" in stranger and "sans aucun accent anglais" in stranger
    assert all(stranger != speech_instructions(person, "B1") for person in [*CAST, NARRATOR_ID])
    assert stranger == speech_instructions("toi", "B1"), "the learner's own line is plain too"
    assert stranger == speech_instructions("voice:coral", "B1")


# ---------------------------------------------------------------------------
# 2. The pace per band
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    "band,pace",
    [
        ("A1", "a1"), ("A1.1", "a1"), ("a1.2", "a1"),
        ("A2", "a2"), ("A2.2", "a2"),
        ("B1", "b1"), ("B1.2", "b1"), ("B2", "b1"), ("C1", "b1"), ("C2.1", "b1"),
        (None, "a1"), ("", "a1"), ("beginner", "a1"),
    ],
)
def test_the_band_names_the_pace(band: str | None, pace: str) -> None:
    assert pace_for_band(band) == pace


def test_the_instructions_carry_the_pace_of_the_band() -> None:
    a1 = speech_instructions("marin_leveque", "A1.2")
    a2 = speech_instructions("marin_leveque", "A2.1")
    b1 = speech_instructions("marin_leveque", "B1.1")
    assert "posé, articulé, sans traîner" in a1
    assert "naturel, un peu lent" in a2
    assert "naturel, celui d'une conversation courante" in b1
    assert len({a1, a2, b1}) == 3
    assert speech_instructions("marin_leveque", "B2") == b1 == speech_instructions("marin_leveque", "C1")
    # The persona does not change with the pace.
    persona = [line for line in a1.splitlines() if line.startswith("Personnage")]
    assert persona == [line for line in b1.splitlines() if line.startswith("Personnage")]


def test_the_live_model_gets_a_pace_cue_and_the_backup_the_full_instructions() -> None:
    assert [speech_spec("narrator", band, model=MODEL).instructions for band in ("A1", "A2", "B1")] == [SLOWLY, None, None]
    # A person's own manner comes on top of the pace, and a voice-only id has it too.
    assert speech_spec("marin", "A1", model=MODEL).instructions == f"{SLOWLY} [warm, slow]"
    assert speech_spec("voice:onyx", "B1", model=MODEL).instructions == "[warm, slow]"
    assert speech_spec("lila", "A1", model=MODEL).instructions == SLOWLY  # her own cue already, said once
    assert set(cast_voices._ELEVEN_CUES) == set(ELEVEN_VOICES) - {cast_voices.NARRATOR_VOICE, cast_voices.LEARNER_VOICE}
    backup = speech_spec("romy_tremblay", "A1", model=FALLBACK_SPEECH_MODEL)
    assert backup.instructions == speech_instructions("romy_tremblay", "A1")


# ---------------------------------------------------------------------------
# 3. What reaches the wire
# ---------------------------------------------------------------------------


def _service(*, eleven: bool = True) -> llm_module.LLMService:
    providers: list[Any] = [llm_module.OpenAIProvider(api_key="test-key-not-real", model="unused")]
    if eleven:
        providers.append(llm_module.ElevenLabsProvider(api_key="test-key-not-real"))
    return llm_module.LLMService(providers=providers)


def _say(service: Any, text: str = "Je ferme quand Marin a fini de pleurer.", person: str = "margaux_barman", band: str = "A1"):
    return episode_audio.speak_text(
        service, text=text, voice=cast_voices.voice_for_character(person), character_id=person, band=band, model=MODEL
    )


def test_the_live_model_is_told_the_line_the_pace_and_whose_voice() -> None:
    spoken = _say(_service())
    assert spoken.audio == b"mp3:eleven" and spoken.fell_back is False
    (sent,) = _Recorder.posts
    assert sent["url"].startswith(f"https://api.elevenlabs.io/v1/text-to-speech/{ELEVEN_VOICES['alloy']}")
    assert sent["json"]["text"] == "[slowly] [ironic] Je ferme quand Marin a fini de pleurer."
    assert sent["json"]["model_id"] == MODEL and sent["json"]["language_code"] == "fr"
    _say(_service(), band="B1")
    assert _Recorder.posts[-1]["json"]["text"] == "[ironic] Je ferme quand Marin a fini de pleurer."


@pytest.mark.parametrize("status", [401, 402, 404, 429, 500])
def test_whatever_the_live_provider_refuses_the_backup_speaks(status: int, monkeypatch) -> None:
    monkeypatch.setattr(llm_module.time, "sleep", lambda _seconds: None)
    _Recorder.refuse = {"elevenlabs": status}
    spoken = _say(_service())
    assert spoken.audio == b"mp3:openai" and spoken.fell_back is True and spoken.model == FALLBACK_SPEECH_MODEL
    sent = _Recorder.posts[-1]
    assert sent["url"].endswith("/chat/completions")
    assert sent["json"]["audio"] == {"voice": "alloy", "format": "mp3"}
    system, user = sent["json"]["messages"]
    assert system["content"].startswith(llm_module.READ_ALOUD) and "Margaux" in system["content"]
    assert user["content"] == "<texte>Je ferme quand Marin a fini de pleurer.</texte>"


def _frames(gains: tuple[int, ...]) -> bytes:
    """An mp3 as ElevenLabs sends it (44.1 kHz, 64 kbit/s, one channel): two frames with these gains."""
    side = 0
    for bit, gain in zip((39, 98), gains, strict=True):
        side |= gain << (136 - bit - 8)
    return (b"\xff\xfb\x50\xc0" + side.to_bytes(17, "big") + b"\x55" * 187) * 2


def test_a_voice_that_comes_too_quiet_is_made_louder_and_no_other() -> None:
    assert set(cast_voices.ELEVEN_LOUDER) == {ELEVEN_VOICES["shimmer"], ELEVEN_VOICES["coral"]}
    # Six decibels are four steps; a part without sound stays without, and nothing else changes.
    assert louder(_frames((150, 0)), 4) == _frames((154, 0))
    assert louder(_frames((150, 254)), 4) == _frames((154, 255))
    tagged = b"ID3\x04\x00\x00\x00\x00\x00\x03abc" + _frames((150, 160))
    assert louder(tagged, 3) == tagged[:13] + _frames((153, 163))
    _Recorder.eleven_audio = _frames((150, 160))
    assert _say(_service(), person="lila_bonnet").audio == _frames((152, 162))
    assert _say(_service(), person="margaux_barman").audio == _frames((150, 160))


@pytest.mark.parametrize("sound", [b"", b"mp3:eleven", b"RIFF" + b"\0" * 400, b"ID3", _frames((150, 160)) + b"no frame"])
def test_a_sound_that_cannot_be_read_is_played_as_it_came(sound: bytes) -> None:
    assert louder(sound, 4) == sound


def test_without_an_elevenlabs_key_the_backup_speaks_at_once() -> None:
    assert _say(_service(eleven=False)).audio == b"mp3:openai"
    assert len(_Recorder.posts) == 1


def test_the_test_server_never_speaks_through_the_real_elevenlabs(monkeypatch) -> None:
    import os

    monkeypatch.syspath_prepend(str(Path(__file__).resolve().parents[1] / "scripts"))
    import dev_story_engine_server as dev

    monkeypatch.setattr(os, "environ", {"DATABASE_URL": "postgresql:///throwaway", "ELEVENLABS_API_KEY": "a-real-one"})
    dev._guard_environment()
    assert os.environ["ELEVENLABS_API_KEY"] == ""


def test_the_retired_speech_endpoint_is_never_called() -> None:
    _Recorder.refuse = {"/audio/speech": 404}
    assert _say(_service()).audio and _say(_service(eleven=False)).audio
    assert not [post for post in _Recorder.posts if "/audio/speech" in post["url"]]


def test_both_providers_down_is_an_error_at_once_not_a_wait(monkeypatch) -> None:
    monkeypatch.setattr(llm_module.time, "sleep", lambda _seconds: None)
    _Recorder.refuse = {"elevenlabs": 404, "openai": 404}
    with pytest.raises(llm_module.LLMProviderError):
        _say(_service())
    assert len(_Recorder.posts) == 2


def test_a_line_leaves_the_backup_time_before_the_phone_stops_waiting() -> None:
    """``voice.ts`` waits 6 s for a live answer; the backup needs about 2.4 s."""

    _say(_service())
    assert _Recorder.posts[-1]["timeout"] <= 3.0
    assert llm_module.ElevenLabsProvider.deadline_seconds("x" * 150) + 2.4 < 6.0


def test_a_dozen_words_at_once_are_all_spoken_by_the_live_voice_three_at_a_time(monkeypatch) -> None:
    """The subscription refuses a fourth line at the same time; a phone asks for a whole round of words."""

    at_once, most, lock = 0, 0, threading.Lock()

    class Busy(_Recorder):
        def post(self, url: str, **kwargs: Any) -> Any:
            nonlocal at_once, most
            with lock:
                at_once += 1
                most = max(most, at_once)
            time.sleep(0.05)
            with lock:
                at_once -= 1
            return super().post(url, **kwargs)

    monkeypatch.setattr(llm_module.httpx, "Client", Busy)
    service = _service()
    with ThreadPoolExecutor(12) as phones:
        said = list(phones.map(lambda n: _say(service, text=f"Mot {n}."), range(12)))
    assert [line.audio for line in said] == [b"mp3:eleven"] * 12
    assert most == settings.ELEVENLABS_MAX_CONCURRENT == 3


def test_without_a_free_place_the_backup_speaks_in_time_and_the_provider_is_not_blamed(monkeypatch) -> None:
    monkeypatch.setattr(llm_module, "_speech_slots", threading.BoundedSemaphore(1))
    monkeypatch.setattr(llm_module, "_SPEECH_SECONDS", 2.95)  # the wait is what is left of the 3 s
    service = _service()
    with llm_module._speech_slots:
        said = [_say(service) for _ in range(6)]
    assert all(line.fell_back and line.audio == b"mp3:openai" for line in said)
    assert not any("elevenlabs" in sent["url"] for sent in _Recorder.posts)
    assert _say(service).fell_back is False, "six lines without a place are no outage"


def test_the_wait_for_a_place_comes_off_the_lines_own_time(monkeypatch) -> None:
    slots = threading.BoundedSemaphore(1)
    monkeypatch.setattr(llm_module, "_speech_slots", slots)
    slots.acquire()
    threading.Timer(0.3, slots.release).start()
    assert _say(_service()).fell_back is False
    assert 1.5 <= _Recorder.posts[-1]["timeout"] <= 2.75


@pytest.mark.parametrize("status", [404, 500])
def test_a_refused_line_gives_its_place_back(status: int, monkeypatch) -> None:
    slots = threading.BoundedSemaphore(1)
    monkeypatch.setattr(llm_module, "_speech_slots", slots)
    monkeypatch.setattr(llm_module.time, "sleep", lambda _seconds: None)
    _Recorder.refuse = {"elevenlabs": status}
    assert _say(_service()).fell_back is True
    assert slots.acquire(blocking=False)


def test_a_backup_that_answers_the_line_instead_of_reading_it_is_refused() -> None:
    _Recorder.transcript = "Bien sûr, je vais vous lire cela avec plaisir."
    with pytest.raises(llm_module.LLMProviderError):
        _say(_service(eleven=False))


def test_the_backups_transcript_may_spell_a_number_or_an_accent_its_own_way() -> None:
    _Recorder.transcript = "A demain, chez Marin, a huit heures. L’oeil gauche !"
    assert _say(_service(eleven=False), text="À demain, chez Marin, à 8 heures. L’œil gauche.").audio


@pytest.mark.parametrize("line,said", [
    ("Il est 8 h 30.", "Il est huit heures trente."),
    ("Rendez-vous à 18 h 45, M. Marchand.", "Rendez-vous à dix-huit heures quarante-cinq, Monsieur Marchand."),
    ("Ça fait 12,50 €.", "Ça fait douze euros cinquante."),
    ("En 1789.", "En mille sept cent quatre-vingt-neuf."),
    ("Il est 8 h 30.", "Il est huit heures et demie."),
    ("On prend le 46 à 10 h 15.", "On prend le quarante-six à dix heures et quart."),
    ("Ça coûte 97 000 euros.", "Ça coûte quatre-vingt-dix-sept mille euros."),
    ("Au 2e étage, à 08 h.", "Au deuxième étage, à huit heures."),
    ("Il me faut 121 chaises.", "Il me faut cent vingt et une chaises."),
])
def test_a_number_written_out_is_the_same_line(line: str, said: str) -> None:
    assert llm_module._same_words(line, said)


@pytest.mark.parametrize("line,said", [
    ("Il est 8 h 30.", "Bien sûr ! Je vais vous dire l'heure qu'il est tout de suite, un instant."),
    ("Je t'offre un café. On peut être associés, depuis 1998.", "Depuis mille neuf cent quatre-vingt-dix-huit."),
    ("Je t'offre un café.", ""),
    ("Il est 8 h 30.", "Il est neuf heures trente."),
    ("Ça fait 12,50 €.", "Ça fait quatre-vingt-dix euros."),
    ("Rendez-vous demain, à huit heures, devant le café.", "Rendez-vous demain, à sept heures, devant le café."),
])
def test_another_sentence_is_not(line: str, said: str) -> None:
    assert not llm_module._same_words(line, said)


def test_a_refused_take_is_owed_and_the_voices_do_not_stop_the_written_answers(monkeypatch) -> None:
    from app.services import spend_ledger

    owed: list[float] = []
    monkeypatch.setattr(spend_ledger, "note_paid_call", owed.append)
    _Recorder.transcript = "Bien sûr, je vais vous lire cela avec plaisir."
    with pytest.raises(llm_module.LLMProviderError):
        _say(_service(eleven=False))
    assert owed and owed[0] > 0

    monkeypatch.setattr(llm_module.time, "sleep", lambda _seconds: None)
    _Recorder.refuse = {"openai": 500}
    for _ in range(6):
        with pytest.raises(llm_module.LLMProviderError):
            _say(_service(eleven=False))
    _service()._providers[0].breaker.before_call()  # raises while the breaker is open


def test_the_price_table_knows_both_models() -> None:
    assert llm_module.estimate_tts_cost_usd(MODEL, 1000) == pytest.approx(0.04)
    assert llm_module.estimate_tts_cost_usd(FALLBACK_SPEECH_MODEL, 1000) == pytest.approx(0.13)
    assert settings.FEUILLETON_AUDIO_COST_USD_PER_1K_CHARS == pytest.approx(0.04)


# ---------------------------------------------------------------------------
# 4. The cache key: model, instructions version, pace, instructions
# ---------------------------------------------------------------------------


def _key(person: str = "romy_tremblay", band: str = "A1", model: str = MODEL) -> str:
    return speech_spec(person, band, model=model).cache_key


def test_the_key_changes_with_the_model() -> None:
    assert _key(model=MODEL) != _key(model=FALLBACK_SPEECH_MODEL)
    assert _key() == _key(), "and is stable for the same spec"


def test_the_key_changes_when_somebody_is_given_another_voice(monkeypatch: pytest.MonkeyPatch) -> None:
    before, other = _key(), _key("marin_leveque")
    monkeypatch.setitem(cast_voices.ELEVEN_VOICES, "nova", "anotherVoiceId")
    assert _key() != before and _key("marin_leveque") == other


def test_the_key_changes_with_the_pace_and_not_with_the_sublevel() -> None:
    assert len({_key(band="A1"), _key(band="A2"), _key(band="B1")}) == 3
    assert _key(band="A1.1") == _key(band="A1.2") == _key(band="A1")
    assert _key(band="B1") == _key(band="B2") == _key(band="C1")


def test_the_key_changes_with_the_speaker_because_the_voices_differ() -> None:
    keys = {_key(person) for person in [*CAST, NARRATOR_ID]}
    assert len(keys) == len(CAST) + 1
    assert _key("gus") == _key("augustin_de_roncourt")


def test_the_key_changes_with_the_instructions_version(monkeypatch: pytest.MonkeyPatch) -> None:
    before = _key()
    monkeypatch.setattr(cast_voices, "SPEECH_INSTRUCTIONS_VERSION", "2099-01-01.1")
    after = _key()
    assert before != after
    assert SPEECH_INSTRUCTIONS_VERSION in before and "2099-01-01.1" in after


def test_the_key_changes_when_the_wording_changes_even_if_the_version_was_not_bumped(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    before = _key("marin_leveque", model=FALLBACK_SPEECH_MODEL)
    monkeypatch.setitem(
        cast_voices._PERSONA,
        "marin_leveque",
        (cast_voices._ACCENT_PARIS, "Personnage : Marin, mais pressé."),
    )
    assert _key("marin_leveque", model=FALLBACK_SPEECH_MODEL) != before


def test_the_key_is_the_shape_the_cache_column_holds() -> None:
    parsed = parse_cache_key(_key())
    assert parsed is not None and parsed[:3] == (MODEL, SPEECH_INSTRUCTIONS_VERSION, "a1")
    longest = _key(model="gpt-audio-1.5-2026-12-31")
    assert len(longest) <= 60, "LineAudioClip.model is a String(60)"
    # A clip made before WP-103 is stored under a bare model name: never current.
    for legacy in ("tts-1-hd", "tts-1", "", None):
        assert parse_cache_key(legacy) is None
        assert not cache_key_is_current(legacy, models=(MODEL, FALLBACK_SPEECH_MODEL))
    assert cache_key_is_current(_key(), models=(MODEL, FALLBACK_SPEECH_MODEL))
    assert cache_key_is_current(_key(model=FALLBACK_SPEECH_MODEL), models=(MODEL, FALLBACK_SPEECH_MODEL))
    assert not cache_key_is_current(_key(model="gpt-4o-mini-tts"), models=(MODEL, FALLBACK_SPEECH_MODEL))
    assert cast_voices.model_of_cache_key(_key()) == MODEL
    assert cast_voices.model_of_cache_key("tts-1-hd") == "tts-1-hd"


def test_the_radio_revision_changes_with_model_instructions_and_pace(
    db_session: Session, learner, monkeypatch: pytest.MonkeyPatch
) -> None:
    lines = episode_audio.episode_lines(make_scene(db_session, learner))
    base = episode_audio.scene_revision(lines, model=MODEL, band="A1")
    assert base == episode_audio.scene_revision(lines, model=MODEL, band="A1.2"), "same pace, same audio"
    assert base != episode_audio.scene_revision(lines, model=MODEL, band="A2")
    assert base != episode_audio.scene_revision(lines, model=MODEL, band="B1")
    assert episode_audio.scene_revision(lines, model=MODEL, band="B1") == episode_audio.scene_revision(
        lines, model=MODEL, band="B2"
    )
    assert base != episode_audio.scene_revision(lines, model=FALLBACK_SPEECH_MODEL, band="A1")
    monkeypatch.setattr(cast_voices, "SPEECH_INSTRUCTIONS_VERSION", "2099-01-01.1")
    assert base != episode_audio.scene_revision(lines, model=MODEL, band="A1")


# ---------------------------------------------------------------------------
# 5. The call and its fallback
# ---------------------------------------------------------------------------


def _speak(fake: FakeSynthesizer, *, band: str = "A1", model: str = MODEL, person: str = "romy_tremblay"):
    return episode_audio.speak_text(
        fake,
        text="Bonjour !",
        voice=cast_voices.voice_for_character(person),
        character_id=person,
        band=band,
        model=model,
    )


def test_the_live_call_carries_the_characters_voice() -> None:
    fake = FakeSynthesizer()
    spoken = _speak(fake, band="A2", person="lila_bonnet")
    assert len(fake.specs) == 1
    call = fake.specs[0]
    assert call["model"] == MODEL and call["voice"] == "shimmer"
    assert call["instructions"] == "[slowly]"
    assert spoken.model == MODEL and spoken.fell_back is False
    assert spoken.spec.cache_key == _key("lila_bonnet", "A2")


def test_a_failing_live_model_falls_back_once_and_says_so() -> None:
    from loguru import logger

    records: list[dict[str, Any]] = []
    sink = logger.add(lambda message: records.append(message.record), level="WARNING")
    try:
        fake = FakeSynthesizer(fail_models=(MODEL,))
        spoken = _speak(fake, band="A1")
    finally:
        logger.remove(sink)
    assert [call["model"] for call in fake.specs] == [MODEL, FALLBACK_SPEECH_MODEL]
    fallback_call = fake.specs[1]
    assert fallback_call["instructions"] == speech_instructions("romy_tremblay", "A1")
    assert spoken.fell_back is True and spoken.model == FALLBACK_SPEECH_MODEL
    assert spoken.audio.startswith(b"mp3:")
    assert spoken.spec.cache_key == _key(band="A1", model=FALLBACK_SPEECH_MODEL)
    warned = [record for record in records if "falling back" in record["message"]]
    assert len(warned) == 1, "logged once, at warning level"
    assert warned[0]["extra"]["model"] == MODEL and warned[0]["extra"]["fallback"] == FALLBACK_SPEECH_MODEL
    assert "said no" in warned[0]["extra"]["error"]


def test_a_live_model_that_returns_nothing_also_falls_back() -> None:
    class Silent(FakeSynthesizer):
        def text_to_speech(self, text, voice="nova", model=None, **kwargs):  # type: ignore[override]
            audio = super().text_to_speech(text, voice, model, **kwargs)
            return b"" if model == MODEL else audio

    fake = Silent()
    spoken = _speak(fake)
    assert spoken.fell_back is True and spoken.audio.startswith(b"mp3:")
    assert [call["model"] for call in fake.specs] == [MODEL, FALLBACK_SPEECH_MODEL]


def test_a_fallback_that_fails_too_is_an_error_and_a_configured_fallback_is_not_retried() -> None:
    both = FakeSynthesizer(fail_models=(MODEL, FALLBACK_SPEECH_MODEL))
    with pytest.raises(RuntimeError):
        _speak(both)
    assert len(both.specs) == 2

    only = FakeSynthesizer(fail_models=(FALLBACK_SPEECH_MODEL,))
    with pytest.raises(RuntimeError):
        _speak(only, model=FALLBACK_SPEECH_MODEL)
    assert len(only.specs) == 1, "the backup configured: there is nothing to fall back to"


# ---------------------------------------------------------------------------
# 6. The radio episode
# ---------------------------------------------------------------------------


def test_the_radio_speaks_each_line_as_its_character_at_the_learners_pace(
    db_session: Session, learner, audio_on
) -> None:
    learner.cefr_estimate = "A1.1"
    scene = make_scene(db_session, learner)
    fake = FakeSynthesizer()
    result = episode_audio.synthesize_episode_audio(db_session, scene=scene, synthesizer=fake)

    assert result.status == "ready" and len(fake.specs) == 3
    by_text = {call["text"]: call for call in fake.specs}
    narrator = by_text["Le marché est presque vide."]
    landlord = by_text["Bien sûr, elles sont d’aujourd’hui."]
    assert narrator["instructions"] == SLOWLY
    assert landlord["instructions"] == f"{SLOWLY} [grumpy, deadpan]"
    assert (narrator["voice"], landlord["voice"]) == ("sage", "echo")
    assert all(call["model"] == MODEL for call in fake.specs)
    rows = cost_rows(db_session, learner)
    assert rows[0].payload["instructions_version"] == SPEECH_INSTRUCTIONS_VERSION
    assert rows[0].payload["pace"] == "a1" and rows[0].payload["fallback_lines"] == 0
    assert rows[0].payload["model"] == MODEL


def test_a_learner_who_reaches_a_new_pace_hears_a_new_episode_not_the_old_recording(
    db_session: Session, learner, audio_on
) -> None:
    learner.cefr_estimate = "A1.2"
    scene = make_scene(db_session, learner)
    first = FakeSynthesizer()
    episode_audio.synthesize_episode_audio(db_session, scene=scene, synthesizer=first)
    a1_revision = episode_audio.episode_audio_manifest(db_session, scene=scene).revision

    same_pace = FakeSynthesizer()
    learner.cefr_estimate = "A1.1"
    episode_audio.synthesize_episode_audio(db_session, scene=scene, synthesizer=same_pace)
    assert same_pace.calls == [], "A1.1 and A1.2 share a pace: a replay is free"

    learner.cefr_estimate = "B1.1"
    assert episode_audio.episode_audio_manifest(db_session, scene=scene).status == "absent"
    second = FakeSynthesizer()
    result = episode_audio.synthesize_episode_audio(db_session, scene=scene, synthesizer=second)
    assert result.status == "ready" and result.revision != a1_revision
    assert len(second.calls) == 3
    assert not any(SLOWLY in (call["instructions"] or "") for call in second.specs)


def test_a_reworded_instruction_never_serves_the_old_recording(
    db_session: Session, learner, audio_on, monkeypatch: pytest.MonkeyPatch
) -> None:
    scene = make_scene(db_session, learner)
    episode_audio.synthesize_episode_audio(db_session, scene=scene, synthesizer=FakeSynthesizer())
    monkeypatch.setattr(cast_voices, "SPEECH_INSTRUCTIONS_VERSION", "2099-01-01.1")
    assert episode_audio.episode_audio_manifest(db_session, scene=scene).status == "absent"
    again = FakeSynthesizer()
    episode_audio.synthesize_episode_audio(db_session, scene=scene, synthesizer=again)
    assert len(again.calls) == 3


def test_a_radio_line_that_fell_back_is_stored_and_billed_as_what_spoke_it(
    db_session: Session, learner, audio_on
) -> None:
    scene = make_scene(db_session, learner)
    fake = FakeSynthesizer(fail_models=(MODEL,))
    result = episode_audio.synthesize_episode_audio(db_session, scene=scene, synthesizer=fake)

    assert result.status == "ready" and len(result.clips) == 3
    stored = list(
        db_session.scalars(select(EpisodeAudioClip).where(EpisodeAudioClip.scene_id == scene.id))
    )
    assert {clip.model for clip in stored} == {FALLBACK_SPEECH_MODEL}
    payload = cost_rows(db_session, learner)[0].payload
    assert payload["fallback_lines"] == 3 and payload["model"] == MODEL
    assert cost_rows(db_session, learner)[0].cost_usd == pytest.approx(payload["chars"] / 1000 * 0.13)

    # …and the replay is free: the fallback clips are this revision's clips.
    replay = FakeSynthesizer(fail_models=(MODEL,))
    episode_audio.synthesize_episode_audio(db_session, scene=scene, synthesizer=replay)
    assert replay.calls == []


# ---------------------------------------------------------------------------
# 7. The line-audio cache
# ---------------------------------------------------------------------------

LINE = "Salut ! Tu veux t'asseoir avec nous ?"


def _line(person: str = "romy_tremblay") -> line_audio.StepLine:
    return line_audio.StepLine(person, LINE)


def _speak_line(db: Session, user, fake, *, person: str = "romy_tremblay", band: str | None = None):
    return line_audio.speak_line(
        db, user=user, line=_line(person), surface="test", synthesizer=fake, respect_cap=False, band=band
    )


def _clips(db: Session, user) -> list[LineAudioClip]:
    db.flush()
    return list(db.scalars(select(LineAudioClip).where(LineAudioClip.user_id == user.id)))


def test_a_spoken_line_is_stored_under_its_speech_spec(db_session: Session, learner, audio_on) -> None:
    learner.cefr_estimate = "A1.1"
    fake = FakeSynthesizer()
    outcome = _speak_line(db_session, learner, fake)
    assert outcome.status == "ready" and outcome.cached is False
    (clip,) = _clips(db_session, learner)
    assert clip.model == _key("romy_tremblay", "A1", MODEL)
    assert clip.clip_id == cast_voices.clip_id_for("nova", LINE), "the id itself is unchanged"
    call = fake.specs[0]
    assert call["instructions"] == f"{SLOWLY} [amused, sceptical]" and call["model"] == MODEL

    # A replay at the same pace is free; smart quotes are the same line.
    replay = FakeSynthesizer()
    again = _speak_line(db_session, learner, replay)
    assert again.cached is True and replay.calls == []
    assert len(_clips(db_session, learner)) == 1


def test_a_learner_at_another_pace_is_spoken_to_again(db_session: Session, learner, audio_on) -> None:
    learner.cefr_estimate = "A1.1"
    _speak_line(db_session, learner, FakeSynthesizer())
    learner.cefr_estimate = "B1.1"
    fake = FakeSynthesizer()
    outcome = _speak_line(db_session, learner, fake)
    assert outcome.cached is False and len(fake.calls) == 1
    assert fake.specs[0]["instructions"] == "[amused, sceptical]"
    keys = {clip.model for clip in _clips(db_session, learner)}
    assert keys == {_key(band="A1"), _key(band="B1")}
    # The explicit band wins over the estimate.
    third = FakeSynthesizer()
    assert _speak_line(db_session, learner, third, band="A2").cached is False


def test_a_clip_made_before_wp103_is_never_served_or_reused(
    db_session: Session, learner, audio_on
) -> None:
    clip_id = cast_voices.clip_id_for("nova", LINE)
    db_session.add(
        LineAudioClip(
            user_id=learner.id, clip_id=clip_id, voice="nova", model="tts-1-hd",
            character_id="romy_tremblay", text_fr=LINE, char_count=len(LINE), audio=b"old-english-accent",
        )
    )
    db_session.flush()
    # The route that serves bytes does not find it…
    assert line_audio.owned_clip(db_session, user_id=learner.id, clip_id=clip_id) is None
    # …and a request to speak the line makes a new call rather than reusing it.
    fake = FakeSynthesizer()
    outcome = _speak_line(db_session, learner, fake)
    assert outcome.cached is False and len(fake.calls) == 1
    assert outcome.clip is not None and not outcome.clip.audio.startswith(b"old")
    served = line_audio.owned_clip(db_session, user_id=learner.id, clip_id=clip_id)
    assert served is not None and served.audio == outcome.clip.audio


def test_a_clip_from_an_older_instructions_version_is_not_served(
    db_session: Session, learner, audio_on, monkeypatch: pytest.MonkeyPatch
) -> None:
    _speak_line(db_session, learner, FakeSynthesizer())
    clip_id = cast_voices.clip_id_for("nova", LINE)
    assert line_audio.owned_clip(db_session, user_id=learner.id, clip_id=clip_id) is not None
    monkeypatch.setattr(cast_voices, "SPEECH_INSTRUCTIONS_VERSION", "2099-01-01.1")
    assert line_audio.owned_clip(db_session, user_id=learner.id, clip_id=clip_id) is None
    fake = FakeSynthesizer()
    assert _speak_line(db_session, learner, fake).cached is False and len(fake.calls) == 1


def test_a_change_of_model_finds_no_clip_of_the_old_one(
    db_session: Session, learner, audio_on, monkeypatch: pytest.MonkeyPatch
) -> None:
    _speak_line(db_session, learner, FakeSynthesizer())
    monkeypatch.setattr(settings, "FEUILLETON_AUDIO_TTS_MODEL", "eleven_v5")
    fake = FakeSynthesizer()
    assert _speak_line(db_session, learner, fake).cached is False
    assert fake.specs[0]["model"] == "eleven_v5"


def test_two_speakers_of_one_voice_share_a_clip_only_when_they_sound_the_same(
    db_session: Session, learner, audio_on
) -> None:
    """A generated character can hash into Romy's voice. The live model makes the same sound
    for both; the backup is told who is speaking, so there they are two clips."""

    stranger = next(
        candidate for candidate in (f"guest_{n}" for n in range(200))
        if cast_voices.voice_for_character(candidate) == "nova"
    )
    assert _key(stranger) == _key("romy_tremblay")
    assert _key(stranger, model=FALLBACK_SPEECH_MODEL) != _key("romy_tremblay", model=FALLBACK_SPEECH_MODEL)
    _speak_line(db_session, learner, FakeSynthesizer(), person="romy_tremblay")
    fake = FakeSynthesizer()
    assert _speak_line(db_session, learner, fake, person=stranger).cached is True and fake.calls == []


def test_a_second_learner_copies_a_clip_spoken_the_same_way_and_only_that(
    db_session: Session, learner, audio_on
) -> None:
    other = type(learner)(
        email=f"radio-{uuid.uuid4().hex[:8]}@example.com", hashed_password="x",
        target_language="fr", native_language="en",
    )
    db_session.add(other)
    db_session.flush()
    learner.cefr_estimate = "A1.1"
    other.cefr_estimate = "A1.2"
    _speak_line(db_session, learner, FakeSynthesizer())
    fake = FakeSynthesizer()
    copied = _speak_line(db_session, other, fake)
    assert copied.cached is True and fake.calls == [], "same pace, same instructions: bytes are copied"
    assert copied.clip.model == _key(band="A1")

    third = type(learner)(
        email=f"radio-{uuid.uuid4().hex[:8]}@example.com", hashed_password="x",
        target_language="fr", native_language="en",
    )
    db_session.add(third)
    db_session.flush()
    third.cefr_estimate = "B1.1"
    fresh = FakeSynthesizer()
    assert _speak_line(db_session, third, fresh).cached is False and len(fresh.calls) == 1


def test_a_line_that_fell_back_is_cached_priced_and_flagged(db_session: Session, learner, audio_on) -> None:
    learner.cefr_estimate = "A1.1"
    fake = FakeSynthesizer(fail_models=(MODEL,))
    outcome = _speak_line(db_session, learner, fake)
    assert outcome.status == "ready" and outcome.cached is False
    assert [call["model"] for call in fake.specs] == [MODEL, FALLBACK_SPEECH_MODEL]
    (clip,) = _clips(db_session, learner)
    assert clip.model == _key(band="A1", model=FALLBACK_SPEECH_MODEL)

    db_session.flush()
    (row,) = db_session.scalars(
        select(PilotEvent).where(
            PilotEvent.user_id == learner.id, PilotEvent.event_type == line_audio.LINE_AUDIO_EVENT_TYPE
        )
    )
    assert row.payload["model"] == FALLBACK_SPEECH_MODEL and row.payload["fell_back"] is True
    assert row.payload["estimated"] is True and row.payload["pace"] == "a1"
    assert row.cost_usd == pytest.approx(len(LINE) / 1000 * 0.13), "priced at the model that spoke it"

    # An outage must not mean a paid call for the same line on every replay.
    replay = FakeSynthesizer(fail_models=(MODEL,))
    assert _speak_line(db_session, learner, replay).cached is True and replay.calls == []
    assert line_audio.owned_clip(db_session, user_id=learner.id, clip_id=clip.clip_id) is not None


def test_a_line_priced_at_the_live_model_carries_the_spec_on_the_ledger(
    db_session: Session, learner, audio_on
) -> None:
    learner.cefr_estimate = "B1.1"
    _speak_line(db_session, learner, FakeSynthesizer())
    db_session.flush()
    (row,) = db_session.scalars(
        select(PilotEvent).where(
            PilotEvent.user_id == learner.id, PilotEvent.event_type == line_audio.LINE_AUDIO_EVENT_TYPE
        )
    )
    payload = row.payload
    assert payload["model"] == MODEL and payload["fell_back"] is False
    assert payload["instructions_version"] == SPEECH_INSTRUCTIONS_VERSION and payload["pace"] == "b1"
    assert payload["cache_key"] == _key(band="B1")
    assert payload["estimated"] is True and row.cost_usd == pytest.approx(len(LINE) / 1000 * 0.04)


def test_a_planned_listening_clip_is_spoken_by_its_voices_owner(
    db_session: Session, learner, audio_on
) -> None:
    """The planner names a clip by voice only; that voice's owner speaks it."""

    learner.cefr_estimate = "A2.1"
    fake = FakeSynthesizer()
    outcome = line_audio.speak_line(
        db_session,
        user=learner,
        line=line_audio._VoicedLine("voice:nova", LINE, "nova"),
        surface="journey_listening_item",
        respect_cap=False,
        synthesizer=fake,
    )
    assert outcome.status == "ready"
    assert outcome.clip.model == _key("romy_tremblay", "A2")
    served = line_audio.owned_clip(db_session, user_id=learner.id, clip_id=outcome.clip.clip_id)
    assert served is not None and served.id == outcome.clip.id


def test_no_call_in_this_file_reached_the_network(no_paid_call: list[dict[str, Any]]) -> None:
    """The recorder saw only the requests the provider tests above made on purpose;
    this test makes none and finds the list as the fixture left it."""

    assert no_paid_call == []
    assert json.dumps(_Recorder.posts) == "[]"
