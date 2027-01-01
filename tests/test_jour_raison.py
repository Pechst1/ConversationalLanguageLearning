"""«Le jour»: a right sentence in another order counts, and a wrong one says why."""
from __future__ import annotations

import random

import pytest

from app.services import item_bank
from app.services.jour.items import RIGHT, WRONG, grade, rule_item
from app.services.jour.ordre import moved


@pytest.mark.parametrize(
    ("said", "also"),
    [
        ("Il n’y a pas de limonade au Mistral.", "Au Mistral, il n’y a pas de limonade."),
        ("J'ai écrit un article ce matin.", "Ce matin, j'ai écrit un article."),
        ("La semaine dernière, on a réservé une table au Mistral.", "On a réservé une table au Mistral la semaine dernière."),
        ("Avant-hier, elles ont dîné avec Gus.", "Elles ont dîné avec Gus avant-hier."),
        ("Marin dîne avec moi ce soir.", "Ce soir, Marin dîne avec moi."),
        ("Elles dansent au Mistral tout le week-end.", "Tout le week-end, elles dansent au Mistral."),
        ("Est-ce que Gus réserve une table au Mistral ?", "Au Mistral, est-ce que Gus réserve une table ?"),
        ("Au Mistral, Gus boit du jus d’orange.", "Gus boit du jus d’orange au Mistral."),  # #1389
        ("Au marché du canal, Marin achète un kilo de tomates.", "Marin achète un kilo de tomates au marché du canal."),
        ("Au marché du canal, Margaux achète un kilo de sucre.", "Margaux achète un kilo de sucre au marché du canal."),
        ("Il n'y a pas de beurre au marché.", "Au marché, il n'y a pas de beurre."),
        ("À la boulangerie, il n'y a pas de pain.", "Il n'y a pas de pain à la boulangerie."),
    ],
)
def test_the_time_or_the_place_may_stand_at_either_end(said, also):
    assert moved(said) == also


@pytest.mark.parametrize(
    "said",
    [
        "Elle va au cinéma.",  # it is where she goes, not where something happens
        "Marin habite dans un nouvel immeuble.",
        "Elle rêve de vivre au bord de la mer.",
        "J'aime le matin.",
        "C'est demain.",
        "Garde la moitié de la tarte pour ce soir.",
        "Hier, il a dit qu'il venait.",  # it would be another day
        "Le problème auquel je pense depuis hier.",
        "C'est un sujet sur lequel ils se disputent toujours.",
        "Il y a trois restaurants ; auquel on va ce soir ?",
        "Romy est malade, elle rentre ce soir.",
        "Au Mistral, elle dîne.",  # only what is whole without the place
        "Au Mistral, Gus dit qu'il veut un café.",  # he wants it somewhere else
        "Au Mistral, Gus boit un café, Romy un thé.",
        "Au secours, appelez un médecin !",  # not a place
        "Au fait, tu as un stylo ?",
        "Au Mistral, Gus va à la gare.",  # the gare is not at the Mistral
        "Merci.",
    ],
)
def test_what_would_mean_something_else_or_sound_wrong_stays_where_it_is(said):
    assert moved(said) is None


def _items(unit: str, native: str, count: int = 3) -> list[dict]:
    found = []
    for candidate in item_bank.default_bank().sample(unit, random.Random(unit)):  # noqa: S311 - reproducible
        if (item := rule_item(candidate, concept_id=1, native=native)) is not None:
            found.append(item)
        if len(found) == count:
            break
    return found


def test_another_order_is_right_however_the_sentence_is_asked_and_the_mistake_stays_one():
    items = [item for item in _items("FR2_A11_IL_Y_A", "de", 40) if moved(item["fr"])]
    missed = 0
    for item in items:
        also = moved(item["fr"])
        assert grade(item, "tiles", also) == grade(item, "write", also) == RIGHT
        for trap in item["traps"]:
            slipped = also.replace(item["w"], trap).replace(item["w"][:1].lower() + item["w"][1:], trap)
            if slipped != also:
                missed += 1
                assert grade(item, "tiles", slipped) == grade(item, "write", slipped) == WRONG
    assert len(items) > 5 and missed > 5


def test_a_sentence_that_begins_with_the_place_also_takes_it_at_the_end():
    items = [item for item in _items("FR2_A11_PARTITIVE", "de", 120) if item["fr"].startswith("Au ")]
    assert len(items) > 3, "the partitive no longer begins with a place: this test proves nothing"
    for item in items:
        before, rest = item["fr"].rstrip(".").split(", ", 1)
        also = f"{rest} {before[0].lower()}{before[1:]}."
        assert grade(item, "tiles", also) == grade(item, "write", also) == RIGHT, also
        slipped = also.replace(item["w"], item["traps"][0])
        assert slipped != also and grade(item, "write", slipped) == WRONG, slipped


@pytest.mark.parametrize("native", ["de", "en"])
def test_every_rule_of_the_bank_has_a_line_for_when_it_goes_wrong(native):
    missing = [unit for unit in item_bank.template_units() if not item_bank.item_unit_rule({"bank_unit": unit}, native)]
    assert missing == []


def test_the_reason_travels_with_the_sentence_and_an_elision_has_its_own():
    for native, word in (("de", "Vokal"), ("en", "vowel")):
        items = _items("FR2_A11_LE_LA", native, 30)
        assert all(item["why"] == item_bank.item_unit_rule({"bank_unit": "FR2_A11_LE_LA"}, native) for item in items)
        elided = [(item, trap, text) for item in items for trap, text in item.get("because", {}).items()]
        assert elided, "«la église»"
        for item, trap, text in elided:
            assert trap in item["traps"] and word in text


def test_no_reason_speaks_of_another_word():
    # the rule card says «Livre is masculine» and «mon before a vowel»; beside «ma téléphone» that would be wrong
    for item in _items("FR2_A11_POSSESSIVES", "de", 40):
        assert "Livre" not in str(item.get("because")), item["fr"]
