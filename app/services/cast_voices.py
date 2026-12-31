"""WP-91 «Les voix» — one fixed voice per cast member, in one place.

Learners come to know voices the way they know faces, so a character must sound
the same in the radio episode, in a tapped portrait, in a reply and in a
listening item. Before this module the episode radio pinned its own table
(``episode_audio.PINNED_VOICES``) while the world bible listed different voices
for the same people (Romy was ``shimmer`` in one and ``nova`` in the other, and
Margaux and Augustin shared ``alloy``). This is now the single source of truth:
the world bible's ``cast[].voice.voice`` must agree with :data:`CAST_VOICES`
(``tests/test_wp91_voices.py`` pins the parity), and every speaking surface asks
:func:`voice_for_character`.

The names (``nova``, ``onyx`` …) are the old OpenAI speech voices. OpenAI shut those
models down on 6 January 2027; the names stayed, because every stored clip id starts
with one. They say *whose* voice it is, and :func:`provider_voice` says which voice of
today's provider that person has. Seven people, seven different voices: the
five of the world bible's cast (their voices unchanged from the bible), M.
Marchand, and the narrator, who has a voice no character uses so narration is
never mistaken for a line.

WP-103 T1 «l'accent anglais» — *how* a voice speaks, in the same place
----------------------------------------------------------------------
The owner's first test: «everywhere the horrible English accent». The stock
``tts-1`` voices read French with an anglophone accent and could not be told
otherwise, so each person carries **instructions**: native French of
France with a neutral Paris accent and *no English accent*, plus the persona's
age, warmth and register — and a **pace** per CEFR band (A1 posé, A2 naturel un
peu lent, B1 and above naturel), because the radio was «too fast».

Romy is a Québécoise and is the one voice whose instructions ask for an accent:
a light Montréal accent, natural and easy to understand. That is the accent she
would have, it is not an English one, and the world bible says she «gets the
language but not the codes». Everyone else speaks neutral Paris French; Marin
(Brittany), Lila (Marseille) and Gus (Créteil) are given a persona, not a
regional accent, because a beginner's ear should not be asked to decode two
things at once.

Only a model that reads instructions gets them: the backup. The live model
(ElevenLabs) has the accent and the character in the chosen voice itself, and is
told one thing in the text, to go slowly at A1.

A clip is therefore identified by its **speech spec** — model, instructions
version, pace and a digest of the voice and the instructions actually sent
(:attr:`SpeechSpec.cache_key`) — so a change to any of them means the old audio
is simply never asked for again. Bump :data:`SPEECH_INSTRUCTIONS_VERSION` whenever
the wording below changes on purpose; the digest also catches a change that
forgot to.
"""
from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass

from app.services.cast_aliases import ALIASES
from app.services.cast_roles import role_of

#: The id narration lines carry, in the episode manifest and in the cache.
NARRATOR_ID = "narrator"

#: The narrator's voice. No cast member speaks with it.
NARRATOR_VOICE = "sage"

#: The recurring cast, by full id. The world bible (``world_bible_paris_v2.json``)
#: lists the same voice under each cast member's ``voice``.
CAST_VOICES: dict[str, str] = {
    "romy_tremblay": "nova",
    "marin_leveque": "onyx",
    "lila_bonnet": "shimmer",
    "augustin_de_roncourt": "fable",
    "margaux_barman": "alloy",
    "landlord_marchand": "echo",
}

#: People of the story who are not in the world bible's cast but keep one voice too («Le jour»).
GUEST_VOICES: dict[str, str] = {"camille_marchand": "ash", "lucien_aubry": "cedar", "bastien_roux": "ballad"}

#: Short ids and nicknames a scene may use for the same person. Matching also
#: falls back to the id's first token, so ``marin`` and ``marin_leveque`` are
#: one voice.
CAST_ALIASES: dict[str, str] = {
    # #147: the registry's alias table (``cast_aliases``), narrowed to the people who have a
    # pinned voice, not a second list to keep in step.
    alias: cast_id
    for alias, cast_id in ALIASES.items()
    if cast_id in CAST_VOICES
}

