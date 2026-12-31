"""«Le jour»: the sentences of a rule are not all alike."""
from __future__ import annotations

import random
from collections import Counter
from types import SimpleNamespace

import pytest

from app.services import item_bank
from app.services.jour.items import rule_item
from app.services.jour.practice import RULE_ITEMS
from app.services.jour.varie import WINDOW, form, varied


def _one(target: str, before: str = "", after: str = "", name: str | None = None) -> SimpleNamespace:
    return SimpleNamespace(target=target, prefix=before, suffix=after, name=name or f"{before}{target}{after}")


def _names(stream, count, **more):
    return varied(stream, count=count, build=more.pop("build", lambda item: item.name), tries=more.pop("tries", 200), **more)


def test_another_person_comes_first_and_the_bank_decides_between_equals():
    stream = [_one("tu as fini", name="a"), _one("tu as trouvé", name="b"), _one("tu as perdu", name="c"), _one("elles ont pris", name="d"), _one("nous avons lu", name="e")]
    assert _names(stream, 3) == ["a", "d", "e"]
    assert _names(stream, 5)[:3] == ["a", "d", "e"], "and the others are still there when they are needed"
    assert len(_names(stream, 5)) == 5


def test_the_person_is_found_beside_the_gap_too():
    assert form(_one("veut goûter", "Elle "))["person"] == form(_one("on a goûté", "Hier, "))["person"] == 3
    assert form(_one("j'ai lu"))["person"] == form(_one("peux", "Je "))["person"] == 1
    assert form(_one("du", "La porte "))["person"] == 0


def test_the_same_verb_is_only_taken_when_nothing_else_is_left():
    stream = [_one("je vois", name="a"), _one("tu vois", name="b"), _one("nous vois", name="c"), _one("je lis", name="d")]
    assert _names(stream, 2) == ["a", "d"]


def test_what_cannot_be_asked_is_left_out_and_nobody_looks_for_ever():
    stream = (_one(f"tu as mot{n}", name=str(n)) for n in range(10_000))
    assert len(_names(stream, 5, build=lambda item: None if int(item.name) % 2 else item.name)) == 5
    looked = []
    assert _names((looked.append(n) or _one(f"tu as mot{n}") for n in range(10_000)), 5, build=lambda _item: None, tries=60) == []
    assert len(looked) == 60 and WINDOW < 60
    assert _names([], 5) == []


@pytest.mark.parametrize(
    "unit", ["FR2_A12_PC_CHUNKS", "FR2_A11_ETRE", "FR2_A22_IMPARFAIT", "FR2_A21_PC_ETRE", "FR2_A12_MODALS", "FR2_A12_FUTUR_PROCHE", "FR2_A11_ER_VERBS"]
)
def test_a_verb_is_asked_for_with_different_people(unit):
    for seed in range(4):
        shown = []

        def build(candidate, shown=shown):
            if (item := rule_item(candidate, concept_id=1, native="de")) is not None:
                shown.append(form(candidate))
            return item

        stream = item_bank.default_bank().sample(unit, random.Random(f"{seed}:{unit}"))  # noqa: S311 - reproducible
        assert len(varied(stream, count=RULE_ITEMS, build=build, tries=200)) == RULE_ITEMS
        people = Counter(one["person"] for one in shown if one["person"])
        assert max(people.values()) <= 2, [one["answer"] for one in shown]
        assert len({one["verb"] for one in shown}) >= RULE_ITEMS - 1 or unit == "FR2_A11_ETRE"
