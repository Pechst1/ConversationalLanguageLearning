/**
 * Le jour · «Getting ready»: what is asked next, and how hard.
 *
 * Three findings about learning carry it, and nothing here is there for show:
 *  - remembering teaches, looking does not: a word is picked among others only when it is new;
 *    after that it is completed, typed, written down from the ear;
 *  - it has to come back: a missed card returns three cards later until it is right, and new
 *    words are asked three times with other things in between;
 *  - it has to be hard enough: the level goes up after four right answers in a row and down
 *    after every miss, which settles where about 84 % of first tries are right.
 *
 * Pure: no screen, no clock, no network. What counts as evidence goes to `file` once per item.
 */
import { shuffled } from './engine';
import { fold, juger } from './jugement';
import type { Jugement } from './jugement';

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
  /** with its article, as it is written in the notebook */
  show?: string;
};

/** One sentence of a rule, in every form it can be asked in. */
export type Phrase = {
  id: string;
  concept_id: number;
  a: string;
  w: string;
  b: string;
  fr: string;
  tr: string;
  traps: string[];
  spare: string[];
  wrong: string | null;
  fill: string[];
  accept: string[];
  strict: boolean;
  /** the infinitive of the missing verb */
  verb?: string | null;
};

export type Note = { fr: string; tr: string; rule: string; wrong: string; right: string };
export type Regle = { concept_id: number; role: 'today' | 'due'; is_new: boolean; rung: number; title: string; card: Note | null; items: Phrase[] };
export type Resultat = 'right' | 'wrong' | 'open';
export type Ronde = { id: string | null; done?: boolean; words: Carte[]; rules: Regle[]; check: Carte[]; answers: Record<string, Resultat>; /** may be answered aloud */ aloud?: boolean };

export type FormatMot = 'choose' | 'line' | 'type' | 'hear';
export type FormatRegle = 'choose' | 'tiles' | 'type' | 'fix' | 'write';
export type Reponse = { id: string; format: FormatMot | FormatRegle; answer: string; ms?: number };

