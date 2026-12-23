/**
 * Le jour · «Le portrait», Lucien's game (Jeux.tsx): what he describes, as small pictures to choose
 * from, and the canvas that fills up with it. The face stays empty.
 */
import React from 'react';
import type { ReactElement } from 'react';

import { C, L, R } from './decors/kit';

const HAIR = '#3a2418';
const PALE = '#f6ead0';
const VERT = '#2c8a4f';

const tete = (hair: ReactElement) => (
  <g>
    {hair}
    <ellipse cx={32} cy={34} rx={13} ry={16} fill={PALE} />
  </g>
);
const manteau = (c: string, dark: string) => (
  <g>
    <path d="M20,8 L44,8 L58,26 L50,34 L46,28 L48,60 L16,60 L18,28 L14,34 L6,26 Z" fill={c} />
    <path d="M24,8 L32,20 L40,8 Z" fill={dark} /><L d="M32,20 L32,60" c={dark} w={2.4} />
    <circle cx={36} cy={32} r={2.2} fill={C.cream} /><circle cx={36} cy={44} r={2.2} fill={C.cream} />
  </g>
);

export const TOUCHES: Record<string, { Art: () => ReactElement }> = {
  courts: { Art: () => tete(<path d="M14,40 Q8,8 32,7 Q56,8 50,40 L45,40 Q47,22 32,20 Q17,22 19,40 Z" fill={HAIR} />) },
  longs: { Art: () => tete(<path d="M13,60 Q4,8 32,6 Q60,8 51,60 L42,60 Q48,24 32,20 Q16,24 22,60 Z" fill={HAIR} />) },
  vert: { Art: () => manteau(VERT, '#1f6a3b') },
  bleu: { Art: () => manteau(C.blue, C.navy) },
  foulard: { Art: () => <g><path d="M8,16 Q32,34 56,16 L54,28 Q32,44 10,28 Z" fill={C.yellow} /><path d="M30,32 L22,60 L34,56 L38,33 Z" fill="#c98f1d" /><path d="M35,32 L42,58 L52,52 L42,30 Z" fill={C.yellow} /></g> },
  chapeau: { Art: () => <g><ellipse cx={32} cy={46} rx={28} ry={8} fill="#4a3a2c" /><path d="M16,44 L18,20 Q32,12 46,20 L48,44 Q32,50 16,44 Z" fill="#5b4a3a" /><path d="M16.6,37 Q32,43 47.4,37 L48,44 Q32,50 16,44 Z" fill={C.red} /></g> },
  pinceau: { Art: () => <g transform="rotate(38 32 32)"><L d="M32,62 L32,28" c={C.wood} w={5} /><R x={28.4} y={20} w={7.2} h={11} f={C.steel} /><path d="M28,20 Q25,9 32,0 Q39,9 36,20 Z" fill={VERT} /></g> },
  passerelle: { Art: () => <g><path d="M0,50 h64 v12 h-64 Z" fill="#5d9099" /><path d="M4,50 Q32,14 60,50" fill="none" stroke="#2f5a52" strokeWidth={5} strokeLinecap="round" /><path d="M4,38 Q32,2 60,38" fill="none" stroke="#2f5a52" strokeWidth={2.6} strokeLinecap="round" />{[12, 22, 32, 42, 52].map((x) => { const t = (x - 4) / 56; const y = 50 - 72 * t * (1 - t); return <L key={x} d={`M${x},${y} L${x},${y - 12}`} c="#2f5a52" w={2} />; })}</g> },
  bateau: { Art: () => <g><path d="M0,50 h64 v12 h-64 Z" fill="#5d9099" /><path d="M6,40 L58,40 L50,54 L14,54 Z" fill={C.red} /><R x={18} y={26} w={24} h={14} r={2} f={C.cream} />{[22, 32].map((x) => <R key={x} x={x} y={30} w={6} h={6} f={C.blue} />)}</g> },
};

/** The canvas on its easel, with what has been found so far. */
export function Toile({ dedans }: { dedans: string[] }) {
  const on = (id: string) => dedans.includes(id);
  const part = (id: string, art: ReactElement) => (on(id) ? <g key={id} className="jr-touche">{art}</g> : null);
  return (
    <svg viewBox="0 0 170 196" aria-hidden="true">
      <L d="M30,194 L70,4 M140,194 L100,4" c={C.wood} w={7} />
      <R x={12} y={12} w={146} h={164} r={2} f="#fffaf0" /><R x={19} y={19} w={132} h={150} f="#e6cfa4" />
      <clipPath id="jr-toile"><rect x={19} y={19} width={132} height={150} /></clipPath>
      <g clipPath="url(#jr-toile)">
        {part('passerelle', <><R x={19} y={104} w={132} h={66} f="#5d9099" /><path d="M10,116 Q85,34 160,116" fill="none" stroke="#2f5a52" strokeWidth={6} /><path d="M10,102 Q85,20 160,102" fill="none" stroke="#2f5a52" strokeWidth={3} />{[24, 38, 52, 118, 132, 146].map((x) => { const t = (x - 10) / 150; const y = 116 - 164 * t * (1 - t); return <L key={x} d={`M${x},${y} L${x},${y - 14}`} c="#2f5a52" w={2.2} />; })}</>)}
        {/* what he drew first, with charcoal */}
        <path d="M40,170 Q42,122 70,114 L100,114 Q128,122 130,170" fill={on('vert') ? 'none' : '#efe0c0'} stroke="#8a7a5c" strokeWidth={2} strokeDasharray="5 5" />
        {part('vert', <><path d="M40,172 Q42,122 70,114 L100,114 Q128,122 130,172 Z" fill={VERT} /><L d="M85,124 L85,172" c="#1f6a3b" w={2.4} /><circle cx={91} cy={140} r={2.6} fill={C.cream} /><circle cx={91} cy={156} r={2.6} fill={C.cream} /></>)}
        <R x={77} y={98} w={16} h={22} f={PALE} />
        {part('courts', <path d="M56,82 Q50,38 85,37 Q120,38 114,82 Q112,92 106,90 L104,66 Q86,58 66,66 L64,90 Q58,92 56,82 Z" fill={HAIR} />)}
        <ellipse cx={85} cy={80} rx={21} ry={26} fill={PALE} stroke="#8a7a5c" strokeWidth={on('courts') ? 0 : 2} strokeDasharray="5 5" />
        {part('courts', <path d="M63,72 Q66,46 88,48 Q106,50 107,72 Q98,58 84,60 Q72,60 63,72 Z" fill={HAIR} />)}
        {part('foulard', <><path d="M66,110 Q85,126 104,110 L107,121 Q85,138 63,121 Z" fill={C.yellow} /><path d="M80,126 L74,150 L86,147 L89,127 Z" fill="#c98f1d" /></>)}
        {part('pinceau', <><circle cx={119} cy={150} r={8} fill={PALE} /><g transform="rotate(18 119 150)"><L d="M119,166 L119,122" c={C.wood} w={4} /><R x={116} y={115} w={6} h={9} f={C.steel} /><path d="M115.6,115 Q113,106 119,99 Q125,106 122.4,115 Z" fill={C.red} /></g></>)}
      </g>
      <R x={6} y={176} w={158} h={9} r={3} f={C.wood} />
    </svg>
  );
}
