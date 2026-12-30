/**
 * Le jour · «Le trou de mémoire»: what Gus has forgotten, and whether what is whispered to him is it.
 *
 * Each of his little parts (pieces.json) tells something from its first line to its last. In between come the learner's
 * own sentences: the ones that went wrong here before, those of the rules that are due, and what they once wrote to
 * somebody with a mistake in it. A sentence that goes wrong is asked again after a few others, when it has to be
 * remembered and can no longer be repeated.
 *
 * `{a|b}` in a line stands for more than one good way to say it. Whatever else is right as well, the learner may say so:
 * that counts neither way. Pure: no screen, no clock, no network.
 */
import { fold, juger } from '../jugement';
import type { Jugement } from '../jugement';
import type { Lang } from '../types';
import { dus, imprime } from './matiere';
import type { Matiere, Regle } from './matiere';
import type { Demande } from './memoire';
import pieces from './pieces.json';

type Niveau = 'A1' | 'A2' | 'B1';
export type Texte = { fr: string; de: string; en: string; /** what helps to remember it, or to see why */ dit: { de: string; en: string } };
export type Piece = { id: string; n: Niveau; titre: { fr: string; de: string; en: string }; l: Texte[] };
export const PIECES = pieces as Piece[];
const RANG: Record<Niveau, number> = { A1: 0, A2: 1, B1: 2 };
/** After so many right ones the parts of the next level come as well. */
export const PALIER = 8;
/** Every third line is one of the learner's own. */
const CHAQUE = 3;
/** Longer than this and nobody can whisper it. */
const LONG = 64;

export type Replique = {
  id: string; fr: string; accept: string[]; tr: string; strict: boolean;
  regle: Regle | null; memo: Demande['coquille'];
  /** a sentence of the learner's own: whom it was said to, and how. There is no translation of it */
  moi?: { who: string; was: string };
};

/** Every way a line can be said, the first one first. */
export function ouvrir(fr: string): string[] {
  const m = /\{([^{}]*)\}/.exec(fr);
  if (!m) return [fr];
  return m[1].split('|').flatMap((x) => ouvrir(fr.slice(0, m.index) + x + fr.slice(m.index + m[0].length)));
}

export function repliqueDe(p: Piece, i: number, lang: Lang): Replique {
  const l = p.l[i];
  const accept = ouvrir(l.fr);
  const regle = { title: l.dit[lang], card: null };
  return { id: `t:${p.id}:${i}`, fr: accept[0], accept, tr: l[lang], strict: false, regle, memo: { fr: accept[0], faux: '', tr: l[lang], titre: regle.title } };
}

export function trouver(id: string): [Piece, number] | null {
  const [t, name, i] = id.split(':');
  const p = t === 't' ? PIECES.find((x) => x.id === name) : undefined;
  return p?.l[Number(i)] ? [p, Number(i)] : null;
}

/** What this learner has to say again: first what went wrong, then the other sentences of the rules that are due. */
export function aSoi(m: Matiere, lang: Lang): Replique[] {
  const encore = dus(m, 't:').flatMap((id) => { const at = trouver(id); return at ? [repliqueDe(at[0], at[1], lang)] : []; });
  const mien = m.mine.filter((r) => r.fr.length <= LONG && fold(r.fr) !== fold(r.was)).map((r): Replique => {
    const [fr, was] = [imprime(r.fr), imprime(r.was)];
    return { id: r.id, fr, accept: [fr], tr: '', strict: true, regle: r.why || r.hint ? { title: (r.why ?? r.hint) as string, card: null } : null, memo: { fr, faux: was, tr: '', who: r.who }, moi: { who: r.who, was } };
  });
  const regles = m.rules.map((r) => r.items.filter((i) => i.tr.trim() && i.accept.length && i.fr.length <= LONG && !i.id.startsWith('f:')).map((i): [boolean, Replique] => {
    const [fr, tr] = [imprime(i.fr), i.tr.trim()];
    return [Boolean(i.missed), { id: i.id, fr, accept: Array.from(new Set([fr, ...i.accept.map(imprime)])), tr, strict: i.strict, regle: { title: r.title, card: r.card }, memo: { fr, faux: '', tr, unit: i.unit ?? r.unit, titre: r.title, a: i.a, w: i.w, b: i.b, traps: i.traps.slice(0, 2) } }];
  }));
  // the rules in turn, so that no one of them comes three times in a row
  const tour = (missed: boolean) => { const rows = regles.map((r) => r.filter(([x]) => x === missed).map(([, x]) => x)); return Array.from({ length: Math.max(0, ...rows.map((r) => r.length)) }, (_, k) => rows.flatMap((r) => r[k] ?? [])).flat(); };
  const seen = new Set<string>();
  return [...encore, ...melange(mien, tour(true)), ...tour(false)].filter((x) => !seen.has(x.id) && Boolean(seen.add(x.id)));
}
const melange = <X,>(a: X[], b: X[]): X[] => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter((x): x is X => x !== undefined);

