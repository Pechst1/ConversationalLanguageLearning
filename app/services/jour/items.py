"""One grammar sentence, posable at every rung, and the one way to grade it.

The item bank renders a sentence with its target, its traps and its meaning; the séance's
builders turn it into one payload per rung. The daily session decides the rung on the phone,
answer by answer (:data:`FORMATS`), so an item carries what all of them need. The key travels
with it: the phone marks at once, and :func:`grade` marks the same answer again before
anything is written (``tests/fixtures/jour_grading.json`` holds the two together).
"""
from __future__ import annotations

import re
from typing import Any

from app.core.forge import Rung

#: How an item can be posed, and what a right answer proves.
FORMATS: dict[str, Rung] = {
    "judge": Rung.RECOGNISE,
    "choose": Rung.RECOGNISE,
    "tiles": Rung.BUILD,
    "type": Rung.BUILD,
    "fix": Rung.TRANSFORM,
    "write": Rung.PRODUCE,
}
RIGHT, WRONG, OPEN = "right", "wrong", "open"
#: The two answers to «is this sentence right?» (``judge``).
FINE, BROKEN = "fine", "broken"


def rule_item(item: Any, *, concept_id: int, native: str) -> dict[str, Any] | None:
    """A bank item as the session carries it, or ``None`` when a rung cannot be posed honestly."""

    from app.services import item_bank
    from app.services.jour.ordre import moved

    bare = item_bank.without_vocative(item)
    if bare is None:
        return None
    fingerprint, before = bare.fingerprint, ""
    if (answer := _answer_of(bare, native)) is not None:
        before, bare = answer
    meaning = bare.de if native == "de" else bare.en
    if not meaning or not bare.traps:
        return None
    fill = item_bank.fill_item(bare)
    bank = item_bank.word_bank_item(bare)
    if fill is None or bank is None:
        return None
    # A build that quotes only part of an exchange would not be the sentence of the other rungs.
    if item_bank.normalize(bank["correct_answer"]) != item_bank.normalize(bare.sentence):
        return None
    fix = item_bank.transform_item(bare)
    spare = [token for token in bank["tokens"] if token not in bank["answer_tokens"]]
    said = [bare.sentence, *bare.accepted]
    return {
        "id": f"r:{fingerprint}",
        "concept_id": int(concept_id),
        "unit": bare.unit,
        "a": bare.prefix.strip(),
        "w": bare.target,
        "b": bare.suffix.strip(),
        "fr": bare.sentence,
        # on a line of its own: only what follows it is to be said in French (an older app shows one line)
        "tr": f"{before}\n{meaning}" if before else meaning,
        "traps": list(bare.traps[:2]),
        "spare": spare[:2],
        "wrong": fix["source"] if fix else None,
        # shown with its mistake when the learner is asked whether it is right
        "lie": False,
        "fill": item_bank.target_answers(bare),
        # beginning with the time or the place is as right
        "accept": list(dict.fromkeys([*said, *filter(None, map(moved, said))])),
        "strict": _accents_strict(bare),
        **_reasons(bare, native),
        "verb": _verb(bare),
        "help": [
            {"fr": word["fr"], "tr": word["gloss"].get(native) or ""}
            for word in item_bank.word_help(bare)
            if word["gloss"].get(native) and not _is_name(word["fr"], bare.sentence)
        ],
    }


def _reasons(item: Any, native: str) -> dict[str, Any]:
    """What to say when it goes wrong: ``why``, the rule in one line, and ``because``, where a trap has a reason of its own.

    Only a missing elision has one here: it names the word that is on the screen. The other reasons on the rule
    cards were written for one word («Le Canada is masculine») and would stand beside another.
    """

    from app.services import item_bank
    from app.services.grammar_units import elision_reason

    because = {}
    for trap in item.traps[:2]:
        if reason := elision_reason(f"{item.prefix}{trap}{item.suffix}", item.sentence):
            because[trap] = reason.get(native) or reason["en"]
    why = item_bank.item_unit_rule({"bank_unit": item.unit}, native)
    return {**({"why": why} if why else {}), **({"because": because} if because else {})}


def _answer_of(item: Any, native: str) -> tuple[str, Any] | None:
    """«Tu cherches le carnet ? Oui, je le cherche.»: what is said first, and the answer as an item of its own.

    A pronoun needs something it stands for, so the rules about them are asked in short exchanges. Only the
    answer is judged, built and written, at every rung the same sentence; what was said before stands beside
    its meaning, in French for the gender («La valise ?» asks for «la») and in the learner's language for its own
    pronoun («Der Koffer? Schließ ihn nicht!»). ``None``: one sentence, or an exchange that cannot be told apart in both languages.
    """

    from dataclasses import replace

    from app.services import item_bank

    scope = item_bank.answer_scope(item)
    if scope is None or not scope.context or not (scope.de if native == "de" else scope.en):
        return None
    at = item.sentence.find(scope.sentence)
    before = item.sentence[:at]
    if at <= 0 or not item.prefix.startswith(before) or not item.sentence.endswith(scope.sentence):
        return None
    wrong = tuple(sentence[at:] if sentence.startswith(before) else sentence for sentence in item.wrong_sentences)
    answer = replace(
        item, sentence=scope.sentence, prefix=item.prefix[at:], accepted=scope.accepted, en=scope.en, de=scope.de, wrong_sentences=wrong
    )
    asked = re.sub(r" (?=[?!:;])", "\u00a0", before.strip())
    return f"«\u00a0{asked}\u00a0» {scope.context[native if native == 'de' else 'en']}", answer


