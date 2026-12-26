"""The encounter: Romy, the learner, one dossier, one week (WP-119 §5, phases 1–2).

The turn loop between the editorial dossier (what is true), the session plan (this
learner) and the conversation state (what happened). Everything a learner sees is a
**projection of the append-only state** (:func:`thread_items`), so resuming is a
replay and nothing but the next turn is ever generated. The wire is
``docs/implementation/atelier-v2/WP-119-WIRE.md``.

Generation goes through one :class:`RevueProvider` protocol:

* :class:`OpenAIRevueProvider` — the app's ``LLMService`` (OpenAI first, then the
  configured fallback provider), one structured JSON call per task;
* :class:`FakeRevueProvider` — deterministic, dossier-derived French. The tests and the
  walk harness use it, and the service uses it as its *authored* fallback for
  vocabulary, the headline exercise, the reader question and the close when the
  model is down (WP-119-DESIGN §3.7 ``#model-down``). Romy's conversational reply never
  falls back to the fake: it falls back to the authored line :data:`FALLBACK_LINE`.

What the service enforces on every reply, whatever the provider says: cited claims
exist in the dossier (unknown ids are dropped); the reply is at most
``support.reading_target_words / 2`` words (one regeneration, then cut at a sentence
end); no relative date (:data:`app.services.revue.checks.RELATIVE_DATE_PHRASES`); the
season's Knowledge check for the learner's current position
(:func:`app.services.revue.checks.check_knowledge`) — one regeneration, then the
authored line.

**Grading** (phase 2, :mod:`app.services.revue.grading`): a Papier rubric
(``revue-rubric-v1``) from the claims shown and the plan's vocabulary, scored by the
critic model through the provider's LLM plumbing (deterministic under the fake); per
target word ``correct | incorrect | unscored`` with the can-do it belongs to, through
the Credit check. ``journey_conversation``'s scorer grades a scenario objective and
needs a planned journey, so it is not reused (see the grading module).

**Guests** (phase 2, §7): one guest per Papier, with a reason to care, enters during
``pursue`` (the angle's ``guest_fit``, else a turn that touches their topic words),
speaks its reason, may follow up, disagree and change position (``guest_position``).
Every guest line passes the Knowledge check (one regeneration, then the authored line
of ``evergreen/guests/guest_lines.json``); the knowledge context
(:mod:`app.services.revue.knowledge`) travels with every Romy and guest call; at the
close each cast member on stage writes one ``NPCMemory`` row.
"""

from __future__ import annotations

import hashlib
import json
import re
import threading
import time
import unicodedata
import uuid
from collections.abc import Sequence
from concurrent.futures import Future, ThreadPoolExecutor
from concurrent.futures import TimeoutError as FutureTimeout
from dataclasses import dataclass, field
from datetime import UTC, date, datetime
from typing import Any, Protocol
from zoneinfo import ZoneInfo

from loguru import logger
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, object_session

from app.db.models.revue_session import RevueSession
from app.schemas.revue import (
    RvAngle,
    RvAngleRef,
    RvBudget,
    RvCaptionOffer,
    RvCaptionOption,
    RvCaptionResult,
    RvClaim,
    RvClaimsItem,
    RvClosedWord,
    RvClosing,
    RvComptoirResult,
    RvDispatch,
    RvDossierView,
    RvEvidence,
    RvFiled,
    RvGloss,
    RvGuestItem,
    RvHeadlineChoiceOffer,
    RvHeadlineEvidence,
    RvHeadlineOption,
    RvHeadlinePickResult,
    RvHeadlineWriteOffer,
    RvHeadlineWriteResult,
    RvKept,
    RvLineItem,
    RvMade,
    RvMadeItem,
    RvMakeOffer,
    RvMatchResult,
    RvMineItem,
    RvNarrationItem,
    RvOffer,
    RvPlanView,
    RvQuestionDraft,
    RvQuestionProposeResult,
    RvQuestionSendResult,
    RvQuickReply,
    RvReaderQuestionOffer,
    RvResume,
    RvRoom,
    RvSessionView,
    RvShiftItem,
    RvShortReportOffer,
    RvShortReportResult,
    RvSource,
    RvStage,
    RvStageMember,
    RvStoryCard,
    RvSummaryItem,
    RvSupport,
    RvTurnResult,
    RvUncertaintyItem,
    RvWeek,
    RvWordEvidence,
)
from app.schemas.revue_vignette import VignetteView
from app.services.chrome_language import user_mother_tongue
from app.services.revue import grading, knowledge, policy, voice
from app.services.revue.checks import (
    RELATIVE_DATE_PHRASES,
    _content_words,
    check_distinguishable,
    check_knowledge,
    failures,
    visual_word_claim,
)
from app.services.revue.dossier import (
    ASSIGNMENT_FIELDS,
    Claim,
    EditorialDossier,
    fold,
    parse_week,
    week_bounds,
)
from app.services.revue.evergreen import evergreens_for_week, load_evergreens
from app.services.revue.session import (
    ROMY_ID,
    LearnerContext,
    SessionPlan,
    Support,
    VocabItem,
    next_support_level,
    plan_for,
    vocabulary_form,
)
from app.services.revue.state import ConversationState, StateEvent

# ---------------------------------------------------------------------------
# Constants: Romy's authored lines, the budget, the grader
# ---------------------------------------------------------------------------

PARIS = ZoneInfo("Europe/Paris")
#: The authored line when the Knowledge check refuses a reply twice or the model is down.
FALLBACK_LINE = "Je ne sais pas encore. On regarde ce que disent les sources ?"
#: A free request matched nothing this week (§5.1).
NOTHING_ELSE_LINE = "Je n'ai que ça cette semaine, désolée. « {title} », ça te dit ?"
#: At 80 % of the budget Romy steers to ``make`` (§5.3).
STEER_LINE = "Il me reste peu de place dans la colonne : on fait le titre, ou la question pour les lecteurs ?"
#: At 100 % she closes with what exists (WP-119-DESIGN §3.8 ``#final``).
FINAL_LINE = "La colonne est pleine ! On boucle avec ce qu'on a : le titre, ou la question pour les lecteurs ?"
#: A turn after the column is full: no model call, the question is kept.
KEPT_LINE = "Bonne question. Je la garde pour la semaine prochaine : on boucle avec ce qu'on a ?"
#: The first words after "simplify on breakdown" (WP-119-DESIGN §3.3 ``#simplify``).
SIMPLIFY_LEAD = "Pardon, je vais trop vite."
COLOPHON = "La suite la semaine prochaine."
#: §12.2: a daily Papier (its period is a day, ``REVUE_CADENCE=daily``) comes back tomorrow.
COLOPHON_DAILY = "La suite demain."

GRADER_ID = grading.RUBRIC_ID
CAPABILITY_ID = grading.CONVERSATION_CAPABILITY
ROOM_LINES = 7
BOUCLAGE_RATIO = 0.8
#: The provider's only memory of the conversation (§5, the brief): the last six items.
HISTORY_ITEMS = 6
#: The make kinds the encounter builds, in the order the wire lists them. ``reader_question``
#: is offered at every band and ``headline_choice`` at A1–A2 (2026-10-23: B1+ write their
#: headline, no pick); the others when the plan has them (``session.MAKE_OPTIONS_UPPER``: B1+;
#: ``caption``, WP-119 §8.4: when the story's own picture is on the stage). ``tell_margaux`` is
#: planned, not built.
MAKE_KINDS: tuple[str, ...] = ("headline_choice", "headline_write", "reader_question", "short_report", "caption")
ALWAYS_MAKE: frozenset[str] = frozenset({"headline_choice", "reader_question"})
#: The make kinds offered only at A1–A2.
LOWER_ONLY_MAKE: frozenset[str] = frozenset({"headline_choice"})
SHORT_REPORT_SECONDS = 30

#: Romy's ``make_intro`` line (the first GET of the make options), by the recommended kind.
MAKE_INTRO_LINES: dict[str, str] = {
    "headline_choice": "Il me faut un titre. Lequel colle aux faits ?",
    "headline_write": "Il me faut un titre. Tu l'écris ? Court, et vrai.",
    "reader_question": "Ta question, on l'envoie à la rédaction. On la formule ensemble ?",
    "short_report": "Tu me fais un petit reportage ? Trente secondes, pas plus.",
    "caption": "Il me faut une légende sous l'image. Qu'est-ce qu'on y voit ?",
}
#: Romy's ``make_done`` line once something is filed (``*_wrong``: a pick the claims contradict;
#: ``headline_write_refused``: a written headline a shown claim contradicts — nothing filed).
MAKE_DONE_LINES: dict[str, str] = {
    "headline_choice": "C'est noté. Ce titre-là tient debout.",
    "headline_choice_wrong": "Celui-là, les sources le contredisent. On garde l'autre.",
    "headline_write": "Je le prends. C'est ton titre.",
    "headline_write_refused": "Attention : les sources disent autre chose. Tu réessaies ?",
    "reader_question": "Partie pour la rédaction.",
    "short_report": "C'est enregistré. Je le mets dans mon papier.",
    "caption": "C'est ta légende. Elle part sous l'image.",
    "caption_picked": "C'est noté. Celle-là dit ce qu'on voit.",
    "caption_wrong": "Celle-là, l'image la contredit. On garde l'autre.",
    "caption_refused": "Attention : l'image ou les sources disent autre chose. Tu réessaies ?",
    "caption_short": "Un peu court pour une légende. Qu'est-ce qu'on voit ? Encore quelques mots.",
}

#: Phase 2 (§7): one guest per Papier, and at most this many lines after their entrance.
MAX_GUESTS = 1
GUEST_LINES_AFTER_ENTRY = 3
GUEST_MAX_WORDS = 25
#: The pilot-ledger event the cost report's ``revue`` line sums (``cost_usd`` per session).
REVUE_COST_EVENT_TYPE = "revue_session"
#: How many claims Romy puts on the table in the ``facts`` beat.
FACTS_ON_ENTRY = 2
#: §10e.3: at most this many new claims in one reply (one regeneration, then the first two).
MAX_NEW_CLAIMS = 2
#: §10e.3: symbols (→ ≈ ~ > / ×) are refused at these bands.
LOWER_BANDS = frozenset({"A1", "A2"})
#: WP-119 §8.4: Romy points at the story's picture (the builder's ``look_fr``, else its words).
LOOK_LEAD = "Regarde :"
#: §10e.4: a guest changes their mind only after a learner statement this long (not a question).
GUEST_STATEMENT_WORDS = 4
#: §10e.8: how long a turn waits for the critic once the reply is assembled; after that the
#: evidence lands on the next turn (WIRE §2), and the next turn waits at most this long for it.
CRITIC_WAIT_SECONDS = 2.0
LATE_EVIDENCE_WAIT_SECONDS = 20.0

_MONTHS = ("janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc.")

_MONTHS_LONG = ("janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre",
                "novembre", "décembre")

#: Romy's first line, by the angle's purpose. 2026-10-18 (owner: «it's not clear what it's
#: about»): she no longer reads the angle out (an instruction to a writer, in quotes); the
#: lead above her tells the story, and she asks for help like a colleague.
PURPOSE_LINES: dict[str, str] = {
    "understand_change": "Je dois raconter ça à mes lecteurs de Montréal. Tu m'aides ?",
    "explain_disagreement": "Tout le monde n'est pas d'accord là-dessus. Tu m'aides à l'expliquer à mes lecteurs ?",
    "choose_angle": "Je ne sais pas encore comment raconter cette histoire. Tu m'aides à choisir ?",
    "prepare_dispatch": "Je dois écrire trois lignes là-dessus pour mes lecteurs. Tu m'aides ?",
}
PURPOSE_TRANSLATIONS: dict[str, dict[str, str]] = {
    "understand_change": {"en": "I have to tell my readers in Montreal about this. Will you help me?",
                          "de": "Ich muss das meinen Lesern in Montreal erzählen. Hilfst du mir?"},
    "explain_disagreement": {"en": "Not everyone agrees on this. Will you help me explain it to my readers?",
                             "de": "Nicht alle sind sich da einig. Hilfst du mir, es meinen Lesern zu erklären?"},
    "choose_angle": {"en": "I don't know yet how to tell this story. Will you help me choose?",
                     "de": "Ich weiß noch nicht, wie ich diese Geschichte erzählen soll. Hilfst du mir bei der Wahl?"},
    "prepare_dispatch": {"en": "I have to write three lines about this for my readers. Will you help me?",
                         "de": "Ich muss für meine Leser drei Zeilen darüber schreiben. Hilfst du mir?"},
}
#: When the learner is lost Romy starts the story again (2026-10-18), in its simpler lead.
LOST_LEAD = "Je reprends depuis le début."
LOST_LEAD_TRANSLATIONS = {"en": "Let me start again from the beginning.", "de": "Ich fange noch mal von vorne an."}
MORE_LEAD = "Il y a autre chose."

CLOSE_LINES: dict[str, str] = {
    "reader_question": "J'ai mis ta question dans ma liste pour la rédaction. Je la garde.",
    "headline_choice": "Je garde le titre que tu as choisi. Il part avec mon papier.",
    "headline_write": "Je garde ton titre, tel que tu l'as écrit. Il part avec mon papier.",
    "short_report": "Ton reportage part avec mon papier. On entend ta voix dedans.",
    "caption": "Ta légende part sous l'image, avec mon papier.",
    "caption_picked": "La légende que tu as choisie part sous l'image, avec mon papier.",
    "none": "Les sources ne m'ont pas tout dit, mais on a de quoi écrire trois lignes.",
}

QR_AGREE = RvQuickReply(label="D'accord, je t'aide.", send_fr="D'accord, je t'aide.")
QR_MORE = RvQuickReply(label="Plus", send_fr="Dis-m'en plus.")
QR_FORMULATE = RvQuickReply(label="On formule la question", send_fr="On formule la question ensemble ?")
QR_UNDERSTOOD = RvQuickReply(label="Ah, d'accord", send_fr="Ah, d'accord.")
QR_SIMPLER = RvQuickReply(label="Encore plus simple", send_fr="Encore plus simple, s'il te plaît.")
#: Quick replies that steer the conversation; never a reader question, never a breakdown signal.
_META_LINES = {QR_FORMULATE.send_fr, QR_AGREE.send_fr, QR_MORE.send_fr, QR_UNDERSTOOD.send_fr}
#: Every quick reply: a chip sent is not a line the learner wrote (2026-10-23).
_CHIP_LINES = frozenset(q.send_fr for q in (QR_AGREE, QR_MORE, QR_FORMULATE, QR_UNDERSTOOD, QR_SIMPLER))

#: «Papier · le choix»: how deep in the ranking the front page looks for different rubrics.
CHOICE_POOL = 8

#: Interest words (``users.interests``, comma-separated, any of en/fr/de) → topics.
INTEREST_TOPICS: dict[str, tuple[str, ...]] = {
    "food": ("food", "cooking", "cuisine", "gastronomie", "kochen", "essen", "vin", "wine", "wein", "restaurant"),
    "culture": ("culture", "kultur", "music", "musique", "musik", "art", "kunst", "cinema", "film", "books", "livres", "history", "histoire"),
    "city": ("city", "ville", "stadt", "shopping", "mode", "fashion", "travel", "voyage", "reisen"),
    "sport": ("sport", "sports", "cyclisme", "cycling", "football", "fussball", "velo"),
    "nature": ("nature", "natur", "environment", "environnement", "climat", "climate", "umwelt", "hiking"),
    "work": ("work", "travail", "arbeit", "business", "economy", "economie", "tech", "career"),
    "politics": ("politics", "politique", "politik", "news", "actualite"),
}

_INCOMPREHENSION = (
    "je ne comprends pas",
    "je comprends pas",
    "j'ai pas compris",
    "je n'ai pas compris",
    "pas compris",
    "comprends rien",
    "plus simple",
    "plus lentement",
    "i don't understand",
    "i do not understand",
    "dont understand",
    "ich verstehe nicht",
    "verstehe nicht",
    "verstehe ich nicht",
)
_BARE_CONFUSION = {"", "?", "??", "???", "quoi", "pardon", "hein", "what", "huh", "wie bitte", "comment"}
_QUESTION_STARTS = ("est-ce que", "est ce que", "pourquoi", "comment", "combien", "qui ", "qu'est-ce", "ou ", "quand", "quel", "quelle")

#: Words that match everything in a dossier (the uncertainties all say "les sources ne disent pas").
_GENERIC = {"source", "disent", "dire", "sait", "savoir", "encore", "romy"}
_STOP = {
    *"""alors apres aussi autre autres avant avec avoir avait avaient bien cela celle celles celui ceci
    ceux cette chez comme comment dans depuis donc dont elle elles encore entre etait etaient etant etre
    fait faire font leur leurs mais meme memes moins notre nous peut peuvent plus pour pourquoi quand quel
    quelle quelles quels sans selon sera seront sont sous suis tous tout toute toutes tres vers votre vous
    ainsi aucun aucune lors puis sinon tant tandis voici voila parce est-ce estce combien quoi what that this
    with from have about there their they does sont avez avons aller allez veux voulez savez""".split(),
}
_WORD = re.compile(r"[^\W\d_]+(?:[-'][^\W\d_]+)*", re.UNICODE)
_SENTENCE = re.compile(r"[^.!?…]+[.!?…]*\s*")
_RELATIVE = re.compile(r"(?<![\w-])(" + "|".join(re.escape(p) for p in RELATIVE_DATE_PHRASES) + r")(?![\w-])")
_ARTICLES = ("le", "la", "les", "un", "une", "des", "du")


# ---------------------------------------------------------------------------
# Text helpers
# ---------------------------------------------------------------------------


def _fold_char(char: str) -> str:
    folded = "".join(c for c in unicodedata.normalize("NFKD", char) if not unicodedata.combining(c))
    folded = folded.replace("’", "'").replace("‘", "'").lower()
    return folded[:1] or char


def fold_keep_length(text: str | None) -> str:
    """Lower-case, accent-free, quote-folded — one character per character, so indices map back."""

    return "".join(_fold_char(char) for char in str(text or ""))


def content_words(text: str | None) -> set[str]:
    """Accent-free content words (≥ 4 letters, not a function word, final plural s/x dropped)."""

    words: set[str] = set()
    for token in _WORD.findall(fold_keep_length(text)):
        for part in re.split(r"['-]", token):
            if len(part) < 4 or part in _STOP or part in _GENERIC:
                continue
            words.add(part[:-1] if len(part) > 4 and part[-1] in "sx" else part)
    return words


def word_count(text: str | None) -> int:
    return len(_WORD.findall(str(text or "")))


def _sentences(text: str) -> list[str]:
    return [chunk.strip() for chunk in _SENTENCE.findall(text or "") if chunk.strip()]


def truncate_to_words(text: str, limit: int) -> str:
    """Whole sentences up to ``limit`` words; the first sentence is kept, cut at ``limit`` words if alone."""

    kept: list[str] = []
    total = 0
    for sentence in _sentences(text):
        count = word_count(sentence)
        if kept and total + count > limit:
            break
        kept.append(sentence)
        total += count
    if not kept:
        return ""
    if total > limit:  # one long first sentence
        words = kept[0].split()
        return " ".join(words[: max(1, limit)]).rstrip(",;:") + "…"
    return " ".join(kept)


def relative_dates(text: str | None) -> list[str]:
    """The :data:`RELATIVE_DATE_PHRASES` in ``text`` (quote-folded, case-insensitive, accents kept)."""

    return [match.group(1) for match in _RELATIVE.finditer(fold(text).casefold())]


def drop_relative_sentences(text: str) -> str:
    return " ".join(sentence for sentence in _sentences(text) if not relative_dates(sentence))


def is_incomprehension(text: str) -> bool:
    folded = fold_keep_length(text).strip()
    bare = folded.strip(" ?!.…")
    return bare in _BARE_CONFUSION or any(phrase in folded for phrase in _INCOMPREHENSION)


_MORE = {"dis-m'en plus", "dis m'en plus", "plus", "encore", "et apres", "et alors", "la suite", "continue",
         "tell me more", "more", "mehr", "erzahl mehr"}


def wants_more(text: str) -> bool:
    """«Plus» («Dis-m'en plus.») and its kin: the learner asks for the next fact."""

    return fold_keep_length(text).strip(" ?!.…") in _MORE


def told_in(claim_fr: str, lead_fr: str) -> bool:
    """A claim the lead already tells (most of its content words are in it): «Plus» wants
    one the learner has not read yet."""

    words = _content_words(claim_fr)
    return bool(words) and len(words & _content_words(lead_fr)) >= 0.6 * len(words)


def is_question(text: str) -> bool:
    stripped = (text or "").strip()
    if stripped in _META_LINES or is_incomprehension(stripped):
        return False
    folded = fold_keep_length(stripped)
    return stripped.endswith("?") or folded.startswith(_QUESTION_STARTS)


def contribution_spans(learner_text: str | None, target: str) -> list[tuple[int, int]]:
    """Spans of ``target`` holding the learner's own content words (accent-insensitive), merged."""

    if not learner_text or not target:
        return []
    wanted = {fold_keep_length(word) for word in _WORD.findall(learner_text)}
    folded = fold_keep_length(target)
    spans: list[tuple[int, int]] = []
    for match in _WORD.finditer(folded):
        if match.group(0) in wanted:
            spans.append((match.start(), match.end()))
    # Neighbouring words of the learner's join into one span (only spaces between them).
    merged: list[tuple[int, int]] = []
    for start, end in spans:
        if merged and not folded[merged[-1][1]:start].strip():
            merged[-1] = (merged[-1][0], end)
        else:
            merged.append((start, end))
    return merged


def _stem_key(phrase: str) -> str:
    bare = fold_keep_length(_without_article(phrase))
    return bare[:-1] if len(bare) > 4 and bare[-1] in "sx" else bare


def _contains_word(text: str, phrase: str) -> bool:
    bare = _without_article(phrase)
    if not bare:
        return False
    return re.search(r"(?<!\w)" + re.escape(fold_keep_length(bare)), fold_keep_length(text)) is not None


def _without_article(phrase: str) -> str:
    value = (phrase or "").strip()
    lowered = value.lower()
    if lowered.startswith(("l'", "l’")):
        return value[2:]
    head, _, rest = value.partition(" ")
    return rest if head.lower() in _ARTICLES and rest else value


def _lower_first(text: str) -> str:
    head = text.split(" ", 1)[0]
    if head in {"Le", "La", "Les", "Un", "Une", "Des"} or text.startswith(("L'", "L’")):
        return text[:1].lower() + text[1:]
    return text


def _french_day(day: date) -> str:
    return f"{'1er' if day.day == 1 else day.day} {_MONTHS[day.month - 1]}"


def _french_long_day(day: date) -> str:
    return f"{'1er' if day.day == 1 else day.day} {_MONTHS_LONG[day.month - 1]}"


def dateline(dossier: EditorialDossier, place: Any) -> str:
    """The opening narration, as a newspaper prints it: «Montréal, le 14 octobre.» — the day
    of the latest source; the place alone for an evergreen or a story that runs for months."""

    name = place.name_fr.rstrip(". ")
    scope = dossier.time_scope
    if dossier.evergreen or not dossier.sources or (scope.end - scope.start).days > 60:
        return f"{name}."
    latest = max(source.published_at for source in dossier.sources)
    return f"{name}, le {_french_long_day(latest)}."


# ---------------------------------------------------------------------------
# Weeks and dossiers
# ---------------------------------------------------------------------------


def current_week(now: datetime | None = None) -> str:
    local = (now or datetime.now(UTC)).astimezone(PARIS)
    year, number, _ = local.isocalendar()
    return f"{year}-W{number:02d}"


def current_period(now: datetime | None = None) -> str:
    """WP-119 phase 3 (§12.2): the ISO week under ``REVUE_CADENCE=weekly``, the ISO date under ``daily``."""

    from app.services.revue.weekly import period_for

    return period_for(now or datetime.now(UTC))


def _week_of(period: str) -> str:
    from app.services.revue.weekly import week_of_period

    return week_of_period(period)


def colophon_for(period: str) -> str:
    """The close's last line: «La suite demain.» for a daily Papier, the weekly line otherwise."""

    from app.services.revue.weekly import is_daily_period

    try:
        return COLOPHON_DAILY if is_daily_period(period) else COLOPHON
    except ValueError:
        return COLOPHON


def week_view(week: str) -> RvWeek:
    # WP-119 phase 3: ``week`` is the Papier's period — an ISO week, or an ISO date when daily.
    from app.services.revue.weekly import is_daily_period, week_of_period

    if is_daily_period(week):
        _, number = parse_week(week_of_period(week))
        return RvWeek(iso=week, label=f"Semaine {number}", range=f"le {_french_day(date.fromisoformat(week))}")
    _, number = parse_week(week)
    monday, sunday = week_bounds(week)
    if monday.month == sunday.month:
        span = f"du {'1er' if monday.day == 1 else monday.day} au {_french_day(sunday)}"
    else:
        span = f"du {_french_day(monday)} au {_french_day(sunday)}"
    return RvWeek(iso=week, label=f"Semaine {number}", range=span)


def available_dossiers(week: str, db: Session | None = None) -> list[EditorialDossier]:
    """The period's kiosk: ``weekly.available_for_week`` (the intake's ``revue_dossiers`` rows
    first when ``db`` is given, WP-119 phase 3), the last seven days' when ``week`` is a day
    (``REVUE_CADENCE=daily``, §12.2), else the evergreens."""

    try:
        from app.services.revue import weekly  # sibling module, being written in parallel

        if weekly.is_daily_period(week):
            dossiers = list(weekly.kiosk_for_day(week, db=db))
            if dossiers:
                return dossiers
            week = weekly.week_of_period(week)
        provider = getattr(weekly, "available_for_week", None)
        if callable(provider):
            dossiers = list(provider(week, db=db) if db is not None else provider(week))
            if dossiers:
                return dossiers
    except Exception as exc:  # noqa: BLE001 - the week must still have evergreens
        logger.bind(week=week).warning("revue: weekly dossiers unavailable ({}); evergreens only", exc)
    return evergreens_for_week(week)


