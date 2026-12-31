/** Le jour · what is remembered between two visits. */
import { DEHORS, PORTES, PORTE_IDS, SOIRS, soirDe, suite } from './portes';
import { fondreJeux } from './salle/memoire';
import type { Demande, Jeux } from './salle/memoire';
import type { JeuId } from './salle/matiere';
import type { Lieu, PorteId, Version } from './types';

/**
 * How days are numbered: the season's episodes are 1, 2, 3 …; a day without one (a short scene, the
 * learner's own words, the news) is 501, 502 …; an evening behind a door is 901 and on (portes.ts).
 */
export const ENTRE = 500;
/** A week of the story, and the free days after it. */
export const SEMAINE = 5;
export const LIBRES = 2;

/** Where a day was left. */
export type Marque = {
  day: number; step: number;
  /** in which version; the other one begins the day again */
  version?: Version;
  /** of which text: a day that was rewritten begins again too */
  texte?: string;
  /** what is asked there */
  fait?: string;
  /** when: of two phones the one that was there last knows the place */
  le?: string;
  /** how many seconds of it were really played so far (chrono.ts) */
  s?: number;
};

/** What was not right at the first try in a day's exercises; `comment`: how it was asked, as far as that is known. */
export type Ratee = Pick<Demande, 'id' | 'coquille'> & { comment: string | null };
/** The game at the end of a day (journee.ts), kept until it has been played or left out: whoever closes the app finds it again. */
export type Soiree = { /** the learner's own day it belongs to (`dayOf`) */ jour: string; le: string; jeu: JeuId; sur: Ratee[]; fait?: 'oui' | 'non' };

export type Etat = {
  v: 1;
  /** days are numbered as above; before that, a day without an episode simply went on counting (6, 7 …) */
  compte?: 2;
  /** day → when it was finished */
  done: Record<number, string>;
  /** day → how many seconds it took, for the last ones; the account reads it (`etat.py`) */
  duree?: Record<number, number>;
  /** the bookmark of the story, and one for each journey (`marque`) */
  at: Marque | null;
  la?: Partial<Record<PorteId, Marque>>;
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
  /** the journeys that are unwrapped, as the server last said, and the one chosen last */
  portes?: PorteId[];
  suit?: PorteId;
  /** when a journey was last begun again: what was played of it before that is over */
  repris?: Partial<Record<PorteId, string>>;
  /** how many episodes there are to play (saison.ts), where that is more than the app brought along */
  ecrits?: number;
  /** straight on with this episode, without the free days before it */
  vite?: number;
  /** goes up when the story is begun again: whoever has the higher one is right (`fondre`). Once a journey begun again counted too */
  tour?: number;
  /** what this learner has been shown or asked once: the way in, how the app works, how an episode was, whether the others may see them (`VU`) */
  vu?: string[];
  /** what the games remember (salle/memoire.ts) */
  jeux?: Jeux;
  /** the game at the end of the last day, where the day is one way (`jourEnsemble`) */
  soiree?: Soiree;
  /** when this was last changed, and whose account it belongs to (compte.ts) */
  maj?: string;
  pour?: string;
};
export const VIDE: Etat = { v: 1, compte: 2, done: {}, at: null, chosen: {}, said: 0 };
/** Shown once: the way in before the first episode, and what is where, when they come back from it. */
export const VU = { arrivee: 'arrivee', maison: 'maison', voisins: 'voisins', avis: (n: number) => `avis-${n}` } as const;
export const voir = (e: Etat, what: string): Etat => ((e.vu ?? []).includes(what) ? e : { ...e, vu: [...(e.vu ?? []), what] });
/** Somebody who has played nothing at all, and has not been let in yet. */
export const nouveau = (e: Etat): boolean => !Object.keys(e.done).length && !e.at && !Object.keys(e.la ?? {}).length && !(e.vu ?? []).includes(VU.arrivee);
/** How many episodes come with the app (`script/index.ts`), for whoever only wants to know where it is. */
export const JOURS_ECRITS = 5;
/**
 * What was kept by an older app, read as it was meant. Free days once had no numbers of their own (day 6
 * was the first of them), and there was one bookmark for everything: where it lay in a journey it goes there.
 */
