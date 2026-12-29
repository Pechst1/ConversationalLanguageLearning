/**
 * Le jour · «Le tableau du Mistral»: whom one plays against. The people of the café have a place on the slate in each
 * game, and whoever is passed says one thing and leaves something of theirs at Marin's lost property office. Between
 * them stand the neighbours with their best rounds, for whoever has said yes (`voisinage.ts`): real people, who say
 * nothing and leave nothing. Whoever of the café has been passed stays behind; a neighbour may come past again.
 *
 * What they say follows the book (docs/story/figuren.md) and tells nothing of the story; `jeux.test.js` reads it.
 */
import type { ExpressionId } from '@/components/cast/vivant/kit';

import { nameOf } from '../mots';
import type { T, Who } from '../types';
import type { Voisin } from '../voisinage';
import type { JeuId } from './matiere';

export type Rival = {
  who: Who;
  points: number;
  /** what he had written there himself, before Margaux crossed it out */
  pretend?: string;
  dit: T & { face: ExpressionId };
  /** what they leave at the lost property office (objets.tsx) */
  objet: string;
};

const t = (fr: string, de: string, en: string, face: ExpressionId = 'malice'): T & { face: ExpressionId } => ({ fr, de, en, face });

/** From the bottom of the slate to its top. In a first round one passes two or three; the top takes a row that hardly breaks. */
export const TABLEAU: Record<JeuId, Rival[]> = {
  canal: [
    { who: 'marin', points: 250, objet: 'tuba', dit: t('Passe devant. Moi, j’ai mal au cœur.', 'Fahr vor. Mir ist schlecht.', 'Go ahead. I feel sick.', 'fatigue') },
    { who: 'gus', points: 600, pretend: '999 999', objet: 'longuevue', dit: t('Règle numéro sept : le premier, c’est celui qui a le plus beau chapeau.', 'Regel Nummer sieben: Erster ist, wer den schönsten Hut hat.', 'Rule number seven: first place goes to the finest hat.') },
    { who: 'marchand', points: 950, objet: 'chapeau', dit: t('Vous m’avez dépassé. C’est normal, je suis assis.', 'Sie haben mich überholt. Das ist normal, ich sitze.', 'You have passed me. That is normal, I am sitting down.', 'neutre') },
    { who: 'camille', points: 1250, objet: 'metre', dit: t('Joli virage. Douze degrés. Pas treize.', 'Schöne Kurve. Zwölf Grad. Nicht dreizehn.', 'Nice turn. Twelve degrees. Not thirteen.', 'joie') },
    { who: 'romy', points: 1550, objet: 'micro', dit: t('Un canard m’a dépassée. J’ai deux sources.', 'Eine Ente hat mich überholt. Ich habe zwei Quellen.', 'A duck has passed me. I have two sources.', 'surprise') },
    { who: 'margaux', points: 1900, objet: 'bouee', dit: t('J’ai tout vu. Affaire classée.', 'Ich habe alles gesehen. Fall erledigt.', 'I saw everything. Case closed.') },
    { who: 'lila', points: 2400, objet: 'patin', dit: t('Dix-neuf sur vingt. Le vingt, c’est moi.', 'Neunzehn von zwanzig. Die zwanzig bin ich.', 'Nineteen out of twenty. The twenty is me.', 'joie') },
  ],
  coquilles: [
    { who: 'marin', points: 400, objet: 'bouteille', dit: t('Tu vois tout ce que je perds. C’est un signe.', 'Du siehst alles, was ich verliere. Das ist ein Zeichen.', 'You see everything I lose. It’s a sign.', 'emu') },
    { who: 'gus', points: 1000, pretend: '1 000 000', objet: 'couronne', dit: t('Une faute ? Non. Une liberté de style.', 'Ein Fehler? Nein. Dichterische Freiheit.', 'A mistake? No. A matter of style.') },
    { who: 'marchand', points: 1700, objet: 'tampon', dit: t('J’ai relu le journal trois fois. Vous avez encore trouvé quelque chose.', 'Ich habe die Zeitung dreimal gelesen. Sie haben trotzdem noch etwas gefunden.', 'I read the paper three times. You still found something.', 'surprise') },
    { who: 'margaux', points: 2400, objet: 'tirebouchon', dit: t('Tu lis vite. Ça peut servir.', 'Du liest schnell. Das kann nützlich sein.', 'You read fast. That could be useful.', 'neutre') },
    { who: 'lila', points: 3200, objet: 'pinceau', dit: t('Dix-huit sur vingt. Je ne donne jamais dix-huit.', 'Achtzehn von zwanzig. Achtzehn gebe ich nie.', 'Eighteen out of twenty. I never give eighteen.') },
    { who: 'camille', points: 4200, objet: 'regle', dit: t('Vous avez quatre lignes d’avance. J’ai recompté.', 'Sie sind vier Zeilen voraus. Ich habe nachgezählt.', 'You are four lines ahead. I counted again.', 'surprise') },
    { who: 'romy', points: 5500, objet: 'machine', dit: t('Et demain, qui relit le journal ? Toi ?', 'Und wer liest morgen die Zeitung gegen? Du?', 'And who proofreads the paper tomorrow? You?', 'joie') },
  ],
  valises: [
    { who: 'gus', points: 200, pretend: 'beaucoup', objet: 'trompette', dit: t('Cette valise est à moi. Presque. Comme les autres.', 'Dieser Koffer gehört mir. Fast. Wie die anderen.', 'This suitcase is mine. Almost. Like the others.') },
    { who: 'lila', points: 600, objet: 'cactus', dit: t('Tu ouvres plus vite que je dessine. Dix-sept sur vingt.', 'Du öffnest schneller, als ich zeichne. Siebzehn von zwanzig.', 'You open faster than I draw. Seventeen out of twenty.', 'joie') },
    { who: 'marchand', points: 1100, objet: 'reveil', dit: t('Dans la mienne, il y a deux croissants. Vous pouvez vérifier.', 'In meinem sind zwei Croissants. Sie dürfen nachsehen.', 'In mine there are two croissants. You may check.', 'neutre') },
    { who: 'margaux', points: 1800, objet: 'boule', dit: t('Ce qu’il y a dedans ne nous regarde pas. Moi, j’ai regardé.', 'Was drin ist, geht uns nichts an. Ich habe reingeschaut.', 'What’s inside is none of our business. I looked.') },
    { who: 'romy', points: 2600, objet: 'tuque', dit: t('À qui est cette valise ? Et qui l’a fermée ?', 'Wem gehört dieser Koffer? Und wer hat ihn zugemacht?', 'Whose suitcase is this? And who closed it?', 'malice') },
    { who: 'camille', points: 3600, objet: 'boussole', dit: t('Vous rangez les lettres comme moi les rues : dans l’ordre.', 'Sie ordnen Buchstaben wie ich Straßen: der Reihe nach.', 'You sort letters the way I sort streets: in order.', 'joie') },
    { who: 'marin', points: 5000, objet: 'parapluie', dit: t('Tu travailles mieux que moi. Et maintenant, je pleure ?', 'Du arbeitest besser als ich. Und jetzt weine ich?', 'You work better than me. And now do I cry?', 'emu') },
  ],
};
export const UNITE: Record<JeuId, string> = { canal: 'm', coquilles: '', valises: '' };

