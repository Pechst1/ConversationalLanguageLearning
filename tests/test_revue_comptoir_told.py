"""«Who is saying something false?» can be told from the text the learner has read (#1372).

For every shipped story at every band, and for the story of the finding: the quotes say no number, date or
name that is not on the screen, and the truth behind the false detail is there to be read as well.
"""

from __future__ import annotations

import re

import pytest

from app.services.revue import comptoir
from app.services.revue.comptoir import ci, contains, in_story
from app.services.revue.comptoir_told import checkable, told
from app.services.revue.dossier import ComptoirText, StoryLead, StoryLeads, comptoir_band
from app.services.revue.evergreen import evergreen_takes, load_evergreens
from tests.test_revue_comptoir import celine, gold

GUS, ROMY, MARGAUX = "augustin_de_roncourt", "romy_tremblay", "margaux_barman"
STORIES = [d for d in load_evergreens() if evergreen_takes(d.id) is not None]


def _screen(dossier, takes, lead: str) -> str:
    return f"{dossier.title_fr}. {lead} {takes.question.fr}"


def _unread(text: str, screen: str) -> list[str]:
    """Digits, and capitals inside a sentence, that the screen does not have (written without the module's own help)."""

    regulars = {"romy", "gus", "lila", "marin", "margaux", "marchand", "quebec", "methode"}
    names = [w for s in re.split(r"[.!?…:]\s*", text) for w in re.findall(r"[^\W\d_]{3,}", s)[1:] if w[0].isupper()]
    return [n for n in re.findall(r"\d+", text) if n not in re.findall(r"\d+", screen)] + [
        w for w in names if ci(w) not in ci(screen) and ci(w) not in regulars
    ]


@pytest.mark.parametrize("band", ["A1", "A2", "B1", "B2"])
@pytest.mark.parametrize("dossier", STORIES, ids=lambda d: d.id)
def test_every_shipped_story_can_be_answered_from_its_text(dossier, band) -> None:
    takes = evergreen_takes(dossier.id)
    out = told(dossier, takes, band)
    intox = out.takes.intox_for(band)
    screen = _screen(dossier, takes, out.lead.fr)
    if intox is None:
        assert out.quotes == {} and out.lead == dossier.lead_for(band), "no question, no more to read"
        if takes.intox is not None and comptoir_band(band) in takes.intox.bands:
            said = " ".join(g.take.for_band(band).fr for g in out.takes.guests)
            assert not contains(said, takes.intox.wrong_fr), "nobody corrects it, so nobody says it"
        return
    assert in_story(screen, intox.right_fr) and not contains(screen, intox.wrong_fr)
    assert list(out.quotes) == [g.id for g in takes.guests]
    for cast_id, quote in out.quotes.items():
        assert quote in re.sub(r"\s+", " ", next(g for g in takes.guests if g.id == cast_id).take.for_band(band).fr)
        if cast_id == intox.by:
            assert contains(quote, intox.wrong_fr)
            quote = comptoir.ci(quote).replace(comptoir.ci(intox.wrong_fr), " ")
        assert _unread(quote, screen) == [], quote


def test_most_shipped_stories_keep_the_question() -> None:
    kept = {band: sum(told(d, evergreen_takes(d.id), band).takes.intox_for(band) is not None for d in STORIES) for band in ("A1", "A2", "B1")}
    asked = {band: sum(band in evergreen_takes(d.id).intox.bands for d in STORIES if evergreen_takes(d.id).intox) for band in ("a2", "b1")}
    assert (kept["A2"], kept["B1"]) == (asked["a2"], asked["b1"]) == (10, 9), kept
    assert kept["A1"] >= 4, kept


def _celine(lead: str, **a2: str):
    """The story of the desk's own example, its A2 lead and some A2 takes changed."""

    dossier = celine().model_copy(update={"leads": StoryLeads(headline_fr="Céline à Paris", a2=StoryLead(fr=lead))})
    takes, problems = comptoir.repair_comptoir(gold(), dossier)
    assert takes is not None and takes.intox is not None, problems
    guests = [g.model_copy(update={"take": g.take.model_copy(update={"a2": ComptoirText(fr=a2[g.id])})}) if g.id in a2 else g for g in takes.guests]
    return dossier, takes.model_copy(update={"guests": guests})


