/** Le jour · what stands on Marin's table, drawn in 64 × 64. */
import React from 'react';
import type { ReactElement } from 'react';

import { C, L, R } from './decors/kit';

const farine = () => (
  <g>
    <path d="M14,16 L50,16 L54,58 Q54,61 50,61 L14,61 Q10,61 10,58 Z" fill="#efe0bd" />
    <path d="M14,16 L18,6 L46,6 L50,16 Z" fill="#d9c392" />
    <R x={18} y={28} w={28} h={24} r={4} f="#ffffff" />
    <L d="M32,49 L32,34 M32,40 q-7,-1 -8,-7 M32,40 q7,-1 8,-7 M32,46 q-7,-1 -8,-7 M32,46 q7,-1 8,-7" c={C.brass} w={2.6} />
  </g>
);
const sucre = () => (
  <g>
    <path d="M8,40 h48 l-5,18 q-1,3 -4,3 h-30 q-3,0 -4,-3 Z" fill={C.blue} />
    <g fill="#ffffff" stroke="#d5dbe4" strokeWidth={1.6}><rect x={12} y={26} width={16} height={16} rx={2} /><rect x={30} y={27} width={16} height={16} rx={2} transform="rotate(8 38 35)" /><rect x={21} y={12} width={16} height={16} rx={2} transform="rotate(-7 29 20)" /></g>
    <R x={6} y={38} w={52} h={7} r={3} f="#2c4ba5" />
  </g>
);
const oeufs = () => (
  <g>
    <path d="M24,56 Q8,56 9,38 Q11,17 24,16 Q37,17 39,38 Q40,56 24,56 Z" fill="#f2d3a8" />
    <path d="M44,59 Q30,59 31,44 Q33,27 44,26 Q55,27 57,44 Q58,59 44,59 Z" fill="#fbf1de" />
    <path d="M17,28 q2,-6 7,-7 M38,37 q1,-5 5,-6" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" fill="none" />
  </g>
);
const lait = () => (
  <g>
    <path d="M24,6 h16 v12 q8,6 8,16 v22 q0,5 -5,5 h-22 q-5,0 -5,-5 v-22 q0,-10 8,-16 Z" fill="#dfe9ee" />
    <path d="M16,36 h32 v20 q0,5 -5,5 h-22 q-5,0 -5,-5 Z" fill="#ffffff" />
    <R x={22} y={3} w={20} h={8} r={3} f={C.blue} />
    <path d="M21,40 v14" stroke="#e7edf0" strokeWidth={4} strokeLinecap="round" />
  </g>
);
const beurre = () => (
  <g>
    <path d="M10,34 L42,26 L56,34 L56,50 L24,58 L10,50 Z" fill="#f0c64a" />
    <path d="M10,34 L42,26 L56,34 L24,42 Z" fill="#ffe08a" />
    <path d="M24,42 L56,34 L56,50 L24,58 Z" fill="#e6b52e" />
    <path d="M10,34 L24,42 L24,58 L10,50 Z" fill="#cfe0e8" /><path d="M10,34 L20,31.5 L34,39.5 L24,42 Z" fill="#e6f0f4" /><path d="M24,42 L34,39.5 L34,55.5 L24,58 Z" fill="#b7ccd6" />
    <path d="M44,22 q10,-9 14,-2" stroke="#ffe08a" strokeWidth={5} strokeLinecap="round" fill="none" />
  </g>
);
const pruneaux = () => (
  <g>
    {[[21, 41, -18], [42, 45, 14], [32, 25, 6]].map(([x, y, a]) => (
      <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><ellipse rx={16} ry={11.5} fill="#3a1d2a" /><path d="M-10,-2 q10,-7 20,0 M-7,5 q8,-4 14,0" stroke="#6a3a4e" strokeWidth={2.2} fill="none" strokeLinecap="round" /></g>
    ))}
  </g>
);
const sel = () => (
  <g>
    <path d="M18,22 h28 l5,34 q0,5 -5,5 h-28 q-5,0 -5,-5 Z" fill="#eef4f6" />
    <path d="M15.5,40 h33 l2,16 q0,5 -5,5 h-28 q-5,0 -4,-5 Z" fill="#ffffff" />
    <path d="M16,24 q0,-18 16,-18 q16,0 16,18 Z" fill={C.stone} />
    {[[25, 15], [32, 12], [39, 15], [28, 20], [36, 20]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={1.8} fill={C.ink} />)}
    <text x={32} y={54} textAnchor="middle" fontSize={15} fontWeight={800} fill={C.blue} fontFamily="AtelierSans, sans-serif">S</text>
  </g>
);
const ail = () => (
  <g>
    <path d="M32,6 q-2,12 -8,17 Q8,30 9,44 Q11,59 32,59 Q53,59 55,44 Q56,30 40,23 q-5,-6 -5,-17 Z" fill="#f6efe6" />
    <path d="M30,24 Q19,40 26,58 M35,24 Q46,40 38,58 M23,26 Q10,40 15,53" stroke="#d9c3cf" strokeWidth={2.6} fill="none" strokeLinecap="round" />
    <path d="M27,59 q5,4 10,0" stroke="#b9a27c" strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>
);
const fromage = () => (
  <g>
    <path d="M6,40 L48,18 Q58,24 58,36 L58,54 L6,54 Z" fill="#f3b93a" />
    <path d="M6,40 L48,18 Q58,24 58,36 Z" fill="#ffdc7a" />
    <circle cx={22} cy={47} r={4} fill="#d99a1e" /><circle cx={42} cy={45} r={5.5} fill="#d99a1e" /><circle cx={38} cy={29} r={3} fill="#e8b545" />
  </g>
);

export const INGREDIENTS: Record<string, { Art: () => ReactElement }> = {
  farine: { Art: farine }, sucre: { Art: sucre }, oeufs: { Art: oeufs }, lait: { Art: lait }, beurre: { Art: beurre }, pruneaux: { Art: pruneaux }, sel: { Art: sel }, ail: { Art: ail }, fromage: { Art: fromage },
};
