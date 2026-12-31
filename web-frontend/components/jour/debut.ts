/**
 * Le jour · the very first words: what the little exercises of the beginners' sample are made of, and what
 * the director has to know about them. How they look is in Premiers.tsx, their words are in script/day1debut.ts.
 *
 * A step of this kind is `{ do: 'premier', jeu }`. It answers `right/asked` (`3/4`) where there was something to
 * be right about, `oui` where the learner says they have said it, and anything else where neither is counted.
 */
import type { Native, Say, Step, T } from './types';

export type Jeu =
  /** say it along: heard first, then by oneself. No microphone, and nobody checks */
  | {
      type: 'dis'; line: T;
      /** what is really heard, where that is not the line itself (somebody else's name in it) */
      modele?: Pick<Say, 'who' | 'fr'>;
      /** what it is for, in one's own language */
      goal: Native;
      /** only dashes stand there, until it has been said or asked for */
      cache?: boolean;
    }
  /** which letter is written and not heard? One tap a word */
  | { type: 'muettes'; ask: Native; mots: Muette[]; why: Native }
  /** one word after another by ear: which of the two sounds is in it? */
  | { type: 'oreille'; ask: Native; sons: Son[]; /** the sound stands between `*`, and is shown once it is answered */ tours: Array<T & { who?: Say['who']; son: string }> }
  /** a word without a model, in the sentence somebody needs it for; its letters are there for whoever wants them */
  | { type: 'memoire'; goal: Native; a: string; w: string; b: string; tr: Native; /** letters that do not belong to it */ de_trop: string }
  /** a line from before, by ear: now it can be understood */
  | { type: 'rappel'; line: Say; /** who says it is standing there */ la?: boolean; label: Native; ask: Native; ok: Native; not: Native[] }
  /** one rule on one card: two sentences that were heard already, and what happens between them */
  | { type: 'regle'; title: Native; avant: T; apres: T; rule: Native }
  /** the end of the first day: what one can say now. Tomorrow it goes on after it */
  | { type: 'halte'; title: Native; text: Native; phrases: T[] };

/** `mot` stands in `fr` once, and the places in it that nobody hears (none: every letter is heard). */
export type Muette = T & { /** whose recording it is, where it is not the learner's own */ who?: Say['who']; mot: string; muet: number[] };
export type Son = Native & { id: string; /** whose recording it is, where it is not the learner's own */ who?: Say['who']; /** a word that has it, heard before anything is asked */ fr: string; /** what the mouth does */ how: Native };

type Premier = Extract<Step, { do: 'premier' }>;
const jeuDe = (s: Step): Jeu | null => (s.do === 'premier' ? (s as Premier).jeu : null);

/** What was right, out of a component's answer. */
export const points = (reply: string): { right: number; asked: number } | null => {
  const [, right, asked] = /^(\d+)\/(\d+)$/.exec(reply) ?? [];
  return asked ? { right: Number(right), asked: Number(asked) } : null;
};

/** A word that could not be written comes back once at the end of the day; the others do not. */
export const revient = (jeu: Jeu, reply: string): boolean => jeu.type === 'memoire' && reply === '0/1';

/** Whether it has the panel to itself; the others leave the line that was said last beside its speaker. */
export const seul = (jeu: Jeu): boolean => jeu.type !== 'dis' && jeu.type !== 'memoire';

export const halte = (s: Step): boolean => jeuDe(s)?.type === 'halte';
/** The day the step belongs to, where an episode is told over two: from where, and up to where. */
export const tranche = (steps: Step[], i: number): [from: number, to: number] => {
  const from = steps.slice(0, i).reduce((at, s, k) => (halte(s) ? k + 1 : at), 0);
  const to = steps.findIndex((s, k) => k >= i && halte(s));
  return [from, to < 0 ? steps.length : to + 1];
};

/** What is heard in it, for the recordings and the word list. */
export function ditDans(jeu: Jeu): Say[] {
  const me = (t: T & { who?: Say['who'] }): Say => ({ who: t.who ?? 'toi', fr: t.fr.replace(/\*/g, ''), de: t.de, en: t.en });
  switch (jeu.type) {
    case 'dis': return jeu.modele ? [{ ...me(jeu.line), ...jeu.modele }] : [me(jeu.line)];
    case 'muettes': return jeu.mots.map(me);
    case 'oreille': return [...jeu.sons, ...jeu.tours].map(me);
    case 'memoire': return [me({ fr: entiere(jeu), ...jeu.tr })];
    case 'rappel': return [jeu.line];
    case 'regle': return [jeu.avant, jeu.apres].map(me);
    default: return [];
  }
}
/** The sentence with its word in it. */
export const entiere = ({ a, w, b }: { a: string; w: string; b: string }): string => `${a} ${w}${/^[.,…]/.test(b) ? '' : ' '}${b}`.replace(/’ /g, '’').trim();

/** Seconds one takes, besides listening. */
export const DUREE_JEU: Record<Jeu['type'], number> = { dis: 12, muettes: 32, oreille: 40, memoire: 22, rappel: 14, regle: 18, halte: 15 };
