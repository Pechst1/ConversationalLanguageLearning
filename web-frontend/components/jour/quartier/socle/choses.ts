/** What stands, grows, floats and sits in the street. Shapes and colours follow the app's drawings. */
import { C, cercle, ferronnerie, lampe, style } from './batir';
import type { Chantier } from './batir';
import { Tas, clair, mele, sombre } from './tas';
import type { Coul } from './tas';

const g = () => style.gros;

/* ---- Greenery -------------------------------------------------------------------------------------------------- */
export type ArbreO = {
  h?: number;
  r?: number;
  c?: Coul;
  fleurs?: Coul;
  grille?: boolean;
  pots?: boolean;
  touffes?: number;
  lumieres?: boolean;
  k?: Chantier;
  fin?: number;
  /** Crown on its own build site that casts no shadow, and patches of light instead of a dark circle */ krone?: Tas;
  flecken?: Tas;
};
/** City tree with a bushy crown. `h` up to where the crown starts. */
export function arbre(t: Tas, x: number, z: number, o: ArbreO = {}, y = 0) {
  const h = o.h ?? 2.6;
  const r = o.r ?? 1.5;
  const c = o.c ?? C.arbre;
  const tr = 0.09 + r * 0.045;
  t.dans({ x, y, z, ry: t.r() * 6 }, () => {
    if (o.grille) {
      t.tour(
        0,
        0,
        0,
        [
          [0.28, 0],
          [0.75, 0],
          [0.75, 0.035],
          [0.28, 0.035],
        ],
        C.slate,
        20,
      );
      for (let i = 0; i < 16; i++) t.boite(0, 0.03, 0, 0.02, 0.012, 1.42, C.ink, { ry: (i / 16) * Math.PI });
      t.tour(
        0,
        0.01,
        0,
        [
          [0, 0.02],
          [0.27, 0.02],
        ],
        C.woodDark,
        14,
      );
    }
    t.schirm(r * 1.25, -0.1, h + r * 2.4);
    const px = (t.r() - 0.5) * 0.25;
    t.tube(
      [
        [0, 0, 0],
        [px * 0.4, h * 0.45, 0.03],
        [px, h, 0],
        [px * 1.2, h + r * 0.7, 0],
      ],
      tr * 1.25,
      C.woodDark,
      9,
      tr * 0.55,
    );
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + t.r();
      t.tube(
        [
          [px * 0.8, h * 0.86, 0],
          [px + Math.cos(a) * r * 0.45, h + r * 0.42, Math.sin(a) * r * 0.45],
        ],
        tr * 0.5,
        C.woodDark,
        6,
        tr * 0.25,
      );
    }
    const stamm = t;
    t = o.krone ?? t;
    const inKrone = (f: () => void) => {
      if (o.krone) o.krone.enMatrice(stamm.matrice, f);
      else f();
    };
    if (o.flecken)
      o.flecken.enMatrice(stamm.matrice, () => {
        const q = o.flecken as Tas;
        for (let i = 0; i < 26; i++) {
          const a = i * 2.39996;
          const d = Math.sqrt((i + 0.5) / 26) * r * 1.05;
          q.boule(
            px + Math.cos(a) * d,
            h + r * (0.6 + ((i * 0.37) % 1) * 0.7),
            Math.sin(a) * d,
            r * (0.1 + ((i * 0.61) % 1) * 0.08),
            r * 0.1,
            r * (0.1 + ((i * 0.23) % 1) * 0.08),
            c,
            { n: 7 },
          );
        }
      });
    inKrone(() => {
      t.avec({ vent: 0.45 }, () => {
        const B: [number, number, number, number][] = [[0, r * 0.95, 0, 0.8]];
        const n = 6;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + 0.3;
          B.push([Math.cos(a) * r * 0.52, r * (0.55 + 0.3 * t.r()), Math.sin(a) * r * 0.52, 0.52 + t.r() * 0.13]);
        }
        B.push([r * 0.2, r * 1.42, -r * 0.1, 0.5]);
        const fin = o.fin ?? 1;
        for (const [bx, by, bz, br] of B)
          t.boule(px + bx, h + by, bz, br * r, br * r * 0.9, br * r, c, {
            n: Math.round(30 * fin),
            bruit: 0.07,
            f: 5.5,
            cHaut: clair(c, 0.26),
            cBas: mele(c, C.greenDark, 0.42),
          });
        /* Tufts and highlights sit on the real outer skin of the crown, evenly spread */ const haut = (
          n: number,
          i: number,
          bas: number,
        ): [number, number, number] => {
          const v = 1 - ((i + 0.5) / n) * (1 - bas);
          const a = i * 2.39996 + 0.4;
          const q = Math.sqrt(Math.max(0, 1 - v * v));
          const d = [Math.cos(a) * q, v, Math.sin(a) * q];
          const o0 = [0, r * 0.8, 0];
          let T = 0;
          for (const [bx, by, bz, br] of B) {
            const c0 = [bx - o0[0], (by - o0[1]) / 0.9, bz - o0[2]];
            const b0 = c0[0] * d[0] + c0[1] * d[1] + c0[2] * d[2];
            const cc = c0[0] ** 2 + c0[1] ** 2 + c0[2] ** 2 - (br * r) ** 2;
            const D = b0 * b0 - cc;
            if (D > 0) T = Math.max(T, b0 + Math.sqrt(D));
          }
          return [o0[0] + d[0] * T, o0[1] + d[1] * T * 0.9, o0[2] + d[2] * T];
        };
        const nt = o.touffes ?? 46;
        for (let i = 0; i < nt; i++) {
          const [hx, hy, hz] = haut(nt, i, -0.55);
          const s = r * (0.09 + t.r() * 0.085);
          const f = o.fleurs && t.r() < 0.4;
          const ss = f ? s * 0.55 : s * 1.1;
          const j = () => (t.r() - 0.5) * r * 0.12;
          t.boule(
            px + hx + j(),
            h + hy + j(),
            hz + j(),
            ss,
            ss * 0.78,
            ss,
            f ? (o.fleurs as Coul) : mele(c, t.r() < 0.5 ? '#c4d4a0' : C.green, 0.24),
            { n: 7 },
          );
        }
        if (o.lumieres)
          for (let i = 0; i < 40; i++) {
            const [hx, hy, hz] = haut(40, i, -0.5);
            t.avec({ lueur: 1, vent: 0 }, () =>
              t.boule(px + hx * 1.05, h + hy + (hy - r * 0.8) * 0.05, hz * 1.05, 0.062, 0.062, 0.062, C.yellow, { n: 6 }),
            );
          }
      });
    });
  });
}
export type Espece = 'geranium' | 'lavande' | 'citron' | 'herbes' | 'marguerite' | 'rose' | 'lierre';
/** A tuft in a box w × d. */
export function fleurs(t: Tas, x: number, y: number, z: number, w: number, d: number, e: Espece, n = Math.round(w * 9)) {
  t.avec({ vent: 0.22 }, () => {
    for (let i = 0; i < n; i++) {
      const a = x - w / 2 + (w * (i + 0.5)) / n + (t.r() - 0.5) * 0.06;
      const b = z + (t.r() - 0.5) * d;
      const vert = mele(C.green, C.arbre2, t.r() * 0.7);
      if (e === 'geranium' || e === 'rose' || e === 'marguerite') {
        t.boule(a, y + 0.07, b, 0.1, 0.09, 0.1, vert, { n: 7 });
        if (t.r() < 0.85) {
          const h = 0.17 + t.r() * 0.12;
          const c = e === 'geranium' ? (t.r() < 0.72 ? C.red : '#e8623f') : e === 'rose' ? (t.r() < 0.6 ? C.rose : C.cream) : C.cream;
          t.boule(a, y + h, b + 0.03, 0.068, 0.055, 0.068, c, { n: 8, bruit: 0.16, f: 9 });
          if (e === 'marguerite') t.boule(a, y + h + 0.03, b + 0.045, 0.028, 0.024, 0.028, C.yellow, { n: 6 });
        }
        if (t.r() < 0.3) {
          const rund = w < d * 1.35;
          const q = i * 2.4;
          t.boule(
            rund ? x + Math.cos(q) * w * 0.58 : a + 0.04,
            y - 0.05,
            rund ? z + Math.abs(Math.sin(q)) * w * 0.58 : b + d * 0.5,
            0.06,
            0.08,
            0.05,
            vert,
            { n: 6 },
          ); /* in a round pot the leaf hangs over the rim instead of floating beside it */
        }
      } else if (e === 'lavande') {
        for (let j = 0; j < 3; j++) {
          const px = a + (t.r() - 0.5) * 0.09;
          const pz = b + (t.r() - 0.5) * 0.08;
          const h = 0.2 + t.r() * 0.14;
          t.tube(
            [
              [px, y, pz],
              [px + (t.r() - 0.5) * 0.07, y + h, pz + 0.02],
            ],
            0.008,
            C.arbre2,
            4,
          );
          t.boule(px + (t.r() - 0.5) * 0.05, y + h + 0.05, pz + 0.02, 0.026, 0.075, 0.026, t.r() < 0.5 ? '#8f86c9' : '#a79fdb', { n: 6 });
        }
        t.boule(a, y + 0.05, b, 0.085, 0.07, 0.085, mele(C.arbre2, '#cfd8c0', 0.4), { n: 6 });
      } else if (e === 'herbes') {
        t.boule(a, y + 0.07 + t.r() * 0.05, b, 0.085, 0.1, 0.085, mele(vert, C.herbe, t.r()), { n: 7, bruit: 0.2, f: 8 });
      }
    }
  });
}
export const pot = (t: Tas, x: number, y: number, z: number, r: number, h: number, c: Coul = C.terre) =>
  t.tour(
    x,
    y,
    z,
    [
      [r * 0.68, 0],
      [r * 0.95, h * 0.78],
      [r * 1.12, h * 0.8],
      [r * 1.12, h],
      [r * 0.92, h],
      [r * 0.86, h * 0.86],
      [0, h * 0.86],
    ],
    c,
    16,
  );
