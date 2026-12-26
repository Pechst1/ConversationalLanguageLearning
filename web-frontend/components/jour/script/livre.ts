/**
 * Le jour · the whole season as it is written. The app itself never imports this file: it brings the
 * first week along (index.ts) and fetches the rest (saison.ts), which `scripts/jour-saison.mjs` writes
 * from here into `app/data/jour/saison`. The tests, the voices and the private page read it whole.
 */
import type { Day, T, Version } from '../types';
import { day6 } from './day6';
import { day6b } from './day6b';
import { day7 } from './day7';
import { day7b } from './day7b';
import { day8 } from './day8';
import { day8b } from './day8b';
import { day9 } from './day9';
import { day9b } from './day9b';
import { day10 } from './day10';
import { day10b } from './day10b';
import { JOURS, JOURS_A1, JOURS_B1 } from './index';

export const SAISON = 1;
export const TITRE: T = { fr: 'Les mots d’Odile', de: 'Odiles Wörter', en: 'Odile’s words' };
/** The episodes after the first week, as far as each version is written. */
export const SUITE: Record<Version, Day[]> = { A1: [], A2: [day6, day7, day8, day9, day10], B1: [day6b, day7b, day8b, day9b, day10b] };
export const LIVRE: Record<Version, Day[]> = { A1: JOURS_A1, A2: [...JOURS, ...SUITE.A2], B1: [...JOURS_B1, ...SUITE.B1] };
/** What the app has to be able to do for an episode (`MOTEUR` in texte.ts), where that is more than the first version could. */
export const moteurDe = (n: number): number => (n <= JOURS.length ? 1 : 2);
