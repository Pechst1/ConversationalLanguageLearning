/**
 * Paris houses from parts: windows, shutters, balconies, shopfronts, awnings, zinc roofs. Colours and shapes come from the app's pictures
 * (decors/kit.tsx, decors/dehors.tsx, mouvement/rue.tsx). Everything is in metres; a wall stands in x/y, its front at z = 0, facing +z.
 */
import * as THREE from 'three';
import { Tas, clair, mele, sombre } from './tas';
import type { Coul, Ouv } from './tas';
import type { Images } from './images';
import type { Lampe } from './peinture';

export const C = {
  ink: '#14110d',
  paper: '#f1ece1',
  cream: '#f8f3e8',
  sand: '#e8dcc0',
  kraft: '#d6c4a0',
  stone: '#c9c2b2',
  grey: '#a59e8f',
  slate: '#6b6560',
  red: '#d8321a',
  redDark: '#9c2411',
  rose: '#eba894',
  blue: '#1d3a8a',
  navy: '#14285f',
  night: '#1a2a5c',
  sky: '#c9d7e6',
  skyLight: '#dfe8ee',
  steel: '#7f9bd0',
  yellow: '#f3c318',
  brass: '#c49a0a',
  green: '#2c6a5d',
  greenDark: '#1f4f45',
  greenLight: '#8fb3a4',
  olive: '#5d6e35',
  wood: '#8a5a32',
  woodDark: '#6b4428',
  woodLight: '#b9875a',
  mur1: '#ead9b4',
  mur2: '#e2cfa6',
  mur3: '#eee2c6',
  notre: '#e6d3a8',
  zinc: '#8d9ab3',
  zincClair: '#aab8d0',
  zincVert: '#7f8ba3',
  brique: '#b0583a',
  briqueF: '#8c4128',
  terre: '#d98a5c',
  pave: '#cdbf9f',
  pave2: '#d9cdb4',
  joint: '#c6baa0',
  bord: '#bdb29a',
  eau: '#9dbfd0',
  vitre: '#9fb0c4',
  arbre: '#7fa08c',
  arbre2: '#8fb3a4',
  herbe: '#9db27c',
};
/** The building style: `gros` makes trims and frames thicker, `fase` makes edges rounder. */
export const style = { gros: 1, fase: 1 };
const G = () => style.gros;
const B = (b: number) => b * style.fase;

/** What a build hands back to the world: lamps, see-through glass, named spots. */
export type Chantier = {
  t: Tas;
  verre: Tas;
  im: Images;
  lampes: Lampe[];
  pts: Map<string, { p: THREE.Vector3; cap: number }>;
  /** Windows that an episode opens */ volets: { p: THREE.Vector3; cap: number; w: number; h: number; c: Coul }[];
};
export const chantier = (im: Images, graine = 7): Chantier => ({
  t: new Tas(graine),
  verre: new Tas(graine + 1),
  im,
  lampes: [],
  pts: new Map(),
  volets: [],
});
/** Remembers a spot in the current space. */
export const point = (k: Chantier, nom: string, x: number, y: number, z: number, ry = 0) => {
  k.pts.set(nom, { p: k.t.monde(x, y, z), cap: k.t.cap + ry });
};
export const lampe = (k: Chantier, x: number, y: number, z: number, r = 4.5, c: Coul = '#ffb65a', f = 1) => {
  k.lampes.push({ p: k.t.monde(x, y, z), c, r, f });
};

