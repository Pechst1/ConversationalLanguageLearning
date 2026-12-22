/** Short names for writing a day by hand: `G('Il vend !', 'Er verkauft!', 'He’s selling!', 'panique')`. */
import type { ExpressionId, GestureId } from '@/components/cast/vivant/kit';

import type { Native, Say, T, Tip, Who } from '../types';

const voice = (who: Who) => (fr: string, de: string, en: string, face?: ExpressionId, act?: GestureId): Say => ({ who, fr, de, en, ...(face ? { face } : {}), ...(act ? { act } : {}) });

export const G = voice('gus');
export const N = voice('marin');
export const L = voice('lila');
export const X = voice('margaux');
export const M = voice('marchand');
export const C = voice('camille');
export const O = voice('odile');
export const R = voice('romy');
/** the learner, in a sentence of the script */
export const V = voice('toi');

export const n = (de: string, en: string): Native => ({ de, en });
export const t = (fr: string, de: string, en: string): T => ({ fr, de, en });
/** The French with the part that matters between `*`, then why. */
export const tip = (fr: string, de: string, en: string): Tip => ({ fr, de, en });
