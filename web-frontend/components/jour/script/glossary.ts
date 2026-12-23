import type { Lang } from '../types';

import words from './words.json';

const WORDS = words as unknown as Record<string, [de: string, en: string]>;

/** The word as it is looked up: small letters, no punctuation, straight apostrophes. */
export const key = (w: string) => w.toLowerCase().replace(/[’‘]/g, "'").replace(/^[«"(…\s]+|[».,!?…:;")\s]+$/g, '').trim();

/** The words of an episode that came from the server (saison.ts). */
export const ajouterMots = (more: Record<string, [de: string, en: string]>): void => { Object.assign(WORDS, more); };

/** Words of today's true story, as Romy's desk explains them: in the learner's own language only. */
const presse = new Map<string, string>();
export const expliquer = (fr: string, means: string): void => {
  const k = key(fr.replace(/^(les|le|la|une|un|des) |^l['’]/i, ''));
  if (k && !k.includes(' ')) presse.set(k, means);
};

/** What a word means here; `l'heure` is found whole or as `heure`. */
export function gloss(word: string, lang: Lang): string | null {
  const k = key(word);
  if (!k) return null;
  const hit = WORDS[k] ?? WORDS[k.replace(/^[a-zà-ÿ]{1,2}'/, '')];
  return (hit ? hit[lang === 'de' ? 0 : 1] : presse.get(k) ?? presse.get(k.replace(/^[a-zà-ÿ]{1,2}'/, ''))) || null;
}
