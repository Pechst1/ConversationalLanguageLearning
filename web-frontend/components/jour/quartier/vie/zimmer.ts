/** Your own flat above the café. The room stays, the things in it come and go. */
import * as THREE from 'three';
import { C } from '../socle/batir';
import { parkett, piece, rideau } from '../socle/dedans';
import { Tas } from '../socle/tas';
import type { Lampe } from '../socle/peinture';
import { chat } from '../socle/choses';
import { borne as lim, mix } from '../socle/monde';
import { Feld } from './wege';
import { andenken, bild, chaise, clair, fleck, haengelampe, kiste, klein, netz, pflanze, regal, sitz, sombre, stehlampe, teppich } from './moebel';
import type { Bau } from './moebel';
import { BALKON, WAENDE } from './interieur';
import type { Platz } from './interieur';
import type { Ziel } from './orte';
import type { Gang } from './gang';
import type { Welt } from './welt';
export const O = new THREE.Vector3(1.1, 3.98, -3.27);
export const RW = 5.0;
export const RD = 3.98;
export const RH = 2.9;
const HOLZ = '#cdb684';
/** What stands where: position and rotation in room units. */
export const PLAETZE: Record<Platz, { x: number; y: number; z: number; ry: number }> = {
  sitz: { x: -1.42, y: 0, z: -1.95, ry: 0.72 },
  teppich: { x: -0.35, y: 0, z: -1.65, ry: 0 },
  lampe: { x: -2.16, y: 0, z: -2.55, ry: 0 },
  haenge: { x: 0.1, y: 0, z: -1.7, ry: 0 },
  tisch: { x: 2.06, y: 0, z: -1.5, ry: -Math.PI / 2 },
  klein: { x: 2.06, y: 0.78, z: -1.05, ry: -Math.PI / 2 + 0.25 },
  regal: { x: -1.45, y: 0, z: -3.78, ry: 0 },
  bild1: { x: -0.2, y: 1.78, z: -3.93, ry: 0 },
  bild2: { x: 1.45, y: 1.78, z: -3.93, ry: 0 },
  pfl1: { x: -0.28, y: 0, z: -3.6, ry: 0 },
  pfl2: { x: 2.1, y: 0, z: -0.42, ry: 0 },
  bett: { x: 1.38, y: 0, z: -3.18, ry: 0 },
  balkon: { x: 0, y: 0.5, z: 0.9, ry: 0 },
  wand: { x: 0, y: 1.4, z: -2.6, ry: 0 },
};
export class Zimmer {
  offen = false;
  innen = false;
  netze: THREE.Mesh[] = [];
  feld: Feld;
  readonly g = new THREE.Group();
  private schale: THREE.Mesh | null = null;
  private dinge: THREE.Mesh | null = null;
  private vorn: THREE.Mesh | null = null;
  private rampe: THREE.Mesh | null = null;
  private licht: THREE.Mesh | null = null;
  lampen: Lampe[] = [];
  ziele: Ziel[] = [];
  constructor(readonly w: Welt) {
    this.g.position.copy(O);
    w.V.racine.add(this.g);
    this.feld = new Feld(O.x - RW / 2, O.z - RD, O.x + RW / 2, O.z + 1.25, 0.125);
    this.stand();
  }
  /** Put everything in place as the furnishing says. */
  stand() {
    const R = this.w.interieur;
    const st = this.w.stade;
    const b: Bau = { t: new Tas(9), lampen: [] };
    const t = b.t;
    t.clarte = 0.86;
    const an = (p: Platz, f: () => void) => {
      const P = PLAETZE[p];
      t.dans({ x: P.x, y: P.y + 0.032, z: P.z, ry: P.ry }, f);
    };
    const matrix = new THREE.Matrix4().makeTranslation(O.x, O.y, O.z);
    if (R.teppich) an('teppich', () => teppich(t, R.teppich as string));
    else
      an('teppich', () => {
        /* the old raffia rug was already there */ t.tour(
          0,
          0.004,
          0,
          [
            [0, 0],
            [1.02, 0],
            [1.02, 0.014],
            [0, 0.014],
          ],
          '#cdb78a',
          36,
        );
        t.tour(
          0,
          0.012,
          0,
          [
            [0, 0],
            [0.84, 0],
            [0.84, 0.012],
            [0, 0.012],
          ],
          '#e3d3ab',
          36,
        );
        t.tour(
          0,
          0.018,
          0,
          [
            [0, 0],
            [0.5, 0],
            [0.5, 0.012],
            [0, 0.012],
          ],
          '#d6c296',
          36,
        );
      });
    if (this.w.leben?.freund) t.dans({ x: 0.86, y: 0.68, z: -2.92, ry: 0.5 }, () => chat(t, 'dort'));
    an('bett', () => this.bett(t, R.bett));
    an('tisch', () => this.tisch(b, R.tisch));
    if (R.sitz) an('sitz', () => sitz(t, R.sitz as string));
    if (R.lampe) an('lampe', () => stehlampe(b, R.lampe as string));
    an('haenge', () => haengelampe(b, R.haenge, RH));
    if (R.regal) an('regal', () => regal(t, 1));
    if (R.bild1) an('bild1', () => bild(t, R.bild1 as string, 1.0, 0.78));
    if (R.bild2) an('bild2', () => bild(t, R.bild2 as string, 1.0, 0.78));
    if (R.pfl1) an('pfl1', () => pflanze(t, R.pfl1 as string, R.pfl1 === 'pfl-ficus' ? 1 : 1.5));
    if (R.pfl2)
      an('pfl2', () => {
        if (R.pfl2 !== 'pfl-ficus') {
          t.tour(
            0,
            0,
            0,
            [
              [0.17, 0],
              [0.2, 0.02],
              [0.2, 0.42],
              [0, 0.42],
            ],
            C.woodLight,
            16,
          );
          t.dans({ y: 0.42 }, () => pflanze(t, R.pfl2 as string, 1));
        } else pflanze(t, 'pfl-ficus', 0.9);
      });
    if (R.klein) an('klein', () => klein(b, R.klein as string));
    /* board with keepsakes, there from the start; only the story fills it */ t.dans({ x: -1.45, y: 1.5, z: -3.83 }, () => {
      t.boite(0, 0, 0, 1.4, 0.05, 0.28, C.woodLight, { b: 0.014 });
      for (const s of [-1, 1]) t.boite(s * 0.5, -0.14, -0.08, 0.05, 0.14, 0.12, C.wood);
      t.dans({ y: 0.05 }, () => andenken(t, st >= 365 ? 6 : st >= 100 ? 5 : st >= 40 ? 3 : st >= 10 ? 2 : 1));
    });
    /* clothes rail */ t.dans({ x: -2.22, y: 0.032, z: -0.95, ry: Math.PI / 2 }, () => {
      fleck(t, 0, 0, 0.62, 0.2);
      for (const s of [-1, 1]) {
        t.tube(
          [
            [s * 0.55, 0, -0.18],
            [s * 0.55, 1.72, 0],
            [s * 0.55, 0, 0.18],
          ],
          0.02,
          C.woodDark,
          6,
        );
      }
      t.cyl(0, 0, 0, 0.001, 0.001, C.ink, 3);
      t.tube(
        [
          [-0.58, 1.7, 0],
          [0.58, 1.7, 0],
        ],
        0.018,
        C.brass,
        7,
      );
      const S: string[] = ['#d8321a', '#e9e4d8', '#1d3a8a'];
      S.forEach((c, i) => {
        const x = -0.42 + i * 0.2;
        t.tube(
          [
            [x, 1.7, 0],
            [x, 1.6, 0],
          ],
          0.008,
          C.ink,
          4,
        );
        if (i < 2) {
          t.boite(x, 0.95, 0, 0.1, 0.64, 0.5, c, { b: 0.04, s: 0.3 });
        } else t.boite(x, 0.85, 0, 0.07, 0.76, 0.2, c, { b: 0.03 });
      });
    });
    /* moving boxes disappear over time */ if (st < 10) {
      kiste(t, -1.72, 0, -3.5, 0.12);
      kiste(t, -0.95, 0, -3.55, -0.16);
      kiste(t, -1.5, 0.46, -3.5, 0.35, 0.85);
      kiste(t, -2.12, 0, -1.72, 0.35);
      t.dans({ x: -2.12, y: 0.46, z: -1.72, ry: 0.35 }, () => {
        t.boite(0.05, 0.01, 0, 0.26, 0.05, 0.34, C.blue, { b: 0.01, ry: 0.3 });
      });
    } else if (st < 40) {
      kiste(t, -1.72, 0, -3.5, 0.12);
      kiste(t, -2.12, 0, -1.72, 0.35);
    } else if (!R.regal) kiste(t, -1.72, 0, -3.55, 0.1, 0.9);
    if (this.dinge) {
      this.g.remove(this.dinge);
      this.dinge.geometry.dispose();
    }
    this.lampen = b.lampen.map((l) => ({ ...l, p: l.p.clone().add(O) }));
    const L = this.lampen;
    this.dinge = netz(t, this.w.V.matiere, L, matrix, O.y);
    this.g.add(this.dinge);
    /* shell: walls, floor, ceiling, two small rooms next to it */ const s = new Tas(7);
    s.clarte = 0.86;
    const wand = WAENDE[R.wand ?? 'kalk'];
    piece(s, RW, RD, RH, wand, HOLZ, { fisch: true, plafond: '#fffdf6', bas: '#f3ead6', hBas: 0.95 });
    /* panelling on the sides too */ for (const q of [-1, 1]) {
      s.boite(q * (RW / 2 - 0.03), 0.03, -RD / 2, 0.05, 0.92, RD, '#f3ead6', { s: 1 });
      s.boite(q * (RW / 2 - 0.045), 0.95, -RD / 2, 0.08, 0.05, RD, '#fbf5e6', { b: 0.012 });
      for (let i = 0; i < 4; i++) s.boite(q * (RW / 2 - 0.062), 0.19, -RD + 0.5 + i * 0.98, 0.02, 0.62, 0.8, '#fbf5e6', { b: 0.01 });
    }
    /* stucco */ s.tour(
      PLAETZE.haenge.x,
      RH - 0.015,
      PLAETZE.haenge.z,
      [
        [0, 0],
        [0.42, 0],
        [0.42, 0.03],
      ],
      '#fffdf6',
      24,
    );
    for (const [x, z, a, b] of [
      [0, -0.42, RW - 0.7, 0.05],
      [0, -RD + 0.42, RW - 0.7, 0.05],
      [-RW / 2 + 0.38, -RD / 2, 0.05, RD - 0.8],
      [RW / 2 - 0.38, -RD / 2, 0.05, RD - 0.8],
    ])
      s.boite(x, RH - 0.02, z, a, 0.05, b, '#f6eed9');
    s.boite(0, 0.03, -RD + 0.03, RW, 0.16, 0.05, C.cream, { b: 0.012 });
    s.boite(0, RH - 0.1, -RD + 0.05, RW, 0.13, 0.08, C.cream, { b: 0.02 });
    for (const q of [-1, 1]) {
      s.boite(q * (RW / 2 - 0.025), 0.03, -RD / 2, 0.05, 0.16, RD, C.cream);
      s.boite(q * (RW / 2 + 0.075), 0, -RD / 2, 0.11, RH, RD, '#d9c8a2');
    }
    /* flat door at the back left */ s.boite(-RW / 2 + 0.03, 0.03, -2.95, 0.06, 2.35, 1.0, C.cream, { b: 0.02 });
    s.boite(-RW / 2 + 0.05, 0.03, -2.95, 0.06, 2.24, 0.86, C.green, { b: 0.02 });
    s.boule(-RW / 2 + 0.12, 1.1, -2.62, 0.04, 0.04, 0.04, C.brass, { n: 8 });
    /* patches of sun from the two windows, during the day */ const so = clair(HOLZ, 0.42);
    const so3 = new Tas(3);
    so3.clarte = 0.86;
    for (const x of [-1.25, 1.25])
      for (const q of [-1, 1])
        so3.pan(
          [x - 0.5 + q * 0.27 + 0.35, 0.038, -0.5],
          [x - 0.5 + q * 0.27 + 0.82, 0.038, -0.5],
          [x + q * 0.27 + 1.0 - 0.5, 0.038, -1.55],
          [x + q * 0.27 + 0.53 - 0.5, 0.038, -1.55],
          so,
        );
    if (this.licht) {
      this.g.remove(this.licht);
      this.licht.geometry.dispose();
    }
    this.licht = netz(so3, this.w.V.matiere);
    this.g.add(this.licht);
    const Kl = (x: number, w: number, f: () => void) =>
      s.dans({ x }, () => {
        piece(s, w, RD * 0.62, RH, '#dfd3b6', '#b9a06e', { planches: true, plafond: '#f0e6cd' });
        f();
      });
    Kl(-RW / 2 - 1.15, 2.05, () => {
      for (let i = 0; i < 9; i++) s.boite(0.2, i * 0.19, -2.1 + i * 0.18, 1.0, 0.2, 0.3, C.woodLight, { b: 0.01 });
      s.tube(
        [
          [-0.38, 0.9, -2.1],
          [-0.38, 2.5, -0.5],
        ],
        0.03,
        C.greenDark,
        7,
      );
    });
    Kl(RW / 2 + 1.15, 2.05, () => {
      if (st >= 365) {
        /* the studio you added on after a year */ s.boite(0, 0, -1.9, 1.5, 0.78, 0.6, C.woodLight, { b: 0.02 });
        for (let i = 0; i < 5; i++)
          s.tour(
            -0.5 + i * 0.22,
            0.78,
            -1.9,
            [
              [0.05, 0],
              [0.06, 0.14],
              [0.05, 0.14],
            ],
            [C.red, C.yellow, C.blue, C.green, C.rose][i],
            10,
          );
        for (const q of [-1, 1])
          s.tube(
            [
              [q * 0.34, 0, -0.75],
              [0, 1.9, -1.1],
            ],
            0.025,
            C.wood,
            6,
          );
        s.dans({ y: 1.25, z: -0.95, rx: -0.15 }, () => bild(s, 'bild-zitrone', 0.9, 0.7));
      } else {
        s.boite(0.1, 0, -1.7, 1.3, 1.0, 0.8, '#e9e2d0', { b: 0.12, s: 0.3 });
        s.boite(-0.5, 0, -0.9, 0.5, 0.4, 0.5, '#e4dcc8', { b: 0.1, s: 0.3 });
      }
    });
    if (this.schale) {
      this.g.remove(this.schale);
      this.schale.geometry.dispose();
    }
    const LK: Lampe[] = [
      ...L,
      { p: new THREE.Vector3(O.x - RW / 2 - 1.1, O.y + 2.2, O.z - 1.2), c: '#ffcf8f', r: 3, f: 0.5 },
      { p: new THREE.Vector3(O.x + RW / 2 + 1.1, O.y + 2.2, O.z - 1.1), c: '#ffcf8f', r: 3, f: st >= 365 ? 0.9 : 0.15 },
      /* the foot of the room, towards the window, belongs to the light as well */ ...[-1.5, 0, 1.5].map((x) => ({
        p: new THREE.Vector3(O.x + x, O.y + 1.5, O.z + 0.5),
        c: '#ffcf8f',
        r: 3,
        f: 0.8,
      })),
    ];
    this.schale = netz(s, this.w.V.matiere, LK, matrix);
    this.g.add(this.schale);
    /* The window wall from inside: open, with a view of the canal */ const f = new Tas(5);
    f.clarte = 0.86;
    const fs = [-1.25, 1.25].map((x) => ({ x, y: 0.03, w: 1.22, h: 2.42 }));
    f.dans({ z: 0.12, ry: Math.PI }, () =>
      f.mur(
        RW,
        RH,
        fs.map((q) => ({ ...q, x: -q.x })),
        wand,
        { ep: 0.14 },
      ),
    );
    for (const q of fs)
      for (const k of [-1, 1])
        f.dans({ x: q.x + k * 0.6, y: 0.05, z: -0.04, ry: k * 1.25 }, () => {
          const x = -k * 0.28;
          for (const e of [-0.27, 0.27]) f.boite(x + e, 0, 0, 0.05, 2.34, 0.04, C.cream, { b: 0.01 });
          for (const y of [0, 0.62, 1.2, 1.78, 2.3]) f.boite(x, y, 0, 0.56, 0.05, 0.04, C.cream, { b: 0.01 });
        });
    for (const q of fs) {
      f.tube(
        [
          [q.x - 0.95, 2.62, -0.1],
          [q.x + 0.95, 2.62, -0.1],
        ],
        0.02,
        C.brass,
        6,
      );
      for (const k of [-1, 1]) f.dans({ x: q.x + k * 0.9, y: 0.06, z: -0.1, sx: -k }, () => rideau(f, 0.3, 2.56, '#f3e2c0', 3));
    }
    if (this.vorn) {
      this.g.remove(this.vorn);
      this.vorn.geometry.dispose();
    }
    if (!this.rampe) {
      /* The floor runs on underneath the camera; at the window you stand in front of it and do not see it */ const r = new Tas(7);
      r.avec({ clarte: 0.86 }, () => r.dans({ y: 0.075 }, () => parkett(r, RW, 0.02, 9, HOLZ)));
      /* and the light of the room runs on with it: otherwise its foot is in the dark of the street */ const weiter = [-1.6, 0, 1.6].map((x) => ({
        p: new THREE.Vector3(O.x + x, O.y + 2.3, O.z + 2.6),
        c: '#ffcf8f',
        r: 7,
        f: 0.9,
      }));
      this.rampe = netz(r, this.w.V.matiere, [...L, ...weiter], matrix);
      this.g.add(this.rampe);
    }
    this.vorn = netz(f, this.w.V.matiere, L, matrix);
    this.vorn.visible = this.innen;
    this.g.add(this.vorn);
    this.netze = [this.dinge];
    this.w.balkonWahl(R.balkon ? BALKON[R.balkon] : 'leer');
    this.raster();
    this.zielorte();
    this.w.nachbau();
  }
  private bett(t: Tas, d?: string) {
    const c = d === 'bett-rot' ? C.red : d === 'bett-blau' ? '#3b5f9e' : d === 'bett-gruen' ? '#8fb3a4' : '#d8cfba';
    fleck(t, 0, 0.1, 1.2, 0.85);
    t.boite(0, 0.1, 0, 2.15, 0.26, 1.42, C.wood, { b: 0.03 });
    t.boite(1.06, 0, 0, 0.09, 1.02, 1.48, C.wood, { b: 0.04 });
    t.boite(-1.08, 0, 0, 0.08, 0.5, 1.48, C.wood, { b: 0.04 });
    t.boite(0, 0.34, 0, 2.05, 0.22, 1.34, C.cream, { b: 0.08 });
    t.boite(-0.28, 0.4, 0.01, 1.5, 0.24, 1.46, c, { b: 0.09, s: 0.4 });
    t.boite(0.38, 0.62, 0.01, 0.26, 0.035, 1.47, clair(c, 0.35), { b: 0.014 });
    t.boite(0.76, 0.54, -0.02, 0.44, 0.17, 0.86, '#fffaf0', { b: 0.08, s: 0.3, rz: 0.12 });
  }
  private tisch(b: Bau, id?: string) {
    const t = b.t;
    fleck(t, 0, 0, 0.9, 0.5);
    if (id) {
      t.boite(0, 0.72, 0, 1.7, 0.07, 0.78, C.wood, { b: 0.02 });
      for (const s of [-1, 1]) t.boite(s * 0.62, 0, 0, 0.4, 0.72, 0.68, sombre(C.wood, 0.06), { b: 0.02 });
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) {
          t.boite(s * 0.62, 0.06 + i * 0.22, 0.345, 0.33, 0.18, 0.02, clair(C.wood, 0.1), { b: 0.01 });
          t.boule(s * 0.62, 0.15 + i * 0.22, 0.37, 0.018, 0.018, 0.018, C.brass, { n: 6 });
        }
      t.boite(0.55, 0.79, -0.12, 0.3, 0.16, 0.22, C.green, { b: 0.01 });
      t.boite(0.5, 0.95, -0.12, 0.26, 0.05, 0.2, C.yellow, { b: 0.01 });
    } else {
      t.boite(0, 0.72, 0, 1.4, 0.06, 0.72, C.woodLight, { b: 0.02 });
      for (const x of [-0.62, 0.62]) for (const z of [-0.29, 0.29]) t.boite(x, 0, z, 0.06, 0.72, 0.06, C.wood);
    }
    t.boite(-0.05, 0.79, 0.12, 0.34, 0.03, 0.26, C.cream, { ry: 0.2 });
    t.boite(0.02, 0.82, 0.1, 0.02, 0.02, 0.22, C.red, { ry: 0.5 });
    t.tour(
      0.32,
      0.79,
      0.16,
      [
        [0.05, 0],
        [0.06, 0.09],
        [0.045, 0.09],
      ],
      C.red,
      10,
    );
    t.avec({ gloss: 0.3 }, () => {
      t.tour(
        0.44,
        0.79,
        -0.18 + (id ? 0.02 : 0),
        [
          [0.09, 0],
          [0.09, 0.02],
          [0.014, 0.03],
          [0.012, 0.34],
        ],
        C.ink,
        10,
      );
      t.dans({ x: 0.38, y: 1.12, z: -0.14, rz: 0.5 }, () =>
        t.avec({ lueur: 0.3 }, () =>
          t.tour(
            0,
            0,
            0,
            [
              [0.13, 0],
              [0.05, 0.13],
              [0, 0.14],
            ],
            C.green,
            14,
          ),
        ),
      );
    });
    b.lampen.push({ p: t.monde(0.3, 1.0, 0), c: '#ffc878', r: 2.4, f: 0.8 });
    chaise(t, 0, 0.72, Math.PI - 0.15, C.red);
  }
  private raster() {
    const F = this.feld;
    const rand = 0.1;
    F.boden((x, z) => {
      const u = x - O.x;
      const v = z - O.z;
      if (Math.abs(u) < RW / 2 - rand && v < -0.08 && v > -RD + rand) return O.y + 0.03;
      if (Math.abs(Math.abs(u) - 1.25) < 0.55 && v >= -0.08 && v < 0.4) return [O.y + 0.03, 1];
      if (v >= 0.34 && v < 1.0 && Math.abs(u) < 2.5) return [O.y + 0.03, 1];
      return NaN;
    });
    if (this.dinge) {
      this.g.updateMatrixWorld(true);
      F.hindernis(this.dinge, 0.16, 1.9);
    }
    F.fertig();
  }
  private zielorte() {
    const R = this.w.interieur;
    const W = (x: number, z: number): [number, number] => {
      const q = this.feld.naechster(O.x + x, O.z + z, { r: 0.3 });
      return q ?? [O.x + x, O.z + z];
    };
    const Z: Ziel[] = [];
    const mk = (id: string, x: number, z: number, blick: number, m: [number, number, number], r: number, o: Partial<Ziel> = {}) =>
      Z.push({ id, art: 'ort', p: W(x, z), blick, m: [O.x + m[0], O.y + m[1], O.z + m[2]], r, ab: 1, ...o });
    const S = PLAETZE.sitz;
    const { x: sx, z: sz, ry: sr } = S;
    if (R.sitz)
      mk('sessel', sx + Math.sin(sr) * 0.9, sz + Math.cos(sr) * 0.9, sr, [sx, 0.7, sz], 0.7, {
        art: 'sitz',
        sitz: { p: [O.x + sx + Math.sin(sr) * 0.12, O.y + 0.03, O.z + sz + Math.cos(sr) * 0.12], h: 0.6, haltung: 'liest' },
      });
    else if (this.w.stade < 40)
      mk('kiste', -0.75, -1.8, 0.6, [-1.35, 0.4, -2.3], 0.5, {
        art: 'sitz',
        sitz: { p: [O.x - 1.3, O.y + 0.03, O.z - 2.22], h: 0.48, haltung: 'liest' },
      });
    mk('bett', 0.9, -2.1, 0.15, [1.3, 0.5, -3.1], 0.95, {
      art: 'sitz',
      sitz: { p: [O.x + 0.8, O.y + 0.03, O.z - 2.62], h: 0.62, haltung: 'haende' as 'sitzt' },
    });
    mk('kleider', -1.5, -0.95, -Math.PI / 2, [-2.2, 1.1, -0.95], 0.75);
    mk('andenken', -1.35, -3.0, Math.PI, [-1.45, 1.6, -3.8], 0.6);
    mk('balkon', 1.25, 0.66, 0, [1.25, 1.1, 0.7], 0.8);
    mk('tuer', -1.95, -2.95, -Math.PI / 2, [-2.45, 1.2, -2.95], 0.65);
    mk('tischplatz', 1.1, -1.5, Math.PI / 2, [2.0, 0.9, -1.5], 0.6, {
      art: 'sitz',
      sitz: { p: [O.x + 1.42, O.y + 0.03, O.z - 1.5], h: 0.48, haltung: 'trinkt' },
    });
    this.ziele = Z;
  }
  tick() {
    const z = this.w.raum === 'wohnung';
    if (this.vorn) this.vorn.visible = z && this.innen;
    if (this.rampe) this.rampe.visible = z && !this.innen;
    if (this.licht) this.licht.visible = (this.w.L.u.uSoir.value as number) < 0.5;
  }
  blick(g: Gang, s: { a: number; e: number }, zoom: number) {
    if (this.innen) {
      /* through your own eyes at the open window: the head stays where it is, only the gaze turns */ const D = 2.5;
      const f = 62;
      const a = Math.PI + 0.1 + Math.max(-0.38, Math.min(0.34, s.a));
      const e = Math.max(-0.25, Math.min(0.5, 0.16 + s.e * 0.6));
      const K = [O.x + 1.25, O.y + 1.72, O.z - 0.62];
      return {
        c: [K[0] - Math.sin(a) * Math.cos(e) * D, K[1] - Math.sin(e) * D, K[2] - Math.cos(a) * Math.cos(e) * D] as [number, number, number],
        a,
        e,
        l: ((D * Math.tan((f * Math.PI) / 360)) / 0.7615) * Math.min(1, zoom),
        f,
        h: 0,
      };
    }
    const x = lim(g.x - O.x, -1.6, 1.6);
    const l = 3.25 * zoom;
    const k = lim((5.4 - l) / 1.6, 0, 1);
    return {
      c: [O.x + x * 0.66 * k, O.y + 1.02, O.z - 2.15] as [number, number, number],
      a: 0.06 - x * 0.1 + s.a,
      e: 0.23 + s.e,
      l,
      f: mix(60, 40, lim((zoom - 1) / 0.6, 0, 1)),
      h: 0,
    };
  }
}