#: The learner's own line in a script («toi»), when one is ever spoken.
LEARNER_VOICE = "coral"
LEARNER_IDS: frozenset[str] = frozenset({"toi", "learner", "you", "user"})

#: Where a generated (non-recurring) character's voice is hashed into. The
#: narrator's voice is never in it. A generated character may share a voice
#: with a cast member — that is why the listening surfaces show the speaker's
#: *name*: the voice is a cue, never the only carrier of who is talking.
CHARACTER_VOICES: tuple[str, ...] = ("alloy", "ash", "coral", "echo", "fable", "nova", "onyx", "shimmer")

#: The legacy name the episode radio exported: every pinned id → its voice.
PINNED_VOICES: dict[str, str] = {
    **CAST_VOICES,
    **{alias: CAST_VOICES[full] for alias, full in CAST_ALIASES.items()},
    **dict.fromkeys(LEARNER_IDS, LEARNER_VOICE),
}


def cast_id_for(character_id: str | None) -> str | None:
    """The recurring cast member's full id for any id or alias, or ``None``."""

    raw = str(character_id or "").strip().lower()
    if not raw:
        return None
    if raw in CAST_VOICES:
        return raw
    if raw in CAST_ALIASES:
        return CAST_ALIASES[raw]
    head = raw.split("_", 1)[0]
    return CAST_ALIASES.get(head) or (head if head in CAST_VOICES else None)


def voice_for_character(character_id: str | None) -> str:
    """The voice a speaker keeps, for the life of the cast.

    Deterministic in every branch: the narrator (or no speaker) gets the
    narrator's voice, the recurring cast their pinned voice, the learner theirs,
    and anyone else hashes into :data:`CHARACTER_VOICES` — so a generated
    character also keeps one voice across days.
    """

    raw = str(character_id or "").strip().lower()
    if not raw or raw == NARRATOR_ID:
        return NARRATOR_VOICE
    if raw in LEARNER_IDS:
        return LEARNER_VOICE
    cast = cast_id_for(raw)
    if cast is not None:
        return CAST_VOICES[cast]
    guest = ALIASES.get(raw, raw)
    if guest in GUEST_VOICES:
        return GUEST_VOICES[guest]
    digest = hashlib.sha256(raw.encode("utf-8")).digest()
    return CHARACTER_VOICES[digest[0] % len(CHARACTER_VOICES)]


# ---------------------------------------------------------------------------
# WP-103 T1 — how a voice speaks: model, instructions, pace
# ---------------------------------------------------------------------------

#: Bump when the instruction wording below (or the pace table) changes on
#: purpose: it is part of every clip's cache key, so the old audio is never
#: served again. (The key also carries a digest of the exact text sent, so a
#: change that forgot the bump still cannot serve stale audio.)
SPEECH_INSTRUCTIONS_VERSION = "2026-12-27.4"

#: What the characters speak with. Chosen on 27 December 2026 (owner) after a listening
#: sample: a word was heard wrong in 1 of 35 takes (the old model: 6 of 35), and a whole
#: line took 0.8 s.
LIVE_SPEECH_MODEL = "eleven_v4_turbo"

#: What speaks if the live model fails. Another provider on purpose, so that one outage,
#: one empty account or one missing key does not silence everybody. It reads
#: ``instructions``, is slower (2.4 s) and blurs a word more often.
FALLBACK_SPEECH_MODEL = "gpt-audio-1.5"

#: Models told in words how to speak. Prefix match, so a dated snapshot counts too.
_STEERABLE_PREFIXES = ("gpt-audio",)

#: ElevenLabs reads a cue in brackets as a direction and does not speak it. Measured on
#: ``eleven_v4_turbo``: «[slowly]» makes a line about 15 % longer; its ``speed`` setting
#: changed nothing.
_ELEVEN_PACE_CUE: dict[str, str | None] = {"a1": "[slowly]", "a2": None, "b1": None}

