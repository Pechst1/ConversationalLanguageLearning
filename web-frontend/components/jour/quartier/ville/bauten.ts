/** Was in den ersten Studien noch fehlte: steinerne Brücke, Möbelladen, Boutique, Gewächshaus, Mühle, kleine Hügelhäuser. */
import { C, corniche, devanture, fenetre, lampe, mansarde, point, porte, store, cheminee, ferronnerie, cercle } from '../socle/batir';
import type { Chantier } from '../socle/batir';
import { fleurs, jardiniere, plante, pot } from '../socle/choses';
import { piece } from '../socle/dedans';
import { clair, mele, sombre } from '../socle/tas';
import type { Coul, Tas } from '../socle/tas';
import type { Ville } from '../socle/ville';

/** Sessel, das Stück, um das es im Möbelladen geht. */
export function fauteuil(t: Tas, c: Coul = C.yellow, s = 1) {
  t.dans({ s }, () => {
    t.boite(0, 0.16, 0, 0.84, 0.26, 0.76, c, { b: 0.09, s: 0.4 });
    t.boite(0, 0.3, -0.34, 0.86, 0.72, 0.22, c, { b: 0.1, s: 0.4, rx: -0.1 });
    for (const q of [-1, 1]) t.boite(q * 0.43, 0.26, 0.02, 0.18, 0.36, 0.76, sombre(c, 0.05), { b: 0.085 });
    t.boite(0, 0.4, 0.06, 0.64, 0.14, 0.62, clair(c, 0.18), { b: 0.06 });
    for (const x of [-0.33, 0.33])
      for (const z of [-0.28, 0.3])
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
}
/** Ein niedriger Hocker mit Buch und Tasse, damit der Sessel nicht allein steht. */
export const gueridonBas = (t: Tas) =>
  t.dans({ x: -0.86, z: 0.16 }, () => {
    t.tour(
      0,
      0,
      0,
      [
        [0.2, 0],
        [0.2, 0.03],
        [0.03, 0.05],
        [0.03, 0.42],
        [0.25, 0.43],
        [0.25, 0.47],
        [0, 0.47],
      ],
      C.woodDark,
      16,
    );
    t.boite(-0.03, 0.47, 0.02, 0.22, 0.045, 0.3, C.blue, { b: 0.01, ry: 0.4 });
    t.tour(
      0.13,
      0.47,
      -0.08,
      [
        [0.045, 0],
        [0.055, 0.08],
        [0.04, 0.08],
      ],
      C.cream,
      10,
    );
  });
export function lampadaire(k: Chantier, x: number, z: number, c: Coul = C.cream, h = 1.6) {
  const t = k.t;
  t.tour(
    x,
    0,
    z,
    [
      [0.17, 0],
      [0.17, 0.03],
      [0.02, 0.05],
    ],
    C.brass,
    14,
  );
  t.cyl(x, 0, z, 0.018, h, C.brass, 7);
  t.avec({ lueur: 0.9, clarte: 0.5 }, () =>
    t.tour(
      x,
      h - 0.08,
      z,
      [
        [0.24, 0],
        [0.15, 0.3],
      ],
      c,
      16,
    ),
  );
}
export const miroir = (t: Tas, x: number, y: number, z: number, r = 0.3) => {
  t.dans({ x, y, z, rx: Math.PI / 2 }, () => {
    t.tour(
      0,
      0,
      0,
      [
        [r + 0.05, 0],
        [r + 0.05, 0.03],
        [r, 0.04],
      ],
      C.brass,
      24,
    );
    t.avec({ gloss: 0.6, clarte: 0.5 }, () =>
      t.tour(
        0,
        0.01,
        0,
        [
          [r, 0.012],
          [0, 0.012],
        ],
        '#c6d6e2',
        24,
      ),
    );
  });
};
/** «Meubles»: blaue Front, im Fenster der gelbe Sessel. Gibt Stellen für Leute und Blick zurück. */
export function meubles(V: Ville, k: Chantier, w: number, h0: number) {
  const t = k.t;
  const b = devanture(k, {
    w,
    h: h0 - 0.08,
    c: C.blue,
    bande: C.navy,
    enseigne: 'Meubles',
    encre: C.cream,
    liseret: C.yellow,
    baies: [{ w: 2.7 }, { w: 1.1, porte: true }, { w: 2.2 }],
    lampes: 3,
  });
  t.dans({ z: -0.12 }, () =>
    t.avec({ clarte: 0.78 }, () => {
      piece(t, w - 0.2, 4.4, h0 - 0.3, '#f2dcc4', C.wood, { planches: true, bas: '#c9866c', hBas: 0.95 });
      t.dans({ x: b[0].x - 0.15, z: -0.95, ry: 0.35 }, () => {
        t.tour(
          0,
          0,
          0,
          [
            [0, 0],
            [0.95, 0],
            [0.95, 0.14],
            [0, 0.14],
          ],
          C.cream,
          30,
        );
      });
      t.dans({ x: b[2].x, z: -1.1 }, () => {
        t.boite(0, 0.42, 0, 1.15, 0.06, 0.62, C.woodLight, { b: 0.02 });
        for (const s of [-1, 1])
          for (const q of [-1, 1])
            t.tour(
              s * 0.48,
              0,
              q * 0.24,
              [
                [0.02, 0],
                [0.032, 0.42],
              ],
              C.woodDark,
              7,
            );
        pot(t, 0.25, 0.48, 0, 0.11, 0.2, C.red);
        fleurs(t, 0.25, 0.66, 0, 0.16, 0.16, 'lavande', 9);
        t.boite(-0.25, 0.48, 0, 0.4, 0.07, 0.3, C.green, { b: 0.01, ry: 0.3 });
      });
      t.boite(-w * 0.3, 0, -3.9, 1.5, 1.9, 0.5, C.woodDark, { b: 0.03 });
      for (let r = 0; r < 3; r++) {
        t.boite(-w * 0.3, 0.2 + r * 0.58, -3.64, 1.34, 0.44, 0.04, '#3d271a');
        for (let i = 0; i < 6; i++)
          t.boite(
            -w * 0.3 - 0.5 + i * 0.2,
            0.22 + r * 0.58,
            -3.62,
            0.12,
            0.26 + ((i * 3 + r) % 3) * 0.05,
            0.05,
            [C.red, C.yellow, C.steel, C.cream, C.green, C.rose][(i + r) % 6],
            { b: 0.006 },
          );
      }
      for (let i = 0; i < 3; i++) miroir(t, w * 0.05 + i * 0.85, 2.0 + (i % 2) * 0.25, -4.15, 0.24 + (i % 2) * 0.08);
      t.dans({ x: w * 0.27, z: -3.0, ry: -0.5 }, () => fauteuil(t, C.green));
      t.dans({ x: w * 0.02, z: -3.4, ry: 0.2 }, () => fauteuil(t, C.red, 0.95));
    }),
  );
  k.t.dans({ z: -0.12 }, () =>
    k.t.avec({ clarte: 0.6 }, () => {
      lampadaire(k, b[0].x - 0.95, -1.35, '#ffe2a0', 1.7);
      lampadaire(k, w * 0.14, -3.6, C.rose, 1.6);
    }),
  );
  V.part(k, 'fauteuil', { x: b[0].x - 0.15, y: 0.14, z: -1.05, ry: 0.45 }, (q) => q.t.avec({ clarte: 0.8 }, () => fauteuil(q.t, C.yellow, 1.15)), 40);
  V.part(
    k,
    'fauteuil-vendu',
    { x: b[0].x - 0.15, y: 0.14, z: -1.05, ry: 0.45 },
    (q) => q.t.avec({ clarte: 0.8 }, () => fauteuil(q.t, C.steel, 1.05)),
    40,
  );
  V.part(k, 'store-meubles', { y: h0 - 0.92 }, (q) => store(q.t, 0, 0, 0.18, w - 0.1, 1.15, 0.38, C.steel, C.cream), 40);
  lampe(k, b[0].x, 2.5, -0.9, 4.4, '#ffc676', 1.1);
  lampe(k, b[2].x, 2.4, -0.6, 3.8, '#ffc676', 1);
  point(k, 'meubles', b[1].x + 0.1, 0, 0.75);
  point(k, 'meubles-sessel', b[0].x, 0.9, -0.6);
  return b;
}
/** Kleiderladen im Erdgeschoss des rosa Hauses, ab Tag 100. */
export function boutique(V: Ville, k: Chantier, w: number, h0: number) {
  const t = k.t;
  const b = devanture(k, {
    w,
    h: h0 - 0.08,
    c: C.redDark,
    bande: C.cream,
    enseigne: 'Boutique',
    encre: C.redDark,
    liseret: C.yellow,
    baies: [{ w: 2.4 }, { w: 1.1, porte: true }],
    lampes: 2,
  });
  t.dans({ z: -0.12 }, () =>
    t.avec({ clarte: 0.78 }, () => {
      piece(t, w - 0.2, 2.8, h0 - 0.3, '#f6e7cc', C.woodLight, { planches: true });
      const robe = (x: number, c: Coul, c2: Coul) =>
        t.dans({ x, z: -0.75 }, () => {
          t.cyl(0, 0, 0, 0.16, 0.03, C.woodDark, 14);
          t.cyl(0, 0, 0, 0.025, 0.75, C.woodDark, 7);
          t.tour(
            0,
            0.55,
            0,
            [
              [0.34, 0],
              [0.16, 0.5],
              [0.2, 0.78],
              [0.19, 0.95],
              [0.07, 1.02],
            ],
            c,
            14,
          );
          t.tour(
            0,
            1.02,
            0,
            [
              [0.172, 0],
              [0.172, 0.06],
            ],
            c2,
            14,
          );
          t.boule(0, 1.66, 0, 0.1, 0.13, 0.1, C.woodLight, { n: 10 });
        });
      robe(b[0].x - 0.6, C.blue, C.yellow);
      robe(b[0].x + 0.45, C.yellow, C.red);
      t.tube(
        [
          [-w * 0.36, 1.75, -2.2],
          [w * 0.36, 1.75, -2.2],
        ],
        0.02,
        C.brass,
        6,
      );
      for (let i = 0; i < 12; i++)
        t.boite(-w * 0.34 + (w * 0.68 * i) / 11, 0.85, -2.2, 0.07, 0.85, 0.38, [C.red, C.cream, C.green, C.steel, C.rose, C.navy, C.yellow][i % 7], {
          b: 0.02,
        });
    }),
  );
  store(t, 0, h0 - 0.92, 0.18, w - 0.1, 1.0, 0.34, C.redDark, C.cream);
  lampe(k, 0, 2.4, 0.2, 4.2, '#ffc98a', 1);
  point(k, 'boutique', b[1].x, 0, 0.9);
}
/** Steinerne Bogenbrücke quer über den Kanal: von z0 nach z1, `w` breit. Steht in Straßenmaß bei x. */
export function pontPierre(k: Chantier, x: number, z0: number, z1: number, w: number) {
  const t = k.t;
  const l = z1 - z0;
  const zm = (z0 + z1) / 2;
  const H = 1.35;
  const y = (u: number) => H * Math.sin(Math.PI * Math.min(1, Math.max(0, u))) ** 0.8;
  const c = '#ddcfae';
  const n = 18;
  const bord: [number, number][] = [];
  for (let i = 0; i <= n; i++) bord.push([-l / 2 + (l * i) / n, y(i / n) + 0.02]);
  const ar: [number, number][] = [];
  const a0 = l * 0.36;
  for (let i = 0; i <= 14; i++) {
    const a = (Math.PI * i) / 14;
    ar.push([Math.cos(a) * a0, -1.1 + Math.sin(a) * (H + 0.62)]);
  }
  t.dans({ x, z: zm, ry: -Math.PI / 2 }, () => {
    for (const s of [-1, 1])
      t.dans({ z: (s * w) / 2, ry: s > 0 ? 0 : Math.PI }, () => {
        const q = s > 0 ? 1 : -1;
        const pts: [number, number][] = [...bord, [l / 2, -1.15], [a0, -1.15], ...ar, [-a0, -1.15], [-l / 2, -1.15]].map(
          ([a, b]) => [a * q, b] as [number, number],
        );
        t.avec({ motif: 5 }, () => t.plaque(pts, 0, 0.3, c));
        for (let i = 0; i < 15; i++) {
          const a = (Math.PI * (i + 0.5)) / 15;
          const b1 = H + 0.62;
          const nn = Math.atan2(Math.sin(a) * a0, Math.cos(a) * b1);
          const br = (Math.PI / 15) * Math.hypot(Math.sin(a) * a0, Math.cos(a) * b1);
          t.dans(
            {
              x: (Math.cos(a) * a0 + Math.cos(nn) * 0.17) * q,
              y: -1.1 + Math.sin(a) * b1 + Math.sin(nn) * 0.17,
              z: 0.02,
              rz: q * (nn - Math.PI / 2),
            },
            () => t.boite(0, -0.17, 0, br * 0.95, 0.34, 0.12, i === 7 ? '#efe3c6' : i % 2 ? '#e7d9b8' : '#d3c29c', { b: 0.025 }),
          );
        }
      });
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * i) / 14;
      const b = (Math.PI * (i + 1)) / 14;
      const P = (q: number, z: number) => [Math.cos(q) * a0, -1.1 + Math.sin(q) * (H + 0.62), z];
      t.pan(P(a, -w / 2), P(a, w / 2), P(b, w / 2), P(b, -w / 2), sombre(c, 0.18));
    }
    t.avec({ motif: 0 }, () => {
      for (let i = 0; i < n; i++) {
        const [a, ya] = bord[i];
        const [b, yb] = bord[i + 1];
        t.pan([a, ya, w / 2 - 0.25], [b, yb, w / 2 - 0.25], [b, yb, -w / 2 + 0.25], [a, ya, -w / 2 + 0.25], i % 2 ? '#e2d6b8' : '#d9ccab', 0.8);
        for (const s of [-1, 1])
          t.dans({ x: (a + b) / 2, y: (ya + yb) / 2, z: s * (w / 2 - 0.12), rz: Math.atan2(yb - ya, b - a) }, () => {
            t.boite(0, 0, 0, Math.hypot(b - a, yb - ya) + 0.02, 0.62, 0.24, c, { b: 0.02 });
            t.boite(0, 0.6, 0, Math.hypot(b - a, yb - ya) + 0.03, 0.1, 0.34, '#efe3c6', { b: 0.025 });
          });
      }
    });
    for (const e of [-1, 1])
      for (const s of [-1, 1]) {
        t.boite(e * (l / 2 + 0.1), 0, s * (w / 2 - 0.12), 0.5, 0.95, 0.46, '#e7d9b8', { b: 0.04 });
        t.boite(e * (l / 2 + 0.1), 0.93, s * (w / 2 - 0.12), 0.6, 0.12, 0.56, '#efe3c6', { b: 0.03 });
        if (s * e > 0) plante(t, e * (l / 2 + 0.1), 1.05, s * (w / 2 - 0.12), 'boule', 0.7, C.stone);
      }
  });
  void cercle;
}
/** Gewächshaus mit Spitzdach: weißes Eisen, drinnen grün. */
export function serre(k: Chantier, w: number, d: number) {
  const { t, verre } = k;
  const H = 2.1;
  const F = 1.35;
  const e = C.cream;
  const b = 0.065;
  t.boite(0, 0, -d / 2, w, 0.45, d, '#d9ccab', { b: 0.03 });
  t.boite(0, 0.02, -d / 2, w - 0.3, 0.45, d - 0.3, '#8a6a4c');
  const eck = [
    [-w / 2, 0],
    [w / 2, 0],
    [w / 2, -d],
    [-w / 2, -d],
  ];
  void eck;
  t.avec({ gloss: 0.3 }, () => {
    const nx = 5;
    for (const z of [0, -d]) {
      for (let i = 0; i <= nx; i++) {
        const x = -w / 2 + (w * i) / nx;
        const top = H + F * (1 - Math.abs(x) / (w / 2));
        t.boite(x, 0.45, z, b, top - 0.45, b, e);
      }
      for (const y of [0.45, 1.3, H]) t.boite(0, y, z, w, b, b, e);
      for (const s of [-1, 1])
        t.tube(
          [
            [(s * w) / 2, H, z],
            [0, H + F, z],
          ],
          b * 0.6,
          e,
          5,
        );
    }
    const nz = 6;
    for (let j = 0; j <= nz; j++) {
      const z = -(d * j) / nz;
      for (const s of [-1, 1]) {
        t.boite((s * w) / 2, 0.45, z, b, H - 0.45, b, e);
        t.tube(
          [
            [(s * w) / 2, H, z],
            [0, H + F, z],
          ],
          b * 0.45,
          e,
          4,
        );
      }
    }
    for (const s of [-1, 1]) for (const y of [1.3, H]) t.boite((s * w) / 2, y, -d / 2, b, b, d, e);
    t.boite(0, H + F - 0.02, -d / 2, 0.14, 0.12, d + 0.2, e, { b: 0.02 });
    for (let j = 0; j < 5; j++)
      t.tour(
        0,
        H + F + 0.08,
        -(d * (j + 0.5)) / 5,
        [
          [0.05, 0],
          [0.02, 0.16],
          [0.045, 0.2],
          [0, 0.28],
        ],
        e,
        7,
      );
  });
  const g = '#dbeaea';
  verre.pan([-w / 2, 0.45, 0], [w / 2, 0.45, 0], [w / 2, H, 0], [-w / 2, H, 0], g);
  for (const s of [-1, 1]) {
    const a = [(s * w) / 2, H, 0];
    const c2 = [(s * w) / 2, H, -d];
    if (s > 0) verre.pan(a, c2, [0, H + F, -d], [0, H + F, 0], g);
    else verre.pan(c2, a, [0, H + F, 0], [0, H + F, -d], g);
    verre.pan(
      [(s * w) / 2, 0.45, s > 0 ? 0 : -d],
      [(s * w) / 2, 0.45, s > 0 ? -d : 0],
      [(s * w) / 2, H, s > 0 ? -d : 0],
      [(s * w) / 2, H, s > 0 ? 0 : -d],
      g,
    );
  }
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++) {
      const x = -w * 0.32 + i * w * 0.32;
      const z = -d * 0.16 - j * d * 0.23;
      plante(
        t,
        x,
        0.47,
        z,
        (['citron', 'fougere', 'laurier', 'boule'] as const)[(i + j) % 4],
        0.85 + ((i * 2 + j) % 3) * 0.2,
        [C.terre, C.steel, C.red][(i + j) % 3],
      );
    }
  lampe(k, 0, 1.9, -d / 2, 5, '#ffe0a0', 0.9);
  point(k, 'serre', 0, 0, 1.2);
}
/** Mühle auf dem Hügel; die Flügel sind ein eigenes Teil. */
export function moulin(V: Ville, k: Chantier) {
  const t = k.t;
  const m = '#efe1c2';
  t.tour(
    0,
    0,
    0,
    [
      [0, 0],
      [2.0, 0],
      [2.0, 0.5],
      [1.85, 0.55],
      [1.42, 4.6],
      [0, 4.6],
    ],
    m,
    22,
  );
  t.tour(
    0,
    4.55,
    0,
    [
      [1.62, 0],
      [1.62, 0.16],
      [1.4, 0.3],
      [1.1, 1.2],
      [0.45, 1.95],
      [0, 2.1],
    ],
    C.redDark,
    20,
  );
  t.boule(0, 6.75, 0, 0.12, 0.16, 0.12, C.brass, { n: 10 });
  t.dans({ z: 1.93, y: 0.02, rx: -0.1 }, () => {
    t.boite(0, 0, 0, 1.15, 2.1, 0.14, C.woodDark, { b: 0.04 });
    t.boite(0, 0.1, 0.06, 0.95, 1.85, 0.08, C.green, { b: 0.03 });
  });
  for (const [a, y] of [
    [0.0, 3.2],
    [1.2, 2.4],
    [-1.2, 2.4],
    [2.4, 3.1],
    [-2.4, 3.1],
  ] as const) {
    const r = 1.95 - y * 0.105;
    t.dans({ x: Math.sin(a) * r, y, z: Math.cos(a) * r, ry: a }, () => {
      t.boite(0, 0, 0, 0.62, 0.8, 0.1, C.cream, { b: 0.02 });
      t.avec({ gloss: 0.85, lueur: 0.9 }, () => t.boite(0, 0.07, 0.04, 0.46, 0.64, 0.05, '#8ba2ba'));
      t.boite(0, 0, 0.05, 0.05, 0.78, 0.06, C.cream);
    });
  }
  V.part(
    k,
    'ailes',
    { y: 5.05, z: 1.62 },
    (q) => {
      const g = q.t;
      g.dans({ rx: Math.PI / 2 }, () => g.cyl(0, -0.3, 0, 0.14, 0.5, C.woodDark, 10));
      for (let i = 0; i < 4; i++)
        g.dans({ rz: (i * Math.PI) / 2 }, () => {
          g.boite(0, 0.1, 0.2, 0.1, 3.5, 0.09, C.woodDark, { b: 0.02 });
          for (let j = 0; j < 7; j++) g.boite(0.32, 0.7 + j * 0.44, 0.2, 0.62, 0.045, 0.04, C.wood);
          g.boite(0.62, 0.68, 0.2, 0.05, 2.72, 0.04, C.wood);
          g.boite(0.33, 0.74, 0.17, 0.56, 2.6, 0.02, C.cream);
        });
    },
    365,
  );
  lampe(k, 0, 1.6, 2.8, 5, '#ffc676', 0.9);
  point(k, 'moulin', 0, 0, 3);
}
/** Kleines Haus für den Hügel: zwei Stockwerke, Ziegeldach. */
export function maisonnette(
  k: Chantier,
  w: number,
  d: number,
  mur: Coul,
  volets: Coul,
  o: { h?: number; fleurs?: 'geranium' | 'lavande' | 'rose'; toit?: Coul } = {},
) {
  const t = k.t;
  const H = o.h ?? 4.6;
  const en = clair(mur, 0.45);
  const fs = [
    { x: -w * 0.27, y: 0.95, w: 0.95, h: 1.35 },
    { x: -w * 0.27, y: H * 0.6, w: 0.9, h: 1.2 },
    { x: w * 0.25, y: H * 0.6, w: 0.9, h: 1.2 },
  ];
  const dr = { x: w * 0.25, y: 0, w: 1.1, h: 2.3, arc: 0.2 };
  t.mur(w, H, [...fs, dr], mur, { ep: 0.2, ebr: en, bas: sombre(mur, 0.1), hBas: 0.5 });
  fs.forEach((f, i) => {
    fenetre(k, { ...f, cadre: C.cream, entour: en, volets, lueur: i === 1 ? 0 : 0.95 });
    if (i) jardiniere(t, f.x, f.y + 0.02, 0.17, 0.85, o.fleurs ?? 'geranium', C.greenDark);
  });
  porte(k, dr.x, dr.w, dr.h, volets, { arc: 0.2 });
  for (const s of [-1, 1])
    t.dans({ x: (s * w) / 2, z: -d / 2, ry: (s * Math.PI) / 2 }, () => {
      const f = { x: 0, y: H * 0.58, w: 0.8, h: 1.1 };
      t.mur(d, H, [f], sombre(mur, 0.05), { ep: 0.18 });
      fenetre(k, { ...f, cadre: C.cream, lueur: s > 0 ? 0.9 : 0, volets });
      t.plaque(
        [
          [-d / 2, H],
          [d / 2, H],
          [0, H + 1.5],
        ],
        0,
        0.16,
        sombre(mur, 0.05),
        { dos: true },
      );
    });
  t.dans({ z: -d, ry: Math.PI }, () => t.mur(w, H, [], sombre(mur, 0.05)));
  const tc = o.toit ?? '#c9735a';
  for (const s of [-1, 1]) {
    const a = s > 0 ? 0.28 : -d - 0.28;
    const P = (x: number, q: number): number[] => [x, H - 0.12 + 1.66 * q, a + (-d / 2 - a) * q];
    const n = Math.round(w / 0.36);
    for (let i = 0; i < n; i++) {
      const x0 = -w / 2 - 0.25 + ((w + 0.5) * i) / n;
      const x1 = x0 + (w + 0.5) / n;
      if (s > 0) t.pan(P(x0, 0), P(x1, 0), P(x1, 1), P(x0, 1), i % 2 ? tc : mele(tc, '#e8a884', 0.28));
      else t.pan(P(x1, 0), P(x0, 0), P(x0, 1), P(x1, 1), i % 2 ? tc : mele(tc, '#e8a884', 0.28));
    }
    t.boite(0, H - 0.2, a, w + 0.5, 0.1, 0.1, C.cream, { b: 0.02 });
  }
  t.tube(
    [
      [-w / 2 - 0.25, H + 1.56, -d / 2],
      [w / 2 + 0.25, H + 1.56, -d / 2],
    ],
    0.09,
    sombre(tc, 0.12),
    7,
  );
  cheminee(t, -w * 0.28, H + 0.8, -d * 0.62, 0.55, 0.5, 1.3, 2, C.brique);
}
void corniche;
void mansarde;
void ferronnerie;
