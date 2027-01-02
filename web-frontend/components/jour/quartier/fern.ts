/** Le quartier · what has a sign when one looks at it from far away, and what one can go to from there. */
import { HY, HY2 } from './ville/monde';
import { P3 } from './ville/plan';
import type { JeuId } from './socle/monde';

/** The signs of the overview: where they stand, from when on, and which ones give way first. */
export const FERN: Array<{ id: string; ab?: number; p: [number, number, number]; jeu?: JeuId; w: number }> = [
  { id: 'haus', p: [1.1, 20.2, -6], w: 9 },
  { id: 'gare', p: [8.4, 7.4, 15.4], w: 8 },
  { id: 'service', p: P3(4.6, 4.4, -1.4), jeu: 'service', w: 7 },
  { id: 'coquilles', p: P3(-10.2, 8.2, -5), jeu: 'coquilles', w: 6 },
  { id: 'trou', p: [-13.6, HY + 10.2, -20.5], jeu: 'trou', w: 6 },
  { id: 'canal', p: P3(-20.4, 1.6, 7), jeu: 'canal', w: 6 },
  { id: 'valises', p: [-0.9, 5.3, 15.4], jeu: 'valises', w: 5 },
  { id: 'toits', p: [3.4, 15.4, -5], jeu: 'toits', w: 5 },
  { id: 'fleuriste', p: P3(13, 9.5, -5), w: 4 },
  { id: 'boutique', ab: 10, p: P3(-17.2, 10.4, -5), w: 4 },
  { id: 'meubles', ab: 40, p: P3(22.9, 17, -5), w: 4 },
  { id: 'jardin', ab: 100, p: [-8.4, 4.4, 28.5], w: 4 },
  { id: 'peniche', ab: 100, p: P3(-31, 3.6, 5), w: 4 },
  { id: 'moulin', ab: 365, p: [-14.2, HY2 + 5.4, -35.6], w: 4 },
];
