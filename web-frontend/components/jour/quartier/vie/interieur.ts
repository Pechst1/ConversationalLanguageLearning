/**
 * What stands in the learner's flat. Today the quarter furnishes it: bare at the start, warmer with every stretch of the
 * story. Everything that draws the flat reads an `Interieur` and nothing else, so that one day it can come from what
 * somebody really owns; until then nothing here is kept, priced or counted.
 */
import type { Stade } from '../socle/ville';

export type Platz =
  'sitz' | 'teppich' | 'lampe' | 'haenge' | 'tisch' | 'klein' | 'regal' | 'bild1' | 'bild2' | 'pfl1' | 'pfl2' | 'bett' | 'balkon' | 'wand';
/** Which piece stands in which place (`moebel.ts` knows the pieces by these ids). */
export type Interieur = Partial<Record<Platz, string>>;

export const WAENDE: Record<string, string> = { kalk: '#ece3cf', blau: '#9db5d6', salbei: '#b4c7b0', rose: '#eabfa9', ocker: '#e6c27a' };
/** What grows on the balcony, as the town knows it (`balcon-…`). */
export const BALKON: Record<string, string> = { 'bal-geranien': 'geranien', 'bal-lavendel': 'lavendel', 'bal-zitrone': 'zitrone' };

const DEPART: Interieur = { wand: 'kalk', balkon: 'bal-geranien', pfl2: 'pfl-farn' };
const SEMAINES: Interieur = { ...DEPART, bild2: 'bild-sonne', haenge: 'hae-korb' };
const MOIS: Interieur = {
  ...SEMAINES,
  wand: 'salbei',
  pfl1: 'pfl-ficus',
  haenge: 'hae-gelb',
  teppich: 'tep-rund',
  bett: 'bett-rot',
  klein: 'kl-vase',
  sitz: 'sitz-gelb',
  lampe: 'lam-steh',
};
const AN: Interieur = { ...MOIS, bild1: 'bild-canal', regal: 'reg-holz', tisch: 'tisch-schreib' };

export const interieurDe = (stade: Stade): Interieur => (stade >= 100 ? AN : stade >= 40 ? MOIS : stade >= 10 ? SEMAINES : DEPART);
