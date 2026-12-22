/* La troupe vivante · Camille Marchand, urbaniste.
 *
 * Acting sheet. Precise and dry: the head stays level, the move is small and exact, and it stops
 * where it should. Tells: the blue folder of figures, read, tapped or turned toward you; the bike
 * helmet still wet with rain, lifted like a hat to say good evening; a number put right. Praise is
 * one level nod («Exact.»). Moved, Camille looks away first.
 *
 * The drawing is the rig's (`../../rigs/camille.tsx`), line for line: both sleeves already break at
 * the wrist strap, which is where the forearm starts. The helmet hangs from one hand and the folder
 * lies in the other, each kept upright whatever the arm does. The rig draws two Camilles, `f` and
 * `m`; so does this file. */
import React from 'react';
import { camille as rig } from '../../rigs/camille';
import type { Brow } from '../../rig-kit';
import type { ArmDef, ExpressionDef, ExpressionId, FaceDef, FaceValues, FigureDef, GestureDef, GestureId, Side } from '../kit';
import { brows } from '../kit';
import { ArmLayer, Body, EyeSet, Faces, HandShapes, Head, Mouths, Place, RestHand } from '../parts';

const SKIN = '#d8a07a';
const SHADE = '#b47d58';
const JACKET = '#3e4542';
const STRAP = '#59615d';
const HAIR = '#1f1a16';
const CREAM = '#f8f3e8';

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
  neutre: { label: 'Neutre', note: 'le visage du rig : tout est de niveau', eyes: ['level', 'level'], brows: B.neutre, mouth: 'flat', tilt: 0 },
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

const HELMET = (
  <g>
    <path d="M118,314 C118,288 162,284 166,310 L166,314 Z" fill="#d8321a" />
    <path d="M128,298 L134,294 M140,292 L146,292 M152,294 L158,298" fill="none" stroke="#9c2411" strokeWidth={3} strokeLinecap="round" />
    <path d="M116,315 L168,315" fill="none" stroke="#14110d" strokeWidth={3} strokeLinecap="round" />
    <path d="M124,316 Q130,328 142,323" fill="none" stroke="#14110d" strokeWidth={1.6} strokeLinecap="round" />
    <path d="M150,290 c2,3 2,5 0,5 c-2,0 -2,-2 0,-5 Z M160,300 c2,3 2,5 0,5 c-2,0 -2,-2 0,-5 Z" fill="#1d3a8a" />
  </g>
);

const FOLDER = (
  <g>
    <path d="M70,244 L102,240 L106,288 L74,292 Z" fill="#1d3a8a" />
    <path d="M102,240 L105,241 L109,289 L106,288 Z" fill={CREAM} />
    <path d="M76,256 L96,253 M77,264 L91,262 M78,272 L98,269 M79,280 L89,279" fill="none" stroke={CREAM} strokeWidth={1.6} strokeLinecap="round" />
  </g>
);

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
        upper={
          <>
            <path d="M134,236 Q150,262 145,280" fill="none" stroke={JACKET} strokeWidth={14} strokeLinecap="round" />
            <path d="M139,280 L151,280" fill="none" stroke={STRAP} strokeWidth={6} strokeLinecap="round" />
          </>
        }
        fore={<path d="M145,284 Q145,296 139,304" fill="none" stroke={SKIN} strokeWidth={10} strokeLinecap="round" />}
        held={HELMET}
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
        upper={
          <>
            <path d="M66,236 Q54,262 62,280" fill="none" stroke={JACKET} strokeWidth={14} strokeLinecap="round" />
            <path d="M56,278 L68,282" fill="none" stroke={STRAP} strokeWidth={6} strokeLinecap="round" />
          </>
        }
        fore={<path d="M62,283 Q74,289 86,279" fill="none" stroke={SKIN} strokeWidth={10} strokeLinecap="round" />}
        held={FOLDER}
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
      <path d={f.browL} fill="none" stroke={HAIR} strokeWidth={5} strokeLinecap="round" />
      <path d={f.browR} fill="none" stroke={HAIR} strokeWidth={5} strokeLinecap="round" />
      <path d="M1,-8 C5,-2 10,14 8,19 C6,22 -2,22 -3,19 C-4,14 -2,-4 1,-8 Z" fill={SHADE} />
      <Mouths mouths={f.mouths} transform="translate(-3.4 4.8) scale(1.7)" />
    </>
  );
}

