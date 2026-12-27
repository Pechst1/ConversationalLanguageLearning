/**
 * Le jour · «Getting ready»: what is asked next, and how hard. How much it is, the learner's speed
 *  says (`app/services/jour/tempo.py`):
 *
 *  1. one deck of cards. Most are turned and swiped, known or not, which takes four seconds; what was
 *     not known comes back four cards later until it is. A few (`ask`, chosen by the server) are answered
 *     in French, typed or spoken: only that, on three days, makes a word «nailed». One that went wrong
 *     comes back as a card to turn.
 *  2. one rule in four moves: two sentences to judge, one gap, one sentence to put together. For the
 *     rules that need it for the level that last sentence is written by hand: one a day, more at a faster speed.
 *
 *  3. at the end, on some days, a sentence of the learner's own from two days ago (`retour`), with its mistake
 *     in it. It is asked once and counts for nothing.
 *
 * Pure: no screen, no clock, no network. What counts as evidence goes to `file` once per item.
 */
import { shuffled } from './engine';
import { fold, juger } from './jugement';
import type { Jugement } from './jugement';
import { lieux, pareille } from './reprise';
import type { Lieu } from './reprise';

/** A word on the table (`app/services/jour/practice.py`). */
export type Carte = {
  id: string;
  word_id: number | null;
  kind: 'story' | 'due' | 'shaky' | 'new' | 'check';
  is_new: boolean;
  fr: string;
  gender?: string | null;
  number?: string | null;
  tr: string;
  accept: string[];
  line: { a: string; b: string; w: string; accept: string[]; tr: string } | null;
  /** a sentence with the word in another form, where there is no `line` */
  example?: { fr: string; tr: string } | null;
  /** the side that is shown first */
  front?: 'fr' | 'tr';
  /** answered in French instead of turned: into its line, or alone */
  ask?: FormatMot;
  /** with its article, as it is written in the notebook */
  show?: string;
};

/** One sentence of a rule, in every form it can be asked in. */
export type Phrase = {
  id: string;
  concept_id: number;
  /** the rule's name in the grammar plan */
  unit?: string;
  a: string;
  w: string;
  b: string;
  fr: string;
  tr: string;
  traps: string[];
  spare: string[];
  wrong: string | null;
  /** shown with the mistake in it when the question is whether it is right */
  lie?: boolean;
  fill: string[];
  accept: string[];
  strict: boolean;
  /** the infinitive of the missing verb */
  verb?: string | null;
};

export type Note = { fr: string; tr: string; rule: string; wrong: string; right: string };
/** Where a rule belongs (app/services/jour/familles.py): the forms, `at` the one this rule is a part of, all as it was before today. */
export type Forme = { fr: string; parts: number; met: number; held: number; /** parts of a level below the learner's own, never met here */ avant?: number; /** a first taste of it was met */ seed?: boolean };
export type Famille = { id: string; title: string; /** its forms are tenses */ tense?: boolean; formes: Forme[]; at: number; /** 0: a first taste, none of its parts */ part: number; new: boolean };
export type Regle = { concept_id: number; role: 'today' | 'due'; is_new: boolean; rung: number; title: string; card: Note | null; /** none: it stands alone, or the phone is on its own */ famille?: Famille | null; /** its name in the grammar plan; from the server it is on each sentence */ unit?: string; /** its last sentence is written by hand today: that is what the level still wants of it */ write?: boolean; items: Phrase[] };
/** A sentence of the learner's own (app/services/jour/retour.py): `was` has one mistake in it, `fr` has none; `on` is the day it was said, 2026-12-25. */
export type Retour = { id: string; who: string; on: string; was: string; fr: string; hint: string | null; why: string | null };
export type Resultat = 'right' | 'wrong' | 'open';
export type Ronde = { id: string | null; done?: boolean; words: Carte[]; rules: Regle[]; check: Carte[]; /** one sentence of one's own to mend */ retour?: Retour | null; answers: Record<string, Resultat>; /** may be answered aloud */ aloud?: boolean };

export type FormatMot = 'type' | 'line';
export type FormatRegle = 'judge' | 'choose' | 'tiles' | 'type' | 'fix' | 'write';
export type Reponse = { id: string; format: 'card' | FormatMot | FormatRegle; answer: string; ms?: number };
/** What a card is answered with, and a sentence to judge. */
export const SU = 'knew';
export const ENCORE = 'again';
export const JUSTE = 'fine';
export const FAUX = 'broken';