export const propre = (e: Etat): Etat => {
  const n = (day: number) => (e.compte !== 2 && day > JOURS_ECRITS && day < ENTRE ? day - JOURS_ECRITS + ENTRE : day);
  const at = e.at ? { ...e.at, day: n(e.at.day) } : null;
  const soir = at ? soirDe(at.day) : null;
  const done = e.compte === 2 ? e.done : Object.fromEntries(Object.entries(e.done).map(([d, when]) => [n(Number(d)), when]));
  if (!at || !soir) return { ...e, compte: 2, done, at };
  return { ...e, compte: 2, done, at: null, la: done[at.day] ? e.la : { ...e.la, [soir.porte]: { ...at, le: at.le ?? e.maj } } };
};
/** The episodes of the week one is in; between two weeks that is the one to come. */
export const semaineDe = (n: number): number[] => Array.from({ length: SEMAINE }, (_, i) => Math.floor((n - 1) / SEMAINE) * SEMAINE + i + 1);
/** Whether a day is an episode of the season. */
export const episode = (n: number): boolean => n > 0 && n <= ENTRE;

/** Whether it is a day without an episode. */
export const entre = (n: number): boolean => n > ENTRE && n <= DEHORS;

/** The version that plays, where anything is known about the learner. */
export const versionOfLevel = (e: Etat): Version | undefined => e.voulu ?? e.version;
export const versionOf = (e: Etat): Version => versionOfLevel(e) ?? 'A2';
/** The story in the version somebody has just taken. The level decides again from here on, where it says the same (`selon`); where not, what was taken counts. */
export const choisie = (e: Etat, v: Version, selon: Version): Etat => ({ ...e, version: selon, voulu: selon === v ? undefined : v });
/** So many episodes are written for the very first words (`script/index.ts`); from there on the story is told at A2. */
export const A1_ECRITS = 1;
/** The version an episode is really told in, for whoever would have it in this one. */
export const dite = (n: number, version: Version): Version => (version === 'A1' && n > A1_ECRITS ? 'A2' : version);
/** Whether the first week of the story is told, which has its own ending. */
export const racontee = (e: Etat): boolean => Array.from({ length: JOURS_ECRITS }, (_, i) => e.done[i + 1]).every(Boolean);
/** Where one is: in the story, or in the journey the day belongs to. */
const marque = (e: Etat, n: number): Marque | null => { const soir = soirDe(n); return (soir ? e.la?.[soir.porte] : e.at) ?? null; };
/** The bookmark a day goes on from: none if it has not begun, or was rewritten since. A journey is told in one version only. */
const ouvert = (e: Etat, n: number, texte?: string): Marque | null => {
  const at = marque(e, n);
  return at?.day === n && at.texte === texte && (soirDe(n) || (at.version ?? 'A2') === dite(n, versionOf(e))) ? at : null;
};
/** The step a day was left at. */
export const reprise = (e: Etat, n: number, texte?: string): number => ouvert(e, n, texte)?.step ?? 0;
/** The seconds a day had when it was left, be it in its very first task. */
export const dejaJoue = (e: Etat, n: number, texte?: string): number => ouvert(e, n, texte)?.s ?? 0;
const sans = <V,>(all: Record<string, V> | undefined, gone: (key: string) => boolean): Record<string, V> => Object.fromEntries(Object.entries(all ?? {}).filter(([k]) => !gone(k)));
const deLui = (porte: PorteId) => (d: string) => soirDe(Number(d))?.porte === porte;
/** The bookmark in its own place; the other places keep theirs. */
export const marquer = (e: Etat, at: Marque): Etat => { const soir = soirDe(at.day); return soir ? { ...e, la: { ...e.la, [soir.porte]: at } } : { ...e, at }; };
/** Still in the middle of it: only the time goes on. */
export const compter = (e: Etat, n: number, s: number): Etat => { const at = marque(e, n); return at?.day === n ? marquer(e, { ...at, s }) : e; };
/** Of so many days it is remembered how long they took. */
const DUREES = 14;
/** A day is over, and its place has no bookmark any more. */
export const finir = (e: Etat, n: number, when: string, s?: number): Etat => {
  const soir = soirDe(n);
  const done = { ...e.done, [n]: when };
  const last = new Set(Object.entries(done).sort(([, a], [, b]) => (a < b ? 1 : -1)).slice(0, DUREES).map(([d]) => d));
  const duree = s ? { duree: { ...sans(e.duree, (d) => !last.has(d)), [n]: s } } : {};
  return { ...e, ...(soir ? { la: sans(e.la, (p) => p === soir.porte) } : { at: null }), ...duree, done };
};

