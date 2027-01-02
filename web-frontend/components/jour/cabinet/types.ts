/**
 * Le cabinet · what a journey of the themes is made of (docs/story/kabinett.md). A chapter asks one question and is
 * written once for every level: the story, the people, the pictures and the finding are shared; lines, words, grammar,
 * tasks and what there is to discover are each level's own. It is played by the same director as an episode
 * (regie.ts): a `Fassung` is a `Day`, and its big scenes are steps of the kind `theme`.
 */
import type { ExpressionId } from '@/components/cast/vivant/kit';

import type { Mot } from '../mouvement/types';
import type { Day, Native, Say, T, Who } from '../types';

/** A1 and C1 have their place here and nothing written yet. */
export const NIVEAUX = ['A1', 'A2', 'B1', 'B2', 'C1'] as const;
export type Niveau = (typeof NIVEAUX)[number];

// ---- what every scene can do ---------------------------------------------------------------------

/** One thing a sentence of the learner's can mean, found by its words where nobody else reads it. */
export type Sens = { id: string; kw: RegExp; ok?: boolean; re: Say[] };
export type Choix = (T | Native) & { ok?: boolean; re?: Say };
/** `avec` is what the picture does meanwhile; each scene has its own. */
export type Commun<A> = { avec?: A } & (
  | { t: 'dit'; line: Say }
  /** nobody says anything; a tap goes on */
  | { t: 'silence'; ms?: number; /** what stands there, small */ mot?: T }
  | { t: 'choix'; line?: Say; ask: Native; options: Choix[] }
  /** one's own sentence, read by its words; the long talks, where somebody really answers, are ordinary steps of the day (`free`) */
  | { t: 'ecris'; line?: Say; goal: Native; help: T; extra: string[]; hears: Sens[]; other: Say[] }
);

/** A sentence out of pieces. What is answered is found by the whole sentence, or by one of its pieces. */
export type Phrase = { line?: Say; ask: Native; debut?: string; liens?: string[]; fin?: string; rangs: Mot[][]; ok: string[]; re: Record<string, Say[]> };
/** The same, for trying out: nothing is wrong, and every last piece is said once, `tours` of them. */
export type Essais = Omit<Phrase, 'ok'> & { ok: null; tours: number };
/** One of several things is touched. */
export type Touche<I extends string = string> = { line: Say; ask?: Native; ok: I; parmi: I[]; re: Say; rate: Partial<Record<I, Say>> };

// ---- a real picture, or a real page ----------------------------------------------------------------

/** Where the camera looks: the middle in hundredths of the picture, and how close. 1 fills the stage, 0 shows all of it. */
export type Vue = [x: number, y: number, zoom: number];
/** A place in the picture, in hundredths of it. */
export type Endroit = { at: [x: number, y: number, w: number, h: number]; nom: Native; /** what is printed there, as it is written today */ lit?: string };
export type AvecTableau = { vue?: Vue; /** marked */ montre?: string; /** dimmed, for what is not a game */ noir?: boolean };
export type ImageId = 'vue' | 'place' | 'duo' | 'garde' | 'thevenin' | 'titre' | 'page9' | 'page13' | 'page14' | 'certificat' | 'pitra' | 'fete' | 'juillet' | 'motrien' | 'juin' | 'octobre' | 'hirondelles' | 'chasse' | 'versailles' | 'assemblee' | 'louis' | 'douze' | 'jeu' | 'tour' | 'princes' | 'deficit' | 'ouverture' | 'serment' | 'gouges' | 'abriss' | 'bal' | 'gavroche' | 'colonne' | 'toile' | 'souvenirs' | 'cle' | 'medaille' | 'assiette' | 'faiences' | 'truquage' | 'potdechambre' | 'troisordres';
export type Tableau = {
  genre: 'tableau'; image: ImageId; depart: Vue;
  endroits: Record<string, Endroit>;
  temps: Array<Commun<AvecTableau> | {
    /** something is said about the picture; it is found in it with a finger */
    t: 'cherche'; avec?: AvecTableau; line: Say; /** what to do, in one's own language, where the line alone does not say */ ask?: Native; /** read, not heard */ ecrit?: boolean; ok: string; /** right as well, with its own answer in `rate` */ aussi?: string[]; parmi: string[]; re: Say; rate: Record<string, Say>;
  }>;
};

// ---- the town from above ---------------------------------------------------------------------------

