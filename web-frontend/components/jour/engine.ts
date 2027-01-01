/**
 * Le jour · the pure half: what counts as right, how words become tiles, what comes back later.
 */
import { CAST_NAMES } from '@/lib/generated/cast';

import { DUREE_JEU, ditDans, tranche } from './debut';
import { dits } from './mouvement/essai';
import drills from './script/drills.json';
import type { Day, Say, Step, T } from './types';

export type Ask = Exclude<Step, { do: 'lines' } | { do: 'when' } | { do: 'echo' }>;
export type StepOf<K extends Step['do']> = Extract<Step, { do: K }>;

/** Letters and words only: capitals, commas and curly apostrophes are not mistakes. */
export function norm(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[«»"“”.,!?…:;–—()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const words = (fr: string): string[] => fr.replace(/[«».,!?…:;]/g, ' ').split(/\s+/).filter(Boolean);

/** The same order every time for the same question, so a reload shows the same screen. */
export function shuffled<X>(list: readonly X[], seed: string): X[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const next = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** What can be said, as it is shown: the script writes the right answer first, and nobody may learn that. The same order at every try. */
export const melees = (step: StepOf<'say'>): StepOf<'say'>['options'] => shuffled(step.options, step.goal.en);

/** The words on the table: the sentence's own, lower-cased unless they are names, and the decoys. */
export function tiles(fr: string, extra: string[] = []): string[] {
  // a capital would give away which word begins a sentence
  const own = words(fr.replace(/(^|[.!?…]\s+)([«\s]*)(\S+)/g, (_, a: string, b: string, w: string) => a + b + (NAMES.has(w) ? w : w.charAt(0).toLowerCase() + w.slice(1))));
  const all = shuffled([...own, ...extra], fr);
  // a table that already reads as the answer is no question
  return norm(all.join(' ')) === norm(own.join(' ')) && all.length > 1 ? [...all.slice(1), all[0]] : all;
}
const NAMES = new Set([...Object.values(CAST_NAMES).flatMap((name) => name.split(' ')), 'Mistral', 'Napoléon', 'Paris', 'Lancry']);

export const sentence = (step: { fr: string; alt?: string[] }, said: string): boolean =>
  [step.fr, ...(step.alt ?? [])].some((ok) => norm(ok) === norm(said));

/** The tiles have no hyphen («Étiez vous»), so a question turned round counts either way; «peut-être» is another matter. */
const sansTiret = (fr: string): string => fr.replace(/-t-(?=(?:il|elle|on)(?![a-zà-ÿ]))/gi, ' t ').replace(/-(?=(?:je|tu|ils?|elles?|on|nous|vous|ce)(?![a-zà-ÿ-]))/gi, ' ');
const tournee = (fr: string): boolean => sansTiret(fr) !== fr;
/** Begins like a question that only the voice makes one: «Elle vous manque ?». */
const INTONATION = /^(?:(?:je|tu|ils?|elles?|on|nous|vous|ce|ça|mon|ma|mes|ton|ta|tes|son|sa|ses|votre|vos|notre|nos|leurs?|les?|la) |[cjl]’)/i;
/** With one of these it is no yes or no: «est-ce que» in front of «tu attends depuis quand ?» is wrong. */
const MOT = /(?:^|[ ’])(?:qui|quoi|quand|où|combien|comment|pourquoi|quel(?:le)?s?)(?![a-zà-ÿ])/i;
const COMMENCE = /^(?:non|mais|oui|si|et|alors|donc)(?![a-zà-ÿ])/i;
const DEMANDE = /\?\s*$/;
/** «Est-ce que» before such a question: as right as without. */
const estCeQue = (fr: string): string[] =>
  (DEMANDE.test(fr) && INTONATION.test(fr) && !MOT.test(fr) ? [`Est-ce ${/^[aeiou]/i.test(fr) ? 'qu’' : 'que '}${fr.charAt(0).toLowerCase()}${fr.slice(1)}`] : []);
/** What one may say before answering back: «Non, …» to a statement, «Mais …» to either. */
const avant = (fr: string): string[] => (COMMENCE.test(fr) ? [] : [`Mais ${fr}`, ...(DEMANDE.test(fr) ? [] : [`Non, ${fr}`, `Mais non, ${fr}`])]);

/**
 * Everything that is right where a sentence is built: the script's own sentences, and what is right with every one of them.
 * Nothing is overlooked in what was said; each way is written out, so a wrong word stays wrong.
 */
export function justes(step: { fr: string; alt?: string[] }): string[] {
  const ecrites = [step.fr, ...(step.alt ?? [])];
  // «Leur avez-vous dit …» is turned round already, with its hyphen or as it is laid: no «est-ce que» before that
  const retournees = ecrites.filter(tournee).flatMap((fr) => [fr, sansTiret(fr)]);
  const demandes = [...ecrites, ...ecrites.filter((fr) => !retournees.includes(fr)).flatMap(estCeQue)];
  const toutes = [...demandes, ...demandes.flatMap(avant)];
  return Array.from(new Set([...toutes, ...toutes.map(sansTiret)]));
}

/** The questions that come back at the end of the day when they went wrong. */
export const RETRY = new Set<Step['do']>(['build', 'write', 'gap', 'hear', 'pick', 'premier']);

/** «Frag sie: Waren Sie hier?» → what the sentence itself means. */
const meant = (goal: string): string => {
  const said = /^[^:]{2,60}: (.+)$/.exec(goal)?.[1] ?? goal;
  return said.charAt(0).toUpperCase() + said.slice(1);
};

/** What the learner is shown as the right answer. */
export function answerOf(step: Step): Partial<T> | null {
  switch (step.do) {
    case 'build':
      return { fr: step.fr, de: meant(step.goal.de), en: meant(step.goal.en) };
    case 'write':
      return step.line;
    case 'gap':
      return { fr: `${step.a} ${step.w}${/^[.,…]/.test(step.b) ? '' : ' '}${step.b}`.replace(/’ /g, '’').trim(), ...step.tr };
    case 'hear':
      return { fr: step.line.fr, ...step.ok };
    case 'pick':
      return step.ok;
    default:
      return null;
  }
}

export const isAsk = (step: Step): step is Ask => step.do !== 'lines' && step.do !== 'when' && step.do !== 'echo';

/** The steps a player will really go through, given what they chose. */
export function flat(steps: Step[], chosen: Record<string, string>): Step[] {
  return steps.flatMap((s) => (s.do === 'when' ? [{ ...s, do: 'lines' } as Step, ...flat(chosen[s.key] === s.is ? s.then : s.else, chosen)] : [s]));
}

/** Every step of a day, whatever was chosen. */
export const spreads = (steps: Step[]): Array<Exclude<Step, { do: 'when' }>> => steps.flatMap((s) => (s.do === 'when' ? [...spreads(s.then), ...spreads(s.else)] : [s]));

/** Everything somebody says in a day, for the recordings and the word list. */
export function spoken(steps: Step[]): Say[] {
  const out: Say[] = [];
  const me = (t: T): Say => ({ who: 'toi', fr: t.fr, de: t.de, en: t.en });
  for (const s of steps) {
    out.push(...(s.lines ?? []));
    switch (s.do) {
      case 'say':
        for (const o of s.options) out.push(me(o), ...(o.re ?? []));
        break;
      case 'build':
        out.push(me(answerOf(s) as T));
        break;
      case 'write':
      case 'hear':
        out.push(s.line);
        break;
      case 'gap': {
        const a = answerOf(s) as T;
        out.push(s.who && s.who !== 'toi' ? { ...a, who: s.who } : me(a));
        break;
      }
      case 'find':
        out.push(s.ask, ...Object.values(s.miss));
        break;
      case 'who':
        if (s.miss) out.push(s.miss);
        break;
      case 'free':
        if (s.help.fr) out.push(me(s.help));
        out.push(...s.hears.flatMap((h) => h.lines), ...s.other);
        break;
      case 'choice':
        for (const o of s.options) out.push(me(o), ...(o.re ?? []));
        break;
      case 'pairs':
        out.push(...s.pairs.map(me));
        break;
      case 'vrai':
        out.push(...s.items);
        break;
      case 'papier':
        if (s.texte) out.push(s.texte);
        break;
      case 'recette':
        out.push(...s.tours.map((x) => x.line), ...s.table.map(me));
        break;
      case 'trajet':
      case 'chemin':
      case 'marche':
        out.push(...dits({ ...s, lines: null, after: null }));
        break;
      case 'when':
        out.push(...spoken(s.then), ...spoken(s.else));
        break;
      case 'premier':
        out.push(...ditDans(s.jeu));
        break;
      default:
        break;
    }
    out.push(...(s.after ?? []));
  }
  return out;
}

/** What the exercises say of a day: its words, and the example of its rules. */
export const appris = (day: Day): Say[] => [
  ...day.learn.words.map((w): Say => ({ who: 'toi', fr: w.fr, de: w.de, en: w.en })),
  ...day.learn.rules.flatMap((id) => {
    const card = (drills as unknown as Record<string, { card: Record<'de' | 'en', { fr: string; tr: string }> }>)[id]?.card;
    return card ? [{ who: 'toi' as const, fr: plain(card.de.fr), de: card.de.tr, en: card.en.tr }] : [];
  }),
];
/** Printed French without the marks. */
export const plain = (fr: string): string => fr.replace(/\*/g, '').replace(/'/g, '’');

/** What a typed sentence means here, from the written meanings; the first that fits. */
export function meaning(step: StepOf<'free'>, text: string): string | null {
  const said = norm(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (!said) return null;
  return step.hears.find((h) => h.kw.test(said))?.id ?? (sentence({ fr: step.help.fr }, text) ? step.hears.find((h) => h.ok)?.id ?? null : null);
}

/** `Elle est *partie*.` as plain text and as marked pieces. */
export const marked = (text: string): Array<[string, boolean]> =>
  text.split('*').map((part, i): [string, boolean] => [part, i % 2 === 1]).filter(([part]) => part);

/** Seconds somebody takes for a question, besides listening to it. */
const DUREE: Partial<Record<Step['do'], number>> = { say: 11, hear: 9, find: 9, gap: 13, build: 18, write: 20, who: 9, pick: 9, pairs: 25, page: 45, hold: 6, bet: 9, choice: 9, clue: 5, free: 38, prep: 215, vrai: 55, recette: 60, papier: 35, fin: 12, film: 130, trajet: 70, chemin: 75, marche: 70 };
/** «Getting ready» on a day of first words, whatever the speed: the episode's own words and one rule. */
const DOUX = 150;
/** What the button promises, in minutes: what is said, what is asked, and Romy's story where there is one today. */
export const minutesDe = (day: Day, news: boolean, /** «Getting ready» at the learner's speed, in seconds (`Bilan`) */ prep: number = DUREE.prep ?? 0): number => {
  const tout = flat(day.steps, {});
  // an episode over two days promises the first of them
  const steps = tout.slice(...tranche(tout, 0));
  const said = [...spoken(steps), day.hook].reduce((n, l) => n + l.fr.length / 13 + 0.7, 0);
  const pieces = steps.filter((s) => s.do === 'prep').length;
  const asked = steps.reduce((n, s) => n + (s.do === 'prep' ? (day.doux ? DOUX : prep) / pieces : s.do === 'premier' ? DUREE_JEU[s.jeu.type] : DUREE[s.do] ?? 0), 0);
  // the lines of every answer that could be given are in `spoken`, and one of them is heard
  return Math.round((said * 0.62 + asked) / 60) + (news && steps.some((s) => s.do === 'nouvelle') ? 4 : 0);
};
