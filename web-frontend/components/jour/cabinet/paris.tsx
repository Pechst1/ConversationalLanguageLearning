/** Le cabinet · Paris seen from above and a little from the south, drawn like the quarter of the story: flat fills, no outline. And whoever moves in it. */
import React from 'react';

import { C, L, R } from '../decors/kit';
import { ETIRE, LIEU, VILLE, enY, glisse } from './ville';
import type { Jeton, LieuId } from './types';

const SERIF = 'AtelierSerif, EB Garamond, serif';
const ROUTE = '#e9dfc8';
const Maison = ({ x, y, w = 30, h = 18, m = 0 }: { x: number; y: number; w?: number; h?: number; m?: number }) => (
  <g><path d={`M${x - 2},${y - h} L${x + 4},${y - h - 11} H${x + w - 4} L${x + w + 2},${y - h} Z`} fill={['#8d9ab3', '#9a8f86', '#a67c6b'][m % 3]} /><R x={x} y={y - h} w={w} h={h} f={['#ead9b4', '#e2cfa6', '#eee2c6'][m % 3]} />{Array.from({ length: Math.floor((w - 6) / 10) }, (_, i) => <R key={i} x={x + 5 + i * 10} y={y - h + 5} w={4.6} h={7} f="#9fb0c4" />)}</g>
);
/** Where houses stand, row by row, left free for the places and the river. */
const MAISONS: Array<[number, number, number?, number?]> = [
  [30, 110], [76, 96], [122, 120], [168, 92], [214, 112], [262, 88], [308, 108], [356, 84], [404, 104], [452, 82], [500, 102], [548, 88],
  [52, 168], [104, 182], [152, 160], [204, 178], [252, 156], [448, 158], [440, 212], [556, 130],
  [60, 232], [112, 244], [160, 216], [212, 214], [-8, 200], [-10, 262],
  [212, 470], [262, 492], [312, 466], [360, 440], [352, 496], [404, 470], [452, 448], [500, 480], [548, 452], [110, 486], [160, 500], [560, 356],
];
const Plaque = ({ x, y, children, w }: { x: number; y: number; w: number; children: React.ReactNode }) => (
  <g><R x={x - w / 2} y={y - 18} w={w} h={25} r={6} f={C.cream} /><text x={x} y={y} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={600} fontSize={20.5} fill={C.ink}>{children}</text></g>
);

