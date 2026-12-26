/* La troupe vivante · Camille Marchand, urbaniste.
 *
 * Acting sheet. Precise and dry: the head stays level, the move is small and exact, and it stops
 * where it should. Tells: the blue folder of figures, read, tapped or turned toward you; the bike
 * helmet still wet with rain, lifted like a hat to say good evening; a number put right. Praise is
 * one level nod («Exact.»). Moved, Camille looks away first.
 *
 * The drawing is the rig's (`../../rigs/camille.tsx`), piece by piece: both sleeves already break at
 * the wrist strap, which is where the forearm starts. The helmet hangs from one hand and the folder
 * lies in the other, each kept upright whatever the arm does. There is one Camille here, without beard
 * or earrings: «Le jour» never says whether Camille is a man or a woman, so the picture does not either. */
import React from 'react';
import { Folder, ForeL, ForeR, HAIR, Hair, Helmet, Legs, NOSE, SHADE, SKIN, Skull, SleeveL, SleeveR, Torso, camille as rig } from '../../rigs/camille';
import type { Brow } from '../../rig-kit';
import type { ArmDef, ExpressionDef, ExpressionId, FaceDef, FaceValues, FigureDef, GestureDef, GestureId, Side } from '../kit';
import { brows } from '../kit';
import { ArmLayer, Body, EyeSet, Faces, HandShapes, Head, Mouths, Place, RestHand } from '../parts';

const ARMS: Record<Side, ArmDef> = {
  L: { shoulder: [66, 236], elbow: [62, 281], palm: [88, 278], r: 7.5 },
  R: { shoulder: [134, 236], elbow: [145, 282], palm: [139, 306], r: 7.5 },
};

const B = {
  neutre: [[-24, -21, -14, -22, -5, -21], [5, -21, 14, -22, 24, -21]] as [Brow, Brow],
  ravie: [[-24, -25, -14, -29, -5, -26], [5, -26, 14, -29, 24, -25]] as [Brow, Brow],
  surprise: [[-24, -29, -14, -35, -5, -31], [5, -31, 14, -35, 24, -29]] as [Brow, Brow],
  fachee: [[-24, -23, -14, -21, -5, -16], [5, -16, 14, -21, 24, -23]] as [Brow, Brow],
  emue: [[-24, -19, -14, -22, -5, -26], [5, -26, 14, -22, 24, -19]] as [Brow, Brow],
};

const EXPRESSIONS: Record<ExpressionId, ExpressionDef> = {
  neutre: { label: 'Neutre', note: 'le visage du rig : les yeux ouverts, les sourcils de niveau', eyes: ['open', 'open'], brows: B.neutre, mouth: 'flat', tilt: 0 },
  joie: { label: 'Bon.', note: 'un vrai sourire, vite rangé', eyes: ['happy', 'happy'], brows: B.ravie, mouth: 'smile', tilt: 3 },
  malice: {
    label: 'Vraiment ?', note: 'un seul sourcil, le reste ne bouge pas', eyes: ['level', 'open'],
    brows: [[-24, -20, -14, -21, -5, -19], [5, -27, 14, -35, 24, -30]], mouth: 'side', tilt: -3,
  },
  fier: { label: 'Exact.', note: 'les yeux fermés, le menton juste', eyes: ['shut', 'shut'], brows: brows(B.ravie, [1, 1]), mouth: 'soft', tilt: 0, dy: -2 },
  surprise: { label: 'Pardon ?', note: 'les yeux ronds, la tête en arrière', eyes: ['wide', 'wide'], brows: B.surprise, mouth: 'o', tilt: -2, dy: -2, pose: { at: 0, headY: -2 } },
  panique: {
    label: 'Le compte est faux', note: 'pupilles en tête d’épingle, la goutte', eyes: ['tiny', 'tiny'],
    brows: [[-24, -23, -14, -29, -5, -31], [5, -31, 14, -29, 24, -23]], mouth: 'grimace', tilt: 2, fx: ['sweat'],
  },
  fache: { label: 'Non.', note: 'les sourcils se touchent, la voix reste basse', eyes: ['cross', 'cross'], brows: B.fachee, mouth: 'tight', tilt: 0, dy: 1 },
  emu: { label: 'Ému·e', note: 'le regard part de côté avant de revenir', eyes: ['sad', 'sad'], brows: B.emue, mouth: 'tight', tilt: -4, gaze: [-3, 1] },
  amour: { label: 'Doucement', note: 'les paupières basses, un peu de rose', eyes: ['heavy', 'heavy'], brows: B.emue, mouth: 'soft', tilt: 4, fx: ['blush'] },
  fatigue: {
    label: 'Vingt-deux heures', note: 'les paupières tombent sur le dossier', eyes: ['heavy', 'heavy'],
    brows: [[-24, -18, -14, -20, -5, -19], [5, -19, 14, -20, 24, -18]], mouth: 'flat', tilt: 5, dy: 2, gaze: [-1, 3], pose: { at: 0, bodyY: 1.5, head: 2 },
  },
};

