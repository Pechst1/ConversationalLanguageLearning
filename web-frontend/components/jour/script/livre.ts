/**
 * Le jour · the whole season as it is written. The app itself never imports this file: it brings the
 * first week along (index.ts) and fetches the rest (saison.ts), which `scripts/jour-saison.mjs` writes
 * from here into `app/data/jour/saison`. The tests, the voices and the private page read it whole.
 */
import type { Day, T, Version } from '../types';
import { day2a } from './day2a';
import { day3a } from './day3a';
import { day4a } from './day4a';
import { day5a } from './day5a';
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
import { day11 } from './day11';
import { day11b } from './day11b';
import { day12 } from './day12';
import { day12b } from './day12b';
import { day13 } from './day13';
import { day13b } from './day13b';
import { day14 } from './day14';
import { day14b } from './day14b';
import { day15 } from './day15';
import { day15b } from './day15b';
import { JOURS, JOURS_A1, JOURS_B1 } from './index';

export const SAISON = 1;
export const TITRE: T = { fr: 'Les mots d’Odile', de: 'Odiles Wörter', en: 'Odile’s words' };
/** The episodes after the first week, as far as each version is written. */
export const SUITE: Record<Version, Day[]> = { A1: [], A2: [day6, day7, day8, day9, day10, day11, day12, day13, day14, day15], B1: [day6b, day7b, day8b, day9b, day10b, day11b, day12b, day13b, day14b, day15b] };
export const LIVRE: Record<Version, Day[]> = { A1: JOURS_A1, A2: [...JOURS, ...SUITE.A2], B1: [...JOURS_B1, ...SUITE.B1] };
/**
 * Written, and not recorded yet. Without its voices an episode has gaps: what has to be understood by ear stays silent.
 * So these are not in the season: `scripts/jour-saison.mjs` does not write them, the server does not name them and no
 * phone can open them. The tests hold them to every promise but the voices. To bring a week in: record it
 * (`node scripts/jour-lines.mjs attente` lists its lines), move it to `SUITE`, and write the season.
 * The first week at A1 comes with the app: its episodes move to `JOURS_A1` (index.ts), and `A1_ECRITS` (carnet.ts) counts them.
 */
export const ATTENTE: Record<Version, Day[]> = { A1: [day2a, day3a, day4a, day5a], A2: [], B1: [] };
/** Everything that is written, whether it can be heard yet or not. */
export const ECRITS: Record<Version, Day[]> = { A1: [...LIVRE.A1, ...ATTENTE.A1], A2: [...LIVRE.A2, ...ATTENTE.A2], B1: [...LIVRE.B1, ...ATTENTE.B1] };
/** What the app has to be able to do for an episode (`MOTEUR` in texte.ts), where that is more than the first version could. */
export const moteurDe = (n: number): number => (n <= JOURS.length ? 1 : n <= 10 ? 2 : 3);