def _verb(item: Any) -> str | None:
    """The infinitive a typed gap asks for, when the gap holds a verb: «(dîner)»."""

    from app.services.answer_acceptance import strip_accents

    said = [strip_accents(word) for word in re.split(r"[\s'-]+", fold(item.target))]
    for _slot, bound in item.bindings:
        infinitive = str(bound.get("inf") or "") if isinstance(bound, dict) else ""
        if not infinitive:
            continue
        stem, past = strip_accents(infinitive.split()[-1])[:2], strip_accents(str(bound.get("pp") or "-"))
        # «sois», «aille», «fut» do not begin like their infinitive: the sentence says itself that it asks for it
        if bound.get("asks") or any(word.startswith(stem) or word.startswith(past) for word in said if len(word) > 2 or word == past):
            return infinitive
    return None


#: The longest meaning that still reads as an answer to tap.
_MEANING = 44


def meaning(gloss: str) -> str:
    """The word list writes for reading («woanders (d'~: übrigens)»); an exercise asks one meaning.

    Set phrases around the word go, then further senses and near-synonyms while it is too long.
    """

    text = re.sub(r"\s*\((?=[^)]*[~:])[^)]*\)", " ~ ", gloss)
    senses = []
    for sense in text.split(";"):
        # what follows a phrase in brackets is what the phrase means, not the word: «(se ~) aufstehen»
        phrase = re.match(r"\s*(~|\([^)]*\)\s*(?![,\s]))", sense) is not None
        said = re.sub(r"^\s*\([^)]*\)\s*,?", "", sense).replace("~", " ")
        said = re.sub(r"\s+", " ", said).strip(" ,")
        if said:
            senses.append((phrase, said))
    own = [said for phrase, said in senses if not phrase] or [said for _phrase, said in senses]
    if not own:
        return gloss.strip()
    out = "; ".join(own[:2])
    if len(out) > _MEANING:
        out = own[0]
    while len(out) > _MEANING and ", " in out:
        out = out.rsplit(", ", 1)[0]
    return out


def akin(item: dict[str, Any], others: list[dict[str, Any]]) -> bool:
    """The same verb or the same rest of the sentence as one already chosen: a repeat, to a learner."""

    def verb(one: dict[str, Any]) -> str:
        return fold(one["w"]).split()[-1]

    return any(verb(item) == verb(other) or (item["b"] and item["b"] == other["b"]) for other in others)


def _is_name(word: str, sentence: str) -> bool:
    """«Marin» the person, not «marin» the adjective: a capital inside the sentence is a name."""

    return re.search(rf"(?<=[\\w,;] ){re.escape(word.capitalize())}\\b", sentence) is not None


def _accents_strict(item: Any) -> bool:
    from app.services.answer_acceptance import accent_policy

    return accent_policy(unit=item.unit, target=item.target, others=item.traps) == "strict"


_LETTERS = re.compile(r"[^\w' -]+")


def fold(text: Any) -> str:
    """Capitals, punctuation and curly apostrophes are not mistakes (``norm`` in engine.ts)."""

    from app.services.answer_acceptance import fold_typography

    return " ".join(_LETTERS.sub(" ", fold_typography(text)).split())


def grade(item: dict[str, Any], fmt: str, given: Any) -> str:
    """``right``, ``wrong`` or ``open``.

    ``open`` is a sentence of the learner's own that is neither a known right answer nor holds
    the rule's trap: it may be good French, so it is shown the model and counts for nothing.
    """

    from app.services.answer_acceptance import judge

    text = str(given or "")
    if not fold(text):
        return WRONG
    if fmt == "judge":
        return RIGHT if text == (BROKEN if item.get("lie") else FINE) else WRONG
    if fmt == "choose":
        return RIGHT if fold(text) in {fold(answer) for answer in item["fill"]} else WRONG
    accents = "strict" if item.get("strict") else "lenient"
    keys = item["fill"] if fmt == "type" else item["accept"]
    if fmt == "tiles":
        return RIGHT if fold(text) in {fold(key) for key in keys} else WRONG
    # A typed gap may be answered with the whole sentence.
    if judge(text, [*keys, *(item["accept"] if fmt == "type" else [])], accents=accents).correct:
        return RIGHT
    if fmt != "write":
        return WRONG
    said = f" {fold(text)} "
    return WRONG if any(f" {fold(trap)} " in said for trap in item["traps"]) else OPEN


__all__ = ["FORMATS", "OPEN", "RIGHT", "WRONG", "akin", "fold", "grade", "meaning", "rule_item"]