const face = (f: FaceDef): FaceDef => f;
const OUT = 'cubic-bezier(.2,.8,.3,1)';
const EVEN = 'cubic-bezier(.6,0,.3,1)';

/* The folder at reading height, held out, and turned toward you. */
const READ = { to: [92, 262] as [number, number], h: 0 };
const TAP = { to: [94, 268] as [number, number], h: 0 };
const GIVE = { to: [82, 250] as [number, number], reach: 1.35, h: -4 };
const GIVE_IN = { to: [86, 256] as [number, number], reach: 1.2, h: 0 };
/* The helmet lifted beside the head, like a hat. */
const HAT = { to: [170, 226] as [number, number], tuck: false, h: 0 };
const HAT_UP = { to: [171, 216] as [number, number], tuck: false, h: 0 };

const GESTURES: Record<GestureId, GestureDef> = {
  salut: {
    label: 'Bonsoir.', line: 'Bonsoir.', note: 'le casque levé comme un chapeau, un petit coup de tête',
    seconds: 2.6, face: face({ eyes: ['level', 'level'], brows: brows(B.neutre, [3, 3]), mouth: 'soft' }), talk: true, front: ['R'],
    keys: [
      { at: 0, ease: EVEN },
      { at: 0.2, ease: OUT, R: HAT },
      { at: 0.34, ease: 'ease-in-out', R: HAT_UP, head: 5, headY: 2 },
      { at: 0.52, ease: 'ease-in-out', R: HAT_UP, head: 0 },
      { at: 0.68, ease: EVEN, R: HAT },
      { at: 0.9, ease: 'ease-out' },
      { at: 1 },
    ],
    peak: 2,
  },
  bravo: {
    label: 'Exact.', line: 'Exact.', note: 'un hochement de tête, de niveau, et un petit coup sur le dossier',
    seconds: 2.2, face: face({ eyes: ['level', 'level'], brows: brows(B.neutre, [4, 4]), mouth: 'soft' }), then: [0.44, 'joie'], talk: true,
    keys: [
      { at: 0, ease: EVEN },
      { at: 0.16, ease: 'ease-in-out', L: READ },
      { at: 0.28, ease: OUT, L: TAP, head: 6, headY: 3 },
      { at: 0.4, ease: 'ease-in-out', L: READ, head: 0 },
      { at: 0.76, ease: EVEN, L: READ, head: 0 },
      { at: 0.92, ease: 'ease-out' },
      { at: 1 },
    ],
    peak: 3,
  },
  oups: {
    label: 'Pas tout à fait.', line: 'Pas tout à fait.', note: 'non de la tête, une seule fois, puis le dossier tourné vers toi',
    seconds: 2.8, face: face({ eyes: ['level', 'open'], brows: [[-24, -21, -14, -22, -5, -19], [5, -25, 14, -32, 24, -27]], mouth: 'side' }), talk: true, front: ['L'],
    keys: [
      { at: 0, ease: EVEN },
      { at: 0.12, ease: 'ease-in-out', head: -4 },
      { at: 0.24, ease: 'ease-in-out', head: 4, L: READ },
      { at: 0.36, ease: OUT, head: 0, L: GIVE_IN },
      { at: 0.5, ease: 'ease-in-out', L: GIVE, head: 2 },
      { at: 0.76, ease: EVEN, L: GIVE, head: 2 },
      { at: 0.93, ease: 'ease-out' },
      { at: 1 },
    ],
    peak: 4,
  },
  reflechit: {
    label: 'Je vérifie.', line: 'Un instant. Je vérifie.', note: 'le nez dans le dossier, une ligne après l’autre',
    seconds: 3.4, face: face({ eyes: ['down', 'down'], brows: [[-24, -20, -14, -21, -5, -17], [5, -17, 14, -21, 24, -20]], mouth: 'flat', gaze: [-3, 2] }),
    then: [0.52, face({ eyes: ['down', 'down'], brows: [[-24, -21, -14, -23, -5, -20], [5, -24, 14, -29, 24, -25]], mouth: 'm', gaze: [2, 2] })],
    keys: [
      { at: 0, ease: EVEN },
      { at: 0.14, ease: 'ease-in-out', L: READ, head: 6, headY: 3 },
      { at: 0.46, ease: 'ease-in-out', L: READ, head: 8, headY: 4 },
      { at: 0.54, ease: 'ease-in-out', L: TAP, head: 6, headY: 3 },
      { at: 0.84, ease: EVEN, L: READ, head: 6, headY: 3 },
      { at: 0.95 },
      { at: 1 },
    ],
    peak: 2,
  },
  montre: {
    label: 'Les chiffres.', line: 'Les chiffres sont là.', note: 'le dossier tendu vers toi',
    seconds: 2.8, face: face({ eyes: ['level', 'level'], brows: brows(B.neutre, [2, 2]), mouth: 'flat' }), talk: true, front: ['L'],
    keys: [
      { at: 0, ease: EVEN },
      { at: 0.2, ease: OUT, L: GIVE_IN },
      { at: 0.34, ease: 'ease-in-out', L: GIVE, head: 2 },
      { at: 0.76, ease: EVEN, L: GIVE, head: 2 },
      { at: 0.93, ease: 'ease-out' },
      { at: 1 },
    ],
    peak: 2,
  },
  signature: {
    label: 'Quatre-vingt-dix-sept.', line: 'Pas cent. Quatre-vingt-dix-sept.', note: 'une ligne du dossier, corrigée du bout du doigt',
    seconds: 3.2, face: face({ eyes: ['down', 'down'], brows: [[-24, -21, -14, -22, -5, -18], [5, -18, 14, -22, 24, -21]], mouth: 'flat', gaze: [-2, 2] }),
    then: [0.46, face({ eyes: ['level', 'open'], brows: [[-24, -21, -14, -22, -5, -20], [5, -27, 14, -34, 24, -29]], mouth: 'side' })], talk: true, front: ['L'],
    keys: [
      { at: 0, ease: EVEN },
      { at: 0.14, ease: 'ease-in-out', L: READ, head: 6, headY: 3 },
      { at: 0.24, ease: OUT, L: TAP, head: 7, headY: 3 },
      { at: 0.3, ease: OUT, L: READ, head: 6, headY: 3 },
      { at: 0.36, ease: OUT, L: TAP, head: 7, headY: 3 },
      { at: 0.48, ease: 'ease-in-out', L: GIVE_IN, head: 0 },
      { at: 0.8, ease: EVEN, L: GIVE_IN, head: 0 },
      { at: 0.94 },
      { at: 1 },
    ],
    peak: 5,
  },
};

