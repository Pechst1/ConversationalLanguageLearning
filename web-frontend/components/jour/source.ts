/**
 * Le jour · where the learner's words and rules come from, and where the answers go. The server
 * knows everything the app knows about somebody (serveur.ts); the phone alone knows what the story
 * has taught so far (cahier.ts). The session cannot tell them apart.
 */
import type { Reponse, Ronde, Verite } from './pratique';
import type { Day, Lang } from './types';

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
};

export type Source = {
  open: (day: Day, lang: Lang) => Promise<Ronde>;
  file: (ronde: Ronde, reponse: Reponse, verite: Verite) => void;
  /** the day is over */
  finish: (ronde: Ronde | null) => Promise<Bilan | null>;
  standing: (lang: Lang) => Promise<Bilan | null>;
};
