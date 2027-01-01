/** Le cabinet · what a grocer of 1789 has on his shelves, and his shop. Each thing stands on 0,0 and is about sixty wide. */
import React from 'react';

import { C, L, R } from '../decors/kit';
import type { ArticleId } from './types';

const SERIF = 'AtelierSerif, EB Garamond, serif';
export const ARTICLES: Record<ArticleId, React.ReactElement> = {
  chandelle: <g><path d="M-16,0 h32 l-4,-7 h-24 Z" fill={C.brass} /><R x={-6} y={-52} w={12} h={46} r={4} f="#fbf3dc" /><path d="M6,-46 q5,5 3,13 q-2,4 -4,0 Z" fill="#fbf3dc" /><L d="M0,-52 v-6" c={C.ink} w={2} /><path d="M0,-72 Q8,-61 0,-56 Q-8,-61 0,-72 Z" fill={C.yellow} /></g>,
  savon: <g><path d="M-27,-22 L-19,-30 H29 L29,-8 L21,0 H-27 Z" fill="#9fb58a" /><R x={-27} y={-22} w={48} h={22} r={2} f="#b6c9a2" /><path d="M-27,-22 L-19,-30 H29 L21,-22 Z" fill="#cad9ba" /><text x={-3} y={-6} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={13} fill="#5d6e35">savon</text></g>,
  oeuf: <g><path d="M-17,-12 q-15,-3 -15,8 q32,9 64,0 q0,-11 -15,-8 Z" fill="#b9875a" />{[[-14, -12], [0, -15], [14, -12]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={9.5} ry={12.5} fill="#f6e3cb" />)}<path d="M-32,-4 q32,11 64,0 q-4,6 -32,6 q-28,0 -32,-6 Z" fill="#8a5a32" /></g>,
  brioche: <g><path d="M-28,-22 h56 l-7,22 h-42 Z" fill="#b06a2c" />{[-20, -7, 7, 20].map((x) => <circle key={x} cx={x} cy={-25} r={10} fill="#d08a3e" />)}<circle cx={0} cy={-40} r={13} fill="#dd9b4c" /><path d="M-7,-45 q5,-5 11,-2" stroke="#f0c07c" strokeWidth={3} fill="none" strokeLinecap="round" /></g>,
  fromage: <g><path d="M-34,-24 Q0,-36 34,-24 V-5 Q0,7 -34,-5 Z" fill="#d9a83c" /><path d="M-34,-24 Q0,-36 34,-24 Q0,-12 -34,-24 Z" fill="#efcb68" /><path d="M2,-19 L34,-24 V-5 L2,1 Z" fill="#f6df93" />{[[12, -12, 3], [24, -14, 4], [18, -6, 2.4]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#d9a83c" />)}</g>,
  marteau: <g><L d="M-28,-5 L16,-31" c={C.wood} w={8} /><path d="M6,-46 L32,-16 L22,-8 L-4,-38 Z" fill={C.slate} /><path d="M6,-46 L10,-50 L36,-20 L32,-16 Z" fill="#8a847a" /></g>,
  casserole: <g><path d="M-26,-28 H18 V-8 Q18,0 8,0 H-16 Q-26,0 -26,-8 Z" fill="#b5673a" /><ellipse cx={-4} cy={-28} rx={22} ry={5.5} fill="#7c4020" /><L d="M18,-23 L40,-31" c="#6b4428" w={6} /><L d="M-19,-18 v10" c="#d98e60" w={4} /></g>,
  pois: <g><path d="M-22,0 Q-27,-28 -13,-35 H13 Q27,-28 22,0 Z" fill="#d6c4a0" /><path d="M-15,-35 Q0,-27 15,-35 Q0,-46 -15,-35 Z" fill="#8fa35a" />{[[-8, -37], [0, -39], [8, -37], [-3, -34], [4, -34]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={3.6} fill="#a9bd6e" />)}{[[26, -3], [33, -3], [-29, -3]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={3.6} fill="#8fa35a" />)}<text x={0} y={-11} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={14} fill="#6b4428">pois</text></g>,
  raisins: <g><path d="M-26,-16 h52 q-3,16 -18,16 h-16 q-15,0 -18,-16 Z" fill="#e8dcc0" />{[[-16, -18], [-8, -21], [0, -22], [8, -21], [16, -18], [-4, -27], [5, -27]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={5.4} ry={4} fill="#5a2f3c" />)}</g>,
  clous: <g>{[[-22, -4, 12], [-8, -2, -8], [5, -5, 24], [18, -3, -14], [-2, -11, 62], [12, -12, -48]].map(([x, y, a]) => <g key={`${x}${a}`} transform={`translate(${x} ${y}) rotate(${a})`}><L d="M-9,0 H9" c="#6b6560" w={3.2} /><path d="M9,-2 L15,0 L9,2 Z" fill="#6b6560" /><R x={-12} y={-4.4} w={3.6} h={8.8} r={1.4} f="#4a4438" /></g>)}</g>,
};
/** Where each stands on the shelves; the nails are in the drawer. */
const RAYON: Array<[ArticleId, number, number]> = [['savon', 48, 92], ['chandelle', 106, 92], ['fromage', 54, 174], ['oeuf', 110, 250], ['casserole', 42, 250], ['brioche', 330, 92], ['raisins', 392, 92], ['pois', 332, 174], ['marteau', 392, 174]];
export const BOUTIQUE = { w: 430, h: 420, comptoir: 322 };

export const Fond = () => (
  <g>
    <R x={-300} y={-700} w={1030} h={1120} f="#d9b98a" /><R x={-300} y={196} w={1030} h={230} f="#b98d5c" />
    {[-230, -130, -30, 458, 558].map((x) => <L key={x} d={`M${x},-700 V420`} c="#cda975" w={3} />)}
    {/* beams, and what hangs from them */}
    <R x={-300} y={2} w={1030} h={18} f={C.woodDark} /><L d="M150,20 V44 M172,20 V38" c={C.slate} w={2} /><path d="M141,44 q9,-8 18,0 l-3,34 q-6,7 -12,0 Z" fill="#8c3a2a" /><path d="M165,38 q7,-6 14,0 l-2,26 q-5,6 -10,0 Z" fill="#a0503a" />
    {/* the window on to the square */}
    <R x={176} y={-250} w={80} h={120} f="#c9d7e6" />
    {/* shelves */}
    {[92, 174, 250].map((y) => <g key={y}><R x={8} y={y} w={128} h={8} r={2} f={C.woodDark} /><R x={296} y={y} w={128} h={8} r={2} f={C.woodDark} /></g>)}
    <L d="M8,52 V320 M136,52 V320 M296,52 V320 M424,52 V320" c={C.wood} w={7} />
    {RAYON.map(([id, x, y]) => <g key={id} transform={`translate(${x} ${y}) scale(0.82)`}>{ARTICLES[id]}</g>)}
    {/* the drawers */}
    {[0, 1].map((i) => <g key={i}><R x={302 + i * 60} y={204} w={56} h={40} r={3} f={C.wood} /><circle cx={330 + i * 60} cy={232} r={4} fill={C.brass} /><R x={312 + i * 60} y={210} w={36} h={13} r={2} f={C.cream} /></g>)}
  </g>
);
export const Comptoir = () => (
  <g>
    <R x={-300} y={BOUTIQUE.comptoir} w={1030} h={120} f={C.wood} /><R x={-300} y={BOUTIQUE.comptoir} w={1030} h={15} f={C.woodLight} /><R x={-300} y={BOUTIQUE.comptoir + 15} w={1030} h={5} f={C.woodDark} o={0.5} />
    {[-160, -20, 120, 260, 400, 540].map((x) => <R key={x} x={x} y={BOUTIQUE.comptoir + 32} w={118} h={80} r={4} f={C.woodDark} o={0.32} />)}
    {/* the customer's gun leans there */}
    <g transform="translate(378 420) rotate(-13)"><L d="M0,0 V-214" c={C.slate} w={7} /><L d="M0,0 V-108" c={C.woodDark} w={12} /><R x={-5} y={-112} w={10} h={6} f={C.brass} /><path d="M-6,0 L-16,46 H14 L7,0 Z" fill={C.woodDark} /></g>
  </g>
);
/** Over the figure, in its own measure (200 × 420): an apron and a cap, and a nobleman is a grocer. */
export const Tablier = () => (
  <svg className="cb-tablier" viewBox="0 0 200 420" aria-hidden="true"><path d="M70,196 Q100,206 130,196 L136,262 Q152,268 154,420 H46 Q48,268 64,262 Z" fill="#efe6d2" /><path d="M70,196 L62,166 M130,196 L138,166" stroke="#efe6d2" strokeWidth={6} /><path d="M52,268 Q100,280 148,268" stroke="#d8cdb6" strokeWidth={5} fill="none" /><R x={78} y={296} w={44} h={30} r={6} f="#e2d7bd" /></svg>
);