/* ---- Ironwork ------------------------------------------------------------------------------------------------- */
export type Fer = { c?: Coul; pas?: number; motif?: 'droit' | 'rond' | 'croix' | 'panse'; d?: number };
/** Railing from x0 to x1, h high. */
export function ferronnerie(t: Tas, x0: number, x1: number, y: number, z: number, h: number, o: Fer = {}) {
  const c = o.c ?? C.ink;
  const g = G();
  const d = (o.d ?? 0.022) * g;
  const w = x1 - x0;
  const pas = (o.pas ?? 0.15) * (g > 1.2 ? 1.45 : 1);
  const n = Math.max(2, Math.round(w / pas));
  t.avec({ gloss: 0.25 }, () => {
    t.boite((x0 + x1) / 2, y + h - 0.045 * g, z, w + d * 2, 0.05 * g, 0.07 * g, c, { b: 0.012 });
    t.boite((x0 + x1) / 2, y + 0.05, z, w, 0.025 * g, 0.03 * g, c);
    if (o.motif !== 'droit') t.boite((x0 + x1) / 2, y + h * 0.74, z, w, 0.02 * g, 0.025 * g, c);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (w * i) / n;
      if (o.motif === 'panse' && i && i < n) {
        const p = (v: number) => z + Math.sin(Math.min(1, v / 0.8) * Math.PI) * 0.11 * (v < 0.8 ? 1 : 0);
        t.tube(
          [0, 0.2, 0.4, 0.6, 0.8, 0.93].map((v) => [x, y + 0.05 + (h - 0.1) * v, p(v)]),
          d * 0.55,
          c,
          4,
        );
      } else t.boite(x, y + 0.05, z, d * (i % n ? 1 : 1.7), h - 0.1, d * (i % n ? 1 : 1.7), c, { sans: '+y-y' });
    }
    if (o.motif === 'rond')
      for (let i = 0; i < n; i++) {
        const x = x0 + (w * (i + 0.5)) / n;
        const r = Math.min(w / n / 2 - d, h * 0.09);
        cercle(t, x, y + h * 0.84, z, r, d * 0.42, c);
      }
    if (o.motif === 'croix') {
      const m = Math.max(1, Math.round(w / 0.75));
      for (let i = 0; i < m; i++) {
        const a = x0 + (w * i) / m;
        const b = x0 + (w * (i + 1)) / m;
        t.tube(
          [
            [a, y + 0.07, z],
            [b, y + h * 0.72, z],
          ],
          d * 0.45,
          c,
          4,
        );
        t.tube(
          [
            [b, y + 0.07, z],
            [a, y + h * 0.72, z],
          ],
          d * 0.45,
          c,
          4,
        );
        cercle(t, (a + b) / 2, y + h * 0.4, z + d * 0.3, 0.085, d * 0.6, C.brass);
      }
    }
  });
}
export const cercle = (t: Tas, x: number, y: number, z: number, r: number, e: number, c: Coul, n = 14, plan: 'xy' | 'zy' | 'xz' = 'xy') =>
  t.tube(
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const u = Math.cos(a) * r;
      const v = Math.sin(a) * r;
      return plan === 'xy' ? [x + u, y + v, z] : plan === 'zy' ? [x, y + v, z + u] : [x + u, y, z + v];
    }),
    e,
    c,
    5,
  );

/* ---- Windows ------------------------------------------------------------------------------------------------ */
export type Fen = Ouv & {
  /** Window shutters */ volets?: Coul;
  /** 0 closed, 1 open */ ouvert?: number;
  cadre?: Coul;
  entour?: Coul;
  garde?: Fer | null;
  appui?: boolean;
  lueur?: number;
  rideau?: Coul | null;
  croix?: number;
  ep?: number;
  fronton?: boolean;
};
export function volet(t: Tas, x: number, y: number, z: number, w: number, h: number, c: Coul, ry = 0) {
  const g = G();
  t.dans({ x, y, z, ry }, () => {
    const m = 0.055 * Math.min(1.5, g);
    t.boite(0, 0, 0, w, h, 0.03, sombre(c, 0.16), { sans: '-z' });
    for (const s of [-1, 1]) t.boite((s * (w - m)) / 2, 0, 0.012, m, h, 0.045, c, { b: B(0.008) });
    for (const v of [0, 0.46, 1]) t.boite(0, v * (h - m), 0.012, w - m * 2, m, 0.045, c, { b: B(0.006) });
    const n = Math.max(3, Math.round(h / (0.13 * g)));
    for (let i = 1; i < n; i++) {
      const yy = (i / n) * h;
      if (Math.abs(yy - 0.46 * (h - m) - m / 2) < 0.07) continue;
      t.boite(0, yy - 0.02, 0.016, w - m * 2, 0.045 * g, 0.018, clair(c, 0.06), { rx: -0.5 });
    }
  });
}
export function fenetre(k: Chantier, f: Fen) {
  const t = k.t;
  const g = G();
  const ep = f.ep ?? 0.2;
  const z = -ep + 0.04;
  const ca = f.cadre ?? C.cream;
  const e = 0.055 * g;
  const { x, y, w, h } = f;
  const arc = f.arc ?? 0;
  const lu = f.lueur ?? 0;
  t.avec({ gloss: 0.85, lueur: lu, clarte: 0.4 }, () => {
    const y0 = Math.max(0, y);
    t.pan(
      [x - w / 2, y0, z - 0.02],
      [x + w / 2, y0, z - 0.02],
      [x + w / 2, y + h, z - 0.02],
      [x - w / 2, y + h, z - 0.02],
      lu ? '#8ba2ba' : '#6f86a3',
      0,
      lu ? '#c3d3e0' : '#a9bdd0',
    );
  });
  if (f.rideau !== null)
    t.avec({ lueur: lu * 0.75, clarte: 0.3 }, () => {
      const r = f.rideau ?? C.cream;
      const l = w * 0.23;
      for (const s of [-1, 1]) {
        const xx = x + s * (w / 2 - l / 2);
        t.pan(
          [xx - l / 2, Math.max(0, y) + 0.05, z - 0.008],
          [xx + l / 2, Math.max(0, y) + 0.05, z - 0.008],
          [xx + (l / 2) * (s > 0 ? 1 : 0.55), y + h, z - 0.008],
          [xx - (l / 2) * (s > 0 ? 0.55 : 1), y + h, z - 0.008],
          r,
        );
      }
    });
  const y0 = Math.max(0, y);
  for (const s of [-1, 1]) t.boite(x + s * (w / 2 - e / 2), y0, z + 0.02, e, y + h - y0 - (arc ? arc * 0.4 : 0), 0.07, ca, { b: B(0.012) });
  t.boite(x, y0, z + 0.02, w, e * 1.3, 0.075, ca, { b: B(0.012) });
  if (!arc) t.boite(x, y + h - e, z + 0.02, w, e, 0.07, ca, { b: B(0.012) });
  t.boite(x, y0, z + 0.03, e * 1.15, y + h - y0 - 0.01, 0.08, ca, { b: B(0.012) });
  const cr = f.croix ?? (h > 1.7 ? 3 : 2);
  for (let i = 1; i < cr; i++) t.boite(x, y0 + ((y + h - arc - y0) * i) / cr, z + 0.012, w - e * 2, 0.03 * g, 0.05, ca);
  if (arc) t.boite(x, y + h - arc - e / 2, z + 0.02, w - e, e, 0.07, ca, { b: B(0.012) });
  if (f.entour) {
    const m = 0.13 * g;
    const c = f.entour;
    for (const s of [-1, 1]) t.boite(x + s * (w / 2 + m / 2), y0, 0.02, m, y + h - y0 + (arc ? -arc : m), 0.075, c, { b: B(0.018), sans: '-z' });
    if (!arc) t.boite(x, y + h, 0.025, w, m, 0.085, c, { b: B(0.018), sans: '-z' });
    else {
      const R = (w * w) / (8 * arc) + arc / 2;
      const cy = y + h - R;
      const am = Math.asin(Math.min(1, w / 2 / R));
      const n = 8;
      const o: [number, number][] = [];
      for (let i = 0; i <= n; i++) {
        const a = -am + (2 * am * i) / n;
        o.push([x + Math.sin(a) * R, cy + Math.cos(a) * R]);
      }
      for (let i = n; i >= 0; i--) {
        const a = -am + (2 * am * i) / n;
        o.push([x + Math.sin(a) * (R + m), cy + Math.cos(a) * (R + m)]);
      }
      t.plaque(o, 0.06, 0.08, c, { b: B(0.014) });
    }
    if (f.fronton) {
      t.boite(x, y + h + m, 0.05, w + m * 2.6, 0.09 * g, 0.2, clair(c), { b: B(0.02) });
      t.boite(x, y + h - 0.02, 0.05, 0.2 * g, m + 0.04, 0.12, clair(c), { b: B(0.02) });
    }
  }
  if (f.appui !== false && y > 0.05) t.boite(x, y - 0.09 * g, 0.05, w + 0.24 * g, 0.09 * g, 0.2, f.entour ? clair(f.entour) : C.sand, { b: B(0.02) });
  if (f.volets) {
    const o = f.ouvert ?? 1;
    if (o > 0.5) {
      for (const s of [-1, 1]) volet(t, x + s * (w / 2 + w / 4 + 0.05), y0, 0.035, w / 2 - 0.01, y + h - y0 - arc * 0.7, f.volets, 0);
    } else for (const s of [-1, 1]) volet(t, x + (s * w) / 4, y0 + 0.01, -0.03, w / 2 - 0.012, y + h - y0 - 0.02 - arc * 0.3, f.volets, 0);
  }
  if (f.garde) ferronnerie(t, x - w / 2 - 0.03, x + w / 2 + 0.03, y0, 0.07, Math.min(0.95, h * 0.5), f.garde);
}

