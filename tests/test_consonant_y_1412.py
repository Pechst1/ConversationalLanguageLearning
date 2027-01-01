"""#1412: the partitive exercise refused «Je fais du yoga» and taught «de l’yoga».

A y before a vowel is a consonant («le yoga», «du yaourt», «un prof de yoga»); only the y that
is a vowel itself elides («j’y vais», «Yves», «l’Yonne»), and «les yeux» keeps «d’yeux».
"""
from __future__ import annotations

import json
import random
import re
from itertools import islice
from pathlib import Path

import pytest

from app.services import item_bank as ib
from app.services.answer_acceptance import judge

WRONG = re.compile(r"(?<!\w)(?:l|d|qu|j|cet )['’ ]?(?<=['’ ])yoga", re.IGNORECASE)
DRILLS = Path(__file__).resolve().parents[1] / "web-frontend/components/jour/script/drills.json"


@pytest.mark.parametrize("word", ["yoga", "yaourt", "yaourts", "yen", "yéti", "yacht", "Yémen", "yo-yo"])
def test_a_consonant_y_keeps_the_whole_article(word: str) -> None:
    assert not ib.starts_with_vowel(word)
    assert ib.elide("le", word) == f"le {word}"
    assert ib.elide("de", word) == f"de {word}"


@pytest.mark.parametrize("word", ["y", "Yves", "Yvette", "yeux", "Yonne", "hôtel", "eau"])
def test_a_vowel_sound_still_elides(word: str) -> None:
    assert ib.starts_with_vowel(word)
    assert ib.elide("de", word) == f"d'{word}"


def test_the_partitive_of_yoga_is_du_and_de_l_is_the_trap() -> None:
    filters = ib.default_bank().filters
    yoga = next(entry for entry in ib.lexicon().pool("activity") if entry["fr"] == "yoga")
    assert filters.part(yoga) == "du yoga"
    assert "du yoga" not in filters.part_x(yoga)
    assert filters.def_(yoga) == "le yoga"


@pytest.mark.parametrize("unit", ["FR2_A11_PARTITIVE", "FR2_B11_DONT"])
def test_no_sentence_elides_before_yoga(unit: str) -> None:
    bank = ib.default_bank()
    sentences = [
        item.sentence
        for item in islice(bank.sample(unit, random.Random(1), detector=ib.unit_detector(unit)), 400)
    ]
    about = [sentence for sentence in sentences if "yoga" in sentence]
    assert about, "the unit no longer speaks of yoga: this test proves nothing"
    assert [sentence for sentence in about if WRONG.search(sentence)] == []


def test_the_drills_the_phone_brings_along_say_du_yoga() -> None:
    items = [item for unit in json.loads(DRILLS.read_text(encoding="utf-8")).values() for item in unit["items"]]
    about = [item for item in items if "yoga" in item["fr"]]
    assert about, "no drill speaks of yoga: this test proves nothing"
    assert [item["fr"] for item in about if WRONG.search(item["fr"])] == []
    assert [item["fr"] for item in about if "du yoga" in item["traps"]] == []


@pytest.mark.parametrize("word", ["yaourt", "yen"])
def test_a_word_card_takes_the_article_before_a_consonant_y(word: str) -> None:
    assert judge(f"le {word}", [word], article_optional=True).correct
    assert not judge(f"l'{word}", [word], article_optional=True).correct


def test_a_word_card_still_refuses_the_whole_article_before_a_vowel() -> None:
    assert judge("le arbre", ["arbre"], article_optional=True).note == "elision"
