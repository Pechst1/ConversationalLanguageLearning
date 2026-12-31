/**
 * Le jour · «Getting ready»: what is asked next, and how hard. How much it is, the learner's speed
 *  says (`app/services/jour/tempo.py`):
 *
 *  1. one deck of cards. Most are turned and swiped, known or not, which takes four seconds; what was
 *     not known comes back four cards later until it is. A few (`ask`, chosen by the server) are answered
 *     in French, typed or spoken: only that, on three days, makes a word «nailed». One that went wrong
 *     comes back as a card to turn.
 *  2. the rule of the episode before, in three sentences (`opens`): what comes back first.
 *  3. today's rule in five moves: two sentences to judge, a gap, a sentence to put together, and the last one,
 *     put together or written by hand. An episode may bring its own sentences and say how each is asked.
 *  4. older rules, two sentences each, mixed: first one of each, then the second. For the rules that need it
 *     the last sentence is written by hand.
 *
 *  5. at the end, on some days, a sentence of the learner's own from two days ago (`retour`), with its mistake
 *     in it. It is asked once and counts for nothing.
 *
 * Pure: no screen, no clock, no network. What counts as evidence goes to `file` once per item.
 */
import { shuffled } from './engine';
import { fold, juger } from './jugement';
import type { Jugement } from './jugement';
import { ecarts, lieux, pareille, proche, voisine } from './reprise';
import type { Lieu } from './reprise';
import type { FormatRegle, Part } from './types';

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
  /** a word to answer: on so many of its three days it was right before today */
  days?: number;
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
  /** the rule in one line, for when it went wrong; `because`: what a trap needs to have said instead */
  why?: string;
  because?: Record<string, string>;
  /** how it is asked, where the episode brings its own sentences (lecon.ts) */
  format?: FormatRegle;
};

export type Note = { fr: string; tr: string; rule: string; wrong: string; right: string };
/** Where a rule belongs (app/services/jour/familles.py): the forms, `at` the one this rule is a part of, all as it was before today. */
export type Forme = { fr: string; parts: number; met: number; held: number; /** parts of a level below the learner's own, never met here */ avant?: number; /** a first taste of it was met */ seed?: boolean };
export type Famille = { id: string; title: string; /** its forms are tenses */ tense?: boolean; formes: Forme[]; at: number; /** 0: a first taste, none of its parts */ part: number; new: boolean };
export type Regle = { concept_id: number; role: 'today' | 'due'; is_new: boolean; rung: number; title: string; card: Note | null; /** none: it stands alone, or the phone is on its own */ famille?: Famille | null; /** its name in the grammar plan; from the server it is on each sentence */ unit?: string; /** its last sentence is written by hand today: that is what the level still wants of it */ write?: boolean; /** the rule of the episode before (app/services/jour/rythme.py): the round begins with it */ opens?: boolean; items: Phrase[] };
/** A sentence of the learner's own (app/services/jour/retour.py): `was` has one mistake in it, `fr` has none; `on` is the day it was said, 2026-12-25. */
export type Retour = { id: string; who: string; on: string; was: string; fr: string; hint: string | null; why: string | null };
export type Resultat = 'right' | 'wrong' | 'open';
export type Ronde = { id: string | null; done?: boolean; words: Carte[]; rules: Regle[]; check: Carte[]; /** one sentence of one's own to mend */ retour?: Retour | null; answers: Record<string, Resultat>; /** may be answered aloud */ aloud?: boolean };

export type FormatMot = 'type' | 'line';
export type { FormatRegle };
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
  /** a word that was written or said right at the first try: this was day so many of three */
  jour?: number;
  /** it went wrong: the whole sentence as the learner had it, and the reason, if the mistake is one of the rule */
  was?: string;
  why?: string;
  /** `was` stood there to be judged, the learner did not say it */
  montre?: boolean;
  /** there was no mistake in the sentence, and one was seen */
  intact?: boolean;
};

/** On so many separate days a word is written or said before it is nailed (app/services/jour/preuve.py). */
export const JOURS = 3;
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
  | { is: 'regle'; phrase: Phrase; regle: Regle; format: FormatRegle; part: Part }
  | { is: 'note'; regle: Regle }
  | { is: 'retour'; retour: Retour; marks: Lieu[] }
);

