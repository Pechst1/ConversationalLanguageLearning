/* La troupe vivante · Lucien Aubry, peintre.
 *
 * Acting sheet. Eighty, tall, gallant; he moves like somebody who has been looked at and did not mind.
 * Slow going up, quick at the end: the wrist decides. Tells: his hands, which he admires; the brush he
 * never puts down, held out at arm's length with one eye shut to measure you; the hand behind the ear
 * when a question does not suit him. Moved, he looks at his hands.
 *
 * Only in «Le jour», so he has no portrait of the old kind: the rig here carries what the kit reads from it. */
import React from 'react';
import { camille as base } from '../../rigs/camille';
import type { Brow, RigDef } from '../../rig-kit';
import type { ArmDef, ExpressionDef, ExpressionId, FaceDef, FaceValues, FigureDef, GestureDef, GestureId, Side } from '../kit';
import { brows } from '../kit';
import { ArmLayer, Body, EyeSet, Faces, HandShapes, Head, Mouths, Place, RestHand } from '../parts';

const SKIN = '#e8b896';
const SHADE = '#c48a68';
const SMOCK = '#3f63a8';
const SMOCK_DARK = '#2f4d87';
const WHITE = '#f4efe3';
const WHITE_SHADE = '#d8d0bf';
const SCARF = '#e0a92c';

const ARMS: Record<Side, ArmDef> = {
  L: { shoulder: [64, 236], elbow: [56, 282], palm: [80, 296], r: 8 },
  R: { shoulder: [136, 236], elbow: [150, 280], palm: [146, 306], r: 8 },
};

const B = {
  neutre: [[-26, -21, -15, -27, -4, -22], [4, -22, 15, -27, 26, -21]] as [Brow, Brow],
  ravie: [[-26, -25, -15, -33, -4, -27], [4, -27, 15, -33, 26, -25]] as [Brow, Brow],
  surprise: [[-26, -29, -15, -38, -4, -32], [4, -32, 15, -38, 26, -29]] as [Brow, Brow],
  fachee: [[-26, -25, -15, -24, -4, -17], [4, -17, 15, -24, 26, -25]] as [Brow, Brow],
  emue: [[-26, -18, -15, -23, -4, -28], [4, -28, 15, -23, 26, -18]] as [Brow, Brow],
};

const rig: RigDef = {
  ...base,
  id: 'lucien', name: 'Lucien', tilt: { neutre: -3, ravie: 4, surprise: -3, fachee: 0, emue: 6 },
  brows: { neutre: [...B.neutre], ravie: [...B.ravie], surprise: [...B.surprise], fachee: [...B.fachee], emue: [...B.emue] },
  eyes: { neutre: ['open', 'open'] }, variants: undefined, extra: undefined,
};

const EXPRESSIONS: Record<ExpressionId, ExpressionDef> = {
  neutre: { label: 'Neutre', note: 'il vous regarde comme un modèle : un œil ouvert, l’autre mesure', eyes: ['open', 'level'], brows: B.neutre, mouth: 'soft', tilt: -3 },
  joie: { label: 'Enchanté', note: 'la moustache remonte, les yeux se plissent', eyes: ['happy', 'happy'], brows: B.ravie, mouth: 'smile', tilt: 4 },
  malice: { label: 'Galant', note: 'un œil qui mesure, un sourcil qui sait', eyes: ['level', 'open'], brows: [[-26, -20, -15, -25, -4, -20], [4, -29, 15, -39, 26, -32]], mouth: 'smirk', tilt: 6 },
  fier: { label: 'Mes mains', note: 'le menton haut, les yeux fermés', eyes: ['shut', 'shut'], brows: brows(B.ravie, [2, 2]), mouth: 'soft', tilt: -7, dy: -3 },
  surprise: { label: 'Vous dites ?', note: 'les yeux ronds, la tête en arrière', eyes: ['wide', 'wide'], brows: B.surprise, mouth: 'o', tilt: -4, dy: -2, pose: { at: 0, headY: -2 } },
  panique: { label: 'Le vernis !', note: 'pupilles en tête d’épingle, la goutte', eyes: ['tiny', 'tiny'], brows: brows(B.surprise, [1, 1]), mouth: 'grimace', tilt: 2, fx: ['sweat'] },
  fache: { label: 'Offensé', note: 'les sourcils se touchent, il attend des excuses', eyes: ['cross', 'cross'], brows: B.fachee, mouth: 'tight', tilt: 0, dy: 1 },
  emu: { label: 'Ému', note: 'les sourcils montent, les yeux descendent sur ses mains', eyes: ['sad', 'sad'], brows: B.emue, mouth: 'tight', tilt: 8, gaze: [-2, 3] },
  amour: { label: 'Elle', note: 'les paupières basses, un peu de rose', eyes: ['happy', 'happy'], brows: B.emue, mouth: 'soft', tilt: 7, fx: ['blush'] },
  fatigue: { label: 'Cinquante ans', note: 'les paupières tombent, la tête aussi', eyes: ['heavy', 'heavy'], brows: [[-26, -16, -15, -20, -4, -19], [4, -19, 15, -20, 26, -16]], mouth: 'flat', tilt: 9, dy: 3, gaze: [-1, 3], pose: { at: 0, bodyY: 1.5, head: 2 } },
};

