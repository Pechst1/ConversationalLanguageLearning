"""#992 (root cause #146): a La Forge miss on a verb form gave the rule card's gloss.

Live walk 22 Nov 2026 (A1.1, «Je voudrais…, vous voulez… ?»): «Je voudrai» typed for
«Je voudrais» read «You wrote “Je voudrai”. Offer with vous voulez… ?», and a built
«Tu veut monter à Montmartre ?» read «Not this answer · Rule: Je voudrais…». The same
day in German on être: «est» chosen in «Tu ___ beau ?», «et» and «somme» typed, «au»
left out of the tiles were all answered «Être heißt sein.», and «On est froid ce soir.»
only with the right sentence.

Why the code allowed it: the slip classifier named a verb form of another person only,
and its note named the wrong and the right form in one sentence. While the solution
waits (``solution_gate.learner_view``) every clause naming the right form is scrubbed,
so that sentence went whole, and what was left was the gloss with its answer-bearing
clause gone («Je voudrais … is the polite way to ask; offer with vous voulez… ?»).
A note now says what is wrong with the form written in a sentence of its own, and a
tense, a non-form or another verb are named too.
"""
from __future__ import annotations

import pytest

from app.db.models.grammar import GrammarConcept
from app.services import solution_gate

VOUDRAIS = ("FR2_A11_JE_VOUDRAIS", "Je voudrais…, vous voulez… ? (polite asking)")
ETRE = ("FR2_A11_ETRE", "Être")
AVOIR = ("FR2_A11_AVOIR", "Avoir")
#: the rule card's gloss, as the bank item quotes it (``item_miss_reason``)
GLOSS = "Je voudrais (I would like) is the polite way to ask; offer with vous voulez… ?"


def _miss(db_session, unit, language, mode, item, learner, target, drill=None):
    """``(shown, withheld)``: the why once the solution is shown, and what is served
    while it waits for the second chance."""

    from app.services.atelier import AtelierCorrectionService

    concept = GrammarConcept(external_id=unit[0], name=unit[1], level="A1", category="Verbs")
    service = AtelierCorrectionService(db_session)
    service.explanation_language = language
    service._posed_drill = drill
    item = {**item, "lesson_external_id": unit[0]}
    erratum = service._recognize_erratum(concept, mode, item, learner, target)
    correction = solution_gate.mark(
        {"verdict": "incorrect", "errata": [erratum], "corrected_answer": {item["id"]: target}},
        chance=True,
        language=language,
    )
    view = solution_gate.learner_view(
        correction, answer_payload={"answers": {item["id"]: learner}}, context=solution_gate.task_text(item)
    )
    return erratum["why_wrong"], view["errata"][0]["why_wrong"]


def test_je_voudrai(db_session) -> None:
    item = {
        "id": "gap", "prompt": "___ du fromage, s'il vous plaît.", "explanation": GLOSS,
        "choices": ["Je voudrai", "Je voudrait", "Je voudrais"], "correct_answer": "Je voudrais",
    }
    shown, waiting = _miss(db_session, VOUDRAIS, "en", "fill", item, "Je voudrai", "Je voudrais", "typed")
    assert "vous voulez" not in waiting, f"the gloss's other half is the reason for a missing -s: {waiting!r}"
    assert "«voudrai»" in waiting and "future" in waiting, f"nothing says what «voudrai» is: {waiting!r}"
    assert "voudrais" not in waiting, f"the answer is given before the second chance: {waiting!r}"
    assert "«voudrai»" in shown and "«voudrais»" in shown and "conditional" in shown, shown


def test_tu_veut(db_session) -> None:
    item = {
        "id": "bank", "prompt": "Do you (informal) want to go up to Montmartre?",
        "tokens": ["Tu", "veut", "veux", "monter", "à", "Montmartre", "?"], "answer": "Tu veux monter à Montmartre ?",
    }
    shown, waiting = _miss(
        db_session, VOUDRAIS, "en", "word_bank", item, "Tu veut monter à Montmartre ?", "Tu veux monter à Montmartre ?"
    )
    assert "«veut» goes with il/elle/on, not with «tu»" in waiting, f"only the rule's name is left: {waiting!r}"
    assert "With «tu», «vouloir» is «veux»" in shown, shown