def _kiosk(week: str, db: Session | None) -> list[EditorialDossier]:
    """``available_dossiers`` with the session when it takes one (tests replace it with a
    one-argument stand-in)."""

    import inspect

    try:
        takes_db = len(inspect.signature(available_dossiers).parameters) > 1
    except (TypeError, ValueError):  # pragma: no cover - exotic callables
        takes_db = False
    return available_dossiers(week, db) if takes_db else available_dossiers(week)


def find_dossier(dossier_id: str, week: str) -> EditorialDossier | None:
    for dossier in available_dossiers(week):
        if dossier.id == dossier_id:
            return dossier
    return None


# ---------------------------------------------------------------------------
# The stage (phase 4: the story's picture, painted places, season plates, stand-ins)
# ---------------------------------------------------------------------------


def picture_words(dossier: EditorialDossier, plan: SessionPlan | None) -> list[RvGloss]:
    """WP-119 §8.4: the words the story's picture shows, as the plan's vocabulary glosses them
    (the vocabulary puts them first); a word the plan could not keep has no gloss."""

    if dossier.visual is None or plan is None:
        return []
    language = _gloss_language_of(plan)
    out: list[RvGloss] = []
    for word in dossier.visual.words:
        item = next((v for v in plan.vocabulary if _stem_key(v.fr) == _stem_key(word.fr)), None)
        claim_id = item.claim_id if item is not None else visual_word_claim(word.fr, dossier)
        if claim_id is None:
            continue
        gloss = (item.gloss.get(language) or next(iter(item.gloss.values()), "")) if item is not None else ""
        out.append(RvGloss(fr=item.fr if item is not None else word.fr, gloss=gloss, claim_id=claim_id))
    return out


def look_line(dossier: EditorialDossier) -> str | None:
    """WP-119 §8.4: Romy pointing at the story's picture on arrival: the builder's ``look_fr``,
    else «Regarde : …» with the words the picture shows; ``None`` without either."""

    visual = dossier.visual
    if visual is None:
        return None
    text = voice.strip_ids(re.sub(r"\s+", " ", visual.look_fr or "").strip())
    if not text and visual.words:
        text = f"{LOOK_LEAD} {', '.join(word.fr for word in visual.words)}."
    if not text or relative_dates(text):
        return None
    return voice.french_typography(text)


def stage_for(
    dossier: EditorialDossier,
    plan: SessionPlan | None = None,
    state: ConversationState | None = None,
    *,
    db: Any = None,
) -> RvStage:
    from app.services.revue import photos, plates

    place = next((p for p in dossier.places if plan is None or p.id == plan.stage.place_id), dossier.places[0])
    kind = policy.place_kind(f"{place.id} {place.name_fr} {place.brief}")
    # §8.4: the story's own picture on the site; else (phase 4, §8.1) the season plate, the
    # painted one, or the stand-in.
    first = plates.site_plate(db, dossier, place)
    # §12.7: a second view for pursue/make, switched at the guest's entrance or at make.
    second_place = next((p for p in dossier.places if p.id != place.id), None)
    second = plates.plate_for_place(db, second_place) if second_place is not None else None
    if first.kind == "story" and (second is None or second.url in (None, first.url)):
        # §8.4: «La légende» and the dispatch print the picture in full, so the band above
        # them moves on to the site's own plate rather than show it twice.
        second = plates.plate_for_place(db, place)
    second_url = second.url if second is not None and second.url != first.url else None
    dress = plan.stage.dress if plan is not None else policy.dress_for(kind)
    cast = (
        [RvStageMember(id=member.id, hold=member.hold) for member in plan.stage.cast]
        if plan is not None
        else [RvStageMember(id=ROMY_ID, hold="notebook"), RvStageMember(id="user", hold=None)]
    )
    guest = state.guest_on_stage if state is not None else None
    if guest and all(member.id != guest for member in cast):
        # §8.3: the guest stands beside Romy.
        romy_index = next((i for i, member in enumerate(cast) if member.id == ROMY_ID), -1)
        cast.insert(romy_index + 1, RvStageMember(id=guest, hold=None))
    return RvStage(
        place_id=place.id,
        place_fr=place.name_fr,
        plate_url=first.url,
        plate_place_id=first.plate_place_id,
        place_is_real=not first.stand_in,
        dress=dress,  # type: ignore[arg-type]
        cast=cast,
        plate_url_second=second_url,
        plate_switched=bool(second_url) and state is not None and plate_switched(state),
        plate_kind=first.kind,
        picture_words=picture_words(dossier, plan) if first.kind == "story" else [],
        pictures=photos.gallery_for(db, dossier),
    )


def plate_switched(state: ConversationState) -> bool:
    """§12.7: the stage moves to the second view once a guest has entered (phase 2's
    ``guest_enter``), or at ``make`` when no guest came; it does not move back."""

    if any(event.kind == "guest_enter" and event.payload.get("id") for event in state.events):
        return True
    return beat_for(state) in {"make", "close"}


def _known_plate(place_id: str) -> str | None:
    from app.services.season.world import SEASON_ONE_LOCATIONS, plate_for

    if place_id in SEASON_ONE_LOCATIONS:
        return plate_for(place_id)
    return None


def story_card(dossier: EditorialDossier, db: Any = None) -> RvStoryCard:
    from app.services.revue.comptoir import comptoir_enabled

    stage = stage_for(dossier, db=db)
    # «Au comptoir»: the Une card's «question du jour» and the three faces (switch on only).
    takes = dossier.comptoir if comptoir_enabled() else None
    return RvStoryCard(
        dossier_id=dossier.id,
        title_fr=dossier.title_fr,
        headline_fr=dossier.leads.headline_fr if dossier.leads is not None else None,
        summary_fr=dossier.summary_fr,
        topic=dossier.topic,  # type: ignore[arg-type]
        place_fr=stage.place_fr,
        plate_url=stage.plate_url,
        evergreen=dossier.evergreen,
        stage=stage,
        question_fr=takes.question.fr if takes is not None else None,
        cast=[guest.id for guest in takes.guests] if takes is not None else None,
    )


def _source(dossier: EditorialDossier, source_id: str) -> RvSource:
    source = dossier.source_by_id(source_id)
    if source is None:  # the dossier model guarantees it; keep the wire total anyway
        return RvSource(id=source_id, name=source_id, url="", published_at="")
    return RvSource(id=source.id, name=source.name, url=source.url, published_at=source.published_at.isoformat())


def rv_claim(dossier: EditorialDossier, claim: Claim) -> RvClaim:
    return RvClaim(
        id=claim.id,
        kind=claim.kind,
        fr=claim.fr,
        quote=claim.quote,
        attributed_to=claim.attributed_to,
        source=_source(dossier, claim.source_id),
    )


# ---------------------------------------------------------------------------
# The provider
# ---------------------------------------------------------------------------


class RevueProviderError(RuntimeError):
    pass


class RevueProvider(Protocol):
    """One structured call per task; each returns a plain dict (see the fake for the shapes)."""

    name: str

    def vocabulary(
        self, *, claims: list[dict[str, str]], count: int, language: str, prefer: Sequence[str] = (),
        must: Sequence[str] = (),
    ) -> list[dict[str, str]]: ...

    def reply(self, context: dict[str, Any]) -> dict[str, Any]: ...

    def headline(self, context: dict[str, Any]) -> dict[str, Any]: ...

    def question(self, context: dict[str, Any]) -> dict[str, Any]: ...

    def close(self, context: dict[str, Any]) -> dict[str, Any]: ...

    def guest(self, context: dict[str, Any]) -> dict[str, Any]: ...


def _catalogue_known(fr: str) -> bool:
    return grading.capability_for(fr) is not None


def extract_vocabulary(claims: Sequence[dict[str, str]], count: int, *, strict: bool = False) -> list[dict[str, str]]:
    """Deterministic content words from the claims' French, with their article when it
    precedes them (a contraction becomes the article: «du marché» → «le marché»), filtered
    by :func:`session.vocabulary_form`; words the can-do catalogue knows come first (§10e.5).
    ``strict``: only nouns that come with an article (no bare conjugated verb or adjective)."""

    picked: list[dict[str, str]] = []
    seen: set[str] = set()
    for claim in claims:
        tokens = re.findall(r"[^\W\d_]+(?:-[^\W\d_]+)*|['’]", claim["fr"])
        previous: str | None = None
        for index, token in enumerate(tokens):
            if token in {"'", "’"}:
                continue
            folded = fold_keep_length(token)
            key = folded[:-1] if len(folded) > 4 and folded[-1] in "sx" else folded
            elided = index >= 2 and tokens[index - 1] in {"'", "’"} and tokens[index - 2].lower() == "l"
            capitalised = token[:1].isupper()  # proper nouns, and the odd sentence-initial word
            known = _catalogue_known(token)
            long_enough = len(token) >= 5 or (known and len(token) >= 3)
            if long_enough and folded not in _STOP and not capitalised and key not in seen:
                head = (previous or "").lower()
                if elided:
                    fr = f"l'{token}"
                elif head in {"le", "la", "les", "un", "une"}:
                    fr = f"{head} {token}"
                elif head in {"du", "au"}:
                    fr = f"le {token}"
                elif head in {"aux", "des"}:
                    fr = f"les {token}"
                else:
                    fr = token
                if strict and fr == token:
                    previous = token
                    continue
                form = vocabulary_form(fr, claim["fr"])
                if form:
                    picked.append({"fr": form, "claim_id": claim["id"]})
                    seen.add(key)
            previous = token
    picked.sort(key=lambda row: not _catalogue_known(row["fr"]))  # stable: catalogue words first
    return picked[:count]


def catalogue_words_in(claims: Sequence[dict[str, str]]) -> list[str]:
    """The words of ``claims`` the can-do catalogue knows (what the vocabulary task should prefer)."""

    return [row["fr"] for row in extract_vocabulary(claims, 50, strict=True) if _catalogue_known(row["fr"])]


#: Folded endings a regular verb takes after its root (``porter`` → ``port`` + …).
_VERB_ENDINGS: dict[str, frozenset[str]] = {
    "er": frozenset({"er", "e", "es", "ent", "ons", "ez", "ai", "as", "a", "ait", "ais", "aient", "ions", "iez",
                     "ant", "ee", "ees", "era", "erai", "eras", "erons", "erez", "eront", "erait", "eraient"}),
    "ir": frozenset({"ir", "is", "it", "i", "ie", "ies", "issons", "issez", "issent", "issait", "issais",
                     "issaient", "issant", "isse", "ira", "irai", "iront", "irait"}),
    "re": frozenset({"re", "s", "t", "d", "ons", "ez", "ent", "u", "ue", "us", "ues", "ait", "ais", "aient",
                     "ant", "ra", "rai", "ront", "rait"}),
}
#: Feminine adjective endings (folded): «actif» → «active», «heureux» → «heureuse».
_FEMININE = (("if", "ive"), ("eux", "euse"), ("el", "elle"), ("en", "enne"), ("on", "onne"), ("et", "ette"),
             ("er", "ere"))


def _inflections(form: str) -> set[str]:
    """The folded words that inflect ``form`` (a single word, with or without its article):
    a noun with its article only its number; a bare word also its gender; a regular verb
    (``-er``, ``-ir``, ``-re``) its conjugated forms and participles."""

    lowered = (form or "").strip().lower()
    article = lowered.split(" ", 1)[0] if " " in lowered else ("l'" if lowered.startswith(("l'", "l’")) else "")
    bare = fold_keep_length(_without_article(form)).strip()
    out = {bare}
    if article in {"les", "des"} and len(bare) > 4 and bare[-1] in "sx":
        singular = bare[:-1]  # «les élections» in «l'élection»
        out.add(singular)
        if bare.endswith("aux"):
            out |= {bare[:-3] + "al", bare[:-3] + "ail"}
        return out
    if bare[-1:] not in "sxz":
        out |= {bare + "s", bare + "x"}
    if bare.endswith("al"):
        out.add(bare[:-2] + "aux")
    if bare.endswith("ail"):
        out.add(bare[:-3] + "aux")
    if article:
        return out  # a noun: its number, never another word («le cours» is not «la course»)
    if bare[-1:] not in "sxz" or bare.endswith(("ais", "ois")):
        out |= {bare + "e", bare + "es"}
    for masculine, feminine in _FEMININE:
        if bare.endswith(masculine):
            out |= {bare[: -len(masculine)] + feminine, bare[: -len(masculine)] + feminine + "s"}
    if len(bare) >= 5 and bare[-2:] in _VERB_ENDINGS:
        root = bare[:-2]
        out |= {root + ending for ending in _VERB_ENDINGS[bare[-2:]]}
    return out


def appears_in(text: str, form: str) -> bool:
    """``form`` occurs in ``text`` as a word, or inflected: «retirer» in «a retiré», «le
    cheval» in «seize chevaux» (§10e.5). Only an inflectional ending may differ — «cours» is
    not in «course» (real-data run 2026-11-22: a due word promised by a story without it)."""

    bare = _without_article(form).strip()
    if not bare:
        return False
    if re.search(r"[\s'’-]", bare):
        # a phrase or a compound: the phrase itself, at a word start
        return _contains_word(text, form)
    words = set(re.findall(r"[^\W\d_]+", fold_keep_length(text)))
    return bool(words & _inflections(form))


@dataclass
class FakeRevueProvider:
    """Deterministic, dossier-derived French. ``script`` (reply dicts) and ``headline_script``
    are consumed first, one per call — the tests inject forced replies through them."""

    name: str = "fake-revue"
    script: list[dict[str, Any]] = field(default_factory=list)
    headline_script: list[dict[str, Any]] = field(default_factory=list)
    guest_script: list[dict[str, Any]] = field(default_factory=list)
    close_script: list[dict[str, Any]] = field(default_factory=list)
    calls: list[tuple[str, dict[str, Any]]] = field(default_factory=list)
    spent_usd: float = 0.0

    def vocabulary(
        self, *, claims: list[dict[str, str]], count: int, language: str, prefer: Sequence[str] = (),
        must: Sequence[str] = (),
    ) -> list[dict[str, str]]:
        self.calls.append(("vocabulary", {"count": count, "language": language, "prefer": list(prefer),
                                          "must": list(must)}))
        first: list[dict[str, str]] = []
        for fr in must:
            claim = next((c for c in claims if appears_in(c["fr"], fr)), None)
            if claim is not None:
                first.append({"fr": fr, "claim_id": claim["id"]})
        return [
            {**row, "gloss": f"{_without_article(row['fr'])} ({language})"}
            for row in [*first, *extract_vocabulary(claims, count)]
        ]

    def reply(self, context: dict[str, Any]) -> dict[str, Any]:
        self.calls.append(("reply", context))
        if self.script:
            return dict(self.script.pop(0))
        text = str(context.get("learner_text") or "")
        available: list[dict[str, Any]] = list(context.get("claims") or [])
        on_table: list[dict[str, Any]] = list(context.get("claims_already_said") or [])
        claims = available + on_table
        if is_incomprehension(text):
            first = next((c for c in claims if c.get("kind") == "fact"), claims[0] if claims else None)
            reply = "Pas de souci. On reprend doucement."
            if context.get("story_lead"):
                reply += f" {context['story_lead']}"
            elif first:
                reply += f" {first['fr']}"
            return {"reply_fr": reply, "claims_cited": [first["id"]] if first else [], "uncertainty_cited": None,
                    "proposes_question": None, "shift": "simplify"}
        if "dis-m'en plus" in fold_keep_length(text) or fold_keep_length(text).strip(" .!") == "plus":
            if available:
                return {"reply_fr": f"Il y a autre chose. {available[0]['fr']}", "claims_cited": [available[0]["id"]],
                        "uncertainty_cited": None, "proposes_question": None, "shift": None}
        words = content_words(text)
        uncertainties = [u for u in context.get("uncertainties") or [] if isinstance(u, dict)]
        best_u = max(uncertainties, key=lambda u: len(words & content_words(u.get("fr"))), default=None)
        score_u = len(words & content_words(best_u.get("fr"))) if best_u else 0
        best_c = max(claims, key=lambda c: len(words & content_words(c["fr"])), default=None)
        score_c = len(words & content_words(best_c["fr"])) if best_c else 0
        if is_question(text) and score_u and score_u >= score_c:
            proposal = None if context.get("question_proposed") else text.strip()
            line = "Et là, je n'ai rien. Les sources ne le disent pas."
            if proposal:
                line += " On formule la question ensemble ?"
            return {"reply_fr": line, "claims_cited": [], "uncertainty_cited": best_u["id"],
                    "proposes_question": proposal, "shift": None}
        if best_c and score_c:
            return {"reply_fr": f"D'après mes sources, oui. {best_c['fr']}", "claims_cited": [best_c["id"]],
                    "uncertainty_cited": None, "proposes_question": None, "shift": None}
        if not on_table:
            return {"reply_fr": "Merci ! Voilà ce que j'ai de sûr. Regarde.", "claims_cited": [],
                    "uncertainty_cited": None, "proposes_question": None, "shift": None}
        return {"reply_fr": "Je ne sais pas, mes sources n'en parlent pas. Tu veux savoir autre chose ?",
                "claims_cited": [], "uncertainty_cited": None, "proposes_question": None, "shift": None}

    def headline(self, context: dict[str, Any]) -> dict[str, Any]:
        self.calls.append(("headline", context))
        if self.headline_script:
            return dict(self.headline_script.pop(0))
        shown: list[dict[str, Any]] = list(context.get("claims_shown") or [])
        facts = [c for c in shown if c["kind"] == "fact"] or shown
        if not facts:
            return {"answer": {"text_fr": context.get("title_fr", ""), "supported_by": None}, "distractors": []}
        answer = {"text_fr": context.get("title_fr") or facts[0]["fr"], "supported_by": facts[0]["id"]}
        distractors = []
        others = [c for c in shown if c["id"] != facts[0]["id"]] or facts
        for index in range(2):
            claim = others[index % len(others)]
            distractors.append({"text_fr": _fake_contradiction(claim["fr"], index), "contradicted_by": claim["id"]})
        return {"answer": answer, "distractors": distractors}

    def question(self, context: dict[str, Any]) -> dict[str, Any]:
        self.calls.append(("question", context))
        learner = re.sub(r"\s+", " ", str(context.get("learner_text") or "")).strip().rstrip(" ?.!")
        learner = learner[:1].upper() + learner[1:] if learner else "Que disent les sources"
        return {"proposal_fr": f"{learner} ?", "why_native": None}

    def close(self, context: dict[str, Any]) -> dict[str, Any]:
        self.calls.append(("close", context))
        if self.close_script:
            return dict(self.close_script.pop(0))
        made = context.get("artifact") or {}
        shown = [c["fr"] for c in context.get("claims_shown") or []]
        body = (shown + _sentences(str(context.get("summary_fr") or "")))[:3]
        return {
            "romy_line_fr": CLOSE_LINES.get(close_key(made), CLOSE_LINES["none"]),
            "headline_fr": made.get("text_fr") or context.get("title_fr"),
            "body_lines": body,
        }

    def comptoir_edit(self, context: dict[str, Any]) -> dict[str, Any]:
        """«Au comptoir»: Romy's correction from a small table of learners' usual slips
        (agreement, accents, capitals, the final stop), a mark per slip with its kind, and the
        desk's own counter-line as the reply. Deterministic, for the tests and the walk."""

        self.calls.append(("comptoir_edit", context))
        learner = re.sub(r"\s+", " ", str(context.get("learner_fr") or "")).strip()
        text = learner
        marks: list[dict[str, str]] = []
        language = context.get("explain_language")
        for pattern, fixed, kind in _FAKE_EDITS:
            found = re.search(pattern, text)
            if found:
                if len(marks) < 3:
                    marks.append({"span_fr": found.group(0), "kind": kind})
                    if language:  # «Le pourquoi»: the rule, in the learner's language, from a small table
                        marks[-1].update(_fake_whys(kind, str(language), fixed))
                text = re.sub(pattern, fixed, text)
        text = text[:1].upper() + text[1:]
        if text and not re.search(r"[.!?…]$", text):
            text += "."
        example = str(context.get("example_reply_fr") or "")
        return {"edited_fr": text, "marks": marks, "reply_fr": example,
                "reply_en": context.get("example_reply_en"), "reply_de": context.get("example_reply_de")}

    def fil_edit(self, context: dict[str, Any]) -> dict[str, Any]:
        """«Le fil»: Romy's correction of the learner's telling, from the same table of slips."""

        out = self.comptoir_edit(context)
        self.calls[-1] = ("fil_edit", context)
        return {"edited_fr": out["edited_fr"], "marks": out["marks"]}

    def titre_edit(self, context: dict[str, Any]) -> dict[str, Any]:
        """«Le titre»: Romy's correction of the learner's headline (no final stop), same slips."""

        out = self.comptoir_edit(context)
        self.calls[-1] = ("titre_edit", context)
        return {"edited_fr": str(out["edited_fr"]).rstrip(" ."), "marks": out["marks"]}

    def rubrique_edit(self, context: dict[str, Any]) -> dict[str, Any]:
        """«La photo», «Le micro»: Romy's correction of a caption or of the interview's questions,
        from the same table of slips (a question keeps its « ?»)."""

        out = self.comptoir_edit(context)
        self.calls[-1] = ("rubrique_edit", context)
        return {"edited_fr": out["edited_fr"], "marks": out["marks"]}

    def micro_match(self, context: dict[str, Any]) -> dict[str, Any]:
        """«Le micro»: which stored fact an ambiguous question asks for. Scripted
        (``micro_script``), else the first candidate."""

        self.calls.append(("micro_match", context))
        script = getattr(self, "micro_script", None)
        if script:
            return dict(script.pop(0))
        candidates = context.get("candidates") or []
        return {"fact": candidates[0]["key"] if candidates else "none"}

    def guest(self, context: dict[str, Any]) -> dict[str, Any]:
        """Entry: the guest's reason, ``against`` on a disagreement angle, else ``for``.
        Later: a learner's point («parce que», «mais», «car»…) moves an ``against`` guest;
        otherwise the guest stays quiet (``line_fr`` null)."""

        self.calls.append(("guest", context))
        if self.guest_script:
            return dict(self.guest_script.pop(0))
        if context.get("move") == "enter":
            position = "against" if (context.get("angle") or {}).get("purpose") == "explain_disagreement" else "for"
            return {"line_fr": str(context.get("reason_fr") or ""), "position": position, "move": "enter"}
        text = fold_keep_length(str(context.get("learner_text") or ""))
        point = any(marker in f" {text} " for marker in (" parce que ", " parce qu'", " car ", " mais ", " pourtant "))
        if point and context.get("position") == "against":
            return {"line_fr": "Hmm. Vu comme ça… je change d'avis.", "position": "moved", "move": "moved"}
        return {"line_fr": None, "position": context.get("position"), "move": "follow_up"}


#: The fake edit's table: (slip, fix, kind of slip).
#: «Le pourquoi» (fake provider): the hint (never the answer) and the full why, by kind and language.
_FAKE_WHYS: dict[str, dict[str, tuple[str, str]]] = {
    "accord": {
        "en": ("In French the article and the adjective agree with their noun in number.",
               "In French the article and the adjective agree with their noun in number: «{fixed}»."),
        "de": ("Im Französischen richten sich Artikel und Adjektiv in der Zahl nach dem Nomen.",
               "Im Französischen richten sich Artikel und Adjektiv in der Zahl nach dem Nomen: «{fixed}»."),
        "fr": ("L'article et l'adjectif s'accordent en nombre avec le nom.",
               "L'article et l'adjectif s'accordent en nombre avec le nom : «{fixed}»."),
    },
    "orthographe": {
        "en": ("This word takes an accent on its vowel: check the spelling.",
               "This word takes an accent on its vowel: «{fixed}»."),
        "de": ("Dieses Wort hat einen Akzent auf dem Vokal: prüf die Schreibung.",
               "Dieses Wort hat einen Akzent auf dem Vokal: «{fixed}»."),
        "fr": ("Ce mot prend un accent sur la voyelle : vérifie l'orthographe.",
               "Ce mot prend un accent sur la voyelle : «{fixed}»."),
    },
}


def _fake_whys(kind: str, language: str, fixed: str) -> dict[str, str]:
    table = _FAKE_WHYS.get(kind, {})
    hint, full = table.get(language) or table.get("en") or ("", "")
    return {"why_hint": hint, "why_full": full.format(fixed=fixed)} if hint else {}


_FAKE_EDITS: tuple[tuple[str, str, str], ...] = (
    (r"\b[Ll]e gens\b", "les gens", "accord"),
    (r"\bsont content\b", "sont contents", "accord"),
    (r"\btres\b", "très", "orthographe"),
    (r"\bmusique est trop fort\b", "musique est trop forte", "accord"),
    (r"\ba Paris\b", "à Paris", "orthographe"),
    (r"\bil sont\b", "ils sont", "accord"),
)


def _fake_contradiction(fr: str, index: int) -> str:
    number = re.search(r"\d+", fr)
    if number:
        value = int(number.group(0))
        return fr[: number.start()] + str(value * 2 + 1 + index) + fr[number.end():]
    return f"Ce n'est plus vrai : {_lower_first(fr[:1].lower() + fr[1:] if fr[:1].isupper() else fr)}"


