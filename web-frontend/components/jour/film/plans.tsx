/**
 * Le film · episode 7, «Cinquante ans»: the shots and their one timetable. 400 × 800, the middle
 * 370 × 700 is what every phone shows. Three acts, one sentence each:
 *   I   one evening she goes out, with his brush in her hand; the face stays empty
 *   II  every morning the green coat crosses the bridge, and both of them grow old
 *   III his hand stops before the handle; today the bridge is empty
 * Twice it stops and waits for a sentence, and what the sentence says is what is shown. So there are
 * other reels beside the true one: she never came by, she came by once, he did open the window.
 */
import React from 'react';

import { VivantFigure } from '@/components/cast/vivant/VivantFigure';
import type { FigureDef } from '@/components/cast/vivant/kit';
import { lucien } from '@/components/cast/vivant/figures/lucien';

import { C, Houses, L, Lamp, Plant, R } from '../decors/kit';
import { A, Aile, Arbre, Bras, Chute, DeDosGrande, LucienDeDos, MANTEAU, Main, Passante, Passerelle, Portrait, Tableau, tablier } from './dessins';
import type { Vue } from './dessins';
import { DROIT, NET } from './mouvement';
import type { Cle, Piste } from './mouvement';

export const DUREE = 39;
export type PlanId = 'titre' | 'soir' | 'portrait' | 'matins' | 'poignee' | 'mains' | 'pont' | 'ouverte';
/** Which shot is on, from when. */
const PLANS: Array<[PlanId, number]> = [['titre', 0], ['soir', 1.4], ['portrait', 9], ['matins', 11.4], ['poignee', 27], ['mains', 31.4], ['pont', 34.6]];
/** Without motion the film is these pictures, each for so many seconds. */
const ARRETS: Array<[at: number, hold: number]> = [[0.6, 1.4], [3.4, 2.6], [6.6, 2.8], [10.6, 2.4], [13, 2.4], [15.5, 1.8], [18.3, 1.8], [20, 1.8], [22.3, 1.8], [24.8, 2.4], [29.6, 3.4], [33.6, 2.8], [36.6, 3]];

/* ---- the timetable ------------------------------------------------------------------------ */
type Matin = { id: string; from: number; to: number; pas: number; cheveux: string; arbre: string; saison: 'printemps' | 'ete' | 'automne' | 'hiver' | 'pluie' };
/** Six mornings for fifty years: she walks slower each time, and her hair turns white. */
const MATINS: Matin[] = [
  { id: 'm1', from: 11.4, to: 14.7, pas: 0.56, cheveux: '#3a2418', arbre: '#e9b7ab', saison: 'printemps' },
  { id: 'm2', from: 14.7, to: 16.9, pas: 0.58, cheveux: '#3a2418', arbre: '#5d8a4a', saison: 'ete' },
  { id: 'm3', from: 16.9, to: 19.1, pas: 0.62, cheveux: '#6b5446', arbre: '#d8833a', saison: 'automne' },
  { id: 'm4', from: 19.1, to: 21.5, pas: 0.7, cheveux: '#91857a', arbre: '#8a5a32', saison: 'hiver' },
  { id: 'm5', from: 21.5, to: 23.7, pas: 0.76, cheveux: '#b9b0a4', arbre: '#6d9a50', saison: 'pluie' },
  { id: 'm6', from: 23.7, to: 27, pas: 0.9, cheveux: '#efe9dd', arbre: '#e9b7ab', saison: 'printemps' },
];
const PONT = { x: 62, y: 508, w: 276 };
const GRAND = { x: -120, y: 640, w: 640 };

/** Across the bridge from bank to bank, on its curve. */
const traverse = (p: { x: number; y: number; w: number }, from: number, to: number, s: number, t0 = 0, t1 = 1): Cle[] => Array.from({ length: 13 }, (_, i) => {
  const k = t0 + ((t1 - t0) * i) / 12;
  const [x, y] = tablier(p.x, p.y, p.w, k);
  return [from + ((to - from) * i) / 12, { x, y: y - p.w * 0.014, s }, DROIT];
});
const marche = (a: string, pas: number): Record<string, Piste> => ({
  [`${a}-g`]: { every: pas, steps: [{ r: 24 }, { r: -24 }, { r: 24 }] },
  [`${a}-d`]: { every: pas, steps: [{ r: -24 }, { r: 24 }, { r: -24 }] },
  [`${a}-c`]: { every: pas / 2, steps: [{ y: 0 }, { y: -2.4 }, { y: 0 }] },
  [`${a}-f`]: { every: pas * 1.6, steps: [{ r: -8 }, { r: 10 }, { r: -8 }] },
});
/** Seen only between two instants, without a fade: the night hides the change. */
const entre = (from: number, to: number): Piste => ({ keys: [[0, { o: 0 }, NET], [from, { o: 1 }, NET], [to, { o: 0 }, NET]] });
/** The nights between the mornings; the last one may stay. */
const nuits = (most: number, at: number[], reste?: number): Piste => ({ keys: [[0, { o: 0 }], ...at.flatMap((n): Cle[] => [[n - 0.36, { o: 0 }], [n - 0.06, { o: most }, DROIT], [n + 0.06, { o: most }], [n + 0.4, { o: 0 }]]), ...(reste ? [[reste, { o: 0 }], [reste + 0.9, { o: most }]] as Cle[] : [])] });

/** The pictures on the wall, and after which morning each one hangs there. */
const MUR: Array<{ id: string; x: number; y: number; w: number; h: number; vue: Vue; after: number }> = [
  { id: 't1', x: 48, y: 196, w: 50, h: 62, vue: 'pont', after: 1 },
  { id: 't2', x: 352, y: 196, w: 50, h: 62, vue: 'banc', after: 2 },
  { id: 't3', x: 160, y: 92, w: 58, h: 62, vue: 'fenetre', after: 2 },
  { id: 't4', x: 48, y: 284, w: 50, h: 62, vue: 'automne', after: 3 },
  { id: 't5', x: 240, y: 92, w: 58, h: 62, vue: 'nuit', after: 3 },
  { id: 't6', x: 352, y: 284, w: 50, h: 62, vue: 'neige', after: 4 },
  { id: 't7', x: 48, y: 372, w: 50, h: 62, vue: 'nuit', after: 4 },
  { id: 't8', x: 352, y: 372, w: 50, h: 62, vue: 'pluie', after: 5 },
  { id: 't9', x: 84, y: 92, w: 58, h: 62, vue: 'banc', after: 5 },
  { id: 't10', x: 316, y: 92, w: 58, h: 62, vue: 'pont', after: 5 },
];
/** When each picture goes up: the music has a note for it. */
const CLOUS = MUR.map((m, i) => MATINS[m.after].from + 0.42 + (i % 3) * 0.16);