/* ---- Trims and corners --------------------------------------------------------------------------------------- */
/** Cornice around a house (w × d, middle of the front edge at z = 0, running back). */
export function corniche(t: Tas, w: number, d: number, y: number, c: Coul, o: { h?: number; s?: number; dents?: boolean; cotes?: string } = {}) {
  const h = (o.h ?? 0.32) * G();
  const s = (o.s ?? 0.28) * G();
  const m = -d / 2;
  const r = o.s ?? 0.28;
  t.boite(0, y, m, w + s, h * 0.45, d + s, c, { b: B(0.03), s: 1.2 });
  t.boite(0, y + h * 0.42, m, w + s * 1.9, h * 0.32, d + s * 1.9, clair(c, 0.1), { b: B(0.04), s: 1.2 });
  t.boite(0, y + h * 0.72, m, w + s * 1.4, h * 0.28, d + s * 1.4, c, { b: B(0.02), s: 1.2 });
  void r;
  if (o.dents) {
    const n = Math.round(w / 0.42);
    for (let i = 0; i <= n; i++) t.boite(-w / 2 + (w * i) / n, y - 0.14, 0.06, 0.13 * G(), 0.17, 0.16, clair(c, 0.05), { b: 0.015, sans: '-z' });
  }
}
export const bandeau = (t: Tas, w: number, d: number, y: number, c: Coul, h = 0.14, s = 0.1) =>
  t.boite(0, y, -d / 2, w + s, h * G(), d + s, c, { b: B(0.02), s: 1.2 });
/** Cornerstones. */
export function chaine(t: Tas, w: number, h0: number, h1: number, c: Coul) {
  let y = h0;
  let i = 0;
  while (y < h1 - 0.2) {
    const l = i % 2 ? 0.42 : 0.6;
    for (const s of [-1, 1]) t.boite(s * (w / 2 - l / 2 + 0.02), y + 0.012, -0.12, l, 0.33, 0.3, c, { b: B(0.02), sans: '-z' });
    y += 0.355;
    i++;
  }
}

