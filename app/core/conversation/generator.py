"""Conversation turn generation utilities."""
from __future__ import annotations

from collections.abc import Iterable, Sequence
from dataclasses import dataclass
from typing import TYPE_CHECKING, Literal

from loguru import logger

from app.core.conversation.prompts import build_few_shot_examples, build_system_prompt
from app.db.models.error import UserError
from app.db.models.user import User
from app.db.models.vocabulary import VocabularyWord
from app.services.auto_context_service import SessionContext  # [NEW]
from app.services.chrome_language import user_mother_tongue_raw
from app.services.llm_service import LLMResult
from app.services.progress import ProgressService, QueueItem

if TYPE_CHECKING:
    from app.db.models.grammar import GrammarConcept, UserGrammarProgress

ConversationRole = Literal["user", "assistant"]


@dataclass(slots=True)
class ConversationHistoryMessage:
    """Minimal representation of a conversation message."""

    role: ConversationRole
    content: str


@dataclass(slots=True)
class TargetWord:
    """Metadata about a vocabulary word targeted during generation."""

    id: int
    surface: str
    translation: str | None
    is_new: bool


@dataclass(slots=True)
class ConversationPlan:
    """Breakdown of review and new vocabulary to weave into the response."""

    queue_items: Sequence[QueueItem]
    review_targets: list[TargetWord]
    new_targets: list[TargetWord]

    @property
    def target_words(self) -> list[TargetWord]:
        """Return ordered collection of all target words."""

        return [*self.review_targets, *self.new_targets]


@dataclass(slots=True)
class GeneratedTurn:
    """Structured payload returned after generating an assistant response."""

    text: str
    plan: ConversationPlan
    llm_result: LLMResult