export type Question = { again: boolean } & (
  /** the rule, before it is asked for the first time */
  | { kind: 'note'; regle: Regle }
  | { kind: 'carte'; carte: Carte; front: 'fr' | 'tr'; /** how many are on the table, with this one */ left: number; /** the place in the deck, from 0 */ n: number }
  /** a word of the deck, to be written or said */
  | { kind: 'mot'; format: FormatMot; carte: Carte; left: number }
  | { kind: 'regle'; format: FormatRegle; phrase: Phrase; regle: Regle; options: string[] }
  | { kind: 'retour'; retour: Retour; marks: Lieu[] }
);

export type Verite = {
  ok: boolean;
  /** neither right nor wrong: a sentence of one's own */
  open?: boolean;
  note?: Jugement['note'];
  word?: string;
  fr: string;
  tr: string;
};

export const CRANS = 5;
export const NIVEAU = 2;
/** One stair for the whole day: the story and the exercises go up and down together. */
export class Cran {
  private run = 0;
  constructor(public value: number = NIVEAU) {}
  note(ok: boolean) {
    this.run = ok ? this.run + 1 : 0;
    if (!ok) this.value = Math.max(0, this.value - 1);
    else if (this.run >= 4) {
      this.value = Math.min(CRANS - 1, this.value + 1);
      this.run = 0;
    }
  }
}

type Tache = { id: string; misses: number } & (
  | { is: 'carte'; carte: Carte }
  | { is: 'regle'; phrase: Phrase; regle: Regle; format: FormatRegle }
  | { is: 'note'; regle: Regle }
  | { is: 'retour'; retour: Retour; marks: Lieu[] }
);

/** So many others come first when something has gone wrong, and so often is it asked in all. */
const COMES_BACK = { carte: 4, regle: 2 };
const TRIES = { carte: 3, regle: 2 };
/** From this rung on a rule is held well enough to do without being explained. */
const HELD = 3;

export type Options = {
  cran: Cran;
  file?: (reponse: Reponse, verite: Verite) => void;
  now?: () => number;
};

export class Pratique {
  /** the rule's questions, first tries only */
  first = { right: 0, asked: 0 };
  cartes = { su: 0, vu: 0 };
  private doux = false;
  private queue: Tache[] = [];
  private readonly filed: Set<string>;
  private current: { tache: Tache; q: Question; since: number } | null = null;
  private done = 0;
  private turned = 0;
  private readonly now: () => number;

  constructor(readonly ronde: Ronde, private readonly options: Options) {
    this.now = options.now ?? Date.now;
    this.filed = new Set(Object.keys(ronde.answers));
    const open = <X extends { id: string }>(list: X[]) => list.filter((x) => !this.filed.has(x.id));
    // the check is not announced: its cards lie among the others
    for (const carte of donne(open([...ronde.words, ...ronde.check]))) this.queue.push({ is: 'carte', id: carte.id, misses: 0, carte });
    const strong = options.cran.value >= 3;
    // the server says for which rules; without it, one sentence a day, for whoever holds the rule
    const chosen = ronde.rules.some((r) => r.write);
    let written = false;
    for (const regle of [...ronde.rules].sort((a, b) => Number(b.role === 'today') - Number(a.role === 'today'))) {
      const items = open(regle.items);
      const today = regle.role === 'today';
      if (today && regle.card && regle.rung < HELD && items.length === regle.items.length) this.queue.push({ is: 'note', id: `note:${regle.concept_id}`, misses: 0, regle });
      for (const phrase of items) {
        const at = regle.items.indexOf(phrase);
        const last = at === regle.items.length - 1;
        const write: boolean = last && (chosen ? Boolean(regle.write) : !written && strong && regle.rung >= HELD);
        if (write) written = true;
        this.queue.push({ is: 'regle', id: phrase.id, misses: 0, phrase, regle, format: write ? 'write' : last ? 'tiles' : at < (today ? 2 : 1) ? 'judge' : 'choose' });
      }
    }
    // the last thing before somebody is to be answered again
    const { retour } = ronde;
    const marks = retour && !this.filed.has(retour.id) ? lieux(retour.was, { fr: retour.fr, why: '', hint: retour.hint ?? '' }) : null;
    if (retour && marks) this.queue.push({ is: 'retour', id: retour.id, misses: 0, retour, marks });
  }

