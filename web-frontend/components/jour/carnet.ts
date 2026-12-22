/** Le jour · what is remembered between two visits. */
import { DEHORS, PORTES, PORTE_IDS, SOIRS, suite } from './portes';
import type { PorteId, Version } from './types';

export type Etat = {
  v: 1;
  /** day → when it was finished */
  done: Record<number, string>;
  at: { day: number; step: number; /** in which version; the other one begins the day again */ version?: Version } | null;
  chosen: Record<string, string>;
  said: number;
  /** how hard it is asked (pratique.ts) */
  cran?: number;
  /** the story as this learner's level has it, and as they would rather have it */
  version?: Version;
  voulu?: Version;
  /** sentences of the learner's own that somebody comes back to */
  dit?: Record<string, string>;
  /** the endings reached so far, over every time it was played */
  fins?: string[];
  /** the doors of the house that are open, as the server last said, and whose story is being played */
  portes?: PorteId[];
  suit?: PorteId;
};
export const VIDE: Etat = { v: 1, done: {}, at: null, chosen: {}, said: 0 };
/** How many days the story has (`script/index.ts`), for whoever only wants to know where it is. */
export const JOURS_ECRITS = 5;

/** The version that plays, where anything is known about the learner. */
export const versionOfLevel = (e: Etat): Version | undefined => e.voulu ?? e.version;
export const versionOf = (e: Etat): Version => versionOfLevel(e) ?? 'A2';
/** Whether the story of the house is told. */
export const racontee = (e: Etat): boolean => Array.from({ length: JOURS_ECRITS }, (_, i) => e.done[i + 1]).every(Boolean);
/** The step a day was left at, 0 if it has not begun. */
export const reprise = (e: Etat, n: number): number => (e.at?.day === n && (e.at.version ?? 'A2') === versionOf(e) ? e.at.step : 0);

/** The story from the beginning, or from one of its last days: what was decided is open again, what was reached stays. */
export const encore = (e: Etat, n = 1): Etat => ({
  ...e, at: null, suit: undefined, done: Object.fromEntries(Object.entries(e.done).filter(([d]) => Number(d) < n || Number(d) > JOURS_ECRITS)),
  // what happened behind the doors is another story
  ...(n === 1 ? { chosen: desPortes(e.chosen), dit: desPortes(e.dit ?? {}) } : {}),
});
/** A story behind a door from its first evening. */
export const rejouer = (e: Etat, porte: PorteId): Etat => {
  const { base, cles } = PORTES[porte];
  const keep = <V,>(all: Record<string, V>, gone: (key: string) => boolean) => Object.fromEntries(Object.entries(all).filter(([k]) => !gone(k)));
  return { ...e, at: null, suit: porte, done: keep(e.done, (d) => Number(d) > base && Number(d) <= base + SOIRS), chosen: keep(e.chosen, (k) => cles.includes(k)), dit: keep(e.dit ?? {}, (k) => cles.includes(k)) };
};
const CLES = new Set(PORTE_IDS.flatMap((p) => PORTES[p].cles));
const desPortes = (all: Record<string, string>) => Object.fromEntries(Object.entries(all).filter(([k]) => CLES.has(k)));

export type Store = { load: () => Promise<Etat | null> | Etat | null; save: (e: Etat) => void };

const KEY = 'atelier.jour.v1';
/** What this phone remembers, at once. */
export const lire = (): Etat | null => {
  try {
    const e = JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as Etat | null;
    return e?.v === 1 ? e : null;
  } catch {
    return null;
  }
};
export const local: Store = {
  load: lire,
  save: (e) => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(e));
    } catch {
      // private mode: the day is simply not remembered
    }
  },
};

/** A day begins at five in the morning, so a late evening is still the same day. */
export const dayOf = (when: Date): string => {
  const d = new Date(when.getTime() - 5 * 3600 * 1000);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/**
 * Which evening is on, whether it has to wait for tomorrow, and whether there is nothing left but the
 * days that go round. The story one has chosen comes first, then the story of the house, then
 * whatever else is open.
 */
export function programme(e: Etat, now: Date): { n: number; waiting: boolean; finished: boolean; porte: PorteId | null } {
  let n = 1;
  while (e.done[n]) n += 1;
  const told = n > JOURS_ECRITS;
  const open = (e.portes ?? []).filter((p) => suite(e.done, p) !== null);
  const porte = e.suit && open.includes(e.suit) ? e.suit : told ? open[0] ?? null : null;
  if (porte) n = suite(e.done, porte) as number;
  const today = Object.values(e.done).some((when) => dayOf(new Date(when)) === dayOf(now));
  return { n, waiting: n > 1 && today && e.at?.day !== n, finished: told && !porte, porte };
}
/** The evening before this one, for whoever said the last word. */
export const veille = (e: Etat, n: number): number => {
  const last = Object.entries(e.done).sort(([, a], [, b]) => (a < b ? 1 : -1))[0];
  return last ? Number(last[0]) : n > DEHORS ? n : Math.max(1, n - 1);
};

/** The seven days of this week, from Monday: which ones were played, and which one is today. */
export function semaine(e: Etat, now: Date): Array<{ done: boolean; now: boolean }> {
  const played = new Set(Object.values(e.done).map((when) => dayOf(new Date(when))));
  const here = (new Date(now.getTime() - 5 * 3600 * 1000).getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => ({ done: played.has(dayOf(new Date(now.getTime() + (i - here) * 24 * 3600 * 1000))), now: i === here }));
}