/** Everybody one has left behind with so many points, the last one passed at the end. */
export const derriere = (jeu: JeuId, points: number): Rival[] => TABLEAU[jeu].filter((r) => points >= r.points);
/** Somebody who has a line on the slate: one of the café, or a neighbour, drawn as the learner's own figure is. */
export type Place = { id: string; who: Who; points: number; pretend?: string; voisin?: Voisin };
export const nomDe = ({ who, voisin }: Place): string => voisin?.name ?? nameOf(who);
/** Everybody but the learner, from the bottom to the top. */
const echelle = (jeu: JeuId, voisins: Voisin[]): Place[] => [
  ...TABLEAU[jeu].map(({ who, points, pretend }) => ({ id: who, who, points, pretend })),
  ...voisins.flatMap((v) => (v.best[jeu] ? [{ id: v.id, who: 'toi' as Who, points: v.best[jeu] as number, voisin: v }] : [])),
].sort((a, b) => a.points - b.points);
/** The next one ahead; null at the top. */
export const devant = (jeu: JeuId, points: number, voisins: Voisin[] = []): Place | null => echelle(jeu, voisins).find((r) => points < r.points) ?? null;
/** One's own place, 1 at the top. */
export const place = (jeu: JeuId, points: number, voisins: Voisin[] = []): number => echelle(jeu, voisins).filter((r) => points < r.points).length + 1;

export type Ligne = Place & { moi: boolean };
/** The slate from the top, with the learner on it. */
export const ardoise = (jeu: JeuId, points: number, voisins: Voisin[] = []): Ligne[] => {
  const all: Ligne[] = echelle(jeu, voisins).map((r) => ({ ...r, moi: false }));
  const at = all.filter((l) => l.points <= points).length;
  all.splice(at, 0, { id: 'moi', who: 'toi', points, moi: true });
  return all.reverse();
};
/** What the points of a round have won that was not there before. */
export const gagnes = (jeu: JeuId, points: number, objets: string[]): Rival[] => derriere(jeu, points).filter((r) => !objets.includes(r.objet));
