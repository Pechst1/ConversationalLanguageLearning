/**
 * Le jour · what the games are played with: the learner's own weak spots, and nothing else. The server
 * says which (`app/services/jour/jeux.py`), without one the notebook on the phone (cahier.ts).
 *
 *  - «Napoléon»: a sentence with a hole, two or three doors, one of them right.
 *  - «Les coquilles»: a sentence as it is printed, with the mistake the rule is about, or without one.
 *  - «Les valises»: a word, to be put together from its letters.
 *
 * The three others bring their own: «Les toits» the forms of the verb (formes.ts), «Service compris» orders to be
 * heard (commandes.ts), «Le trou de mémoire» whole sentences (repliques.ts). They too begin with what went wrong.
 *
 * Pure: no screen, no clock, no network.
 */
import { shuffled } from '../engine';
import { ecart, sentenceOf } from '../pratique';
import type { Note, Phrase, Retour } from '../pratique';
import { formeDe } from './formes';

export type JeuId = 'canal' | 'coquilles' | 'valises' | 'toits' | 'service' | 'trou';
export const JEUX: readonly JeuId[] = ['canal', 'coquilles', 'valises', 'toits', 'service', 'trou'];

/** A word to work on; `missed`: it was not known the last time. */
export type MotDu = { id: string; fr: string; show?: string; gender?: string | null; number?: string | null; tr: string; missed?: boolean };
export type PhraseDue = Phrase & { missed?: boolean };
export type RegleDue = { unit: string; title: string; card: Note | null; items: PhraseDue[] };
export type Matiere = { words: MotDu[]; rules: RegleDue[]; /** sentences of the learner's own, with the mistake that was in them */ mine: Retour[]; /** every shell that can be asked today (memoire.ts), by its id */ dus?: string[]; /** whether the server listens (`/jour/games`) */ aloud?: boolean };
export const RIEN: Matiere = { words: [], rules: [], mine: [] };

/** Enough for a round that does not go in circles. */
const ASSEZ = { words: 14, rules: 3 };

/** Whoever has hardly begun plays with the season's words and the easiest rules on top of their own. */
export function completer(m: Matiere, plus: Matiere | null): Matiere {
  if (!plus) return m;
  const [mots, unites] = [new Set(m.words.map((w) => nu(w.fr).toLowerCase())), new Set(m.rules.map((r) => r.unit))];
  return {
    ...m,
    words: [...m.words, ...plus.words.filter((w) => !mots.has(nu(w.fr).toLowerCase())).slice(0, Math.max(0, ASSEZ.words - m.words.length))],
    rules: [...m.rules, ...plus.rules.filter((r) => !unites.has(r.unit)).slice(0, Math.max(0, ASSEZ.rules - m.rules.length))],
  };
}

/** What a rule says when it was not kept. */
export type Regle = { title: string; card: Note | null };

export type Porte = { id: string; a: string; b: string; w: string; tr: string; fr: string; options: string[]; bonne: number; regle: Regle; phrase: PhraseDue };
export type Epreuve = {
  id: string;
  /** the sentence as it lies on the press, word by word */
  mots: string[];
  /** which of them are wrong, from and to; null: nothing is */
  faux: [number, number] | null;
  /** what could stand there instead, the right one among them; with one alone it is written in by itself */
  options: string[];
  juste: string;
  fr: string; vu: string; tr: string;
  regle: Regle | null;
  /** a sentence of the learner's own: whom it was said to, and the hint they got */
  moi?: { who: string; hint: string | null };
  phrase?: PhraseDue;
};
export type Valise = { id: string; mot: string; show: string; tr: string; /** its article, where it has one to choose */ genre: 'm' | 'f' | null; lettres: string[]; /** so many letters are there from the start */ montre: number };

/** Typography as it is printed: a curly apostrophe, and a mark that never stands alone at the start of a line. */
export const imprime = (fr: string): string => fr.replace(/'/g, '’').replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0').trim();
const grand = (fr: string): string => fr.charAt(0).toUpperCase() + fr.slice(1);
const melee = <X,>(list: X[], alea: () => number): X[] => list.map((x) => [alea(), x] as const).sort(([a], [b]) => a - b).map(([, x]) => x);

/** Longer than this and it cannot be read while something moves. */
const LISIBLE = { phrase: 82, porte: 26, epreuve: 78 };

/** The meaning alone: what was said before it stands on a line of its own (`rule_item`). */
const sens = (tr: string): string => tr.trim();

export function porteDe(phrase: PhraseDue, regle: Regle, alea: () => number = Math.random): Porte | null {
  const others = Array.from(new Set(phrase.traps.map(imprime))).filter((x) => x && x !== imprime(phrase.w));
  if (!others.length) return null;
  const options = melee([imprime(phrase.w), ...others.slice(0, 2)], alea);
  if (phrase.fr.length > LISIBLE.phrase || options.some((o) => o.length > LISIBLE.porte)) return null;
  return { id: phrase.id, a: imprime(phrase.a), b: imprime(phrase.b), w: imprime(phrase.w), tr: sens(phrase.tr), fr: imprime(phrase.fr), options, bonne: options.indexOf(imprime(phrase.w)), regle, phrase };
}

