"""#1136: the closing hook is a sentence about something a person can talk about, said by
somebody who is in the scene it announces.

Live walk of 29 Nov 2026 (production, day 47): the last panel and «Done» ended on
«Demain, Gus te parle de règle n°1.». The hook was composed from tomorrow's beat
(g6 day 5, ``regle_numero_un``), whose premise title «Règle n°1» is an authoring label,
not a topic. ``compose_beat_hook`` put any title after «te parle de». No model call here.
"""

from __future__ import annotations

import re

from app.services.season.director import beat_hook
from app.services.season.format import load_season
from app.services.story_teaser import compose_beat_hook

#: The exact line the walk saw.
WALK_HOOK = "Demain, Gus te parle de règle n°1."
LABEL = re.compile(r"r[èe]gle\s+n\s*°\s*\d+", re.IGNORECASE)


def _beat(gap, premise):
    return next(row for row in gap.days if row.premise == premise)


def test_the_walk_s_beat_hook_is_never_filed():
    gap = load_season("s1").gaps["g6"]
    hook = beat_hook(gap, _beat(gap, "regle_numero_un"))
    text = (hook or {}).get("text_fr") or ""
    assert not LABEL.search(text), f"tomorrow's hook names a rule label as its topic: {text!r}"


def test_a_numbered_rule_title_is_not_a_topic():
    assert compose_beat_hook("Règle n°1", who_fr="Gus") is None, "«règle n°1» is a label, not a topic"
    assert compose_beat_hook("Règle n°12", who_fr="Gus", who_native={"de": "Gus", "en": "Gus"}) is None


def test_a_title_that_is_not_a_thing_is_not_said_after_te_parle_de():
    """The same flaw elsewhere in the season: a title that is a clause, a place, a
    pronoun or a span of time read «Demain, Lila te parle de la caisse est partie.»"""

    for title in ("La caisse est partie", "Chez le notaire", "Tout va bien", "Vous", "Plusieurs semaines"):
        hook = compose_beat_hook(title, who_fr="Lila")
        assert hook is None, f"«{title}» composed {hook!r}"
    # Things stay hooks.
    assert compose_beat_hook("Le billet", who_fr="Lila")["text_fr"] == "Demain, Lila te parle du billet."
    assert compose_beat_hook("Les verres", who_fr="Margaux")["text_fr"] == "Demain, Margaux te parle des verres."
    assert compose_beat_hook("L'obstacle", who_fr="Margaux")["text_fr"] == "Demain, Margaux te parle de l'obstacle."


def test_every_beat_hook_of_the_season_is_a_line_about_a_thing():
    season = load_season("s1")
    for gap_id, gap in season.gaps.items():
        for beat in gap.days:
            text = str((beat_hook(gap, beat) or {}).get("text_fr") or "")
            assert not LABEL.search(text), (gap_id, beat.premise, text)
            assert not re.search(r"te parle de (?:la caisse est|chez|tout va|vous\b|plusieurs)", text), (
                gap_id,
                beat.premise,
                text,
            )


def test_the_guard_catches_the_exact_walk_line():
    from app.services.story_teaser import hook_problem

    today = ["margaux_barman", "lila_bonnet"]
    assert hook_problem(WALK_HOOK, cast=today) == "hook_label_topic"
    # A label is a label whoever says it.
    assert hook_problem(WALK_HOOK, cast=["augustin_de_roncourt"]) == "hook_label_topic"
    assert hook_problem(WALK_HOOK) == "hook_label_topic"
    # A speaker who is not in the scene's cast.
    assert hook_problem("Demain, Gus te parle des verres.", cast=today) == "hook_speaker_off_cast"
    assert hook_problem("Demain, M. Marchand te parle du cadeau.", cast=today) == "hook_speaker_off_cast"
    # Fine lines.
    assert hook_problem("Demain, Margaux te parle des verres.", cast=today) is None
    assert hook_problem("Demain, Gus te parle des verres.", cast=["augustin_de_roncourt"]) is None
    assert hook_problem("Demain, une journaliste québécoise est là et elle enquête.", cast=today) is None
    assert hook_problem("Demain, Margaux te demande : « La même chose ? »", cast=today) is None


def test_compose_refuses_a_speaker_outside_the_cast():
    assert compose_beat_hook("Les verres", who_fr="Gus", cast=["margaux_barman"]) is None
    assert compose_beat_hook("Les verres", who_fr="Margaux", cast=["margaux_barman"])["text_fr"] == (
        "Demain, Margaux te parle des verres."
    )


def test_the_settled_day_never_files_a_label_hook(monkeypatch):
    """The settle's own path: tomorrow's beat (g1 day 3) titled like the walk's
    («Règle n°1»). The day's hook comes from today's scene instead, and is still filed."""

    from tests.test_p8_page_answers_hook import NOTARY_DAY, _settle_on_gap_day

    premise = next(row for row in load_season("s1").gaps["g1"].premises if row.id == "le_billet")
    monkeypatch.setattr(premise, "title_fr", "Règle n°1")
    teaser, rows, _live = _settle_on_gap_day(
        monkeypatch, gap_days=2, question="Tu as gardé le billet de Lila ?", **NOTARY_DAY
    )
    assert teaser is not None
    assert not LABEL.search(teaser["text_fr"]), f"the day was filed with a label hook: {teaser!r}"
    assert teaser["source"] != "beat", teaser
    assert rows[-1]["text_fr"] == teaser["text_fr"]