/* ---- Roof ---------------------------------------------------------------------------------------------------- */
export type LucO = { x: number; face?: 0 | 1 | 2 | 3; w?: number; lueur?: number; rond?: boolean };
/** Zinc roof with a steep side: footprint w × d (front edge z = 0), h high, `r` inwards. Returns the height of the flat part. */
export function mansarde(
  k: Chantier,
  w: number,
  d: number,
  y: number,
  h: number,
  o: { r?: number; c?: Coul; luc?: LucO[]; cadre?: Coul; faite?: number } = {},
) {
  const t = k.t;
  const r = o.r ?? 0.95;
  const c = o.c ?? C.zinc;
  const cf = clair(c, 0.16);
  const F: [number, number, number, number][] = [
    [0, 0, 0, w],
    [-w / 2, -d / 2, -Math.PI / 2, d],
    [0, -d, Math.PI, w],
    [w / 2, -d / 2, Math.PI / 2, d],
  ];
  const pente = Math.atan2(r, h);
  const L = Math.hypot(r, h);
  t.avec({ gloss: 0.28 }, () => {
    F.forEach(([fx, fz, ry, l]) =>
      t.dans({ x: fx, y, z: fz, ry }, () => {
        t.pan([-l / 2, 0, 0], [l / 2, 0, 0], [l / 2 - r, h, -r], [-l / 2 + r, h, -r], c, 0.8, clair(c, 0.1));
        const n = Math.round(l / 0.62);
        for (let i = 0; i <= n; i++) {
          const x = -l / 2 + (l * i) / n;
          const xa = Math.max(-l / 2, Math.min(l / 2, x));
          const haut = Math.min(1, (l / 2 - Math.abs(xa)) / r);
          if (haut < 0.12) continue;
          t.dans({ x: xa, rx: -pente }, () => t.boite(0, 0, 0.0, 0.035 * G(), L * haut, 0.05 * G(), cf));
        }
        for (const s of [-1, 1])
          t.tube(
            [
              [(s * l) / 2, 0, 0],
              [s * (l / 2 - r), h, -r],
            ],
            0.05 * G(),
            cf,
            6,
          );
      }),
    );
    const wi = w - 2 * r;
    const di = d - 2 * r;
    t.boite(0, y + h - 0.06, -d / 2, wi + 0.18, 0.14, di + 0.18, cf, { b: B(0.04) });
    const fa = o.faite ?? 0.45;
    const T = [
      [-wi / 2, -r],
      [wi / 2, -r],
      [wi / 2, -d + r],
      [-wi / 2, -d + r],
    ];
    const cr: number[][] = [
      [-wi / 2 + Math.min(1.2, wi / 3), y + h + 0.06 + fa, -d / 2],
      [wi / 2 - Math.min(1.2, wi / 3), y + h + 0.06 + fa, -d / 2],
    ];
    const P = (i: number) => [T[i][0], y + h + 0.06, T[i][1]];
    const ct = clair(c, 0.06);
    t.pan(P(0), P(1), cr[1], cr[0], ct, 1);
    t.pan(P(2), P(3), cr[0], cr[1], ct, 1);
    t.pan(P(1), P(2), cr[1], cr[1], ct, 1);
    t.pan(P(3), P(0), cr[0], cr[0], ct, 1);
    if (fa > 0.02) t.tube([cr[0], cr[1]], 0.05 * G(), cf, 6);
    const n2 = Math.round(wi / 0.9);
    for (let i = 1; i < n2; i++) {
      const x = -wi / 2 + (wi * i) / n2;
      for (const s of [0, 1]) {
        const zb = s ? -d + r : -r;
        const hx = Math.max(-1, Math.min(1, x / (cr[1][0] || 1)));
        const q = Math.min(1, (wi / 2 - Math.abs(x)) / Math.min(1.2, wi / 3));
        void hx;
        t.tube(
          [
            [x, y + h + 0.07, zb],
            [x, y + h + 0.07 + fa * q, zb + (-d / 2 - zb) * q],
          ],
          0.022 * G(),
          cf,
          4,
        );
      }
    }
  });
  for (const u of o.luc ?? []) {
    const [fx, fz, ry] = F[u.face ?? 0];
    t.dans({ x: fx, y, z: fz, ry }, () =>
      lucarne(k, u.x, 0.22, { w: u.w ?? 0.95, lueur: u.lueur, cadre: o.cadre, c: cf, rond: u.rond, prof: r + 0.25 }),
    );
  }
  return y + h + 0.08;
}
export function lucarne(
  k: Chantier,
  x: number,
  y: number,
  o: { w?: number; h?: number; lueur?: number; cadre?: Coul; c?: Coul; rond?: boolean; prof?: number } = {},
) {
  const t = k.t;
  const w = o.w ?? 0.95;
  const h = o.h ?? 1.35;
  const p = o.prof ?? 1.15;
  const cr = o.cadre ?? C.cream;
  const g = G();
  t.dans({ x, y, z: -0.12 }, () => {
    t.mur(w + 0.34, h + 0.2, [{ x: 0, y: 0.1, w, h: h - 0.05, arc: o.rond ? w * 0.32 : 0 }], cr, { ep: 0.14 });
    fenetre(k, { x: 0, y: 0.1, w, h: h - 0.05, arc: o.rond ? w * 0.32 : 0, lueur: o.lueur, ep: 0.16, cadre: cr, appui: false, croix: 2 });
    t.boite(0, 0.02, 0.04, w + 0.44, 0.09 * g, 0.18, clair(cr), { b: B(0.02) });
    for (const s of [-1, 1])
      t.pan(
        s > 0 ? [w / 2 + 0.17, 0, 0] : [-w / 2 - 0.17, 0, -p],
        s > 0 ? [w / 2 + 0.17, 0, -p] : [-w / 2 - 0.17, 0, 0],
        s > 0 ? [w / 2 + 0.17, h + 0.2, -p] : [-w / 2 - 0.17, h + 0.2, 0],
        s > 0 ? [w / 2 + 0.17, h + 0.2, 0] : [-w / 2 - 0.17, h + 0.2, -p],
        mele(cr, C.zinc, 0.35),
      );
    t.avec({ gloss: 0.28 }, () => {
      const W = w / 2 + 0.3;
      const c = o.c ?? C.zincClair;
      if (o.rond) {
        const n = 10;
        const pts: [number, number][] = [];
        for (let i = 0; i <= n; i++) {
          const a = Math.PI * (i / n);
          pts.push([Math.cos(a) * W, h + 0.16 + Math.sin(a) * 0.42]);
        }
        t.plaque([...pts, [-W, h + 0.1], [W, h + 0.1]], 0.12, p + 0.2, c, { b: B(0.03) });
      } else
        t.plaque(
          [
            [-W, h + 0.14],
            [W, h + 0.14],
            [W, h + 0.24],
            [0, h + 0.62],
            [-W, h + 0.24],
          ],
          0.12,
          p + 0.2,
          c,
          { b: B(0.03) },
        );
    });
    if (!o.rond)
      t.plaque(
        [
          [-w / 2 - 0.05, h + 0.2],
          [w / 2 + 0.05, h + 0.2],
          [0, h + 0.48],
        ],
        0.135,
        0.05,
        clair(cr, 0.2),
        { b: 0.01 },
      );
  });
}
export function cheminee(t: Tas, x: number, y: number, z: number, w: number, d: number, h: number, pots: number, c: Coul = C.brique, ry = 0) {
  t.dans({ x, y, z, ry }, () => {
    t.boite(0, 0, 0, w, h, d, c, { b: B(0.03), s: 0.6 });
    for (let i = 0; i < Math.floor(h / 0.3); i++)
      for (let j = 0; j < Math.max(1, Math.round(w / 0.55)); j++)
        if (t.r() < 0.45)
          t.boite(-w / 2 + 0.2 + j * 0.5 + (i % 2) * 0.14, 0.1 + i * 0.3, d / 2 + 0.002, 0.22, 0.09, 0.03, t.r() < 0.5 ? C.briqueF : clair(c, 0.12), {
            b: 0.008,
            sans: '-z',
          });
    t.boite(0, h - 0.02, 0, w + 0.18, 0.13, d + 0.18, C.sand, { b: B(0.03) });
    t.boite(0, h + 0.1, 0, w + 0.06, 0.07, d + 0.06, C.briqueF, { b: B(0.02) });
    const n = pots;
    for (let i = 0; i < n; i++) {
      const px = n > 1 ? -w / 2 + 0.2 + ((w - 0.4) * i) / (n - 1) : 0;
      const hh = 0.42 + t.r() * 0.2;
      const col = t.r() < 0.5 ? C.terre : C.brique;
      t.tour(
        px,
        h + 0.16,
        0,
        [
          [0.11, 0],
          [0.13, 0.05],
          [0.1, 0.1],
          [0.085, hh],
          [0.115, hh + 0.02],
          [0.115, hh + 0.08],
          [0.07, hh + 0.08],
          [0.06, hh - 0.1],
        ],
        col,
        12,
      );
      if (t.r() < 0.35) {
        t.cyl(px, h + 0.24 + hh, 0, 0.012, 0.1, C.slate, 5);
        t.tour(
          px,
          h + 0.33 + hh,
          0,
          [
            [0.15, 0],
            [0, 0.09],
          ],
          C.slate,
          10,
        );
      }
    }
  });
}

