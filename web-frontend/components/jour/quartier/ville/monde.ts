/**
 * Mon quartier: die eine gemeinsame Stadt. Geografie aus A, Zeichnung und Figuren aus B, Nähe und Straße aus C, Blick um die Ecke aus D.
 * Der Kanal biegt sich an beiden Enden zum Betrachter: Wohin man auch schaut, schließt eine Häuserfront den Blick.
 */
import * as THREE from 'three';
import { C, ferronnerie, lampe, point } from '../socle/batir';
import type { Chantier } from '../socle/batir';
import {
  banc,
  boiteLettres,
  borne,
  canard,
  chaise,
  chat,
  chien,
  colonne,
  fleurs,
  gueridon,
  guirlande,
  lanterne,
  lierre,
  linge,
  passerelle,
  peniche,
  pigeon,
  plante,
  porteEcluse,
  pot,
  velo,
} from '../socle/choses';
import { PLATS, affichette, ardoise, barque, bouquiniste, chevalet, escalier, etal, fresque, massif, metroBouche, reclame } from '../socle/extra';
import {
  balconFleuri,
  boulangerie,
  charrette,
  consigne,
  fleuriste,
  fontaine,
  gare,
  immeuble,
  imprimerie,
  kiosque,
  maison,
  theatre,
} from '../socle/lieux';
import { manege } from '../socle/manege';
import { JEUX, Monde, borne as lim, kiste, lisse, mix, tour } from '../socle/monde';
import type { Cam, Etat, JeuId, Moment, MondeO, Poste, Vol } from '../socle/monde';
import { ombrePapier } from '../socle/fond';
import type { Ambiance } from '../socle/peinture';
import { mele } from '../socle/tas';
import type { Lieu3 } from '../socle/tas';
import type { Stade } from '../socle/ville';
import { K, bande, dalle, rebord, tranche, vague } from './boden';
import type { Bande } from './boden';
import { boutique, maisonnette, meubles, moulin, pontPierre, serre, fauteuil, gueridonBas } from './bauten';
import { VERT, buisson, cypres, feuillu, haie, vigne, wiese } from './nature';
import { P3, arrondi, biegen, ligne, pli, rue } from './plan';
import type { Pt } from './plan';

export const HY = 4.6;
export const HY2 = 7.8;
export const EAU = -0.86;
export const EAU2 = -0.42;
const KN = 3.5;
const KS = 10.5;
const X1 = 15.9;
const Z1 = 21;
const XW = -24;
const XW2 = -38;
const XE2 = 33;
const lage = (x: number, z: number, dry = 0): Lieu3 => {
  const q = pli(x, z);
  return { x: q.x, z: q.z, ry: q.cap + dry };
};
export const TABLES: [number, number, number][] = [
  [-0.35, -0.72, -1],
  [3.65, -0.72, 1],
  [5.55, -0.2, 1],
];
export const T4: [number, number] = [2.5, 1.0];
const siege = (i: number): [number, number, number] => [TABLES[i][0], 0, TABLES[i][1] - 0.66];
const AX = -7.5;
const AZ = 0.9;
const CX = -3.05;
const CZ = 2.05;
const SOL: [number, number, number] = [-0.24, 0.76, 0.66];
const jour: Ambiance = {
  sol: SOL,
  cSol: '#ffffff',
  fSol: 1,
  ciel: '#ffffff',
  fCiel: 1,
  terre: '#ffffff',
  fTerre: 1,
  soir: 0,
  brume: '#e6ecee',
  haut: '#a9cbe4',
  bas: '#eef0e6',
  ombre: '#c9bbcf',
};
export const LIGNES: [string, string, string][] = [
  ['09:12', 'La cuisine', '1'],
  ['09:40', 'La France d’hier', '2'],
  ['10:05', 'Le monde', '3'],
];
type Lots = { k: Chantier; k10: Chantier; k40: Chantier; k100: Chantier; k365: Chantier };

export class MondeM extends Monde {
  ambiances: Record<Moment, Ambiance> = {
    matin: { ...jour, haut: '#a6cbe6', bas: '#f6ecd9' },
    midi: { ...jour, sol: [0.24, 1.0, 0.5], haut: '#98c3e4', bas: '#e6eeec' },
    soir: { ...jour, soir: 1, brume: '#22336b', haut: '#14215a', bas: '#3c4f9c', ombre: '#a3a9d2' },
  };
  limites = { e: [0.3, 1.16] as [number, number], l: [3.4, 96] as [number, number], centre: [0, 3, -3] as [number, number, number] };
  top = 17;
  protected leau = 0.62;
  protected metroT = 6;
  protected rouleaux = 0;
  protected miroir: THREE.WebGLRenderTarget | null = null;
  constructor(o: Partial<MondeO> & Pick<MondeO, 'gens'>) {
    super({ style: 'aplat', mode: 'plat', h: 2.42, mar: { tete: 1.12, corps: 0.95, large: 1 }, plan: true, nuages: 1, etoiles: 1, ...o });
    this.mobiles = new Set([
      'napoleon',
      'metro',
      'rideau-g',
      'rideau-d',
      'souffleur',
      'valise-couvercle',
      'aiguille-h',
      'aiguille-m',
      'presse-r1',
      'presse-r2',
      'presse-e1',
      'presse-e2',
      'presse-e3',
      'presse-feuille',
      'barque',
      'manege',
      'ailes',
      'balade',
      'cygne',
    ]);
    this.V.fin = { n: 1, taille: 64 };
    this.phares.f = 0;
    (this.fond.u.uHaloP.value as THREE.Vector4).w = 0.25;
    (this.L.u.uEcl.value as number[])[25] = 0;
  }
  protected lots(): Lots {
    const V = this.V;
    return { k: V.a(1), k10: V.a(10), k40: V.a(40), k100: V.a(100), k365: V.a(365) };
  }
  /** Alles in `f` folgt dem Bogen des Kais. */
  protected plier2(ks: Chantier[], f: () => void) {
    for (const k of ks) {
      k.t.tordre = biegen;
      k.verre.tordre = biegen;
    }
    f();
    for (const k of ks) {
      k.t.tordre = null;
      k.verre.tordre = null;
    }
  }
  protected batir(aff: Record<JeuId, HTMLImageElement>) {
    const V = this.V;
    const Q = Object.fromEntries(
      JEUX.map((j) => [j, V.im.peindre(`affiche-${j}`, 250, 350, (c, w, h) => c.drawImage(aff[j], 0, 0, w, h))]),
    ) as Record<JeuId, ReturnType<typeof V.im.peindre>>;
    V.bloc = 1;
    this.sols();
    V.bloc = 3;
    this.ouest(Q);
    V.bloc = 2;
    this.nord(Q);
    V.bloc = 4;
    this.sud(Q);
    V.bloc = 5;
    this.colline(Q);
    V.bloc = 6;
    this.est();
    V.bloc = 7;
    this.jardin();
    V.bloc = 8;
    this.butte();
    V.bloc = 9;
    this.vie();
    V.bloc = 0;
    this.buts();
  }

  /* ---- Boden ------------------------------------------------------------------------------------------------ */
  protected hang: Pt[] = [];
  protected sols() {
    const V = this.V;
    const { k, k40, k100, k365 } = this.lots();
    const t = k.t;
    const P = '#dccfb1';
    const PC = '#e9dfc8';
    const HOF = '#e6dbc2';
    const KAI = '#d9cdb0';
    const SAUM = '#e3d8bf';
    const WM: Pt[] = [
      [X1, -17],
      [-3.9, -17],
      [-3.9, -12.4],
      [-7.6, -12.4],
      ...[-10, -13.4, -17.2].map((x) => {
        const q = pli(x, x > -11 ? -11.4 : -10.9);
        return [q.x, q.z] as Pt;
      }),
      (() => {
        const q = pli(XW, -11.5);
        return [q.x, q.z] as Pt;
      })(),
    ];
    this.hang = WM;
    const WA = WM[WM.length - 1];
    const aussen: [number, number, number?][] = [
      [WA[0], WA[1]],
      [-29.2, -3.5, 4],
      [-25, -17, 5],
      [-16, -26, 5],
      [X1, -26, 3],
      [X1, -17],
    ];
    const AU = arrondi(aussen);
    bande(t, XW, X1, -3.7, 0.35, 0, PC, 0.5, 1);
    bande(t, XW, X1, 0.35, KN, 0, P, 0.5, 2);
    dalle(t, [...ligne(XW, X1, -3.7), ...WM], 0, HOF, 0.9, 1);
    dalle(t, [...WM.slice().reverse(), ...AU.slice().reverse()], HY, PC, 0.9, 1);
    bande(t, -17.6, X1, KN, KS, EAU, C.eau, 0.9, 4);
    bande(t, XW, -17.6, KN, KS, EAU2, C.eau, 0.9, 4);
    const Smid: Pt[] = [...ligne(XW, X1, KS), [X1, KS]];
    const SK = arrondi([
      [X1, KS],
      [X1, Z1, 3],
      [-8.9, Z1, 2.4],
      [pli(XW, KS).x, pli(XW, KS).z],
    ]);
    dalle(t, [...Smid, ...SK.slice(1, -1)], 0, PC, 0.8, 1);
    dalle(
      t,
      arrondi(
        [
          [-6.6, 13.0],
          [-3.5, 12.6, 1],
          [-3.5, 20.5, 1],
          [-8.4, 20.5, 1.6],
          [-9.7, 17.8, 1],
        ],
        true,
      ),
      0.014,
      '#a9bd86',
      0.7,
      3,
    );
    dalle(
      t,
      arrondi(
        [
          [-7.4, 15.4, 0.4],
          [-3.5, 15.4],
          [-3.5, 16.5],
          [-8.1, 16.5, 0.4],
        ],
        true,
      ),
      0.024,
      '#dccfae',
      0.7,
      6,
    );
    // Kaimauern und Steine
    const mauer = (q: Chantier, x0: number, x1: number) => {
      tranche(
        q.t,
        ligne(x1, x0, KN),
        [
          { y0: K(-2.7), y1: K(EAU + 0.34), c: '#a9a386', motif: 5 },
          { y0: K(EAU + 0.34), y1: K(0), c: KAI, motif: 5 },
        ],
        0.8,
      );
      tranche(
        q.t,
        ligne(x0, x1, KS),
        [
          { y0: K(-2.7), y1: K(EAU + 0.34), c: '#a9a386', motif: 5 },
          { y0: K(EAU + 0.34), y1: K(0), c: KAI, motif: 5 },
        ],
        0.8,
      );
      rebord(q.t, ligne(x0, x1, KN - 0.17), -0.08, 0.42, 0.2, SAUM);
      rebord(q.t, ligne(x0, x1, KS + 0.17), -0.08, 0.42, 0.2, SAUM);
      for (let x = Math.ceil(x0 / 5) * 5 + 1.5; x < x1; x += 5)
        for (const z of [KN + 0.05, KS - 0.05])
          q.t.dans(lage(x, z), () => {
            q.t.avec({ gloss: 0.4 }, () =>
              q.t.dans({ y: -0.42, rx: 0 }, () => {
                q.t.boite(0, 0.1, 0, 0.12, 0.12, 0.06, C.ink, { b: 0.01 });
                q.t.tube(
                  Array.from({ length: 11 }, (_, i) => {
                    const a = (i / 10) * 6.2832;
                    return [Math.cos(a) * 0.13, -0.03 + Math.sin(a) * 0.13, z < 7 ? 0.05 : -0.05];
                  }),
                  0.018,
                  C.ink,
                  5,
                );
              }),
            );
          });
    };
    mauer(k, XW, X1);
    mauer(k40, X1, XE2);
    mauer(k100, XW2, XW);
    rebord(t, WM, HY - 0.06, 0.4, 0.18, SAUM);
    for (let i = 0; i < WM.length - 1; i++)
      tranche(
        t,
        [WM[i], WM[i + 1]],
        [
          { y0: K(0), y1: K(0.5), c: '#c3b083', motif: 5 },
          { y0: K(0.5), y1: K(HY), c: '#d9c89f', motif: 5 },
        ],
        0.9,
      );
    rebord(t, ligne(XW, X1, 0.35), -0.02, 0.16, 0.05, '#cdbf9f', 1.3);
    // Schnitt: Pflaster, Sand, Ton
    const unter: Bande[] = [
      { y0: K(-0.24), y1: K(0), c: '#bdb29a' },
      { y0: vague(-1.35, 0.16, 0.4), y1: K(-0.24), c: '#e0cb9d' },
      { y0: vague(-2.55, 0.2, 2.2), y1: vague(-1.35, 0.16, 0.4), c: '#cf9468' },
      { y0: K(-3.6), y1: vague(-2.55, 0.2, 2.2), c: '#b06c47' },
    ];
    const oben: Bande[] = [
      { y0: K(HY - 0.24), y1: K(HY), c: '#bdb29a' },
      { y0: K(0), y1: K(HY - 0.24), c: '#d9c89f', motif: 5 },
    ];
    const WS: Pt[] = ligne(XW, XW + 0.001, KN).slice(0, 1);
    const wq = (x: number, z: number): Pt => {
      const q = pli(x, z);
      return [q.x, q.z];
    };
    const fluss = (q: Chantier, x: number, lv: number, ost: boolean) =>
      tranche(q.t, ost ? [wq(x, KN), wq(x, KS)] : [wq(x, KS), wq(x, KN)], [
        { y0: K(-2.7), y1: K(lv - 0.5), c: '#5f97ae' },
        { y0: K(lv - 0.5), y1: K(lv), c: '#86b6ca' },
        { y0: K(-3.6), y1: K(-2.7), c: '#b06c47' },
      ]);
    const o40 = V.a(1, 40).t;
    const o100 = V.a(1, 100).t;
    const o365 = V.a(1, 365).t;
    tranche(o100, [...WS, WA], unter);
    tranche(t, [WA, ...AU.slice(1, 12)], unter);
    tranche(t, [WA, ...AU.slice(1, 12)], oben);
    const nah = AU.slice(11);
    tranche(o365, nah.slice(0, 16), unter);
    tranche(o365, nah.slice(0, 16), oben);
    tranche(t, nah.slice(15), unter);
    tranche(t, nah.slice(15), oben);
    tranche(
      t,
      [
        [X1, -17],
        [X1, -13.2],
      ],
      unter,
    );
    tranche(
      o40,
      [
        [X1, -13.2],
        [X1, KN],
      ],
      unter,
    );
    fluss(V.a(1, 40), X1, EAU, true);
    fluss(V.a(1, 100), XW, EAU2, false);
    tranche(o40, SK.slice(0, 10), unter);
    tranche(t, [SK[9], [12.6, Z1]], unter);
    tranche(
      t,
      [
        [1.1, Z1],
        [0.6, Z1],
      ],
      unter,
    );
    tranche(o100, [[0.6, Z1], ...SK.slice(10)], unter);
    for (let i = 0; i < 34; i++) {
      const x = -7 + t.r() * 7.4;
      const y = -0.6 - t.r() * 2.5;
      o100.boule(x, y, Z1 - 0.02, 0.12 + t.r() * 0.16, 0.08 + t.r() * 0.08, 0.05, y > -1.3 ? '#cdb684' : y > -2.4 ? '#dba37a' : '#9a5a3a', { n: 7 });
    }
    /* Tag 40: nach Osten */
    {
      const a = k40.t;
      bande(a, X1, XE2, -3.7, 0.35, 0, PC, 0.5, 1);
      bande(a, X1, XE2, 0.35, KN, 0, P, 0.5, 2);
      rebord(a, ligne(X1, XE2, 0.35), -0.02, 0.16, 0.05, '#cdbf9f', 1.3);
      bande(a, X1, XE2, KN, KS, EAU, C.eau, 0.9, 4);
      const e = wq(XE2, -3.7);
      const R = arrondi([e, [34.2, 0.5, 2], [32.5, -7.5, 3], [26.5, -13.2, 4], [X1, -13.2]]);
      dalle(a, [...ligne(X1, XE2, -3.7), ...R.slice(1)], 0, HOF, 0.9, 1);
      tranche(a, [...R.slice().reverse(), wq(XE2, KN)], unter);
      fluss(k40, XE2, EAU, true);
      const s0 = wq(XE2, KS);
      const S4 = arrondi([s0, [24.3, 18.4, 2], [20.6, 21.4, 3], [12.9, Z1]]);
      dalle(a, [...ligne(X1, XE2, KS), ...S4.slice(1), ...SK.slice(1, 10).reverse()], 0, PC, 0.8, 1);
      tranche(a, S4, unter);
    }
    /* Tag 100: Hafenbecken und Garten */
    {
      const a = k100.t;
      bande(a, XW2, XW, -3.7, KN, 0, P, 0.6, 2);
      bande(a, XW2, XW, KN, KS, EAU2, C.eau, 0.9, 4);
      fluss(k100, XW2, EAU2, false);
      const R = arrondi(
        [wq(XW2, KN), wq(XW2, -3.7), wq(XW, -3.7), wq(XW, -11.5)].map((p, i) => [p[0], p[1], i === 1 ? 2.5 : 0] as [number, number, number]),
      );
      dalle(a, [...ligne(XW2, XW, KN), wq(XW, -3.7), ...R.slice(1, -2).reverse()].slice(0, 0), 0, P, 1, 2);
      tranche(a, [wq(XW2, KN), wq(XW2, -3.7), wq(XW, -3.7), WA], unter);
      const g0 = wq(XW2, KS);
      const G = arrondi([g0, [-17.4, 33.6, 3], [0.6, 33.6, 4], [0.6, Z1]]);
      const GP: Pt[] = [...ligne(XW, XW2, KS), ...G.slice(1), ...SK.slice(9, -1)];
      dalle(a, GP, 0, '#a9bd86', 0.8, 3);
      tranche(a, G.slice().reverse().slice(0), unter);
      this.garten = G;
    }
    /* Nach einem Jahr: der Hügel dahinter */
    {
      const a = k365.t;
      const R = arrondi([
        [-25.2, -16.4],
        [-27.5, -28, 5],
        [-21, -41.5, 6],
        [7, -41.5, 4],
        [7, -26],
      ]);
      const inn = nah.slice(0, 16);
      dalle(a, [...R.slice(1), ...inn.slice().reverse()], HY, '#a9bd86', 0.9, 3);
      tranche(a, R, unter);
      tranche(a, R, oben);
    }
  }
  protected garten: Pt[] = [];