export type LieuId = 'invalides' | 'champ' | 'versailles' | 'district' | 'hotel' | 'epicier' | 'arsenal' | 'bastille';
export type Jeton = 'humbert' | 'fusils' | 'poudre' | 'balles' | 'foule' | 'soldats' | 'canons';
/** Somebody or something goes somewhere, or is there at once (`pose`), or gone (`vers: null`). `fantome`: only imagined. */
export type Mvt = { jeton: Jeton; vers: LieuId | null; pose?: boolean; fantome?: boolean };
export type AvecPlan = { mvt?: Mvt[]; jour?: 12 | 13 | 14; nuit?: boolean; /** a place is marked */ montre?: LieuId };
export type Plan = {
  genre: 'plan'; depart: AvecPlan;
  /** the places with their names on */
  lieux: LieuId[];
  temps: Array<Commun<AvecPlan>
    /** a place is named or described, and touched; whoever is sent goes there, wherever that is */
    | { t: 'va'; avec?: AvecPlan; line: Say; ok: LieuId; parmi: LieuId[]; jeton?: Jeton; re: Say; rate: Partial<Record<LieuId, Say>> }
    /** a sentence out of pieces, and the town does what it says. With `tours` nothing is wrong: it is for trying out, each place once */
    | { t: 'phrase'; avec?: AvecPlan; line?: Say; ask: Native; debut?: string; liens?: string[]; fin?: string; rangs: Mot[][]; ok: string[] | null; tours?: number; /** by the whole sentence, or by its last piece */ re: Record<string, Say[]>; mvt?: Record<string, Mvt[]> }
    /** two nights back, by hand */
    | { t: 'remonte'; avec?: AvecPlan; line: Say; ask: Native; vers: 12 | 13 }
  >;
};

// ---- the shop --------------------------------------------------------------------------------------

export type ArticleId = 'chandelle' | 'savon' | 'oeuf' | 'brioche' | 'fromage' | 'marteau' | 'casserole' | 'pois' | 'raisins' | 'clous';
/** What one can say about a thing on a shelf. */
export type Propriete = 'petit' | 'grand' | 'dur' | 'mou' | 'metal' | 'mange' | 'fusil';
export type Argument = 'danger' | 'argent' | 'protege' | 'promesse' | 'besoin' | 'urgence' | 'humain';
export type Boutique = {
  genre: 'boutique'; qui: Who; /** the shutter, at the beginning: 0 open, 1 shut */ volet?: number;
  temps: Array<Commun<AvecBoutique>
    /** he brings a thing, the learner says what is wrong with it, and the next one is better in exactly that way. `dit`: what one can say
     * of a thing (the pieces of `rangs` joined with `,`), what it asks for, if it is true of this one, and what he says to it */
    | { t: 'refuse'; avec?: AvecBoutique; ask: Native; rangs: Mot[][]; articles: Array<{ id: ArticleId; a: Propriete[]; line: Say; modele: string; dit: Record<string, { veut?: Propriete; re: Say }> }> }
    /** he brings whatever fits the description, to the letter */
    | { t: 'decris'; avec?: AvecBoutique; line: Say; goal: Native; help: T; extra: string[]; ok: ArticleId; articles: Record<string, { a: Propriete[]; re: Say[] }>; /** the word itself was known */ nomme: { kw: RegExp; re: Say[] }; /** … and said before anything was described */ dabord: Say; rien: Say; flou: Say }
    /** reasons, each a different one, until the shutter is up */
    | { t: 'persuade'; avec?: AvecBoutique; tours: Array<{ line: Say; goal: Native; help: T }>; extra: string[]; raisons: Array<{ id: Argument; kw: RegExp; re: Say }>; deja: Say; faible: Say }
  >;
};
export type AvecBoutique = { article?: ArticleId | null; volet?: number; };

// ---- evidence ---------------------------------------------------------------------------------------

export type Cachet = 'etabli' | 'temoin' | 'contredit' | 'rien';
/** Claims, the papers they can be checked against, and four stamps. */
export type Tampons = {
  genre: 'tampons'; line: Say; ask: Native; cachets: Cachet[];
  pieces: Array<{ id: string; /** none: there are only his words */ image?: ImageId; vue: Vue; nom: T; /** what it says, as it is written today */ lit: T; /** not word for word */ /** the year, where there is no picture of it to say so */ an?: string; resume?: boolean }>;
  cas: Array<{ dit: Say; pieces: string[]; ok: Cachet; re: Say; /** why, short */ why: Native; rate?: Partial<Record<Cachet, Say>> }>;
};

// ---- the label under the glass ----------------------------------------------------------------------