# ---------------------------------------------------------------------------
# The prompts (WP-119 §10e: «La voix de Romy»). Each carries a version, recorded on every
# event that records the call's ``cost_usd`` (``prompt_version``), so one sample can be
# compared with the next. Bump a version whenever its text changes.
# ---------------------------------------------------------------------------

REPLY_PROMPT_VERSION = "revue-reply-v3"
GUEST_PROMPT_VERSION = "revue-guest-v2"
CLOSE_PROMPT_VERSION = "revue-close-v4"
QUESTION_PROMPT_VERSION = "revue-question-v2"
VOCABULARY_PROMPT_VERSION = "revue-vocabulary-v3"
HEADLINE_PROMPT_VERSION = "revue-headline-v2"
PROMPT_VERSIONS: dict[str, str] = {
    "reply": REPLY_PROMPT_VERSION,
    "guest": GUEST_PROMPT_VERSION,
    "close": CLOSE_PROMPT_VERSION,
    "question": QUESTION_PROMPT_VERSION,
    "vocabulary": VOCABULARY_PROMPT_VERSION,
    "headline": HEADLINE_PROMPT_VERSION,
    "critic": grading.CRITIC_PROMPT_VERSION,
}

_SYSTEM = (
    "You write for «Le Papier de Romy», a French-learning app. Romy Tremblay is a Québécoise journalist in Paris; "
    "she speaks French only, says tu to the learner, short concrete sentences, a little wry («hein»), professional "
    "about sources. Who is who: «tu»/«toi» is always the learner, a foreigner who helps Romy with her piece; the "
    "learner has no pupils, customers, tenants, bar or horses — those belong to the guests. Romy never praises like "
    "a teacher and never gives the learner orders. She only states what the story's sourced claims say, introduces an "
    "interpretation by who says it («d'après la Ville de Paris…»), and says plainly when the sources are silent. "
    "The learner reads every word you write in a text field: never write an id (c1, a2, u1, «incert. 1»), never a "
    "symbol (→ ≈ ~ > < / ×) — ids go in the JSON fields made for them. French typography (a space before ? ! : ;). "
    "Never use relative dates (demain, hier, cette semaine, aujourd'hui…). Never mention anything that is not in "
    "the claims, and never the app's machinery (the dossier, the claims, the screen, «la table», «les éléments»): "
    "Romy talks about the story itself, like a journalist. Answer with one JSON object."
)

_GUEST_SYSTEM = (
    "You write one line for a guest in «Le Papier de Romy», a French-learning app: a character of the city who "
    "stands beside the journalist Romy Tremblay while the learner helps her with a news story. The guest is a "
    "person with an opinion and a life of their own (personality, role, voice), never an assistant: they do not "
    "offer to do things, look things up or ask the mayor. «tu»/«vous» in their line is the learner; their pupils, "
    "customers, tenants or bar are their own. They only know what the story's claims and their knowledge context "
    "say. Never an id (c1, a2), never a symbol (→ ≈ ~ > / ×), never a relative date (demain, hier, cette "
    "semaine…). French typography. Answer with one JSON object."
)

_TASKS: dict[str, str] = {
    "vocabulary": (
        "Pick {count} words worth learning that a learner needs to read these claims. The words in `must` are "
        "drawn in the story's picture: list each of them first, exactly as given, with its claim_id and gloss. "
        "Each must appear in its claim's French. Give nouns in their dictionary form with le/la/l'/les («le prix», «l'école»; never «du», "
        "«au», «aux», «des», «de l'») or verbs in the infinitive. Never a proper noun (a person, place, "
        "organisation, prize, brand), never a number, never a word under three letters. Prefer the words listed "
        "in `prefer` (the course tracks them) when they appear in the claims. Gloss each in language '{language}'. "
        'JSON: {{"items": [{{"fr": str, "gloss": str, "claim_id": str}}]}}'
    ),
    "reply": (
        "Write Romy's next line in a conversation with the learner (CEFR {band}, at most {max_words} words). "
        "Rules, in order: "
        "(1) Answer the learner's last line (learner_text) first. When learner_is_lost is true the learner did "
        "not understand the story: tell story_lead again in even simpler words (short sentences, present tense), "
        "then at most one new claim; never answer it with «les sources ne le disent pas». A question gets its "
        "answer from the claims, or «les sources ne le disent pas» only when no claim answers it; an opinion gets "
        "a reaction to that opinion in Romy's own words (she agrees, adds one fact that changes the picture, or "
        "asks why) before anything new; «d'accord» or «dis-m'en plus» gets one new fact (when learner_wants_more "
        "is true there is one in `claims` with in_story_lead false: bring that one and cite it, never what "
        "story_lead already told). story_lead is what happened, in the plainest "
        "words: build on it. "
        "(2) At most two NEW claims per reply, from `claims` (not said yet). `claims_already_said` were said: do "
        "not repeat their content or numbers; refer to them in a few words if needed. "
        "(3) Never write ids in reply_fr or translation. Put the ids you used in claims_cited, and the "
        "uncertainty's id (u1, u2…) in uncertainty_cited when the learner asks what the claims cannot answer and "
        "an uncertainty covers it. Say facts plainly; an interpretation needs who says it (attributed_to: «d'après "
        "la Ville de Paris»); name a source at most once per reply. "
        "(4) Full sentences in plain French at {band}: never repeat or quote the learner's line back to them; "
        "no symbols (write «environ», «plus de», «par»), no abbreviations like «M€» at A1–A2; numbers in "
        "digits («9,9 %», «91 marchés»). "
        "(5) No orders to the learner («Dis…», «Écris…», «Note…», «Répète…», «Propose…»): ask a question instead. "
        "(6) proposes_question: the learner's question, only when the sources are silent on it and "
        "question_proposed is false; otherwise null, and then do not suggest a reader question at all. "
        "(7) shift: 'simplify' only when the learner says they do not understand (never for an opinion); 'angle' "
        "only when the learner's own words ask for other_angle's topic and angle_changed is false; else null. "
        "(8) A guest on stage speaks for themselves: do not speak for them. "
        "Give a translation of reply_fr in '{translation_language}' when it is not null. Do NOT add a steer to "
        "the ending; the app adds it. "
        'JSON: {{"reply_fr": str, "translation": str|null, "claims_cited": [str], "uncertainty_cited": str|null, '
        '"proposes_question": str|null, "shift": "angle"|"simplify"|null}}'
    ),
    "headline": (
        "Write three headlines in French for Romy's piece: exactly one supported by the shown claims (supported_by = "
        "its claim id) and two distractors, each contradicted by one shown claim (contradicted_by = that claim id). "
        "No ids and no symbols in the headline texts. "
        'JSON: {{"answer": {{"text_fr": str, "supported_by": str}}, "distractors": [{{"text_fr": str, "contradicted_by": str}}]}}'
    ),
    "question": (
        "The learner wants to ask the readers or the desk a question the sources cannot answer. Rewrite the learner's "
        "words as one short, correct French question at CEFR {band}, keeping as many of the learner's own words as "
        "possible. The question must make sense alone on the desk: when the learner's words do not say what it is "
        "about, add the referent from title_fr in a few words («le plan canicule de Paris»). No ids, no symbols. "
        "why_native: one line in '{language}' explaining the main change, or null. "
        'JSON: {{"proposal_fr": str, "why_native": str|null}}'
    ),
    "guest": (
        "Write ONE line for the guest {name} ({role}), in their voice (personality) and with the register they use "
        "with the learner ({register}). "
        "move 'enter': they just arrived. They MUST take a side on this story's question («{angle}», the claims): "
        "position 'for' or 'against', and one reason from their own life (reason_fr is the hint; say it in their "
        "own words). The side is about this story, never about something else in their life (their knowledge "
        "context is background, not the topic). "
        "Otherwise react as that character to the learner's last line: agree, or disagree ('disagree'), or change "
        "their mind ('moved', position 'moved') only when the learner just made a real point (a statement with a "
        "reason, not a question); or stay quiet (line_fr null) when they have nothing to add. Their side was said "
        "on entry: later lines never repeat «je suis pour/contre» or an earlier line of theirs (see history); they "
        "bring something new from their life or answer the learner. Never call the learner by a name or a title. "
        "At most one question, and only about the learner's opinion. Never offer a service («Voulez-vous que je…», «Tu veux que je…», "
        "«Je peux demander…», «Souhaitez-vous…»). Max {max_words} words, CEFR {band}. They know only the claims "
        "and their knowledge context; never invent anything else about their own life. "
        'JSON: {{"line_fr": str|null, "position": "for"|"against"|"moved"|null, '
        '"move": "enter"|"follow_up"|"disagree"|"moved"}}'
    ),
    "close": (
        "Romy closes the piece with the learner. romy_line_fr: one line, in the world of the story, saying what "
        "she does with the learner's contribution (artifact) — or, when artifact is null, what she will write — "
        "no praise, and never an app word (artefact, session, dossier, état, événement, exercice, application, "
        "«les éléments», «les sources du dossier»). "
        "Do not mention a contribution that is not in artifact. When artifact.picked is true the learner chose it "
        "among options and did not write it: never «ton titre» or «ta légende», say «le titre que tu as choisi». "
        "headline_fr: keep the learner's artifact text when "
        "it is a headline (a caption is printed under the picture, a report or a question is not a headline). body_lines: exactly three short French lines from the shown claims, no ids, no symbols. "
        'JSON: {{"romy_line_fr": str, "headline_fr": str, "body_lines": [str, str, str]}}'
    ),
}
_SYSTEMS: dict[str, str] = {"guest": _GUEST_SYSTEM}


def first_json_object(text: str) -> Any:
    """The answer's JSON: the whole text, else the first object in it (2026-10-19, the takes
    desk: a Claude model once answered two objects back to back, or wrapped one in prose)."""

    try:
        return json.loads(text)
    except ValueError:
        start = text.find("{")
        if start < 0:
            raise
        return json.JSONDecoder().raw_decode(text[start:])[0]


@dataclass
class OpenAIRevueProvider:
    """The app's LLM service (``app.services.llm_service.LLMService``), one JSON call per task.

    ``concurrent``: safe to call from worker threads (the encounter runs Romy's reply, the
    guest line and the critic side by side, §10e.8). The spend is kept twice: in total
    (:attr:`spent_usd`, under a lock) and per thread (:meth:`thread_spent`), so each call's
    cost is attributed to its own event even when calls overlap."""

    name: str = "openai-revue"
    max_tokens: int = 1600
    spent_usd: float = 0.0
    concurrent: bool = True
    #: ``None``: the service's default model; the takes desk names its own («Au comptoir»).
    model: str | None = None
    _service: Any = None
    _lock: Any = field(default_factory=threading.Lock, repr=False)
    _local: Any = field(default_factory=threading.local, repr=False)

    def _llm(self) -> Any:
        if self._service is None:
            with self._lock:
                if self._service is None:
                    from app.services.llm_service import LLMService

                    self._service = LLMService()
        return self._service

    def thread_spent(self) -> float:
        """What this thread's calls have cost so far (a meter: read before and after a call)."""

        return float(getattr(self._local, "spent", 0.0))

    def _ask(self, task: str, payload: dict[str, Any], **fmt: Any) -> dict[str, Any]:
        return self.ask_json(_TASKS[task].format(**fmt), payload, system=_SYSTEMS.get(task, _SYSTEM), label=task)

    def ask_json(
        self,
        instructions: str,
        payload: dict[str, Any],
        *,
        system: str = _SYSTEM,
        temperature: float = 0.4,
        label: str = "task",
    ) -> dict[str, Any]:
        """One structured JSON call; the cost lands on :attr:`spent_usd`. The rubric critic
        (:class:`app.services.revue.grading.LLMRubricScorer`) uses it with its own system prompt."""

        try:
            result = self._llm().generate_chat_completion(
                [{"role": "user", "content": f"{instructions}\n\nINPUT:\n{json.dumps(payload, ensure_ascii=False)}"}],
                system_prompt=system,
                temperature=temperature,
                max_tokens=self.max_tokens,
                response_format={"type": "json_object"},
                reasoning_effort="low",
                **({"model": self.model} if self.model else {}),
            )
        except Exception as exc:  # noqa: BLE001 - the service falls back to authored lines
            raise RevueProviderError(str(exc)) from exc
        cost = float(getattr(result, "cost", 0.0) or 0.0)
        with self._lock:
            self.spent_usd += cost
        self._local.spent = self.thread_spent() + cost
        try:
            data = first_json_object(result.content or "")
        except (TypeError, ValueError) as exc:
            raise RevueProviderError(f"{label}: not JSON") from exc
        if not isinstance(data, dict):
            raise RevueProviderError(f"{label}: not an object")
        return data

    def vocabulary(
        self, *, claims: list[dict[str, str]], count: int, language: str, prefer: Sequence[str] = (),
        must: Sequence[str] = (),
    ) -> list[dict[str, str]]:
        data = self._ask("vocabulary", {"claims": claims, "prefer": list(prefer), "must": list(must)}, count=count,
                         language=language)
        return [row for row in data.get("items") or [] if isinstance(row, dict)]

    def reply(self, context: dict[str, Any]) -> dict[str, Any]:
        return self._ask(
            "reply",
            context,
            max_words=context.get("max_words"),
            band=context.get("band"),
            translation_language=context.get("translation_language"),
        )

    def headline(self, context: dict[str, Any]) -> dict[str, Any]:
        return self._ask("headline", context)

    def question(self, context: dict[str, Any]) -> dict[str, Any]:
        return self._ask("question", context, band=context.get("band"), language=context.get("language"))

    def close(self, context: dict[str, Any]) -> dict[str, Any]:
        return self._ask("close", context)

    def comptoir_edit(self, context: dict[str, Any]) -> dict[str, Any]:
        """«Au comptoir»: Romy's edit of the learner's opinion and a regular's reply (one call)."""

        from app.services.revue.comptoir_loop import COMPTOIR_EDIT_SYSTEM
        from app.services.revue.pourquoi import edit_instructions

        # Today's instructions unless the context asks for the marks' why («Le pourquoi»).
        return self.ask_json(edit_instructions(context), context, system=COMPTOIR_EDIT_SYSTEM, temperature=0.5,
                             label="comptoir_edit")

    def fil_edit(self, context: dict[str, Any]) -> dict[str, Any]:
        """«Le fil»: Romy's edit of the learner's two-sentence telling (one call)."""

        from app.services.revue.fil_loop import FIL_EDIT_SYSTEM
        from app.services.revue.pourquoi import fil_edit_instructions

        # Today's instructions unless the context asks for the marks' why («Le pourquoi»).
        return self.ask_json(fil_edit_instructions(context), context, system=FIL_EDIT_SYSTEM, temperature=0.3,
                             label="fil_edit")

    def titre_edit(self, context: dict[str, Any]) -> dict[str, Any]:
        """«Le titre»: Romy's edit of the learner's headline (one call)."""

        from app.services.revue.pourquoi import titre_edit_instructions
        from app.services.revue.titre_loop import TITRE_EDIT_SYSTEM

        # Today's instructions unless the context asks for the marks' why («Le pourquoi»).
        return self.ask_json(titre_edit_instructions(context), context, system=TITRE_EDIT_SYSTEM, temperature=0.3,
                             label="titre_edit")

    def rubrique_edit(self, context: dict[str, Any]) -> dict[str, Any]:
        """«La photo», «Le micro»: Romy's edit of the learner's caption or questions (one call)."""

        from app.services.revue.rubrique_proof import EDIT_SYSTEM, edit_instructions

        return self.ask_json(edit_instructions(context), context, system=EDIT_SYSTEM, temperature=0.3,
                             label=f"{context.get('kind') or 'rubrique'}_edit")

    def micro_match(self, context: dict[str, Any]) -> dict[str, Any]:
        """«Le micro»: which of the candidate facts an ambiguous question asks for (one call)."""

        from app.services.revue.micro_loop import MATCH_INSTRUCTIONS, MATCH_SYSTEM

        return self.ask_json(MATCH_INSTRUCTIONS, context, system=MATCH_SYSTEM, temperature=0.0, label="micro_match")

    def guest(self, context: dict[str, Any]) -> dict[str, Any]:
        return self._ask(
            "guest",
            context,
            name=context.get("name"),
            role=(context.get("voice") or {}).get("role") or "a guest",
            angle=(context.get("angle") or {}).get("fr") or "",
            register=context.get("register"),
            max_words=context.get("max_words"),
            band=context.get("band"),
        )


#: The authored fallback for everything but Romy's reply (see the module docstring).
AUTHORED = FakeRevueProvider(name="authored-revue")


def meter(provider: Any) -> float:
    """A cost meter for one call: the provider's per-thread spend when it keeps one, else its total."""

    per_thread = getattr(provider, "thread_spent", None)
    if callable(per_thread):
        return float(per_thread())
    return float(getattr(provider, "spent_usd", 0.0) or 0.0)


def scorer_for(provider: Any) -> grading.RubricScorer:
    """The critic through the provider's LLM plumbing when it has one, else the deterministic rubric."""

    if callable(getattr(provider, "ask_json", None)):
        return grading.LLMRubricScorer(provider)
    return grading.FakeRubricScorer()


def default_provider() -> RevueProvider:
    """The real provider when an LLM is configured, else the deterministic one (dev, walk harness)."""

    from app.config import settings

    if getattr(settings, "OPENAI_API_KEY", None) or getattr(settings, "ANTHROPIC_API_KEY", None):
        return OpenAIRevueProvider()
    logger.warning("revue: no LLM provider configured; Romy speaks from the deterministic provider")
    return FakeRevueProvider()


# ---------------------------------------------------------------------------
# The learner's season position
# ---------------------------------------------------------------------------


@dataclass(frozen=True)
class SeasonPosition:
    season: Any
    gap_id: str
    flags: dict[str, Any]


def season_position(db: Session, user: Any) -> SeasonPosition | None:
    """Where the learner stands in their season, for the Knowledge check.

    The learner's active serial thread → ``state["living_story"]`` → the season
    runtime's ``today_for`` (the same call ``living_story.story_context`` makes, seed =
    the learner's id): the segment id of the next day to play (a gap id on a generated
    day, a tentpole id otherwise — then ``check_knowledge`` applies the season's global
    list only) and the learner's effective flags. A learner not on a season is checked
    against the enabled season (else ``s1``) from its start, global list only: Romy is
    the season's Romy either way.
    """

    try:
        from app.services import living_story
        from app.services.season import runtime as season_runtime
        from app.services.season.flags import effective_flags
        from app.services.season.format import load_season

        thread = living_story._active_thread(db, user)
        live = ((thread.state or {}).get(living_story.STATE_KEY) or {}) if thread is not None else {}
        today = season_runtime.today_for(live, user=user, seed=str(user.id))
        if today is not None:
            segment = today.pos.segment
            return SeasonPosition(today.season, segment.id if segment is not None else "", dict(today.flags))
        season = load_season(season_runtime.enabled_season() or "s1")
        return SeasonPosition(season, "", effective_flags(season, {"id": season.id}, seed=str(user.id)))
    except Exception as exc:  # noqa: BLE001 - a broken season must not cost the Revue
        logger.bind(user_id=str(getattr(user, "id", ""))).warning("revue: season position unavailable ({})", exc)
        return None


def knowledge_hits(lines: list[str], position: SeasonPosition | None) -> list[dict[str, Any]]:
    if position is None:
        return []
    results = check_knowledge(lines, season=position.season, gap_id=position.gap_id, flags=position.flags)
    return [dict(result.detail) for result in failures(results)]


# ---------------------------------------------------------------------------
# Errors
# ---------------------------------------------------------------------------


class RevueError(Exception):
    def __init__(self, status: int, code: str, **extra: Any) -> None:
        super().__init__(code)
        self.status = status
        self.code = code
        self.extra = extra

    @property
    def detail(self) -> dict[str, Any]:
        return {"code": self.code, **self.extra}


def _require_chat(loaded: Any) -> None:
    """«Au comptoir»: a comptoir session has no chat turn and no make."""

    from app.services.revue.assignments import session_mode

    mode = session_mode(loaded.state)
    if mode != "chat":
        raise RevueError(409, f"revue_{mode}_session")


def _require_own_line(loaded: Any) -> None:
    """The make waits for one line the learner typed or said (2026-10-23): a chip is not one."""

    if not own_line(loaded.state):
        raise RevueError(409, "revue_make_needs_a_line")


# ---------------------------------------------------------------------------
# Loading a session
# ---------------------------------------------------------------------------


@dataclass
class Loaded:
    row: RevueSession
    dossier: EditorialDossier
    plan: SessionPlan
    state: ConversationState


def _dossier_of(row: RevueSession, state: ConversationState) -> EditorialDossier:
    for event in state.events:
        if event.kind == "choice" and event.payload.get("kind") == "dossier" and event.payload.get("snapshot"):
            return EditorialDossier.model_validate(event.payload["snapshot"])
    dossier = find_dossier(row.dossier_id, row.week) or next(
        (d for d in load_evergreens() if d.id == row.dossier_id), None
    )
    if dossier is None:
        raise RevueError(404, "revue_dossier_not_found", dossier_id=row.dossier_id)
    return dossier


def load(row: RevueSession) -> Loaded:
    state = ConversationState.from_json(row.state)
    dossier = _dossier_of(row, state)
    plan = SessionPlan.model_validate(row.plan)
    return Loaded(row=row, dossier=dossier, plan=plan, state=state)


def current_support(plan: SessionPlan, state: ConversationState) -> Support:
    support = plan.support
    for _ in range(state.support_level):
        support = next_support_level(support)
    return support


def current_angle(dossier: EditorialDossier, plan: SessionPlan, state: ConversationState):
    angle_id = plan.angle_id
    for event in state.events:
        if event.kind == "choice" and event.payload.get("kind") == "angle" and event.payload.get("angle_id"):
            angle_id = str(event.payload["angle_id"])
    return dossier.angle_by_id(angle_id) or dossier.angles[0]


def _choices(state: ConversationState, kind: str) -> list[StateEvent]:
    return [e for e in state.events if e.kind == "choice" and e.payload.get("kind") == kind]


# ---------------------------------------------------------------------------
# The projection: state → what the learner sees (resume = replay)
# ---------------------------------------------------------------------------


def _glosses(text: str, plan: SessionPlan) -> list[RvGloss]:
    language = _gloss_language_of(plan)
    return [
        RvGloss(fr=item.fr, gloss=item.gloss.get(language) or next(iter(item.gloss.values()), ""), claim_id=item.claim_id)
        for item in plan.vocabulary
        if _contains_word(text, item.fr)
    ]


def _gloss_language_of(plan: SessionPlan) -> str:
    for item in plan.vocabulary:
        if item.gloss:
            return next(iter(item.gloss))
    return plan.learner.ui_language


def _line(
    event: StateEvent,
    plan: SessionPlan,
    *,
    suffix: str = "",
    role: str,
    text: str,
    translation: str | None = None,
    reason: str | None = None,
) -> RvLineItem:
    return RvLineItem(
        id=f"{event.seq}{suffix}",
        seq=event.seq,
        at=event.at.isoformat(),
        role=role,  # type: ignore[arg-type]
        text_fr=text,
        translation=translation,
        glosses=_glosses(text, plan),
        reason=reason if role == "fallback" else None,  # type: ignore[arg-type]
    )


def _fallback_reason(payload: dict[str, Any]) -> str:
    """Why an authored line stands in (phase 2 wire); derived for phase-1 events."""

    if payload.get("reason") in {"model_down", "knowledge_refused", "budget", "no_match"}:
        return str(payload["reason"])
    if payload.get("kept"):
        return "budget"
    return "knowledge_refused" if "knowledge" in (payload.get("refused") or []) else "model_down"


def _romy_role(payload: dict[str, Any]) -> str:
    # Phase 1 stored the column-full line as a ``reply`` with ``kept``; phase 2 calls it a fallback.
    return "fallback" if payload.get("kept") else str(payload.get("role") or "reply")


_OUTCOME_RANK = {"unscored": 0, "incorrect": 1, "correct": 2}


def _register_notes(state: ConversationState) -> dict[int, str]:
    """``{learner turn seq: "vous_to_tu"|"tu_to_vous"}`` from the session's evidence events."""

    notes: dict[int, str] = {}
    for event in state.events:
        if event.kind != "evidence":
            continue
        seq, register = event.payload.get("turn_seq"), event.payload.get("register")
        if isinstance(seq, int) and register in {"vous_to_tu", "tu_to_vous"}:
            notes[seq] = str(register)
    return notes


def own_line(state: ConversationState) -> bool:
    """Whether the learner has typed or said a line of their own (2026-10-23): a quick-reply
    chip is not one. «Écrire le papier» and Romy's steer to the make wait for it."""

    return any(e.kind == "turn_learner" and str(e.payload.get("text_fr") or "").strip()
               and str(e.payload.get("text_fr") or "").strip() not in _CHIP_LINES for e in state.events)


def typed_lines(state: ConversationState) -> list[str]:
    """What the learner typed or said in the chat, chips aside."""

    return [str(e.payload.get("text_fr") or "") for e in state.events
            if e.kind == "turn_learner" and str(e.payload.get("text_fr") or "").strip() not in _CHIP_LINES]


def close_key(made: dict[str, Any] | None) -> str:
    """The close line's key for what was filed: a picked caption is not the learner's own."""

    made = made or {}
    kind = str(made.get("kind") or "none")
    return "caption_picked" if kind == "caption" and (made.get("format") == "choice" or made.get("picked")) else kind