  /** A day of first words (`Day.doux`): nothing is typed, and the only new words are the episode's own. The others stay new for another day. */
  doucement(): void {
    this.doux = true;
    this.queue = this.queue.filter((t) => t.is !== 'retour' && (t.is !== 'carte' || t.carte.kind !== 'new'));
  }

  get progress(): number {
    return this.done / Math.max(1, this.done + this.queue.length + (this.current ? 1 : 0));
  }

  /** The next one; with `mots` only as long as there are cards, which come first. */
  next(part?: 'mots' | 'regle'): Question | null {
    const tache = part === 'mots' && this.queue[0]?.is !== 'carte' ? undefined : this.queue.shift();
    this.current = tache ? { tache, q: this.pose(tache), since: this.now() } : null;
    return this.current?.q ?? null;
  }

  /** The answer to the question on the table; empty when the learner does not know. Null: nothing to be right about. */
  answer(given: string): Verite | null {
    const on = this.current;
    if (!on) return null;
    this.current = null;
    const { tache, q } = on;
    this.done += 1;
    if (q.kind === 'note') return null;
    const ms = Math.round(this.now() - on.since);
    if (q.kind === 'carte') {
      const ok = given === SU;
      this.turned += 1;
      if (!q.again) {
        this.cartes.vu += 1;
        if (ok) this.cartes.su += 1;
      }
      this.report({ id: tache.id, format: 'card', answer: ok ? SU : ENCORE, ms }, { ok, fr: q.carte.show ?? q.carte.fr, tr: q.carte.tr });
      if (!ok) this.again(tache);
      return null;
    }
    if (q.kind === 'mot') {
      const verite = readWord(q, given);
      this.turned += 1;
      this.cartes.vu += 1;
      if (verite.ok) this.cartes.su += 1;
      this.report({ id: tache.id, format: q.format, answer: given, ms }, verite);
      if (!verite.ok) this.again(tache);
      return verite;
    }
    if (q.kind === 'retour') {
      const ok = pareille(given, q.retour.fr);
      const verite: Verite = { ok, open: !ok, fr: q.retour.fr, tr: '' };
      this.report({ id: tache.id, format: 'fix', answer: given, ms }, verite);
      return verite;
    }
    const verite = readRule(q, given);
    if (tache.misses === 0 && !verite.open) {
      this.options.cran.note(verite.ok);
      this.first.asked += 1;
      if (verite.ok) this.first.right += 1;
    }
    this.report({ id: tache.id, format: q.format, answer: given, ms }, verite);
    if (!verite.ok && !verite.open) this.again(tache);
    return verite;
  }

  private report(reponse: Reponse, verite: Verite) {
    if (this.filed.has(reponse.id)) return;
    this.filed.add(reponse.id);
    this.options.file?.(reponse, verite);
  }

  private again(tache: Tache) {
    const misses = tache.misses + 1;
    if (tache.is === 'note' || tache.is === 'retour' || misses >= TRIES[tache.is]) return;
    // a card stays in the deck: it never turns up among the sentences
    const room = tache.is === 'carte' ? this.queue.filter((t) => t.is === 'carte').length : this.queue.filter((t) => t.is !== 'retour').length;
    const easier = tache.is === 'regle' ? { ...tache, format: EASIER[tache.format] } : tache;
    this.queue.splice(Math.min(COMES_BACK[tache.is], room), 0, { ...easier, misses });
  }

  private pose(tache: Tache): Question {
    const again = tache.misses > 0;
    if (tache.is === 'note') return { kind: 'note', regle: tache.regle, again };
    if (tache.is === 'retour') return { kind: 'retour', retour: tache.retour, marks: tache.marks, again };
    if (tache.is === 'carte') {
      const { carte } = tache;
      const left = 1 + this.queue.filter((t) => t.is === 'carte').length;
      if (carte.ask && !again && !this.doux) return { kind: 'mot', format: carte.line ? carte.ask : 'type', carte, left, again };
      return { kind: 'carte', carte, front: carte.front ?? 'fr', again, left, n: this.turned };
    }
    const { phrase, regle } = tache;
    const format = this.doux && tache.format === 'write' ? 'tiles' : tache.format;
    return { kind: 'regle', format, phrase, regle, again, options: format === 'choose' ? shuffled([phrase.w, ...phrase.traps], phrase.id) : [] };
  }
}

