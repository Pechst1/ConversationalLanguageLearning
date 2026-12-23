/**
 * Le jour · where the learner's words and rules come from, and where the answers go. The server
 * knows everything the app knows about somebody (serveur.ts); the phone alone knows what the story
 * has taught so far (cahier.ts). The session cannot tell them apart.
 */
import type { Reponse, Ronde, Verite } from './pratique';
import type { StepOf } from './engine';
import type { Heard } from './regie';
import type { Maison } from './portes';
import type { Day, Lang, PorteId, Version } from './types';

export type MotDit = { fr: string; tr: string };

/** Where somebody stands (`app/services/jour/standing.py`). */
export type Bilan = {
  /** how far the next level is; the phone alone cannot say */
  level: {
    band: string;
    next: string | null;
    percent: number;
    words: { known: number; required: number };
    rules: { held: number; required: number };
  } | null;
  words: { nailed: number; shaky: number; due_now: number; due_tomorrow: number; nailed_list: MotDit[]; shaky_list: MotDit[] };
  rules: { nailed: number; shaky: number; nailed_list: string[]; shaky_list: string[] };
  /** the surprise check: so many «nailed» words asked cold, so many still known */
  check: { asked: number; known: number } | null;
  streak: { days: number; today: boolean };
  /** the house after today (`finish`) */
  house?: Maison;
};

/** What somebody has to know besides the sentence itself. */
export type How = { chosen: Record<string, string>; /** the second try at the same question */ again: boolean; /** with the words on the table */ helped: boolean };

/** How an episode went (`EpisodeResult` in `app/api/v1/endpoints/jour.py`). */
export type Resultat = { day: number; version: Version; heard: { right: number; asked: number }; first: { right: number; asked: number }; said: number; aloud: number; sentences: string[] };

export type Source = {
  open: (day: Day, lang: Lang) => Promise<Ronde>;
  file: (ronde: Ronde, reponse: Reponse, verite: Verite) => void;
  /** the day is over; an episode says how it went, for the comparison at the end of the season */
  finish: (ronde: Ronde | null, episode?: Resultat) => Promise<Bilan | null>;
  standing: (lang: Lang) => Promise<Bilan | null>;
  /** the house: its open doors, and the gold to open the next one with */
  maison: () => Promise<Maison | null>;
  /** opens a door for good; null where it did not open */
  ouvrir: (porte: PorteId) => Promise<Maison | null>;
  /** tells how many leaves an answer brought, whenever one did; the return value ends it */
  gagne: (tell: (leaves: number) => void) => () => void;
  /** a sentence of the learner's own was understood, where this source does not hear it itself */
  payer?: (step: StepOf<'free'>, text: string, helped: boolean) => void;
  /** what was said in a recording; only where the round allows it (`Ronde.aloud`) */
  entendre?: (ronde: Ronde, take: Blob, lignes: string[]) => Promise<string>;
  /** somebody answers the learner's own sentence; null where the written answer has to do */
  parler?: (ronde: Ronde, step: StepOf<'free'>, text: string, how: How, lang: Lang) => Promise<Heard | null>;
};