/** So many others come first when something has gone wrong, and so often is it asked in all. */
const COMES_BACK = { carte: 4, regle: 2 };
const TRIES = { carte: 3, regle: 2 };
const ORDRE: Part[] = ['mots', 'regle', 'reste'];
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
    const tour: Tache[][] = [];
    const place = (r: Regle): Part => (r.opens ? 'mots' : r.role === 'today' ? 'regle' : 'reste');
    // of the older rules, one that is written and one that is not in turn, and not all of them begin alike
    const autres = (writes: boolean) => ronde.rules.filter((r) => place(r) === 'reste' && Boolean(r.write) === writes);
    const [mains, reste] = [autres(true), autres(false)];
    const vieilles = Array.from({ length: Math.max(mains.length, reste.length) }, (_, i) => [mains[i], reste[i]]).flat().filter(Boolean);
    for (const regle of [...ronde.rules.filter((r) => r.opens), ...ronde.rules.filter((r) => place(r) === 'regle'), ...vieilles]) {
      const items = open(regle.items);
      const today = regle.role === 'today';
      const part = place(regle);
      const out: Tache[] = [];
      if (today && regle.card && regle.rung < HELD && items.length === regle.items.length) out.push({ is: 'note', id: `note:${regle.concept_id}`, misses: 0, regle });
      for (const phrase of items) {
        const at = regle.items.indexOf(phrase);
        const last = at === regle.items.length - 1;
        const write: boolean = last && (chosen ? Boolean(regle.write) : !written && strong && regle.rung >= HELD);
        if (write) written = true;
        // the one before the last of a longer row is put together too, unless the day is going badly
        const build = last || (at >= 3 && options.cran.value >= NIVEAU);
        out.push({ is: 'regle', id: phrase.id, misses: 0, phrase, regle, part, format: write ? 'write' : phrase.format ?? (build ? 'tiles' : at < (today ? 2 : part === 'reste' ? 1 - (vieilles.indexOf(regle) % 2) : 1) ? 'judge' : 'choose') });
      }
      if (part === 'reste') tour.push(out);
      else this.queue.push(...out);
    }
    // older rules take turns: telling them apart is what is practised
    for (let i = 0; tour.some((list) => i < list.length); i += 1) for (const list of tour) if (list[i]) this.queue.push(list[i]);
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

  /** The words that will be said, in their order. One that is answered with its article («la clé») is said as it stands there, and not as the card says it. */
  get dits(): string[] {
    return this.queue.flatMap((t) => (t.is === 'carte' && (!t.carte.ask || this.doux || (t.carte.show ?? t.carte.fr) === t.carte.fr) ? [t.carte.fr] : []));
  }

  get progress(): number {
    return this.done / Math.max(1, this.done + this.queue.length + (this.current ? 1 : 0));
  }

  /** The next one; with a `part` only as long as what comes next belongs to it, or to one before it. */
  next(part?: Part): Question | null {
    const tache = part && this.queue.length && ORDRE.indexOf(part) < ORDRE.indexOf(partOf(this.queue[0])) ? undefined : this.queue.shift();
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
    // a card stays in the deck and a sentence with its own part of the day
    const mine = ORDRE.indexOf(partOf(tache));
    const beyond = this.queue.findIndex((t) => (tache.is === 'carte' ? t.is !== 'carte' : t.is === 'retour' || ORDRE.indexOf(partOf(t)) > mine));
    const room = beyond < 0 ? this.queue.length : beyond;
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

const partOf = (t: Tache): Part => (t.is === 'carte' ? 'mots' : t.is === 'regle' ? t.part : t.is === 'note' ? 'regle' : 'reste');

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
  const j = juger(given, carte.accept, { gender: carte.gender, article: true });
  return { ...j, fr: carte.show ?? carte.fr, tr: carte.tr, ...(j.ok && carte.days !== undefined ? { jour: Math.min(JOURS, carte.days + 1) } : {}) };
}

function readRule(q: Extract<Question, { kind: 'regle' }>, given: string): Verite {
  const read = markRule(q, given);
  return read.ok ? read : { ...read, ...raison(q, given) };
}

/** What went wrong, and why. The reason is the rule's, so it is only given where the mistake is (#1374): the rest is marked and speaks for itself. */
function raison({ phrase, regle, format }: Extract<Question, { kind: 'regle' }>, given: string): Pick<Verite, 'fr' | 'was' | 'why' | 'montre' | 'intact'> {
  const rule = phrase.why ?? regle.card?.rule;
  if (format === 'judge') return { fr: phrase.fr, ...(phrase.lie && phrase.wrong ? { was: phrase.wrong, montre: true } : { intact: true }), why: rule };
  if (!fold(given)) return { fr: phrase.fr, why: rule };
  const part = format === 'choose' || (format === 'type' && fold(given).split(' ').length <= fold(phrase.w).split(' ').length + 1);
  const was = part ? sentenceOf({ ...phrase, w: given }) : given;
  // the learner's own order, if it is one of the right ones: «nous avons réserver» is not told about «on a réservé»
  const fr = voisine(was, phrase.accept.length ? [phrase.fr, ...phrase.accept] : [phrase.fr]);
  const said = ` ${fold(was)} `;
  const trap = phrase.traps.find((x) => said.includes(` ${fold(x)} `));
  const missed = ecarts(fr, was);
  const about = part || Boolean(trap) || !missed.length || missed.some((w) => fold(phrase.fill.join(' ')).split(/[ ']/).includes(w));
  // nothing in common: a comparison would mark every word
  const near = proche(fr, was);
  return { fr, ...(near ? { was } : {}), ...(about || !near ? { why: (trap && phrase.because?.[trap]) ?? rule } : {}) };
}

function markRule(q: Extract<Question, { kind: 'regle' }>, given: string): Verite {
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
