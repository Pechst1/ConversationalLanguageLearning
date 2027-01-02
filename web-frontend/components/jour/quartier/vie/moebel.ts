/** The things themselves, drawn like the rest of the quarter: simple solids, clear colours, a light side and a shaded side. */
import * as THREE from 'three';
import { C } from '../socle/batir';
import { chaise, fleurs, jardiniere, plante, pot, tasse } from '../socle/choses';
import { Tas, clair, sombre } from '../socle/tas';
import type { Coul } from '../socle/tas';
import type { Lampe } from '../socle/peinture';
import { fauteuil, gueridonBas } from '../ville/bauten';
export type Bau = { t: Tas; lampen: Lampe[] };
/** Lamp light for meshes that are not baked in with the rest. `p` is the mesh's position in the world. */
export function beleuchten(g: THREE.BufferGeometry, L: Lampe[], M: THREE.Matrix4, boden = -1e9) {
  const P = g.attributes.position;
  const N = g.attributes.normal;
  const q = g.attributes.aCuit as THREE.BufferAttribute;
  const A = q.array as Uint8Array;
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const d = new THREE.Vector3();
  const F = L.map((l) => new THREE.Color(l.c));
  for (let i = 0; i < P.count; i++) {
    p.set(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(M);
    n.set(N.getX(i), N.getY(i), N.getZ(i));
    let r = 0;
    let gg = 0;
    let b = 0;
    L.forEach((l, j) => {
      d.copy(l.p).sub(p);
      const e = d.length();
      if (e > l.r) return;
      const w = Math.max(0, d.dot(n) / (e || 1)) * 0.75 + 0.25;
      const k = (1 - e / l.r) ** 2 * (l.f ?? 1) * w * 0.95;
      r += F[j].r * k;
      gg += F[j].g * k;
      b += F[j].b * k;
    });
    A[i * 4] = Math.min(255, Math.sqrt(Math.min(2, r) / 2) * 255);
    A[i * 4 + 1] = Math.min(255, Math.sqrt(Math.min(2, gg) / 2) * 255);
    A[i * 4 + 2] = Math.min(255, Math.sqrt(Math.min(2, b) / 2) * 255);
    const y = p.y - boden;
    A[i * 4 + 3] = 255 * (y < 0.5 && Math.abs(n.y) < 0.6 ? 0.8 + 0.4 * Math.max(0, y) : 1);
  }
  q.needsUpdate = true;
}
export const netz = (t: Tas, m: THREE.Material, L: Lampe[] = [], M = new THREE.Matrix4(), boden?: number) => {
  const g = t.finir();
  beleuchten(g, L, M, boden);
  const k = new THREE.Mesh(g, m);
  k.frustumCulled = false;
  k.castShadow = false;
  return k;
};
const lampe = (b: Bau, x: number, y: number, z: number, r: number, c = '#ffc878', f = 1) => b.lampen.push({ p: b.t.monde(x, y, z), c, r, f });
/** A soft patch of shadow in the colour of the floor. */
export const fleck = (t: Tas, x: number, z: number, a: number, b: number, c: Coul = '#b79c68') => {
  const n = 22;
  const P: [number, number][] = Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.2832) * a, z + Math.sin((i / n) * 6.2832) * b]);
  for (let i = 0; i < n; i++) {
    const p = P[i];
    const q = P[(i + 1) % n];
    t.pan([x, 0.006, z], [q[0], 0.006, q[1]], [p[0], 0.006, p[1]], [x, 0.006, z], c);
  }
};
export const sonne = (t: Tas, w: number, h: number) => {
  t.boite(0, -h / 2 - 0.05, 0, w + 0.1, h + 0.1, 0.05, C.cream, { b: 0.015 });
  const z = 0.03;
  t.pan([-w / 2, -h / 2, z], [w / 2, -h / 2, z], [w / 2, h / 2, z], [-w / 2, h / 2, z], C.red);
  kreis(t, w * 0.1, h * 0.02, z + 0.004, h * 0.24, C.yellow);
  huegel(t, w, h, z + 0.008, C.navy, 0.34, 0.1);
};
const kreis = (t: Tas, x: number, y: number, z: number, r: number, c: Coul, n = 24, sy = 1) => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832;
    const b = ((i + 1) / n) * 6.2832;
    t.pan([x, y, z], [x + Math.cos(a) * r, y + Math.sin(a) * r * sy, z], [x + Math.cos(b) * r, y + Math.sin(b) * r * sy, z], [x, y, z], c);
  }
};
const huegel = (t: Tas, w: number, h: number, z: number, c: Coul, a: number, v: number) => {
  const n = 14;
  const f = (u: number) => -h / 2 + h * a * (0.55 + 0.45 * Math.sin(u * 3.1 + v * 9));
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const q = (i + 1) / n;
    t.pan([-w / 2 + w * u, -h / 2, z], [-w / 2 + w * q, -h / 2, z], [-w / 2 + w * q, f(q), z], [-w / 2 + w * u, f(u), z], c);
  }
};
export function bild(t: Tas, id: string, w = 0.95, h = 0.74) {
  if (id === 'bild-sonne') {
    sonne(t, w, h);
    return;
  }
  t.boite(0, -h / 2 - 0.05, 0, w + 0.1, h + 0.1, 0.05, id === 'bild-canal' ? C.woodDark : C.cream, { b: 0.015 });
  const z = 0.03;
  const P = (x0: number, y0: number, x1: number, y1: number, c: Coul, e = 0) =>
    t.pan([x0 * w, y0 * h, z + e], [x1 * w, y0 * h, z + e], [x1 * w, y1 * h, z + e], [x0 * w, y1 * h, z + e], c);
  if (id === 'bild-canal') {
    P(-0.5, -0.5, 0.5, 0.5, '#cfe0ea');
    P(-0.5, -0.5, 0.5, -0.12, '#7fa9c4', 0.003);
    for (const [x, b, k, c] of [
      [-0.5, 0.2, 0.36, '#ead9b4'],
      [-0.3, 0.17, 0.24, '#f6b19c'],
      [-0.13, 0.2, 0.42, '#e2cfa6'],
      [0.07, 0.16, 0.28, '#cddad6'],
      [0.23, 0.27, 0.34, '#f0cba6'],
    ] as const) {
      P(x, -0.12, x + b, k - 0.04, c, 0.006);
      P(x, k - 0.04, x + b, k + 0.03, '#8d9ab3', 0.007);
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++) P(x + b * (0.2 + 0.4 * i), -0.03 + j * 0.13, x + b * (0.38 + 0.4 * i), 0.05 + j * 0.13, '#5f7392', 0.009);
    }
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI;
      const b = ((i + 1) / n) * Math.PI;
      t.tube(
        [
          [Math.cos(a) * 0.3 * w, (-0.2 + Math.sin(a) * 0.16) * h, z + 0.012],
          [Math.cos(b) * 0.3 * w, (-0.2 + Math.sin(b) * 0.16) * h, z + 0.012],
        ],
        0.012,
        C.green,
        5,
      );
    }
    return;
  }
  P(-0.5, -0.5, 0.5, 0.5, '#5f8f86');
  P(-0.5, -0.5, 0.5, -0.16, '#f1e2c0', 0.003);
  kreis(t, -0.12 * w, -0.1 * h, z + 0.007, 0.2 * h, C.yellow, 22, 0.8);
  kreis(t, 0.16 * w, -0.16 * h, z + 0.009, 0.18 * h, '#f0b93a', 22, 0.82);
  P(-0.02, 0.06, 0.1, 0.14, C.green, 0.01);
}
export function pflanze(t: Tas, id: string, s = 1) {
  t.dans({ s }, () => {
    if (id === 'pfl-ficus') {
      pot(t, 0, 0, 0, 0.24, 0.4, C.terre);
      t.tube(
        [
          [0, 0.36, 0],
          [0.03, 0.9, 0.02],
          [-0.03, 1.5, 0],
        ],
        0.028,
        C.woodDark,
        6,
        0.014,
      );
      for (let i = 0; i < 17; i++) {
        const a = i * 2.4;
        const y = 0.62 + (i / 17) * 1.15;
        const r = 0.3 - (i / 17) * 0.08;
        t.dans({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, ry: -a, rz: 0.5 }, () =>
          t.boule(0, 0, 0, 0.19, 0.028, 0.11, i % 3 ? '#3f7f6d' : '#5f9a82', { n: 9 }),
        );
      }
    } else if (id === 'pfl-farn') {
      pot(t, 0, 0, 0, 0.2, 0.3, C.cream);
      for (let i = 0; i < 15; i++) {
        const a = i * 2.4;
        const l = 0.34 + (i % 4) * 0.05;
        const P = [0, 0.35, 0.7, 1].map((u) => [Math.cos(a) * l * u, 0.3 + Math.sin(u * 2.2) * 0.36, Math.sin(a) * l * u]);
        t.tube(P, 0.05, i % 3 ? '#6aa37c' : '#8fbf8a', 5, 0.008);
      }
    } else if (id === 'pfl-kaktus') {
      pot(t, 0, 0, 0, 0.13, 0.2, C.steel);
      t.boule(0, 0.42, 0, 0.13, 0.26, 0.13, '#7aa35a', { n: 12 });
      t.boule(0.16, 0.48, 0, 0.06, 0.13, 0.06, '#7aa35a', { n: 9 });
      t.tube(
        [
          [0.08, 0.4, 0],
          [0.16, 0.4, 0],
        ],
        0.04,
        '#7aa35a',
        6,
      );
      t.boule(0, 0.69, 0, 0.05, 0.035, 0.05, C.rose, { n: 8 });
    } else {
      pot(t, 0, 0, 0, 0.16, 0.24, C.yellow);
      fleurs(t, 0, 0.22, 0, 0.3, 0.3, 'lavande', 16);
    }
  });
}
export function sitz(t: Tas, id: string) {
  fleck(t, 0, 0.02, 0.62, 0.52);
  if (id === 'sitz-gross') {
    const c = '#b0583a';
    t.dans({ s: 1.18 }, () => {
      t.boite(0, 0.16, 0, 0.9, 0.26, 0.8, c, { b: 0.09, s: 0.4 });
      t.boite(0, 0.28, -0.36, 0.92, 1.08, 0.22, c, { b: 0.11, s: 0.4, rx: -0.1 });
      for (const q of [-1, 1]) {
        t.boite(q * 0.46, 0.26, 0.02, 0.18, 0.38, 0.8, sombre(c, 0.06), { b: 0.085 });
        t.boite(q * 0.46, 0.72, -0.28, 0.13, 0.5, 0.3, sombre(c, 0.03), { b: 0.06, s: 0.3 });
      }
      t.boite(0, 0.4, 0.06, 0.68, 0.14, 0.64, clair(c, 0.16), { b: 0.06 });
      for (const x of [-0.36, 0.36])
        for (const z of [-0.3, 0.32])
          t.tour(
            x,
            0,
            z,
            [
              [0.022, 0],
              [0.036, 0.17],
            ],
            C.woodDark,
            7,
          );
    });
  } else t.dans({ s: 1.16 }, () => fauteuil(t, id === 'sitz-gruen' ? C.green : C.yellow));
  t.dans({ x: -0.18, s: 1.08 }, () => gueridonBas(t));
}
export function teppich(t: Tas, id: string) {
  if (id === 'tep-rund') {
    const r = (a: number, c: Coul, y: number) =>
      t.tour(
        0,
        0,
        0,
        [
          [a, 0],
          [a, y],
          [0, y],
        ],
        c,
        36,
      );
    r(1.22, C.blue, 0.012);
    r(1.0, C.cream, 0.016);
    r(0.76, C.red, 0.02);
    return;
  }
  const w = 2.7;
  const d = 1.75;
  const c = id === 'tep-terra' ? '#c9744c' : C.cream;
  t.boite(0, 0, 0, w, 0.014, d, c);
  if (id === 'tep-terra') {
    t.boite(0, 0.004, 0, w - 0.22, 0.014, d - 0.22, '#f0d6b0');
    t.boite(0, 0.008, 0, w - 0.34, 0.014, d - 0.34, '#c9744c');
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++)
        t.boite(-0.94 + i * 0.47, 0.012, -0.44 + j * 0.44, 0.2, 0.014, 0.2, (i + j) % 2 ? '#f0d6b0' : '#8c4128', { ry: Math.PI / 4 });
  } else for (let i = 0; i < 9; i++) t.boite(-w / 2 + 0.15 + i * 0.3, 0.005, 0, 0.13, 0.014, d, C.navy);
  for (const s of [-1, 1])
    for (let i = 0; i < 18; i++) t.boite(s * (w / 2 + 0.05), 0, -d / 2 + 0.05 + (i * (d - 0.1)) / 17, 0.09, 0.008, 0.025, C.cream);
}
export function stehlampe(b: Bau, id: string) {
  const t = b.t;
  fleck(t, 0, 0, 0.26, 0.24);
  if (id === 'lam-papier') {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * 6.2832;
      t.tube(
        [
          [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2],
          [0, 1.1, 0],
        ],
        0.016,
        C.woodDark,
        6,
      );
    }
    t.avec({ lueur: 1, clarte: 1 }, () => {
      t.tour(
        0,
        1.02,
        0,
        [
          [0.06, 0],
          [0.22, 0.09],
          [0.31, 0.27],
          [0.31, 0.42],
          [0.22, 0.6],
          [0.06, 0.69],
        ],
        '#f8e6bd',
        20,
      );
    });
    for (let i = 0; i < 5; i++)
      t.tour(
        0,
        1.13 + i * 0.115,
        0,
        [
          [[0.26, 0.315, 0.325, 0.315, 0.255][i], 0],
          [[0.262, 0.318, 0.328, 0.318, 0.257][i], 0.012],
        ],
        '#e2c58c',
        20,
      );
    lampe(b, 0, 1.4, 0.1, 3.6, '#ffc878', 0.9);
    return;
  }
  t.tour(
    0,
    0,
    0,
    [
      [0.2, 0],
      [0.2, 0.03],
      [0.02, 0.05],
    ],
    C.brass,
    16,
  );
  t.cyl(0, 0.04, 0, 0.017, 1.55, C.brass, 8);
  t.avec({ lueur: 0.95, clarte: 0.95 }, () =>
    t.tour(
      0,
      1.5,
      0,
      [
        [0.34, 0],
        [0.2, 0.36],
        [0.19, 0.36],
      ],
      '#f6e3b4',
      20,
    ),
  );
  t.avec({ lueur: 1 }, () =>
    t.tour(
      0,
      1.5,
      0,
      [
        [0, 0.02],
        [0.32, 0.02],
      ],
      '#fff3cf',
      20,
    ),
  );
  lampe(b, 0, 1.45, 0.15, 3.8, '#ffc878', 1);
}
export function haengelampe(b: Bau, id: string | undefined, h: number) {
  const t = b.t;
  const y = h - 0.72;
  t.cyl(0, y + 0.1, 0, 0.008, 0.62, C.ink, 5);
  if (!id) {
    t.avec({ gloss: 0.4 }, () => t.cyl(0, y + 0.04, 0, 0.03, 0.09, C.ink, 8));
    t.avec({ lueur: 1 }, () => t.boule(0, y - 0.03, 0, 0.07, 0.085, 0.07, '#fff0c4', { n: 10 }));
    lampe(b, 0, y - 0.25, 0, 8.5, '#ffcf8f', 0.9);
    return;
  }
  if (id === 'hae-korb') {
    t.avec({ lueur: 0.35 }, () =>
      t.tour(
        0,
        y - 0.16,
        0,
        [
          [0.34, 0],
          [0.37, 0.06],
          [0.28, 0.2],
          [0.1, 0.29],
          [0.04, 0.3],
        ],
        '#c79a5b',
        18,
      ),
    );
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.2832;
      t.tube(
        [
          [Math.cos(a) * 0.37, y - 0.14, Math.sin(a) * 0.37],
          [Math.cos(a) * 0.29, y + 0.05, Math.sin(a) * 0.29],
          [Math.cos(a) * 0.06, y + 0.14, Math.sin(a) * 0.06],
        ],
        0.01,
        '#8a6238',
        5,
      );
    }
  } else
    t.avec({ gloss: 0.4 }, () =>
      t.tour(
        0,
        y - 0.16,
        0,
        [
          [0.36, 0],
          [0.33, 0.1],
          [0.19, 0.24],
          [0.05, 0.31],
          [0, 0.32],
        ],
        C.yellow,
        20,
      ),
    );
  t.avec({ lueur: 1 }, () => t.boule(0, y - 0.13, 0, 0.13, 0.1, 0.13, '#fff3cf', { n: 10 }));
  lampe(b, 0, y - 0.35, 0, 8.5, '#ffbf70', 1);
}
/** Shelf with books; `n` decides how full it is. */
export function regal(t: Tas, n = 1) {
  const w = 1.35;
  const c = C.wood;
  fleck(t, 0, 0.14, 0.8, 0.3);
  t.boite(0, 0, -0.14, w, 1.3, 0.03, sombre(c, 0.2));
  for (const s of [-1, 1]) t.boite(s * (w / 2 - 0.02), 0, 0, 0.05, 1.3, 0.32, c, { b: 0.01 });
  const F: Coul[] = [C.green, C.yellow, C.navy, C.rose, C.red, C.cream, C.steel, C.greenDark, C.brass];
  for (let j = 0; j < 4; j++) {
    const y = 0.06 + j * 0.405;
    t.boite(0, y, 0, w, 0.04, 0.32, c, { b: 0.01 });
    if (j === 3) continue;
    let x = -w / 2 + 0.08;
    let i = j * 5;
    while (x < (j === 1 ? 0.16 : w / 2 - 0.1) * n) {
      const b = 0.045 + ((i * 7) % 4) * 0.012;
      const h = 0.22 + ((i * 5) % 5) * 0.025;
      t.boite(x + b / 2, y + 0.04, 0.02, b - 0.006, h, 0.2, F[(i * 4 + j) % F.length], { b: 0.006 });
      x += b;
      i++;
    }
  }
  t.dans({ x: 0.42, y: 0.5, z: 0.03 }, () => t.boule(0, 0.1, 0, 0.1, 0.1, 0.1, C.steel, { n: 12 }));
}
/** Keepsakes from the episodes. They can never be bought. */
export function andenken(t: Tas, n: number) {
  const l: (() => void)[] = [
    () => {
      t.boite(0, 0, 0.02, 0.24, 0.17, 0.02, C.cream, { rx: -0.18 });
      t.boite(0, 0.05, 0.036, 0.2, 0.08, 0.005, C.steel, { rx: -0.18 });
    },
    () =>
      t.avec({ gloss: 0.5 }, () => {
        t.tour(
          0,
          0,
          0,
          [
            [0.07, 0],
            [0.07, 0.01],
            [0, 0.012],
          ],
          C.yellow,
          14,
        );
        t.boite(0.02, 0.012, 0, 0.03, 0.01, 0.2, C.yellow);
      }),
    () =>
      t.dans({ s: 0.9 }, () => {
        t.boule(0, 0.08, 0, 0.1, 0.08, 0.07, C.cream, { n: 10 });
        t.boule(0.08, 0.16, 0, 0.05, 0.05, 0.045, C.green, { n: 9 });
        t.boite(0.13, 0.145, 0, 0.05, 0.02, 0.03, C.yellow);
      }),
    () => {
      t.boite(0, 0, 0, 0.2, 0.26, 0.03, C.woodDark, { rx: -0.12 });
      t.boite(0, 0.03, 0.02, 0.15, 0.2, 0.01, C.rose, { rx: -0.12 });
    },
    () =>
      t.avec({ gloss: 0.5 }, () =>
        t.tour(
          0,
          0,
          0,
          [
            [0.06, 0],
            [0.085, 0.1],
            [0.05, 0.18],
            [0.06, 0.2],
            [0, 0.2],
          ],
          C.redDark,
          12,
        ),
      ),
    () => {
      t.boite(0, 0, 0, 0.16, 0.22, 0.12, C.red, { b: 0.02 });
      t.boite(0, 0.22, 0, 0.18, 0.03, 0.14, C.redDark, { b: 0.01 });
    },
  ];
  for (let i = 0; i < Math.min(n, l.length); i++) t.dans({ x: -0.55 + i * 0.22 }, l[i]);
}
export function klein(b: Bau, id: string) {
  const t = b.t;
  if (id === 'kl-radio') {
    t.boite(0, 0, 0, 0.42, 0.27, 0.18, C.wood, { b: 0.04 });
    t.boite(-0.07, 0.05, 0.092, 0.22, 0.17, 0.01, '#e8d3a0');
    t.boule(0.14, 0.09, 0.095, 0.03, 0.03, 0.015, C.ink, { n: 8 });
    t.boule(0.14, 0.18, 0.095, 0.03, 0.03, 0.015, C.ink, { n: 8 });
    return;
  }
  t.avec({ gloss: 0.5 }, () =>
    t.tour(
      0,
      0,
      0,
      [
        [0.07, 0],
        [0.11, 0.1],
        [0.09, 0.2],
        [0.05, 0.26],
        [0.065, 0.3],
        [0.05, 0.3],
      ],
      '#3b5f9e',
      16,
    ),
  );
  for (const [x, z, h, c] of [
    [0.02, 0, 0.34, C.yellow],
    [-0.06, 0.03, 0.28, C.red],
    [0.07, -0.03, 0.26, C.cream],
  ] as const) {
    t.tube(
      [
        [0, 0.28, 0],
        [x, 0.28 + h * 0.7, z],
      ],
      0.008,
      C.green,
      5,
    );
    t.boule(x, 0.28 + h * 0.7, z, 0.055, 0.045, 0.055, c, { n: 8 });
  }
}
export function kiste(t: Tas, x: number, y: number, z: number, a: number, s = 1) {
  t.boite(x, y, z, 0.66 * s, 0.46 * s, 0.54 * s, C.kraft, { b: 0.02, ry: a });
  t.dans({ x, y: y + 0.46 * s, z, ry: a }, () => t.boite(0, 0.002, 0, 0.1 * s, 0.006, 0.54 * s, '#e9d9b4'));
}
export { chaise, clair, jardiniere, plante, sombre, tasse };
