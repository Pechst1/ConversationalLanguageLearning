"""Courrier roles and chips (#969, #1065, #557; root cause #145).

#969: Mme Vidal, the neighbour kept awake by the noise, answered «Je vais m'assurer que ce
soir, le bruit soit limité pour vous» and «Je vais aussi faire un effort pour être plus
silencieuse»: she made the learner's promise. #1065: M. Marchand, the landlord, asked his
tenant «Quand pouvez-vous faire réparer le radiateur ?»: he handed the repair to the learner.
The letter carried no record of who owes what, so every reply re-derived the roles from the
last message. The authored letter now names whose each duty is, the writer is told, and the
reply is held to it (one rewrite, then the authored line).

#557: the suggested replies were the letter's opening set on every turn; the thread only
removed the ones it contradicted. They now answer the correspondent's last message.

No model calls: scripted writers and the exact lines quoted in the issues.
"""

from __future__ import annotations

import json
from types import SimpleNamespace
from uuid import uuid4

from app.db.models.mission import RealWorldMission, RealWorldMissionTurn
from app.services import missions
from app.services.llm_service import LLMProviderError

VIDAL_LETTER = "Bonsoir, il y a eu beaucoup de bruit hier soir. C'est fini maintenant ?"
VIDAL_LEARNER = "Non, ce est pas fini. Ma famille chante encore ce soir, mais après dix heures, on fait moins de bruit."
VIDAL_FLIPS = (
    "Je vais essayer de réduire le bruit ce soir.",
    "Je vais m'assurer que ce soir, le bruit soit limité pour vous.",
    "Je vais aussi faire un effort pour être plus silencieuse.",
)
VIDAL_KEEPS_HER_ROLE = "Merci, c'est gentil. Après dix heures, alors ? Moi, je dors tôt."

MARCHAND_LETTER = "Bonjour, j'ai lu votre message. Le radiateur ne marche plus du tout ?"
MARCHAND_LEARNER = "Non, il ne marche pas du tout. Je habite au dessus du Mistral et la nuit il fait tres froid."
MARCHAND_FLIPS = (
    "Quand pouvez-vous faire réparer le radiateur ? Je suis disponible la semaine prochaine.",
    "D'accord. Quand pensez-vous que le réparateur pourrait venir ?",
)
MARCHAND_KEEPS_HIS_ROLE = "Je comprends. Le technicien peut venir mardi à dix heures. Vous êtes là ?"


class _ScriptedLlm:
    def __init__(self, drafts: list[str]) -> None:
        self.drafts, self.systems, self.messages = list(drafts), [], []

    def generate_chat_completion(self, **kwargs):  # type: ignore[no-untyped-def]
        self.systems.append(kwargs["system_prompt"])
        self.messages.append(kwargs["messages"])
        if not self.drafts:
            raise LLMProviderError("the provider is down")
        return SimpleNamespace(content=self.drafts.pop(0))


def _domain(name: str) -> dict:
    return next(letter for letter in missions.REAL_WORLD_MISSION_DOMAINS if letter["domain"] == name)


def _authored_letter(domain: str, turns: list[tuple[str, str]] | None = None) -> RealWorldMission:
    """A letter as the generator stores an authored domain letter."""

    letter = _domain(domain)
    mission = RealWorldMission(
        id=uuid4(), user_id=uuid4(), cadence="ad_hoc", mission_type="message", title=letter["title"],
        brief=letter["brief"], selected_concept_ids=[], target_errata_ids=[], target_vocabulary_ids=[],
        source_snapshot={}, objectives=[], recap_payload={}, status="in_progress", stakes_level=1,
        prompt_payload={
            "messenger": {
                "contact_name": letter["contact_name"],
                "contact_role": letter["contact_role"],
                "register": letter["register"],
                "opening_message": letter["opening_message"],
                "quick_replies": list(letter["quick_replies"]),
            },
            "conversation_opening": letter["opening_message"],
            "variety": {"domain": letter["domain"], "contact": letter["contact_name"]},
            "success_objectives": [letter["success_signal"]],
        },
    )
    mission.turns = [
        RealWorldMissionTurn(id=uuid4(), turn_index=index + 1, role=role, mode="chat", text=text)
        for index, (role, text) in enumerate(turns or [])
    ]
    mission.attempts = []
    return mission