/** The story from the beginning, or from one of its last days: what was decided is open again, what was reached stays. The journeys are left alone. */
export const encore = (e: Etat, n = 1): Etat => ({
  ...e, at: null, vite: undefined, tour: (e.tour ?? 0) + 1, done: sans(e.done, (d) => episode(Number(d)) && Number(d) >= n),
  ...(n === 1 ? { chosen: sans(e.chosen, (k) => !CLES.has(k)), dit: sans(e.dit, (k) => !CLES.has(k)) } : {}),
});
/** A journey from its first chapter; the story is left alone. */
export const rejouer = (e: Etat, porte: PorteId, now: Date): Etat => {
  const mine = (k: string) => PORTES[porte].cles.includes(k);
  return { ...e, suit: porte, repris: { ...e.repris, [porte]: now.toISOString() }, la: sans(e.la, (p) => p === porte), done: sans(e.done, deLui(porte)), chosen: sans(e.chosen, mine), dit: sans(e.dit, mine) };
};
const CLES = new Set(PORTE_IDS.flatMap((p) => PORTES[p].cles));

type Deux = { old: Etat; late: Etat };
/** The place somebody was at last, if that day is not over. */
const derniere = ({ old, late }: Deux, of: (e: Etat) => Marque | null | undefined, done: Etat['done']): Marque | null => {
  const when = (e: Etat) => of(e)?.le ?? e.maj ?? '';
  return (when(old) > when(late) ? [old, late] : [late, old]).map(of).find((at) => at && !done[at.day]) ?? null;
};
/** Everything played on either, each day when it was first played. */
const ensemble = (...all: Array<Etat['done']>): Etat['done'] => {
  const done: Etat['done'] = {};
  for (const [d, when] of all.flatMap((x) => Object.entries(x))) if (!done[Number(d)] || when < done[Number(d)]) done[Number(d)] = when;
  return done;
};
/**
 * Whether the one with the higher `tour` really has begun the story again. An older app also counted there
 * when a journey was begun again; then the story of both goes on as one.
 */
const recommence = (haut: Etat, bas: Etat): boolean => Boolean(haut.fins?.length) && semaineDe(1).some((d) => bas.done[d] && (!haut.done[d] || haut.done[d] > bas.done[d]));

/** The story of two memories: its episodes, decisions and bookmark, and the days without an episode. */
function fondreHistoire(two: Deux) {
  const { old, late } = two;
  const of = (e: Etat) => ({ done: sans(e.done, (d) => !episode(Number(d))), entre: sans(e.done, (d) => !entre(Number(d))), chosen: sans(e.chosen, (k) => CLES.has(k)), dit: sans(e.dit, (k) => CLES.has(k)) });
  const [x, y] = [of(old), of(late)];
  const libres = ensemble(x.entre, y.entre);
  const [a, b] = [old.tour ?? 0, late.tour ?? 0];
  const [haut, bas] = a > b ? [old, late] : [late, old];
  if (a !== b && recommence(haut, bas)) {
    const { done, chosen, dit } = haut === old ? x : y;
    const all: Etat['done'] = { ...done, ...libres };
    return { done: all, chosen, dit, vite: haut.vite, at: haut.at && !all[haut.at.day] ? haut.at : null };
  }
  const done = { ...ensemble(x.done, y.done), ...libres };
  return { done, chosen: { ...x.chosen, ...y.chosen }, dit: { ...x.dit, ...y.dit }, vite: late.vite ?? old.vite, at: derniere(two, (e) => e.at, done) };
}

/** An older app did not keep when a journey was begun again: one that was told to its end on one phone and begins anew on the other. */
function reprisJadis({ old, late }: Deux, porte: PorteId): string | undefined {
  const [a, b] = [old.tour ?? 0, late.tour ?? 0];
  if (a === b) return undefined;
  const [haut, bas] = a > b ? [old, late] : [late, old];
  const first = PORTES[porte].base + 1;
  if (haut.suit !== porte || suite(bas.done, porte) !== null || recommence(haut, bas)) return undefined;
  if (haut.done[first] && haut.done[first] <= bas.done[first]) return undefined;
  const last = Object.entries(bas.done).filter(([d]) => deLui(porte)(d)).map(([, when]) => when).sort().pop() as string;
  return new Date(new Date(last).getTime() + 1).toISOString();
}