@pytest.mark.parametrize(
    ("mode", "item", "learner", "target", "drill", "reason", "named"),
    [
        # Day 1, choice «Tu ___ beau ?», «est» chosen
        ("fill", {"id": "g", "prompt": "Tu ___ beau ?", "choices": ["suis", "est", "es"], "correct_answer": "es"},
         "est", "es", None, "«est» gehört zu il/elle/on, nicht zu «tu»", "Mit «tu» heißt «être» «es»"),
        # Day 1, typed gap «Tu ___ anglaise ?», «et» typed
        ("fill", {"id": "g", "prompt": "Tu ___ anglaise ?", "choices": ["suis", "est", "es"], "correct_answer": "es"},
         "et", "es", "typed", "«et» ist keine Form von «être»", "Mit «tu» heißt «être» «es»"),
        # Day 2, typed gap «Nous ___ au marché du canal», «somme» typed
        ("fill", {"id": "g", "prompt": "Nous ___ au marché du canal.", "choices": ["sommes", "sont", "est"],
                  "correct_answer": "sommes"},
         "somme", "sommes", "typed", "«somme» ist keine Form von «être»", "Mit «nous» heißt «être» «sommes»"),
        # Day 1, tiles «Ich bin im Supermarkt.», «au» left out
        ("word_bank", {"id": "b", "prompt": "Ich bin im Supermarkt.", "tokens": ["Je", "suis", "au", "supermarché", "."],
                       "answer": "Je suis au supermarché."},
         "Je suis supermarché.", "Je suis au supermarché.", None, "Ein Wort fehlt", "«au»"),
    ],
    ids=["est", "et", "somme", "au"],
)
def test_etre(db_session, mode, item, learner, target, drill, reason, named) -> None:
    shown, waiting = _miss(db_session, ETRE, "de", mode, item, learner, target, drill)
    assert reason in waiting, f"the rule's gloss, not why «{learner}» is wrong: {waiting!r}"
    assert "sein" not in waiting, f"«Être heißt sein» is no reason for this slip: {waiting!r}"
    assert named in shown, f"the shown note does not name the right form: {shown!r}"


def test_on_est_froid(db_session) -> None:
    """Day 2, a choice between two sentences (no second chance): the right sentence alone
    is the answer, not the reason."""

    item = {
        "id": "c", "prompt": "Welcher Satz sagt: „Uns ist kalt heute Abend.“?",
        "choices": ["On est froid ce soir.", "On a froid ce soir."], "correct_answer": "On a froid ce soir.",
    }
    shown, _waiting = _miss(db_session, AVOIR, "de", "choice", item, "On est froid ce soir.", "On a froid ce soir.")
    assert "«est» kommt von «être»" in shown and "braucht «avoir»" in shown, shown


def test_slip_reasons() -> None:
    """The cause, guarded where it lives: each slip note says something without the right
    form, so the scrub that withholds the answer never leaves only the rule's gloss."""

    from app.services.learner_copy import LEARNER_COPY

    class Fields(dict):
        def __missing__(self, key: str) -> str:
            return {"learner": "wrongform", "target": "rightform"}.get(key, key)

    for key, texts in LEARNER_COPY.items():
        if not (key.startswith("forge.slip.") and key.endswith(".why")):
            continue
        for language, text in texts.items():
            filled = text.format_map(Fields())
            left = solution_gate.scrub_hint(filled, ["rightform"], {"rightform"})
            assert left, f"{key} ({language}) says nothing once «rightform» is withheld: {filled!r}"