def _service(monkeypatch, drafts: list[str]):
    monkeypatch.setattr(missions, "_record_mission_llm_cost", lambda *a, **k: None)
    monkeypatch.setattr(missions, "_learner_level_code", lambda db, user: "A2")
    llm = _ScriptedLlm(drafts)
    return missions.MissionConversationService(db=None, llm_service=llm), llm


def _reply(monkeypatch, domain: str, learner: str, drafts: list[str]):
    service, llm = _service(monkeypatch, drafts)
    answer = service.respond(user=SimpleNamespace(id=None), mission=_authored_letter(domain), user_text=learner)
    return answer, llm


# --- #969: the neighbour stays the one who was disturbed -----------------------------


def test_the_neighbour_never_makes_the_learners_promise(monkeypatch) -> None:
    """The exact lines of the 21 Nov walk: each is asked for again, and the second draft,
    which keeps her role, is what the learner reads."""

    for flip in VIDAL_FLIPS:
        answer, llm = _reply(monkeypatch, "neighbours", VIDAL_LEARNER, [flip, VIDAL_KEEPS_HER_ROLE])
        assert answer == VIDAL_KEEPS_HER_ROLE, f"Mme Vidal promised the learner's quiet: {answer!r}"
        assert len(llm.systems) == 2
        assert "learner" in llm.systems[1] and flip in llm.systems[1]


def test_a_neighbour_who_keeps_promising_the_quiet_is_never_served(monkeypatch) -> None:
    answer, _ = _reply(monkeypatch, "neighbours", VIDAL_LEARNER, [VIDAL_FLIPS[1], VIDAL_FLIPS[2]])
    assert answer not in VIDAL_FLIPS, f"Mme Vidal promised the learner's quiet twice and was served: {answer!r}"


def test_the_neighbour_is_told_whose_promise_it_is(monkeypatch) -> None:
    _, llm = _reply(monkeypatch, "neighbours", VIDAL_LEARNER, [VIDAL_KEEPS_HER_ROLE])
    context = json.loads(llm.messages[0][0]["content"].removeprefix("Scene context: "))
    assert any("quiet" in line and "theirs" in line for line in context.get("who_owes_what") or []), context


# --- #1065: the landlord arranges the repair ---------------------------------------


def test_the_landlord_never_hands_the_repair_to_his_tenant(monkeypatch) -> None:
    for flip in MARCHAND_FLIPS:
        answer, llm = _reply(monkeypatch, "housing", MARCHAND_LEARNER, [flip, MARCHAND_KEEPS_HIS_ROLE])
        assert answer == MARCHAND_KEEPS_HIS_ROLE, f"M. Marchand asked his tenant to arrange the repair: {answer!r}"
        assert len(llm.systems) == 2


def test_a_landlord_who_proposes_the_time_costs_no_retry(monkeypatch) -> None:
    for good in (
        MARCHAND_KEEPS_HIS_ROLE,
        "Pouvez-vous être là mardi matin ? Le technicien peut venir à dix heures.",
        "Je vais appeler le réparateur aujourd'hui. Il peut venir jeudi matin, ça vous va ?",
    ):
        answer, llm = _reply(monkeypatch, "housing", MARCHAND_LEARNER, [good])
        assert answer == good
        assert len(llm.systems) == 1


def test_the_guard_reads_only_what_cannot_be_read_another_way(monkeypatch) -> None:
    """A role swap is asked for again; a line where the writer keeps their role is served
    on the first draft, never paying for a rewrite."""

    swaps = {
        "neighbours": (VIDAL_LEARNER, VIDAL_KEEPS_HER_ROLE, VIDAL_FLIPS),
        "housing": (
            MARCHAND_LEARNER,
            MARCHAND_KEEPS_HIS_ROLE,
            (*MARCHAND_FLIPS, "Vous pouvez appeler un plombier ?", "Est-ce que vous pouvez faire venir le technicien ?"),
        ),
    }
    for domain, (learner, kept, flips) in swaps.items():
        for flip in flips:
            answer, llm = _reply(monkeypatch, domain, learner, [flip, kept])
            assert answer == kept, f"{domain}: the role swap {flip!r} was served"
    keeps = {
        "neighbours": (
            "Vous allez faire moins de bruit ce soir ?",
            "Je peux vous demander de faire moins de bruit après dix heures ?",
            "Je suis contente : vous faites moins de bruit.",
            "Je vais enfin dormir dans le calme.",
        ),
        "housing": (
            "Pouvez-vous être là quand le technicien vient ?",
            "Est-ce que le technicien peut venir mardi ?",
            "Je vais m'assurer que le réparateur soit là.",
        ),
    }
    for domain, lines in keeps.items():
        for line in lines:
            answer, llm = _reply(monkeypatch, domain, swaps[domain][0], [line])
            assert answer == line and len(llm.systems) == 1, f"{domain}: {line!r} keeps the role"