/** One journey of two memories. Begun again on one of them, it goes on from there, with what was played since on either. */
function fondreVoyage(two: Deux, porte: PorteId) {
  const { old, late } = two;
  const mine = (k: string) => PORTES[porte].cles.includes(k);
  const [a, b] = [old.repris?.[porte] ?? '', late.repris?.[porte] ?? ''];
  const jadis = a || b ? undefined : reprisJadis(two, porte);
  const repris = (a > b ? a : b) || jadis;
  const of = (e: Etat) => ({ done: sans(e.done, (d) => !deLui(porte)(d) || Boolean(repris && e.done[Number(d)] < repris)), chosen: sans(e.chosen, (k) => !mine(k)), dit: sans(e.dit, (k) => !mine(k)) });
  const [x, y] = [of(old), of(late)];
  const done = ensemble(x.done, y.done);
  const un = jadis ? ((old.tour ?? 0) > (late.tour ?? 0) ? 'old' : 'late') : a === b ? null : a > b ? 'old' : 'late';
  if (!un) return { repris, done, chosen: { ...x.chosen, ...y.chosen }, dit: { ...x.dit, ...y.dit }, la: derniere(two, (e) => e.la?.[porte], done) };
  const [win, lost] = un === 'old' ? [x, y] : [y, x];
  const since = Object.keys(lost.done).length > 0;
  const la = two[un].la?.[porte];
  return { repris, done, chosen: { ...(since ? lost.chosen : {}), ...win.chosen }, dit: { ...(since ? lost.dit : {}), ...win.dit }, la: la && !done[la.day] ? la : null };
}

/** The later evening; of the same one, the phone on which it is over. */
const fondreSoiree = (a?: Soiree, b?: Soiree): Soiree | undefined => {
  if (!a || !b) return a ?? b;
  if (a.jour === b.jour) return b.fait || !a.fait ? b : a;
  return a.le > b.le ? a : b;
};

const plein = <V extends object>(all: V): V | undefined => (Object.keys(all).length ? all : undefined);
/**
 * Two memories of the same learner, `ici` and another one (the account's, another phone's): nothing played
 * is lost. The story and every journey are joined for themselves: what is begun again in one place
 * changes nothing in another.
 */
export function fondre(ici: Etat, autre: Etat): Etat {
  const [old, late] = (ici.maj ?? '') < (autre.maj ?? '') ? [ici, autre] : [autre, ici];
  const two = { old, late };
  const story = fondreHistoire(two);
  const trips = PORTE_IDS.map((p) => [p, fondreVoyage(two, p)] as const);
  const all = <V,>(of: (t: ReturnType<typeof fondreVoyage>) => V | null | undefined) => plein(Object.fromEntries(trips.flatMap(([p, t]) => { const v = of(t); return v ? [[p, v]] : []; })) as Partial<Record<PorteId, V>>);
  // what a newer app knows and this one does not is carried along
  const autres = (d: string) => episode(Number(d)) || entre(Number(d)) || soirDe(Number(d)) !== null;
  const inconnu = <V,>(x?: Partial<Record<PorteId, V>>, y?: Partial<Record<PorteId, V>>) => sans({ ...x, ...y } as Record<string, V>, (p) => p in PORTES);
  const soiree = fondreSoiree(old.soiree, late.soiree);
  return {
    ...old, ...late, ...(soiree ? { soiree } : {}),
    said: Math.max(ici.said, autre.said), fins: Array.from(new Set([...(autre.fins ?? []), ...(ici.fins ?? [])])), ecrits: Math.max(ici.ecrits ?? 0, autre.ecrits ?? 0) || undefined,
    vu: old.vu || late.vu ? Array.from(new Set([...(old.vu ?? []), ...(late.vu ?? [])])) : undefined, jeux: fondreJeux(old.jeux, late.jeux), maj: late.maj, pour: autre.pour ?? ici.pour, tour: Math.max(ici.tour ?? 0, autre.tour ?? 0) || undefined,
    portes: old.portes || late.portes ? Array.from(new Set([...(late.portes ?? []), ...(old.portes ?? [])])) : undefined, suit: late.suit ?? old.suit,
    duree: plein({ ...old.duree, ...late.duree }), at: story.at, vite: story.vite, la: plein({ ...inconnu(old.la, late.la), ...all((t) => t.la) }), repris: plein({ ...inconnu(old.repris, late.repris), ...all((t) => t.repris) }),
    done: Object.assign({}, ensemble(sans(old.done, autres), sans(late.done, autres)), story.done, ...trips.map(([, t]) => t.done)), chosen: Object.assign({}, story.chosen, ...trips.map(([, t]) => t.chosen)), dit: Object.assign({}, story.dit, ...trips.map(([, t]) => t.dit)),
  };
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

const LIEU = 'atelier.jour.lieu';
/** Where one was last, on this phone: that is where it opens. */
/** Whoever was among the games finds the story when they come back: it is what the day is for. */
export const lieuDici = (): Lieu => { try { return window.localStorage.getItem(LIEU) === 'themes' ? 'themes' : 'histoire'; } catch { return 'histoire'; } };
export const garderLieu = (l: Lieu): void => { try { window.localStorage.setItem(LIEU, l); } catch { /* it opens in the story */ } };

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
  // days of practice counted as free days once; a journey never does, the story knows nothing of it
  const played = Object.entries(e.done).filter(([d, when]) => entre(Number(d)) && when > since).length;
  const gone = depuis(since, now) - 1;
  return Math.max(0, LIBRES - Math.max(played, gone));
}
const joueeLe = (e: Etat, now: Date, which: (n: number) => boolean): boolean => Object.entries(e.done).some(([d, when]) => which(Number(d)) && dayOf(new Date(when)) === dayOf(now));

