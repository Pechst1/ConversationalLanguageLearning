/** Le cabinet · what can be bought: the grocer's things and a few more. Each stands on 0,0 and is about sixty wide. */
import React from 'react';

import { C, L, R } from '../decors/kit';
import { ARTICLES } from './articles';
import type { ObjetId } from './types';

/** The prison in small: two towers, a wall and a gate. */
const Tours = ({ f }: { f: string }) => <g><R x={-26} y={-34} w={15} h={34} r={2} f={f} /><R x={11} y={-34} w={15} h={34} r={2} f={f} /><R x={-13} y={-25} w={26} h={25} f={f} />{[-26, -17, 11, 20].map((x) => <R key={x} x={x} y={-39} w={6} h={6} f={f} />)}<path d="M-6,0 V-9 Q0,-16 6,-9 V0 Z" fill={C.ink} opacity={0.6} />{[-19, 18].map((x) => <R key={x} x={x - 1.5} y={-24} w={3} h={8} f={C.ink} o={0.5} />)}</g>;
export const OBJETS: Record<ObjetId, React.ReactElement> = {
  ...ARTICLES,
  pain: <g><path d="M-34,-4 Q-36,-26 0,-28 Q36,-26 34,-4 Q0,4 -34,-4 Z" fill="#b9793a" /><path d="M-30,-10 Q-28,-24 0,-25 Q28,-24 30,-10 Q0,-16 -30,-10 Z" fill="#d49a55" /><L d="M-15,-21 L-8,-13 M-1,-23 L5,-14 M13,-21 L18,-13" c="#f0cf98" w={3} /></g>,
  lait: <g><path d="M-17,0 Q-25,-22 -12,-36 L-14,-48 H14 L12,-36 Q25,-22 17,0 Z" fill="#d8e0e6" /><ellipse cx={0} cy={-48} rx={14} ry={4} fill="#fffdf6" /><path d="M17,-38 Q34,-36 30,-20 Q27,-10 19,-10" fill="none" stroke="#d8e0e6" strokeWidth={5} /><L d="M-15,-24 H16" c={C.blue} w={3} /></g>,
  vin: <g><path d="M-9,0 V-32 Q-9,-38 -4,-42 V-56 H4 V-42 Q9,-38 9,-32 V0 Z" fill="#2f4a35" /><R x={-5} y={-60} w={10} h={7} r={2} f="#b9875a" /><path d="M16,0 H32 M24,0 V-12 M16,-28 H32 L30,-16 Q24,-9 18,-16 Z" stroke="#8a7a5c" strokeWidth={2} fill="#7a1f2c" /></g>,
  bois: <g>{[[-20, -7, 0], [0, -7, 4], [20, -7, -3], [-10, -20, 2], [10, -20, -4], [0, -32, 3]].map(([x, y, a]) => <g key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${a})`}><circle r={9.5} fill="#7a5233" /><circle r={6.8} fill="#d9b27c" /><circle r={3.4} fill="none" stroke="#b08550" strokeWidth={1.6} /></g>)}<L d="M-31,-12 Q0,-46 31,-12" c="#8a7a5c" w={2.6} /></g>,
  sel: <g><path d="M-22,0 Q-28,-22 -12,-32 L-15,-41 H15 L12,-32 Q28,-22 22,0 Z" fill="#e8dcc0" /><L d="M-12,-32 H12" c="#b9875a" w={4} /><text x={0} y={-10} textAnchor="middle" fontFamily="AtelierSerif, EB Garamond, serif" fontStyle="italic" fontSize={17} fill="#4a4438">sel</text></g>,
  chaussures: <g>{[[-15, -3], [9, 0]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M-15,-22 H-1 L2,-13 Q18,-11 21,-2 L20,0 H-15 Z" fill="#3a2d25" /><R x={-15} y={-3} w={9} h={6} f="#1c1611" /><R x={-3} y={-15} w={8} h={6} r={1.5} f={C.brass} /></g>)}</g>,
  viande: <g><path d="M-26,-8 Q-32,-28 -8,-31 Q20,-33 26,-16 Q28,0 4,0 Q-18,1 -26,-8 Z" fill="#b04a3c" /><path d="M-26,-8 Q-32,-28 -8,-31 Q6,-32 14,-28 Q-10,-27 -18,-15 Q-20,-9 -14,-3 Q-22,-4 -26,-8 Z" fill="#f0dcc4" /><circle cx={6} cy={-15} r={5} fill="#f0dcc4" /><circle cx={6} cy={-15} r={2.2} fill="#d9b9a0" /></g>,
  chambre: <g><R x={-32} y={-16} w={64} h={11} r={2} f="#8a5a32" /><R x={-34} y={-34} w={6} h={34} r={2} f="#6b4428" /><R x={28} y={-26} w={6} h={26} r={2} f="#6b4428" /><path d="M-28,-16 Q-26,-27 -12,-25 Q4,-29 28,-24 V-16 Z" fill="#7f9bd0" /><R x={-27} y={-28} w={18} h={11} r={4} f="#f8f3e8" /></g>,
  maquette: <g><path d="M-32,0 H32 L27,-6 H-27 Z" fill={C.stone} /><g transform="translate(0 -5)"><Tours f="#a79f8e" /></g></g>,
  medaille: <g><path d="M-11,-54 L0,-34 L11,-54 Z" fill={C.blue} /><path d="M-4,-54 L0,-46 L4,-54 Z" fill={C.red} /><circle cx={0} cy={-19} r={19} fill="#6b6560" /><circle cx={0} cy={-19} r={15.5} fill="#8a847a" /><g transform="translate(0 -11) scale(0.44)"><Tours f="#4a4438" /></g></g>,
  encrier: <g><R x={-28} y={-8} w={56} h={8} r={2} f="#8d8677" /><path d="M-15,-8 L-12,-28 H12 L15,-8 Z" fill="#a79f8e" /><ellipse cx={0} cy={-28} rx={12} ry={4} fill={C.ink} /><path d="M6,-28 Q14,-48 31,-60 Q28,-42 11,-28 Z" fill="#f8f3e8" /><L d="M7,-27 Q16,-44 29,-58" c="#c9c2b2" w={1.8} /></g>,
  domino: <g>{[[-17, -7, -8, 2], [14, -6, 9, 3], [-2, -24, 4, 1]].map(([x, y, a, n]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><R x={-15} y={-8} w={30} h={16} r={3} f="#8d8677" /><L d="M0,-6 V6" c="#4a4438" w={1.6} />{Array.from({ length: n as number }, (_, i) => <circle key={i} cx={-10 + i * 3.4} cy={-3 + i * 3} r={1.7} fill={C.ink} />)}<circle cx={8} cy={0} r={1.7} fill={C.ink} /></g>)}</g>,
  eventail: <g><path d="M0,-2 L-34,-30 Q0,-62 34,-30 Z" fill="#f4e6c6" /><path d="M-34,-30 Q0,-62 34,-30 L29,-26 Q0,-52 -29,-26 Z" fill={C.red} />{[-24, -12, 0, 12, 24].map((x) => <L key={x} d={`M0,-2 L${x},${-44 + Math.abs(x) * 0.34}`} c="#b9875a" w={1.8} />)}<g transform="translate(0 -22) scale(0.36)"><Tours f="#6b6560" /></g><circle cx={0} cy={-2} r={3} fill={C.brass} /></g>,
  cle: <g><circle cx={-20} cy={-16} r={12} fill="none" stroke="#5a544c" strokeWidth={6} /><L d="M-8,-16 H30 M30,-16 V-3 M20,-16 V-6" c="#5a544c" w={6} /></g>,
  pierre: <g><path d="M-30,0 L-33,-18 L-20,-32 L10,-34 L30,-22 L32,-3 L26,0 Z" fill="#a79f8e" /><path d="M-33,-18 L-20,-32 L10,-34 L2,-20 L-24,-15 Z" fill="#c9c2b2" /><path d="M2,-20 L10,-34 L30,-22 L32,-3 L26,0 L8,0 Z" fill="#8d8677" /></g>,
  papier: <g><path d="M-22,0 V-46 H14 L23,-37 V0 Z" fill="#f7efdb" /><path d="M14,-46 L23,-37 H14 Z" fill="#d6c4a0" /><L d="M-15,-36 H6 M-15,-28 H15 M-15,-20 H13" c="#8a7a5c" w={2.4} /><circle cx={11} cy={-8} r={6} fill={C.red} /></g>,
};
export const Objet = ({ id }: { id: ObjetId }) => <svg viewBox="-42 -76 84 84" aria-hidden="true"><ellipse cx={0} cy={1} rx={32} ry={4} fill={C.ink} opacity={0.14} />{OBJETS[id]}</svg>;
