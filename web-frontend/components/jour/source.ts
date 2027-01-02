/**
 * Le jour · where the learner's words and rules come from, and where the answers go. The server
 * knows everything the app knows about somebody (serveur.ts); the phone alone knows what the story
 * has taught so far (cahier.ts). The session cannot tell them apart.
 */
import type { Forme, Reponse, Ronde, Verite } from './pratique';
import type { StepOf } from './engine';
import type { Heard } from './regie';
import type { Lieu, Signal } from './signal';
import type { Maison } from './portes';
import type { Matiere } from './salle/matiere';
import type { Avis, Niveau } from './script/entree';
import type { Day, Lang, PorteId, Version } from './types';
import type { Maisonnee } from './voisinage';

export type MotDit = { fr: string; tr: string; /** on so many of the three days it was written or said */ days?: number };

/** What a rule needs before it is held: a sentence of one's own, or knowing it still after two weeks; `on` where it has to wait. */
export type Etape = { id: number; title: string; needs: Array<{ what: 'write' | 'pause'; times: number; on: string | null }> };

/** The exam (`app/services/jour/examen.py`): the questions, without an answer among them. */
export type Epreuve = { id: string; band: string; pass: number; tasks: Array<{ id: string; ask: 'word' | 'gap' | 'fix'; a: string; b: string; tr: string; word: string | null; verb: string | null; wrong: string | null }> };
/** The exam once it has been marked. */
export type Note = { passed: boolean; right: number; asked: number; band: string; next: string | null; retry_on: string | null; tasks: Array<{ id: string; ok: boolean; given: string; fr: string; tr: string }> };

/** Where somebody stands (`app/services/jour/standing.py`). */
/** The line to the next level (`app/services/jour/ligne.py`): ten stops, the last one is the exam. */
export type Ligne = { at: number; stops: number; /** where it was before today; null where nobody knows */ from: number | null; /** days to the next stop, at the speed of the last ones */ next_days: number | null; /** the level can be reached in so many weeks, from … to */ weeks: [number, number] | null };

/** How fast somebody goes, and what the three speeds mean for them (`app/services/jour/allure.py`). */
export type Vitesse = 'ruhig' | 'normal' | 'schnell';
export type Allures = { now: Vitesse; options: Array<{ pace: Vitesse; /** how long «Getting ready» takes */ seconds: number; /** words written or said a day */ written: number; words_week: number; weeks: [number, number] | null }> };

export type Bilan = {
  /** how far the next level is; the phone alone cannot say */
  level: {
    band: string;
    next: string | null;
    percent: number;
    words: { known: number; required: number };
    rules: { held: number; required: number; total?: number; /** how many of them there are exercises for */ practised?: number };
    /** the exam that closes the level; `retry_on` is a day, 2027-01-05 */
    exam?: { state: string; retry_on: string | null; tasks: number; pass: number };
    line?: Ligne;
  } | null;
  /** what today was: words met, words nailed, how far the day's rule is; cards turned, and questions right at the first try */
  today?: { cards?: number; right?: number; asked?: number; met: number; nailed: MotDit[]; rule: { title: string; done: number; steps: number } | null } | null;
  /** nailed: written or said on three days and still there; understood: known on the cards; shaky: the rest */
  words: { nailed: number; understood: number; shaky: number; due_now: number; due_tomorrow: number; nailed_list: MotDit[]; understood_list: MotDit[]; shaky_list: MotDit[] };
  rules: { nailed: number; shaky: number; nailed_list: string[]; shaky_list: string[]; /** what each rule in work still needs */ steps?: Etape[] };
  /** the surprise check: so many «nailed» words asked cold, so many still known */
  check: { asked: number; known: number } | null;
  streak: { days: number; today: boolean };
  /** how long «Getting ready» takes at the learner's speed */
  ready_seconds?: number;
  speeds?: Allures;
  /** the house after today (`finish`) */
  house?: Maison;
};

