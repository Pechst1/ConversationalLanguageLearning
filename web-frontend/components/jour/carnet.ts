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
/** From the beginning, or from the last day: what was decided is open again, what was reached stays. */
export const encore = (e: Etat, n = 1): Etat => ({
  ...e, at: null, done: Object.fromEntries(Object.entries(e.done).filter(([d]) => Number(d) < n)),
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

/** How many days are written (`script/index.ts`), for whoever only wants to know where the story is. */
export const JOURS_ECRITS = 5;

/** Which day is on, and whether it has to wait for tomorrow. */
export function programme(e: Etat, count: number, now: Date): { n: number; waiting: boolean; finished: boolean } {
  let n = 1;
  while (n <= count && e.done[n]) n += 1;
  if (n > count) return { n: count, waiting: false, finished: true };
  const last = n > 1 ? e.done[n - 1] : null;
  return { n, waiting: Boolean(last) && dayOf(new Date(last as string)) === dayOf(now) && e.at?.day !== n, finished: false };
}
