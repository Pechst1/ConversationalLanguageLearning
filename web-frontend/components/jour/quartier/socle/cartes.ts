/**
 * Die fünf Karten auf der Leine: Meer, Turm, Kuchen, Berg, Fisch. Einmal beschrieben: B schneidet sie aus, A und C malen sie auf.
 * Maße in Metern: Bildfeld x von -0,18 bis 0,18 und y von -0,268 bis -0,024.
 */
import { C } from './batir';
import type { Coul } from './tas';

type P2 = [number, number];
export type Schere = { plaque(p: P2[], z: number, ep: number, c: Coul): unknown };
const ov = (x: number, y: number, a: number, b: number, n: number): P2[] =>
  Array.from({ length: n }, (_, i) => {
    const w = (i / n) * Math.PI * 2;
    return [x + Math.cos(w) * a, y + Math.sin(w) * b] as P2;
  });
export const CARTES: { fond: Coul; motif: (t: Schere, z: number) => void }[] = [
  {
    fond: '#c6dcec',
    motif: (t, z) => {
      t.plaque(ov(0.09, -0.115, 0.036, 0.036, 16), z, 0.004, C.yellow);
      t.plaque(
        [
          [-0.18, -0.268],
          [0.18, -0.268],
          [0.18, -0.18],
          [0.09, -0.166],
          [0, -0.182],
          [-0.09, -0.166],
          [-0.18, -0.182],
        ],
        z + 0.004,
        0.004,
        C.blue,
      );
      t.plaque(
        [
          [-0.12, -0.17],
          [-0.03, -0.17],
          [-0.05, -0.198],
          [-0.1, -0.198],
        ],
        z + 0.008,
        0.004,
        C.red,
      );
      t.plaque(
        [
          [-0.076, -0.166],
          [-0.076, -0.09],
          [-0.03, -0.16],
        ],
        z + 0.008,
        0.004,
        '#ffffff',
      );
    },
  },
  {
    fond: '#eba894',
    motif: (t, z) => {
      t.plaque(
        [
          [-0.075, -0.268],
          [-0.045, -0.268],
          [-0.026, -0.225],
          [0.026, -0.225],
          [0.045, -0.268],
          [0.075, -0.268],
          [0.03, -0.17],
          [0.008, -0.065],
          [-0.008, -0.065],
          [-0.03, -0.17],
        ],
        z,
        0.004,
        C.navy,
      );
      t.plaque(
        [
          [-0.0425, -0.19],
          [0.0425, -0.19],
          [0.0425, -0.178],
          [-0.0425, -0.178],
        ],
        z + 0.004,
        0.004,
        C.navy,
      );
    },
  },
  {
    fond: C.cream,
    motif: (t, z) => {
      t.plaque(ov(0, -0.225, 0.13, 0.026, 22), z, 0.004, C.steel);
      t.plaque(
        [
          [-0.095, -0.222],
          [0.095, -0.222],
          [0.08, -0.145],
          [-0.08, -0.145],
        ],
        z + 0.004,
        0.004,
        '#a0612e',
      );
      t.plaque(
        [
          [-0.084, -0.16],
          [0.084, -0.16],
          [0.078, -0.135],
          [-0.078, -0.135],
        ],
        z + 0.008,
        0.004,
        C.yellow,
      );
      t.plaque(ov(0, -0.12, 0.02, 0.02, 12), z + 0.008, 0.004, C.red);
    },
  },
  {
    fond: '#a9c6b4',
    motif: (t, z) => {
      t.plaque(
        [
          [-0.18, -0.268],
          [0.06, -0.268],
          [-0.06, -0.09],
        ],
        z,
        0.004,
        '#5b719f',
      );
      t.plaque(
        [
          [-0.06, -0.09],
          [-0.03, -0.134],
          [-0.06, -0.122],
          [-0.09, -0.134],
        ],
        z + 0.004,
        0.004,
        '#ffffff',
      );
      t.plaque(
        [
          [-0.04, -0.268],
          [0.18, -0.268],
          [0.085, -0.135],
        ],
        z + 0.008,
        0.004,
        C.navy,
      );
      t.plaque(
        [
          [0.085, -0.135],
          [0.113, -0.175],
          [0.085, -0.162],
          [0.06, -0.175],
        ],
        z + 0.012,
        0.004,
        '#ffffff',
      );
    },
  },
  {
    fond: '#2f6f78',
    motif: (t, z) => {
      t.plaque(ov(-0.012, -0.165, 0.09, 0.046, 24), z, 0.004, C.yellow);
      t.plaque(
        [
          [0.06, -0.165],
          [0.13, -0.115],
          [0.112, -0.165],
          [0.13, -0.215],
        ],
        z,
        0.004,
        C.yellow,
      );
      t.plaque(ov(-0.062, -0.155, 0.009, 0.009, 10), z + 0.004, 0.004, C.ink);
      for (const x of [-0.13, -0.142]) t.plaque(ov(x, x < -0.135 ? -0.105 : -0.13, 0.01, 0.01, 10), z, 0.004, '#cfe4e2');
    },
  },
];
/** Dieselbe Karte als Bild, mit weißem Rand. */
export const carteBild = (i: number) => (c: CanvasRenderingContext2D, w: number, h: number) => {
  const q = CARTES[i];
  const r = 0.013;
  const X = (x: number) => ((x + 0.18 + r) / (0.36 + 2 * r)) * w;
  const Y = (y: number) => ((-0.024 + r - y) / (0.244 + 2 * r)) * h;
  const feld = (p: P2[], f: Coul) => {
    c.fillStyle = f as string;
    c.beginPath();
    p.forEach(([x, y], k) => (k ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))));
    c.closePath();
    c.fill();
  };
  c.fillStyle = '#fffdf8';
  c.fillRect(0, 0, w, h);
  feld(
    [
      [-0.18, -0.268],
      [0.18, -0.268],
      [0.18, -0.024],
      [-0.18, -0.024],
    ],
    q.fond,
  );
  q.motif({ plaque: (p, _z, _e, f) => feld(p, f) }, 0);
};