/** Potted plant: `f` shape. */
export function plante(t: Tas, x: number, y: number, z: number, f: 'boule' | 'citron' | 'laurier' | 'fougere' | 'cactus', s = 1, c: Coul = C.red) {
  pot(t, x, y, z, 0.19 * s, 0.34 * s, c);
  const Y = y + 0.3 * s;
  t.avec({ vent: 0.25 }, () => {
    if (f === 'boule' || f === 'citron') {
      t.tube(
        [
          [x, Y, z],
          [x + 0.02, Y + 0.55 * s, z],
        ],
        0.028 * s,
        C.woodDark,
        6,
      );
      t.boule(x, Y + 0.82 * s, z, 0.36 * s, 0.34 * s, 0.36 * s, f === 'citron' ? '#6f9a6a' : C.arbre, {
        n: 18,
        bruit: 0.1,
        f: 6,
        cHaut: clair(C.arbre2, 0.2),
        cBas: C.green,
      });
      if (f === 'citron')
        for (let i = 0; i < 11; i++) {
          const a = i * 2.4;
          const v = -0.55 + (i / 11) * 1.3;
          const q = Math.sqrt(1 - v * v * 0.8);
          t.boule(
            x + Math.cos(a) * q * 0.35 * s,
            Y + (0.82 + v * 0.31) * s,
            z + Math.sin(a) * q * 0.35 * s,
            0.052 * s,
            0.062 * s,
            0.052 * s,
            C.yellow,
            { n: 8 },
          );
        }
    } else if (f === 'laurier') {
      for (let i = 0; i < 3; i++)
        t.boule(x, Y + (0.22 + i * 0.3) * s, z, (0.27 - i * 0.055) * s, 0.21 * s, (0.27 - i * 0.055) * s, C.green, {
          n: 14,
          bruit: 0.1,
          f: 7,
          cHaut: C.arbre,
          cBas: C.greenDark,
        });
    } else if (f === 'fougere') {
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4;
        const l = (0.3 + t.r() * 0.18) * s;
        const u = 0.35 + t.r() * 0.5;
        const P = [0, 0.35, 0.7, 1].map((q) => [x + Math.cos(a) * l * q, Y + Math.sin(q * 2.2) * u * 0.42 * s, z + Math.sin(a) * l * q]);
        t.tube(P, 0.035 * s, i % 2 ? C.arbre : C.arbre2, 5, 0.008 * s);
      }
    } else {
      t.boule(x, Y + 0.22 * s, z, 0.11 * s, 0.25 * s, 0.11 * s, C.green, { n: 10 });
      t.boule(x + 0.12 * s, Y + 0.25 * s, z, 0.055 * s, 0.1 * s, 0.055 * s, C.green, { n: 8 });
      t.boule(x, Y + 0.48 * s, z, 0.045 * s, 0.035 * s, 0.045 * s, C.rose, { n: 7 });
    }
  });
}
export function jardiniere(t: Tas, x: number, y: number, z: number, w: number, e: Espece, c: Coul = C.greenDark) {
  t.boite(x, y, z, w, 0.17, 0.2, c, { b: 0.02 });
  t.boite(x, y + 0.155, z, w - 0.05, 0.02, 0.15, C.woodDark);
  fleurs(t, x, y + 0.16, z, w - 0.1, 0.12, e);
}
/** Ivy on a wall (x/y): grows from the bottom up to h. */
export function lierre(t: Tas, x: number, y: number, w: number, h: number, n: number, o: { fleurs?: Coul; z?: number } = {}) {
  t.avec({ vent: 0.12 }, () => {
    for (let i = 0; i < n; i++) {
      const v = t.r() ** 0.8;
      const l = w * (0.35 + 0.65 * (1 - v)) * (0.6 + 0.4 * Math.sin(v * 7));
      const s = 0.09 + t.r() * 0.09;
      const c = mele(C.green, t.r() < 0.4 ? C.arbre2 : C.arbre, t.r());
      t.boule(x + (t.r() - 0.5) * l, y + v * h, (o.z ?? 0.03) + s * 0.25, s * 1.15, s, s * 0.55, o.fleurs && t.r() < 0.16 ? o.fleurs : c, { n: 6 });
    }
  });
}

