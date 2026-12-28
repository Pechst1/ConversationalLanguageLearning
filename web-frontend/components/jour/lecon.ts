/** Le jour · the sentences an episode practises its rule on, written with `exo`: everything the exercises need follows from the hole and the traps. */
import { sentenceOf } from './pratique';
import type { Day, Exo, FormatRegle } from './types';

type Plus = {
  /** other right answers, whole */
  accept?: string[];
  /** other right words for the hole */
  fill?: string[];
  /** wrong words among the tiles, where they are not the traps */
  spare?: string[];
  /** the infinitive, under the hole */
  verb?: string;
  /** an accent decides: «parle» or «parlé» */
  strict?: boolean;
  /** to judge: shown as it is right */
  juste?: boolean;
};

/** One sentence: `exo('p11:1', 'judge', 'Le feu', 'a commencé', 'ici.', ['est commencé', 'commence'], 'Das Feuer …', 'The fire …')`. The first trap stands in the sentence with the mistake. */
export const exo = (id: string, format: FormatRegle, a: string, w: string, b: string, traps: [string, string], de: string, en: string, plus: Plus = {}): Exo => {
  const fr = sentenceOf({ a, w, b });
  return {
    id, format, a, w, b, fr, traps, spare: plus.spare ?? traps, wrong: sentenceOf({ a, w: traps[0], b }), lie: format === 'judge' && !plus.juste,
    fill: [w, ...(plus.fill ?? [])], accept: [fr, ...(plus.accept ?? [])], strict: plus.strict ?? false, verb: plus.verb ?? null, de, en,
  };
};

/** The lesson of a day for one rule, if it has one. */
export const leconDe = (day: Pick<Day, 'learn'>, unit: string) => (day.learn.lecon?.unit === unit ? day.learn.lecon : null);
