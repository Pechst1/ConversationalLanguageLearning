/**
 * Le jour · what the games remember, in the learner's own state (carnet.ts) and so in their account: the best
 * score of each game, the things won, and the shells.
 *
 * «Une coquille» is a shell, and a misprint. Whatever goes wrong in a game becomes one, and so does what was wrong in
 * the day's exercises or in a sentence of the learner's own, as soon as it is met here. Right at the first try on
 * three separate days, it holds a pearl, for good. That is the same «three days» as for a word that is nailed, and it
 * is the learner's own mistake that is gone. A pearl proves nothing in the review plan, for a rule or for the level; but a
 * word that has one is soon among those the day asks to be written (app/services/jour/etat.py, practice.py).
 */
import type { JeuId, Matiere, PhraseDue, RegleDue } from './matiere';
import type { Essai } from './partie';

export type Coquille = {
  fr: string; faux: string; tr: string;
  /** what it needs to be asked again without a server */
  unit?: string; titre?: string; a?: string; w?: string; b?: string; traps?: string[];
  /** a sentence of the learner's own: whom it was said to */
  who?: string;
  /** a word, and its gender */
  mot?: string; genre?: string | null;
  /** the days on which it was right at the first try, and the last one on which it was not */
  jours: string[]; rate?: string;
  /** when this was last changed */
  le: string;
};
export type Perle = { id: string; fr: string; le: string };
export type Jeux = {
  best: Partial<Record<JeuId, number>>;
  /** rounds played */
  n: Partial<Record<JeuId, number>>;
  /** the things won from the others (tableau.ts) */
  objets: string[];
  coquilles: Record<string, Coquille>;
  perles: Perle[];
  /** how many pearls there have ever been: only the latest are kept by name */
  total?: number;
  /** the forms of the verb whose card has been shown (formes.ts) */
  formes?: string[];
};
export const AUCUN: Jeux = { best: {}, n: {}, objets: [], coquilles: {}, perles: [] };

export const JOURS_PERLE = 3;
/** So many shells are kept open, and so many pearls by name: all of it lies in the learner's one state, which has a limit. */
export const OUVERTES = 30;
const PERLES = 60;

/** Something that was asked in a round, for the shell it may become. */
export type Demande = { id: string; coquille: Omit<Coquille, 'jours' | 'rate' | 'le'>; /** it was wrong before, somewhere else */ manquee?: boolean };
export type Nouvelles = { record: boolean; perles: Perle[]; ouvertes: string[] };

/** After a round: what was wrong is a shell, what was right on its third day is a pearl. `jour` is the learner's own day. */
export function apres(j: Jeux, jeu: JeuId, points: number, essais: Essai[], asked: Demande[], jour: string, now: Date): { jeux: Jeux; news: Nouvelles } {
  const le = now.toISOString();
  const known = new Map(asked.map((d) => [d.id, d]));
  const coquilles = { ...j.coquilles };
  const perles: Perle[] = [];
  const ouvertes: string[] = [];
  for (const { id, ok } of essais) {
    const old = coquilles[id];
    if (!ok) {
      const seen = known.get(id);
      if (!seen) continue;
      if (!old) ouvertes.push(id);
      // a miss costs one of the days it had, never all of them
      coquilles[id] = { ...seen.coquille, jours: (old?.jours ?? []).slice(0, -1), rate: jour, le };
    } else if (old && old.rate !== jour && !old.jours.includes(jour)) {
      const jours = [...old.jours, jour];
      if (jours.length >= JOURS_PERLE) {
        perles.push({ id, fr: old.fr, le });
        delete coquilles[id];
      } else coquilles[id] = { ...old, jours, le };
    } else if (!old && known.get(id)?.manquee && !j.perles.some((p) => p.id === id)) {
      // wrong the other day and right now: that is the first of its three days
      const { coquille } = known.get(id) as Demande;
      // a sentence of one's own is asked again with the mistake that was in it
      coquilles[id] = { ...coquille, faux: coquille.who ? coquille.faux : '', jours: [jour], le };
    }
  }
  const record = points > (j.best[jeu] ?? 0);
  return {
    jeux: {
      ...j, best: record ? { ...j.best, [jeu]: points } : j.best, n: { ...j.n, [jeu]: (j.n[jeu] ?? 0) + 1 }, coquilles: garder(coquilles),
      perles: [...perles, ...j.perles.filter((p) => !perles.some((x) => x.id === p.id))].slice(0, PERLES), total: combienDe(j) + perles.length,
    },
    news: { record, perles, ouvertes },
  };
}

