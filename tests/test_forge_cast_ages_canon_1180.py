"""#1180: La Forge's age items made Margaux 47 while the canon says she is in her late fifties.

Walk of 2 Dec 2026 (`a1-de-fresh`, day 2, La Forge on «Avoir»): «Marin demande l'âge de
Margaux. Elle a quarante-sept ans.» The world bible (``world.json``, ``margaux_barman.role``)
says Margaux has owned Le Mistral «since 2001, in her late fifties».

Why the code allowed it: the drill bank kept its own cast with its own ages
(``lexicon.json`` ``cast[].age``, Margaux ``[40, 50]``) and ``num:age@C`` drew from it;
the canon stated ages only in prose, so nothing tied the two copies together (#147: the
cast is not one registry). Now the canon carries a machine-readable ``age`` band on its
cast rows, the bank reads its people's ages from there, and a person of the cast whose
canon fixes no age is never given one by an age frame.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

from app.services import item_bank as ib
from app.services import item_semantics as semantics

_REPO = Path(__file__).resolve().parents[1]
_WORLD = _REPO / "app" / "data" / "season" / "s1" / "world.json"
_LEXICON = _REPO / "app" / "data" / "grammar_templates" / "lexicon.json"
UNIT = "FR2_A11_AVOIR"


def _canon_ages() -> dict[str, tuple[int, int] | None]:
    """``{world bible id: (youngest, oldest)}`` as the season's canon states it, or ``None``."""

    world = json.loads(_WORLD.read_text(encoding="utf-8"))
    ages: dict[str, tuple[int, int] | None] = {}
    for row in world["cast"]:
        age = row.get("age")
        ages[row["id"]] = (int(age[0]), int(age[1])) if age else None
    return ages


def test_the_canon_states_the_ages_its_prose_gives():
    """Margaux «in her late fifties», M. Marchand «74», Camille «about thirty»."""

    ages = _canon_ages()
    margaux = ages.get("margaux_barman")
    assert margaux is not None and 55 <= margaux[0] <= margaux[1] <= 59, (
        f"the canon gives Margaux no age band in her late fifties: {margaux}"
    )
    assert ages.get("landlord_marchand") == (74, 74), ages.get("landlord_marchand")
    camille = ages.get("camille_marchand")
    assert camille is not None and camille[0] <= 30 <= camille[1] and camille[1] - camille[0] <= 4, camille


def test_every_age_lexicon_json_gives_the_cast_lies_in_the_canon():
    """The guard: a cast entry of the drill bank with an ``age`` may not leave the canon's band."""

    ages = _canon_ages()
    raw = json.loads(_LEXICON.read_text(encoding="utf-8"))
    drifted = []
    for entry in raw["cast"]:
        if not entry.get("age"):
            continue
        canon = ages.get(entry.get("bible"))
        low, high = entry["age"]
        if canon is None or not (canon[0] <= low <= high <= canon[1]):
            drifted.append((entry["id"], [low, high], canon))
    assert drifted == [], f"the drill bank keeps cast ages the canon does not state: {drifted}"


def test_the_bank_cast_takes_its_ages_from_the_canon():
    """Every person the age frames can bind carries the canon's band, or none at all."""

    ages = _canon_ages()
    wrong = []
    for entry in ib.lexicon().pool("cast"):
        canon = ages.get(entry.get("bible"))
        served = tuple(entry["age"]) if entry.get("age") else None
        if served != canon:
            wrong.append((entry["id"], served, canon))
    assert wrong == [], f"the bank's cast ages are not the canon's: {wrong}"


def test_a_cast_member_without_a_canon_age_is_given_none():
    """``num:age@C`` never invents an age for a person whose canon fixes none."""

    margaux = next(entry for entry in ib.lexicon().pool("cast") if entry["id"] == "margaux")
    ageless = {key: value for key, value in margaux.items() if key != "age"}
    forty = next(entry for entry in ib.lexicon().pool("num") if entry.get("value") == 40)
    assert semantics.link_clash(ageless, forty) is not None, "an ageless cast member was given the age 40"
    # A noun head (a price, a count) is not a person: its numbers stay free.
    noun = next(entry for entry in ib.lexicon().pool("noun") if not entry.get("bible"))
    assert semantics.link_clash(noun, forty) is None


def test_sampled_age_items_never_make_margaux_younger_than_her_canon():
    """The walk's séance, over seeds: no «Elle a quarante-sept ans» about Margaux."""

    bank = ib.default_bank()
    seen = 0
    young = []
    for seed in range(16):
        for item in bank.generate(UNIT, 80, seed=f"age-1180:{seed}"):
            bindings = dict(item.bindings)
            cast, number = bindings.get("C"), bindings.get("M")
            if not cast or not number or cast.get("id") != "margaux" or not re.search(r"\bans\b", item.sentence):
                continue
            seen += 1
            if int(number["value"]) < 55:
                young.append(item.sentence)
    assert seen, "no age item about Margaux was sampled"
    assert young == [], f"La Forge makes Margaux younger than her late fifties: {young[:4]}"
