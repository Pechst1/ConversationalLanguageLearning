/**
 * Le mouvement · how somebody walks. The figures of the troupe are cut at the arms and the neck, not at the
 * hip, and their drawings belong to the story. So the walk borrows them: while somebody is on their way the
 * drawing ends at the hem, and two legs of the same cloth swing behind it. Once they stand they are whole again.
 */
import type { Who } from '../types';

export type Jambes = {
  /** where coat, apron or jumper end, in the figure's own 200 × 420 */
  ourlet: number;
  /** the middle of each leg */
  x: [number, number];
  drap: string; large: number;
  soulier: string; rx: number; ry: number;
  /** a turned-up hem, a sole: a stripe of its own across the leg */
  bande?: [y: number, colour: string];
};

const NAVY = '#14285f';
const INK = '#14110d';
const TERRE = '#4a4338';

/** Measured on the drawings (`components/cast/vivant/figures/*`). */
export const JAMBES: Partial<Record<Who, Jambes>> = {
  gus: { ourlet: 340, x: [89, 112], drap: NAVY, large: 14, soulier: INK, rx: 12.5, ry: 6 },
  marin: { ourlet: 367, x: [80, 120], drap: TERRE, large: 20, soulier: INK, rx: 17, ry: 8 },
  lila: { ourlet: 329, x: [88, 112], drap: '#1d3a8a', large: 14, soulier: '#d8321a', rx: 12, ry: 6.5, bande: [402, '#f8f3e8'] },
  margaux: { ourlet: 368, x: [89, 111], drap: NAVY, large: 12, soulier: INK, rx: 12, ry: 6 },
  marchand: { ourlet: 357, x: [85, 118], drap: TERRE, large: 13, soulier: INK, rx: 13, ry: 6.5 },
  romy: { ourlet: 342, x: [87, 113], drap: NAVY, large: 14, soulier: INK, rx: 12, ry: 6.5 },
  camille: { ourlet: 352, x: [88, 113], drap: NAVY, large: 13, soulier: INK, rx: 12, ry: 6.5, bande: [378, '#d8321a'] },
  lucien: { ourlet: 362, x: [88, 112], drap: '#5b4a3a', large: 14, soulier: '#6b4428', rx: 13, ry: 6.5 },
  roux: { ourlet: 359, x: [88, 113], drap: '#d8c29a', large: 15, soulier: '#8a5a32', rx: 14, ry: 6 },
  toi: { ourlet: 342, x: [88, 112], drap: NAVY, large: 14, soulier: INK, rx: 12, ry: 6.5 },
};

/** The set's units somebody covers in a second. Nobody in this house hurries; a crossing of the room takes two seconds. */
export const ALLURE = 215;
/** How long a way takes, in milliseconds: never a jerk, never a wait. */
export const duree = (from: number, to: number, allure = ALLURE): number => (from === to ? 0 : Math.round(Math.min(3200, Math.max(380, (Math.abs(to - from) / allure) * 1000))));
/** Where somebody stands before they come in, just outside the place. */
export const dehors = (cote: 'gauche' | 'droite', largeur: number, w: number): number => (cote === 'gauche' ? -w : largeur + w);
