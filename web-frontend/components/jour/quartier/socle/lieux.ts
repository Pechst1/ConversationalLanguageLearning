/**
 * Die Orte des Viertels (PLAN.md, Abschnitt 3). Jeder steht in seinem eigenen Raum: Straßenseite bei z = 0, schaut nach +z, Mitte x = 0.
 * Maße sind Vorgaben, damit jede Welt sie nach ihrer Art bauen kann (A genau, C gedrungen und schief).
 */
import * as THREE from 'three';
import {
  C,
  balcon,
  bandeau,
  cercle,
  chaine,
  cheminee,
  corniche,
  devanture,
  fenetre,
  ferronnerie,
  lampe,
  mansarde,
  point,
  porte,
  store,
  style,
  volet,
} from './batir';
import type { Chantier, Fen, LucO } from './batir';
import { arbre, cagette, colonne, fleurs, jardiniere, lierre, plante, pot, valise } from './choses';
import { chezMoi, coquillage, engrenage, mistral, piece, presse, rideau, rouleau, scene } from './dedans';
import { clair, mele, sombre } from './tas';
import type { Coul } from './tas';
import type { Ville } from './ville';

/** Niche hinter einem offenen Fenster: dort kann jemand stehen. */
export function niche(k: Chantier, x: number, y: number, w: number, h: number, mur: Coul, nom: string, cadre: Coul = C.cream) {
  const t = k.t;
  const y0 = y;
  t.avec({ lueur: 0.62, clarte: 0.6 }, () => {
    t.dans({ x, y: y0, z: -0.2 }, () => {
      t.pan([-w * 0.75, 0, -1.1], [w * 0.75, 0, -1.1], [w * 0.75, h, -1.1], [-w * 0.75, h, -1.1], mur);
      for (const s of [-1, 1])
        t.pan(
          [s * w * (s > 0 ? 0.75 : 0.5), 0, s > 0 ? -1.1 : 0],
          [s * w * (s > 0 ? 0.5 : 0.75), 0, s > 0 ? 0 : -1.1],
          [s * w * (s > 0 ? 0.5 : 0.75), h, s > 0 ? 0 : -1.1],
          [s * w * (s > 0 ? 0.75 : 0.5), h, s > 0 ? -1.1 : 0],
          sombre(mur, 0.08),
        );
      t.pan([-w * 0.75, 0, 0], [w * 0.75, 0, 0], [w * 0.75, 0, -1.1], [-w * 0.75, 0, -1.1], C.wood);
      t.pan([-w * 0.75, h, -1.1], [w * 0.75, h, -1.1], [w * 0.75, h, 0], [-w * 0.75, h, 0], C.cream);
    });
  });
  for (const s of [-1, 1])
    t.dans({ x: x + (s * w) / 2, y: y0, z: -0.05, ry: s * 1.25 }, () => {
      t.boite((-s * w) / 4, 0, 0, w / 2, 0.05, 0.05, cadre, { b: 0.01 });
      t.boite((-s * w) / 4, h - 0.05, 0, w / 2, 0.05, 0.05, cadre, { b: 0.01 });
      t.boite(-s * 0.03, 0, 0, 0.05, h, 0.05, cadre, { b: 0.01 });
      t.boite(-s * (w / 2 - 0.03), 0, 0, 0.05, h, 0.05, cadre, { b: 0.01 });
    });
  point(k, nom, x, y0, -0.62);
}