function Hand({ side }: { side: Side }) {
  const a = ARMS[side];
  return (
    <>
      <RestHand side={side}>
        <circle cx={a.palm[0]} cy={a.palm[1]} r="7.5" fill={SKIN} />
      </RestHand>
      <HandShapes side={side} at={a.palm} r={7.5} skin={SKIN} shade={SHADE} />
    </>
  );
}

function ArmR({ place }: { place: 'back' | 'front' }) {
  return (
    <Place side="R" place={place}>
      <ArmLayer
        side="R"
        arm={ARMS.R}
        upper={SleeveR}
        fore={ForeR}
        held={Helmet}
        hand={<Hand side="R" />}
      />
    </Place>
  );
}

function ArmL({ place }: { place: 'back' | 'front' }) {
  return (
    <Place side="L" place={place}>
      <ArmLayer
        side="L"
        arm={ARMS.L}
        upper={SleeveL}
        fore={ForeL}
        held={Folder}
        hand={<Hand side="L" />}
      />
    </Place>
  );
}

function Features({ f }: { f: FaceValues }) {
  return (
    <>
      <EyeSet e={f.eL} skin={SKIN} lidLine={2.4} arcLine={4} />
      <EyeSet e={f.eR} skin={SKIN} lidLine={2.4} arcLine={4} />
      <path d={f.browL} fill="none" stroke={HAIR} strokeWidth={4.6} strokeLinecap="round" />
      <path d={f.browR} fill="none" stroke={HAIR} strokeWidth={4.6} strokeLinecap="round" />
      <path d={NOSE} fill={SHADE} />
      <Mouths mouths={f.mouths} transform="translate(-3.4 6.4) scale(1.7)" />
    </>
  );
}

export const camille: FigureDef = {
  key: 'camille',
  name: 'Camille',
  rig,
  arms: ARMS,
  hips: [100, 346],
  neck: [100, 200],
  skin: SKIN,
  shade: SHADE,
  blink: 4.8,
  idle: { kind: 'bob', seconds: 4.6, amount: 1 },
  parts: {},
  expressions: EXPRESSIONS,
  gestures: GESTURES,
  fx: { cheekL: [-22, 14], cheekR: [22, 14], temple: [34, -26], crown: [0, -82], side: [56, -46], eyeL: [-14, -6], eyeR: [14, -6] },
  Art: ({ faces, base }) => (
    <g>
      {Legs}
      <Body fig={camille}>
        {Torso}
        <ArmR place="back" />
        <ArmL place="back" />
        <Head fig={camille} base={base}>
          {Skull}
          {Hair}
          <Faces faces={faces} fig={camille}>
            {(f) => <Features f={f} />}
          </Faces>
        </Head>
        <ArmR place="front" />
        <ArmL place="front" />
      </Body>
    </g>
  ),
};
