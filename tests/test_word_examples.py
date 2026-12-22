"""The example on the back of a word card: the word's own first, then the one written for it."""
from __future__ import annotations

import json
import re
from types import SimpleNamespace

from app.services.word_examples import PATH, example_of, written


def _word(word: str, example: str | None = None, tr: str | None = None) -> SimpleNamespace:
    return SimpleNamespace(word=word, example_sentence=example, example_translation=tr)


def test_a_word_of_the_base_list_has_a_sentence_in_the_learners_language() -> None:
    de, en = example_of(_word("grève"), "de"), example_of(_word("la grève"), "en")
    assert de and en and de.fr == en.fr and de.tr != en.tr
    assert "*" not in de.fr and de.form and de.form in de.fr
    assert written("l'affiche", "de") == written("l’affiche", "de") == written("affiche", "de")
    assert example_of(_word("schmilblick"), "de") is None


def test_the_words_own_sentence_comes_first_unless_the_learner_cannot_read_its_translation() -> None:
    own = _word("grève", "La grève continue.", "Der Streik geht weiter.")
    assert example_of(own, "de")[:2] == ("La grève continue.", "Der Streik geht weiter.")
    theirs = example_of(own, "en")
    assert theirs.fr != "La grève continue." and theirs.tr
    # a word nobody wrote one for keeps its own, without a translation
    assert example_of(_word("schmilblick", "Où est le schmilblick ?", "…"), "en")[:2] == ("Où est le schmilblick ?", "")


def test_an_imports_word_and_gloss_are_no_sentence() -> None:
    assert example_of(_word("grève", "grève - Streik", "x"), "de").fr != "grève - Streik"
    assert example_of(_word("schmilblick", "schmilblick - Dingsda"), "de") is None


def test_every_sentence_marks_its_word_once_and_fits_on_a_card() -> None:
    sentences = json.loads(PATH.read_text(encoding="utf-8"))
    assert len(sentences) > 4500
    for word, (fr, de, en) in sentences.items():
        assert len(re.findall(r"\*[^*]+\*", fr)) == 1, word
        assert de and en and "*" not in de + en, word
        assert len(fr.split()) <= 16, word
        assert not re.search(r"[^\s][?!:;]", fr) and "'" not in fr, word
