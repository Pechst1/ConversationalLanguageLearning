/**
 * Le jour · the way in, before the first episode: who lives in the house, and how much French somebody has.
 *
 * Whoever opens the app for the first time knows nothing about it. At A2 and B1 the first episode begins in the
 * middle of a scare («Il vend !»), so the people in it are met here first, in the learner's own language, each with
 * a line they have already recorded for the first words (`day1a.ts`).
 *
 * The questions find out where to begin. They are tapped, nobody grades them but this file, and «I don't know» is
 * always an answer. Three groups of four, each what the level before it should be able to do: three right carry one
 * up. What comes out is where somebody starts, not a certificate (`app/services/jour/entree.py`).
 */
import type { Native, Say, Shot, Version, Who } from '../types';
import { G, L, N, X, n } from './dire';

export type Visage = { who: Who; shot: Shot; line: Say; titre: Native; dit: Native };

/** The four the learner sees every day. What is said about them stands in `figures.json`; nothing here is a secret. */
export const VISAGES: Visage[] = [
  {
    who: 'margaux', shot: { set: 'mistral', cast: [{ who: 'margaux', x: 480, behind: true }] },
    line: X('Bonjour. Un café ? Un thé ? Une eau ?', 'Guten Tag. Einen Kaffee? Einen Tee? Ein Wasser?', 'Hello. A coffee? A tea? A water?', 'neutre'),
    titre: n('Das ist Margaux.', 'This is Margaux.'),
    dit: n('Ihr Café heißt Le Mistral. Es ist unten im Haus. Margaux redet wenig und weiß viel.', 'Her café is called Le Mistral. It’s on the ground floor. Margaux says little and knows a lot.'),
  },
  {
    who: 'gus', shot: { set: 'mistral', cast: [{ who: 'gus', x: 300 }] },
    line: G('Bonjour ! Moi, c’est Gus.', 'Hallo! Ich bin Gus.', 'Hello! I’m Gus.', 'joie', 'salut'),
    titre: n('Das ist Gus.', 'This is Gus.'),
    dit: n('Gus wohnt im Haus. Er hat für alles einen großen Plan. Und immer Hunger.', 'Gus lives in the house. He has a big plan for everything. And he’s always hungry.'),
  },
  {
    who: 'marin', shot: { set: 'mistral', cast: [{ who: 'marin', x: 300 }] },
    line: N('Et moi, c’est Marin.', 'Und ich bin Marin.', 'And I’m Marin.', 'joie', 'salut'),
    titre: n('Das ist Marin.', 'This is Marin.'),
    dit: n('Marin wohnt unter dem Dach und arbeitet im Fundbüro. Er nimmt auch die kleinsten Dinge ernst.', 'Marin lives under the roof and works at the lost property office. He takes even the smallest things seriously.'),
  },
  {
    who: 'lila', shot: { set: 'odile', cast: [{ who: 'lila', x: 330 }] },
    line: L('Bonjour ! Moi, c’est Lila.', 'Hallo! Ich bin Lila.', 'Hello! I’m Lila.', 'joie', 'salut'),
    titre: n('Das ist Lila.', 'This is Lila.'),
    dit: n('Lila zeichnet und will immer alles sofort wissen. Hier steht sie in der Küche von Odile, ihrer Großmutter.', 'Lila draws, and she always wants to know everything at once. Here she’s in the kitchen of Odile, her grandmother.'),
  },
];

/** The first line to touch, while Lila holds the notebook. */
export const ESSAI: Say = L('C’est le carnet d’Odile.', 'Das ist Odiles Heft.', 'It’s Odile’s notebook.', 'surprise', 'montre');

/** What each way of telling the story sounds like: how Gus brings the news, word for word as in the three first episodes. */
export const TONS: Record<Version, Say> = {
  A1: G('La maison est à vendre !', 'Das Haus soll verkauft werden!', 'The house is for sale!', 'panique', 'oups'),
  A2: G('Il vend ! Il vend tout l’immeuble !', 'Er verkauft! Er verkauft das ganze Haus!', 'He’s selling! He’s selling the whole building!', 'panique', 'oups'),
  B1: G('Il vend l’immeuble ! Tout l’immeuble ! Avec nous dedans !', 'Er verkauft das Haus! Das ganze Haus! Mit uns drin!', 'He’s selling the building! The whole building! With us in it!', 'panique', 'oups'),
};