/* ---- unser Haus ------------------------------------------------------------------------------------------------ */
export type MaisonO = {
  w?: number;
  d?: number;
  h0?: number;
  he?: number;
  etages?: number;
  toit?: number;
  /** Breite des Balkonzimmers */ chambre?: number;
  cotes?: boolean;
  /** Rückseite mit Fenstern; false, wo man sie nie sieht */ dos?: boolean;
};
/** Unser Haus mit Le Mistral. Gibt die Höhe des Dachs zurück. */
export function maison(V: Ville, o: MaisonO = {}) {
  const k = V.a(1);
  const k10 = V.a(10);
  const k40 = V.a(40);
  const k100 = V.a(100);
  const k365 = V.a(365);
  const avant10 = V.a(1, 10);
  const t = k.t;
  const w = o.w ?? 10;
  const d = o.d ?? 8.4;
  const h0 = o.h0 ?? 3.95;
  const he = o.he ?? 3.05;
  const ne = o.etages ?? 4;
  const H = h0 + he * ne;
  const m = C.notre;
  const en = '#f6ecd2';
  const vo = C.steel;
  const lc = o.chambre ?? 5.2;
  // Erdgeschoss: die Front, ein Raum dahinter, links die Haustür
  const wp = 1.75;
  const wd = w - wp;
  const xd = wp / 2;
  t.dans({ x: -w / 2 + wp / 2 }, () => {
    t.mur(wp, h0, [{ x: 0, y: 0, w: 1.16, h: 2.72, arc: 0.34 }], m, { ep: 0.28, ebr: en });
    for (let i = 0; i < 8; i++)
      for (const s of [-1, 1]) t.boite(s * (wp / 2 - 0.12), i * 0.4 + 0.02, 0.02, 0.24, 0.36, 0.09, en, { b: 0.02, sans: '-z' });
  });
  for (const [n, c] of [
    ['vert', C.green],
    ['bleu', C.blue],
    ['rouge', C.redDark],
  ] as const)
    V.part(k, `porte-${n}`, { x: -w / 2 + wp / 2 }, (q) => porte(q, 0, 1.16, 2.72, c, { arc: 0.34, ep: 0.24, numero: '', lueur: 0.9 }));
  point(k, 'porte', -w / 2 + wp / 2, 0, 1.0);
  t.dans({ x: xd }, () => {
    const b = devanture(k, {
      w: wd,
      h: h0 - 0.2,
      c: C.green,
      bande: C.greenDark,
      enseigne: 'Le Mistral',
      encre: C.yellow,
      baies: [{ w: 2.5 }, { w: 1.15, porte: true }, { w: 2.5 }],
      lampes: 3,
    });
    point(k, 'comptoir', b[2].x - 0.5, 0, -2.3);
    point(k, 'seuil', b[1].x, 0, 0.75);
    k.t.dans({ z: -0.12 }, () => k.t.avec({ clarte: 0.78 }, () => mistral(k, wd - 0.2, d * 0.42, h0 - 0.4)));
  });
  t.boite(xd, 0, -d * 0.42 - 0.35, wd, h0 - 0.02, 0.2, m);
  // Obergeschosse
  const ouv: Fen[] = [];
  const nx = 4;
  const cx = (i: number) => -w / 2 + (w * (i + 0.5)) / nx;
  const L: { f: Fen; et: number; i: number }[] = [];
  for (let e = 0; e < ne; e++)
    for (let i = 0; i < nx; i++) {
      const premier = e === 0;
      const f: Fen = { x: cx(i), y: h0 + e * he + (premier ? 0.02 : 0.62), w: premier ? 1.22 : 1.12, h: premier ? 2.42 : e === ne - 1 ? 1.72 : 1.9 };
      ouv.push(f);
      L.push({ f, et: e, i });
    }
  const chamb = (f: Fen) => Math.abs(f.x) < lc / 2;
  const fassade = ouv.filter((f, j) => L[j].et > 0 || !chamb(f));
  const trou = { x: 0, y: h0, w: lc, h: he };
  t.dans({}, () => {
    t.mur(w, H, [{ x: 0, y: 0, w, h: h0 }, trou, ...fassade], m, { ep: 0.24, ebr: en });
  });
  // Die Wand vor meinem Zimmer ist ein eigenes Teil: Zu Hause wird sie durchsichtig.
  V.part(k, 'mur1', { y: h0 }, (q) => {
    const fs = L.filter((l) => l.et === 0 && chamb(l.f)).map((l) => ({ ...l.f, y: 0.02 }));
    q.t.mur(lc, he, fs, m, { ep: 0.24, ebr: en });
    for (const f of fs) {
      fenetre(q, { ...f, cadre: C.cream, entour: en, appui: false, lueur: 0.9, rideau: '#f3e2c0', croix: 4, fronton: true });
    }
  });
  void k10;
  void k40;
  void k100;
  void avant10;
  void chezMoi;
  point(k, 'chezmoi', 0, h0 + 1.3, -1.6);
  point(k, 'moi', -0.35, h0 + 0.02, -1.25);
  const lum: Record<string, number> = { '1-0': 0.95, '1-3': 0.95, '3-1': 0.95, '3-2': 0.95, '0-0': 0, '0-3': 0 };
  for (const { f, et, i } of L) {
    if (et === 0 && chamb(f)) continue;
    const key = `${et}-${i}`;
    const ouvert = (et === 3 && i === 1) || (et === 1 && i === 3) || (et === 3 && i === 2) || (et === 1 && i === 0);
    if (ouvert) {
      niche(
        k,
        f.x,
        f.y,
        f.w,
        f.h,
        et === 3 ? (i === 1 ? C.greenLight : C.rose) : i === 3 ? '#f6d873' : '#b9c9ec',
        { '3-1': 'fMarchand', '3-2': 'fGus', '1-3': 'fRomy', '1-0': 'fCamille' }[key] as string,
      );
      fenetre(k, { ...f, cadre: C.cream, entour: en, volets: vo, garde: { motif: 'rond' }, lueur: 0, rideau: null, croix: 1 });
      continue;
    }
    fenetre(k, {
      ...f,
      cadre: C.cream,
      entour: en,
      volets: et === 0 ? undefined : vo,
      garde: et === 0 ? null : { motif: 'rond' },
      lueur: lum[key] ?? (et === 2 ? 0 : 0.95),
      rideau: et === 2 ? C.sand : C.cream,
      fronton: et === 0,
      appui: et > 0,
    });
  }
  // Fenster offen: das Glas der Nischen soll nicht davorstehen
  bandeau(t, w, d, h0 - 0.15, en, 0.16, 0.16);
  for (let e = 1; e < ne; e++) bandeau(t, w, d, h0 + e * he - 0.04, en, 0.12, 0.09);
  chaine(t, w, h0 + 0.2, H - 0.3, en);
  corniche(t, w, d, H - 0.05, en, { dents: true });
  balcon(k, 0, h0 + 0.02, w - 0.7, 0.95, { fer: { motif: 'croix' } });
  point(k, 'balcon', 0, h0 + 0.05, 0.6);
  // Seiten und Rücken
  for (const s of [-1, 1])
    t.dans({ x: (s * w) / 2, z: -d / 2, ry: (s * Math.PI) / 2 }, () => {
      const f2 = o.cotes === false ? [] : [1, 2, 3].filter((e) => e < ne).map((e) => ({ x: s * d * 0.22, y: h0 + e * he + 0.7, w: 0.8, h: 1.5 }));
      t.mur(d, H, f2, sombre(m, 0.05), { ep: 0.2 });
      f2.forEach((f, j) => fenetre(k, { ...f, cadre: C.cream, lueur: j === 1 ? 0.9 : 0, volets: vo, appui: true }));
    });
  if (o.dos === false) t.dans({ z: -d, ry: Math.PI }, () => t.mur(w, H, [], sombre(m, 0.04)));
  else
    t.dans({ z: -d, ry: Math.PI }, () => {
      const f3: Fen[] = [];
      for (let e = 0; e <= ne; e++)
        for (const i of [-1, 0, 1]) {
          if (e === 0 && i === 0) continue;
          f3.push({ x: i * w * 0.3, y: e ? h0 + (e - 1) * he + 0.75 : 1.1, w: i ? 1.0 : 0.72, h: i ? 1.6 : 1.2 });
        }
      const dr = { x: 0, y: 0, w: 1.1, h: 2.35 };
      t.mur(w, H, [...f3, dr], sombre(m, 0.04), { ep: 0.2 });
      f3.forEach((f, j) =>
        fenetre(k, { ...f, cadre: C.cream, lueur: j % 3 === 1 ? 0.95 : j % 4 === 0 ? 0.8 : 0, volets: Math.abs(f.x) > 1 ? C.steel : undefined }),
      );
      porte(k, 0, 1.1, 2.35, C.greenDark, { ep: 0.18 });
      t.boite(w / 2 - 0.35, 0.2, 0.08, 0.11, H - 0.3, 0.11, C.zinc, { b: 0.03 });
    });
  // Dach
  const ht = o.toit ?? 2.75;
  const top = mansarde(k, w + 0.1, d + 0.1, H + 0.36, ht, {
    luc: [
      { x: -3.2, lueur: 0.95 },
      { x: -1.05, lueur: 0.95 },
      { x: 1.05, lueur: 0.9 },
      { x: 3.2, lueur: 0.9 },
      { x: 0, face: 2, lueur: 0.9 },
      { x: 2.8, face: 2 },
      { x: -2.8, face: 2, lueur: 0.8 },
    ],
    faite: 0.18,
  });
  cheminee(t, -w / 2 + 1.75, top - 0.7, -d / 2 - 0.4, 1.9, 0.62, 1.75, 5, C.brique, Math.PI / 2);
  cheminee(t, w / 2 - 1.75, top - 0.7, -d / 2 + 0.3, 1.5, 0.62, 1.45, 4, C.brique, Math.PI / 2);
  point(k, 'toits', 0.5, top + 0.12, -2.1);
  point(k, 'faite', w / 2 - 1.75, top + 0.78, -d / 2 + 0.3);
  t.avec({ gloss: 0.6 }, () => {
    t.tube(
      [
        [-0.9, top, -d / 2 - 1],
        [-0.9, top + 1.5, -d / 2 - 1],
      ],
      0.018,
      C.slate,
      5,
    );
    for (let i = 0; i < 4; i++)
      t.tube(
        [
          [-1.35 + i * 0.05, top + 1.0 + i * 0.13, -d / 2 - 1],
          [-0.45 - i * 0.05, top + 1.0 + i * 0.13, -d / 2 - 1],
        ],
        0.011,
        C.slate,
        4,
      );
  });
  // Dachgarten ab Tag 100
  V.dans([k100], { y: top + 0.1, z: -d / 2 - 0.5 }, () => {
    const q = k100.t;
    q.boite(-0.1, -0.02, 0.4, 3.4, 0.08, 2.4, C.woodLight, { b: 0.02 });
    for (const [x, z, f] of [
      [-1.5, 1.3, 'boule'],
      [1.35, 1.3, 'citron'],
      [-1.5, -0.4, 'laurier'],
      [1.35, -0.45, 'laurier'],
    ] as [number, number, 'boule'][])
      plante(q, x, 0.06, z, f, 1.05, x < 0 ? C.red : C.steel);
    jardiniere(q, -0.1, 0.06, 1.45, 1.8, 'geranium', C.wood);
  });
  // Efeu ab Tag 100, dichter nach einem Jahr
  k100.t.dans({ x: -w / 2 + 0.55, z: 0.06 }, () => lierre(k100.t, 0, 0.1, 1.5, h0 + he * 1.7, 230, { fleurs: C.rose }));
  k365.t.dans({ x: -w / 2 + 0.9, z: 0.09 }, () => lierre(k365.t, 0, h0, 2.2, he * 2.6, 190, { fleurs: C.rose }));
  // Markise als eigenes Teil: geht morgens auf
  V.part(k, 'store', { x: xd, y: h0 - 1.02 }, (q) => store(q.t, 0, 0, 0.2, wd - 0.1, 1.45, 0.46, C.red, C.cream));
  return { top, H, w, d, h0, he, xd, wd };
}
/** Persönliches am Balkon: eine von drei Bepflanzungen, je ein Teil. */
export function balconFleuri(V: Ville, k: Chantier, w: number, y: number, z: number) {
  const noms = ['geranien', 'lavendel', 'zitrone'] as const;
  for (const n of noms)
    V.part(k, `balcon-${n}`, { y, z }, (q) => {
      const t = q.t;
      const m = 3;
      const e = n === 'geranien' ? 'geranium' : n === 'lavendel' ? 'lavande' : 'herbes';
      const c = n === 'geranien' ? C.greenDark : n === 'lavendel' ? C.steel : C.terre;
      for (let i = 0; i < m; i++) {
        const x = -w / 2 + (w * (i + 0.5)) / m;
        t.dans({ y: 0.5 }, () => jardiniere(t, x, 0, 0.1, w / m - 0.28, e, c));
      }
      if (n === 'zitrone') {
        plante(t, -w / 2 + 0.35, -0.02, -0.42, 'citron', 1.15, C.terre);
        plante(t, w / 2 - 0.35, -0.02, -0.42, 'citron', 1.0, C.terre);
      }
      if (n === 'geranien') plante(t, w / 2 - 0.32, -0.02, -0.42, 'boule', 0.95, C.red);
      if (n === 'lavendel') plante(t, -w / 2 + 0.32, -0.02, -0.42, 'laurier', 1.0, C.steel);
    });
}

