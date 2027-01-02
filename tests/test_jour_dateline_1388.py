"""Romy's paper never prints the desk's own note «Lieu non précisé» as its place (#1388)."""

from __future__ import annotations

import pytest

from app.services.revue.dossier import EditorialDossier
from app.services.revue.encounter import dateline
from app.services.revue.evergreen import load_evergreens


def _news(name: str, *, happening: str = "2026-12-27/2026-12-28", evergreen: bool = False) -> EditorialDossier:
    data = next(d for d in load_evergreens() if d.id == "evergreen-marche-du-dimanche").model_dump(mode="json")
    data.update(evergreen=evergreen, time_scope={"happening": happening, "relevant_until": "2027-01-10"})
    data["places"][0]["name_fr"] = name
    for row in (*data["sources"], *data["claims"]):
        row["published_at"] = "2026-12-28"
    return EditorialDossier.model_validate(data)


@pytest.mark.parametrize("name", ["Lieu non précisé", "lieu non précisé.", "Lieu non spécifié", "Lieu inconnu", "Ville non précisée",
                                  "Lieu indéterminé", "Non précisé", "Inconnu", "(lieu non précisé)", "Lieux non précisés",
                                  "Un endroit inconnu", "Lieu exact non communiqué", "Région non précisée",
                                  "Lieu : non précisé", "Lieu non-précisé", "« Lieu non précisé »", "Sans lieu précis",
                                  "Lieu à préciser", "Lieu non divulgué", "Lieu non déterminé", "Adresse non disponible",
                                  "Lieu non précisé dans l'article", "Lieu non précisé par les sources",
                                  "Lieu non précisé ou inconnu", "Ville et pays non précisés", "Lieu (non précisé)",
                                  "Le lieu n'est pas précisé", "Lieu non précisé à Londres",
                                  "Lieu non précisé, selon les sources", "Lieu non précisé (source : Le Monde)"])
def test_a_story_without_a_known_place_is_dated_with_the_day_alone(name: str) -> None:
    story = _news(name)
    assert dateline(story, story.places[0]) == "Le 28 décembre."
    months = _news(name, happening="2026-06-01/2026-12-28")
    assert dateline(months, months.places[0]) == "Le 28 décembre.", "no place to fall back on, so the day stands"


def test_an_evergreen_without_a_known_place_prints_nothing() -> None:
    story = _news("Lieu non précisé", evergreen=True)
    assert dateline(story, story.places[0]) == ""


@pytest.mark.parametrize("name", ["Londres", "Le Lieu-dit, Lorient", "La tombe du Soldat inconnu", "Villeneuve", "Le lieu unique, Nantes",
                                  "Inconnu Café, Lyon", "Le site de Carnac", "La ville de Lyon", "Londres (Royaume-Uni)",
                                  "Saint-Denis (La Réunion)", "Ville sans nom"])
def test_a_real_place_stays(name: str) -> None:
    story = _news(name)
    assert dateline(story, story.places[0]) == f"{name}, le 28 décembre."
    months = _news(name, happening="2026-06-01/2026-12-28")
    assert dateline(months, months.places[0]) == f"{name}."


@pytest.mark.parametrize(("name", "printed"), [
    ("Londres (lieu non précisé)", "Londres"),
    ("Royaume-Uni, lieu non précisé", "Royaume-Uni"),
    ("Lieu non précisé (Royaume-Uni)", "Royaume-Uni"),
    ("Lieu exact non précisé, Londres (Royaume-Uni)", "Londres, Royaume-Uni"),
    ("Londres (lieu non précisé dans l'article)", "Londres"),
    ("Pub (lieu non précisé), Londres", "Pub, Londres"),
])
def test_a_real_place_beside_the_note_is_kept(name: str, printed: str) -> None:
    story = _news(name)
    assert dateline(story, story.places[0]) == f"{printed}, le 28 décembre."
