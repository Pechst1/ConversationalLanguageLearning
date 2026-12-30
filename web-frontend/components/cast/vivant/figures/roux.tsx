/* La troupe vivante · Bastien Roux, de Solvel.
 *
 * Acting sheet. Thirty-eight, a cream suit without a crease, and never a hand free: there is always the box of
 * macarons. He leans in, he opens his arms, he means every word. Tells: the smile comes before the news and stays
 * after it; when somebody notices something about him, it goes out for a second and comes back brighter.
 *
 * Only in «Le jour», so he has no portrait of the old kind: the rig here carries what the kit reads from it.
 * A first drawing, made for episode 14. */
import React from 'react';
import { camille as base } from '../../rigs/camille';
import type { Brow, RigDef } from '../../rig-kit';
import type { ArmDef, ExpressionDef, ExpressionId, FaceDef, FaceValues, FigureDef, GestureDef, GestureId, Side } from '../kit';
import { brows } from '../kit';
import { ArmLayer, Body, EyeSet, Faces, HandShapes, Head, Mouths, Place, RestHand } from '../parts';

const SKIN = '#f0c3a2';
const SHADE = '#cf8f6c';
const SUIT = '#f3e6c9';
const SUIT_DARK = '#d8c39a';
const SHIRT = '#eba894';
const HAIR = '#b4512a';
const HAIR_DARK = '#8f3c1c';
const BOX = '#cfe3da';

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
  id: 'roux', name: 'Bastien Roux', tilt: { neutre: -3, ravie: 4, surprise: -3, fachee: 0, emue: 6 },
  brows: { neutre: [...B.neutre], ravie: [...B.ravie], surprise: [...B.surprise], fachee: [...B.fachee], emue: [...B.emue] },
  eyes: { neutre: ['open', 'open'] }, variants: undefined, extra: undefined,
};

const EXPRESSIONS: Record<ExpressionId, ExpressionDef> = {
  neutre: { label: 'À vous', note: 'le sourire est déjà là, il attend une raison', eyes: ['open', 'open'], brows: B.ravie, mouth: 'soft', tilt: 3 },
  joie: { label: 'Magnifique !', note: 'tout le visage applaudit', eyes: ['happy', 'happy'], brows: B.ravie, mouth: 'grin', tilt: 5 },
  malice: { label: 'Entre nous', note: 'un sourcil baisse la voix', eyes: ['level', 'open'], brows: [[-26, -20, -15, -25, -4, -20], [4, -29, 15, -39, 26, -32]], mouth: 'smirk', tilt: 7 },
  fier: { label: 'Solvel', note: 'le menton haut, la boîte aussi', eyes: ['shut', 'shut'], brows: brows(B.ravie, [2, 2]), mouth: 'smile', tilt: -5, dy: -2 },
  surprise: { label: 'Vraiment ?', note: 'les yeux ronds, ravis d’avance', eyes: ['wide', 'wide'], brows: B.surprise, mouth: 'o', tilt: -4, dy: -2, pose: { at: 0, headY: -2 } },
  panique: { label: 'Les macarons !', note: 'la boîte penche', eyes: ['tiny', 'tiny'], brows: brows(B.surprise, [1, 1]), mouth: 'grimace', tilt: 2, fx: ['sweat'] },
  fache: { label: 'Dommage', note: 'le sourire reste, les yeux sont partis', eyes: ['level', 'level'], brows: B.fachee, mouth: 'tight', tilt: 0, dy: 1 },
  emu: { label: 'Vous l’avez vu', note: 'le sourire s’éteint une seconde, il regarde sa boîte', eyes: ['sad', 'sad'], brows: B.emue, mouth: 'tight', tilt: 7, gaze: [2, 3] },
  amour: { label: 'Cette maison…', note: 'les paupières basses, un peu de rose', eyes: ['happy', 'happy'], brows: B.emue, mouth: 'soft', tilt: 7, fx: ['blush'] },
  fatigue: { label: 'Le dernier train', note: 'personne ne regarde, il s’assoit dans son sourire', eyes: ['heavy', 'heavy'], brows: [[-26, -16, -15, -20, -4, -19], [4, -19, 15, -20, 26, -16]], mouth: 'flat', tilt: 8, dy: 3, gaze: [-1, 3], pose: { at: 0, bodyY: 1.5, head: 2 } },
};