@pytest.mark.parametrize(
    ("learner", "target"),
    [
        # Attempt 1 (#1004) read every word ending in -e/-es/-ent as a possible -er verb
        # and named these as verb slips: an adjective's agreement after être,
        ("Je suis content.", "Je suis contente."),
        ("Elles sont contente.", "Elles sont contentes."),
        # a noun after an article,
        ("Je lis un libre.", "Je lis un livre."),
        ("Ferme la poste.", "Ferme la porte."),
        # «été» is a form of être only where a subject goes with it, not «l'été» (summer),
        ("L'hiver dernier, il pleut.", "L'été dernier, il pleut."),
        # and another content verb, which is a word, not a form.
        ("Elle danse bien.", "Elle chante bien."),
    ],
    ids=["content", "contentes", "libre", "poste", "ete", "danse"],
)
def test_no_verb_slip_for_a_noun_or_an_adjective(learner, target) -> None:
    """Review of #1004: a word that only *could* be an -er form is no verb. A slip is a
    verb's form only where the key is its verb's form for the subject pronoun before it
    («Tu veux», «Nous sommes», «Il la porte»), or both words are verb forms the
    lexicon knows."""

    from app.services.forge_grading import slip_category, slip_note, token_diff

    verb_slips = {"person", "person_subject", "tense", "not_a_form", "not_a_form_subject", "other_verb"}
    ops = token_diff(learner, target)
    slip = slip_category(ops, target)
    assert (slip or {}).get("category") not in verb_slips, f"«{learner}» is told as a verb slip: {slip!r}"
    for language in ("en", "de"):
        note = slip_note(ops, language, target)
        assert note is None or "contenter" not in note[0] and "livrer" not in note[0], note


def test_a_verb_after_its_object_pronoun_is_still_a_verb() -> None:
    """«Il la portes.»: the subject stands before «la»; «porte» is still its verb."""

    from app.services.forge_grading import slip_category, token_diff

    slip = slip_category(token_diff("Il la portes.", "Il la porte."), "Il la porte.")
    assert slip and slip["category"] == "person_subject" and slip["subject"].casefold() == "il", slip


@pytest.mark.parametrize(
    ("learner", "target"),
    [
        # Attempt 2 (#1035) trusted the rule-built conjugation table's «no» and told real
        # forms of the right verb, in another tense, that they are «not a form» of it.
        ("Il mangeait.", "Il mange."),
        ("Je mangeais une pomme.", "Je mange une pomme."),
        ("Elle voyageait.", "Elle voyage."),
        ("Il appelle.", "Il appelait."),
        ("Il fallait partir.", "Il faut partir."),
    ],
    ids=["mangeait", "mangeais", "voyageait", "appelle", "fallait"],
)
def test_a_real_form_is_never_called_no_form(learner, target) -> None:
    """Review of #1035: the table writes «mangait», «appele», «fautait»; a word missing
    from it is no evidence. «not a form» is said only where La Forge knows."""

    from app.services.forge_grading import slip_category, slip_note, token_diff

    ops = token_diff(learner, target)
    slip = slip_category(ops, target)
    assert (slip or {}).get("category") not in {"not_a_form", "not_a_form_subject"}, f"«{learner}»: {slip!r}"
    for language in ("en", "de"):
        note = slip_note(ops, language, target)
        assert note is None or ("not a form" not in note[0] and "keine Form" not in note[0]), note


@pytest.mark.parametrize(
    ("learner", "target", "named"),
    [
        # 24 and 26 Nov, typed gap: «Il et», «Elle et», «Nous somme»
        ("Il et à la poste.", "Il est à la poste.", "«et» ist keine Form von «être»"),
        ("Elle et à l'hôpital.", "Elle est à l'hôpital.", "«et» ist keine Form von «être»"),
        ("Nous somme à la brocante.", "Nous sommes à la brocante.", "«somme» ist keine Form von «être»"),
        # 28 Nov: «Ils sont» for «Ils ont» (the rule card's own «ils ont / ils sont»)
        ("Ils sont deux frères.", "Ils ont deux frères.", "«sont» kommt von «être»"),
    ],
    ids=["il-et", "elle-et", "somme", "ils-sont"],
)
def test_etre_avoir_slips_seen_again(learner, target, named) -> None:
    from app.services.forge_grading import slip_note, token_diff

    note = slip_note(token_diff(learner, target), "de", target)
    assert note and named in note[0], f"«{learner}» gets no reason of its own: {note!r}"