/** So many words are written one after another, at most. */
const DE_SUITE = 3;
/** The words to write lie in small groups between the cards to turn: no long row of them, and the keyboard does not come and go with every card. */
function donne(cartes: Carte[]): Carte[] {
  const out = melange(cartes.filter((c) => !c.ask));
  const asked = shuffled(cartes.filter((c) => c.ask), cartes.map((c) => c.id).join());
  const groups = Math.ceil(asked.length / DE_SUITE);
  const turned = out.length;
  for (let g = groups; g > 0; g -= 1) out.splice(Math.round((turned * g) / (groups + 1)), 0, ...asked.slice((g - 1) * DE_SUITE, g * DE_SUITE));
  return out;
}

/** Words of the story and words from the box take turns, and the first one is an old acquaintance. */
function melange(cartes: Carte[]): Carte[] {
  const seed = cartes.map((c) => c.id).join();
  const old = shuffled(cartes.filter((c) => c.kind !== 'story' && !c.is_new), seed);
  const fresh = cartes.filter((c) => !old.includes(c));
  const out: Carte[] = [];
  const step = Math.max(1, Math.ceil(old.length / Math.max(1, fresh.length)));
  while (old.length || fresh.length) {
    out.push(...old.splice(0, step));
    out.push(...fresh.splice(0, 1));
  }
  return out;
}

const EASIER: Record<FormatRegle, FormatRegle> = { judge: 'choose', choose: 'choose', tiles: 'tiles', type: 'choose', fix: 'tiles', write: 'tiles' };

/** One word: a missing article is fine, the wrong one is not, and one slip of the finger is forgiven. */
function readWord({ carte }: Extract<Question, { kind: 'mot' }>, given: string): Verite {
  return { ...juger(given, carte.accept, { gender: carte.gender, article: true }), fr: carte.show ?? carte.fr, tr: carte.tr };
}

function readRule(q: Extract<Question, { kind: 'regle' }>, given: string): Verite {
  const { phrase, format } = q;
  const truth = { fr: phrase.fr, tr: phrase.tr };
  const same = (keys: string[]) => keys.some((k) => fold(k) === fold(given));
  if (format === 'judge') return { ok: given === (phrase.lie ? FAUX : JUSTE), ...truth };
  if (format === 'choose') return { ok: same(phrase.fill), ...truth };
  if (format === 'tiles') return { ok: same(phrase.accept), ...truth };
  const keys = format === 'type' ? [...phrase.fill, ...phrase.accept] : phrase.accept;
  const j = juger(given, keys, { strict: phrase.strict });
  if (j.ok || format !== 'write' || !fold(given)) return { ...j, ...truth };
  // a sentence of their own: wrong only if it holds the very mistake the rule is about
  const said = ` ${fold(given)} `;
  return phrase.traps.some((trap) => said.includes(` ${fold(trap)} `)) ? { ok: false, ...truth } : { ok: false, open: true, ...truth };
}

/** Where a sentence and its wrong twin part: what they share before, what differs, what they share after. */
export function ecart(faux: string, juste: string): { a: string; faux: string; juste: string; b: string } {
  const f = faux.split(' ');
  const j = juste.split(' ');
  let i = 0;
  while (i < f.length && i < j.length && f[i] === j[i]) i += 1;
  let k = 0;
  while (k < f.length - i && k < j.length - i && f[f.length - 1 - k] === j[j.length - 1 - k]) k += 1;
  return { a: f.slice(0, i).join(' '), faux: f.slice(i, f.length - k).join(' '), juste: j.slice(i, j.length - k).join(' '), b: f.slice(f.length - k).join(' ') };
}

/** A stop or a comma sits on the word; `?` and `!` keep their French space. */
export const sentenceOf = ({ a, w, b }: { a: string; w: string; b: string }): string =>
  `${a}${a && !/['’]$/.test(a) ? ' ' : ''}${w}${!b || /^[.,…]/.test(b) ? '' : ' '}${b}`;

/** The line with its hole, for a word nobody but the script knows about. */
export function hole(line: string, word: string): { a: string; w: string; b: string } | null {
  const at = Array.from(line.matchAll(new RegExp(`(?<![\\p{L}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'giu')));
  if (at.length !== 1) return null;
  const i = at[0].index as number;
  return { a: line.slice(0, i).trimEnd(), w: line.slice(i, i + word.length), b: line.slice(i + word.length).trimStart() };
}