#: Whose voice (the names above) → the ElevenLabs voice id. The owner's choice of 27 December
#: 2026, after a second round: old people sound old, and everybody a little too much.
#: «Designed» voices were made for the person and live only in our account (ten places);
#: the others come from the voice library, with a year's notice or more and no extra charge.
#: A library voice's first call ever takes 5 to 10 s, while ElevenLabs loads it into the
#: account; after that about 0.8 s. So speak one line with a new voice before the app uses it.
ELEVEN_VOICES: dict[str, str] = {
    "nova": "o2GB94CVAB1IKvoIGiCC",  # Romy: designed, Montréal accent
    "onyx": "25BD09CxFqywKwFJziN6",  # Marin: designed, a bear
    "shimmer": "uOw88F5bjqRiVuZLhXEA",  # Lila: Victoria (the first one, Morgane, was breathy and hissed)
    "fable": "KOQTLR6SdbyD10bIjGnU",  # Gus: designed, a would-be aristocrat
    "alloy": "yAx91dNOYOuNNoNBew7P",  # Margaux: designed, smoky and dry
    "echo": "8PVuV6XmhKIq8kB1DRTf",  # M. Marchand: designed, old and gravelly
    "cedar": "gGeJQr0efDgzjaRAnTk5",  # Lucien: designed, a hoarse old charmer
    "ballad": "iTTldEy0so6E2eYwtbLC",  # Bastien Roux: designed, a warm smooth baritone (the owner's choice of 30 December 2026)
    "ash": "pTYaJgJD73ipTOIJkC6p",  # Camille: designed, neither a man's nor a woman's
    "sage": "tKaoyJLW05zqV0tIH9FD",  # Narrator: Gaëlle
    "coral": "tLK6fPv15M0oKv4V3ACR",  # The learner: Melanie (the first one, Yara, was recorded in a room that echoes)
}

#: Two of the voices come quieter than the others (measured on 6 and 12 lines: by 3 and 4 dB). So many steps of 1.5 dB louder; the provider has no setting for it.
ELEVEN_LOUDER: dict[str, int] = {ELEVEN_VOICES["shimmer"]: 2, ELEVEN_VOICES["coral"]: 3}
#: What every line is made with there. Part of the key under which the app's own words are kept (``spoken_words``).
ELEVEN_SETTINGS: dict[str, float] = {"stability": 0.4, "similarity_boost": 0.75}
ELEVEN_FORMAT = "mp3_44100_64"

#: How each person says everything at ElevenLabs. A cue that is too strong eats words (a
#: giggling Lila lost one in nine), so a new one is transcribed on a dozen lines first.
_ELEVEN_CUES: dict[str, str] = {
    "nova": "[amused, sceptical]",
    "onyx": "[warm, slow]",
    "shimmer": "[slowly]",  # lively enough by herself; at her own pace she swallows words
    "fable": "[arrogant, smug]",
    "alloy": "[ironic]",
    "echo": "[grumpy, deadpan]",
    "cedar": "[charmed, theatrical]",
    "ash": "[worried, precise]",
    "ballad": "[charming, smiling]",
}

#: The backup has no nova, onyx or fable; everybody else keeps their name there.
FALLBACK_VOICES: dict[str, str] = {"nova": "marin", "onyx": "cedar", "fable": "verse"}

#: The pace of each CEFR band's voice. A1 is «posé, articulé, sans traîner», A2 «naturel, un peu lent», B1 and above «naturel».
PACES: tuple[str, ...] = ("a1", "a2", "b1")

_PACE_TEXT: dict[str, str] = {
    "a1": (
        "Rythme : posé, articulé, sans traîner. Chaque mot est bien détaché, avec de brèves "
        "pauses entre les groupes de sens, nettement plus lentement qu'en conversation courante."
    ),
    "a2": "Rythme : naturel, un peu lent, avec une articulation nette.",
    "b1": "Rythme : naturel, celui d'une conversation courante.",
}

_ACCENT_PARIS = (
    "Accent : tu parles français de France, en locuteur natif, avec un accent parisien neutre, "
    "sans aucun accent anglais ni étranger. Voyelles nasales et « r » français, liaisons "
    "naturelles, rythme et intonation du français (jamais l'accentuation de l'anglais)."
)