const accroche = (at: number): Piste => ({ keys: [[0, { s: 0, o: 0 }], [at - 0.02, { s: 0.3, o: 0 }], [at + 0.16, { s: 1.12, o: 1 }], [at + 0.3, { s: 1 }]] });
const PISTES: Record<string, Piste> = {
  /* I · the evening */
  'an-1970': { keys: [[0, { o: 0, s: 0.96 }], [0.35, { o: 1, s: 1 }], [1.2, { o: 1 }], [1.4, { o: 0 }]] },
  'soir-cam': { keys: [[1.4, { s: 1 }], [9, { s: 1.045, x: -6, y: -10 }]] },
  lampe: { every: 4.6, steps: [{ r: -1.6 }, { r: 1.6 }, { r: -1.6 }] },
  od: { keys: [[1.4, { x: 280, y: 742, s: 1.04, o: 1 }], [5, { x: 280, y: 742, s: 1.04 }, 'cubic-bezier(.5,0,.8,.8)'], [6.9, { x: 333, y: 648, s: 0.8 }, 'cubic-bezier(.2,.4,.6,1)'], [7.68, { x: 335, y: 640, s: 0.76 }, NET], [7.74, { o: 0 }]] },
  'od-corps': { keys: [[1.4, { r: 0 }], [2.3, { r: 1.4 }], [3.2, { r: -1 }], [4.1, { r: 0 }], ...Array.from({ length: 9 }, (_, i): Cle => [5 + i * 0.3, { r: i === 8 ? 0 : i % 2 ? 2 : -2, y: i % 2 ? -4 : 0 }])] },
  'od-tete': { keys: [[1.4, { r: 0 }], [2.6, { r: 5 }], [3.6, { r: -4 }], [4.6, { r: -7 }], [5.1, { r: 0 }]] },
  // the hand with the brush goes up: back in a moment
  'od-bd': { keys: [[1.4, { r: 0 }], [3.7, { r: 0 }], [4.15, { r: -172 }], [4.35, { r: -156 }], [4.55, { r: -174 }], [4.75, { r: -158 }], [5.3, { r: 0 }]] },
  'od-bg': { keys: [[5, { r: 0 }], [5.3, { r: 12 }], [5.6, { r: -8 }], [5.9, { r: 12 }], [6.2, { r: -8 }], [6.5, { r: 12 }], [6.8, { r: -8 }], [7.1, { r: 0 }]] },
  'od-jg': { keys: [[5, { sy: 1 }], ...Array.from({ length: 9 }, (_, i): Cle => [5.15 + i * 0.3, { sy: i % 2 ? 1 : 0.78 }])] },
  'od-jd': { keys: [[5, { sy: 1 }], ...Array.from({ length: 9 }, (_, i): Cle => [5.15 + i * 0.3, { sy: i % 2 ? 0.78 : 1 }])] },
  porte: { keys: [[1.4, { sx: 0.2 }], [7.1, { sx: 0.2 }], [7.75, { sx: 1 }, 'cubic-bezier(.3,.7,.4,1)']] },
  rai: { keys: [[1.4, { sx: 1, o: 1 }], [7.1, { sx: 1, o: 1 }], [7.75, { sx: 0.02, o: 0 }]] },
  'lu-peint': { keys: [[0, { o: 1 }, NET], [7.75, { o: 0 }, NET]] },
  'lu-seul': { keys: [[0, { o: 0 }, NET], [7.75, { o: 1 }, NET]] },
  'portrait-cam': { keys: [[9, { s: 1 }], [11.4, { s: 1.07 }]] },
  'portrait-nuit': { keys: [[9, { o: 0.5 }], [9.8, { o: 0.5 }], [11.2, { o: 0 }]] },
  'portrait-jour': { keys: [[9, { x: -190, o: 0 }], [9.9, { x: -150, o: 0 }], [11.4, { x: 30, o: 0.5 }]] },
  // the brush comes up to where the face should be, and goes away again
  pinceau: { keys: [[9, { x: 120, y: 260, r: 12 }], [9.75, { x: 0, y: 0, r: 0 }], [10.35, { x: 3, y: 4, r: -2 }], [11.2, { x: 70, y: 250, r: 14 }]] },

  /* II · the mornings */
  'matins-cam': { keys: [[11.4, { s: 1 }], [27, { s: 1.05, y: -4 }]] },
  ...Object.fromEntries(MATINS.map((m) => [m.id, entre(m.from, m.to)])),
  ...Object.fromEntries(MATINS.map((m, i) => [`${m.id}-p`, { keys: traverse(PONT, m.from + (i ? 0.1 : 0.5), m.to - (i === 5 ? 0.3 : 0.05), 0.92) }])),
  ...Object.assign({}, ...MATINS.map((m) => marche(m.id, m.pas))),
  petales: { every: 7, steps: [{ y: 0, x: 0 }, { y: 470, x: 0 }], ease: DROIT },
  feuilles: { every: 3.8, steps: [{ y: 0 }, { y: 470 }], ease: DROIT },
  neige: { every: 5, steps: [{ y: 0 }, { y: 470 }], ease: DROIT },
  pluie: { every: 0.72, steps: [{ y: 0 }, { y: 470 }], ease: DROIT },
  petales6: { every: 7, steps: [{ y: 0 }, { y: 470 }], ease: DROIT },
  peniche: { keys: [[14.7, { x: 350 }, DROIT], [16.9, { x: 170 }]] },
  'vitre-nuit': nuits(1, MATINS.slice(1).map((m) => m.from)),
  'piece-nuit': nuits(0.62, MATINS.slice(1).map((m) => m.from)),
  ...Object.fromEntries(MUR.map((m, i) => [m.id, accroche(CLOUS[i])])),
  gris: { keys: [[0, { o: 0 }, NET], [MATINS[3].from, { o: 1 }, NET]] },
  blanc: { keys: [[0, { o: 0 }, NET], [MATINS[5].from, { o: 1 }, NET]] },
  // his head goes with her, from one bank to the other
  'lu-tete': { keys: [[11.4, { x: 0, r: 0, y: 3 }], ...MATINS.flatMap((m): Cle[] => [[m.from + 0.35, { x: -7, r: -4, y: 0 }], [m.to - 0.3, { x: 7, r: 4 }]]), [34.6, { x: 0, r: 0, y: 0 }], [35.6, { x: -7, r: -4 }], [36.7, { x: 5, r: 3 }], [37.6, { x: 0, r: 0, y: 6 }]] },
  'lu-corps': { every: 4.4, steps: [{ y: 0 }, { y: -2.6 }, { y: 0 }] },

  /* III · the handle */
  'poignee-cam': { keys: [[27, { s: 1 }], [31.4, { s: 1.06 }]] },
  loin: { keys: traverse(GRAND, 27, 31.2, 2.35, 0.2, 0.86) },
  ...marche('loin', 0.92),
  'ma': { keys: [[27, { x: 40, y: 420, r: 8 }], [28.7, { x: 0, y: 0, r: 0 }], [28.95, { x: 0.8, y: -1 }], [29.2, { x: -0.8, y: 1 }], [29.45, { x: 0.8, y: -1 }], [29.7, { x: -0.8, y: 1 }], [29.95, { x: 0, y: 0 }], [30.3, { x: 0, y: 10, r: 2 }], [31.4, { x: 30, y: 400, r: 10 }]] },
  'ma-doigts': { keys: [[27, { sy: 0.94 }], [28.7, { sy: 1 }], [29.95, { sy: 1 }], [30.4, { sy: 0.62 }]] },
  'ma-pouce': { keys: [[27, { r: 0 }], [28.7, { r: -10 }], [29.95, { r: -10 }], [30.4, { r: 26 }]] },
  'mains-cam': { keys: [[31.4, { s: 1 }], [34.6, { s: 1.05 }]] },
  taches: { keys: [[31.4, { o: 0 }], [32.05, { o: 0 }], [32.3, { o: 1 }]] },
  'pont-cam': { keys: [[34.6, { s: 1.05, y: -4 }], [39, { s: 1.12, y: 14 }]] },
  petalesFin: { every: 9, steps: [{ y: 0 }, { y: 470 }], ease: DROIT },
};