/* ---- Nachbarhäuser ------------------------------------------------------------------------------------------------ */
export type ImmO = {
  w: number;
  d: number;
  h0: number;
  he: number;
  etages: number;
  nx: number;
  mur: Coul;
  entour?: Coul;
  volets: Coul;
  toit?: Coul;
  hToit?: number;
  /** wie viele Fenster gehen mit Folgen auf */ folges?: number;
  luc?: LucO[];
  chem?: [number, number, number][];
  rdc?: (k: Chantier) => void;
  garde?: 'rond' | 'croix' | 'droit' | 'panse';
  rond?: boolean;
  dos?: boolean;
  coteG?: boolean | 'nu';
  coteD?: boolean | 'nu';
  profRdc?: number;
};
export function immeuble(V: Ville, o: ImmO) {
  const k = V.a(1);
  const t = k.t;
  const { w, d, h0, he, etages: ne, nx } = o;
  const H = h0 + he * ne;
  const en = o.entour ?? clair(o.mur, 0.42);
  const fs: Fen[] = [];
  for (let e = 0; e < ne; e++)
    for (let i = 0; i < nx; i++)
      fs.push({ x: -w / 2 + (w * (i + 0.5)) / nx, y: h0 + e * he + 0.62, w: Math.min(1.15, (w / nx) * 0.42), h: he * 0.6, arc: o.rond ? 0.22 : 0 });
  t.mur(w, H, [...(o.rdc ? [{ x: 0, y: 0, w, h: h0 }] : []), ...fs], o.mur, { ep: 0.22, ebr: en });
  o.rdc?.(k);
  let n = o.folges ?? 0;
  const ordre = fs.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % fs.length) - ((b * 7 + 3) % fs.length));
  const rang = new Map(ordre.map((i, r) => [i, r]));
  fs.forEach((f, i) => {
    const g = { motif: o.garde ?? 'rond' } as const;
    const mien = (rang.get(i) as number) < n;
    const F: Fen = { ...f, cadre: C.cream, entour: en, garde: g, volets: o.volets, lueur: 0.95 };
    if (!mien) {
      fenetre(k, { ...F, lueur: (i * 5) % 3 === 0 ? 0 : 0.95, ouvert: 1 });
      return;
    }
    const de = V.fenetre(t.monde(f.x, f.y + f.h / 2, 0.1), t.cap, { w: f.w, h: f.h, c: typeof o.volets === 'string' ? o.volets : undefined });
    const zu = V.a(1, de);
    const auf = V.a(de);
    memeLieu(V, k, [zu, auf], () => {
      fenetre(zu, { ...F, ouvert: 0, lueur: 0, garde: null });
      fenetre(auf, { ...F, ouvert: 1, rideau: [C.cream, C.rose, C.skyLight, '#f6d873'][i % 4] });
      const q = auf.t;
      if (i % 3 === 0) jardiniere(q, f.x, f.y + 0.02, 0.17, f.w * 0.95, (['geranium', 'marguerite', 'lavande', 'rose'] as const)[i % 4], C.greenDark);
      else if (i % 3 === 1) {
        pot(q, f.x - 0.2, f.y, 0.12, 0.085, 0.15, C.terre);
        fleurs(q, f.x - 0.2, f.y + 0.14, 0.12, 0.1, 0.1, 'rose', 5);
        pot(q, f.x + 0.18, f.y, 0.12, 0.07, 0.12, C.blue);
        fleurs(q, f.x + 0.18, f.y + 0.1, 0.12, 0.09, 0.09, 'herbes', 4);
      }
    });
  });
  void n;
  if (h0 > 0) bandeau(t, w, d, h0 - 0.05, en, 0.14, 0.12);
  for (let e = 1; e < ne; e++) bandeau(t, w, d, h0 + e * he + 0.02, en, 0.09, 0.07);
  corniche(t, w, d, H - 0.05, en, { h: 0.26, s: 0.22, dents: !!o.rond });
  for (const s of [-1, 1])
    if ((s < 0 ? o.coteG : o.coteD) !== false)
      t.dans({ x: (s * w) / 2, z: -d / 2, ry: (s * Math.PI) / 2 }, () => {
        const f2 = Array.from({ length: (s < 0 ? o.coteG : o.coteD) === 'nu' ? 0 : Math.max(0, ne - 1) }, (_, e) => ({
          x: -d * 0.18 * s,
          y: h0 + (e + 1) * he + 0.7,
          w: 0.74,
          h: 1.25,
        }));
        t.mur(d, H, f2, sombre(o.mur, 0.05), { ep: 0.18 });
        f2.forEach((f, j) => fenetre(k, { ...f, cadre: C.cream, lueur: j % 2 ? 0.9 : 0, volets: o.volets }));
      });
  if (o.dos !== false)
    t.dans({ z: -d, ry: Math.PI }, () => {
      const f3 = fs.filter((_, i) => i % 2 === 0).map((f) => ({ ...f, arc: 0, h: f.h * 0.86 }));
      t.mur(w, H, f3, sombre(o.mur, 0.04), { ep: 0.18 });
      f3.forEach((f, j) => fenetre(k, { ...f, cadre: C.cream, lueur: j % 3 ? 0.9 : 0, volets: j % 2 ? o.volets : undefined }));
    });
  const top = mansarde(k, w + 0.08, d + 0.08, H + 0.28, o.hToit ?? 2.2, { r: 0.8, c: o.toit ?? C.zincVert, luc: o.luc, faite: 0.35 });
  for (const [x, z, p] of o.chem ?? []) cheminee(t, x, top - 0.6, z, 0.35 + p * 0.3, 0.55, 1.35, p, t.r() < 0.5 ? C.brique : '#c08a62', Math.PI / 2);
  return { H, top };
}
/** Baut auf anderen Bauplätzen im selben Raum wie `k` gerade ist. */
export function memeLieu(V: Ville, k: Chantier, ks: Chantier[], f: () => void) {
  void V;
  const M = k.t.matrice;
  const go = (i: number) => {
    if (i === ks.length) {
      f();
      return;
    }
    if (ks[i] === k) {
      go(i + 1);
      return;
    }
    ks[i].t.enMatrice(M, () => ks[i].verre.enMatrice(M, () => go(i + 1)));
  };
  go(0);
}

/* ---- Läden -------------------------------------------------------------------------------------------------------- */
export function boulangerie(V: Ville, k: Chantier, w: number, h0: number) {
  const t = k.t;
  const b = devanture(k, {
    w,
    h: h0 - 0.08,
    c: '#c98f2c',
    bande: C.redDark,
    enseigne: 'Boulangerie',
    encre: C.cream,
    liseret: C.cream,
    baies: [{ w: 2.6 }, { w: 1.1, porte: true }],
    lampes: 2,
  });
  t.dans({ z: -0.12 }, () =>
    t.avec({ clarte: 0.75 }, () => {
      piece(t, w - 0.2, 2.8, h0 - 0.3, '#fbf0d6', '#d9bd8b', { bas: '#e0b25c', hBas: 1 });
      t.boite(0.4, 0, -1.35, w * 0.6, 0.95, 0.5, '#e0b25c', { b: 0.03 });
      t.boite(0.4, 0.95, -1.35, w * 0.64, 0.06, 0.58, C.cream, { b: 0.02 });
      for (let r = 0; r < 3; r++) {
        t.boite(0, 1.25 + r * 0.46, -2.6, w * 0.8, 0.04, 0.34, C.woodLight, { b: 0.01, rx: 0.12 });
        const n = Math.floor(w / 0.2);
        for (let i = 0; i < n; i++)
          t.tube(
            [
              [-w * 0.38 + (w * 0.76 * i) / n, 1.3 + r * 0.46, -2.66],
              [-w * 0.38 + (w * 0.76 * i) / n + 0.03, 1.34 + r * 0.46, -2.46],
            ],
            0.05,
            r === 1 ? '#c98429' : '#d99a3d',
            7,
            0.04,
          );
      }
    }),
  );
  const v = b[0];
  for (let i = 0; i < 4; i++)
    t.avec({ clarte: 0.6 }, () =>
      t.dans({ x: v.x - v.w * 0.36 + i * v.w * 0.24, y: 0.6, z: -0.32 }, () => {
        t.tour(
          0,
          0,
          0,
          [
            [0, 0],
            [0.17, 0],
            [0.2, 0.05],
            [0, 0.05],
          ],
          C.cream,
          16,
        );
        if (i % 2)
          for (let j = 0; j < 4; j++) t.boule(Math.cos(j * 1.6) * 0.08, 0.09, Math.sin(j * 1.6) * 0.08, 0.065, 0.045, 0.065, '#d99a3d', { n: 8 });
        else {
          t.tour(
            0,
            0.05,
            0,
            [
              [0.15, 0],
              [0.16, 0.05],
              [0.13, 0.08],
              [0, 0.085],
            ],
            '#c98429',
            16,
          );
          for (let j = 0; j < 7; j++) t.boule(Math.cos(j * 0.9) * 0.1, 0.14, Math.sin(j * 0.9) * 0.1, 0.03, 0.03, 0.03, C.red, { n: 6 });
        }
      }),
    );
  V.part(k, 'store-pain', { y: h0 - 0.92 }, (q) => store(q.t, 0, 0, 0.18, w - 0.1, 1.1, 0.36, C.cream, '#e0a63a'));
  lampe(k, 0, 2.5, -1, 3.6, '#ffbf6b', 1);
  point(k, 'pain', b[1].x, 0, 0.8);
  return b;
}
/** Blumenladen: bis Tag 40 geschlossene, bemalte Läden; danach offen, mit Blumen auf dem Gehweg. */
export function fleuriste(V: Ville, k: Chantier, w: number, h0: number) {
  const zu = V.a(0, 1);
  const auf = V.a(1);
  memeLieu(V, k, [zu, auf], () => {
    const O = { w, h: h0 - 0.08, c: '#3f7f6d', bande: C.cream, enseigne: 'Fleurs', encre: C.green, liseret: C.rose };
    devanture(zu, {
      ...O,
      ferme: true,
      baies: [{ w: 2 }, { w: 1, porte: true }],
      dessin: (t, x, ww, y, h) => {
        for (let i = 0; i < 5; i++) {
          const a = x - ww / 2 + 0.25 + ((ww - 0.5) * i) / 4;
          const b = y + 0.35 + (i % 2) * 0.45;
          t.tube(
            [
              [a, y + 0.05, 0.075],
              [a + 0.05, b, 0.075],
            ],
            0.014,
            C.greenDark,
            4,
          );
          for (let j = 0; j < 6; j++)
            t.boule(
              a + 0.05 + Math.cos(j * 1.047) * 0.075,
              b + Math.sin(j * 1.047) * 0.075,
              0.078,
              0.045,
              0.045,
              0.016,
              [C.rose, C.yellow, C.cream][i % 3],
              { n: 7 },
            );
          t.boule(a + 0.05, b, 0.085, 0.034, 0.034, 0.018, C.brass, { n: 7 });
        }
        void h;
      },
    });
    const b = devanture(auf, { ...O, baies: [{ w: 2 }, { w: 1, porte: true }], lampes: 2 });
    const t = auf.t;
    t.dans({ z: -0.12 }, () =>
      t.avec({ clarte: 0.75 }, () => {
        piece(t, w - 0.2, 2.4, h0 - 0.3, '#dcebdc', C.stone);
        for (let r = 0; r < 3; r++) {
          t.boite(0, 0.35 + r * 0.55, -2.1 + r * -0.02, w * 0.8, 0.05, 0.4, C.woodLight, { b: 0.012 });
          for (let i = 0; i < 6; i++) {
            const x = -w * 0.34 + (w * 0.68 * i) / 5;
            pot(t, x, 0.4 + r * 0.55, -2.1, 0.11, 0.2, [C.steel, C.terre, C.yellow][(i + r) % 3]);
            fleurs(t, x, 0.56 + r * 0.55, -2.1, 0.2, 0.18, (['rose', 'marguerite', 'geranium', 'lavande'] as const)[(i + r) % 4], 8);
          }
        }
      }),
    );
    for (let i = 0; i < 7; i++) {
      const x = -w / 2 + 0.3 + (w - 1.9) * (i / 6);
      const s = 0.13 + (i % 2) * 0.04;
      const zz = 0.55 + (i % 2) * 0.32;
      t.avec({ gloss: 0.5 }, () =>
        t.tour(
          x,
          0,
          zz,
          [
            [0, 0],
            [s * 0.8, 0],
            [s, 0.3],
            [s * 0.94, 0.3],
            [s * 0.8, 0.2],
          ],
          [C.zincClair, C.steel, C.greenLight][i % 3],
          14,
        ),
      );
      fleurs(t, x, 0.27, zz, s * 1.7, s * 1.7, (['rose', 'geranium', 'marguerite', 'lavande'] as const)[i % 4], 13);
    }
    store(t, 0, h0 - 0.92, 0.18, w - 0.1, 1.0, 0.34, C.rose, C.cream);
    lampe(auf, 0, 2.3, 0.4, 3.4, '#ffc98a', 0.9);
    point(auf, 'fleurs', b[1].x, 0, 0.9);
  });
}
/** Blumenkarren ab Tag 10. */
export function charrette(k: Chantier, x: number, z: number, ry: number) {
  const t = k.t;
  t.dans({ x, z, ry }, () => {
    t.boite(0, 0.56, 0, 1.5, 0.12, 0.8, C.wood, { b: 0.02 });
    t.boite(0, 0.66, -0.26, 1.44, 0.26, 0.26, C.woodLight, { b: 0.02 });
    for (const s of [-1, 1]) {
      cercle(t, 0.32, 0.36, s * 0.46, 0.34, 0.03 * style.gros, C.red, 22);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI;
        t.tube(
          [
            [0.32 - Math.cos(a) * 0.32, 0.36 - Math.sin(a) * 0.32, s * 0.46],
            [0.32 + Math.cos(a) * 0.32, 0.36 + Math.sin(a) * 0.32, s * 0.46],
          ],
          0.014,
          C.red,
          4,
        );
      }
      t.tube(
        [
          [-0.7, 0.6, s * 0.3],
          [-1.25, 0.82, s * 0.3],
        ],
        0.028,
        C.woodDark,
        6,
      );
      t.cyl(-0.6, 0, s * 0.3, 0.03, 0.56, C.woodDark, 7);
      t.tube(
        [
          [s * 0.72, 0.62, -0.36],
          [s * 0.72, 2.05, -0.36],
        ],
        0.024,
        C.woodDark,
        6,
      );
    }
    const n = 5;
    for (let i = 0; i < n; i++) {
      const a = -0.6 + i * 0.3;
      pot(t, a, 0.68, 0.16, 0.12, 0.2, [C.steel, C.terre, C.yellow, C.greenLight, C.rose][i]);
      fleurs(t, a, 0.85, 0.16, 0.22, 0.2, (['geranium', 'marguerite', 'lavande', 'rose', 'geranium'] as const)[i], 10);
      pot(t, a + 0.06, 0.92, -0.26, 0.11, 0.18, [C.terre, C.cream, C.red, C.steel, C.terre][i]);
      fleurs(t, a + 0.06, 1.07, -0.26, 0.2, 0.18, (['rose', 'lavande', 'geranium', 'marguerite', 'rose'] as const)[i], 9);
    }
    store(t, 0, 2.12, -0.42, 1.66, 0.95, 0.2, C.greenLight, C.cream, { bras: false });
  });
  point(k, 'charrette', x + Math.sin(ry) * 0.2 - Math.cos(ry) * 1.35, 0, z + 0.5);
}