export class Repertoire {
  piece: Piece;
  private ligne = 0;
  private n = 0;
  private last = '';
  private readonly jouees = new Set<string>();
  private readonly soi: Replique[];
  private revient: Array<{ r: Replique; dans: number }> = [];
  justes = 0;

  constructor(private readonly niveau: Niveau, m: Matiere, private readonly lang: Lang, private readonly alea: () => number = Math.random) {
    this.soi = aSoi(m, lang);
    this.piece = this.choisir();
  }

  private get ouvert(): number {
    return Math.min(2, RANG[this.niveau] + Math.floor(this.justes / PALIER));
  }

  /** The next part: one that has not been played yet, of the level that is open and at most one below it. */
  private choisir(): Piece {
    const all = PIECES.filter((p) => RANG[p.n] <= this.ouvert && RANG[p.n] >= this.ouvert - 1);
    let fresh = all.filter((p) => !this.jouees.has(p.id));
    if (!fresh.length) { all.forEach((p) => this.jouees.delete(p.id)); fresh = all.filter((p) => p !== this.piece); }
    const best = fresh.filter((p) => RANG[p.n] === this.ouvert);
    const from = best.length ? best : fresh;
    const p = from[Math.floor(this.alea() * from.length) % from.length];
    this.jouees.add(p.id);
    return p;
  }

  prochaine(): Replique {
    const r = this.suivante();
    this.last = r.id;
    this.n += 1;
    return r;
  }

  private suivante(): Replique {
    this.revient.forEach((x) => { x.dans -= 1; });
    const back = this.revient.findIndex((x) => x.dans <= 0 && x.r.id !== this.last);
    if (back >= 0) return this.revient.splice(back, 1)[0].r;
    if (this.n % CHAQUE === CHAQUE - 1 && this.soi.length) return this.soi.shift() as Replique;
    if (this.ligne >= this.piece.l.length) { this.piece = this.choisir(); this.ligne = 0; }
    this.ligne += 1;
    return repliqueDe(this.piece, this.ligne - 1, this.lang);
  }

  juste(): void {
    this.justes += 1;
  }

  /** It did not come, or not alone: after three others it is asked again. */
  encore(r: Replique): void {
    if (!this.revient.some((x) => x.r.id === r.id)) this.revient.push({ r, dans: 4 });
  }
}

// ---- what was whispered ----