/** The eye of the camera: the round opening of the silent films, round what matters. `[at, radius %, x %, y %]` */
type Oeil = Array<[number, number, number, number]>;
const OUVRE: Oeil = [[0, 100, 50, 50], [1.38, 100, 50, 50], [1.4, 0, 72, 68], [2.3, 100, 72, 68]];
const ferme = (end: number, x: number, y: number): Oeil => [[end - 2, 100, 50, 50], [end - 0.6, 15, x, y], [end - 0.3, 15, x, y], [end, 0, x, y]];

/* ---- the other reels ----------------------------------------------------------------------- */
/** The same six mornings at another pace. `vient`: on which of them she comes by. */
function annees(h: number[], fin: number, vient: number[], clous: Record<string, number>): Record<string, Piste> {
  const to = (i: number) => h[i + 1] ?? fin + 1;
  const nuit = h.slice(1);
  return {
    'matins-cam': { keys: [[0, { s: 1 }], [fin, { s: 1.05, y: -4 }]] },
    ...Object.fromEntries(MATINS.map((m, i) => [m.id, entre(h[i], to(i))])),
    ...Object.fromEntries(MATINS.map((m, i) => [`${m.id}-p`, vient.includes(i) ? { keys: traverse(PONT, h[i] + 0.2, to(i) - 0.05, 0.92) } : ABSENTE])),
    peniche: { keys: [[h[1], { x: 350 }, DROIT], [to(1), { x: 170 }]] },
    'vitre-nuit': nuits(1, nuit, fin - 1.9),
    'piece-nuit': nuits(0.62, nuit, fin - 1.9),
    ...Object.fromEntries(MUR.map((m) => [m.id, clous[m.id] ? accroche(clous[m.id]) : CACHE])),
    gris: { keys: [[0, { o: 0 }, NET], [h[3], { o: 1 }, NET]] },
    blanc: { keys: [[0, { o: 0 }, NET], [h[5], { o: 1 }, NET]] },
  };
}
const ABSENTE: Piste = { keys: [[0, { x: -400, o: 0 }]] };
const CACHE: Piste = { keys: [[0, { s: 0, o: 0 }]] };
const JOUR: Piste = { keys: [[0, { o: 0 }]] };

