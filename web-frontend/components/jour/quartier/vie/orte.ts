/** Der Boden des Viertels und alle Stellen, an denen man etwas tun kann. Maße im Straßenmaß (m/plan.ts), wenn nichts anderes dabeisteht. */
import { HY, HY2 } from '../ville/monde';
import { P3, arrondi, ligne, pli, rue } from '../ville/plan';
import { drin } from './wege';
import type { P2 } from './wege';
import type { JeuId, LieuId, Qui } from '../socle/monde';
const lim = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const wq = (x: number, z: number): P2 => {
  const q = pli(x, z);
  return [q.x, q.z];
};
export const SETZ = (u: number, h: number, p: number) => h * Math.sin(lim(u, 0, 1) * Math.PI) ** p;
type Br = { a: P2; b: P2; w: number; h: number; p: number };
export const B1: Br = { a: [-5.4, 3.0], b: [-5.4, 11.4], w: 0.86, h: 1.75, p: 0.72 };
export const B2: Br = { a: [18.9, 2.6], b: [18.0, 12.3], w: 1.28, h: 1.35, p: 0.8 };
export const aufBruecke = (b: Br, x: number, z: number) => {
  const dx = b.b[0] - b.a[0];
  const dz = b.b[1] - b.a[1];
  const l = Math.hypot(dx, dz);
  const u = ((x - b.a[0]) * dx + (z - b.a[1]) * dz) / l;
  const v = ((x - b.a[0]) * dz - (z - b.a[1]) * dx) / l;
  return u > -0.5 && u < l + 0.5 ? { u: u / l, v, l } : null;
};
/** Höhe des Bodens in Weltmaß, oder NaN, wo man nicht gehen kann. `1` dahinter: Brücke oder Treppe, dort wird kein Hindernis gesucht. */
export function bodenStadt(d: number, hang: P2[]) {
  const nord: [number, number] = [d >= 100 ? -37.2 : -23.5, d >= 40 ? 32.4 : 15.5];
  const KS = 10.5;
  const sued: P2[] =
    d >= 40
      ? [
          ...ligne(-24, 33, KS),
          ...arrondi([wq(33, KS), [24.3, 18.4, 2], [20.6, 21.4, 3], [12.9, 21]]),
          ...arrondi([[12.9, 21], [-8.9, 21, 2.4], wq(-24, KS)]).slice(1),
        ]
      : [...ligne(-24, 15.9, KS), ...arrondi([[15.9, KS], [15.9, 21, 3], [-8.9, 21, 2.4], wq(-24, KS)])];
  const garten: P2[] = [
    ...ligne(-24, -38, KS),
    ...arrondi([wq(-38, KS), [-17.4, 33.6, 3], [0.6, 33.6, 4], [0.6, 21]]),
    ...arrondi([[0.6, 21], [-8.9, 21, 2.4], wq(-24, KS)]).slice(1),
  ];
  const WA = hang[hang.length - 1];
  const huegel: P2[] = [
    ...hang,
    ...(d >= 365
      ? arrondi([
          [-25.2, -16.4],
          [-27.5, -28, 5],
          [-21, -41.5, 6],
          [7, -41.5, 4],
          [7, -26],
        ])
      : arrondi([
          [WA[0], WA[1]],
          [-29.2, -3.5, 4],
          [-25, -17, 5],
          [-16, -26, 5],
          [15.9, -26, 3],
          [15.9, -17],
        ]).slice(1)),
    ...(d >= 365 ? [[15.9, -26] as P2] : []),
  ];
  const terr = arrondi(
    [
      [-19.5, -31.5, 2],
      [4.4, -31.5, 2],
      [4.4, -39.4, 3],
      [-18.6, -39.6, 4],
    ],
    true,
  );
  const gasse: P2[] = [
    [15.3, -2.7],
    [18.4, -2.7],
    [25.6, -12.2],
    [15.1, -13],
  ];
  return (x: number, z: number): number | [number, 1] => {
    const r = rue(x, z);
    for (const b of d >= 40 ? [B1, B2] : [B1]) {
      const q = aufBruecke(b, x, z);
      if (q && Math.abs(q.v) < b.w) return [Math.max(0.02, 0.02 + SETZ(q.u, b.h, b.p) * 0.985), 1];
    }
    if (Math.abs(x + 5.4) < 1.25 && z < -2.6 && z > -12.9) return [HY * lim((-4 - z) / 8.4, 0, 1), 1];
    if (d >= 365 && Math.abs(x - 2.6) < 0.95 && z < -26.7 && z > -32) return [HY + (HY2 - HY) * lim((-27.2 - z) / 4.3, 0, 1), 1];
    if (r.z > -2.96 && r.z < 3.2 && r.s > nord[0] && r.s < nord[1]) return 0;
    if (d >= 10 && x > 0.5 && x < 15.3 && z > -16.3 && z < -11.5) return 0;
    if (d >= 40 && drin(x, z, gasse)) return 0;
    if (r.z > 10.62 && z > 0 && drin(x, z, sued)) return 0;
    if (d >= 100 && r.z > 10.62 && z > 8 && drin(x, z, garten)) return Math.hypot((x + 3.5) / 1.55, z - 26.6) < 2.35 ? NaN : 0;
    if (d >= 365 && drin(x, z, terr)) return HY2;
    if (z < -5 && drin(x, z, huegel)) {
      if (d >= 365 && z < -26.9 && z > -31.6 && x > -19.5 && x < 4.6) return NaN;
      return HY;
    }
    return NaN;
  };
}
export type Art = 'laden' | 'spiel' | 'ort' | 'person' | 'sitz' | 'haus' | 'ente' | 'gare' | 'boden' | 'katze';
/** Ein Ort, an dem man etwas tun kann; wie er heißt und was man dort tut, steht in `textes.ts`. */
export type Ziel = {
  id: string;
  art: Art;
  /** Standplatz im Weltmaß */ p: P2;
  /** Blickrichtung der Figur */ blick: number;
  ab: number;
  a?: number;
  /** Mitte für die Kamera und das Antippen */ m: [number, number, number];
  r: number;
  jeu?: JeuId;
  lieu?: LieuId;
  who?: Qui;
  sitz?: { p: [number, number, number]; h: number; haltung: 'bank' | 'trinkt' | 'liest' | 'sitzt' };
};
const N = Math.PI;
const S = 0;
const z = (
  id: string,
  art: Art,
  x: number,
  zz: number,
  blick: number,
  m: [number, number, number],
  r: number,
  o: Partial<Ziel> = {},
): Ziel => {
  const q = o.ab === -1 ? { x, z: zz, cap: 0 } : pli(x, zz);
  return { id, art, p: [q.x, q.z], blick: blick + q.cap, m: o.ab === -1 ? m : P3(...m), r, ...o, ab: Math.max(1, o.ab ?? 1) };
};
/** `welt(...)`: Maße schon im Weltmaß. */
const welt = (
  id: string,
  art: Art,
  x: number,
  zz: number,
  blick: number,
  m: [number, number, number],
  r: number,
  o: Partial<Ziel> = {},
): Ziel => ({ id, art, p: [x, zz], blick, m, r, ab: 1, ...o });
const bank = (x: number, zz: number, ry: number, o: Partial<Ziel> = {}, w = false): Ziel => {
  const q = w ? { x, z: zz, cap: 0 } : pli(x, zz);
  const a = ry + q.cap;
  return {
    id: `bank-${x}`,
    art: 'sitz',
    p: [q.x + Math.sin(a) * 0.62, q.z + Math.cos(a) * 0.62],
    blick: a,
    m: [q.x, o.m?.[1] ?? 0.6, q.z],
    r: 0.95,
    ab: 1,
    ...o,
    sitz: { p: [q.x + Math.sin(a) * 0.06, (o.m?.[1] ?? 0.6) - 0.6, q.z + Math.cos(a) * 0.06], h: 0.46, haltung: 'liest' },
  };
};
export const ZIELE: Ziel[] = [
  z('haus', 'haus', -3.03, -2.25, N, [-3.05, 1.5, -2.9], 1.3, { lieu: 'porte' }),
  z('fleuriste', 'laden', 13.02, -1.9, N, [13, 1.7, -2.8], 2.1, { lieu: 'fleuriste' }),
  z('boutique', 'laden', -16.1, -1.9, N, [-17.2, 1.8, -2.9], 3.2, { lieu: 'boutique', ab: 10 }),
  z('meubles', 'laden', 23.3, -1.9, N, [22.9, 1.8, -2.9], 3.9, { lieu: 'meubles', ab: 40 }),
  z('brocante', 'laden', 8.5, 1.75, N, [8.5, 0.8, 0.5], 1.1, { ab: 10 }),
  z('service', 'spiel', 2.0, 0.55, N, [2.0, 1.4, -1.9], 2.4, { jeu: 'service', lieu: 'mistral' }),
  z('coquilles', 'spiel', -10.4, -1.9, N, [-10.2, 2.2, -3], 3.4, { jeu: 'coquilles', lieu: 'imprimerie' }),
  z('canal', 'spiel', -21.2, 2.35, S, [-20.4, 0, 6.5], 3, { jeu: 'canal', lieu: 'ecluse' }),
  welt('trou', 'spiel', -11.4, -14.9, N, [-12.6, HY + 2.4, -17.4], 4.2, { jeu: 'trou', lieu: 'theatre' }),
  welt('valises', 'spiel', -0.5, 18.3, N, [-0.35, 1.7, 16.7], 2.3, { jeu: 'valises', lieu: 'consigne' }),
  z('toits', 'spiel', -3.03, -2.25, N, [1.1, 17.5, -6], 5, { jeu: 'toits', lieu: 'toits' }),
  welt('gare', 'gare', 8.4, 18.6, N, [8.4, 2.2, 16.9], 4.6, { lieu: 'gare' }),
  welt('kiosque', 'gare', -4.7, 20.2, -1.75, [-6.35, 1.5, 19.3], 1.5, { lieu: 'kiosque' }),
  z('boulangerie', 'ort', 8.4, -1.9, N, [8.4, 1.8, -2.8], 2.3, { lieu: 'boulangerie' }),
  z('colonne', 'ort', -2.05, 1.35, -2.1, [-3.05, 2, 2.05], 0.9, { lieu: 'colonne' }),
  z('arbre', 'ort', -6.4, 1.9, -2.3, [-7.5, 1.5, 0.9], 1.1, { lieu: 'arbre' }),
  z('ente', 'ente', 0.5, 3.02, S, [0.3, -0.4, 5], 1.2, { lieu: 'napoleon' }),
  welt('cour', 'ort', 9.9, -13.4, -1.75, [7, 1, -14], 3, { lieu: 'cour', ab: 40 }),
  welt('jardin', 'ort', -6.3, 24.2, 0, [-6, 1, 27], 4, { lieu: 'jardin', ab: 100 }),
  welt('moulin', 'ort', -12.4, -32.9, N, [-14.2, HY2 + 2.5, -35.6], 3, { lieu: 'moulin', ab: 365 }),
  z('peniche', 'ort', -28.4, 2.7, S, [-28.4, 0.4, 5.1], 3, { lieu: 'peniche', ab: 100 }),
  bank(13.2, 1.0, 0),
  bank(-11.8, 1.6, Math.PI),
  bank(-19.2, 1.8, 0),
  bank(4.2, 11.98, Math.PI, {}, true),
  bank(-6.2, 15.1, 0, {}, true),
  bank(11.9, 18.5, 0, { p: [10.62, 18.75] }, true),
  bank(29.5, 1.2, 0, { ab: 40 }),
  bank(-1.1, -18.3, 0, { m: [-1.1, HY + 0.6, -18.3] }, true),
  (() => {
    const [x, zz] = [-0.35 - 0.86, -0.78];
    return {
      ...z('tisch', 'sitz', x - 0.55, zz + 0.5, Math.PI / 2, [x, 0.6, zz], 0.5, {}),
      sitz: { p: [x + 0.14, 0, zz] as [number, number, number], h: 0.46, haltung: 'trinkt' as const },
    };
  })(),
];
export const zielVon = (id: string) => ZIELE.find((q) => q.id === id) as Ziel;