export type Question = { again: boolean } & (
  /** the rule, before it is asked for the first time */
  | { kind: 'note'; regle: Regle }
  /** a word nobody has shown yet */
  | { kind: 'meet'; carte: Carte }
  | { kind: 'mot'; format: FormatMot; carte: Carte; options: string[]; hint: string | null; check: boolean }
  | { kind: 'regle'; format: FormatRegle; phrase: Phrase; regle: Regle; options: string[] }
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

type Tache = { at: number; id: string; misses: number } & (
  | { is: 'mot'; carte: Carte; stage: number }
  | { is: 'regle'; phrase: Phrase; regle: Regle }
  | { is: 'note'; regle: Regle }
  | { is: 'meet'; carte: Carte }
);

const COMES_BACK = 3;
const ENOUGH_TRIES = 3;
export const LIMIT = 44;

export type Options = {
  cran: Cran;
  /** other meanings to choose among, when the round has too few of its own */
  reserve?: string[];
  /** can a word be asked by ear right now? */
  audible?: (fr: string) => boolean;
  file?: (reponse: Reponse, verite: Verite) => void;
  now?: () => number;
};

export class Pratique {
  asked = 0;
  first = { right: 0, asked: 0 };
  private queue: Tache[] = [];
  private readonly rung = new Map<number, number>();
  private readonly filed: Set<string>;
  private current: { tache: Tache; q: Question; since: number } | null = null;
  private done = 0;
  private readonly now: () => number;

  constructor(readonly ronde: Ronde, private readonly options: Options) {
    this.now = options.now ?? Date.now;
    this.filed = new Set(Object.keys(ronde.answers));
    const open = <X extends { id: string }>(list: X[]) => list.filter((x) => !this.filed.has(x.id));
    const add = (t: Omit<Tache, 'misses'> & Record<string, unknown>) => this.queue.push({ misses: 0, ...t } as Tache);
    // the check comes first, before anything has been shown again
    open(ronde.check).forEach((carte, i) => add({ at: -100 + i, id: carte.id, is: 'mot', carte, stage: 2 }));
    const fresh = open(ronde.words.filter((w) => w.is_new || w.kind === 'story'));
    const known = open(ronde.words.filter((w) => !w.is_new && w.kind !== 'story'));
    fresh.forEach((carte, i) => {
      const at = i * 3.1;
      if (carte.kind === 'new') add({ at: at - 0.1, id: `meet:${carte.id}`, is: 'meet', carte });
      // a word that has been met on other days is not picked among others again
      for (let stage = carte.is_new ? 0 : 1; stage < 3; stage += 1) add({ at: at + stage * 8, id: carte.id, is: 'mot', carte, stage });
    });
    known.forEach((carte, i) => add({ at: 1 + i * 2.9, id: carte.id, is: 'mot', carte, stage: 2 }));
    for (const regle of ronde.rules) {
      const items = open(regle.items);
      this.rung.set(regle.concept_id, regle.rung);
      const today = regle.role === 'today';
      if (today && regle.card && items.length === regle.items.length) add({ at: 1.5, id: `note:${regle.concept_id}`, is: 'note', regle });
      items.forEach((phrase, i) => add({ at: today ? 2 + i * 4.3 : 6.4 + i * 6.7, id: phrase.id, is: 'regle', phrase, regle }));
    }
    this.queue.sort((a, b) => a.at - b.at);
  }

  get progress(): number {
    return this.done / Math.max(1, this.done + this.queue.length + (this.current ? 1 : 0));
  }

  next(): Question | null {
    // enough for one day: only what has just gone wrong is still put right
    if (this.asked >= LIMIT) this.queue = this.queue.filter((t) => t.misses > 0);
    const tache = this.queue.shift();
    if (!tache) {
      this.current = null;
      return null;
    }
    this.current = { tache, q: this.pose(tache), since: this.now() };
    return this.current.q;
  }

  /** The answer to the question on the table; `given` is empty when the learner does not know. */
  answer(given: string): Verite | null {
    const on = this.current;
    if (!on) return null;
    this.current = null;
    const { tache, q } = on;
    this.done += 1;
    if (q.kind === 'note' || q.kind === 'meet') return null;
    this.asked += 1;
    const verite = q.kind === 'mot' ? readWord(q, given) : readRule(q, given);
    const ms = Math.round(this.now() - on.since);
    if (tache.misses === 0 && !verite.open && !(q.kind === 'mot' && q.format === 'choose')) {
      this.options.cran.note(verite.ok);
      this.first.asked += 1;
      if (verite.ok) this.first.right += 1;
    }
    if (q.kind === 'regle') {
      if (verite.ok && !q.again) this.rung.set(q.regle.concept_id, Math.min(4, Math.max(this.rung.get(q.regle.concept_id) ?? 0, RUNG[q.format]) + 1));
      this.report({ id: tache.id, format: q.format, answer: given, ms }, verite);
    } else if (q.format !== 'choose') {
      // picking a word right after meeting it proves nothing; producing it does
      this.report({ id: tache.id, format: q.format, answer: given, ms }, verite);
    }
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
    if (misses >= ENOUGH_TRIES) {
      // seen three times today: the rest is tomorrow's
      if (tache.is === 'mot') this.queue = this.queue.filter((t) => t.id !== tache.id);
      return;
    }
    this.queue.splice(Math.min(COMES_BACK, this.queue.length), 0, { ...tache, misses });
  }

  private pose(tache: Tache): Question {
    const again = tache.misses > 0;
    const cran = this.options.cran.value;
    if (tache.is === 'note') return { kind: 'note', regle: tache.regle, again };
    if (tache.is === 'meet') return { kind: 'meet', carte: tache.carte, again };
    if (tache.is === 'regle') {
      const { phrase, regle } = tache;
      const rung = Math.min(4, Math.max(0, (this.rung.get(regle.concept_id) ?? 0) + (cran >= 4 ? 1 : cran === 0 ? -1 : 0) - tache.misses));
      const format = ruleFormat(rung, phrase, cran);
      return { kind: 'regle', format, phrase, regle, again, options: format === 'choose' ? shuffled([phrase.w, ...phrase.traps], phrase.id) : [] };
    }
    const { carte } = tache;
    const check = carte.kind === 'check';
    const today = carte.is_new || carte.kind === 'story';
    const format = check ? (again ? 'line' : 'type') : wordFormat(tache.stage, cran, this.done + carte.fr.length, today);
    const real: FormatMot =
      (format === 'line' && !carte.line) || (format === 'choose' && this.meanings(carte).length < 2) || (format === 'hear' && (SOUNDS_ALIKE.test(carte.fr) || this.options.audible?.(carte.fr) === false)) ? 'type' : format;
    const answer = real === 'line' && carte.line ? carte.line.w : carte.fr.replace(/^(l['’]|les |le |la |une |un )/i, '');
    // «das Heft» may be cahier or carnet: from memory alone, the first letter says which one is meant
    const easy = again || check || cran === 0 || (cran === 1 && (tache.stage < 2 || real === 'type')) || (real === 'type' && !today && cran < 4);
    return {
      kind: 'mot', format: real, carte, again, check: check && !again,
      options: real === 'choose' ? shuffled([carte.tr, ...this.meanings(carte)], carte.id) : [],
      hint: easy && real !== 'choose' && real !== 'hear' ? answer.charAt(0) : null,
    };
  }

  private meanings(carte: Carte): string[] {
    const own = this.ronde.words.filter((w) => w.id !== carte.id).map((w) => w.tr);
    const others = shuffled([...own, ...(this.options.reserve ?? [])], carte.id);
    return Array.from(new Set(others)).filter((tr) => fold(tr) !== fold(carte.tr)).slice(0, 3);
  }
}

/** «rater», «raté», «ratés»: one sound, so the ear alone cannot tell which is meant. */
const SOUNDS_ALIKE = /(er|ez|é|ée|és|ées)$/i;

const RUNG: Record<FormatRegle, number> = { choose: 0, tiles: 2, type: 2, fix: 3, write: 4 };

function ruleFormat(rung: number, phrase: Phrase, cran: number): FormatRegle {
  if (rung <= 1 && cran < 4) return 'choose';
  if (rung <= 2) return cran <= 1 ? 'tiles' : 'type';
  if (rung === 3 && phrase.wrong) return 'fix';
  return 'write';
}

/** How a word is asked, from how often it was asked today and how well it is going. */
function wordFormat(stage: number, cran: number, turn: number, today: boolean): FormatMot {
  if (stage === 0) return cran >= 4 ? 'line' : 'choose';
  if (stage === 1) return cran >= 4 ? 'type' : 'line';
  if (cran <= 1 && !today) return 'line';
  if (cran >= 3 && turn % 3 === 0) return 'hear';
  return 'type';
}

function readWord(q: Extract<Question, { kind: 'mot' }>, given: string): Verite {
  const { carte } = q;
  const name = carte.show ?? carte.fr;
  const whole = { fr: carte.line ? sentenceOf(carte.line) : name, tr: carte.line?.tr || '' };
  if (q.format === 'choose') return { ok: fold(given) === fold(carte.tr), fr: name, tr: carte.tr };
  if (q.format === 'line' && carte.line) return { ...juger(given, carte.line.accept), ...whole };
  return { ...juger(given, [...carte.accept, carte.fr], { article: true, gender: carte.gender }), fr: name, tr: carte.tr };
}

function readRule(q: Extract<Question, { kind: 'regle' }>, given: string): Verite {
  const { phrase, format } = q;
  const truth = { fr: phrase.fr, tr: phrase.tr };
  const same = (keys: string[]) => keys.some((k) => fold(k) === fold(given));
  if (format === 'choose') return { ok: same(phrase.fill), ...truth };
  if (format === 'tiles') return { ok: same(phrase.accept), ...truth };
  const keys = format === 'type' ? [...phrase.fill, ...phrase.accept] : phrase.accept;
  const j = juger(given, keys, { strict: phrase.strict });
  if (j.ok || format !== 'write' || !fold(given)) return { ...j, ...truth };
  // a sentence of their own: wrong only if it holds the very mistake the rule is about
  const said = ` ${fold(given)} `;
  return phrase.traps.some((trap) => said.includes(` ${fold(trap)} `)) ? { ok: false, ...truth } : { ok: false, open: true, ...truth };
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