/* ---- Spielorte ------------------------------------------------------------------------------------------------------ */
/** Druckerei: hohes Werkstattfenster, dahinter die rote Presse. */
export function imprimerie(V: Ville, k: Chantier, w: number, d: number, h: number) {
  const t = k.t;
  const m = '#eec36a';
  const en = '#fbeac0';
  const wf = w * 0.56;
  const xf = w / 2 - wf / 2 - 0.45;
  const hf = h * 0.6;
  const f = { x: xf, y: 0.62, w: wf, h: hf, arc: 0.75 };
  const pt = { x: -w / 2 + 1.35, y: 0, w: 1.3, h: 2.6, arc: 0.3 };
  const o2 = { x: -w / 2 + 1.35, y: h * 0.62, w: 1.1, h: 1.35 };
  t.mur(w, h, [f, pt, o2], m, { ep: 0.3, ebr: en, bas: C.briqueF, hBas: 0.6 });
  fenetre(k, { ...o2, cadre: C.cream, entour: en, lueur: 0.9, volets: C.redDark, garde: { motif: 'droit' } });
  porte(k, pt.x, pt.w, pt.h, C.redDark, { arc: 0.3 });
  {
    const { x, y, w: ww, h: hh } = f;
    const e = 0.06 * style.gros;
    t.avec({ gloss: 0.3 }, () => {
      const n = 5;
      for (let i = 0; i <= n; i++)
        t.boite(
          x - ww / 2 + (ww * i) / n,
          y,
          -0.14,
          i % n ? e * 0.75 : e,
          hh - (i % n ? (Math.abs(i / n - 0.5) > 0.35 ? 0.3 : 0.02) : 0.72),
          0.07,
          C.ink,
        );
      for (let j = 0; j <= 3; j++) t.boite(x, y + ((hh - 0.72) * j) / 3, -0.14, ww, e, 0.07, C.ink);
    });
    k.verre.pan([x - ww / 2, y, -0.15], [x + ww / 2, y, -0.15], [x + ww / 2, y + hh, -0.15], [x - ww / 2, y + hh, -0.15], '#dfe8ee');
    t.boite(x, y - 0.1, 0.06, ww + 0.3, 0.12, 0.26, en, { b: 0.03 });
    const R = (ww * ww) / (8 * 0.75) + 0.375;
    const cy = y + hh - R;
    const am = Math.asin(ww / 2 / R);
    for (let i = 0; i < 13; i++) {
      const a = -am + (2 * am * (i + 0.5)) / 13;
      t.dans({ x: x + Math.sin(a) * (R + 0.15), y: cy + Math.cos(a) * (R + 0.15), z: 0.02, rz: -a }, () =>
        t.boite(0, -0.16, 0, ((2 * am * R) / 13) * 0.93, 0.34, 0.12, i % 2 ? C.redDark : C.red, { b: 0.02 }),
      );
    }
  }
  t.dans({ x: xf, z: -0.34 }, () =>
    t.avec({ clarte: 0.72 }, () => {
      piece(t, wf + 0.5, d * 0.62, hf + 0.9, '#f6d873', C.wood, { planches: true, bas: C.redDark, hBas: 0.9 });
      t.dans({ z: -1.65, x: 0.15 }, () => presse(t, 2.7));
      lampe(k, 0, 2.5, -0.9, 5, '#ffc676', 1.2);
      t.boite(-wf / 2 + 0.35, 0, -1.2, 0.7, 0.85, 0.9, C.woodDark, { b: 0.02 });
      for (let i = 0; i < 9; i++)
        t.boite(-wf / 2 + 0.35, 0.85 + i * 0.03, -1.2, 0.56, 0.028, 0.72, i % 2 ? C.cream : C.paper, { ry: (t.r() - 0.5) * 0.14 });
    }),
  );
  point(k, 'presse', xf - 1.35, 0.02, -1.35);
  for (const [n, y, r] of [
    ['r1', 1.62, 0.2],
    ['r2', 1.2, 0.2],
  ] as const)
    V.part(k, `presse-${n}`, { x: xf + 0.15, y, z: -1.65 + 0.24 }, (q) => rouleau(q.t, 2.05, r));
  for (const [n, x, y, r, nd] of [
    ['e1', 1.42, 1.2, 0.46, 14],
    ['e2', 1.42, 1.86, 0.28, 9],
    ['e3', -1.42, 1.3, 0.38, 12],
  ] as const)
    V.part(k, `presse-${n}`, { x: xf + 0.15 + x, y, z: -1.65 + 0.24, ry: Math.PI / 2 }, (q) => {
      q.t.dans({ ry: 0 }, () => engrenage(q.t, r, nd));
    });
  V.part(k, 'presse-feuille', { x: xf + 0.15, y: 0.98, z: -1.65 + 0.9, rx: 0.3 }, (q) => {
    const r = feuille(q);
    q.t.boite(0, 0, 0, 1.5, 0.012, 1.05, C.cream);
    q.t.dans({ y: 0.014, rx: -Math.PI / 2 }, () => q.im.poser(q.t, r, 0, 0, 0, 1.44, 1.0));
  });
  t.dans({ x: xf, y: h * 0.62 + 1.42 }, () => {
    const r = k.im.enseigne('Imprimerie', { fond: C.redDark, encre: C.yellow, h: 120 });
    const eh = 0.72;
    const ew = (eh * r.w) / r.h;
    t.boite(0, -eh / 2 - 0.06, 0.06, ew + 0.2, eh + 0.12, 0.12, C.redDark, { b: 0.03 });
    k.im.poser(t, r, 0, 0, 0.125, ew, eh, { lueur: 0.6 });
  });
  // Sägezahndach mit Oberlicht
  for (const s of [-1, 1]) t.dans({ x: (s * w) / 2, z: -d / 2, ry: (s * Math.PI) / 2 }, () => t.mur(d, h, [], sombre(m, 0.06)));
  t.dans({ z: -d, ry: Math.PI }, () => t.mur(w, h, [], sombre(m, 0.05)));
  corniche(t, w, d, h - 0.04, en, { h: 0.24, s: 0.2 });
  const nz = 3;
  for (let i = 0; i < nz; i++) {
    const l = w / nz;
    const x0 = -w / 2 + l * i;
    const y0 = h + 0.2;
    const hh = 1.15;
    t.avec({ gloss: 0.25 }, () => {
      t.pan([x0 + 0.05, y0, 0.02], [x0 + l * 0.9, y0 + hh, 0.02], [x0 + l * 0.9, y0 + hh, -d], [x0 + 0.05, y0, -d], C.zinc, 1);
      const n = Math.round(d / 0.7);
      for (let j = 0; j <= n; j++)
        t.tube(
          [
            [x0 + 0.05, y0 + 0.02, -(d * j) / n],
            [x0 + l * 0.9, y0 + hh + 0.02, -(d * j) / n],
          ],
          0.028,
          C.zincClair,
          4,
        );
    });
    t.avec({ gloss: 0.8, lueur: 0.85 }, () =>
      t.pan([x0 + l * 0.9, y0, 0.02], [x0 + l * 0.9, y0, -d], [x0 + l * 0.9, y0 + hh, -d], [x0 + l * 0.9, y0 + hh, 0.02], '#a9bdd0', 1.2),
    );
    t.plaque(
      [
        [x0 + 0.05, y0],
        [x0 + l * 0.9, y0],
        [x0 + l * 0.9, y0 + hh],
      ],
      0.03,
      0.14,
      m,
    );
    t.dans({ z: -d + 0.1 }, () =>
      t.plaque(
        [
          [x0 + 0.05, y0],
          [x0 + l * 0.9, y0],
          [x0 + l * 0.9, y0 + hh],
        ],
        0.03,
        0.14,
        m,
        { dos: true },
      ),
    );
    for (let j = 0; j <= 6; j++) t.boite(x0 + l * 0.9 + 0.01, y0, -(d * j) / 6, 0.05, hh, 0.05, C.ink);
  }
  cheminee(t, -w / 2 + 0.8, h, -d + 1, 0.8, 0.8, 2.6, 1, C.brique);
  point(k, 'imprimerie', xf, 1.8, 0.2);
}
export const feuille = (k: Chantier) =>
  k.im.peindre('feuille', 220, 152, (c, a, b) => {
    c.fillStyle = '#fffaf0';
    c.fillRect(0, 0, a, b);
    c.fillStyle = C.ink;
    c.font = "italic 600 23px 'AtelierSerif'";
    c.textAlign = 'center';
    c.fillText('Le journal de Romy', a / 2, 28);
    c.fillRect(12, 36, a - 24, 2.5);
    c.fillStyle = '#cfc4ab';
    for (let i = 0; i < 9; i++) for (const x of [12, 80, 148]) c.fillRect(x, 48 + i * 11, 60 - ((i * 7) % 4) * 6, 5);
    c.fillStyle = C.red;
    c.fillRect(80, 70, 60, 38);
  });