#: Romy alone is asked for an accent, and it is hers: Montréal.
_ACCENT_QUEBEC = (
    "Accent : tu parles français en locutrice native de Montréal, avec un léger accent québécois, "
    "naturel et facile à comprendre, sans en faire trop. Jamais d'accent anglais : c'est du "
    "français, avec les voyelles et l'intonation du français."
)

#: The persona, by cast id (and ``narrator``): age, warmth, register. Each is a
#: short paragraph — the model reads it, it must not be read *out*.
_PERSONA: dict[str, tuple[str, str]] = {
    NARRATOR_ID: (
        _ACCENT_PARIS,
        "Personnage : la voix off du feuilleton, celle qui raconte. Une voix neutre, chaleureuse et "
        "claire, qui raconte sans jouer les personnages.",
    ),
    "romy_tremblay": (
        _ACCENT_QUEBEC,
        "Personnage : Romy, journaliste québécoise, 32 ans, installée à Paris. "
        "Sèche, précise, pince-sans-rire, jamais larmoyante ; la chaleur ne vient qu'une fois en confiance.",
    ),
    "marin_leveque": (
        _ACCENT_PARIS,
        "Personnage : Marin, 33 ans, employé aux objets trouvés, un grand gentil. Voix grave, douce et posée, "
        "un peu rêveuse ; sentimental, jamais pressé, il évite le conflit.",
    ),
    "lila_bonnet": (
        _ACCENT_PARIS,
        f"Personnage : Lila, 24 ans, {role_of('lila_bonnet')}. Voix claire, vive et lumineuse, "
        "taquine, généreuse ; juste une pointe de chaleur méridionale dans le rythme, sans accent marqué.",
    ),
    "augustin_de_roncourt": (
        _ACCENT_PARIS,
        "Personnage : Augustin, dit « Gus », 37 ans, dandy en costume impeccable qui se raconte comme "
        "une légende. Voix théâtrale, soignée, un brin emphatique et comique, diction parfaite ; "
        "toujours drôle, jamais caricatural.",
    ),
    "margaux_barman": (
        _ACCENT_PARIS,
        "Personnage : Margaux, la patronne du bar Le Mistral, 58 ans, qui a tout vu passer à son comptoir. "
        "Voix basse, sèche, économe ; peu de mots, ironie tranquille, aucun effet.",
    ),
    "landlord_marchand": (
        _ACCENT_PARIS,
        "Personnage : M. Marchand, propriétaire, 74 ans, parisien de la vieille école. Voix un peu rauque, "
        "diction soignée et formelle ; poli mais sec, il vouvoie et ne s'excuse pas.",
    ),
    "camille_marchand": (
        _ACCENT_PARIS,
        "Personnage : Camille, trente ans, urbaniste. Voix posée, précise, un peu fatiguée ; "
        "sèche mais jamais méprisante. Vouvoie toujours.",
    ),
    "lucien_aubry": (
        _ACCENT_PARIS,
        "Personnage : Lucien, quatre-vingts ans, peintre. Voix d'homme âgé, grave, un peu voilée, chaude et "
        "charmeuse ; il prend son temps, il savoure ses mots, avec un sourire. Galant, jamais larmoyant. Vouvoie toujours.",
    ),
    "bastien_roux": (
        _ACCENT_PARIS,
        "Personnage : Bastien Roux, 38 ans, il achète des maisons pour Solvel. Voix de baryton, chaude et lisse, posée ; "
        "charmant, toujours un sourire de trop, sincèrement aimable, jamais pressant. Vouvoie toujours.",
    ),
}

#: Anyone else — a generated character, the learner's own line — speaks plain,
#: native, neutral French.
_PERSONA_DEFAULT = (
    _ACCENT_PARIS,
    "Personnage : une personne ordinaire de la vie parisienne, adulte, naturelle et claire.",
)

#: A ``voice:{name}`` id (a planned listening clip only knows its voice) names
#: the cast member who owns that voice.
_CAST_OF_VOICE: dict[str, str] = {
    **{voice: person for person, voice in CAST_VOICES.items()},
    NARRATOR_VOICE: NARRATOR_ID,
}


