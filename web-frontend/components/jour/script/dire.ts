/** Short names for writing a day by hand: `G('Il vend !', 'Er verkauft!', 'He’s selling!', 'panique')`. */
import type { ExpressionId, GestureId } from '@/components/cast/vivant/kit';

import type { Day, Native, Say, T, Tip, Who } from '../types';

const voice = (who: Who) => (fr: string, de: string, en: string, face?: ExpressionId, act?: GestureId): Say => ({ who, fr, de, en, ...(face ? { face } : {}), ...(act ? { act } : {}) });

export const G = voice('gus');
export const N = voice('marin');
export const L = voice('lila');
export const X = voice('margaux');
export const M = voice('marchand');
export const C = voice('camille');
export const O = voice('odile');
export const R = voice('romy');
export const U = voice('lucien');
/** Bastien Roux, who buys houses */
export const B = voice('roux');
/** the learner, in a sentence of the script */
export const V = voice('toi');

export const n = (de: string, en: string): Native => ({ de, en });
export const t = (fr: string, de: string, en: string): T => ({ fr, de, en });
/** A question turned round, as it is written and as it can be laid: the tiles have no hyphen, and it counts either way. */
export const tiret = (fr: string): string[] => [fr, fr.replace(/-(?=(je|tu|vous)\b)/g, ' ')];
/** The French with the part that matters between `*`, then why. */
export const tip = (fr: string, de: string, en: string): Tip => ({ fr, de, en });

type StepLike = Day['steps'][number];
type Kind<K extends StepLike['do']> = Extract<StepLike, { do: K }>;
const every = (steps: StepLike[]): StepLike[] => steps.flatMap((s) => (s.do === 'when' ? [s, ...every(s.then), ...every(s.else)] : [s]));
/** The step of that kind in the other version of the day, for what is the same in both (a clue, a bet). */
export const pareil = <K extends StepLike['do']>(day: Day, kind: K, which: number | ((s: Kind<K>) => boolean) = 0): Kind<K> => {
  const found = every(day.steps).filter((s): s is Kind<K> => s.do === kind);
  const step = typeof which === 'number' ? found[which] : found.find(which);
  if (!step) throw new Error(`day ${day.n} has no such ${kind}`);
  return step;
};
/** A turn of a talk, with what the learner's sentence can mean and what is written as an answer. */
export const entend = (day: Day, key: string, turn: number) => {
  const { hears, other } = pareil(day, 'free', (s) => s.talk?.[0] === key && s.talk[1] === turn);
  return { hears, other };
};
