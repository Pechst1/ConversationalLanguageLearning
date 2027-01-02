/**
 * Le jour · what a day is made of. A day is a list of small steps; each step plays a few spoken
 * lines, asks for one thing, and lets the characters answer. Nothing here knows how it looks.
 */
import type { ExpressionId, GestureId } from '@/components/cast/vivant/kit';

import type { Piece } from './cabinet/types';
import type { Jeu } from './debut';
import type { Chemin, Marche, Trajet } from './mouvement/types';
import type { Heard } from './regie';

export type Who = 'gus' | 'marin' | 'lila' | 'margaux' | 'marchand' | 'romy' | 'camille' | 'odile' | 'lucien' | 'roux' | 'toi';
export type SetId = 'mistral' | 'porte' | 'odile' | 'arret' | 'bus' | 'lac' | 'palier' | 'notaire' | 'cuisine' | 'cabinet' | 'gerance' | 'redaction' | 'atelier' | 'chezmoi' | 'lancry' | 'peintre';
export type ObjId =
  | 'affiche' | 'carnet' | 'caisse' | 'ticket' | 'cle' | 'polaroid' | 'enveloppe' | 'page' | 'lettre'
  // behind Gus's door, and behind Marin's
  | 'programme' | 'toise' | 'vente' | 'une' | 'cadre'
  | 'assiette' | 'miette' | 'recette' | 'monnaie' | 'far'
  // with Lucien
  | 'badge' | 'dos' | 'calcul' | 'mains'
  // the week of the fire
  | 'maquette' | 'alibi' | 'postale' | 'port';

/** The doors of the house with a story behind them (portes.ts). */
export type PorteId = 'gus' | 'marin';
/** The two places of «Le jour»: neither ever needs the other (docs/story/themen.md). */
export type Lieu = 'histoire' | 'themes' | 'jeux';

/** A place in the learner's sentence to look at again, and why; never the answer. */
export type Marque = { fr: string; why: string };

/** In the learner's own language. */
export type Native = { de: string; en: string };
export type T = Native & { fr: string };

/** «Getting ready» in pieces, over the day. */
export type Part = 'mots' | 'regle' | 'reste';

/** One spoken line, and how it is acted. */
export type Say = T & {
  who: Who; face?: ExpressionId; act?: GestureId;
  /** whom it is said to, where that is somebody else than the learner; an angry line always has it (figures.test.js) */
  to?: Who;
  /** made up a moment ago, as an answer to the learner: where its voice is, or '' for none */
  live?: string;
};

export type Placed = {
  who: Who;
  /** where the feet are, in the set's own units (0–720) */
  x: number;
  face?: ExpressionId;
  /** a rest pose held between lines */
  act?: GestureId;
  /** height in the set's units; 300 is an adult in front */
  h?: number;
  /** drawn behind the set's front layer (the counter, the seats) */
  behind?: boolean;
  /** lifts the feet off the floor line (a seat, a stool) */
  up?: number;
  /** where they come in from, in a shot in which people walk (`Shot.marche`); without it they are simply there */
  par?: 'gauche' | 'droite';
};

export type Shot = { set: SetId; night?: boolean; /** the kitchen without its cake */ vide?: boolean; /** whoever comes, goes or changes places does it on their feet (mouvement/Marcheur.tsx) */ marche?: boolean; cast: Placed[] };

export type Option = T & {
  ok?: boolean;
  /** what the others say when this is picked */
  re?: Say[];
};

type Base = {
  id?: string;
  /** a new place, or the same place with other people in it */
  shot?: Shot;
  /** an object held up in front of the scene; `null` puts it away */
  obj?: ObjId | null;
  /** said before the question */
  lines?: Say[];
  /** said once it is answered */
  after?: Say[];
};

export type Tip = Native & {
  /** the French the tip is about, with the part that matters between `*` */
  fr: string;
};

