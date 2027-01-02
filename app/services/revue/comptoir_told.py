"""«Au comptoir», as one learner reads it: who said something false can be told from the text alone.

The desk (``comptoir.py``) checks a take against everything the dossier knows, but the learner reads
three or four sentences of it. «En 1965, le studio commande» against «En 1966, on entend un extrait»
was a guess: neither year had been on the screen (#1372). So, for every story and band, by code:

- each quote of the «who said something false?» step says only numbers, dates and names that the
  learner has read, and read of the same thing (a ball on the 13th is not settled by fireworks on the
  13th); the true value behind the false detail is there to be read too;
- where a take has another sentence that the text already answers, that one is quoted instead;
- what is still missing is told: the dossier's own sentences that carry it follow the lead
  (:data:`FACTS`: how many, and how long they may be at each band);
- where that does not work out either, the band has no such question, and the liar says the true value.

What no code can tell is whether two sentences contradict each other in other words («he never sings in
Paris»): that stays the desk's work. Nothing here asks a model, and nothing is stored: the same dossier
and band always read the same.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field

from app.services.revue import comptoir, voice
from app.services.revue.comptoir import ci, contains, in_story, numbers, sentences, word_count
from app.services.revue.dossier import (
    ComptoirGuest,
    ComptoirIntox,
    ComptoirTakes,
    ComptoirText,
    EditorialDossier,
    StoryLead,
    comptoir_band,
)

#: What may be told after the lead: so many sentences, of so many words each.
FACTS: dict[str, tuple[int, int]] = {"a1": (2, 20), "a2": (2, 26), "b1": (3, 45)}

_DIGITS = {
    word: str(value)
    for value, word in enumerate(
        "deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize".split(), start=2
    )
} | {"vingt": "20", "trente": "30", "quarante": "40", "cinquante": "50", "soixante": "60", "cent": "100", "mille": "1000"}
#: Names that are the speaker's own and say nothing about the story.
_OWN = {word for name in comptoir.NAME_FR.values() for word in re.findall(r"[a-z]+", ci(name))} | {
    "quebec", "quebecois", "quebecoise", "methode", "monsieur", "madame", "mistral",
}
#: A number written with hyphens is one number: «quatre-vingts» is not four.
_TOKEN = re.compile(r"\d+(?:[\s.]\d{3})*(?:,\d+)?|[^\W\d_]+(?:-[^\W\d_]+)*")
#: Counts that are neither digits nor in the desk's list: «une douzaine», «le troisième», «un seul».
_COUNTING = re.compile(r"(?:douz|diz|quinz|vingt|trent|quarant|cinquant|soixant|cent)aines?|[a-z-]+ieme|seule?|uniques?")
#: Who or what a sentence may begin with without naming anybody, before a verb.
_HEADS = frozenset("""
    ca cela ceci il ils elle elles on nous vous tu je qui que quoi tout toute tous toutes rien personne chacun
    chacune ce c'est y moi toi lui ici la quand aujourd'hui hier demain paris
""".split())
_HEAD_VERB = frozenset("est etait sera sont etaient seront a avait aura ont avaient fait faisait".split())
#: Words that are in any sentence, so that two sentences with one of them in common need not speak of one thing.
_PLAIN = frozenset("""
    avec sans dans pour plus moins mais donc alors quand comme cette leur leurs elle elles nous vous tout tous toute
    toutes tres trop bien aussi encore deja etait etaient sont sera avait avoir etre fait faire peut peuvent entre
    apres avant depuis jusqu chez cher chou voyons parce moi chaque fois heure heures jour jours semaine semaines mois
    annee annees selon environ presque souvent toujours jamais
    les des une est aux par sur qui que pas son ses mes mon ton tes nos vos ils ont ici lui moi toi ces cet oui non
    ans fois dit deux mais car