const face = (f: FaceDef): FaceDef => f;
const OUT = 'cubic-bezier(.2,.8,.3,1)';
const EVEN = 'cubic-bezier(.6,0,.3,1)';
const at = (x: number, y: number) => [x, y] as [number, number];

/* The brush at arm's length; the hand behind the ear; the hand in front of his own eyes. */
const MEASURE = { to: at(172, 222), tuck: false, h: 0 };
const MEASURE_IN = { to: at(166, 232), tuck: false, h: 0 };
const STROKE_A = { to: at(168, 246), tuck: false, h: 10 };
const STROKE_B = { to: at(176, 218), tuck: false, h: -14 };
const EAR = { to: at(54, 172), tuck: false, h: -10 };
const LOOK = { to: at(88, 262), h: 0 };
const TURN = { to: at(86, 256), h: 26 };
const BOW = { to: at(94, 270), h: 0 };
const CHIN = { to: at(86, 214), h: 0 };

const GESTURES: Record<GestureId, GestureDef> = {
  salut: {
    label: 'Mes hommages.', line: 'Entrez, entrez.', note: 'la main sur le cœur, il s’incline juste un peu trop',
    seconds: 2.8, face: face({ eyes: ['heavy', 'heavy'], brows: brows(B.ravie, [2, 2]), mouth: 'soft' }), then: [0.5, 'joie'], talk: true, hands: { L: 'flat' }, front: ['L'],
    keys: [
      { at: 0, ease: EVEN }, { at: 0.2, ease: OUT, L: BOW }, { at: 0.36, ease: 'ease-in-out', L: BOW, head: 9, headY: 5 }, { at: 0.54, ease: 'ease-in-out', L: BOW, head: 9, headY: 5 },
      { at: 0.7, ease: EVEN, L: BOW, head: 0 }, { at: 0.92, ease: 'ease-out' }, { at: 1 },
    ],
    peak: 2,
  },
  bravo: {
    label: 'Ne bougez plus.', line: 'Voilà. Ne bougez plus.', note: 'un coup de pinceau dans l’air, puis il regarde le résultat : vous',
    seconds: 2.6, face: face({ eyes: ['level', 'open'], brows: brows(B.ravie, [2, 2]), mouth: 'side', gaze: [3, 0] }), then: [0.5, 'joie'], talk: true, front: ['R'],
    keys: [
      { at: 0, ease: EVEN }, { at: 0.16, ease: 'ease-in-out', R: STROKE_A }, { at: 0.32, ease: OUT, R: STROKE_B, head: -4 }, { at: 0.46, ease: 'ease-in-out', R: STROKE_A, head: 2 },
      { at: 0.6, ease: OUT, R: STROKE_B, head: -4 }, { at: 0.78, ease: EVEN, R: STROKE_B, head: 0 }, { at: 0.93, ease: 'ease-out' }, { at: 1 },
    ],
    peak: 4,
  },
  oups: {
    label: 'Comment ?', line: 'Comment ? Parlez plus fort.', note: 'la main derrière l’oreille : la question ne lui plaît pas',
    seconds: 3, face: face({ eyes: ['open', 'squeeze'], brows: [[-26, -27, -15, -35, -4, -29], [4, -20, 15, -24, 26, -19]], mouth: 'o', gaze: [-3, 0] }), talk: true, hands: { L: 'open' }, front: ['L'],
    keys: [
      { at: 0, ease: EVEN }, { at: 0.2, ease: OUT, L: EAR, head: -5 }, { at: 0.34, ease: 'ease-in-out', L: EAR, head: -9, headY: 2 }, { at: 0.72, ease: EVEN, L: EAR, head: -9, headY: 2 },
      { at: 0.92, ease: 'ease-out' }, { at: 1 },
    ],
    peak: 2,
  },
  reflechit: {
    label: 'Voyons.', line: 'Voyons. Le nez, peut-être.', note: 'le pinceau tendu, un œil fermé : il vous mesure',
    seconds: 3.4, face: face({ eyes: ['squeeze', 'open'], brows: [[-26, -19, -15, -22, -4, -17], [4, -28, 15, -36, 26, -30]], mouth: 'side', gaze: [2, 0] }), front: ['R'],
    keys: [
      { at: 0, ease: EVEN }, { at: 0.18, ease: OUT, R: MEASURE_IN }, { at: 0.32, ease: 'ease-in-out', R: MEASURE, head: 3 }, { at: 0.54, ease: 'ease-in-out', R: MEASURE, head: 3 },
      { at: 0.64, ease: 'ease-in-out', R: MEASURE_IN, head: -3 }, { at: 0.82, ease: EVEN, R: MEASURE_IN, head: -3 }, { at: 0.94, ease: 'ease-out' }, { at: 1 },
    ],
    peak: 2,
  },
  montre: {
    label: 'Regardez.', line: 'Regardez bien.', note: 'le pinceau montre, il ne touche jamais',
    seconds: 2.8, face: face({ eyes: ['heavy', 'heavy'], brows: brows(B.neutre, [3, 3]), mouth: 'soft', gaze: [3, -1] }), talk: true, front: ['R'],
    keys: [
      { at: 0, ease: EVEN }, { at: 0.18, ease: OUT, R: MEASURE_IN, head: 2 }, { at: 0.32, ease: 'ease-in-out', R: MEASURE, head: 4 }, { at: 0.76, ease: EVEN, R: MEASURE, head: 4 },
      { at: 0.93, ease: 'ease-out' }, { at: 1 },
    ],
    peak: 2,
  },
  signature: {
    label: 'Mes mains.', line: 'Ces mains-là, monsieur, ont peint le canal.', note: 'il regarde sa main, d’un côté, puis de l’autre',
    seconds: 3.8, face: face({ eyes: ['down', 'down'], brows: brows(B.neutre, [1, 1]), mouth: 'soft', gaze: [-3, 2] }), then: [0.56, 'fier'], hands: { L: 'open' }, front: ['L'],
    keys: [
      { at: 0, ease: EVEN }, { at: 0.16, ease: 'ease-in-out', L: LOOK, head: 6, headY: 3 }, { at: 0.34, ease: 'ease-in-out', L: LOOK, head: 7, headY: 3 }, { at: 0.46, ease: 'ease-in-out', L: TURN, head: 7, headY: 3 },
      { at: 0.6, ease: 'ease-in-out', L: TURN, head: 0 }, { at: 0.72, ease: EVEN, L: CHIN, head: -4 }, { at: 0.86, ease: EVEN, L: CHIN, head: -4 }, { at: 0.95 }, { at: 1 },
    ],
    peak: 3,
  },
};

