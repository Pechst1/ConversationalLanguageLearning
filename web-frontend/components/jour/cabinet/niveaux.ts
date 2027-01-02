/** Le cabinet · the levels of a chapter, and what is remembered of them on this device. A journey is opened once and has all its levels. */
import type { Chapitre, Fassung, Niveau, Voyage } from './types';
import { NIVEAUX } from './types';

/** The numbers its days are known by: five for every chapter, one for every level, none of them a day of the story (carnet.ts).
 * A chapter keeps its number for good, wherever it stands in the journey: new ones are added at the end. */
export const BASE = 960;
const SERIES = ['clous', 'rien', 'paie', 'voix', 'pierres', 'etiquette'] as const;
export type ChapitreId = (typeof SERIES)[number];
export const jourDe = (niveau: Niveau, chapitre: ChapitreId = 'clous'): number => BASE + SERIES.indexOf(chapitre) * NIVEAUX.length + NIVEAUX.indexOf(niveau);

export const ecrits = (c: Chapitre): Niveau[] => NIVEAUX.filter((n) => c.niveaux[n]);
/** The level that is written and nearest to the learner's own; of two the easier one. */
export function conseil(c: Chapitre, niveau?: string | null): Niveau {
  const la = ecrits(c);
  const ici = Math.max(0, NIVEAUX.indexOf((niveau ?? 'B1') as Niveau));
  return la.slice().sort((a, b) => Math.abs(NIVEAUX.indexOf(a) - ici) - Math.abs(NIVEAUX.indexOf(b) - ici) || NIVEAUX.indexOf(a) - NIVEAUX.indexOf(b))[0];
}
export const suivant = (c: Chapitre, n: Niveau): Niveau | null => ecrits(c).find((x) => NIVEAUX.indexOf(x) > NIVEAUX.indexOf(n)) ?? null;

/** The chapter to open the journey at: the first one that has not been played, at any level. */
export const ouvert = (v: Voyage, m: Memoire): Chapitre => v.chapitres.find((c) => ecrits(c).some((n) => reprise(c, n, m))) ?? v.chapitres.find((c) => !ecrits(c).some((n) => m.fait[cle(c, n)])) ?? v.chapitres[0];
/** The next chapter that is written and not yet played at this level. */
export const prochain = (v: Voyage, c: Chapitre, n: Niveau, m: Memoire): Chapitre | null => v.chapitres.slice(v.chapitres.indexOf(c) + 1).find((x) => x.niveaux[n] && !m.fait[cle(x, n)]) ?? null;

/** `fait` and `at` by chapter and level; `dit` are the learner's own sentences; `chosen` what was bet and decided. */
export type Memoire = { v: 1; fait: Record<string, string>; at: Record<string, number>; dit: Record<string, string>; chosen: Record<string, string> };
export const VIDE: Memoire = { v: 1, fait: {}, at: {}, dit: {}, chosen: {} };
export const cle = (c: Chapitre, n: Niveau): string => `${c.id}.${n}`;
const KEY = 'atelier.jour.cabinet.v1';
export type Tiroir = { lire: () => Memoire; ecrire: (m: Memoire) => void };
const livre = <V,>(x: unknown): Record<string, V> => (x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, V> : {});
/** What is kept, whatever became of it. */
export function relire(text: string | null): Memoire {
  try {
    const m = JSON.parse(text ?? 'null') as Partial<Memoire> | null;
    return m?.v === 1 ? { v: 1, fait: livre(m.fait), at: livre(m.at), dit: livre(m.dit), chosen: livre(m.chosen) } : VIDE;
  } catch { return VIDE; }
}
/** Where a level goes on. Its text may have become shorter since: then it starts again. */
export function reprise(c: Chapitre, n: Niveau, m: Memoire): number {
  const at = m.at[cle(c, n)];
  return Number.isInteger(at) && at > 0 && at < (c.niveaux[n]?.day.steps.length ?? 0) ? at : 0;
}
export const telephone: Tiroir = {
  lire: () => { try { return relire(window.localStorage.getItem(KEY)); } catch { return VIDE; } },
  ecrire: (m) => { try { window.localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* it is simply not remembered */ } },
};
/** What one level finds is kept for good; the other levels' finds are empty frames until they are played. */
export const trouvees = (c: Chapitre, m: Memoire): Array<{ niveau: Niveau; fassung: Fassung; fait: boolean }> => ecrits(c).map((niveau) => ({ niveau, fassung: c.niveaux[niveau] as Fassung, fait: Boolean(m.fait[cle(c, niveau)]) }));