const face = (f: FaceDef): FaceDef => f;
const OUT = 'cubic-bezier(.2,.8,.3,1)';
const EVEN = 'cubic-bezier(.6,0,.3,1)';
const at = (x: number, y: number) => [x, y] as [number, number];

/* The box held out; the free hand on the heart, at the chin, open towards you. */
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
    label: 'Enchanté !', line: 'Enchanté ! Vraiment.', note: 'la main sur le cœur, il s’incline juste un peu trop',
    seconds: 2.8, face: face({ eyes: ['heavy', 'heavy'], brows: brows(B.ravie, [2, 2]), mouth: 'soft' }), then: [0.5, 'joie'], talk: true, hands: { L: 'flat' }, front: ['L'],
    keys: [
      { at: 0, ease: EVEN }, { at: 0.2, ease: OUT, L: BOW }, { at: 0.36, ease: 'ease-in-out', L: BOW, head: 9, headY: 5 }, { at: 0.54, ease: 'ease-in-out', L: BOW, head: 9, headY: 5 },
      { at: 0.7, ease: EVEN, L: BOW, head: 0 }, { at: 0.92, ease: 'ease-out' }, { at: 1 },
    ],
    peak: 2,
  },
  bravo: {
    label: 'Bravo !', line: 'Bravo ! Vraiment, bravo !', note: 'il applaudit avec sa boîte',
    seconds: 2.6, face: face({ eyes: ['level', 'open'], brows: brows(B.ravie, [2, 2]), mouth: 'side', gaze: [3, 0] }), then: [0.5, 'joie'], talk: true, front: ['R'],
    keys: [
      { at: 0, ease: EVEN }, { at: 0.16, ease: 'ease-in-out', R: STROKE_A }, { at: 0.32, ease: OUT, R: STROKE_B, head: -4 }, { at: 0.46, ease: 'ease-in-out', R: STROKE_A, head: 2 },
      { at: 0.6, ease: OUT, R: STROKE_B, head: -4 }, { at: 0.78, ease: EVEN, R: STROKE_B, head: 0 }, { at: 0.93, ease: 'ease-out' }, { at: 1 },
    ],
    peak: 4,
  },
  oups: {
    label: 'Pardon ?', line: 'Pardon ? Quelle bonne question !', note: 'la main à l’oreille : il gagne du temps, avec le sourire',
    seconds: 3, face: face({ eyes: ['open', 'squeeze'], brows: [[-26, -27, -15, -35, -4, -29], [4, -20, 15, -24, 26, -19]], mouth: 'o', gaze: [-3, 0] }), talk: true, hands: { L: 'open' }, front: ['L'],
    keys: [
      { at: 0, ease: EVEN }, { at: 0.2, ease: OUT, L: EAR, head: -5 }, { at: 0.34, ease: 'ease-in-out', L: EAR, head: -9, headY: 2 }, { at: 0.72, ease: EVEN, L: EAR, head: -9, headY: 2 },
      { at: 0.92, ease: 'ease-out' }, { at: 1 },
    ],
    peak: 2,
  },
  reflechit: {
    label: 'Imaginez.', line: 'Imaginez. Un spa, ici.', note: 'il cadre la pièce, un œil fermé, la boîte à bout de bras',
    seconds: 3.4, face: face({ eyes: ['squeeze', 'open'], brows: [[-26, -19, -15, -22, -4, -17], [4, -28, 15, -36, 26, -30]], mouth: 'side', gaze: [2, 0] }), front: ['R'],
    keys: [
      { at: 0, ease: EVEN }, { at: 0.18, ease: OUT, R: MEASURE_IN }, { at: 0.32, ease: 'ease-in-out', R: MEASURE, head: 3 }, { at: 0.54, ease: 'ease-in-out', R: MEASURE, head: 3 },
      { at: 0.64, ease: 'ease-in-out', R: MEASURE_IN, head: -3 }, { at: 0.82, ease: EVEN, R: MEASURE_IN, head: -3 }, { at: 0.94, ease: 'ease-out' }, { at: 1 },
    ],
    peak: 2,
  },
  montre: {
    label: 'Un macaron ?', line: 'Un macaron ? Prenez, prenez.', note: 'la boîte tendue ; elle revient toujours pleine de regards',
    seconds: 2.8, face: face({ eyes: ['heavy', 'heavy'], brows: brows(B.neutre, [3, 3]), mouth: 'soft', gaze: [3, -1] }), talk: true, front: ['R'],
    keys: [
      { at: 0, ease: EVEN }, { at: 0.18, ease: OUT, R: MEASURE_IN, head: 2 }, { at: 0.32, ease: 'ease-in-out', R: MEASURE, head: 4 }, { at: 0.76, ease: EVEN, R: MEASURE, head: 4 },
      { at: 0.93, ease: 'ease-out' }, { at: 1 },
    ],
    peak: 2,
  },
  signature: {
    label: 'Ma carte.', line: 'Ma carte. Jour et nuit.', note: 'deux doigts dans la poche, et la carte est déjà là',
    seconds: 3.8, face: face({ eyes: ['down', 'down'], brows: brows(B.neutre, [1, 1]), mouth: 'soft', gaze: [-3, 2] }), then: [0.56, 'fier'], hands: { L: 'open' }, front: ['L'],
    keys: [
      { at: 0, ease: EVEN }, { at: 0.16, ease: 'ease-in-out', L: LOOK, head: 6, headY: 3 }, { at: 0.34, ease: 'ease-in-out', L: LOOK, head: 7, headY: 3 }, { at: 0.46, ease: 'ease-in-out', L: TURN, head: 7, headY: 3 },
      { at: 0.6, ease: 'ease-in-out', L: TURN, head: 0 }, { at: 0.72, ease: EVEN, L: CHIN, head: -4 }, { at: 0.86, ease: EVEN, L: CHIN, head: -4 }, { at: 0.95 }, { at: 1 },
    ],
    peak: 3,
  },
};