/* ---- Shopfront ------------------------------------------------------------------------------------------------ */
export type Baie = { w: number; porte?: boolean; plein?: boolean };
export type DevO = {
  w: number;
  h?: number;
  c: Coul;
  bande?: Coul;
  enseigne: string;
  encre?: Coul;
  baies: Baie[];
  sous?: string;
  lampes?: number;
  liseret?: Coul;
  /** Shutters closed (when they open is up to the world) */ ferme?: boolean;
  dessin?: (t: Tas, x: number, w: number, y: number, h: number) => void;
};
/** Wooden shopfront, painted. Glass goes into `verre`, a room may stand behind it. Returns the middles of the bays. */
export function devanture(k: Chantier, o: DevO): { x: number; w: number; porte?: boolean }[] {
  const { t, verre, im } = k;
  const H = o.h ?? 3.35;
  const g = G();
  const c = o.c;
  const cs = sombre(c, 0.18);
  const cl = clair(c, 0.12);
  const li = o.liseret ?? C.yellow;
  const pil = 0.2 * Math.min(1.35, g);
  const hs = 0.62;
  const yb = H - hs - 0.2;
  const socle = 0.52;
  const n = o.baies.length;
  const libre = o.w - pil * (n + 1);
  const tot = o.baies.reduce((a, b) => a + b.w, 0);
  const out: { x: number; w: number; porte?: boolean }[] = [];
  let x = -o.w / 2;
  t.avec({ gloss: 0.3 }, () => {
    for (let i = 0; i <= n; i++) {
      const px = x + pil / 2;
      t.boite(px, 0, 0.04, pil, yb, 0.22, c, { b: B(0.018) });
      t.boite(px, 0, 0.07, pil + 0.05, 0.34, 0.24, cs, { b: B(0.02) });
      t.boite(px, yb - 0.16, 0.08, pil + 0.05, 0.16, 0.24, cl, { b: B(0.02) });
      t.boite(px, 0.55, 0.152, pil * 0.42, yb - 0.95, 0.02, cl, { b: 0.008 });
      x += pil;
      if (i < n) {
        const b = o.baies[i];
        const w = (libre * b.w) / tot;
        const cx = x + w / 2;
        out.push({ x: cx, w, porte: b.porte });
        x += w;
        if (b.plein || o.ferme) {
          const m = Math.max(1, Math.round(w / 0.62));
          for (let j = 0; j < m; j++)
            volet(t, cx - w / 2 + (w * (j + 0.5)) / m, b.porte ? 0.05 : socle, 0.02, w / m - 0.02, yb - (b.porte ? 0.08 : socle) - 0.03, cl);
          if (!b.porte) t.boite(cx, 0, 0.02, w, socle, 0.14, c, { b: B(0.015) });
          o.dessin?.(t, cx, w, socle, yb - socle);
          continue;
        }
        if (b.porte) {
          const e = 0.09 * Math.min(1.3, g);
          t.boite(cx, 0, -0.05, w, 0.06, 0.5, C.stone, { b: 0.02 });
          for (const s of [-1, 1]) t.boite(cx + s * (w / 2 - e / 2), 0.06, -0.02, e, yb - 0.6, 0.08, c, { b: 0.012 });
          t.boite(cx, 0.06, -0.02, w - e, 0.78, 0.07, c, { b: 0.012 });
          t.boite(cx, 0.2, 0.02, w - e * 3.4, 0.5, 0.03, cl, { b: 0.012 });
          t.boite(cx, yb - 0.62, -0.02, w, 0.09, 0.09, c, { b: 0.012 });
          t.boite(cx, yb - 0.06, -0.02, w, 0.06, 0.09, c);
          verre.pan(
            [cx - w / 2 + e, 0.84, -0.02],
            [cx + w / 2 - e, 0.84, -0.02],
            [cx + w / 2 - e, yb - 0.62, -0.02],
            [cx - w / 2 + e, yb - 0.62, -0.02],
            '#dfe8ee',
          );
          verre.pan(
            [cx - w / 2, yb - 0.53, -0.02],
            [cx + w / 2, yb - 0.53, -0.02],
            [cx + w / 2, yb - 0.05, -0.02],
            [cx - w / 2, yb - 0.05, -0.02],
            '#dfe8ee',
          );
          t.avec({ gloss: 0.9 }, () =>
            t.tube(
              [
                [cx + w / 2 - e * 1.5, 0.95, 0.03],
                [cx + w / 2 - e * 1.5, 0.98, 0.09],
                [cx + w / 2 - e * 1.5, 1.32, 0.09],
                [cx + w / 2 - e * 1.5, 1.35, 0.03],
              ],
              0.018,
              C.brass,
              6,
            ),
          );
        } else {
          t.boite(cx, 0, 0.02, w, socle, 0.16, c, { b: B(0.015) });
          const m = Math.max(1, Math.round(w / 0.9));
          for (let j = 0; j < m; j++) t.boite(cx - w / 2 + (w * (j + 0.5)) / m, 0.1, 0.1, w / m - 0.16, socle - 0.2, 0.025, cl, { b: 0.012 });
          t.boite(cx, socle, 0.05, w, 0.07, 0.24, cl, { b: B(0.018) });
          const e = 0.05;
          for (const s of [-1, 1]) t.boite(cx + s * (w / 2 - e / 2), socle + 0.06, 0, e, yb - socle - 0.06, 0.07, cs);
          t.boite(cx, yb - 0.6, 0, w, 0.05, 0.07, cs);
          const v = Math.max(1, Math.round(w / 0.62));
          for (let j = 1; j < v; j++) t.boite(cx - w / 2 + (w * j) / v, yb - 0.56, 0, 0.032, 0.52, 0.05, cs);
          verre.pan([cx - w / 2, socle + 0.06, 0], [cx + w / 2, socle + 0.06, 0], [cx + w / 2, yb, 0], [cx - w / 2, yb, 0], '#dfe8ee');
        }
      }
    }
    // Entablature
    const bd = o.bande ?? cs;
    t.boite(0, yb, 0.02, o.w, hs, 0.26, bd, { b: B(0.02) });
    t.boite(0, yb - 0.02, 0.06, o.w + 0.04, 0.06, 0.26, li, { b: 0.015 });
    t.boite(0, yb + hs, 0.1, o.w + 0.24, 0.09, 0.5, c, { b: B(0.03) });
    t.boite(0, yb + hs + 0.08, 0.13, o.w + 0.36, 0.1, 0.62, cl, { b: B(0.04) });
    t.boite(0, yb + hs - 0.05, 0.08, o.w + 0.04, 0.05, 0.28, li, { b: 0.012 });
  });
  const r = im.enseigne(o.enseigne, { fond: bd2(o), encre: o.encre ?? C.yellow, h: 112, sous: o.sous });
  const eh = hs * 0.74;
  const ew = Math.min(o.w * 0.94, (eh * r.w) / r.h);
  t.avec({ clarte: 0.55 }, () => im.poser(t, r, 0, yb + hs * 0.49, 0.155, ew, (ew * r.h) / r.w, { lueur: 0.75, n: 6 }));
  const nl = o.lampes ?? 0;
  for (let i = 0; i < nl; i++) {
    const lx = -o.w / 2 + (o.w * (i + 0.5)) / nl;
    t.avec({ gloss: 0.6 }, () => {
      t.tube(
        [
          [lx, yb + hs + 0.2, 0.3],
          [lx, yb + hs + 0.42, 0.38],
          [lx, yb + hs + 0.42, 0.6],
          [lx, yb + hs + 0.26, 0.68],
        ],
        0.02 * g,
        C.ink,
        6,
      );
      t.tour(
        lx,
        yb + hs + 0.1,
        0.68,
        [
          [0.15, 0],
          [0.13, 0.05],
          [0.04, 0.16],
          [0, 0.17],
        ],
        C.ink,
        12,
      );
    });
    t.avec({ lueur: 1 }, () => t.boule(lx, yb + hs + 0.11, 0.68, 0.07, 0.06, 0.07, C.cream, { n: 8 }));
    lampe(k, lx, yb + hs - 0.25, 1, 3.4, '#ffb65a', 0.8);
  }
  return out;
}
const bd2 = (o: DevO) => o.bande ?? sombre(o.c, 0.18);