/* ---- Street ------------------------------------------------------------------------------------------------- */
export function lanterne(k: Chantier, x: number, z: number, o: { h?: number; y?: number; r?: number; f?: number } = {}) {
  const t = k.t;
  const h = o.h ?? 3.4;
  const c = C.greenDark;
  const y = o.y ?? 0;
  const q = g();
  t.dans({ x, y, z }, () => {
    t.schirm(0.55, -0.1, h + 1.2);
    t.avec({ gloss: 0.4 }, () => {
      t.tour(
        0,
        0,
        0,
        [
          [0, 0],
          [0.2 * q, 0],
          [0.2 * q, 0.12],
          [0.14 * q, 0.2],
          [0.13 * q, 0.62],
          [0.17 * q, 0.68],
          [0.1 * q, 0.78],
          [0.06 * q, 0.95],
          [0.045 * q, h * 0.62],
          [0.085 * q, h * 0.64],
          [0.045 * q, h * 0.67],
          [0.04 * q, h],
          [0.12 * q, h + 0.03],
          [0.12 * q, h + 0.07],
          [0, h + 0.07],
        ],
        c,
        12,
      );
      t.tube(
        [
          [-0.32 * q, h * 0.8, 0],
          [0.32 * q, h * 0.8, 0],
        ],
        0.018 * q,
        c,
        6,
      );
      for (const s of [-1, 1]) t.boule(s * 0.33 * q, h * 0.8, 0, 0.035, 0.035, 0.035, C.brass, { n: 7 });
      const lh = 0.5 * q;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        t.tube(
          [
            [Math.sin(a) * 0.11 * q, h + 0.07, Math.cos(a) * 0.11 * q],
            [Math.sin(a) * 0.19 * q, h + 0.07 + lh, Math.cos(a) * 0.19 * q],
          ],
          0.012 * q,
          c,
          4,
        );
      }
      t.tour(
        0,
        h + 0.07 + lh,
        0,
        [
          [0.23 * q, 0],
          [0.23 * q, 0.03],
          [0.12 * q, 0.15],
          [0.05 * q, 0.2],
          [0.05 * q, 0.26],
          [0, 0.32],
        ],
        c,
        12,
      );
    });
    t.avec({ lueur: 1, gloss: 0.7 }, () =>
      t.tour(
        0,
        h + 0.08,
        0,
        [
          [0.1 * q, 0],
          [0.175 * q, 0.48 * q],
        ],
        '#eef1ec',
        6,
      ),
    );
  });
  k.lampes.push({ p: t.monde(x, y + h + 0.25, z), c: '#ffc267', r: o.r ?? 6.2, f: o.f ?? 1.05 });
}
export function banc(t: Tas, x: number, z: number, ry = 0, o: { w?: number; c?: Coul; y?: number } = {}) {
  const w = o.w ?? 1.7;
  const c = o.c ?? C.green;
  t.dans({ x, y: o.y ?? 0, z, ry }, () => {
    for (const s of [-1, 1]) {
      t.avec({ gloss: 0.3 }, () => {
        t.tube(
          [
            [s * (w / 2 - 0.2), 0, 0.18],
            [s * (w / 2 - 0.2), 0.4, 0.2],
            [s * (w / 2 - 0.2), 0.42, -0.16],
            [s * (w / 2 - 0.2), 0.86, -0.28],
          ],
          0.026 * g(),
          C.greenDark,
          6,
        );
        t.tube(
          [
            [s * (w / 2 - 0.2), 0, -0.24],
            [s * (w / 2 - 0.2), 0.42, -0.14],
          ],
          0.026 * g(),
          C.greenDark,
          6,
        );
      });
    }
    for (let i = 0; i < 4; i++) t.boite(0, 0.42, 0.18 - i * 0.115, w, 0.035 * g(), 0.09, c, { b: 0.012 });
    for (let i = 0; i < 3; i++) t.boite(0, 0.55 + i * 0.12, -0.2 - i * 0.032, w, 0.085, 0.03 * g(), c, { b: 0.012, rx: -0.26 });
  });
}
export function chaise(t: Tas, x: number, z: number, ry = 0, c: Coul = C.red, y = 0) {
  t.dans({ x, y, z, ry }, () => {
    const e = 0.016 * g();
    const b = '#c98f55';
    for (const [a, d] of [
      [-0.16, 0.16],
      [0.16, 0.16],
    ])
      t.tube(
        [
          [a * 1.12, 0, d * 1.15],
          [a, 0.45, d],
        ],
        e,
        b,
        6,
      );
    t.tube(
      [
        [-0.19, 0, -0.21],
        [-0.165, 0.45, -0.16],
        [-0.17, 0.78, -0.2],
        [-0.1, 0.9, -0.225],
        [0, 0.93, -0.23],
        [0.1, 0.9, -0.225],
        [0.17, 0.78, -0.2],
        [0.165, 0.45, -0.16],
        [0.19, 0, -0.21],
      ],
      e * 1.1,
      b,
      6,
    );
    t.boite(0, 0.44, 0, 0.38, 0.04, 0.37, c, { b: 0.016 });
    for (let i = 0; i < 3; i++) t.boite(0, 0.485, -0.12 + i * 0.12, 0.33, 0.004, 0.045, C.cream);
    t.boite(0, 0.6, -0.185, 0.27, 0.23, 0.025, c, { b: 0.012, rx: -0.1 });
    t.boite(0, 0.67, -0.17, 0.24, 0.045, 0.012, C.cream, { rx: -0.1 });
    t.tube(
      [
        [-0.17, 0.2, 0.17],
        [0.17, 0.2, 0.17],
      ],
      e * 0.7,
      b,
      5,
    );
  });
}
export function tasse(t: Tas, x: number, y: number, z: number, s = 1, c: Coul = C.cream) {
  t.avec({ gloss: 0.6 }, () => {
    t.tour(
      x,
      y,
      z,
      [
        [0, 0],
        [0.05 * s, 0],
        [0.085 * s, 0.012 * s],
        [0.082 * s, 0.018 * s],
        [0.03 * s, 0.012 * s],
      ],
      c,
      14,
    );
    t.tour(
      x,
      y + 0.012 * s,
      z,
      [
        [0.022 * s, 0],
        [0.045 * s, 0.02 * s],
        [0.052 * s, 0.065 * s],
        [0.045 * s, 0.065 * s],
        [0.043 * s, 0.054 * s],
      ],
      c,
      14,
    );
    t.tour(
      x,
      y + 0.064 * s,
      z,
      [
        [0.044 * s, 0],
        [0, 0.001],
      ],
      '#5b3418',
      12,
    );
    cercle(t, x + 0.06 * s, y + 0.045 * s, z, 0.02 * s, 0.006 * s, c, 8);
  });
}
export function gueridon(
  t: Tas,
  x: number,
  z: number,
  o: { y?: number; sur?: ('cafe' | 'croissant' | 'journal' | 'carafe' | 'jus')[]; r?: number } = {},
) {
  const r = (o.r ?? 0.36) * (g() > 1.2 ? 1.12 : 1);
  t.dans({ x, y: o.y ?? 0, z }, () => {
    t.avec({ gloss: 0.4 }, () => {
      t.tour(
        0,
        0,
        0,
        [
          [0, 0.04],
          [0.045, 0.04],
          [0.032 * g(), 0.12],
          [0.028 * g(), 0.66],
          [0.06, 0.7],
        ],
        C.ink,
        10,
      );
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.4;
        t.tube(
          [
            [0, 0.1, 0],
            [Math.cos(a) * 0.15, 0.09, Math.sin(a) * 0.15],
            [Math.cos(a) * 0.25, 0.012, Math.sin(a) * 0.25],
          ],
          0.022 * g(),
          C.ink,
          6,
        );
      }
      t.tour(
        0,
        0.7,
        0,
        [
          [0, 0],
          [r, 0],
          [r + 0.012, 0.018],
          [r, 0.036],
          [0, 0.036],
        ],
        C.cream,
        26,
      );
      t.tour(
        0,
        0.705,
        0,
        [
          [r + 0.006, 0],
          [r + 0.02, 0.013],
          [r + 0.006, 0.026],
        ],
        C.brass,
        26,
      );
    });
    (o.sur ?? []).forEach((s, i) => {
      const a = i * 2.3 + 0.7;
      const px = Math.cos(a) * r * 0.52;
      const pz = Math.sin(a) * r * 0.52;
      const Y = 0.737;
      if (s === 'cafe') tasse(t, px, Y, pz, 1.25);
      if (s === 'croissant') {
        t.tour(
          px,
          Y,
          pz,
          [
            [0, 0],
            [0.1, 0.004],
            [0.115, 0.014],
            [0.05, 0.01],
          ],
          C.cream,
          14,
        );
        croissant(t, px, Y + 0.03, pz, 1);
      }
      if (s === 'journal') {
        t.boite(px, Y, pz, 0.26, 0.012, 0.19, C.paper, { ry: 0.4 });
        t.boite(px, Y + 0.012, pz, 0.2, 0.002, 0.03, C.ink, { ry: 0.4 });
      }
      if (s === 'carafe')
        t.avec({ gloss: 0.9 }, () =>
          t.tour(
            px,
            Y,
            pz,
            [
              [0, 0],
              [0.05, 0],
              [0.055, 0.09],
              [0.022, 0.15],
              [0.03, 0.2],
              [0.02, 0.2],
            ],
            '#cfe0e6',
            12,
          ),
        );
      if (s === 'jus')
        t.avec({ gloss: 0.7 }, () => {
          t.tour(
            px,
            Y,
            pz,
            [
              [0, 0],
              [0.028, 0],
              [0.036, 0.11],
              [0, 0.11],
            ],
            '#e58f2a',
            12,
          );
          t.tube(
            [
              [px, Y + 0.05, pz],
              [px + 0.03, Y + 0.18, pz],
            ],
            0.005,
            C.red,
            5,
          );
        });
    });
  });
}
export const croissant = (t: Tas, x: number, y: number, z: number, s: number) => {
  for (let i = 0; i < 7; i++) {
    const a = -1.25 + (i / 6) * 2.5;
    const q = 0.034 * s * (1 - Math.abs(i - 3) / 5.2);
    t.boule(x + Math.sin(a) * 0.062 * s, y + 0.008, z - Math.cos(a) * 0.062 * s + 0.045 * s, q * 0.95, q, q * 1.1, i % 2 ? '#d99a3d' : '#c98429', {
      n: 7,
    });
  }
};
/** Bicycle, after the app's `Velo` picture. */
export function velo(t: Tas, x: number, y: number, z: number, ry: number, c: Coul, o: { panier?: 'pain' | 'fleurs' | null; rz?: number } = {}) {
  t.dans({ x, y, z, ry, rz: o.rz ?? 0.12 }, () => {
    const e = 0.02 * g();
    const R = 0.34;
    const a = -0.52;
    const b = 0.52;
    t.avec({ gloss: 0.35 }, () => {
      for (const w of [a, b]) {
        cercle(t, w, R, 0, R - 0.02, 0.02 * g(), C.ink, 26);
        cercle(t, w, R, 0, R - 0.055, 0.007 * g(), C.cream, 22);
        for (let i = 0; i < 9; i++) {
          const q = (i / 9) * Math.PI;
          t.tube(
            [
              [w - Math.cos(q) * (R - 0.05), R - Math.sin(q) * (R - 0.05), 0],
              [w + Math.cos(q) * (R - 0.05), R + Math.sin(q) * (R - 0.05), 0],
            ],
            0.003,
            C.stone,
            3,
          );
        }
        t.cyl(w, R - 0.03, 0, 0.035, 0.06, C.slate, 8);
      }
      const P = { r: [a, R, 0], p: [-0.06, 0.3, 0], s: [-0.18, 0.82, 0], d: [0.38, 0.86, 0], f: [b, R, 0] };
      t.tube([P.r, P.p], e, c, 7);
      t.tube([P.p, P.s], e, c, 7);
      t.tube([P.r, P.s], e * 0.8, c, 7);
      t.tube([P.p, P.d], e * 1.15, c, 7);
      t.tube([[-0.13, 0.62, 0], P.d], e, c, 7);
      t.tube([P.d, [0.44, 0.62, 0], P.f], e * 0.95, c, 7);
      t.tube([P.d, [0.36, 1.0, 0]], e * 0.7, C.stone, 6);
      t.tube(
        [
          [0.24, 1.06, -0.24],
          [0.33, 1.05, -0.2],
          [0.38, 1.02, 0],
          [0.33, 1.05, 0.2],
          [0.24, 1.06, 0.24],
        ],
        e * 0.7,
        C.stone,
        6,
      );
      for (const s of [-1, 1])
        t.tube(
          [
            [0.18, 1.06, s * 0.24],
            [0.28, 1.058, s * 0.225],
          ],
          e * 1.05,
          C.woodDark,
          6,
        );
      t.tube([P.s, [-0.2, 0.9, 0]], e * 0.7, C.stone, 6);
      t.boule(-0.21, 0.94, 0, 0.13, 0.045, 0.085, C.woodDark, { n: 12 });
      cercle(t, -0.06, 0.3, 0.03, 0.075, 0.012, C.slate, 12);
      t.tube(
        [
          [-0.06, 0.3, 0.05],
          [0.02, 0.16, 0.05],
        ],
        0.01,
        C.slate,
        5,
      );
      t.boite(0.02, 0.14, 0.09, 0.08, 0.02, 0.07, C.ink, { b: 0.006 });
      for (const w of [a, b])
        t.tube(
          Array.from({ length: 7 }, (_, i) => {
            const q = 0.25 + (i / 6) * 2.3;
            return [w + Math.cos(q) * (R + 0.035) * (w < 0 ? 1 : 1), R + Math.sin(q) * (R + 0.035), 0];
          }),
          0.022,
          c,
          5,
        );
    });
    if (o.panier !== undefined && o.panier !== null) {
      t.boite(0.56, 0.84, 0, 0.27, 0.21, 0.33, C.woodLight, { b: 0.03 });
      for (let i = 0; i < 3; i++) t.boite(0.56, 0.87 + i * 0.065, 0, 0.285, 0.018, 0.345, C.wood);
      if (o.panier === 'pain')
        for (const [q, u] of [
          [-0.06, 0.5],
          [0.05, 0.44],
        ])
          t.tube(
            [
              [0.52, 1.0, q],
              [0.6, 1.0 + u, q + 0.05],
            ],
            0.033,
            '#d99a3d',
            7,
            0.024,
          );
      else fleurs(t, 0.56, 1.02, 0, 0.24, 0.26, 'marguerite', 9);
    }
  });
}
export function borne(t: Tas, x: number, z: number, y = 0) {
  t.avec({ gloss: 0.3 }, () =>
    t.tour(
      x,
      y,
      z,
      [
        [0, 0],
        [0.13, 0],
        [0.13, 0.05],
        [0.085, 0.1],
        [0.08, 0.36],
        [0.16, 0.42],
        [0.17, 0.48],
        [0.1, 0.55],
        [0, 0.56],
      ],
      C.ink,
      12,
    ),
  );
}
export function boiteLettres(k: Chantier, x: number, z: number, ry = 0, y = 0) {
  const t = k.t;
  t.dans({ x, y, z, ry }, () => {
    t.avec({ gloss: 0.35 }, () => {
      t.boite(0, 0, 0, 0.36, 0.55, 0.26, sombre(C.yellow, 0.18), { b: 0.02 });
      t.boite(0, 0.55, 0, 0.5, 0.72, 0.36, C.yellow, { b: 0.05 });
      t.boite(0, 1.06, 0.185, 0.36, 0.05, 0.02, C.ink, { b: 0.008 });
    });
    const r = k.im.enseigne('La Poste', { fond: C.yellow, encre: C.blue, h: 56, w: 150, sans: true });
    k.im.poser(t, r, 0, 0.84, 0.186, 0.38, 0.14);
  });
}
/** Poster column (colonne Morris). `plakate`: three pictures all round. */
export function colonne(
  k: Chantier,
  x: number,
  z: number,
  ry: number,
  bilder: { u0: number; v0: number; u1: number; v1: number; w: number; h: number }[],
  y = 0,
) {
  const t = k.t;
  const c = C.greenDark;
  const R = 0.66;
  t.dans({ x, y, z, ry }, () => {
    t.schirm(1.0, -0.1, 4.6);
    t.avec({ gloss: 0.35 }, () => {
      t.tour(
        0,
        0,
        0,
        [
          [0, 0],
          [R + 0.13, 0],
          [R + 0.13, 0.12],
          [R + 0.05, 0.2],
          [R + 0.05, 0.52],
          [R + 0.1, 0.58],
          [R, 0.64],
        ],
        c,
        28,
      );
      t.tour(
        0,
        0.62,
        0,
        [
          [R, 0],
          [R, 1.95],
        ],
        C.sand,
        28,
      );
      t.tour(
        0,
        2.55,
        0,
        [
          [R, 0],
          [R + 0.1, 0.06],
          [R + 0.1, 0.13],
          [R + 0.05, 0.16],
          [R + 0.05, 0.42],
          [R + 0.26, 0.5],
          [R + 0.28, 0.58],
          [R + 0.16, 0.62],
        ],
        c,
        28,
      );
      t.tour(
        0,
        3.14,
        0,
        [
          [R + 0.16, 0],
          [R + 0.06, 0.22],
          [R - 0.22, 0.44],
          [0.16, 0.56],
          [0.1, 0.66],
          [0.13, 0.74],
          [0.05, 0.86],
          [0, 1.08],
        ],
        c,
        28,
      );
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        t.tube(
          [
            [Math.sin(a) * (R + 0.17), 3.14, Math.cos(a) * (R + 0.17)],
            [Math.sin(a) * (R + 0.07), 3.37, Math.cos(a) * (R + 0.07)],
            [Math.sin(a) * (R - 0.21), 3.59, Math.cos(a) * (R - 0.21)],
            [Math.sin(a) * 0.17, 3.71, Math.cos(a) * 0.17],
          ],
          0.018,
          C.brass,
          4,
        );
        t.boule(Math.sin(a) * (R + 0.27), 3.02, Math.cos(a) * (R + 0.27), 0.05, 0.07, 0.05, C.brass, { n: 6 });
      }
    });
    const n = bilder.length;
    const H = 1.72;
    const l = Math.min((2 * Math.PI) / n - 0.12, (H * (bilder[0]?.w ?? 1)) / (bilder[0]?.h ?? 1) / R);
    bilder.forEach((r, i) => {
      const a = (i / n) * Math.PI * 2;
      k.im.rouler(t, r, 0, 0.62 + 0.98, 0, R + 0.008, H, a - l / 2, a + l / 2, 0.45);
    });
    const s = k.im.enseigne('Spectacles', { fond: c, encre: C.yellow, h: 80 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const w = (0.24 * s.w) / s.h / (R + 0.055);
      k.im.rouler(t, s, 0, 2.835, 0, R + 0.056, 0.22, a - w / 2, a + w / 2, 0.55);
    }
  });
  lampe(k, x, y + 2.7, z + 1.1, 2.6, '#ffb65a', 0.5);
}
/** Washing line from a to b. */
export function linge(t: Tas, a: number[], b: number[], n: number) {
  const P = (u: number) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 0.22, a[2] + (b[2] - a[2]) * u];
  t.tube(
    Array.from({ length: 11 }, (_, i) => P(i / 10)),
    0.008,
    C.slate,
    4,
  );
  const cs = [C.cream, C.steel, C.red, C.cream, C.yellow, C.greenLight, C.rose];
  const ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  for (let i = 0; i < n; i++) {
    const [x, y, z] = P((i + 0.7) / (n + 0.4));
    const c = cs[(i * 3 + n) % cs.length];
    t.dans({ x, y, z, ry }, () =>
      t.avec({ vent: 0.5 }, () => {
        const k = (i * 7) % 4;
        const deux = (p: [number, number][]) => t.plaque(p, 0.008, 0.016, c, { dos: true });
        if (k === 0)
          deux([
            [-0.22, 0],
            [-0.36, -0.13],
            [-0.28, -0.22],
            [-0.2, -0.15],
            [-0.2, -0.56],
            [0.2, -0.56],
            [0.2, -0.15],
            [0.28, -0.22],
            [0.36, -0.13],
            [0.22, 0],
          ]);
        else if (k === 1)
          deux([
            [-0.3, 0],
            [-0.3, -0.62],
            [0.3, -0.62],
            [0.3, 0],
          ]);
        else if (k === 2)
          deux([
            [-0.16, 0],
            [-0.19, -0.6],
            [-0.04, -0.6],
            [0, -0.2],
            [0.04, -0.6],
            [0.19, -0.6],
            [0.16, 0],
          ]);
        else {
          deux([
            [-0.13, 0],
            [-0.13, -0.3],
            [-0.03, -0.3],
            [-0.03, 0],
          ]);
          deux([
            [0.03, 0],
            [0.03, -0.3],
            [0.13, -0.3],
            [0.13, 0],
          ]);
        }
      }),
    );
  }
}
/** String of lights. */
export function guirlande(k: Chantier, a: number[], b: number[], n: number, creux = 0.45, o: { c?: Coul[]; lum?: boolean } = {}) {
  const t = k.t;
  const P = (u: number) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * creux, a[2] + (b[2] - a[2]) * u];
  t.tube(
    Array.from({ length: 15 }, (_, i) => P(i / 14)),
    0.009 * g(),
    C.ink,
    4,
  );
  const cs = o.c ?? ['#fff1c4', C.yellow, '#ffb1a0', '#fff1c4', '#bcd0ff'];
  for (let i = 0; i < n; i++) {
    const [x, y, z] = P((i + 0.5) / n);
    t.cyl(x, y - 0.06, z, 0.018, 0.05, C.ink, 6);
    t.avec({ lueur: 1, gloss: 0.6 }, () =>
      t.boule(x, y - 0.11, z, 0.048 * Math.min(1.5, g()), 0.06 * Math.min(1.5, g()), 0.048 * Math.min(1.5, g()), cs[i % cs.length], { n: 8 }),
    );
  }
  if (o.lum !== false)
    for (const u of [0.25, 0.75]) {
      const [x, y, z] = P(u);
      lampe(k, x, y - 0.3, z, 3.6, '#ffc267', 0.6);
    }
}
export function valise(t: Tas, x: number, y: number, z: number, w: number, h: number, d: number, c: Coul, ry = 0, o: { rz?: number } = {}) {
  t.dans({ x, y, z, ry, rz: o.rz ?? 0 }, () => {
    t.boite(0, 0, 0, w, h, d, c, { b: 0.035 });
    t.boite(0, 0, 0, w + 0.006, h * 0.36, d + 0.006, sombre(c, 0.2), { b: 0.035 });
    for (const s of [-1, 1]) t.boite(s * w * 0.27, -0.004, 0, w * 0.075, h + 0.012, d + 0.022, C.woodDark, { b: 0.008 });
    t.avec({ gloss: 0.9 }, () => t.boite(0, h * 0.5, d / 2 + 0.01, w * 0.13, h * 0.2, 0.022, C.yellow, { b: 0.008 }));
    t.tube(
      [
        [-w * 0.1, h, 0],
        [-w * 0.09, h + 0.06, 0],
        [w * 0.09, h + 0.06, 0],
        [w * 0.1, h, 0],
      ],
      0.014 * g(),
      C.woodDark,
      6,
    );
    for (const a of [-1, 1])
      for (const b of [-1, 1]) t.boite(a * (w / 2 - 0.035), h - 0.075, b * (d / 2 - 0.02), 0.085, 0.085, 0.05, C.brass, { b: 0.012 });
  });
}
export function cagette(t: Tas, x: number, y: number, z: number, ry: number, f: 'orange' | 'pomme' | 'salade' | 'tomate' | 'citron' | 'pain') {
  t.dans({ x, y, z, ry }, () => {
    const c = C.woodLight;
    t.boite(0, 0, 0, 0.56, 0.02, 0.38, c);
    for (const s of [-1, 1]) {
      for (const h of [0.02, 0.11]) t.boite(0, h, s * 0.19, 0.56, 0.07, 0.015, c, { b: 0.004 });
      for (const h of [0.02, 0.11]) t.boite(s * 0.28, h, 0, 0.015, 0.07, 0.38, c, { b: 0.004 });
    }
    const K: Record<string, Coul> = { orange: '#e58f2a', pomme: '#c94a2c', salade: '#9fbf78', tomate: C.red, citron: C.yellow, pain: '#d99a3d' };
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) {
        const r = f === 'salade' ? 0.066 : 0.052;
        if (f === 'pain') {
          if (j === 1)
            t.tube(
              [
                [-0.2 + i * 0.1, 0.12, -0.15],
                [-0.18 + i * 0.1, 0.17, 0.17],
              ],
              0.038,
              K.pain,
              7,
              0.026,
            );
          continue;
        }
        t.boule(-0.21 + i * 0.105, 0.14 + (j % 2) * 0.012, -0.12 + j * 0.12, r, r * 0.95, r, K[f], { n: 9, bruit: f === 'salade' ? 0.25 : 0, f: 6 });
      }
  });
}

