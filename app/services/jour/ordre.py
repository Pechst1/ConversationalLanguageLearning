"""The same sentence in another order: «Il n'y a pas de limonade au Mistral.», «Au Mistral, il n'y a pas de limonade.»

A learner who begins with the time or the place has the rule right, and until December 2026 it counted for nothing: put
together from tiles it was wrong, written by hand it was «one way to say it». The other order becomes one more accepted
answer of the sentence (:func:`app.services.jour.items.rule_item`), so phone and server read it alike.

Only what is safe: a time of day or date, and a place where the rest is whole without it («J'ai bu un café | au Mistral»,
but not «Elle va | au cinéma»). Nothing is moved in or out of a second clause, because there it means something else.
"""
from __future__ import annotations

import re

from app.services.answer_acceptance import _gender_of, fold_typography

_DAY = r"(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)"
_PART = r"(?:matin|midi|soir|après-midi)"
_TIME = re.compile(
    rf"(?:(?:avant-)?hier|demain|aujourd'hui)(?: {_PART})?"
    rf"|(?:ce|cet|cette) (?:{_PART}|nuit|week-end|semaine|mois|année|été|hiver|printemps|automne)"
    rf"|(?:la semaine|l'année|le mois|le week-end|l'été|l'hiver|{_DAY}) (?:dernier|dernière|prochain|prochaine)"
    rf"|(?:le )?{_DAY}(?: {_PART})?"
    r"|(?:tout )?le week-end|toute la (?:journée|soirée|nuit|semaine)|le matin|le soir|la nuit|l'après-midi"
    rf"|tous les (?:jours|matins|soirs|week-ends|mois|ans|{_DAY}s)|toutes les (?:semaines|nuits)"
    rf"|chaque (?:jour|matin|soir|semaine|mois|année|{_DAY})"
    r"|à (?:midi|minuit)|en ce moment|à l'époque"
)
_PLACE = re.compile(r"(?:au|aux|à la|à l'|dans|chez|sur|sous|devant|derrière)(?: |(?<='))[\w' -]+")
#: Begins like a place and is none: «Au fait, tu as un stylo ?»
_SAID = re.compile(r"au (?:secours|fait|contraire|moins|fond|revoir|total|début)|à l'(?:avance|aide|inverse)|à la (?:fin|place)\b.*|dans l'ensemble")
#: Another clause begins, or two things are joined.
_CLAUSE = re.compile(r"(?:^|[ '])(?:que|qu|qui|où|dont|quand|si|s|comme|mais|car|parce|lorsque|puisque|et|ou|ni|donc|alors|pendant|(?:l[ae]|les|au|aux|du|des)quel(?:le)?s?)(?=[ ']|$)")
_ASKING = re.compile(r"\best-ce qu[e']")
#: What comes after one of these belongs to it: «pour ce soir», «j'aime le matin», «c'est demain».
_BOUND = set(
    "à de d du des pour avant après depuis dès jusque jusqu jusqu'à vers sauf entre par en sans chez "
    "tout toute tous toutes est c'est était sera sont "
    "aime aimes aimez aimons aiment adore adores adorez préfère préfères préférez préférons déteste détestes détestez "
    "attend attends attendez attendons passe passes passez passé fête fêtes fêtez choisi choisis choisit".split()
)
_DETERMINER = set("un une des de d du le la les mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs ce cet cette ces deux trois quatre cinq".split())
#: A capital at the start that is not a name's.
_SMALL = _DETERMINER | set("je j tu il elle on nous vous ils elles l c ça cela est-ce n ne il-y-a tout tous toute toutes quel quelle ici là aucun aucune plusieurs personne voici voilà".split())


def moved(sentence: str) -> str | None:
    """The sentence with its time or place at the other end, or ``None`` where that is not surely right."""

    body, stop = re.fullmatch(r"(.*?)(\s*[.!?…]*)", sentence.strip(), re.S).groups()  # type: ignore[union-attr]
    before, comma, rest = body.partition(", ")
    if comma:
        # «La semaine dernière, on a réservé une table.», «Au Mistral, Gus boit du jus d'orange.»
        plain = _plain(before)
        placed = _PLACE.fullmatch(plain) is not None and not _SAID.fullmatch(plain) and _CLAUSE.search(plain) is None and _complete(rest) and not _goes(rest)
        if re.search(r"[,;:«»]", rest) or not (_TIME.fullmatch(plain) or placed) or not _whole(rest):
            return None
        last = _plain(rest).split()[-1]
        return None if last in _BOUND else f"{_upper(rest)} {before[:1].lower()}{before[1:]}{stop}"
    if re.search(r"[;:«»]", body):
        return None
    words = body.split(" ")
    for at in range(2, len(words)):
        rest, end = " ".join(words[:at]), " ".join(words[at:])
        plain = _plain(end)
        if _TIME.fullmatch(plain) is None and not (_PLACE.fullmatch(plain) and _complete(rest)):
            continue
        return f"{_upper(end)}, {_lower(rest)}{stop}" if _whole(rest) and not _CLAUSE.search(plain) and _plain(rest).split()[-1] not in _BOUND else None
    return None


def _plain(text: str) -> str:
    return " ".join(fold_typography(text).split())


def _whole(text: str) -> bool:
    return _CLAUSE.search(_ASKING.sub("", _plain(text))) is None


def _complete(text: str) -> bool:
    """A thing stands at its end («un café», «pas de pain»), so what follows says only where."""

    words = _plain(text).replace("'", "' ").split()
    if len(words) < 3 or words[-2].rstrip("'") not in _DETERMINER | {"l"}:
        return False
    # «elle rêve de vivre | au bord de la mer»: a verb, and the place is its own; «un kilo de sucre» is none
    verb = re.search(r"(?:er|ir|re)$", words[-1]) and not (words[-1].endswith("re") and _gender_of(words[-1]))
    return not (words[-2] in {"de", "d'"} and verb)


def _goes(text: str) -> bool:
    """It ends in a place already («Gus va à la gare»): a second one behind it would read as part of the first."""

    words = _plain(text).split()
    return any(_PLACE.fullmatch(" ".join(words[at:])) for at in range(1, len(words)))


def _upper(text: str) -> str:
    return text[:1].upper() + text[1:]


def _lower(text: str) -> str:
    first = re.split(r"[ '’]", text, maxsplit=1)[0].lower()
    return text[:1].lower() + text[1:] if first in _SMALL or _TIME.fullmatch(_plain(text)) else text


__all__ = ["moved"]
