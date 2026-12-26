"""Service for generating automated context for 'Zero Decision' sessions."""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Literal

ConversationStyle = Literal["casual", "interviewer", "debate", "storytelling"]

@dataclass
class SessionContext:
    """Rich context payload for driving the session generation."""
    
    time_of_day: str  # e.g. "morning", "afternoon", "evening", "late_night"
    style: ConversationStyle
    greeting_focused: bool = True
    suggested_topic: str | None = None
    news_digest: str | None = None
    due_errors: list[str] = field(default_factory=list)
    due_words: list[str] = field(default_factory=list)
    
    def to_system_prompt_addition(self) -> str:
        """Convert context into a system prompt segment."""
        lines = []
        
        # Style instruction
        style_prompts = {
            "casual": "Adopt a casual, friendly persona like a close friend. Use informal language (tu) unless specified otherwise. Be chatty and warm.",
            "interviewer": "Adopt a curious, interviewer persona. Ask thoughtful questions about the user's life, opinions, and experiences. Keep the spotlight on them.",
            "debate": "Adopt a playful, slightly contrarian persona. Gently challenge the user's opinions to provoke reasoning and explanation. Keep it lighthearted/friendly.",
            "storytelling": "Adopt a storytelling persona. Start by setting a small narrative scene or asking user to contribute to a story. Be imaginative."
        }
        lines.append(f"STYLE: {style_prompts.get(self.style, style_prompts['casual'])}")
        
        # Time context
        lines.append(f"CURRENT CONTEXT: It is {self.time_of_day}. Adjust your greeting and initial small talk to fit this time.")
        
        if self.news_digest:
            lines.append(f"CURRENT EVENTS: Here is a digest of recent news relevant to the user:\n{self.news_digest}\nYou may reference these naturally if relevant.")

        if self.suggested_topic:
            lines.append(f"SUGGESTED TOPIC: Start the conversation around '{self.suggested_topic}' unless the learner steers elsewhere.")

        if self.due_words or self.due_errors:
            lines.append("\nLEARNING FOCUS:")
            if self.due_words:
                words_str = ", ".join(self.due_words)
                lines.append(f"- Target Vocabulary: Incorporate these words naturally: {words_str}")
            if self.due_errors:
                errors_str = "; ".join(self.due_errors)
                lines.append(f"- Correction Focus: Help the user avoid these previous errors: {errors_str}")

        return "\n".join(lines)