export type Cartel = {
  genre: 'cartel'; /** what lies under the glass, and what is on the back of it */ objet?: 'clous' | 'page' | 'bourse' | 'cloche' | 'pierre' | 'assiette' | /** all five of them */ 'collection'; dos?: T; /** where the learner's sentence is kept (`free.keep`), and the ones from the other levels; at the beginning there is none */ phrase?: string; /** what hangs there when none of the learner’s sentences fitted */ repli?: T; avant: Array<{ niveau: Niveau; cle: string; /** the thing it was written for, where the level says nothing */ nom?: string; objet?: NonNullable<Cartel['objet']> }>;
  /** what Gus had written */
  vieux: T; titre: T; temps: Array<{ line: Say; /** the box is turned over by hand before it */ retourne?: Native }>;
};

// ---- the king's book --------------------------------------------------------------------------------

/** One line of it: the day, and what stands there. `mien`: the learner's own. */
export type Ligne = T & { date: string; mien?: boolean };
export type AvecRegistre = { /** a picture of the day that is being told; `null` takes it away */ image?: ImageId | null; vue?: Vue; lignes?: Ligne[]; /** a new page */ neuf?: boolean };
export type Registre = {
  genre: 'registre'; depart?: AvecRegistre; /** every line has its meaning under it */ traduit?: boolean;
  temps: Array<Commun<AvecRegistre>
    /** a day is told, and the learner guesses what he wrote that evening. What is right stays in the book */
    | { t: 'note'; avec?: AvecRegistre; date: string; lines: Say[]; ask: Native; options: Array<T & { ok?: boolean; re: Say }> }
    /** the learner's own day, the way he would have put it */
    | { t: 'mien'; avec?: AvecRegistre; date: string; line: Say; goal: Native; help: T; extra: string[]; hears: Sens[]; other: Say[] }
  >;
};

// ---- the road from Paris to Versailles ---------------------------------------------------------------

export type Etape = 'paris' | 'sevres' | 'assemblee' | 'chateau';
export type Courrier = 'cavalier' | 'electeurs' | 'deputes' | 'duc' | 'ordre';
/** `paris` is what is going on there; `versailles` what they know of it there. The two are never the same. */
export type AvecRoute = { heure?: string; nuit?: boolean; paris?: T | null; versailles?: T | null; va?: Array<{ qui: Courrier; de?: Etape; vers: Etape | null }> };
export type Route = {
  genre: 'route'; depart: AvecRoute;
  temps: Array<Commun<AvecRoute>
    /** somebody arrives and passes on what he was told: a sentence out of pieces */
    | { t: 'rapporte'; avec?: AvecRoute; line?: Say; ask: Native; debut?: string; liens?: string[]; fin?: string; rangs: Mot[][]; ok: string[]; /** by the whole sentence, or by one of its pieces */ re: Record<string, Say[]>; puis?: AvecRoute }
  >;
};

// ---- a word on trial -----------------------------------------------------------------------------------

/** A paper that can be opened and read. */
export type Papier = Tampons['pieces'][number];
/** −2: everything speaks for the left pan. */
export type AvecProces = { poids?: -2 | -1 | 0 | 1 | 2 };
export type Proces = {
  genre: 'proces'; plateaux: [T, T]; pieces: Papier[]; depart?: AvecProces;
  temps: Array<Commun<AvecProces>
    /** somebody claims something; a paper answers it, and then a sentence that grants something and objects all the same */
    | { t: 'plaide'; avec?: AvecProces; line: Say; ask: Native; parmi: string[]; ok: string; re: Say; rate: Record<string, Say>; puis: { line?: Say; ask: Native; debut?: string; liens?: string[]; fin?: string; rangs: Mot[][]; ok: string[]; re: Record<string, Say[]> }; poids: -2 | -1 | 0 | 1 | 2 }
  >;
};

// ---- a purse -------------------------------------------------------------------------------------------

export type ObjetId = ArticleId | 'pain' | 'lait' | 'vin' | 'bois' | 'sel' | 'chaussures' | 'viande' | 'chambre' | 'maquette' | 'medaille' | 'encrier' | 'domino' | 'eventail' | 'cle' | 'pierre' | 'papier';
export type Denree = { objet: ObjetId; nom: T; prix: number };
export type AvecBourse = { /** what is in the purse */ argent?: number; /** whose it is, or for how long it has to do */ titre?: T; /** a price goes up or down */ prix?: Record<string, number>; /** what is there to be had now */ etal?: string[]; /** already on the table */ pris?: string[] };
/** Money that has to do: things with their prices, and a purse that is counted coin by coin. */
export type Bourse = {
  genre: 'bourse'; /** a room with a table, or a stall in the street */ lieu?: 'table' | 'etal'; monnaie: T; denrees: Record<string, Denree>; depart: AvecBourse;
  temps: Array<Commun<AvecBourse>
    /** somebody says what is needed; it is laid on the table and paid. `rate`: what is there and should not be, `manque`: what is not */
    | { t: 'achete'; avec?: AvecBourse; line: Say; ask?: Native; ok: string[]; re: Say; rate: Record<string, Say>; manque: Record<string, Say>; cher: Say; /** the money is gone afterwards, and so are the things */ paye?: boolean }
    /** whatever one likes, as long as the money lasts: somebody has something to say to it */
    | { t: 'choisis'; avec?: AvecBourse; line: Say; ask: Native; avis: Record<string, Say>; cher: Say }
  >;
};