  /* ---- Unser Ufer ------------------------------------------------------------------------------------------- */
  protected nord(Q: Record<JeuId, Parameters<typeof affichette>[1]>) {
    const V = this.V;
    const { k, k10, k40, k100, k365 } = this.lots();
    const t = k.t;
    const alle = [k, k10, k40, k100, k365, V.a(1, 10)];
    let hm = 4;
    V.dans(alle, { x: 1.1, z: -3 }, () => {
      const m = maison(V, { chambre: 9.6 });
      this.top = m.top;
      hm = m.h0;
      balconFleuri(V, k, 9.2, m.h0 + 0.05, 0.86);
    });
    V.dans([k], { x: 10.6, z: -3 }, () =>
      immeuble(V, {
        w: 9,
        d: 7.8,
        h0: 3.75,
        he: 2.9,
        etages: 3,
        nx: 5,
        mur: '#f0cba6',
        entour: '#fbeeda',
        volets: C.greenLight,
        toit: '#8a97b4',
        hToit: 2.3,
        folges: 15,
        coteD: 'nu',
        luc: [{ x: -2.7, lueur: 0.9 }, { x: 0 }, { x: 2.7, lueur: 0.9 }],
        chem: [
          [-3, -4, 3],
          [2.8, -4.6, 4],
        ],
        garde: 'croix',
        rdc: (q) => {
          q.t.dans({ x: -2.13 }, () => q.verre.dans({ x: -2.13 }, () => boulangerie(V, q, 4.7, 3.75)));
          q.t.dans({ x: 2.42 }, () => q.verre.dans({ x: 2.42 }, () => fleuriste(V, q, 4.1, 3.75)));
        },
      }),
    );
    escalier(k, -5.4, -4.0, -12.4, 0, HY, 2.9, { lampes: true });
    /* der Keil neben der Treppe ist ein kleiner Terrassengarten */
    {
      const beet = (x: number, z: number, w: number, d: number, h: number) => {
        t.boite(x, 0, z, w, h, d, '#d9c89f', { b: 0.03 });
        t.boite(x, 0.02, z, w - 0.24, h, d - 0.24, '#8a6a4c');
      };
      beet(-8.3, -6.1, 1.7, 1.5, 0.6);
      beet(-9.3, -8.6, 3.0, 2.0, 1.3);
      cypres(t, -9.9, -8.7, 4.4, 0.6, 1.3);
      cypres(t, -8.6, -9.0, 3.6, 0.52, 1.3);
      buisson(t, -8.5, -6.2, 0.55, VERT.olive, 0.6, C.rose);
      buisson(t, -7.8, -5.9, 0.38, VERT.frene, 0.6);
      fleurs(t, -8.9, 1.3, -7.9, 2.0, 0.4, 'lavande', 24);
    }
    for (const lx of [-2.6, 1.0, 4.4]) lampe(k, lx, 2.5, -0.3, 5.0, '#ffd27e', 0.8);
    for (const lx of [-2.2, 1.1, 4.4]) lampe(k, lx, 4.5, -0.5, 3.0, '#ffe2ac', 1.0);
    this.plier2(alle, () => {
      colonne(
        k,
        CX,
        CZ,
        0.45,
        JEUX.map((j) => Q[j]),
      );
      affichette(k, Q.service, 5.78, 2.05, -2.9, 0.95);
      for (const [x, z] of [
        [-4.45, 2.95],
        [8.6, 2.95],
        [14.6, 2.95],
      ])
        lanterne(k, x, z, { r: 5.6 });
      feuillu(t, 11.2, 1.75, { h: 3.0, r: 1.5, pied: 'grille', c: VERT.tilleul });
      for (let i = 0; i < 4; i++) borne(t, 0.4 + i * 1.5, 3.0);
      for (const [x, z, q] of TABLES) {
        gueridon(t, x, z, { sur: x < 1 ? ['cafe', 'croissant'] : x < 5 ? ['jus', 'journal'] : ['carafe'], r: 0.5 });
        chaise(t, x, z - 0.86, 0, C.red);
        chaise(t, x + q * 0.86, z - 0.06, (-q * Math.PI) / 2, C.red);
        t.avec({ lueur: 1, gloss: 0.6 }, () => t.boite(x + q * 0.2, 0.8, z + 0.24, 0.09, 0.12, 0.09, '#f6c56a', { b: 0.03 }));
        k.lampes.push({ p: t.monde(x + q * 0.2, 1.05, z + 0.3), c: '#ffb45e', r: 2.6, f: 0.62 });
      }
      for (const [x, y, z, r, f] of [
        [0.4, 2.3, 1.9, 5.0, 0.62],
        [3.9, 2.3, 1.7, 4.8, 0.55],
      ])
        k.lampes.push({ p: t.monde(x, y, z), c: '#ffbf78', r, f });
      ardoise(V, k, 0.98, -0.75, 0.25);
      for (const s of [-1, 1]) plante(t, 1.98 + s * 0.98, 0, -2.45, 'laurier', 1.05, C.red);
      plante(t, -4.0, 0, -2.5, 'boule', 1.2, C.red);
      plante(t, -2.05, 0, -2.6, 'boule', 1.2, C.red);
      boiteLettres(k, 7.35, -2.55, 0);
      banc(t, 13.2, 1.0, 0, { c: C.green });
      charrette(k10, 8.5, 0.2, -0.2);
      for (const [c, q] of [
        ['rouge', C.red],
        ['bleu', C.blue],
        ['jaune', C.yellow],
      ] as const)
        V.part(k, `velo-${c}`, { x: -3.95, z: -1.5, ry: 0.3 }, (p) => velo(p.t, 0, 0, 0, 0, q, { panier: 'pain', rz: 0 }), 10);
      chevalet(k10, 6.95, 2.78, 0.5);
      point(k10, 'chevalet', 6.15, 0, 2.15);
      for (let i = 0; i < 2; i++) bouquiniste(k40, 10.4 + i * 2.1, 2.95, Math.PI, i);
      guirlande(k40, [-2.75, 3.7, -2.7], [-4.45, 3.5, 2.95], 9, 0.5);
      guirlande(k40, [6.55, 3.75, -2.6], [8.6, 3.5, 2.95], 9, 0.5);
      guirlande(k100, [-4.45, 3.5, 2.95], [8.6, 3.5, 2.95], 22, 0.9);
      guirlande(k365, [8.6, 3.5, 2.95], [14.6, 3.5, 2.95], 11, 0.5);
      {
        const a = k10.t;
        pot(a, 1.12, 0, 3.12, 0.15, 0.24, C.terre);
        fleurs(a, 1.12, 0.22, 3.12, 0.24, 0.22, 'geranium', 9);
        pot(a, 1.56, 0, 3.16, 0.12, 0.19, C.blue);
        fleurs(a, 1.56, 0.17, 3.16, 0.18, 0.18, 'marguerite', 7);
        const b = k40.t;
        b.boite(2.75, 0, 3.12, 1.5, 0.3, 0.32, C.greenDark, { b: 0.03 });
        fleurs(b, 2.75, 0.28, 3.12, 1.4, 0.24, 'lavande', 26);
        fleurs(b, 2.75, 0.26, 3.24, 1.4, 0.1, 'rose', 12);
        const c = k100.t;
        c.boite(0.0, 0, 3.14, 1.2, 0.26, 0.3, C.greenDark, { b: 0.03 });
        fleurs(c, 0.0, 0.24, 3.14, 1.1, 0.22, 'rose', 20);
        c.avec({ vent: 0.15 }, () => {
          for (let i = 0; i < 190; i++) {
            const u = c.r();
            const x = -2.2 + u * 6.4;
            const l = 0.22 + 0.46 * (0.5 + 0.5 * Math.sin(u * 19 + 1.2));
            const v = c.r();
            const y = 0.1 - v * l;
            const q = 0.06 + c.r() * 0.05;
            c.boule(x, y, KN + 0.06 + (1 - v) * 0.06, q * 1.35, q, q * 0.6, i % 4 ? C.green : C.arbre2, { n: 6 });
            if (i % 5 === 0) c.boule(x + 0.02, y + 0.02, KN + 0.15, 0.055, 0.052, 0.045, i % 15 ? C.rose : C.red, { n: 7 });
          }
        });
      }
      {
        const a = k40.t;
        gueridon(a, T4[0], T4[1], { sur: ['cafe', 'croissant'], r: 0.5 });
        chaise(a, T4[0], T4[1] - 0.86, 0, C.yellow);
        chaise(a, T4[0] + 0.86, T4[1] - 0.06, -Math.PI / 2, C.yellow);
        a.avec({ lueur: 1, gloss: 0.6 }, () => a.boite(T4[0] + 0.2, 0.8, T4[1] + 0.24, 0.09, 0.12, 0.09, '#f6c56a', { b: 0.03 }));
        k40.lampes.push({ p: a.monde(T4[0] + 0.2, 1.05, T4[1] + 0.3), c: '#ffb45e', r: 2.6, f: 0.62 });
      }
    });
    /* Brücken sind gerade: nicht mit dem Kai verbiegen, sonst laufen sie drüben spitz zu */ passerelle(t, -5.4, 0.02, 7.2, 8.4, {
      h: 1.75,
      w: 1.8,
      ry: Math.PI / 2,
    });
    linge(k10.t, [-6.7, 4.6, -6.2], [-4.0, 4.9, -6.0], 5);
    linge(k40.t, [-6.7, 6.6, -9.4], [-4.0, 6.9, -9.2], 5);
    V.part(k, 'napoleon', { x: 0.4, y: EAU, z: 5.4 }, (q) => canard(q.t, { s: 1.75, fin: true }));
    V.part(k, 'barque', { x: 5.2, y: EAU, z: 4.6 }, (q) => barque(q.t, C.red));
    V.part(k, 'balade', { x: 5.2, y: EAU, z: 7.6 }, (q) =>
      peniche(q, 0, 0, 0, 0, C.green, { l: 6.6, plantes: false, nom: 'L’Hirondelle', toit: C.cream }),
    );
    /* Hof hinter dem Haus: ab Tag 10 geht das Tor auf */
    {
      const HK = [t, k10.t, k40.t, k100.t, k365.t, V.a(1, 10).t];
      HK.forEach((q) => {
        q.clarte = 0.2;
      });
      dalle(
        t,
        [
          [0.2, -16.9],
          [15.2, -16.9],
          [15.2, -11.4],
          [0.2, -11.4],
        ],
        0.014,
        '#efe5cd',
        0.7,
        2,
      );
      feuillu(t, 1.9, -14.9, { h: 2.6, r: 1.5, pied: 'terre', c: VERT.frene, fleurs: C.rose });
      banc(t, 9.4, -12.1, 0, { c: C.steel });
      t.boite(6.6, 0, -16.6, 6.4, 0.42, 0.6, C.stone, { b: 0.04, s: 1 });
      fleurs(t, 6.6, 0.42, -16.55, 6.1, 0.46, 'lavande', 54);
      t.dans({ x: 11.2, z: -16.93 }, () => lierre(t, 0, 0, 3.4, 4.4, 150, { fleurs: C.rose }));
      linge(k10.t, [1.2, 3.3, -11.7], [7.2, 3.5, -16.9], 7);
      pot(k10.t, 3.2, 0, -12.0, 0.2, 0.34, C.terre);
      fleurs(k10.t, 3.2, 0.3, -12, 0.3, 0.3, 'geranium', 12);
      const q = k40.t;
      q.boite(5.0, 0.7, -14.0, 2.7, 0.07, 1.0, C.woodLight, { b: 0.02 });
      q.boite(5.0, 0.775, -14.0, 2.2, 0.012, 0.42, C.cream, {});
      for (const s of [-1, 1]) {
        q.boite(5.0 + s * 1.1, 0, -14.0, 0.09, 0.7, 0.8, C.wood, { b: 0.015 });
        for (const u of [-0.75, 0.75]) chaise(q, 5 + u, -14 + s * 0.85, s > 0 ? Math.PI : 0, s > 0 ? C.yellow : C.steel);
      }
      pot(q, 5.0, 0.785, -14, 0.09, 0.16, C.blue);
      fleurs(q, 5.0, 0.93, -14, 0.2, 0.18, 'marguerite', 8);
      guirlande(k40, [0.9, 3.5, -11.6], [9.6, 3.8, -16.9], 13, 0.55);
      guirlande(k40, [9.6, 3.8, -16.9], [14.8, 3.9, -11.3], 7, 0.4);
      const g = k100.t;
      for (let i = 0; i < 3; i++) {
        g.boite(12.9, 0, -12.6 - i * 1.35, 2.2, 0.36, 0.95, C.wood, { b: 0.03 });
        fleurs(g, 12.9, 0.36, -12.6 - i * 1.35, 1.9, 0.7, (['herbes', 'marguerite', 'geranium'] as const)[i], 26);
      }
      HK.forEach((h) => {
        h.clarte = 0;
      });
    }
    {
      const v = reclame(V.im);
      k.t.dans({ x: 15.1 + 0.02, y: 6.2, z: -7.0, ry: Math.PI / 2 }, () => V.im.poser(k.t, v, 0, 0, 0.0, 5.0, 6.33));
      const r = fresque(V.im);
      k100.t.dans({ x: -3.9 - 0.02, y: 8.4, z: -7.2, ry: -Math.PI / 2 }, () => {
        k100.t.boite(0, -3.45, 0.02, 4.1, 6.9, 0.05, C.cream, { b: 0.02 });
        V.im.poser(k100.t, r, 0, 0.0, 0.05, 3.9, 6.7);
      });
    }
  }
  /* ---- Der Bogen im Westen: Druckerei, rosa Haus, Schleuse ---------------------------------------------------- */
  protected ouest(Q: Record<JeuId, Parameters<typeof affichette>[1]>) {
    const V = this.V;
    const { k, k10, k40, k100, k365 } = this.lots();
    const t = k.t;
    const alle = [k, k10, k40, k100, k365];
    V.dans([k], lage(-10.2, -3), () => {
      imprimerie(V, k, 8.3, 7.4, 5.3);
      affichette(k, Q.coquilles, 3.5, 2.05, 0.07, 1.2);
    });
    const vor = V.a(1, 10);
    V.dans([k, k10, k40, k100, vor], lage(-17.2, -3), () => {
      immeuble(V, {
        w: 6.8,
        d: 6.6,
        h0: 3.75,
        he: 2.75,
        etages: 3,
        nx: 3,
        mur: '#f6b19c',
        entour: '#fdf0e4',
        volets: '#8fb9a6',
        toit: '#8a97b4',
        hToit: 2.4,
        folges: 9,
        rond: true,
        luc: [
          { x: -1.5, lueur: 0.9 },
          { x: 1.5, lueur: 0.85 },
        ],
        chem: [[-1.9, -3.2, 3]],
        garde: 'rond',
        rdc: () => {},
      });
      V.dans([vor], { z: 0.01 }, () => {
        const q = vor.t;
        q.mur(6.8, 3.75, [], '#f6b19c', { ep: 0.2 });
        for (const x of [-1.9, 1.9]) {
          q.boite(x, 0.9, -0.02, 1.35, 1.75, 0.1, '#fbe6d8', { b: 0.03 });
          q.avec({ gloss: 0.85, lueur: 0.9 }, () =>
            q.pan([x - 0.5, 1.05, 0.06], [x + 0.5, 1.05, 0.06], [x + 0.5, 2.5, 0.06], [x - 0.5, 2.5, 0.06], '#8ba2ba'),
          );
          q.boite(x, 1.02, 0.07, 0.06, 1.5, 0.05, C.cream);
          q.boite(x, 1.8, 0.07, 1.0, 0.05, 0.05, C.cream);
          for (const s of [-1, 1]) q.boite(x + s * 0.85, 1.0, 0.04, 0.5, 1.58, 0.06, C.green, { b: 0.015 });
          q.boite(x, 0.62, 0.16, 1.3, 0.2, 0.26, C.greenDark, { b: 0.03 });
          fleurs(q, x, 0.82, 0.16, 1.2, 0.2, 'geranium', 15);
        }
        q.boite(0, 0, 0.0, 1.5, 2.95, 0.14, '#fbe6d8', { b: 0.04 });
        q.boite(0, 0, 0.06, 1.15, 2.6, 0.1, C.green, { b: 0.03 });
        for (const s of [-1, 1]) {
          q.boite(s * 0.28, 0.25, 0.12, 0.38, 0.8, 0.04, mele(C.green, '#fff6e2', 0.14), { b: 0.015 });
          q.boite(s * 0.28, 1.25, 0.12, 0.38, 1.1, 0.04, mele(C.green, '#fff6e2', 0.14), { b: 0.015 });
        }
        q.boite(0, 0, 0.35, 1.7, 0.1, 0.6, C.stone, { b: 0.03 });
        lampe(vor, 0, 2.9, 0.9, 4.4, '#ffc267', 1);
      });
      V.dans([k10], { z: 0.02 }, () => boutique(V, k10, 6.4, 3.75));
    });
    this.plier2(alle, () => {
      /* mein Baum */ {
        const s = V.a(10, 40);
        const m = V.a(40, 100);
        const g = V.a(100, 365);
        const gg = V.a(365);
        this.plier2([s, m, g, gg], () => {
          t.boite(AX, 0, AZ, 1.7, 0.09, 1.7, C.stone, { b: 0.03 });
          t.boite(AX, 0.02, AZ, 1.4, 0.09, 1.4, '#8a6a4c', { b: 0.02 });
          point(k, 'arbre', AX, 0.1, AZ);
          s.t.tube(
            [
              [AX, 0.1, AZ],
              [AX + 0.02, 1.15, AZ],
            ],
            0.03,
            C.woodDark,
            6,
            0.016,
          );
          s.t.cyl(AX + 0.16, 0.1, AZ + 0.02, 0.02, 1.2, C.woodLight, 6);
          s.t.tube(
            [
              [AX + 0.16, 0.8, AZ + 0.02],
              [AX + 0.02, 0.82, AZ],
            ],
            0.013,
            C.red,
            4,
          );
          s.t.avec({ vent: 0.5 }, () => {
            for (let i = 0; i < 18; i++) {
              const a = i * 2.4;
              s.t.boule(AX + Math.cos(a) * 0.22, 0.8 + (i / 18) * 0.55, AZ + Math.sin(a) * 0.22, 0.11, 0.05, 0.08, i % 3 ? C.arbre2 : '#b6cc98', {
                n: 7,
              });
            }
          });
          feuillu(m.t, AX, AZ, { h: 1.7, r: 0.9, y: 0.1, c: VERT.tilleul, fleurs: C.cream });
          feuillu(g.t, AX, AZ, { h: 2.6, r: 1.55, y: 0.1, c: VERT.tilleul, fleurs: C.cream });
          feuillu(gg.t, AX, AZ, { h: 3.1, r: 2.05, y: 0.1, c: VERT.tilleul, fleurs: C.cream, lumieres: true });
          lampe(gg, AX, 3.0, AZ, 5, '#ffd27a', 0.9);
        });
        const q = k100;
        q.t.dans({ x: AX, z: AZ }, () => {
          for (let i = 0; i < 6; i++)
            q.t.dans({ ry: (i / 6) * 6.2832 }, () => {
              q.t.boite(0, 0.42, 1.02, 1.08, 0.06, 0.34, C.woodLight, { b: 0.02 });
              q.t.boite(0, 0, 1.02, 0.08, 0.42, 0.26, C.greenDark, { b: 0.015 });
            });
        });
      }
      for (const x of [-10.9, -17.0, -22.6]) lanterne(k, x, 2.95, { r: 5.8 });
      feuillu(t, -14.0, 2.0, { h: 3.0, r: 1.35, pied: 'grille' });
      feuillu(t, -21.9, 0.2, { h: 3.1, r: 1.5, pied: 'grille', c: VERT.frene });
      banc(t, -19.2, 1.8, 0, { c: C.green });
      banc(t, -11.8, 1.6, Math.PI, { c: C.green });
      for (let i = 0; i < 4; i++) borne(t, -12.9 - i * 1.1, 3.0);
      plante(t, -8.1, 0, -2.4, 'laurier', 1.2, C.redDark);
      affichette(k, Q.canal, -20.7, 1.45, -0.75, 1.2, 0.1, { pied: true });
      porteEcluse(t, -17.6, -2.6, (KN + KS) / 2, KS - KN, 2.75, 0.0);
      porteEcluse(t, -23.3, -2.6, (KN + KS) / 2, KS - KN, 2.75, 0.62);
      V.part(k, 'marche', { x: -12.9, z: 0.7 }, (q) => {
        etal(q, -1.5, 0, 0, C.red, C.cream, ['tomate', 'orange', 'salade', 'citron', 'pomme', 'pomme']);
        etal(q, 1.55, 0.1, 0, C.blue, C.cream, ['pain', 'pomme', 'citron', 'salade', 'orange', 'pain']);
      });
      massif(k10.t, -19.3, -0.9, 2.2, 0.7, ['geranium', 'marguerite'], 0);
      guirlande(k100, [-10.9, 3.5, 2.95], [-17, 3.5, 2.95], 11, 0.6);
      /* Hafenbecken ab Tag 100 */
      peniche(k100, -28.4, EAU2, 5.1, 0.02, C.blue, { l: 8.6, plantes: true, nom: 'La Patience' });
      peniche(k100, -34.2, EAU2, 8.9, 0.02, C.redDark, { l: 7.0, plantes: true, nom: 'Bon Vent' });
      lanterne(k100, -27.0, 2.9, { r: 5.8 });
      lanterne(k100, -34.5, 2.9, { r: 5.8 });
      feuillu(k100.t, -30.6, 0.1, { h: 3.0, r: 1.5, pied: 'grille' });
      feuillu(k100.t, -35.6, -0.6, { h: 2.8, r: 1.4, pied: 'grille', c: VERT.tilleul });
      banc(k100.t, -32.8, 1.4, 0, {});
      haie(k100.t, -24.6, -2.9, -37, -2.9, 0.9, 0.6);
      guirlande(k100, [-27, 3.5, 2.9], [-34.5, 3.5, 2.9], 13, 0.7);
      for (const [x, c] of [
        [-26.0, C.terre],
        [-31.6, C.steel],
      ] as const) {
        pot(k100.t, x, 0, 2.95, 0.22, 0.36, c);
        fleurs(k100.t, x, 0.32, 2.95, 0.34, 0.34, 'geranium', 12);
      }
    });
  }
  /* ---- Das andere Ufer ---------------------------------------------------------------------------------------- */
  protected sud(Q: Record<JeuId, Parameters<typeof affichette>[1]>) {
    const V = this.V;
    const { k, k10, k40, k100 } = this.lots();
    const t = k.t;
    V.dans([k], { x: 8.4, z: 17.0 }, () => gare(V, k, 11.2, 4.7, LIGNES));
    V.dans([k], { x: -0.35, z: 16.8 }, () => consigne(V, k, 5.0, 3.6));
    affichette(k, Q.valises, 2.55, 1.75, 17.02, 1.15);
    this.metro(k);
    for (const [x, z, h, r, c] of [
      [-5.9, 13.6, 2.4, 1.15, VERT.platane],
      [-8.2, 18.9, 2.5, 1.25, VERT.frene],
      [-4.5, 18.9, 2.3, 1.1, VERT.tilleul],
    ] as const)
      feuillu(t, x, z, { h, r, c });
    kiosque(k, -6.35, 19.3, 0.25);
    banc(t, -6.2, 15.1, 0, {});
    fontaine(t, 0.6, 12.45);
    wiese(t, [
      [-7.2, 17.6],
      [-5.2, 17.4],
      [-7.9, 17.1],
      [-4.0, 17.3],
      [-4.6, 14.2],
      [-6.5, 14.4],
    ]);
    banc(t, 4.2, 11.98, Math.PI, {});
    banc(t, 6.2, 11.98, Math.PI, {});
    lanterne(k, -2.95, 12.7, { r: 5.6 });
    lanterne(k, 14.9, 18.6, { r: 5.6 });
    lanterne(k, 1.7, 19.6, { r: 5.6 });
    metroBouche(k, 4.4, 19.7, 0);
    massif(t, 11.9, 19.3, 3.4, 0.9, ['geranium', 'marguerite', 'geranium', 'lavande'], 0);
    banc(t, 11.9, 18.5, 0, {});
    for (const x of [-2.1, 2.5]) {
      pot(t, x, 0, 12.8, 0.24, 0.4, C.greenDark);
      buisson(t, x, 12.8, 0.3, VERT.frene, 0.34, C.rose);
    }
    massif(k10.t, -7.0, 16.0 - 2.9, 0.01, 0.01, ['rose'], 0);
    void k40;
    void k100;
  }
  /* ---- Hügel ---------------------------------------------------------------------------------------------------- */
  protected colline(Q: Record<JeuId, Parameters<typeof affichette>[1]>) {
    const V = this.V;
    const { k, k10, k40, k100 } = this.lots();
    const t = k.t;
    V.dans([k], { x: -12.6, y: HY, z: -17.4, ry: 0.3 }, () => {
      theatre(V, k, 10.4, 7.4);
      affichette(k, Q.trou, 4.6, 2.0, 0.1, 1.3);
    });
    V.dans([k], { x: 7.4, y: HY, z: -18.4 }, () =>
      immeuble(V, {
        w: 11.4,
        d: 6.4,
        h0: 1.0,
        he: 2.85,
        etages: 3,
        nx: 5,
        mur: '#d9c7dd',
        entour: '#f6edf4',
        volets: C.steel,
        toit: '#8a97b4',
        hToit: 2.2,
        folges: 6,
        luc: [{ x: -3.6 }, { x: 0, lueur: 0.9 }, { x: 3.6, lueur: 0.8 }],
        chem: [
          [-4, -3, 4],
          [3.6, -3.6, 3],
        ],
        garde: 'rond',
      }),
    );
    affichette(k, Q.toits, -2.35, this.top + 1.05, -7.05, 0.95, 0, {});
    for (let i = 0; i < this.hang.length - 1; i++) {
      const a = this.hang[i];
      const b = this.hang[i + 1];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (Math.abs(a[1] + 12.4) < 0.01 && Math.abs(b[1] + 12.4) < 0.01) {
        t.dans({ x: -7.25, y: HY + 0.1, z: -12.55 }, () => ferronnerie(t, -0.3, 0.3, 0, 0, 0.95, { motif: 'rond' }));
        continue;
      }
      t.dans({ x: (a[0] + b[0]) / 2, y: HY + 0.1, z: (a[1] + b[1]) / 2, ry: -Math.atan2(b[1] - a[1], b[0] - a[0]) }, () =>
        ferronnerie(t, -l / 2, l / 2, 0, 0, 0.95, { motif: 'rond' }),
      );
    }
    feuillu(t, -1.2, -20.4, { h: 3.2, r: 1.9, y: HY, c: VERT.platane });
    feuillu(t, -3.4, -23.6, { h: 2.9, r: 1.6, y: HY, c: VERT.frene });
    feuillu(t, 14.2, -23.9, { h: 2.4, r: 1.2, y: HY, c: VERT.tilleul });
    feuillu(t, -20.2, -9.6, { h: 2.9, r: 1.6, y: HY, c: VERT.tilleul });
    feuillu(t, -23.6, -5.2, { h: 2.7, r: 1.5, y: HY, c: VERT.platane });
    feuillu(t, -23.2, -13.4, { h: 3.0, r: 1.7, y: HY, c: VERT.frene });
    feuillu(t, -19.5, -20.6, { h: 2.7, r: 1.5, y: HY, c: VERT.platane });
    cypres(t, -6.5, -24.2, 4.6, 0.6, HY);
    cypres(t, -5.3, -24.6, 3.9, 0.52, HY);
    banc(t, -1.1, -18.3, 0, { y: HY });
    banc(t, -19.4, -7.6, 0.45, { y: HY });
    lanterne(k, 0.6, -18.0, { y: HY, r: 5.6 });
    lanterne(k, -8.8, -13.4, { y: HY, r: 5.6 });
    lanterne(k, -18.4, -9.0, { y: HY, r: 5.6 });
    buisson(t, -17.3, -12.6, 0.6, VERT.olive, HY, C.rose);
    buisson(t, -18.5, -13.3, 0.5, VERT.frene, HY);
    haie(t, -14.5, -24.9, -7.4, -24.9, 0.9, 0.6, VERT.frene, HY);
    wiese(
      t,
      [
        [-21.4, -8],
        [-22.6, -10.2],
        [-20.4, -12],
        [-24, -8.6],
      ],
      HY,
    );
    void k10;
    void k40;
    void k100;
  }
  /* ---- Tag 40: die neue Straße im Osten --------------------------------------------------------------------------- */
  protected est() {
    const V = this.V;
    const { k40, k100, k365 } = this.lots();
    const t = k40.t;
    const V2 = V.a;
    V.a = ((de = 1, a = 9999, art?: 'ohne') => V2.call(V, Math.max(40, de), a, art)) as typeof V.a;
    V.dans([k40], lage(22.9, -3), () =>
      immeuble(V, {
        w: 8.2,
        d: 7.4,
        h0: 3.75,
        he: 2.85,
        etages: 3,
        nx: 4,
        mur: '#cddad6',
        entour: '#f4f4ea',
        volets: '#c9684c',
        toit: '#8a97b4',
        hToit: 2.3,
        luc: [{ x: -2.2, lueur: 0.9 }, { x: 0.2 }, { x: 2.5, lueur: 0.9 }],
        chem: [
          [-2.6, -3.6, 3],
          [2.4, -4, 3],
        ],
        garde: 'croix',
        rdc: (q) => meubles(V, q, 8.0, 3.75),
      }),
    );
    V.dans([k40], { x: 18.45, z: 7.45, ry: -0.0925 }, () => pontPierre(k40, 0, -4.87, 4.87, 2.9));
    V.a = V2;
    this.plier2([k40, k100, k365], () => {
      for (const x of [17.2, 26.7, 31.4]) lanterne(k40, x, 2.95, { r: 5.8 });
      feuillu(t, 27.9, -0.6, { h: 3.0, r: 1.5, pied: 'grille', c: VERT.platane });
      feuillu(t, 31.2, 0.2, { h: 3.1, r: 1.45, pied: 'grille', c: VERT.tilleul });
      banc(t, 29.5, 1.2, 0, { c: C.blue });
      haie(t, 27.4, -3.0, 32.6, -3.0, 0.9, 0.6);
      for (let i = 0; i < 4; i++) borne(t, 22.4 + i * 1.3, 3.0);
      plante(t, 18.6, 0, -2.3, 'laurier', 1.1, C.blue);
      plante(t, 27.3, 0, -2.3, 'laurier', 1.1, C.blue);
      pot(t, 25.3, 0, 2.9, 0.24, 0.38, C.terre);
      fleurs(t, 25.3, 0.34, 2.9, 0.36, 0.36, 'rose', 12);
      guirlande(k100, [17.2, 3.5, 2.95], [26.7, 3.5, 2.95], 15, 0.7);
    });
    /* die Gasse zum Hof */
    feuillu(t, 17.2, -8.4, { h: 2.9, r: 1.35, pied: 'terre', c: VERT.frene, fleurs: C.cream });
    banc(t, 17.5, -5.6, 0.1, { c: C.green });
    guirlande(k40, [15.2, 4.6, -3.4], [19.0, 4.8, -2.7], 7, 0.35);
    guirlande(k40, [15.2, 4.9, -7], [20.2, 5.0, -6], 8, 0.4);
    haie(t, 17.2, -12.5, 25.5, -12.5, 1.1, 0.6);
    cypres(t, 21.4, -11.3, 4.2, 0.55);
    cypres(t, 22.8, -11.6, 3.6, 0.48);
    for (const [x, z, r] of [
      [16.0, -4.4, 0.24],
      [16.1, -5.2, 0.2],
    ] as const) {
      pot(t, x, 0, z, r, r * 1.6, C.terre);
      fleurs(t, x, r * 1.5, z, r * 1.5, r * 1.5, 'lavande', 12);
    }
    /* kleiner Platz am anderen Ufer */
    feuillu(t, 18.4, 15.2, { h: 3.0, r: 1.5, pied: 'grille', c: VERT.platane });
    feuillu(t, 21.9, 17.6, { h: 2.8, r: 1.35, pied: 'grille', c: VERT.tilleul });
    banc(t, 20.2, 18.6, -0.4, {});
    lanterne(k40, 17.6, 19.3, { r: 5.6 });
    for (const [x, z, a] of [
      [18.2, 17.4, 0.2],
      [20.3, 16.4, 1.2],
    ] as const) {
      gueridon(t, x, z, { sur: ['jus'], r: 0.46 });
      chaise(t, x - 0.8, z, Math.PI / 2 + a * 0.2, C.blue);
      chaise(t, x + 0.8, z + 0.1, -Math.PI / 2, C.blue);
    }
    massif(t, 18.9, 20.1, 2.6, 0.8, ['lavande', 'rose', 'marguerite'], 0);
    {
      const g = k365;
      manege(V, g, 0, 0, { nom: 'rien', de: 99999, s: 0.01 });
      void g;
    }
    V.part(
      k40,
      'marche-place',
      { x: 16.9, z: 14.0, ry: 0 },
      (q) => {
        etal(q, 0, 0, 0, C.green, C.cream, ['orange', 'citron', 'pomme', 'salade', 'tomate', 'pain']);
      },
      40,
    );
  }
  /* ---- Tag 100: der Garten im Süden ---------------------------------------------------------------------------------- */
  protected jardin() {
    const V = this.V;
    const { k100, k365 } = this.lots();
    const t = k100.t;
    const weg = (p: Pt[], w: number) => {
      for (let i = 0; i < p.length - 1; i++) {
        const a = p[i];
        const b = p[i + 1];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const nx = ((b[1] - a[1]) / l) * (w / 2);
        const nz = (-(b[0] - a[0]) / l) * (w / 2);
        dalle(
          t,
          [
            [a[0] + nx, a[1] + nz],
            [b[0] + nx, b[1] + nz],
            [b[0] - nx, b[1] - nz],
            [a[0] - nx, a[1] - nz],
          ],
          0.012 + i * 0.002,
          '#e2d5b4',
          0.8,
          6,
        );
      }
    };
    weg(
      [
        [-6.2, 20.6],
        [-6.4, 23.4],
        [-8.6, 25.6],
        [-9.4, 28.4],
      ],
      1.5,
    );
    weg(
      [
        [-9.4, 27.8],
        [-6, 30.6],
        [-1.2, 30.8],
      ],
      1.4,
    );
    weg(
      [
        [-8.4, 25.4],
        [-12.4, 24.6],
      ],
      1.3,
    );
    /* Teich */ {
      const n = 26;
      const P = (r: number): Pt[] =>
        Array.from({ length: n }, (_, i) => {
          const a = (i / n) * 6.2832;
          return [-3.5 + Math.cos(a) * r * 1.5 * (1 + 0.08 * Math.sin(a * 3)), 26.6 + Math.sin(a) * r * (1 + 0.1 * Math.cos(a * 2))];
        });
      dalle(t, P(2.15), 0.03, '#d9ccab', 0.7);
      dalle(t, P(1.85), 0.06, C.eau, 0.5, 4);
      for (let i = 0; i < 22; i++) {
        const p = P(2.05)[((i * 26) / 22) | 0];
        t.boule(p[0], 0.03, p[1], 0.2 + t.r() * 0.12, 0.13, 0.18, i % 3 ? '#cfc4ab' : '#bdb29a', { n: 7 });
      }
      for (const [x, z] of [
        [-4.6, 26.2],
        [-2.5, 27.3],
        [-3.3, 25.9],
        [-5.0, 27.1],
      ]) {
        t.tour(
          x,
          0.07,
          z,
          [
            [0, 0.01],
            [0.24, 0.01],
            [0.26, 0.03],
          ],
          '#86a566',
          10,
          { a0: 0.3, a1: 6 },
        );
      }
      t.boule(-2.5, 0.14, 27.3, 0.09, 0.07, 0.09, C.rose, { n: 8 });
      t.avec({ vent: 0.5 }, () => {
        for (let i = 0; i < 16; i++) {
          const x = -5.9 + t.r() * 0.9;
          const z = 26.2 + t.r() * 1.4;
          t.tube(
            [
              [x, 0, z],
              [x + 0.06, 1.0 + t.r() * 0.5, z],
            ],
            0.018,
            '#86a566',
            4,
          );
          if (i % 2) t.boule(x + 0.06, 1.25, z, 0.035, 0.12, 0.035, C.woodDark, { n: 5 });
        }
      });
    }
    V.part(k100, 'cygne', { x: -3.4, y: 0.06, z: 26.5 }, (q) => canard(q.t, { s: 0.95, fin: true }), 100);
    V.dans([k100], { x: -11.6, z: 30.6, ry: 0.5 }, () => serre(k100, 3.6, 4.2));
    for (const [x, z, h, r, c] of [
      [-14.6, 27.4, 3.0, 1.6, VERT.platane],
      [-0.9, 23.6, 2.7, 1.35, VERT.tilleul],
      [-10.8, 22.0, 2.6, 1.3, VERT.frene],
      [-5.6, 32.0, 2.5, 1.2, VERT.tilleul],
      [-0.8, 31.9, 2.8, 1.4, VERT.platane],
    ] as const)
      feuillu(t, x, z, { h, r, c });
    massif(t, -9.9, 23.6, 2.4, 0.9, ['rose', 'lavande', 'marguerite'], 0);
    massif(t, -2.6, 29.4, 3.2, 0.8, ['geranium', 'marguerite', 'lavande'], 0);
    massif(t, -7.1, 28.9, 1.6, 0.9, ['lavande', 'rose'], 0);
    banc(t, -6.6, 24.9, 0.7, {});
    banc(t, -3.2, 30.0 + 1.6, Math.PI, {});
    banc(t, -13.2, 24.9, 1.0, {});
    haie(t, -16.2, 32.4, -1.6, 32.8, 0.8, 0.6);
    haie(t, -0.2, 22.2, -0.2, 29.6, 0.8, 0.6);
    lanterne(k100, -7.9, 22.9, { r: 5.6 });
    lanterne(k100, -7.6, 29.9, { r: 5.6 });
    wiese(t, [
      [-13.2, 27.3],
      [-12.2, 26.2],
      [-1.4, 25.3],
      [-1.9, 24.3],
      [-4.2, 23.3],
      [-3.2, 22.7],
      [-8.9, 31],
      [-5.1, 29.2],
      [-14.2, 30.2],
      [-11, 25.9],
    ]);
    buisson(t, -12.9, 22.6, 0.6, VERT.olive, 0, C.cream);
    buisson(t, -1.0, 27.4, 0.55, VERT.olive, 0, C.rose);
    V.dans([k365], { x: 0, z: 0 }, () => manege(V, k365, -13.1, 21.6, { nom: 'manege', de: 365, s: 0.01 }));
  }
  /* ---- Nach einem Jahr: das kleine Viertel auf dem Hügel ---------------------------------------------------------------- */
  protected butte() {
    const V = this.V;
    const { k365 } = this.lots();
    const t = k365.t;
    const V2 = V.a;
    V.a = ((de = 1, a = 9999, art?: 'ohne') => V2.call(V, Math.max(365, de), a, art)) as typeof V.a;
    const terr = arrondi(
      [
        [-19.5, -31.5, 2],
        [4.4, -31.5, 2],
        [4.4, -39.4, 3],
        [-18.6, -39.6, 4],
      ],
      true,
    );
    dalle(t, terr, HY2, '#b4c68e', 0.9, 3);
    tranche(t, [...terr.slice().reverse(), terr[terr.length - 1]], [{ y0: K(HY), y1: K(HY2), c: '#d9c89f', motif: 5 }], 0.9);
    rebord(
      t,
      [
        [4.0, -31.4],
        [-19.0, -31.4],
      ],
      HY2 - 0.06,
      0.34,
      0.16,
      '#e3d8bf',
    );
    const y = (z: number) => HY + Math.max(0, Math.min(1, (-27.0 - z) / 4.4)) * (HY2 - HY - 0.5);
    for (let i = 0; i < 20; i++) {
      const a = -19 + i * 1.05;
      t.pan([a, y(-27), -27], [a + 1.05, y(-27), -27], [a + 1.05, y(-31.4), -31.4], [a, y(-31.4), -31.4], i % 2 ? '#a9bd86' : '#b1c48c', 0.9);
    }
    vigne(t, -17.8, 0.6, [-27.7, -28.7, -29.7, -30.7], y);
    V.dans([k365], { x: -14.2, y: HY2, z: -35.6, ry: 0.15 }, () => moulin(V, k365));
    V.dans([k365], { x: -6.8, y: HY2, z: -34.2 }, () => maisonnette(k365, 5.0, 4.2, '#f3dfa8', C.blue));
    V.dans([k365], { x: -1.0, y: HY2, z: -34.6, ry: -0.12 }, () => maisonnette(k365, 4.6, 4.0, '#e9b3a0', C.green, { fleurs: 'lavande', h: 4.9 }));
    escalier(k365, 2.6, -27.2, -31.5, HY, HY2, 2.2, {});
    lanterne(k365, 1.2, -32.6, { y: HY2, r: 5.4 });
    lanterne(k365, -10.2, -32.7, { y: HY2, r: 5.4 });
    banc(t, -9.3, -32.3, 0, { y: HY2 });
    banc(t, -16.9, -32.4, 0, { y: HY2 });
    cypres(t, -18.2, -37.4, 5.0, 0.6, HY2);
    cypres(t, -17.2, -38.2, 4.2, 0.52, HY2);
    cypres(t, 3.1, -37.6, 4.8, 0.58, HY2);
    feuillu(t, -9.9, -37.8, { h: 2.8, r: 1.5, y: HY2, c: VERT.frene });
    feuillu(t, 4.9, -28.6, { h: 2.6, r: 1.4, y: HY, c: VERT.tilleul });
    feuillu(t, -22.8, -24.4, { h: 2.9, r: 1.7, y: HY, c: VERT.platane });
    feuillu(t, -23.6, -30.4, { h: 2.7, r: 1.5, y: HY, c: VERT.tilleul });
    guirlande(k365, [1.2, HY2 + 3.5, -32.6], [-10.2, HY2 + 3.5, -32.7], 18, 1.0);
    linge(t, [-4.2, HY2 + 2.6, -35], [-3.4, HY2 + 2.7, -35.2], 2);
    wiese(
      t,
      [
        [-16, -33.6],
        [-12.4, -33],
        [-4, -33.2],
        [1.8, -34.4],
        [2.6, -35.8],
        [-8.6, -38.6],
      ],
      HY2,
    );
    V.a = V2;
  }
  /* ---- Bewegliches, Tiere ------------------------------------------------------------------------------------------- */
  protected vie() {
    const V = this.V;
    const k = V.a(1);
    V.part(k, 'chat', {}, (q) => chat(q.t, 'dort'));
    V.part(k, 'chat-assis', {}, (q) => chat(q.t, 'assis'));
    V.part(k, 'chien', {}, (q) => chien(q.t));
    for (let i = 0; i < 6; i++) V.part(k, `pigeon-${i}`, { x: i, z: 2 }, (q) => pigeon(q.t, i % 2 ? '#8b97ad' : '#a59e8f'));
    const o = ombrePapier(46, 48, 6, -3.62, { force: 0.24 });
    this.ombre = o;
    this.scene.add(o);
    this.lune = new THREE.Mesh(
      new THREE.CircleGeometry(9, 48),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uF: { value: 0 } },
        vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader:
          'varying vec2 v; uniform float uF; void main(){ float d=length(v); float q=1.-smoothstep(.415,.425,d); float h=exp(-max(d-.42,0.)*5.5)*.34*(1.-smoothstep(.8,1.,d)); float t=.035*(step(length(v-vec2(-.12,.1)),.09)+step(length(v-vec2(.13,-.08)),.06)+step(length(v-vec2(.02,.24)),.045)); gl_FragColor=vec4(vec3(.98,.9,.68)-t,max(q,h)*uF); }',
      }),
    );
    this.lune.position.set(-16, this.top + 8, -46);
    this.lune.renderOrder = -40;
    this.scene.add(this.lune);
  }
  protected ombre: THREE.Mesh | null = null;
  protected lune: THREE.Mesh | null = null;
  /** Unter dem Bahnhof: ein Bahnsteig der Métro, im Schnitt zu sehen. */
  protected metro(k: Chantier) {
    const t = k.t;
    const w = 11.5;
    const cx = 6.85;
    const H = 3.6;
    const o = [-3.7, 0, 3.7].map((x) => ({ x, y: 0.5, w: 3.1, h: 2.5, arc: 0.95 }));
    t.dans({ x: cx, y: -H, z: Z1 }, () => {
      t.mur(w, H, o, '#e0cb9d', { ep: 0.4, ebr: '#f4efe2', bas: '#b06c47', hBas: 0.5 });
      t.boite(0, H - 0.24, 0, w, 0.24, 0.05, '#bdb29a');
      for (const q of o) {
        const n = 11;
        const R2 = (q.w * q.w) / (8 * q.arc) + q.arc / 2;
        const cy = q.y + q.h - R2;
        const am = Math.asin(q.w / 2 / R2);
        for (let i = 0; i < n; i++) {
          const a = -am + (2 * am * (i + 0.5)) / n;
          t.dans({ x: q.x + Math.sin(a) * (R2 + 0.12), y: cy + Math.cos(a) * (R2 + 0.12), z: 0.02, rz: -a }, () =>
            t.boite(0, -0.13, 0, ((2 * am * R2) / n) * 0.93, 0.27, 0.09, i % 2 ? C.cream : '#efe3c8', { b: 0.02 }),
          );
        }
      }
      t.dans({ y: 0.42, z: -0.4 }, () =>
        t.avec({ clarte: 0.78, lueur: 0 }, () => {
          const L = w + 1;
          t.pan([-L / 2, 0, -3], [L / 2, 0, -3], [L / 2, 2.75, -3], [-L / 2, 2.75, -3], '#f6f1e4', 0.8);
          t.pan([-L / 2, 2.75, -3], [L / 2, 2.75, -3], [L / 2, 2.75, 0], [-L / 2, 2.75, 0], '#efe8d6', 1);
          for (let i = 0; i < 7; i++) t.boite(0, 0.35 + i * 0.3, -2.99, L, 0.018, 0.012, '#d9d0ba');
          t.boite(0, 1.95, -2.97, L, 0.12, 0.03, C.blue);
          t.boite(0, 0, -2.1, L, 0.5, 1.8, '#dbd0b8', { b: 0.03, s: 1 });
          t.boite(0, 0.47, -1.28, L, 0.045, 0.16, C.yellow);
          t.pan([-L / 2, 0.01, -1.2], [L / 2, 0.01, -1.2], [L / 2, 0.01, 0.4], [-L / 2, 0.01, 0.4], '#5a5048', 1);
          for (const z of [-0.95, -0.25]) t.boite(0, 0.02, z, L, 0.06, 0.06, C.zincClair);
          for (const x of [-3.7, 3.7]) {
            t.boite(x, 0.5, -2.6, 1.5, 0.4, 0.4, C.red, { b: 0.05 });
            t.boite(x, 0.85, -2.78, 1.5, 0.42, 0.08, C.red, { b: 0.04 });
          }
          const r = k.im.enseigne('Canal', { fond: C.blue, encre: C.cream, h: 90, w: 300, sans: true });
          t.boite(0, 1.02, -2.95, 1.9, 0.6, 0.06, C.cream, { b: 0.015 });
          k.im.poser(t, r, 0, 1.32, -2.91, 1.76, 0.5, { lueur: 0.7 });
          lampe(k, 0, 2.3, -1.2, 5, '#fff0cc', 1);
          lampe(k, -3.7, 2.3, -1.2, 4, '#fff0cc', 0.9);
          lampe(k, 3.7, 2.3, -1.2, 4, '#fff0cc', 0.9);
        }),
      );
    });
    this.V.part(k, 'metro', { x: cx, y: -H + 0.5, z: Z1 - 1.02 }, (q) => {
      const g = q.t;
      g.avec({ gloss: 0.35, clarte: 0.4 }, () => {
        for (const s of [-1, 1])
          g.dans({ x: s * 2.55 }, () => {
            g.boite(0, 0.16, 0, 4.9, 1.95, 1.05, C.cream, { b: 0.16, s: 0.9 });
            g.boite(0, 0.16, 0, 4.94, 0.78, 1.09, C.greenLight, { b: 0.1, s: 0.9 });
            g.boite(0, 0.9, 0, 4.96, 0.07, 1.11, C.green, {});
            g.avec({ lueur: 0.9, clarte: 0.75 }, () => {
              for (let i = 0; i < 6; i++) if (i !== 1 && i !== 4) g.boite(-1.95 + i * 0.78, 1.08, 0.53, 0.58, 0.62, 0.03, '#a9bdd0', { b: 0.01 });
            });
            for (const x of [-1.17, 1.17]) {
              g.boite(x, 0.24, 0.535, 0.78, 1.52, 0.03, C.green, { b: 0.012 });
              g.avec({ lueur: 0.9, clarte: 0.75 }, () => {
                for (const u of [-1, 1]) g.boite(x + u * 0.19, 1.06, 0.555, 0.28, 0.58, 0.02, '#a9bdd0');
              });
              g.boite(x, 0.24, 0.557, 0.02, 1.52, 0.015, C.greenDark);
            }
            for (const x of [-1.6, 1.6]) g.boite(x, 0, 0, 1.1, 0.2, 0.8, C.ink, { b: 0.03 });
          });
      });
    });
  }
  /** Was man antippen kann. */
  protected buts() {
    const b = this.cibles;
    const k = (id: string, x: number, y: number, z: number, w: number, h: number, d: number, de?: number, a?: number, strasse = true) => {
      const q = strasse ? pli(x, z) : { x, z, cap: 0 };
      const c = Math.abs(Math.cos(q.cap));
      const s = Math.abs(Math.sin(q.cap));
      b.push({ id: id as 'maison', b: kiste(q.x, y, q.z, w * c + d * s, h, w * s + d * c), de: de as Stade | undefined, a });
    };
    k('chezmoi', 1.1, 4, -3.2, 5.2, 3, 1.4);
    k('mistral', 2.0, 0, -2.2, 8.2, 3.8, 2.2);
    k('toits', 1.1, 16, -7, 10, 3.4, 8);
    k('porte', -3.05, 0, -2.9, 1.6, 2.8, 0.6);
    k('boulangerie', 8.4, 0, -2.6, 4.7, 3.7, 1.4);
    k('fleuriste', 13.0, 0, -2.6, 4.1, 3.7, 1.4);
    k('imprimerie', -10.2, 0, -5, 8.3, 6.6, 5);
    k('rose', -17.2, 0, -5, 6.8, 15, 5);
    k('ecluse', -20.4, -1.2, 7, 6.4, 2, 7);
    k('colonne', CX, 0, CZ, 1.7, 4.1, 1.7);
    k('arbre', AX, 0, AZ, 1.5, 2.4, 1.5);
    k('pont', -5.4, 0, 7, 2, 2.6, 7.6);
    k('marche', -12.9, 0, 0.7, 6.4, 2.6, 1.8);
    k('theatre', -12.6, HY, -19, 10.4, 8, 7.8, 1, undefined, false);
    k('gare', 8.4, 0, 15, 11.2, 6.8, 5, 1, undefined, false);
    k('consigne', -0.35, 0, 15.4, 5, 4.2, 4, 1, undefined, false);
    k('kiosque', -6.35, 0, 19.3, 2.5, 4.2, 2.5, 1, undefined, false);
    k('cour', 7, 0, -14.2, 16, 3, 5, 10, undefined, false);
    k('metro', 6.85, -3.6, Z1, 11.5, 3.4, 1.4, 1, undefined, false);
    k('meubles', 22.9, 0, -2.6, 8, 3.8, 1.6, 40);
    k('place', 19.4, 0, 16.8, 6, 3, 6, 40, undefined, false);
    k('peniche', -28.4, -1, 5.1, 8.8, 2.4, 2.4, 100);
    k('jardin', -6, 0, 27, 14, 2.4, 10, 100, undefined, false);
    k('boutique', -17.2, 0, -2.6, 6.8, 3.8, 1.6, 10);
    k('moulin', -14.2, HY2, -35.6, 5, 8, 5, 365, undefined, false);
    k('livres', 11.5, 0, 2.95, 4.4, 1.8, 1, 40);
  }
  /* ---- Alltag: Was heute wo steht -------------------------------------------------------------------------------- */
  protected reise = false;
  protected dresser(e: Etat) {
    const V = this.V;
    const h = e.hasard;
    const s = e.moment === 'soir';
    const setze = (n: string, x: number, y: number, z: number, ry = 0, strasse = true) => {
      const p = V.parts.get(n);
      if (!p) return;
      const q = strasse ? pli(x, z) : { x, z, cap: 0 };
      p.o.position.set(q.x, y, q.z);
      p.o.rotation.set(0, ry + q.cap, 0);
      p.o.updateMatrixWorld(true);
    };
    const zeig = (n: string, v: boolean) => {
      const p = V.parts.get(n);
      if (p) p.o.visible = v && e.stade >= p.de && e.stade < p.a;
    };
    const plat = h(PLATS.length);
    PLATS.forEach((_, i) => zeig(`ardoise-${i}`, i === plat));
    const katze: [number, number, number, number, string, boolean][] = [
      [-2.3, 4.88, -2.4, -0.6, 'liegt auf dem Balkon', true],
      [13.5, 0.46, 1.0, 0.4, 'liegt auf der Bank am Kai', true],
      [6.41, 0.47, -0.26, -1.6, 'liegt auf einem Caféstuhl', true],
      [-1.5, 0.12, 3.3, -1.0, 'sitzt am Wasser, wegen der Ente', false],
      [-2.65, this.top + 0.95, -7.6, -1.4, 'sitzt auf dem Schornstein', false],
      [7.35, 1.32, -2.55, -1.5, 'sitzt auf dem Briefkasten', false],
    ];
    const q = katze[s ? 4 : h(4) + (h(3) === 0 ? 2 : 0)];
    zeig('chat', q[5]);
    zeig('chat-assis', !q[5]);
    setze('chat', q[0], q[1], q[2], q[3]);
    setze('chat-assis', q[0], q[1], q[2], q[3]);
    const rad: [number, number, number, string, number?][] = [
      [-4.05, -1.7, 0.35, 'neben deiner Haustür', 0.5],
      [-6.5, 2.6, 0.05, 'an der Brücke', 0.5],
      [2.1, 2.3, 0.12, 'vor dem Café', 0.25],
      [11.6, -2.3, 0, 'vor dem Blumenladen', 0.5],
    ];
    const r = rad[h(rad.length)];
    this.wahlBlick = { velo: [r[4] ?? 0.25, 0.16, 3.9], porte: [0.34, 0.2, 3.9] };
    for (const c of ['rouge', 'bleu', 'jaune']) setze(`velo-${c}`, r[0], 0, r[1], r[2]);
    const sa = e.semaine === 5 && !s;
    zeig('marche', sa);
    zeig('marche-place', sa);
    const hund = h(3);
    zeig('chien', !s);
    setze('chien', [-0.9, 12.2, 4.2][hund], 0, [2.3, 0.4, 12.0][hund], [0.6, 2.4, 0.2][hund]);
    const T = [
      [0.2, 1.9],
      [8.9, 2.3],
      [-3.0, 15.6],
    ][h(3)];
    for (let i = 0; i < 6; i++) {
      zeig(`pigeon-${i}`, !s);
      setze(`pigeon-${i}`, T[0] + Math.cos(i * 2.4) * (0.3 + i * 0.17), 0, T[1] + Math.sin(i * 2.4) * (0.25 + i * 0.12), i * 1.9 + h(6));
    }
    zeig('fauteuil', true);
    zeig('fauteuil-vendu', false);
  }
  protected postes(e: Etat): Poste[] {
    const p = (n: string) => {
      const q = this.V.pts(n)?.p ?? new THREE.Vector3();
      return [q.x, q.y, q.z] as [number, number, number];
    };
    const h = e.hasard;
    const s = e.moment === 'soir';
    const m = e.moment === 'midi';
    const T = this.top;
    const L: Poste[] = [];
    const c = (x: number) => pli(x, 0).cap;
    L.push(
      m
        ? {
            who: 'margaux',
            p: [1.4, 0, 0.3],
            va: [
              [0.6, 0, 0.25],
              [2.6, 0, 0.2],
            ],
            allure: 0.5,
            gestes: ['montre'],
          }
        : { who: 'margaux', p: [2.02, 0, -0.95], ry: 0.3, gestes: ['bravo', 'reflechit', 'montre'], mine: 'neutre' },
    );
    const table = h(2);
    L.push(
      s && !table
        ? { who: 'gus', p: p('scene'), gestes: ['reflechit', 'signature'], mine: 'fier' }
        : { who: 'gus', p: siege(m ? 1 : 0), assis: 'table', gestes: ['reflechit', 'montre', 'salut'], mine: s ? 'fier' : 'neutre' },
    );
    L.push(
      this.reise
        ? { who: 'marin', p: [7.15, 0, 18.05], gestes: ['salut', 'montre', 'bravo'], mine: 'joie', clair: s ? 0.6 : 0 }
        : s
          ? { who: 'marin', p: siege(1), assis: 'table', gestes: ['bravo', 'reflechit'], mine: 'joie' }
          : m
            ? { who: 'marin', p: e.stade >= 40 ? [4.25, 0, -14.72] : siege(2), assis: 'table', gestes: ['montre', 'reflechit'] }
            : {
                who: 'marin',
                p: [4.6, 0, 1.9],
                va: [
                  [5.0, 0, 1.9],
                  [0.9, 0, 1.75],
                  [-1.4, 0, 1.3],
                ],
                allure: 0.75,
                gestes: ['salut'],
                mine: 'joie',
              },
    );
    L.push(
      s
        ? { who: 'lila', p: [-1.5, 0, 1.5], gestes: ['bravo', 'montre'], mine: 'joie' }
        : m
          ? { who: 'lila', p: [-5.4, 1.78, 7.2], gestes: ['salut', 'bravo'], mine: 'joie' }
          : { who: 'lila', p: [-1.75, 0, 2.3], ry: 0.5, gestes: ['montre', 'salut', 'bravo'], mine: 'joie' },
    );
    L.push(
      s
        ? { who: 'marchand', p: p('fMarchand'), clair: 0.5 }
        : m
          ? { who: 'marchand', p: [13.2, 0, 1.0], assis: 'banc', gestes: ['reflechit'] }
          : { who: 'marchand', p: [-1.75, 0, -1.95], ry: 0.15, gestes: ['montre', 'reflechit'] },
    );
    L.push(
      s
        ? { who: 'camille', p: p('fCamille'), clair: 0.5, gestes: ['reflechit'] }
        : m
          ? { who: 'camille', p: e.stade >= 40 ? [5.75, 0, -14.72] : siege(0), assis: 'table', gestes: ['reflechit', 'montre'] }
          : {
              who: 'camille',
              p: [-3.0, 0, 0.3],
              va: [
                [-3.9, 0, 0.3],
                [-1.3, 0, 0.35],
              ],
              allure: 0.9,
              gestes: ['salut'],
            },
    );
    L.push({ who: 'lucien', p: s ? [13.2, 0, 1.0] : [7.0, 0, 1.6], assis: s ? 'banc' : 0, gestes: ['montre', 'reflechit'], mine: 'emu' });
    L.push(
      s
        ? { who: 'romy', p: p('fRomy'), clair: 0.5 }
        : m
          ? { who: 'romy', p: [-5.2, 0, 15.9], gestes: ['montre', 'reflechit'] }
          : { who: 'romy', p: P3(-12.4, 0, -1.2), ry: c(-12.4), gestes: ['montre', 'reflechit'] },
    );
    const J = this.jeuVise;
    if (J) {
      const w: Partial<Record<JeuId, Poste>> = {
        canal: { who: 'gus', p: P3(-19.6, 0, 2.3), ry: c(-19.6), gestes: ['montre', 'salut'], mine: 'fier' },
        toits: {
          who: 'lila',
          p: [-1.6, T + 0.12, -6.4],
          va: [
            [-1.35, T + 0.12, -6.2],
            [2.5, T + 0.12, -6.2],
          ],
          allure: 1.3,
          gestes: ['bravo'],
          mine: 'joie',
        },
        valises: { who: 'marin', p: [-1.5, 0, 18.2], gestes: ['montre', 'reflechit'], mine: 'surprise' },
        trou: { who: 'gus', p: p('scene'), gestes: ['reflechit', 'signature'], mine: 'fier' },
        service: { who: 'margaux', p: [2.5, 0, 0.35], gestes: ['montre', 'bravo'], mine: 'malice' },
        coquilles: { who: 'marchand', p: P3(-11.6, 0, -1.5), ry: c(-11.6), gestes: ['montre', 'reflechit'] },
      };
      const q = w[J];
      if (q) {
        const i = L.findIndex((v) => v.who === q.who);
        if (i >= 0) L[i] = q;
        else L.push(q);
      }
    }
    return this.reise || J
      ? L
      : this.tauschen(
          L,
          s
            ? [['lila', 'marin']]
            : m
              ? [
                  ['gus', 'marchand'],
                  ['lila', 'marchand'],
                ]
              : [
                  ['gus', 'marin'],
                  ['lila', 'marchand'],
                  ['gus', 'marchand'],
                ],
        );
  }
  /** Ist ein Spielort dran, wartet dort jemand. */ jeuVise: JeuId | null = null;
  foyers(): Record<JeuId, { c: THREE.Vector3; r: number }> {
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const S = (x: number, y: number, z: number) => v(...P3(x, y, z));
    return {
      canal: { c: S(-20.4, -0.2, 7), r: 3.9 },
      coquilles: { c: S(-10.2, 2.6, -3.2), r: 4.7 },
      valises: { c: v(-0.4, 1.7, 16.9), r: 3.5 },
      toits: { c: v(1.1, this.top + 0.6, -6.6), r: 5.2 },
      service: { c: v(2.2, 1.5, -1.4), r: 4.3 },
      trou: { c: v(-12.6, HY + 3, -16.8), r: 5.6 },
    };
  }
  /* ---- Blicke ------------------------------------------------------------------------------------------------------- */
  /** Kamera in Straßenkoordinaten (für Versuche). */ S(x: number, y: number, z: number, da: number, e: number, l: number, f: number): Cam {
    const q = pli(x, z);
    return { c: [q.x, y, q.z], a: q.cap + da, e, l, f };
  }
  vue(id: string): Cam {
    if (id.startsWith('s:')) {
      const [s, v, b, l] = id.slice(2).split(',').map(Number);
      return this.pose({ s, v, b }, l);
    }
    const T = this.top;
    const S = (x: number, y: number, z: number, da: number, e: number, l: number, f: number, h?: number): Cam => {
      const q = pli(x, z);
      return { c: [q.x, y, q.z], a: q.cap + da, e, l, f, h };
    };
    const V: Record<string, () => Cam> = {
      matin: () => {
        if (this.bas > 170) return this.pose({ s: HOME.s, v: HOME.v, b: HOME.b }, HOME.l - 1.1);
        const q = this.pose({ s: HOME.s, v: HOME.v, b: HOME.b }, HOME.l);
        return { ...q, c: [q.c[0], q.c[1] + 1.5, q.c[2]] };
      },
      arrivee: () => ({ c: [-2, 6, -4], a: 1.05, e: 0.62, l: 30, f: 32 }),
      tout: () => this.totale(0.42, 0.82, 0.96),
      cote: () => this.totale(-0.95, 0.62),
      cafe: () => S(2.3, 1.62, -1.1, 0.16, 0.17, 4.9, 46),
      chezmoi: () => ({ c: [1.5, 5.45, -4.8], a: 0.26, e: 0.1, l: 4.7, f: 46 }),
      choix: () => ({ c: [1.3, 5.0, -2.2], a: 0.44, e: 0.2, l: 3.8, f: 48 }),
      sessel: () => ({ c: [0.9, 5.15, -3.9], a: 0.2, e: 0.14, l: 3.3, f: 48 }),
      voyages: () => ({ c: [8.4, 2.5, 17.4], a: -0.14, e: 0.035, l: 5.9, f: 44 }),
      gare: () => ({ c: [6.6, 2.6, 16.6], a: 0.5, e: 0.26, l: 9.6, f: 46 }),
      metro: () => ({ c: [6.8, -1.2, 20.8], a: -0.1, e: 0.08, l: 8.4, f: 40 }),
      'jeu-canal': () => S(-21.0, 0.1, 6.5, 0.12, 0.32, 4.9, 50),
      'jeu-coquilles': () => S(-10.1, 2.2, -3.0, 0.2, 0.14, 6.6, 50),
      'jeu-valises': () => ({ c: [0.1, 1.85, 17], a: 0.2, e: 0.12, l: 5.2, f: 40 }),
      'jeu-toits': () => ({ c: [-0.7, T + 0.95, -6.3], a: 0.3, e: 0.16, l: 4.3, f: 50 }),
      'jeu-service': () => S(2.4, 1.6, -1.2, 0.14, 0.19, 5.3, 46),
      'jeu-trou': () => ({ c: [-12.4, HY + 2.7, -17.4], a: 0.3, e: 0.2, l: 7.6, f: 54 }),
      boulangerie: () => S(8.5, 1.85, -2.6, 0.32, 0.12, 5.2, 56),
      fleuriste: () => S(12.9, 1.6, -2.2, 0.5, 0.2, 4.6, 50),
      kiosque: () => ({ c: [-6.2, 1.9, 18.6], a: 0.35, e: 0.24, l: 5.6, f: 40 }),
      cour: () => ({ c: [4.6, 1.5, -14.2], a: 1.32, e: 0.3, l: 6.2, f: 50 }),
      arbre: () => S(AX + 0.3, 1.6, AZ, 0.35, 0.18, 5.6, 46),
      colonne: () => S(CX, 2.0, CZ, 0.45, 0.14, 4.0, 44),
      pont: () => S(-5.4, 1.6, 6.6, 0.72, 0.2, 7.6, 52),
      livres: () => S(11.5, 1.0, 2.95, 0.1, 0.5, 5.2, 50),
      marche: () => S(-12.9, 1.2, 0.6, 0.15, 0.2, 7.0, 50),
      napoleon: () => S(0.3, 0.1, 5.4, 0.4, 0.3, 4.2, 46),
      meubles: () => S(22.9, 1.9, -2.6, 0.16, 0.12, 6.4, 50),
      'meubles-fenster': () => S(22.1, 1.5, -2.6, 0.12, 0.1, 5.2, 50),
      rue40: () => S(22.0, 2.6, 0.2, -0.55, 0.26, 9.4, 50),
      place: () => ({ c: [19.8, 1.4, 16.8], a: 0.1, e: 0.4, l: 8.0, f: 46 }),
      pierre: () => ({ c: [19.4, 1.7, 6.0], a: -1.42, e: 0.25, l: 9.6, f: 50 }),
      peniche: () => S(-29.0, 1.5, 6.4, -1.42, 0.3, 10.5, 50),
      jardin: () => ({ c: [-7.0, 1.2, 27.2], a: 0.25, e: 0.6, l: 12.5, f: 44 }),
      serre: () => ({ c: [-11.2, 1.5, 29.8], a: 0.5, e: 0.2, l: 5.4, f: 46 }),
      boutique: () => S(-17.2, 1.75, -3, 0.12, 0.12, 4.7, 50),
      rose: () => S(-17.2, 6.4, -3, 0.12, 0.12, 7.4, 50),
      moulin: () => ({ c: [-10.6, HY2 + 2.0, -34.6], a: -0.78, e: 0.4, l: 13.0, f: 42 }),
      porte: () => ({ c: [-3.05, 1.5, -2.8], a: 0.34, e: 0.16, l: 4.2, f: 46 }),
      fenetres: () => {
        const q = this.prochaine;
        return q && q.n <= 30 ? this.vueFenetre(q.n) : S(-17.2, 7.0, -3, 0.12, 0.1, 7.4, 50);
      },
    };
    const al: Record<string, string> = {
      ecluse: 'jeu-canal',
      toits: 'jeu-toits',
      imprimerie: 'jeu-coquilles',
      consigne: 'jeu-valises',
      theatre: 'jeu-trou',
      mistral: 'cafe',
      maison: 'fenetres',
    };
    return (V[id] ?? V[al[id]] ?? V.matin)();
  }
  /* ---- Die Kamera ------------------------------------------------------------------------------------------------------
   * Ein einziger stufenloser Zoom. Nah läuft der Blick wie auf einer Schiene am Kai entlang (s) und zwischen den Ufern (v):
   *   v = −2 Garten · −1 anderes Ufer · 0 unser Kai · 1 Dächer · 2 Hügel · 3 Mühlenhügel
   * Fern dreht man die ganze Stadt. Dazwischen geht das eine in das andere über. */
  /** Napoléon wartet, solange seine Blase offen ist. */ wartet = false;
  protected leauV = 1;
  protected etat2: Etat2 = { s: HOME.s, v: HOME.v, b: HOME.b };
  protected loin = { a: 0.42, e: 0.82, z: 1 };
  protected zl: number = HOME.l;
  protected libre = false;
  protected lauf: [number, number] = [0, 0];
  protected ruck = 0;
  protected pince = false;
  protected elan = 0;
  protected gl(v: number): { x0: number; x1: number } {
    const d = this.stade;
    if (v >= 2.5) return { x0: -16, x1: 1 };
    if (v >= 1.5) return { x0: -19, x1: -4 };
    if (v >= 0.5) return { x0: -19, x1: d >= 40 ? 24 : 13.5 };
    if (v >= -0.5) return { x0: d >= 100 ? -34 : -20, x1: d >= 40 ? 29 : 13.6 };
    if (v >= -1.5) return { x0: -6.2, x1: d >= 40 ? 20 : 12 };
    return { x0: -12, x1: -3 };
  }
  protected get vMin() {
    return this.stade >= 100 ? -2 : -1;
  }
  private get vMax() {
    return this.stade >= 365 ? 3 : 2;
  }
  protected halt(i: number, s: number): { c: [number, number, number]; cap: number; e: number } {
    const g = this.gl(i);
    const q = lim(s, g.x0, g.x1);
    if (i === 0) {
      const p = pli(q, -0.6);
      return { c: [p.x, 2.35, p.z], cap: p.cap, e: 0.27 };
    }
    if (i === 1) {
      const p = pli(q, -4.6);
      return { c: [p.x, this.dach(q) - 1.6, p.z], cap: p.cap, e: 0.2 };
    }
    if (i === -1) return { c: [q, 2.1, 15.8], cap: 0, e: 0.27 };
    if (i === -2) return { c: [lim(q, -12, -3), 1.4, 27], cap: 0, e: 0.5 };
    if (i === 2) return { c: [lim(pli(q, -3).x, -19, -4), HY + 3.2, -18.4], cap: 0, e: 0.62 };
    return { c: [lim(q, -16, 1), HY2 + 2, -34], cap: 0, e: 0.36 };
  }
  /** Höhe der Dächer entlang der Straße, weich. */ private dach(s: number) {
    const P: [number, number][] = [
      [-34, 7],
      [-21, 12],
      [-17, 14.5],
      [-13.5, 11],
      [-10, 8.6],
      [-6.5, 11],
      [-3, 16],
      [4, 16.6],
      [10, 15],
      [16, 13.5],
      [22, 14],
      [28, 10],
    ];
    for (let i = 0; i < P.length - 1; i++) if (s <= P[i + 1][0]) return mix(P[i][1], P[i + 1][1], lisse(P[i][0], P[i + 1][0], s));
    return 11;
  }
  /** Der Blick von der Schiene aus. */
  protected pose(q: Etat2, l: number): Required<Cam> {
    const v = lim(q.v, this.vMin, this.vMax);
    const i = Math.min(this.vMax - 1, Math.floor(v));
    const u = lisse(0, 1, v - i);
    const A = this.halt(i, q.s);
    const B = this.halt(i + 1, q.s);
    const c = A.c.map((w, k) => mix(w, B.c[k], u)) as [number, number, number];
    const nah = lisse(9, 4, l);
    const a = mix(A.cap, B.cap, u) + q.b * mix(1, 0.72, Math.abs(Math.sin(v * Math.PI * 0.5))) * (1 - nah * 0.35);
    let e = mix(A.e, B.e, u) + 0.1 * Math.sin(Math.PI * u) * (v < 0 ? 1.3 : 0);
    e = mix(e, 0.14, nah);
    c[1] += v > -0.5 && v < 0.5 ? (l - 8) * 0.16 : 0;
    /* Gegenüber steht der Bahnhof: dort rückt die Kamera mit weiterem Blick vor sein Dach. */ const f =
      50 + 16 * lisse(-0.5, 3, q.s) * (1 - lisse(15, 19, q.s)) * (1 - lisse(0.15, 0.6, Math.abs(v)));
    e = this.frei(c, a, e, l, f);
    return { c, a, e, l, f, h: l * 1.02 };
  }
  /** Hebt die Kamera so weit, dass sie in keinem Haus steckt. */
  protected frei(c: [number, number, number], a: number, e: number, l: number, f: number) {
    const R = this.relief;
    if (!R || R.s !== this.stade) return e;
    const d = (0.7615 * l) / Math.tan((f * Math.PI) / 360);
    const gut = (q: number) => {
      let z = 0;
      for (const w of [1, 0.82, 0.64]) {
        const x = c[0] + Math.sin(a) * Math.cos(q) * d * w;
        const y = c[1] + Math.sin(q) * d * w;
        const k = c[2] + Math.cos(a) * Math.cos(q) * d * w;
        const i = Math.floor((x - R.x) / 0.4);
        const j = Math.floor((k - R.z) / 0.4);
        if (i < 0 || j < 0 || i >= R.n || j >= R.m) continue;
        z = Math.max(z, R.h[j * R.n + i] + 0.5 - y);
      }
      return z;
    };
    let q = e;
    for (let i = 0; i < 16; i++) {
      if (gut(q) <= 0) break;
      q += 0.055;
    }
    return q;
  }
  /** Die äußersten Punkte der Stadt in viele Richtungen: daran wird die Gesamtansicht eingepasst. */
  protected rand: { s: number; P: [number, number, number][] } | null = null;
  protected umriss() {
    if (this.rand?.s === this.stade) return this.rand.P;
    const R = this.relief?.s === this.stade ? this.relief : this.vermessen();
    const Q: [number, number, number][] = [];
    for (let j = 0; j < R.m; j += 2)
      for (let i = 0; i < R.n; i += 2) {
        const h = R.h[j * R.n + i];
        if (h < -3) continue;
        const x = R.x + i * 0.4;
        const z = R.z + j * 0.4;
        Q.push([x, h, z], [x, -3.6, z]);
      }
    const P = new Set<[number, number, number]>();
    for (let i = 0; i < 48; i++)
      for (const e of [0.25, 0.5, 0.8, 1.15]) {
        const a = (i / 48) * 6.2832;
        for (const d of [
          [Math.cos(a), 0, Math.sin(a)],
          [-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e)],
          [Math.sin(a) * Math.sin(e), -Math.cos(e), Math.cos(a) * Math.sin(e)],
        ]) {
          let b = -1e9;
          let w = Q[0];
          for (const q of Q) {
            const v = q[0] * d[0] + q[1] * d[1] + q[2] * d[2];
            if (v > b) {
              b = v;
              w = q;
            }
          }
          P.add(w);
        }
      }
    this.rand = { s: this.stade, P: [...Array.from(P)] };
    return this.rand.P;
  }
  /** Die ganze Stadt, so groß wie es auf das Bild passt. */
  protected totale(a: number, e: number, z = 1): Required<Cam> {
    const P = this.umriss();
    const f = 26;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const se = Math.sin(e);
    const ce = Math.cos(e);
    const hoch = Math.max(200, this.H - this.bas - this.oben);
    let c: [number, number, number] = [0, 3, -3];
    let l = 50;
    const tf = Math.tan((f * Math.PI) / 360);
    for (let k = 0; k < 4; k++) {
      const D = (0.7615 * l) / tf;
      let U0 = 1e9;
      let U1 = -1e9;
      let W0 = 1e9;
      let W1 = -1e9;
      for (const p of P) {
        const x = p[0] - c[0];
        const y = p[1] - c[1];
        const q = p[2] - c[2];
        const tief = D - (x * sa * ce + y * se + q * ca * ce);
        const g = D / Math.max(1, tief);
        const u = (x * ca - q * sa) * g;
        const w = (y * ce - (x * sa + q * ca) * se) * g;
        U0 = Math.min(U0, u);
        U1 = Math.max(U1, u);
        W0 = Math.min(W0, w);
        W1 = Math.max(W1, w);
      }
      const um = (U0 + U1) / 2;
      const l1 = Math.max((U1 - U0) * 1.05, ((W1 - W0) * 1.05 * this.W) / hoch);
      const wm = (W0 + W1) / 2 + ((this.oben / 2) * l1) / this.W;
      c = [c[0] + um * ca - wm * se * sa, c[1] + wm * ce, c[2] - um * sa - wm * se * ca];
      l = l1;
    }
    return { c, a, e, l: l * z, f, h: 0 };
  }
  /** Platz, den oben Knöpfe verdecken. */ oben = 60;
  protected get lTout() {
    return this.totale(this.loin.a, this.loin.e).l;
  }
  /** 0 nah an der Straße, 1 ganze Stadt. */ get fern() {
    return lisse(12.5, 27, this.cur.l);
  }
  /** Wohin die Kamera gerade will, wenn man frei umherschaut. */
  protected ziel(): Required<Cam> {
    const l = this.zl;
    const n = lisse(12.5, 27, l);
    if (n <= 0) return this.pose(this.etat2, l);
    const T = this.totale(this.loin.a, this.loin.e, Math.min(1, l / this.lTout));
    if (n >= 1) {
      const z = lisse(1, 0.55, l / this.lTout);
      if (z > 0) {
        const P = this.pose(this.etat2, 12);
        for (let i = 0; i < 3; i++) T.c[i] = mix(T.c[i], P.c[i], z);
      }
      return { ...T, l };
    }
    const P = this.pose(this.etat2, l);
    const z = lisse(1, 0.55, l / this.lTout);
    for (let i = 0; i < 3; i++) T.c[i] = mix(T.c[i], P.c[i], z);
    return {
      c: P.c.map((w, i) => mix(w, T.c[i], n)) as [number, number, number],
      a: P.a + tour(T.a - P.a) * n,
      e: mix(P.e, T.e, n),
      l,
      f: mix(P.f, T.f, n),
      h: P.h * (1 - n),
    };
  }
  /** Vom jetzigen Bild aus frei weitergehen: Schiene und Drehung übernehmen. */
  protected befreien() {
    if (this.libre) return;
    this.libre = true;
    const c = this.cur;
    const r = rue(c.c[0], c.c[2]);
    const Z = c.c[2];
    const hoch = c.c[1];
    if (c.l > 20) {
      this.loin = { a: c.a, e: lim(c.e, 0.42, 1.12), z: 1 };
    } else {
      const v =
        Z > 22 && this.stade >= 100
          ? -2
          : Z > 8.5 && c.c[0] > -12
            ? -1
            : Z < -24
              ? this.vMax
              : Z < -9.5
                ? 2
                : r.z > 3.5
                  ? lim(-(r.z - 3.5) / 12, -0.4, 0)
                  : hoch > 5
                    ? lim((hoch - 2.4) / (this.dach(r.s) - 4), 0, 1)
                    : 0;
      const cap = this.halt(Math.round(v), r.s).cap;
      this.etat2 = { s: v <= -1 || v >= 2 ? c.c[0] : r.s, v, b: lim(tour(c.a - cap), -0.75, 0.75) };
      this.loin.a = lim(c.a, -1.2, 1.2);
    }
    this.zl = c.l;
    this.ruck = this.pince ? 0 : c.l < 6.5 ? 1 : 0;
    this.ou = 'libre';
  }
  /** In einem Zimmer oder vor einem Schaufenster dreht man nur den Kopf. */ private kopf: {
    ou: string;
    a: number;
    e: number;
    x: number;
    y: number;
  } | null = null;
  static INNEN = /^(chezmoi|choix|sessel|voyages|cour|metro|serre|meubles-fenster|fenetres)$/;
  glisser(dx: number, dy: number) {
    if (MondeM.INNEN.test(this.ou)) {
      if (this.kopf?.ou !== this.ou) this.kopf = { ou: this.ou, a: this.cur.a, e: this.cur.e, x: 0, y: 0 };
      const k = this.kopf as { a: number; e: number; x: number; y: number };
      k.x -= dx * 0.0042;
      k.y += dy * 0.0032;
      this.cur.a = k.a + 0.42 * Math.tanh(k.x / 0.42);
      this.cur.e = Math.max(0.03, k.e + 0.2 * Math.tanh(k.y / 0.2));
      this.on.bouge?.();
      return;
    }
    this.befreien();
    this.schieben(dx, dy);
    this.lauf = [mix(this.lauf[0], dx, 0.5), mix(this.lauf[1], dy, 0.5)];
    this.on.bouge?.();
  }
  protected schieben(dx: number, dy: number) {
    const n = this.fern;
    if (n > 0) {
      const q = this.loin;
      q.a -= dx * 0.0062 * n;
      q.e = lim(q.e + dy * 0.0034 * n, 0.42, 1.12);
    }
    if (n >= 1) return;
    const m = 1 - n;
    const E = this.etat2;
    const k = (Math.min(this.cur.l, 14) / this.W) * m;
    const g = this.gl(E.v);
    const s0 = E.s;
    E.s = lim(lim(E.s, g.x0, g.x1) - dx * k * 1.25 * Math.sign(Math.cos(E.b)), g.x0 - 0.6, g.x1 + 0.6);
    E.b = lim(E.b + dx * 0.0021 * m - (E.s - s0) * 0.016, -0.72, 0.72);
    /* hoch und runter: an der Fassade zählt jeder Meter, über das Wasser geht es schneller */ const weg = E.v > 0 && E.v < 1 ? 12 : 14;
    if (Math.abs(dy) > Math.abs(dx) * 0.35) E.v = lim(E.v + (dy * k * 1.35) / weg, this.vMin - 0.08, this.vMax + 0.04);
  }
  pincer(f: number, x: number, y: number) {
    this.pince = true;
    this.befreien();
    this.ruck = 0;
    const P = this.sousDoigt(x, y);
    const l0 = this.zl;
    const max = this.lTout;
    const l1 = lim(l0 / f, this.limites.l[0], max * 1.04);
    if (l1 < l0 && P && l1 > 8) {
      const u = lim((1 - l1 / l0) * 1.5, 0, 1);
      const E = this.etat2;
      const r = rue(P.x, P.z);
      const v = P.z > 22 && this.stade >= 100 ? -2 : P.z > 9.5 && P.x > -14 ? -1 : P.z < -24 && this.stade >= 365 ? 3 : P.z < -10 ? 2 : 0;
      const g = this.gl(v);
      const s = lim(v === 0 ? r.s : P.x, g.x0, g.x1);
      const w = l0 > 24 ? 1 : u;
      E.v = mix(E.v, v, w);
      E.s = mix(E.s, s, w);
      if (l0 > 24) E.b = lim(tour(this.loin.a - this.halt(v, s).cap), -0.6, 0.6);
    }
    if (l1 > l0 && l0 < 14) this.loin.a = lim(this.cur.a, -1.0, 1.0);
    this.elan = mix(this.elan, Math.log(l1 / l0), 0.5);
    this.zl = l1;
    this.on.bouge?.();
  }
  /** Stufen für Knopf und Doppeltipp. */
  saisir() {
    super.saisir();
    this.lauf = [0, 0];
    this.elan = 0;
  }
  lacher() {
    super.lacher();
    this.pince = false;
  }
  poserVue(c: Cam) {
    super.poserVue(c);
    this.kopf = null;
    this.libre = false;
  }
  /** Wo man gerade ist, in einem Wort. */ get ebene(): 'zuhause' | 'strasse' | 'viertel' | 'ort' {
    if (this.vol) return this.vol.id === 'matin' ? 'zuhause' : this.vol.id === 'tout' || this.vol.id === 'cote' ? 'viertel' : 'ort';
    if (this.ou === 'matin') return 'zuhause';
    if (this.cur.l > 19) return 'viertel';
    return this.ou === 'libre' ? 'strasse' : 'ort';
  }
  verdeckt(id: string, cam: Cam) {
    return /^(cour|metro)$/.test(id) || /^(cour|metro)$/.test(this.ou) || this.rest(id, cam) > 2.6;
  }
  rest(id: string, cam: Cam) {
    return this.ausweichen(this.flug(id, this.plein(cam)));
  }
  vueFenetre(n: number): Cam {
    const v = super.vueFenetre(n);
    const f = this.V.fenetres.find((q) => q.n === n);
    if (!f) return v;
    const hinten = f.p.z < -12;
    return { ...v, a: f.cap + (hinten ? -0.1 : 0.2), e: hinten ? 0.14 : 0.05, l: hinten ? 4.2 : 4.6, f: hinten ? 88 : 50 };
  }
  voler(id: string, cible: Cam, vite = false) {
    this.kopf = null;
    this.libre = false;
    this.lauf = [0, 0];
    this.elan = 0;
    const r = id === 'voyages' || id === 'gare';
    if (r !== this.reise) {
      this.reise = r;
      if (vite || this.vite) this.placer(true);
      else
        window.setTimeout(
          () => {
            if (this.reise === r) this.placer();
          },
          r ? 420 : 350,
        );
    }
    const w = super.voler(id, cible, vite);
    if (this.vol) this.ausweichen(this.vol);
    return w;
  }
  protected percer = 2.4;
  auStade(s: Stade, vite = false) {
    super.auStade(s, vite);
    if (this.relief?.s !== s) this.vermessen();
    this.spiegeln();
  }
  protected relief: { s: number; x: number; z: number; n: number; m: number; h: Float32Array } | null = null;
  protected vermessen() {
    const q = 0.4;
    const Z = this.V.zone;
    const x = Z.min.x - 1;
    const z = Z.min.z - 1;
    const n = Math.ceil((Z.max.x + 1 - x) / q);
    const m = Math.ceil((Z.max.z + 1 - z) / q);
    const h = new Float32Array(n * m).fill(-9);
    for (const o of this.V.racine.children) {
      if (!(o instanceof THREE.Mesh) || !o.visible) continue;
      const P = o.geometry.attributes.position;
      const I = o.geometry.index;
      const k = I ? I.count : P.count;
      for (let i = 0; i < k; i += 3) {
        const a = I ? I.getX(i) : i;
        const b = I ? I.getX(i + 1) : i + 1;
        const c = I ? I.getX(i + 2) : i + 2;
        const X0 = P.getX(a);
        const X1b = P.getX(b);
        const X2 = P.getX(c);
        const W0 = P.getZ(a);
        const W1 = P.getZ(b);
        const W2 = P.getZ(c);
        const Y = Math.max(P.getY(a), P.getY(b), P.getY(c));
        const x0 = Math.max(0, Math.floor((Math.min(X0, X1b, X2) - x) / q));
        const x1 = Math.min(n - 1, Math.floor((Math.max(X0, X1b, X2) - x) / q));
        const z0 = Math.max(0, Math.floor((Math.min(W0, W1, W2) - z) / q));
        const z1 = Math.min(m - 1, Math.floor((Math.max(W0, W1, W2) - z) / q));
        for (let u = x0; u <= x1; u++) for (let v = z0; v <= z1; v++) if (h[v * n + u] < Y) h[v * n + u] = Y;
      }
    }
    return (this.relief = { s: this.stade, x, z, n, m, h });
  }
  protected ausweichen(q: Vol): number {
    const R = this.relief?.s === this.stade ? this.relief : this.vermessen();
    const a = q.de;
    const b = q.vers;
    const N = 22;
    const unfrei = (bosse: number, leve: number) => {
      let s = 0;
      for (let i = 1; i < N; i++) {
        const e = i / N;
        const w = Math.sin(Math.PI * e);
        const f = (mix(a.f, b.f, e) * Math.PI) / 180 / 2;
        const l = Math.exp(mix(Math.log(a.l), Math.log(b.l), e)) * (1 + bosse * w);
        const d = (0.7615 * l) / Math.tan(f);
        const el = mix(a.e, b.e, e) + leve * w;
        const an = mix(a.a, b.a, e);
        const x = mix(a.c[0], b.c[0], e) + Math.sin(an) * Math.cos(el) * d;
        const y = mix(a.c[1], b.c[1], e) + Math.sin(el) * d;
        const z = mix(a.c[2], b.c[2], e) + Math.cos(an) * Math.cos(el) * d;
        const u = Math.floor((x - R.x) / 0.4);
        const v = Math.floor((z - R.z) / 0.4);
        if (u < 0 || v < 0 || u >= R.n || v >= R.m) continue;
        const zu = R.h[v * R.n + u] + 0.8 - y;
        if (zu > 0) s += Math.min(1, 0.35 + zu * 0.5);
      }
      return s;
    };
    const b0 = q.bosse;
    let best = unfrei(b0, 0) * 3;
    if (best <= 0) return 0;
    let B = b0;
    let L = 0;
    for (const db of [0, 0.15, 0.3, 0.5, 0.75, 1.05, 1.4])
      for (const le of [0, 0.1, 0.2, 0.32, 0.45, 0.6]) {
        const k = unfrei(b0 + db, le) * 3 + db * 0.9 + le * 1.5;
        if (k < best - 1e-6) {
          best = k;
          B = b0 + db;
          L = le;
        }
      }
    q.bosse = B;
    q.leve = L;
    q.T = Math.min(2.8, q.T * (1 + (B - b0) * 0.22 + L * 0.35));
    return unfrei(B, L);
  }
  /** Nachlauf, Einrasten, sanftes Folgen. */
  protected folgen(dt: number) {
    if (!this.libre || this.vol) return;
    const E = this.etat2;
    if (!this.doigt) {
      if (Math.abs(this.lauf[0]) + Math.abs(this.lauf[1]) > 0.05) {
        this.schieben(this.lauf[0] * dt * 60, this.lauf[1] * dt * 60);
        const k = Math.exp(-dt * 4.2);
        this.lauf = [this.lauf[0] * k, this.lauf[1] * k];
      }
      const g = this.gl(E.v);
      E.s += (lim(E.s, g.x0, g.x1) - E.s) * (1 - Math.exp(-dt * 7));
      const frei = E.v > 0 && E.v < 1.02;
      if (!frei) {
        const z = lim(Math.round(E.v + lim(this.lauf[1] * 0.06, -0.35, 0.35)), this.vMin, this.vMax);
        E.v += (z - E.v) * (1 - Math.exp(-dt * 5));
      } else if (E.v < 0.13) E.v *= Math.exp(-dt * 4);
      /* der Zoom ruht nur nah oder ganz fern */ if (this.zl > 12.4 && this.zl < this.lTout * 0.985) {
        const raus = Math.abs(this.elan) > 0.004 ? this.elan > 0 : this.zl > 21;
        const z = raus ? this.lTout : 11;
        this.zl = Math.exp(mix(Math.log(this.zl), Math.log(z), 1 - Math.exp(-dt * 3.6)));
        if (Math.abs(Math.log(this.zl / z)) < 0.01) {
          this.zl = z;
          this.elan = 0;
        }
      } else if (this.zl > this.lTout) this.zl = mix(this.zl, this.lTout, 1 - Math.exp(-dt * 8));
    }
    if (this.ruck > 0) {
      this.ruck = Math.max(0, this.ruck - dt / 0.8);
      this.zl = mix(this.zl, Math.max(this.zl, 8.6), 1 - Math.exp(-dt * 6));
    }
    const Z = this.ziel();
    const c = this.cur;
    const w = 1 - Math.exp(-dt * (this.doigt ? 15 : 9));
    for (let i = 0; i < 3; i++) c.c[i] = mix(c.c[i], Z.c[i], w);
    c.a += tour(Z.a - c.a) * w;
    c.e = mix(c.e, Z.e, 1 - Math.exp(-dt * 6));
    c.l = Math.exp(mix(Math.log(c.l), Math.log(Z.l), w));
    c.f = mix(c.f, Z.f, w);
    c.h = mix(c.h, Z.h, w);
  }
  /* ---- Spiegelbild: das Nordufer, abgerollt ---------------------------------------------------------------------------- */
  protected miroirs = new Map<Stade, THREE.WebGLRenderTarget>();
  spiegelzeit = 0;
  protected spiegeln() {
    const u = this.L.u;
    const d = this.stade;
    const t0 = performance.now();
    const x0 = d >= 100 ? XW2 : XW;
    const x1 = d >= 40 ? XE2 : X1;
    const hoch = 23;
    (u.uMiroirD.value as THREE.Vector4).set(x0, x1 - x0, hoch, 0);
    let z = this.miroirs.get(d);
    if (!z) {
      const PW = 2048;
      const PH = 512;
      z = new THREE.WebGLRenderTarget(PW, PH * 2, {
        generateMipmaps: false,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        colorSpace: THREE.SRGBColorSpace,
      });
      this.miroirs.set(d, z);
      u.uMiroir.value = null;
      const c = new THREE.OrthographicCamera();
      const gens = [...Array.from(this.gens.values())].map((h) => [h, h.m.racine.visible] as const);
      gens.forEach(([h]) => {
        h.m.racine.visible = false;
      });
      const aus: THREE.Object3D[] = [];
      for (const n of ['napoleon', 'barque', 'balade']) {
        const p = this.V.parts.get(n);
        if (p?.o.visible) {
          p.o.visible = false;
          aus.push(p.o);
        }
      }
      const bl = this.V.racine.children.filter((o) => o.visible && [4, 7, 8].includes(o.userData.bloc as number));
      bl.forEach((o) => {
        o.visible = false;
      });
      const fond = this.fond.mesh.visible;
      this.fond.mesh.visible = false;
      if (this.ombre) this.ombre.visible = false;
      if (this.lune) this.lune.visible = false;
      const jetzt = this.maintenant;
      const ac = this.r.autoClear;
      const alt = this.r.getRenderTarget();
      const altC = this.r.getClearColor(new THREE.Color());
      const altA = this.r.getClearAlpha();
      this.r.autoClear = false;
      const pr = this.r.getPixelRatio();
      for (const reihe of [0, 1]) {
        const amb = reihe ? this.ambiances.soir : this.ambiances.midi;
        this.L.poser(amb);
        this.L.avant();
        const himmel = new THREE.Color(reihe ? '#2c418f' : '#cfe3ee');
        z.viewport.set(0, reihe * PH, PW, PH);
        z.scissor.set(0, reihe * PH, PW, PH);
        z.scissorTest = true;
        this.r.setRenderTarget(z);
        this.r.setClearColor(himmel, 1);
        this.r.clear();
        let x = x0;
        while (x < x1 - 1e-6) {
          const gerade = x >= -4.2 && x < 16.4;
          const e = Math.min(x1, gerade ? 16.5 : x < -4.2 ? Math.min(-4.2, x + 1.5) : x + 1.5);
          const m = (x + e) / 2;
          const q = pli(m, 3.72);
          const w = e - x;
          c.left = -w / 2;
          c.right = w / 2;
          c.bottom = -1;
          c.top = hoch - 1;
          c.near = 0;
          c.far = gerade ? 20.5 : 15;
          c.position.set(q.x, 0, q.z);
          c.rotation.set(0, q.cap, 0);
          c.updateProjectionMatrix();
          c.updateMatrixWorld(true);
          const a = Math.round(((x - x0) / (x1 - x0)) * PW);
          const b = Math.round(((e - x0) / (x1 - x0)) * PW);
          z.viewport.set(a, reihe * PH, b - a, PH);
          z.scissor.set(a, reihe * PH, b - a, PH);
          this.r.setRenderTarget(z);
          this.r.render(this.scene, c);
          x = e;
        }
      }
      this.r.setRenderTarget(alt);
      this.r.setPixelRatio(pr);
      this.r.autoClear = ac;
      this.r.setClearColor(altC, altA);
      gens.forEach(([h, v]) => {
        h.m.racine.visible = v;
      });
      aus.forEach((o) => {
        o.visible = true;
      });
      bl.forEach((o) => {
        o.visible = true;
      });
      this.fond.mesh.visible = fond;
      if (this.ombre) this.ombre.visible = true;
      this.L.poser(jetzt);
      this.L.toucher();
    }
    u.uMiroir.value = z.texture;
    (u.uMiroirD.value as THREE.Vector4).w = 1;
    this.spiegelzeit = performance.now() - t0;
  }
  /* ---- Bewegung ---------------------------------------------------------------------------------------------------------- */
  protected bootT = 41;
  protected murS = 1;
  protected animer(dt: number) {
    this.folgen(dt);
    this.V.pres(this.cur.l < 26);
    (this.fond.u.uLacet.value as THREE.Vector2).set(this.cur.a * 1.1 - 0.55, lim(0.55 - this.cur.e, -0.5, 0.3));
    if (this.lune) {
      const u = (this.lune.material as THREE.ShaderMaterial).uniforms;
      u.uF.value = this.L.u.uSoir.value as number;
      this.lune.visible = u.uF.value > 0.02;
      this.lune.quaternion.copy(this.cam.quaternion);
    }
    const V = this.V;
    const t = this.t;
    const P = (n: string) => V.parts.get(n)?.o;
    const s = this.moment === 'soir';
    const J = this.jeuVise;
    const setz = (o: THREE.Object3D, x: number, y: number, z: number, ry: number) => {
      const q = pli(x, z);
      o.position.set(q.x, y, q.z);
      o.rotation.y = ry + q.cap;
    };
    /* Napoléon: schwimmt vor dem Café; ist sein Spiel dran, wartet er an der Schleuse */ /* Wer angesprochen wird, hält still: sonst läuft der Knopf davon */ this.leauV =
      mix(this.leauV, this.wartet ? 0 : 1, 1 - Math.exp(-dt * 6));
    this.leau += dt * 0.16 * this.leauV;
    const u = this.leau;
    const n = P('napoleon');
    if (n) {
      const b = Math.sin(t * 1.7) * 0.025;
      n.rotation.z = Math.sin(t * 1.3) * 0.03;
      if (J === 'canal') setz(n, -20.5 + Math.sin(u * 2) * 0.35, EAU + b, 7.4, 0.25 + Math.sin(u * 2) * 0.35);
      else
        setz(n, 0.3 + Math.sin(u) * 1.4, EAU + b, 5.0 + Math.sin(u * 2 + 3.74) * 0.4, Math.atan2(-Math.cos(u * 2 + 3.74) * 1.5, Math.cos(u) * 1.6));
    }
    const ba = P('barque');
    if (ba) {
      setz(ba, 8.6, EAU + Math.sin(t * 1.1) * 0.03, 4.55, 0.04);
      ba.rotation.x = Math.sin(t * 0.9) * 0.03;
    }
    const cy = P('cygne');
    if (cy) {
      cy.position.set(-3.5 + Math.cos(u * 0.8) * 1.3, 0.07, 26.6 + Math.sin(u * 0.8) * 0.8);
      cy.rotation.y = -u * 0.8 - Math.PI / 2;
    }
    /* ein Ausflugsboot fährt gemächlich unter der Brücke durch und kommt zurück */ const bo = P('balade');
    if (bo) {
      this.bootT += dt;
      const T = 96;
      const q = (this.bootT % T) / T;
      const a = 9.5;
      const b = -11.5;
      const w = q < 0.38 ? q / 0.38 : q < 0.5 ? 1 : q < 0.88 ? 1 - (q - 0.5) / 0.38 : 0;
      const e = J === 'canal' ? 0 : w * w * (3 - 2 * w);
      const dreh = q < 0.38 ? 0 : q < 0.5 ? (q - 0.38) / 0.12 : q < 0.88 ? 1 : 1 - (q - 0.88) / 0.12;
      setz(bo, mix(a, b, e), EAU + Math.sin(t * 0.8) * 0.02, 8.3, Math.PI + Math.PI * lisse(0, 1, dreh));
    }
    const mg = P('manege');
    if (mg) mg.rotation.y -= dt * 0.32;
    const ai = P('ailes');
    if (ai) ai.rotation.z -= dt * 0.35;
    const v = s && J !== 'coquilles' ? 0 : 0.7 + (J === 'coquilles' ? 2.4 : 0);
    this.rouleaux += dt * v;
    for (const [nn, q] of [
      ['presse-r1', 1],
      ['presse-r2', -1],
    ] as const) {
      const o = P(nn);
      if (o) o.rotation.x = this.rouleaux * q;
    }
    for (const [nn, q] of [
      ['presse-e1', 1],
      ['presse-e2', -1.6],
      ['presse-e3', 1.2],
    ] as const) {
      const o = P(nn);
      const p = V.parts.get(nn);
      if (o && p) {
        const e = new THREE.Euler().setFromRotationMatrix(p.base, 'YXZ');
        o.rotation.set(0, e.y, this.rouleaux * q, 'YXZ');
      }
    }
    const fe = V.parts.get('presse-feuille');
    if (fe) {
      const c = (this.rouleaux * 0.22) % 1;
      const d = new THREE.Vector3(0, 0, 1).transformDirection(fe.base);
      fe.o.position.set(fe.base.elements[12] + d.x * c * 0.75, fe.base.elements[13] - c * 0.28, fe.base.elements[14] + d.z * c * 0.75);
      fe.o.scale.setScalar(Math.max(0.001, Math.min(1, c * 6) * Math.min(1, (1 - c) * 8)));
    }
    this.auf = mix(this.auf, J === 'trou' ? 1 : s ? 0.72 : 0.12, 1 - Math.exp(-dt * 2.4));
    for (const nn of ['rideau-g', 'rideau-d']) {
      const p = V.parts.get(nn);
      if (p) p.o.scale.x = mix(1, 0.2, this.auf) * (this.sg.get(nn) ?? this.signe(nn));
    }
    this.kof = mix(this.kof, J === 'valises' ? 1 : 0, 1 - Math.exp(-dt * 3));
    const vc = P('valise-couvercle');
    if (vc) vc.rotation.x = -(0.05 + 1.9 * this.kof * (0.94 + 0.06 * Math.sin(t * 5)));
    const hr = this.moment === 'matin' ? 8.9 : this.moment === 'midi' ? 12.6 : 20.4;
    const ho = P('aiguille-h');
    const mo = P('aiguille-m');
    if (ho) ho.rotation.z = -((hr % 12) / 12) * Math.PI * 2;
    if (mo) mo.rotation.z = -(hr % 1) * Math.PI * 2;
    const me = P('metro');
    if (me) {
      this.metroT += dt;
      const c = this.metroT % 26;
      const q = c < 4 ? 1 - (1 - c / 4) ** 2 : c < 12 ? 1 : c < 16 ? 1 - ((c - 12) / 4) ** 2 : 0;
      me.position.x = mix(-6.2, 6.85, q);
      me.visible = me.position.x > 1;
    }
    const mu = V.parts.get('mur1');
    if (mu) {
      const q = 1 - lisse(0, 1, this.chezmoi);
      mu.o.scale.y = Math.max(0.001, q);
      mu.o.position.y = mu.base.elements[13] + 3.05 * (1 - q);
      const w = q > 0.01;
      if (mu.o.visible !== w) mu.o.visible = w;
      if (Math.abs(q - this.murS) > 0.002) {
        this.murS = q;
        this.fixer();
      }
    }
  }
  protected auf = 0.12;
  protected kof = 0;
  protected sg = new Map<string, number>();
  protected signe(n: string) {
    const p = this.V.parts.get(n);
    const v = p ? Math.sign(p.o.scale.x) || 1 : 1;
    this.sg.set(n, v);
    return v;
  }
}
export type Etat2 = { s: number; v: number; b: number };
/** Der tägliche Blick: schräg am Kai entlang, das rosa Haus schließt die Straße. */
export const HOME = { s: -1.95, v: 0, b: 0.58, l: 11.2 };
void tour;
void mix;
void lisse;
void manege;
void kiste;
