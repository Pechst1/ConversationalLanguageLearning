/** Le mouvement · who and what is out in the street: flat fills, round corners, no outline, like the troupe but smaller. */
import React from 'react';

import { C, L, R } from '../decors/kit';
import type { Vu } from './types';

type P = { x: number; y: number; s?: number };
const At = ({ x, y, s = 1, flip, children }: P & { flip?: boolean; children: React.ReactNode }) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{children}</g>;

/** The middle of the pavement under the paws or the shoes is `x`, `y`. */
export const Chien = ({ x, y, s, c = '#9a6643', flip }: P & { c?: string; flip?: boolean }) => (
  <At x={x} y={y} s={s} flip={flip}>
    <L d="M30,-22 q18,-6 16,-24" c={c} w={7} />
    <path d="M-20,-30 Q-18,-46 0,-44 L20,-40 Q36,-36 35,-16 L35,0 L24,0 L22,-14 L-6,-14 L-7,0 L-18,0 Z" fill={c} />
    <path d="M-34,-58 Q-34,-74 -18,-74 Q-2,-74 -2,-56 Q-2,-38 -16,-38 L-34,-40 Q-44,-42 -42,-50 Q-41,-56 -34,-58 Z" fill={c} />
    <path d="M-10,-73 Q4,-74 5,-56 Q5,-44 -3,-46 Q-11,-52 -10,-73 Z" fill="#6b4428" />
    <ellipse cx={-42} cy={-50} rx={5} ry={4} fill={C.ink} /><circle cx={-24} cy={-60} r={3} fill={C.ink} />
    <L d="M-20,-38 L-3,-41" c={C.red} w={5} />
  </At>
);

export const Chat = ({ x, y, s, c = '#6b6560' }: P & { c?: string }) => (
  <At x={x} y={y} s={s}>
    <L d="M20,-8 q22,2 18,-22" c={c} w={7} />
    <path d="M-20,0 Q-24,-34 -4,-40 L10,-40 Q28,-30 24,0 Z" fill={c} />
    <path d="M-24,-46 L-26,-68 L-12,-60 L2,-60 L15,-68 L14,-46 Q12,-30 -5,-30 Q-22,-30 -24,-46 Z" fill={c} />
    <path d="M-17,-48 q4,-5 8,0 M0,-48 q4,-5 8,0" stroke={C.ink} strokeWidth={2.6} fill="none" strokeLinecap="round" />
    <path d="M-7,-41 l5,0 l-2.5,3 Z" fill={C.rose} />
    <L d="M-22,-40 l-12,-3 M-22,-36 l-12,2 M13,-40 l12,-3 M13,-36 l12,2" c={C.cream} w={1.6} />
  </At>
);

export const Parapluie = ({ x, y, s, c = C.red }: P & { c?: string }) => (
  <At x={x} y={y} s={s}>
    <L d="M0,-6 L0,66 q0,9 -8,9 q-7,0 -7,-7" c={C.woodDark} w={4} />
    <path d="M-52,0 Q-48,-44 0,-46 Q48,-44 52,0 Q43,-9 34,0 Q26,-10 17,0 Q8,-10 0,0 Q-8,-10 -17,0 Q-26,-10 -34,0 Q-43,-9 -52,0 Z" fill={c} />
    <path d="M-17,0 Q-14,-34 0,-46 Q14,-34 17,0 Q8,-10 0,0 Q-8,-10 -17,0 Z" fill={C.ink} opacity={0.12} />
    <L d="M0,-46 L0,-54" c={C.woodDark} w={4} />
  </At>
);

export const Velo = ({ x, y, s, c = C.blue }: P & { c?: string }) => (
  <At x={x} y={y} s={s}>
    {[-32, 32].map((cx) => <g key={cx}><circle cx={cx} cy={-21} r={19} fill="none" stroke={C.ink} strokeWidth={4} /><path d={`M${cx - 18},-21 h36 M${cx},-39 v36`} stroke={C.grey} strokeWidth={1.4} /></g>)}
    <L d="M-32,-21 L-12,-52 L20,-52 L-2,-21 Z M-12,-52 L-2,-21 M32,-21 L18,-60 L30,-64" c={c} w={5} />
    <L d="M-20,-57 L-4,-57" c={C.ink} w={6} /><circle cx={-2} cy={-21} r={5} fill={C.ink} />
  </At>
);

export const Ballon = ({ x, y, s, c = C.red }: P & { c?: string }) => (
  <At x={x} y={y} s={s}>
    <L d="M0,22 q-8,24 2,48" c={C.ink} w={1.8} />
    <path d="M0,24 C-22,12 -25,-20 0,-24 C25,-20 22,12 0,24 Z" fill={c} /><path d="M-4,24 L4,24 L0,18 Z" fill={c} />
    <path d="M-12,-8 Q-10,-16 -3,-17" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={0.7} />
  </At>
);