export type BandeId = 'vrai' | 'debut' | 'jamais' | 'une' | 'reve';
export type Bande = { duree: number; plans: Array<[PlanId, number]>; pistes: Record<string, Piste>; arrets: Array<[at: number, hold: number]>; oeil: Oeil; clous: number[] };
const JAMAIS = [0, 1.7, 2.9, 4.1, 5.4, 6.6];
const UNE = [0, 3.7, 4.9, 6.1, 7.4, 8.5];
/** How far she is on the bridge when his hand stops: the dream goes on from there. */
const LA = 0.2 + (0.66 * 2.6) / 4.2;
const SALUT = { from: 2.8, stop: 4.7, leve: 5.3, fin: 8.6 };
export const BANDES: Record<BandeId, Bande> = {
  vrai: { duree: DUREE, plans: PLANS, pistes: PISTES, arrets: ARRETS, oeil: [...OUVRE, ...ferme(DUREE, 50, 58)], clous: CLOUS },
  /* the evening, and the first morning after it: nobody on the bridge */
  debut: {
    duree: 14.4, plans: [['titre', 0], ['soir', 1.4], ['portrait', 9], ['matins', 11.4]],
    pistes: { ...PISTES, m1: entre(11.4, 15), 'm1-p': ABSENTE, 'vitre-nuit': JOUR, 'piece-nuit': JOUR, 'lu-tete': { keys: [[11.4, { x: 0, r: 0, y: 3 }], [12.3, { x: -7, r: -4, y: 0 }], [12.7, { x: -7, r: -4 }], [13.7, { x: 7, r: 4 }], [14.3, { x: 0, r: 0 }]] } },
    arrets: [[0.6, 1.4], [3.4, 2.6], [6.6, 2.8], [10.6, 2.4], [13, 2]], oeil: OUVRE, clous: [],
  },
  /* «jamais»: the years go by, and nothing hangs on the wall */
  jamais: {
    duree: 9.6, plans: [['matins', 0]],
    pistes: { ...PISTES, ...annees(JAMAIS, 9.6, [], {}), 'lu-tete': { keys: [[0, { x: 0, r: 0, y: 0 }], [0.7, { x: -8, r: -5 }], [1.4, { x: 8, r: 5 }], [2.3, { x: -7, r: -4 }], [3.5, { x: 6, r: 3 }], [4.8, { x: -3, r: -2, y: 2 }], [6, { x: 0, r: 0, y: 5 }], [7.6, { y: 12, r: 3 }]] } },
    arrets: [[0.9, 1.6], [2.3, 1.5], [3.5, 1.5], [4.7, 1.5], [6, 1.5], [7.4, 2.2]], oeil: ferme(9.6, 36, 74), clous: [],
  },
  /* «une seule fois»: one morning, one picture, and then only the bridge */
  une: {
    duree: 11.2, plans: [['matins', 0]],
    pistes: { ...PISTES, ...annees(UNE, 11.2, [0], { t1: 4.2 }), 'lu-tete': { keys: [[0, { x: 0, r: 0, y: 0 }], [0.6, { x: -7, r: -4 }], [3.4, { x: 7, r: 4 }], [4.4, { x: -7, r: -4 }], [5.6, { x: 5, r: 3 }], [6.8, { x: -3, r: -2, y: 2 }], [8.2, { x: 0, r: 0, y: 5 }], [9.6, { y: 12, r: 3 }]] } },
    arrets: [[1.9, 2.2], [4.7, 1.8], [5.6, 1.5], [6.8, 1.5], [8, 1.5], [9.2, 2.2]], oeil: ferme(11.2, 36, 74), clous: [4.2],
  },
  /* «il a ouvert»: what he only ever dreamt */
  reve: {
    duree: 11, plans: [['poignee', 0], ['ouverte', SALUT.from]],
    pistes: {
      ...PISTES,
      'poignee-cam': { keys: [[0, { s: 1.04 }], [2.8, { s: 1.08 }]] },
      loin: { keys: traverse(GRAND, 0, 4.2, 2.35, LA, 0.86) },
      ma: { keys: [[0, { x: 0, y: 0, r: 0 }], [0.35, { x: 0.8, y: 3 }], [1.05, { x: 2, y: -92 }], [1.45, { x: 0, y: -88 }], [2.25, { x: -46, y: -36, r: -10 }], [2.8, { x: -48, y: -32 }]] },
      'ma-doigts': { keys: [[0, { sy: 1 }], [1.05, { sy: 1 }], [1.4, { sy: 0.66 }]] },
      'ma-pouce': { keys: [[0, { r: -10 }], [1.05, { r: -10 }], [1.4, { r: 28 }]] },
      tour: { keys: [[0, { r: 0 }], [1.45, { r: 0 }], [2.25, { r: 72 }]] },
      'ouverte-cam': { keys: [[SALUT.from, { s: 1.02 }], [11, { s: 1.1, y: 12 }]] },
      'aile-g': { keys: [[SALUT.from + 0.15, { sx: 1 }], [SALUT.from + 1.35, { sx: 0.2 }, 'cubic-bezier(.3,.7,.4,1)']] },
      'aile-d': { keys: [[SALUT.from + 0.15, { sx: 1 }], [SALUT.from + 1.35, { sx: -0.24 }, 'cubic-bezier(.3,.7,.4,1)']] },
      'sal-p': { keys: traverse(PONT, SALUT.from, SALUT.stop, 0.98, 0.3, 0.53) },
      ...Object.fromEntries((['g', 'd'] as const).map((k) => [`sal-${k}`, { keys: [...Array.from({ length: 5 }, (_, i): Cle => [SALUT.from + i * 0.42, { r: (i % 2 ? -22 : 22) * (k === 'g' ? 1 : -1) }]), [SALUT.stop + 0.1, { r: 0 }]] } as Piste])),
      'sal-c': { keys: Array.from({ length: 10 }, (_, i): Cle => [SALUT.from + i * 0.21, { y: i % 2 ? -2.4 : 0 }]) },
      'sal-f': { every: 1.1, steps: [{ r: -10 }, { r: 14 }, { r: -10 }] },
      'sal-b': { keys: [[SALUT.leve - 0.3, { r: 0 }], [SALUT.leve + 0.3, { r: -168 }], ...Array.from({ length: 11 }, (_, i): Cle => [SALUT.leve + 0.55 + i * 0.26, { r: i % 2 ? -172 : -138 }])] },
      'lu-bras': { keys: [[SALUT.leve + 0.6, { y: 210, r: 18 }], [SALUT.leve + 1.35, { y: 0, r: 0 }], ...Array.from({ length: 9 }, (_, i): Cle => [SALUT.leve + 1.6 + i * 0.3, { r: i % 2 ? -3 : 9 }])] },
      'lu-tete': { keys: [[SALUT.from, { x: -2, r: -1, y: 0 }], [SALUT.stop, { x: 2, r: 1 }], [SALUT.leve + 1, { x: 3, r: 4, y: -3 }]] },
      vent: { every: 5.2, steps: [{ x: 26, y: 0 }, { x: -44, y: 470 }], ease: DROIT },
      or: { keys: [[SALUT.from, { o: 0 }], [SALUT.from + 1.6, { o: 0.3 }]] },
    },
    arrets: [[0.2, 1], [2.3, 1.8], [4.6, 2], [6.5, 3.4]], oeil: ferme(11, 50, 56), clous: [],
  },
};
export const planAt = (bande: BandeId, t: number): PlanId => { const { plans } = BANDES[bande]; return plans.reduce<PlanId>((now, [id, from]) => (t >= from ? id : now), plans[0][0]); };
export const iris = (bande: BandeId): Keyframe[] => {
  const { oeil, duree } = BANDES[bande];
  const all = oeil[0][0] > 0 ? [[0, 100, 50, 50] as Oeil[number], ...oeil] : oeil;
  return [...all, ...(all[all.length - 1][0] < duree ? [[duree, 100, 50, 50] as Oeil[number]] : [])].map(([at, r, x, y]) => ({ offset: at / duree, clipPath: `circle(${r}% at ${x}% ${y}%)`, easing: 'ease-in-out' }));
};

