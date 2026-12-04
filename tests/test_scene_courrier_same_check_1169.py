"""#1169: the scene's check as complete as the Courrier's, and one note per slip.

Live walk 1 Dec 2026 (A1.1, day 49). The scene marked «C'est» in «Cest toi qui as cache la
carte ?» and «qu'Odile» in «Tu sais ce que Odile a ecrit ?», and nothing at all in «Oui, lis
la carte, Margaux. Je ecoute.». Below B1 the scene's tutor names one correction and the
model-free pass adds the rest; that pass read an unaccented word only when it was no verb, so
«Je ecoute» (elision and accent) and «a ecrit» (a participle without its accent) were
invisible to it. The Courrier's model caught them.

In the Courrier, «Jai entendu … et je ai bu une bière.» showed «2 small notes», both saying
«J'ai». Both slips are fixed in the line, and the error memory keeps both, but the card prints
one note for the one fix.

No model call is made in this file.
"""

from __future__ import annotations

from uuid import uuid4

from app.db.models.user import User
from app.services import correction_contract as cc
from app.services import story_lanes as lanes
from app.services.missions import MissionCorrectionService
from tests.test_missions import _ExplodingMissionLLM, _mission_for_correction

CACHE = "Cest toi qui as cache la carte ?"
ECRIT = "Tu sais ce que Odile a ecrit ?"
ECOUTE = "Oui, lis la carte, Margaux. Je ecoute."
COURRIER = "Jai entendu la nouvelle et je ai bu une bière."


def _payload(text: str, *, level: str = "A1") -> dict:
    return {
        "learner_text": text,
        "history": [],
        "scene": {},
        "story": {"learner": {"address": "neutral"}, "level": level, "commitments": [], "control_language": "en"},
        "targets": [],
        "turn_plan": {},
    }


def _scene(text: str, *model: dict) -> list[tuple[str, str]]:
    verdict = lanes.TutorVerdict.model_validate(
        {"outcome": "partially_met", "evidence_quotes": [], "corrections": list(model)}
    )
    lanes.validate_tutor(verdict, _payload(text))
    return [(c.span_fr, c.corrected_fr) for c in verdict.corrections]


def _notes(errata) -> list[dict]:
    """What the card prints: one note per slip (a repeat of an earlier fix is no note)."""
    return [item for item in errata if not item.get("repeat_of")]


# --- the scene: every wrong word is marked ------------------------------------------------


def test_scene_marks_je_ecoute_when_the_tutor_names_nothing():
    shown = _scene(ECOUTE)

    assert ("Je ecoute", "J'écoute") in shown, f"«Je ecoute» left unmarked: {shown}"


def test_scene_marks_cache_beside_the_tutors_cest():
    shown = _scene(CACHE, {"span_fr": "Cest", "corrected_fr": "C'est", "note_native": "« ce » elides before « est »: « C'est »."})

    assert ("cache", "caché") in shown, f"«cache» left unmarked: {shown}"


def test_scene_marks_ecrit_beside_the_tutors_quodile():
    shown = _scene(
        ECRIT,
        {"span_fr": "que Odile", "corrected_fr": "qu'Odile", "note_native": "« que » elides before a vowel: « qu'Odile »."},
    )

    assert ("que Odile", "qu'Odile") in shown
    assert ("ecrit", "écrit") in shown, f"«ecrit» left unmarked: {shown}"


def test_the_rules_alone_find_each_slip_in_the_three_replies():
    pairs = {(e.span, e.replacement) for text in (CACHE, ECRIT, ECOUTE) for e in cc.deterministic_edits(text)}

    assert {("Cest", "C'est"), ("cache", "caché"), ("que Odile", "qu'Odile"), ("ecrit", "écrit"), ("Je ecoute", "J'écoute")} <= pairs


def test_the_accent_reading_stays_closed():
    """Real French stays as written: an accented present, a noun after «a», a capital name."""

    for text in ("J'écoute la radio.", "Il a écrit une lettre.", "Elle a une idée.", "Je Ecoute", "Il a ete là."):
        pairs = [(e.span, e.replacement) for e in cc.deterministic_edits(text)]
        assert not any(span in {"écoute", "écrit", "une"} for span, _ in pairs), (text, pairs)
    assert ("je etais", "j'étais") in {(e.span, e.replacement) for e in cc.deterministic_edits("Hier je etais fatigué.")}