const BRUSH = (
  <g transform="rotate(14 146 306)">
    <path d="M146,326 L146,262" fill="none" stroke="#a86a32" strokeWidth={4.4} strokeLinecap="round" />
    <path d="M146,264 L146,254" fill="none" stroke="#c9c2b2" strokeWidth={6} />
    <path d="M142.6,254 Q140,243 146,234 Q152,243 149.4,254 Z" fill="#2c8a4f" />
  </g>
);

function Hand({ side }: { side: Side }) {
  const a = ARMS[side];
  return (
    <>
      <RestHand side={side}><circle cx={a.palm[0]} cy={a.palm[1]} r="8" fill={SKIN} /></RestHand>
      <HandShapes side={side} at={a.palm} r={8} skin={SKIN} shade={SHADE} />
    </>
  );
}

const SLEEVES: Record<Side, { upper: string; fore: string; cuff: string }> = {
  L: { upper: 'M64,236 Q52,262 56,281', fore: 'M56,282 Q64,292 76,295', cuff: 'M66,287 L64,298' },
  R: { upper: 'M136,236 Q152,260 150,279', fore: 'M150,280 Q151,292 147,302', cuff: 'M143,292 L156,293' },
};
function Arm({ side, place }: { side: Side; place: 'back' | 'front' }) {
  const s = SLEEVES[side];
  return (
    <Place side={side} place={place}>
      <ArmLayer
        side={side} arm={ARMS[side]}
        upper={<path d={s.upper} fill="none" stroke={SMOCK} strokeWidth={17} strokeLinecap="round" />}
        fore={<><path d={s.fore} fill="none" stroke={SKIN} strokeWidth={10} strokeLinecap="round" /><path d={side === 'L' ? 'M56,282 L62,290' : 'M150,280 L150.5,289'} fill="none" stroke={SMOCK} strokeWidth={16} strokeLinecap="round" /><path d={s.cuff} fill="none" stroke={SMOCK_DARK} strokeWidth={3} strokeLinecap="round" /></>}
        held={side === 'R' ? BRUSH : undefined}
        hand={<Hand side={side} />}
      />
    </Place>
  );
}

