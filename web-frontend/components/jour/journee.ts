/**
 * Le jour · one way through the day (docs/story/ein-tag.md): what comes next, so that nobody has to choose, and the
 * game at the end of it, which takes up what was shaky. Only where `jourEnsemble` is on.
 *
 * The main story still knows nothing of the themes and the themes nothing of the story (`programme`, `voyage`): this
 * only puts what both of them say into one order. Nothing here expires; whoever does nothing misses nothing.
 *
 * Pure: no screen, no clock, no network.
 */
import { dayOf, entre, episode, programme, voyage } from './carnet';
import type { Etat, Ratee, Soiree } from './carnet';
import { DEHORS, tropHaut } from './portes';
import { ENCORE, SU } from './pratique';
import type { Carte, Note, Phrase, Regle, Reponse, Ronde } from './pratique';
import { TOUS, formeDe } from './salle/formes';
import { JEUX, RIEN, epreuveDe, jouable, nu, porteDe, seVoit, valiseDe } from './salle/matiere';
import type { JeuId, Matiere, MotDu, PhraseDue, RegleDue } from './salle/matiere';
import type { Essai } from './salle/partie';
import { aSoi } from './salle/repliques';
import type { Version } from './types';

// -- what comes next ------------------------------------------------------------

/** `n` is the day that is played: an episode, a chapter, a day of review; Romy's paper alone is 0. */
type Chose = 'folge' | 'chapitre' | 'revue' | 'romy';
export type Pas = { quoi: Chose; n: number; /** no episode today */ libre: boolean; /** the day had its evening already: this is one more, and no second game follows */ encore?: boolean } | { quoi: 'jeu'; libre: boolean; /** what was played before it */ fait: Chose } | { quoi: 'fini'; libre: boolean; fait: Chose; /** «not today» was the answer */ sans?: boolean };

const jouee = (e: Etat, now: Date, which: (n: number) => boolean): boolean => Object.entries(e.done).some(([d, when]) => which(Number(d)) && dayOf(new Date(when)) === dayOf(now));

/**
 * The one thing that comes next. With an episode: the episode, then a game. Without one: a chapter of the journey that
 * is open, if it is not told above the learner's level; else what was learned once more; else Romy's paper; then a game.
 * Then the day is over.
 */
export function journee(e: Etat, now: Date, { affiche }: { /** there is a story in Romy's paper that was not played */ affiche: boolean }): Pas {
  const plan = programme(e, now);
  const libre = plan.repos || plan.finished || entre(plan.n);
  const soir = e.soiree?.jour === dayOf(now) ? e.soiree : null;
  // what lies in the middle of something is gone on with, also on a day that was over
  if (e.at && e.at.day === plan.n && !e.done[plan.n]) return { quoi: episode(plan.n) ? 'folge' : 'revue', n: plan.n, libre, ...(soir ? { encore: true } : {}) };
  const fait: Chose = jouee(e, now, episode) ? 'folge' : jouee(e, now, (n) => n > DEHORS) ? 'chapitre' : jouee(e, now, entre) ? 'revue' : 'romy';
  if (soir) return soir.fait ? { quoi: 'fini', libre, fait, ...(soir.fait === 'non' ? { sans: true } : {}) } : { quoi: 'jeu', libre, fait };
  if (!libre) return plan.waiting ? { quoi: 'jeu', libre, fait } : { quoi: 'folge', n: plan.n, libre };
  if (jouee(e, now, () => true)) return { quoi: 'jeu', libre, fait };
  const route = voyage(e, now);
  if (route && !tropHaut(route.porte, e)) return { quoi: 'chapitre', n: route.n, libre };
  // a review and her paper take turns: the same thing two evenings in a row would be dull
  const derniere = Object.entries(e.done).filter(([d]) => entre(Number(d))).map(([, when]) => when).sort().pop();
  const hier = derniere !== undefined && e.soiree?.jour === dayOf(new Date(derniere));
  return affiche && hier ? { quoi: 'romy', n: 0, libre } : { quoi: 'revue', n: programme({ ...e, ecrits: 0 }, now).n, libre };
}

/** Whether playing `n` was the thing of the day, so that the game follows. What is browsed beside it brings no second game. An episode that is not on the phone has a review in its place. */
export const duJour = (pas: Pas, n: number): boolean => (pas.quoi === 'jeu' || pas.quoi === 'fini' || pas.encore ? false : pas.quoi === 'folge' ? pas.n === n || entre(n) : true);

// -- getting ready is shorter by about what the game takes ----------------------