# --- one slip, one note -------------------------------------------------------------------


def test_courrier_prints_one_note_for_jai_and_je_ai(db_session):
    user = User(id=uuid4(), email=f"courrier-1169-{uuid4().hex[:6]}@example.com", hashed_password="x", proficiency_level="A1")
    db_session.add(user)
    db_session.commit()
    mission = _mission_for_correction()
    mission.user_id = user.id
    service = MissionCorrectionService(db_session, llm_service=_ExplodingMissionLLM())

    correction = service.correct_submission(user=user, mission=mission, text=COURRIER, mode="chat", near_realtime=True)

    about_jai = [item for item in _notes(correction["errata"]) if "j'ai" in str(item.get("corrected_target")).casefold()]
    assert len(about_jai) == 1, f"two notes both saying «J'ai»: {[(i['learner_text'], i['corrected_target']) for i in about_jai]}"
    assert correction["corrected_answer"] == "J'ai entendu la nouvelle et j'ai bu une bière."
    # The line is still built from the list: both fixes stay on it, the second as a repeat.
    assert len([item for item in correction["errata"] if "j'ai" in str(item.get("corrected_target")).casefold()]) == 2


def test_the_models_two_jai_notes_are_one():
    """The live answer: «J'ai — The passé composé auxiliary needs an apostrophe» and «j'ai bu —
    Before a vowel, je contracts to j'»."""

    listed = [
        {"learner_text": "Jai", "corrected_target": "J'ai", "why_wrong": "The passé composé auxiliary needs an apostrophe.",
         "task_error_type": "orthography"},
        {"learner_text": "je ai bu", "corrected_target": "j'ai bu", "why_wrong": "Before a vowel, je contracts to j'.",
         "task_error_type": "orthography"},
    ]

    checked = cc.verify_correction(COURRIER, None, listed, language="en")

    assert len(_notes(checked.errata)) == 1, [(i["learner_text"], i["corrected_target"]) for i in checked.errata]
    assert checked.corrected == "J'ai entendu la nouvelle et j'ai bu une bière."


def test_scene_shows_one_correction_for_jai_and_je_ai():
    shown = _scene(COURRIER)

    assert len([pair for pair in shown if pair[1].casefold() == "j'ai"]) == 1, shown


def test_two_different_slips_ending_on_the_same_word_stay_two_notes():
    """«est» -> «a» (avoir faim) and «à» -> «a» (the verb) end on one word for two reasons."""

    line = "Elle est faim et il à soif."
    listed = [
        {"learner_text": "est faim", "corrected_target": "a faim", "why_wrong": "« avoir faim »: avoir, not être.",
         "task_error_type": "grammar"},
        {"learner_text": "il à", "corrected_target": "il a", "why_wrong": "The verb « a » takes no accent.",
         "task_error_type": "orthography"},
    ]

    checked = cc.verify_correction(line, None, listed, language="en")

    assert len(_notes(checked.errata)) == len(checked.errata) == 2, checked.errata


# --- attempt 2 (#1199 review): è-stem verbs and two slips that only look alike -------------

#: An «-er» verb whose stem ends in «é» + consonant(s) takes «è» before a mute ending
#: (préférer: je préfère). Each line, and the fix the rules must write for it.
E_GRAVE_STEMS = {
    "Je prefere le thé.": ("prefere", "préfère"),
    "Je espere que oui.": ("Je espere", "J'espère"),
    "Tu preferes le café ?": ("preferes", "préfères"),
    "Je repete la phrase.": ("repete", "répète"),
    "Il complete la fiche.": ("complete", "complète"),
    "Elle protege son frère.": ("protege", "protège"),
    "Je celebre mon anniversaire.": ("celebre", "célèbre"),
    "Je considere la question.": ("considere", "considère"),
}

