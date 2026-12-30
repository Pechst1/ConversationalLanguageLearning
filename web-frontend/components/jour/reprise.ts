/**
 * Le jour · a second go at one's own sentence: where it differs from the right one. The places are shown
 * first, without the answer; both versions stand side by side only after the learner has tried.
 */
import { norm } from './engine';
import { fold } from './jugement';
import type { Marque, Tip } from './types';

/** A better way to put a sentence. `hint`: what to look at, without the answer. */
export type Mieux = { fr: string; why: string; hint?: string };
/** A place, and where it begins: «a» stands in «ma» too. */
export type Lieu = Marque & { at: number };
export type Morceau = [text: string, changed: boolean];

type Mot = { fr: string; key: string; at: number };

const plat = (text: string): string => norm(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const decoupe = (text: string, key = plat): Mot[] => Array.from(text.matchAll(/\S+/g), (m) => ({ fr: m[0], key: key(m[0]), at: m.index ?? 0 })).filter((w) => w.key);

/** The same words, whatever the accents, capitals and commas. */
export const pareille = (a: string, b: string): boolean => plat(a) === plat(b);

/** Which words the two have in common, in order (the longest such row). */
function communs(a: Mot[], b: Mot[]): Array<[number, number]> {
  const n = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i -= 1) for (let j = b.length - 1; j >= 0; j -= 1) n[i][j] = a[i].key === b[j].key ? n[i + 1][j + 1] + 1 : Math.max(n[i + 1][j], n[i][j + 1]);
  const out: Array<[number, number]> = [];
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i].key === b[j].key) { out.push([i, j]); i += 1; j += 1; } else if (n[i + 1][j] >= n[i][j + 1]) i += 1; else j += 1;
  }
  return out;
}

/** The places in `text` to look at again. Null where they are no help: nothing stays, or half of it changes and there is no hint. */
export function lieux(text: string, mieux: Mieux): Lieu[] | null {
  const [a, b] = [decoupe(text), decoupe(mieux.fr)];
  const same = communs(a, b);
  if (!same.length || (same.length * 2 <= a.length && !mieux.hint)) return null;
  const spans: Array<[number, number]> = [];
  let [i, j] = [0, 0];
  for (const [x, y] of [...same, [a.length, b.length] as [number, number]]) {
    if (x > i) spans.push([i, x - 1]);
    // a word is missing: the two it belongs between
    else if (y > j) spans.push([Math.max(0, x - 1), Math.min(a.length - 1, x)]);
    [i, j] = [x + 1, y + 1];
  }
  const joined: Array<[number, number]> = [];
  for (const [from, to] of spans) {
    const last = joined[joined.length - 1];
    if (last && from <= last[1]) last[1] = Math.max(last[1], to); else joined.push([from, to]);
  }
  if (!joined.length || joined.length > 3) return null;
  return joined.map(([from, to], k) => ({ at: a[from].at, fr: text.slice(a[from].at, a[to].at + a[to].fr.length).replace(/[.,!?…:;]+$/, ''), why: k === 0 ? mieux.hint ?? '' : '' }));
}

/** The words of `fr`, and which of them `other` does not have there. `accents`: «coupe» is not «coupé». */
export function compare(fr: string, other: string, accents = false): Morceau[] {
  const key = accents ? fold : plat;
  const words = decoupe(fr, key);
  const same = new Set(communs(words, decoupe(other, key)).map(([i]) => i));
  const out: Morceau[] = [];
  let at = 0;
  words.forEach((w, i) => {
    if (same.has(i)) return;
    if (w.at > at) out.push([fr.slice(at, w.at), false]);
    out.push([w.fr, true]);
    at = w.at + w.fr.length;
  });
  if (at < fr.length) out.push([fr.slice(at), false]);
  return out;
}

/** The words of `fr` that `other` does not have there, elided words apart. */
export const ecarts = (fr: string, other: string): string[] => compare(fr, other, true).filter(([, changed]) => changed).flatMap(([text]) => fold(text).split(/[ ']/)).filter(Boolean);

/** Of several right sentences the one closest to what was said; the first of them where none is closer. */
export function voisine(said: string, right: string[]): string {
  const far = right.map((fr) => ecarts(fr, said).length + ecarts(said, fr).length);
  return right[far.indexOf(Math.min(...far))];
}

/** Close enough to be laid side by side: at most half of the words differ, else everything would be marked. */
export const proche = (fr: string, said: string): boolean => ecarts(fr, said).length * 2 <= fold(fr).split(/[ ']/).length;

/** Is the tip about what went wrong? «After voulait comes the infinitive: *dire*» says nothing to «Elle veut dire oui» (#1374). */
export function concerne(tip: Tip, fr: string, said: string): boolean {
  const mots = tip.fr.split(/\s+/).filter((w) => w.includes('*')).concat(Array.from(tip.fr.matchAll(/\*([^*]+)\*/g), (m) => m[1])).flatMap((w) => fold(w.replace(/\*/g, '')).split(/[ ']/)).filter(Boolean);
  const missed = ecarts(fr, said);
  // the tip shows another form than the sentence, or nothing is missing: then it is the best there is
  return !missed.length || !mots.some((w) => fold(fr).split(/[ ']/).includes(w)) || missed.some((w) => mots.includes(w));
}
