/* The keepsakes' names and notes, shared by La Collection (Releve.tsx) and the day's
   Done screen (pages/fertig.tsx, issue 1102). */

import type { UserAchievementProgress } from '@/services/api';

import type { ReleveCopy } from './releve-copy';

/* WP-79: the one catalogue (`app/services/achievement.py::CATALOGUE`). Every
   entry is earned from a row the app really writes; a retired key is never
   sent, and an unknown one falls back to a neutral line below.
   The title is the keepsake's name and stays French (WP-82: keepsake titles
   are content); the note under it is chrome and comes from the copy table. */
export const ACHIEVEMENT_COPY: Record<string, { title: string; note: keyof ReleveCopy }> = {
  first_scene: { title: 'Première scène', note: 'note_first_scene' },
  scenes_10: { title: 'Dix scènes', note: 'note_scenes_10' },
  session_streak_3: { title: 'Trois jours de suite', note: 'note_session_streak_3' },
  session_streak_7: { title: 'Une semaine de suite', note: 'note_session_streak_7' },
  session_streak_30: { title: 'Trente jours de suite', note: 'note_session_streak_30' },
  first_letter: { title: 'Première lettre', note: 'note_first_letter' },
  helps_10: { title: 'Un coup de main', note: 'note_helps_10' },
  helps_50: { title: 'L’entraide', note: 'note_helps_50' },
  helps_100: { title: 'Le cœur sur la main', note: 'note_helps_100' },
  words_kept_50: { title: 'Cinquante mots gardés', note: 'note_words_kept_50' },
  first_chapter: { title: 'Premier chapitre bouclé', note: 'note_first_chapter' },
};
export const ACHIEVEMENT_TITLE_FALLBACK = 'Distinction de l’Atelier';

/* The tier is printed as a word beside the reward token — never colour alone. */
export const TIER_LABEL: Record<string, keyof ReleveCopy> = { gold: 'tier_gold', silver: 'tier_silver', bronze: 'tier_bronze' };

/** The keepsakes earned on the learner's own calendar day `now`, newest first.

    Issue 1102 (day-7 walk, 26 Nov 2026): «Une semaine de suite» was awarded silently and
    only found later in the Cahier. Done shows what the day earned, at the moment. */
export function earnedToday(items: UserAchievementProgress[] | null | undefined, now: Date = new Date()): UserAchievementProgress[] {
  const day = now.toDateString();
  return (items || [])
    .filter((item) => item.completed && item.unlocked_at && new Date(item.unlocked_at).toDateString() === day)
    .sort((left, right) => String(right.unlocked_at).localeCompare(String(left.unlocked_at)));
}
