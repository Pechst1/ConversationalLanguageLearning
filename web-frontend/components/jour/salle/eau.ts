/**
 * Le jour · the canal Napoléon swims up, painted on a canvas: quays, houses, trees, footbridges and locks, in the
 * flat shapes and the colours of the stage (decors/kit.tsx). Lengths are metres; `z` is how far away something is.
 * Every house and tree follows from its number, so nothing is kept and the way is the same for everybody.
 */
import { C } from '../decors/kit';

type Rgb = [number, number, number];
/** The light of one stretch of the way. */
export type Lumiere = { ciel: string; bas: string; eau: string; reflet: string; quai: string; mur: string; murs: string[]; toit: string; vitre: string; feuille: string; ombre: string; astre: string; haut: number; nuit: number };

const LUMIERES: Lumiere[] = [
  // the morning, on the harbour
  { ciel: '#bcd8e6', bas: '#f4e9cf', eau: '#4f97a8', reflet: '#8cc4cc', quai: '#e2d2ac', mur: '#b9a67c', murs: ['#f0dfb8', '#e8cfa0', '#f3e6cb', '#e6bfa2'], toit: '#7f8fae', vitre: '#8fa8bf', feuille: '#5f9a63', ombre: '#437a50', astre: '#fff1b8', haut: 0.5, nuit: 0 },
  // the golden hour
  { ciel: '#f2a65a', bas: '#fbd987', eau: '#3f7f8f', reflet: '#f3c36b', quai: '#e7c48c', mur: '#a9814f', murs: ['#f5cf8f', '#eeb277', '#f7dba6', '#e59a78'], toit: '#6b6b92', vitre: '#c97b4a', feuille: '#b98a2f', ombre: '#8d6526', astre: '#fff3c4', haut: 0.2, nuit: 0.25 },
  // the night, with its windows lit
  { ciel: '#141f4d', bas: '#3a4a8c', eau: '#1b2f63', reflet: '#4a66a8', quai: '#5a6290', mur: '#323c6c', murs: ['#2f3d78', '#283569', '#37468a', '#30386f'], toit: '#16204a', vitre: '#1a2657', feuille: '#24565a', ombre: '#1a4149', astre: '#f8f3e8', haut: 0.72, nuit: 1 },
  // and the first light
  { ciel: '#e79a9a', bas: '#fbe1c4', eau: '#6a8fae', reflet: '#f0b9a8', quai: '#ecd2b8', mur: '#b08a7c', murs: ['#f6dcc3', '#efc3ae', '#f9e7d3', '#e3a99b'], toit: '#7c7d9f', vitre: '#9a94b5', feuille: '#6c9a77', ombre: '#4f7d62', astre: '#fff7df', haut: 0.26, nuit: 0.12 },
];
/** So many metres of the way have one light. */
export const ETAPE = 300;