/** Seconds: a card to turn and a sentence (app/services/jour/tempo.py). */
const COUT = { carte: 6, phrase: 14 };
/** Never more than this part of getting ready, and never more than the game takes. */
const PART = 0.4;
export const JEU_SECONDES = 180;
const COUT_MOT = 10;
/** So many old acquaintances stay among the cards. */
const RESTE = 4;
/** As many cards as a game can ask. While it does not count (`JEU_COMPTE`) they come back the next day, so only a few may wait. */
const CARTES = 6;

export type Laisse = { words: Carte[]; rules: Regle[] };
/**
 * A round without what the game may ask instead: a few cards to turn that come back, and the easier one of the two
 * sentences of older rules: to judge or to choose is what the games ask, to put a sentence together is not.
 * What has to be met or written stays: the words of the story, new ones, the words to write, the rule of the day and
 * the one before it, and one sentence of every other rule. The same round always gives the same answer, so a day that
 * was left in the middle goes on as it was.
 */
export function allege(ronde: Ronde): { ronde: Ronde; laisse: Laisse; secondes: number } {
  const total = ronde.words.reduce((n, w) => n + (w.ask ? COUT_MOT : COUT.carte), 0) + ronde.rules.reduce((n, r) => n + r.items.length * COUT.phrase, 0);
  let budget = Math.min(JEU_SECONDES, total * PART);
  const cartes = ronde.words.filter((w) => !w.ask && (w.kind === 'due' || w.kind === 'shaky') && !w.is_new).slice(RESTE).slice(-CARTES).reverse();
  const phrases = ronde.rules.filter((r) => r.role === 'due' && !r.opens && !r.write && r.items.length > 1).map((r) => ({ r, phrase: r.items[0] })).reverse();
  const sans = new Set<string>();
  let secondes = 0;
  const oter = (id: string, cout: number) => { sans.add(id); budget -= cout; secondes += cout; };
  // one sentence and two cards in turn: the game may be one of words or one of rules
  while (cartes.length || phrases.length) {
    const p = phrases.shift();
    const two = cartes.splice(0, 2);
    if (p && budget >= COUT.phrase) oter(p.phrase.id, COUT.phrase);
    for (const c of two) if (budget >= COUT.carte) oter(c.id, COUT.carte);
    if (budget < COUT.carte) break;
  }
  if (!sans.size) return { ronde, laisse: { words: [], rules: [] }, secondes };
  return {
    ronde: { ...ronde, words: ronde.words.filter((w) => !sans.has(w.id)), rules: ronde.rules.map((r) => (r.items.some((i) => sans.has(i.id)) ? { ...r, items: r.items.filter((i) => !sans.has(i.id)) } : r)) },
    laisse: { words: ronde.words.filter((w) => sans.has(w.id)), rules: ronde.rules.flatMap((r) => { const items = r.items.filter((i) => sans.has(i.id)); return items.length ? [{ ...r, items }] : []; }) },
    secondes,
  };
}
/** How long getting ready takes about, once the game has taken its part: measured with full rounds, about a seventh. */
export const plusCourt = (prep: number): number => Math.round(prep * 0.86);

// -- what was shaky ---------------------------------------------------------------

/** What was answered in the exercises, first tries only. */
export type Reponse1 = { id: string; format: string; ok: boolean };
/** So many of them are remembered. */
const SUR = 8;

const deCarte = (c: Carte, comment: string | null): Ratee => ({
  id: c.word_id === null ? c.id : `w:${c.word_id}`, comment,
  coquille: { fr: c.show ?? c.fr, faux: '', tr: c.tr, mot: c.fr, genre: c.gender ?? null },
});
const dePhrase = (p: Phrase, r: Regle, comment: string | null): Ratee => ({
  id: p.id, comment,
  coquille: { fr: p.fr, faux: '', tr: p.tr, unit: p.unit ?? r.unit, titre: r.title, a: p.a, w: p.w, b: p.b, traps: p.traps.slice(0, 2) },
});

/** What was not right at the first try today: rules first, then words. */
export function ratees(ronde: Ronde | null, donnees: Reponse1[]): Ratee[] {
  if (!ronde) return [];
  const now = new Map(donnees.map((r) => [r.id, r]));
  // what was answered before the app was closed is known by its result alone
  const faux = (id: string): boolean => (now.has(id) ? !now.get(id)?.ok : ronde.answers[id] === 'wrong');
  const comment = (id: string) => now.get(id)?.format ?? null;
  const rules = ronde.rules.flatMap((r) => r.items.filter((p) => faux(p.id)).map((p) => dePhrase(p, r, comment(p.id))));
  const words = [...ronde.words, ...ronde.check].filter((c) => faux(c.id)).map((c) => deCarte(c, comment(c.id)));
  const seen = new Set<string>();
  // both have their place, whichever there is more of
  const half = Math.max(SUR / 2, SUR - words.length);
  return [...rules.slice(0, half), ...words].filter((r) => !seen.has(r.id) && Boolean(seen.add(r.id))).slice(0, SUR);
}