SHORT = "Céline chante à Paris."


def test_the_facts_a_quote_needs_are_told_after_the_lead() -> None:
    dossier, takes = _celine(SHORT)
    out = told(dossier, takes, "A2")
    assert out.lead.fr.startswith(SHORT) and contains(out.lead.fr, takes.intox.right_fr)
    assert any(out.lead.fr.endswith(c.fr.rstrip(".") + ".") for c in dossier.claims), "the dossier's own sentence, word for word"


def test_a_sentence_the_text_answers_is_quoted_before_one_that_needs_more() -> None:
    lead = f"{SHORT} Plus de 500 000 personnes écoutent seize concerts."
    dossier, takes = _celine(lead, **{MARGAUX: "Elle revient en mai déjà. Seize concerts font du bien à la caisse."})
    out = told(dossier, takes, "A2")
    assert out.quotes[MARGAUX] == "Seize concerts font du bien à la caisse."


def test_a_name_or_year_that_no_fact_has_costs_the_question_not_the_truth() -> None:
    dossier, takes = _celine(SHORT, **{MARGAUX: "Ça dépend, mon petit Théophraste."})
    out = told(dossier, takes, "A2")
    assert out.takes.intox_for("A2") is None and out.takes.intox_for("B1") is not None and out.quotes == {}
    gus = next(g for g in out.takes.guests if g.id == GUS).take.a2
    assert contains(gus.fr, takes.intox.right_fr) and not contains(gus.fr, takes.intox.wrong_fr)
    assert gus.fr[:1].isupper() and gus.de is None, "its translation would still say the false thing"


@pytest.mark.parametrize("band", ["A1", "A2", "B1"])
def test_a_date_read_of_another_thing_does_not_settle_a_quote(band) -> None:
    """Lila dances in the night of the 13th; the text had only the fireworks on the 13th."""

    dossier = next(d for d in STORIES if d.id == "evergreen-quatorze-juillet")
    out = told(dossier, evergreen_takes(dossier.id), band)
    assert contains(out.quotes["lila_bonnet"], "la nuit du 13") and contains(out.lead.fr, "la nuit du 13, les pompiers")


@pytest.mark.parametrize("take", [
    "Bercy était plein tous les soirs.",
    "Elle chante quatre-vingts chansons par soir.",
    "C'est son troisième retour.",
    "Elle vient avec une douzaine de camions.",
])
def test_a_count_or_place_the_story_does_not_have_is_never_quoted(take) -> None:
    assert checkable(take), take
    dossier, takes = _celine("Céline chante à Paris. Elle chante 4 chansons par soir.", **{MARGAUX: take})
    assert told(dossier, takes, "A2").quotes.get(MARGAUX) is None


def test_the_true_value_leaves_a_sentence_one_can_read_and_its_translation() -> None:
    dossier, takes = _celine(SHORT, **{MARGAUX: "Ça dépend, mon petit Théophraste.", GUS: "Près d'un million de personnes ? Moi, je préfère le calme."})
    intox = takes.intox.model_copy(update={"wrong_fr": "un million", "right_fr": "plus de 500 000"})
    gus = next(g for g in told(dossier, takes.model_copy(update={"intox": intox}), "A2").takes.guests if g.id == GUS).take.a2
    assert gus.fr == "Moi, je préfère le calme.", "never «près d'plus de 500 000 de personnes»"
    wine = next(d for d in STORIES if d.id == "evergreen-beaujolais-nouveau")
    gus = next(g for g in told(wine, evergreen_takes(wine.id), "A1").takes.guests if g.id == GUS).take.a1
    assert "1985" in gus.fr and "1985" in gus.de and "1995" not in gus.de + gus.en