""".split())


@dataclass(frozen=True)
class Told:
    """The lead with the facts the quotes need, the takes, and the quote of each guest (``{}``: no question)."""

    lead: StoryLead
    takes: ComptoirTakes
    quotes: dict[str, str] = field(default_factory=dict)


def _names(story: str) -> set[str]:
    """The words the story writes with a capital inside a sentence, and never without one."""

    inside = {ci(w) for s in sentences(story) for w in re.findall(r"[^\W\d_]+", s)[1:] if w[:1].isupper() and len(w) >= 3}
    return inside - {ci(w) for w in re.findall(r"[^\W\d_]+", story) if w[:1].islower()}


def checkable(text: str, names: set[str] = frozenset()) -> set[str]:  # type: ignore[assignment]
    """The numbers (in digits or words), months, weekdays and names ``text`` says. ``names``: the story's,
    so that one is known at the head of a sentence as well."""

    found = set(numbers(text))
    for sentence in sentences(text):
        tokens = _TOKEN.findall(sentence)
        for index, whole in enumerate(tokens):
            if whole[:1].isdigit():
                continue
            parts = ci(whole).split("-")
            if len(parts) > 1 and sum(part in comptoir._COUNT_WORDS or part == "vingts" for part in parts) > 1:  # noqa: SLF001
                found.add("-".join(part.rstrip("s") for part in parts))
                continue
            for at, token in enumerate(whole.split("-")):
                key = ci(token)
                # «Bercy était plein»: a word nobody knows, at the head and before its verb, is a name too
                head = index == at == 0 and key not in _HEADS and [ci(t) for t in tokens[1:2]] and ci(tokens[1]) in _HEAD_VERB
                if key in _DIGITS:
                    found.add(_DIGITS[key])
                elif key in comptoir._COUNT_WORDS or key in comptoir._CALENDAR or _COUNTING.fullmatch(key):  # noqa: SLF001
                    found.add(key)
                elif key not in _OWN and (key in names or ((index + at > 0 or head) and token[:1].isupper() and len(token) >= 3)):
                    found.add(key)
    return found


def _about(text: str) -> set[str]:
    """What a sentence speaks of: the beginnings of its words, without numbers, dates and the words of any sentence."""

    words = re.findall(r"[a-z]{3,}", ci(text))
    return {w[:5] for w in words if not (w in _PLAIN or w in _OWN or w in _DIGITS or w in comptoir._COUNT_WORDS or w in comptoir._CALENDAR)}  # noqa: SLF001


def _unsettled(quote: str, read: list[str], claims: list[str], names: set[str]) -> set[str]:
    """What ``quote`` says that ``read`` does not have; or has of another thing only, where a claim of the dossier
    has it of this one (the fireworks on the 13th are read, and the quote dances on the 13th)."""

    about = _about(quote)

    def same(detail: str, text: str) -> bool:
        return detail in checkable(text, names) and bool(about & _about(text))

    return {
        detail for detail in checkable(quote, names)
        if not any(same(detail, text) for text in read)
        and (any(same(detail, text) for text in claims) or not any(detail in checkable(text, names) for text in read))
    }


def _sentences_of(claim_fr: str, limit: int) -> list[str]:
    """What may be told of a claim, the shortest first: its first half, which stands alone before a «;», and the whole."""

    whole = voice.french_typography(re.sub(r"\s+", " ", claim_fr).strip())
    texts = dict.fromkeys(text if re.search(r"[.!?…»]$", text) else f"{text}." for text in (re.split(r"\s*;\s*", whole, maxsplit=1)[0], whole))
    return [text for text in texts if word_count(text) <= limit]


def _quotes_in(take: str) -> list[tuple[str, str]]:
    """What may be quoted of a take: each sentence, and the same with the next one where it is short («Sept jours
    sur sept ? Mon cher, c'est trop de bruit.»)."""

    rows = sentences(take)
    return [(row, f"{row} {rows[i + 1]}" if word_count(row) < 6 and i + 1 < len(rows) else row) for i, row in enumerate(rows)]


def _lie(take: str, wrong: str) -> str:
    """The sentence with the false detail."""

    return next((quote for row, quote in _quotes_in(take) if contains(row, wrong)), take)


def _without(text: str, phrase: str) -> str:
    """``text`` without ``phrase``, whatever its case and accents."""

    at = ci(text).find(ci(phrase).strip(" .,!?…"))
    return text if at < 0 or len(ci(text)) != len(text) else f"{text[:at]} {text[at + len(ci(phrase).strip(' .,!?…')):]}"


def _question(dossier: EditorialDossier, takes: ComptoirTakes, intox: ComptoirIntox, band: str) -> tuple[list[str], dict[str, str]] | None:
    """The facts to tell and the quotes to show, or ``None`` where the question cannot be made fair."""

    most, limit = FACTS[comptoir_band(band)]
    read = " ".join([dossier.title_fr + ".", dossier.lead_for(band).fr, takes.question.fr])
    story = " ".join([read, dossier.summary_fr, *(c.fr for c in dossier.claims)])
    names = _names(story)
    facts: list[str] = []

    shown, claims = sentences(read), [c.fr for c in dossier.claims]

    def settled(quote: str) -> bool:
        return not _unsettled(quote, [*shown, *facts], claims, names)

    def tell(quote: str) -> bool:
        """Adds the shortest facts that settle ``quote``; leaves everything as it was where there are none."""
        added: list[str] = []
        while missing := _unsettled(quote, [*shown, *facts, *added], claims, names):
            left = {
                text: len(_unsettled(quote, [*shown, *facts, *added, text], claims, names))
                for c in dossier.claims for text in _sentences_of(c.fr, limit)
            }
            best = min(left, key=lambda text: (left[text], word_count(text)), default=None)
            if best is None or left[best] >= len(missing) or len(facts) + len(added) >= most:
                return False
            added.append(best)
        facts.extend(added)
        return True

    if contains(read, intox.wrong_fr):
        return None
    if not in_story(read, intox.right_fr):
        claim = dossier.claims_by_id().get(intox.claim_id)
        fact = next((text for text in _sentences_of(claim.fr, limit) if contains(text, intox.right_fr)), None) if claim else None
        if fact is None:
            return None
        facts.append(fact)
    quotes: dict[str, str] = {}
    liar = next(guest for guest in takes.guests if guest.id == intox.by)
    quotes[liar.id] = _lie(liar.take.for_band(band).fr, intox.wrong_fr)
    if not tell(_without(quotes[liar.id], intox.wrong_fr)):
        return None
    for guest in takes.guests:
        if guest.id == liar.id:
            continue
        rows = [(quote, checkable(row, names), checkable(quote, names)) for row, quote in _quotes_in(guest.take.for_band(band).fr)]
        # a sentence that holds something to check: as the text stands, else with what it needs; else one that holds nothing
        quote = next((text for text, own, _says in rows if own and settled(text)), None)
        quote = quote or next((text for text, own, _says in rows if own and tell(text)), None)
        quote = quote or max(
            (text for text, _own, says in rows if not says and word_count(text) >= 4 and not text.rstrip().endswith("?")),
            key=word_count, default=None,
        )
        if quote is None:
            return None
        quotes[guest.id] = quote
    # with a fact in the liar's sentence alone, nobody has to read anything
    if not any(checkable(quote, names) for cast_id, quote in quotes.items() if cast_id != liar.id):
        return None
    return facts, {guest.id: quotes[guest.id] for guest in takes.guests}


def _same_slip(translation: str | None, intox: ComptoirIntox) -> str | None:
    """The translation with the true number, where the lie is one number; else none, since it still says the false thing."""

    false, true = (re.findall(r"\d+", text) for text in (intox.wrong_fr, intox.right_fr))
    slips = [(a, b) for a, b in zip(false, true, strict=False) if a != b]
    if not translation or len(false) != len(true) or len(slips) != 1:
        return None
    fixed, times = re.subn(rf"(?<!\d){slips[0][0]}(?!\d)", slips[0][1], translation)
    words_differ = re.sub(r"\d+", "", ci(intox.wrong_fr)) != re.sub(r"\d+", "", ci(intox.right_fr))
    return fixed if times == 1 and not words_differ else None


def _clashes(before: str, right: str, after: str, wrong: str) -> bool:
    """Whether the true value cannot simply stand where the false one stood («près d'un million de» and «500 000»)."""

    def vowel(text: str) -> bool:
        return bool(re.match(r"[aeiouyh]", ci(text))) and not re.match(r"(?:huit|onz)", ci(text))

    elided = bool(re.search(r"['’]$", before))
    if elided != vowel(right) and (elided or re.search(r"(?:^|\s)(?:de|que|le|la|je|ne|se)\s$", before, re.IGNORECASE)):
        return True
    counted = [bool(re.search(r"(?:million|milliard)s?$", ci(text).strip(" .,!?…"))) for text in (wrong, right)]
    return counted[0] != counted[1] and after.strip()[:1].isalpha()


def _honest(takes: ComptoirTakes, intox: ComptoirIntox, band: str) -> ComptoirTakes:
    """The takes without the question at ``band``: what nobody corrects there is not said either."""

    key = comptoir_band(band)

    def told(guest: ComptoirGuest) -> ComptoirGuest:
        if guest.id != intox.by:
            return guest
        take = getattr(guest.take, key)
        text = take.fr
        wrong = ci(intox.wrong_fr).strip(" .,!?…")
        while (at := ci(text).find(wrong)) >= 0 and len(ci(text)) == len(text) and wrong not in ci(intox.right_fr):
            right = intox.right_fr
            if not text[:at].strip() or re.search(r"[.!?…]\s*$", text[:at]):
                right = right[:1].upper() + right[1:]
            sentence = next((row for row in sentences(text) if wrong in ci(row)), None)
            rest = text.replace(sentence, " ", 1) if sentence else ""
            if _clashes(text[:at], right, text[at + len(wrong):], wrong) and word_count(rest) >= 4:
                return guest.model_copy(update={"take": guest.take.model_copy(update={key: ComptoirText(fr=re.sub(r"\s+", " ", rest).strip())})})
            text = text[:at] + right + text[at + len(wrong):]
        honest = ComptoirText(fr=text, en=_same_slip(take.en, intox), de=_same_slip(take.de, intox))
        return guest.model_copy(update={"take": guest.take.model_copy(update={key: honest})})

    bands = [b for b in intox.bands if b != key]
    return takes.model_copy(update={
        "guests": [told(guest) for guest in takes.guests],
        "intox": intox.model_copy(update={"bands": bands}) if bands else None,
    })


def told(dossier: EditorialDossier, takes: ComptoirTakes, band: str) -> Told:
    lead = dossier.lead_for(band)
    intox = takes.intox_for(band)
    if intox is None:
        return Told(lead=lead, takes=takes)
    question = _question(dossier, takes, intox, band)
    if question is None:
        return Told(lead=lead, takes=_honest(takes, intox, band))
    facts, quotes = question
    return Told(lead=lead.model_copy(update={"fr": " ".join([lead.fr.strip(), *facts])}), takes=takes, quotes=quotes)


__all__ = ["Told", "checkable", "told"]