/** The part of `fr` that stands between the same beginning and the same end; null where it does not have them. */
function milieu(fr: string, a: number, b: number, like: string[]): string | null {
  const words = fr.split(' ');
  if (words.length < a + b) return null;
  for (let i = 0; i < a; i += 1) if (words[i] !== like[i]) return null;
  for (let i = 1; i <= b; i += 1) if (words[words.length - i] !== like[like.length - i]) return null;
  return words.slice(a, words.length - b).join(' ');
}

/** Mistakes of meaning only: «Il chante mais il est malade» is good French, whatever was meant. At the helm the
 * translation says which one is wanted; as a misprint it would call something wrong that is not. `true`: all of the
 * rule's are like that; else what tells such a trap from a real mistake. */
const conditionnel = (_w: string, trap: string) => /r(ais|ait|ions|iez|aient)$/.test(trap);
const debut = (x: string) => x.split(' ').slice(0, -1).join(' ');
const SENS: Record<string, true | ((w: string, trap: string) => boolean)> = {
  FR2_A11_QUESTION_WORDS: true, FR2_A12_CONNECTORS: true, FR2_A21_CAUSE_CONSEQUENCE: true, FR2_A22_IMP_VS_PC: true, FR2_B11_NE_QUE: true,
  FR2_A21_POLITE_CONDITIONAL: true, FR2_A22_ADVICE_CONDITIONAL: true, FR2_B11_CONDITIONAL: true, FR2_B11_TEMPORAL_FUTURE: true, FR2_B12_ADJ_MEANING: true,
  // «Elle travaille à la rédaction pendant deux ans» can be said as well
  FR2_A21_TIME_PREPOSITIONS: (_w, trap) => trap.startsWith('pendant '),
  FR2_A22_FUTUR_SIMPLE: conditionnel, FR2_A22_FUTUR_IRREGULAR: conditionnel,
  // «Ce matin, tu vois le canal» can be said; «tu as voir» cannot
  FR2_A12_PC_CHUNKS: (w, trap) => debut(w) !== debut(trap),
};
/** Whether a rule's mistakes can be seen without knowing what was meant: only those are printed. */
export const seVoit = (unit: string): boolean => SENS[unit] !== true;

/** A sentence on the press. With `faute` it has the rule's mistake in it. */
export function epreuveDe(phrase: PhraseDue, regle: Regle, faute: boolean, alea: () => number = Math.random): Epreuve | null {
  const fr = imprime(phrase.fr);
  if (fr.length > LISIBLE.epreuve) return null;
  const base = { id: phrase.id, fr, tr: sens(phrase.tr), regle, phrase };
  if (!faute) return { ...base, mots: fr.split(' '), faux: null, options: [], juste: '', vu: fr };
  const avec = (w: string) => imprime(phrase.a ? sentenceOf({ a: phrase.a, w, b: phrase.b }) : grand(sentenceOf({ a: '', w, b: phrase.b })));
  const seulement = SENS[phrase.unit ?? ''];
  if (seulement === true) return null;
  const bien = new Set(seulement ? phrase.traps.filter((x) => seulement(phrase.w, x)).map(avec) : []);
  const tous = Array.from(new Set([...(phrase.wrong ? [imprime(phrase.wrong)] : []), ...phrase.traps.map(avec)])).filter((x) => x !== fr);
  const vus = tous.filter((x) => !bien.has(x));
  for (const vu of vus) {
    const e = ecart(vu, fr);
    if (!e.faux || !e.juste) continue;
    const mots = vu.split(' ');
    const before = e.a ? e.a.split(' ').length : 0;
    const after = e.b ? e.b.split(' ').length : 0;
    const more = tous.filter((x) => x !== vu).map((x) => milieu(x, before, after, mots)).filter((x): x is string => Boolean(x) && x !== e.juste && x !== e.faux);
    return { ...base, mots, faux: [before, mots.length - after - 1], juste: e.juste, vu, options: melee(Array.from(new Set([e.juste, ...more])).slice(0, 3), alea) };
  }
  return null;
}

/** A sentence somebody really said, as it was. */
export function epreuveAMoi(r: Retour): Epreuve | null {
  const [vu, fr] = [imprime(r.was), imprime(r.fr)];
  const e = ecart(vu, fr);
  if (!e.faux || fr.length > LISIBLE.epreuve) return null;
  const mots = vu.split(' ');
  const before = e.a ? e.a.split(' ').length : 0;
  const after = e.b ? e.b.split(' ').length : 0;
  return { id: r.id, mots, faux: [before, mots.length - after - 1], options: e.juste ? [e.juste] : [], juste: e.juste, fr, vu, tr: '', regle: r.why ? { title: r.why, card: null } : null, moi: { who: r.who, hint: r.hint } };
}