/** Everything met so far (`app/services/jour/collection.py`): grammar by topic, words a page at a time. */
export type Groupe = 'nailed' | 'understood' | 'shaky';
export type FormeDite = Forme & { /** an example and what it means */ dit: string; /** the level its next part comes with; null when nothing is left */ level: string | null };
export type Theme = { id: string; title: string; formes: FormeDite[] };
export type Recueil = { familles: Theme[]; /** rules from beyond the topics */ others: Array<{ title: string; held: boolean }> };
export type Sammlung = {
  grammatik: () => Promise<Recueil | null>;
  woerter: (ask: { group: Groupe; q: string; offset: number }) => Promise<{ counts: Record<Groupe, number>; total: number; words: Array<MotDit & { group: Groupe }> } | null>;
};

/** What somebody has to know besides the sentence itself. */
export type How = { chosen: Record<string, string>; /** the second try at the same question */ again: boolean; /** with the words on the table */ helped: boolean; /** said aloud: the spelling is the recogniser's */ spoken?: boolean };

/** How an episode went (`EpisodeResult` in `app/api/v1/endpoints/jour.py`). */
export type Resultat = { day: number; version: Version; heard: { right: number; asked: number }; first: { right: number; asked: number }; said: number; aloud: number; sentences: string[] };

/** Where somebody begins (`LevelRequest` in `app/api/v1/endpoints/jour.py`). */
export type Depart = { level: Niveau; how: 'check' | 'chosen' | 'felt'; result?: { right: number; asked: number }; day?: number; felt?: Avis };

export type Source = {
  open: (day: Day, lang: Lang) => Promise<Ronde>;
  file: (ronde: Ronde, reponse: Reponse, verite: Verite) => void;
  /** the day is over; an episode says how it went, for the comparison at the end of the season */
  finish: (ronde: Ronde | null, episode?: Resultat) => Promise<Bilan | null>;
  standing: (lang: Lang) => Promise<Bilan | null>;
  /** the level the exercises begin at; `set` is false where an exam knows better, and null is no answer */
  niveau?: (depart: Depart) => Promise<{ set: boolean; bilan: Bilan } | null>;
  /** another speed, from the next round on; null where it could not be kept */
  allure?: (v: Vitesse) => Promise<Bilan | null>;
  /** everything met so far; the phone alone has only its lists (`Bilan`) */
  sammlung?: Sammlung;
  /** the house: its open doors, and the gold to open the next one with */
  maison: () => Promise<Maison | null>;
  /** opens a door for good; null where it did not open */
  ouvrir: (porte: PorteId) => Promise<Maison | null>;
  /** the exam of the level, only where a server marks it; null when it cannot be had now */
  examen?: () => Promise<Epreuve | null>;
  rendre?: (id: string, answers: Array<{ id: string; answer: string }>) => Promise<Note | null>;
  /** tells how many leaves an answer brought, whenever one did; the return value ends it */
  gagne: (tell: (leaves: number) => void) => () => void;
  /** what the games are played with: the weak spots of this learner; null when it cannot be had now */
  jeux?: (lang: Lang) => Promise<Matiere | null>;
  /** the other learners of the house, only where a server knows them */
  voisins?: Maisonnee;
  /** «something here looks wrong»: true once it has arrived; without it nobody is asked */
  signaler?: (shown: Signal & Lieu) => Promise<boolean>;
  /** a sentence of the learner's own was understood, where this source does not hear it itself */
  payer?: (step: StepOf<'free'>, text: string, helped: boolean) => void;
  /** what was said in a recording; only where the round allows it (`Ronde.aloud`) */
  entendre?: (ronde: Ronde, take: Blob, lignes: string[]) => Promise<string>;
  /** the same for a game, which has no round */
  dicter?: (take: Blob, lignes: string[]) => Promise<string>;
  /** somebody answers the learner's own sentence; null where the written answer has to do */
  parler?: (ronde: Ronde, step: StepOf<'free'>, text: string, how: How, lang: Lang) => Promise<Heard | null>;
};