/** Where the true film stops and waits for a sentence, and what of the picture is seen meanwhile. */
export type Arret = 'revue' | 'fenetre';
export const ATTENTES: Record<Arret, { bande: BandeId; at: number; cadre: [number, number, number, number] }> = {
  revue: { bande: 'debut', at: 14.4, cadre: [40, 346, 320, 320] },
  fenetre: { bande: 'vrai', at: 29.6, cadre: [20, 284, 360, 360] },
};
/** What a sentence can turn into: the stretch that is shown, when its words stand under it, and one picture of it. */
export type Version = 'jamais' | 'une' | 'matins' | 'reve' | 'ferme';
export const VERSIONS: Record<Version, { arret: Arret; bande: BandeId; from: number; to: number; mots: [number, number]; vue: number; cadre: [number, number, number, number] }> = {
  jamais: { arret: 'revue', bande: 'jamais', from: 0, to: 9.6, mots: [0.5, 8.2], vue: 4.7, cadre: [40, 346, 320, 320] },
  une: { arret: 'revue', bande: 'une', from: 0, to: 11.2, mots: [0.5, 9.8], vue: 2.35, cadre: [40, 346, 320, 320] },
  matins: { arret: 'revue', bande: 'vrai', from: 11.4, to: 29.6, mots: [12.4, 26.6], vue: 18.3, cadre: [40, 346, 320, 320] },
  reve: { arret: 'fenetre', bande: 'reve', from: 0, to: 11, mots: [0.4, 9.4], vue: 6.5, cadre: [20, 330, 360, 360] },
  ferme: { arret: 'fenetre', bande: 'vrai', from: 29.6, to: DUREE, mots: [30, 37.6], vue: 36.2, cadre: [20, 330, 360, 360] },
};

/* ---- the shots ---------------------------------------------------------------------------- */
type Couche = { cadre: string };
/** A part of the picture keeps its upper edge: what a small phone has no room for is cut off below. */
const Svg = ({ cadre, children }: Couche & { children: React.ReactNode }) => <svg className="fl-couche" viewBox={cadre} preserveAspectRatio={cadre === '0 0 400 800' ? 'xMidYMid slice' : 'xMidYMin slice'} aria-hidden="true" focusable="false">{children}</svg>;
const Plan = ({ id, on, cam, children }: { id: PlanId; on: boolean; cam: string; children: React.ReactNode }) => <div className="fl-plan" data-plan={id} hidden={!on}><div className="fl-cam" data-a={cam}>{children}</div></div>;