def kept_words(plan: SessionPlan, state: ConversationState, *, met: list[str], used: list[str],
               extra: list[tuple[str, str]] | None = None) -> list[RvClosedWord]:
    """The Relevé (2026-10-23): the plan's words the learner met in this session (``met``: what
    was said and shown to them), the ones they used (``used``: only what they typed or said)
    first. When they used none of those, the first ``extra`` candidate (``(fr, gloss)``, such
    as the takes' word bank) they used is kept too, so at least one word is their own."""

    language = _gloss_language_of(plan)
    outcomes = word_outcomes(state)
    met_text, used_text = " ".join(met), " ".join(t for t in used if t)
    words: list[RvClosedWord] = []
    for item in plan.vocabulary:
        used_here = bool(used_text) and _contains_word(used_text, item.fr)
        if not used_here and not _contains_word(met_text, item.fr):
            continue
        words.append(RvClosedWord(fr=item.fr, gloss=item.gloss.get(language, ""), claim_id=item.claim_id,
                                  used=used_here, outcome=outcomes.get(item.fr.strip().casefold())))
    if used_text and not any(word.used for word in words):
        seen = {_stem_key(word.fr) for word in words}
        for fr, gloss in extra or []:
            if gloss and _stem_key(fr) not in seen and _contains_word(used_text, fr):
                words.append(RvClosedWord(fr=fr, gloss=gloss, claim_id=None, used=True, outcome=None))
                break
    return sorted(words, key=lambda word: not word.used)


def word_outcomes(state: ConversationState) -> dict[str, str]:
    """Each target word's best outcome across the session's evidence events (a word used
    correctly once stays ``correct``), keyed by its folded French."""

    best: dict[str, str] = {}
    for event in state.events:
        if event.kind != "evidence":
            continue
        for row in event.payload.get("word_outcomes") or []:
            if not isinstance(row, dict) or not row.get("fr"):
                continue
            outcome = row.get("outcome") if row.get("outcome") in _OUTCOME_RANK else "unscored"
            key = str(row["fr"]).strip().casefold()
            if key not in best or _OUTCOME_RANK[outcome] > _OUTCOME_RANK[best[key]]:
                best[key] = outcome
    return best


def thread_items(dossier: EditorialDossier, plan: SessionPlan, state: ConversationState) -> list[Any]:
    items: list[Any] = []
    claims = dossier.claims_by_id()
    registers = _register_notes(state)
    for event in state.events:
        payload = event.payload
        at = event.at.isoformat()
        if event.kind == "turn_learner":
            items.append(RvMineItem(id=str(event.seq), seq=event.seq, at=at, text_fr=str(payload.get("text_fr") or ""),
                                    mode=payload.get("mode") or "text", register_note=registers.get(event.seq)))
        elif event.kind == "turn_romy" and payload.get("beat") == "arrive":
            for index, sentence in enumerate(payload.get("narration") or []):
                items.append(RvNarrationItem(id=f"{event.seq}.n{index}", seq=event.seq, at=at, text_fr=str(sentence)))
            # 2026-10-18: what happened comes first, as text; Romy's lines follow it.
            if payload.get("summary_fr"):
                items.append(RvSummaryItem(id=f"{event.seq}.s", seq=event.seq, at=at, text_fr=str(payload["summary_fr"]),
                                           translation=payload.get("summary_translation"),
                                           glosses=_glosses(str(payload["summary_fr"]), plan)))
            if payload.get("look_fr"):
                items.append(_line(event, plan, suffix=".l", role="look", text=str(payload["look_fr"])))
            if payload.get("place_note"):
                items.append(_line(event, plan, suffix=".p", role="place_note", text=str(payload["place_note"])))
            if payload.get("request_miss"):
                items.append(_line(event, plan, suffix=".m", role="fallback", text=str(payload["request_miss"]),
                                   reason="no_match"))
            items.append(_line(event, plan, role="purpose", text=str(payload.get("text_fr") or ""),
                               translation=payload.get("translation")))
        elif event.kind == "turn_romy":
            role = _romy_role(payload)
            items.append(_line(event, plan, role=role, text=str(payload.get("text_fr") or ""),
                               translation=payload.get("translation"),
                               reason=_fallback_reason(payload) if role == "fallback" else None))
            if payload.get("uncertainty_text"):
                items.append(RvUncertaintyItem(id=f"{event.seq}.u", seq=event.seq, at=at, text_fr=str(payload["uncertainty_text"])))
        elif event.kind == "claim_shown":
            ids = [str(payload["claim_id"])] if payload.get("claim_id") else [str(i) for i in payload.get("claim_ids") or []]
            shown = [rv_claim(dossier, claims[i]) for i in ids if i in claims]
            if shown:
                items.append(RvClaimsItem(id=str(event.seq), seq=event.seq, at=at, claims=shown))
        elif event.kind == "support_changed":
            items.append(RvShiftItem(id=str(event.seq), seq=event.seq, at=at, reason="simplify"))
        elif event.kind == "choice" and payload.get("kind") == "angle":
            angle = dossier.angle_by_id(str(payload.get("angle_id") or ""))
            items.append(RvShiftItem(id=str(event.seq), seq=event.seq, at=at, reason="angle",
                                     angle=RvAngleRef(id=angle.id, fr=angle.fr) if angle else None))
        elif event.kind == "choice" and payload.get("kind") == "room":
            items.append(RvShiftItem(id=str(event.seq), seq=event.seq, at=at, reason=payload.get("phase") or "bouclage"))
        elif event.kind == "artifact":
            items.append(RvMadeItem(id=str(event.seq), seq=event.seq, at=at, made=_made(payload)))
        elif event.kind == "turn_guest" and payload.get("text_fr"):
            text = str(payload["text_fr"])
            items.append(RvGuestItem(
                id=str(event.seq),
                seq=event.seq,
                at=at,
                cast_id=str(payload.get("id") or ""),
                text_fr=text,
                move=payload.get("move") or "follow_up",
                position=payload.get("position") if payload.get("position") in {"for", "against", "moved"} else None,
                # The caption under an entering guest; absent when their line already says it.
                reason_fr=(payload.get("reason_fr") if payload.get("move") == "enter"
                           and payload.get("reason_fr") != text else None),
                reason=payload.get("reason") if payload.get("reason") in {"model_down", "knowledge_refused"} else None,
                glosses=_glosses(text, plan),
            ))
    return items


def _made(payload: dict[str, Any]) -> RvMade:
    return RvMade(
        kind=payload.get("kind") or "headline_choice",
        text_fr=str(payload.get("text_fr") or ""),
        contribution=[tuple(span) for span in payload.get("contribution") or []],
        learner_fr=payload.get("learner_fr"),
    )


