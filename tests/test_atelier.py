"""Regression tests for the Atelier practice system."""
from __future__ import annotations

import json
from datetime import UTC, date, datetime, timedelta
from uuid import UUID, uuid4

import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.core.error_detection.rules import DetectedError
from app.core.security import decode_token
from app.db.models.atelier import (
    AtelierAttempt,
    AtelierCollectible,
    AtelierConceptBlueprint,
    AtelierExerciseSet,
    AtelierGenerationEvent,
    AtelierLanguagePack,
    AtelierSession,
)
from app.db.models.error import UserError, UserErrorConcept
from app.db.models.grammar import GrammarConcept, GrammarConceptLocalization, UserGrammarProgress
from app.db.models.progress import UserVocabularyProgress
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.services.atelier import (
    ATELIER_DEFAULT_SECONDS_PER_DRILL,
    ATELIER_DRILLS_PER_CONCEPT,
    ATELIER_EXERCISE_RESPONSE_FORMAT,
    ATELIER_GENERATION_MAX_ATTEMPTS,
    ATELIER_GENERATOR_VERSION,
    ATELIER_TRANSFORM_ITEMS,
    AtelierCorrectionService,
    AtelierExerciseGenerator,
    AtelierScheduler,
    AtelierSRSService,
    _is_vague_output_prompt,
    estimate_session_minutes,
    measured_seconds_per_drill,
    planned_session_drills,
    select_atelier_vocabulary,
    session_exercise_set,
)
from app.services.atelier_assets import AtelierAssetService
from app.services.atelier_rewards import AtelierRewardService
from app.services.error_memory import ErrorMemoryService
from app.services.grammar_feedback import count_concept_hits
from app.services.llm_service import LLMProviderError, LLMResult
from app.services.pilot_events import PilotEventService


def _user(db_session) -> User:
    user = User(
        id=uuid4(),
        email=f"{uuid4()}@example.com",
        hashed_password="test",
        target_language="fr",
    )
    db_session.add(user)
    db_session.commit()
    return user


def _concept(db_session, external_id: str) -> GrammarConcept:
    AtelierScheduler(db_session).ensure_catalog()
    return db_session.query(GrammarConcept).filter(GrammarConcept.external_id == external_id).one()


def _clear_exercise_sets(db_session, concept: GrammarConcept) -> None:
    db_session.query(AtelierExerciseSet).filter(AtelierExerciseSet.concept_id == concept.id).delete()
    db_session.commit()


def _prime_exercise_set(db_session, concept: GrammarConcept) -> None:
    _test_generated_payload(db_session, concept)


def _prime_llm_exercise_set(db_session, concept: GrammarConcept) -> AtelierExerciseSet:
    return AtelierExerciseGenerator(
        db_session,
        llm_service=_FakeLLMService(_raw_llm_payload(concept)),
    ).get_or_create(concept)


def _attach_primed_exercise_set(db_session, session: AtelierSession, concept: GrammarConcept) -> AtelierExerciseSet:
    exercise_set = _prime_llm_exercise_set(db_session, concept)
    quote_payload = dict(session.quote_payload or {})
    exercise_set_ids = dict(quote_payload.get("exercise_set_ids") or {})
    exercise_set_ids[str(concept.id)] = str(exercise_set.id)
    quote_payload["exercise_set_ids"] = exercise_set_ids
    session.quote_payload = quote_payload
    db_session.add(session)
    db_session.commit()
    db_session.refresh(session)
    return exercise_set


def _prime_core_exercise_sets(db_session) -> None:
    AtelierScheduler(db_session).ensure_catalog()
    concepts = (
        db_session.query(GrammarConcept)
        .filter(
            GrammarConcept.external_id.in_(
                ["FR_B1_COND_001", "FR_B1_TENSE_001", "FR_A2_NEG_001"]
            )
        )
        .all()
    )
    for concept in concepts:
        _prime_llm_exercise_set(db_session, concept)


def _fill(item_id: str, prompt: str, choices: list[str], answer: str) -> dict:
    return {"id": item_id, "prompt": prompt, "choices": choices, "correct_answer": answer}


def _bank(item_id: str, prompt: str, answer_tokens: list[str]) -> dict:
    joined = " ".join(answer_tokens).replace(" ,", ",")
    meaning_cue = prompt.replace("Build:", "Express:").strip()
    if not meaning_cue or meaning_cue == prompt or "sentence" in meaning_cue.lower():
        meaning_cue = "Express the target meaning as a complete French sentence."
    distractor = "autrement"
    if "répondrai" in joined:
        distractor = "répondrais"
    elif "arriverons" in joined:
        distractor = "arrivons"
    elif "partirons" in joined:
        distractor = "partons"
    elif "mange" in answer_tokens:
        distractor = "mangeras"
    elif "prends" in answer_tokens:
        distractor = "prendras"
    elif "de" in answer_tokens:
        distractor = "du"
    elif "du" in answer_tokens:
        distractor = "de"
    elif any(str(token).startswith("d'") for token in answer_tokens):
        distractor = "une"
    elif "marchais" in answer_tokens:
        distractor = "marcherai"
    elif "a" in answer_tokens and "ouvert" in answer_tokens:
        distractor = "ouvrait"
    return {
        "id": item_id,
        "prompt": prompt,
        "meaning_cue": meaning_cue,
        "tokens": [*reversed(answer_tokens), distractor],
        "answer_tokens": answer_tokens,
        "correct_answer": joined,
    }


def _classify(item_id: str, prompt: str, labels: list[str], answer: str) -> dict:
    return {
        "id": item_id,
        "prompt": prompt,
        "labels": labels,
        "correct_label": answer,
        "correct_answer": answer,
    }


def _transform(item_id: str, kind: str, instruction: str, source: str, expected: str) -> dict:
    return {
        "id": item_id,
        "type": kind,
        "instruction": instruction,
        "source": source,
        "expected_answer": expected,
    }


def _output_item(item_id: str, kind: str, concept: GrammarConcept, prompt: str, example: str) -> dict:
    return {
        "id": item_id,
        "type": kind,
        "instruction": "Write a concise French answer using the target grammar.",
        "prompt": prompt,
        "example_answer": example,
        "requirements": [{"label": concept.name, "target_count": 1}],
        "min_words": 5,
        "max_words": 24,
    }


def _raw_llm_payload(concept: GrammarConcept) -> dict:
    external_id = concept.external_id or ""
    if external_id == "FR_B1_TENSE_001":
        return {
            "recognize": {
                "fill": {
                    "items": [
                        _fill("tense-fill-1", "Hier, je ____ quand elle est arrivee.", ["marchais", "ai marche", "marcherai"], "marchais"),
                        _fill("tense-fill-2", "Soudain, il ____ la porte.", ["ouvrait", "a ouvert", "ouvrira"], "a ouvert"),
                        _fill("tense-fill-3", "Tous les dimanches, nous ____ au marche.", ["allions", "sommes alles", "irons"], "allions"),
                    ]
                },
                "word_bank": {
                    "items": [
                        _bank("tense-bank-1", "Build the sentence.", ["Je", "marchais", "quand", "une", "voiture", "est", "passée"]),
                        _bank("tense-bank-2", "Build the sentence.", ["Il", "faisait", "froid", ",", "puis", "nous", "sommes", "entrés"]),
                        _bank("tense-bank-3", "Build the sentence.", ["Elle", "attendait", "quand", "j'ai", "répondu"]),
                    ]
                },
                "classify": {
                    "items": [
                        _classify("tense-classify-1", "marchais", ["background", "bounded event"], "background"),
                        _classify("tense-classify-2", "a ouvert", ["background", "bounded event"], "bounded event"),
                        _classify("tense-classify-3", "allions", ["habit", "single event"], "habit"),
                    ]
                },
            },
            "transform": {
                "items": [
                    _transform("tense-transform-1", "directed_rewrite", "Change 'pleut' to imparfait and 'sors' to passé composé.", "Il pleut quand je sors.", "Il pleuvait quand je suis sorti."),
                    _transform("tense-transform-2", "contrast_rewrite", "Turn the habit into one completed event.", "Je lisais souvent ce livre.", "J'ai lu ce livre hier."),
                    _transform("tense-transform-3", "repair_rewrite", "Repair the tense contrast.", "Je suis fatigué quand le téléphone sonnait.", "J'étais fatigué quand le téléphone a sonné."),
                ]
            },
            "produce": {
                "source_fragment": "Un matin, la ville etait calme.",
                "prompt": "A friend asks what happened yesterday when your plans changed. Write a short French note that contrasts the background scene with the completed events.",
                "requirements": [{"label": concept.name, "target_count": 2}],
                "min_words": 50,
                "max_words": 120,
            },
            "output_ladder": {
                "sentence": {"items": [_output_item("tense-sentence", "short_sentence", concept, "Yesterday a friend asks why you arrived late. Explain what was happening and what happened in one French sentence.", "Je marchais quand une voiture est passée.")]},
                "speak": {"items": [_output_item("tense-speak", "spoken_response", concept, "A colleague asks what you were doing when the phone rang. Say one sentence with the background and the event.", "Je lisais quand il est entré.")]},
                "conversation": {"items": [_output_item("tense-conversation", "conversation_turn", concept, "Message received: « Pourquoi tu n'as pas répondu hier soir ? » Reply with what was going on and what happened.", "Il faisait froid, puis nous sommes entrés.")]},
            },
        }
    if external_id == "FR_A2_NEG_001":
        return {
            "recognize": {
                "fill": {
                    "items": [
                        _fill("neg-fill-1", "Je ne bois pas ____ café.", ["de", "du", "un"], "de"),
                        _fill("neg-fill-2", "Ce n'est pas ____ café.", ["de", "du", "des"], "du"),
                        _fill("neg-fill-3", "Elle n'a pas ____ idée.", ["d'", "une", "de la"], "d'"),
                    ]
                },
                "word_bank": {
                    "items": [
                        _bank("neg-bank-1", "Build the sentence.", ["Je", "n'ai", "pas", "de", "café"]),
                        _bank("neg-bank-2", "Build the sentence.", ["Ce", "n'est", "pas", "du", "café"]),
                        _bank("neg-bank-3", "Build the sentence.", ["Elle", "n'a", "pas", "d'idée"]),
                    ]
                },
                "classify": {
                    "items": [
                        _classify("neg-classify-1", "pas de café", ["article changes", "être exception"], "article changes"),
                        _classify("neg-classify-2", "Ce n'est pas du café", ["article changes", "être exception"], "être exception"),
                        _classify("neg-classify-3", "pas d'idée", ["article changes", "être exception"], "article changes"),
                    ]
                },
            },
            "transform": {
                "items": [
                    _transform("neg-transform-1", "directed_rewrite", "Change 'du café' to 'de café' and 'une pomme' to 'de pomme' after pas.", "Je bois du café et je mange une pomme.", "Je ne bois pas de café et je ne mange pas de pomme."),
                    _transform("neg-transform-2", "contrast_rewrite", "Keep the être exception.", "C'est du café.", "Ce n'est pas du café."),
                    _transform("neg-transform-3", "repair_rewrite", "Repair the article after negation.", "Elle n'a pas une idée.", "Elle n'a pas d'idée."),
                ]
            },
            "produce": {
                "source_fragment": "Le comptoir est presque vide.",
                "prompt": "A roommate asks what supplies are missing before shopping. Write a short French note naming what you do not have.",
                "requirements": [{"label": concept.name, "target_count": 1}],
                "min_words": 40,
                "max_words": 100,
            },
            "output_ladder": {
                "sentence": {"items": [_output_item("neg-sentence", "short_sentence", concept, "A friend asks what food or drink is left at home today. Say one thing you do not have.", "Je n'ai pas de dossier aujourd'hui.")]},
                "speak": {"items": [_output_item("neg-speak", "spoken_response", concept, "At a cafe, someone asks what is available. Say one missing item with ne...pas de/d'.", "Nous n'avons pas de café.")]},
                "conversation": {"items": [_output_item("neg-conversation", "conversation_turn", concept, "Message received: « Tu as encore du café ? » Reply with a negated quantity.", "Je ne vois pas de métro ici.")]},
            },
        }
    return {
        "recognize": {
            "fill": {
                "items": [
                    _fill("si-fill-1", "Si je finis tôt, je t'_____.", ["appelle", "appellerai", "appellerais", "ai appelé"], "appellerai"),
                    _fill("si-fill-2", "S'il pleut demain, _____ ton manteau.", ["prends", "prendras", "prenais", "as pris"], "prends"),
                    _fill("si-fill-3", "Si nous avons le temps, nous _____ au marché.", ["irons", "allons", "irions", "sommes allés"], "irons"),
                ]
            },
            "word_bank": {
                "items": [
                    _bank("si-bank-1", "Build: If she calls, I will answer.", ["Si", "elle", "appelle", ",", "je", "répondrai"]),
                    _bank("si-bank-2", "Build: If you are hungry, eat.", ["Si", "tu", "as", "faim", ",", "mange"]),
                    _bank("si-bank-3", "Build: If we leave now, we will arrive early.", ["Si", "nous", "partons", "maintenant", ",", "nous", "arriverons", "tôt"]),
                ]
            },
            "classify": {
                "items": [
                    _classify("si-classify-1", "finis", ["present", "future", "conditional", "imperative"], "present"),
                    _classify("si-classify-2", "prends", ["present", "future", "conditional", "imperative"], "imperative"),
                    _classify("si-classify-3", "appellerai", ["present", "future", "conditional", "imperative"], "future"),
                ]
            },
        },
        "transform": {
            "items": [
                _transform("si-transform-1", "directed_rewrite", "Change 'Quand il arrivera' to si + present 'S'il arrive' while keeping the future consequence.", "Quand il arrivera, on commencera le dîner.", "S'il arrive, on commencera le dîner."),
                _transform("si-transform-2", "contrast_rewrite", "Change the unreal condition into a real future condition.", "Si tu avais le temps, tu viendrais.", "Si tu as le temps, tu viendras."),
                _transform("si-transform-3", "repair_rewrite", "Repair only the si construction.", "Si tu viendras demain, apporte le livre.", "Si tu viens demain, apporte le livre."),
            ]
        },
        "produce": {
            "source_fragment": "Le directeur attend une reponse avant le depart.",
            "prompt": "A teammate asks how tomorrow's plan changes if the weather or timing changes. Write a short French reply with real si-conditions and their consequences.",
            "requirements": [{"label": concept.name, "target_count": 2}],
            "min_words": 50,
            "max_words": 120,
        },
        "output_ladder": {
            "sentence": {"items": [_output_item("si-sentence", "short_sentence", concept, "A colleague asks: « Tu termines tôt aujourd'hui ? » Answer with what you will do if that happens.", "Si je finis tôt, je t'appellerai.")]},
            "speak": {"items": [_output_item("si-speak", "spoken_response", concept, "A friend asks what you will do if it rains tomorrow. Say one natural si + present answer.", "S'il pleut, je prendrai le métro.")]},
            "conversation": {"items": [_output_item("si-conversation", "conversation_turn", concept, "Message received: « S'il pleut demain, on fait quoi ? » Reply with a real condition and its consequence.", "Si elle appelle, je répondrai tout de suite.")]},
        },
    }


def _test_generated_payload(db_session, concept: GrammarConcept) -> dict:
    return AtelierExerciseGenerator(
        db_session,
        llm_service=_FakeLLMService(_raw_llm_payload(concept)),
    ).get_or_create(concept).payload


def _token(client: TestClient) -> str:
    email = f"{uuid4()}@example.com"
    password = "atelier-secure"
    client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": password,
            "target_language": "fr",
            "native_language": "en",
        },
    )
    response = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return response.json()["access_token"]


class _FakeLLMService:
    def __init__(self, content: dict):
        self.content = content
        self.calls: list[dict] = []

    def generate_chat_completion(self, messages, **kwargs):
        self.calls.append({"method": "generate_chat_completion", "messages": messages, **kwargs})
        response_name = (((kwargs.get("response_format") or {}).get("json_schema") or {}).get("name"))
        if response_name == "atelier_exercise_critique":
            task = json.loads(messages[0]["content"])
            verdicts = [{"item_id": item["id"], "round": item["round"], "mode": item["mode"], "passes": True, "reason": "Reviewed fixture"} for item in task["items"]]
            return _FakeLLMService({"verdicts": verdicts})._result()
        return self._result(model=kwargs.get("model", "gpt-4o-mini"))

    def generate_error_detection(self, messages, **kwargs):
        self.calls.append({"method": "generate_error_detection", "messages": messages, **kwargs})
        # These success-path fixtures represent a complete schema response.
        # Malformed-response behavior is tested separately in test_seance_contract.
        payload = json.loads(messages[0]["content"])
        content = dict(self.content)
        content.setdefault("corrected_answer", (payload.get("answer") or {}).get("text", ""))
        content.setdefault("concept_hits", [])
        content.setdefault("missing_targets", [])
        return _FakeLLMService(content)._result(model="gpt-4o")

    def _result(self, model: str = "gpt-4o-mini") -> LLMResult:
        return LLMResult(
            provider="openai",
            model=model,
            content=json.dumps(self.content),
            prompt_tokens=10,
            completion_tokens=10,
            total_tokens=20,
            cost=0.0,
            raw_response={},
        )


class _SequencedFakeLLMService(_FakeLLMService):
    def __init__(self, contents: list[dict]):
        super().__init__(contents[0])
        self.contents = contents

    def _result(self, model: str = "gpt-4o-mini") -> LLMResult:
        index = min(len(self.calls) - 1, len(self.contents) - 1)
        return LLMResult(
            provider="openai",
            model=model,
            content=json.dumps(self.contents[index]),
            prompt_tokens=10,
            completion_tokens=10,
            total_tokens=20,
            cost=0.0,
            raw_response={},
        )


class _GenerationCritiqueFakeLLMService(_FakeLLMService):
    def __init__(self, generation_contents: list[dict], critique_contents: list[dict] | None = None):
        super().__init__(generation_contents[0])
        self.generation_contents = generation_contents
        self.critique_contents = critique_contents or [{"verdicts": []}]
        self.generation_calls = 0
        self.critique_calls = 0

    def generate_chat_completion(self, messages, **kwargs):
        response_name = (((kwargs.get("response_format") or {}).get("json_schema") or {}).get("name") or "")
        kind = "critique" if response_name == "atelier_exercise_critique" else "generation"
        self.calls.append({"method": "generate_chat_completion", "kind": kind, "messages": messages, **kwargs})
        if kind == "critique":
            index = min(self.critique_calls, len(self.critique_contents) - 1)
            self.critique_calls += 1
            supplied = self.critique_contents[index]["verdicts"]
            verdicts = list(supplied)
            covered = {item["item_id"] for item in supplied}
            task = json.loads(messages[0]["content"])
            verdicts += [{"item_id": item["id"], "round": item["round"], "mode": item["mode"], "passes": True, "reason": "Reviewed fixture"} for item in task["items"] if item["id"] not in covered]
            return self._json_result({"verdicts": verdicts}, model=kwargs.get("model", "gpt-4o-mini"))
        index = min(self.generation_calls, len(self.generation_contents) - 1)
        self.generation_calls += 1
        return self._json_result(self.generation_contents[index], model=kwargs.get("model", "gpt-4o-mini"))

    @staticmethod
    def _json_result(content: dict, model: str = "gpt-4o-mini") -> LLMResult:
        return LLMResult(
            provider="openai",
            model=model,
            content=json.dumps(content),
            prompt_tokens=10,
            completion_tokens=10,
            total_tokens=20,
            cost=0.0,
            raw_response={},
        )


