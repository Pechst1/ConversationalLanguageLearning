/**
 * Le jour · the doors of the house (docs/story/la-maison.md): behind each one lives somebody with a
 * story of five evenings and a subject. Light on purpose: no script and no pictures, so that whoever
 * only wants to know what is on tonight (carnet.ts, Home) can ask. The server sells them
 * (`app/services/jour/maison.py`).
 */
import type { Native, PorteId, T, Who } from './types';

/** How many evenings a door has. */
export const SOIRS = 5;
/** The days from here on are evenings behind a door: 901 is Gus's first. */
export const DEHORS = 900;

export type Porte = {
  /** its evenings are the days `base + 1` to `base + 5` */
  base: number;
  who: Who;
  title: T;
  /** what it is about, and how it is told */
  sujet: Native;
  niveau: 'B1';
  /** what is behind it: the story, its game, what stays with you */
  pitch: Native;
  jeu: T;
  pour: Native;
  /** what is decided and said there, so that beginning the first story again leaves it alone */
  cles: string[];
};

export const PORTES: Record<PorteId, Porte> = {
  gus: {
    base: 900, who: 'gus', niveau: 'B1',
    title: { fr: 'Les mensonges de Gus', de: 'Die Lügen von Gus', en: 'Gus’s lies' },
    sujet: { de: 'Geschichte', en: 'History' },
    pitch: { de: 'Seine Vorfahren waren überall dabei: beim Sonnenkönig, bei Napoleon, am Eiffelturm. Die Hälfte davon stimmt sogar.', en: 'His ancestors were everywhere: with the Sun King, with Napoleon, at the Eiffel Tower. Half of it is even true.' },
    jeu: { fr: 'Vrai ou Gus ?', de: 'Ein Spiel: wahr oder erfunden', en: 'A game: true or made up' },
    pour: { de: 'Danach kannst du auf Französisch eine Geschichte erzählen.', en: 'Afterwards you can tell a story in French.' },
    cles: ['serment', 'chapeau', 'auguste', 'enfance', 'admire', 'cru', 'gene', 'souvenir'],
  },
  marin: {
    base: 910, who: 'marin', niveau: 'B1',
    title: { fr: 'Qui a volé le far ?', de: 'Wer hat den Far gestohlen?', en: 'Who stole the far?' },
    sujet: { de: 'Essen', en: 'Food' },
    pitch: { de: 'Ein Kuchen verschwindet, acht Stücke, alle haben ein Alibi und Appetit. Und warum hat der Dieb abgewaschen?', en: 'A cake disappears, eight slices, and everybody has an alibi and an appetite. And why did the thief do the washing-up?' },
    jeu: { fr: 'La recette', de: 'Ein Spiel: hören und kochen', en: 'A game: listen and cook' },
    pour: { de: 'Danach hast du ein echtes Rezept und kannst bei Tisch mitreden.', en: 'Afterwards you have a real recipe and can join in at the table.' },
    cles: ['premiere', 'sel', 'pruneaux', 'vaisselle', 'verite_far', 'dimanche', 'cachette', 'plat', 'toast'],
  },
};
export const PORTE_IDS = Object.keys(PORTES) as PorteId[];

/** Whose evening a day is, and which one; null for the story of the house and the days after it. */
export const soirDe = (n: number): { porte: PorteId; soir: number } | null => {
  const porte = PORTE_IDS.find((p) => n > PORTES[p].base && n <= PORTES[p].base + SOIRS);
  return porte ? { porte, soir: n - PORTES[porte].base } : null;
};

/** What has been played of a story. */
export const jouees = (done: Record<number, string>, porte: PorteId): number => Array.from({ length: SOIRS }, (_, i) => done[PORTES[porte].base + i + 1]).filter(Boolean).length;
/** Its next evening, or null when it is told. */
export const suite = (done: Record<number, string>, porte: PorteId): number | null => {
  for (let i = 1; i <= SOIRS; i += 1) if (!done[PORTES[porte].base + i]) return PORTES[porte].base + i;
  return null;
};

/** The house as the server knows it: which doors are open, what the next one costs, what there is to pay with. */
export type Maison = { gold: { balance: number; today: number } | null; price: number; doors: string[]; open: string[] };
export const ouvertes = (m: Maison): PorteId[] => m.open.filter((p): p is PorteId => p in PORTES);