def room_for(plan: SessionPlan, state: ConversationState) -> RvRoom:
    turns = max(1, plan.budget.turns)
    used = state.turns_used
    ratio = used / turns
    phase = "boucle" if ratio >= 1 else "bouclage" if ratio >= BOUCLAGE_RATIO else "open"
    return RvRoom(used=min(ROOM_LINES, (used * ROOM_LINES) // turns), phase=phase, remaining_turns=max(0, turns - used))


def beat_for(state: ConversationState) -> str:
    if state.closed:
        return "close"
    if state.current_artifact or _choices(state, "make") or _choices(state, "question_draft"):
        return "make"
    used = state.turns_used
    return "arrive" if used == 0 else "facts" if used == 1 else "pursue"


def support_view(plan: SessionPlan, state: ConversationState) -> RvSupport:
    support = current_support(plan, state)
    return RvSupport(
        glosses=support.glosses,
        translation=support.translation,
        reading_target_words=support.reading_target_words,
        vocab_target=support.vocab_target,
        level=state.support_level,
    )


def unshown_claims(dossier: EditorialDossier, state: ConversationState) -> int:
    """How many of the dossier's claims Romy has not put on the table yet."""

    shown = state.claims_shown
    return sum(1 for claim in dossier.claims if claim.id not in shown)


def quick_replies(state: ConversationState, room: RvRoom, *, unshown: int | None = None) -> list[RvQuickReply]:
    """The chips under the thread. «Plus» asks for another fact: once every claim is on the
    table (``unshown == 0``) it is not offered (2026-10-19: it only made Romy say again that
    the articles say no more); ``None`` (not counted) keeps it."""

    if state.closed:
        return []
    if state.turns_used == 0:
        return [QR_AGREE]
    more = [] if unshown == 0 else [QR_MORE]
    if room.phase != "open":
        return [] if state.current_artifact else more
    recent = [e for e in state.events if e.seq > _last_learner_seq(state)]
    if any(e.kind == "support_changed" for e in recent):
        return [QR_UNDERSTOOD, QR_SIMPLER]
    romy = [e for e in recent if e.kind == "turn_romy"]
    if romy and (romy[-1].payload.get("uncertainty_text") or romy[-1].payload.get("proposes_question")):
        return [QR_FORMULATE, *more]
    return more


def _last_learner_seq(state: ConversationState) -> int:
    learner = [e.seq for e in state.events if e.kind == "turn_learner"]
    return learner[-1] if learner else 0


def open_question(state: ConversationState) -> dict[str, Any] | None:
    unanswerable = [q for q in state.questions if not q.get("answerable")]
    return unanswerable[-1] if unanswerable else None


def _closing_of(state: ConversationState) -> RvClosing | None:
    closed = [e for e in state.events if e.kind == "closed"]
    if not closed or not closed[-1].payload.get("closing"):
        return None
    return RvClosing.model_validate(closed[-1].payload["closing"])


def session_view(loaded: Loaded) -> RvSessionView:
    row, dossier, plan, state = loaded.row, loaded.dossier, loaded.plan, loaded.state
    room = room_for(plan, state)
    angle = current_angle(dossier, plan, state)
    artifact = state.current_artifact
    language = _gloss_language_of(plan)
    return RvSessionView(
        id=str(row.id),
        week=week_view(row.week),
        status=row.status,  # type: ignore[arg-type]
        started_at=_iso(row.started_at),
        closed_at=_iso(row.closed_at) if row.closed_at else None,
        dossier=RvDossierView(
            id=dossier.id,
            title_fr=dossier.title_fr,
            summary_fr=dossier.summary_fr,
            topic=dossier.topic,  # type: ignore[arg-type]
            evergreen=dossier.evergreen,
            sources=[_source(dossier, s.id) for s in dossier.sources],
        ),
        plan=RvPlanView(
            band=plan.learner.band,  # type: ignore[arg-type]
            ui_language=plan.learner.ui_language,  # type: ignore[arg-type]
            gloss_language=language,  # type: ignore[arg-type]
            chosen_by=plan.chosen_by,
            angle=RvAngle(id=angle.id, fr=angle.fr, purpose=angle.purpose),
            support=support_view(plan, state),
            vocabulary=[
                RvGloss(fr=item.fr, gloss=item.gloss.get(language, ""), claim_id=item.claim_id) for item in plan.vocabulary
            ],
            make_options=served_make_options(plan),  # type: ignore[arg-type]
            budget=RvBudget(turns=plan.budget.turns, minutes=plan.budget.minutes),
        ),
        stage=stage_for(dossier, plan, state, db=object_session(row)),
        beat=beat_for(state),  # type: ignore[arg-type]
        room=room,
        thread=thread_items(dossier, plan, state),
        quick_replies=quick_replies(state, room, unshown=unshown_claims(dossier, state)),
        steer_to_make=room.phase != "open" and artifact is None and not state.closed and own_line(state),
        own_line=own_line(state),
        artifact=_made(artifact) if artifact else None,
        closing=_closing_of(state),
        why=_why_of(state),
        **_comptoir_fields(loaded),
    )


def choix_says(why: dict[str, Any] | None) -> bool:
    """Does a ``why`` record give a reason (integration 2026-11-22)? A fresh learner's has none
    (no due card, no rule yet, no interest): then the page and the session say nothing."""

    return bool(why and (why.get("due_words") or why.get("rule") or why.get("interest")))


def _why_of(state: ConversationState) -> Any:
    """«Papier · le choix»: the ``why`` record kept on the session's dossier choice, if any."""

    from app.schemas.revue import RvWhy

    for event in _choices(state, "dossier")[:1]:
        raw = event.payload.get("why")
        if isinstance(raw, dict) and choix_says(raw):
            try:
                return RvWhy.model_validate(raw)
            except ValueError:
                return None
    return None


def _comptoir_fields(loaded: Loaded) -> dict[str, Any]:
    """«Au comptoir»: ``mode`` and the player's view, for a session that started there."""

    from app.services.revue import comptoir_loop
    from app.services.revue.assignments import session_mode

    mode = session_mode(loaded.state)
    if mode == "fil" and loaded.dossier.fil is not None:
        from app.services.revue import fil_loop

        return {"mode": "fil", "fil": fil_loop.fil_view(loaded)}
    if mode in {"titre", "intox", "photo", "micro"} and getattr(loaded.dossier, mode) is not None:
        from app.services.revue import rubriques

        return {"mode": mode, mode: rubriques.loop(mode).view(loaded)}  # type: ignore[union-attr]
    if comptoir_loop.session_mode(loaded.state) != "comptoir" or loaded.dossier.comptoir is None:
        return {}
    return {"mode": "comptoir", "comptoir": comptoir_loop.comptoir_view(loaded)}


def served_make_options(plan: SessionPlan) -> list[str]:
    """The make kinds this plan offers: the ones of every band (the headline pick only at
    A1–A2), plus the plan's built ones."""

    planned = set(plan.activities.make_options)
    lower = plan.learner.band in LOWER_BANDS
    return [kind for kind in MAKE_KINDS
            if (kind in ALWAYS_MAKE or kind in planned) and (lower or kind not in LOWER_ONLY_MAKE)]


def _iso(value: datetime | None) -> str:
    if value is None:
        return ""
    if value.tzinfo is None:
        value = value.replace(tzinfo=UTC)
    return value.isoformat()


# ---------------------------------------------------------------------------
# The service
# ---------------------------------------------------------------------------


def _interests(user: Any) -> list[str]:
    return [part.strip().lower() for part in str(getattr(user, "interests", "") or "").split(",") if part.strip()]


def _interest_score(dossier: EditorialDossier, interests: list[str]) -> int:
    if not interests:
        return 0
    folded = {fold_keep_length(i) for i in interests}
    score = 2 * sum(1 for word in INTEREST_TOPICS.get(dossier.topic, ()) if word in folded)
    score += len(content_words(" ".join(interests)) & content_words(f"{dossier.title_fr} {dossier.summary_fr}"))
    return score


def _match_score(text: str, dossier: EditorialDossier) -> int:
    words = content_words(text)
    haystack = " ".join([dossier.title_fr, dossier.summary_fr, *(a.fr for a in dossier.angles),
                         *(p.name_fr for p in dossier.places)])
    return len(words & content_words(haystack))


def evidence_view(payload: dict[str, Any]) -> RvEvidence:
    """The wire's evidence from a stored ``evidence`` event (phase-1 events read as unscored)."""

    words = [
        RvWordEvidence(fr=str(row.get("fr") or ""), outcome=row.get("outcome") or "unscored",
                       capability_known=bool(row.get("capability_known")))
        for row in payload.get("word_outcomes") or []
        if isinstance(row, dict) and row.get("fr")
    ]
    fact_fit = payload.get("fact_fit")
    register = payload.get("register")
    return RvEvidence(
        outcome=payload.get("outcome") or "unscored",
        capability_known=bool(payload.get("capability_known")),
        grader=str(payload.get("rubric_version") or GRADER_ID),
        words=words,
        fact_fit=fact_fit if fact_fit in {"supported", "unsupported", "contradicted", "not_applicable"} else "not_applicable",
        register_note=register if register in {"ok", "vous_to_tu", "tu_to_vous"} else "ok",
        pending=bool(payload.get("pending")),
    )


def comprehension_lost(text: str, dossier: EditorialDossier) -> bool:
    """§5.3, phase 2: an unscored turn counts as a failed comprehension turn when it shows no
    grasp of the story — not a question, not one of Romy's quick replies, and not a single
    content word shared with the dossier (title, summary, claims, uncertainties, angles)."""

    stripped = (text or "").strip()
    if not stripped or stripped in _META_LINES or is_question(stripped):
        return False
    haystack = " ".join([dossier.title_fr, dossier.summary_fr, *(c.fr for c in dossier.claims),
                         *dossier.uncertainty_texts(), *(a.fr for a in dossier.angles)])
    words = content_words(stripped)
    return bool(words) and not (words & content_words(haystack))


def guest_voice(voice_row: dict[str, str]) -> dict[str, str]:
    """The guest's voice for a Papier line: the first sentence of their role and the first two
    of their personality (the season's plot and their names for the learner stay out, §10e.4)."""

    return {"role": _first_sentences(voice_row.get("role") or "", 1)[:220],
            "personality": _first_sentences(voice_row.get("personality") or "", 2)[:260]}


def _first_sentences(text: str, count: int) -> str:
    """The first ``count`` sentences, never cutting inside «…» or (…)."""

    depth, ends = 0, 0
    for index, char in enumerate(text):
        if char in "«(":
            depth += 1
        elif char in "»)":
            depth = max(0, depth - 1)
        elif char in ".!?" and depth == 0 and (index + 1 == len(text) or text[index + 1] == " "):
            ends += 1
            if ends == count:
                return text[: index + 1]
    return text


def repeats_earlier(line: str, earlier: Sequence[str], *, share: float = 0.6) -> bool:
    """§10e.4: a guest line whose content words are mostly those of one of their earlier lines."""

    words = content_words(line)
    if len(words) < 3:
        return False
    return any(len(words & content_words(previous)) >= share * len(words) for previous in earlier)


def angle_changed(state: ConversationState) -> bool:
    """§10e.3: the learner already moved Romy to the other angle once."""

    return any(e.payload.get("reason") == "learner_interest" for e in _choices(state, "angle"))


def question_proposed(state: ConversationState) -> bool:
    """§10e.3: Romy already proposed the reader question in this Papier."""

    return any(e.kind == "turn_romy" and e.payload.get("proposes_question") for e in state.events)


_PROPOSAL = re.compile(
    r"\b(on (la )?formule|je (te )?propose|on propose|on (la )?pose|question (aux|pour les|au|pour mes) lecteurs?"
    r"|lecteurs?|redaction|on (leur )?demande)\b"
)


def strip_proposal(text: str, proposal: str | None) -> str:
    """``text`` without the sentences that propose a reader question (a repeat, §10e.3)."""

    target = fold_keep_length(proposal or "").strip(" ?.!«»")
    kept = []
    for sentence in _sentences(text):
        folded = fold_keep_length(sentence)
        if (target and target in folded) or ("question" in folded and _PROPOSAL.search(folded)):
            continue
        kept.append(sentence)
    return " ".join(kept)


_SILENT = (
    "ne le disent pas", "ne disent pas", "ne le dit pas", "ne dit pas", "je n'ai rien", "n'en parlent pas",
    "n'en parle pas", "ne precisent pas", "ne le precisent pas", "on ne sait pas", "aucune source",
    "sont muettes", "je ne sais pas",
)


def says_sources_silent(text: str | None) -> bool:
    """Romy says the sources do not answer («les sources ne le disent pas», «je n'ai rien»…)."""

    folded = fold_keep_length(text)
    if any(marker in folded for marker in _SILENT):
        return True
    return any("les sources" in s and re.search(r"\b(ne|n'|rien|aucun\w*|pas)\b", s) for s in _sentences(folded))


def match_uncertainty(learner_text: str, reply_text: str, dossier: EditorialDossier):
    """§10e.2: the uncertainty the learner's question is about, by shared content words
    (the learner's words weigh double; the reply's count too), or None."""

    asked, said = content_words(learner_text), content_words(reply_text)
    best, best_score = None, 0
    for uncertainty in dossier.uncertainties:
        words = content_words(uncertainty.fr)
        if not (asked & words) and len(said & words) < 2:
            continue
        score = 2 * len(asked & words) + len(said & words)
        if score > best_score:
            best, best_score = uncertainty, score
    return best


@dataclass
class _ReplyJob:
    """Everything Romy's reply needs, built on the request thread; generation reads nothing else."""

    context: dict[str, Any]
    limit: int
    simplified: bool
    band: str
    shown: set[str]
    question_proposed: bool
    dossier: EditorialDossier
    position: SeasonPosition | None
    translation_language: str | None
    learner_text: str
    session_id: str
    #: 2026-10-18: the learner says they are lost (Romy retells ``lead``), or asks for more
    #: while a claim is left that the lead did not tell (``unheard``: Romy brings one);
    #: ``lead_translation`` is in ``translation_language``.
    lost: bool = False
    wants_more: bool = False
    unheard: frozenset[str] = frozenset()
    lead_fr: str = ""
    lead_translation: str | None = None


def _authored_reply(job: _ReplyJob, base: dict[str, Any]) -> dict[str, Any]:
    """2026-10-18: the line Romy says when the model, asked twice, still answered a lost
    learner «les sources ne le disent pas» or met «Plus» with no new fact: the story again
    in its simpler lead («Je reprends depuis le début.»), or «Il y a autre chose.» and the
    next fact the lead has not told, said in the line itself (at A1–A2 its card is folded)."""

    language = job.translation_language or ""
    if job.lost:
        text = f"{LOST_LEAD} {job.lead_fr}"
        lead_in = LOST_LEAD_TRANSLATIONS.get(language)
        translation = f"{lead_in} {job.lead_translation}" if lead_in and job.lead_translation else None
        cited: list[str] = []
        repaired = ["authored_lost"]
    else:
        claims = [c for c in job.context.get("claims") or [] if isinstance(c, dict) and c.get("id") in job.unheard]
        fresh = next((c for c in claims if c.get("kind") == "fact"), claims[0] if claims else None)
        text = f"{MORE_LEAD} {fresh['fr']}" if fresh else MORE_LEAD
        translation = None  # the claim has no translation of its own
        cited = [str(fresh["id"])] if fresh else []
        repaired = ["authored_more"]
    return {**base, "role": "reply", "text_fr": voice.french_typography(text), "translation": translation,
            "claims_cited": cited, "claims_restated": [], "answer_ids": cited,
            "shift": "simplify" if job.lost else None, "repaired": repaired}


@dataclass
class _GuestJob:
    """One guest line to write: who, which move, the context (DB reads done) and the rules' inputs."""

    guest_id: str
    move: str
    reason_fr: str | None
    enter: dict[str, Any] | None
    context: dict[str, Any]
    current: str | None
    learner_statement: bool
    band: str
    topic: str
    angle_purpose: str
    position: SeasonPosition | None
    session_id: str
    earlier_lines: list[str] = field(default_factory=list)


_POOL: ThreadPoolExecutor | None = None
_POOL_LOCK = threading.Lock()
_LATE: dict[tuple[str, int], Future] = {}


def _pool() -> ThreadPoolExecutor:
    global _POOL
    with _POOL_LOCK:
        if _POOL is None:
            _POOL = ThreadPoolExecutor(max_workers=12, thread_name_prefix="revue")
        return _POOL


def _remember_late(session_id: str, turn_seq: int, future: Future) -> None:
    with _POOL_LOCK:
        _LATE[(session_id, turn_seq)] = future


def _take_late(session_id: str, turn_seq: Any) -> Future | None:
    with _POOL_LOCK:
        return _LATE.pop((session_id, turn_seq), None) if isinstance(turn_seq, int) else None


def _pending_evidence() -> dict[str, Any]:
    """The turn's evidence while the critic is still out (§10e.8): unscored for now."""

    return {
        "rubric_version": grading.RUBRIC_ID, "capability_id": grading.CONVERSATION_CAPABILITY, "outcome": "unscored",
        "capability_known": False, "correct": None, "words": [], "words_used": [], "word_outcomes": [],
        "fact_fit": "not_applicable", "register": "ok", "band_fit": "at", "scorer": "pending", "scored": True,
        "cost_usd": 0.0, "prompt_version": grading.CRITIC_PROMPT_VERSION,
    }


class RevueEncounter:
    """One learner's Revue, end to end. Every method commits what it appends."""

    def __init__(
        self,
        db: Session,
        provider: RevueProvider | None = None,
        scorer: grading.RubricScorer | None = None,
        desk: Any = None,
    ) -> None:
        self.db = db
        self.provider = provider or default_provider()
        self.scorer = scorer or scorer_for(self.provider)
        #: «Au comptoir»: the takes desk for a story the morning did not write (``ask_json``).
        self.desk = desk
        #: «Papier · le choix»: the learner's focus (read once per request) and each ranked
        #: story's ``why`` record, while ``REVUE_PEDAGOGY_PICK_ENABLED`` is on.
        self._focus: dict[Any, Any] = {}
        self._whys: dict[str, dict[str, Any]] = {}
        #: the same, for one rubric of a story (``why_for(…, key=…)``), and what scores it.
        self._whys_by_key: dict[tuple[str, str], dict[str, Any]] = {}
        self._ranked_dossiers: dict[str, EditorialDossier] = {}
        self._ranked_focus: Any = None

    def _comptoir_desk(self) -> Any:
        """The takes desk a session start may call: the injected one, the real one beside a
        real provider, none beside the deterministic provider (dev, the walk: no call)."""

        if self.desk is None and isinstance(self.provider, OpenAIRevueProvider):
            from app.services.revue.comptoir import desk_provider

            self.desk = desk_provider()
        return self.desk

    # -- entry -------------------------------------------------------------

    def _sessions(self, user: Any, *, week: str | None = None, status: str | None = None) -> list[RevueSession]:
        query = select(RevueSession).where(RevueSession.user_id == user.id)
        if week is not None:
            query = query.where(RevueSession.week == week)
        if status is not None:
            query = query.where(RevueSession.status == status)
        return list(self.db.scalars(query.order_by(RevueSession.started_at.desc())))

    def _topic_last_seen(self, user: Any) -> dict[str, float]:
        seen: dict[str, float] = {}
        for row in self._sessions(user, status="closed")[:60]:
            topic = None
            for event in (row.state or {}).get("events") or []:
                payload = event.get("payload") or {}
                if event.get("kind") == "choice" and payload.get("kind") == "dossier":
                    topic = (payload.get("snapshot") or {}).get("topic")
                    break
            stamp = (row.closed_at or row.started_at)
            if topic and stamp is not None:
                ts = (stamp if stamp.tzinfo else stamp.replace(tzinfo=UTC)).timestamp()
                seen[topic] = max(seen.get(topic, 0.0), ts)
        return seen

    def focus(self, user: Any) -> Any:
        """«Papier · le choix»: what ``user`` needs today (``choix.focus_for``), read once."""

        from app.services.revue import choix

        if user.id not in self._focus:
            self._focus[user.id] = choix.focus_for(self.db, user, last_seen=self._topic_last_seen(user))
        return self._focus[user.id]

    def why_for(self, dossier_id: str, key: str | None = None) -> dict[str, Any] | None:
        """The ``why`` record of a story ranked by pedagogy, ``None`` with the switch off.

        ``key``: the reason for that one rubric — what its card deals or its session plays —
        scored over the French the learner meets there (real-data run 2026-11-22: a card dealt
        «Le titre» promised words only the counter's takes held)."""

        if key is None or dossier_id not in self._whys:
            return self._whys.get(dossier_id)
        cached = self._whys_by_key.get((dossier_id, key))
        if cached is None:
            from app.services.revue import choix

            dossier, focus = self._ranked_dossiers.get(dossier_id), self._ranked_focus
            if dossier is None or focus is None:
                return self._whys.get(dossier_id)
            cached = choix.score(dossier, focus, keys=[key], last_topic=choix.last_topic_of(focus)).why
            self._whys_by_key[(dossier_id, key)] = cached
        return cached

    def _pedagogy_ranked(self, user: Any, dossiers: list[EditorialDossier]) -> list[EditorialDossier]:
        """«Papier · le choix» (``REVUE_PEDAGOGY_PICK_ENABLED``): best for this learner today
        first (due words, the day's rule, interests, the last topic set back); the stories that
        can be played — an offered assignment, or the regulars' takes — ahead of the rest."""

        from app.services.revue import assignments, choix
        from app.services.revue.comptoir import comptoir_enabled

        focus = self.focus(user)
        on = assignments.assignments_enabled()
        keys: dict[str, list[str]] = {}

        def keys_of(dossier: EditorialDossier) -> list[str]:
            if dossier.id not in keys:
                if on:
                    keys[dossier.id] = assignments.available(self._material(dossier, dossier.comptoir))
                elif comptoir_enabled() and dossier.comptoir is not None:
                    keys[dossier.id] = ["comptoir"]
                else:
                    keys[dossier.id] = []
            return keys[dossier.id]

        playable = (lambda d: bool(keys_of(d))) if on or comptoir_enabled() else None
        scored = choix.rank(dossiers, focus, keys_of=keys_of, playable=playable)
        self._whys = {row.dossier.id: row.why for row in scored}
        self._whys_by_key = {}
        self._ranked_dossiers = {row.dossier.id: row.dossier for row in scored}
        self._ranked_focus = focus
        return [row.dossier for row in scored]

    def ranked(self, user: Any, week: str) -> tuple[list[EditorialDossier], str]:
        dossiers = _kiosk(week, self.db)
        if not dossiers:
            return [], "first"
        from app.services.revue.choix import pedagogy_enabled

        if pedagogy_enabled():
            ordered = self._pedagogy_ranked(user, dossiers)
            from app.services.revue.weekly import is_daily_period

            if is_daily_period(week):
                from app.services.revue.daily import deal_daily

                ordered = deal_daily(self.db, user, week, ordered)
            top = self._whys.get(ordered[0].id) if ordered else None
            reason = "interests" if top and top.get("interest") else "first"
            return ordered, reason
        last_seen = self._topic_last_seen(user)
        interests = _interests(user)
        keyed = [
            ((last_seen.get(d.topic, 0.0), -_interest_score(d, interests), index), d)
            for index, d in enumerate(dossiers)
        ]
        keyed.sort(key=lambda pair: pair[0])
        from app.services.revue.comptoir import comptoir_enabled

        if comptoir_enabled():
            # «Au comptoir»: the stories the regulars argue about come first (a stable sort).
            keyed.sort(key=lambda pair: pair[1].comptoir is None)
        ordered = [d for _, d in keyed]
        reason = "first"
        if len(keyed) > 1:
            (seen_a, interest_a, _), (seen_b, interest_b, _) = keyed[0][0], keyed[1][0]
            if seen_a < seen_b:
                reason = "topic_least_recent"
            elif interest_a < interest_b:
                reason = "interests"
        from app.services.revue.weekly import is_daily_period

        if is_daily_period(week):
            # «Papier · les rendez-vous»: that morning's stories first, never one already played.
            from app.services.revue.daily import deal_daily

            dealt = deal_daily(self.db, user, week, ordered)
            if not dealt or not ordered or dealt[0].id != ordered[0].id:
                reason = "first"
            ordered = dealt
        return ordered, reason

    def week_offer(self, user: Any, week: str | None = None, *, stage: bool = False) -> RvOffer:
        """``stage``: what the daily session («Le jour») can play, the stories the regulars argue
        about and nothing dealt otherwise; a Papier open in another rubric leaves nothing to offer."""

        from app.services.revue.assignments import session_mode

        week = week or current_period()
        ordered, reason = self.ranked(user, week)
        if stage:
            ordered = [d for d in ordered if d.comptoir is not None] or self._spares(user, week)
        cards = [self._card_for(user, d, key="comptoir" if stage else None) for d in ordered[:3]]
        resume = None
        filed = None
        rows = self._sessions(user, week=week)
        closed = [row for row in rows if row.status == "closed"]
        first_closed = min(closed, key=lambda r: (r.closed_at or r.started_at)).id if closed else None
        for row in rows:
            if not (row.status == "active" or row.id == first_closed):
                continue
            loaded = load(row)
            if stage and row.status == "active" and session_mode(loaded.state) != "comptoir":
                cards = []
                continue
            if row.status == "active" and resume is None:
                question = open_question(loaded.state)
                resume = RvResume(
                    session_id=str(row.id),
                    dossier_id=row.dossier_id,
                    title_fr=loaded.dossier.title_fr,
                    started_at=_iso(row.started_at),
                    beat=beat_for(loaded.state),  # type: ignore[arg-type]
                    open_question_fr=str(question["text"]) if question else None,
                )
            elif row.status == "closed" and row.id == first_closed:
                # §12.2: a second Papier in the period counts for evidence but never moves "filed".
                closing = _closing_of(loaded.state)
                artifact = loaded.state.current_artifact
                filed = RvFiled(
                    session_id=str(row.id),
                    dossier_id=row.dossier_id,
                    title_fr=loaded.dossier.title_fr,
                    closed_at=_iso(row.closed_at),
                    made=_made(artifact) if artifact else None,
                    dispatch=closing.dispatch if closing else None,
                )
        return RvOffer(
            week=week_view(week),
            recommended=cards[0] if cards else None,
            recommended_reason=reason,  # type: ignore[arg-type]
            alternatives=cards[1:3],
            evergreen_only=bool(cards) and all(d.evergreen for d in ordered[:3]),
            resume=resume,
            filed=filed,
            **({} if stage else self._front_page(user, ordered, cards, week)),
        )

    def _spares(self, user: Any, week: str) -> list[EditorialDossier]:
        """What the daily session plays on a day without a new story the regulars argue about: one of
        the last two weeks the learner has not played, else one of the season's own."""

        from app.services.revue.daily import played_ids
        from app.services.revue.weekly import is_daily_period, spares_for_day, week_of_period

        played = played_ids(self.db, user.id)
        older = spares_for_day(week, self.db) if is_daily_period(week) else []
        stories: dict[str, EditorialDossier] = {}
        for dossier in [*older, *evergreens_for_week(week_of_period(week))]:
            stories.setdefault(dossier.id, dossier)
        return [d for d in stories.values() if d.comptoir is not None and d.id not in played]

    def _front_page_rubric(self, user: Any, week: str, ordered: list[EditorialDossier], dossier_id: str) -> str | None:
        """The rubric the front page shows ``dossier_id`` in, when there is a front page."""

        from app.services.revue import choix

        if not choix.choice_enabled():
            return None
        cards = [self._card_for(user, d) for d in ordered[:3]]
        page = self._front_page(user, ordered, cards, week).get("choices") or []
        card = next((c for c in page if c.dossier_id == dossier_id), None)
        return card.assignment.key if card is not None and card.assignment is not None else None

    def _front_page(self, user: Any, ordered: list[EditorialDossier], cards: list[RvStoryCard], week: str) -> dict[str, Any]:
        """«Papier · le choix» (``REVUE_CHOICE_ENABLED``): the offer's ``choices`` — up to three
        stories from the top of the ranking, different rubrics where possible, each with its
        ``why`` — and the language their lines are said in. Off: nothing (the offer as before)."""

        from app.schemas.revue import RvWhy
        from app.services.journey_contracts import normalize_control_language
        from app.services.revue import choix

        if not choix.choice_enabled():
            return {}
        from app.services.revue import assignments
        from app.services.revue.weekly import PARIS, is_daily_period

        pool = [*cards, *(self._card_for(user, d) for d in ordered[len(cards):CHOICE_POOL])]
        if any(card.assignment is not None for card in pool):
            # a story no offered assignment carries would be a chat: never on the front page
            pool = [card for card in pool if card.assignment is not None]
        # Mixed desks (integration 2026-11-22): each story is dealt on its own, and on the real
        # stack the counter came up three times. The other rubrics a story carries stand behind
        # its dealt one, so the page can show it in «Le titre» when that makes the page mixed.
        by_id = {d.id: d for d in ordered[:CHOICE_POOL]}
        variants = list(pool)
        if assignments.assignments_enabled():
            for card in pool:
                dossier = by_id.get(card.dossier_id)
                if dossier is None or card.assignment is None:
                    continue
                for key in assignments.available(self._material(dossier, dossier.comptoir)):
                    if key != card.assignment.key:
                        variants.append(self._card_for(user, dossier, key=key))

        def rubric(card: RvStoryCard) -> str | None:
            return card.assignment.key if card.assignment is not None else None

        picked = choix.front_page(variants, rubric=rubric, topic=lambda card: card.topic,
                                  identity=lambda card: card.dossier_id)
        choices = []
        for card in picked:
            # The reason of the rubric the card deals: its words, its rule, in that French.
            why = self.why_for(card.dossier_id, key=rubric(card))
            # A record with nothing in it says nothing (a fresh learner: no due card, no rule yet).
            choices.append(card.model_copy(update={"why": RvWhy.model_validate(why)}) if choix_says(why) else card)
        # The masthead's day is the server's: the daily period's own, else today in Paris.
        edition = week if is_daily_period(week) else datetime.now(UTC).astimezone(PARIS).date().isoformat()
        return {"choices": choices, "why_language": normalize_control_language(user_mother_tongue(user)),
                "edition_date": edition}

    def match(self, user: Any, text: str, week: str | None = None) -> RvMatchResult:
        week = week or current_period()
        ordered, _ = self.ranked(user, week)
        best = self._best_match(text, ordered)
        if best is not None:
            return RvMatchResult(match=best.id)
        title = ordered[0].title_fr if ordered else ""
        return RvMatchResult(match=None, romy_line_fr=NOTHING_ELSE_LINE.format(title=title) if title else None)

    @staticmethod
    def _best_match(text: str, dossiers: list[EditorialDossier]) -> EditorialDossier | None:
        scored = [(_match_score(text, d), -index, d) for index, d in enumerate(dossiers)]
        scored = [row for row in scored if row[0] > 0]
        return max(scored, key=lambda row: (row[0], row[1]))[2] if scored else None

    # -- start ---------------------------------------------------------------

    def start(
        self,
        user: Any,
        week: str | None = None,
        dossier_id: str | None = None,
        free_request: str | None = None,
        angle_id: str | None = None,
        assignment: str | None = None,
    ) -> RevueSession:
        week = week or current_period()
        rows = self._sessions(user, week=week)
        for row in rows:
            if row.status == "active":
                raise RevueError(409, "revue_session_active", session_id=str(row.id))
        closed = [row for row in rows if row.status == "closed"]
        if closed and (not dossier_id or any(row.dossier_id == dossier_id for row in closed)):
            # §12.2: the period's Papier is filed. A second one is a deliberate pick of another
            # story (the chip, «Autre sujet ?»): it counts for evidence and leaves "filed" alone.
            first = min(closed, key=lambda r: (r.closed_at or r.started_at))
            raise RevueError(409, "revue_week_filed", session_id=str(first.id))

        ordered, _ = self.ranked(user, week)
        request_miss: str | None = None
        chosen_by = "recommended"
        if dossier_id:
            dossier = next((d for d in ordered if d.id == dossier_id), None)
            if dossier is None and assignment == "comptoir":
                dossier = next((d for d in self._spares(user, week) if d.id == dossier_id), None)
            if dossier is None:
                raise RevueError(404, "revue_dossier_not_found", dossier_id=dossier_id)
            chosen_by = "learner"
        elif free_request and free_request.strip():
            dossier = self._best_match(free_request, ordered)
            if dossier is not None:
                chosen_by = "learner"
            elif ordered:
                dossier = ordered[0]
                request_miss = NOTHING_ELSE_LINE.format(title=dossier.title_fr)
            else:
                dossier = None
        else:
            dossier = ordered[0] if ordered else None
        if dossier is None:
            raise RevueError(404, "revue_dossier_not_found", dossier_id=dossier_id or "")
        if angle_id and dossier.angle_by_id(angle_id) is None:
            raise RevueError(404, "revue_dossier_not_found", dossier_id=dossier.id, angle_id=angle_id)

        spent_before = self._spent()
        takes, desk_cost = self._takes_at_start(dossier, week)
        if assignment is None and dossier_id:
            # «Papier · le choix»: a story picked from the front page plays the rubric it showed
            # there, even when the client does not say it.
            assignment = self._front_page_rubric(user, week, ordered, dossier.id)
        takes, dealt = self._deal(user, dossier, takes, wanted=assignment)
        # «Papier · le choix»: why pedagogy offered this story, kept on the dossier choice — the
        # reason of the rubric the session plays («Au comptoir» when only takes are dealt).
        played = dealt[0] if dealt is not None else ("comptoir" if takes is not None else None)
        why = self.why_for(dossier.id, key=played)
        picked = {"why": why} if why is not None else {}
        plan = self._plan(user, dossier, angle_id=angle_id, chosen_by=chosen_by)
        state = ConversationState()
        if dealt is not None:
            # «Le fil», «Le titre», «L'intox express» (2026-11-20): the dealt assignment is
            # fixed here for the session's life; only its own material is snapshotted.
            mode, material = dealt
            others = {"comptoir", *ASSIGNMENT_FIELDS} - {mode}
            state.append("choice", kind="dossier", dossier_id=dossier.id, chosen_by=chosen_by,
                         free_request=(free_request or None), mode=mode, **picked,
                         snapshot=dossier.model_copy(update={mode: material}).model_dump(mode="json", exclude=others),
                         cost_usd=round(self._spent() - spent_before + desk_cost, 6),
                         prompt_version=VOCABULARY_PROMPT_VERSION)
        elif takes is not None:
            # «Au comptoir» (WP-119, 2026-10-19): the mode is fixed here for the session's life.
            state.append("choice", kind="dossier", dossier_id=dossier.id, chosen_by=chosen_by,
                         free_request=(free_request or None), mode="comptoir", **picked,
                         snapshot=dossier.model_copy(update={"comptoir": takes}).model_dump(
                             mode="json", exclude=set(ASSIGNMENT_FIELDS)),
                         cost_usd=round(self._spent() - spent_before + desk_cost, 6),
                         prompt_version=VOCABULARY_PROMPT_VERSION)
        else:
            state.append("choice", kind="dossier", dossier_id=dossier.id, chosen_by=chosen_by,
                         free_request=(free_request or None), **picked,
                         snapshot=dossier.model_dump(mode="json", exclude={"comptoir", *ASSIGNMENT_FIELDS}),
                         cost_usd=round(self._spent() - spent_before + desk_cost, 6),
                         prompt_version=VOCABULARY_PROMPT_VERSION)
            self._arrive(state, dossier, plan, request_miss=request_miss)

        row = RevueSession(
            id=uuid.uuid4(),
            user_id=user.id,
            week=week,
            dossier_id=dossier.id,
            plan=plan.model_dump(mode="json"),
            state=state.to_json(),
            status="active",
            started_at=datetime.now(UTC),
        )
        self.db.add(row)
        try:
            self.db.commit()
        except IntegrityError as exc:  # a concurrent start won the partial unique index
            self.db.rollback()
            existing = next((r for r in self._sessions(user, week=week) if r.status == "active"), None)
            raise RevueError(409, "revue_session_active", session_id=str(existing.id) if existing else "") from exc
        self.db.refresh(row)
        return row

    def _spent(self) -> float:
        # This thread's spend: a critic still running in the pool never lands on a request's event.
        return meter(self.provider)

    def _takes_at_start(self, dossier: EditorialDossier, period: str) -> tuple[Any, float]:
        """«Au comptoir»: the takes a new session plays, and what a desk call cost; ``None``
        (a chat) while the switch is off, or when the story has none and the desk refused,
        skipped or failed."""

        from app.services.revue.comptoir import comptoir_enabled, takes_at_start

        if not comptoir_enabled():
            return None, 0.0
        try:
            return takes_at_start(self.db, dossier, period, provider=self._comptoir_desk())
        except Exception as exc:  # noqa: BLE001 - never lose a start to the desk: a chat
            logger.bind(dossier=dossier.id).warning("revue comptoir: takes at start failed ({}); a chat", exc)
            return None, 0.0

    def _deal(self, user: Any, dossier: EditorialDossier, takes: Any, *, wanted: str | None = None) -> tuple[Any, Any]:
        """«Le Papier · les rubriques» (2026-11-20): the takes, or the dealt assignment and its
        material (``(mode, material)``), the new session plays. Off
        (``REVUE_ASSIGNMENTS_ENABLED``): the takes as before and nothing dealt. On: the dealer
        (``assignments.deal``) picks one assignment the story carries that is not the shape of
        the learner's last two Papiers; the others' material is dropped."""

        from app.services.revue import assignments

        if not assignments.assignments_enabled():
            return takes, None
        material = self._material(dossier, takes)
        if wanted is not None:
            # «Papier · le choix»: the rubric the front page showed is the one played.
            if wanted not in assignments.available(material):
                raise RevueError(409, "revue_assignment_unavailable", dossier_id=dossier.id, assignment=wanted)
            dealt: str | None = wanted
        else:
            dealt = self._dealt(user, material)
        if dealt == "comptoir":
            return takes, None
        if dealt is None:
            return None, None
        return None, (dealt, assignments.dealt_material(material, dealt))

    def _material(self, dossier: EditorialDossier, takes: Any) -> Any:
        """What ``dossier`` carries for the dealer: the takes, the wire, the headlines, the
        statements. The start and the chooser's card deal over the same material."""

        from app.services.revue import assignments
        from app.services.revue.fil import wire_of
        from app.services.revue.intox import intox_of
        from app.services.revue.micro import micro_of
        from app.services.revue.photo import photo_of, story_pictures
        from app.services.revue.titre import titre_of

        return assignments.Material(dossier=dossier, takes=takes, wire=wire_of(dossier),
                                    titre=titre_of(dossier), intox=intox_of(dossier),
                                    photo=photo_of(dossier), micro=micro_of(dossier),
                                    pictures=tuple(story_pictures(self.db, dossier)))

    def _dealt(self, user: Any, material: Any) -> str | None:
        """The assignment ``user`` is dealt on ``material``'s story (``assignments.deal``)."""

        from app.services.revue import assignments, choix

        recent = assignments.recent_modes(self._sessions(user))
        offered = assignments.available(material)
        # «Papier · le choix»: the assignment whose material exercises the day's rule goes first.
        prefer = None
        if choix.pedagogy_enabled():
            dossier = material.dossier
            if material.takes is not None and dossier.comptoir is None:
                dossier = dossier.model_copy(update={"comptoir": material.takes})
            prefer = choix.prefer(offered, dossier, self.focus(user))
        return assignments.deal(offered, recent, seed=assignments.seed_for(user.id, material.dossier.id),
                                **({"prefer": prefer} if prefer else {}))

    def _card_for(self, user: Any, dossier: EditorialDossier, key: str | None = None) -> RvStoryCard:
        """The chooser's card, as the session will play: a story dealt «Le fil», «Le titre»,
        «L'intox express» (or the chat) carries no «question du jour» and no regulars, so the
        card never promises the counter (seen in a browser, 2026-11-20). The same material as
        the start (``_material``). Switch off: today's card."""

        from app.schemas.revue import RvCardAssignment
        from app.services.revue import assignments

        card = story_card(dossier, self.db)
        if not assignments.assignments_enabled():
            return card
        # ``key``: the front page shows the story in another rubric it carries (mixed desks).
        dealt = key or self._dealt(user, self._material(dossier, dossier.comptoir))
        row = assignments.assignment(dealt) if dealt else None
        # the chooser names the assignment dealt (2026-11-21), the counter's included
        named = {"assignment": RvCardAssignment(key=row.key, name_fr=row.name_fr)} if row is not None else {}
        if dealt == "comptoir" or card.question_fr is None:
            return card.model_copy(update=named)
        return card.model_copy(update={"question_fr": None, "cast": None, **named})

    def _plan(self, user: Any, dossier: EditorialDossier, *, angle_id: str | None, chosen_by: str) -> SessionPlan:
        from app.services.chrome_language import level_band, user_chrome_language
        from app.services.journey_contracts import normalize_control_language

        band = policy.normalize_band(level_band(getattr(user, "cefr_estimate", None)) or "A1")
        learner = LearnerContext(band=band, ui_language=user_chrome_language(user), interests=_interests(user))
        plan = plan_for(dossier, learner, angle_id=angle_id, chosen_by=chosen_by,  # type: ignore[arg-type]
                        place_known_plate=_known_plate)
        site = stage_for(dossier, db=self.db)
        must: list[str] = []
        if site.plate_kind == "story" and dossier.visual is not None:
            # §8.4: the story's own picture is the plate La Carte and the review show with these
            # words; its words lead the vocabulary, and «La légende» joins the make options
            # (written at every band since 2026-10-23; the builder's decoys are A1–A2's fallback).
            plan.stage.plate_url = site.plate_url
            must = [word.fr for word in dossier.visual.words]
            plan.activities.make_options = [*plan.activities.make_options, "caption"]
        elif plan.stage.plate_url is None:
            # Phase 1: known plates only — the place's nearest season plate stands in (§8.1).
            plan.stage.plate_url = site.plate_url
        gloss_language = normalize_control_language(user_mother_tongue(user))
        plan.vocabulary = self._vocabulary(dossier, plan.support.vocab_target, gloss_language, must=must)
        return plan.validate_against(dossier)

    def _vocabulary(self, dossier: EditorialDossier, count: int, language: str, *, must: Sequence[str] = ()) -> list[VocabItem]:
        """The plan's 5/7 words (§10e.5): the words the story's picture shows first (``must``,
        §8.4: in its claims since the build), then the provider's picks through
        :func:`session.vocabulary_form` (no proper noun, contraction, number or short token;
        a contraction becomes its article), catalogue words first so a correct use can be
        credited; topped up from the claims, then from the summary."""

        claims = [{"id": c.id, "fr": c.fr} for c in [*dossier.facts(), *dossier.interpretations(), *dossier.forecasts()]]
        by_id = dossier.claims_by_id()
        prefer = catalogue_words_in(claims)
        rows: list[dict[str, str]] = []
        try:
            extra = {"must": list(must)} if must else {}  # a provider from before §8.4 takes no ``must``
            rows = list(self.provider.vocabulary(claims=claims, count=count, language=language, prefer=prefer, **extra))
        except Exception as exc:  # noqa: BLE001
            logger.warning("revue: vocabulary provider failed ({}); authored extraction", exc)
        items: list[VocabItem] = []
        seen: set[str] = set()

        def add(fr: str, gloss: str, claim_id: str, *, from_summary: bool = False) -> None:
            claim = by_id.get(claim_id)
            if claim is None or len(items) >= count:
                return
            form = vocabulary_form(fr, dossier.summary_fr if from_summary else claim.fr)
            if not form:
                return
            key = _stem_key(form)
            if key in seen or not (from_summary or appears_in(claim.fr, form)):
                return
            seen.add(key)
            items.append(VocabItem(fr=form, gloss={language: gloss.strip()} if gloss.strip() else {}, claim_id=claim_id))

        cleaned = [row for row in rows if isinstance(row, dict)]
        glossed = {_stem_key(str(row.get("fr") or "")): str(row.get("gloss") or "") for row in cleaned}
        for fr in must:
            claim_id = visual_word_claim(fr, dossier)
            if claim_id is not None:
                add(fr, glossed.get(_stem_key(fr), ""), claim_id)
        cleaned.sort(key=lambda row: not _catalogue_known(vocabulary_form(str(row.get("fr") or "")) or ""))
        for row in cleaned:
            add(str(row.get("fr") or ""), str(row.get("gloss") or ""), str(row.get("claim_id") or ""))
        # Top up with nouns that come with their article: from the claims, then the summary; a
        # bare word (a conjugated verb, an adjective) only when nothing else is left.
        summary = [{"id": claims[0]["id"], "fr": dossier.summary_fr}] if claims else []
        for source, strict, from_summary in ((claims, True, False), (summary, True, True), (claims, False, False)):
            if len(items) >= count:
                break
            for row in extract_vocabulary(source, count * 3, strict=strict):
                add(row["fr"], "", row["claim_id"], from_summary=from_summary)
        return items

    def _arrive(self, state: ConversationState, dossier: EditorialDossier, plan: SessionPlan, *, request_miss: str | None) -> None:
        place = next((p for p in dossier.places if p.id == plan.stage.place_id), dossier.places[0])
        stage = stage_for(dossier, plan, db=self.db)
        # One line: where and when. The lead says what happened, right under it (a second line
        # pushed Romy's question under the fold on a phone).
        narration = [dateline(dossier, place)]
        place_note = None if stage.place_is_real else f"Ce n'est pas vraiment {_lower_first(place.name_fr)}, hein… mais on fait comme si."
        angle = dossier.angle_by_id(plan.angle_id) or dossier.angles[0]
        purpose = angle.purpose if angle.purpose in PURPOSE_LINES else "understand_change"
        # 2026-10-18: the story is told before anyone talks, at the learner's band, with its
        # translation where the band has the translate button.
        lead = dossier.lead_for(plan.learner.band)
        language = _gloss_language_of(plan) if current_support(plan, state).translation != "none" else None
        # §8.4: on the story's own picture, Romy points at what it shows, with its words.
        look = look_line(dossier) if stage.plate_kind == "story" else None
        state.append("turn_romy", beat="arrive", role="purpose", narration=narration, place_note=place_note,
                     request_miss=request_miss, look_fr=look, text_fr=PURPOSE_LINES[purpose],
                     translation=PURPOSE_TRANSLATIONS[purpose].get(language or ""),
                     summary_fr=lead.fr, summary_translation=lead.translation(language or ""))

    # -- a turn ----------------------------------------------------------------

    def _owner(self, row: RevueSession) -> Any:
        from app.db.models.user import User

        return self.db.get(User, row.user_id)

    def _save(self, loaded: Loaded) -> None:
        loaded.row.state = loaded.state.to_json()
        loaded.row.updated_at = datetime.now(UTC)
        self.db.add(loaded.row)
        self.db.commit()

    def turn(self, row: RevueSession, learner_text: str, *, mode: str = "text", client_turn_id: str | None = None) -> RvTurnResult:
        loaded = load(row)
        state, plan, dossier = loaded.state, loaded.plan, loaded.dossier
        if row.status != "active" or state.closed:
            raise RevueError(409, "revue_session_closed")
        _require_chat(loaded)

        learner_turns = [e for e in state.events if e.kind == "turn_learner"]
        if client_turn_id and learner_turns and learner_turns[-1].payload.get("client_turn_id") == client_turn_id:
            return self._turn_result(loaded, since=learner_turns[-1].seq)

        # §10e.8: a critic that answered after its own turn's 2 s lands now, before this turn.
        self._settle_evidence(loaded)

        text = re.sub(r"\s+", " ", learner_text or "").strip()
        before = state.turns_used
        budget = max(1, plan.budget.turns)
        phase_before = room_for(plan, state).phase
        shown_before = self._shown_claims(loaded)
        learner_event = state.append("turn_learner", text_fr=text, mode=mode, client_turn_id=client_turn_id)
        question = is_question(text)
        lexical_breakdown = is_incomprehension(text)

        # Simplify on breakdown (§5.3), decided before the reply when the learner says so.
        simplified = False
        if lexical_breakdown and plan.support.simplify_on_breakdown and self._breakdown_streak(state) >= 1:
            state.append("support_changed", level=state.support_level + 1, reason="breakdown")
            simplified = True

        # §10e.8: with a provider that can run calls side by side, the critic starts now and
        # Romy's reply and the guest's line run in parallel; DB work stays on this thread.
        concurrent = bool(getattr(self.provider, "concurrent", False))
        rubric = self._rubric(loaded, kind="respond", claims=shown_before)
        critic_future: Future | None = None
        if concurrent and grading.needs_critic(rubric, text):
            critic_future = _pool().submit(self._score, rubric, text)

        shift = None
        if before >= budget:
            # The column is full: no model call, the question is kept for next week.
            state.append("turn_romy", beat="pursue", role="fallback", reason="budget", text_fr=KEPT_LINE, kept=True)
            answerable = False
            uncertainty_text = None
        else:
            owner = self._owner(row)
            position = season_position(self.db, owner)
            world = knowledge.learner_world(self.db, owner)
            reply_job = self._reply_job(loaded, text, position=position, simplified=simplified,
                                        knowledge_context=self._knowledge(loaded, owner, position, world, [ROMY_ID]))
            # A guest with a reason (§7) — in ``pursue`` only: the turn after the facts.
            guest_job = (self._guest_job(loaded, owner, text, position=position, world=world)
                         if before >= 1 else None)
            if concurrent and guest_job is not None:
                reply_future = _pool().submit(self._generate_reply, reply_job)
                guest_future = _pool().submit(self._generate_guest, guest_job)
                outcome, guest_out = reply_future.result(), guest_future.result()
            else:
                outcome = self._generate_reply(reply_job)
                guest_out = self._generate_guest(guest_job) if guest_job is not None else None

            shift = outcome["shift"]
            shift_refused = None
            angle_to = None
            if shift == "angle":
                angle_to, why = self._angle_change(loaded, text)
                if angle_to is None:
                    shift, shift_refused = None, why
            new_claims = list(outcome["claims_cited"])
            if not state.claims_shown and not new_claims:
                # The facts beat: Romy puts what she is sure of on the table (§5.3). The facts
                # need no generation, so they come even when her line is the authored one.
                new_claims = [c.id for c in dossier.facts()[:FACTS_ON_ENTRY]] or [c.id for c in dossier.claims[:FACTS_ON_ENTRY]]
            uncertainty_text = outcome["uncertainty_text"]
            state.append(
                "turn_romy",
                beat="facts" if before == 0 else "pursue",
                role=outcome["role"],
                reason=outcome.get("reason"),
                text_fr=outcome["text_fr"],
                translation=outcome["translation"],
                claims_cited=outcome["claims_cited"],
                claims_restated=outcome["claims_restated"],
                uncertainty_id=outcome["uncertainty_id"],
                uncertainty_index=outcome["uncertainty_index"],
                uncertainty_text=uncertainty_text,
                uncertainty_matched=outcome["uncertainty_matched"],
                proposes_question=outcome["proposes_question"],
                shift=shift,
                shift_refused=shift_refused,
                attempts=outcome["attempts"],
                refused=outcome["refused"],
                repaired=outcome["repaired"],
                regenerated_for=outcome["regenerated_for"],
                cost_usd=outcome["cost_usd"],
                prompt_version=REPLY_PROMPT_VERSION,
                seconds=outcome["seconds"],
            )
            if new_claims:
                state.append("claim_shown", claim_ids=new_claims)
            answerable = bool(outcome["answer_ids"]) and not uncertainty_text and outcome["role"] != "fallback"
            if guest_job is not None and guest_out is not None:
                self._record_guest(loaded, guest_job, guest_out, learner_seq=learner_event.seq)
            if angle_to is not None:
                state.append("choice", kind="angle", angle_id=angle_to, reason="learner_interest")

        if question:
            state.append("question_raised", text=text, answerable=answerable, uncertainty_text=uncertainty_text,
                         turn_seq=learner_event.seq, kept=before >= budget)

        pending = False
        if critic_future is not None:
            try:
                evidence = critic_future.result(timeout=CRITIC_WAIT_SECONDS)
            except FutureTimeout:
                pending = True
                _remember_late(str(row.id), learner_event.seq, critic_future)
                evidence = _pending_evidence()
            except Exception as exc:  # noqa: BLE001 - the deterministic rubric stands in
                logger.warning("revue: critic failed ({}); deterministic rubric", exc)
                evidence = grading.credited(grading.grade(text, rubric, grading.FakeRubricScorer()))
        else:
            evidence = self._score(rubric, text)
        # §5.3: a failed comprehension turn is an explicit «je ne comprends pas», a turn Romy
        # answers by simplifying, or (phase 2) an unscored turn that shows no grasp of the story.
        lost = evidence["outcome"] == "unscored" and comprehension_lost(text, dossier)
        breakdown = lexical_breakdown or shift == "simplify" or lost
        # ``counts``: a breakdown already answered by a simplification this turn starts a new streak.
        extra = {"pending": True, "rubric_claim_ids": [c.id for c in shown_before]} if pending else {}
        state.append("evidence", **evidence, breakdown=breakdown, lost=lost, counts=breakdown and not simplified,
                     turn_seq=learner_event.seq, **extra)
        if (
            not simplified
            and (shift == "simplify" or lost)
            and plan.support.simplify_on_breakdown
            and self._breakdown_streak(state) >= 2
        ):
            state.append("support_changed", level=state.support_level + 1, reason="breakdown")

        phase_after = room_for(plan, state).phase
        if phase_after != phase_before and phase_after in {"bouclage", "boucle"}:
            state.append("choice", kind="room", phase=phase_after)
        if phase_after != "open" and state.current_artifact is None and before < budget:
            state.append("turn_romy", beat="pursue", role="steer", text_fr=FINAL_LINE if phase_after == "boucle" else STEER_LINE)

        self._save(loaded)
        return self._turn_result(loaded, since=learner_event.seq)

    def _angle_change(self, loaded: Loaded, text: str) -> tuple[str | None, str | None]:
        """§10e.3: the angle changes at most once a Papier, and only on a learner turn whose
        words share a content word with the other angle (never on a quick reply)."""

        dossier, plan, state = loaded.dossier, loaded.plan, loaded.state
        current = current_angle(dossier, plan, state)
        other = next((a for a in dossier.angles if a.id != current.id), None)
        if other is None:
            return None, "no_other_angle"
        if angle_changed(state):
            return None, "angle_already_changed"
        if text in _META_LINES or not (content_words(text) & content_words(other.fr)):
            return None, "learner_did_not_ask"
        return other.id, None

    # -- grading (phase 2) -------------------------------------------------------

    def _rubric(self, loaded: Loaded, *, kind: str, claims: list[Claim] | None = None) -> grading.Rubric:
        dossier, plan, state = loaded.dossier, loaded.plan, loaded.state
        shown = claims if claims is not None else self._shown_claims(loaded)
        guest = state.guest_on_stage
        return grading.build_rubric(
            kind=kind,  # type: ignore[arg-type]
            band=plan.learner.band,
            claims=shown or dossier.facts()[:FACTS_ON_ENTRY],
            vocabulary=plan.vocabulary,
            addressee=guest or ROMY_ID,
            register=knowledge.default_register(guest) if guest else "tu",
            summary_fr=dossier.summary_fr,
        )

    def _score(self, rubric: grading.Rubric, text: str, *, force: bool = False) -> dict[str, Any]:
        """Pure (no DB): the rubric through the critic (or the deterministic one), Credit-checked."""

        evidence = grading.grade(text, rubric, self.scorer, fallback=grading.FakeRubricScorer(), force=force)
        return grading.credited(evidence)

    def _grade(self, loaded: Loaded, text: str, *, kind: str, claims: list[Claim] | None = None) -> dict[str, Any]:
        return self._score(self._rubric(loaded, kind=kind, claims=claims), text, force=kind != "respond")

    def _settle_evidence(self, loaded: Loaded) -> None:
        """§10e.8: write the evidence of every turn whose critic had not answered within
        :data:`CRITIC_WAIT_SECONDS`. The critic's future is kept in this process; when it is
        gone (another worker, a restart) or failed, the turn is graded again now."""

        state = loaded.state
        settled = {e.payload.get("turn_seq") for e in state.events if e.kind == "evidence" and e.payload.get("late")}
        pending = [e for e in state.events if e.kind == "evidence" and e.payload.get("pending")
                   and e.payload.get("turn_seq") not in settled]
        for event in pending:
            seq = event.payload.get("turn_seq")
            evidence = None
            future = _take_late(str(loaded.row.id), seq)
            if future is not None:
                try:
                    evidence = future.result(timeout=LATE_EVIDENCE_WAIT_SECONDS)
                except Exception as exc:  # noqa: BLE001
                    logger.warning("revue: late critic failed ({}); grading the turn again", exc)
            if evidence is None:
                learner = next((e for e in state.events if e.seq == seq and e.kind == "turn_learner"), None)
                ids = set(event.payload.get("rubric_claim_ids") or [])
                claims = [c for c in loaded.dossier.claims if c.id in ids]
                text = str(learner.payload.get("text_fr") or "") if learner else ""
                evidence = self._score(self._rubric(loaded, kind="respond", claims=claims), text)
            state.append("evidence", **evidence, breakdown=False, lost=False, counts=False, late=True, turn_seq=seq)

    # -- guests (phase 2, §7) ------------------------------------------------------

    def _knowledge(
        self,
        loaded: Loaded,
        owner: Any,
        position: SeasonPosition | None,
        world: knowledge.LearnerWorld,
        cast_ids: list[str],
    ) -> dict[str, dict[str, Any]]:
        dossier = loaded.dossier
        angle = current_angle(dossier, loaded.plan, loaded.state)
        return knowledge.knowledge_for(
            self.db,
            owner,
            cast_ids,
            topic_text=f"{dossier.title_fr} {dossier.summary_fr} {angle.fr}",
            refused=lambda line: bool(knowledge_hits([line], position)),
            world=world,
        )

    def _guest_candidate(self, loaded: Loaded, text: str, world: knowledge.LearnerWorld) -> tuple[Any, str, str | None] | None:
        """The guest who enters this turn, with the trigger and the word — or None (§7)."""

        state, plan = loaded.state, loaded.plan
        if len(state.guests_entered) >= MAX_GUESTS:
            return None
        guests = [g for g in plan.stage.guests_available if g.id in policy.GUEST_CAST_IDS]
        if any(g.id == knowledge.CAMILLE_ID for g in guests) and not world.camille_chosen():
            guests = [g for g in guests if g.id != knowledge.CAMILLE_ID]  # WP-116 phase 2
        if not guests:
            return None
        angle = current_angle(loaded.dossier, plan, state)
        fit = (angle.guest_fit or "").strip()
        if fit:
            chosen = next((g for g in guests if g.id == fit), None)
            return (chosen, "guest_fit", None) if chosen is not None else None
        for guest in guests:
            word = policy.guest_words_hit(guest.id, text)
            if word:
                return guest, "topic_words", word
        return None

    def _guest_job(
        self,
        loaded: Loaded,
        owner: Any,
        text: str,
        *,
        position: SeasonPosition | None,
        world: knowledge.LearnerWorld,
    ) -> _GuestJob | None:
        """Who speaks this turn and the context they speak from (DB reads happen here)."""

        state = loaded.state
        on_stage = state.guest_on_stage
        enter: dict[str, Any] | None = None
        if on_stage is None:
            candidate = self._guest_candidate(loaded, text, world)
            if candidate is None:
                return None
            guest, trigger, word = candidate
            reason_fr = guest.reason_fr or policy.GUEST_REASON_FR.get(guest.id) or ""
            enter = {"id": guest.id, "reason_fr": reason_fr, "reason": guest.reason, "trigger": trigger, "word": word}
            guest_id, move = guest.id, "enter"
        else:
            spoken = [e for e in state.events if e.kind == "turn_guest" and e.payload.get("id") == on_stage
                      and e.payload.get("move") != "enter" and e.payload.get("text_fr")]
            if len(spoken) >= GUEST_LINES_AFTER_ENTRY:
                return None
            guest_id, move, reason_fr = on_stage, "follow_up", None
        dossier, plan = loaded.dossier, loaded.plan
        angle = current_angle(dossier, plan, state)
        voice_row = knowledge.cast_voice(guest_id)
        current = state.guest_position(guest_id)
        context: dict[str, Any] = {
            "task": "guest",
            "cast_id": guest_id,
            "name": voice_row["name"],
            "voice": guest_voice(voice_row),
            "register": knowledge.default_register(guest_id),
            "move": move,
            "reason_fr": reason_fr,
            "position": current,
            "learner_text": text,
            "angle": {"id": angle.id, "fr": angle.fr, "purpose": angle.purpose},
            "claims": [{"id": c.id, "kind": c.kind, "fr": c.fr, "attributed_to": c.attributed_to} for c in dossier.claims],
            "claims_shown": sorted(state.claims_shown),
            "band": plan.learner.band,
            "max_words": GUEST_MAX_WORDS,
            "history": self._history(loaded, keep_last=True),
            "knowledge": self._knowledge(loaded, owner, position, world, [guest_id]).get(guest_id, {}),
        }
        return _GuestJob(
            guest_id=guest_id,
            move=move,
            reason_fr=reason_fr,
            enter=enter,
            context=context,
            current=current,
            learner_statement=word_count(text) >= GUEST_STATEMENT_WORDS and not is_question(text),
            band=plan.learner.band,
            topic=dossier.topic,
            angle_purpose=angle.purpose,
            position=position,
            session_id=str(loaded.row.id),
            earlier_lines=[str(e.payload.get("text_fr")) for e in state.events
                           if e.kind == "turn_guest" and e.payload.get("id") == guest_id and e.payload.get("text_fr")],
        )

    def _generate_guest(self, job: _GuestJob) -> dict[str, Any]:
        """One guest line, pure (no DB): the Knowledge check, ids, symbols, a stance on entry
        and no offer of service (§10e.4) — one regeneration, then a repair or the authored line."""

        started = time.perf_counter()
        context = dict(job.context)
        spent_before = meter(self.provider)
        attempts = 0
        problems: list[str] = []
        regenerated_for: list[str] = []
        parsed: dict[str, Any] | None = None
        model_down = False
        for _attempt in range(2):
            attempts += 1
            try:
                raw = self.provider.guest(context)
            except Exception as exc:  # noqa: BLE001 - the authored line keeps the guest in character
                logger.bind(session_id=job.session_id).warning("revue: guest provider failed ({})", exc)
                model_down = True
                break
            raw = raw if isinstance(raw, dict) else {}
            line = re.sub(r"\s+", " ", str(raw.get("line_fr") or "")).strip()
            parsed = {
                "text_fr": line,
                "position": raw.get("position") if raw.get("position") in {"for", "against", "moved"} else None,
                "move": raw.get("move") if raw.get("move") in {"enter", "follow_up", "disagree", "moved"} else job.move,
            }
            problems = []
            if not line:
                break  # a guest may stay quiet (never on entry: see below)
            hits = knowledge_hits([line], job.position)
            leaks = voice.id_leaks(line)
            signs = voice.symbols(line) if job.band in LOWER_BANDS else []
            if word_count(line) > GUEST_MAX_WORDS:
                problems.append("too_long")
            if relative_dates(line):
                problems.append("relative_date")
            if hits:
                problems.append("knowledge")
            if leaks:
                problems.append("id_leak")
            if signs:
                problems.append("symbols")
            if voice.is_service_offer(line):
                problems.append("service_offer")
            if job.move == "enter" and parsed["position"] not in {"for", "against"}:
                problems.append("no_position")
            if repeats_earlier(line, job.earlier_lines):
                problems.append("repeat")
            if not problems:
                break
            regenerated_for = regenerated_for or list(problems)
            context = {**context, "retry_feedback": {
                "problems": problems, "max_words": GUEST_MAX_WORDS,
                "forbidden": [hit.get("must_not_id") for hit in hits], "id_leaks": leaks, "symbols": signs,
                "rules": "Take a side (for/against) with a reason from your own life; never offer a service; "
                         "no ids, no symbols.",
            }}
        cost = round(meter(self.provider) - spent_before, 6)
        reason = None
        if model_down or parsed is None:
            reason = "model_down"
        elif "knowledge" in problems:
            reason = "knowledge_refused"
        elif "service_offer" in problems:
            reason = "service_offer"
        elif problems:
            line = parsed["text_fr"]
            if "id_leak" in problems:
                line = voice.strip_ids(line)
                logger.bind(session_id=job.session_id, where="guest", cast_id=job.guest_id).info("revue_id_leak")
            if "symbols" in problems:
                line = voice.replace_symbols(line)
            if "relative_date" in problems:
                line = drop_relative_sentences(line)
            if word_count(line) > GUEST_MAX_WORDS:
                line = truncate_to_words(line, GUEST_MAX_WORDS)
            parsed["text_fr"] = line
            if not line:
                reason = "model_down"
        elif not parsed["text_fr"] and job.move == "enter":
            reason = "model_down"  # an entrance is never silent
        if reason is not None or parsed is None:
            authored = knowledge.authored_guest_line(job.guest_id, job.topic)
            parsed = {"text_fr": authored, "position": job.current, "move": job.move}
        if parsed["text_fr"]:
            parsed["text_fr"] = voice.french_typography(parsed["text_fr"])
        position = parsed["position"] or job.current
        move = parsed["move"]
        if job.move == "enter":
            move = "enter"
            if position not in {"for", "against"}:
                position = "against" if job.angle_purpose == "explain_disagreement" else "for"
        elif (position == "moved" or move == "moved") and job.current != "moved" and not job.learner_statement:
            # §10e.4: a mind changes only on the learner's point, never on a question or a nod.
            position, move = job.current, ("disagree" if move == "moved" else move)
        if job.current == "moved":
            position = "moved"  # a mind once changed stays changed in v1
        return {"text_fr": parsed["text_fr"], "position": position, "move": move, "reason": reason,
                "attempts": attempts, "refused": problems, "regenerated_for": regenerated_for, "cost_usd": cost,
                "seconds": round(time.perf_counter() - started, 3)}

    def _record_guest(self, loaded: Loaded, job: _GuestJob, out: dict[str, Any], *, learner_seq: int) -> None:
        state = loaded.state
        if job.enter is not None:
            state.append("guest_enter", **job.enter, turn_seq=learner_seq)
        common = {"attempts": out["attempts"], "refused": out["refused"], "regenerated_for": out["regenerated_for"],
                  "cost_usd": out["cost_usd"],
                  "prompt_version": GUEST_PROMPT_VERSION, "seconds": out["seconds"], "turn_seq": learner_seq}
        if not out["text_fr"]:
            # Quiet: recorded (cost, attempts) but never shown.
            state.append("turn_guest", id=job.guest_id, text_fr=None, move=out["move"], position=job.current,
                         reason=None, **common)
            return
        state.append(
            "turn_guest",
            id=job.guest_id,
            text_fr=out["text_fr"],
            move=out["move"],
            position=out["position"],
            reason_fr=job.reason_fr if job.move == "enter" else None,
            reason=out["reason"],
            **common,
        )
        if out["position"] and out["position"] != job.current:
            state.append("guest_position", id=job.guest_id, position=out["position"], previous=job.current,
                         turn_seq=learner_seq)

    @staticmethod
    def _breakdown_streak(state: ConversationState) -> int:
        """Consecutive breakdown turns since the last support change (this turn's evidence excluded
        until written; a late critic's evidence, §10e.8, is not a turn and is skipped)."""

        streak = 0
        for event in reversed(state.events):
            if event.kind == "support_changed":
                break
            if event.kind == "evidence":
                if event.payload.get("late"):
                    continue
                if event.payload.get("counts"):
                    streak += 1
                else:
                    break
        return streak

    def _turn_result(self, loaded: Loaded, *, since: int) -> RvTurnResult:
        state, plan = loaded.state, loaded.plan
        items = [item for item in thread_items(loaded.dossier, plan, state) if item.seq >= since]
        room = room_for(plan, state)
        evidence_event = next((e for e in state.events if e.kind == "evidence" and e.payload.get("turn_seq") == since), None)
        payload = evidence_event.payload if evidence_event else {}
        return RvTurnResult(
            items=items,
            beat=beat_for(state),  # type: ignore[arg-type]
            room=room,
            support=support_view(plan, state),
            quick_replies=quick_replies(state, room, unshown=unshown_claims(loaded.dossier, state)),
            steer_to_make=room.phase != "open" and state.current_artifact is None and not state.closed
            and own_line(state),
            own_line=own_line(state),
            evidence=evidence_view(payload),
        )

    def _history(self, loaded: Loaded, *, keep_last: bool = False) -> list[dict[str, str]]:
        rows: list[dict[str, str]] = []
        for item in thread_items(loaded.dossier, loaded.plan, loaded.state):
            if isinstance(item, RvMineItem):
                rows.append({"who": "learner", "text": item.text_fr})
            elif isinstance(item, RvLineItem):
                rows.append({"who": "romy", "text": item.text_fr})
            elif isinstance(item, RvGuestItem):
                rows.append({"who": item.cast_id, "text": item.text_fr})
            elif isinstance(item, RvNarrationItem):
                rows.append({"who": "narrator", "text": item.text_fr})
            elif isinstance(item, RvClaimsItem):
                rows.append({"who": "claims_shown", "text": ", ".join(c.id for c in item.claims)})
            elif isinstance(item, RvUncertaintyItem):
                rows.append({"who": "uncertainty_named", "text": item.text_fr})
        if keep_last:
            return rows[-HISTORY_ITEMS:]
        # The learner's current line is the last item; it travels as ``learner_text``.
        return rows[:-1][-HISTORY_ITEMS:]

    def _reply_job(
        self,
        loaded: Loaded,
        text: str,
        *,
        position: SeasonPosition | None,
        simplified: bool,
        knowledge_context: dict[str, dict[str, Any]] | None = None,
    ) -> _ReplyJob:
        """Romy's context (§10e.3): the claims not yet shown are the ones she may bring; the
        shown ones are on the table, not to be restated; who is who; the flags that keep the
        reader question and the angle change to once a Papier."""

        dossier, plan, state = loaded.dossier, loaded.plan, loaded.state
        support = current_support(plan, state)
        limit = max(8, support.reading_target_words // 2)
        if simplified:
            limit = max(8, limit - word_count(SIMPLIFY_LEAD))
        angle = current_angle(dossier, plan, state)
        other = next((a for a in dossier.angles if a.id != angle.id), None)
        translation_language = _gloss_language_of(plan) if support.translation != "none" else None
        shown = set(state.claims_shown)
        sources = {s.id: s.name for s in dossier.sources}
        # 2026-10-18: «je ne comprends pas» is a request to tell the story again, more simply,
        # and «Plus» one for the next fact, never a question for the sources.
        lost = is_incomprehension(text)
        read = dossier.lead_for(plan.learner.band).fr  # the lead the learner read on arrival
        told = {c.id for c in dossier.claims if told_in(c.fr, read)}
        unheard = frozenset(c.id for c in dossier.claims if c.id not in shown and c.id not in told)
        more = wants_more(text) and bool(unheard)
        lead = dossier.simpler_lead(plan.learner.band) if lost else dossier.lead_for(plan.learner.band)
        context: dict[str, Any] = {
            "task": "reply",
            "learner_text": text,
            "story_lead": lead.fr,
            "learner_is_lost": lost,
            "learner_wants_more": more,
            "who_is_who": {"tu": "the learner", "romy": "Romy, the journalist",
                           "guest_on_stage": state.guest_on_stage},
            "claims": [
                {"id": c.id, "kind": c.kind, "fr": c.fr, "attributed_to": c.attributed_to,
                 "source": sources.get(c.source_id, ""), "in_story_lead": c.id in told}
                for c in sorted((c for c in dossier.claims if c.id not in shown), key=lambda c: c.id in told)
            ],
            "claims_already_said": [{"id": c.id, "fr": c.fr} for c in dossier.claims if c.id in shown],
            "uncertainties": [{"id": u.id, "fr": u.fr} for u in dossier.uncertainties],
            "angle": {"id": angle.id, "fr": angle.fr, "purpose": angle.purpose},
            "other_angle": {"id": other.id, "fr": other.fr} if other else None,
            "angle_changed": angle_changed(state),
            "question_proposed": question_proposed(state),
            "band": plan.learner.band,
            "max_words": limit,
            "history": self._history(loaded),
            "translation_language": translation_language,
            "guest_on_stage": state.guest_on_stage,
            "knowledge": (knowledge_context or {}).get(ROMY_ID),
        }
        if lost:
            # The retold story must fit: the lead is the floor of the line's length.
            limit = max(limit, word_count(lead.fr) + word_count(LOST_LEAD) + 4)
            context["max_words"] = limit
        return _ReplyJob(context=context, limit=limit, simplified=simplified, band=plan.learner.band, shown=shown,
                         question_proposed=question_proposed(state), dossier=dossier, position=position,
                         translation_language=translation_language, learner_text=text, session_id=str(loaded.row.id),
                         lost=lost, wants_more=more, unheard=unheard, lead_fr=lead.fr,
                         lead_translation=lead.translation(translation_language or ""))

    def _generate_reply(self, job: _ReplyJob) -> dict[str, Any]:
        """Romy's line, pure (no DB). Checked every attempt: empty, length, relative dates, the
        Knowledge check, ids, symbols (A1–A2), orders to the learner, more than
        :data:`MAX_NEW_CLAIMS` new claims — one regeneration naming the problem, then the
        repairs (strip ids, words for symbols, drop the orders, cut) or the authored line."""

        started = time.perf_counter()
        dossier, limit, context = job.dossier, job.limit, dict(job.context)
        known = dossier.claims_by_id()
        spent_before = meter(self.provider)
        parsed: dict[str, Any] | None = None
        problems: list[str] = []
        attempts = 0
        model_down = False
        new_ids: list[str] = []
        regenerated_for: list[str] = []  # the first attempt's problems, kept for the sample's evidence
        for _attempt in range(2):
            attempts += 1
            try:
                raw = self.provider.reply(context)
            except Exception as exc:  # noqa: BLE001 - the model is down: the authored line
                logger.bind(session_id=job.session_id).warning("revue: reply provider failed ({})", exc)
                model_down = True
                break
            parsed = self._parse_reply(raw, known, dossier)
            reply_text = parsed["text_fr"]
            new_ids = [cid for cid in parsed["claims_cited"] if cid not in job.shown]
            hits = knowledge_hits([reply_text], job.position)
            leaks = voice.id_leaks(reply_text) + voice.id_leaks(parsed["translation"])
            signs = voice.symbols(reply_text) if job.band in LOWER_BANDS else []
            orders = voice.imperatives(reply_text)
            problems = []
            if not reply_text:
                problems.append("empty")
            if word_count(reply_text) > limit:
                problems.append("too_long")
            if relative_dates(reply_text):
                problems.append("relative_date")
            if hits:
                problems.append("knowledge")
            if leaks:
                problems.append("id_leak")
            if signs:
                problems.append("symbols")
            if orders:
                problems.append("imperative")
            if voice.meta_words(reply_text):
                problems.append("app_words")
            if len(new_ids) > MAX_NEW_CLAIMS:
                problems.append("too_many_claims")
            if job.lost and says_sources_silent(reply_text):
                problems.append("silent_when_lost")
            if job.wants_more and not set(new_ids) & job.unheard:
                problems.append("no_new_fact")
            if not problems:
                break
            regenerated_for = regenerated_for or list(problems)
            context = {**context, "retry_feedback": {
                "problems": problems,
                "max_words": limit,
                "relative_dates": relative_dates(reply_text),
                "forbidden": [hit.get("must_not_id") for hit in hits],
                "id_leaks": leaks,
                "symbols": signs,
                "imperatives": orders,
                "new_claims": len(new_ids),
                "max_new_claims": MAX_NEW_CLAIMS,
                "app_words": voice.meta_words(reply_text),
                "rules": "No ids or symbols in the text, no orders to the learner, at most two new claims, never "
                         "mention the dossier. When learner_is_lost, retell story_lead more simply and never say the "
                         "sources are silent; when learner_wants_more, bring one new claim (in_story_lead false) and cite it.",
            }}
        cost = meter(self.provider) - spent_before
        base = {"translation": None, "claims_cited": [], "claims_restated": [], "answer_ids": [], "uncertainty_id": None,
                "uncertainty_index": None, "uncertainty_text": None, "uncertainty_matched": False,
                "proposes_question": None, "shift": None, "attempts": attempts, "refused": problems, "repaired": [],
                "regenerated_for": regenerated_for,
                "cost_usd": round(cost, 6), "seconds": round(time.perf_counter() - started, 3)}
        if model_down or parsed is None or "knowledge" in problems or "empty" in problems:
            reason = "knowledge_refused" if "knowledge" in problems else "model_down"
            return {**base, "role": "fallback", "reason": reason, "text_fr": FALLBACK_LINE,
                    "refused": problems or ["model_down"]}
        if "silent_when_lost" in problems or "no_new_fact" in problems:
            return _authored_reply(job, base)
        reply = parsed["text_fr"]
        translation = parsed["translation"]
        repaired: list[str] = []
        structural = False  # the French lost or changed content: the translation no longer fits
        unechoed = voice.strip_echo(reply, job.learner_text)
        if unechoed != reply:
            # §10e.3: Romy answers the learner's line; she does not read it back to them. The
            # translation loses as many leading sentences as the French did (else it goes).
            dropped = len(_sentences(reply)) - len(_sentences(unechoed))
            parts = _sentences(translation or "")
            if translation and 0 < dropped < len(parts) and len(_sentences(reply)) == len(parts):
                translation = " ".join(parts[dropped:])
            else:
                structural = True
            reply = unechoed
            repaired.append("echo")
        if "id_leak" in problems:
            reply, translation = voice.strip_ids(reply), (voice.strip_ids(translation) if translation else translation)
            repaired.append("id_leak")
            logger.bind(session_id=job.session_id, where="reply").info("revue_id_leak")
        if "symbols" in problems:
            reply = voice.replace_symbols(reply)
            repaired.append("symbols")
        if "imperative" in problems:
            kept = voice.drop_imperatives(reply)
            if kept:
                reply, structural = kept, True
                repaired.append("imperative")
        if "relative_date" in problems:
            reply, structural = drop_relative_sentences(reply), True
        if "app_words" in problems:
            kept = " ".join(sentence for sentence in _sentences(reply) if not voice.meta_words(sentence))
            if kept:
                reply, structural = kept, True
                repaired.append("app_words")
        if word_count(reply) > limit:
            reply, structural = truncate_to_words(reply, limit), True
        proposes = parsed["proposes_question"]
        if proposes and job.question_proposed:
            # §10e.3: the reader question is proposed once a Papier; later proposals become a plain reply.
            plain = strip_proposal(reply, proposes)
            if plain and plain != reply:
                reply, structural = plain, True
            proposes = None
            repaired.append("question_repeat")
        if not reply:
            return {**base, "role": "fallback", "reason": "model_down", "text_fr": FALLBACK_LINE}
        restated = [cid for cid in parsed["claims_cited"] if cid in job.shown]
        if len(new_ids) > MAX_NEW_CLAIMS:
            new_ids = new_ids[:MAX_NEW_CLAIMS]
            repaired.append("too_many_claims")
        uncertainty = dossier.uncertainty_by_id(parsed["uncertainty_id"]) if parsed["uncertainty_id"] else None
        matched = False
        if uncertainty is None and says_sources_silent(parsed["text_fr"]):
            # §10e.2: the model said the sources are silent but cited no (valid) uncertainty id.
            uncertainty = match_uncertainty(job.learner_text, parsed["text_fr"], dossier)
            matched = uncertainty is not None
        reply = voice.french_typography(reply)
        if job.simplified:
            reply = f"{SIMPLIFY_LEAD} {reply}"
        if not job.translation_language or structural:
            translation = None
        index = next((i for i, u in enumerate(dossier.uncertainties) if uncertainty and u.id == uncertainty.id), None)
        return {**base, "role": "reply", "text_fr": reply, "translation": translation,
                "claims_cited": new_ids, "claims_restated": restated, "answer_ids": parsed["claims_cited"],
                "uncertainty_id": uncertainty.id if uncertainty else None, "uncertainty_index": index,
                "uncertainty_text": uncertainty.fr if uncertainty else None, "uncertainty_matched": matched,
                "proposes_question": proposes, "shift": parsed["shift"], "repaired": repaired}

    @staticmethod
    def _parse_reply(raw: Any, known: dict[str, Claim], dossier: EditorialDossier) -> dict[str, Any]:
        raw = raw if isinstance(raw, dict) else {}
        cited = [str(c) for c in raw.get("claims_cited") or [] if str(c) in known]
        cited = list(dict.fromkeys(cited))
        # §10e.2: uncertainties are cited by id; an index (the 2026-10-03 sample's off-by-one)
        # is not trusted — the content matcher resolves it instead.
        cited_u = raw.get("uncertainty_cited")
        uncertainty_id = str(cited_u) if isinstance(cited_u, str) and dossier.uncertainty_by_id(str(cited_u)) else None
        shift = raw.get("shift") if raw.get("shift") in {"angle", "simplify"} else None
        proposes = raw.get("proposes_question")
        translation = raw.get("translation")
        return {
            "text_fr": re.sub(r"\s+", " ", str(raw.get("reply_fr") or "")).strip(),
            "claims_cited": cited,
            "uncertainty_id": uncertainty_id,
            "proposes_question": str(proposes).strip() if isinstance(proposes, str) and proposes.strip() else None,
            "shift": shift,
            "translation": str(translation).strip() if isinstance(translation, str) and translation.strip() else None,
        }

    # -- make ------------------------------------------------------------------

    def _shown_claims(self, loaded: Loaded) -> list[Claim]:
        shown = loaded.state.claims_shown
        return [c for c in loaded.dossier.claims if c.id in shown]

    def _headline_exercise(self, loaded: Loaded) -> dict[str, Any] | None:
        cached = _choices(loaded.state, "headline_exercise")
        if cached:
            payload = cached[-1].payload
            return None if payload.get("dropped") else payload.get("exercise")
        shown = self._shown_claims(loaded)
        context = {
            "task": "headline",
            "title_fr": loaded.dossier.title_fr,
            "angle": current_angle(loaded.dossier, loaded.plan, loaded.state).fr,
            "claims_shown": [{"id": c.id, "kind": c.kind, "fr": c.fr} for c in shown],
            "band": loaded.plan.learner.band,
        }
        reasons: list[str] = []
        exercise = None
        spent_before = self._spent()
        for _attempt in range(2):
            try:
                raw = self.provider.headline(context)
            except Exception as exc:  # noqa: BLE001 - authored (deterministic) headline when the model is down
                logger.warning("revue: headline provider failed ({}); authored headline", exc)
                raw = AUTHORED.headline(context)
            candidate = self._exercise_from(raw, seed=str(loaded.row.id))
            results = check_distinguishable(candidate, shown) if candidate else []
            reasons = [r.reason or "" for r in failures(results)] if candidate else ["malformed"]
            if candidate and not reasons:
                exercise = candidate
                break
        cost = round(self._spent() - spent_before, 6)
        if exercise is None:
            loaded.state.append("choice", kind="headline_exercise", dropped=True, reasons=reasons, cost_usd=cost,
                                prompt_version=HEADLINE_PROMPT_VERSION)
        else:
            loaded.state.append("choice", kind="headline_exercise", dropped=False, exercise=exercise, cost_usd=cost,
                                prompt_version=HEADLINE_PROMPT_VERSION)
        self._save(loaded)
        return exercise

    @staticmethod
    def _exercise_from(raw: Any, *, seed: str) -> dict[str, Any] | None:
        if not isinstance(raw, dict):
            return None
        answer = raw.get("answer") if isinstance(raw.get("answer"), dict) else {}
        distractors = [d for d in raw.get("distractors") or [] if isinstance(d, dict)]
        answer_text = str(answer.get("text_fr") or "").strip()
        if not answer_text or len(distractors) != 2:
            return None
        answer_text = voice.strip_ids(answer_text)
        rows = [("answer", answer_text, None)] + [
            ("distractor", voice.strip_ids(str(d.get("text_fr") or "").strip()), d.get("contradicted_by"))
            for d in distractors
        ]
        if any(not text for _, text, _ in rows) or len({fold_keep_length(t) for _, t, _ in rows}) != 3:
            return None
        order = sorted(range(3), key=lambda i: hashlib.sha256(f"{seed}:{i}".encode()).hexdigest())
        options = []
        contradicted: dict[str, str] = {}
        answer_id = ""
        for position_index, row_index in enumerate(order):
            option_id = f"h{position_index + 1}"
            role, text, claim_id = rows[row_index]
            options.append({"id": option_id, "text_fr": text})
            if role == "answer":
                answer_id = option_id
            elif claim_id:
                contradicted[option_id] = str(claim_id)
        return {
            "format": "choice",
            "options": options,
            "answer": answer_id,
            "supported_by": answer.get("supported_by"),
            "contradicted_by": contradicted,
        }

    def make_options(self, row: RevueSession) -> RvMakeOffer:
        loaded = load(row)
        if row.status != "active" or loaded.state.closed:
            raise RevueError(409, "revue_session_closed")
        _require_chat(loaded)
        _require_own_line(loaded)
        if any(e.kind == "evidence" and e.payload.get("pending") for e in loaded.state.events):
            self._settle_evidence(loaded)
            self._save(loaded)
        served = served_make_options(loaded.plan)
        exercise = self._headline_exercise(loaded) if "headline_choice" in served else None
        options: list[Any] = []
        if exercise is not None:
            options.append(RvHeadlineChoiceOffer(options=[RvHeadlineOption(**o) for o in exercise["options"]]))
        if "headline_write" in served:
            low_high = grading.HEADLINE_WORDS.get(loaded.plan.learner.band, (3, 12))
            options.append(RvHeadlineWriteOffer(max_words=low_high[1]))
        question = open_question(loaded.state)
        options.append(RvReaderQuestionOffer(
            seed_fr=str(question["text"]) if question else None,
            uncertainty_fr=question.get("uncertainty_text") if question else None,
        ))
        if "short_report" in served:
            options.append(RvShortReportOffer(seconds=SHORT_REPORT_SECONDS))
        caption = self._caption_exercise(loaded) if "caption" in served else None
        if caption is not None:
            low_high = grading.CAPTION_WORDS.get(loaded.plan.learner.band, (3, 14))
            options.append(RvCaptionOffer(
                format=caption["format"],
                picture_url=caption["picture_url"],
                options=[RvCaptionOption(**o) for o in caption["options"]] if caption.get("pick") else [],
                words=picture_words(loaded.dossier, loaded.plan),
                max_words=low_high[1],
            ))
        # §8.4: the picture is this story's own, so its caption leads — unless the learner's last
        # Papier was a caption, then the headline does, for a change (the caption stays offered).
        caption_again = caption is not None and self._last_made_kind(row) == "caption"
        if question:
            recommended = "reader_question"
        elif caption is not None and not caption_again:
            recommended = "caption"
        elif "headline_write" in served:
            recommended = "headline_write"
        elif exercise is not None:
            recommended = "headline_choice"
        elif caption is not None:
            recommended = "caption"
        else:
            recommended = "reader_question"
        intro = self._make_intro(loaded, recommended)
        return RvMakeOffer(recommended=recommended, options=options, intro=intro)  # type: ignore[arg-type]

    def _last_made_kind(self, row: RevueSession) -> str | None:
        """What the learner filed in their last closed Papier (``None``: nothing, or none yet)."""

        previous = self.db.scalars(
            select(RevueSession)
            .where(RevueSession.user_id == row.user_id, RevueSession.status == "closed", RevueSession.id != row.id)
            .order_by(RevueSession.started_at.desc())
            .limit(1)
        ).first()
        events = (previous.state or {}).get("events") or [] if previous is not None else []
        artifacts = [e for e in events if isinstance(e, dict) and e.get("kind") == "artifact"]
        return str((artifacts[-1].get("payload") or {}).get("kind") or "") or None if artifacts else None

    def _caption_exercise(self, loaded: Loaded) -> dict[str, Any] | None:
        """§8.4 «La légende»: the caption under the story's picture, or ``None`` when the picture
        is not painted (or the dossier has no picture brief). Every band writes it (2026-10-23);
        at A1–A2 three captions (the desk's and the builder's two decoys, in an order fixed by
        the session id) are the fallback once a written one was refused (``pick``). Deterministic,
        so it is rebuilt, never stored; the answer never leaves the server."""

        from app.services.revue import plates

        dossier = loaded.dossier
        visual = dossier.visual
        picture = plates.story_picture(self.db, dossier.id) if visual is not None else None
        if visual is None or picture is None:
            return None
        caption = picture.caption_fr or visual.caption_fr
        out: dict[str, Any] = {"format": "write", "picture_url": picture.url, "caption_fr": caption, "options": [],
                               "pick": False}
        if loaded.plan.learner.band not in LOWER_BANDS:
            return out
        decoys = [d for d in visual.decoys_fr if fold_keep_length(d) != fold_keep_length(caption)][:2]
        if len(decoys) < 2:
            return out
        rows = [caption, *decoys]
        seed = str(loaded.row.id)
        order = sorted(range(3), key=lambda i: hashlib.sha256(f"{seed}:caption:{i}".encode()).hexdigest())
        options = [{"id": f"l{position + 1}", "text_fr": rows[index]} for position, index in enumerate(order)]
        answer = next(o["id"] for o in options if o["text_fr"] == caption)
        refused = any(e.kind == "evidence" and e.payload.get("make") == "caption" and e.payload.get("refused")
                      for e in loaded.state.events)
        return {**out, "options": options, "answer": answer, "pick": refused}

    def _make_intro(self, loaded: Loaded, recommended: str) -> RvLineItem:
        """Romy's ``make_intro`` line: written once, on the first GET of the make options."""

        state = loaded.state
        existing = next((e for e in state.events if e.kind == "turn_romy" and e.payload.get("role") == "make_intro"), None)
        if existing is None:
            existing = state.append("turn_romy", beat="make", role="make_intro", text_fr=MAKE_INTRO_LINES[recommended],
                                    recommended=recommended)
            self._save(loaded)
        return _line(existing, loaded.plan, role="make_intro", text=str(existing.payload.get("text_fr") or ""))

    def _make_done(self, loaded: Loaded, key: str) -> RvLineItem:
        """Romy's ``make_done`` line after something is filed (or refused)."""

        event = loaded.state.append("turn_romy", beat="make", role="make_done", text_fr=MAKE_DONE_LINES[key], key=key)
        return _line(event, loaded.plan, role="make_done", text=MAKE_DONE_LINES[key])

    def make(self, row: RevueSession, option: str, payload: dict[str, Any]) -> Any:
        loaded = load(row)
        state = loaded.state
        if row.status != "active" or state.closed:
            raise RevueError(409, "revue_session_closed")
        _require_chat(loaded)
        _require_own_line(loaded)
        action = payload.get("action")
        if option == "headline_choice" and action == "pick":
            return self._pick_headline(loaded, str(payload.get("option_id") or ""))
        if option == "reader_question" and action == "propose":
            return self._propose_question(loaded, payload.get("text"))
        if option == "reader_question" and action == "send":
            return self._send_question(loaded, str(payload.get("text_fr") or ""))
        if option == "headline_write" and action == "write":
            return self._write_headline(loaded, str(payload.get("text_fr") or ""))
        if option == "short_report" and action == "report":
            return self._short_report(loaded, str(payload.get("transcript") or ""), mode=str(payload.get("mode") or "voice"))
        if option == "caption" and action == "caption":
            return self._caption(loaded, payload)
        raise RevueError(422, "revue_unknown_option")

    def _require(self, loaded: Loaded, kind: str) -> None:
        if kind not in served_make_options(loaded.plan):
            raise RevueError(409, "revue_make_unavailable", kind=kind)

    def _write_headline(self, loaded: Loaded, text_fr: str) -> RvHeadlineWriteResult:
        """``headline_write`` (B1+): graded by the rubric for fact fit and band; filed unless
        a shown claim contradicts it (then Romy asks for another, nothing is filed)."""

        self._require(loaded, "headline_write")
        text = re.sub(r"\s+", " ", text_fr).strip()
        if not text:
            raise RevueError(422, "revue_unknown_option", reason="empty")
        state = loaded.state
        evidence = self._grade(loaded, text, kind="headline_write")
        if not _choices(state, "make"):
            state.append("choice", kind="make", option="headline_write")
        state.append("evidence", **evidence, breakdown=False, counts=False, make="headline_write")
        accepted = evidence.get("fact_fit") != "contradicted"
        made = None
        if accepted:
            made_payload = {"kind": "headline_write", "text_fr": text, "contribution": [[0, len(text)]],
                            "learner_fr": text, "fact_fit": evidence.get("fact_fit"), "band_fit": evidence.get("band_fit")}
            state.append("artifact", **made_payload)
            made = _made(made_payload)
        line = self._make_done(loaded, "headline_write" if accepted else "headline_write_refused")
        self._save(loaded)
        return RvHeadlineWriteResult(accepted=accepted, evidence=evidence_view(evidence), made=made, line=line)

    def _caption(self, loaded: Loaded, payload: dict[str, Any]) -> RvCaptionResult:
        """§8.4 «La légende». Written (every band, 2026-10-23): graded by the rubric against the
        shown claims and what the picture shows, with the picture's words as target words; filed
        unless a claim contradicts it or it is under the band's words (then Romy asks again,
        nothing is filed, and at A1–A2 the three captions come as the fallback). Picked (A1–A2,
        only after a refused try): files the caption the picture shows, never credited to the
        learner, who did not write it."""

        self._require(loaded, "caption")
        exercise = self._caption_exercise(loaded)
        if exercise is None:
            raise RevueError(409, "revue_make_unavailable", kind="caption")
        state = loaded.state
        if payload.get("option_id") is not None:
            if not exercise["pick"]:
                raise RevueError(409, "revue_caption_write_first")
            option_id = str(payload.get("option_id") or "")
            texts = {o["id"]: o["text_fr"] for o in exercise["options"]}
            if option_id not in texts:
                raise RevueError(422, "revue_unknown_option")
            answer_id = str(exercise["answer"])
            correct = option_id == answer_id
            text = texts[answer_id]
            if not _choices(state, "make"):
                state.append("choice", kind="make", option="caption")
            made_payload = {"kind": "caption", "format": "choice", "text_fr": text, "contribution": [],
                            "learner_fr": None, "picked": option_id, "correct": correct}
            state.append("artifact", **made_payload)
            line = self._make_done(loaded, "caption_picked" if correct else "caption_wrong")
            self._save(loaded)
            return RvCaptionResult(format="choice", accepted=True, correct=correct, answer_id=answer_id,
                                   made=_made(made_payload), line=line)
        text = re.sub(r"\s+", " ", str(payload.get("text_fr") or "")).strip()
        if not text:
            raise RevueError(422, "revue_unknown_option", reason="empty")
        shown = self._shown_claims(loaded) or loaded.dossier.facts()[:FACTS_ON_ENTRY]
        picture = Claim.model_construct(id="picture", kind="fact", fr=str(exercise["caption_fr"]))
        evidence = self._grade(loaded, text, kind="caption", claims=[*shown, picture])
        low = grading.CAPTION_WORDS.get(loaded.plan.learner.band, (3, 14))[0]
        short = grading.word_count(text) < low
        contradicted = evidence.get("fact_fit") == "contradicted"
        accepted = not contradicted and not short
        if not _choices(state, "make"):
            state.append("choice", kind="make", option="caption")
        state.append("evidence", **evidence, breakdown=False, counts=False, make="caption", refused=not accepted)
        made = None
        if accepted:
            made_payload = {"kind": "caption", "format": "write", "text_fr": text, "contribution": [[0, len(text)]],
                            "learner_fr": text, "fact_fit": evidence.get("fact_fit"), "band_fit": evidence.get("band_fit")}
            state.append("artifact", **made_payload)
            made = _made(made_payload)
        line = self._make_done(loaded, "caption" if accepted else "caption_refused" if contradicted else "caption_short")
        options = []
        if not accepted:
            fallback = self._caption_exercise(loaded)
            options = [RvCaptionOption(**o) for o in fallback["options"]] if fallback and fallback["pick"] else []
        self._save(loaded)
        return RvCaptionResult(format="write", accepted=accepted, evidence=evidence_view(evidence), made=made, line=line,
                               options=options)

    def _short_report(self, loaded: Loaded, transcript: str, *, mode: str) -> RvShortReportResult:
        """``short_report``: the transcript of a ~30-second report (the audio route is the
        client's), graded like a respond turn and filed with the learner's words."""

        self._require(loaded, "short_report")
        text = re.sub(r"\s+", " ", transcript).strip()
        if not text:
            raise RevueError(422, "revue_unknown_option", reason="empty")
        state = loaded.state
        evidence = self._grade(loaded, text, kind="short_report")
        if not _choices(state, "make"):
            state.append("choice", kind="make", option="short_report")
        state.append("evidence", **evidence, breakdown=False, counts=False, make="short_report", mode=mode)
        made_payload = {"kind": "short_report", "text_fr": text, "contribution": [[0, len(text)]], "learner_fr": text,
                        "mode": mode}
        state.append("artifact", **made_payload)
        line = self._make_done(loaded, "short_report")
        self._save(loaded)
        return RvShortReportResult(evidence=evidence_view(evidence), made=_made(made_payload), line=line)

    def _pick_headline(self, loaded: Loaded, option_id: str) -> RvHeadlinePickResult:
        self._require(loaded, "headline_choice")
        exercise = self._headline_exercise(loaded)
        if exercise is None:
            raise RevueError(409, "revue_make_unavailable", kind="headline_choice")
        texts = {o["id"]: o["text_fr"] for o in exercise["options"]}
        if option_id not in texts:
            raise RevueError(422, "revue_unknown_option")
        answer_id = exercise["answer"]
        correct = option_id == answer_id
        dossier = loaded.dossier
        shown = self._shown_claims(loaded)
        support_id = exercise.get("supported_by")
        claim = dossier.claims_by_id().get(str(support_id)) if support_id else None
        if claim is None:
            answer_words = content_words(texts[answer_id])
            claim = max(shown, key=lambda c: len(answer_words & content_words(c.fr)), default=dossier.claims[0])
        text = texts[answer_id]
        loaded.state.append("choice", kind="make", option="headline_choice")
        # a pick is not the learner's writing: no credit (2026-10-23)
        made_payload = {"kind": "headline_choice", "text_fr": text, "contribution": [],
                        "learner_fr": None, "picked": option_id, "correct": correct}
        loaded.state.append("artifact", **made_payload)
        line = self._make_done(loaded, "headline_choice" if correct else "headline_choice_wrong")
        self._save(loaded)
        return RvHeadlinePickResult(
            correct=correct,
            answer_id=answer_id,
            evidence=RvHeadlineEvidence(claim_id=claim.id, quote=claim.quote, source=_source(dossier, claim.source_id)),
            made=_made(made_payload),
            line=line,
        )

    def _propose_question(self, loaded: Loaded, text: str | None) -> RvQuestionProposeResult:
        state = loaded.state
        question = open_question(state)
        learner = re.sub(r"\s+", " ", str(text or "")).strip() or (str(question["text"]) if question else "")
        if not learner:
            raise RevueError(422, "revue_unknown_option", reason="no_question")
        context = {
            "task": "question",
            "learner_text": learner,
            "uncertainty": question.get("uncertainty_text") if question else None,
            "title_fr": loaded.dossier.title_fr,
            "band": loaded.plan.learner.band,
            "language": _gloss_language_of(loaded.plan),
        }
        spent_before = self._spent()
        raw: Any = None
        proposal = ""
        for _attempt in range(2):
            try:
                raw = self.provider.question(context)
            except Exception as exc:  # noqa: BLE001
                logger.warning("revue: question provider failed ({}); the learner's words stand", exc)
                raw = AUTHORED.question(context)
            proposal = re.sub(r"\s+", " ", str((raw or {}).get("proposal_fr") or "")).strip()
            leaks = voice.id_leaks(proposal)
            if not leaks:
                break
            context = {**context, "retry_feedback": {"problems": ["id_leak"], "id_leaks": leaks}}
        if voice.id_leaks(proposal):
            proposal = voice.strip_ids(proposal)
            logger.bind(session_id=str(loaded.row.id), where="question").info("revue_id_leak")
        position = season_position(self.db, self._owner(loaded.row))
        if not proposal or knowledge_hits([proposal], position) or relative_dates(proposal):
            proposal = AUTHORED.question(context)["proposal_fr"]
        proposal = voice.french_typography(proposal)
        why = (raw or {}).get("why_native")
        why = voice.strip_ids(why) if isinstance(why, str) else why
        draft = RvQuestionDraft(
            learner_fr=learner,
            proposal_fr=proposal,
            contribution=contribution_spans(learner, proposal),
            why_native=str(why).strip() if isinstance(why, str) and why.strip() else None,
        )
        if not _choices(state, "make"):
            state.append("choice", kind="make", option="reader_question")
        state.append("choice", kind="question_draft", **draft.model_dump(mode="json"),
                     cost_usd=round(self._spent() - spent_before, 6), prompt_version=QUESTION_PROMPT_VERSION)
        self._save(loaded)
        return RvQuestionProposeResult(draft=draft)

    def _send_question(self, loaded: Loaded, text_fr: str) -> RvQuestionSendResult:
        state = loaded.state
        text = re.sub(r"\s+", " ", text_fr).strip()
        if not text:
            raise RevueError(422, "revue_unknown_option", reason="empty")
        drafts = _choices(state, "question_draft")
        question = open_question(state)
        learner = (drafts[-1].payload.get("learner_fr") if drafts else None) or (question["text"] if question else None)
        made_payload = {
            "kind": "reader_question",
            "text_fr": text,
            "contribution": [list(span) for span in contribution_spans(learner or text, text)],
            "learner_fr": learner,
        }
        if not _choices(state, "make"):
            state.append("choice", kind="make", option="reader_question")
        state.append("artifact", **made_payload)
        line = self._make_done(loaded, "reader_question")
        self._save(loaded)
        return RvQuestionSendResult(made=_made(made_payload), line=line)

    # -- close -------------------------------------------------------------------

    def close(self, row: RevueSession) -> tuple[RvSessionView, RvClosing]:
        loaded = load(row)
        state, dossier, plan = loaded.state, loaded.dossier, loaded.plan
        existing = _closing_of(state)
        if existing is not None:
            return session_view(loaded), existing
        from app.services.revue import comptoir_loop

        if comptoir_loop.session_mode(state) == "comptoir":
            return comptoir_loop.close_comptoir(self, loaded)
        from app.services.revue.assignments import session_mode

        if session_mode(state) == "fil":
            from app.services.revue import fil_loop

            return fil_loop.close_fil(self, loaded)
        if session_mode(state) in {"titre", "intox", "photo", "micro"}:
            from app.services.revue import rubriques

            return rubriques.loop(session_mode(state)).close(self, loaded)  # type: ignore[union-attr]
        self._settle_evidence(loaded)  # §10e.8: a late critic's words count in the kept words

        artifact = state.current_artifact
        shown = self._shown_claims(loaded) or dossier.facts()[:FACTS_ON_ENTRY]
        question = open_question(state)
        context = {
            "task": "close",
            "title_fr": dossier.title_fr,
            "summary_fr": dossier.summary_fr,
            "angle": current_angle(dossier, plan, state).fr,
            "artifact": {**{k: artifact.get(k) for k in ("kind", "text_fr", "learner_fr")},
                         "picked": artifact.get("picked") is not None} if artifact else None,
            "claims_shown": [{"id": c.id, "kind": c.kind, "fr": c.fr} for c in shown],
            "open_question": question["text"] if question else None,
            "band": plan.learner.band,
        }
        spent_before = self._spent()
        position = season_position(self.db, self._owner(row))
        kind = str(artifact.get("kind")) if artifact else "none"
        raw: dict[str, Any] = {}
        romy_line = ""
        problems: list[str] = []
        regenerated_for: list[str] = []
        for _attempt in range(2):
            try:
                raw = self.provider.close(context)
            except Exception as exc:  # noqa: BLE001 - an authored close with whatever exists
                logger.warning("revue: close provider failed ({}); authored close", exc)
                raw = AUTHORED.close(context)
            raw = raw if isinstance(raw, dict) else {}
            romy_line = re.sub(r"\s+", " ", str(raw.get("romy_line_fr") or "")).strip()
            # §10e.6: the close speaks the world's words; §10e.1: no ids anywhere the learner reads.
            app = list(dict.fromkeys(voice.app_words(romy_line) + voice.meta_words(romy_line)))
            leaks = voice.id_leaks(" ".join([romy_line, str(raw.get("headline_fr") or ""),
                                             *[str(line or "") for line in raw.get("body_lines") or []]]))
            problems = []
            if not romy_line:
                problems.append("empty")
            if app:
                problems.append("app_words")
            if leaks:
                problems.append("id_leak")
            if knowledge_hits([romy_line], position):
                problems.append("knowledge")
            if relative_dates(romy_line):
                problems.append("relative_date")
            if not problems:
                break
            regenerated_for = regenerated_for or list(problems)
            context = {**context, "retry_feedback": {"problems": problems, "app_words": app, "id_leaks": leaks}}
        if "id_leak" in problems:
            logger.bind(session_id=str(row.id), where="close").info("revue_id_leak")
        romy_line = voice.strip_ids(romy_line)
        if {"empty", "app_words", "knowledge", "relative_date"} & set(problems) or not romy_line:
            romy_line = CLOSE_LINES.get(close_key(artifact), CLOSE_LINES["none"])
        romy_line = voice.french_typography(romy_line)

        if artifact and kind in {"headline_choice", "headline_write", "reader_question"}:
            headline = str(artifact.get("text_fr") or dossier.title_fr)
            contribution = [tuple(span) for span in artifact.get("contribution") or []]
        else:
            headline = voice.strip_ids(re.sub(r"\s+", " ", str(raw.get("headline_fr") or "")).strip()) or dossier.title_fr
            if knowledge_hits([headline], position) or relative_dates(headline):
                headline = dossier.title_fr
            if artifact and fold_keep_length(headline) == fold_keep_length(str(artifact.get("text_fr") or "")):
                headline = dossier.title_fr  # a short report or a caption is not a headline
            contribution = []

        # §8.4: the story's own picture is printed with the dispatch, under the learner's caption
        # when they made one; the plan's plate becomes it too (La Carte, the review).
        from app.services.revue import plates

        site = stage_for(dossier, plan, db=self.db)
        picture = plates.story_picture(self.db, dossier.id) if site.plate_kind == "story" else None
        picture_url = site.plate_url if picture is not None else None
        caption_fr = picture.caption_fr if picture is not None else None
        caption_by_learner = False
        if picture_url and kind == "caption" and artifact:
            caption_fr = str(artifact.get("text_fr") or caption_fr or "") or None
            caption_by_learner = bool(artifact.get("contribution"))
        if picture_url and plan.stage.plate_url != picture_url:
            plan.stage.plate_url = picture_url
            row.plan = plan.model_dump(mode="json")

        body: list[str] = []
        for line in raw.get("body_lines") or []:
            line = voice.strip_ids(re.sub(r"\s+", " ", str(line or "")).strip())
            if plan.learner.band in LOWER_BANDS and voice.symbols(line):
                line = voice.replace_symbols(line)
            if line and not knowledge_hits([line], position) and not relative_dates(line):
                body.append(line)
        for claim in shown:
            if len(body) >= 3:
                break
            if claim.fr not in body:
                body.append(claim.fr)
        body = body[:3]

        source_names = list(dict.fromkeys(_source(dossier, c.source_id).name for c in shown))
        sources = [_source(dossier, sid) for sid in dict.fromkeys(c.source_id for c in shown)]
        _, number = parse_week(_week_of(row.week))
        # «avec toi» only when words the learner wrote are printed (2026-10-23): a pick is not.
        byline = "Romy Tremblay, avec toi" if artifact and artifact.get("contribution") else "Romy Tremblay"
        dispatch = RvDispatch(
            kicker_fr=f"Le Papier de Romy · semaine {number}",
            headline_fr=headline,
            body_fr=body,
            contribution=contribution,
            byline_fr=f"{byline} · d'après " + " et ".join(source_names) if source_names else byline,
            sources=sources,
            picture_url=picture_url,
            caption_fr=caption_fr,
            caption_by_learner=caption_by_learner,
        )
        # The Relevé (2026-10-23): the words the learner met here (what Romy and the guests said,
        # the facts shown, the lead), the ones they typed, said or wrote into what they made first.
        met = [str(e.payload.get("text_fr") or "") for e in state.events if e.kind != "turn_learner"]
        met += [c.fr for c in shown] + [dossier.lead_for(plan.learner.band).fr]
        used = [*typed_lines(state), str((artifact or {}).get("learner_fr") or "")]
        extra = [(word.fr, word.gloss) for word in picture_words(dossier, plan)]
        kept = RvKept(
            words=kept_words(plan, state, met=met, used=used, extra=extra),
            claims=[rv_claim(dossier, c) for c in shown],
        )
        if kind == "reader_question":
            question_kept = str(artifact.get("text_fr")) if artifact else None
        else:
            question_kept = str(question["text"]) if question else None
        closing = RvClosing(romy_line_fr=romy_line, dispatch=dispatch, kept=kept, question_kept_fr=question_kept,
                            colophon_fr=colophon_for(row.week))
        closing.vignette = self._mint_vignette(loaded, kind=kind, kept_contribution=bool(contribution))
        # WP-121 A.0: the kept words enter the learner's SRS, tied to this Papier's place.
        from app.services.revue.carte import keep_papier_words

        keep_papier_words(self.db, row, dossier=dossier, plan=plan, state=state, kept=kept)

        cost = round(self._spent() - spent_before, 6)
        state.append("turn_romy", beat="close", role="close", text_fr=romy_line, cost_usd=cost,
                     prompt_version=CLOSE_PROMPT_VERSION, refused=problems, regenerated_for=regenerated_for)
        state.append("closed", closing=closing.model_dump(mode="json"))
        row.status = "closed"
        row.closed_at = datetime.now(UTC)
        self._remember(loaded, artifact=artifact, kind=kind)
        self._remember_guests(loaded, kind=kind)
        self._record_cost(loaded)
        self._save(loaded)
        try:  # WP-120 §8: the new pin shows at once
            from app.services.revue import carte as _carte

            _carte.invalidate(row.user_id)
        except Exception as exc:  # noqa: BLE001
            logger.debug("revue: carte invalidate skipped ({})", exc)
        return session_view(loaded), closing

    def _mint_vignette(self, loaded: Loaded, *, kind: str, kept_contribution: bool) -> VignetteView | None:
        """WP-120 §4.3: the stamp the learner brings back. Never raises; None when minting fails."""

        from app.services.revue.pictogram import default_pictogram_provider
        from app.services.revue.vignette import mint_for_close, view_of

        row, dossier = loaded.row, loaded.dossier
        provider = getattr(self, "pictogram_provider", None) or default_pictogram_provider()
        minted = mint_for_close(
            self.db,
            row=row,
            dossier=dossier,
            make_option=None if kind == "none" else kind,
            kept_contribution=kept_contribution,
            place_label_fr=stage_for(dossier, loaded.plan).place_fr,
            provider=provider,
        )
        return view_of(self.db, minted) if minted is not None else None

    def _remember(self, loaded: Loaded, *, artifact: dict[str, Any] | None, kind: str) -> None:
        """Romy's ``NPCMemory`` of the Revue (§7 "writing back"; guests are phase 2)."""

        from app.db.models.npc import NPC, NPCMemory

        row, dossier = loaded.row, loaded.dossier
        _, number = parse_week(_week_of(row.week))
        place = stage_for(dossier, loaded.plan).place_fr
        content = f"Semaine {number}, {_lower_first(place)} : on a travaillé ensemble sur « {dossier.title_fr} »."
        if kind == "reader_question" and artifact:
            content += f" Tu as posé la question : « {artifact.get('text_fr')} »."
        elif kind == "headline_choice" and artifact:
            content += f" Tu as choisi le titre : « {artifact.get('text_fr')} »."
        elif kind == "headline_write" and artifact:
            content += f" Tu as écrit le titre : « {artifact.get('text_fr')} »."
        elif kind == "short_report" and artifact:
            content += " Tu as fait un petit reportage pour mon papier."
        elif kind == "caption" and artifact:
            verb = "écrit" if artifact.get("learner_fr") else "choisi"
            content += f" Tu as {verb} la légende de l'image : « {artifact.get('text_fr')} »."
        elif kind == "opinion" and artifact:
            content = (f"Semaine {number}, au Mistral : on a parlé de « {dossier.title_fr} » pour mon "
                       f"micro-trottoir. Tu as dit : « {artifact.get('text_fr')} ».")
        elif kind == "fil" and artifact:
            content = (f"Semaine {number} : tu as remis le fil de « {dossier.title_fr} » dans l'ordre. "
                       f"Tu l'as raconté : « {artifact.get('text_fr')} ».")
        elif kind == "titre" and artifact:
            content = (f"Semaine {number} : on a cherché le titre honnête pour « {dossier.title_fr} ». "
                       f"Ton titre : « {artifact.get('text_fr')} ».")
        elif kind == "intox" and artifact:
            content = (f"Semaine {number} : tu as démonté l'intox sur « {dossier.title_fr} » "
                       f"({artifact.get('text_fr')}).")
        elif kind == "photo" and artifact:
            content = (f"Semaine {number} : tu as écrit la légende d'une photo pour « {dossier.title_fr} » : "
                       f"« {artifact.get('text_fr')} ».")
        elif kind == "micro" and artifact:
            content = (f"Semaine {number} : tu as mené une interview pour « {dossier.title_fr} ». "
                       f"Tes questions : « {artifact.get('text_fr')} ».")
        else:
            content += " On n'a rien bouclé de plus."
        learner_turns = [e for e in loaded.state.events if e.kind == "turn_learner"]
        quote = (artifact or {}).get("learner_fr") or (learner_turns[-1].payload.get("text_fr") if learner_turns else None)
        if self.db.get(NPC, ROMY_ID) is None:
            # The npc_memories FK needs the cast member's row; the season cast has no NPC rows of its own.
            self.db.add(NPC(id=ROMY_ID, name="Romy Tremblay", role="journaliste", backstory="Le Papier de Romy (WP-119)"))
            self.db.flush()
        self.db.add(NPCMemory(
            user_id=row.user_id,
            npc_id=ROMY_ID,
            memory_type="interaction",
            content=content,
            scene_id=str(row.id),
            sentiment="neutral",
            importance=5,
            player_quote=str(quote)[:1000] if quote else None,
        ))

    def _remember_guests(self, loaded: Loaded, *, kind: str) -> None:
        """One ``NPCMemory`` row per guest for what they witnessed (§7 writing back)."""

        row, dossier, state = loaded.row, loaded.dossier, loaded.state
        _, number = parse_week(_week_of(row.week))
        place = stage_for(dossier, loaded.plan).place_fr
        for guest_id in dict.fromkeys(state.guests_entered):
            content = (f"Semaine {number}, {_lower_first(place)} : avec Romy, on a parlé de « {dossier.title_fr} »"
                       " devant moi.")
            position = state.guest_position(guest_id)
            if position == "moved":
                content += " Tu m'as fait changer d'avis."
            elif position == "against":
                content += " On n'était pas d'accord."
            if kind != "none" and state.current_artifact:
                content += f" Tu as laissé quelque chose pour le papier : « {state.current_artifact.get('text_fr')} »."[:400]
            seqs = [e.payload.get("turn_seq") for e in state.events if e.kind == "turn_guest" and e.payload.get("id") == guest_id]
            learner = [e for e in state.events if e.kind == "turn_learner" and e.seq in set(seqs)]
            quote = learner[-1].payload.get("text_fr") if learner else None
            knowledge.remember(
                self.db,
                user_id=row.user_id,
                cast_id=guest_id,
                content=content,
                scene_id=str(row.id),
                quote=quote,
                sentiment="positive" if position == "moved" else "neutral",
            )

    def _record_cost(self, loaded: Loaded) -> None:
        """The session's ``cost_usd`` (every model call it recorded) as one pilot-ledger row:
        the cost report's ``revue`` line (WP-119 §9). Telemetry never costs a close."""

        try:
            from app.services.pilot_events import PilotEventService

            row, state = loaded.row, loaded.state
            PilotEventService(self.db).record(
                REVUE_COST_EVENT_TYPE,
                user_id=row.user_id,
                entity_type="revue_session",
                entity_id=row.id,
                payload={
                    "week": row.week,
                    "dossier_id": row.dossier_id,
                    "turns": state.turns_used,
                    "guests": state.guests_entered,
                    "provider": getattr(self.provider, "name", None),
                    "grader": getattr(self.scorer, "name", None),
                },
                cost_usd=state.cost_usd,
            )
        except Exception as exc:  # noqa: BLE001 - defensive, like the correction cost row
            logger.warning("revue: cost row could not be written ({})", exc)

    # -- «Au comptoir» -------------------------------------------------------------

    def comptoir(self, row: RevueSession, body: Any) -> RvComptoirResult:
        """One act of the comptoir's loop (``comptoir_loop.apply_act``); the session's view
        after it, with the reason when the act was not recorded."""

        from app.services.revue import comptoir_loop

        loaded = load(row)
        if comptoir_loop.session_mode(loaded.state) != "comptoir":
            raise RevueError(409, "revue_not_comptoir")
        if row.status != "active" and not loaded.state.closed:
            raise RevueError(409, "revue_session_closed")
        seq = loaded.state.events[-1].seq if loaded.state.events else 0
        error = comptoir_loop.apply_act(self, loaded, body)
        if (loaded.state.events[-1].seq if loaded.state.events else 0) != seq:
            self._save(loaded)
        return RvComptoirResult(session=session_view(loaded), error_fr=error)

    # -- «Le fil» --------------------------------------------------------------------

    def fil(self, row: RevueSession, body: Any) -> Any:
        """One act of «Le fil» (``fil_loop.apply_act``); the session's view after it, with the
        reason when the act was not recorded."""

        from app.schemas.revue import RvFilResult
        from app.services.revue import fil_loop
        from app.services.revue.assignments import session_mode

        loaded = load(row)
        if session_mode(loaded.state) != "fil":
            raise RevueError(409, "revue_not_fil")
        if row.status != "active" and not loaded.state.closed:
            raise RevueError(409, "revue_session_closed")
        seq = loaded.state.events[-1].seq if loaded.state.events else 0
        error = fil_loop.apply_act(self, loaded, body)
        if (loaded.state.events[-1].seq if loaded.state.events else 0) != seq:
            self._save(loaded)
        return RvFilResult(session=session_view(loaded), error=error)

    # -- «Le titre», «L'intox express» --------------------------------------------------

    def rubrique(self, row: RevueSession, body: Any) -> Any:
        """One act of the session's assignment, played through the generic route
        (``rubriques.LOOPS``); the session's view after it, with the reason when the act was
        not recorded. 409 ``revue_not_rubrique`` on a session dealt none of them."""

        from app.schemas.revue import RvRubriqueResult
        from app.services.revue import rubriques
        from app.services.revue.assignments import session_mode

        loaded = load(row)
        loop = rubriques.loop(session_mode(loaded.state))
        if loop is None:
            raise RevueError(409, "revue_not_rubrique")
        if row.status != "active" and not loaded.state.closed:
            raise RevueError(409, "revue_session_closed")
        seq = loaded.state.events[-1].seq if loaded.state.events else 0
        error = loop.apply_act(self, loaded, body)
        if (loaded.state.events[-1].seq if loaded.state.events else 0) != seq:
            self._save(loaded)
        return RvRubriqueResult(session=session_view(loaded), error=error)

    # -- read ----------------------------------------------------------------------

    def view(self, row: RevueSession) -> RvSessionView:
        return session_view(load(row))


def owned_session(db: Session, user: Any, session_id: str | uuid.UUID, *, lock: bool = False) -> RevueSession:
    try:
        key = session_id if isinstance(session_id, uuid.UUID) else uuid.UUID(str(session_id))
    except ValueError as exc:
        raise RevueError(404, "revue_session_not_found") from exc
    query = select(RevueSession).where(RevueSession.id == key, RevueSession.user_id == user.id)
    if lock:
        query = query.with_for_update().execution_options(populate_existing=True)
    row = db.scalar(query)
    if row is None:
        raise RevueError(404, "revue_session_not_found")
    return row


__all__ = [
    "AUTHORED",
    "FALLBACK_LINE",
    "FakeRevueProvider",
    "OpenAIRevueProvider",
    "RevueEncounter",
    "RevueError",
    "RevueProvider",
    "RevueProviderError",
    "STEER_LINE",
    "available_dossiers",
    "current_week",
    "default_provider",
    "scorer_for",
    "owned_session",
    "season_position",
    "session_view",
    "thread_items",
    "week_view",
]
