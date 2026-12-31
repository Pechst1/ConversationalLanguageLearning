/** Le mouvement · a wardrobe on two feet. Small, seen from four sides, on its way through the quarter; and large, with doors that open. */
import React from 'react';

import { C, L, R } from '../decors/kit';
import type { Butin, Sens } from './types';

const PULL = '#2c6a5d';
const PEAU = '#9a6643';
const BOUCLE = '#1c1611';

const BUTINS: Record<Butin, (y: number) => React.ReactElement> = {
  canard: (y) => <g transform={`translate(0 ${y})`}><path d="M-13,-4 q-2,-9 8,-8 q12,1 19,-4 q2,13 -11,14 q-13,0 -16,-2 Z" fill={C.cream} /><circle cx={-10} cy={-15} r={6} fill={C.green} /><path d="M-15,-15 l-7,2 l7,2 Z" fill={C.yellow} /><circle cx={-11} cy={-17} r={1.2} fill={C.ink} /></g>,
  baguette: (y) => <g transform={`translate(0 ${y})`}><path d="M-22,-5 L20,-9" stroke="#c98d45" strokeWidth={8} strokeLinecap="round" /><path d="M-13,-9 l4,5 M-3,-10 l4,5 M7,-11 l4,5" stroke="#f3dfa9" strokeWidth={2} strokeLinecap="round" /></g>,
  fleurs: (y) => <g transform={`translate(0 ${y})`}><path d="M-6,-10 h12 l-2,10 h-8 Z" fill={C.steel} />{[[-6, -15, C.red], [1, -20, C.yellow], [7, -14, C.rose]].map(([x, z, c]) => <circle key={x} cx={x as number} cy={z as number} r={5} fill={c as string} />)}</g>,
  chat: (y) => <g transform={`translate(0 ${y})`}><path d="M-11,0 Q-14,-17 0,-18 Q14,-17 12,0 Z" fill={C.slate} /><path d="M-10,-16 l-1,-12 l7,4 h7 l6,-4 l0,12 Q6,-8 -1,-8 Q-9,-8 -10,-16 Z" fill={C.slate} /><path d="M-6,-17 q2,-2 4,0 M3,-17 q2,-2 4,0" stroke={C.ink} strokeWidth={1.4} fill="none" /></g>,
  journal: (y) => <g transform={`translate(0 ${y})`}><R x={-15} y={-7} w={30} h={7} r={1} f={C.cream} /><L d="M-11,-4 h20" c={C.grey} w={1.4} /></g>,
};
const HAUT: Record<Butin, number> = { canard: 20, baguette: 12, fleurs: 23, chat: 27, journal: 7 };

const Jambes = () => (
  <g>{[-8, 8].map((x, i) => (
    <g key={x} className="mv-jambe" data-l={i ? 'b' : 'a'} style={{ transformOrigin: `${x}px -20px` }}><L d={`M${x},-18 L${x},-5`} c="#4a4338" w={8} /><ellipse cx={x} cy={-3} rx={8} ry={4} fill={C.ink} /></g>
  ))}</g>
);
const Tete = ({ x, y }: { x: number; y: number }) => <g>{[[-9, 2], [-7, -7], [0, -11], [8, -7], [10, 2]].map(([a, b]) => <circle key={a} cx={x + a} cy={y + b} r={6.5} fill={BOUCLE} />)}<ellipse cx={x} cy={y + 2} rx={9.5} ry={10} fill={PEAU} /></g>;