#: Forms no fix may write: an «é» kept before a mute ending, or a guessed «-eler» present.
WRONG_FORMS = {
    "préfére", "préféres", "préférent", "espére", "répéte", "compléte", "protége", "célébre",
    "considére", "céde", "séche", "éleve",
}


def test_an_e_grave_stem_verb_is_marked_with_its_e_grave():
    """«Je prefere» -> «préfère», never «préfére» (#1199 review: the app taught a misspelling of
    one of the most common A1 sentences)."""

    for text, (span, right) in E_GRAVE_STEMS.items():
        pairs = [(e.span, e.replacement) for e in cc.deterministic_edits(text)]
        assert (span, right) in pairs, (text, pairs)


def test_no_fix_writes_an_e_acute_before_a_mute_ending():
    """The rule writes the right form or nothing."""

    lines = [*E_GRAVE_STEMS, "Je eleve des poules.", "Je cede.", "Je seche mes cheveux.", "Ils preferent le thé."]
    for text in lines:
        for edit in cc.deterministic_edits(text):
            written = {word.casefold() for word in edit.replacement.replace("'", " ").split()}
            assert not written & WRONG_FORMS, (text, (edit.span, edit.replacement))
    shown = _scene("Je prefere le thé et je espere te voir.")
    assert ("prefere", "préfère") in shown and ("je espere", "j'espère") in shown, shown


def test_je_ne_ecoute_is_marked():
    """A negation between the subject and the verb leaves the verb the present."""

    pairs = [(e.span, e.replacement) for e in cc.deterministic_edits("Je ne ecoute pas.")]

    assert any("écoute" in right for _, right in pairs), pairs


def test_two_gender_slips_stay_two_notes():
    """«une livre» / «une stylo»: two nouns, two notes. A dropped vowel is the same slip only
    when the fix writes an apostrophe where it was («je ai» -> «j'ai»)."""

    line = "J'ai une livre et une stylo."
    listed = [
        {"learner_text": "une livre", "corrected_target": "un livre", "why_wrong": "livre (book) is masculine.",
         "task_error_type": "grammar"},
        {"learner_text": "une stylo", "corrected_target": "un stylo", "why_wrong": "stylo is masculine.",
         "task_error_type": "grammar"},
    ]

    checked = cc.verify_correction(line, None, listed, language="en")

    assert [item.get("repeat_of") for item in checked.errata] == [None, None], checked.errata
    shown = _scene(
        line,
        {"span_fr": "une livre", "corrected_fr": "un livre", "note_native": "livre (book) is masculine."},
        {"span_fr": "une stylo", "corrected_fr": "un stylo", "note_native": "stylo is masculine."},
    )
    # The scene names each noun's slip (the second where the rule pass reads it: «et une»).
    assert len(shown) == 2 and ("une livre", "un livre") in shown, shown


def test_a_dropped_vowel_is_one_slip_only_where_an_apostrophe_takes_its_place():
    assert not cc.same_slip("une livre", "un livre", "une stylo", "un stylo")
    assert not cc.same_slip("il est grande", "il est grand", "le grande livre", "le grand livre")
    assert cc.same_slip("Jai", "J'ai", "je ai bu", "j'ai bu")
    assert cc.same_slip("que Odile", "qu'Odile", "Que Odile", "Qu'Odile")
    assert cc.same_slip("tres", "très", "tres", "très")


def test_the_fallback_conjugation_table_writes_the_e_grave():
    """The same flaw in the drill tables: the present glued an ending onto the infinitive's stem."""

    from app.services.conjugation import fallback_conjugation_table

    present = fallback_conjugation_table("préférer")["present"]
    assert [present[p] for p in ("je", "tu", "il/elle", "nous", "vous", "ils/elles")] == [
        "préfère", "préfères", "préfère", "préférons", "préférez", "préfèrent"
    ], present
    assert fallback_conjugation_table("espérer")["subjonctif_present"]["je"] == "espère"
    assert fallback_conjugation_table("céder")["imperatif"]["tu"] == "cède"
    assert fallback_conjugation_table("préférer")["imparfait"]["je"] == "préférais"
    assert fallback_conjugation_table("écouter")["present"]["je"] == "écoute"
    assert fallback_conjugation_table("créer")["present"]["je"] == "crée"
