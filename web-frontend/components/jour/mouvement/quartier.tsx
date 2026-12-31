/** Le mouvement · the quarter from above, a little from the south: roofs, the fronts that look at you, the canal and its bridges. */
import React from 'react';

import { C, L, R } from '../decors/kit';
import { point } from './chemin';
import type { LieuId, Plan } from './types';

export const CARTE = { w: 400, h: 480 };
const X = [66, 200, 334];
const Y = [84, 186, 352, 456];
/** Where a crossing, or the middle of a street, lies on the paper. */
export const surCarte = (ou: string): [number, number] => {
  const [c, r] = point(ou);
  const at = (list: number[], v: number) => (list[Math.floor(v)] + list[Math.ceil(v)]) / 2;
  return [at(X, c), at(Y, r)];
};

const ROUTE = '#e9dfc8';
type Boutique = { nom: string; mur: string; store: [string, string]; encre?: string };
const BOUTIQUES: Partial<Record<LieuId, Boutique>> = {
  boulangerie: { nom: 'Boulangerie', mur: '#e6cfa8', store: [C.wood, C.yellow] }, boulangerie2: { nom: 'Boulangerie', mur: '#e6cfa8', store: [C.wood, C.yellow] },
  pharmacie: { nom: 'Pharmacie', mur: '#e3e8df', store: [C.green, C.cream] }, fleuriste: { nom: 'Fleurs', mur: '#efd9d0', store: [C.rose, C.cream] },
  mistral: { nom: 'Le Mistral', mur: C.green, store: [C.greenDark, C.green], encre: C.yellow },
};
/** The box a finger may hit, around the shop front. */
export const boite = (plan: Plan, lieu: LieuId): [number, number, number, number] => { const r = plan.rues.find((s) => s.lieu === lieu) as Plan['rues'][number]; const [x, y] = surCarte(`${r.de}-${r.a}`); return [x - 52, y - 78, 104, 68]; };

