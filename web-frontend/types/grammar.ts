export interface GrammarConcept {
    id: number;
    name: string;
    level: string;
    category?: string;
    description?: string;
    examples?: string;
    difficulty_order: number;
}

export interface GrammarProgress {
    concept_id: number;
    concept_name: string;
    concept_level: string;
    score: number;
    reps: number;
    state: string;
    state_label: string;
    notes?: string;
    last_review?: string;
    next_review?: string;
}

export interface GrammarSummary {
    total_concepts: number;
    started: number;
    due_today: number;
    new_available: number;
    state_counts: Record<string, number>;
    level_counts: Record<string, number>;
}

// Exercise types
export interface GrammarExercise {
    type: 'fill_blank' | 'translation' | 'error_correction' | 'sentence_build' | 'context' | 'open';
    instruction: string;
    prompt: string;
    hint?: string;
    correct_answer?: string;
    explanation?: string;
}

export interface ExerciseResult {
    exercise_index: number;
    is_correct: boolean;
    user_answer: string;
    correct_answer: string;
    feedback: string;
    points: number;
}

export interface ExerciseSession {
    concept_id: number;
    concept_name: string;
    level: string;
    exercises: GrammarExercise[];
}

export interface CheckAnswersResponse {
    results: ExerciseResult[];
    total_score: number;
    overall_feedback: string;
    tips: string[];
}

// Chapter Grammar Integration types
export interface ChapterGrammarConcept {
    id: number;
    name: string;
    level: string;
    category?: string;
    description?: string;
    visualization_type?: string;
    state: string;
    score: number;
    reps: number;
    is_due: boolean;
}