export type Niveau = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export const NIVEAUX: Niveau[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

/** `sens`: what does it mean? `trou`: which word is missing (`…`)? `suite`: which answer fits? */
export type Question = { id: string; but: 'sens' | 'trou' | 'suite'; fr: string; ok: string | Native; not: [string, string] | [Native, Native] };

/** What somebody can do who starts at A2, at B1, at B2. */
export const PALIERS: Question[][] = [
  [
    { id: 'a1', but: 'sens', fr: 'Je voudrais deux cafés, s’il vous plaît.', ok: n('Ich hätte gern zwei Kaffee, bitte.', 'I’d like two coffees, please.'), not: [n('Ich habe zwei Kaffee getrunken, danke.', 'I’ve had two coffees, thank you.'), n('Möchten Sie zwei Kaffee?', 'Would you like two coffees?')] },
    { id: 'a2', but: 'trou', fr: 'Nous … à Paris.', ok: 'habitons', not: ['habite', 'habitez'] },
    { id: 'a3', but: 'suite', fr: 'Tu viens à quelle heure ?', ok: 'À huit heures.', not: ['Huit euros.', 'Avec Lila.'] },
    { id: 'a4', but: 'sens', fr: 'Elle n’est pas là aujourd’hui.', ok: n('Sie ist heute nicht da.', 'She isn’t here today.'), not: [n('Sie war gestern nicht da.', 'She wasn’t here yesterday.'), n('Sie ist heute schon da.', 'She’s already here today.')] },
  ],
  [
    { id: 'b1', but: 'trou', fr: 'Hier, elle … partie à six heures.', ok: 'est', not: ['a', 'va'] },
    { id: 'b2', but: 'sens', fr: 'Je ne l’ai jamais vu.', ok: n('Ich habe ihn noch nie gesehen.', 'I’ve never seen him.'), not: [n('Ich sehe ihn nicht mehr.', 'I don’t see him any more.'), n('Ich habe niemanden gesehen.', 'I haven’t seen anybody.')] },
    { id: 'b3', but: 'trou', fr: 'Marin ? Je … ai parlé ce matin.', ok: 'lui', not: ['le', 'leur'] },
    { id: 'b4', but: 'trou', fr: 'Avant, on … ici tous les dimanches.', ok: 'mangeait', not: ['a mangé', 'mangera'] },
  ],
  [
    { id: 'c1', but: 'trou', fr: 'Il faut que tu … la vérité.', ok: 'dises', not: ['dis', 'diras'] },
    { id: 'c2', but: 'sens', fr: 'Elle aurait pu me le dire.', ok: n('Sie hätte es mir sagen können.', 'She could have told me.'), not: [n('Sie wird es mir sagen können.', 'She’ll be able to tell me.'), n('Sie konnte es mir nicht sagen.', 'She couldn’t tell me.')] },
    { id: 'c3', but: 'trou', fr: 'C’est la voisine … je t’ai parlé.', ok: 'dont', not: ['que', 'qui'] },
    { id: 'c4', but: 'trou', fr: 'Si j’avais su, je … resté.', ok: 'serais', not: ['suis', 'serai'] },
  ],
];
/** So many of a group have to be right; one more wrong than that leaves room for, and it is over. */
export const REUSSI = 3;

/** The answers so far, by the question's id: right or not. */
export type Faits = Record<string, boolean>;
/** Whether a group is passed, failed, or still open. */
const palier = (i: number, faits: Faits): boolean | null => {
  const given = PALIERS[i].map((q) => faits[q.id]);
  if (given.filter((x) => x === true).length >= REUSSI) return true;
  return given.filter((x) => x === false).length > PALIERS[i].length - REUSSI ? false : null;
};

/**
 * The next question, or where to begin. It starts with what somebody has said about themselves: from there up while
 * it goes well, and down when it does not. Nobody is asked more than two groups they have to fail.
 */
export function suivante(dit: Niveau, faits: Faits): Question | Niveau {
  let i = Math.min(PALIERS.length, Math.max(1, NIVEAUX.indexOf(dit))) - 1;
  for (;;) {
    const passed = palier(i, faits);
    if (passed === null) return PALIERS[i].find((q) => faits[q.id] === undefined) as Question;
    if (passed) {
      if (i === PALIERS.length - 1) return dit === 'C1' ? 'C1' : 'B2';
      if (palier(i + 1, faits) === false) return NIVEAUX[i + 1];
      i += 1;
    } else {
      if (i === 0) return 'A1';
      if (palier(i - 1, faits)) return NIVEAUX[i];
      i -= 1;
    }
  }
}

/** The level for a way of telling the story, where the learner takes another one than was suggested. */
export const niveauDe = (version: Version, trouve: Niveau): Niveau => (version === 'B1' && NIVEAUX.indexOf(trouve) >= 2 ? trouve : version);

/** What somebody says about an episode, and what follows from it. */
export type Avis = 'easy' | 'right' | 'hard';
/** After these episodes they are asked. */
export const AVIS_APRES = [1, 3];
/** One step up or down: how the story is told from now on, and the level of the exercises. */
export function ajuster(avis: Avis, version: Version, niveau: Niveau): { version: Version; niveau: Niveau } {
  if (avis === 'right') return { version, niveau };
  const at = NIVEAUX.indexOf(niveau) + (avis === 'easy' ? 1 : -1);
  const next = NIVEAUX[Math.min(NIVEAUX.indexOf('B2'), Math.max(0, at))];
  // C1 stays what it is: there is nothing above it
  const level = avis === 'easy' && NIVEAUX.indexOf(niveau) >= NIVEAUX.indexOf('B2') ? niveau : next;
  const told: Version[] = ['A1', 'A2', 'B1'];
  return { niveau: level, version: told[Math.min(2, Math.max(0, told.indexOf(version) + (avis === 'easy' ? 1 : -1)))] };
}