export type Step = Base & (
  | { do: 'lines' }
  /** pick what you say; the scene answers */
  | { do: 'say'; goal: Native; options: Option[] }
  /** put the words in order */
  | { do: 'build'; goal: Native; fr: string; extra?: string[]; alt?: string[]; tip?: Tip }
  /** the same from the ear alone */
  | { do: 'write'; line: Say; extra?: string[]; tip?: Tip }
  /** one word is missing */
  | { do: 'gap'; a: string; w: string; b: string; not: string[]; /** other words that are right there, for whoever types */ alt?: string[]; tr: Native; who?: Who; tip?: Tip }
  /** what did they say? The line is heard, not shown */
  | { do: 'hear'; line: Say; ok: Native; not: Native[] }
  /** a question about what just happened */
  | { do: 'pick'; ask: Native; ok: T | Native; not: Array<T | Native> }
  /** touch it, in the room or on the object */
  | { do: 'find'; ask: Say; ok: string; miss: Record<string, Say>; }
  | { do: 'pairs'; pairs: T[] }
  /** touch somebody */
  | { do: 'who'; ask: Native; ok: Who; not: Who[]; miss?: Say }
  /** your own words */
  | {
      do: 'free';
      goal: Native;
      /** a good answer, offered as tiles to whoever wants them */
      help: T;
      extra?: string[];
      /** what the sentence can mean: the first that fits is answered with its lines */
      hears: Array<{ id: string; kw: RegExp; lines: Say[]; ok?: boolean }>;
      other: Say[];
      /** a turn of a live conversation (`app/data/jour/talks.json`): somebody answers what is really said */
      talk?: [key: string, turn: number];
      /** without its own question when the answer before has just asked one */
      follow?: boolean;
      /** the sentence just before has already said what is asked for here: the line stays away, and this is asked
       *  instead. `help` is offered where the other help would only say that sentence once more */
      deja?: { kw: RegExp; goal: Native; help: T; extra?: string[] };
      /** the sentence is kept under this name; `echo` brings it back */
      keep?: string;
      /** the beginning of the sentence is given */
      debut?: string;
      /** read by somebody else than the crew's judge, and asked until they are content */
      lire?: (text: string) => Promise<Heard>;
      /** the sentence as it was, with the places to look at again */
      draft?: string;
      marks?: Marque[];
      /** after an honest try somebody else may put it right */
      lache?: boolean;
    }
  /** the learner's own sentence from another day, between `lines` and `after`; nothing if there is none */
  | { do: 'echo'; key: string }
  /** say it aloud, after hearing it; put in by the director (regie.ts), never written in a script */
  | { do: 'dis'; line: T }
  | { do: 'clue'; name: T }
  /** the silent film that shows what the learner writes; `key`: the bet it settles. Put in by film/montage.ts, never written in a script */
  | { do: 'film'; key: string; /** what was bet */ pari?: string }
  /** scenes that move, and French decides how (mouvement/): a ride past things that are named, a way that is told, people who are sent to their places */
  | { do: 'trajet'; trajet: Trajet }
  | { do: 'chemin'; chemin: Chemin }
  | { do: 'marche'; marche: Marche }
  /** a big scene of a journey of the themes (cabinet/): a real picture, the town from above, a shop, evidence, a glass case */
  | { do: 'theme'; piece: Piece }
  | { do: 'bet'; key: string; ask: Native; options: Array<T & { id: string; who?: Who }> }
  | { do: 'choice'; key: string; ask: Native; options: Array<T & { id: string; who?: Who; /** what the others say to it */ re?: Say[] }>; /** picked, not said */ muet?: boolean }
  /** one of the endings, and how many there are */
  | { do: 'fin'; id: string; all: Array<T & { id: string }> }
  /** a handwritten page with holes: tap the words back in, in order */
  | { do: 'page'; ask: Native; text: string; extra: string[]; tr: Native }
  /** «Vrai ou Gus ?»: one claim after another, swiped to one side or the other; then the reason */
  | { do: 'vrai'; oui: T; non: T; items: Array<Say & { vrai: boolean; why: Native }>; source?: { name: string; url: string } }
  /** «La recette»: a step is heard, and what it asks for goes into the pot; `toile`: onto Lucien's canvas */
  | { do: 'recette'; toile?: boolean; ask: Native; table: Ingredient[]; tours: Array<{ line: Say; ok: string[] }> }
  /** the last word is crossed out: hold a finger on it */
  | { do: 'hold'; ask: Native; before: string; word: string; tr: Native }
  /** Romy's true story of the day, as her desk tells it (nouvelle.ts) */
  | { do: 'nouvelle' }
  /** a cutting from her paper: the story, or the page with the learner's own sentence on it */
  | { do: 'papier'; titre: string; date: string; texte?: Say; source?: { name: string; url: string }; voix?: Array<{ who: Who; fr: string }>; mots?: Array<{ fr: string; tr: string | Native }>; /** another heading than her paper's, and what the words are for */ entete?: string; liste?: Native }
  /** getting ready: the day's own exercises, with somebody watching (pratique.ts) */
  | { do: 'prep'; coach: Who; /** the cards and the rule from the time before · today's rule, and everything after it where no `reste` follows · the older rules, mixed */ part?: Part }
  | { do: 'when'; key: string; is: string; then: Step[]; else: Step[] }
  /** the little exercises for whoever has never said a word of French (debut.ts) */
  | { do: 'premier'; jeu: Jeu }
);