export type Programme = {
  /** the day that is on; while the story rests, the episode after the free days */
  n: number;
  waiting: boolean;
  /** nothing left but the days that go round */
  finished: boolean;
  /** between two weeks: nothing starts by itself */
  repos: boolean;
};
/**
 * What is on in the story, and whether it has to wait for tomorrow: the next episode, a rest of two days
 * between two weeks, and when everything written is told a day without an episode. It asks nothing
 * about the themes (`voyage`), and they ask nothing about it.
 */
export function programme(e: Etat, now: Date): Programme {
  const next = premier(e.done, 1);
  const told = next > (e.ecrits ?? JOURS_ECRITS);
  const rest = !told && repos(e, next, now) > 0;
  // a day of practice that was begun is gone on with, but the story does not wait for it
  const begun = (told || rest) && e.at && entre(e.at.day) && !e.done[e.at.day] ? e.at.day : null;
  const n = begun ?? (told ? premier(e.done, ENTRE + 1) : next);
  return { n, waiting: joueeLe(e, now, (d) => d <= DEHORS) && e.at?.day !== n, finished: told, repos: begun === null && rest };
}

export type Voyage = { porte: PorteId; /** its next chapter */ n: number; waiting: boolean };
/** What is on in the themes: the journey one chose last, else one that is unwrapped and not yet told. One chapter a day, whichever it is. */
export function voyage(e: Etat, now: Date): Voyage | null {
  const open = (e.portes ?? []).filter((p) => suite(e.done, p) !== null);
  const porte = e.suit && open.includes(e.suit) ? e.suit : open[0];
  if (!porte) return null;
  const n = suite(e.done, porte) as number;
  return { porte, n, waiting: joueeLe(e, now, (d) => d > DEHORS) && marque(e, n)?.day !== n };
}
/** The day of the story before this one, for whoever said the last word. */
export const veille = (e: Etat, n: number): number => {
  const last = Object.entries(e.done).filter(([d]) => Number(d) <= DEHORS).sort(([, a], [, b]) => (a < b ? 1 : -1))[0];
  return last ? Number(last[0]) : n > ENTRE ? n : Math.max(1, n - 1);
};

/** The seven days of this week, from Monday: on which ones the story was played, and which one is today. */
export function semaine(e: Etat, now: Date): Array<{ done: boolean; now: boolean }> {
  const played = new Set(Object.entries(e.done).filter(([d]) => Number(d) <= DEHORS).map(([, when]) => dayOf(new Date(when))));
  const here = (new Date(now.getTime() - 5 * 3600 * 1000).getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => ({ done: played.has(dayOf(new Date(now.getTime() + (i - here) * 24 * 3600 * 1000))), now: i === here }));
}
