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
  first_letter: { title: 'Première réponse', note: 'note_first_letter' },
  helps_10: { title: 'Un coup de main', note: 'note_helps_10' },
  helps_50: { title: 'L’entraide', note: 'note_helps_50' },
  helps_100: { title: 'Le cœur sur la main', note: 'note_helps_100' },
  words_kept_50: { title: 'Cinquante mots gardés', note: 'note_words_kept_50' },
  first_chapter: { title: 'Premier chapitre bouclé', note: 'note_first_chapter' },
  secret_garder: { title: 'Motus', note: 'note_secret_garder' },
  secret_dire: { title: 'Franc-parler', note: 'note_secret_dire' },
  page_rendre: { title: 'Règle numéro deux', note: 'note_page_rendre' },
  page_lire: { title: 'Entre les lignes', note: 'note_page_lire' },
  fin_bus: { title: 'Terminus', note: 'note_fin_bus' },
  fin_lettre: { title: 'Chère Odile', note: 'note_fin_lettre' },
  fin_cafes: { title: 'Deux cafés', note: 'note_fin_cafes' },
  croissant_couper: { title: 'Moitié-moitié', note: 'note_croissant_couper' },
  croissant_donner: { title: 'Bon appétit', note: 'note_croissant_donner' },
  portrait_attendre: { title: 'Une place au milieu', note: 'note_portrait_attendre' },
  portrait_lila: { title: 'D’abord les mains', note: 'note_portrait_lila' },
  promesse_oui: { title: 'Promis', note: 'note_promesse_oui' },
  promesse_non: { title: 'Parole mesurée', note: 'note_promesse_non' },
  attente_garder: { title: 'Pas aujourd’hui', note: 'note_attente_garder' },
  attente_dire: { title: 'Point final', note: 'note_attente_dire' },
  serment_cafe: { title: 'Un café par mensonge', note: 'note_serment_cafe' },
  serment_un: { title: 'Un seul par jour', note: 'note_serment_un' },
  sel_doux: { title: 'Pas une miette', note: 'note_sel_doux' },
  sel_vrai: { title: 'Le grain de sel', note: 'note_sel_vrai' },
  longue_1: { title: 'Une longue conversation', note: 'note_longue_1' },
  directe_5: { title: 'Du tac au tac', note: 'note_directe_5' },
  longue_10: { title: 'Le panache', note: 'note_longue_10' },
  trouvaille_bouton: { title: 'Un bouton perdu', note: 'note_trouvaille_bouton' },
  trouvaille_ticket: { title: 'Ticket poinçonné', note: 'note_trouvaille_ticket' },
  trouvaille_plume: { title: 'La plume du héron', note: 'note_trouvaille_plume' },
  trouvaille_monocle: { title: 'Un œil de trop', note: 'note_trouvaille_monocle' },
  trouvaille_couronne: { title: 'J’ai la fève !', note: 'note_trouvaille_couronne' },
};
export const ACHIEVEMENT_TITLE_FALLBACK = 'Distinction de l’Atelier';

/* The tier is printed as a word beside the reward token — never colour alone. */
export const TIER_LABEL: Record<string, keyof ReleveCopy> = { commun: 'tier_commun', rare: 'tier_rare', epique: 'tier_epique', legendaire: 'tier_legendaire' };

/** The keepsakes earned on the learner's own calendar day `now`, newest first.

    Issue 1102 (day-7 walk, 26 Nov 2026): «Une semaine de suite» was awarded silently and
    only found later in the Cahier. Done shows what the day earned, at the moment. */
export function earnedToday(items: UserAchievementProgress[] | null | undefined, now: Date = new Date()): UserAchievementProgress[] {
  const day = now.toDateString();
  return (items || [])
    .filter((item) => item.completed && item.unlocked_at && new Date(item.unlocked_at).toDateString() === day)
    .sort((left, right) => String(right.unlocked_at).localeCompare(String(left.unlocked_at)));
}