def _persona_key(character_id: str | None) -> str | None:
    raw = str(character_id or "").strip().lower()
    if not raw or raw == NARRATOR_ID:
        return NARRATOR_ID
    if raw.startswith("voice:"):
        return _CAST_OF_VOICE.get(raw.split(":", 1)[1])
    guest = ALIASES.get(raw, raw)
    return guest if guest in GUEST_VOICES else cast_id_for(raw)


def pace_for_band(band: str | None) -> str:
    """``"A1.2"`` → ``a1``, ``"a2"`` → ``a2``, B1 and above → ``b1``.

    An unreadable band is A1: the slowest voice is the safe error for a learner
    whose level is unknown.
    """

    match = re.match(r"^\s*([ABC][12])", str(band or "").upper())
    if match is None:
        return "a1"
    return {"A1": "a1", "A2": "a2"}.get(match.group(1), "b1")


def is_steerable_model(model: str | None) -> bool:
    """Does this speech model take ``instructions``?"""

    return str(model or "").strip().lower().startswith(_STEERABLE_PREFIXES)


def speech_provider_for(model: str | None) -> str:
    """Who serves this speech model: ``elevenlabs`` or ``openai``."""

    return "elevenlabs" if str(model or "").strip().lower().startswith("eleven") else "openai"


def provider_voice(voice: str | None, model: str | None) -> str:
    """The provider's own voice for one of our voice names. An unknown name is the
    narrator's: a wrong name must never be the reason for silence."""

    name = str(voice or "").strip().lower()
    if name not in ELEVEN_VOICES:
        name = NARRATOR_VOICE
    if speech_provider_for(model) == "elevenlabs":
        return ELEVEN_VOICES[name]
    return FALLBACK_VOICES.get(name, name)


def speech_instructions(character_id: str | None, band: str | None) -> str:
    """The full instruction text for one person at one band's pace."""

    accent, persona = _PERSONA.get(_persona_key(character_id) or "", _PERSONA_DEFAULT)
    return "\n".join((accent, persona, _PACE_TEXT[pace_for_band(band)]))


@dataclass(frozen=True, slots=True)
class SpeechSpec:
    """Everything that decides how one line sounds, and so what its clip is.

    ``instructions`` is the full text for a model that reads one, the cues for pace and
    person (or ``None``) for ElevenLabs. ``voice`` is the provider's own voice.
    """

    model: str
    pace: str
    instructions: str | None
    voice: str

    @property
    def cache_key(self) -> str:
        """``model|instructions-version|pace|digest`` — short enough for the
        60-character ``model`` column it is stored in.

        The digest covers the instruction text and the provider's voice, so two
        people never share a clip, and a new wording or a new voice for somebody
        never serves the old one.
        """

        digest = hashlib.sha256(
            f"{self.instructions or ''}|{self.voice}".encode()
        ).hexdigest()[:6]
        return f"{self.model}|{SPEECH_INSTRUCTIONS_VERSION}|{self.pace}|{digest}"


def speech_spec(character_id: str | None, band: str | None, *, model: str) -> SpeechSpec:
    """How this person speaks at this band on this model."""

    pace = pace_for_band(band)
    raw = str(character_id or "").strip().lower()
    # A planned listening clip only knows its voice.
    voice = raw.split(":", 1)[1] if raw.startswith("voice:") else voice_for_character(raw)
    if is_steerable_model(model):
        instructions: str | None = speech_instructions(character_id, band)
    elif speech_provider_for(model) == "elevenlabs":
        instructions = " ".join(dict.fromkeys(filter(None, (_ELEVEN_PACE_CUE[pace], _ELEVEN_CUES.get(voice))))) or None
    else:
        instructions = None
    return SpeechSpec(model=str(model), pace=pace, instructions=instructions, voice=provider_voice(voice, model))


def parse_cache_key(key: str | None) -> tuple[str, str, str, str] | None:
    """``(model, version, pace, digest)`` of a :attr:`SpeechSpec.cache_key`, or
    ``None`` for anything else — in particular a legacy clip stored under a
    bare model name, which is therefore never current."""

    parts = str(key or "").split("|")
    if len(parts) != 4 or not all(parts):
        return None
    return parts[0], parts[1], parts[2], parts[3]