INFINITIVES = [
    # 25 and 27 Nov: the infinitive where the passé composé needs the participle
    ("On a lire une lettre.", "On a lu une lettre.", "lire", "lu"),
    ("Ils ont commencer le roman.", "Ils ont commencé le roman.", "commencer", "commencé"),
    ("Elle a marcher jusqu'au Mistral.", "Elle a marché jusqu'au Mistral.", "marcher", "marché"),
    ("Tu as étudier.", "Tu as étudié.", "étudier", "étudié"),
]
PASSE = ("FR2_A21_PASSE_COMPOSE_AVOIR", "Passé composé with avoir")
PASSE_GLOSS = "Most verbs say the past with avoir + the -é/-i/-u form: j'ai parlé, j'ai fini, j'ai vu."


@pytest.mark.parametrize(
    ("learner", "target", "infinitive", "participle"), INFINITIVES, ids=["lu", "commence", "marche", "etudie"]
)
def test_infinitive_for_participle_in_a_built_line(db_session, learner, target, infinitive, participle) -> None:
    item = {"id": "b", "prompt": "Build the sentence.", "tokens": target.split(), "answer": target, "explanation": PASSE_GLOSS}
    shown, waiting = _miss(db_session, PASSE, "en", "word_bank", item, learner, target)
    assert "infinitive" in waiting and f"«{infinitive}»" in waiting, f"only the gloss: {waiting!r}"
    assert f"«{participle}»" in shown, f"the participle the line needs is not named: {shown!r}"


def test_infinitive_for_participle_in_a_choice_and_a_typed_gap(db_session) -> None:
    choice = {
        "id": "c", "prompt": "Vous avez ___ le livre ?", "choices": ["commencer", "commencé"],
        "correct_answer": "commencé", "explanation": PASSE_GLOSS,
    }
    shown, _waiting = _miss(db_session, PASSE, "en", "fill", choice, "commencer", "commencé")
    assert "infinitive" in shown and "«commencé»" in shown, shown
    gap = {"id": "g", "prompt": "Hier, tu as ___ le français.", "correct_answer": "étudié", "explanation": PASSE_GLOSS}
    shown, waiting = _miss(db_session, PASSE, "en", "fill", gap, "étudier", "étudié", "typed")
    assert "infinitive" in waiting and "Most verbs" not in waiting, waiting
    assert "«étudié»" in shown, shown


def test_infinitive_for_participle_in_a_judgement() -> None:
    from app.services.atelier import JUDGEMENT_TO_CORRECT, AtelierCorrectionService

    concept = GrammarConcept(id=1, external_id=PASSE[0], name=PASSE[1], level="A2", category="Verbs")
    service = AtelierCorrectionService(None)
    service.explanation_language = "en"
    sentence = "Ils ont commencer le roman de Marin ce matin."
    item = {
        "id": "j", "prompt": sentence, "source_fr": sentence,
        "judgement_fix_fr": "Ils ont commencé le roman de Marin ce matin.",
    }
    why = service._judgement_erratum(concept, item, "Correct", JUDGEMENT_TO_CORRECT)["why_wrong"]
    assert "infinitive" in why and "«commencé»" in why, why


@pytest.mark.parametrize(
    ("learner", "target"),
    [("Je veux mangé.", "Je veux manger."), ("Il va manger.", "Il a mangé."), ("Le dîner est prêt.", "Le dîné est prêt.")],
    ids=["participle-for-infinitive", "two-words", "no-auxiliary"],
)
def test_no_participle_note_without_an_auxiliary(learner, target) -> None:
    from app.services.forge_grading import slip_category, token_diff

    assert (slip_category(token_diff(learner, target), target) or {}).get("category") != "participle"