def test_a_story_writer_on_a_domain_letter_inherits_no_duty(monkeypatch) -> None:
    """The duty is the authored correspondent's: Gus writing over the housing domain is not
    the landlord."""

    service, llm = _service(monkeypatch, [MARCHAND_FLIPS[0]])
    mission = _authored_letter("housing")
    mission.prompt_payload["messenger"]["contact_name"] = "Gus"
    answer = service.respond(user=SimpleNamespace(id=None), mission=mission, user_text=MARCHAND_LEARNER)
    assert answer == MARCHAND_FLIPS[0]


# --- #557: the suggested replies answer the last message ---------------------------


def _chips(mission: RealWorldMission) -> list[str]:
    return list(missions.serialize_mission(mission)["prompt_payload"]["messenger"]["quick_replies"])


def test_the_chips_change_with_the_correspondents_last_message() -> None:
    """21 Nov: «Bonsoir Madame, je suis désolé.» and «Ce soir, je fais moins de bruit.» stayed
    for all three turns of the Mme Vidal letter, after the learner had said no and promised."""

    opening = _chips(_authored_letter("neighbours"))
    after_one = _chips(
        _authored_letter("neighbours", [("user", VIDAL_LEARNER), ("assistant", "Merci. Vous chantez jusqu'à quelle heure ?")])
    )
    after_two = _chips(
        _authored_letter(
            "neighbours",
            [
                ("user", VIDAL_LEARNER),
                ("assistant", "Merci. Vous chantez jusqu'à quelle heure ?"),
                ("user", "Jusqu'à dix heures, pas plus tard."),
                ("assistant", "Très bien, merci. Bonne soirée !"),
            ],
        )
    )
    assert after_one and after_one != opening, after_one
    assert not any(chip.startswith(("Bonsoir", "Bonjour")) for chip in after_one), after_one
    assert after_two != after_one, f"the chips did not follow the thread: {after_two}"
    assert any("bonne soirée" in chip.casefold() for chip in after_two), after_two


def test_the_landlords_question_gets_answers_not_the_opening_set() -> None:
    """25 Nov: «Bonjour Monsieur, le radiateur…» / «Est-ce que quelqu'un peut venir…» did not
    change over three turns."""

    chips = _chips(
        _authored_letter(
            "housing",
            [("user", MARCHAND_LEARNER), ("assistant", "Je comprends. Le technicien peut venir mardi. Vous êtes là ?")],
        )
    )
    assert "Bonjour Monsieur, le radiateur..." not in chips, chips
    assert any(chip.startswith(("Oui", "Non")) for chip in chips), chips


def test_after_a_no_no_chip_offers_the_yes() -> None:
    """#557's done-when: the learner declines in reply 1 and no later chip says «je viens»."""

    mission = RealWorldMission(
        id=uuid4(), user_id=uuid4(), cadence="ad_hoc", mission_type="message", title="La fête dans la salle",
        brief="Zoé t'invite.", selected_concept_ids=[], target_errata_ids=[], target_vocabulary_ids=[],
        source_snapshot={}, objectives=[], recap_payload={}, status="in_progress",
        prompt_payload={
            "messenger": {
                "contact_name": "Zoé",
                "opening_message": "Salut, c'est Zoé. Tu viens à ma fête samedi ?",
                "quick_replies": ["Oui, je viens à ta fête !", "Je n'ai pas la page du menu.", "Quelle est l'heure ?"],
            }
        },
    )
    texts = [
        ("user", "Non, je ne peux pas venir à ta fête, je suis fatigué."),
        ("assistant", "C'est dommage que tu ne puisses pas venir."),
        ("user", "Oui, je suis désolé."),
        ("assistant", "Tu es sûr que tu ne peux vraiment pas venir ?"),
    ]
    for end in (2, 4):
        mission.turns = [
            RealWorldMissionTurn(id=uuid4(), turn_index=index + 1, role=role, mode="chat", text=text)
            for index, (role, text) in enumerate(texts[:end])
        ]
        mission.attempts = []
        chips = _chips(mission)
        assert not any("je viens" in chip.casefold() for chip in chips), chips
        assert "Quelle est l'heure ?" not in chips, f"a chip that answers nothing the thread asks: {chips}"
