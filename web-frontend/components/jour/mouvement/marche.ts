/** Le mouvement · the picture, as rules: a stage direction («Gus se met au milieu.»), where it puts somebody, and whether that is what they wanted. */
import type { Who } from '../types';
import type { Marche, Mise, PlaceId, TourMarche, Verbe } from './types';

export const VERBES: Record<Verbe, string> = { met: 'se met', assoit: 's’assoit' };
/** Beside whom: `pres` is whoever the picture is about. */
export const voisin = (p: PlaceId, pres: Who): Who | null => (p === 'pres' ? pres : p.startsWith('pres-') ? p.slice(5) as Who : null);
const FIXE: Partial<Record<PlaceId, string>> = { comptoir: 'derrière le comptoir', milieu: 'au milieu', fenetre: 'devant la fenêtre', table: 'à la table' };
/** `nom`: what whoever stands there is called. */
export const ditPlace = (p: PlaceId, nom: string): string => FIXE[p] ?? `à côté ${/^[AEIOUÉH]/.test(nom) ? 'd’' : 'de '}${nom}`;
export const phrase = (nom: string, m: Mise, cote: string): string => `${nom} ${VERBES[m.verbe]} ${ditPlace(m.place, cote)}.`;

/** Where the feet stand in the room (720 wide), and how far back: 0 behind the zinc, 1 in the room, 2 in front. */
const OU: Record<'comptoir' | 'milieu' | 'fenetre' | 'table', [x: number, fond: 0 | 1 | 2]> = { comptoir: [548, 0], milieu: [352, 2], fenetre: [104, 1], table: [218, 1] };
/** How much room somebody takes. */
const ECART = 92;

export type Debout = { x: number; fond: 0 | 1 | 2; assis: boolean; place: PlaceId };
/** Where a direction puts somebody, next to the ones who stand there already. */
export function placer(la: Partial<Record<Who, Debout>>, who: Who, { verbe, place }: Mise, pres: Who): Debout {
  const assis = verbe === 'assoit';
  const autres = Object.entries(la).filter(([w]) => w !== who).map(([, d]) => d as Debout);
  const libre = (x: number, fond: number) => autres.every((d) => (d.fond === 0) !== (fond === 0) || Math.abs(d.x - x) > ECART * 0.8);
  const cote1 = voisin(place, pres);
  if (cote1) {
    const p = la[cote1] ?? { x: OU.milieu[0], fond: 2 as const };
    const x = [p.x + ECART, p.x - ECART, p.x + 2 * ECART, p.x - 2 * ECART].filter((v) => v > 40 && v < 590).find((v) => libre(v, p.fond)) ?? p.x + ECART;
    return { x, fond: p.fond, assis, place };
  }
  const [x, fond] = OU[place as keyof typeof OU];
  // the room is cut off on the right and full in the middle: there one moves up to the left
  // (behind the counter further along, so that whoever waits in front does not hide them)
  const cote = place === 'comptoir' ? -1.6 * ECART : place === 'table' ? -ECART : ECART;
  const at = [x, x + cote, x - cote, x + 2 * cote].filter((v) => v > 40 && v < 690).find((v) => libre(v, fond)) ?? x;
  return { x: at, fond, assis, place };
}

export const juste = (tour: TourMarche, m: Mise): boolean => tour.ok.some(([v, p]) => v === m.verbe && p === m.place);
export const replique = (tour: TourMarche, m: Mise) => (juste(tour, m) ? tour.re : tour.rate[`${m.verbe}-${m.place}`] ?? tour.rate[m.place] ?? (m.verbe === 'assoit' ? tour.rate.assis : undefined) ?? tour.rate.autre);
/** Every direction that can be given in a round. */
export const mises = (tour: TourMarche): Mise[] => tour.places.flatMap((place) => (['met', 'assoit'] as Verbe[]).map((verbe) => ({ verbe, place })));
export type { Marche, Mise };