const DESSINS: Record<LieuId, React.ReactElement> = {
  versailles: <g />,
  champ: <g><R x={18} y={364} w={82} h={56} r={6} f="#a9bf8c" /><L d="M28,392 h62" c="#c4d3a8" w={4} />{[[34, 386], [58, 378], [82, 388]].map(([x, y]) => <path key={x} d={`M${x - 11},${y} L${x},${y - 17} L${x + 11},${y} Z`} fill="#ffffff" />)}</g>,
  invalides: <g><R x={106} y={366} w={88} h={34} r={2} f="#eee2c6" />{[114, 128, 164, 178].map((x) => <R key={x} x={x} y={374} w={7} h={12} f="#9fb0c4" />)}<path d="M104,366 L110,354 H190 L196,366 Z" fill="#8d9ab3" /><R x={138} y={338} w={24} h={62} f="#f6ecd2" /><path d="M137,339 Q137,314 150,312 Q163,314 163,339 Z" fill={C.brass} /><R x={148} y={302} w={4} h={11} f={C.brass} /><R x={144} y={382} w={12} h={18} r={5} f={C.slate} /></g>,
  district: <g><Maison x={232} y={398} w={34} h={26} m={2} /><Maison x={270} y={404} w={42} h={32} m={0} /></g>,
  hotel: <g><R x={332} y={184} w={92} h={42} r={2} f="#f0e4c4" />{[340, 355, 394, 409].map((x) => <R key={x} x={x} y={193} w={8} h={14} f="#9fb0c4" />)}<path d="M329,185 L338,170 H418 L427,185 Z" fill="#6f7f9e" /><R x={368} y={160} w={20} h={66} f="#f6ecd2" /><path d="M366,161 L378,142 L390,161 Z" fill="#6f7f9e" /><circle cx={378} cy={173} r={5.5} fill="#ffffff" /><L d="M378,173 v-3.4 M378,173 h2.6" c={C.ink} w={1.2} /><R x={371} y={208} w={14} h={18} r={6} f={C.woodDark} /></g>,
  epicier: <g><Maison x={264} y={254} w={62} h={42} m={1} /><R x={270} y={232} w={50} h={22} r={2} f="#f3dfa9" />{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${267 + i * 9.4},${229} h9.4 v5 a4.7,4.7 0 0 1 -9.4,0 Z`} fill={i % 2 ? C.cream : C.red} />)}</g>,
  arsenal: <g><R x={448} y={338} w={88} h={28} r={2} f="#dcc9a0" /><path d="M445,339 L452,327 H532 L539,339 Z" fill="#8a6a54" />{[456, 472, 504, 520].map((x) => <R key={x} x={x} y={345} w={8} h={10} f="#7e8ba0" />)}<path d="M484,366 V350 Q491,342 498,350 V366 Z" fill={C.woodDark} /></g>,
  bastille: (
    <g>
      <ellipse cx={531} cy={246} rx={52} ry={10} fill="#9dbfd0" />
      {[487, 513, 539, 565].map((x, i) => <g key={x}><R x={x - 1} y={186} w={20} h={58} f={i % 2 ? '#a79f8e' : '#b3ab99'} /></g>)}
      <R x={492} y={196} w={80} h={48} f="#bdb5a3" />
      {[484, 510, 536, 562].map((x) => <g key={x}><path d={`M${x},186 h24 v58 a12,5 0 0 1 -24,0 Z`} fill="#c9c2b2" /><path d={`M${x + 16},186 h8 v60 q-4,2 -8,2.6 Z`} fill="#b3ab99" />{[0, 8, 16].map((d) => <R key={d} x={x + d} y={179} w={6} h={9} f="#c9c2b2" />)}<R x={x + 9} y={204} w={3.4} h={10} r={1.6} f={C.slate} /></g>)}
      <R x={524} y={222} w={14} h={24} r={6} f={C.woodDark} />
    </g>
  ),
};
const LARGE: Record<LieuId, number> = { versailles: 124, champ: 136, invalides: 92, district: 112, hotel: 136, epicier: 84, arsenal: 80, bastille: 86 };
const PLAQUE: Record<LieuId, [number, number]> = { versailles: [62, 502], champ: [74, 464], invalides: [150, 294], district: [272, 358], hotel: [386, 132], epicier: [282, 184], arsenal: [492, 318], bastille: [540, 148] };

export const Paris = React.memo(function Paris({ lieux, noms }: { lieux: LieuId[]; noms: Record<LieuId, string> }) {
  const eau = 'M640,452 C560,436 520,420 462,388 C420,364 396,322 344,304 C296,288 262,262 212,262 C150,262 96,288 40,318 C10,334 -40,360 -80,392';
  return (
    <g>
      <R x={-400} y={-500} w={1400} h={1600} f="#cfc79b" />
      <g transform={`translate(0 ${enY(0)}) scale(1 ${ETIRE})`}>
      <path d="M-20,150 Q40,60 180,52 Q330,30 470,48 Q600,64 640,170 Q660,300 620,420 Q560,540 380,528 Q200,548 70,500 Q-50,470 -50,320 Q-50,210 -20,150 Z" fill="#dfd5b2" />
      {/* the big ways: out to Versailles, and Saint-Antoine past the Bastille */}
      <L d="M14,470 L62,430 L150,412 L272,408 L290,322 L342,272 M150,412 L186,296 L228,250 L300,262 L342,272 L448,258 L530,250 L680,262 M342,272 L376,232 M342,272 L436,340 L492,372 L530,250 M-90,520 L14,470" c={ROUTE} w={15} />
      <L d="M228,250 L196,60 M376,232 L352,44 M448,258 L470,60 M272,408 L286,540 M492,372 L460,540" c={ROUTE} w={9} />
      <path d={eau} fill="none" stroke="#9dbfd0" strokeWidth={34} strokeLinecap="round" />
      <g className="jr-water"><L d="M70,304 h20 M150,276 h22 M232,266 h16 M420,352 h18 M520,414 h22 M560,428 h16" c="#c9dfe8" w={3} /></g>
      {/* the island, and the bridges */}
      <path d="M292,298 Q318,282 352,308 Q374,328 366,334 Q330,330 292,298 Z" fill="#dfd5b2" />
      <g><R x={326} y={296} w={20} h={16} f="#eee2c6" /><R x={326} y={284} w={7} h={22} f="#f6ecd2" /><R x={336} y={284} w={7} h={22} f="#f6ecd2" /></g>
      <L d="M178,322 L196,272 M286,346 L292,306 M332,298 L346,272" c={C.stone} w={19} /><L d="M178,322 L196,272 M286,346 L292,306 M332,298 L346,272" c={ROUTE} w={12} />
      </g>
      {MAISONS.map(([x, y, w, h], i) => <Maison key={`${x}${y}`} x={x} y={enY(y)} w={w ?? 26 + (i * 7) % 12} h={h ?? 15 + (i * 5) % 8} m={i} />)}
      {lieux.map((id) => <g key={id} transform={`translate(0 ${glisse(id)})`}>{DESSINS[id]}</g>)}
      {lieux.map((id) => <Plaque key={id} x={PLAQUE[id][0]} y={PLAQUE[id][1] + glisse(id)} w={LARGE[id]}>{noms[id]}</Plaque>)}
    </g>
  );
});

// ---- whoever moves ---------------------------------------------------------------------------------

const PEAU = ['#e7b894', '#c98f6a', '#f0cdb0'];
const Bonhomme = ({ x, y = 0, habit, chapeau, peau = 0, arme }: { x: number; y?: number; habit: string; chapeau: string; peau?: number; arme?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    {arme ? <L d="M7,-2 L11,-44" c={C.woodDark} w={2.6} /> : null}
    <L d="M-3,-10 V-1 M3,-10 V-1" c="#f6ecd2" w={4} /><path d="M-7,-27 Q0,-31 7,-27 L8,-8 Q0,-5 -8,-8 Z" fill={habit} />
    <circle cx={0} cy={-34} r={6} fill={PEAU[peau % 3]} /><path d="M-10,-36 Q0,-47 10,-36 Q0,-40 -10,-36 Z" fill={chapeau} />
  </g>
);
const Tonneau = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><path d="M-8,-19 Q-11,-9 -8,0 H8 Q11,-9 8,-19 Z" fill={C.wood} /><L d="M-9,-14 H9 M-9,-5 H9" c={C.ink} w={2} /><ellipse cx={0} cy={-19} rx={8} ry={2.6} fill={C.woodLight} /></g>;

/** Each stands with its feet at 0,0. */
export const JETONS: Record<Jeton, React.ReactElement> = {
  humbert: <g className="cb-jambes"><ellipse cx={0} cy={0} rx={11} ry={3.4} fill={C.ink} opacity={0.2} /><g transform="scale(1.28)"><Bonhomme x={0} habit={C.red} chapeau={C.ink} arme /><circle cx={6} cy={-39} r={2.4} fill={C.blue} /></g></g>,
  foule: <g className="cb-jambes">{[[-26, -4, '#5d6e35', '#6b4428'], [-10, -9, '#8a5a32', C.ink], [8, -8, '#6b6560', C.redDark], [24, -3, '#1d3a8a', '#6b4428'], [-18, 7, '#a59e8f', C.ink], [0, 8, '#9c2411', '#5b3822'], [18, 7, '#2c6a5d', C.ink]].map(([x, y, h, c], i) => <Bonhomme key={i} x={x as number} y={y as number} habit={h as string} chapeau={c as string} peau={i} arme={i % 3 === 0} />)}</g>,
  soldats: <g className="cb-jambes">{[-18, 0, 18].map((x, i) => <Bonhomme key={x} x={x} y={i % 2 ? 3 : 0} habit={C.navy} chapeau="#ffffff" peau={i} arme />)}</g>,
  poudre: <g><Tonneau x={-12} y={0} /><Tonneau x={10} y={1} /><Tonneau x={-1} y={8} /></g>,
  fusils: <g>{[-10, -4, 2, 8].map((x, i) => <g key={x}><L d={`M${x},0 L${x + 5 - i * 3},-38`} c={C.slate} w={2.6} /><L d={`M${x},0 L${x + 2 - i},-15`} c={C.wood} w={5} /></g>)}<L d="M-10,-18 H10" c={C.brass} w={2.6} /></g>,
  balles: <g>{[[-7, 0], [0, 0], [7, 0], [-3.5, -6], [3.5, -6], [0, -12]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={4} fill={C.slate} />)}</g>,
  canons: <g>{[-26, 26].map((x) => <g key={x} transform={`translate(${x} 0)`}><L d="M-4,-7 L-16,-10" c={C.ink} w={6} /><circle cx={0} cy={-4} r={5} fill={C.woodDark} /><circle cx={0} cy={-4} r={2} fill={C.woodLight} /></g>)}</g>,
};
export { LIEU, VILLE };