// ---- the till of the state ------------------------------------------------------------------------------

export type Poste = { nom: T; n: number };
export type AvecCaisse = { cote?: 'entre' | 'sort'; /** these have their names on, from now on */ nomme?: string[]; entre?: Record<string, number>; sort?: Record<string, number>; montre?: string | null };
/** What comes in, what goes out, and what is missing. The bars are true to size; their names have to be found. */
export type Caisse = {
  genre: 'caisse'; unite: T; an: T; entre: Record<string, Poste>; sort: Record<string, Poste>; depart: AvecCaisse;
  temps: Array<Commun<AvecCaisse>
    | ({ t: 'cherche'; avec?: AvecCaisse } & Touche)
    /** what would happen if …: `effet` by the last piece */
    | ({ t: 'phrase'; avec?: AvecCaisse; effet?: Record<string, AvecCaisse> } & (Phrase | Essais))
  >;
};

// ---- a vote ----------------------------------------------------------------------------------------------

export type Ordre = 'clerge' | 'noblesse' | 'tiers';
export type AvecVote = { /** not written there until the first group has been found */ masque?: 'noms' | 'nombres' | null; /** how it is counted; `null`: nobody counts yet */ mode?: 'ordre' | 'tete' | null; /** what it is about */ question?: T | null; /** how many say yes */ pour?: Partial<Record<Ordre, number>>; /** so many of them have gone over and sit with the Third */ passe?: Partial<Record<'clerge' | 'noblesse', number>> };
/** The same people, counted in two ways. */
export type Vote = {
  genre: 'vote'; sieges: Record<Ordre, number>; /** one dot is so many */ par: number; depart: AvecVote;
  temps: Array<Commun<AvecVote>
    | ({ t: 'touche'; avec?: AvecVote } & Touche<Ordre>)
    | ({ t: 'phrase'; avec?: AvecVote; effet?: Record<string, AvecVote> } & (Phrase | Essais))
  >;
};

// ---- a line of years ---------------------------------------------------------------------------------------

export type AvecFrise = { pose?: Record<string, string>; montre?: string | null };
/** What became of a place. The years hang there; the pictures have to be hung under them. */
export type Frise = {
  genre: 'frise'; ans: Array<{ id: string; an: string }>; cartes: Record<string, { image: ImageId; vue: Vue; nom: T }>; depart?: AvecFrise;
  temps: Array<Commun<AvecFrise>
    /** the picture is found that fits a sentence, and hangs itself under its year */
    | ({ t: 'carte'; avec?: AvecFrise; an: string } & Touche)
    /** the year is found that fits a sentence about a picture */
    | ({ t: 'an'; avec?: AvecFrise; carte: string } & Touche)
  >;
};

export type Piece = Bourse | Caisse | Vote | Frise | Tableau | Plan | Boutique | Tampons | Cartel | Registre | Route | Proces;

// ---- a journey --------------------------------------------------------------------------------------

/** Something only this level finds, and keeps. */
export type Trouvaille = { id: string; titre: T; dit: Native; image?: ImageId; vue?: Vue };
export type Fassung = {
  day: Day; minutes: number;
  /** what one will be able to do */
  but: Native;
  /** what there is in it that the level below does not have */
  neuf: Native;
  /** can now: three short sentences, and the words in which one just did it */
  sais: Array<Native & { fr: string }>;
  trouvailles: Trouvaille[];
};
export type Chapitre = { id: string; /** its place in the journey */ n: number; titre: T; question: T; /** what whoever invites says about it */ dit: Native; image: { id: ImageId; vue: Vue }; niveaux: Partial<Record<Niveau, Fassung>>; /** for whoever wants to know more */ sources: Array<{ titre: string; dit: Native; url: string }> };
export type Voyage = { id: string; titre: T; qui: Who; face?: ExpressionId; chapitres: Chapitre[] };