/** 1970: dark hair, dark moustache. The figure's own whites are recoloured, nothing else. */
const JEUNE = '#4a3324';
function Jeune({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<SVGGElement>(null);
  React.useLayoutEffect(() => {
    ref.current?.querySelectorAll('[fill="#f4efe3"],[stroke="#f4efe3"]').forEach((el) => {
      if (el.tagName === 'circle') return;
      if (el.getAttribute('fill') === '#f4efe3') el.setAttribute('fill', JEUNE);
      if (el.getAttribute('stroke') === '#f4efe3') el.setAttribute('stroke', JEUNE);
    });
    ref.current?.querySelectorAll('path[stroke="#d8d0bf"]').forEach((el) => el.setAttribute('stroke', '#6b4c37'));
  });
  return <g ref={ref}>{children}</g>;
}
/** He looks at his hand and stays with it: on the stage the same gesture ends proudly. */
const mainsNues: FigureDef = (() => {
  const g = lucien.gestures.signature;
  const [look, turn] = [g.keys[2], g.keys[3]];
  return { ...lucien, key: 'lucien-film', gestures: { ...lucien.gestures, signature: { ...g, face: { ...lucien.expressions.emu, gaze: [-3, 4] }, then: undefined, seconds: 4.6, keys: [{ at: 0, ease: 'cubic-bezier(.6,0,.3,1)' }, { ...look, at: 0.16 }, { ...look, at: 0.4 }, { ...turn, at: 0.6 }, { ...turn, at: 0.94 }, { at: 1 }], peak: 2 } } };
})();

const Planches = ({ y, c, d }: { y: number; c: string; d: string }) => <><R x={-60} y={y} w={520} h={900 - y} f={c} />{[34, 78, 128, 184].map((k) => <L key={k} d={`M-60,${y + k} L460,${y + k}`} c={d} w={3} />)}</>;

function Soir({ on, cadre }: { on: boolean; cadre: string }) {
  return (
    <Plan id="soir" on={on} cam="soir-cam">
      <Svg cadre={cadre}>
        <R x={-60} y={-60} w={520} h={760} f="#a98257" />
        {/* the pool of the lamp on the wall */}
        <ellipse cx={186} cy={430} rx={214} ry={270} fill="#c9a878" /><ellipse cx={186} cy={440} rx={150} ry={204} fill="#dcbd8a" />
        <Planches y={640} c="#7d522c" d="#6b4428" />
        <ellipse cx={190} cy={706} rx={196} ry={48} fill="#9a683a" />
        {/* the window, and the night in it */}
        <R x={24} y={150} w={112} h={214} r={3} f="#e8d5ac" /><R x={33} y={159} w={94} h={196} f={C.night} />
        <circle cx={104} cy={196} r={11} fill="#f8f3e8" /><Houses x={33} y={236} w={94} h={76} night seed={3} /><R x={33} y={310} w={94} h={45} f="#1b3a55" />
        <R x={76} y={156} w={7} h={202} f="#e8d5ac" /><R x={28} y={218} w={104} h={6} f="#e8d5ac" /><R x={16} y={362} w={128} h={10} r={3} f="#d9c292" />
        {/* the door, and the light of the stairs */}
        <R x={284} y={290} w={108} h={356} r={4} f="#5a3a22" /><R x={294} y={301} w={88} h={343} f="#f0cf7a" />
        <path d="M294,644 L294,600 L316,600 L316,574 L338,574 L338,548 L360,548 L360,522 L382,522 L382,644 Z" fill="#cf9a4a" />
        <L d="M300,560 L382,452" c="#8a5a32" w={5} /><L d="M322,574 L322,532 M344,548 L344,504 M366,522 L366,476" c="#8a5a32" w={3} />
      </Svg>
      <Svg cadre={cadre}>
        <A a="rai" x={338} y={646}><path d="M-44,0 L44,0 L18,150 L-132,150 Z" fill="#f3c318" opacity={0.26} /></A>
        {/* his easel, turned to us */}
        <L d="M136,700 L176,372 M226,700 L188,372 M181,380 L181,682" c={C.woodDark} w={8} />
        <g transform="translate(125 430)"><Portrait /></g>
        <R x={112} y={578} w={138} h={11} r={4} f={C.woodDark} />
        <g data-a="lu-peint"><g transform="translate(-6 356)"><Jeune><VivantFigure id="lucien" figure={lucien} expression="joie" gesture="bravo" loop size={156} label="" /></Jeune></g></g>
        <g data-a="lu-seul"><g transform="translate(-6 356)"><Jeune><VivantFigure id="lucien" figure={{ ...lucien, key: 'lucien-seul' }} expression="emu" size={156} label="" /></Jeune></g></g>
        <g data-a="od"><ellipse cx={0} cy={0} rx={56} ry={9} fill="#14110d" opacity={0.2} /><DeDosGrande /></g>
        <A a="porte" x={382} y={301}><R x={-88} y={0} w={88} h={343} f="#8a5a32" /><R x={-76} y={18} w={64} h={136} r={3} f="#6b4428" /><R x={-76} y={176} w={64} h={146} r={3} f="#6b4428" /><circle cx={-79} cy={176} r={6} fill={C.brass} /></A>
      </Svg>
      <Svg cadre={cadre}><A a="lampe" x={190} y={-80}><g transform="translate(-190 80)"><Lamp x={190} y={40} drop={196} glow={0} /></g></A></Svg>
    </Plan>
  );
}

function PortraitVide({ on, cadre }: { on: boolean; cadre: string }) {
  return (
    <Plan id="portrait" on={on} cam="portrait-cam">
      <Svg cadre={cadre}>
        <R x={-60} y={-60} w={520} h={920} f="#dfc394" />
        <L d="M72,900 L186,60 M344,900 L214,60" c={C.woodDark} w={22} />
        <g transform="translate(52 196) scale(2.64)"><Portrait /></g>
        <R x={22} y={584} w={356} h={30} r={9} f={C.woodDark} />
        <R x={62} y={566} w={64} h={19} r={5} f={MANTEAU} /><R x={140} y={568} w={52} h={17} r={5} f={C.red} /><R x={318} y={566} w={34} h={19} r={5} f={C.yellow} />
      </Svg>
      <Svg cadre={cadre}>
        <g data-a="portrait-jour"><path d="M60,-60 L250,-60 L120,860 L-70,860 Z M286,-60 L420,-60 L290,860 L156,860 Z" fill="#fff6d8" /></g>
        <A a="pinceau" x={222} y={336}>
          <path d="M14,34 L132,300" stroke="#a86a32" strokeWidth={17} strokeLinecap="round" /><path d="M8,20 L20,48" stroke={C.stone} strokeWidth={20} /><path d="M-2,22 Q-18,-8 -8,-34 Q14,-14 20,12 Z" fill={C.cream} /><path d="M-13,-10 Q-14,-22 -8,-34 Q0,-26 6,-16 Z" fill={OCRE} />
          <path d="M98,196 Q74,214 88,250 Q104,300 170,360 L250,300 Q196,250 176,206 Q150,170 122,186 Z" fill="#e8b896" /><path d="M96,214 Q118,200 134,226 M100,240 Q124,226 142,252 M112,268 Q134,254 152,278" fill="none" stroke="#c48a68" strokeWidth={4} strokeLinecap="round" />
          <path d="M150,350 L254,270 L420,470 L270,560 Z" fill="#3f63a8" />
        </A>
        <g data-a="portrait-nuit"><R x={-60} y={-60} w={520} h={920} f={C.night} /></g>
      </Svg>
    </Plan>
  );
}
const OCRE = '#d9a27c';

const VUE = { x: 84, y: 156, w: 232, h: 434 };
/** What is always out there: the sky, the roofs, the water. */
const Dehors = () => (
  <g>
    <R x={-60} y={140} w={520} h={460} f={C.sky} />
    <Houses x={70} y={222} w={260} h={196} seed={7} />
    <R x={60} y={410} w={280} h={190} f="#5d9099" /><R x={60} y={404} w={280} h={10} f="#cdbf9f" />
    {[446, 476, 528, 556].map((y, i) => <path key={y} d={`M${92 + i * 26},${y} q10,-4 20,0 t20,0 t20,0`} fill="none" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" opacity={0.42} />)}
  </g>
);
const HIVER = <><path d="M60,404 h280 v9 h-280 Z" fill="#ffffff" /><R x={60} y={414} w={280} h={186} f="#a9c0cc" o={0.55} /></>;
function Saison({ m, a }: { m: Matin; a?: string }) {
  const hiver = m.saison === 'hiver';
  const nu = hiver;
  return (
    <g>
      {m.saison === 'ete' ? <circle cx={262} cy={200} r={20} fill={C.yellow} /> : null}
      {m.saison === 'automne' ? <R x={60} y={140} w={280} h={460} f="#e9a24a" o={0.16} /> : null}
      {hiver ? <><R x={60} y={140} w={280} h={270} f="#eef3f6" o={0.55} />{HIVER}</> : null}
      {m.saison === 'pluie' ? <R x={60} y={140} w={280} h={460} f="#4f6377" o={0.42} /> : null}
      {m.saison === 'ete' ? <A a="peniche" y={452}><path d="M0,0 L150,0 L138,22 L14,22 Z" fill={C.redDark} /><R x={96} y={-20} w={34} h={20} r={3} f={C.cream} /><R x={102} y={-14} w={10} h={9} r={2} f="#9fb0c4" /><R x={116} y={-14} w={10} h={9} r={2} f="#9fb0c4" /></A> : null}
      <Passerelle {...PONT} neige={hiver} />
      {a ? <g data-a={`${a}-p`}><Passante a={a} cheveux={m.cheveux} parapluie={m.saison === 'pluie'} /></g> : null}
      <Passerelle {...PONT} neige={hiver} devant />
      <Arbre x={98} y={598} s={1.12} c={m.arbre} nu={nu} neige={hiver} /><Arbre x={308} y={600} s={0.98} c={m.arbre} nu={nu} neige={hiver} />
    </g>
  );
}
/** The room round the window: the wall with a hole in it, so that whatever is outside needs no clipping. */
const Mur = ({ ouvert }: { ouvert?: boolean }) => (
  <g>
    <path d={`M-60,-60 H460 V860 H-60 Z M${VUE.x},${VUE.y} V${VUE.y + VUE.h} H${VUE.x + VUE.w} V${VUE.y} Z`} fillRule="evenodd" fill="#efdcb9" />
    <R x={-60} y={-60} w={520} h={86} f="#d9bf90" />
    <Planches y={690} c="#a9743f" d="#946231" />
    <path d={`M${VUE.x - 13},${VUE.y - 13} H${VUE.x + VUE.w + 13} V${VUE.y + VUE.h + 6} H${VUE.x - 13} Z M${VUE.x},${VUE.y} V${VUE.y + VUE.h} H${VUE.x + VUE.w} V${VUE.y} Z`} fillRule="evenodd" fill={C.cream} />
    {ouvert ? null : (
      <>
        <R x={194} y={VUE.y - 4} w={12} h={VUE.h + 8} f={C.cream} /><L d={`M200,${VUE.y} L200,${VUE.y + VUE.h}`} c="#d9ccae" w={2} />
        <R x={VUE.x - 4} y={270} w={VUE.w + 8} h={8} f={C.cream} />
        <R x={196.500} y={300} w={7} h={270} r={3} f={C.brass} /><R x={191} y={404} w={18} h={34} r={8} f={C.brass} /><R x={176} y={416} w={26} h={9} r={4} f="#a8830a" />
      </>
    )}
    <R x={VUE.x - 26} y={VUE.y + VUE.h + 4} w={VUE.w + 52} h={16} r={5} f="#e3d2ac" />
    <Plant x={300} y={VUE.y + VUE.h + 2} s={0.7} pot={C.blue} />
  </g>
);
const LUCIEN: [number, number] = [142, 696];

function Matins({ on, cadre }: { on: boolean; cadre: string }) {
  const chute = { x: 84, y: 150, w: 232, h: 470 };
  return (
    <Plan id="matins" on={on} cam="matins-cam">
      <Svg cadre={cadre}><Dehors /></Svg>
      <Svg cadre={cadre}>
        {MATINS.map((m) => <g key={m.id} data-a={m.id}><Saison m={m} a={m.id} />
          {m.id === 'm1' ? <Chute a="petales" {...chute} n={10} quoi="petale" /> : null}{m.id === 'm6' ? <Chute a="petales6" {...chute} n={10} quoi="petale" /> : null}
          {m.saison === 'automne' ? <Chute a="feuilles" {...chute} n={12} quoi="feuille" /> : null}{m.saison === 'hiver' ? <Chute a="neige" {...chute} n={34} quoi="neige" /> : null}
          {m.saison === 'pluie' ? <Chute a="pluie" {...chute} n={24} quoi="pluie" /> : null}
        </g>)}
        <g data-a="vitre-nuit"><R x={-60} y={140} w={520} h={470} f={C.night} /><circle cx={258} cy={206} r={15} fill="#f8f3e8" />{[[112, 200], [150, 186], [176, 232], [286, 250], [124, 246]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={2} fill="#f8f3e8" />)}</g>
      </Svg>
      <Svg cadre={cadre}><Mur /></Svg>
      <Svg cadre={cadre}>
        {MUR.map((m) => <A key={m.id} a={m.id} x={m.x} y={m.y}><Tableau w={m.w} h={m.h} vue={m.vue} /></A>)}
        <A a="lu-corps" x={LUCIEN[0]} y={LUCIEN[1]}><LucienDeDos cheveux={[['', JEUNE, '#6b4c37'], ['gris', '#9b9188', '#b9b0a6'], ['blanc', '#f4efe3', '#d8d0bf']]} /></A>
        <g data-a="piece-nuit"><R x={-60} y={-60} w={520} h={920} f="#142457" /></g>
      </Svg>
    </Plan>
  );
}

function Poignee({ on, cadre }: { on: boolean; cadre: string }) {
  return (
    <Plan id="poignee" on={on} cam="poignee-cam">
      <Svg cadre={cadre}>
        <R x={-60} y={-60} w={520} h={920} f={C.sky} />
        <g opacity={0.8}><Houses x={-60} y={96} w={520} h={330} seed={4} /></g>
        <R x={-60} y={424} w={520} h={440} f="#5d9099" /><R x={-60} y={414} w={520} h={14} f="#cdbf9f" />
        {[520, 600, 690, 740].map((y, i) => <path key={y} d={`M${-10 + i * 60},${y} q22,-8 44,0 t44,0 t44,0`} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.36} />)}
      </Svg>
      <Svg cadre={cadre}>
        <Passerelle {...GRAND} /><g data-a="loin"><Passante a="loin" cheveux="#efe9dd" /></g><Passerelle {...GRAND} devant />
        {/* the glass lies between them */}
        <R x={-60} y={-60} w={520} h={920} f="#dfe8ee" o={0.3} /><path d="M-60,330 L150,60 L196,60 L-60,392 Z M250,860 L460,590 L460,640 L290,860 Z" fill="#ffffff" opacity={0.26} />
      </Svg>
      <Svg cadre={cadre}>
        <R x={168} y={-60} w={64} h={920} f={C.cream} /><L d="M200,-60 L200,860" c="#d9ccae" w={3} /><R x={-60} y={150} w={520} h={30} f={C.cream} /><R x={-60} y={176} w={520} h={5} f="#e3d2ac" /><R x={228} y={-60} w={5} h={920} f="#e3d2ac" />
        {/* the lock of the window: one turn, and it would be open */}
        <R x={192} y={196} w={16} h={700} r={6} f={C.brass} /><R x={192} y={196} w={5} h={700} r={2} f="#dcb52e" /><R x={176} y={292} w={48} h={96} r={24} f={C.brass} /><R x={182} y={298} w={36} h={84} r={18} f="#dcb52e" />
        <A a="tour" x={200} y={338}><path d="M0,2 L62,8" stroke="#a8830a" strokeWidth={24} strokeLinecap="round" /><path d="M0,-2 L62,4" stroke={C.brass} strokeWidth={20} strokeLinecap="round" /></A><circle cx={200} cy={338} r={15} fill="#a8830a" /><circle cx={200} cy={337} r={8} fill="#dcb52e" />
        <A a="ma" x={262} y={556}><g transform="scale(1.32)"><Main /></g></A>
      </Svg>
    </Plan>
  );
}

function Mains({ on, cadre }: { on: boolean; cadre: string }) {
  return (
    <Plan id="mains" on={on} cam="mains-cam">
      <Svg cadre={cadre}>
        <R x={-60} y={-60} w={520} h={920} f="#efdcb9" />
        <path d="M262,-60 H460 V860 H262 Z" fill={C.cream} /><R x={280} y={-60} w={200} h={920} f={C.sky} /><R x={280} y={420} w={200} h={440} f="#5d9099" /><g opacity={0.8}><Houses x={280} y={170} w={200} h={252} seed={7} /></g><R x={280} y={190} w={200} h={14} f={C.cream} />
        <path d="M262,560 L262,860 L-60,860 L-60,760 Z" fill="#f7ebcd" />
        <g transform="translate(66 190)"><Tableau w={92} h={116} vue="pont" /></g><g transform="translate(196 168)"><Tableau w={86} h={104} vue="nuit" /></g><g transform="translate(40 350)"><Tableau w={86} h={106} vue="neige" /></g>
      </Svg>
      <Svg cadre={cadre}>
        <g transform="translate(-42 72) scale(2.420)">
          <g className="fl-mains"><VivantFigure id="lucien" figure={mainsNues} expression="emu" gesture="signature" size={200} label="" /></g>
          <g data-a="taches"><circle cx={84} cy={262} r={2.100} fill={C.red} /><circle cx={90} cy={259} r={1.500} fill={C.yellow} /><circle cx={88} cy={266} r={1.800} fill={MANTEAU} /></g>
        </g>
      </Svg>
    </Plan>
  );
}

function PontVide({ on, cadre }: { on: boolean; cadre: string }) {
  return (
    <Plan id="pont" on={on} cam="pont-cam">
      <Svg cadre={cadre}><Dehors /><Saison m={MATINS[5]} /></Svg>
      <Svg cadre={cadre}><Chute a="petalesFin" x={84} y={150} w={232} h={470} n={7} quoi="petale" /></Svg>
      <Svg cadre={cadre}><Mur />{MUR.map((m) => <g key={m.id} transform={`translate(${m.x} ${m.y})`}><Tableau w={m.w} h={m.h} vue={m.vue} /></g>)}</Svg>
      <Svg cadre={cadre}><A a="lu-corps" x={LUCIEN[0]} y={LUCIEN[1]}><LucienDeDos cheveux={[['', '#f4efe3', '#d8d0bf']]} /></A></Svg>
    </Plan>
  );
}

/** The same window, both wings open into the room. */
function Ouverte({ on, cadre }: { on: boolean; cadre: string }) {
  const m = MATINS[5];
  return (
    <Plan id="ouverte" on={on} cam="ouverte-cam">
      <Svg cadre={cadre}><Dehors /><Passerelle {...PONT} /><g data-a="sal-p"><Passante a="sal" cheveux={m.cheveux} salut /></g><Passerelle {...PONT} devant /><Arbre x={98} y={598} s={1.12} c={m.arbre} /><Arbre x={308} y={600} s={0.98} c={m.arbre} /></Svg>
      <Svg cadre={cadre}>
        <Mur ouvert />{MUR.map((t) => <g key={t.id} transform={`translate(${t.x} ${t.y})`}><Tableau w={t.w} h={t.h} vue={t.vue} /></g>)}
        <A a="aile-g" x={VUE.x} y={VUE.y}><Aile w={VUE.w / 2} h={VUE.h} /></A><A a="aile-d" x={VUE.x + VUE.w} y={VUE.y}><g transform="scale(-1 1)"><Aile w={VUE.w / 2} h={VUE.h} /></g></A>
      </Svg>
      <Svg cadre={cadre}>
        <g transform={`translate(${LUCIEN[0]} ${LUCIEN[1]})`}><A a="lu-bras" x={104} y={96}><Bras /></A></g>
        <A a="lu-corps" x={LUCIEN[0]} y={LUCIEN[1]}><LucienDeDos cheveux={[['', '#f4efe3', '#d8d0bf']]} /></A>
        <g data-a="or"><R x={-60} y={-60} w={520} h={920} f="#ffd873" /></g>
        <Chute a="vent" x={-10} y={330} w={440} h={470} n={13} quoi="petale" />
      </Svg>
    </Plan>
  );
}

/** The shots of a reel, one on top of the other; only the one that is on is drawn. */
export function Plans({ bande, plan, cadre = [0, 0, 400, 800], titre, seul }: { bande: BandeId; plan: PlanId; cadre?: [number, number, number, number]; titre?: React.ReactNode; /** a still: the other shots are not needed */ seul?: boolean }) {
  const box = cadre.join(' ');
  const la = (id: PlanId) => (seul ? id === plan : BANDES[bande].plans.some(([x]) => x === id));
  return (
    <>
      {la('titre') ? <div className="fl-plan fl-titre" hidden={plan !== 'titre'}><div data-a="an-1970">{titre ?? <b>1970</b>}</div></div> : null}
      {la('soir') ? <Soir on={plan === 'soir'} cadre={box} /> : null}
      {la('portrait') ? <PortraitVide on={plan === 'portrait'} cadre={box} /> : null}
      {la('matins') ? <Matins on={plan === 'matins'} cadre={box} /> : null}
      {la('poignee') ? <Poignee on={plan === 'poignee'} cadre={box} /> : null}
      {la('ouverte') ? <Ouverte on={plan === 'ouverte'} cadre={box} /> : null}
      {la('mains') ? <Mains on={plan === 'mains'} cadre={box} /> : null}
      {la('pont') ? <PontVide on={plan === 'pont'} cadre={box} /> : null}
    </>
  );
}
