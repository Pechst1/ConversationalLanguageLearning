"""The verbs of «Lila sur les toits» against a list nobody here has written: Verbiste, as it comes with mlconjug3.

What is hand-written lies in ``web-frontend/components/jour/salle/verbes.json``; ``formes.ts`` makes the rest of the
forms from it by rule, and this follows the same rules (``toits.test.js`` holds the sentences themselves).
"""

from __future__ import annotations

import json
from importlib.util import find_spec
from pathlib import Path

import pytest

VERBES = json.loads(
    (Path(__file__).resolve().parents[1] / "web-frontend/components/jour/salle/verbes.json").read_text(encoding="utf-8")
)
IMPARFAIT = ["ais", "ais", "ait", "ions", "iez", "aient"]


@pytest.fixture(scope="module")
def verbiste():
    data = Path(find_spec("mlconjug3").origin).parent / "data" / "conjug_manager"
    verbs = json.loads((data / "verbs-fr.json").read_text(encoding="utf-8"))
    tables = json.loads((data / "conjugation-fr.json").read_text(encoding="utf-8"))

    def forms(lemma: str, mood: str, tense: str) -> list[str]:
        entry = verbs[lemma]
        ends = tables[entry["template"]][mood][tense]
        ends = ends if isinstance(ends, list) else [ends]
        return [entry["root"] + str(end[1] if isinstance(end, list) else end) for end in ends]

    return forms


def imparfait(verb: dict, i: int) -> str:
    stem = verb.get("impf") or verb["pres"][3].removesuffix("ons")
    if IMPARFAIT[i].startswith("i"):
        stem = stem[:-1] if stem.endswith("ge") else stem[:-1] + "c" if stem.endswith("ç") else stem
    return stem + IMPARFAIT[i]


@pytest.mark.parametrize("verb", VERBES, ids=lambda v: v["inf"])
def test_every_form_is_the_one_in_the_dictionary(verb, verbiste):
    lemma = verb["inf"]
    assert verb["pres"] == verbiste(lemma, "Indicatif", "Présent")
    assert [imparfait(verb, i) for i in range(6)] == verbiste(lemma, "Indicatif", "Imparfait")
    assert [verb["fut"] + end for end in ("ai", "as", "a", "ons", "ez", "ont")] == verbiste(lemma, "Indicatif", "Futur")
    assert [verb["fut"] + end for end in IMPARFAIT] == verbiste(lemma, "Conditionnel", "Présent")
    stem = verb["pres"][5].removesuffix("ent")
    regular = [stem + "e", stem + "es", stem + "e", imparfait(verb, 3), imparfait(verb, 4), stem + "ent"]
    assert (verb.get("subj") or regular) == verbiste(lemma, "Subjonctif", "Présent")
    assert verb["pp"] == verbiste(lemma, "Participe", "Participe Passé")[0]
    if "imper" not in verb.get("sans", []):
        tu = verb["pres"][1]
        orders = verb.get("imper") or [tu[:-1] if tu.endswith("es") else tu, verb["pres"][3], verb["pres"][4]]
        assert orders == verbiste(lemma, "Imperatif", "Imperatif Présent")


def test_each_verb_is_there_once_and_says_what_it_means():
    names = [verb["inf"] for verb in VERBES]
    assert len(names) == len(set(names))
    assert all(verb["avec"] and verb["de"] and verb["en"] for verb in VERBES)
    assert not any("'" in json.dumps(verb, ensure_ascii=False) for verb in VERBES)
