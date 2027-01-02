/** What the command needs outside the browser. */
import type { Who } from '@/components/jour/types';
import { JAMBES } from '@/components/jour/mouvement/pas';
import { gensDe } from '@/components/jour/quartier/etat';

export { JEUX } from '@/components/jour/salle/matiere';
export { packFigure } from './pack-figure';

/** Everybody the quarter would let out into the street, among all who have legs to walk on. */
export const GENS = gensDe(Object.keys(JAMBES) as Who[], []);