const MACARONS = (
  <g transform="rotate(-4 146 306)">
    <path d="M118,306 L174,306 L171,328 L121,328 Z" fill={BOX} /><path d="M118,306 L174,306 L173.4,311 L118.6,311 Z" fill="#a9c9bb" />
    {[['#eba894', 128], ['#8fb3a4', 140], ['#f3c318', 152], ['#c9865c', 164]].map(([c, x]) => <g key={x}><path d={`M${(x as number) - 7},304 Q${x},294 ${(x as number) + 7},304 Z`} fill={c as string} /><path d={`M${(x as number) - 7},305 h14`} stroke="#fff7e6" strokeWidth={2.4} strokeLinecap="round" /></g>)}
    <path d="M146,311 L146,328" stroke="#d8321a" strokeWidth={3} />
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
        upper={<path d={s.upper} fill="none" stroke={SUIT} strokeWidth={17} strokeLinecap="round" />}
        fore={<><path d={s.fore} fill="none" stroke={SKIN} strokeWidth={10} strokeLinecap="round" /><path d={side === 'L' ? 'M56,282 L62,290' : 'M150,280 L150.5,289'} fill="none" stroke={SUIT} strokeWidth={16} strokeLinecap="round" /><path d={s.cuff} fill="none" stroke={SUIT_DARK} strokeWidth={3} strokeLinecap="round" /></>}
        held={side === 'R' ? MACARONS : undefined}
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
      <Mouths mouths={f.mouths} transform="translate(-4 9) scale(1.9)" />
      <path d="M0,-8 C4,-2 9,9 7,14 C4,18 -4,18 -6,14 C-7,9 -3,-3 0,-8 Z" fill={SHADE} opacity={0.75} />
      <path d={f.browL} fill="none" stroke={HAIR_DARK} strokeWidth={5} strokeLinecap="round" />
      <path d={f.browR} fill="none" stroke={HAIR_DARK} strokeWidth={5} strokeLinecap="round" />
    </>
  );
}

