/**
 * Le quartier · what the real day means for the town: what the button in the middle says and does, how far the town
 * has grown, who can be met, and which light there is. Everything here is read from what the app already knows; the
 * town keeps no day of its own.
 */
import type { AccueilProps } from '../Accueil';
import { entre, episode } from '../carnet';
import { minutesDe } from '../engine';
import type { Day, Who } from '../types';
import type { Moment, Qui } from './socle/monde';
import type { Stade } from './socle/ville';

/** The season has so many episodes (docs/story/staffel-1.md), and the house so many windows. */
export const SAISON = 30;

export type Tag = {
  /** which of the ten days it can be */
  art: 'folge' | 'begun' | 'recap' | 'fini' | 'libre' | 'libre-fini' | 'pratique' | 'saison' | 'charge' | 'absent';
  /** the episode it is about */
  n: number;
  /** minutes it will still take; none where nothing is waiting */
  minutes: number | null;
  /** how much of the season is told, 0 to 1 */
  weg: number;
  /** what the button does: play, show what has happened so far first, review, or open today's page */
  tut: 'jouer' | 'rappel' | 'revue' | 'blatt';
  /** nothing is waiting: the button steps back */
  ruhig: boolean;
};

type Jour = Pick<AccueilProps, 'today' | 'before' | 'done' | 'started' | 'waiting' | 'repos' | 'finished' | 'manque' | 'oubli' | 'bref' | 'revue' | 'bilan'>;

/** The episodes played so far. */
export const gespielt = (done: number[]): number => done.filter(episode).length;

/** What is still to come of a day that was begun, from where it was left. */
const nochVon = (day: Day, from: number, prep?: number): number => Math.max(1, minutesDe({ ...day, steps: day.steps.slice(from) }, false, prep));

/** `from` is the step where a begun day was left. */
export function tagDe(p: Jour, from = 0): Tag {
  const n = p.today.n;
  const fertig = gespielt(p.done);
  const weg = Math.min(1, fertig / SAISON);
  const prep = p.bilan?.ready_seconds;
  const ruhe = { n, weg, minutes: null, tut: 'blatt' as const, ruhig: true };
  if (p.repos) return p.waiting ? { ...ruhe, art: 'libre-fini' } : { ...ruhe, art: 'libre', minutes: p.revue, tut: 'revue' };
  if (p.waiting) return { ...ruhe, art: p.finished ? 'saison' : 'fini', n: Math.max(0, ...p.done.filter(episode)) };
  if (p.manque) return { ...ruhe, art: p.manque };
  const ganz = Math.max(1, minutesDe(p.today, false, prep));
  if (p.started) {
    const teil = p.today.steps.length ? Math.min(1, from / p.today.steps.length) : 0;
    return { art: 'begun', n, weg: entre(n) ? weg : Math.min(1, (fertig + teil) / SAISON), minutes: nochVon(p.today, from, prep), tut: 'jouer', ruhig: false };
  }
  if (p.finished || entre(n)) return { art: 'pratique', n, weg, minutes: ganz, tut: 'jouer', ruhig: false };
  return p.oubli && p.bref.length ? { art: 'recap', n, weg, minutes: ganz, tut: 'rappel', ruhig: false } : { art: 'folge', n, weg, minutes: ganz, tut: 'jouer', ruhig: false };
}

/** The town grows with the days that were really played: shops open, the canal gets its garden. */
export const stadeDe = (joues: number): Stade => ([365, 100, 40, 10] as const).find((s) => joues >= s) ?? 1;

/** The light of the hour it is where the learner is. */
export const momentDe = (at: Date): Moment => {
  const h = at.getHours() + at.getMinutes() / 60;
  return h >= 18 || h < 5.5 ? 'soir' : h >= 11.5 ? 'midi' : 'matin';
};

/** Everybody who can be drawn in the street; Odile is a voice, and is never among them. */
const DEHORS: Qui[] = ['margaux', 'gus', 'marin', 'lila', 'marchand', 'camille', 'romy', 'lucien'];
/** Only whoever one has met in an episode walks about; whoever stands on the cover of the first one may be seen before. */
export function gensDe(vus: Who[], premier: Who[]): Qui[] {
  const la = new Set<string>([...vus, ...premier]);
  return DEHORS.filter((w) => la.has(w));
}