function Features({ f }: { f: FaceValues }) {
  return (
    <>
      <EyeSet e={f.eL} skin={SKIN} lidLine={2.4} arcLine={4} />
      <EyeSet e={f.eR} skin={SKIN} lidLine={2.4} arcLine={4} />
      <path d="M-24,4 Q-15,8 -7,5 M7,5 Q15,8 24,4" fill="none" stroke={SHADE} strokeWidth={1.8} strokeLinecap="round" />
      <Mouths mouths={f.mouths} transform="translate(-3.4 9.5) scale(1.7)" />
      {/* the moustache lies over the mouth, the nose over the moustache */}
      <path d="M1,20 C-8,16 -24,19 -32,30 C-34,33 -38,32 -39,29 C-37,41 -20,42 -9,33 Q-3,29 1,28 Q5,29 11,33 C22,42 39,41 41,29 C40,32 36,33 34,30 C26,19 10,16 1,20 Z" fill={WHITE} />
      <path d="M-30,32 Q-18,26 -6,27 M32,32 Q20,26 8,27" fill="none" stroke={WHITE_SHADE} strokeWidth={1.6} strokeLinecap="round" />
      <path d="M0,-12 C6,-4 14,12 11,19 C8,24 -4,24 -7,19 C-9,13 -4,-6 0,-12 Z" fill={SHADE} />
      <path d={f.browL} fill="none" stroke={WHITE} strokeWidth={7.5} strokeLinecap="round" />
      <path d={f.browR} fill="none" stroke={WHITE} strokeWidth={7.5} strokeLinecap="round" />
    </>
  );
}