/** Awning with a scalloped edge: top edge at y, z; `s` reach, `f` drop. */
export function store(
  t: Tas,
  x: number,
  y: number,
  z: number,
  w: number,
  s: number,
  f: number,
  c1: Coul,
  c2: Coul,
  o: { raies?: number; bras?: boolean; lueur?: number } = {},
) {
  const n = o.raies ?? Math.round(w / 0.34);
  const l = w / n;
  const ch = Math.min(0.22, l * 0.62);
  t.dans({ x, z }, () => t.schirm(Math.hypot(w / 2, s) + 0.15, y - f - 0.5, y + 0.15, true));
  t.avec({ vent: 0, weich: 1 }, () => {
    for (let i = 0; i < n; i++) {
      const a = x - w / 2 + l * i;
      const b = a + l;
      const c = i % 2 ? c2 : c1;
      const m = (q: number) => [y - f * q - Math.sin(q * Math.PI) * -0.03, z + s * q];
      const N = 4;
      for (let j = 0; j < N; j++) {
        const [ya, za] = m(j / N);
        const [yb, zb] = m((j + 1) / N);
        t.pan([a, yb, zb], [b, yb, zb], [b, ya, za], [a, ya, za], c);
        t.pan([b, yb - 0.012, zb], [a, yb - 0.012, zb], [a, ya - 0.012, za], [b, ya - 0.012, za], sombre(c, 0.12));
      }
      const yo = y - f;
      const zo = z + s;
      const pts: [number, number][] = [
        [a, yo],
        [a, yo - 0.12],
      ];
      for (let j = 0; j <= 8; j++) {
        const q = Math.PI + (Math.PI * j) / 8;
        pts.push([(a + b) / 2 + Math.cos(q) * (l / 2), yo - 0.12 + Math.sin(q) * ch]);
      }
      pts.push([b, yo]);
      t.dans({ z: zo }, () => {
        t.plaque(pts, 0.012, 0.024, c, { dos: true, b: 0 });
      });
    }
  });
  t.avec({ gloss: 0.4, weich: 1 }, () => {
    t.tube(
      [
        [x - w / 2 - 0.02, y - f + 0.01, z + s],
        [x + w / 2 + 0.02, y - f + 0.01, z + s],
      ],
      0.02,
      C.cream,
      6,
    );
    t.boite(x, y - 0.04, z + 0.05, w + 0.1, 0.14, 0.14, C.cream, { b: 0.03 });
    if (o.bras !== false)
      for (const q of [-1, 1])
        t.tube(
          [
            [x + q * (w / 2 - 0.1), y - f - 0.35, z + 0.05],
            [x + q * (w / 2 - 0.1), y - f - 0.02, z + s - 0.05],
          ],
          0.014,
          C.ink,
          5,
        );
  });
}
/** Balcony slab with brackets and railing. */
export function balcon(k: Chantier, x: number, y: number, w: number, s: number, o: { c?: Coul; fer?: Fer; h?: number } = {}) {
  const t = k.t;
  const c = o.c ?? C.sand;
  const h = o.h ?? 0.98;
  t.boite(x, y - 0.15 * G(), s / 2, w, 0.15 * G(), s + 0.02, c, { b: B(0.03), s: 0.5 });
  t.boite(x, y - 0.2 * G(), s / 2 - 0.05, w - 0.12, 0.07 * G(), s - 0.05, sombre(c, 0.08), { b: 0.02 });
  const n = Math.max(2, Math.round(w / 1.4));
  for (let i = 0; i <= n; i++) {
    const xx = x - w / 2 + 0.25 + ((w - 0.5) * i) / n;
    t.dans({ x: xx, y: y - 0.2 * G(), ry: -Math.PI / 2 }, () =>
      t.plaque(
        [
          [0, 0],
          [s * 0.8, 0],
          [s * 0.72, -0.14],
          [s * 0.35, -0.24],
          [0.12, -0.46],
          [0, -0.5],
        ],
        0.07 * G(),
        0.14 * G(),
        clair(c, 0.05),
        { b: B(0.015), dos: true },
      ),
    );
  }
  const f = o.fer ?? { motif: 'croix' };
  ferronnerie(t, x - w / 2 + 0.05, x + w / 2 - 0.05, y, s - 0.06, h, f);
  for (const q of [-1, 1])
    t.dans({ x: x + q * (w / 2 - 0.05), y, z: s / 2 - 0.02, ry: Math.PI / 2 }, () =>
      ferronnerie(t, -s / 2 + 0.06, s / 2 - 0.06, 0, 0, h, { ...f, motif: f.motif === 'croix' ? 'rond' : f.motif }),
    );
}
/** Front door with a fanlight. */
export function porte(
  k: Chantier,
  x: number,
  w: number,
  h: number,
  c: Coul,
  o: { arc?: number; ep?: number; lueur?: number; numero?: string; marche?: boolean } = {},
) {
  const t = k.t;
  const ep = o.ep ?? 0.25;
  const z = -ep + 0.05;
  const hv = h - (o.arc ?? 0) - 0.42;
  t.avec({ gloss: 0.35 }, () => {
    for (const s of [-1, 1]) {
      const px = x + (s * w) / 4;
      t.boite(px, 0.04, z, w / 2 - 0.012, hv, 0.08, c, { b: B(0.015) });
      t.boite(px, 0.2, z + 0.04, w / 2 - 0.2, hv * 0.32, 0.035, clair(c, 0.1), { b: 0.014 });
      t.boite(px, hv * 0.46, z + 0.04, w / 2 - 0.2, hv * 0.46, 0.035, clair(c, 0.1), { b: 0.014 });
    }
    t.boite(x, hv + 0.02, z + 0.02, w, 0.09, 0.12, clair(c, 0.05), { b: 0.02 });
    t.avec({ gloss: 0.95 }, () => {
      t.boule(x + 0.1, 1.12, z + 0.1, 0.05, 0.05, 0.05, C.brass, { n: 10 });
      t.boite(x - 0.12, 1.2, z + 0.06, 0.2, 0.045, 0.02, C.brass, { b: 0.006 });
    });
  });
  t.avec({ gloss: 0.8, lueur: o.lueur ?? 0.9 }, () =>
    t.pan([x - w / 2, hv + 0.1, z], [x + w / 2, hv + 0.1, z], [x + w / 2, h, z], [x - w / 2, h, z], '#c3d3e0'),
  );
  for (const s of [-0.25, 0, 0.25]) t.boite(x + s * w, hv + 0.1, z + 0.02, 0.03, h - hv - 0.12, 0.04, clair(c, 0.05));
  if (o.marche !== false) t.boite(x, 0, 0.12, w + 0.4, 0.09, 0.5, C.stone, { b: 0.025 });
  if (o.numero) {
    const r = k.im.enseigne(o.numero, { fond: C.blue, encre: C.cream, h: 64, w: 88, sans: true });
    t.boite(x + w / 2 + 0.36, 2.02, 0.01, 0.34, 0.25, 0.04, C.navy, { b: 0.015 });
    k.im.poser(t, r, x + w / 2 + 0.36, 2.145, 0.035, 0.29, 0.21, { lueur: 0.3 });
  }
}
