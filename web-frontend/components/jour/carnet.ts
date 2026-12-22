/** Le jour · what is remembered between two visits. */
export type Etat = {
  v: 1;
  /** day → when it was finished */
  done: Record<number, string>;
  at: { day: number; step: number } | null;
  chosen: Record<string, string>;
  said: number;
  /** how hard it is asked (pratique.ts) */
  cran?: number;
  /** sentences of the learner's own that somebody comes back to */
  dit?: Record<string, string>;
  /** the endings reached so far, over every time it was played */
  fins?: string[];
};
export const VIDE: Etat = { v: 1, done: {}, at: null, chosen: {}, said: 0 };
/** How many days the story has (`script/index.ts`), for whoever only wants to know where it is. */
export const JOURS_ECRITS = 5;

/** The story from the beginning, or from one of its last days: what was decided is open again, what was reached stays. */
export const encore = (e: Etat, n = 1): Etat => ({
  ...e, at: null, done: Object.fromEntries(Object.entries(e.done).filter(([d]) => Number(d) < n || Number(d) > JOURS_ECRITS)),
  ...(n === 1 ? { chosen: {}, dit: {} } : {}),
});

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

/** Which day is on, whether it has to wait for tomorrow, and whether the story is told. The days go on after it. */
export function programme(e: Etat, now: Date): { n: number; waiting: boolean; finished: boolean } {
  let n = 1;
  while (e.done[n]) n += 1;
  const today = Object.values(e.done).some((when) => dayOf(new Date(when)) === dayOf(now));
  return { n, waiting: n > 1 && today && e.at?.day !== n, finished: n > JOURS_ECRITS };
}

/** The seven days of this week, from Monday: which ones were played, and which one is today. */
export function semaine(e: Etat, now: Date): Array<{ done: boolean; now: boolean }> {
  const played = new Set(Object.values(e.done).map((when) => dayOf(new Date(when))));
  const here = (new Date(now.getTime() - 5 * 3600 * 1000).getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => ({ done: played.has(dayOf(new Date(now.getTime() + (i - here) * 24 * 3600 * 1000))), now: i === here }));
}