/* ---- Canal --------------------------------------------------------------------------------------------------- */
/** Iron footbridge with steps, as on the Canal Saint-Martin; runs in x from −l/2 to l/2. */
export function passerelle(t: Tas, x: number, y: number, z: number, l: number, o: { h?: number; w?: number; ry?: number; c?: Coul } = {}) {
  const h = o.h ?? 2.3;
  const w = o.w ?? 1.7;
  const c = o.c ?? C.green;
  const f = (u: number) => h * Math.sin(Math.min(1, Math.max(0, u)) * Math.PI) ** 0.72;
  t.dans({ x, y, z, ry: o.ry ?? 0 }, () =>
    t.avec({ gloss: 0.25 }, () => {
      const n = 26;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n;
        const px = -l / 2 + l * u;
        const yy = f(u);
        t.boite(px, yy - 0.05, 0, l / n + 0.02, 0.06, w, C.woodLight, { b: 0.012 });
      }
      for (const s of [-1, 1]) {
        const zz = (s * w) / 2;
        const pts = Array.from({ length: n + 1 }, (_, i) => [-l / 2 + (l * i) / n, f(i / n), zz]);
        t.tube(
          pts.map(([a, b, d]) => [a, b - 0.12, d]),
          0.075 * g(),
          c,
          7,
        );
        t.tube(
          pts.map(([a, b, d]) => [a, b + 0.98, d]),
          0.035 * g(),
          c,
          7,
        );
        t.tube(
          pts.map(([a, b, d]) => [a, b + 0.12, d]),
          0.016 * g(),
          c,
          5,
        );
        for (let i = 0; i <= n; i++) {
          const [a, b, d] = pts[i];
          const gr = i % 5 === 0;
          t.boite(a, b - 0.1, d, gr ? 0.05 * g() : 0.02 * g(), 1.08, gr ? 0.05 * g() : 0.02 * g(), c);
          if (gr) t.boule(a, b + 1.04, d, 0.05 * g(), 0.05 * g(), 0.05 * g(), C.brass, { n: 8 });
          else if (i % 5 !== 0 && i < n) cercle(t, a + l / n / 2, b + 0.56, d, 0.085, 0.01 * g(), c, 10);
        }
        const q = 10;
        t.tube(
          Array.from({ length: q + 1 }, (_, i) => {
            const u = i / q;
            return [-l / 2 + 0.2 + (l - 0.4) * u, h * 0.72 * Math.sin(u * Math.PI) ** 0.6 - 0.5, zz];
          }),
          0.055 * g(),
          c,
          6,
        );
        for (let i = 1; i < 10; i++) {
          const u = i / 10;
          t.boite(
            -l / 2 + 0.2 + (l - 0.4) * u,
            h * 0.72 * Math.sin(u * Math.PI) ** 0.6 - 0.5,
            zz,
            0.025,
            f(u) - (h * 0.72 * Math.sin(u * Math.PI) ** 0.6 - 0.5) - 0.1,
            0.025,
            c,
          );
        }
      }
    }),
  );
}
/** Lock gate: two blue leaves with a gold edge; opens by `a` (0 closed, 1 open). Across the canal (z axis), the canal runs in x. */
export function porteEcluse(t: Tas, x: number, y: number, z: number, l: number, h: number, a: number, s: 1 | -1 = 1) {
  for (const q of [-1, 1])
    t.dans({ x, y, z: z + (q * l) / 2, ry: q > 0 ? Math.PI / 2 + (0.28 + a * 1.15) * s : -Math.PI / 2 - (0.28 + a * 1.15) * s }, () => {
      const w = l / 2 / Math.cos(0.28);
      const X = w / 2;
      t.avec({ gloss: 0.25 }, () => {
        t.boite(X, 0, 0, w, h, 0.16, C.blue, { b: 0.025, s: 0.7 });
        for (const f of [-1, 1]) {
          const zz = f * 0.09;
          t.boite(X, 0.08, zz, w - 0.12, 0.07, 0.03, C.yellow, { b: 0.01 });
          t.boite(X, h - 0.16, zz, w - 0.12, 0.07, 0.03, C.yellow, { b: 0.01 });
          for (const e of [0.06, w - 0.06]) t.boite(e, 0.08, zz, 0.07, h - 0.17, 0.03, C.yellow, { b: 0.01 });
          for (let i = 1; i < 4; i++) t.boite((w * i) / 4, 0.16, zz * 0.95, 0.05, h - 0.33, 0.03, C.navy);
        }
        t.boite(X - 0.35, h + 0.02, 0, w + 1.9, 0.16, 0.2, C.cream, { b: 0.03 });
        t.boite(-0.9, h + 0.02, 0, 0.7, 0.165, 0.205, C.ink, { b: 0.03 });
        t.boite(X, h + 0.0, 0.32, w - 0.1, 0.045, 0.42, C.woodLight, { b: 0.012 });
        ferronnerie(t, 0.1, w - 0.05, h + 0.04, 0.5, 0.75, { c: C.blue, motif: 'droit', pas: 0.4 });
      });
    });
}
/** Houseboat. */
export function peniche(
  k: Chantier,
  x: number,
  y: number,
  z: number,
  ry: number,
  c: Coul,
  o: { l?: number; plantes?: boolean; valises?: boolean; nom?: string; lueur?: number; toit?: Coul } = {},
) {
  const t = k.t;
  const l = o.l ?? 7.6;
  const w = 2.1;
  t.dans({ x, y, z, ry }, () => {
    const cont = (e: number): [number, number][] => {
      const p: [number, number][] = [];
      for (let i = 0; i <= 8; i++) {
        const a = -Math.PI / 2 + (Math.PI * i) / 8;
        p.push([l / 2 - 1.05 + Math.cos(a) * (1.05 + e), Math.sin(a) * (w / 2 + e)]);
      }
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI / 2 + (Math.PI * i) / 8;
        p.push([-l / 2 + 0.6 + Math.cos(a) * (0.6 + e), Math.sin(a) * (w / 2 + e)]);
      }
      return p;
    };
    t.avec({ gloss: 0.2 }, () =>
      t.dans({ rx: -Math.PI / 2 }, () => {
        t.plaque(cont(-0.12), 0.14, 0.6, sombre(c, 0.25), {});
        t.plaque(cont(0), 0.6, 0.5, c, { b: 0.03 });
        t.plaque(cont(0.045), 0.52, 0.09, C.cream, { b: 0.02 });
        t.plaque(cont(-0.12), 0.615, 0.04, C.woodLight, {});
      }),
    );
    const ch = 1.0;
    const cl = l * 0.42;
    const cx = -l * 0.12;
    t.dans({ x: cx, y: 0.6 }, () => {
      for (const s of [-1, 1])
        t.dans({ z: (s * 1.4) / 2, ry: s > 0 ? 0 : Math.PI }, () => {
          t.mur(
            cl,
            ch,
            Array.from({ length: 3 }, (_, i) => ({ x: -cl / 2 + (cl * (i + 0.5)) / 3, y: 0.36, w: 0.52, h: 0.4 })),
            C.cream,
            { ep: 0.06 },
          );
          for (let i = 0; i < 3; i++) {
            const X = -cl / 2 + (cl * (i + 0.5)) / 3;
            t.avec({ gloss: 0.8, lueur: o.lueur ?? 0.9 }, () =>
              t.pan([X - 0.26, 0.36, -0.05], [X + 0.26, 0.36, -0.05], [X + 0.26, 0.76, -0.05], [X - 0.26, 0.76, -0.05], '#8ba2ba'),
            );
          }
        });
      for (const s of [-1, 1])
        t.dans({ x: (s * cl) / 2, ry: (s * Math.PI) / 2 }, () => {
          t.mur(1.4, ch, [], C.cream);
        });
      t.boite(0, ch, 0, cl + 0.3, 0.09, 1.7, o.toit ?? C.red, { b: 0.03 });
      if (o.plantes) {
        jardiniere(t, -0.6, ch + 0.09, 0.45, 1.3, 'geranium', C.woodLight);
        jardiniere(t, 0.75, ch + 0.09, 0.45, 1.0, 'lavande', C.woodLight);
        plante(t, 0.2, ch + 0.09, -0.3, 'citron', 0.8, C.steel);
      }
      t.cyl(-cl * 0.32, ch, -0.4, 0.06, 0.55, C.slate, 8);
      t.tour(
        -cl * 0.32,
        ch + 0.55,
        -0.4,
        [
          [0.12, 0],
          [0, 0.1],
        ],
        C.slate,
        8,
      );
    });
    if (o.valises) {
      valise(t, l * 0.24, 0.62, 0.2, 0.7, 0.44, 0.34, C.red, 0.2);
      valise(t, l * 0.24, 1.06, 0.2, 0.56, 0.34, 0.3, C.yellow, -0.1);
      valise(t, l * 0.33, 0.62, -0.35, 0.6, 0.42, 0.3, C.green, 0.9);
    }
    t.tube(
      [
        [l / 2 - 0.6, 0.6, 0],
        [l / 2 - 0.6, 1.15, 0],
      ],
      0.03,
      C.woodDark,
      6,
    );
    if (o.nom) {
      const r = k.im.enseigne(o.nom, { fond: c, encre: C.cream, h: 64 });
      k.im.poser(t, r, l * 0.2, 0.33, w / 2 + 0.02, (0.26 * r.w) / r.h, 0.26);
    }
  });
}