class ConversationGenerator:
    """High-level orchestration for generating LLM-backed conversation turns."""

    def __init__(
        self,
        *,
        progress_service: ProgressService,
        llm_service,
        target_limit: int = 8,
        review_ratio: float = 0.6,
        max_history_messages: int = 6,
        default_temperature: float = 0.65,
        max_tokens: int = 450,
    ) -> None:
        self.progress_service = progress_service
        self.llm_service = llm_service
        self.target_limit = max(0, target_limit)
        self.review_ratio = max(0.0, min(review_ratio, 1.0))
        self.max_history_messages = max_history_messages
        self.default_temperature = default_temperature
        self.max_tokens = max_tokens

    # ------------------------------------------------------------------
    # Fallback helpers
    # ------------------------------------------------------------------
    def _truncate_text(self, value: str, *, limit: int = 160) -> str:
        """Compact user text for insertion into template replies."""

        compact = " ".join(value.split())
        if len(compact) <= limit:
            return compact
        return f"{compact[: limit - 3]}..."

    def _last_user_message(self, history: Sequence[ConversationHistoryMessage]) -> str:
        for message in reversed(history):
            if message.role == "user" and message.content:
                return message.content
        return ""

    def _build_template_reply(
        self,
        *,
        plan: ConversationPlan,
        history: Sequence[ConversationHistoryMessage],
        style: str,
        user: User,
        topic: str | None,
        error: Exception,
    ) -> LLMResult:
        tone_map = {
            "casual": "Salut ! Merci pour ton message.",
            "tutor": "Merci pour ton message, continuons ensemble.",
            "exam-prep": "C'est une bonne preparation, restons concentres.",
            "business": "Merci pour cette information, travaillons sur ton francais professionnel.",
            "storytelling": "Continuons notre histoire ensemble.",
            "dialogue": "Content de discuter avec toi !",
            "debate": "Merci pour ton point de vue, debattons-en.",
            "tutorial": "Voici une petite explication pour avancer.",
        }
        opener = tone_map.get(style.lower(), "Merci pour ton message !")

        last_user_text = self._last_user_message(history)
        lines: list[str] = [opener]
        if topic:
            lines.append(f"Le sujet de la fois: {topic}.")
        if last_user_text:
            lines.append(f"Tu as mentionne: \"{self._truncate_text(last_user_text)}\".")

        targets = plan.target_words
        if targets:
            formatted_targets: list[str] = []
            example_sentences: list[str] = []
            for target in targets:
                translation = f" ({target.translation})" if target.translation else ""
                descriptor = "nouveau" if target.is_new else "en revision"
                formatted_targets.append(f"{target.surface}{translation} [{descriptor}]")
            lines.append("Concentrons-nous sur les mots suivants: " + ", ".join(formatted_targets) + ".")

            for target in targets[:2]:
                translation = f" ({target.translation})" if target.translation else ""
                example_sentences.append(
                    f"Essaie une phrase avec \"{target.surface}\"{translation} liee a ta situation."
                )
            if example_sentences:
                lines.append("Par exemple: " + " ".join(example_sentences))
            lines.append("Peux-tu repondre en utilisant au moins l'un de ces mots ?")
        else:
            lines.append("Continuons a discuter pour pratiquer ton francais." )
            lines.append("Ajoute un ou deux details de plus dans ta prochaine reponse.")

        lines.append("A toi !")
        reply_text = " ".join(lines)

        logger.warning(
            "LLM generation unavailable, using template reply",
            provider_error=type(error).__name__,
        )

        return LLMResult(
            provider="template",
            model="rule-based",
            content=reply_text,
            prompt_tokens=0,
            completion_tokens=0,
            total_tokens=0,
            cost=0.0,
            raw_response={
                "fallback": True,
                "error_type": type(error).__name__,
                "error_message": str(error),
            },
        )

    # ------------------------------------------------------------------
    # Vocabulary planning helpers
    # ------------------------------------------------------------------
    def _select_queue_items(
        self,
        *,
        user: User,
        dynamic_limit: int | None = None,
        dynamic_review_ratio: float | None = None,
        new_word_budget: int | None = None,
        exclude_ids: set[int] | None = None,
        direction: str | None = None,
        deck_name: str | None = None,
    ) -> list[QueueItem]:
        """Return queue entries prioritizing reviews before new vocabulary."""

        effective_limit = dynamic_limit if dynamic_limit is not None else self.target_limit
        effective_ratio = (
            max(0.0, min(dynamic_review_ratio, 1.0))
            if dynamic_review_ratio is not None
            else self.review_ratio
        )

        if effective_limit == 0:
            return []

        queue = list(
            self.progress_service.get_learning_queue(
                user=user,
                limit=effective_limit,
                new_word_budget=new_word_budget,
                exclude_ids=exclude_ids,
                direction=direction,
                deck_name=deck_name,
            )
        )
        if not queue:
            exclude_set = exclude_ids or set()
            fallback_words = self.progress_service.sample_vocabulary(
                user=user,
                limit=effective_limit,
                exclude_ids=exclude_set,
                direction=direction,
                deck_name=deck_name,
            )
            # If exclusions resulted in no fallback items, retry once without exclusions
            if not fallback_words and exclude_set:
                logger.debug("Retrying sample_vocabulary without exclusions.")
                fallback_words = self.progress_service.sample_vocabulary(
                    user=user,
                    limit=effective_limit,
                    exclude_ids=set(),
                    direction=direction,
                    deck_name=deck_name,
                )
            return [QueueItem(word=word, progress=None, is_new=True) for word in fallback_words]

        due_items = [item for item in queue if not item.is_new]
        new_items = [item for item in queue if item.is_new]

        desired_reviews = int(round(effective_limit * effective_ratio))
        desired_reviews = max(0, min(desired_reviews, len(due_items)))

        selected: list[QueueItem] = due_items[:desired_reviews]

        remaining = effective_limit - len(selected)
        if remaining > 0 and new_items:
            selected.extend(new_items[:remaining])

        remaining = effective_limit - len(selected)
        if remaining > 0:
            for item in due_items[desired_reviews:]:
                selected.append(item)
                if len(selected) >= effective_limit:
                    break

        if len(selected) < effective_limit:
            for item in new_items:
                selected.append(item)
                if len(selected) >= effective_limit:
                    break

        seen: set[int] = set()
        ordered: list[QueueItem] = []
        for item in selected:
            word_id = item.word.id
            if word_id in seen:
                continue
            ordered.append(item)
            seen.add(word_id)
            if len(ordered) >= effective_limit:
                break

        logger.debug(
            "Selected queue items",
            total=len(ordered),
            review_count=sum(1 for item in ordered if not item.is_new),
            new_count=sum(1 for item in ordered if item.is_new),
        )
        return ordered

    def _build_plan(self, queue_items: Sequence[QueueItem]) -> ConversationPlan:
        """Transform queue items into a conversation plan."""

        review_targets: list[TargetWord] = []
        new_targets: list[TargetWord] = []
        for item in queue_items:
            word = item.word
            translation = word.english_translation
            if word.direction == "fr_to_de":
                translation = word.german_translation or translation
            elif word.direction == "de_to_fr":
                translation = word.french_translation or translation
            metadata = TargetWord(
                id=word.id,
                surface=word.word,
                translation=translation,
                is_new=item.is_new,
            )
            if item.is_new:
                new_targets.append(metadata)
            else:
                review_targets.append(metadata)

        plan = ConversationPlan(
            queue_items=tuple(queue_items),
            review_targets=review_targets,
            new_targets=new_targets,
        )
        logger.debug(
            "Built conversation plan",
            total=len(plan.target_words),
            review=len(plan.review_targets),
            new=len(plan.new_targets),
        )
        return plan

    # ------------------------------------------------------------------
    # Prompt preparation helpers
    # ------------------------------------------------------------------
    def _build_engagement_directive(
        self,
        *,
        history: Sequence[ConversationHistoryMessage],
        style: str,
    ) -> list[str]:
        """Build pacing instructions so the conversation stays dynamic."""

        user_turns = sum(1 for message in history if message.role == "user")
        last_assistant = next(
            (message.content for message in reversed(history) if message.role == "assistant" and message.content),
            "",
        )
        last_opening = " ".join(last_assistant.split()[:6]).strip()

        if user_turns <= 1:
            phase = "HOOK"
            instruction = "Start with a vivid detail or curious question tied to the learner's last message."
        elif user_turns <= 3:
            phase = "DEEPEN"
            instruction = "Raise specificity: ask for reasons, comparisons, or a concrete personal example."
        elif user_turns <= 5:
            phase = "TWIST"
            instruction = "Introduce a new angle or mild tension so the exchange does not become repetitive."
        else:
            phase = "PAYOFF"
            instruction = "Acknowledge progress briefly, then offer a clear challenge or decision to keep momentum."

        lines = [
            "ENGAGEMENT PACING:",
            f"- Current phase: {phase}",
            f"- {instruction}",
            "- End with one clear next action for the learner (question, choice, or mini-task).",
        ]
        if last_opening:
            lines.append(
                f"- Avoid repeating the previous assistant opening words: \"{last_opening}\"."
            )
        if style in {"storytelling", "roleplay", "dialogue"}:
            lines.append("- Keep the scene moving; do not stay in static small talk.")
        return lines

    def _build_target_context(
        self,
        *,
        plan: ConversationPlan,
        history: Sequence[ConversationHistoryMessage],
        style: str,
        learner_level: str,
        user: User,
        topic: str | None = None,
        scenario: str | None = None,
        due_errors: Sequence[UserError] | None = None,
        due_grammar: Sequence[tuple[GrammarConcept, UserGrammarProgress | None]] | None = None,
        scenario_context: str | None = None,
    ) -> str:
        """Return a context block describing vocabulary and learner profile."""

        lines: list[str] = [
            f"Learner proficiency level: {learner_level}",
            f"Learner native language: {user_mother_tongue_raw(user) or 'unknown'}",
        ]

        if due_errors:
            # Limit to top 3 most problematic errors for focus
            prioritized_errors = list(due_errors)[:3]
            lines.append("")
            lines.append("PRIORITY ERROR CORRECTION (These are the learner's most persistent mistakes):")
            lines.append("Construct your response to naturally require correct usage of these patterns:")
            for err in prioritized_errors:
                lapses_info = f"[{err.lapses or 0} lapses, {err.reps or 0} reviews]" if err.lapses or err.reps else ""
                lines.append(
                    f"- {err.error_category}: {err.error_pattern} {lapses_info}"
                )
                lines.append(f"  Context: '{err.context_snippet}' → Correct: '{err.correction}'")

        # Add grammar concepts due for practice
        if due_grammar:
            lines.append("")
            lines.append("GRAMMAR FOCUS (Practice these concepts naturally in conversation):")
            for concept, progress in due_grammar[:2]:  # Limit to 2 concepts
                state_info = f" [{progress.state}]" if progress else " [new]"
                lines.append(f"- {concept.name} ({concept.level}){state_info}")
                if concept.description:
                    lines.append(f"  Description: {concept.description[:100]}..." if len(concept.description or "") > 100 else f"  Description: {concept.description}")
                if concept.examples:
                    # Show first example if available
                    lines.append(f"  Example usage: {concept.examples[:80]}..." if len(concept.examples or "") > 80 else f"  Example: {concept.examples}")
            primary_concept, _ = due_grammar[0]
            lines.append("")
            lines.append("GRAMMAR EXECUTION REQUIREMENT:")
            lines.append(
                f"- In this turn, include one natural prompt that requires the learner to use '{primary_concept.name}'."
            )
            lines.append(
                "- Keep it conversational: embed the drill inside the discussion, not as a standalone test."
            )

        if topic:
            lines.append(f"Conversation topic: {topic}")
        if scenario:
            lines.append(f"CURRENT SCENARIO: {scenario}")
        if scenario_context:
            lines.append(scenario_context)

        lines.append("")
        lines.extend(self._build_engagement_directive(history=history, style=style))

        lines.append("")
        lines.append("Target vocabulary for this turn:")

        if plan.target_words:
            if plan.review_targets:
                lines.append("Review targets:")
                lines.extend(
                    f"- {target.surface} — {target.translation or 'no translation available'}"
                    for target in plan.review_targets
                )
            if plan.new_targets:
                lines.append("New targets:")
                lines.extend(
                    f"- {target.surface} — {target.translation or 'no translation available'}"
                    for target in plan.new_targets
                )
        else:
            lines.append("- No explicit targets; continue natural conversation.")

        context = "\n".join(lines)
        logger.debug("Built target context", target_count=len(plan.target_words))
        return context

    def _prepare_history(self, history: Sequence[ConversationHistoryMessage]) -> list[dict[str, str]]:
        """Trim and format chat history for the LLM payload."""

        if not history:
            return []

        trimmed = history[-self.max_history_messages :]
        formatted = [{"role": message.role, "content": message.content} for message in trimmed]
        logger.debug("Prepared history", provided=len(history), used=len(formatted))
        return formatted

    def _build_messages(
        self,
        *,
        plan: ConversationPlan,
        style: str,
        history: Sequence[ConversationHistoryMessage] = (),
        learner_level: str,
        user: User,
        topic: str | None = None,
        scenario: str | None = None,
        due_errors: Sequence[UserError] | None = None,
        due_grammar: Sequence[tuple[GrammarConcept, UserGrammarProgress | None]] | None = None,
        scenario_context: str | None = None,
    ) -> list[dict[str, str]]:
        """Assemble the chat completion payload."""

        target_context = self._build_target_context(
            plan=plan,
            history=history,
            style=style,
            learner_level=learner_level,
            user=user,
            topic=topic,
            scenario=scenario,
            due_errors=due_errors,
            due_grammar=due_grammar,
            scenario_context=scenario_context,
        )
        context_message = {"role": "system", "content": target_context}

        vocabulary_terms = [target.surface for target in plan.target_words]
        few_shot = build_few_shot_examples(vocabulary_terms, learner_level, topic)
        history_messages = self._prepare_history(history)

        messages = [context_message, *few_shot, *history_messages]
        logger.debug("Built message payload", message_count=len(messages))
        return messages

    def generate_turn_with_context(
        self,
        *,
        user: User,
        learner_level: str,
        style: str,
        session_capacity: dict,
        history: Sequence[ConversationHistoryMessage] | None = None,
        temperature: float | None = None,
        review_focus: float | None = None,
        topic: str | None = None,
        exclude_ids: set[int] | None = None,
        anki_direction: str | None = None,
        scenario: str | None = None,
        due_errors: Sequence[UserError] | None = None,
        due_grammar: Sequence[tuple[GrammarConcept, UserGrammarProgress | None]] | None = None,
        scenario_context: str | None = None,
        session_context: SessionContext | None = None,  # [NEW]
        deck_name: str | None = None,
    ) -> GeneratedTurn:
        """Generate a turn while respecting the adaptive session context."""

        history = history or ()
        total_capacity = max(0, int(session_capacity.get("total_capacity", self.target_limit)))
        words_per_turn = max(0, int(session_capacity.get("words_per_turn", self.target_limit)))
        words_per_turn = min(words_per_turn, self.target_limit)

        adaptive_ratio = self.progress_service.calculate_adaptive_review_ratio(
            user.id,
            direction=anki_direction,
            deck_name=deck_name,
        )
        if review_focus is not None:
            adaptive_ratio = max(0.0, min(1.0, (adaptive_ratio + review_focus) / 2))
        new_budget = self.progress_service.calculate_new_word_budget(
            user.id,
            total_capacity,
            direction=anki_direction,
            deck_name=deck_name,
        )
        queue_items = self._select_queue_items(
            user=user,
            dynamic_limit=words_per_turn,
            dynamic_review_ratio=adaptive_ratio,
            new_word_budget=new_budget,
            exclude_ids=exclude_ids,
            direction=anki_direction,
            deck_name=deck_name,
        )

        if not queue_items and deck_name:
            logger.info(
                "Deck-scoped vocabulary unavailable, falling back to generic target-language queue",
                user_id=str(user.id),
                deck_name=deck_name,
            )
            queue_items = self._select_queue_items(
                user=user,
                dynamic_limit=words_per_turn,
                dynamic_review_ratio=adaptive_ratio,
                new_word_budget=new_budget,
                exclude_ids=exclude_ids,
                direction=anki_direction,
            )

        logger.info(
            "Adaptive queue calculated",
            user_id=str(user.id),
            performance=adaptive_ratio,
            review_ratio=adaptive_ratio,
            new_budget=new_budget,
            capacity=total_capacity,
        )

        plan = self._build_plan(queue_items)
        messages = self._build_messages(
            plan=plan,
            style=style,
            history=history,
            learner_level=learner_level,
            user=user,
            topic=topic,
            scenario=scenario,
            due_errors=due_errors,
            due_grammar=due_grammar,
            scenario_context=scenario_context,
        )

        system_prompt = build_system_prompt(style, learner_level)

        # [NEW] Inject auto-context signals (Time of day, rich style instructions, news)
        if session_context:
            system_prompt += "\n\n" + session_context.to_system_prompt_addition()

        if scenario:
            system_prompt += f"\n\nROLEPLAY SCENARIO: {scenario}\nAct exclusively as a character in this setting. Do not break character."
        applied_temperature = temperature if temperature is not None else self.default_temperature

        # Reduce token limit for speaking_first mode to keep responses short
        effective_max_tokens = self.max_tokens
        if style == "speaking_first":
            effective_max_tokens = 200  # Much shorter for voice responses

        try:
            result = self.llm_service.generate_chat_completion(
                messages,
                temperature=applied_temperature,
                max_tokens=effective_max_tokens,
                system_prompt=system_prompt,
            )
        except Exception as exc:  # pragma: no cover - defensive fallback for offline dev
            result = self._build_template_reply(
                plan=plan,
                history=history,
                style=style,
                user=user,
                topic=topic,
                error=exc,
            )

        generated = GeneratedTurn(text=result.content, plan=plan, llm_result=result)
        logger.info(
            "Generated conversation turn",
            style=style,
            tokens=result.total_tokens,
            target_count=len(plan.target_words),
            adaptive_ratio=adaptive_ratio,
            new_budget=new_budget,
            requested_review_focus=review_focus,
        )
        return generated

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------
    def generate_turn(
        self,
        *,
        user: User,
        learner_level: str,
        style: str,
        history: Sequence[ConversationHistoryMessage] | None = None,
        temperature: float | None = None,
        topic: str | None = None,
        exclude_ids: set[int] | None = None,
        deck_name: str | None = None,
    ) -> GeneratedTurn:
        """Generate the next assistant response."""

        history = history or ()
        fallback_capacity = {
            "estimated_turns": 1,
            "words_per_turn": self.target_limit,
            "total_capacity": max(self.target_limit, 0),
        }
        return self.generate_turn_with_context(
            user=user,
            learner_level=learner_level,
            style=style,
            session_capacity=fallback_capacity,
            history=history,
            temperature=temperature,
            topic=topic,
            exclude_ids=exclude_ids,
            deck_name=deck_name,
        )


def iter_target_vocabulary(plan: ConversationPlan) -> Iterable[VocabularyWord]:
    """Yield :class:`VocabularyWord` instances referenced in the plan."""

    for item in plan.queue_items:
        yield item.word


__all__ = [
    "ConversationGenerator",
    "ConversationHistoryMessage",
    "ConversationPlan",
    "GeneratedTurn",
    "TargetWord",
    "iter_target_vocabulary",
]
