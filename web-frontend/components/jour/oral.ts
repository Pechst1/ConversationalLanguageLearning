/**
 * Le jour · what was said aloud, read as text: which words of a line came across, and which of the
 * lines on the screen was meant. It says what was understood and nothing about how it sounded: words
 * that sound alike are the same word here, and there is no score.
 */
import { CAST_NAMES } from '@/lib/generated/cast';

import { norm } from './engine';

const PETITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const DIZAINES = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];
export function nombre(n: number): string {
  if (n < 20) return PETITS[n];
  const ten = Math.floor(n / 10);
  const rest = n % 10 + (ten === 7 || ten === 9 ? 10 : 0);
  if (!rest) return n === 80 ? 'quatre-vingts' : DIZAINES[ten];
  return `${DIZAINES[ten]}${(rest === 1 || rest === 11) && ten < 8 ? ' et ' : '-'}${PETITS[rest]}`;
}

/** «Le ticket dit 6h12.» → «Le ticket dit six heures douze.» Longer numbers stay as they are. */
export const enLettres = (text: string): string =>
  text
    .replace(/\b(\d{1,2}) ?[hH](?: ?(\d{2}))?\b/g, (_, h: string, m?: string) => `${Number(h) === 1 ? 'une heure' : `${nombre(Number(h))} heures`}${m && Number(m) ? ` ${nombre(Number(m))}` : ''}`)
    .replace(/(\d) ?€/g, '$1 euros')
    .replace(/(^|[^\d.,])(\d{1,2})(?![\d%]|[.,]\d)/g, (_, before: string, n: string) => before + nombre(Number(n)))
    .replace(/^[a-zà-ÿ]/, (c) => c.toUpperCase());

/** How a word sounds, roughly: no accents, no silent endings, «é», «er» and «ez» alike. */
const son = (word: string): string => {
  const w = word.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe');
  // «ses», «ces», «c’est», «et»: the same to the ear
  if (/^(s|c)es$|^est?$|^et$/.test(w)) return 'e';
  if (w.length < 4) return w.length === 3 ? w.replace(/[sxt]$/, '') : w;
  return w.replace(/(aient|ait|ais|ai|ees|ee|es|er|ez|e|s|x|t|d|nt)$/, (end) => (/^(ai|ee|er|ez)/.test(end) || (end === 'e' && /[éè]e?$/.test(word)) ? 'e' : ''));
};
const NOMS = new Set([...Object.values(CAST_NAMES).flatMap((n) => n.split(' ')), 'Mistral', 'Napoléon', 'Marchand'].map((n) => son(norm(n))));
/** «J’ai», «peut-être»: what is one word on the page is several to the ear. */
const sons = (text: string): string[] => norm(enLettres(text)).split(/[\s'-]+/).filter(Boolean).map(son);

const pareil = (a: string, b: string): boolean => a === b || (a.length > 4 && b.length > 4 && Math.abs(a.length - b.length) < 2 && ecart(a, b) < 2);
function ecart(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + Number(a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}

/** Which of `a` are found in `b`, in the same order. */
function retrouves(a: string[], b: string[]): boolean[] {
  const t = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i -= 1) for (let j = b.length - 1; j >= 0; j -= 1) t[i][j] = pareil(a[i], b[j]) ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const out = a.map(() => false);
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (pareil(a[i], b[j])) { out[i] = true; i += 1; j += 1; } else if (t[i + 1][j] >= t[i][j + 1]) i += 1; else j += 1;
  }
  return out;
}

export type MotOral = { mot: string; ok: boolean };
/** The line word by word, as it is printed, each with whether it came across. A name nobody can spell counts with the rest. */
export function compris(line: string, heard: string): MotOral[] {
  const said = sons(heard);
  const list = line.split(' ').map((mot) => ({ mot, s: sons(mot) }));
  const ok = retrouves(list.flatMap((w) => w.s), said);
  let at = 0;
  const out = list.map(({ mot, s }) => {
    const mine = ok.slice(at, at + s.length);
    at += s.length;
    return { mot, noms: s.some((x) => NOMS.has(x)), ok: s.every((x, i) => mine[i] || (s.length > 1 && x.length === 1)) };
  });
  const some = out.some((w) => w.ok && sons(w.mot).length);
  return out.map(({ mot, noms, ok: fine }) => ({ mot, ok: fine || (noms && some) }));
}

/** The line that was meant, if it is clear which one. */
export function choisir(options: string[], heard: string): string | null {
  const b = sons(heard);
  if (!b.length) return null;
  const rated = options.map((o) => {
    const a = sons(o);
    return { o, n: (2 * retrouves(a, b).filter(Boolean).length) / (a.length + b.length) };
  }).sort((x, y) => y.n - x.n);
  const [best, second] = rated;
  return best && best.n >= 0.6 && best.n - (second?.n ?? 0) > 0.12 ? best.o : null;
}

/** When to stop listening by itself: once something was said and it has been quiet for a while. */
export class Silence {
  private floor = 1;
  private loud = 0;
  private since: number | null = null;
  private began: number | null = null;

  constructor(private readonly pause = 1500, private readonly patience = 7000) {}

  /** something louder than the room was heard */
  get spoke(): boolean { return this.loud > 160; }

  /** `level` 0–1 at `now` (ms). `fini`: the sentence is over; `rien`: nobody says anything. */
  hear(level: number, now: number): 'on' | 'fini' | 'rien' {
    this.began ??= now;
    const step = this.last === null ? 0 : Math.min(200, now - this.last);
    this.last = now;
    // the room itself: falls at once, rises slowly
    this.floor = level < this.floor ? level : this.floor + (level - this.floor) * 0.004;
    if (level > Math.max(0.018, this.floor * 2.6)) {
      this.loud += step;
      this.since = null;
      return 'on';
    }
    this.since ??= now;
    if (this.spoke) return now - this.since >= this.pause ? 'fini' : 'on';
    return now - this.began >= this.patience ? 'rien' : 'on';
  }
  private last: number | null = null;
}
