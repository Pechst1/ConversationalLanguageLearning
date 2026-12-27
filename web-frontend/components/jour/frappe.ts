/**
 * Le clavier · the keyboard of the house: what each key can do, and what a stroke does to a text.
 * Pure: no screen, no clock. It never knows what the right answer is.
 */
import voisins from './voisins.json';
import type { Lang } from './types';

export type Etat = { text: string; a: number; b: number };
/** droite ↗ · haut ↑ · gauche ↖ · bas ↓: the way the accent itself is drawn */
export type Sens = 'droite' | 'haut' | 'gauche' | 'bas';
export type Touche = { id: string; fr: string; gestes?: Partial<Record<Sens, string>> };

const GESTES: Record<string, Partial<Record<Sens, string>>> = {
  e: { droite: 'é', haut: 'ê', gauche: 'è', bas: 'ë' },
  a: { gauche: 'à', haut: 'â', droite: 'æ' },
  u: { gauche: 'ù', haut: 'û', bas: 'ü' },
  i: { haut: 'î', bas: 'ï' },
  o: { haut: 'ô', droite: 'œ' },
  c: { haut: 'c’', bas: 'ç' },
  q: { haut: 'qu’', droite: 'qu' },
  '’': { haut: '-' },
};
// the letters French drops a vowel after; there are no others
for (const l of 'djlmnst'.split('')) GESTES[l] = { haut: `${l}’` };

const touches = (row: string): Touche[] => row.split('').map((fr) => ({ id: fr, fr, gestes: GESTES[fr] }));

/** Eleven to a row, as at home: where German has ü ö ä, Lausanne has è é à. */
export const LETTRES: Record<Lang, Touche[][]> = {
  de: ['qwertzuiopè', 'asdfghjkléà', 'yxcvbnm’'].map(touches),
  en: ['qwertyuiopè', 'asdfghjkléà', 'zxcvbnm’'].map(touches),
};
/** beside the space bar, on both layers */
export const POINT: Touche = { id: '?', fr: '?', gestes: { haut: '!', gauche: '.', droite: ',', bas: ':' } };
export const SIGNES: Touche[][] = ['1234567890€', '-/:;()«»&@+', '.,!…%°=’'].map((r) => r.split('').map((fr) => ({ id: fr, fr })));

const FIN = /(^|[.!?…]\s+)$/;
/** Does a sentence begin here? */
export const debut = ({ text, a }: Etat): boolean => FIN.test(text.slice(0, a));

const mettre = ({ text, a, b }: Etat, s: string, back = 0): Etat => {
  const from = Math.max(0, a - back);
  return { text: text.slice(0, from) + s + text.slice(b), a: from + s.length, b: from + s.length };
};

export const majuscule = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** One stroke. French puts a space before ? ! : ; and two spaces end a sentence. */
export function taper(e: Etat, s: string, phrase = false): Etat {
  const avant = e.text.slice(0, e.a);
  if (s === ' ') {
    if (!avant || /[’]$/.test(avant)) return e;
    if (/\s$/.test(avant)) return phrase && /[^\s.,;:!?…’-] $/.test(avant) ? mettre(e, '. ', 1) : e;
    return mettre(e, ' ');
  }
  if (/^[?!:;]$/.test(s) && avant) return mettre(e, /[?!]$/.test(avant) ? s : `\u00a0${s}`, /\s$/.test(avant) ? 1 : 0);
  if (/^[.,…]$/.test(s) && / $/.test(avant)) return mettre(e, s, 1);
  return mettre(e, s);
}

export function effacer(e: Etat, mot = false): Etat {
  if (e.a !== e.b) return mettre(e, '');
  if (!e.a) return e;
  if (!mot) return mettre(e, '', 1);
  const avant = e.text.slice(0, e.a);
  return mettre(e, '', avant.length - avant.replace(/(\s+|[^\s’]+’?\s*)$/, '').length || 1);
}

export const deplacer = (e: Etat, by: number): Etat => {
  const at = Math.min(e.text.length, Math.max(0, (by < 0 ? e.a : e.b) + by));
  return { ...e, a: at, b: at };
};

const VUES = 'qwertzuiopèasdfghjkléàyxcvbnm’';
const V = voisins as Record<string, string>;
const nu = (c: string) => (/[êë]/.test(c) ? 'e' : /[âæ]/.test(c) ? 'a' : /[ùûü]/.test(c) ? 'u' : /[îï]/.test(c) ? 'i' : /[ôœ]/.test(c) ? 'o' : c === 'ç' ? 'c' : c);
/** How unlikely a letter is after another in French at large (tenths of a nat). */
export function rarete(avant: string, id: string): number {
  const row = V[nu(avant.toLowerCase()).replace('’', "'")] ?? V[' '];
  const at = VUES.indexOf(id);
  return at < 0 ? 40 : row.charCodeAt(at) - 33;
}

export type Boite = { id: string; x: number; y: number; w: number; h: number };
/** The key under a finger. In the middle of a key it is that key, always; between two, the likelier one. */
export function viser(boites: Boite[], x: number, y: number, avant: string): string | null {
  let near: Boite | null = null;
  let d0 = Infinity;
  for (const b of boites) {
    const dx = Math.max(Math.abs(x - b.x) - b.w / 2, 0);
    const dy = Math.max(Math.abs(y - b.y) - b.h / 2, 0);
    const d = dx * dx + dy * dy + ((x - b.x) ** 2 + (y - b.y) ** 2) * 1e-4;
    if (d < d0) { d0 = d; near = b; }
  }
  if (!near || d0 > 900) return null;
  const letter = (b: Boite) => VUES.includes(b.id);
  if (!letter(near) || (Math.abs(x - near.x) < near.w * 0.3 && Math.abs(y - near.y) < near.h * 0.36)) return near.id;
  const cost = (b: Boite) => (x - b.x) ** 2 / 84 + (y - b.y) ** 2 / 112 + rarete(avant, b.id) / 10;
  return boites.filter((b) => letter(b) && Math.abs(b.x - x) < b.w * 1.1 && Math.abs(b.y - y) < b.h).reduce((m, b) => (cost(b) < cost(m) ? b : m), near).id;
}

const ANGLE: Record<Sens, number> = { gauche: -45, haut: 0, droite: 45, bas: 180 };
export const SEUIL = 13;
/** Which way the finger went, among the ways this key has. */
export function sens(t: Touche, dx: number, dy: number): Sens | null {
  if (!t.gestes || Math.hypot(dx, dy) < SEUIL) return null;
  const at = (Math.atan2(dx, -dy) * 180) / Math.PI;
  let best: Sens | null = null;
  let off = 62;
  for (const s of Object.keys(t.gestes) as Sens[]) {
    const d = Math.abs(((at - ANGLE[s] + 540) % 360) - 180);
    if (d < off) { off = d; best = s; }
  }
  return best;
}
