import { DEHORS, soirDe } from '../portes';
import type { Day, PorteId, Version } from '../types';
import { day1 } from './day1';
import { day1b } from './day1b';
import { day2 } from './day2';
import { day2b } from './day2b';
import { day3 } from './day3';
import { day3b } from './day3b';
import { day4 } from './day4';
import { day4b } from './day4b';
import { day5 } from './day5';
import { day5b } from './day5b';
import { GUS } from './gus';
import { MARIN } from './marin';
import { ORDINAIRES, ordinaire } from './ordinaire';
import { EXTRA } from './presse';

/** The story, for whoever is finding their first sentences. */
export const JOURS: Day[] = [day1, day2, day3, day4, day5];
/** The same story for whoever can already hold a conversation: same decisions, same endings, other lines. */
export const JOURS_B1: Day[] = [day1b, day2b, day3b, day4b, day5b];

/** What is told behind the doors of the house (portes.ts). */
export const HISTOIRES: Record<PorteId, Day[]> = { gus: GUS, marin: MARIN };

/** Which version a level plays. */
export const versionDe = (band: string | null | undefined): Version => (/^(B|C)/.test(band ?? '') ? 'B1' : 'A2');

/** Any day: the story's five, the ones after it, the evenings behind a door, and 0 for Romy's story on its own. */
export const jourDe = (n: number, version: Version = 'A2'): Day => {
  const soir = soirDe(n);
  return soir ? HISTOIRES[soir.porte][soir.soir - 1] : duJour(n, version);
};
const duJour = (n: number, version: Version): Day => (n < 1 ? EXTRA : (version === 'B1' ? JOURS_B1 : JOURS)[n - 1] ?? ordinaire(n));

/** Where a day's voices are, nearest first: what both versions say is in the first one's file. */
export const paquets = (d: Pick<Day, 'n' | 'voix'>): number[] => (d.voix ? (d.n > DEHORS ? [d.voix] : [d.voix, d.n]) : [paquet(d)]);

/** Which file a day's voices are in (`voice.ts`); 0 is what Romy says every day. */
export const paquet = ({ n, voix }: Pick<Day, 'n' | 'voix'>): number => voix ?? (n <= JOURS.length ? Math.max(0, n) : JOURS.length + 1 + ((n - JOURS.length - 1) % ORDINAIRES.length));
export { ORDINAIRES };