/** One house with its front to the street below: `y` is where the pavement begins. */
const Immeuble = ({ x, y, w, mur, toit, haut = 40, seed = 0 }: { x: number; y: number; w: number; mur: string; toit: string; haut?: number; seed?: number }) => (
  <g>
    <R x={x} y={y - haut - 22} w={w} h={26} r={3} f={toit} /><R x={x + 8 + seed * 7} y={y - haut - 29} w={7} h={13} f="#a4553f" /><R x={x + w - 20} y={y - haut - 27} w={7} h={11} f="#a4553f" />
    <R x={x} y={y - haut} w={w} h={haut} f={mur} />{Array.from({ length: Math.floor((w - 8) / 19) }, (_, i) => <R key={i} x={x + 8 + i * 19} y={y - haut + 7} w={9} h={12} r={1} f="#9fb0c4" />)}
  </g>
);
const Magasin = ({ x, y, b }: { x: number; y: number; b: Boutique }) => (
  <g>
    <Immeuble x={x - 48} y={y} w={96} haut={48} mur={b.mur} toit="#7f8ba3" />
    <R x={x - 42} y={y - 25} w={84} h={25} r={2} f="#f3dfa9" /><R x={x - 8} y={y - 22} w={16} h={22} f={b.store[0]} />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${x - 44 + i * 11},${y - 27} h11 v7 a5.5,5.5 0 0 1 -11,0 Z`} fill={b.store[i % 2]} />)}
    <R x={x - 46} y={y - 46} w={92} h={20} r={4} f={b.encre ? C.greenDark : C.cream} /><text x={x} y={y - 31} textAnchor="middle" fontFamily="AtelierSerif, EB Garamond, serif" fontStyle="italic" fontWeight={600} fontSize={b.nom.length > 9 ? 16 : 18} fill={b.encre ?? C.ink}>{b.nom}</text>
  </g>
);

export const Quartier = React.memo(function Quartier({ plan }: { plan: Plan }) {
  const eau = Y[1] + 48;
  const boutique = (de: string, a: string) => { const r = plan.rues.find((s) => s.de === de && s.a === a); return r?.lieu ? BOUTIQUES[r.lieu] : undefined; };
  return (
    <g>
      <R x={-300} y={-300} w={1000} h={1100} f="#d8cfa9" />
      <R x={-300} y={eau - 21} w={1000} h={42} f="#9dbfd0" /><R x={-300} y={eau - 25} w={1000} h={6} f={C.stone} /><R x={-300} y={eau + 19} w={1000} h={6} f={C.grey} />
      <g className="jr-water"><L d={`M20,${eau} h34 M112,${eau - 7} h26 M150,${eau + 8} h40 M250,${eau - 4} h34 M372,${eau + 6} h20 M-60,${eau + 4} h40 M440,${eau - 6} h40`} c="#c9dfe8" w={3} /></g>
      {/* the town goes on towards the north */}
      {[1, 2, 3, 4].map((k) => <L key={k} d={`M-120,${Y[0] - 98 * k + 8} H520`} c={ROUTE} w={22} />)}
      {[1, 2, 3, 4].flatMap((k) => [-24, 88, 222, 362].map((x, i) => <Immeuble key={`${k}${x}`} x={x} y={Y[0] - 98 * (k - 1) - 19 - (k > 1 ? 0 : 98)} w={i % 3 ? 90 : 62} mur={['#e2cfa6', '#eee2c6', '#ead9b4'][(i + k) % 3]} toit={['#9a8f86', '#8d9ab3'][(i + k) % 2]} haut={32} seed={(i + k) % 3} />))}
      {plan.rues.map((r) => {
        const [x1, y1] = surCarte(r.de); const [x2, y2] = surCarte(r.a);
        const pont = r.lieu === 'pont' || r.lieu === 'pont2';
        return <g key={`${r.de}${r.a}`}><L d={`M${x1},${y1} L${x2},${y2}`} c={ROUTE} w={34} />{pont ? <><R x={x1 - 24} y={eau - 34} w={48} h={68} r={4} f={C.stone} /><R x={x1 - 17} y={eau - 34} w={34} h={68} f={ROUTE} /><R x={x1 - 24} y={eau - 38} w={7} h={76} r={3} f={C.slate} /><R x={x1 + 17} y={eau - 38} w={7} h={76} r={3} f={C.slate} /></> : null}</g>;
      })}
      {plan.rues.map((r) => { const [x1, y1] = surCarte(r.de); const [x2, y2] = surCarte(r.a); return <path key={`${r.de}${r.a}`} d={`M${x1},${y1} L${x2},${y2}`} stroke={C.cream} strokeWidth={2.4} strokeDasharray="7 9" opacity={0.9} />; })}
      {[0, 1, 2, 3].flatMap((row) => [0, 1].map((col) => {
        const x = (X[col] + X[col + 1]) / 2; const y = Y[row] - 19;
        const b = boutique(`${col},${row}`, `${col + 1},${row}`);
        return b ? <Magasin key={`${row}${col}`} x={x} y={y} b={b} /> : <Immeuble key={`${row}${col}`} x={x - 45} y={y} w={90} mur={['#ead9b4', '#e2cfa6', '#eee2c6'][(row + col) % 3]} toit={['#8d9ab3', '#9a8f86'][(row + col) % 2]} haut={34} seed={col + row} />;
      }))}
      {[0, 1, 2, 3].flatMap((row) => [[-24, 62], [362, 62]].map(([x, w]) => <Immeuble key={`${row}${x}`} x={x} y={Y[row] - 19} w={w} mur={['#e2cfa6', '#eee2c6'][row % 2]} toit={['#9a8f86', '#8d9ab3'][row % 2]} haut={30} />))}
      {plan.rues.map((r) => {
        const [x, y] = surCarte(`${r.de}-${r.a}`);
        if (r.lieu === 'fontaine') return <g key="f" transform={`translate(${x} ${y + 8})`}><ellipse cx={0} cy={0} rx={17} ry={8} fill={C.grey} /><ellipse cx={0} cy={-3} rx={14} ry={6} fill="#9dbfd0" /><R x={-3} y={-22} w={6} h={20} r={2} f={C.stone} /><ellipse cx={0} cy={-22} rx={8} ry={3.4} fill={C.stone} /><L d="M0,-24 q-9,-8 -10,14 M0,-24 q9,-8 10,14" c="#c9dfe8" w={2.4} /></g>;
        if (r.lieu === 'kiosque') return <g key="k" transform={`translate(${x} ${y + 12})`}><R x={-13} y={-28} w={26} h={28} r={2} f={C.greenDark} /><R x={-9} y={-22} w={18} h={12} f="#f3dfa9" /><path d="M-18,-27 Q0,-46 18,-27 Z" fill={C.green} /><circle cx={0} cy={-39} r={3} fill={C.brass} /><L d="M-8,-6 h16" c={C.cream} w={2} /></g>;
        return null;
      })}
      {[[30, 186], [128, 188], [272, 188], [372, 186]].map(([x, y]) => <g key={`${x}${y}`}><L d={`M${x},${y + 10} v-10`} c={C.woodDark} w={4} /><circle cx={x} cy={y - 8} r={11} fill="#7fa08c" /></g>)}
    </g>
  );
});
