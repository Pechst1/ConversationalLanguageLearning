/**
 * Le jour · the roofs Lila skates over, painted on a canvas from the side: the zinc, the chimneys with their pots,
 * dormer windows, and between two rows of houses a street with an awning over it. Everything follows from its
 * number (eau.ts has the light), so nothing is kept. Lengths are pixels of a scene 390 wide.
 */
import { C } from '../decors/kit';
import { hasard, mix } from './eau';
import type { Lumiere } from './eau';

type Ctx = CanvasRenderingContext2D;
/** A row of houses: from and to, and how much higher or lower than the others its roof lies. */
export type Rang = { n: number; de: number; a: number; dy: number };
export type Scene = {
  w: number; h: number; /** pixels to one unit */ u: number;
  /** how far the way has come, and where on it the left edge of the picture is */ cam: number;
  /** the height of the roof line */ sol: number;
  rangs: Rang[]; time: number; pigeons: Pigeon[];
  /** how far the awning gives, 0 to 1 */ store: number;
  /** lines of speed */ vite: number;
};
export type Pigeon = { at: number; parti: number; n: number };

const rect = (c: Ctx, f: string, x: number, y: number, w: number, h: number) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const path = (c: Ctx, f: string, pts: Array<[number, number]>) => { c.fillStyle = f; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };

function ciel(c: Ctx, s: Scene, l: Lumiere) {
  const { w, sol } = s;
  const g = c.createLinearGradient(0, 0, 0, sol);
  g.addColorStop(0, l.ciel); g.addColorStop(1, l.bas);
  c.fillStyle = g; c.fillRect(0, 0, w, s.h);
  const [x, y, r] = [w * 0.74, sol * (0.72 - l.haut * 0.36), w * 0.11];
  c.fillStyle = l.astre;
  c.globalAlpha = 0.26; c.beginPath(); c.arc(x, y, r * 1.6, 0, 7); c.fill();
  c.globalAlpha = 1; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  if (l.nuit > 0.4) {
    c.globalAlpha = (l.nuit - 0.4) * 1.5; c.fillStyle = '#f8f3e8';
    for (let i = 0; i < 30; i += 1) { c.beginPath(); c.arc(hasard(i, 3) * w, hasard(i, 4) * sol * 0.8, 0.8 + hasard(i, 5) * 1.2, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }
}

/** Far away: the tower, the hill with its church, and a line of roofs that hardly moves. */
function loin(c: Ctx, s: Scene, l: Lumiere) {
  const { u, sol, w } = s;
  const base = sol + 6 * u;
  const tour = ((560 - s.cam * 0.05) % (900 * u) + 900 * u) % (900 * u) - 80 * u;
  const pale = mix(l.toit, l.bas, 0.62);
  // the tower
  c.fillStyle = pale;
  const tx = tour; const th = 150 * u;
  path(c, pale, [[tx - 25 * u, base], [tx - 9 * u, base - th * 0.42], [tx - 3 * u, base - th * 0.9], [tx, base - th], [tx + 3 * u, base - th * 0.9], [tx + 9 * u, base - th * 0.42], [tx + 25 * u, base], [tx + 14 * u, base], [tx, base - th * 0.2], [tx - 14 * u, base]]);
  rect(c, pale, tx - 13 * u, base - th * 0.44, 26 * u, 5 * u); rect(c, pale, tx - 18 * u, base - th * 0.24, 36 * u, 5 * u);
  // the church on its hill
  const bx = tour + 430 * u;
  const blanc = mix(l.murs[2], l.bas, 0.42);
  c.fillStyle = pale; c.beginPath(); c.ellipse(bx, base + 4 * u, 130 * u, 46 * u, 0, Math.PI, 0); c.fill();
  rect(c, blanc, bx - 28 * u, base - 62 * u, 56 * u, 26 * u);
  for (const [dx, r] of [[0, 13], [-20, 7], [20, 7]] as const) { c.fillStyle = blanc; c.beginPath(); c.ellipse(bx + dx * u, base - 60 * u, r * u, r * 1.8 * u, 0, Math.PI, 0); c.fill(); }
  // and roofs in front of them
  const far = mix(l.toit, l.bas, 0.42);
  const pas = 46 * u;
  const first = Math.floor((s.cam * 0.18) / pas) - 1;
  for (let i = first; i * pas - s.cam * 0.18 < w + pas; i += 1) {
    const x = i * pas - s.cam * 0.18; const top = base - (16 + hasard(i, 11) * 26) * u;
    path(c, far, [[x, base + 60 * u], [x, top + 9 * u], [x + 5 * u, top], [x + pas - 5 * u, top], [x + pas + 1, top + 9 * u], [x + pas + 1, base + 60 * u]]);
    if (hasard(i, 12) > 0.5) rect(c, far, x + pas * 0.6, top - 9 * u, 7 * u, 10 * u);
  }
  // the next street, with its windows
  const p2 = 92 * u;
  const cam2 = s.cam * 0.42;
  const roof = mix(l.toit, l.bas, 0.2); 
  for (let i = Math.floor(cam2 / p2) - 1; i * p2 - cam2 < w + p2; i += 1) {
    const x = i * p2 - cam2; const top = base + (4 + hasard(i, 21) * 30) * u;
    const wall = mix(l.murs[Math.floor(hasard(i, 22) * l.murs.length)], l.bas, 0.22);
    rect(c, wall, x, top + 20 * u, p2 + 1, s.h);
    path(c, roof, [[x, top + 22 * u], [x + 7 * u, top], [x + p2 - 7 * u, top], [x + p2 + 1, top + 22 * u]]);
    rect(c, mix(l.murs[3], l.bas, 0.2), x + p2 * 0.7, top - 16 * u, 14 * u, 18 * u);
    for (let r = 0; r < 5; r += 1) for (let k = 0; k < 3; k += 1) rect(c, l.nuit > 0.3 && hasard(i * 9 + r, k) > 0.55 ? mix(C.yellow, wall, 0.25) : mix(l.vitre, wall, 0.25), x + (14 + k * 25) * u, top + (34 + r * 36) * u, 12 * u, 21 * u);
  }
}

/** One house of the row: the zinc with its seams, a dormer or two, the front below it, and its chimneys. */
function maison(c: Ctx, s: Scene, l: Lumiere, id: number, x: number, w: number, top: number, bout: boolean) {
  const { u } = s;
  const zinc = mix(l.toit, id % 2 ? '#ffffff' : '#14110d', id % 2 ? 0.13 : 0.06);
  const wall = l.murs[Math.floor(hasard(id, 31) * l.murs.length)];
  const dessous = top + 62 * u;
  // chimneys stand behind whoever comes by
  const many = 1 + Math.floor(hasard(id, 32) * 2);
  for (let i = 0; i < many; i += 1) {
    const cx = x + w * (0.22 + 0.5 * i + hasard(id, 33 + i) * 0.16);
    const [cw, ch] = [(26 + hasard(id, 35 + i) * 22) * u, (24 + hasard(id, 37 + i) * 20) * u];
    const brique = mix('#c9745a', l.bas, l.nuit * 0.55);
    rect(c, mix(brique, l.nuit > 0.5 ? '#14285f' : '#ffffff', 0.1), cx, top - ch, cw, ch + 2);
    rect(c, mix(brique, '#14110d', 0.22), cx - 2 * u, top - ch, cw + 4 * u, 4 * u);
    const pots = Math.max(2, Math.round(cw / (11 * u)));
    for (let k = 0; k < pots; k += 1) { const px = cx + (cw / pots) * (k + 0.5); path(c, mix('#e39a6e', l.ciel, l.nuit * 0.5), [[px - 3.4 * u, top - ch], [px - 2.6 * u, top - ch - 10 * u], [px + 2.6 * u, top - ch - 10 * u], [px + 3.4 * u, top - ch]]); }
  }
  // the zinc
  path(c, zinc, [[x, top], [x + w + 1, top], [x + w + 1, dessous], [x, dessous]]);
  rect(c, mix(zinc, '#ffffff', 0.3), x, top, w + 1, 4 * u);
  c.strokeStyle = mix(zinc, '#14110d', 0.14); c.lineWidth = 1.6 * u; c.beginPath();
  for (let sx = x + 13 * u; sx < x + w - 4; sx += 21 * u) { c.moveTo(sx, top + 6 * u); c.lineTo(sx, dessous); }
  c.stroke();
  // dormers
  const lits = Math.max(1, Math.floor(w / (78 * u)));
  for (let i = 0; i < lits; i += 1) {
    const dx = x + (w / lits) * (i + 0.5) - 14 * u;
    const lit = l.nuit > 0.3 && hasard(id * 7 + i, 41) > 0.4;
    c.fillStyle = mix(zinc, '#ffffff', 0.24); c.beginPath(); c.moveTo(dx - 4 * u, top + 27 * u); c.quadraticCurveTo(dx + 14 * u, top + 9 * u, dx + 32 * u, top + 27 * u); c.closePath(); c.fill();
    rect(c, mix(wall, '#ffffff', 0.3), dx, top + 25 * u, 28 * u, 34 * u);
    rect(c, lit ? C.yellow : l.vitre, dx + 5 * u, top + 30 * u, 18 * u, 26 * u);
    rect(c, mix(wall, '#ffffff', 0.3), dx + 13 * u, top + 30 * u, 2.4 * u, 26 * u);
  }
  // the front
  rect(c, wall, x, dessous, w + 1, s.h - dessous);
  rect(c, mix(wall, '#14110d', 0.16), x, dessous, w + 1, 6 * u);
  const cols = Math.max(2, Math.floor(w / (46 * u)));
  for (let r = 0; r < 6; r += 1) for (let k = 0; k < cols; k += 1) {
    const [wx, wy] = [x + (w / cols) * (k + 0.5) - 9 * u, dessous + (22 + r * 58) * u];
    if (wy > s.h) break;
    rect(c, l.nuit > 0.3 && hasard(id * 13 + r * 3 + k, 42) > 0.5 ? mix(C.yellow, wall, 0.15) : l.vitre, wx, wy, 18 * u, 34 * u);
    rect(c, mix(wall, '#14110d', 0.3), wx - 4 * u, wy + 26 * u, 26 * u, 9 * u);
  }
  if (bout) rect(c, mix(wall, '#14110d', 0.2), x + w - 5 * u, dessous, 6 * u, s.h);
}

export function pigeon(c: Ctx, x: number, y: number, u: number, l: Lumiere, vol: number, time: number, n: number) {
  const corps = mix('#7f8fae', '#14285f', l.nuit * 0.5);
  c.save(); c.translate(x, y); if (n % 2) c.scale(-1, 1);
  c.fillStyle = corps; c.beginPath(); c.ellipse(0, -6 * u, 8 * u, 5 * u, -0.15, 0, 7); c.fill();
  c.beginPath(); c.arc(7 * u, -12 * u + (vol ? 0 : Math.sin(time * 3 + n) * 0.8 * u), 3.8 * u, 0, 7); c.fill();
  path(c, C.yellow, [[10 * u, -13 * u], [14 * u, -11.6 * u], [10 * u, -10.6 * u]]);
  if (vol) { const a = Math.sin(time * 26 + n) * 9 * u; path(c, mix(corps, '#ffffff', 0.35), [[-4 * u, -8 * u], [4 * u, -8 * u], [-3 * u, -8 * u - a - 5 * u]]); } else path(c, mix(corps, '#14110d', 0.2), [[-6 * u, -7 * u], [-15 * u, -4 * u], [-6 * u, -3 * u]]);
  c.restore();
}

/** What hangs over the street between two rows: whoever falls, falls softly. */
function store(c: Ctx, s: Scene, l: Lumiere, x: number, w: number, y: number, plie: number) {
  const { u } = s;
  const dip = plie * 26 * u;
  const n = 7;
  for (let i = 0; i < n; i += 1) {
    const [a, b] = [i / n, (i + 1) / n];
    const at = (k: number) => y + Math.sin(k * Math.PI) * dip;
    path(c, mix(i % 2 ? '#fffaf0' : C.red, l.ciel, l.nuit * 0.35), [[x + w * a, at(a)], [x + w * b + 1, at(b)], [x + w * b + 1, at(b) + 26 * u], [x + w * (a + b) / 2, at((a + b) / 2) + 34 * u], [x + w * a, at(a) + 26 * u]]);
  }
  rect(c, mix(C.redDark, l.ciel, l.nuit * 0.3), x - 3 * u, y - 4 * u, 6 * u, 12 * u); rect(c, mix(C.redDark, l.ciel, l.nuit * 0.3), x + w - 3 * u, y - 4 * u, 6 * u, 12 * u);
}
/** How far below the roof line the awning hangs. */
export const STORE = 92;

export function peindre(c: Ctx, s: Scene, l: Lumiere): void {
  ciel(c, s, l);
  loin(c, s, l);
  const { u, cam, w, sol } = s;
  for (let i = 0; i < s.rangs.length; i += 1) {
    const r = s.rangs[i];
    const next = s.rangs[i + 1];
    if (r.de - cam > w || (next && next.de < cam)) continue;
    // the street
    if (next) {
      const x = r.a - cam;
      const g = c.createLinearGradient(0, sol + 30 * u, 0, s.h);
      g.addColorStop(0, 'rgba(20, 40, 95, 0)'); g.addColorStop(1, 'rgba(20, 40, 95, 0.55)');
      c.fillStyle = g; c.fillRect(x, sol, next.de - r.a, s.h - sol);
      store(c, s, l, x, next.de - r.a, sol + STORE * u, i === s.rangs.length - 2 ? s.store : 0);
    }
    let x = r.de;
    for (let k = 0; x < r.a; k += 1) {
      const id = r.n * 40 + k;
      const wide = Math.min(r.a - x, (130 + hasard(id, 51) * 90) * u);
      const rest = r.a - x - wide;
      const size = rest < 60 * u ? r.a - x : wide;
      if (x + size > cam && x < cam + w) maison(c, s, l, id, x - cam, size, sol + r.dy, x + size >= r.a);
      x += size;
    }
  }
  for (const p of s.pigeons) {
    const vol = p.parti > 0 ? s.time - p.parti : 0;
    const rang = s.rangs.find((r) => p.at >= r.de && p.at <= r.a);
    if (!rang || vol > 1.6) continue;
    pigeon(c, p.at - cam + vol * (60 + p.n * 26) * u, sol + rang.dy - vol * (110 + p.n * 30) * u, u, l, vol, s.time, p.n);
  }
  if (s.vite > 0) {
    c.strokeStyle = `rgba(255, 255, 255, ${0.6 * s.vite})`; c.lineWidth = 3 * u; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 8; i += 1) { const y = sol - (20 + i * 17) * u; const x = w * 0.26 - ((s.time * 900 + i * 71) % (w * 0.4)); c.moveTo(x, y); c.lineTo(x - (34 + (i % 3) * 16) * u, y); }
    c.stroke();
  }
}