// -- which game -------------------------------------------------------------------

/** Which game trains what went wrong. A form of the verb is turned, a mistake that can be seen is hunted, a sentence that would not come is whispered. */
function vers(r: Ratee): JeuId | null {
  const { unit } = r.coquille;
  if (!unit) return motDe(r) && valiseDe(motDe(r) as MotDu) ? 'valises' : null;
  if (r.comment === 'judge' && auJournal(r)) return 'coquilles';
  if (formeDe(unit)) return 'toits';
  return r.comment === 'tiles' || r.comment === 'write' || !auCanal(r) ? 'trou' : 'canal';
}
const SANS = { title: '', card: null };
/** Whether the sentence fits on the signs over the canal, and whether its mistake can be printed. */
const auCanal = (r: Ratee): boolean => { const p = phraseDe(r); return p !== null && porteDe(p, SANS) !== null; };
const auJournal = (r: Ratee): boolean => { const p = phraseDe(r); return p !== null && seVoit(p.unit as string) && epreuveDe(p, SANS, true) !== null; };
/** A day has many more words than sentences: a word that was not known weighs less. */
const POIDS = { mot: 0.5, regle: 1 };

export type Choix = {
  sur: Ratee[];
  /** what was understood by ear alone, first tries only */
  ouie?: { right: number; asked: number };
  /** what there is to play with, with today's things in it (`garnir`) */
  m: Matiere;
  /** how often each game was played */
  n?: Partial<Record<JeuId, number>>;
  /** the game of the last evening: never twice in a row */
  derniere?: JeuId;
  niveau: Version;
  muet: boolean;
};
/** The game of this evening: the one that trains what was shaky, never the one of the day before, and without anything shaky the one played least. */
export function choisir({ sur, ouie, m, n = {}, derniere, niveau, muet }: Choix): JeuId {
  const possibles = JEUX.filter((j) => jouable(m, j) && !(j === 'service' && muet) && !(j === 'trou' && niveau === 'A1'));
  const autres = possibles.filter((j) => j !== derniere);
  const all = autres.length ? autres : possibles;
  const votes = new Map<JeuId, number>(JEUX.map((j) => [j, 0]));
  const vote = (j: JeuId, w: number) => votes.set(j, (votes.get(j) ?? 0) + w);
  for (const r of sur) {
    const j = vers(r);
    if (!j) continue;
    if (all.includes(j)) vote(j, r.coquille.unit ? POIDS.regle : POIDS.mot);
    // every rule can be steered as well, if its own game had its turn yesterday
    else if (r.coquille.unit && auCanal(r)) vote('canal', POIDS.regle);
  }
  if (ouie) vote('service', Math.max(0, ouie.asked - ouie.right));
  // the most votes; of those with the same, the one played least
  return [...all].sort((a, b) => (votes.get(b) as number) - (votes.get(a) as number) || (n[a] ?? 0) - (n[b] ?? 0))[0] ?? 'toits';
}

const motDe = (r: Ratee): MotDu | null => (r.coquille.mot ? { id: r.id, fr: r.coquille.mot, show: r.coquille.fr, gender: r.coquille.genre, tr: r.coquille.tr, missed: true } : null);
const phraseDe = ({ id, coquille: c }: Ratee): PhraseDue | null => (c.unit && c.w ? { id, concept_id: 0, unit: c.unit, a: c.a ?? '', w: c.w, b: c.b ?? '', fr: c.fr, tr: c.tr, traps: c.traps ?? [], spare: [], wrong: null, fill: [c.w], accept: [c.fr], strict: false, missed: true } : null);

