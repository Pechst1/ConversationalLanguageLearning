"""Nothing right is taught as the mistake, and a model sentence is one somebody would say (reading of episodes 1 to 15, PR 1403)."""
from __future__ import annotations

import json
import random
import re
from pathlib import Path

import pytest

from app.services import item_bank

ROOT = Path(__file__).resolve().parents[1]
CARDS = ROOT / "app/data/rule_cards/fr2_A2.json"
DRILLS = ROOT / "web-frontend/components/jour/script/drills.json"

#: «À vingt ans, j'écrivais une lettre.»: one letter is no habit; «souvent» makes it one.
ONE_OF_THEM = re.compile(r"(?:ais|ait|ions|iez|aient) (?!souvent\b)(?:une?|deux) ")


@pytest.fixture(scope="module")
def drills() -> dict[str, dict]:
    return json.loads(DRILLS.read_text(encoding="utf-8"))


def test_a_habit_is_not_one_letter(drills: dict[str, dict]) -> None:
    bank = item_bank.default_bank()
    unit = "FR2_A22_IMPARFAIT"
    frames = {frame.frame_id: frame for frame in bank.frames(unit)}
    rng = random.Random("habit")
    said: set[str] = set()
    for _ in range(600):
        try:
            said.add(bank.render(frames["imp-habit"], bank._bind(frames["imp-habit"], rng, frozenset())).sentence)
        except item_bank.RenderError:
            continue
    assert len(said) > 200, "the frame still has plenty to say"
    assert not [fr for fr in said if ONE_OF_THEM.search(fr)]
    assert not [item["fr"] for item in drills[unit]["items"] if ONE_OF_THEM.search(item["fr"])]
    assert any("souvent" in item["fr"] for item in drills[unit]["items"])


def test_everything_became_clear_is_right() -> None:
    lexicon = (ROOT / "app/data/grammar_templates/lexicon.json").read_text(encoding="utf-8")
    assert "tout a été clair" not in lexicon and "elle a eu l'air inquiète" not in lexicon
    assert "tout a été clair" not in DRILLS.read_text(encoding="utf-8")


def test_the_phone_rang_once() -> None:
    """Without «hier soir» «je lisais quand le téléphone sonnait» is a habit, and right."""

    text = CARDS.read_text(encoding="utf-8")
    assert '"Je lisais quand le téléphone sonnait."' not in text
    assert text.count('"Hier soir, je lisais quand le téléphone sonnait."') == 2