def cache_key_is_current(key: str | None, *, models: tuple[str, ...]) -> bool:
    """Was this clip made at today's instructions version by one of ``models``?"""

    parsed = parse_cache_key(key)
    return parsed is not None and parsed[0] in models and parsed[1] == SPEECH_INSTRUCTIONS_VERSION


def model_of_cache_key(key: str | None) -> str:
    """The speech model a cache key (or a legacy bare model name) names."""

    return str(key or "").split("|", 1)[0]


# ---------------------------------------------------------------------------
# A spoken line's identity: who says it, and exactly what
# ---------------------------------------------------------------------------

#: The authenticated route a clip is fetched from (``GET``), as a public
#: ``RecallPrompt.audio_url`` carries it.
LINE_AUDIO_PATH_PREFIX = "/api/v1/daily-journeys/line-audio/"

#: Bumped only if the digest's inputs ever change; old clips are then simply
#: never asked for again.
LINE_AUDIO_KEY_VERSION = "line-audio-v1"

_QUOTE_FOLD = {
    "\u2018": "'", "\u2019": "'", "\u201b": "'", "\u2032": "'", "\u00b4": "'",
    "\u201c": '"', "\u201d": '"', "\u201e": '"',
    "\u00a0": " ", "\u202f": " ", "\u2009": " ",
}


def normalize_line_text(text: str | None) -> str:
    """The form a line is cached and matched under: smart quotes and exotic
    spaces folded, whitespace collapsed. Case and accents are kept — they are
    what is spoken."""

    value = str(text or "")
    for source, replacement in _QUOTE_FOLD.items():
        value = value.replace(source, replacement)
    return " ".join(value.split())


def clip_id_for(voice: str, text: str | None) -> str:
    """``"{voice}-{digest}"`` — one line in one voice, the same id every day.

    The voice leads so the ``GET`` route can speak a planned listening item on
    its first request knowing only the id and the step's own private text; the
    digest covers both, so an id can never be pointed at other words.
    """

    clean_voice = str(voice or NARRATOR_VOICE).strip().lower() or NARRATOR_VOICE
    digest = hashlib.sha256(
        f"{LINE_AUDIO_KEY_VERSION}|{clean_voice}|{normalize_line_text(text)}".encode()
    ).hexdigest()[:32]
    return f"{clean_voice}-{digest}"


def voice_of_clip_id(clip_id: str | None) -> str | None:
    """The voice a clip id names, or ``None`` for a malformed id."""

    voice, sep, digest = str(clip_id or "").partition("-")
    if not sep or not voice or len(digest) != 32:
        return None
    if not voice.isalpha() or any(char not in "0123456789abcdef" for char in digest):
        return None
    return voice


def line_audio_url(voice: str, text: str | None) -> str:
    """The public path of one line's clip."""

    return LINE_AUDIO_PATH_PREFIX + clip_id_for(voice, text)


__all__ = [
    "ELEVEN_FORMAT",
    "ELEVEN_LOUDER",
    "ELEVEN_SETTINGS",
    "ELEVEN_VOICES",
    "FALLBACK_SPEECH_MODEL",
    "FALLBACK_VOICES",
    "LIVE_SPEECH_MODEL",
    "PACES",
    "SPEECH_INSTRUCTIONS_VERSION",
    "SpeechSpec",
    "cache_key_is_current",
    "is_steerable_model",
    "model_of_cache_key",
    "pace_for_band",
    "parse_cache_key",
    "provider_voice",
    "speech_instructions",
    "speech_provider_for",
    "speech_spec",
    "LINE_AUDIO_KEY_VERSION",
    "LINE_AUDIO_PATH_PREFIX",
    "clip_id_for",
    "line_audio_url",
    "normalize_line_text",
    "voice_of_clip_id",
    "CAST_ALIASES",
    "CAST_VOICES",
    "CHARACTER_VOICES",
    "LEARNER_IDS",
    "LEARNER_VOICE",
    "NARRATOR_ID",
    "NARRATOR_VOICE",
    "PINNED_VOICES",
    "cast_id_for",
    "voice_for_character",
]