/* ---- Animals ----------------------------------------------------------------------------------------------------- */
/** Napoléon, the duck; `bicorne` = on duty, `fin` = round enough for the foreground. Swims towards +x. */
/** Napoléon's bicorne, in duck sizes. */
export function bicorne(t: Tas, f = 1) {
  t.dans({ x: 0.25, y: 0.622, rz: 0.06 }, () => {
    t.dans({ ry: Math.PI / 2 }, () => {
      t.boule(0, 0.045, 0, 0.2, 0.125, 0.085, C.ink, { n: 14 * f });
      t.boule(0, -0.012, 0, 0.215, 0.03, 0.1, C.ink, { n: 12 * f });
      for (const q of [-1, 1])
        t.dans({ z: q * 0.035, rx: q * 0.12 }, () =>
          t.plaque(
            [
              [-0.27, 0.0],
              [-0.12, -0.035],
              [0, -0.045],
              [0.12, -0.035],
              [0.27, 0.0],
              [0.19, 0.045],
              [0.13, 0.13],
              [0.06, 0.19],
              [0, 0.2],
              [-0.06, 0.19],
              [-0.13, 0.13],
              [-0.19, 0.045],
            ],
            0.03,
            0.06,
            C.ink,
            { b: 0.014, dos: true },
          ),
        );
      t.tube(
        [
          [-0.26, 0.005, 0.07],
          [-0.1, -0.025, 0.075],
          [0, -0.03, 0.078],
          [0.1, -0.025, 0.075],
          [0.26, 0.005, 0.07],
        ],
        0.012,
        C.yellow,
        5,
      );
      t.dans({ y: 0.09, z: 0.078, rx: -Math.PI / 2 + 0.1 + Math.PI }, () => {
        t.tour(
          0,
          -0.012,
          0,
          [
            [0.05, 0],
            [0.05, 0.012],
            [0, 0.012],
          ],
          C.red,
          14,
        );
        t.tour(
          0,
          0,
          0,
          [
            [0.034, 0],
            [0.034, 0.006],
            [0, 0.006],
          ],
          '#ffffff',
          12,
        );
        t.tour(
          0,
          0.007,
          0,
          [
            [0.018, 0],
            [0.018, 0.005],
            [0, 0.005],
          ],
          C.blue,
          10,
        );
      });
    });
  });
}
export function canard(t: Tas, o: { bicorne?: boolean; s?: number; fin?: boolean; onde?: boolean } = {}) {
  const s = o.s ?? 1;
  const f = o.fin ? 2 : 1;
  const W = '#fffaf0';
  const B = '#e6dbc1';
  t.dans({ s }, () => {
    /* Rings in the water, so that the duck swims rather than floats in the air */ if (o.onde !== false) {
      const bogen = (rx: number, rz: number, a0: number, a1: number, d: number) =>
        t.tube(
          Array.from({ length: 15 }, (_, i) => {
            const w = a0 + ((a1 - a0) * i) / 14;
            return [Math.cos(w) * rx - 0.03, 0.03, Math.sin(w) * rz];
          }),
          d,
          '#e4f0f4',
          4,
          d * 0.35,
        );
      t.dans({ sy: 0.5 }, () => {
        bogen(0.375, 0.262, 0.35, 2.75, 0.011);
        bogen(0.375, 0.262, -0.35, -2.75, 0.011);
        bogen(0.52, 0.375, 0.75, 2.2, 0.009);
        bogen(0.52, 0.375, -0.95, -2.4, 0.009);
      });
    }
    t.boule(0, 0.11, 0, 0.345, 0.205, 0.225, W, { n: 20 * f, cBas: B });
    t.boule(0.17, 0.155, 0, 0.19, 0.19, 0.185, W, { n: 16 * f, cBas: '#f1e8d2' });
    t.dans({ x: -0.3, y: 0.2, rz: 0.5 }, () => t.boule(0, 0, 0, 0.17, 0.1, 0.115, W, { n: 13 * f, cBas: B }));
    t.dans({ x: -0.4, y: 0.268, rz: -0.62 }, () => t.boule(0, 0, 0, 0.14, 0.052, 0.088, W, { n: 13 * f, cBas: B }));
    t.dans({ x: -0.4, y: 0.312, rz: -0.95 }, () => t.boule(0, 0, 0, 0.1, 0.034, 0.05, W, { n: 11 * f }));
    for (const q of [-1, 1]) {
      t.boule(-0.05, 0.155, q * 0.172, 0.215, 0.125, 0.078, B, { n: 15 * f });
      t.boule(-0.215, 0.195, q * 0.158, 0.11, 0.058, 0.055, B, { n: 10 * f });
      for (const [y, l] of [
        [0.185, 0.1],
        [0.145, 0.13],
        [0.105, 0.09],
      ])
        t.tube(
          [
            [-0.06 - l, y + 0.018, q * 0.243],
            [-0.06, y - 0.012, q * 0.256],
            [-0.06 + l * 0.8, y + 0.012, q * 0.248],
          ],
          0.0075,
          '#cbbd99',
          4,
        );
    }
    t.tube(
      [
        [0.16, 0.16, 0],
        [0.215, 0.27, 0],
        [0.235, 0.335, 0],
      ],
      0.145,
      W,
      11 * f,
      0.112,
    );
    t.tube(
      [
        [0.232, 0.315, 0],
        [0.246, 0.4, 0],
        [0.256, 0.5, 0],
      ],
      0.108,
      C.green,
      11 * f,
      0.1,
    );
    t.avec({ gloss: 0.35 }, () => t.boule(0.268, 0.515, 0, 0.142, 0.137, 0.128, C.green, { n: 16 * f }));
    t.boule(0.425, 0.488, 0, 0.125, 0.034, 0.068, C.yellow, { n: 12 * f });
    t.boule(0.405, 0.466, 0, 0.095, 0.024, 0.053, C.brass, { n: 10 * f });
    for (const q of [-1, 1]) {
      t.boule(0.338, 0.56, q * 0.088, 0.041, 0.047, 0.03, '#ffffff', { n: 9 * f });
      t.boule(0.361, 0.562, q * 0.108, 0.02, 0.025, 0.015, C.ink, { n: 7 * f });
      if (o.fin) t.boule(0.37, 0.572, q * 0.119, 0.006, 0.007, 0.005, '#ffffff', { n: 6 });
    }
    if (o.bicorne) bicorne(t, f);
  });
}
/** The black cat from the roof. Sits or sleeps, looks towards +x. */
export function chat(t: Tas, pose: 'assis' | 'dort', c: Coul = '#2b2622') {
  const o = clair(c, 0.12);
  if (pose === 'dort') {
    t.boule(0, 0.1, 0, 0.24, 0.11, 0.17, c, { n: 16, cHaut: o });
    t.boule(0.17, 0.13, 0.1, 0.095, 0.08, 0.09, c, { n: 12, cHaut: o });
    for (const q of [-1, 1])
      t.tour(
        0.17 + q * 0.045,
        0.19,
        0.1,
        [
          [0.028, 0],
          [0, 0.055],
        ],
        c,
        5,
      );
    t.tube(
      [
        [-0.2, 0.07, 0.02],
        [-0.18, 0.06, 0.17],
        [-0.02, 0.05, 0.22],
        [0.1, 0.05, 0.2],
      ],
      0.032,
      c,
      7,
      0.02,
    );
  } else {
    t.boule(0, 0.16, 0, 0.13, 0.18, 0.115, c, { n: 14, cHaut: o });
    t.boule(0.035, 0.31, 0, 0.09, 0.12, 0.085, c, { n: 12 });
    t.boule(0.06, 0.45, 0, 0.1, 0.085, 0.095, c, { n: 14, cHaut: o });
    for (const q of [-1, 1]) {
      t.tour(
        0.045,
        0.5,
        q * 0.055,
        [
          [0.035, 0],
          [0, 0.08],
        ],
        c,
        5,
      );
      t.boule(0.148, 0.465, q * 0.036, 0.012, 0.019, 0.016, C.yellow, { n: 7 });
      t.boule(0.158, 0.465, q * 0.036, 0.006, 0.014, 0.006, C.ink, { n: 5 });
      t.cyl(0.085, 0, q * 0.045, 0.028, 0.18, c, 7);
    }
    t.boule(0.157, 0.435, 0, 0.01, 0.008, 0.011, C.rose, { n: 6 });
    t.tube(
      [
        [-0.11, 0.05, 0],
        [-0.24, 0.05, 0.05],
        [-0.28, 0.14, 0.09],
        [-0.24, 0.24, 0.1],
      ],
      0.026,
      c,
      7,
      0.017,
    );
  }
}
export function chien(t: Tas, c: Coul = C.woodLight) {
  t.boule(0, 0.3, 0, 0.23, 0.13, 0.115, c, { n: 16, cBas: C.cream });
  for (const [a, b] of [
    [-0.13, -0.06],
    [-0.13, 0.06],
    [0.13, -0.06],
    [0.13, 0.06],
  ]) {
    t.cyl(a, 0, b, 0.035, 0.26, c, 8);
    t.boule(a + 0.015, 0.025, b, 0.045, 0.03, 0.036, C.cream, { n: 7 });
  }
  t.boule(0.24, 0.47, 0, 0.115, 0.11, 0.1, c, { n: 14 });
  t.boule(0.345, 0.44, 0, 0.075, 0.055, 0.06, C.cream, { n: 10 });
  t.boule(0.415, 0.462, 0, 0.022, 0.018, 0.024, C.ink, { n: 7 });
  for (const q of [-1, 1]) {
    t.boule(0.2, 0.48, q * 0.1, 0.05, 0.095, 0.028, C.woodDark, { n: 9 });
    t.boule(0.325, 0.51, q * 0.052, 0.014, 0.018, 0.012, C.ink, { n: 6 });
  }
  t.tube(
    [
      [-0.2, 0.35, 0],
      [-0.29, 0.44, 0],
      [-0.29, 0.54, 0],
    ],
    0.026,
    c,
    7,
    0.012,
  );
  cercle(t, 0.18, 0.38, 0, 0.09, 0.016, C.red, 12, 'zy');
}
export function pigeon(t: Tas, c: Coul = '#8b97ad') {
  t.boule(0, 0.1, 0, 0.115, 0.075, 0.07, c, { n: 11, cBas: '#b9c1cf' });
  t.boule(0.09, 0.19, 0, 0.042, 0.05, 0.04, sombre(c, 0.2), { n: 9 });
  t.boule(0.075, 0.145, 0, 0.045, 0.045, 0.043, C.green, { n: 8 });
  t.tour(
    0.14,
    0.188,
    0,
    [
      [0.012, 0],
      [0, 0.004],
    ],
    C.yellow,
    5,
  );
  t.tube(
    [
      [0.125, 0.19, 0],
      [0.155, 0.18, 0],
    ],
    0.009,
    C.yellow,
    4,
    0.003,
  );
  t.plaque(
    [
      [-0.2, 0.1],
      [-0.08, 0.075],
      [-0.06, 0.12],
    ],
    0.035,
    0.07,
    sombre(c, 0.25),
    { dos: true },
  );
  for (const q of [-1, 1])
    t.tube(
      [
        [0.01, 0.04, q * 0.025],
        [0.015, 0, q * 0.03],
      ],
      0.006,
      C.red,
      4,
    );
}