const HeadF = (
  <>
    <path d="M-41,-14 C-46,-60 -16,-74 4,-72 C26,-72 46,-56 41,-14 C38,-36 24,-48 8,-50 L2,-50 C-14,-48 -32,-40 -41,-14 Z M-41,-14 L-36,10 L-33,-12 Z M41,-14 L36,10 L33,-12 Z" fill={HAIR} />
    <circle cx="-37" cy="13" r="2.4" fill="#d9d4c8" />
    <circle cx="37" cy="13" r="2.4" fill="#d9d4c8" />
  </>
);

const HeadM = (
  <>
    <path d="M-37,-2 C-36,30 -20,52 0,54 C20,52 36,30 37,-2 C33,16 24,28 14,28 C8,24 -8,24 -14,28 C-24,28 -33,16 -37,-2 Z" fill="#3a312a" />
    <ellipse cx="0" cy="33" rx="13" ry="8" fill={SKIN} />
    <path d="M-40,-22 C-42,-58 -18,-72 2,-72 C24,-72 42,-58 40,-22 C36,-38 24,-46 6,-46 C-12,-46 -30,-40 -40,-22 Z" fill={HAIR} />
  </>
);

function make(variant: 'f' | 'm'): FigureDef {
  const figure: FigureDef = {
    key: variant === 'm' ? 'camille' : 'camille-f',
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
    fx: { cheekL: [-22, 12], cheekR: [22, 12], temple: [34, -26], crown: [0, -82], side: [56, -46], eyeL: [-14, -6], eyeR: [14, -6] },
    Art: ({ faces, base }) => (
      <g>
        <path d="M88,344 L87,392 M112,344 L113,392" fill="none" stroke="#14285f" strokeWidth={13} strokeLinecap="round" />
        <ellipse cx="84" cy="399" rx="12" ry="6.5" fill="#14110d" />
        <ellipse cx="116" cy="399" rx="12" ry="6.5" fill="#14110d" />
        <Body fig={figure}>
          <path d="M93,194 L107,194 L107,220 L93,220 Z" fill={SKIN} />
          <path d="M62,232 Q64,216 80,214 L120,214 Q136,216 138,232 L142,338 Q142,348 132,348 L68,348 Q58,348 58,338 Z" fill={JACKET} />
          <path d="M88,214 L100,240 L112,214 Z" fill={CREAM} />
          <path d="M84,214 L74,220 L96,246 L100,240 Z M116,214 L126,220 L104,246 L100,240 Z" fill="#6b4a2a" />
          <path d="M70,300 L92,300 L92,306 L70,306 Z M108,300 L130,300 L130,306 L108,306 Z" fill="#2f3533" />
          <path d="M66,250 Q63,290 67,330 M134,250 Q137,290 133,330" fill="none" stroke={STRAP} strokeWidth={2} strokeLinecap="round" />
          <path d="M70,226 c2,3 2,5 0,5 c-2,0 -2,-2 0,-5 Z" fill="#1d3a8a" />
          <ArmR place="back" />
          <ArmL place="back" />
          <Head fig={figure} base={base}>
            {variant === 'f' ? <circle cx="-30" cy="34" r="12" fill={HAIR} /> : null}
            <ellipse cx="-37" cy="2" rx="7" ry="10" fill={SKIN} />
            <ellipse cx="37" cy="2" rx="7" ry="10" fill={SKIN} />
            <path d="M-37,-26 C-37,-58 -20,-66 0,-66 C20,-66 37,-58 37,-26 C37,10 22,48 0,52 C-22,48 -37,10 -37,-26 Z" fill={SKIN} />
            {variant === 'f' ? HeadF : HeadM}
            <path d="M-30,-56 Q0,-64 30,-56" fill="none" stroke="#3a312a" strokeWidth={2} strokeLinecap="round" />
            <path d="M-20,-62 c2,3 2,5 0,5 c-2,0 -2,-2 0,-5 Z M14,-66 c2,3 2,5 0,5 c-2,0 -2,-2 0,-5 Z M30,-52 c2,3 2,5 0,5 c-2,0 -2,-2 0,-5 Z" fill="#7f9bd0" />
            <Faces faces={faces} fig={figure}>
              {(f) => <Features f={f} />}
            </Faces>
          </Head>
          <ArmR place="front" />
          <ArmL place="front" />
        </Body>
      </g>
    ),
  };
  return figure;
}

export const camille = make('m');
export const camilleF = make('f');