/** What stands on a kitchen table (ingredients.tsx draws it), or can be on a portrait (portrait.tsx). */
export type Ingredient = T & { id: string };

/** A word to keep: with its article, and the line it is said in. */
export type Appris = T & {
  /** a line of the day, word for word */
  line: string;
  /** the form it has there, when that is not the word itself */
  form?: string;
  /** what the line means, where it is not a line of the day's script */
  dit?: Native;
};

/** How a sentence of a rule is asked (`pratique.ts`). */
export type FormatRegle = 'judge' | 'choose' | 'tiles' | 'type' | 'fix' | 'write';
/**
 * The rule of an episode, practised on the episode's own sentences instead of the bank's: five, written with `exo`
 * (lecon.ts). The server reads them from the episode (`app/services/jour/saison.py`), so what counts is the same.
 */
export type Lecon = {
  /** the rule's name in the grammar plan; the first of `learn.rules` */
  unit: string;
  /** what the rule is called, where the sentences everybody has do not know it (a chapter at B2): it is then practised here and nowhere else */
  title?: Native;
  /** the rule in a line, with an example from the story; without it, the one everybody has */
  card?: Record<'de' | 'en', { fr: string; tr: string; rule: string; wrong: string; right: string }>;
  items: Exo[];
};
export type Exo = Native & {
  id: string; format: FormatRegle; a: string; w: string; b: string; fr: string;
  traps: string[]; spare: string[]; wrong: string | null; lie: boolean; fill: string[]; accept: string[]; strict: boolean; verb?: string | null;
};

/** How the story is written: the very first words, short sentences, or the way people really talk. */
export type Version = 'A1' | 'A2' | 'B1';

export type Day = {
  n: number;
  /** the file its voices are in, where that is not the day itself (`script/index.ts`) */
  voix?: number;
  /** which text of it this is, where it came from the server (saison.ts) */
  texte?: string;
  /** for whoever is saying their first words: new lines have their meaning under them, cards have a picture, nothing is typed */
  doux?: boolean;
  /** … and all of them, however often their words were met: a day at A2 for somebody at A1 (`enDouceur`) */
  aide?: boolean;
  /** the story rests: what was learned comes back, and nothing new (`enRevue`) */
  revue?: boolean;
  /** what happened in it, for whoever comes back after a while */
  bref?: T;
  /** an evening behind a door: whose, and which one (portes.ts) */
  porte?: PorteId;
  soir?: number;
  day: T;
  title: T;
  /** who waits for you on the home page, where, and what they say */
  cover: { shot: Shot; line: Say };
  /** what is learned today: words out of the day's own lines, and the rule they turn on */
  learn: { rules: string[]; words: Appris[]; /** the first rule on sentences of its own */ lecon?: Lecon };
  steps: Step[];
  /** where the last word is said, if not where the day began */
  end?: Shot;
  /** the last thing said, about tomorrow */
  hook: Say;
};

export type Lang = 'de' | 'en';