/** What is played with this evening: today's misses on top, then what getting ready left out, then what the games have anyway. */
export function garnir(m: Matiere, sur: Ratee[], ronde: Ronde | null = null, laisse: Laisse | null = null): Matiere {
  const words: MotDu[] = [];
  const mots = new Set<string>();
  const ajouter = (w: MotDu) => { const key = nu(w.fr).toLowerCase(); if (!mots.has(key)) { mots.add(key); words.push(w); } };
  sur.forEach((r) => { const w = motDe(r); if (w) ajouter(w); });
  laisse?.words.forEach((c) => ajouter({ id: c.word_id === null ? c.id : `w:${c.word_id}`, fr: c.fr, show: c.show?.replace(/ \([mf]\.\)$/, '') ?? c.fr, gender: c.gender, number: c.number, tr: c.tr }));
  m.words.forEach(ajouter);

  const rules: RegleDue[] = [];
  const la = new Set<string>();
  const cards = new Map<string, Note | null>([...m.rules.map((r) => [r.unit, r.card] as const), ...(ronde?.rules ?? []).flatMap((r) => { const unit = r.unit ?? r.items[0]?.unit; return unit && r.card ? [[unit, r.card] as const] : []; })]);
  const mettre = (unit: string, title: string, items: PhraseDue[]) => {
    const neufs = items.filter((i) => !la.has(i.id));
    neufs.forEach((i) => la.add(i.id));
    if (!neufs.length) return;
    const old = rules.find((r) => r.unit === unit);
    if (old) old.items = [...old.items, ...neufs];
    else rules.push({ unit, title, card: cards.get(unit) ?? null, items: neufs });
  };
  sur.forEach((r) => { const p = phraseDe(r); if (p) mettre(p.unit as string, r.coquille.titre ?? '', [p]); });
  laisse?.rules.forEach((r) => { const unit = r.unit ?? r.items[0]?.unit; if (unit) mettre(unit, r.title, r.items.map((i) => ({ ...i, unit }))); });
  m.rules.forEach((r) => mettre(r.unit, r.title, r.items));
  // on the roofs a form is asked with a verb of its own, and one that is asked for is there at every level
  const formes = Array.from(new Set(sur.flatMap((r) => formeDe(r.coquille.unit ?? '') ?? [])));
  const verbe = VERBES[(ronde?.words.length ?? sur.length) % VERBES.length];
  return { ...m, words, rules, ...(formes.length ? { dus: [...formes.map((f) => `f:${verbe}:${f}`), ...(m.dus ?? [])] } : {}) };
}
/** Verbs that have every form, one of which turns with today's. */
const VERBES = TOUS.filter((v) => !v.sans?.length && !v.etre && !['être', 'avoir', 'aller', 'devoir'].includes(v.inf)).slice(0, 6).map((v) => v.inf);

/** What of it this game really takes up: only that is promised. */
export const repris = (jeu: JeuId, sur: Ratee[], m: Matiere = RIEN): Ratee[] => sur.filter((r) => {
  const { unit } = r.coquille;
  // his own part goes on in between: there is room for two of the learner's sentences
  if (jeu === 'trou') return aSoi(m, 'de').slice(0, 2).some((x) => x.id === r.id);
  if (jeu === 'valises') return vers(r) === 'valises';
  if (!unit || jeu === 'service') return false;
  if (jeu === 'toits') return formeDe(unit) !== null;
  return jeu === 'coquilles' ? auJournal(r) : auCanal(r);
});

export const soiree = (jeu: JeuId, sur: Ratee[], now: Date): Soiree => ({ jour: dayOf(now), le: now.toISOString(), jeu, sur });

// -- what a game could prove ------------------------------------------------------

/**
 * Whether the game at the end of the day counts in the plan. It does not: that is the owner's decision
 * (docs/story/ein-tag.md, «Damit ein Spiel zählt»). Switched on, nothing else would have to change: the server grades
 * these answers like any others of the round, and only the first answer to anything counts there.
 */
export const JEU_COMPTE = false;
/**
 * What the evening would tell the server: the first try at what getting ready had left out, and nothing else. What was
 * asked in the day already has its first try. A suitcase counts like a card that was turned and a gate like a gap: neither
 * ever nails a word, that takes writing or saying it.
 */
export function preuves(jeu: JeuId, essais: Essai[], laisse: Laisse | null): Reponse[] {
  if (!laisse) return [];
  const words = new Map(laisse.words.map((c) => [c.word_id === null ? c.id : `w:${c.word_id}`, c.id]));
  const phrases = new Map(laisse.rules.flatMap((r) => r.items.map((p) => [p.id, p] as const)));
  return essais.flatMap(({ id, ok }): Reponse[] => {
    const card = jeu === 'valises' ? words.get(id) : undefined;
    if (card) return [{ id: card, format: 'card', answer: ok ? SU : ENCORE }];
    const p = jeu === 'canal' || jeu === 'coquilles' ? phrases.get(id) : undefined;
    if (!p || (!ok && !p.traps.length)) return [];
    return [{ id: p.id, format: 'choose', answer: ok ? p.fill[0] ?? p.w : p.traps[0] }];
  });
}
