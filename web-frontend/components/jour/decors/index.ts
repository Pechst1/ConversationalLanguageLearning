import type { SetId } from '../types';
import { arret, bus, lac, porte } from './dehors';
import { notaire, odile, palier } from './dedans';
import { atelier, cabinet, chezmoi, cuisine, gerance, redaction } from './chambres';
import type { Decor } from './kit';
import { lancry, peintre } from './lancry';
import { mistral } from './mistral';

export const DECORS: Record<SetId, Decor> = { mistral, porte, odile, arret, bus, lac, palier, notaire, cuisine, cabinet, gerance, redaction, atelier, chezmoi, lancry, peintre };
export { WORLD } from './kit';
export type { Decor, Spot } from './kit';
