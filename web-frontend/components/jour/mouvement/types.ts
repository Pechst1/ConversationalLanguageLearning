/**
 * Le mouvement · what an episode writes down for a scene in which something moves and French decides how.
 * Three kinds, each one step of a day: a ride (`trajet`), a way (`chemin`), a picture to be arranged (`marche`).
 */
import type { Native, Say, T, Who } from '../types';

/** Every scene is written four times: the same story, another thing to do. A1 has the meanings and fewer steps, B1 and B2 the learner's own sentences. */
export type Palier = 'A1' | 'A2' | 'B1' | 'B2';

/** One word on the table: what is laid, and what it stands for. */
export type Mot = T & { id: string };

// ---- the ride ----------------------------------------------------------------------------------

/** A piece of the street, as wide as the window (rue.tsx draws it). */
export type BlocId = 'chatdog' | 'boulangerie' | 'linge' | 'fleuriste' | 'feu' | 'ecole' | 'pont' | 'piscine' | 'ecole2' | 'travaux';
/** Something that can be seen, and touched, out of the window. */
export type VuId = 'chat-balcon' | 'chien-porte' | 'dame-fleurs' | 'chien-balcon' | 'velo-mur' | 'dame-velo' | 'monsieur-parapluie';
export type TourTrajet =
  /** something is named; it is touched when it comes past */
  | { quoi: 'trouver'; rue: BlocId[]; line: Say; ok: VuId; re: Say; rate: Partial<Record<VuId, Say>> }
  /** the bus stands; somebody asks what there is to see, and pictures what the learner says */
  | { quoi: 'dire'; bloc: BlocId; line: Say; debut: string; /** what always stands before a piece («avec») */ liens?: string[]; cases: Mot[][]; ok: string[]; re: Say; rate: { chien: Say; objet: Say; couleur: Say; qui: Say } }
  /** the same in the learner's own words: what is missing is asked for, what is wrong is pictured all the same */
  | { quoi: 'raconter'; bloc: BlocId; line: Say; but: Native; ok: Vu; modele: T; extra: string[]; re: Say; rate: Record<'qui' | 'quoi' | 'teinte' | 'temps', Say>; manque: Partial<Record<'qui' | 'quoi' | 'teinte' | 'temps', Say>>; pardon: Say }
  /** the button is pressed where one has to get off */
  | { quoi: 'arret'; rue: BlocId[]; line: Say; ok: BlocId; re: Say; rate: Partial<Record<BlocId, Say>> };
export type Trajet = { qui: Who; ligne: string; /** the first words of French: slower, and every line has its meaning */ doux?: boolean; /** what makes the bus go slowly, said by the learner */ lent: T; tours: TourTrajet[] };
/** What there is to see at the red light, or what somebody has said about it. */
export type Vu = { qui?: string; quoi?: string; teinte?: string; /** whether it rains; only asked for where `ok` has it */ temps?: 'sec' | 'pluie' };

// ---- the way -----------------------------------------------------------------------------------

export type Sens = 'N' | 'E' | 'S' | 'O';
/** Something one can say «jusqu’à» about. */
export type LieuId = 'fontaine' | 'boulangerie' | 'boulangerie2' | 'pharmacie' | 'fleuriste' | 'kiosque' | 'pont' | 'pont2' | 'mistral';
/** What gets caught on the way, on top of what is being carried. */
export type Butin = 'canard' | 'baguette' | 'fleurs' | 'chat' | 'journal';
export type Plan = {
  /** the crossings: column and row */
  noeuds: Array<[number, number]>;
  /** streets between two crossings, by their names («1,0-1,1»), and what stands halfway */
  rues: Array<{ de: string; a: string; lieu?: LieuId }>;
};
export type Ordre = { va: 'droit' | 'gauche' | 'droite' | 'demi'; /** as far as, or past, this; `ici`: where they stand; `coin`: the next corner where that can be done, or the `n`th */ repere?: LieuGroupe | 'ici' | 'coin'; n?: number; /** the last corner before the thing, not the first after it */ avant?: boolean; /** «le café est à droite»: if it is not straight ahead, it is round this corner */ vers?: 'gauche' | 'droite' };
/** Two bakeries are one word. */
export type LieuGroupe = 'fontaine' | 'boulangerie' | 'pharmacie' | 'fleuriste' | 'kiosque' | 'pont' | 'mistral';
export type Chemin = {
  /** who carries, and whose voice gives the directions */
  porteur: Who; guide: Who;
  doux?: boolean;
  /** the learner gives the directions in their own words, as many at once as they like */
  libre?: { but: Native; pardon: Say; /** what is said when it was right so far */ encore: Say; /** the whole way is asked for at once */ entier?: boolean };
  plan: Plan;
  depart: { ou: string; sens: Sens };
  /** heard; the learner touches where it leads */
  suivre: Array<{ line: Say; ordres: Ordre[]; ok: LieuId; parmi: LieuId[]; re: Say; rate: Say }>;
  /** … then nobody helps any more, and the learner says where to go */
  passage: Say[];
  but: LieuId; reperes: LieuGroupe[];
  /** what is said when the order leads somewhere else */
  perdu: { introuvable: Say; mur: Say; loin: Say[] };
  butin: Partial<Record<string, Butin>>;
  arrive: Say;
  /** the end, in front of the door */
  fin: Say[];
};

// ---- the picture -------------------------------------------------------------------------------

/** `pres`: beside whoever the picture is about; `pres-…`: beside somebody else who has their place already */
export type PlaceId = 'comptoir' | 'milieu' | 'fenetre' | 'table' | 'pres' | `pres-${Who}`;
export type Verbe = 'met' | 'assoit';
export type Mise = { verbe: Verbe; place: PlaceId };
export type TourMarche = {
  who: Who;
  /** what they want, never where that is */
  voeu: Say;
  places: PlaceId[];
  ok: Array<[Verbe, PlaceId]>;
  re: Say;
  /** what they say from a wrong place: for exactly that, for a place, for sitting down, else */
  rate: Partial<Record<PlaceId | 'assis' | `${Verbe}-${PlaceId}`, Say>> & { autre: Say };
};
export type Marche = {
  /** whom «à côté de» is about */
  pres: Who;
  doux?: boolean;
  /** the directions in the learner's own words */
  libre?: { but: Native; pardon: Say };
  /** who is there already, and who comes in when it is their turn */
  debut: Say[];
  tours: TourMarche[];
  /** walks through the picture as it is taken */
  passant: { who: Who; line: Say };
  fin: Say[];
};
