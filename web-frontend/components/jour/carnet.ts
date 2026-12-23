/** Le jour · what is remembered between two visits. */
import { PORTES, PORTE_IDS, SOIRS, suite } from './portes';
import type { PorteId, Version } from './types';

/**
 * How days are numbered: the season's episodes are 1, 2, 3 …; a day without one (a short scene, the
 * learner's own words, the news) is 501, 502 …; an evening behind a door is 901 and on (portes.ts).
 */
export const ENTRE = 500;
/** A week of the story, and the free days after it. */
export const SEMAINE = 5;
export const LIBRES = 2;

export type Etat = {
  v: 1;
  /** days are numbered as above; before that, a day without an episode simply went on counting (6, 7 …) */
  compte?: 2;
  /** day → when it was finished */
  done: Record<number, string>;
  at: { day: number; step: number; /** in which version; the other one begins the day again */ version?: Version; /** of which text: a day that was rewritten begins again too */ texte?: string; /** what is asked there */ fait?: string } | null;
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
  /** how many episodes there are to play (saison.ts), where that is more than the app brought along */
  ecrits?: number;
  /** straight on with this episode, without the free days before it */
  vite?: number;
  /** goes up when a story is begun again: whoever has the higher one is right (`fondre`) */
  tour?: number;
  /** when this was last changed, and whose account it belongs to (compte.ts) */
  maj?: string;
  pour?: string;
};
export const VIDE: Etat = { v: 1, compte: 2, done: {}, at: null, chosen: {}, said: 0 };
/** How many episodes come with the app (`script/index.ts`), for whoever only wants to know where it is. */
export const JOURS_ECRITS = 5;
/** What was kept before free days had numbers of their own: day 6 was the first of them. */
export const propre = (e: Etat): Etat => {
  if (e.compte === 2) return e;
  const n = (day: number) => (day > JOURS_ECRITS && day < ENTRE ? day - JOURS_ECRITS + ENTRE : day);
  return { ...e, compte: 2, done: Object.fromEntries(Object.entries(e.done).map(([d, when]) => [n(Number(d)), when])), at: e.at ? { ...e.at, day: n(e.at.day) } : null };
};
/** The episodes of the week one is in; between two weeks that is the one to come. */
export const semaineDe = (n: number): number[] => Array.from({ length: SEMAINE }, (_, i) => Math.floor((n - 1) / SEMAINE) * SEMAINE + i + 1);
/** Whether a day is an episode of the season. */
export const episode = (n: number): boolean => n > 0 && n <= ENTRE;

/** The version that plays, where anything is known about the learner. */
export const versionOfLevel = (e: Etat): Version | undefined => e.voulu ?? e.version;
export const versionOf = (e: Etat): Version => versionOfLevel(e) ?? 'A2';
/** Whether the first week of the story is told, which has its own ending. */
export const racontee = (e: Etat): boolean => Array.from({ length: JOURS_ECRITS }, (_, i) => e.done[i + 1]).every(Boolean);
/** The step a day was left at, 0 if it has not begun (or was rewritten since). */
export const reprise = (e: Etat, n: number, texte?: string): number => (e.at?.day === n && (e.at.version ?? 'A2') === versionOf(e) && e.at.texte === texte ? e.at.step : 0);

/** The story from the beginning, or from one of its last days: what was decided is open again, what was reached stays. */
export const encore = (e: Etat, n = 1): Etat => ({
  ...e, at: null, suit: undefined, vite: undefined, tour: (e.tour ?? 0) + 1, done: Object.fromEntries(Object.entries(e.done).filter(([d]) => Number(d) < n || !episode(Number(d)))),
  // what happened behind the doors is another story
  ...(n === 1 ? { chosen: desPortes(e.chosen), dit: desPortes(e.dit ?? {}) } : {}),
});
/** A story behind a door from its first evening. */
export const rejouer = (e: Etat, porte: PorteId): Etat => {
  const { base, cles } = PORTES[porte];
  const keep = <V,>(all: Record<string, V>, gone: (key: string) => boolean) => Object.fromEntries(Object.entries(all).filter(([k]) => !gone(k)));
  return { ...e, at: null, suit: porte, tour: (e.tour ?? 0) + 1, done: keep(e.done, (d) => Number(d) > base && Number(d) <= base + SOIRS), chosen: keep(e.chosen, (k) => cles.includes(k)), dit: keep(e.dit ?? {}, (k) => cles.includes(k)) };
};
const CLES = new Set(PORTE_IDS.flatMap((p) => PORTES[p].cles));
const desPortes = (all: Record<string, string>) => Object.fromEntries(Object.entries(all).filter(([k]) => CLES.has(k)));