class _FailingLLMService:
    def generate_chat_completion(self, messages, **kwargs):
        raise LLMProviderError("exercise generation unavailable")


class _FailingCorrectionLLMService:
    def __init__(self) -> None:
        self.calls: list[dict] = []

    def generate_chat_completion(self, messages, **kwargs):
        raise LLMProviderError("exercise generation unavailable")

    def generate_error_detection(self, messages, **kwargs):
        self.calls.append({"method": "generate_error_detection", "messages": messages, **kwargs})
        raise LLMProviderError("correction unavailable")


def test_generator_creates_three_recognize_modes_and_three_transform_items(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")

    payload = _test_generated_payload(db_session, concept)

    assert set(payload["recognize"]) == {"fill", "word_bank", "classify"}
    assert all(len(mode["items"]) == 3 for mode in payload["recognize"].values())
    assert len(payload["transform"]["items"]) == 3
    assert payload["produce"]["requirements"][0]["target_count"] == 2
    assert set(payload["output_ladder"]) == {"sentence", "speak", "conversation"}
    assert payload["output_ladder"]["sentence"]["items"][0]["type"] == "short_sentence"
    assert payload["output_ladder"]["speak"]["items"][0]["type"] == "spoken_response"
    assert payload["output_ladder"]["conversation"]["items"][0]["type"] == "conversation_turn"
    first_bank = payload["recognize"]["word_bank"]["items"][0]
    assert first_bank["tokens"] != first_bank["answer_tokens"]
    assert first_bank["correct_answer"] == "Si elle appelle, je répondrai"


def test_generator_repairs_vague_output_ladder_prompts(db_session):
    concept = _concept(db_session, "FR_B1_TENSE_001")
    _clear_exercise_sets(db_session, concept)
    llm_payload = json.loads(json.dumps(_raw_llm_payload(concept)))
    llm_payload["produce"]["prompt"] = "Write a short paragraph using the target grammar."
    llm_payload["output_ladder"]["sentence"]["items"][0]["prompt"] = "Write one sentence using the target grammar."
    llm_payload["output_ladder"]["speak"]["items"][0]["prompt"] = "Say one natural response using the target grammar."
    llm_payload["output_ladder"]["conversation"]["items"][0]["prompt"] = "Answer in one conversational turn using the target grammar."

    exercise_set = AtelierExerciseGenerator(
        db_session,
        llm_service=_FakeLLMService(llm_payload),
    ).get_or_create(concept)

    produce_prompt = exercise_set.payload["produce"]["prompt"]
    sentence_prompt = exercise_set.payload["output_ladder"]["sentence"]["items"][0]["prompt"]
    speak_prompt = exercise_set.payload["output_ladder"]["speak"]["items"][0]["prompt"]
    conversation_prompt = exercise_set.payload["output_ladder"]["conversation"]["items"][0]["prompt"]
    assert "target grammar" not in produce_prompt.lower()
    assert "Quel temps faisait-il" in produce_prompt
    assert "target grammar" not in sentence_prompt.lower()
    assert "Quel temps faisait-il" in sentence_prompt
    assert "Quel temps faisait-il" in speak_prompt
    assert "Quel temps faisait-il" in conversation_prompt
    assert AtelierExerciseGenerator.validate_payload(exercise_set.payload, concept=concept)


def test_generator_rejects_raw_vague_output_ladder_prompt(db_session):
    concept = _concept(db_session, "FR_B1_TENSE_001")
    payload = json.loads(json.dumps(_raw_llm_payload(concept)))
    payload["produce"]["prompt"] = "Write a short paragraph using the target grammar."
    payload["output_ladder"]["sentence"]["items"][0]["prompt"] = "Write one sentence using the target grammar."

    assert not AtelierExerciseGenerator.validate_payload(payload, concept=concept)


def test_vague_output_prompt_detector_accepts_concrete_dialogue_prompts():
    concrete_prompts = [
        "Colleague: «Que s'est-il passé pendant ton service?»",
        "Barista: « Vous voulez un café ? »",
        "Ton collègue te dit : « Je viendrai au dîner si je finis tard. » Réponds en une phrase pour dire ce que tu feras.",
        "Un ami vous dit : « J'ai apporté du pain. Tu en veux ? » Répondez brièvement pour dire que vous n'en voulez pas.",
        "You are in a museum. A visitor asks: \"Quel est ce bâtiment?\" Point to a nearby modern building and answer in one sentence using the correct demonstrative.",
    ]

    assert all(not _is_vague_output_prompt(prompt) for prompt in concrete_prompts)


def test_vague_output_prompt_detector_rejects_meta_tasks_without_scene():
    vague_prompts = [
        "Write one sentence using the target grammar.",
        "Answer in one turn confirming the book is yours with correct possessive agreement.",
        "Say and write where your suitcase is using the appropriate possessive.",
        "Write one real future condition.",
    ]

    assert all(_is_vague_output_prompt(prompt) for prompt in vague_prompts)


def test_generator_does_not_reuse_cached_fallback_when_llm_required(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    _clear_exercise_sets(db_session, concept)
    stale_payload = _raw_llm_payload(concept)
    stale = AtelierExerciseSet(
        concept_id=concept.id,
        generator_version=ATELIER_GENERATOR_VERSION,
        model=None,
        source="fallback",
        content_hash="stale-fallback",
        payload=stale_payload,
        validation_notes="stale deterministic payload",
    )
    db_session.add(stale)
    db_session.commit()

    llm_payload = json.loads(json.dumps(_raw_llm_payload(concept)))
    llm_payload["xray"] = {"sentence": "Si la réunion commence, nous écouterons.", "marks": []}
    fake_llm = _FakeLLMService(llm_payload)

    exercise_set = AtelierExerciseGenerator(db_session, llm_service=fake_llm).get_or_create(concept)

    assert exercise_set.source == "llm"
    assert exercise_set.id != stale.id
    assert exercise_set.payload["xray"]["sentence"] == "Si la réunion commence, nous écouterons."
    assert fake_llm.calls[0]["model"] == settings.ATELIER_EXERCISE_LLM_MODEL
    assert fake_llm.calls[0]["request_timeout"] == settings.ATELIER_EXERCISE_LLM_TIMEOUT_SECONDS
    assert fake_llm.calls[0]["disable_retries"] is True


def test_generator_serves_valid_fallback_when_llm_generation_fails(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    _clear_exercise_sets(db_session, concept)

    exercise_set = AtelierExerciseGenerator(db_session, llm_service=_FailingLLMService()).get_or_create(concept)

    assert exercise_set.source == "fallback"
    assert exercise_set.model is None
    assert AtelierExerciseGenerator.validate_payload(exercise_set.payload, concept=concept)


def test_personalized_generation_uses_shared_llm_cache_before_deterministic_fallback(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    _clear_exercise_sets(db_session, concept)
    shared_payload = json.loads(json.dumps(_raw_llm_payload(concept)))
    shared_payload["xray"] = {"sentence": "Si la réunion commence, nous écouterons.", "marks": []}
    shared_set = AtelierExerciseGenerator(
        db_session,
        llm_service=_FakeLLMService(shared_payload),
    ).get_or_create(concept, reuse_shared_cache=True)
    user = _user(db_session)

    exercise_set = AtelierExerciseGenerator(
        db_session,
        llm_service=_FailingLLMService(),
    ).get_or_create(concept, user=user, target_vocabulary=[{"word": "réunion"}])

    assert exercise_set.id == shared_set.id
    assert exercise_set.source == "llm"
    assert exercise_set.payload["xray"]["sentence"] == "Si la réunion commence, nous écouterons."


def test_llm_generated_exercise_can_omit_rule_card_and_xray_fields(db_session):
    concept = _concept(db_session, "FR_B1_TENSE_001")
    _clear_exercise_sets(db_session, concept)
    llm_payload = json.loads(json.dumps(_raw_llm_payload(concept)))
    fake_llm = _FakeLLMService(llm_payload)

    exercise_set = AtelierExerciseGenerator(db_session, llm_service=fake_llm).get_or_create(concept)

    assert exercise_set.source == "llm"
    assert exercise_set.payload["rule_panel"]["title"] == concept.name
    assert exercise_set.payload["xray"]["sentence"]
    assert exercise_set.payload["recognize"]["word_bank"]["items"][0]["correct_answer"]
    assert "fallback_shape_reference" not in fake_llm.calls[0]["messages"][0]["content"]


def test_generator_falls_back_after_ai_critic_rejects_word_bank(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    _clear_exercise_sets(db_session, concept)
    llm_payload = json.loads(json.dumps(_raw_llm_payload(concept)))
    llm_payload["recognize"]["word_bank"]["items"][1].update(
        {
            "tokens": ["Je", "ne", "bois", "pas", "de", "café", "du"],
            "answer_tokens": ["Je", "ne", "bois", "pas", "de", "café"],
            "correct_answer": "Je ne bois pas de café",
        }
    )
    fake_llm = _GenerationCritiqueFakeLLMService(
        [llm_payload],
        critique_contents=[
            {
                "verdicts": [
                    {
                        "item_id": "si-bank-2",
                        "round": "recognize",
                        "mode": "word_bank",
                        "passes": False,
                        "reason": "This does not practice the target si-clause concept.",
                    }
                ]
            }
        ],
    )

    exercise_set = AtelierExerciseGenerator(db_session, llm_service=fake_llm).get_or_create(concept)

    assert exercise_set.source == "fallback"
    assert fake_llm.critique_calls == ATELIER_GENERATION_MAX_ATTEMPTS
    assert AtelierExerciseGenerator.validate_payload(exercise_set.payload, concept=concept)


def test_generator_does_not_fallback_for_word_bank_chip_order_critique(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    _clear_exercise_sets(db_session, concept)
    llm_payload = json.loads(json.dumps(_raw_llm_payload(concept)))
    fake_llm = _GenerationCritiqueFakeLLMService(
        [llm_payload],
        critique_contents=[
            {
                "verdicts": [
                    {
                        "item_id": "si-bank-2",
                        "round": "recognize",
                        "mode": "word_bank",
                        "passes": False,
                        "reason": "Tokens include extra distractors and the chip ordering lacks placement clarity, but distractors are allowed.",
                    }
                ]
            }
        ],
    )

    exercise_set = AtelierExerciseGenerator(db_session, llm_service=fake_llm).get_or_create(concept)

    assert exercise_set.source == "llm"
    assert fake_llm.critique_calls == 1
    assert AtelierExerciseGenerator.validate_payload(exercise_set.payload, concept=concept)
    event = (
        db_session.query(AtelierGenerationEvent)
        .filter(
            AtelierGenerationEvent.concept_id == concept.id,
            AtelierGenerationEvent.event_type == "ai_critique",
        )
        .order_by(AtelierGenerationEvent.created_at.desc())
        .first()
    )
    assert event.passed is True
    assert event.payload["verdicts"][0]["passes"] is True
    assert "Advisory only" in event.payload["verdicts"][0]["reason"]


def test_generator_rejects_cached_llm_payload_without_required_item_ids(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    _clear_exercise_sets(db_session, concept)
    stale_payload = json.loads(json.dumps(_raw_llm_payload(concept)))
    stale_payload["recognize"]["fill"]["items"][0].pop("id")
    stale = AtelierExerciseSet(
        concept_id=concept.id,
        generator_version=ATELIER_GENERATOR_VERSION,
        model="old-model",
        source="llm",
        content_hash="stale-missing-id",
        payload=stale_payload,
        validation_notes="old incomplete payload",
    )
    db_session.add(stale)
    db_session.commit()
    fake_llm = _FakeLLMService(_raw_llm_payload(concept))

    exercise_set = AtelierExerciseGenerator(db_session, llm_service=fake_llm).get_or_create(concept)

    assert exercise_set.source == "llm"
    assert exercise_set.id != stale.id
    assert exercise_set.payload["recognize"]["fill"]["items"][0]["id"] == "si-fill-1"
    assert fake_llm.calls


def test_generator_falls_back_after_output_ladder_example_that_does_not_show_concept(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    _clear_exercise_sets(db_session, concept)
    llm_payload = json.loads(json.dumps(_raw_llm_payload(concept)))
    llm_payload["output_ladder"]["sentence"]["items"][0].update(
        {
            "prompt": "Si tu étudies,",
            "example_answer": "tu réussiras.",
        }
    )
    fake_llm = _GenerationCritiqueFakeLLMService(
        [llm_payload],
        critique_contents=[
            {
                "verdicts": [
                    {
                        "item_id": "si-sentence",
                        "round": "sentence",
                        "mode": "sentence",
                        "passes": False,
                        "reason": "The example answer omits the target condition.",
                    }
                ]
            }
        ],
    )

    exercise_set = AtelierExerciseGenerator(db_session, llm_service=fake_llm).get_or_create(concept)

    assert exercise_set.source == "fallback"
    assert (
        db_session.query(AtelierGenerationEvent)
        .filter(
            AtelierGenerationEvent.concept_id == concept.id,
            AtelierGenerationEvent.event_type == "ai_critique",
            AtelierGenerationEvent.passed.is_(False),
        )
        .count()
        >= 2
    )
    assert AtelierExerciseGenerator.validate_payload(exercise_set.payload, concept=concept)


def test_generator_retries_with_validation_feedback_after_bad_output_example(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    _clear_exercise_sets(db_session, concept)
    invalid_payload = json.loads(json.dumps(_raw_llm_payload(concept)))
    invalid_payload["output_ladder"]["sentence"]["items"][0].update(
        {
            "prompt": "Si tu étudies,",
            "example_answer": "tu réussiras.",
        }
    )
    valid_payload = _raw_llm_payload(concept)
    fake_llm = _GenerationCritiqueFakeLLMService(
        [invalid_payload, valid_payload],
        critique_contents=[
            {
                "verdicts": [
                    {
                        "item_id": "si-sentence",
                        "round": "sentence",
                        "mode": "sentence",
                        "passes": False,
                        "reason": "The example answer is a fragment and does not show the si-clause.",
                    }
                ]
            },
            {
                "verdicts": [
                    {
                        "item_id": "si-sentence",
                        "round": "sentence",
                        "mode": "sentence",
                        "passes": True,
                        "reason": "The target concept is visible and the item is solvable.",
                    }
                ]
            },
        ],
    )

    exercise_set = AtelierExerciseGenerator(db_session, llm_service=fake_llm).get_or_create(concept)

    assert exercise_set.payload["output_ladder"]["sentence"]["items"][0]["example_answer"].startswith("Si")
    assert fake_llm.generation_calls == 2
    assert fake_llm.critique_calls == 2
    generation_calls = [call for call in fake_llm.calls if call["kind"] == "generation"]
    retry_payload = json.loads(generation_calls[1]["messages"][0]["content"])
    assert retry_payload["validation_feedback"]["previous_attempt_rejected_for"]


def test_atelier_output_example_detector_accepts_n_apostrophe_negation(db_session):
    concept = _concept(db_session, "FR_A2_NEG_001")

    assert count_concept_hits(concept, "Non, je n'ai pas de bonbons.") == 1
    assert count_concept_hits(concept, "Je ne bois pas de café.") == 1


def test_atelier_exercise_schema_requires_real_word_bank_and_one_ladder_item():
    defs = ATELIER_EXERCISE_RESPONSE_FORMAT["json_schema"]["schema"]["$defs"]

    word_bank_items = defs["word_bank_mode"]["properties"]["items"]
    assert word_bank_items["minItems"] == 3
    assert word_bank_items["maxItems"] == 3
    assert defs["word_bank_item"]["properties"]["tokens"]["minItems"] == 1
    assert defs["word_bank_item"]["properties"]["answer_tokens"]["minItems"] == 1

    ladder_items = defs["output_ladder_mode"]["properties"]["items"]
    assert ladder_items["minItems"] == 1
    assert ladder_items["maxItems"] == 1


def test_generated_word_bank_keeps_french_accents(db_session):
    concept = _concept(db_session, "FR_B1_TENSE_001")

    payload = _test_generated_payload(db_session, concept)
    word_bank = payload["recognize"]["word_bank"]["items"]

    assert word_bank[0]["correct_answer"] == "Je marchais quand une voiture est passée"
    assert "passée" in word_bank[0]["tokens"]
    assert word_bank[1]["correct_answer"] == "Il faisait froid, puis nous sommes entrés"
    assert "entrés" in word_bank[1]["tokens"]
    assert word_bank[2]["correct_answer"] == "Elle attendait quand j'ai répondu"
    assert "répondu" in word_bank[2]["tokens"]


def test_atelier_asset_service_creates_language_pack_and_blueprint(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    asset_service = AtelierAssetService(db_session)

    language_pack = asset_service.ensure_language_pack("fr")
    blueprint = asset_service.ensure_concept_blueprint(concept)

    assert isinstance(language_pack, AtelierLanguagePack)
    assert isinstance(blueprint, AtelierConceptBlueprint)
    assert language_pack.payload["correction_style"]["address"] == "you"
    assert blueprint.review_status == "approved"
    assert asset_service.validate_blueprint_payload(blueprint.payload)
    assert blueprint.payload["pedagogy"]["pattern"] == "si + present -> future simple / imperative"
    assert blueprint.payload["visual_motif"]["style"] == "atelier_bauhaus_v1"
    assert blueprint.payload["visual_motif"]["primitives"][0]["role"] == "condition"
    assert "the learner" not in json.dumps(blueprint.payload["correction_rubric"]["why_templates"]).lower()


def test_atelier_today_returns_blueprint_payload(client: TestClient, db_session):
    token = _token(client)
    response = client.get("/api/v1/atelier/today", headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 200
    concept = response.json()["concepts"][0]
    blueprint = concept["atelier_blueprint"]
    assert blueprint["visual_motif"]["style"] == "atelier_bauhaus_v1"
    assert blueprint["exercise_recipe"]["recognize"]["word_bank"]["subitems"] == 3
    assert blueprint["correction_rubric"]["tone"]["address"] == "you"
    localization = (
        db_session.query(GrammarConceptLocalization)
        .filter(
            GrammarConceptLocalization.concept_id == concept["id"],
            GrammarConceptLocalization.locale == "fr",
        )
        .one()
    )
    assert concept["title_fr"] == localization.title
    assert concept["category_label_fr"] == localization.category_label


def test_atelier_today_does_not_count_future_due_at_later_today_as_due(
    client: TestClient,
    db_session,
):
    token = _token(client)
    headers = {"Authorization": f"Bearer {token}"}
    user_id = UUID(decode_token(token)["sub"])
    user = db_session.get(User, user_id)
    now = datetime.now(UTC)
    due_at = now + timedelta(hours=6)
    word = VocabularyWord(
        language="fr",
        word="patienter",
        normalized_word="patienter",
        german_translation="warten",
        direction="fr_to_de",
        deck_name="French 5000",
        is_anki_card=True,
    )
    db_session.add(word)
    db_session.flush()
    db_session.add(
        UserVocabularyProgress(
            user_id=user.id,
            word_id=word.id,
            scheduler="anki",
            state="reviewing",
            phase="review",
            due_at=due_at,
            due_date=now.date(),
            next_review_date=due_at,
            reps=3,
        )
    )
    db_session.commit()

    response = client.get("/api/v1/atelier/today", headers=headers)

    assert response.status_code == 200
    assert response.json()["progress"]["vocabularyDue"] == 0


def test_start_session_with_preferred_concept_seats_it_first_in_the_forge(client: TestClient, db_session):
    """WP-S3: the Cahier's rule is today's rule; the forge never pads the séance
    with brand-new rules (at most one new rule a séance)."""
    token = _token(client)
    AtelierScheduler(db_session).ensure_catalog()
    _prime_core_exercise_sets(db_session)
    concept = db_session.query(GrammarConcept).filter(GrammarConcept.external_id == "FR_A2_NEG_001").one()

    response = client.post(
        "/api/v1/atelier/sessions",
        json={"preferred_concept_id": concept.id},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 201
    payload = response.json()
    assert payload["concepts"][0]["id"] == concept.id
    assert payload["forge"]["rules"][0] == {**payload["forge"]["rules"][0], "concept_id": concept.id, "role": "today"}
    # A fresh learner: every other pick would be brand new, so the rule is alone.
    assert len(payload["concepts"]) == 1
    assert payload["forge"]["next"]["concept_id"] == concept.id


@pytest.fixture
def legacy_ladder(monkeypatch):
    """The legacy ladder (adaptive lock, padded plan): WP-S3's forge switched off."""
    from app.config import settings as app_settings

    monkeypatch.setattr(app_settings, "ATELIER_FORGE_ENABLED", False)


def test_start_session_with_preferred_concept_seats_it_without_padding(client: TestClient, db_session, legacy_ladder):
    token = _token(client)
    AtelierScheduler(db_session).ensure_catalog()
    _prime_core_exercise_sets(db_session)
    concept = db_session.query(GrammarConcept).filter(GrammarConcept.external_id == "FR_A2_NEG_001").one()

    response = client.post(
        "/api/v1/atelier/sessions",
        json={"preferred_concept_id": concept.id},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 201
    payload = response.json()
    assert payload["concepts"][0]["id"] == concept.id
    # WP-S4: no pad to three from teaching order — a new learner has nothing
    # due or in progress, so the chosen rule is the séance.
    assert [item["id"] for item in payload["concepts"]] == [concept.id]
    assert payload["quote"]["forge"]["reason"] == "preferred"


def test_session_exercise_set_upgrades_unattempted_fallback_to_shared_llm_cache(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    _clear_exercise_sets(db_session, concept)
    user = _user(db_session)
    fallback_set = AtelierExerciseSet(
        concept_id=concept.id,
        generator_version=ATELIER_GENERATOR_VERSION,
        model=None,
        source="fallback",
        content_hash="session-fallback",
        payload=json.loads(json.dumps(_raw_llm_payload(concept))),
        validation_notes="current fallback",
    )
    llm_payload = json.loads(json.dumps(_raw_llm_payload(concept)))
    llm_payload["xray"] = {"sentence": "Si la réunion commence, nous écouterons.", "marks": []}
    llm_set = AtelierExerciseSet(
        concept_id=concept.id,
        generator_version=ATELIER_GENERATOR_VERSION,
        model="gpt-5-mini",
        source="llm",
        content_hash="session-shared-llm",
        payload=llm_payload,
        validation_notes="shared llm cache",
    )
    db_session.add_all([fallback_set, llm_set])
    db_session.commit()
    session = AtelierSession(
        user_id=user.id,
        selected_concept_ids=[concept.id],
        quote_payload={"exercise_set_ids": {str(concept.id): str(fallback_set.id)}},
        status="in_progress",
        recap_payload={},
    )
    db_session.add(session)
    db_session.commit()

    exercise_set = session_exercise_set(db_session, user=user, session=session, concept=concept)

    assert exercise_set.id == llm_set.id
    db_session.refresh(session)
    assert session.quote_payload["exercise_set_ids"][str(concept.id)] == str(llm_set.id)


def test_session_exercise_set_keeps_fallback_after_concept_attempt_exists(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    _clear_exercise_sets(db_session, concept)
    user = _user(db_session)
    fallback_set = AtelierExerciseSet(
        concept_id=concept.id,
        generator_version=ATELIER_GENERATOR_VERSION,
        model=None,
        source="fallback",
        content_hash="attempted-session-fallback",
        payload=json.loads(json.dumps(_raw_llm_payload(concept))),
        validation_notes="current fallback",
    )
    llm_set = AtelierExerciseSet(
        concept_id=concept.id,
        generator_version=ATELIER_GENERATOR_VERSION,
        model="gpt-5-mini",
        source="llm",
        content_hash="attempted-session-llm",
        payload=json.loads(json.dumps(_raw_llm_payload(concept))),
        validation_notes="shared llm cache",
    )
    db_session.add_all([fallback_set, llm_set])
    db_session.commit()
    session = AtelierSession(
        user_id=user.id,
        selected_concept_ids=[concept.id],
        quote_payload={"exercise_set_ids": {str(concept.id): str(fallback_set.id)}},
        status="in_progress",
        recap_payload={},
    )
    db_session.add(session)
    db_session.commit()
    db_session.add(
        AtelierAttempt(
            atelier_session_id=session.id,
            user_id=user.id,
            concept_id=concept.id,
            round="recognize",
            mode="classify",
            exercise_id="FR_B1_COND_001:classify",
            prompt_payload={},
            answer_payload={},
            correction_payload={},
            verdict="partial",
            score_0_4=1.0,
        )
    )
    db_session.commit()

    exercise_set = session_exercise_set(db_session, user=user, session=session, concept=concept)

    assert exercise_set.id == fallback_set.id
    db_session.refresh(session)
    assert session.quote_payload["exercise_set_ids"][str(concept.id)] == str(fallback_set.id)


def test_start_session_threads_vocabulary_examples_into_output_ladder(client: TestClient, db_session):
    token = _token(client)
    AtelierScheduler(db_session).ensure_catalog()
    _prime_core_exercise_sets(db_session)
    concept = db_session.query(GrammarConcept).filter(GrammarConcept.external_id == "FR_A2_NEG_001").one()
    word = VocabularyWord(
        language="fr",
        word="dossier",
        normalized_word="dossier",
        frequency_rank=400,
        german_translation="Akte",
        example_sentence="Le dossier reste sur la table.",
        example_translation="Die Akte bleibt auf dem Tisch.",
        direction="fr_to_de",
        deck_name="French 5000",
        is_anki_card=True,
    )
    db_session.add(word)
    db_session.commit()

    response = client.post(
        "/api/v1/atelier/sessions",
        json={"preferred_concept_id": concept.id, "preferred_vocabulary_ids": [word.id]},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 201
    payload = response.json()
    assert payload["target_vocabulary_ids"][0] == word.id
    exercise_payload = payload["exercise_sets"][0]["payload"]
    sentence_item = exercise_payload["output_ladder"]["sentence"]["items"][0]
    assert sentence_item["context_anchor"]["word"] == "dossier"
    assert sentence_item["context_anchor"]["sentence"] == "Le dossier reste sur la table."
    assert exercise_payload["produce"]["context_anchors"][0]["word"] == "dossier"


def test_new_grammar_concepts_complete_full_backend_exercise_cycle(db_session):
    user = _user(db_session)
    specs = [
        {
            "external_id": f"FR_A2_REL_CYCLE_{uuid4().hex[:8]}",
            "name": "Relative pronouns: qui, que, où",
            "category": "Pronouns",
            "subskill": "relative_clauses",
            "core_rule": "Use qui, que, or où according to the role inside the relative clause.",
            "main_traps": "using qui for objects; using que for places",
            "anchor_examples": "C'est le livre que j'ai lu. | Voici l'ami qui arrive. | La ville où j'habite est calme.",
            "exercise_tags": ["relative_pronoun", "qui", "que", "où"],
        },
        {
            "external_id": f"FR_A2_PRON_CYCLE_{uuid4().hex[:8]}",
            "name": "Direct and indirect object pronouns",
            "category": "Pronouns",
            "subskill": "object_pronouns",
            "core_rule": "Choose le, la, les, lui, leur, y, or en according to the object being replaced.",
            "main_traps": "using a direct pronoun for an indirect object; forgetting en for de phrases",
            "anchor_examples": "Je le vois demain. | Nous lui parlons ce soir. | Elle en prend deux.",
            "exercise_tags": ["pronoun_choice", "le", "lui", "en"],
        },
        {
            "external_id": f"FR_A2_SUBJ_CYCLE_{uuid4().hex[:8]}",
            "name": "Subjunctive after necessity",
            "category": "Mood",
            "subskill": "subjunctive",
            "core_rule": "After necessity triggers such as il faut que, use the subjunctive in the dependent clause.",
            "main_traps": "using indicative after il faut que; missing the que trigger",
            "anchor_examples": "Il faut que tu sois prêt. | Je veux qu'elle vienne demain. | Bien qu'il soit tard, nous continuons.",
            "exercise_tags": ["subjunctive", "il_faut_que", "mood"],
        },
        {
            "external_id": f"FR_A2_COND_CYCLE_{uuid4().hex[:8]}",
            "name": "Conditional polite requests",
            "category": "Mood",
            "subskill": "conditional_mood",
            "core_rule": "Use conditional forms such as je voudrais, je pourrais, or ce serait to make polite requests.",
            "main_traps": "using the future instead of the conditional; making the request too direct",
            "anchor_examples": "Je voudrais une table. | Pourriez-vous m'aider ? | Ce serait possible demain.",
            "exercise_tags": ["conditional", "polite_request", "mood"],
        },
        {
            "external_id": f"FR_A2_DET_CYCLE_{uuid4().hex[:8]}",
            "name": "Articles and determiners",
            "category": "Determiners",
            "subskill": "determiners",
            "core_rule": "Choose the determiner that matches the noun and the intended meaning.",
            "main_traps": "mixing definite and indefinite articles; choosing the wrong gender",
            "anchor_examples": "Je prends le train. | Elle cherche une adresse. | Ces billets sont chers.",
            "exercise_tags": ["determiner", "article", "gender"],
        },
        {
            "external_id": f"FR_A2_AGR_CYCLE_{uuid4().hex[:8]}",
            "name": "Adjective agreement",
            "category": "Agreement",
            "subskill": "adjective_agreement",
            "core_rule": "Make adjectives agree in gender and number with the noun they describe.",
            "main_traps": "forgetting feminine endings; forgetting plural endings",
            "anchor_examples": "La porte est ouverte. | Les fenêtres sont grandes. | Un petit sac est prêt.",
            "exercise_tags": ["agreement", "adjective", "gender"],
        },
        {
            "external_id": f"FR_A2_PREP_CYCLE_{uuid4().hex[:8]}",
            "name": "Common place prepositions",
            "category": "Prepositions",
            "subskill": "place_prepositions",
            "core_rule": "Use common prepositions such as à, de, dans, sur, or chez to connect places and actions.",
            "main_traps": "using à where de is needed; omitting chez before a person's place",
            "anchor_examples": "Je vais à la gare. | Elle revient de Paris. | Nous dormons chez des amis.",
            "exercise_tags": ["preposition", "place", "à", "de"],
        },
        {
            "external_id": f"FR_A2_COMP_CYCLE_{uuid4().hex[:8]}",
            "name": "Basic comparisons",
            "category": "Comparison",
            "subskill": "comparatives",
            "core_rule": "Use plus, moins, or aussi with que to compare two people or things.",
            "main_traps": "forgetting que; using the wrong comparison word",
            "anchor_examples": "Ce train est plus rapide que le bus. | Elle est aussi calme que lui. | C'est moins cher que prévu.",
            "exercise_tags": ["comparison", "comparative", "que"],
        },
    ]
    concepts: list[GrammarConcept] = []
    for index, spec in enumerate(specs, start=1):
        concept = GrammarConcept(
            language="fr",
            level="A2",
            difficulty_order=300 + index,
            is_foundation=False,
            active=True,
            **spec,
        )
        db_session.add(concept)
        concepts.append(concept)
    db_session.commit()
    for concept in concepts:
        db_session.refresh(concept)

    generator = AtelierExerciseGenerator(db_session, llm_service=_FailingLLMService())
    exercise_sets = [generator.get_or_create(concept, reuse_shared_cache=False) for concept in concepts]
    assert all(AtelierExerciseGenerator.validate_payload(exercise_set.payload, concept=concept) for concept, exercise_set in zip(concepts, exercise_sets, strict=True))

    session = AtelierSession(
        user_id=user.id,
        selected_concept_ids=[concept.id for concept in concepts],
        quote_payload={"exercise_set_ids": {str(concept.id): str(exercise_set.id) for concept, exercise_set in zip(concepts, exercise_sets, strict=True)}},
        status="in_progress",
        recap_payload={},
    )
    db_session.add(session)
    db_session.commit()

    correction_service = AtelierCorrectionService(db_session, llm_service=_FailingCorrectionLLMService())
    attempts: list[AtelierAttempt] = []
    for concept, exercise_set in zip(concepts, exercise_sets, strict=True):
        payload = exercise_set.payload
        for mode in ("fill", "classify", "word_bank"):
            items = payload["recognize"][mode]["items"]
            if mode == "word_bank":
                answers = {item["id"]: item["answer_tokens"] for item in items}
            elif mode == "classify":
                answers = {item["id"]: item["correct_label"] for item in items}
            else:
                answers = {item["id"]: item["correct_answer"] for item in items}
            attempts.append(
                correction_service.submit_attempt(
                    session=session,
                    user=user,
                    concept=concept,
                    round_name="recognize",
                    mode=mode,
                    exercise_id=f"{concept.external_id}:{mode}",
                    answer_payload={"answers": answers},
                )
            )

        transform_items = payload["transform"]["items"]
        attempts.append(
            correction_service.submit_attempt(
                session=session,
                user=user,
                concept=concept,
                round_name="transform",
                mode="rewrite",
                exercise_id=f"{concept.external_id}:transform",
                answer_payload={"answers": {item["id"]: item["expected_answer"] for item in transform_items}},
            )
        )

        for round_name in ("sentence", "speak", "conversation"):
            item = payload["output_ladder"][round_name]["items"][0]
            assert "target grammar" not in item["prompt"].lower()
            attempts.append(
                correction_service.submit_attempt(
                    session=session,
                    user=user,
                    concept=concept,
                    round_name=round_name,
                    mode=round_name,
                    exercise_id=f"{concept.external_id}:{round_name}",
                    answer_payload={"text": item["example_answer"]},
                )
            )

    produce_text = " ".join(exercise_set.payload["output_ladder"]["sentence"]["items"][0]["example_answer"] for exercise_set in exercise_sets)
    # The fallback produce assignment carries a real minimum word count (see
    # _apply_produce_length_gate); pad past it without touching the per-concept
    # example sentences the join above deliberately preserves for grammar-hit scoring.
    min_words = max(int(exercise_set.payload["produce"]["min_words"]) for exercise_set in exercise_sets)
    while len(produce_text.split()) < min_words:
        produce_text += " Voici un exemple supplémentaire pour prolonger ce paragraphe correctement."
    attempts.append(
        correction_service.submit_attempt(
            session=session,
            user=user,
            concept=None,
            round_name="produce",
            mode="integrated_writing",
            exercise_id="integrated-writing",
            answer_payload={"text": produce_text},
        )
    )

    assert len(attempts) == (len(concepts) * 7) + 1
    keyed = [attempt for attempt in attempts if attempt.round in {"recognize", "transform"}]
    open_answers = [attempt for attempt in attempts if attempt.round not in {"recognize", "transform"}]
    assert all(attempt.verdict == "correct" for attempt in keyed)
    # WP-S1: no submit waited on the (failing) model; open answers came back
    # with a provisional local verdict and a queued relecture.
    assert correction_service.llm_service.calls == []
    assert all(attempt.correction_payload["assessment_status"] == "provisional" for attempt in open_answers)
    assert all(attempt.correction_payload["ai_review"]["status"] == "pending" for attempt in open_answers)
    # The relecture fails: an open answer the key does not list is then unchecked,
    # never accepted. One the key accepts (#471, #401) is right by the key alone.
    open_answers = [correction_service.run_ai_review_for_attempt(attempt.id) for attempt in open_answers]
    for attempt in open_answers:
        if attempt.correction_payload.get("local_status") == "right":
            assert attempt.verdict == "correct" and attempt.correction_payload["assessment_status"] == "checked"
        else:
            assert attempt.verdict == "needs_review" and attempt.correction_payload["assessment_status"] == "unavailable"
    assert all(attempt.correction_payload["ai_review"]["status"] == "failed" for attempt in open_answers)
    assert all(not attempt.correction_payload.get("errata") for attempt in attempts)

    recap = AtelierSRSService(db_session).complete_session(session=session, user=user)

    assert recap["attempts"] == len(attempts)
    assert recap["strengthened"] == len(concepts)
    assert len(recap["concepts"]) == len(concepts)
    assert session.status == "completed"


def test_generated_grammar_cycle_wrong_answers_stay_item_specific(db_session):
    specs = [
        {
            "external_id": f"FR_B1_SI_WRONG_{uuid4().hex[:8]}",
            "name": "Si type 1: present condition, future result",
            "category": "Conditionals",
            "subskill": "si_type_1",
            "core_rule": "Use si plus a present-tense condition, then future simple or an imperative result.",
            "main_traps": "putting future after si; using conditional in the result",
            "anchor_examples": "Si tu viens, je préparerai le dîner. | S'il pleut, prends ton manteau.",
            "exercise_tags": ["si", "future_condition"],
        },
        {
            "external_id": f"FR_A2_REL_WRONG_{uuid4().hex[:8]}",
            "name": "Relative pronouns: qui, que, où",
            "category": "Pronouns",
            "subskill": "relative_clauses",
            "core_rule": "Use qui, que, or où according to the role inside the relative clause.",
            "main_traps": "using qui for objects; using que for places",
            "anchor_examples": "C'est le livre que j'ai lu. | Voici l'ami qui arrive. | La ville où j'habite est calme.",
            "exercise_tags": ["relative_pronoun", "qui", "que", "où"],
        },
        {
            "external_id": f"FR_A2_COND_WRONG_{uuid4().hex[:8]}",
            "name": "Conditional polite requests",
            "category": "Mood",
            "subskill": "conditional_mood",
            "core_rule": "Use conditional forms such as je voudrais, je pourrais, or ce serait to make polite requests.",
            "main_traps": "using the future instead of the conditional; making the request too direct",
            "anchor_examples": "Je voudrais une table. | Pourriez-vous m'aider ? | Ce serait possible demain.",
            "exercise_tags": ["conditional", "polite_request", "mood"],
        },
        {
            "external_id": f"FR_A2_AGR_WRONG_{uuid4().hex[:8]}",
            "name": "Adjective agreement",
            "category": "Agreement",
            "subskill": "adjective_agreement",
            "core_rule": "Make adjectives agree in gender and number with the noun they describe.",
            "main_traps": "forgetting feminine endings; forgetting plural endings",
            "anchor_examples": "La porte est ouverte. | Les fenêtres sont grandes. | Un petit sac est prêt.",
            "exercise_tags": ["agreement", "adjective", "gender"],
        },
        {
            "external_id": f"FR_A2_PREP_WRONG_{uuid4().hex[:8]}",
            "name": "Common place prepositions",
            "category": "Prepositions",
            "subskill": "place_prepositions",
            "core_rule": "Use common prepositions such as à, de, dans, sur, or chez to connect places and actions.",
            "main_traps": "using à where de is needed; omitting chez before a person's place",
            "anchor_examples": "Je vais à la gare. | Elle revient de Paris. | Nous dormons chez des amis.",
            "exercise_tags": ["preposition", "place", "à", "de"],
        },
    ]
    concepts: list[GrammarConcept] = []
    for index, spec in enumerate(specs, start=1):
        concept = GrammarConcept(
            language="fr",
            level="B1" if spec["external_id"].startswith("FR_B1") else "A2",
            difficulty_order=500 + index,
            is_foundation=False,
            active=True,
            **spec,
        )
        db_session.add(concept)
        concepts.append(concept)
    db_session.commit()
    for concept in concepts:
        db_session.refresh(concept)

    generator = AtelierExerciseGenerator(db_session, llm_service=_FailingLLMService())
    correction_service = AtelierCorrectionService(db_session)

    def assert_specific_errata(result: dict, expected_item_ids: set[str] | None) -> None:
        assert result["errata"], result
        for erratum in result["errata"]:
            assert erratum.get("display_label")
            assert erratum.get("why_wrong")
            assert erratum.get("repair_hint")
            assert "the learner" not in str(erratum.get("why_wrong") or "").lower()
            assert "the user" not in str(erratum.get("why_wrong") or "").lower()
            assert "the learner" not in str(erratum.get("repair_hint") or "").lower()
            assert "the user" not in str(erratum.get("repair_hint") or "").lower()
            if expected_item_ids is not None:
                assert erratum.get("item_id") in expected_item_ids

    for concept in concepts:
        exercise_set = generator.get_or_create(concept, reuse_shared_cache=False)
        payload = exercise_set.payload
        rule_panel = payload.get("rule_panel") or {}

        for mode in ("fill", "classify", "word_bank"):
            items = payload["recognize"][mode]["items"]
            answers = {}
            for item in items:
                if mode == "fill":
                    choices = [str(choice) for choice in item.get("choices") or []]
                    answers[item["id"]] = next(
                        (choice for choice in choices if choice != str(item.get("correct_answer"))),
                        "__wrong__",
                    )
                elif mode == "classify":
                    labels = [str(label) for label in item.get("labels") or []]
                    answers[item["id"]] = next(
                        (label for label in labels if label != str(item.get("correct_label"))),
                        "__wrong_label__",
                    )
                else:
                    tokens = [str(token) for token in item.get("answer_tokens") or []]
                    answers[item["id"]] = tokens[1:] + tokens[:1] if len(tokens) > 1 else ["__wrong__"]

            correction = correction_service._correct_deterministic(
                concept=concept,
                round_name="recognize",
                mode=mode,
                exercise_id=f"{concept.external_id}:{mode}:wrong",
                prompt_payload={"round": "recognize", "mode": mode, "rule_panel": rule_panel, **payload["recognize"][mode]},
                answer_payload={"answers": answers},
            )

            assert correction["verdict"] in {"incorrect", "partial"}
            assert_specific_errata(correction, {item["id"] for item in items})

        transform_items = payload["transform"]["items"]
        transform_correction = correction_service._correct_deterministic(
            concept=concept,
            round_name="transform",
            mode="rewrite",
            exercise_id=f"{concept.external_id}:transform:wrong",
            prompt_payload={"round": "transform", "mode": "rewrite", "rule_panel": rule_panel, **payload["transform"]},
            answer_payload={"answers": {item["id"]: "Je mange une pomme." for item in transform_items}},
        )

        assert transform_correction["verdict"] in {"incorrect", "partial"}
        assert_specific_errata(transform_correction, {item["id"] for item in transform_items})

        for round_name in ("sentence", "speak", "conversation"):
            item = payload["output_ladder"][round_name]["items"][0]
            output_correction = correction_service._correct_deterministic(
                concept=concept,
                round_name=round_name,
                mode=round_name,
                exercise_id=f"{concept.external_id}:{round_name}:wrong",
                prompt_payload={"round": round_name, "mode": round_name, "rule_panel": rule_panel, **payload["output_ladder"][round_name]},
                answer_payload={"text": "Bonjour."},
            )

            assert output_correction["verdict"] == "partial"
            assert_specific_errata(output_correction, {item["id"]})

        produce_correction = correction_service._correct_deterministic(
            concept=None,
            round_name="produce",
            mode="integrated_writing",
            exercise_id=f"{concept.external_id}:produce:wrong",
            prompt_payload={"round": "produce", "mode": "integrated_writing", "rule_panel": rule_panel, **payload["produce"]},
            answer_payload={"text": "Bonjour."},
        )

        assert produce_correction["missing_targets"]
        assert_specific_errata(produce_correction, None)


def test_report_exercise_records_generation_event(client: TestClient, db_session):
    token = _token(client)
    AtelierScheduler(db_session).ensure_catalog()
    concept = db_session.query(GrammarConcept).filter(GrammarConcept.external_id == "FR_A2_NEG_001").one()
    start = client.post(
        "/api/v1/atelier/sessions",
        json={"preferred_concept_id": concept.id},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert start.status_code == 201
    session_payload = start.json()
    exercise_set = session_payload["exercise_sets"][0]

    response = client.post(
        "/api/v1/atelier/exercises/report",
        json={
            "session_id": session_payload["session_id"],
            "concept_id": concept.id,
            "exercise_set_id": exercise_set["id"],
            "round": "recognize",
            "mode": "word_bank",
            "item_id": "neg-bank-1",
            "reason": "The chips look impossible to solve.",
        },
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 201
    event = db_session.get(AtelierGenerationEvent, UUID(response.json()["event_id"]))
    assert event is not None
    assert event.event_type == "user_report"
    assert event.concept_id == concept.id
    assert event.exercise_set_id == UUID(exercise_set["id"])
    assert event.payload["item_id"] == "neg-bank-1"
    assert event.passed is False


def test_select_atelier_vocabulary_uses_curated_starter_for_new_user(db_session):
    user = _user(db_session)
    # The words below are fr_to_de cards, so the learner is German-speaking. Left
    # at the model default (English), the learner's own pair is fr_to_en, and the
    # selector rightly prefers *any* word in the learner's pair over a starter in
    # another pair: a frequent non-starter fr_to_en/unscoped word that an earlier
    # test left in the shared database then outranked «venir», and this test
    # failed only in some orders.
    user.native_language = "de"
    db_session.commit()
    db_session.add_all(
        [
            VocabularyWord(
                language="fr",
                word="abaisser",
                normalized_word="abaisser",
                frequency_rank=1,
                german_translation="senken",
                direction="fr_to_de",
                is_anki_card=True,
            ),
            VocabularyWord(
                language="fr",
                word="venir",
                normalized_word="venir",
                frequency_rank=80,
                german_translation="kommen",
                direction="fr_to_de",
                is_anki_card=True,
            ),
        ]
    )
    db_session.commit()

    vocabulary = select_atelier_vocabulary(db_session, user=user, limit=1)

    # The suite shares one SQLite database for the whole run, so an earlier test may
    # have left a starter word that outranks «venir». What this test pins is the rule:
    # a curated starter word wins over the most frequent non-starter one.
    from app.services.atelier import _ATELIER_STARTER_VOCABULARY

    assert vocabulary[0]["word"] in _ATELIER_STARTER_VOCABULARY
    assert vocabulary[0]["word"] != "abaisser"
    assert vocabulary[0]["bucket"] == "starter"


def test_atelier_sentence_context_anchor_credits_used_vocabulary(client: TestClient, db_session, monkeypatch):
    # Vocabulary credit requires a completed assessment, not keyword presence.
    monkeypatch.setattr(AtelierCorrectionService, "_get_llm_service", lambda self: _FakeLLMService({
        "verdict": "accepted", "score_0_4": 4, "errata": [],
        "corrected_answer": "Je n'ai pas de dossier aujourd'hui.",
        "concept_hits": [], "missing_targets": [],
    }))
    token = _token(client)
    AtelierScheduler(db_session).ensure_catalog()
    _prime_core_exercise_sets(db_session)
    concept = db_session.query(GrammarConcept).filter(GrammarConcept.external_id == "FR_A2_NEG_001").one()
    word = VocabularyWord(
        language="fr",
        word="dossier",
        normalized_word="dossier",
        frequency_rank=400,
        german_translation="Akte",
        example_sentence="Le dossier reste sur la table.",
        example_translation="Die Akte bleibt auf dem Tisch.",
        direction="fr_to_de",
        deck_name="French 5000",
        is_anki_card=True,
    )
    db_session.add(word)
    db_session.commit()

    start = client.post(
        "/api/v1/atelier/sessions",
        json={"preferred_concept_id": concept.id, "preferred_vocabulary_ids": [word.id]},
        headers={"Authorization": f"Bearer {token}"},
    )
    session_id = start.json()["session_id"]

    response = client.post(
        f"/api/v1/atelier/sessions/{session_id}/attempts",
        json={
            "concept_id": concept.id,
            "round": "sentence",
            "mode": "sentence",
            "exercise_id": f"{concept.external_id}:sentence",
            "answer_payload": {"text": "Je n'ai pas de dossier aujourd'hui."},
        },
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    correction = response.json()["correction"]
    assert correction["vocabulary_credit"]["summary"]["produced_correct"] == 1
    user = db_session.get(User, UUID(str(decode_token(token)["sub"])))
    assert user is not None
    progress = (
        db_session.query(UserVocabularyProgress)
        .filter(
            UserVocabularyProgress.user_id == user.id,
            UserVocabularyProgress.word_id == word.id,
        )
        .one()
    )
    assert progress.times_used_correctly == 1


def test_atelier_blueprint_template_works_for_non_french_concept(db_session):
    concept = GrammarConcept(
        external_id="ES_A1_ART_001",
        language="es",
        name="Definite articles el/la/los/las",
        level="A1",
        category="Articles",
        subskill="definite_articles",
        core_rule="Use el, la, los, or las according to noun gender and number.",
        main_traps="using el with feminine nouns; forgetting plural agreement",
        anchor_examples="el libro | la mesa | los amigos",
        exercise_tags=["articles", "gender", "number"],
        is_foundation=True,
        active=True,
    )
    db_session.add(concept)
    db_session.commit()
    db_session.refresh(concept)

    asset_service = AtelierAssetService(db_session)
    asset_service.ensure_language_pack("es")
    blueprint = asset_service.ensure_concept_blueprint(concept)

    assert blueprint.language == "es"
    assert blueprint.payload["concept_external_id"] == "ES_A1_ART_001"
    assert blueprint.payload["visual_motif"]["style"] == "atelier_bauhaus_v1"
    assert blueprint.payload["exercise_recipe"]["output_ladder"]["conversation_turn"]["subitems"] == 1


def test_rule_hint_output_ladder_counts_non_tense_concept_from_metadata(db_session):
    concept = GrammarConcept(
        external_id=f"FR_B1_REL_{uuid4().hex[:8]}",
        language="fr",
        name="Relative pronouns: qui, que, dont",
        level="B1",
        category="Pronouns",
        subskill="relative_clauses",
        core_rule="Use qui, que, ou, or dont according to the role inside the relative clause.",
        main_traps="using que where dont is needed after a de-complement",
        anchor_examples="Le dossier dont je parle reste ici.",
        exercise_tags=["relative_pronoun", "dont", "de_complement"],
        active=True,
    )
    db_session.add(concept)
    db_session.commit()
    item = _output_item(
        "relative-output",
        "short_sentence",
        concept,
        "Mention a file without repeating le dossier.",
        "Le dossier dont je parle reste ici.",
    )

    correction = AtelierCorrectionService(db_session)._correct_deterministic(
        concept=concept,
        round_name="sentence",
        mode="short_sentence",
        exercise_id="relative-output",
        prompt_payload={"items": [item]},
        answer_payload={"text": "Le dossier dont je parle reste sur la table."},
    )

    assert correction["verdict"] == "accepted"
    assert correction["missing_targets"] == []
    assert correction["concept_hits"][0]["detected_count"] >= 1


def test_word_bank_accepts_natural_comma_spacing(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    payload = _test_generated_payload(db_session, concept)
    items = payload["recognize"]["word_bank"]["items"]

    correction = AtelierCorrectionService(db_session).correct(
        concept=concept,
        round_name="recognize",
        mode="word_bank",
        exercise_id="FR_B1_COND_001:word_bank",
        prompt_payload={"items": items},
        answer_payload={
            "answers": {
                "si-bank-1": "Si elle appelle, je repondrai",
                "si-bank-2": "Si tu as faim, mange",
                "si-bank-3": "Si nous partons maintenant, nous arriverons tot",
            }
        },
    )

    assert correction["verdict"] == "correct"
    assert correction["errata"] == []


def test_generated_session_copy_keeps_french_accents(db_session):
    negation = _concept(db_session, "FR_A2_NEG_001")
    tense = _concept(db_session, "FR_B1_TENSE_001")
    si_type = _concept(db_session, "FR_B1_COND_001")

    neg_payload = _test_generated_payload(db_session, negation)
    tense_payload = _test_generated_payload(db_session, tense)
    si_payload = _test_generated_payload(db_session, si_type)

    assert "café" in neg_payload["transform"]["items"][0]["source"]
    assert "idée" in neg_payload["transform"]["items"][2]["source"]
    assert neg_payload["recognize"]["classify"]["items"][1]["labels"] == ["article changes", "être exception"]
    assert "dîner" in si_payload["transform"]["items"][0]["expected_answer"]
    assert "métro" in si_payload["output_ladder"]["speak"]["items"][0]["example_answer"]
    assert "passé composé" in tense_payload["transform"]["items"][0]["instruction"]
    assert "passée" in tense_payload["output_ladder"]["sentence"]["items"][0]["example_answer"]


def test_word_bank_reports_specific_si_type_errors(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    payload = _test_generated_payload(db_session, concept)
    items = payload["recognize"]["word_bank"]["items"]

    correction = AtelierCorrectionService(db_session).correct(
        concept=concept,
        round_name="recognize",
        mode="word_bank",
        exercise_id="FR_B1_COND_001:word_bank",
        prompt_payload={"items": items},
        answer_payload={
            "answers": {
                "si-bank-1": "Si elle appelle, je repondrai",
                "si-bank-2": "Si tu as faim, mange",
                "si-bank-3": "Si nous partons maintenat, nous arrivons tot",
            }
        },
    )

    assert correction["verdict"] == "partial"
    assert len(correction["errata"]) == 2
    assert {erratum["display_label"] for erratum in correction["errata"]} == {"Future result", "Spelling slip"}
    assert {erratum["item_id"] for erratum in correction["errata"]} == {"si-bank-3"}
    assert any("arrivons" in erratum["why_wrong"] for erratum in correction["errata"])
    assert any("maintenat" in erratum["why_wrong"] for erratum in correction["errata"])


def test_word_bank_explains_conditional_instead_of_future(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    payload = _test_generated_payload(db_session, concept)
    items = payload["recognize"]["word_bank"]["items"]

    correction = AtelierCorrectionService(db_session).correct(
        concept=concept,
        round_name="recognize",
        mode="word_bank",
        exercise_id="FR_B1_COND_001:word_bank",
        prompt_payload={"items": [items[0]]},
        answer_payload={"answers": {"si-bank-1": "Si elle appelle, je repondrais"}},
    )

    erratum = correction["errata"][0]
    assert erratum["display_label"] == "Conditional vs future"
    assert "conditional" in erratum["why_wrong"]
    assert "répondrai" in erratum["repair_hint"]


def test_word_bank_splits_same_row_future_and_spelling_for_generic_si_sentence(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    item = _bank("si-bank-generic", "Build the sentence.", ["Si", "tu", "viens", "demain", ",", "nous", "partirons", "tôt"])

    correction = AtelierCorrectionService(db_session).correct(
        concept=concept,
        round_name="recognize",
        mode="word_bank",
        exercise_id="FR_B1_COND_001:word_bank",
        prompt_payload={"items": [item]},
        answer_payload={"answers": {"si-bank-generic": "Si tu viens demaim, nous partons tot"}},
    )

    assert correction["verdict"] == "incorrect"
    assert len(correction["errata"]) == 2
    assert {erratum["display_label"] for erratum in correction["errata"]} == {"Future result", "Spelling slip"}
    assert {erratum["item_id"] for erratum in correction["errata"]} == {"si-bank-generic"}
    assert any("partons" in erratum["why_wrong"] and "partirons" in erratum["why_wrong"] for erratum in correction["errata"])
    assert any("demaim" in erratum["why_wrong"] and "demain" in erratum["why_wrong"] for erratum in correction["errata"])


def test_word_bank_explains_future_inside_si_clause(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    payload = _test_generated_payload(db_session, concept)
    items = payload["recognize"]["word_bank"]["items"]

    correction = AtelierCorrectionService(db_session).correct(
        concept=concept,
        round_name="recognize",
        mode="word_bank",
        exercise_id="FR_B1_COND_001:word_bank",
        prompt_payload={"items": [items[2]]},
        answer_payload={"answers": {"si-bank-3": "si nous arriverons maintenant, nous partons tot"}},
    )

    erratum = correction["errata"][0]
    assert erratum["display_label"] == "Future placed after si"
    assert "future `arriverons` inside the si-clause" in erratum["why_wrong"]
    assert "Si nous partons maintenant, nous arriverons tôt" in erratum["repair_hint"]


def test_fill_mode_reports_specific_si_type_feedback(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    payload = _test_generated_payload(db_session, concept)
    items = payload["recognize"]["fill"]["items"]

    correction = AtelierCorrectionService(db_session).correct(
        concept=concept,
        round_name="recognize",
        mode="fill",
        exercise_id="FR_B1_COND_001:fill",
        prompt_payload={"items": items},
        answer_payload={
            "answers": {
                "si-fill-1": "appelle",
                "si-fill-2": "prends",
                "si-fill-3": "irons",
            }
        },
    )

    assert correction["verdict"] == "partial"
    assert len(correction["errata"]) == 1
    erratum = correction["errata"][0]
    assert erratum["display_label"] == "Target form needed"
    assert "future simple" in erratum["why_wrong"]
    assert "the learner" not in erratum["why_wrong"].lower()


def test_classify_mode_reports_specific_feedback(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    payload = _test_generated_payload(db_session, concept)
    items = payload["recognize"]["classify"]["items"]

    correction = AtelierCorrectionService(db_session).correct(
        concept=concept,
        round_name="recognize",
        mode="classify",
        exercise_id="FR_B1_COND_001:classify",
        prompt_payload={"items": items},
        answer_payload={
            "answers": {
                "si-classify-1": "present",
                "si-classify-2": "future",
                "si-classify-3": "future",
            }
        },
    )

    assert correction["verdict"] == "partial"
    assert len(correction["errata"]) == 1
    erratum = correction["errata"][0]
    assert erratum["display_label"] == "Form classification"
    assert "imperative command" in erratum["why_wrong"]
    assert "the learner" not in erratum["why_wrong"].lower()


def test_classify_ai_correction_rehydrates_item_ids_for_repeated_wrong_label(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    payload = _test_generated_payload(db_session, concept)
    items = payload["recognize"]["classify"]["items"]
    fake_llm = _FakeLLMService(
        {
            "verdict": "partial",
            "score_0_4": 1.33,
            "corrected_answer": "",
            "corrected_answers": [
                {"item_id": "si-classify-1", "corrected_answer": "present"},
                {"item_id": "si-classify-2", "corrected_answer": "imperative"},
                {"item_id": "si-classify-3", "corrected_answer": "future"},
            ],
            "concept_hits": [
                {
                    "external_id": "FR_B1_COND_001",
                    "label": concept.name,
                    "detected_count": 1,
                    "target_count": 3,
                }
            ],
            "missing_targets": [],
            "errata": [
                {
                    "item_id": "",
                    "display_label": "Form classification",
                    "learner_text": "present",
                    "corrected_target": "imperative",
                    "why_wrong": "You classified `prends` as `present`, but here it is an imperative command.",
                    "repair_hint": "You should name the verb form before reading the whole sentence frame.",
                    "severity": 2,
                    "recurring": True,
                    "task_error_type": "si_present_result_form",
                    "external_id": "FR_B1_COND_001",
                },
                {
                    "item_id": "",
                    "display_label": "Form classification",
                    "learner_text": "present",
                    "corrected_target": "future",
                    "why_wrong": "You classified `appellerai` as `present`, but `-rai` marks future simple.",
                    "repair_hint": "You should name the verb form before reading the whole sentence frame.",
                    "severity": 2,
                    "recurring": True,
                    "task_error_type": "si_present_result_form",
                    "external_id": "FR_B1_COND_001",
                },
            ],
        }
    )

    # The recognize LLM path now only runs on the background relecture.
    correction = AtelierCorrectionService(db_session, llm_service=fake_llm).correct(
        concept=concept,
        round_name="recognize",
        mode="classify",
        exercise_id="FR_B1_COND_001:classify",
        prompt_payload={"items": items},
        answer_payload={
            "answers": {
                "si-classify-1": "present",
                "si-classify-2": "present",
                "si-classify-3": "present",
            }
        },
        force_llm=True,
    )

    assert correction["correction_debug"]["fallback_used"] is False
    assert {
        erratum["corrected_target"]: erratum["item_id"]
        for erratum in correction["errata"]
    } == {
        "imperative": "si-classify-2",
        "future": "si-classify-3",
    }


def test_classify_mode_grades_against_correct_label_not_explanatory_answer(db_session):
    concept = _concept(db_session, "FR_B1_TENSE_001")
    item = _classify(
        "tense-classify-live",
        "a sonné",
        ["background", "bounded event"],
        "bounded event",
    )
    item["correct_answer"] = "passé composé completed event"

    correction = AtelierCorrectionService(db_session).correct(
        concept=concept,
        round_name="recognize",
        mode="classify",
        exercise_id="FR_B1_TENSE_001:classify",
        prompt_payload={"items": [item]},
        answer_payload={"answers": {"tense-classify-live": "bounded event"}},
    )

    assert correction["verdict"] == "correct"
    assert correction["errata"] == []


def test_generator_uses_strict_structured_output_when_llm_available(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    _clear_exercise_sets(db_session, concept)
    payload = json.loads(json.dumps(_raw_llm_payload(concept)))
    fake_llm = _FakeLLMService(payload)

    exercise_set = AtelierExerciseGenerator(db_session, llm_service=fake_llm).get_or_create(concept)

    assert exercise_set.source == "llm"
    assert exercise_set.model == settings.ATELIER_EXERCISE_LLM_MODEL
    assert fake_llm.calls[0]["response_format"]["type"] == "json_schema"
    assert fake_llm.calls[0]["response_format"]["json_schema"]["strict"] is True
    assert len(exercise_set.payload["recognize"]["word_bank"]["items"]) == 3


def test_transform_correction_uses_structured_llm_output(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    payload = _test_generated_payload(db_session, concept)
    fake_llm = _FakeLLMService(
        {
            "verdict": "incorrect",
            "score_0_4": 1,
            "corrected_answer": "",
            "corrected_answers": [
                {"item_id": "si-transform-1", "corrected_answer": "S'il arrive, on commencera le diner."}
            ],
            "concept_hits": [
                {
                    "external_id": "FR_B1_COND_001",
                    "label": concept.name,
                    "detected_count": 0,
                    "target_count": 1,
                }
            ],
            "missing_targets": [],
            "errata": [
                {
                    "display_label": "Si clause frame",
                    "learner_text": "Quand il arrivera, on commencera le diner.",
                    "corrected_target": "S'il arrive, on commencera le diner.",
                    "why_wrong": "The learner changed the requested si frame into quand.",
                    "repair_hint": "The learner should keep si, use present in the condition, and put future in the result.",
                    "severity": 3,
                    "recurring": True,
                    "task_error_type": "si_present_result_form",
                    "external_id": "FR_B1_COND_001",
                }
            ],
        }
    )

    result = AtelierCorrectionService(db_session, llm_service=fake_llm).correct(
        concept=concept,
        round_name="transform",
        mode="rewrite",
        exercise_id="si-transform",
        prompt_payload=payload["transform"],
        answer_payload={"answers": {"si-transform-1": "Quand il arrivera, on commencera le diner."}},
        # WP-S1: the model reads a rewrite only in the background relecture.
        force_llm=True,
    )

    assert result["corrected_answer"]["si-transform-1"].startswith("S'il arrive")
    assert result["errata"][0]["item_id"] == "si-transform-1"
    assert result["errata"][0]["concept_id"] == concept.id
    assert "si frame" in result["errata"][0]["why_wrong"]
    assert "the learner" not in result["errata"][0]["why_wrong"].lower()
    assert result["errata"][0]["why_wrong"].startswith("You")
    assert result["errata"][0]["repair_hint"].startswith("You")
    assert result["correction_debug"]["model"] == "gpt-4o"
    assert result["correction_debug"]["prompt_version"].startswith("atelier-correction")
    assert fake_llm.calls[0]["method"] == "generate_error_detection"
    assert fake_llm.calls[0]["response_format"]["json_schema"]["strict"] is True
    assert fake_llm.calls[0]["request_timeout"] == settings.ATELIER_CORRECTION_LLM_TIMEOUT_SECONDS
    assert fake_llm.calls[0]["model"] == settings.ATELIER_CORRECTION_LLM_MODEL
    assert fake_llm.calls[0]["max_tokens"] == settings.ATELIER_CORRECTION_LLM_MAX_TOKENS
    assert fake_llm.calls[0]["disable_retries"] is True
    compact_payload = json.loads(fake_llm.calls[0]["messages"][0]["content"])
    assert "task" in compact_payload
    assert "answer" in compact_payload
    assert "prompt_payload" not in compact_payload
    assert "answer_payload" not in compact_payload
    assert "context_anchor" not in fake_llm.calls[0]["messages"][0]["content"]


def test_si_rewrite_stays_in_si_frame_and_not_quand(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    payload = _test_generated_payload(db_session, concept)

    result = AtelierCorrectionService(db_session).correct(
        concept=concept,
        round_name="transform",
        mode="rewrite",
        exercise_id="si-transform",
        prompt_payload=payload["transform"],
        answer_payload={"answers": {"si-transform-1": "Quand il arrivera, on commencera le diner."}},
    )

    assert result["verdict"] != "correct"
    assert result["corrected_answer"]["si-transform-1"].startswith("S'il arrive")
    assert "si" in result["errata"][0]["repair_hint"].lower()


def test_negation_correction_names_article_change(db_session):
    concept = _concept(db_session, "FR_A2_NEG_001")
    payload = _test_generated_payload(db_session, concept)

    result = AtelierCorrectionService(db_session).correct(
        concept=concept,
        round_name="transform",
        mode="rewrite",
        exercise_id="neg-transform",
        prompt_payload=payload["transform"],
        answer_payload={"answers": {"neg-transform-1": "Je ne bois pas du cafe et je ne mange pas une pomme."}},
    )

    erratum = result["errata"][0]
    assert "quantity" in erratum["why_wrong"].lower()
    assert "pas" in erratum["repair_hint"]


def test_produce_saves_submission_without_certifying_missing_targets(db_session, monkeypatch):
    # No relecture can run (no provider): the paragraph is saved unchecked.
    monkeypatch.setattr(AtelierCorrectionService, "_can_schedule_ai_review", lambda self: False)
    user = _user(db_session)
    concepts = [_concept(db_session, "FR_B1_COND_001"), _concept(db_session, "FR_B1_TENSE_001"), _concept(db_session, "FR_A2_NEG_001")]
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id for concept in concepts])
    db_session.add(session)
    db_session.commit()

    result = AtelierCorrectionService(db_session).correct(
        concept=None,
        round_name="produce",
        mode="integrated_writing",
        exercise_id="integrated-writing",
        prompt_payload={},
        answer_payload={"text": "Je vais regarder la course a Barcelone avec des amis."},
        session=session,
    )

    assert result["verdict"] == "needs_review"
    assert result["assessment_status"] == "unavailable"
    assert result["concept_hits"] == []
    assert result["corrected_answer"] == ""


def test_rule_hint_produce_counts_si_frame_before_flagging_conditional_result(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")

    result = AtelierCorrectionService(db_session)._correct_deterministic(
        concept=concept,
        round_name="produce",
        mode="integrated_writing",
        exercise_id="integrated-writing",
        prompt_payload={},
        answer_payload={"text": "Si je finis mon travail, je pourrais finir tot."},
    )

    assert result["verdict"] == "accepted"
    assert result["concept_hits"][0]["detected_count"] == 1
    assert result["missing_targets"][0]["detected_count"] == 1
    assert result["errata"][0]["task_error_type"] == "future_result"
    assert "pourrais" in result["errata"][0]["why_wrong"]
    assert "pourrai" in result["errata"][0]["corrected_target"]
    assert "only detected 0" not in json.dumps(result, ensure_ascii=False)


def test_rule_hint_output_ladder_short_sentence_scores_active_use(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    payload = _test_generated_payload(db_session, concept)
    prompt_payload = {"round": "sentence", "mode": "sentence", **payload["output_ladder"]["sentence"]}

    result = AtelierCorrectionService(db_session)._correct_deterministic(
        concept=concept,
        round_name="sentence",
        mode="sentence",
        exercise_id="FR_B1_COND_001:sentence",
        prompt_payload=prompt_payload,
        answer_payload={"text": "Si je finis tot, je t'appellerai."},
    )

    assert result["verdict"] == "accepted"
    assert result["score_0_4"] >= 3
    assert result["concept_hits"][0]["detected_count"] == 1
    assert result["errata"] == []


def test_rule_hint_output_ladder_si_sentence_flags_submitted_conditional_result(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    payload = _test_generated_payload(db_session, concept)
    prompt_payload = {"round": "sentence", "mode": "sentence", **payload["output_ladder"]["sentence"]}
    example = prompt_payload["items"][0]["example_answer"]

    result = AtelierCorrectionService(db_session)._correct_deterministic(
        concept=concept,
        round_name="sentence",
        mode="sentence",
        exercise_id="FR_B1_COND_001:sentence",
        prompt_payload=prompt_payload,
        answer_payload={"text": "Si je finis mon travail, je pourrais finir tot."},
    )

    assert result["verdict"] == "partial"
    assert result["concept_hits"][0]["detected_count"] == 1
    assert result["missing_targets"] == []
    assert len(result["errata"]) == 1
    erratum = result["errata"][0]
    assert erratum["task_error_type"] == "future_result"
    assert erratum["learner_text"] == "Si je finis mon travail, je pourrais finir tot."
    assert "pourrais" in erratum["why_wrong"]
    assert "pourrai" in erratum["why_wrong"]
    assert "Si je finis mon travail" in erratum["corrected_target"]
    assert "pourrai finir" in erratum["corrected_target"]
    assert erratum["corrected_target"] != example
    assert "t'appellerai" not in erratum["corrected_target"]


def test_rule_hint_output_ladder_all_freeform_rounds_flag_submitted_conditional_result(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    payload = _test_generated_payload(db_session, concept)

    for round_name in ("sentence", "speak", "conversation"):
        prompt_payload = {"round": round_name, "mode": round_name, **payload["output_ladder"][round_name]}
        example = prompt_payload["items"][0]["example_answer"]

        result = AtelierCorrectionService(db_session)._correct_deterministic(
            concept=concept,
            round_name=round_name,
            mode=round_name,
            exercise_id=f"FR_B1_COND_001:{round_name}",
            prompt_payload=prompt_payload,
            answer_payload={"text": "Si je finis mon travail, je pourrais finir tot."},
        )

        assert result["verdict"] == "partial"
        assert result["concept_hits"][0]["detected_count"] == 1
        assert result["missing_targets"] == []
        assert result["errata"][0]["task_error_type"] == "future_result"
        assert "pourrais" in result["errata"][0]["why_wrong"]
        assert "pourrai" in result["errata"][0]["corrected_target"]
        assert result["errata"][0]["corrected_target"] != example


def test_rule_hint_output_ladder_missing_target_is_not_recurring_erratum(db_session):
    concept = _concept(db_session, "FR_B1_COND_001")
    payload = _test_generated_payload(db_session, concept)
    prompt_payload = {"round": "conversation", "mode": "conversation", **payload["output_ladder"]["conversation"]}

    result = AtelierCorrectionService(db_session)._correct_deterministic(
        concept=concept,
        round_name="conversation",
        mode="conversation",
        exercise_id="FR_B1_COND_001:conversation",
        prompt_payload=prompt_payload,
        answer_payload={"text": "On attend au cafe."},
    )

    assert result["verdict"] == "partial"
    assert result["missing_targets"][0]["missing_count"] == 1
    assert result["errata"][0]["task_error_type"] == "task_compliance"
    assert result["errata"][0]["recurring"] is False


def test_sentence_submit_is_local_and_the_relecture_lands_async(db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_B1_COND_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id])
    db_session.add(session)
    db_session.commit()
    _attach_primed_exercise_set(db_session, session, concept)
    fake_llm = _FakeLLMService({"verdict": "accepted", "score_0_4": 4, "errata": []})
    service = AtelierCorrectionService(db_session, llm_service=fake_llm)

    attempt = service.submit_attempt(
        session=session,
        user=user,
        concept=concept,
        round_name="sentence",
        mode="sentence",
        exercise_id="FR_B1_COND_001:sentence",
        answer_payload={"text": "Si je finis tôt, je t'appellerai."},
    )

    # WP-S1: the submit returns a provisional local verdict; the model is not
    # called on the request path.
    assert fake_llm.calls == []
    assert attempt.correction_payload["assessment_status"] == "provisional"
    assert attempt.correction_payload["local_check"]["detector"] in {"hit", "miss"}
    assert attempt.correction_payload["ai_review"]["status"] == "pending"
    assert attempt.correction_payload["ai_review"]["auto_started"] is True
    assert attempt.correction_payload["evidence_hold"] is True
    assert service.should_auto_start_ai_review(attempt) is True

    landed = service.run_ai_review_for_attempt(attempt.id)

    assert fake_llm.calls[0]["method"] == "generate_error_detection"
    llm_payload = json.loads(fake_llm.calls[0]["messages"][0]["content"])
    assert llm_payload["task"]["items"][0]["example_answer_note"].startswith("example only")
    assert "Do not use it as corrected_target" in " ".join(llm_payload["instructions"])
    assert landed.correction_payload["correction_debug"]["fallback_used"] is False
    assert landed.correction_payload["assessment_status"] == "checked"
    assert landed.correction_payload["ai_review"]["status"] == "complete"
    assert "evidence_hold" not in landed.correction_payload
    assert landed.correction_payload["second_check"]["status"] == "complete"
    assert service.should_auto_start_ai_review(landed) is False


def test_transform_submit_is_keyed_and_the_relecture_only_explains(db_session, monkeypatch):
    # P6: FR_B1_COND_001 (si + présent) has bank templates now; this test grades the
    # LLM-written set it primes, so the bank stays out of it.
    monkeypatch.setattr(settings, "ATELIER_ITEM_BANK_ENABLED", False)
    user = _user(db_session)
    concept = _concept(db_session, "FR_B1_COND_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id])
    db_session.add(session)
    db_session.commit()
    _prime_llm_exercise_set(db_session, concept)
    fake_llm = _FakeLLMService(
        {
            "verdict": "incorrect",
            "score_0_4": 1,
            "errata": [
                {
                    "display_label": "Si clause frame",
                    "learner_text": "Quand il arrivera",
                    "corrected_target": "S'il arrive",
                    "why_wrong": "You changed the si frame into quand.",
                    "repair_hint": "You keep si with the present.",
                    "severity": 3,
                    "recurring": True,
                    "task_error_type": "si_present_result_form",
                }
            ],
        }
    )
    service = AtelierCorrectionService(db_session, llm_service=fake_llm)

    attempt = service.submit_attempt(
        session=session,
        user=user,
        concept=concept,
        round_name="transform",
        mode="rewrite",
        exercise_id="FR_B1_COND_001:transform",
        answer_payload={"answers": {"si-transform-1": "Quand il arrivera, on commencera le dîner."}},
    )

    # The key grades the rewrite at once and names the difference; its
    # evidence never waits (only free production's verdict can still change).
    assert fake_llm.calls == []
    assert attempt.verdict == "incorrect"
    assert attempt.correction_payload["correction_debug"]["fallback_used"] is True
    assert attempt.correction_payload["errata"][0]["diff"]
    assert attempt.correction_payload["ai_review"]["status"] == "pending"
    assert "evidence_hold" not in attempt.correction_payload

    landed = service.run_ai_review_for_attempt(attempt.id)

    assert fake_llm.calls[0]["method"] == "generate_error_detection"
    assert landed.verdict == "incorrect"
    assert landed.correction_payload["errata"][0]["why_wrong"] == "You changed the si frame into quand."
    assert landed.correction_payload["corrected_answer"] == attempt.correction_payload["corrected_answer"]
    assert landed.correction_payload["second_check"]["verdict_changed"] is False


def test_recognize_submit_is_instant_and_queues_background_relecture_when_wrong(db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_B1_COND_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id])
    db_session.add(session)
    db_session.commit()
    _prime_llm_exercise_set(db_session, concept)
    fake_llm = _FakeLLMService({"verdict": "correct", "score_0_4": 4, "errata": []})

    attempt = AtelierCorrectionService(db_session, llm_service=fake_llm).submit_attempt(
        session=session,
        user=user,
        concept=concept,
        round_name="recognize",
        mode="fill",
        exercise_id="FR_B1_COND_001:fill",
        answer_payload={"answers": {"si-fill-1": "appelle"}},
    )

    # The live submit never blocks on the model: the deterministic key already
    # grades recognize items, and the slow prose upgrade is queued instead.
    assert fake_llm.calls == []
    assert attempt.correction_payload["correction_debug"]["fallback_used"] is True
    assert attempt.correction_payload["verdict"] == "incorrect"
    assert attempt.correction_payload["ai_review"]["status"] == "pending"
    assert attempt.correction_payload["ai_review"]["auto_started"] is True
    assert AtelierCorrectionService(db_session, llm_service=fake_llm).should_auto_start_ai_review(attempt) is True


def test_recognize_submit_with_correct_answer_never_involves_the_model(db_session, monkeypatch):
    # P6: FR_B1_COND_001 (si + présent) has bank templates now; this test grades the
    # LLM-written set it primes, so the bank stays out of it.
    monkeypatch.setattr(settings, "ATELIER_ITEM_BANK_ENABLED", False)
    user = _user(db_session)
    concept = _concept(db_session, "FR_B1_COND_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id])
    db_session.add(session)
    db_session.commit()
    _prime_llm_exercise_set(db_session, concept)
    fake_llm = _FakeLLMService({"verdict": "correct", "score_0_4": 4, "errata": []})

    attempt = AtelierCorrectionService(db_session, llm_service=fake_llm).submit_attempt(
        session=session,
        user=user,
        concept=concept,
        round_name="recognize",
        mode="fill",
        exercise_id="FR_B1_COND_001:fill",
        answer_payload={"answers": {"si-fill-1": "appellerai", "si-fill-2": "prends", "si-fill-3": "irons"}},
    )

    assert fake_llm.calls == []
    assert attempt.correction_payload["verdict"] == "correct"
    assert attempt.correction_payload["ai_review"]["status"] == "not_applicable"
    assert AtelierCorrectionService(db_session, llm_service=fake_llm).should_auto_start_ai_review(attempt) is False


def test_manual_ai_review_is_idempotent_for_not_applicable_pending_and_complete(db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_B1_COND_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id])
    db_session.add(session)
    db_session.commit()
    _attach_primed_exercise_set(db_session, session, concept)
    seed_service = AtelierCorrectionService(db_session)
    attempt = seed_service.submit_attempt(
        session=session,
        user=user,
        concept=concept,
        round_name="transform",
        mode="rewrite",
        exercise_id="FR_B1_COND_001:transform",
        answer_payload={"answers": {"si-transform-1": "S'il arrive, on commencera le dîner."}},
    )
    assert attempt.correction_payload["ai_review"]["status"] == "not_applicable"
    service = AtelierCorrectionService(db_session, llm_service=_FakeLLMService({"verdict": "correct", "score_0_4": 4, "errata": []}))

    attempt, should_enqueue = service.mark_ai_review_pending(attempt, auto_started=False)
    assert should_enqueue is False
    assert attempt.correction_payload["ai_review"]["status"] == "not_applicable"

    legacy_payload = dict(attempt.correction_payload)
    legacy_payload["ai_review"] = {"status": "available", "auto_started": False}
    attempt.correction_payload = legacy_payload
    db_session.add(attempt)
    db_session.commit()
    db_session.refresh(attempt)

    attempt, should_enqueue = service.mark_ai_review_pending(attempt, auto_started=False)
    assert should_enqueue is True
    assert attempt.correction_payload["ai_review"]["status"] == "pending"

    attempt, should_enqueue = service.mark_ai_review_pending(attempt, auto_started=False)
    assert should_enqueue is False
    complete_payload = dict(attempt.correction_payload)
    complete_payload["ai_review"] = {**complete_payload["ai_review"], "status": "complete"}
    attempt.correction_payload = complete_payload
    db_session.add(attempt)
    db_session.commit()
    db_session.refresh(attempt)

    attempt, should_enqueue = service.mark_ai_review_pending(attempt, auto_started=False)
    assert should_enqueue is False
    assert attempt.correction_payload["ai_review"]["status"] == "complete"


def test_background_ai_review_success_updates_attempt_correction(db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_B1_COND_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id])
    db_session.add(session)
    db_session.commit()
    _prime_llm_exercise_set(db_session, concept)
    service = AtelierCorrectionService(db_session, llm_service=_FakeLLMService({"verdict": "correct", "score_0_4": 4, "errata": []}))
    attempt = service.submit_attempt(
        session=session,
        user=user,
        concept=concept,
        round_name="sentence",
        mode="sentence",
        exercise_id="FR_B1_COND_001:sentence",
        answer_payload={"text": "Si je finis tôt, je t'appellerai."},
    )

    updated = service.run_ai_review_for_attempt(attempt.id)

    assert updated is not None
    assert updated.correction_payload["ai_review"]["status"] == "complete"
    assert updated.correction_payload["correction_debug"]["fallback_used"] is False
    assert updated.score_0_4 == 4
    assert service.llm_service.calls[0]["method"] == "generate_error_detection"


def test_sentence_submit_ingests_lexical_gap_into_vocabulary(db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_B1_COND_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id])
    db_session.add(session)
    db_session.commit()
    _prime_llm_exercise_set(db_session, concept)
    # The learner fell back to German "geschlossen"; the model returns it as a
    # lexical gap and (wrongly) marks the line flawless.
    fake_llm = _FakeLLMService(
        {
            "verdict": "accepted",
            "score_0_4": 4,
            "corrected_answer": "Non, malheureusement la terrasse est fermée.",
            "errata": [],
            "lexical_gaps": [
                {
                    "learner_fragment": "geschlossen",
                    "source_language": "de",
                    "french": "fermée",
                    "gloss": "closed",
                }
            ],
        }
    )
    service = AtelierCorrectionService(db_session, llm_service=fake_llm)
    attempt = service.submit_attempt(
        session=session,
        user=user,
        concept=concept,
        round_name="sentence",
        mode="sentence",
        exercise_id="FR_B1_COND_001:sentence",
        answer_payload={"text": "Non, malheureusment la terrasse est (geschlossen)"},
    )
    assert fake_llm.calls == []
    # WP-S1: the gap is found by the relecture, which ingests it when it lands.
    attempt = service.run_ai_review_for_attempt(attempt.id)
    correction = attempt.correction_payload

    # A foreign fallback word can never read as flawless.
    assert attempt.verdict == "partial"
    assert attempt.score_0_4 <= 2.5
    # The gap surfaces as a galley erratum (geschlossen -> fermée).
    gap_errata = [e for e in correction["errata"] if e.get("task_error_type") == "lexical_gap"]
    assert gap_errata and gap_errata[0]["corrected_target"] == "fermée"
    # The French word is added to the notebook.
    added = correction["vocabulary_gaps"]["added"]
    assert added and added[0]["french"] == "fermée"

    word = (
        db_session.query(VocabularyWord)
        .filter(VocabularyWord.language == "fr", VocabularyWord.normalized_word == "fermee")
        .first()
    )
    assert word is not None
    assert word.german_translation == "closed"
    progress = (
        db_session.query(UserVocabularyProgress)
        .filter_by(user_id=user.id, word_id=word.id)
        .first()
    )
    assert progress is not None
    assert progress.next_review_date is not None


def test_lexical_gap_normalizer_drops_french_typos_keeps_real_fallbacks():
    gaps = AtelierCorrectionService._normalize_lexical_gaps(
        [
            {"learner_fragment": "geschlossen", "source_language": "de", "french": "fermée", "gloss": "closed"},
            {"learner_fragment": "Jai", "source_language": "de", "french": "J'ai", "gloss": ""},
            {"learner_fragment": "cafe", "source_language": "en", "french": "café", "gloss": ""},
            {"learner_fragment": "the store", "source_language": "en", "french": "le magasin", "gloss": "the store"},
        ]
    )
    kept = {gap["french"] for gap in gaps}
    # Genuine cross-language fallbacks survive; French typos (apostrophe/accent) do not.
    assert kept == {"fermée", "le magasin"}


def test_fully_french_sentence_submits_without_lexical_gaps(db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_B1_COND_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id])
    db_session.add(session)
    db_session.commit()
    _prime_llm_exercise_set(db_session, concept)
    fake_llm = _FakeLLMService(
        {
            "verdict": "accepted",
            "score_0_4": 4,
            "corrected_answer": "Non, la terrasse est fermée ce matin.",
            "errata": [],
            "lexical_gaps": [],
        }
    )
    service = AtelierCorrectionService(db_session, llm_service=fake_llm)
    attempt = service.submit_attempt(
        session=session,
        user=user,
        concept=concept,
        round_name="sentence",
        mode="sentence",
        exercise_id="FR_B1_COND_001:sentence",
        answer_payload={"text": "Non, la terrasse est fermée ce matin."},
    )
    attempt = service.run_ai_review_for_attempt(attempt.id)
    correction = attempt.correction_payload
    assert attempt.verdict == "accepted"
    assert correction.get("lexical_gaps") == []
    assert "vocabulary_gaps" not in correction
    assert db_session.query(UserVocabularyProgress).filter_by(user_id=user.id).count() == 0


def test_background_ai_review_failure_preserves_deterministic_correction(db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_B1_COND_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id])
    db_session.add(session)
    db_session.commit()
    _prime_llm_exercise_set(db_session, concept)
    service = AtelierCorrectionService(db_session, llm_service=_FailingCorrectionLLMService())
    attempt = service.submit_attempt(
        session=session,
        user=user,
        concept=concept,
        round_name="sentence",
        mode="sentence",
        exercise_id="FR_B1_COND_001:sentence",
        answer_payload={"text": "Je vais au café."},
    )
    deterministic_answer = attempt.correction_payload["corrected_answer"]

    updated = service.run_ai_review_for_attempt(attempt.id)

    assert updated is not None
    assert updated.correction_payload["ai_review"]["status"] == "failed"
    assert updated.correction_payload["corrected_answer"] == deterministic_answer
    assert updated.correction_payload["correction_debug"]["fallback_used"] is True


def test_ai_memory_merge_refines_same_attempt_without_incrementing_lapses(db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_B1_COND_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id])
    db_session.add(session)
    db_session.commit()
    _attach_primed_exercise_set(db_session, session, concept)
    seed_service = AtelierCorrectionService(db_session)
    attempt = seed_service.submit_attempt(
        session=session,
        user=user,
        concept=concept,
        round_name="transform",
        mode="rewrite",
        exercise_id="FR_B1_COND_001:transform",
        answer_payload={"answers": {"si-transform-1": "Quand il arrivera, on commencera le dîner."}},
    )
    initial_error = db_session.query(UserError).filter(UserError.source_attempt_id == attempt.id).one()
    initial_occurrences = initial_error.occurrences
    initial_lapses = initial_error.lapses
    initial_erratum = attempt.correction_payload["errata"][0]
    item_id = next(iter(attempt.correction_payload["corrected_answer"]))
    fake_llm = _FakeLLMService(
        {
            "verdict": "incorrect",
            "score_0_4": 1,
            "corrected_answer": "",
            "corrected_answers": [
                {"item_id": item_id, "corrected_answer": attempt.correction_payload["corrected_answer"][item_id]}
            ],
            "concept_hits": [],
            "missing_targets": [],
            "errata": [
                {
                    "display_label": initial_erratum["display_label"],
                    "learner_text": initial_erratum["learner_text"],
                    "corrected_target": initial_erratum["corrected_target"],
                    "why_wrong": "AI-specific explanation for the same slip.",
                    "repair_hint": "AI-specific repair for this exact rewrite.",
                    "severity": 3,
                    "recurring": True,
                    "task_error_type": initial_erratum["task_error_type"],
                    "external_id": concept.external_id,
                }
            ],
        }
    )
    review_service = AtelierCorrectionService(db_session, llm_service=fake_llm)
    legacy_payload = dict(attempt.correction_payload)
    legacy_payload["ai_review"] = {"status": "available", "auto_started": False}
    attempt.correction_payload = legacy_payload
    db_session.add(attempt)
    db_session.commit()
    db_session.refresh(attempt)

    attempt, should_enqueue = review_service.mark_ai_review_pending(attempt, auto_started=False)
    assert should_enqueue is True

    updated = review_service.run_ai_review_for_attempt(attempt.id)

    assert updated is not None
    errors = db_session.query(UserError).filter(UserError.source_attempt_id == attempt.id).all()
    assert len(errors) == 1
    assert errors[0].occurrences == initial_occurrences
    assert errors[0].lapses == initial_lapses
    assert errors[0].why_wrong == "AI-specific explanation for the same slip."
    assert updated.correction_payload["memory_updates"][0]["action"] == "refined"


def test_complete_session_schedules_recurring_errata_and_updates_progress(db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_B1_COND_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id])
    db_session.add(session)
    db_session.commit()
    _attach_primed_exercise_set(db_session, session, concept)

    AtelierCorrectionService(db_session).submit_attempt(
        session=session,
        user=user,
        concept=concept,
        round_name="transform",
        mode="rewrite",
        exercise_id="si-transform",
        answer_payload={"answers": {"si-transform-1": "Quand il arrivera, on commencera le diner."}},
    )

    recap = AtelierSRSService(db_session).complete_session(session=session, user=user)

    assert recap["errata_logged"] == 1
    assert db_session.query(UserError).filter(UserError.user_id == user.id).count() == 1
    assert db_session.query(UserGrammarProgress).filter(UserGrammarProgress.user_id == user.id, UserGrammarProgress.concept_id == concept.id).count() == 1


def test_complete_session_files_phrase_for_next_days_la_une(db_session):
    user = _user(db_session)
    user.full_name = "Camille Martin"
    session = AtelierSession(user_id=user.id, selected_concept_ids=[])
    db_session.add(session)
    db_session.commit()
    db_session.add(
        AtelierAttempt(
            atelier_session_id=session.id,
            user_id=user.id,
            concept_id=None,
            round="produce",
            mode="integrated_writing",
            exercise_id="integrated-writing",
            prompt_payload={},
            answer_payload={"text": "Demain, nous ouvrirons les fenêtres sur la ville."},
            correction_payload={},
            verdict="accepted",
            score_0_4=4,
        )
    )
    db_session.commit()

    service = AtelierSRSService(db_session)
    recap = service.complete_session(session=session, user=user)
    filed = recap["phrase_of_day"]
    session_date = date.fromisoformat(filed["session_date"])

    assert filed == {
        "text": "Demain, nous ouvrirons les fenêtres sur la ville.",
        "byline": "Camille Martin",
        "session_date": session_date.isoformat(),
    }
    assert service.phrase_for_la_une(user=user, today=session_date) is None
    assert service.phrase_for_la_une(user=user, today=session_date + timedelta(days=1)) == {
        **filed,
        "paru": True,
    }
    assert service.phrase_for_la_une(user=user, today=session_date + timedelta(days=2)) is None


def test_atelier_attempt_persists_error_memory_before_completion(db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_B1_COND_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id])
    db_session.add(session)
    db_session.commit()
    _attach_primed_exercise_set(db_session, session, concept)

    attempt = AtelierCorrectionService(db_session).submit_attempt(
        session=session,
        user=user,
        concept=concept,
        round_name="recognize",
        mode="fill",
        exercise_id="FR_B1_COND_001:fill",
        answer_payload={"answers": {"si-fill-1": "appelle", "si-fill-2": "prends", "si-fill-3": "irons"}},
    )

    error = db_session.query(UserError).filter(UserError.user_id == user.id).one()
    assert error.source_type == "atelier"
    assert error.review_mode == "grammar"
    assert error.source_attempt_id == attempt.id
    assert error.memory_key
    assert attempt.correction_payload["memory_updates"][0]["id"] == str(error.id)
    assert attempt.correction_payload["errata"][0]["id"] == str(error.id)


def test_multiple_errata_can_share_one_error_concept_memory(db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_B1_COND_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id])
    db_session.add(session)
    db_session.commit()
    _attach_primed_exercise_set(db_session, session, concept)

    attempt = AtelierCorrectionService(db_session).submit_attempt(
        session=session,
        user=user,
        concept=concept,
        round_name="recognize",
        mode="fill",
        exercise_id="FR_B1_COND_001:fill",
        answer_payload={
            "answers": {
                "si-fill-1": "appelle",
                "si-fill-2": "mangeras",
                "si-fill-3": "irons",
            }
        },
    )

    assert len(attempt.correction_payload["memory_updates"]) == 2
    assert len(attempt.correction_payload["errata"]) == 2
    assert {erratum["item_id"] for erratum in attempt.correction_payload["errata"]} == {"si-fill-1", "si-fill-2"}
    assert db_session.query(UserError).filter(UserError.user_id == user.id).count() == 2
    concept_memories = db_session.query(UserErrorConcept).filter(UserErrorConcept.user_id == user.id).all()
    assert len(concept_memories) == 1
    assert concept_memories[0].total_occurrences == 2


def test_due_errata_pulls_linked_concept_into_atelier_selection(db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_A2_NEG_001")
    db_session.add(
        UserError(
            user_id=user.id,
            concept_id=concept.id,
            error_category="grammar",
            error_pattern="pronoun_choice",
            display_label="Pronoun choice",
            task_error_type="pronoun_choice",
            original_text="en",
            correction="la",
            why_wrong="You used the wrong pronoun.",
            repair_hint="Choose the pronoun that matches the object.",
            next_review_date=datetime.now(UTC) - timedelta(days=1),
            state="new",
            lapses=2,
            occurrences=3,
        )
    )
    db_session.commit()

    # #1108 (owner 7 Nov, «Nur als Extra»): the slip's rule joins the séance as a
    # due rule to repair, never as today's rule.
    from app.services.forge_picker import forge_plan

    plan = forge_plan(db_session, user)
    assert (concept.id, "due") in plan.pairs()
    assert plan.anchor.concept_id != concept.id
    selected = AtelierScheduler(db_session).selections_for_plan(user, plan)
    assert any(item.concept.id == concept.id and item.role == "fragile" for item in selected)


def test_lexical_errata_are_persisted_as_vocabulary_errors(db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_B1_COND_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id])
    db_session.add(session)
    db_session.commit()
    attempt = AtelierAttempt(
        atelier_session_id=session.id,
        user_id=user.id,
        concept_id=concept.id,
        round="produce",
        mode="integrated_writing",
        exercise_id="integrated-writing",
        correction_payload={
            "errata": [
                {
                    "display_label": "Vocabulary choice",
                    "learner_text": "tu me maintiens",
                    "corrected_target": "tu me soutiendras",
                    "why_wrong": "You chose the wrong verb for the intended meaning.",
                    "repair_hint": "Use soutenir when the intended meaning is support or take care of someone.",
                    "severity": 3,
                    "recurring": True,
                    "task_error_type": "lexical_choice",
                    "concept_id": concept.id,
                    "external_id": concept.external_id,
                }
            ]
        },
        verdict="incorrect",
        score_0_4=1,
    )
    db_session.add(attempt)
    db_session.commit()

    recap = AtelierSRSService(db_session).complete_session(session=session, user=user)
    error = db_session.query(UserError).filter(UserError.user_id == user.id).one()

    assert recap["errata_logged"] == 1
    assert error.error_category == "vocabulary"
    assert error.next_review_date is not None
    word = db_session.query(VocabularyWord).filter(VocabularyWord.normalized_word == "soutenir").one()
    progress = db_session.query(UserVocabularyProgress).filter(
        UserVocabularyProgress.user_id == user.id,
        UserVocabularyProgress.word_id == word.id,
    ).one()
    assert progress.state == "relearning"
    assert progress.next_review_date is not None


def test_error_memory_records_conversation_lexical_error_and_links_vocabulary(db_session):
    user = _user(db_session)
    update = ErrorMemoryService(db_session).record_detected_error(
        user=user,
        source_type="conversation",
        detected_error=DetectedError(
            code="lexical_choice",
            message="You used maintenir, but the intended meaning is to support someone.",
            span="tu me maintiens",
            suggestion="tu me soutiens",
            category="vocabulary",
            severity="high",
            confidence=0.92,
            subcategory="lexical_choice",
        ),
        source_payload={"mode": "chat"},
    )
    db_session.commit()

    assert update
    error = db_session.query(UserError).filter(UserError.user_id == user.id).one()
    assert error.source_type == "conversation"
    assert error.review_mode == "vocabulary"
    assert error.linked_word_id is not None
    word = db_session.get(VocabularyWord, error.linked_word_id)
    assert word.normalized_word == "soutenir"
    progress = db_session.query(UserVocabularyProgress).filter(
        UserVocabularyProgress.user_id == user.id,
        UserVocabularyProgress.word_id == word.id,
    ).one()
    assert progress.state == "relearning"


def test_error_memory_repeats_same_pattern_without_duplicate_rows(db_session):
    user = _user(db_session)
    service = ErrorMemoryService(db_session)
    error = DetectedError(
        code="pronoun_choice",
        message="You used en for a direct object that needs la.",
        span="en",
        suggestion="la",
        category="grammar",
        severity="medium",
        confidence=0.9,
        subcategory="pronoun_choice",
    )

    first = service.record_detected_error(user=user, source_type="story", detected_error=error)
    second = service.record_detected_error(user=user, source_type="audio", detected_error=error)
    db_session.commit()

    assert first["action"] == "created"
    assert second["action"] == "repeated"
    row = db_session.query(UserError).filter(UserError.user_id == user.id).one()
    assert row.occurrences == 2
    assert row.lapses == 1


def test_atelier_api_today_session_attempt_and_complete(client: TestClient, db_session, monkeypatch):
    from app.api.v1.endpoints import atelier as atelier_endpoints

    # A relecture can be scheduled (a provider is configured); the queued job is
    # recorded rather than run against a real model.
    monkeypatch.setattr(AtelierCorrectionService, "_can_schedule_ai_review", lambda self: True)
    queued_reviews: list = []
    monkeypatch.setattr(atelier_endpoints, "run_atelier_ai_review", lambda attempt_id: queued_reviews.append(attempt_id))
    token = _token(client)
    headers = {"Authorization": f"Bearer {token}"}
    _prime_core_exercise_sets(db_session)

    today = client.get("/api/v1/atelier/today", headers=headers)
    assert today.status_code == 200
    # A learner's very first-ever edition is trimmed to one concept for a fast
    # first win (see AtelierScheduler.is_first_session); later editions use
    # the full 3-concept spread, covered by test_atelier_scheduler_full_spread_after_first_session.
    assert len(today.json()["concepts"]) == 1

    # WP-S4: seat the primed rule explicitly. A bare start now goes through
    # the forge picker (French rules only), which these drills do not test.
    started = client.post(
        "/api/v1/atelier/sessions",
        headers=headers,
        json={"preferred_concept_id": _concept(db_session, "FR_B1_COND_001").id},
    )
    assert started.status_code == 201
    data = started.json()
    session_id = data["session_id"]
    concept = data["concepts"][0]
    exercise_set = next(item for item in data["exercise_sets"] if item["concept_id"] == concept["id"])
    fill_items = exercise_set["payload"]["recognize"]["fill"]["items"]

    started_again = client.post("/api/v1/atelier/sessions", headers=headers, json={})
    assert started_again.status_code == 201
    assert started_again.json()["session_id"] == session_id

    attempt = client.post(
        f"/api/v1/atelier/sessions/{session_id}/attempts",
        headers=headers,
        json={
            "concept_id": concept["id"],
            "round": "recognize",
            "mode": "fill",
            "exercise_id": f"{concept['external_id']}:fill",
            "answer_payload": {
                "answers": {item["id"]: item["correct_answer"] for item in fill_items}
            },
        },
    )
    assert attempt.status_code == 200
    assert attempt.json()["verdict"] == "correct"
    assert attempt.json()["ai_review"]["status"] == "not_applicable"
    assert attempt.json()["correction"]["rule_reference"]
    check = attempt.json()["check"]
    assert (check["outcome"], check["checked_by"], check["counts"]) == ("right", "key", True)
    assert attempt.json()["minted_collectibles"][0]["kind"] == "logo_token"

    read_attempt = client.get(f"/api/v1/atelier/attempts/{attempt.json()['attempt_id']}", headers=headers)
    assert read_attempt.status_code == 200
    assert read_attempt.json()["attempt_id"] == attempt.json()["attempt_id"]
    assert read_attempt.json()["correction"]["ai_review"]["status"] == "not_applicable"
    assert read_attempt.json()["minted_collectibles"] == []

    unavailable_review = client.post(f"/api/v1/atelier/attempts/{attempt.json()['attempt_id']}/ai-review", headers=headers)
    assert unavailable_review.status_code == 400

    duplicate = client.post(
        f"/api/v1/atelier/sessions/{session_id}/attempts",
        headers=headers,
        json={
            "concept_id": concept["id"],
            "round": "recognize",
            "mode": "fill",
            "exercise_id": f"{concept['external_id']}:fill",
            "answer_payload": {
                "answers": {item["id"]: item["correct_answer"] for item in fill_items}
            },
        },
    )
    assert duplicate.status_code == 409

    active = client.get("/api/v1/atelier/sessions/active", headers=headers)
    assert active.status_code == 200
    active_session = active.json()["session"]
    assert active_session["session_id"] == session_id
    assert active_session["submitted_map"][f"recognize:fill:{concept['id']}"] is True
    assert active_session["attempts"][0]["round"] == "recognize"

    read_session = client.get(f"/api/v1/atelier/sessions/{session_id}", headers=headers)
    assert read_session.status_code == 200
    assert read_session.json()["current_position"]["round"] == "recognize"
    assert read_session.json()["current_position"]["mode"] == "classify"

    writing = client.post(
        f"/api/v1/atelier/sessions/{session_id}/attempts",
        headers=headers,
        json={
            "concept_id": None,
            "round": "produce",
            "mode": "integrated_writing",
            "exercise_id": "integrated-writing",
            "answer_payload": {
                "text": (
                    "Si je vais à Barcelone la semaine prochaine, je regarderai la course avec mes amis "
                    "près de la plage. Si le temps reste beau, nous resterons dehors jusqu'au soir et nous "
                    "mangerons dans un petit restaurant du port. Si tu veux nous rejoindre, préviens-moi "
                    "avant vendredi pour que je réserve une table."
                )
            },
        },
    )
    assert writing.status_code == 200
    # WP-S1: the paragraph comes back at once with a provisional local check;
    # the model's reading is queued, never awaited.
    assert writing.json()["correction"]["assessment_status"] == "provisional"
    assert writing.json()["correction"]["local_check"]["detector"] in {"hit", "miss", "unknown"}
    assert writing.json()["ai_review"]["status"] == "pending"
    assert writing.json()["correction"]["latency"]["local_ms"] >= 0
    assert queued_reviews == [UUID(writing.json()["attempt_id"])]
    # An unchecked paragraph earns no success token, even if keywords match.
    assert writing.json()["minted_collectibles"] == []

    completed = client.post(f"/api/v1/atelier/sessions/{session_id}/complete", headers=headers)
    assert completed.status_code == 200
    assert "streak_after" in completed.json()["recap"]
    assert completed.json()["minted_collectibles"] == []

    almanac = client.get("/api/v1/atelier/almanac", headers=headers)
    assert almanac.status_code == 200
    assert almanac.json()["totals"]["logo_token"] == 1
    assert almanac.json()["progress"]["plate_semaine"]["available"] == 1

    compose = client.post("/api/v1/atelier/workshop/compose", headers=headers, json={"target": "plate_semaine"})
    assert compose.status_code == 409
    assert compose.json()["detail"]["shortfall"] == 6


def test_atelier_today_exposes_only_yesterdays_filed_phrase(client: TestClient, db_session):
    token = _token(client)
    headers = {"Authorization": f"Bearer {token}"}
    user = db_session.get(User, UUID(str(decode_token(token)["sub"])))
    # The edition's day is the local one, the same clock the writer stamps and
    # the reader looks up. Building it in UTC made this test (and the feature)
    # fail for the hours where the two calendars disagree.
    yesterday = date.today() - timedelta(days=1)
    session = AtelierSession(
        user_id=user.id,
        selected_concept_ids=[],
        status="completed",
        completed_at=datetime.combine(yesterday, datetime.min.time(), tzinfo=UTC),
        recap_payload={
            "phrase_of_day": {
                "text": "Hier, la pluie dessinait des chemins sur les vitres.",
                "byline": "La rédaction",
                "session_date": yesterday.isoformat(),
            }
        },
    )
    db_session.add(session)
    db_session.commit()

    response = client.get("/api/v1/atelier/today", headers=headers)

    assert response.status_code == 200
    assert response.json()["phrase_of_day"] == {
        "text": "Hier, la pluie dessinait des chemins sur les vitres.",
        "byline": "La rédaction",
        "session_date": yesterday.isoformat(),
        "paru": True,
    }

    session.recap_payload = {
        "phrase_of_day": {
            **session.recap_payload["phrase_of_day"],
            "session_date": (yesterday - timedelta(days=1)).isoformat(),
        }
    }
    db_session.add(session)
    db_session.commit()

    response = client.get("/api/v1/atelier/today", headers=headers)
    assert response.status_code == 200
    assert response.json()["phrase_of_day"] is None


def test_atelier_scheduler_uses_daily_budget_after_first_session(client: TestClient, db_session):
    token = _token(client)
    headers = {"Authorization": f"Bearer {token}"}
    _prime_core_exercise_sets(db_session)

    today = client.get("/api/v1/atelier/today", headers=headers)
    assert today.status_code == 200
    assert len(today.json()["concepts"]) == 1
    assert today.json()["concepts"][0]["role"] == "new"

    started = client.post("/api/v1/atelier/sessions", headers=headers, json={})
    assert started.status_code == 201
    session_id = started.json()["session_id"]

    completed = client.post(f"/api/v1/atelier/sessions/{session_id}/complete", headers=headers)
    assert completed.status_code == 200

    today_after = client.get("/api/v1/atelier/today", headers=headers)
    assert today_after.status_code == 200
    # WP-L6: a new learner is on Régulier (10 min), one six-minute concept.
    assert len(today_after.json()["concepts"]) == 1

    # The rhythm is the budget the drill reads: Soutenu (20 min) holds three —
    # when there are three rules to hold (WP-S4: no padding from teaching
    # order). Two due rules plus today's rule.
    user = db_session.get(User, UUID(decode_token(token)["sub"]))
    for external_id in ("FR_A2_NEG_001", "FR_B1_TENSE_001"):
        db_session.add(
            UserGrammarProgress(
                user_id=user.id,
                concept_id=_concept(db_session, external_id).id,
                score=4.0,
                reps=2,
                introduced_at=datetime.now(UTC) - timedelta(days=9),
                next_review=datetime.now(UTC) - timedelta(hours=2),
            )
        )
    db_session.commit()
    assert len(client.get("/api/v1/atelier/today", headers=headers).json()["concepts"]) == 1
    patched = client.patch("/api/v1/users/me/settings", headers=headers, json={"rhythm": "soutenu"})
    assert patched.status_code == 200, patched.text
    today_soutenu = client.get("/api/v1/atelier/today", headers=headers)
    assert len(today_soutenu.json()["concepts"]) == 3


def test_atelier_item_scoped_attempt_advances_to_next_subexercise(client: TestClient, db_session):
    token = _token(client)
    headers = {"Authorization": f"Bearer {token}"}
    _prime_core_exercise_sets(db_session)

    # WP-S4: seat the primed rule explicitly. A bare start now goes through
    # the forge picker (French rules only), which these drills do not test.
    started = client.post(
        "/api/v1/atelier/sessions",
        headers=headers,
        json={"preferred_concept_id": _concept(db_session, "FR_B1_COND_001").id},
    )
    assert started.status_code == 201
    data = started.json()
    session_id = data["session_id"]
    concept = data["concepts"][0]
    exercise_set = next(item for item in data["exercise_sets"] if item["concept_id"] == concept["id"])
    fill_items = exercise_set["payload"]["recognize"]["fill"]["items"]
    first_item = fill_items[0]
    second_item = fill_items[1]

    attempt = client.post(
        f"/api/v1/atelier/sessions/{session_id}/attempts",
        headers=headers,
        json={
            "concept_id": concept["id"],
            "round": "recognize",
            "mode": "fill",
            "exercise_id": f"{concept['external_id']}:fill:{first_item['id']}",
            "answer_payload": {"answers": {first_item["id"]: first_item["correct_answer"]}},
        },
    )

    assert attempt.status_code == 200
    payload = attempt.json()
    assert payload["verdict"] == "correct"
    assert list(payload["correction"]["corrected_answer"].keys()) == [first_item["id"]]

    active = client.get("/api/v1/atelier/sessions/active", headers=headers)
    assert active.status_code == 200
    active_session = active.json()["session"]
    item_key = f"recognize:fill:{concept['id']}:{first_item['id']}"
    assert active_session["submitted_map"][item_key] is True
    assert f"recognize:fill:{concept['id']}" not in active_session["submitted_map"]
    assert active_session["attempts"][0]["submitted_keys"] == [item_key]
    assert active_session["current_position"]["round"] == "recognize"
    assert active_session["current_position"]["mode"] == "fill"
    assert active_session["current_position"]["item_id"] == second_item["id"]
    assert active_session["current_position"]["item_index"] == 1
    assert active_session["current_position"]["item_count"] == len(fill_items)


def test_workshop_compose_preserves_nested_members(db_session):
    user = _user(db_session)
    for index in range(7):
        db_session.add(
            AtelierCollectible(
                user_id=user.id,
                kind="logo_token",
                source_kind="screen",
                source_ref=f"test-screen-{index}",
                metadata_payload={"index": index},
            )
        )
    db_session.commit()

    result = AtelierRewardService(db_session).compose(user_id=user.id, target="plate_semaine")

    assert result["plate"]["kind"] == "plate_semaine"
    assert len(result["members"]) == 7
    assert result["progress"]["plate_semaine"]["available"] == 0
    assert db_session.query(AtelierCollectible).filter(
        AtelierCollectible.user_id == user.id,
        AtelierCollectible.kind == "logo_token",
        AtelierCollectible.composed.is_(True),
    ).count() == 7

    almanac = AtelierRewardService(db_session).almanac(user_id=user.id)
    assert almanac["plates"][0]["kind"] == "plate_semaine"
    assert len(almanac["plates"][0]["members"]) == 7


def test_atelier_today_includes_due_errata_and_review_endpoint(client: TestClient, db_session):
    token = _token(client)
    headers = {"Authorization": f"Bearer {token}"}
    user_id = decode_token(token)["sub"]
    user = db_session.get(User, UUID(user_id))
    concept = _concept(db_session, "FR_A2_NEG_001")
    erratum = UserError(
        user_id=user.id,
        concept_id=concept.id,
        error_category="grammar",
        error_pattern="pronoun_choice",
        display_label="Pronoun choice",
        task_error_type="pronoun_choice",
        original_text="en",
        correction="la",
        why_wrong="You used en for a direct object that needs la.",
        repair_hint="Use la when the pronoun replaces a specific feminine direct object.",
        next_review_date=datetime.now(UTC) - timedelta(days=1),
        state="new",
        lapses=1,
        occurrences=2,
    )
    db_session.add(erratum)
    db_session.commit()

    today = client.get("/api/v1/atelier/today", headers=headers)
    assert today.status_code == 200
    payload = today.json()
    assert payload["due_errata"]
    assert payload["due_errata"][0]["display_label"] == "Pronoun choice"
    # #1108: the slip's rule is never today's rule (the first seat).
    assert payload["concepts"][0]["id"] != concept.id

    task = client.get(f"/api/v1/atelier/errata/{erratum.id}/task", headers=headers)
    assert task.status_code == 200
    # Superseded 2026-09-04: the pre-attempt card must not ship the answer to the
    # repair it is asking for. target_answer is returned by the attempt result.
    assert "target_answer" not in task.json()["task"]
    assert task.json()["task"]["display_label"] == "Pronoun choice"

    # An empty body is not an answer: it must not be graded, and must not move
    # the erratum's memory strength.
    blank_attempt = client.post(
        f"/api/v1/atelier/errata/{erratum.id}/attempt", headers=headers, json={}
    )
    assert blank_attempt.status_code == 422

    wrong_attempt = client.post(
        f"/api/v1/atelier/errata/{erratum.id}/attempt",
        headers=headers,
        json={"answer_text": "en"},
    )
    assert wrong_attempt.status_code == 200
    wrong_payload = wrong_attempt.json()
    assert wrong_payload["verdict"] == "needs_repair"
    assert wrong_payload["is_correct"] is False
    # WP-24 lifecycle vocabulary: a failed repair is `repairing`, never a state
    # that could be mistaken for "done".
    assert wrong_payload["erratum"]["state"] == "repairing"
    assert wrong_payload["erratum"]["mastered"] is False
    assert wrong_payload["erratum"]["metadata"]["review_attempts"][0]["answer_text"] == "en"

    repaired_attempt = client.post(
        f"/api/v1/atelier/errata/{erratum.id}/attempt",
        headers=headers,
        json={"answer_text": "la"},
    )
    assert repaired_attempt.status_code == 200
    repaired_payload = repaired_attempt.json()
    assert repaired_payload["verdict"] == "repaired"
    assert repaired_payload["is_correct"] is True
    # Superseded 2026-09-04: the repair card's copy is publication French.
    assert repaired_payload["closure"]["label"] == "Corrigé · classé"
    assert repaired_payload["closure"]["next_review_date"]
    # One correct repair is one of the three spaced repairs mastery needs.
    assert repaired_payload["erratum"]["state"] == "repairing"
    assert repaired_payload["erratum"]["mastery_streak"] == 1
    assert repaired_payload["erratum"]["mastery_target"] == 3
    assert len(repaired_payload["erratum"]["metadata"]["review_attempts"]) == 2
    assert repaired_payload["erratum"]["metadata"]["last_closure"]["label"] == "Corrigé · classé"


def test_session_minutes_follow_the_real_drill_count(client: TestClient, db_session):
    """The learner-facing estimate must be derived from the drills, not a level bucket."""
    token = _token(client)
    headers = {"Authorization": f"Bearer {token}"}
    _prime_core_exercise_sets(db_session)

    response = client.get("/api/v1/atelier/today", headers=headers)

    assert response.status_code == 200
    payload = response.json()
    concept_count = len(payload["concepts"])
    assert concept_count >= 1
    session_node = next(node for node in payload["progress"]["nodes"] if node["id"] == "session")
    expected_drills = planned_session_drills(concept_count)
    assert session_node["plannedDrills"] == expected_drills
    # No measured history yet, so the default pace applies exactly.
    assert session_node["estimatedMinutes"] == round(
        expected_drills * ATELIER_DEFAULT_SECONDS_PER_DRILL / 60
    )
    # The old hardcoded promise (3 minutes for a first session, 8 for A1/A2) was
    # short by multiples; the honest number for one concept is well past it.
    assert session_node["estimatedMinutes"] > 5


def test_planned_session_drills_matches_the_enforced_payload_shape():
    assert planned_session_drills(0) == 0
    assert planned_session_drills(1) == ATELIER_DRILLS_PER_CONCEPT + 1
    assert planned_session_drills(3) == 3 * ATELIER_DRILLS_PER_CONCEPT + 1
    # 9 recognition items + 3 transforms + sentence + speak + conversation.
    assert ATELIER_DRILLS_PER_CONCEPT == 15


def test_measured_pace_ignores_pauses_and_beats_the_default(client: TestClient, db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_A2_NEG_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id], status="in_progress")
    db_session.add(session)
    db_session.flush()
    start = datetime.now(UTC) - timedelta(hours=2)
    # Ten drills at a steady 10s, with one 20-minute coffee break in the middle
    # that must not be counted as working time.
    offsets = [0, 10, 20, 30, 40, 50, 60, 70, 80, 1280, 1290]
    for index, offset in enumerate(offsets):
        db_session.add(
            AtelierAttempt(
                atelier_session_id=session.id,
                user_id=user.id,
                concept_id=concept.id,
                round="recognize",
                mode="fill",
                exercise_id=f"drill-{index}",
                verdict="correct",
                score_0_4=4,
                created_at=start + timedelta(seconds=offset),
            )
        )
    db_session.commit()

    assert measured_seconds_per_drill(db_session, user) == 10.0
    assert estimate_session_minutes(db_session, user=user, concept_count=1) == round(
        planned_session_drills(1) * 10.0 / 60
    )


def test_measured_pace_needs_evidence_before_it_overrides_the_default(client: TestClient, db_session):
    user = _user(db_session)
    concept = _concept(db_session, "FR_A2_NEG_001")
    session = AtelierSession(user_id=user.id, selected_concept_ids=[concept.id], status="in_progress")
    db_session.add(session)
    db_session.flush()
    start = datetime.now(UTC) - timedelta(hours=1)
    for index in range(3):
        db_session.add(
            AtelierAttempt(
                atelier_session_id=session.id,
                user_id=user.id,
                concept_id=concept.id,
                round="recognize",
                mode="fill",
                exercise_id=f"drill-{index}",
                verdict="correct",
                score_0_4=4,
                created_at=start + timedelta(seconds=index * 8),
            )
        )
    db_session.commit()

    assert measured_seconds_per_drill(db_session, user) is None


def test_two_clean_transforms_retire_the_rest_of_the_rung(client: TestClient, db_session, legacy_ladder):
    """Mastery must cost the learner fewer drills, not just a congratulation."""
    token = _token(client)
    headers = {"Authorization": f"Bearer {token}"}
    _prime_core_exercise_sets(db_session)

    # WP-S4: seat the primed rule explicitly. A bare start now goes through
    # the forge picker (French rules only), which these drills do not test.
    started = client.post(
        "/api/v1/atelier/sessions",
        headers=headers,
        json={"preferred_concept_id": _concept(db_session, "FR_B1_COND_001").id},
    )
    assert started.status_code == 201
    data = started.json()
    session_id = data["session_id"]
    concept = data["concepts"][0]
    exercise_set = next(item for item in data["exercise_sets"] if item["concept_id"] == concept["id"])
    transform_items = exercise_set["payload"]["transform"]["items"]
    assert len(transform_items) == ATELIER_TRANSFORM_ITEMS

    def submit(item: dict):
        return client.post(
            f"/api/v1/atelier/sessions/{session_id}/attempts",
            headers=headers,
            json={
                "concept_id": concept["id"],
                "round": "transform",
                "mode": "rewrite",
                "exercise_id": f"{concept['external_id']}:transform:{item['id']}",
                "answer_payload": {"answers": {item["id"]: item["expected_answer"]}},
            },
        )

    first = submit(transform_items[0])
    assert first.status_code == 200
    assert first.json()["verdict"] == "correct"
    # One clean rewrite is not yet evidence.
    assert first.json()["correction"].get("adaptive_lock") is None

    second = submit(transform_items[1])
    assert second.status_code == 200
    assert second.json()["verdict"] == "correct"
    lock = second.json()["correction"]["adaptive_lock"]
    assert lock["skipped_rounds"] == ["transform"]
    assert lock["clean_transform_items"] == 2
    assert lock["retired_now"] == ATELIER_TRANSFORM_ITEMS - 2
    assert lock["retired_drills"] == ATELIER_TRANSFORM_ITEMS - 2
    assert lock["concept_id"] == concept["id"]

    # The retired rung must read as settled on resume, so a reopened session
    # never walks the learner back into work they earned their way out of.
    resumed = client.get("/api/v1/atelier/sessions/active", headers=headers)
    assert resumed.status_code == 200
    resumed_session = resumed.json()["session"]
    assert resumed_session["submitted_map"][f"transform:transform:{concept['id']}"] is True
    assert resumed_session["learning_moments"]["adaptive_locks"][str(concept["id"])]["skipped_rounds"] == ["transform"]
    assert resumed_session["current_position"]["round"] != "transform"


def test_a_wrong_transform_forfeits_the_skip(client: TestClient, db_session):
    token = _token(client)
    headers = {"Authorization": f"Bearer {token}"}
    _prime_core_exercise_sets(db_session)

    # WP-S4: seat the primed rule explicitly. A bare start now goes through
    # the forge picker (French rules only), which these drills do not test.
    started = client.post(
        "/api/v1/atelier/sessions",
        headers=headers,
        json={"preferred_concept_id": _concept(db_session, "FR_B1_COND_001").id},
    )
    data = started.json()
    session_id = data["session_id"]
    concept = data["concepts"][0]
    exercise_set = next(item for item in data["exercise_sets"] if item["concept_id"] == concept["id"])
    transform_items = exercise_set["payload"]["transform"]["items"]

    wrong = client.post(
        f"/api/v1/atelier/sessions/{session_id}/attempts",
        headers=headers,
        json={
            "concept_id": concept["id"],
            "round": "transform",
            "mode": "rewrite",
            "exercise_id": f"{concept['external_id']}:transform:{transform_items[0]['id']}",
            "answer_payload": {"answers": {transform_items[0]["id"]: "Je mange une pomme."}},
        },
    )
    assert wrong.status_code == 200
    assert wrong.json()["verdict"] != "correct"

    right = client.post(
        f"/api/v1/atelier/sessions/{session_id}/attempts",
        headers=headers,
        json={
            "concept_id": concept["id"],
            "round": "transform",
            "mode": "rewrite",
            "exercise_id": f"{concept['external_id']}:transform:{transform_items[1]['id']}",
            "answer_payload": {"answers": {transform_items[1]["id"]: transform_items[1]["expected_answer"]}},
        },
    )
    assert right.status_code == 200
    assert right.json()["correction"].get("adaptive_lock") is None


def test_both_rungs_can_be_retired_and_the_moment_reports_only_its_own_saving(
    client: TestClient, db_session, legacy_ladder
):
    token = _token(client)
    headers = {"Authorization": f"Bearer {token}"}
    _prime_core_exercise_sets(db_session)

    # WP-S4: seat the primed rule explicitly. A bare start now goes through
    # the forge picker (French rules only), which these drills do not test.
    started = client.post(
        "/api/v1/atelier/sessions",
        headers=headers,
        json={"preferred_concept_id": _concept(db_session, "FR_B1_COND_001").id},
    )
    data = started.json()
    session_id = data["session_id"]
    concept = data["concepts"][0]
    exercise_set = next(item for item in data["exercise_sets"] if item["concept_id"] == concept["id"])
    fill_items = exercise_set["payload"]["recognize"]["fill"]["items"]
    transform_items = exercise_set["payload"]["transform"]["items"]

    recognize_lock = None
    for item in fill_items:
        response = client.post(
            f"/api/v1/atelier/sessions/{session_id}/attempts",
            headers=headers,
            json={
                "concept_id": concept["id"],
                "round": "recognize",
                "mode": "fill",
                "exercise_id": f"{concept['external_id']}:fill:{item['id']}",
                "answer_payload": {"answers": {item["id"]: item["correct_answer"]}},
            },
        )
        assert response.status_code == 200
        assert response.json()["verdict"] == "correct"
        recognize_lock = response.json()["correction"].get("adaptive_lock") or recognize_lock

    # Three clean fills retire the two unused recognition modes: six drills.
    assert recognize_lock is not None
    assert sorted(recognize_lock["skipped_modes"]) == ["classify", "word_bank"]
    assert recognize_lock["retired_now"] == 6
    assert recognize_lock["retired_drills"] == 6

    for item in transform_items[:2]:
        response = client.post(
            f"/api/v1/atelier/sessions/{session_id}/attempts",
            headers=headers,
            json={
                "concept_id": concept["id"],
                "round": "transform",
                "mode": "rewrite",
                "exercise_id": f"{concept['external_id']}:transform:{item['id']}",
                "answer_payload": {"answers": {item["id"]: item["expected_answer"]}},
            },
        )
        assert response.status_code == 200
    transform_lock = response.json()["correction"]["adaptive_lock"]

    # The announcement is about this rung only; the running total carries both.
    assert transform_lock["retired_now"] == 1
    assert transform_lock["retired_drills"] == 7
    assert sorted(transform_lock["skipped_modes"]) == ["classify", "word_bank"]
    assert transform_lock["skipped_rounds"] == ["transform"]


def test_day_plan_prescribes_the_voice_studio_between_written_missions(client: TestClient, db_session):
    """Speaking has to appear in the plan; an unlinked page is not a habit."""
    token = _token(client)
    headers = {"Authorization": f"Bearer {token}"}
    _prime_core_exercise_sets(db_session)

    response = client.get("/api/v1/atelier/today", headers=headers)

    assert response.status_code == 200
    progress = response.json()["progress"]
    studio = next(node for node in progress["nodes"] if node["id"] == "studio")
    assert studio["done"] is False
    # Missions take Mon/Wed/Fri, the studio the days between; exactly one of the
    # two is proposed on any given day.
    assert studio["suggested"] is not progress["missionSuggested"]
    assert progress["studioSuggested"] is studio["suggested"]
    assert progress["studioDone"] is False


def test_finished_voice_call_marks_the_studio_done_for_the_day(client: TestClient, db_session):
    token = _token(client)
    headers = {"Authorization": f"Bearer {token}"}
    user = db_session.get(User, UUID(str(decode_token(token)["sub"])))
    _prime_core_exercise_sets(db_session)

    PilotEventService(db_session).record(
        "plan_completed",
        user_id=user.id,
        entity_type="audio_session",
        entity_id=uuid4(),
        payload={"turns": 6},
    )
    db_session.commit()

    response = client.get("/api/v1/atelier/today", headers=headers)

    assert response.status_code == 200
    progress = response.json()["progress"]
    assert progress["studioDone"] is True
    assert next(node for node in progress["nodes"] if node["id"] == "studio")["done"] is True


def test_a_written_mission_does_not_count_as_speaking(client: TestClient, db_session):
    """The done-signal must be specific to audio_session, not any plan_completed."""
    token = _token(client)
    headers = {"Authorization": f"Bearer {token}"}
    user = db_session.get(User, UUID(str(decode_token(token)["sub"])))
    _prime_core_exercise_sets(db_session)

    PilotEventService(db_session).record(
        "plan_completed",
        user_id=user.id,
        entity_type="real_world_mission",
        entity_id=uuid4(),
        payload={},
    )
    db_session.commit()

    response = client.get("/api/v1/atelier/today", headers=headers)

    assert response.json()["progress"]["studioDone"] is False


def test_generator_rejects_a_transform_whose_answer_repeats_its_own_source(db_session):
    """Observed live on FR_B1_COND_001: source "sera", expected_answer "sera".

    The learner is shown `source`, so an unchanged answer prints itself, the
    matcher marks anything near it correct, and the AI relecture has no target
    to judge -- it graded a plainly wrong rewrite as correct.
    """
    concept = _concept(db_session, "FR_B1_TENSE_001")
    payload = json.loads(json.dumps(_raw_llm_payload(concept)))
    assert AtelierExerciseGenerator.validate_payload(payload, concept=concept)

    payload["transform"]["items"][0]["expected_answer"] = payload["transform"]["items"][0]["source"]
    assert not AtelierExerciseGenerator.validate_payload(payload, concept=concept)


def test_transform_noop_detector_ignores_punctuation_and_case_only_differences():
    from app.services.atelier import _transform_noop_errors
    from app.services.exercise_generation import _transform_noop_errors as _generation_noop_errors

    def _errors(source: str, expected: str) -> list[str]:
        item = {"id": "tr-1", "type": "contrast_rewrite", "instruction": "Rewrite it.",
                "source": source, "expected_answer": expected}
        # Generation-time and stored-payload validators must agree.
        assert bool(_transform_noop_errors(item)) == bool(_generation_noop_errors(item))
        return _transform_noop_errors(item)

    assert _errors("Il pleut.", "il pleut")
    assert not _errors("Il pleut.", "Il pleuvait.")
    # An accent IS the change; it must never read as a no-op.
    assert not _errors("La cle est prete.", "La clé est prête.")
    # And an answer key that is a note about the answer is not an answer: 18 live
    # items shipped "sera -> est (in the si-clause)", so typing the real answer
    # scored 0 and booked a lapse.
    assert _errors("sera", "sera -> est (in the si-clause)")
    assert _errors("Si elle ira", "Si elle ira → Si elle va")


def test_correction_drops_a_correction_that_reprints_the_learners_own_line(db_session):
    """The reviewer sometimes returns task_error_type "no_error" with
    corrected_target == learner_text; the sheet then showed "À recomposer" over
    the learner's own sentence struck through and set again underneath."""
    from app.services.atelier import _drop_noop_errata

    kept, dropped = _drop_noop_errata([
        {"learner_text": "Le document est sur la petite table blanche.",
         "corrected_target": "Le document est sur la petite table blanche.",
         "task_error_type": "no_error"},
        {"learner_text": "La cle est prete.", "corrected_target": "La clé est prête.",
         "task_error_type": "orthographie_accentuation"},
        # A completion gate has no rewrite to offer, so it legitimately echoes.
        {"learner_text": "trop court", "corrected_target": "trop court",
         "task_error_type": "length_compliance"},
    ])
    assert dropped is True
    assert [item["task_error_type"] for item in kept] == ["orthographie_accentuation", "length_compliance"]


def test_phrase_of_day_publishes_the_corrected_line_not_the_typed_one(db_session):
    """The phrase du jour is printed on the recap and on tomorrow's La Une under
    the learner's byline, so an accepted answer's missing accent must not be
    what gets set."""
    from app.services.atelier import AtelierSRSService

    attempt = AtelierAttempt(
        atelier_session_id=uuid4(),
        user_id=uuid4(),
        concept_id=None,
        round="conversation",
        mode="conversation",
        exercise_id="FR_B1_COND_001:conversation",
        prompt_payload={},
        answer_payload={"text": "Si vous voulez, je vous appellerai ce soir pour la propriete."},
        correction_payload={"corrected_answer": "Si vous voulez, je vous appellerai ce soir pour la propriété."},
        verdict="accepted",
        score_0_4=4,
    )
    assert AtelierSRSService._published_phrase_text(attempt).endswith("la propriété.")

    attempt.correction_payload = {}
    assert AtelierSRSService._published_phrase_text(attempt).endswith("la propriete.")


def test_recognize_feedback_speaks_the_learners_language_before_the_relecture(db_session):
    """WP-56: the immediate deterministic line of the recognize round used to be
    English for every learner («You chose `petit`; this item requires `petite`. French
    nouns carry gender…») while the produce round and the recap were German. Now the
    line itself follows `native_language`, with the rule's localized title standing
    in for the English catalogue prose until the background relecture lands."""

    from app.db.models.grammar import GrammarConcept, GrammarConceptLocalization
    from app.services.atelier import AtelierCorrectionService

    concept = GrammarConcept(
        external_id="FR_TEST_WP56", name="Gender and number basics", level="A1",
        category="Agreement", subskill="gender_number", core_rule="French nouns carry gender and number.",
    )
    concept.localizations = [
        GrammarConceptLocalization(locale="de", title="Genus und Numerus: Grundlagen"),
        GrammarConceptLocalization(locale="fr", title="Genre et nombre : les bases"),
    ]
    item = {
        "id": "focus", "prompt": "Une ___ table blanche.", "choices": ["petite", "petit"],
        "correct_answer": "petite", "lesson_external_id": "FR_TEST_WP56",
        "explanation": "French nouns carry gender and number; determiners and adjectives must match.",
    }
    service = AtelierCorrectionService(db_session)

    service.explanation_language = "de"
    erratum = service._recognize_erratum(concept, "fill", item, "petit", "petite")
    assert erratum["why_wrong"].startswith("Du hast „petit“ gewählt; hier ist „petite“ nötig.")
    assert "Genus und Numerus" in erratum["why_wrong"] and "French nouns" not in erratum["why_wrong"]
    assert erratum["display_label"] == "Genus und Numerus: Grundlagen"

    service.explanation_language = "en"
    erratum = service._recognize_erratum(concept, "fill", item, "petit", "petite")
    assert erratum["why_wrong"].startswith("You chose “petit”; this item needs “petite”.")
    assert "French nouns carry gender" in erratum["why_wrong"]

    service.explanation_language = "fr"
    blank = service._fill_erratum(None, {"id": "b", "prompt": "___", "choices": ["petite", "petit"]}, "petit", "petite")
    assert blank["why_wrong"] == "Tu as choisi « petit », mais ce blanc demande « petite »."
    # Walk of 19 Nov: a gap with no options to pick from was written, not chosen.
    typed = service._fill_erratum(None, {"id": "b", "prompt": "___"}, "petit", "petite")
    assert typed["why_wrong"] == "Tu as écrit « petit », mais ce blanc demande « petite »."
    classified = service._classify_erratum(None, {"id": "c", "prompt": "Une petite table"}, "À corriger", "Correct")
    assert classified["display_label"] == "Classement"
    assert "Tu as classé" in classified["why_wrong"]


def test_built_sentence_miss_does_not_quote_both_lines_again(db_session):
    """Walk of 5 Nov: a missed «Build» line is printed whole on the Forge card (the
    learner's line struck through, the right line under it). The why quoted both
    lines a second time, so a long line doubled the card's height, and at 375×812 the
    card and «Copy the correction» no longer fitted above the verdict sheet. The why
    of a built sentence says why; the two lines stay on the card's own fields."""

    from app.db.models.grammar import GrammarConcept
    from app.services.atelier import AtelierCorrectionService

    concept = GrammarConcept(
        external_id="FR_TEST_BUILD", name="Avoir for age", level="A1",
        category="Verbs", subskill="avoir_age", core_rule="French gives age with avoir.",
    )
    learner = "Nous sommes cinquante ans."
    target = "Nous avons cinquante ans."
    item = {
        "id": "build", "prompt": "We are 50 years old.", "correct_answer": target,
        "lesson_external_id": "FR_TEST_BUILD", "explanation": "French gives age with avoir, not être.",
    }
    service = AtelierCorrectionService(db_session)
    for language in ("en", "de", "fr"):
        service.explanation_language = language
        erratum = service._recognize_erratum(concept, "word_bank", item, learner, target)
        why = erratum["why_wrong"]
        assert why and learner not in why and target not in why, f"{language}: {why}"
        assert erratum["learner_text"] == learner and erratum["corrected_target"] == target

    # A pick still names the two words: the card has no line to read them from.
    service.explanation_language = "en"
    picked = service._recognize_erratum(concept, "fill", {**item, "choices": ["sommes", "avons"]}, "sommes", "avons")
    # #992: «sommes» for «avons» is now named as another verb (#828: the slip names the
    # right form, so the line before it says only what was chosen).
    assert picked["why_wrong"].startswith("You chose “sommes”."), picked["why_wrong"]
    assert "«sommes» comes from «être»" in picked["why_wrong"] and "«avons»" in picked["why_wrong"], picked["why_wrong"]
