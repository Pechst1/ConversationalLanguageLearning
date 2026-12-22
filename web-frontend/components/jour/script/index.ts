import type { Day } from '../types';
import { day1 } from './day1';
import { day2 } from './day2';
import { day3 } from './day3';
import { day4 } from './day4';
import { day5 } from './day5';
import { ORDINAIRES, ordinaire } from './ordinaire';
import { EXTRA } from './presse';

/** The story. */
export const JOURS: Day[] = [day1, day2, day3, day4, day5];

/** Any day: the story's five, the ones after it, and 0 for Romy's story on its own. */
export const jourDe = (n: number): Day => (n < 1 ? EXTRA : JOURS[n - 1] ?? ordinaire(n));

/** Which file a day's voices are in (`voice.ts`); 0 is what Romy says every day. */
export const paquet = (n: number): number => (n <= JOURS.length ? Math.max(0, n) : JOURS.length + 1 + ((n - JOURS.length - 1) % ORDINAIRES.length));
export { ORDINAIRES };