export type Avis = Jugement & { /** the good way to say it that is nearest */ fr: string; /** where it was different: from, to */ manque: Array<[number, number]> };
const MOTS = /[^\s’'«».,!?;:…-]+[’']?/g;
const decoupe = (fr: string) => Array.from(fr.matchAll(MOTS), (m) => ({ mot: fold(m[0]).replace(/'$/, ''), de: m.index as number, a: (m.index as number) + m[0].length }));

/** Which words of `want` were not said, in their order. */
function ecartMots(said: string, want: string): { n: number; manque: Array<[number, number]> } {
  const [x, y] = [decoupe(imprime(said)), decoupe(want)];
  const t = Array.from({ length: x.length + 1 }, () => new Array<number>(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i -= 1) for (let k = y.length - 1; k >= 0; k -= 1) t[i][k] = x[i].mot === y[k].mot ? t[i + 1][k + 1] + 1 : Math.max(t[i + 1][k], t[i][k + 1]);
  const manque: Array<[number, number]> = [];
  let [i, k] = [0, 0];
  while (k < y.length) {
    if (i < x.length && x[i].mot === y[k].mot) { i += 1; k += 1; } else if (i < x.length && t[i + 1][k] > t[i][k + 1]) i += 1;
    else { manque.push([y[k].de, y[k].a]); k += 1; }
  }
  return { n: x.length + y.length - 2 * t[0][0], manque };
}

const ouvert = (x: string): string => x.replace(/[‐‑‒–-]/g, ' ');

export function ecouter(r: Replique, said: string): Avis {
  const best = r.accept.map((fr) => ({ fr, ...ecartMots(said, fr) })).reduce((a, b) => (b.n < a.n ? b : a));
  let j = juger(said, r.accept, { strict: r.strict });
  if (!j.ok && !r.strict) {
    // «donne lui», «ou habitez vous»: a hyphen that a thumb leaves out is a slip and no other French
    const [x, all] = [ouvert(said), r.accept.map(ouvert)];
    if (juger(x, all).ok) j = { ok: true, note: 'typo', word: /[^\s,]+-[^\s.,!?]+/.exec(best.fr)?.[0].toLowerCase() };
  }
  return { ...j, fr: best.fr, manque: j.ok ? [] : best.manque };
}

/** «J’… v… u… c…»: how the words begin, for somebody to whom it is not coming today. */
export const amorce = (fr: string): string => decoupe(fr).map(({ de }) => `${fr.charAt(de)}…`).join(' ');

// ---- what Gus does without a line ----

type Mot = { fr: string; de: string; en: string };
const m = (fr: string, de: string, en: string): Mot => ({ fr, de, en });
/** He fills the silence, and it does not get better. */
export const MEUBLE: Mot[][] = [
  [
    m('Euh… Un instant. Je respire.', 'Äh … Einen Moment. Ich atme.', 'Er… One moment. I am breathing.'),
    m('Ce silence est voulu.', 'Diese Stille ist Absicht.', 'This silence is intended.'),
    m('Regardez bien ma main gauche.', 'Schaut euch meine linke Hand genau an.', 'Take a good look at my left hand.'),
    m('Quel public ! Vraiment.', 'Was für ein Publikum! Wirklich.', 'What an audience! Really.'),
  ],
  [
    m('Règle numéro quatre : un artiste a toujours faim.', 'Regel Nummer vier: Ein Künstler hat immer Hunger.', 'Rule number four: an artist is always hungry.'),
    m('Je connais aussi une danse. Personne ne la connaît.', 'Ich kann auch einen Tanz. Niemand kennt ihn.', 'I also know a dance. Nobody has heard of it.'),
    m('Cette chaise a joué avec les plus grands.', 'Dieser Stuhl hat mit den Größten gespielt.', 'This chair has acted with the greatest.'),
    m('Il y a un sandwich dans ma poche. Il joue aussi.', 'In meiner Tasche ist ein Sandwich. Es spielt mit.', 'There is a sandwich in my pocket. It is in the play too.'),
  ],
  [
    m('Et maintenant, l’arbre. Je suis l’arbre.', 'Und jetzt der Baum. Ich bin der Baum.', 'And now the tree. I am the tree.'),
    m('Règle numéro neuf : si tout va mal, on salue.', 'Regel Nummer neun: Wenn alles schiefgeht, verbeugt man sich.', 'Rule number nine: if everything goes wrong, take a bow.'),
    m('Mon grand-père faisait ce silence mieux que moi.', 'Mein Großvater konnte diese Stille besser als ich.', 'My grandfather did this silence better than I do.'),
  ],
];
/** Seconds after which the next of them comes. */
export const PATIENCE = [8, 17, 27];
/** Whatever he has just said, it was meant like that. */
export const VOULU: Mot[] = [
  m('C’était voulu.', 'Das war Absicht.', 'That was intended.'),
  m('C’est du théâtre moderne.', 'Das ist modernes Theater.', 'That is modern theatre.'),
  m('Règle numéro six : un génie improvise.', 'Regel Nummer sechs: Ein Genie improvisiert.', 'Rule number six: a genius improvises.'),
  m('Ils rient. Donc c’est bon.', 'Sie lachen. Also ist es gut.', 'They are laughing. So it is good.'),
  m('Personne n’a rien vu.', 'Niemand hat etwas gemerkt.', 'Nobody noticed a thing.'),
];