const LETTRES = /^[a-zàâäæçéèêëîïôöœùûüÿ]+$/i;
/** Letters that look at home among French ones, for the few that belong to nobody. */
const INTRUS = 'eaisnrtoulé';
/** A word without its article. «d’abord» and «d’accord» have none: they stay whole, and do not fit on the ring. */
export const nu = (fr: string): string => fr.replace(/^(l['’]|les |le |la |une |un |des )/i, '').trim();

export function valiseDe(m: MotDu, alea: () => number = Math.random): Valise | null {
  const mot = nu(m.fr).toLowerCase();
  if (!LETTRES.test(mot) || mot.length < 3 || mot.length > 9 || !m.tr) return null;
  const genre = m.number === 'pl' || /^(les|des) /i.test(m.show ?? m.fr) ? null : m.gender === 'f' || m.gender === 'm' ? m.gender : null;
  const lettres = Array.from(mot);
  // one or two letters too many in a short word: else it is only a matter of order
  const trop = mot.length <= 4 ? 2 : mot.length <= 6 ? 1 : 0;
  const loose = melee(Array.from(INTRUS).filter((l) => !lettres.includes(l)), alea).slice(0, trop);
  let ring = melee([...lettres, ...loose], alea);
  // never with the answer lying there, read from the first letter on
  if (ring.join('').startsWith(mot)) ring = [...ring.slice(2), ...ring.slice(0, 2)];
  return { id: m.id, mot, show: imprime(m.show ?? m.fr), tr: m.tr, genre, lettres: ring, montre: m.missed || mot.length >= 7 ? 1 : 0 };
}

/** What was missed lies on top, and one rule never comes three times in a row. */
export function enOrdre(rules: RegleDue[], seed: string): Array<{ phrase: PhraseDue; regle: Regle }> {
  const piles = rules.map((r) => ({ r, items: [...shuffled(r.items.filter((i) => i.missed), `${seed}${r.unit}`), ...shuffled(r.items.filter((i) => !i.missed), `${seed}${r.unit}x`)] }));
  const out: Array<{ phrase: PhraseDue; regle: Regle }> = [];
  for (let at = 0; piles.some((p) => p.items.length); at += 1) {
    for (const p of piles) {
      // the weakest rule comes a little more often than the last one
      const take = at < 3 && p === piles[0] ? 2 : 1;
      out.push(...p.items.splice(0, take).map((phrase) => ({ phrase: { ...phrase, unit: phrase.unit ?? p.r.unit }, regle: { title: p.r.title, card: p.r.card } })));
    }
  }
  return out;
}

/** Deals one after another; what went wrong comes back a little later, and nothing is ever used up. */
export class Sac<X extends { id: string }> {
  private pile: X[];
  private revient: Array<{ x: X; dans: number }> = [];
  private last: string | null = null;

  constructor(private readonly tous: X[]) {
    this.pile = [...tous];
  }

  get vide(): boolean {
    return this.tous.length === 0;
  }

  next(): X | null {
    if (this.vide) return null;
    this.revient.forEach((r) => { r.dans -= 1; });
    const due = this.revient.findIndex((r) => r.dans <= 0 && r.x.id !== this.last);
    let x: X;
    if (due >= 0) [{ x }] = this.revient.splice(due, 1);
    else {
      if (!this.pile.length) this.pile = [...this.tous];
      // a second round never begins with what has just been there
      const at = this.pile.length > 1 && this.pile[0].id === this.last ? 1 : 0;
      [x] = this.pile.splice(at, 1);
    }
    this.last = x.id;
    return x;
  }

  /** It went wrong: after so many others it is asked again. */
  encore(x: X, dans = 3): void {
    if (!this.revient.some((r) => r.x.id === x.id)) this.revient.push({ x, dans });
  }
}

/** The shells of one game: each has its own letter in front. */
export const dus = (m: Matiere, lettre: 'f:' | 'o:' | 't:'): string[] => (m.dus ?? []).filter((id) => id.startsWith(lettre));
/** Three of the games bring what they are played with. */
const SEULS: readonly JeuId[] = ['toits', 'service', 'trou'];

/** How much of it is really due: rules, mistakes, words. */
export function combien(m: Matiere): Record<JeuId, number> {
  return {
    canal: m.rules.filter((r) => r.items.length).length,
    coquilles: m.mine.filter((r) => epreuveAMoi(r)).length + m.rules.reduce((n, r) => n + (seVoit(r.unit) ? r.items.filter((i) => i.missed).length : 0), 0),
    valises: m.words.filter((w) => valiseDe(w)).length,
    toits: new Set([...m.rules.map((r) => formeDe(r.unit)), ...dus(m, 'f:').map((id) => id.split(':')[2])].filter(Boolean)).size,
    service: dus(m, 'o:').length,
    trou: dus(m, 't:').length + m.rules.reduce((n, r) => n + r.items.filter((i) => i.missed && !i.id.startsWith('f:')).length, 0),
  };
}

/** Whether there is anything to play with: misprints can be hunted by somebody who has not made one yet. */
export const jouable = (m: Matiere, jeu: JeuId): boolean => SEULS.includes(jeu) || (jeu === 'valises' ? m.words.some((w) => valiseDe(w)) : m.rules.some((r) => r.items.length) || (jeu === 'coquilles' && m.mine.some((r) => epreuveAMoi(r))));
