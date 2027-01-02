import { jourDebutOn, jourFilmOn, jourMouvementOn } from '@/lib/launch-flags';

import { ENTRE, dite } from '../carnet';
import { enFilm } from '../film/montage';
import { enMouvement } from '../mouvement/montage';
import { FICHIER, auPalier } from '../mouvement/paliers';
import { DEHORS, soirDe } from '../portes';
import type { Day, PorteId, Version } from '../types';
import { day1 } from './day1';
import { day1a } from './day1a';
import { day1b } from './day1b';
import { day1debut } from './day1debut';
import { day2 } from './day2';
import { day2b } from './day2b';
import { day2debut } from './day2debut';
import { day3 } from './day3';
import { day3b } from './day3b';
import { day3debut } from './day3debut';
import { day4 } from './day4';
import { day4b } from './day4b';
import { day4debut } from './day4debut';
import { day5 } from './day5';
import { day5b } from './day5b';
import { day5debut } from './day5debut';
import { GUS } from './gus';
import { MARIN } from './marin';
import { ORDINAIRES, ordinaire } from './ordinaire';
import { EXTRA } from './presse';

/** The story, for whoever is finding their first sentences. */
export const JOURS: Day[] = [day1, day2, day3, day4, day5];
/** The same story for whoever can already hold a conversation: same decisions, same endings, other lines. */
export const JOURS_B1: Day[] = [day1b, day2b, day3b, day4b, day5b];

/** The same story in its first words, as far as it is written (`A1_ECRITS`): what comes after it is told at A2. */
export const JOURS_A1: Day[] = [day1a];
/** A sample for whoever has never said a word of French: each episode over two days (docs/story/a1-weg.md). In no season; the switch `jourDebut` opens it. */
export const DEBUTS: Array<Day & { texte: string }> = [day1debut, day2debut, day3debut, day4debut, day5debut];
const BROUGHT: Record<Version, Day[]> = { A1: JOURS_A1, A2: JOURS, B1: JOURS_B1 };

/** What is told behind the doors of the house (portes.ts). */
export const HISTOIRES: Record<PorteId, Day[]> = { gus: GUS, marin: MARIN };

/** Which version a level plays. */
export const versionDe = (band: string | null | undefined): Version => (/^(B|C)/.test(band ?? '') ? 'B1' : /^A1/.test(band ?? '') ? 'A1' : 'A2');

/** The episodes that came from the server (saison.ts), in place of the ones the app brought along. */
const venus = new Map<string, Day>();
export const installer = (day: Day, version: Version): void => { venus.set(`${day.n}-${version}`, day); };
/** An episode of the season, if it is on this phone. */
export const episodeDe = (n: number, version: Version): Day | null => {
  if (version === 'A1' && DEBUTS[n - 1] && jourDebutOn()) return DEBUTS[n - 1];
  const day = venus.get(`${n}-${dite(n, version)}`) ?? BROUGHT[dite(n, version)][n - 1] ?? null;
  const filme = day && jourFilmOn() ? avecFilm(day) : day;
  return filme && jourMouvementOn() ? enMarche[version](filme) : filme;
};
/** The first `many` episodes, as far as they are here. */
export const saison = (version: Version, many = JOURS.length): Day[] => Array.from({ length: many }, (_, i) => episodeDe(i + 1, version)).filter((d): d is Day => d !== null);

/** Any day: an episode, the ones between two weeks and after the last, the evenings behind a door, and 0 for Romy's story on its own. An episode that is not here is null (`episodeDe`). */
export const jourDe = (n: number, version: Version = 'A2'): Day => {
  const soir = soirDe(n);
  if (soir) return HISTOIRES[soir.porte][soir.soir - 1];
  return n < 1 ? EXTRA : n > ENTRE ? ordinaire(n) : episodeDe(n, version) as Day;
};

/** The same day in a few other words, made once: the screen begins a day again when it gets another object. */
const refait = (change: (d: Day) => Day) => {
  const faits = new WeakMap<Day, Day>();
  return (d: Day): Day => { const made = faits.get(d) ?? change(d); faits.set(d, made); return made; };
};
/** With its silent film, where the episode has one (film/montage.ts). */
const avecFilm = refait(enFilm);
/** With its scene that moves, where there is a trial of one (mouvement/montage.ts). */
const enMarche: Record<Version, (d: Day) => Day> = { A1: refait((d) => enMouvement(d, 'A1')), A2: refait((d) => enMouvement(d, 'A2')), B1: refait((d) => enMouvement(d, 'B1')) };
/** For somebody at A1 who plays what is only written at A2: the meaning stands under every line, and nothing is typed. */
export const enDouceur = refait((d) => (d.doux ? d : { ...auPalier(d, 'A1'), doux: true, aide: true }));
/** For somebody above B1, who is told the story of B1: what moves asks for more. */
export const enHauteur = refait((d) => auPalier(d, 'B2'));
/** A day without an episode while the story rests between two weeks: a scene, everything that was learned, a talk. No news, it brings new words. */
export const enRevue = refait((d) => ({ ...d, revue: true, steps: d.steps.filter((s) => s.do !== 'nouvelle') }));

/**
 * Which file a day's voices are in (`voice.ts`). In the app: 0 is what Romy says every day, 1 to 5 the
 * first week, 6 to 13 the days without an episode, 21 to 25 the first week at B1, 31 to 40 the doors,
 * 41 to 45 the first week at A1 (42 to 45 hold only the scenes that move so far, see `ATTENTE` in livre.ts).
 * From the server: 200 and 300 more than the episode, at A2 and at B1.
 */
export const paquet = ({ n, voix }: Pick<Day, 'n' | 'voix'>): number => voix ?? (n <= JOURS.length ? Math.max(0, n) : JOURS.length + 1 + ((n - ENTRE - 1) % ORDINAIRES.length));
/** The same, nearest first: what both versions of an episode say is in the first one's file. A scene that moves has its lines for A1 in the file of A1 (mouvement/voix.ts). */
export const paquets = (d: Pick<Day, 'n' | 'voix'> & Partial<Pick<Day, 'doux' | 'texte'>>): number[] => {
  const siens = !d.voix ? [paquet(d)] : d.n > DEHORS ? [d.voix] : d.voix > VENUE ? [d.voix, VENUE + d.n] : [d.voix, d.n];
  const a1 = FICHIER.A1 + d.n;
  return d.doux && d.texte?.endsWith('+mouvement') && !siens.includes(a1) ? [...siens, a1] : siens;
};
/** The files from here on are fetched, not brought along. */
export const VENUE = 200;
export { ORDINAIRES };