export const roux: FigureDef = {
  key: 'roux', name: 'Bastien Roux', rig, arms: ARMS, hips: [100, 346], neck: [100, 200], skin: SKIN, shade: SHADE, blink: 4.4,
  idle: { kind: 'bob', seconds: 3.6, amount: 1.2 }, parts: {}, expressions: EXPRESSIONS, gestures: GESTURES,
  fx: { cheekL: [-22, 12], cheekR: [22, 12], temple: [34, -26], crown: [0, -86], side: [58, -46], eyeL: [-14, -6], eyeR: [14, -6] },
  Art: ({ faces, base: b }) => (
    <g>
      <path d="M88,350 L87,392 M112,350 L113,392" fill="none" stroke={SUIT_DARK} strokeWidth={15} strokeLinecap="round" />
      <ellipse cx="83" cy="399" rx="14" ry="6" fill="#8a5a32" /><ellipse cx="117" cy="399" rx="14" ry="6" fill="#8a5a32" />
      <Body fig={roux}>
        <path d="M91,192 L109,192 L109,222 L91,222 Z" fill={SKIN} />
        {/* the cream suit, the open rose collar, the pocket with the cards */}
        <path d="M60,234 Q62,217 80,213 L120,213 Q138,217 140,234 L144,350 Q144,360 134,360 L66,360 Q56,360 56,350 Z" fill={SUIT} />
        <path d="M84,212 L116,212 L104,276 L96,276 Z" fill={SHIRT} /><path d="M84,211 L100,232 L90,240 Z M116,211 L100,232 L110,240 Z" fill="#f7c7ba" />
        <path d="M82,212 L72,238 L84,246 L98,284 L98,358 M118,212 L128,238 L116,246 L102,284" fill="none" stroke={SUIT_DARK} strokeWidth={2.6} strokeLinejoin="round" />
        <circle cx={105} cy={300} r={3} fill="#8a5a32" /><circle cx={105} cy={322} r={3} fill="#8a5a32" />
        <path d="M114,262 L132,260" stroke={SUIT_DARK} strokeWidth={3} strokeLinecap="round" /><path d="M116,261 L117,250 L129,249 L130,260 Z" fill="#ffffff" /><path d="M119,254 h7" stroke="#1d3a8a" strokeWidth={2} />
        <Arm side="R" place="back" />
        <Arm side="L" place="back" />
        <Head fig={roux} base={b}>
          <ellipse cx="-36" cy="2" rx="6.5" ry="9.5" fill={SKIN} /><ellipse cx="36" cy="2" rx="6.5" ry="9.5" fill={SKIN} />
          <path d="M-36,-26 C-36,-58 -20,-66 0,-66 C20,-66 36,-58 36,-26 C36,12 23,49 0,53 C-23,49 -36,12 -36,-26 Z" fill={SKIN} />
          {/* red hair, combed to one side by somebody who has time */}
          <path d="M-38,-14 C-46,-50 -34,-80 2,-84 C34,-88 50,-60 38,-14 C37,-30 33,-40 26,-46 C8,-42 -14,-46 -24,-58 C-26,-46 -36,-36 -38,-14 Z" fill={HAIR} />
          <path d="M-22,-60 C-8,-50 14,-48 28,-50 M-16,-70 C0,-60 18,-60 32,-60" fill="none" stroke={HAIR_DARK} strokeWidth={2.2} strokeLinecap="round" />
          <Faces faces={faces} fig={roux}>{(f) => <Features f={f} />}</Faces>
        </Head>
        <Arm side="R" place="front" />
        <Arm side="L" place="front" />
      </Body>
    </g>
  ),
};