/** The feet stand at 0,0; 92 high without what lies on top. */
export function Porteur({ sens, butin, guide }: { sens: Sens; butin: Butin[]; /** the voice comes from inside */ guide?: boolean }) {
  let y = -84;
  const pile = butin.map((b, i) => { const at = y; y -= HAUT[b]; return <g key={b} className="mv-butin" style={{ animationDelay: `${i ? 0 : 0.05}s` }}>{BUTINS[b](at)}</g>; });
  const cote = sens === 'O' ? -1 : 1;
  return (
    <g data-sens={sens}>
      <ellipse cx={0} cy={-1} rx={24} ry={6} fill={C.ink} opacity={0.18} />
      <Jambes />
      {sens === 'S' ? (
        <g><R x={-24} y={-84} w={48} h={68} r={4} f={C.woodDark} /><R x={-20} y={-78} w={18.5} h={56} r={2} f={C.wood} /><R x={1.5} y={-78} w={18.5} h={56} r={2} f={C.wood} /><circle cx={-4.5} cy={-49} r={1.8} fill={C.brass} /><circle cx={4.5} cy={-49} r={1.8} fill={C.brass} /><R x={-27} y={-87} w={54} h={7} r={2} f="#5b3822" /><circle cx={-25} cy={-32} r={5} fill={PEAU} /><circle cx={25} cy={-32} r={5} fill={PEAU} /></g>
      ) : sens === 'N' ? (
        <g><R x={-24} y={-90} w={48} h={62} r={4} f="#5b3822" /><R x={-27} y={-93} w={54} h={7} r={2} f="#4a2d1a" /><path d="M-19,-54 Q0,-62 19,-54 L21,-16 Q0,-11 -21,-16 Z" fill={PULL} /><L d="M-19,-50 L-24,-40 M19,-50 L24,-40" c={PULL} w={8} />{[[-9, -62], [0, -60], [9, -62], [-6, -70], [6, -70]].map(([a, b]) => <circle key={a} cx={a} cy={b} r={7.5} fill={BOUCLE} />)}</g>
      ) : (
        <g transform={`scale(${cote} 1)`}><path d="M-22,-52 Q-8,-60 0,-50 L2,-16 Q-10,-11 -25,-16 Z" fill={PULL} /><Tete x={-13} y={-62} /><R x={-2} y={-84} w={24} h={67} r={3} f={C.wood} /><R x={13} y={-84} w={9} h={67} r={3} f={C.woodDark} /><R x={-5} y={-87} w={30} h={7} r={2} f="#5b3822" /><L d="M-10,-44 L8,-38" c={PULL} w={8} /><circle cx={11} cy={-37} r={5} fill={PEAU} /></g>
      )}
      <g transform={sens === 'E' || sens === 'O' ? `translate(${cote * 10} 0)` : sens === 'N' ? 'translate(0 -7)' : undefined}>{pile}</g>
      {guide ? <g className="mv-ondes" stroke={C.blue} strokeWidth={2.6} fill="none" strokeLinecap="round"><path d="M30,-66 q6,8 0,16" /><path d="M36,-71 q10,13 0,26" /><path d="M-30,-66 q-6,8 0,16" /><path d="M-36,-71 q-10,13 0,26" /></g> : null}
    </g>
  );
}

/** Large, on the pavement in front of the door: 178 × 318, the feet at the bottom. `children` stands inside. */
export function Armoire({ ouverte, butin, children }: { ouverte: boolean; butin: Butin[]; children?: React.ReactNode }) {
  let y = 26;
  return (
    <div className="mv-armoire" data-ouverte={ouverte || undefined}>
      <svg viewBox="0 0 178 360" aria-hidden="true">
        <g transform="translate(89 0)">{butin.map((b) => { const at = y; y -= HAUT[b] * 1.7; return <g key={b} transform={`translate(0 ${at + 16}) scale(1.7)`}>{BUTINS[b](0)}</g>; })}</g>
        <R x={0} y={42} w={178} h={18} r={5} f="#5b3822" /><R x={8} y={56} w={162} h={288} r={5} f={C.woodDark} /><R x={18} y={68} w={142} h={264} r={3} f="#2f1e12" /><L d="M20,82 h138" c={C.grey} w={4} />
        <path d="M38,82 l-8,10 h16 Z M140,82 l-8,10 h16 Z" fill="none" stroke={C.steel} strokeWidth={2.4} /><path d="M26,94 h24 l5,96 h-34 Z" fill={C.red} /><path d="M128,94 h24 l5,80 h-34 Z" fill={C.yellow} /><R x={14} y={340} w={22} h={18} r={4} f="#5b3822" /><R x={142} y={340} w={22} h={18} r={4} f="#5b3822" />
      </svg>
      <div className="mv-armoire__dedans">{children}</div>
      {(['g', 'd'] as const).map((c) => (
        <svg key={c} className="mv-battant" data-c={c} viewBox="0 0 74 272" aria-hidden="true"><R x={0} y={0} w={74} h={272} r={4} f={C.wood} /><R x={10} y={14} w={54} h={106} r={3} f={C.woodDark} o={0.4} /><R x={10} y={136} w={54} h={120} r={3} f={C.woodDark} o={0.4} /><circle cx={c === 'g' ? 66 : 8} cy={132} r={4.5} fill={C.brass} /></svg>
      ))}
    </div>
  );
}