export const lucien: FigureDef = {
  key: 'lucien', name: 'Lucien', rig, arms: ARMS, hips: [100, 346], neck: [100, 200], skin: SKIN, shade: SHADE, blink: 5.6,
  idle: { kind: 'bob', seconds: 5.2, amount: 1.1 }, parts: {}, expressions: EXPRESSIONS, gestures: GESTURES,
  fx: { cheekL: [-24, 13], cheekR: [24, 13], temple: [36, -26], crown: [0, -86], side: [60, -46], eyeL: [-14, -6], eyeR: [14, -6] },
  Art: ({ faces, base: b }) => (
    <g>
      <path d="M88,350 L87,392 M112,350 L113,392" fill="none" stroke="#5b4a3a" strokeWidth={14} strokeLinecap="round" />
      <ellipse cx="83" cy="399" rx="13" ry="6.5" fill="#6b4428" /><ellipse cx="117" cy="399" rx="13" ry="6.5" fill="#6b4428" />
      <Body fig={lucien}>
        <path d="M92,194 L108,194 L108,222 L92,222 Z" fill={SKIN} />
        {/* the blue smock, with fifty years on it */}
        <path d="M60,234 Q62,216 80,213 L120,213 Q138,216 140,234 L148,352 Q148,362 138,362 L62,362 Q52,362 52,352 Z" fill={SMOCK} />
        <path d="M100,240 L100,360" stroke={SMOCK_DARK} strokeWidth={2.4} />
        {[262, 290, 318].map((y) => <circle key={y} cx={105} cy={y} r={2.6} fill={WHITE_SHADE} />)}
        <path d="M66,312 L90,312 L88,340 L68,340 Z M112,312 L136,312 L134,340 L114,340 Z" fill={SMOCK_DARK} />
        {[[74, 262, 5, '#d8321a'], [82, 272, 3, '#f3c318'], [124, 268, 4, '#f4efe3'], [119, 296, 3.2, '#2c8a4f'], [70, 296, 3, '#e9c87c'], [130, 290, 2.6, '#d8321a'], [78, 350, 4, '#2f6f7e']].map(([x, y, r, c]) => <circle key={`${x}${y}`} cx={x as number} cy={y as number} r={r as number} fill={c as string} />)}
        <path d="M118,312 L118,300 M124,312 L125,296" stroke="#a86a32" strokeWidth={3} strokeLinecap="round" /><path d="M123,297 q2,-9 4,0 Z" fill="#d8321a" />
        {/* the yellow scarf */}
        <path d="M78,212 Q100,228 122,212 L126,224 Q100,244 74,224 Z" fill={SCARF} /><path d="M88,230 L82,266 L96,262 L99,234 Z" fill="#c98f1d" /><path d="M94,232 L96,272 L108,268 L106,232 Z" fill={SCARF} />
        <Arm side="R" place="back" />
        <Arm side="L" place="back" />
        <Head fig={lucien} base={b}>
          {/* the mane, combed back with the fingers */}
          <path d="M-36,-20 C-60,-34 -60,2 -48,16 C-56,22 -46,34 -36,26 L-30,-10 Z M36,-20 C60,-34 60,2 48,16 C56,22 46,34 36,26 L30,-10 Z" fill={WHITE} />
          <ellipse cx="-37" cy="3" rx="7" ry="10" fill={SKIN} /><ellipse cx="37" cy="3" rx="7" ry="10" fill={SKIN} />
          <path d="M-37,-26 C-37,-58 -20,-68 0,-68 C20,-68 37,-58 37,-26 C37,14 22,52 0,56 C-22,52 -37,14 -37,-26 Z" fill={SKIN} />
          <path d="M-39,-14 C-52,-48 -36,-84 -4,-86 C10,-94 44,-84 46,-54 C50,-42 46,-26 39,-14 C38,-34 32,-46 20,-52 C6,-46 -10,-46 -22,-54 C-32,-46 -38,-34 -39,-14 Z" fill={WHITE} />
          <path d="M-30,-58 C-22,-74 -6,-80 8,-78 M-14,-56 C-4,-70 14,-74 28,-66 M12,-52 C22,-60 34,-60 40,-48" fill="none" stroke={WHITE_SHADE} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M-16,-42 Q0,-46 16,-42" fill="none" stroke={SHADE} strokeWidth={1.8} strokeLinecap="round" />
          <path d="M-7,44 Q0,66 7,44 Q0,48 -7,44 Z" fill={WHITE} />
          <Faces faces={faces} fig={lucien}>{(f) => <Features f={f} />}</Faces>
        </Head>
        <Arm side="R" place="front" />
        <Arm side="L" place="front" />
      </Body>
    </g>
  ),
};