const rgb = (hex: string): Rgb => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
export const mix = (a: string, b: string, t: number): string => {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const [x, y] = [rgb(a), rgb(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};
const lisse = (t: number): number => t * t * (3 - 2 * t);

export function lumiere(pos: number): Lumiere {
  const at = pos / ETAPE;
  const i = Math.floor(at) % LUMIERES.length;
  // it changes over the last third of a stretch
  const t = lisse(Math.max(0, (at % 1) - 0.66) / 0.34);
  const [a, b] = [LUMIERES[i], LUMIERES[(i + 1) % LUMIERES.length]];
  if (t === 0) return a;
  const m = (k: 'ciel' | 'bas' | 'eau' | 'reflet' | 'quai' | 'mur' | 'toit' | 'vitre' | 'feuille' | 'ombre' | 'astre') => mix(a[k], b[k], t);
  return {
    ciel: m('ciel'), bas: m('bas'), eau: m('eau'), reflet: m('reflet'), quai: m('quai'), mur: m('mur'), murs: a.murs.map((x, k) => mix(x, b.murs[k], t)), toit: m('toit'), vitre: m('vitre'),
    feuille: m('feuille'), ombre: m('ombre'), astre: m('astre'), haut: a.haut + (b.haut - a.haut) * t, nuit: a.nuit + (b.nuit - a.nuit) * t,
  };
}

/** Always the same number for the same thing. */
export const hasard = (n: number, k = 0): number => { const x = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export const LARGE = 3.6;
/** How far away the duck swims. */
export const ICI = 6;
const FACADE = 8.8;
const QUAI = 0.8;
const LOIN = 150;
const PRES = 2.6;
const FOCALE = 0.92;

export type Vue = {
  w: number; h: number; hy: number; /** the camera's height */ cam: number; f: number; /** the camera's own place across */ camX: number; bend: number;
  x: (x: number, z: number) => number; y: (y: number, z: number) => number; k: (z: number) => number;
};
/** `hy`: where the horizon is; `duckY`: where the duck's water is, both in pixels. */
export function vue(w: number, h: number, hy: number, duckY: number, camX: number, bend: number): Vue {
  const f = w * FOCALE;
  const cam = ((duckY - hy) * ICI) / f;
  const k = (z: number) => f / z;
  return { w, h, hy, cam, f, camX, bend, k, x: (x, z) => w / 2 + (x - camX) * k(z) + bend * Math.max(0, z - ICI) ** 2 * 0.011, y: (y, z) => hy + (cam - y) * k(z) };
}

type Ctx = CanvasRenderingContext2D;
const poly = (c: Ctx, pts: Array<[number, number]>) => { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i += 1) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
const fill = (c: Ctx, colour: string, pts: Array<[number, number]>) => { c.beginPath(); poly(c, pts); c.fillStyle = colour; c.fill(); };

/** A strip that follows the bend of the canal: from `xa` at height `ya` to `xb` at `yb`. */
const PAS_Z = [PRES, 3.4, 4.6, 6.4, 9, 13, 19, 28, 42, 64, 96, LOIN];
function bande(c: Ctx, v: Vue, colour: string, xa: number, ya: number, xb: number, yb: number) {
  const left = PAS_Z.map((z): [number, number] => [v.x(xa, z), v.y(ya, z)]);
  const right = PAS_Z.map((z): [number, number] => [v.x(xb, z), v.y(yb, z)]).reverse();
  fill(c, colour, [...left, ...right]);
}

function ciel(c: Ctx, v: Vue, l: Lumiere, pos: number) {
  const g = c.createLinearGradient(0, 0, 0, v.hy);
  g.addColorStop(0, l.ciel);
  g.addColorStop(1, l.bas);
  c.fillStyle = g;
  c.fillRect(0, 0, v.w, v.hy + 2);
  const far = v.x(0, 90);
  const sy = v.hy - v.h * 0.05 - l.haut * v.hy * 0.42;
  c.fillStyle = l.astre;
  c.globalAlpha = 0.28; c.beginPath(); c.arc(far * 0.5 + v.w * 0.32, sy, v.w * 0.12, 0, 7); c.fill();
  c.globalAlpha = 1; c.beginPath(); c.arc(far * 0.5 + v.w * 0.32, sy, v.w * 0.072, 0, 7); c.fill();
  if (l.nuit > 0.4) {
    c.globalAlpha = (l.nuit - 0.4) * 1.4;
    for (let i = 0; i < 26; i += 1) { c.beginPath(); c.arc(hasard(i, 3) * v.w, hasard(i, 4) * v.hy * 0.9, 0.8 + hasard(i, 5) * 1.1, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }
  // the roofs far away, and the hill with its church
  c.fillStyle = mix(l.toit, l.bas, 0.58);
  c.beginPath();
  const drift = far * 0.75;
  c.moveTo(-10, v.hy + 2);
  for (let i = 0; i <= 26; i += 1) {
    const x = drift + (i - 13) * 24;
    const top = v.hy - 10 - hasard(i + 40, 6) * 15;
    c.lineTo(x, top); c.lineTo(x + 17, top); c.lineTo(x + 19, top + 6);
  }
  c.lineTo(v.w + 400, v.hy + 2); c.closePath(); c.fill();
  c.fillStyle = mix(l.murs[2], l.bas, 0.45);
  const bx = drift - 46;
  c.beginPath(); c.ellipse(bx, v.hy - 4, 64, 22, 0, Math.PI, 0); c.fill();
  c.fillStyle = mix(l.murs[2], '#ffffff', l.nuit > 0.5 ? 0.12 : 0.5);
  c.fillRect(bx - 17, v.hy - 38, 34, 16);
  for (const [dx, r] of [[0, 9], [-12, 5], [12, 5]]) { c.beginPath(); c.ellipse(bx + dx, v.hy - 37, r, r * 1.75, 0, Math.PI, 0); c.fill(); }
  void pos;
}

/** One house on the quay, seen along its front. */
function maison(c: Ctx, v: Vue, l: Lumiere, side: number, n: number, z1: number, z2: number, near: number) {
  const id = n * 2 + (side > 0 ? 1 : 0);
  const X = side * FACADE;
  const floors = 3 + Math.floor(hasard(id, 1) * 3);
  const top = QUAI + 3.7 + floors * 2.7;
  const deep = Math.min(1, near / LOIN);
  const wall = mix(l.murs[Math.floor(hasard(id, 2) * l.murs.length)], l.bas, deep * 0.62);
  const q = (za: number, zb: number, ya: number, yb: number, off = 0): Array<[number, number]> => [[v.x(X - side * off, za), v.y(ya, za)], [v.x(X - side * off, zb), v.y(ya, zb)], [v.x(X, zb), v.y(yb, zb)], [v.x(X, za), v.y(yb, za)]];
  fill(c, wall, q(z1, z2, QUAI, top));
  // the zinc
  const back = side * 1.7;
  fill(c, mix(l.toit, l.bas, deep * 0.5), [[v.x(X, z1), v.y(top, z1)], [v.x(X, z2), v.y(top, z2)], [v.x(X + back, z2), v.y(top + 2.5, z2)], [v.x(X + back, z1), v.y(top + 2.5, z1)]]);
  if (near > 95) return;
  const cols = 3;
  const len = z2 - z1;
  const lit: Array<Array<[number, number]>> = [];
  const dark: Array<Array<[number, number]>> = [];
  for (let r = 0; r < floors; r += 1) {
    const y = QUAI + 4.4 + r * 2.7;
    for (let i = 0; i < cols; i += 1) {
      const za = z1 + len * ((i + 0.24) / cols);
      const zb = z1 + len * ((i + 0.72) / cols);
      (l.nuit > 0.2 && hasard(id * 31 + r * 7 + i, 8) < l.nuit * 0.6 ? lit : dark).push(q(za, zb, y, y + 1.7));
    }
  }
  for (const [list, colour] of [[dark, mix(l.vitre, l.bas, deep * 0.4)], [lit, C.yellow]] as const) if (list.length) { c.beginPath(); list.forEach((p) => poly(c, p)); c.fillStyle = colour; c.fill(); }
  if (near > 60) return;
  // a ledge under every floor, and the shop on the ground
  c.beginPath();
  for (let r = 0; r <= floors; r += 1) poly(c, q(z1, z2, QUAI + 3.6 + r * 2.7, QUAI + 3.85 + r * 2.7));
  c.fillStyle = mix(wall, C.ink, 0.16);
  c.fill();
  const shop = [C.red, C.green, C.blue, C.brass, C.redDark][Math.floor(hasard(id, 9) * 5)];
  const dusk = mix(shop, '#141f4d', l.nuit * 0.35);
  fill(c, dusk, q(z1 + len * 0.06, z2 - len * 0.06, QUAI, QUAI + 3.1));
  fill(c, l.nuit > 0.3 ? '#ffdf8a' : mix('#f3dfa9', l.bas, 0.2), q(z1 + len * 0.14, z2 - len * 0.38, QUAI + 0.7, QUAI + 2.5));
  fill(c, mix(dusk, C.ink, 0.28), q(z2 - len * 0.3, z2 - len * 0.13, QUAI, QUAI + 2.5));
  // the awning, in stripes
  if (hasard(id, 10) > 0.35) {
    const stripes = 6;
    for (let i = 0; i < stripes; i += 1) {
      const za = z1 + len * (0.08 + (0.84 * i) / stripes);
      const zb = z1 + len * (0.08 + (0.84 * (i + 1)) / stripes);
      fill(c, i % 2 ? mix(C.cream, '#141f4d', l.nuit * 0.35) : dusk, q(za, zb, QUAI + 2.5, QUAI + 3.3, 1.5));
    }
  }
}

function arbre(c: Ctx, v: Vue, l: Lumiere, side: number, z: number, n: number) {
  const k = v.k(z);
  const x = v.x(side * 5.9, z);
  const y = v.y(QUAI, z);
  const deep = Math.min(1, z / LOIN) * 0.5;
  const big = 0.85 + hasard(n, 12) * 0.35;
  c.fillStyle = mix('#7a5a3c', l.bas, deep);
  c.fillRect(x - 0.13 * k, y - 3.4 * k, 0.26 * k, 3.4 * k);
  const crown = (dx: number, dy: number, r: number, colour: string) => { c.fillStyle = mix(colour, l.bas, deep); c.beginPath(); c.arc(x + dx * k * big, y - dy * k, r * k * big, 0, 7); c.fill(); };
  crown(0.5, 4.1, 1.2, l.ombre); crown(-0.55, 4.3, 1.25, l.feuille); crown(0.1, 5.3, 1.25, l.feuille); crown(-0.35, 5.5, 0.55, mix(l.feuille, '#ffffff', 0.16));
}

function lanterne(c: Ctx, v: Vue, l: Lumiere, side: number, z: number) {
  const k = v.k(z);
  const x = v.x(side * 4.25, z);
  const y = v.y(QUAI, z);
  if (l.nuit > 0.3) { c.fillStyle = C.yellow; c.globalAlpha = 0.22 * l.nuit; c.beginPath(); c.arc(x, y - 3.7 * k, 1.7 * k, 0, 7); c.fill(); c.globalAlpha = 1; }
  c.fillStyle = mix(C.greenDark, l.bas, Math.min(1, z / LOIN) * 0.4);
  c.fillRect(x - 0.07 * k, y - 3.3 * k, 0.14 * k, 3.3 * k);
  fill(c, l.nuit > 0.3 ? '#ffe89a' : '#eef1ec', [[x - 0.2 * k, y - 3.3 * k], [x + 0.2 * k, y - 3.3 * k], [x + 0.3 * k, y - 3.95 * k], [x - 0.3 * k, y - 3.95 * k]]);
  fill(c, mix(C.greenDark, l.bas, 0.05), [[x - 0.38 * k, y - 3.93 * k], [x + 0.38 * k, y - 3.93 * k], [x, y - 4.35 * k]]);
}

/** One of the iron footbridges the canal is known for; one swims under it. */
function passerelle(c: Ctx, v: Vue, l: Lumiere, z: number) {
  const k = v.k(z);
  const at = (x: number, y: number): [number, number] => [v.x(x, z), v.y(y, z)];
  const iron = mix(mix(C.green, '#141f4d', l.nuit * 0.45), l.bas, Math.min(1, z / LOIN) * 0.55);
  const arch = (lift: number) => { const [a, b, d, e] = [at(-FACADE + 1.2, 2.2 + lift), at(-3.4, 8.9 + lift), at(3.4, 8.9 + lift), at(FACADE - 1.2, 2.2 + lift)]; c.beginPath(); c.moveTo(...a); c.bezierCurveTo(...b, ...d, ...e); };
  c.strokeStyle = iron; c.lineCap = 'butt';
  c.lineWidth = 0.5 * k; arch(0); c.stroke();
  c.lineWidth = 0.14 * k; arch(1.15); c.stroke();
  c.lineWidth = 0.08 * k;
  c.beginPath();
  for (let i = 1; i < 16; i += 1) {
    const t = i / 16;
    const y = 2.2 * (1 - t) ** 3 + 3 * 8.9 * t * (1 - t) ** 2 + 3 * 8.9 * t * t * (1 - t) + 2.2 * t ** 3;
    const x = (-FACADE + 1.2) * (1 - t) ** 3 - 3 * 3.4 * t * (1 - t) ** 2 + 3 * 3.4 * t * t * (1 - t) + (FACADE - 1.2) * t ** 3;
    c.moveTo(...at(x, y)); c.lineTo(...at(x, y + 1.15));
  }
  c.stroke();
}

export type Ecluse = { z: number; voies: number[]; /** how far each door is open, 0 to 1 */ ouvert: number[]; /** the door that was run into */ fermee: number | null };

/** A lock across the canal: stone, and a green door for every answer. */
export function ecluse(c: Ctx, v: Vue, l: Lumiere, e: Ecluse) {
  const { z } = e;
  if (z < PRES || z > LOIN) return;
  const k = v.k(z);
  const deep = Math.min(1, z / LOIN) * 0.55;
  const dusk = (colour: string) => mix(mix(colour, '#141f4d', l.nuit * 0.3), l.bas, deep);
  const half = e.voies.length === 2 ? 1.6 : 1.1;
  const box = (x: number, y: number, w: number, h: number, colour: string) => { c.fillStyle = colour; c.fillRect(v.x(x, z), v.y(y + h, z), w * k, h * k); };
  e.voies.forEach((x, i) => {
    const open = e.ouvert[i];
    const wide = half * (1 - open * 0.86);
    const wood = dusk(e.fermee === i ? C.redDark : C.green);
    for (const s of [-1, 1]) {
      const from = s < 0 ? x - half : x + half - wide;
      box(from, 0, wide, 2.5, wood);
      if (open < 0.6) {
        c.strokeStyle = dusk(e.fermee === i ? '#7d1b0c' : C.greenDark); c.lineWidth = 0.11 * k; c.beginPath();
        c.moveTo(v.x(from + 0.1, z), v.y(0.35, z)); c.lineTo(v.x(from + wide - 0.1, z), v.y(2.2, z));
        c.moveTo(v.x(from + 0.05, z), v.y(1.25, z)); c.lineTo(v.x(from + wide - 0.05, z), v.y(1.25, z)); c.stroke();
      }
    }
  });
  // the piers, and the plank above
  const piers = [e.voies[0] - half, ...e.voies.map((x) => x + half)];
  piers.forEach((x) => { box(x - 0.2, 0, 0.4, 3.05, dusk('#d9ccb0')); box(x - 0.2, 0, 0.13, 3.05, dusk('#c3b28d')); box(x - 0.28, 2.85, 0.56, 0.26, dusk(C.cream)); });
  box(-LARGE - 0.4, 2.5, LARGE * 2 + 0.8, 0.2, dusk(C.woodDark));
}

/** Everything but what swims: from far away to here. `devant` is painted over the duck: what one has just passed. */
export function decor(c: Ctx, v: Vue, pos: number, l: Lumiere, t: number) {
  ciel(c, v, l, pos);
  bande(c, v, l.eau, -LARGE - 0.1, 0, LARGE + 0.1, 0);
  c.fillStyle = l.eau;
  c.fillRect(0, v.y(0, PRES), v.w, v.h);
  c.globalAlpha = 0.16; bande(c, v, C.navy, -LARGE, 0, -LARGE + 1.1, 0); bande(c, v, C.navy, LARGE - 1.1, 0, LARGE, 0); c.globalAlpha = 1;
  // light on the water, coming closer
  c.fillStyle = l.reflet;
  for (let i = Math.floor(pos / 2.3); i * 2.3 < pos + 80; i += 1) {
    const z = i * 2.3 - pos;
    if (z < PRES) continue;
    const x = (hasard(i, 20) * 2 - 1) * (LARGE - 0.7) + Math.sin(t * 1.4 + i) * 0.14;
    const k = v.k(z);
    const w = (0.35 + hasard(i, 21) * 0.75) * k;
    c.globalAlpha = 0.6; c.beginPath(); c.ellipse(v.x(x, z), v.y(0, z), w, Math.max(0.7, 0.045 * k), 0, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  for (const s of [-1, 1]) {
    bande(c, v, l.mur, s * LARGE, 0, s * LARGE, QUAI);
    bande(c, v, l.quai, s * LARGE, QUAI, s * (FACADE + 2), QUAI);
    bande(c, v, mix(l.quai, '#ffffff', 0.4), s * LARGE, QUAI, s * (LARGE + 0.32), QUAI);
  }
  const LONG = 13;
  const last = Math.floor((pos + LOIN) / LONG);
  for (let n = last; n * LONG + LONG > pos + PRES; n -= 1) {
    const z1 = Math.max(PRES, n * LONG - pos);
    const z2 = Math.min(LOIN, n * LONG + LONG - pos);
    if (z2 <= z1) continue;
    for (const s of [-1, 1]) maison(c, v, l, s, n, z1, z2, z1);
    for (const s of [-1, 1]) {
      const lamp = n * LONG + 9.5 - pos;
      const tree = n * LONG + 3.5 - pos;
      if (lamp > PRES && lamp < 100) lanterne(c, v, l, s, lamp);
      if (tree > PRES + 0.6 && tree < 125) arbre(c, v, l, s, tree, n * 2 + s);
    }
  }
  const EVERY = 92;
  for (let n = Math.floor((pos + LOIN) / EVERY); n >= 1; n -= 1) { const z = n * EVERY + 40 - pos; if (z > PRES && z < LOIN) passerelle(c, v, l, z); }
}

export type Flottant = { x: number; at: number; quoi: 'miette' | 'bouee' | 'croissant'; pris?: boolean };
export function flottant(c: Ctx, v: Vue, f: Flottant, z: number, t: number) {
  const k = v.k(z);
  const x = v.x(f.x, z);
  const y = v.y(0, z) - Math.sin(t * 3 + f.at) * 0.05 * k;
  if (f.quoi === 'bouee') {
    c.fillStyle = 'rgba(20,40,95,0.18)'; c.beginPath(); c.ellipse(x, y + 0.04 * k, 0.62 * k, 0.16 * k, 0, 0, 7); c.fill();
    fill(c, C.red, [[x - 0.45 * k, y], [x + 0.45 * k, y], [x + 0.2 * k, y - 1.15 * k], [x - 0.2 * k, y - 1.15 * k]]);
    fill(c, C.cream, [[x - 0.36 * k, y - 0.4 * k], [x + 0.36 * k, y - 0.4 * k], [x + 0.28 * k, y - 0.75 * k], [x - 0.28 * k, y - 0.75 * k]]);
    c.fillStyle = C.yellow; c.beginPath(); c.arc(x, y - 1.28 * k, 0.17 * k, 0, 7); c.fill();
    return;
  }
  // bread, and once in a while a whole croissant
  c.fillStyle = 'rgba(20,40,95,0.16)'; c.beginPath(); c.ellipse(x, y + 0.05 * k, 0.26 * k, 0.08 * k, 0, 0, 7); c.fill();
  c.fillStyle = '#e0a043'; c.beginPath(); c.ellipse(x, y - 0.22 * k, 0.29 * k, 0.24 * k, 0.3, 0, 7); c.fill();
  c.fillStyle = '#ffe3a3'; c.beginPath(); c.ellipse(x - 0.05 * k, y - 0.27 * k, 0.18 * k, 0.13 * k, 0.3, 0, 7); c.fill();
}

/** Napoléon from behind, with his hat. `lean`: which way he is going, -1 to 1. */
export function canard(c: Ctx, x: number, y: number, k: number, lean: number, t: number, sonne: number) {
  const s = k / 60;
  const bob = Math.sin(t * 5) * 2.4;
  c.save();
  // what he leaves behind on the water
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 3 * s; c.lineCap = 'round';
  for (const [d, a] of [[0, 0.55], [1, 0.32], [2, 0.16]] as const) { c.globalAlpha = a; for (const side of [-1, 1]) { c.beginPath(); c.moveTo(x + side * (34 + d * 11) * s, y + (6 + d * 13) * s); c.quadraticCurveTo(x + side * (50 + d * 16) * s, y + (16 + d * 16) * s, x + side * (58 + d * 21) * s, y + (32 + d * 18) * s); c.stroke(); } }
  c.globalAlpha = 0.2; c.fillStyle = C.navy; c.beginPath(); c.ellipse(x, y + 3 * s, 47 * s, 12 * s, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  c.translate(x, y + bob * s);
  c.scale(s, s);
  c.rotate(lean * 0.16 + (sonne > 0 ? Math.sin(t * 30) * 0.16 * sonne : 0));
  // the body, the wings folded on it, the tail
  c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(-44, -8); c.bezierCurveTo(-46, -44, -24, -56, 0, -56); c.bezierCurveTo(24, -56, 46, -44, 44, -8); c.bezierCurveTo(38, 8, 18, 11, 0, 11); c.bezierCurveTo(-18, 11, -38, 8, -44, -8); c.fill();
  for (const side of [-1, 1]) {
    c.fillStyle = '#d9cdb2'; c.beginPath(); c.moveTo(side * 10, -46); c.bezierCurveTo(side * 36, -50, side * 52, -30, side * 45, -4); c.bezierCurveTo(side * 34, 2, side * 18, -4, side * 10, -18); c.closePath(); c.fill();
    c.strokeStyle = '#bfb08d'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(side * 21, -34); c.quadraticCurveTo(side * 36, -30, side * 42, -14); c.moveTo(side * 19, -23); c.quadraticCurveTo(side * 31, -19, side * 38, -6); c.stroke();
  }
  c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(-15, -6); c.quadraticCurveTo(-9, -32, 0, -36); c.quadraticCurveTo(9, -32, 15, -6); c.quadraticCurveTo(0, 4, -15, -6); c.fill();
  c.strokeStyle = '#d9cdb2'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, -6); c.moveTo(-6, -22); c.lineTo(-7, -5); c.moveTo(6, -22); c.lineTo(7, -5); c.stroke();
  // the neck with its ring, the head turned where he is going
  const hx = lean * 9;
  c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(hx * 0.4, -57, 15, 6.5, 0, 0, 7); c.fill();
  c.fillStyle = C.green; c.beginPath(); c.moveTo(-13 + hx * 0.4, -59); c.quadraticCurveTo(-15 + hx, -76, -16 + hx, -82); c.arc(hx, -82, 17.5, Math.PI, 0); c.quadraticCurveTo(15 + hx, -72, 13 + hx * 0.4, -59); c.closePath(); c.fill();
  if (Math.abs(lean) > 0.1) {
    const d = Math.sign(lean);
    c.fillStyle = C.yellow; c.beginPath(); c.moveTo(hx + d * 13, -86); c.quadraticCurveTo(hx + d * 33, -84, hx + d * 32, -77); c.quadraticCurveTo(hx + d * 24, -74, hx + d * 14, -76); c.closePath(); c.fill();
    c.fillStyle = C.ink; c.beginPath(); c.arc(hx + d * 11, -88, 2.4, 0, 7); c.fill();
  }
  // the hat: he is called Napoléon, after all
  c.translate(hx, -96 - sonne * 16);
  c.rotate(lean * 0.12 + sonne * 0.5);
  c.fillStyle = C.ink; c.beginPath(); c.moveTo(-40, 5); c.bezierCurveTo(-34, -4, -24, -6, -20, -14); c.bezierCurveTo(-12, -27, 12, -27, 20, -14); c.bezierCurveTo(24, -6, 34, -4, 40, 5); c.bezierCurveTo(24, 13, -24, 13, -40, 5); c.fill();
  c.strokeStyle = C.yellow; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-36, 4.6); c.bezierCurveTo(-22, 11, 22, 11, 36, 4.6); c.stroke();
  for (const [r, colour] of [[6.4, C.red], [4.4, '#ffffff'], [2.3, C.blue]] as const) { c.fillStyle = colour; c.beginPath(); c.arc(0, -8, r, 0, 7); c.fill(); }
  c.restore();
}