/** Somebody nobody knows: about 128 high. `bras` lifts the hand that holds something. */
export function Passant({ x, y, s, dame, manteau = C.navy, peau = '#e0a882', cheveux = '#3a2a1c', bras, flip }: P & { dame?: boolean; manteau?: string; peau?: string; cheveux?: string; bras?: boolean; flip?: boolean }) {
  return (
    <At x={x} y={y} s={s} flip={flip}>
      <L d={dame ? 'M-7,-34 L-7,-4 M7,-34 L7,-4' : 'M-8,-44 L-9,-4 M8,-44 L9,-4'} c={dame ? peau : '#4a4338'} w={dame ? 6 : 10} />
      <ellipse cx={-10} cy={-3} rx={9} ry={4.4} fill={C.ink} /><ellipse cx={11} cy={-3} rx={9} ry={4.4} fill={C.ink} />
      {dame ? <path d="M-13,-128 Q-27,-124 -23,-100 L-14,-94 L14,-94 L23,-100 Q27,-124 13,-128 Q0,-138 -13,-128 Z" fill={cheveux} /> : null}
      <path d={dame ? 'M-14,-94 Q0,-100 14,-94 L25,-30 Q0,-22 -25,-30 Z' : 'M-18,-92 Q0,-100 18,-92 L21,-38 Q0,-32 -21,-38 Z'} fill={manteau} />
      <L d="M-17,-86 Q-27,-66 -20,-50" c={manteau} w={9} /><circle cx={-20} cy={-47} r={5} fill={peau} />
      <L d={bras ? 'M17,-86 Q30,-78 31,-92' : 'M17,-86 Q27,-66 20,-50'} c={manteau} w={9} /><circle cx={bras ? 31 : 20} cy={bras ? -96 : -47} r={5} fill={peau} />
      <ellipse cx={0} cy={-111} rx={15} ry={17} fill={peau} />
      <path d={dame ? 'M-15,-112 Q-14,-131 2,-130 Q17,-128 15,-110 Q8,-122 -4,-121 Q-12,-119 -15,-112 Z' : 'M-15,-113 Q-17,-131 1,-131 Q17,-130 15,-113 L12,-119 Q0,-124 -12,-119 Z'} fill={cheveux} />
      <circle cx={-5} cy={-110} r={1.9} fill={C.ink} /><circle cx={6} cy={-110} r={1.9} fill={C.ink} />
      {dame ? <path d="M-3,-101 q3.5,3.4 7,0" stroke={C.red} strokeWidth={2.4} fill="none" strokeLinecap="round" /> : <path d="M-7,-103 Q0,-107 8,-103 Q0,-100 -7,-103 Z" fill={cheveux} />}
    </At>
  );
}

export const TEINTES: Record<string, string> = { rouge: C.red, jaune: C.yellow, bleu: C.blue, vert: C.green, noir: C.ink, blanc: '#fff', gris: C.grey, rose: C.rose, orange: '#d9813a' };

/** What somebody pictures when they are told: exactly what was said, whether it makes sense or not. 150 × 150. */
export function Image({ vu: { qui, quoi, teinte, temps } }: { vu: Vu }) {
  const c = teinte ? TEINTES[teinte] : C.stone;
  const chien = qui === 'chien';
  return (
    <svg viewBox="0 0 150 150" aria-hidden="true">
      {temps === 'sec' ? <circle cx={128} cy={24} r={13} fill={C.yellow} /> : temps === 'pluie' ? <L d="M20,14 l-5,15 M46,6 l-5,15 M118,8 l-5,15 M138,26 l-5,15 M126,54 l-5,15 M14,50 l-5,15" c={C.blue} w={3.4} /> : null}
      {quoi === 'velo' ? <Velo x={chien ? 80 : 92} y={138} s={1.05} c={c} /> : null}
      {chien ? <Chien x={quoi === 'velo' ? 84 : 58} y={quoi === 'velo' ? 88 : 138} s={quoi === 'velo' ? 0.8 : 0.95} /> : qui ? <Passant x={52} y={140} s={0.98} dame={qui === 'dame'} manteau={qui === 'dame' ? C.green : '#4a4338'} cheveux={qui === 'dame' ? '#7a4d28' : '#3a2a1c'} bras={quoi !== 'velo'} /> : <text x={52} y={104} textAnchor="middle" fontFamily="AtelierSerif, EB Garamond, serif" fontStyle="italic" fontSize={64} fill={C.stone}>?</text>}
      {quoi === 'parapluie' ? <Parapluie x={chien ? 20 : 84} y={chien ? 62 : 28} s={chien ? 0.62 : 0.86} c={c} /> : null}
      {quoi === 'ballon' ? <Ballon x={chien ? 20 : 84} y={chien ? 34 : 24} s={0.98} c={c} /> : null}
    </svg>
  );
}
export { R };
