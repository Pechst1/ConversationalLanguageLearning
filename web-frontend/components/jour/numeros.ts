/**
 * Le jour · a rule acted out: what the stage shows while the rule builds itself (lib/rule-montage.ts), and the
 * second half, «which one when»: verbs go to one side or the other, and the exceptions change sides.
 * One rule has it so far (the owner's sample of 26 December 2026); every other one keeps the plain Montage.
 */
import type { Native, Placed, Shot } from './types';

/** Things only a rule needs, drawn in Numero.tsx in the place's own units. */
export type Accessoire = 'pizza' | 'miettes' | 'projet' | 'fini' | 'train' | 'thermometre';
export type Mise = {
  shot: Shot;
  /** the calendar on the wall: is this now, or was it yesterday? */
  quand: 'aujourd’hui' | 'hier';
  objet?: Accessoire;
  /** where the camera looks */
  vise?: number;
  /** somebody runs up and down */
  court?: boolean;
};
export type Cote = 'avoir' | 'être';
export type Carte = {
  verbe: string;
  cote: Cote;
  /** looks like the other side and is not: put there, it jumps across */
  saute?: Native;
  ask: Native;
  /** after a wrong side: something to look at, never the answer */
  indice?: Native;
  /** the sentence it makes, `*` around what carries the rule */
  fr: string;
  dit: Native;
  avant: Mise;
  apres: Mise;
};
export type Numero = {
  unit: string;
  /** before the first tap, then after each */
  mises: Mise[];
  tri: { label: Native; cartes: Carte[]; bilan: Record<Cote, Native> };
  /** all of it on one card, at the end; the stage goes back to `mise` */
  resume: { regle: Native; fr: string; formes: Native; mise: Mise };
};

const n = (de: string, en: string): Native => ({ de, en });
const gus = (p: Partial<Placed> = {}): Placed => ({ who: 'gus', x: 232, ...p });
const cafe = (...cast: Placed[]): Shot => ({ set: 'mistral', cast });
const now = (shot: Shot, objet?: Accessoire): Mise => ({ shot, quand: 'aujourd’hui', objet });
const hier = (shot: Shot, objet?: Accessoire): Mise => ({ shot, quand: 'hier', objet });
/** out of the picture */
const PARTI = -160;

const AVOIR: Numero = {
  unit: 'FR2_A21_PC_AVOIR',
  mises: [
    now(cafe(gus({ face: 'joie' })), 'pizza'),
    hier(cafe(gus({ face: 'surprise' })), 'miettes'),
    hier(cafe(gus({ face: 'fier' })), 'miettes'),
    hier(cafe(gus({ face: 'fier', act: 'montre' })), 'fini'),
    hier(cafe(gus({ x: 218, face: 'joie' }), { who: 'lila', x: 350, face: 'joie', act: 'salut' })),
    hier({ set: 'arret', cast: [] }, 'train'),
  ],
  tri: {
    label: n('avoir oder être?', 'avoir or être?'),
    cartes: [
      {
        verbe: 'manger', cote: 'avoir', fr: 'Gus *a* mang*é*.',
        ask: n('Das kennst du schon. Auf welche Seite gehört es?', 'You know this one. Which side does it go to?'),
        indice: n('Denk an die Pizza: Hier, Gus …', 'Think of the pizza: Hier, Gus …'),
        dit: n('Fast alle Verben nehmen avoir.', 'Nearly all verbs take avoir.'),
        avant: now(cafe(gus({ face: 'joie' })), 'pizza'), apres: hier(cafe(gus({ face: 'fier' })), 'miettes'),
      },
      {
        verbe: 'partir', cote: 'être', fr: 'Gus *est* part*i*.',
        ask: n('Gus will los. Und jetzt?', 'Gus is about to go. And now?'),
        indice: n('Schau nach oben: Danach ist Gus woanders.', 'Look up: afterwards Gus is somewhere else.'),
        dit: n('Weg, hin, bleiben oder etwas werden: être.', 'Leaving, getting there, staying, becoming: être.'),
        avant: now(cafe(gus({ act: 'salut' }))), apres: { ...hier(cafe(gus({ x: PARTI }))), vise: 232 },
      },
      {
        verbe: 'se lever', cote: 'être', fr: 'Gus s’*est* lev*é*.',
        ask: n('Ein Verb mit se. Auf welche Seite?', 'A verb with se. Which side?'),
        indice: n('Das kleine se ändert die Seite.', 'The little se changes the side.'),
        dit: n('Alles mit se: être.', 'Everything with se: être.'),
        avant: { ...now(cafe(gus({ face: 'fatigue' }))), shot: { ...cafe(gus({ face: 'fatigue' })), night: true } }, apres: hier(cafe(gus({ face: 'joie', act: 'salut' }))),
      },
      {
        verbe: 'courir', cote: 'avoir', fr: 'Gus *a* cour*u*.',
        ask: n('Gus rennt. Auf welche Seite?', 'Gus is running. Which side?'),
        saute: n('Eine Ausnahme! courir sagt nur, wie er sich bewegt, nicht wohin: avoir.', 'An exception! courir only says how he moves, not where to: avoir.'),
        dit: n('Genau. courir sagt nur, wie er sich bewegt, nicht wohin: avoir.', 'Exactly. courir only says how he moves, not where to: avoir.'),
        avant: { ...now(cafe(gus({ face: 'panique' }))), court: true }, apres: hier(cafe(gus({ face: 'fatigue' }))),
      },
      {
        verbe: 'être', cote: 'avoir', fr: 'Gus *a été* malade.',
        ask: n('Und être selbst?', 'And être itself?'),
        saute: n('Noch eine Ausnahme! Auch être selbst nimmt avoir.', 'Another exception! Even être itself takes avoir.'),
        dit: n('Genau. Auch être selbst nimmt avoir.', 'Exactly. Even être itself takes avoir.'),
        avant: now(cafe(gus({ face: 'fatigue' })), 'thermometre'), apres: hier(cafe(gus({ face: 'fatigue' })), 'thermometre'),
      },
    ],
    bilan: {
      avoir: n('fast alle, auch courir und être', 'nearly all, even courir and être'),
      être: n('weg, hin, bleiben, werden, alles mit se', 'leaving, arriving, staying, becoming, all with se'),
    },
  },
  resume: {
    regle: n('Fertig und vorbei? avoir + Partizip.', 'Done and over? avoir + participle.'),
    fr: 'Hier, Gus *a* mang*é* une pizza.',
    formes: n('-er wird -é · -ir wird -i · -re wird -u', '-er to -é · -ir to -i · -re to -u'),
    mise: hier(cafe(gus({ face: 'joie', act: 'salut' })), 'miettes'),
  },
};

const NUMEROS: Record<string, Numero> = { [AVOIR.unit]: AVOIR };
export const numeroDe = (unit: string | null | undefined): Numero | null => (unit ? NUMEROS[unit] ?? null : null);