/** Every pearl there ever was. */
export const combienDe = (j: Jeux): number => Math.max(j.total ?? 0, j.perles.length);

const garder = (all: Record<string, Coquille>): Record<string, Coquille> => Object.fromEntries(Object.entries(all).sort(([, a], [, b]) => (a.le < b.le ? 1 : -1)).slice(0, OUVERTES));

/** Two phones: the better score, everything won on either, and of each shell what was known last. */
export function fondreJeux(a?: Jeux, b?: Jeux): Jeux | undefined {
  if (!a || !b) return a ?? b;
  const most = (x: Partial<Record<JeuId, number>>, y: Partial<Record<JeuId, number>>) =>
    Object.fromEntries(Array.from(new Set([...Object.keys(x), ...Object.keys(y)])).map((k) => [k, Math.max(x[k as JeuId] ?? 0, y[k as JeuId] ?? 0)])) as Partial<Record<JeuId, number>>;
  const perles = Array.from([...a.perles, ...b.perles].reduce((all, p) => { const old = all.get(p.id); return old && old.le >= p.le ? all : all.set(p.id, p); }, new Map<string, Perle>()).values()).sort((x, y) => (x.le < y.le ? 1 : -1));
  const coquilles: Record<string, Coquille> = {};
  for (const [id, c] of [...Object.entries(a.coquilles), ...Object.entries(b.coquilles)]) {
    if (perles.some((p) => p.id === id && p.le >= c.le)) continue;
    if (!coquilles[id] || coquilles[id].le < c.le) coquilles[id] = c;
  }
  const formes = Array.from(new Set([...(a.formes ?? []), ...(b.formes ?? [])]));
  return { ...(formes.length ? { formes } : {}), best: most(a.best, b.best), n: most(a.n, b.n), objets: Array.from(new Set([...a.objets, ...b.objets])), coquilles: garder(coquilles), perles: perles.slice(0, PERLES), total: Math.max(combienDe(a), combienDe(b), perles.length) };
}

/** The open shells that can be asked today: not the ones that were right or wrong today already. */
export const mures = (j: Jeux, jour: string): Array<[string, Coquille]> => Object.entries(j.coquilles).filter(([, c]) => c.rate !== jour && !c.jours.includes(jour)).sort(([, x], [, y]) => (x.le < y.le ? -1 : 1));

/** The shells go into the material, on top: that is what the games are for. What was asked today or holds a pearl steps back. */
export function avecCoquilles(m: Matiere, j: Jeux, jour: string): Matiere {
  const due = mures(j, jour);
  const pearls = new Set(j.perles.map((p) => p.id));
  const open = new Set(due.map(([id]) => id));
  const marked = <X extends { id: string; missed?: boolean }>(x: X): X => ({ ...x, missed: open.has(x.id) || (Boolean(x.missed) && !pearls.has(x.id) && !j.coquilles[x.id]) });
  const rules: RegleDue[] = m.rules.map((r) => ({ ...r, items: r.items.map(marked) }));
  const there = new Set(rules.flatMap((r) => r.items.map((i) => i.id)));
  for (const [id, c] of due) {
    if (there.has(id) || c.who || !c.w || !c.unit) continue;
    const item: PhraseDue = { id, concept_id: 0, unit: c.unit, a: c.a ?? '', w: c.w, b: c.b ?? '', fr: c.fr, tr: c.tr, traps: c.traps ?? [], spare: [], wrong: null, fill: [c.w], accept: [c.fr], strict: false, missed: true };
    const rule = rules.find((r) => r.unit === c.unit);
    if (rule) rule.items = [item, ...rule.items];
    else rules.unshift({ unit: c.unit, title: c.titre ?? '', card: null, items: [item] });
  }
  const said = new Set(m.mine.map((r) => r.id));
  const mine = [...m.mine.filter((r) => !pearls.has(r.id) && (open.has(r.id) || !j.coquilles[r.id])), ...due.filter(([id, c]) => c.who && !said.has(id)).map(([id, c]) => ({ id, who: c.who as string, on: '', was: c.faux, fr: c.fr, hint: null, why: null }))];
  const words = m.words.map(marked);
  for (const [id, c] of due) if (c.mot && !words.some((w) => w.id === id)) words.unshift({ id, fr: c.mot, show: c.fr, gender: c.genre, tr: c.tr, missed: true });
  return { ...m, words, rules, mine, ...(due.length ? { dus: due.map(([id]) => id) } : {}) };
}
