/**
 * Le film · the drawings: the studio, the window, the footbridge and the two of them, in the
 * colours and shapes of the sets of «Le jour» (decors/lancry.tsx). Odile is only ever seen from
 * behind or from far away; nobody has painted her face.
 */
import React from 'react';

import { C, L, R } from '../decors/kit';

export const MANTEAU = '#2c8a4f';
const COUTURE = '#1f6a3b';
const PEAU = '#e8b896';
const OMBRE = '#c48a68';
export const BLOUSE = '#3f63a8';
const BLOUSE_SOMBRE = '#2f4d87';
const FOULARD_L = '#e0a92c';

/** Something that moves: its track is found by the name. Its own origin is where it turns and grows. */
export const A = ({ a, x = 0, y = 0, children }: { a: string; x?: number; y?: number; children?: React.ReactNode }) => (
  <g transform={`translate(${x} ${y})`}><g data-a={a}>{children}</g></g>
);

export const Arbre = ({ x, y, s = 1, c, nu, neige }: { x: number; y: number; s?: number; c: string; /** without its leaves */ nu?: boolean; neige?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-5,0 L-3,-62 L3,-62 L5,0 Z" fill={C.woodDark} />
    {nu ? (
      <>
        <path d="M0,-56 C-4,-84 -24,-92 -36,-116 M-2,-70 C2,-100 2,-116 -4,-144 M1,-62 C10,-88 28,-92 38,-118 M-18,-92 L-18,-118 M22,-92 L24,-120 M0,-108 L14,-134" fill="none" stroke={C.woodDark} strokeWidth={5} strokeLinecap="round" />
        {neige ? <path d="M-37,-119 q8,0 12,9 M36,-121 q-8,2 -11,10 M-5,-147 q6,2 6,10 M14,-137 q-5,3 -7,9" fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" /> : null}
      </>
    ) : (
      <>
        <path d="M0,-150 C-34,-150 -52,-120 -42,-98 C-62,-84 -48,-50 -20,-54 C-8,-44 12,-44 22,-54 C50,-50 60,-84 42,-98 C52,-122 32,-150 0,-150 Z" fill={c} />
        <path d="M-24,-112 q8,-14 22,-14 M4,-80 q12,2 20,-8" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={0.26} />
      </>
    )}
  </g>
);

/** The height of the footbridge's floor, `t` of the way across. */
export const tablier = (x: number, y: number, w: number, t: number): [number, number] => [x + w * t, y - 2 * t * (1 - t) * w * 0.3 * 1.15];
const arche = (x: number, y: number, w: number, up = 0) => `M${x},${y - up} Q${x + w / 2},${y - w * 0.3 * 1.15 - up} ${x + w},${y - up}`;
/** The railing on the far side is behind whoever crosses, the near one in front of their knees. */
export const Passerelle = ({ x, y, w, c = '#2f5a52', neige, devant }: { x: number; y: number; w: number; c?: string; neige?: boolean; devant?: boolean }) => {
  const h = w * 0.105;
  const posts = [0.02, 0.14, 0.26, 0.38, 0.5, 0.62, 0.74, 0.86, 0.98];
  return (
    <g>
      {devant ? (
        <>
          <path d={arche(x, y, w)} fill="none" stroke={c} strokeWidth={w * 0.042} strokeLinecap="round" />
          <path d={arche(x, y, w, w * 0.012)} fill="none" stroke={neige ? '#ffffff' : '#4d7d72'} strokeWidth={w * (neige ? 0.018 : 0.009)} strokeLinecap="round" />
        </>
      ) : null}
      <path d={arche(x, y, w, h)} fill="none" stroke={devant ? c : '#4d7d72'} strokeWidth={w * (devant ? 0.013 : 0.009)} strokeLinecap="round" />
      {posts.map((t) => {
        const [px, py] = tablier(x, y, w, t);
        return <L key={t} d={`M${px},${py} L${px},${py - h}`} c={devant ? c : '#4d7d72'} w={w * (devant ? 0.009 : 0.006)} />;
      })}
      {neige && devant ? <path d={arche(x, y, w, h + w * 0.007)} fill="none" stroke="#ffffff" strokeWidth={w * 0.009} strokeLinecap="round" /> : null}
    </g>
  );
};

/** Odile crossing far below: a coat, a scarf, the back of a head. Her feet are at 0,0; she walks to the right. */
export function Passante({ a, cheveux, parapluie, salut }: { a: string; cheveux: string; parapluie?: boolean; /** her arm can go up, and his brush is in her hand */ salut?: boolean }) {
  return (
    <g>
      <A a={`${a}-g`} x={-2} y={-22}><path d="M0,0 L-1,20 M-1,20 l6,1" fill="none" stroke="#3a312a" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></A>
      <A a={`${a}-d`} x={3} y={-22}><path d="M0,0 L0,20 M0,20 l6,1" fill="none" stroke="#4a3d33" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></A>
      <A a={`${a}-c`}>
        <path d="M-9,-62 Q1,-69 10,-62 Q15,-40 19,-17 Q1,-10 -18,-17 Q-14,-42 -9,-62 Z" fill={MANTEAU} />
        <path d="M-2,-60 Q-5,-38 -7,-15" fill="none" stroke={COUTURE} strokeWidth={1.8} />
        {salut ? (
          <A a={`${a}-b`} x={4} y={-58}><path d="M0,0 Q5,12 8,24" fill="none" stroke={COUTURE} strokeWidth={6} strokeLinecap="round" /><path d="M5,22 L15,40" stroke="#a86a32" strokeWidth={2.4} strokeLinecap="round" /><path d="M14,38 L18,46" stroke={C.red} strokeWidth={4.4} strokeLinecap="round" /><circle cx={9} cy={27} r={3.400} fill={PEAU} /></A>
        ) : <><path d="M4,-58 Q9,-46 12,-34" fill="none" stroke={COUTURE} strokeWidth={6} strokeLinecap="round" /><circle cx={13} cy={-32} r={3} fill={PEAU} /></>}
        <A a={`${a}-f`} x={-5} y={-65}><path d="M0,0 Q-10,-2 -16,4 Q-20,9 -26,7 L-24,1 Q-17,-1 -14,-5 Q-8,-9 0,-6 Z" fill={C.yellow} /></A>
        <path d="M-8,-68 Q1,-62 10,-67 L11,-61 Q1,-56 -9,-62 Z" fill={C.yellow} />
        <path d="M-11,-79 Q-12,-94 2,-94 Q14,-93 13,-79 Q13,-69 5,-67 L-6,-67 Q-11,-70 -11,-79 Z" fill={cheveux} />
        {parapluie ? (
          <g><L d="M12,-34 L12,-104" c={C.woodDark} w={2.6} /><path d="M-24,-94 Q-20,-126 12,-128 Q44,-126 48,-94 Q39,-100 30,-94 Q21,-100 12,-94 Q3,-100 -6,-94 Q-15,-100 -24,-94 Z" fill={C.red} /><path d="M12,-128 Q0,-114 -6,-94 M12,-128 Q24,-114 30,-94" fill="none" stroke={C.redDark} strokeWidth={1.4} /></g>
        ) : null}
      </A>
    </g>
  );
}

/** Odile in the room, from behind, with his brush in her hand. Feet at 0,0; about 285 high. */
export function DeDosGrande() {
  return (
    <g>
      <A a="od-jg" x={-17} y={-74}><path d="M0,0 L1,64" fill="none" stroke="#3a312a" strokeWidth={17} strokeLinecap="round" /><ellipse cx={0} cy={70} rx={13} ry={7} fill={C.redDark} /></A>
      <A a="od-jd" x={17} y={-74}><path d="M0,0 L-1,64" fill="none" stroke="#3a312a" strokeWidth={17} strokeLinecap="round" /><ellipse cx={0} cy={70} rx={13} ry={7} fill={C.redDark} /></A>
      <A a="od-corps">
        <A a="od-bg" x={-40} y={-190}><path d="M0,0 Q-16,34 -14,76" fill="none" stroke={COUTURE} strokeWidth={21} strokeLinecap="round" /><circle cx={-14} cy={90} r={9.5} fill={PEAU} /></A>
        <path d="M-46,-196 Q-40,-212 -20,-214 L20,-214 Q40,-212 46,-196 L60,-66 Q0,-46 -60,-66 Z" fill={MANTEAU} />
        <path d="M0,-206 L0,-54" stroke={COUTURE} strokeWidth={3.4} />
        <path d="M-52,-128 Q0,-114 52,-128 L53,-116 Q0,-102 -53,-116 Z" fill={COUTURE} /><circle cx={-12} cy={-114} r={3.6} fill={C.brass} /><circle cx={12} cy={-114} r={3.6} fill={C.brass} />
        <A a="od-bd" x={42} y={-190}>
          <path d="M0,0 Q18,32 14,74" fill="none" stroke={COUTURE} strokeWidth={21} strokeLinecap="round" />
          <g transform="translate(15 90)"><path d="M-3,20 L9,-44" stroke="#a86a32" strokeWidth={5} strokeLinecap="round" /><path d="M8,-40 L10,-50" stroke={C.stone} strokeWidth={7} /><path d="M5.6,-49 Q4,-62 12,-71 Q17,-60 14.6,-48 Z" fill={MANTEAU} /><circle r={10} fill={PEAU} /></g>
        </A>
        <path d="M-12,-230 L12,-230 L12,-208 L-12,-208 Z" fill={PEAU} />
        <path d="M-30,-218 Q0,-206 30,-218 L34,-202 Q0,-188 -34,-202 Z" fill={C.yellow} /><path d="M-22,-206 L-30,-160 L-14,-164 L-10,-200 Z" fill="#d9a90f" />
        <A a="od-tete" y={-236}>
          <ellipse cx={-31} cy={-10} rx={6} ry={8} fill={PEAU} /><ellipse cx={31} cy={-10} rx={6} ry={8} fill={PEAU} />
          <path d="M-33,-18 C-36,-56 -18,-68 0,-68 C18,-68 36,-56 33,-18 C32,2 22,12 13,13 Q0,20 -13,13 C-22,12 -32,2 -33,-18 Z" fill="#3a2418" />
          <path d="M-16,-52 q10,-8 22,-6 M-20,-8 q6,10 14,14 M20,-8 q-5,10 -12,14" fill="none" stroke="#5a3b29" strokeWidth={3} strokeLinecap="round" />
        </A>
      </A>
    </g>
  );
}

/** The portrait he never finished. 112 × 142, from its top left corner. */
export function Portrait({ sans = true }: { sans?: boolean }) {
  return (
    <g>
      <R x={-7} y={-7} w={126} h={156} r={2} f="#fffaf0" /><R x={0} y={0} w={112} h={142} f="#e6cfa4" />
      <R x={0} y={103} w={112} h={39} f="#5d9099" />
      <path d="M4,114 Q56,80 108,114" fill="none" stroke="#2f5a52" strokeWidth={4} /><path d="M4,105 Q56,71 108,105" fill="none" stroke="#2f5a52" strokeWidth={1.8} />
      <path d="M17,142 Q19,87 43,79 L69,79 Q93,87 95,142 Z" fill={MANTEAU} />
      <path d="M41,77 Q56,91 71,77 L75,87 Q56,103 37,87 Z" fill={C.yellow} />
      <path d="M31,43 Q27,11 56,9 Q85,11 81,43 Q83,65 73,69 L39,69 Q29,65 31,43 Z" fill="#3a2418" />
      {sans ? <ellipse cx={56} cy={49} rx={18} ry={22} fill="#f6ead0" /> : null}
    </g>
  );
}

export type Vue = 'pont' | 'pluie' | 'banc' | 'nuit' | 'fenetre' | 'neige' | 'automne';
const FONDS: Record<Vue, [string, string]> = { pont: ['#e9c87c', '#5d9099'], pluie: ['#b7c4cf', '#6f8796'], fenetre: ['#f0dfb8', '#c9764a'], banc: ['#f1c9a4', '#7f9a5c'], nuit: ['#243a78', '#142457'], neige: ['#dfe8ee', '#ffffff'], automne: ['#f1d59a', '#c9764a'] };
/** One more picture of the same back: `w` wide, drawn about its middle so it can pop up on its nail. */
export function Tableau({ w, h, vue }: { w: number; h: number; vue: Vue }) {
  const [ciel, sol] = FONDS[vue];
  const k = h / 100;
  return (
    <g transform={`translate(${-w / 2} ${-h / 2})`}>
      <R x={-4} y={-4} w={w + 8} h={h + 8} r={2} f="#fffaf0" />
      <R x={0} y={0} w={w} h={h} f={ciel} /><R x={0} y={h * 0.62} w={w} h={h * 0.38} f={sol} />
      {vue === 'pont' ? <path d={`M${w * 0.06},${h * 0.86} Q${w / 2},${h * 0.5} ${w * 0.94},${h * 0.86}`} fill="none" stroke="#2f5a52" strokeWidth={3} /> : null}
      {vue === 'nuit' ? <circle cx={w * 0.78} cy={h * 0.2} r={h * 0.08} fill="#f8f3e8" /> : null}
      {vue === 'automne' ? [[0.16, 0.3], [0.8, 0.2], [0.86, 0.48], [0.2, 0.56]].map(([x, y]) => <circle key={x} cx={w * x} cy={h * y} r={h * 0.035} fill={C.red} />) : null}
      {vue === 'neige' ? [[0.16, 0.2], [0.82, 0.16], [0.86, 0.46], [0.2, 0.5], [0.3, 0.1]].map(([x, y]) => <circle key={x} cx={w * x} cy={h * y} r={h * 0.025} fill="#ffffff" />) : null}
      <g transform={`translate(${w / 2} ${h * 0.8}) scale(${k * 0.92})`}>
        <path d="M-7,0 L-6,16 M7,0 L6,16" stroke="#3a312a" strokeWidth={5} strokeLinecap="round" />
        <path d="M-13,-44 Q0,-52 13,-44 L20,2 Q0,9 -20,2 Z" fill={MANTEAU} />
        <path d="M-7,-50 L7,-50 L6,-42 L-6,-42 Z" fill={C.yellow} />
        <path d="M-12,-60 Q-12,-73 0,-73 Q12,-73 12,-60 Q14,-48 6,-48 L-6,-48 Q-14,-48 -12,-60 Z" fill="#3a2418" />
      </g>
      {vue === 'pluie' ? <path d={`M${w * 0.18},${h * 0.3} Q${w / 2},${h * -0.06} ${w * 0.82},${h * 0.3} Z`} fill={C.red} /> : null}
    </g>
  );
}

/** Lucien from behind, at his window. The middle of his neck is at 0,0. */
export function LucienDeDos({ cheveux }: { /** how grey the years have made him, one layer each */ cheveux: Array<[a: string, c: string, reflet: string]> }) {
  return (
    <g>
      <path d="M-26,-34 L26,-34 L30,22 L-30,22 Z" fill={PEAU} />
      <path d="M-150,250 Q-148,70 -96,42 Q-60,26 -30,16 L30,16 Q60,26 96,42 Q148,70 150,250 Z" fill={BLOUSE} />
      <path d="M0,34 L0,250" stroke={BLOUSE_SOMBRE} strokeWidth={4} />
      <path d="M-112,250 Q-112,130 -98,92 M112,250 Q112,130 98,92" fill="none" stroke={BLOUSE_SOMBRE} strokeWidth={5} strokeLinecap="round" />
      {[[-70, 104, 8, C.red], [-52, 122, 5, C.yellow], [64, 96, 6, C.cream], [46, 150, 5, MANTEAU], [82, 128, 4, C.red]].map(([x, y, r, c]) => <circle key={`${x}`} cx={x as number} cy={y as number} r={r as number} fill={c as string} />)}
      <path d="M-40,4 Q0,28 40,4 L46,24 Q0,52 -46,24 Z" fill={FOULARD_L} /><path d="M10,34 L2,88 L22,92 L34,28 Z" fill="#c98f1d" />
      <A a="lu-tete" y={-20}>
        <ellipse cx={-62} cy={-38} rx={11} ry={16} fill={PEAU} /><ellipse cx={62} cy={-38} rx={11} ry={16} fill={PEAU} />
        <path d="M-60,-36 C-60,-96 -36,-118 0,-118 C36,-118 60,-96 60,-36 C58,0 34,20 0,20 C-34,20 -58,0 -60,-36 Z" fill={PEAU} />
        {cheveux.map(([a, c, reflet]) => (
          <g key={a} data-a={a}>
            <path d="M-64,-40 C-78,-92 -52,-134 -4,-136 C22,-146 74,-132 74,-84 C80,-66 74,-44 62,-28 C70,-8 58,12 44,10 C40,28 18,26 10,18 C2,32 -18,28 -22,18 C-36,28 -54,16 -50,4 C-66,0 -72,-22 -64,-40 Z" fill={c} />
            <path d="M-46,-96 C-30,-118 0,-124 24,-116 M-50,-56 C-46,-36 -38,-20 -28,-8 M-6,-80 C-8,-50 -4,-24 2,-4 M36,-76 C40,-50 34,-26 26,-10" fill="none" stroke={reflet} strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}
      </A>
    </g>
  );
}

/** His right arm, up at last. The shoulder is at 0,0. */
export const Bras = () => (
  <g>
    <path d="M0,40 Q26,-30 30,-104" fill="none" stroke={BLOUSE} strokeWidth={50} strokeLinecap="round" /><path d="M8,-108 L54,-106" stroke={BLOUSE_SOMBRE} strokeWidth={9} strokeLinecap="round" />
    <circle cx={22} cy={-40} r={6} fill={C.yellow} /><circle cx={34} cy={-72} r={4} fill={C.red} />
    <path d="M31,-112 L32,-132" stroke={PEAU} strokeWidth={26} strokeLinecap="round" />
    <path d="M20,-140 L12,-168 M30,-144 L28,-178 M40,-143 L44,-174 M48,-134 L62,-158" fill="none" stroke={PEAU} strokeWidth={11} strokeLinecap="round" /><path d="M16,-128 L0,-142" stroke={PEAU} strokeWidth={11} strokeLinecap="round" />
    <circle cx={33} cy={-134} r={17} fill={PEAU} /><circle cx={27} cy={-138} r={4.600} fill={MANTEAU} /><circle cx={39} cy={-128} r={3.400} fill={C.red} />
  </g>
);

/** One wing of the window, from its hinge on the left. */
export const Aile = ({ w, h }: { w: number; h: number }) => (
  <g>
    <R x={0} y={0} w={w} h={h} f="#dfe8ee" o={0.3} />
    <path d={`M0,0 H${w} V${h} H0 Z M10,10 V${h - 12} H${w - 10} V10 Z`} fillRule="evenodd" fill={C.cream} /><R x={8} y={114} w={w - 16} h={8} f={C.cream} />
    <L d={`M${w - 1.5},0 L${w - 1.5},${h}`} c="#d9ccae" w={3} />
  </g>
);

/** His hand on its way to the handle, from below; fifty years of paint on it. The wrist is at 0,0. */
export function Main() {
  return (
    <g>
      <path d="M-46,320 L-34,44 L34,44 L52,320 Z" fill={BLOUSE} /><path d="M-40,40 L40,40 L42,66 L-42,66 Z" fill={BLOUSE_SOMBRE} />
      <circle cx={-14} cy={128} r={9} fill={C.red} /><circle cx={16} cy={170} r={6} fill={C.yellow} /><circle cx={4} cy={104} r={4.6} fill={C.cream} />
      <path d="M-26,48 L-24,-6 L24,-6 L27,48 Z" fill={PEAU} />
      <A a="ma-pouce" x={-26} y={-22}><path d="M0,0 Q-22,-14 -26,-46" fill="none" stroke={PEAU} strokeWidth={20} strokeLinecap="round" /></A>
      <A a="ma-doigts" y={-66}>
        <path d="M-25,8 L-29,-42 M-8.500,4 L-10,-60 M8.500,4 L9,-57 M25,10 L28,-36" fill="none" stroke={PEAU} strokeWidth={16} strokeLinecap="round" />
        <path d="M-17,0 L-18,-32 M0,-2 L0,-42 M17,0 L18,-34" stroke={OMBRE} strokeWidth={2.4} strokeLinecap="round" />
        <path d="M-10,-60 l0,-3 M9,-57 l0,-3" stroke={MANTEAU} strokeWidth={14} strokeLinecap="round" />
        <circle cx={-29} cy={-30} r={5.500} fill={C.yellow} /><circle cx={28} cy={-20} r={6} fill={C.red} />
      </A>
      <path d="M-33,-66 Q0,-78 33,-64 Q36,-20 24,2 L-24,2 Q-37,-24 -33,-66 Z" fill={PEAU} />
      <path d="M-20,-40 q-3,16 2,28 M0,-44 q-2,18 1,32 M18,-40 q3,14 -1,28" fill="none" stroke={OMBRE} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M-22,-52 q8,-9 17,-2 q4,9 -5,12 q-11,3 -12,-10 Z" fill={MANTEAU} /><circle cx={13} cy={-22} r={6} fill={C.red} /><circle cx={22} cy={-50} r={4} fill="#2f6f7e" /><circle cx={-4} cy={-14} r={3.400} fill={C.yellow} />
    </g>
  );
}

const graine = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
/** What falls past the window. The group is as high again as the window, so it can go round. */
export function Chute({ a, x, y, w, h, n, quoi }: { a: string; x: number; y: number; w: number; h: number; n: number; quoi: 'neige' | 'pluie' | 'feuille' | 'petale' }) {
  const une = (i: number, dy: number) => {
    const [px, py] = [x + graine(i + 1) * w, y + dy + graine(i + 40) * h];
    const key = `${i}${dy}`;
    if (quoi === 'neige') return <circle key={key} cx={px} cy={py} r={2 + graine(i + 7) * 2.6} fill="#ffffff" />;
    if (quoi === 'pluie') return <L key={key} d={`M${px},${py} l-4,17`} c="#ffffff" w={2} />;
    return <path key={key} d="M0,0 q7,-7 13,0 q-6,8 -13,0 Z" fill={quoi === 'petale' ? '#f3c9bd' : ['#d8742a', '#d8a03a', C.red][i % 3]} transform={`translate(${px} ${py}) rotate(${graine(i + 3) * 180})`} />;
  };
  return <g data-a={a} opacity={quoi === 'pluie' ? 0.75 : 1}>{Array.from({ length: n }, (_, i) => [une(i, -h), une(i, 0)])}</g>;
}