/** Two memories of the same learner, `ici` and another one (the account's, another phone's): nothing played is lost. */
export function fondre(ici: Etat, autre: Etat): Etat {
  const [a, b] = [ici.tour ?? 0, autre.tour ?? 0];
  const [old, late] = (ici.maj ?? '') < (autre.maj ?? '') ? [ici, autre] : [autre, ici];
  const both = {
    said: Math.max(ici.said, autre.said), fins: Array.from(new Set([...(autre.fins ?? []), ...(ici.fins ?? [])])), ecrits: Math.max(ici.ecrits ?? 0, autre.ecrits ?? 0) || undefined,
    maj: late.maj, pour: autre.pour ?? ici.pour,
  };
  // one of them has begun a story again: what the other one remembers of it is over
  if (a !== b) return { ...(a > b ? ici : autre), ...both };
  const done = { ...old.done };
  for (const [d, when] of Object.entries(late.done)) if (!done[Number(d)] || when < done[Number(d)]) done[Number(d)] = when;
  const at = [late.at, old.at].find((x) => x && !done[x.day]) ?? null;
  return { ...old, ...late, ...both, done, at, chosen: { ...old.chosen, ...late.chosen }, dit: { ...old.dit, ...late.dit } };
}

export type Store = {
  load: () => Promise<Etat | null> | Etat | null;
  save: (e: Etat) => void;
  /** tells when somewhere else more is known (compte.ts); the return value ends it */
  suivre?: (tell: (e: Etat) => void) => () => void;
};

const KEY = 'atelier.jour.v1';
/** What this phone remembers, at once. */
export const lire = (): Etat | null => {
  try {
    const e = JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as Etat | null;
    return e?.v === 1 ? propre(e) : null;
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

const JOUR = 24 * 3600 * 1000;
/** A day begins at five in the morning, so a late evening is still the same day. */
const debut = (when: Date): Date => new Date(when.getTime() - 5 * 3600 * 1000);
/** The day somebody is in, as a number: two of them are so many days apart. */
const matin = (when: Date): number => { const d = debut(when); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
/** How many days have gone by since. */
export const depuis = (when: string, now: Date): number => Math.round((matin(now) - matin(new Date(when))) / JOUR);
export const dayOf = (when: Date): string => {
  const d = debut(when);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** The first number not played yet, counting on from `n`. */
const premier = (done: Etat['done'], n: number): number => { let i = n; while (done[i]) i += 1; return i; };
/** The free days still to come before the next episode: two after every week, played on or simply let go by. */
function repos(e: Etat, next: number, now: Date): number {
  const before = next - 1;
  if (before < SEMAINE || before % SEMAINE || e.vite === next || e.at?.day === next) return 0;
  const since = e.done[before];
  const played = Object.entries(e.done).filter(([d, when]) => !episode(Number(d)) && when > since).length;
  const gone = depuis(since, now) - 1;
  return Math.max(0, LIBRES - Math.max(played, gone));
}

export type Programme = {
  /** the day that is on */
  n: number;
  waiting: boolean;
  /** nothing left but the days that go round */
  finished: boolean;
  porte: PorteId | null;
  /** a free day between two weeks: how many are left, and the episode after them */
  libre: { reste: number; suite: number } | null;
};
/**
 * Which evening is on, and whether it has to wait for tomorrow. The door one has chosen comes first,
 * then the season; between two of its weeks, and when it is told, whatever else is open, and
 * otherwise a day without an episode.
 */
export function programme(e: Etat, now: Date): Programme {
  const next = premier(e.done, 1);
  const told = next > (e.ecrits ?? JOURS_ECRITS);
  const reste = told ? 0 : repos(e, next, now);
  const open = (e.portes ?? []).filter((p) => suite(e.done, p) !== null);
  const porte = e.suit && open.includes(e.suit) ? e.suit : told || reste ? open[0] ?? null : null;
  const n = porte ? suite(e.done, porte) as number : told || reste ? premier(e.done, ENTRE + 1) : next;
  const today = Object.values(e.done).some((when) => dayOf(new Date(when)) === dayOf(now));
  return { n, waiting: today && e.at?.day !== n, finished: told && !porte, porte, libre: reste ? { reste, suite: next } : null };
}
/** The evening before this one, for whoever said the last word. */
export const veille = (e: Etat, n: number): number => {
  const last = Object.entries(e.done).sort(([, a], [, b]) => (a < b ? 1 : -1))[0];
  return last ? Number(last[0]) : n > ENTRE ? n : Math.max(1, n - 1);
};

/** The seven days of this week, from Monday: which ones were played, and which one is today. */
export function semaine(e: Etat, now: Date): Array<{ done: boolean; now: boolean }> {
  const played = new Set(Object.values(e.done).map((when) => dayOf(new Date(when))));
  const here = (new Date(now.getTime() - 5 * 3600 * 1000).getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => ({ done: played.has(dayOf(new Date(now.getTime() + (i - here) * 24 * 3600 * 1000))), now: i === here }));
}
