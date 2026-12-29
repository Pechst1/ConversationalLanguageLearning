/**
 * Le jour · the neighbours: the other learners of the house, for whoever has said yes (`app/services/jour/voisins.py`).
 * They stand on the slate of the games, and at the end of a day somebody may tell one thing about one of them. What is
 * told comes from the server with its translations, so a new line needs no new app.
 */
import { createContext } from 'react';

import type { ExpressionId } from '@/components/cast/vivant/kit';
import type { AvatarConfig } from '@/lib/avatar';

import type { JeuId } from './salle/matiere';
import type { Lang, T, Who } from './types';

export type Voisin = { id: string; name: string; avatar: AvatarConfig | null; best: Partial<Record<JeuId, number>> };
export type Voisins = {
  /** there is such a thing at all */
  on: boolean;
  /** the learner lives here too */
  joined: boolean;
  /** the learner's own name in the house; before that, the one to suggest */
  name: string;
  /** how many others */
  count: number;
  people: Voisin[];
};
/** What somebody tells at the end of a day. */
export type Ragot = {
  kind: string; id: string | null; who: Who; face: ExpressionId; line: T;
  /** what the others would be told: the learner is asked first */
  told: T | null;
  person: Omit<Voisin, 'best'> | null;
  /** the sentence others have missed too */
  sentence: { fr: string; tr: string } | null;
  /** whether there is something to raise one's hat to */
  hat: boolean;
};

/** The house, where there is a server (serveur.ts); null is no answer. */
export type Maisonnee = {
  lire: () => Promise<Voisins | null>;
  /** `pris`: somebody has this name; `refuse`: it is none */
  entrer: (name: string) => Promise<Voisins | 'pris' | 'refuse' | null>;
  partir: () => Promise<Voisins | null>;
  soir: () => Promise<Ragot | null>;
  permettre: (id: string, yes: boolean) => Promise<void>;
  chapeau: (id: string) => Promise<void>;
};

const PERSONNE: Voisin[] = [];
/** Who else is on the slate, for everything that is played in the Salle. */
export const VoisinsContext = createContext<Voisin[]>(PERSONNE);

export const NOM_MAX = 20;
/** Asked once by itself, at the end of a day, and not before the second episode: until then there is enough that is new. */
export const INVITE_APRES = 2;

const de = {
  demande: { fr: 'Je t’écris sur l’ardoise ?', de: 'Soll ich dich an die Tafel schreiben?', en: 'Shall I put you on the slate?' } as T,
  dedans: { fr: 'Ton nom est sur l’ardoise.', de: 'Dein Name steht an der Tafel.', en: 'Your name is on the slate.' } as T,
  titre: 'Spiel mit den anderen im Haus',
  dit: 'Dann stehen an der Tafel im Mistral auch echte Leute, und abends erzählt manchmal jemand eine kleine Neuigkeit.',
  voient: 'Die anderen sehen deinen Namen, deine Figur, deine besten Spiele und gute Neuigkeiten über dich. Deine Sätze und dein Niveau sieht niemand. Aufhören kannst du jederzeit.',
  nom: 'Dein Name für die anderen', oui: 'Mitmachen', non: 'Lieber nicht', prive: 'Datenschutz', attend: 'Einen Moment …',
  pris: 'Den Namen gibt es hier schon. Häng zum Beispiel einen Buchstaben an.', refuse: 'Bitte nur lateinische Buchstaben und Zahlen, höchstens 20.', panne: 'Gerade keine Verbindung. Versuch es gleich noch mal.',
  chezToi: 'Du im Haus', garder: 'Namen speichern', partir: 'Nicht mehr mitmachen', fermer: 'Schließen',
  partirDit: 'Dann sieht dich niemand mehr, und alles, was für die anderen über dich gespeichert ist, wird gelöscht. Deine Punkte behältst du.', partirOui: 'Ja, ich gehe', partirNon: 'Ich bleibe',
  suite: 'Weiter', chapeau: (name: string) => `Chapeau, ${name}!`, chapeauFait: (name: string) => `${name} erfährt es.`,
  autres: 'Dann steht bald bei den anderen:', entreNous: 'Bleibt unter uns', raconte: 'Erzähl’s ruhig',
  ici: 'wohnt bei dir im Haus', comme: (name: string) => `Du stehst hier als ${name}.`, changer: 'Ändern oder gehen', seul: 'Von den anderen hat hier noch niemand gespielt.',
  inviter: 'Mit anderen spielen', combien: (n: number): string => (n === 0 ? 'Echte Leute, die auch Französisch lernen.' : n === 1 ? 'Eine Person aus dem Haus steht schon da.' : `${n} Leute aus dem Haus stehen schon da.`),
};
type Mots = typeof de;
const en: Mots = {
  demande: de.demande, dedans: de.dedans,
  titre: 'Play with the others',
  dit: 'Then real people stand on the slate at the Mistral as well, and some evenings somebody tells you a small piece of news.',
  voient: 'The others see your name, your character, your best games and good news about you. Nobody sees your sentences or your level. You can stop at any time.',
  nom: 'Your name for the others', oui: 'Join in', non: 'Rather not', prive: 'Privacy', attend: 'One moment …',
  pris: 'Somebody here has that name. Add a letter, for example.', refuse: 'Latin letters and numbers only, 20 at most.', panne: 'No connection right now. Try again in a moment.',
  chezToi: 'You in the house', garder: 'Save the name', partir: 'Stop taking part', fermer: 'Close',
  partirDit: 'Then nobody sees you any more, and everything kept about you for the others is deleted. You keep your points.', partirOui: 'Yes, I’m leaving', partirNon: 'I’ll stay',
  suite: 'Go on', chapeau: (name) => `Chapeau, ${name}!`, chapeauFait: (name) => `${name} will hear about it.`,
  autres: 'The others will soon read:', entreNous: 'Keep it between us', raconte: 'Go ahead, tell them',
  ici: 'lives in your house', comme: (name) => `You are here as ${name}.`, changer: 'Change or leave', seul: 'None of the others has played this one yet.',
  inviter: 'Play with others', combien: (n) => (n === 0 ? 'Real people who are learning French too.' : n === 1 ? 'One person from the house is up there already.' : `${n} people from the house are up there already.`),
};
export const motsVoisins = (lang: Lang): Mots => (lang === 'de' ? de : en);