/** Kleines Theater: Die Front ist die Bühne. Vorhänge und Souffleurkasten sind eigene Teile. */
export function theatre(V: Ville, k: Chantier, w: number, d: number) {
  const t = k.t;
  const m = '#e7b3a2';
  const en = '#f8e6d2';
  const ob = w * 0.6;
  const oh = 3.6;
  const by = 1.0;
  const H = 6.1;
  t.mur(w, H, [{ x: 0, y: by, w: ob, h: oh, arc: 0.9 }], m, { ep: 0.35, ebr: C.brass });
  t.boite(0, 0, 0.9, w * 0.74, by, 1.9, C.wood, { b: 0.05, s: 0.7 });
  t.boite(0, by - 0.06, 0.95, w * 0.77, 0.1, 2.0, C.woodLight, { b: 0.03 });
  for (let i = 0; i < 9; i++) t.boite(-w * 0.34 + (w * 0.68 * i) / 8, 0.1, 1.87, w * 0.07, by - 0.26, 0.04, C.red, { b: 0.012 });
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) t.boite(s * (w * 0.37 + 0.24 + i * 0.26), 0, 0.9, 0.28, by - (i + 1) * 0.22, 1.1, C.stone, { b: 0.02 });
  t.dans({ y: by, z: -0.3 }, () => t.avec({ clarte: 0.75 }, () => scene(k, ob + 0.6, oh + 0.2, 2.7)));
  point(k, 'scene', 0, by + 0.02, 0.35);
  for (let i = 0; i < 7; i++) coquillage(t, -w * 0.29 + (w * 0.58 * i) / 6, by + 0.06, 1.78, 0.19);
  // Goldrahmen
  const R = (ob * ob) / (8 * 0.9) + 0.45;
  const cy = by + oh - R;
  const am = Math.asin(ob / 2 / R);
  const e = 0.24;
  const p: [number, number][] = [];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const a = -am + (2 * am * i) / n;
    p.push([Math.sin(a) * R, cy + Math.cos(a) * R]);
  }
  for (let i = n; i >= 0; i--) {
    const a = -am + (2 * am * i) / n;
    p.push([Math.sin(a) * (R + e), cy + Math.cos(a) * (R + e)]);
  }
  t.avec({ gloss: 0.5 }, () => {
    t.plaque(p, 0.14, 0.16, C.yellow, { b: 0.04 });
    for (const s of [-1, 1]) {
      t.boite(s * (ob / 2 + e / 2), by, 0.06, e, oh - 0.9, 0.18, C.yellow, { b: 0.04 });
      t.boite(s * (ob / 2 + e / 2 - 0.02), by + oh - 0.98, 0.08, e + 0.16, 0.26, 0.24, C.brass, { b: 0.04 });
      t.boite(s * (ob / 2 + e / 2), by, 0.09, e + 0.14, 0.3, 0.26, C.brass, { b: 0.04 });
    }
    t.boule(0, by + oh + 0.32, 0.18, 0.36, 0.3, 0.14, C.brass, { n: 16 });
  });
  // Säulen, Schild, Giebel
  for (const s of [-1, 1])
    for (const q of [0.4, 0.475]) {
      t.tour(
        s * w * q,
        0,
        0.16,
        [
          [0, 0],
          [0.26, 0],
          [0.26, 0.16],
          [0.2, 0.26],
          [0.175, 0.4],
          [0.16, H - 0.85],
          [0.24, H - 0.66],
          [0.27, H - 0.5],
          [0, H - 0.5],
        ],
        en,
        18,
      );
    }
  t.boite(0, H - 0.5, 0.1, w + 0.1, 0.62, 0.5, C.blue, { b: 0.03 });
  const r = k.im.enseigne('Petit théâtre', { fond: C.blue, encre: C.yellow, h: 120 });
  k.im.poser(t, r, 0, H - 0.19, 0.365, (0.56 * r.w) / r.h, 0.56, { lueur: 0.7 });
  corniche(t, w, d, H + 0.1, en, { h: 0.3, s: 0.3, dents: true });
  t.plaque(
    [
      [-w / 2 - 0.1, H + 0.42],
      [w / 2 + 0.1, H + 0.42],
      [0, H + 1.75],
    ],
    0.2,
    0.5,
    m,
    { b: 0.04 },
  );
  t.plaque(
    [
      [-w / 2 - 0.3, H + 0.4],
      [w / 2 + 0.3, H + 0.4],
      [w / 2 + 0.3, H + 0.54],
      [0, H + 1.98],
      [-w / 2 - 0.3, H + 0.54],
    ],
    0.12,
    0.42,
    en,
    { b: 0.04 },
  );
  t.dans({ y: H + 0.92, z: 0.26 }, () => {
    for (const [x, c, s] of [
      [-0.42, C.cream, 1],
      [0.42, C.yellow, -1],
    ] as const) {
      t.boule(x, 0, 0, 0.36, 0.42, 0.12, c, { n: 18 });
      for (const q of [-1, 1]) t.boule(x + q * 0.13, 0.09, 0.105, 0.055, 0.03, 0.03, C.ink, { n: 8 });
      t.tube(
        Array.from({ length: 7 }, (_, i) => {
          const a = -1 + (i / 6) * 2;
          return [x + a * 0.17, -0.14 + s * (a * a - 0.5) * 0.12, 0.115];
        }),
        0.026,
        C.ink,
        5,
      );
    }
  });
  t.avec({ lueur: 1 }, () => {
    for (let i = 0; i < 17; i++) t.boule(-w / 2 + 0.3 + ((w - 0.6) * i) / 16, H - 0.55, 0.38, 0.055, 0.055, 0.055, '#fff3cf', { n: 7 });
  });
  lampe(k, 0, by + 2.4, 1.2, 5.5, '#ffc676', 1.25);
  for (const s of [-1, 1]) lampe(k, s * w * 0.4, 2.6, 1.3, 3.2, '#ffb95e', 0.7);
  // Baukörper, Kuppeldach
  for (const s of [-1, 1])
    t.dans({ x: (s * w) / 2, z: -d / 2, ry: (s * Math.PI) / 2 }, () => {
      const f = [
        { x: -d * 0.2, y: 2.2, w: 0.85, h: 1.9, arc: 0.42 },
        { x: d * 0.2, y: 2.2, w: 0.85, h: 1.9, arc: 0.42 },
      ];
      t.mur(d, H, f, sombre(m, 0.05), { ep: 0.2 });
      f.forEach((q) => fenetre(k, { ...q, cadre: C.cream, entour: en, lueur: 0.85 }));
    });
  t.dans({ z: -d, ry: Math.PI }, () => t.mur(w, H, [], sombre(m, 0.06)));
  mansarde(k, w - 0.2, d - 0.6, H + 0.42, 1.5, { r: 1.4, c: '#7e93b8', faite: 0.3 });
  for (const s of [-1, 1])
    V.part(k, s < 0 ? 'rideau-g' : 'rideau-d', { x: (s * (ob + 0.3)) / 2, y: by, z: -0.2, sx: -s }, (q) =>
      q.t.avec({ clarte: 0.25 }, () => rideau(q.t, (ob + 0.3) / 2 + 0.05, oh + 0.05)),
    );
  V.part(k, 'souffleur', { y: by + 0.04, z: 1.42 }, (q) => {
    const g = q.t;
    const pr: [number, number][] = [];
    for (let i = 0; i <= 10; i++) {
      const a = (Math.PI * i) / 10;
      pr.push([Math.cos(a) * 0.52, Math.sin(a) * 0.5]);
    }
    g.plaque(pr, 0.32, 0.5, C.red, { b: 0.05, dos: true });
    g.plaque(
      pr.map(([a, b]) => [a * 0.72, b * 0.72]),
      0.33,
      0.03,
      C.ink,
    );
  });
  point(k, 'theatre', 0, 2.8, 0.5);
}
/** Ein kleiner Triebwagen, von vorn: blau, creme, zwei Augen. Er steht in der Bahnhofshalle auf seinem Gleis. */
export function train(k: Chantier, x: number, z: number) {
  const t = k.t;
  t.dans({ x, z }, () => {
    t.boite(0, 0.002, -0.72, 2.3, 0.012, 1.7, '#5b5548', { b: 0.004 });
    for (const s of [-1, 1]) t.boite(s * 0.58, 0.012, -0.72, 0.07, 0.05, 1.7, C.steel, { b: 0.01 });
    for (let i = 0; i < 5; i++) t.boite(0, 0.012, -1.4 + i * 0.36, 1.6, 0.03, 0.13, C.woodDark, { b: 0.008 });
    t.avec({ gloss: 0.35 }, () => {
      t.boite(0, 0.1, -0.7, 1.5, 0.3, 1.3, C.ink, { b: 0.04 });
      t.boite(0, 0.32, -0.7, 1.86, 0.86, 1.4, C.blue, { b: 0.13, s: 0.45 });
      t.boite(0, 1.08, -0.72, 1.84, 0.96, 1.36, C.sky, { b: 0.2, s: 0.5 });
      t.boite(0, 1.96, -0.78, 1.3, 0.12, 1.1, C.navy, { b: 0.05 });
      t.boite(0, 1.07, -0.005, 1.87, 0.075, 0.04, C.yellow, { b: 0.012 });
      for (const s of [-1, 1]) {
        t.boite(s * 0.42, 1.24, -0.03, 0.68, 0.5, 0.06, C.navy, { b: 0.07 });
        t.pan(
          [s * 0.42 - 0.2, 1.32, 0.006],
          [s * 0.42 - 0.08, 1.32, 0.006],
          [s * 0.42 + 0.08, 1.66, 0.006],
          [s * 0.42 - 0.04, 1.66, 0.006],
          '#4a63a8',
        );
      }
    });
    for (const s of [-1, 1]) {
      t.dans({ x: s * 0.62, y: 0.74, z: 0.0, rx: Math.PI / 2 }, () => {
        t.tour(
          0,
          0,
          0,
          [
            [0.15, 0],
            [0.15, 0.05],
            [0.11, 0.06],
          ],
          C.brass,
          18,
        );
        t.avec({ lueur: 0.9 }, () => t.cyl(0, 0.045, 0, 0.11, 0.02, '#fff0bd', 18));
      });
      t.dans({ x: s * 0.42, y: 0.28, z: 0.02, rx: Math.PI / 2 }, () => t.cyl(0, 0, 0, 0.11, 0.1, C.steel, 12));
    }
    t.boite(0, 0.18, 0.05, 1.5, 0.12, 0.1, C.redDark, { b: 0.03 });
    const r = k.im.enseigne('1', { fond: C.cream, encre: C.red, h: 96, w: 96 });
    t.boite(0, 0.56, -0.02, 0.36, 0.36, 0.06, C.cream, { b: 0.05 });
    k.im.poser(t, r, 0, 0.74, 0.018, 0.3, 0.3, { lueur: 0.3 });
  });
}
/** Kleiner Bahnhof: hoher Mittelbau mit Uhr, darunter offen die Abfahrtstafel; Flügel mit Fächerfenstern unter Vordächern. */
export function gare(V: Ville, k: Chantier, w: number, d: number, lignes: [string, string, string][]) {
  const t = k.t;
  const m = '#efe0bb';
  const en = '#fbf1d8';
  const H = 3.7;
  const pw = w * 0.46;
  const HP = 4.75;
  const wl = (w - pw) / 2;
  // Flügel
  for (const s of [-1, 1])
    t.dans({ x: s * (pw / 2 + wl / 2) }, () => {
      const f = { x: 0, y: 0.95, w: Math.min(1.5, wl * 0.62), h: 1.75, arc: 0.6 };
      t.mur(wl, H, [f], m, { ep: 0.26, ebr: en, bas: sombre(m, 0.12), hBas: 0.7 });
      fenetre(k, { ...f, cadre: C.green, entour: en, lueur: 0.95, rideau: null, croix: 2 });
      // Vordach: Streifen aus Milchglas und Grün mit gezacktem Rand
      const W = wl + 0.1;
      const n = Math.max(4, Math.round(W / 0.42));
      const y0 = 3.18;
      const f0 = 0.3;
      const s0 = 1.35;
      for (let i = 0; i < n; i++) {
        const a = -W / 2 + (W * i) / n;
        const b = a + W / n;
        t.avec({ gloss: 0.6 }, () => {
          t.pan([a, y0 - f0, s0], [b, y0 - f0, s0], [b, y0, 0.05], [a, y0, 0.05], i % 2 ? '#dbe7ea' : C.greenLight);
          t.pan([b, y0 - f0 - 0.02, s0], [a, y0 - f0 - 0.02, s0], [a, y0 - 0.02, 0.05], [b, y0 - 0.02, 0.05], '#a9bfc4');
        });
        t.plaque(
          [
            [a, y0 - f0],
            [a, y0 - f0 - 0.13],
            [(a + b) / 2, y0 - f0 - 0.3],
            [b, y0 - f0 - 0.13],
            [b, y0 - f0],
          ],
          s0 + 0.02,
          0.03,
          i % 2 ? C.cream : C.green,
          { dos: true },
        );
        t.tube(
          [
            [a, y0 - f0 + 0.01, s0],
            [a, y0 + 0.01, 0.05],
          ],
          0.02 * style.gros,
          C.greenDark,
          5,
        );
      }
      t.boite(0, y0 - f0 - 0.03, s0, W, 0.06, 0.07, C.greenDark, { b: 0.015 });
      t.avec({ gloss: 0.35 }, () => {
        const x = (s * wl) / 2 - s * 0.22;
        t.tour(
          x,
          0,
          s0 - 0.12,
          [
            [0, 0],
            [0.13, 0],
            [0.13, 0.16],
            [0.07, 0.24],
            [0.055 * style.gros, 0.4],
            [0.05 * style.gros, 2.3],
            [0.1, 2.42],
            [0.07, 2.52],
            [0.05, y0 - f0],
          ],
          C.greenDark,
          12,
        );
        t.tube(
          [
            [x, 2.35, s0 - 0.12],
            [x - s * 0.18, 2.62, s0 - 0.12],
            [x - s * 0.5, 2.82, s0 - 0.12],
          ],
          0.026 * style.gros,
          C.greenDark,
          6,
        );
      });
    });
  // Mittelbau: Bogenöffnung, davor hängt die Tafel, darüber Schild und Uhr
  const ow = pw - 0.9;
  const oh = 3.5;
  t.dans({ z: 0.3 }, () => {
    t.mur(pw, HP, [{ x: 0, y: 0, w: ow, h: oh, arc: 0.7 }], m, { ep: 0.4, ebr: en });
    for (const s of [-1, 1]) {
      t.boite(s * (pw / 2 - 0.17), 0, 0.03, 0.34, HP - 0.1, 0.14, en, { b: 0.03 });
      t.boite(s * (pw / 2 - 0.17), 0, 0.05, 0.44, 0.5, 0.2, en, { b: 0.03 });
    }
    for (const s of [-1, 1]) t.dans({ x: (s * pw) / 2, z: -0.15, ry: (s * Math.PI) / 2 }, () => t.mur(0.3, HP, [], sombre(m, 0.04)));
    const R = (ow * ow) / (8 * 0.7) + 0.35;
    const cy = oh - R;
    const am = Math.asin(ow / 2 / R);
    const p: [number, number][] = [];
    for (let i = 0; i <= 14; i++) {
      const a = -am + (2 * am * i) / 14;
      p.push([Math.sin(a) * R, cy + Math.cos(a) * R]);
    }
    for (let i = 14; i >= 0; i--) {
      const a = -am + (2 * am * i) / 14;
      p.push([Math.sin(a) * (R + 0.16), cy + Math.cos(a) * (R + 0.16)]);
    }
    t.plaque(p, 0.06, 0.1, en, { b: 0.02 });
    const r = k.im.enseigne('Gare', { fond: C.blue, encre: C.cream, h: 120, w: 330 });
    t.boite(0, oh + 0.3, 0.07, 1.8, 0.62, 0.12, C.navy, { b: 0.03 });
    k.im.poser(t, r, 0, oh + 0.61, 0.135, 1.62, 0.53, { lueur: 0.6 });
    const gp: [number, number][] = [
      [-pw / 2 - 0.1, HP],
      [pw / 2 + 0.1, HP],
      [pw / 2 + 0.1, HP + 0.35],
      [0, HP + 1.75],
      [-pw / 2 - 0.1, HP + 0.35],
    ];
    t.plaque(gp, 0.05, 0.9, m, { b: 0.03, dos: true });
    t.boite(0, HP - 0.1, -0.2, pw + 0.4, 0.2, 1.0, en, { b: 0.04 });
    t.avec({ gloss: 0.3 }, () =>
      t.plaque(
        [
          [-pw / 2 - 0.4, HP + 0.2],
          [-pw / 2 - 0.4, HP + 0.38],
          [0, HP + 2.05],
          [pw / 2 + 0.4, HP + 0.38],
          [pw / 2 + 0.4, HP + 0.2],
          [0, HP + 1.8],
        ],
        0.2,
        1.4,
        C.zinc,
        { b: 0.03, dos: true },
      ),
    );
  });
  const uhr = k.im.peindre('horloge', 132, 132, (c, a) => {
    c.fillStyle = C.cream;
    c.fillRect(0, 0, a, a);
    c.strokeStyle = C.ink;
    c.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const q = (i / 12) * 6.2832;
      c.lineWidth = i % 3 ? 4 : 8;
      c.beginPath();
      c.moveTo(66 + Math.cos(q) * 50, 66 + Math.sin(q) * 50);
      c.lineTo(66 + Math.cos(q) * 58, 66 + Math.sin(q) * 58);
      c.stroke();
    }
  });
  const yu = HP + 0.72;
  t.dans({ y: yu, z: 0.36, rx: Math.PI / 2 }, () =>
    t.avec({ gloss: 0.4 }, () =>
      t.tour(
        0,
        0,
        0,
        [
          [0.52, 0],
          [0.6, 0.04],
          [0.58, 0.12],
          [0.5, 0.12],
          [0.5, 0.06],
        ],
        C.greenDark,
        30,
      ),
    ),
  );
  k.im.poserDisque(t, uhr, 0, yu, 0.425, 0.51, 28, 0.8);
  for (const [n, l, e, c] of [
    ['h', 0.24, 0.055, C.ink],
    ['m', 0.37, 0.038, C.ink],
  ] as const)
    V.part(k, `aiguille-${n}`, { y: yu, z: n === 'h' ? 0.435 : 0.45 }, (q) => {
      q.t.boite(0, -0.05, 0, e, l + 0.05, 0.012, c, { b: 0.004 });
      if (n === 'm') q.t.dans({ rx: Math.PI / 2 }, () => q.t.cyl(0, 0, 0, 0.045, 0.02, C.red, 12));
    });
  t.dans({ z: -0.1 }, () =>
    t.avec({ clarte: 0.72 }, () => {
      piece(t, pw - 0.2, 2.6, 3.7, '#f6ecd2', C.stone, { carreaux: C.sand, bas: C.green, hBas: 0.9 });
      lampe(k, 0, 2.6, -0.9, 4.2, '#ffc676', 1.1);
      train(k, Math.min(0.66, ow / 2 - 1.05), -0.86);
    }),
  );
  for (const s of [-1, 1])
    t.tube(
      [
        [s * ow * 0.3, 2.9, -0.02],
        [s * ow * 0.3, 3.5, -0.02],
      ],
      0.02,
      C.ink,
      5,
    );
  V.part(k, 'tableau', { y: 2.5, z: 0.02 }, (q) => q.t.dans({ s: 0.84 }, () => tableau(q, ow - 0.24, lignes)));
  for (const s of [-1, 1])
    t.dans({ x: (s * w) / 2, z: -d / 2, ry: (s * Math.PI) / 2 }, () => {
      const q = [{ x: 0, y: 1, w: 1.1, h: 1.6, arc: 0.5 }];
      t.mur(d, H, q, sombre(m, 0.05), { ep: 0.2 });
      fenetre(k, { ...q[0], cadre: C.green, entour: en, lueur: 0.9 });
    });
  t.dans({ z: -d, ry: Math.PI }, () => {
    const q = [-1, 0, 1].map((i) => ({ x: i * w * 0.3, y: 1, w: 1.1, h: 1.7, arc: 0.5 }));
    t.mur(w, H, q, sombre(m, 0.04), { ep: 0.2 });
    q.forEach((z) => fenetre(k, { ...z, cadre: C.green, entour: en, lueur: 0.9 }));
  });
  corniche(t, w, d, H - 0.05, en, { h: 0.22, s: 0.22 });
  mansarde(k, w, d, H + 0.16, 1.15, { r: 1.5, c: C.zinc, faite: 0.4 });
  cheminee(t, w * 0.33, H + 0.9, -d * 0.62, 0.7, 0.5, 1.1, 2);
  point(k, 'gare', 0, 2.2, 0.6);
  point(k, 'quai', -w * 0.34, 0, 2.0);
}
/** Falltafel: jede Zeile ein Blatt; `lignes` = [Zeit, Ziel, Gleis]. */
export function tableau(k: Chantier, w: number, lignes: [string, string, string][]) {
  const t = k.t;
  const h = 1.36;
  lignes = lignes.slice(0, 4);
  t.boite(0, -h / 2 - 0.08, -0.08, w + 0.2, h + 0.16, 0.16, C.greenDark, { b: 0.03 });
  const r = k.im.peindre('tableau', 620, 340, (c, a, b) => {
    c.fillStyle = '#15130f';
    c.fillRect(0, 0, a, b);
    c.fillStyle = C.yellow;
    c.font = "700 32px 'AtelierSans'";
    c.textBaseline = 'middle';
    c.fillText('DÉPARTS', 22, 30);
    c.fillStyle = '#e8e0cf';
    c.font = "700 24px 'AtelierSans'";
    c.textAlign = 'right';
    c.fillText('Voie', a - 22, 30);
    c.textAlign = 'left';
    const n = lignes.length;
    const l = (b - 62) / n;
    lignes.forEach(([z, ziel, g], i) => {
      const y = 56 + i * l;
      c.fillStyle = '#26221b';
      c.fillRect(14, y, a - 28, l - 7);
      c.fillStyle = '#1d1a14';
      c.fillRect(14, y + (l - 7) / 2, a - 28, (l - 7) / 2);
      c.fillStyle = i ? '#f5efe1' : C.yellow;
      c.font = "600 36px 'AtelierSans'";
      c.fillText(z, 26, y + l / 2 - 2);
      c.font = "italic 600 34px 'AtelierSerif'";
      c.fillText(ziel, 156, y + l / 2 - 3, a - 244);
      c.font = "700 32px 'AtelierSans'";
      c.textAlign = 'right';
      c.fillText(g, a - 30, y + l / 2 - 2);
      c.textAlign = 'left';
      c.fillStyle = '#0c0a07';
      c.fillRect(14, y + (l - 7) / 2 - 1, a - 28, 2.5);
    });
  });
  k.im.poser(t, r, 0, 0, 0.005, w, h, { lueur: 0.85 });
}
/** Annahme der Fundsachen: rosa Ziegel, grünes Schild, Tresen mit Laufband, Koffer. */
export function consigne(V: Ville, k: Chantier, w: number, d: number) {
  const t = k.t;
  const m = C.rose;
  const H = 3.3;
  const ow = w * 0.68;
  t.mur(w, H, [{ x: 0, y: 0.95, w: ow, h: 1.55 }], m, { ep: 0.26, ebr: '#f3c9bb' });
  for (let r = 0; r < Math.floor(H / 0.24); r++)
    for (let i = 0; i < Math.round(w / 0.5); i++) {
      const x = -w / 2 + 0.26 + i * 0.5 + (r % 2) * 0.25;
      const y = r * 0.24 + 0.03;
      if (x > w / 2 - 0.2 || (Math.abs(x) < ow / 2 + 0.2 && y > 0.72 && y < 2.5) || t.r() > 0.42) continue;
      t.boite(x, y, 0.005, 0.42, 0.18, 0.03, t.r() < 0.5 ? '#e59a86' : '#f1b9a9', { b: 0.012, sans: '-z' });
    }
  t.dans({ z: -0.28 }, () =>
    t.avec({ clarte: 0.72 }, () => {
      piece(t, ow + 0.6, d * 0.7, 2.9, '#e59a86', C.wood, { planches: true });
      for (let r = 0; r < 3; r++) {
        t.boite(0, 0.9 + r * 0.62, -d * 0.7 + 0.24, ow + 0.4, 0.05, 0.42, C.woodDark, { b: 0.01 });
        let x = -ow / 2 - 0.05;
        let i = 0;
        const cs = [C.green, C.yellow, C.blue, C.redDark, C.kraft, C.steel, C.olive];
        while (x < ow / 2 - 0.2) {
          const l = 0.36 + t.r() * 0.26;
          valise(t, x + l / 2, 0.95 + r * 0.62, -d * 0.7 + 0.26, l, 0.26 + t.r() * 0.15, 0.24, cs[(i++ * 3 + r) % cs.length]);
          x += l + 0.07;
        }
      }
      lampe(k, 0, 2.3, -0.5, 3.8, '#ffc676', 1.1);
    }),
  );
  point(k, 'consigne', 0.45, 0.06, -0.85);
  t.boite(0, 0.86, 0.2, ow + 0.4, 0.1, 0.85, C.wood, { b: 0.03 });
  t.boite(0, 0, 0.12, ow + 0.24, 0.86, 0.3, C.woodDark, { b: 0.02 });
  for (let i = 0; i < 9; i++)
    t.dans({ x: -ow / 2 + 0.1 + ((ow - 0.2) * i) / 8, y: 0.99, z: 0.24 }, () =>
      t.dans({ rx: Math.PI / 2 }, () => t.cyl(0, -0.3, 0, 0.04, 0.6, C.slate, 8)),
    );
  t.boite(0, 0.93, 0.56, ow + 0.3, 0.12, 0.05, C.yellow, { b: 0.015 });
  t.boite(0, 0.93, -0.08, ow + 0.3, 0.12, 0.05, C.yellow, { b: 0.015 });
  const r = k.im.enseigne('Objets trouvés', { fond: C.green, encre: C.cream, h: 116, cadre: C.yellow });
  const eh = 0.66;
  const ew = Math.min(w * 0.94, (eh * r.w) / r.h);
  for (const s of [-1, 1])
    t.tube(
      [
        [s * ew * 0.36, 2.66, 0.34],
        [s * ew * 0.36, 3.42, 0.34],
      ],
      0.016,
      C.ink,
      5,
    );
  t.boite(0, 2.6, 0.34, ew + 0.08, eh + 0.08, 0.09, C.greenDark, { b: 0.03 });
  k.im.poser(t, r, 0, 2.6 + 0.04 + eh / 2, 0.392, ew, eh, { lueur: 0.6 });
  corniche(t, w, d, H - 0.04, '#f3c9bb', { h: 0.22, s: 0.2 });
  for (const s of [-1, 1]) t.dans({ x: (s * w) / 2, z: -d / 2, ry: (s * Math.PI) / 2 }, () => t.mur(d, H, [], sombre(m, 0.06)));
  t.dans({ z: -d, ry: Math.PI }, () => t.mur(w, H, [], sombre(m, 0.06)));
  mansarde(k, w, d, H + 0.14, 0.7, { r: 1.1, c: C.zinc, faite: 0.2 });
  V.part(k, 'valise-bleue', { x: -0.42, y: 1.03, z: 0.24 }, (q) => {
    q.t.boite(0, 0, 0, 0.92, 0.3, 0.42, C.blue, { b: 0.05 });
    for (const s of [-1, 1]) q.t.boite(s * 0.25, -0.003, 0, 0.07, 0.31, 0.44, C.woodDark, { b: 0.01 });
    q.t.boite(0, 0.12, 0.215, 0.14, 0.1, 0.02, C.yellow, { b: 0.01 });
  });
  V.part(k, 'valise-couvercle', { x: -0.42, y: 1.33, z: 0.03 }, (q) => {
    q.t.boite(0, 0, 0.21, 0.92, 0.26, 0.42, C.blue, { b: 0.06 });
    for (const s of [-1, 1]) q.t.boite(s * 0.25, -0.003, 0.21, 0.07, 0.27, 0.44, C.woodDark, { b: 0.01 });
    q.t.tube(
      [
        [-0.12, 0.05, 0.43],
        [-0.1, 0.05, 0.5],
        [0.1, 0.05, 0.5],
        [0.12, 0.05, 0.43],
      ],
      0.018,
      C.woodDark,
      6,
    );
  });
  valise(t, w / 2 - 0.55, 0, 0.95, 0.86, 0.5, 0.36, C.red, -0.25);
  valise(t, w / 2 - 0.58, 0.5, 0.95, 0.7, 0.4, 0.32, C.yellow, -0.05);
  valise(t, w / 2 - 0.52, 0.9, 0.95, 0.52, 0.32, 0.28, C.green, -0.35);
}
/** Unser Baum: Baumscheibe, Setzling, junger Baum, großer Baum, sehr großer Baum mit Lichtern. */
export function monArbre(V: Ville, x: number, z: number, f = 1) {
  const g = V.a(1);
  g.t.dans({ x, z }, () => {
    const t = g.t;
    t.boite(0, 0, 0, 1.7, 0.1, 1.7, C.stone, { b: 0.03 });
    t.boite(0, 0.02, 0, 1.36, 0.1, 1.36, C.woodDark, { b: 0.02 });
  });
  point(g, 'arbre', x, 0.1, z);
  V.a(10, 40).t.dans({ x, z, y: 0.1 }, () => {
    const t = V.a(10, 40).t;
    t.tube(
      [
        [0, 0, 0],
        [0.02, 0.8, 0.01],
      ],
      0.022,
      C.woodDark,
      6,
      0.012,
    );
    t.cyl(0.14, 0, 0.02, 0.018, 1.05, C.woodLight, 6);
    t.tube(
      [
        [0.14, 0.62, 0.02],
        [0.02, 0.64, 0],
      ],
      0.012,
      C.red,
      4,
    );
    t.avec({ vent: 0.5 }, () => {
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4;
        t.boule(Math.cos(a) * 0.17, 0.62 + (i / 16) * 0.42, Math.sin(a) * 0.17, 0.085, 0.045, 0.07, i % 3 ? C.arbre2 : '#a9c49a', { n: 7 });
      }
    });
  });
  arbre(V.a(40, 100).t, x, z, { h: 1.35 * f, r: 0.72 * f, touffes: 30, c: '#8bb08c', fleurs: C.cream }, 0.1);
  arbre(
    V.a(100, 365).t,
    x,
    z,
    { h: 2.2 * f, r: 1.35 * f, touffes: 70, c: '#86ab86', fleurs: C.cream, krone: V.a(100, 365, 'ohne').t, flecken: V.a(100, 365, 'nur').t },
    0.1,
  );
  arbre(
    V.a(365).t,
    x,
    z,
    {
      h: 2.7 * f,
      r: 1.85 * f,
      touffes: 110,
      c: '#80a680',
      fleurs: C.cream,
      lumieres: true,
      krone: V.a(365, 9999, 'ohne').t,
      flecken: V.a(365, 9999, 'nur').t,
    },
    0.1,
  );
  const q = V.a(100);
  q.t.dans({ x, z }, () => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      q.t.dans({ ry: a }, () => {
        q.t.boite(0, 0.42, 0.92, 0.98, 0.06, 0.34, C.woodLight, { b: 0.02 });
        q.t.boite(0, 0, 0.92, 0.08, 0.42, 0.26, C.greenDark, { b: 0.015 });
      });
    }
  });
  lampe(V.a(365), x, 2.6 * f, z, 5, '#ffd27a', 0.9);
}
/** Kiosk mit grüner Kuppel. */
export function kiosque(k: Chantier, x: number, z: number, ry: number) {
  const t = k.t;
  t.dans({ x, z, ry }, () => {
    const c = C.greenDark;
    const n = 6;
    const R = 1.05;
    t.schirm(1.5, -0.1, 4.6);
    t.tour(
      0,
      0,
      0,
      [
        [0, 0],
        [R + 0.12, 0],
        [R + 0.12, 0.14],
        [R, 0.18],
      ],
      C.stone,
      n,
    );
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI * 2;
      const b = ((i + 1.5) / n) * Math.PI * 2;
      const A = [Math.sin(a) * R, Math.cos(a) * R];
      const B = [Math.sin(b) * R, Math.cos(b) * R];
      const vorn = i === n - 1;
      t.boite(A[0], 0.15, A[1], 0.12, 2.3, 0.12, c, { b: 0.02, ry: a });
      t.pan([A[0], 0.15, A[1]], [B[0], 0.15, B[1]], [B[0], vorn ? 0.95 : 1.05, B[1]], [A[0], vorn ? 0.95 : 1.05, A[1]], C.green);
      if (!vorn) {
        t.avec({ lueur: 0.6 }, () =>
          t.pan([A[0], 1.05, A[1]], [B[0], 1.05, B[1]], [B[0], 2.4, B[1]], [A[0], 2.4, A[1]], i % 2 ? '#e8dcc0' : '#d9cdb4'),
        );
        const m = Math.atan2((A[0] + B[0]) / 2, (A[1] + B[1]) / 2);
        t.dans({ x: (A[0] + B[0]) / 2, z: (A[1] + B[1]) / 2, ry: m }, () => {
          for (let r = 0; r < 2; r++)
            for (let j = 0; j < 3; j++) {
              const co = [C.red, C.blue, C.yellow, C.greenLight, C.rose, C.steel][(i * 2 + r * 3 + j) % 6];
              t.boite(-0.32 + j * 0.32, 1.2 + r * 0.58, 0.025, 0.25, 0.42, 0.02, co, { b: 0.006 });
              t.boite(-0.32 + j * 0.32, 1.52 + r * 0.58, 0.032, 0.2, 0.06, 0.018, C.cream);
            }
        });
      }
    }
    t.tour(
      0,
      2.42,
      0,
      [
        [0, 0],
        [R + 0.14, 0],
        [R + 0.2, 0.08],
        [R + 0.16, 0.24],
        [R + 0.36, 0.32],
        [R + 0.36, 0.38],
        [R + 0.06, 0.5],
        [R - 0.2, 0.86],
        [R - 0.62, 1.14],
        [0.16, 1.24],
        [0.12, 1.42],
        [0.16, 1.5],
        [0, 1.78],
      ],
      c,
      24,
    );
    const r = k.im.enseigne('Journaux', { fond: c, encre: C.yellow, h: 84 });
    t.dans({ rx: 0 }, () => k.im.rouler(t, r, 0, 2.58, 0, R + 0.2, 0.17, -0.36, 0.36, 0.6));
    t.boite(0, 0.92, R * 0.9, 1.02, 0.06, 0.42, C.woodLight, { b: 0.015 });
    for (let i = 0; i < 4; i++)
      t.boite(-0.36 + i * 0.24, 0.98, R * 0.92, 0.2, 0.05 + i * 0.012, 0.28, [C.paper, C.cream, C.sand, C.paper][i], { b: 0.004 });
    t.avec({ lueur: 1 }, () => t.boule(0, 2.3, 0.4, 0.09, 0.08, 0.09, '#fff3cf', { n: 8 }));
    lampe(k, 0, 1.9, 0.7, 3.2, '#ffc676', 0.9);
  });
  point(k, 'kiosque', x + Math.sin(ry) * 1.9, 0, z + Math.cos(ry) * 1.9);
}
/** Trinkbrunnen, wie es sie in Paris gibt: grüner Fuß, vier Säulen, Schuppenkuppel. */
export function fontaine(t: Tas0, x: number, z: number) {
  const c = C.green;
  t.avec({ gloss: 0.35 }, () => {
    t.tour(
      x,
      0,
      z,
      [
        [0, 0],
        [0.52, 0],
        [0.52, 0.12],
        [0.4, 0.2],
        [0.34, 0.72],
        [0.42, 0.8],
        [0.42, 0.88],
        [0, 0.88],
      ],
      c,
      8,
    );
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.785;
      t.tour(
        x + Math.cos(a) * 0.27,
        0.88,
        z + Math.sin(a) * 0.27,
        [
          [0.06, 0],
          [0.075, 0.1],
          [0.05, 0.3],
          [0.085, 0.52],
          [0.05, 0.72],
          [0.06, 0.92],
        ],
        c,
        8,
      );
      t.boule(x + Math.cos(a) * 0.27, 1.72, z + Math.sin(a) * 0.27, 0.055, 0.065, 0.055, c, { n: 8 });
    }
    t.tour(
      x,
      1.78,
      z,
      [
        [0, 0],
        [0.42, 0],
        [0.46, 0.07],
        [0.38, 0.16],
        [0.3, 0.34],
        [0.14, 0.48],
        [0.05, 0.54],
        [0.08, 0.62],
        [0, 0.76],
      ],
      c,
      16,
    );
  });
  t.avec({ gloss: 0.95 }, () =>
    t.tube(
      [
        [x, 1.76, z],
        [x, 0.92, z],
      ],
      0.014,
      '#dfeef2',
      6,
    ),
  );
  t.tour(
    x,
    0.9,
    z,
    [
      [0, 0],
      [0.24, 0],
      [0.27, 0.04],
    ],
    C.eau,
    14,
  );
}
type Tas0 = Chantier['t'];
export { arbre, balcon, cagette, colonne, ferronnerie, mele, volet, plante };
export const V3 = THREE.Vector3;
