/* Rue de Lancry, five minutes from the Mistral: the house with the open door, and Lucien's studio on the third floor. */
import React from 'react';

import { C, Cup, Houses, L, Lamp, Plant, R, Steam } from './kit';
import type { Decor } from './kit';

type Lit = { night?: boolean };

const Arbre = ({ x, y, s = 1, c = '#5d8a4a' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-5,0 L-3,-60 L3,-60 L5,0 Z" fill={C.woodDark} />
    <path d="M0,-150 C-34,-150 -52,-120 -42,-98 C-62,-84 -48,-50 -20,-54 C-8,-44 12,-44 22,-54 C50,-50 60,-84 42,-98 C52,-122 32,-150 0,-150 Z" fill={c} />
    <path d="M-24,-112 q8,-14 22,-14 M4,-80 q12,2 20,-8" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={0.22} />
  </g>
);
/** The iron footbridge, from one bank to the other. */
const Passerelle = ({ x, y, w, c = '#2f5a52' }: { x: number; y: number; w: number; c?: string }) => {
  const h = w * 0.3;
  return (
    <g>
      <path d={`M${x},${y} Q${x + w / 2},${y - h * 1.5} ${x + w},${y}`} fill="none" stroke={c} strokeWidth={Math.max(4, w * 0.035)} strokeLinecap="round" />
      <path d={`M${x},${y - h * 0.32} Q${x + w / 2},${y - h * 1.82} ${x + w},${y - h * 0.32}`} fill="none" stroke={c} strokeWidth={Math.max(2, w * 0.014)} strokeLinecap="round" />
      {[0.1, 0.22, 0.36, 0.5, 0.64, 0.78, 0.9].map((t) => {
        const top = y - 2 * t * (1 - t) * h * 1.5;
        return <L key={t} d={`M${x + w * t},${top} L${x + w * t},${top - h * 0.32}`} c={c} w={Math.max(1.6, w * 0.01)} />;
      })}
    </g>
  );
};

/* ---- the street: water on the left, the house on the right, and its door is open ---- */
function LancryBack({ night }: Lit) {
  const wall = night ? '#3a4a80' : '#ecd5ae';
  const shade = night ? '#2f3d6d' : '#dcc195';
  const win = night ? '#16255a' : '#8fa6bd';
  return (
    <g>
      <R x={0} y={0} w={720} h={420} f={night ? C.night : C.skyLight} />
      {night ? <circle cx={92} cy={58} r={20} fill="#f8f3e8" /> : null}
      <Houses x={0} y={96} w={330} h={170} night={night} seed={6} />
      <R x={0} y={258} w={330} h={84} f={night ? '#1b3a55' : '#5d9099'} />
      {[272, 292, 316].map((y, i) => <path key={y} d={`M${20 + i * 34},${y} q12,-4 24,0 t24,0 t24,0`} fill="none" stroke={night ? '#f3c318' : '#ffffff'} strokeWidth={3} strokeLinecap="round" opacity={night ? 0.5 : 0.45} />)}
      <Passerelle x={26} y={276} w={236} c={night ? '#0f1d47' : '#2f5a52'} />
      <Arbre x={36} y={330} s={1.1} c={night ? '#24443f' : '#5d8a4a'} />
      <Arbre x={290} y={330} s={1} c={night ? '#24443f' : '#6d9a50'} />
      <R x={0} y={332} w={720} h={88} f={night ? '#3a4a78' : '#cdbf9f'} />
      <R x={0} y={332} w={330} h={8} f={night ? '#4a5b8c' : '#e3d7ba'} />
      {[358, 386].map((y) => <L key={y} d={`M0,${y} L720,${y}`} c={night ? '#32416c' : '#bcad8a'} w={2.4} />)}
      {/* the house, four storeys and no lift */}
      <R x={330} y={0} w={390} h={344} f={wall} />
      <R x={330} y={0} w={12} h={344} f={shade} />
      {[70, 152].map((y) => <R key={y} x={330} y={y + 58} w={390} h={6} f={shade} />)}
      {[0, 1].map((r) => [0, 1, 2, 3].map((c) => {
        const lit = night && r === 0 && c < 2;
        return (
          <g key={`${r}${c}`}>
            <R x={366 + c * 90} y={18 + r * 82} w={44} h={62} r={3} f={lit ? '#ffd56a' : win} />
            <R x={386 + c * 90} y={18 + r * 82} w={4} h={62} f={wall} /><R x={366 + c * 90} y={42 + r * 82} w={44} h={4} f={wall} />
            <R x={352 + c * 90} y={18 + r * 82} w={12} h={62} r={2} f={night ? '#2c4f8a' : C.steel} /><R x={412 + c * 90} y={18 + r * 82} w={12} h={62} r={2} f={night ? '#2c4f8a' : C.steel} />
          </g>
        );
      }))}
      {/* the shop next door, shut */}
      <R x={592} y={212} w={112} h={128} r={5} f={night ? '#24386f' : C.green} /><R x={602} y={236} w={92} h={74} f={win} /><R x={592} y={212} w={112} h={20} f={C.red} />
      <text x={648} y={227} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={12} letterSpacing={2} fill="#ffffff">COULEURS</text>
      {/* the door, open */}
      <R x={420} y={198} w={122} h={146} r={6} f={C.woodDark} />
      <R x={430} y={208} w={102} h={136} f={night ? '#e0a94a' : '#4a3a2c'} />
      <path d="M430,344 L430,312 L466,312 L466,296 L498,296 L498,280 L532,280 L532,344 Z" fill={night ? '#a56a2c' : '#6b5140'} />
      <path d="M430,208 L462,218 L462,334 L430,344 Z" fill={C.blue} /><path d="M437,224 L455,230 L455,266 L437,268 Z M437,280 L455,278 L455,322 L437,328 Z" fill={C.navy} /><circle cx={457} cy={274} r={3.4} fill={C.brass} />
      <R x={466} y={176} w={36} h={18} r={3} f={C.navy} /><text x={484} y={190} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={14} fill="#ffffff">31</text>
      {/* the bells */}
      <R x={552} y={230} w={32} h={62} r={4} f={C.brass} />
      {[0, 1, 2, 3].map((i) => <g key={i}><R x={556} y={236 + i * 14} w={17} h={8} r={1.5} f={C.cream} /><circle cx={579} cy={240 + i * 14} r={2.4} fill={C.ink} /></g>)}
      <R x={556} y={250} w={17} h={8} r={1.5} f="#e9c87c" />
      <R x={330} y={338} w={390} h={8} f={shade} />
    </g>
  );
}
export const lancry: Decor = {
  sky: (n) => (n ? C.night : C.skyLight), ground: (n) => (n ? '#3a4a78' : '#cdbf9f'), Back: LancryBack,
  spots: { porte: [420, 196, 122, 150], sonnette: [544, 222, 48, 76], pont: [20, 176, 250, 110], fenetre: [350, 10, 166, 76] },
};

/* ---- the studio: one woman, always from behind ---- */
type Vue = 'pont' | 'pluie' | 'fenetre' | 'velo' | 'banc' | 'nuit';
const FONDS: Record<Vue, [string, string]> = { pont: ['#e9c87c', '#5d9099'], pluie: ['#b7c4cf', '#6f8796'], fenetre: ['#f0dfb8', '#c9764a'], velo: ['#cfe0c4', '#b9a06a'], banc: ['#f1c9a4', '#7f9a5c'], nuit: ['#243a78', '#142457'] };
/** Odile from behind: short dark hair, green coat. */
export const DeDos = ({ x, y, s = 1, manteau = '#2c8a4f' }: { x: number; y: number; s?: number; manteau?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-7,0 L-6,18 M7,0 L6,18" stroke="#3a312a" strokeWidth={5} strokeLinecap="round" />
    <path d="M-13,-44 Q0,-52 13,-44 L20,2 Q0,9 -20,2 Z" fill={manteau} />
    <path d="M0,-46 L0,4" stroke="#1f6a3b" strokeWidth={1.8} />
    <path d="M-6,-49 L6,-49 L5,-42 L-5,-42 Z" fill={C.yellow} />
    <circle cx={0} cy={-60} r={12} fill="#3a2418" /><path d="M-12,-60 Q-14,-48 -6,-48 L6,-48 Q14,-48 12,-60 Z" fill="#3a2418" />
  </g>
);
const Tableau = ({ x, y, w, h, vue }: { x: number; y: number; w: number; h: number; vue: Vue }) => {
  const [ciel, sol] = FONDS[vue];
  const k = h / 100;
  return (
    <g transform={`translate(${x} ${y})`}>
      <R x={-5} y={-5} w={w + 10} h={h + 10} r={2} f="#fffaf0" />
      <R x={0} y={0} w={w} h={h} f={ciel} /><R x={0} y={h * 0.62} w={w} h={h * 0.38} f={sol} />
      {vue === 'pont' ? <Passerelle x={w * 0.08} y={h * 0.86} w={w * 0.84} /> : null}
      {vue === 'fenetre' ? <><R x={w * 0.22} y={h * 0.12} w={w * 0.56} h={h * 0.56} f="#ffffff" /><R x={w * 0.27} y={h * 0.16} w={w * 0.46} h={h * 0.48} f={C.sky} /></> : null}
      {vue === 'banc' ? <R x={w * 0.14} y={h * 0.74} w={w * 0.72} h={h * 0.06} f={C.woodDark} /> : null}
      {vue === 'nuit' ? <><circle cx={w * 0.78} cy={h * 0.2} r={h * 0.09} fill="#f8f3e8" /><circle cx={w * 0.2} cy={h * 0.5} r={h * 0.05} fill={C.yellow} /></> : null}
      {vue === 'velo' ? <g fill="none" stroke={C.ink} strokeWidth={2.4}><circle cx={w * 0.3} cy={h * 0.84} r={h * 0.11} /><circle cx={w * 0.72} cy={h * 0.84} r={h * 0.11} /><path d={`M${w * 0.3},${h * 0.84} L${w * 0.45},${h * 0.66} L${w * 0.64},${h * 0.66} L${w * 0.72},${h * 0.84}`} /></g> : null}
      <DeDos x={w / 2} y={h * (vue === 'pont' ? 0.62 : 0.84)} s={k * (vue === 'pont' ? 0.72 : 0.95)} />
      {vue === 'pluie' ? <><path d={`M${w * 0.22},${h * 0.32} Q${w / 2},${h * -0.04} ${w * 0.78},${h * 0.32} Z`} fill={C.red} />{[0.12, 0.3, 0.66, 0.88].map((t, i) => <L key={t} d={`M${w * t},${h * (0.4 + (i % 2) * 0.2)} l-4,14`} c="#ffffff" w={2} />)}</> : null}
    </g>
  );
};
function PeintreBack({ night }: Lit) {
  return (
    <g>
      <R x={0} y={0} w={720} h={420} f={night ? '#c9a878' : '#efdcb9'} />
      <R x={0} y={0} w={720} h={24} f="#d9bf90" />
      <R x={0} y={330} w={720} h={90} f="#a9743f" />
      {[352, 380, 408].map((y) => <L key={y} d={`M0,${y} L720,${y}`} c="#946231" w={2.6} />)}
      {[[60, 372, C.red], [188, 396, C.yellow], [334, 366, C.blue], [410, 402, '#2c8a4f'], [606, 380, C.red], [664, 402, C.cream]].map(([x, y, f]) => <ellipse key={x} cx={x as number} cy={y as number} rx={11} ry={3.6} fill={f as string} opacity={0.75} />)}
      {/* the tall window he never opened, and the footbridge in it */}
      <R x={258} y={34} w={204} h={262} r={4} f={C.cream} />
      <R x={270} y={46} w={180} h={238} f={night ? C.night : C.sky} />
      <clipPath id="jr-peintre-win"><rect x={270} y={46} width={180} height={238} /></clipPath>
      <g clipPath="url(#jr-peintre-win)">
        <Houses x={270} y={92} w={180} h={130} night={night} seed={7} />
        <R x={270} y={212} w={180} h={80} f={night ? '#1b3a55' : '#5d9099'} />
        <Arbre x={284} y={262} s={0.7} c={night ? '#24443f' : '#5d8a4a'} /><Arbre x={440} y={262} s={0.62} c={night ? '#24443f' : '#6d9a50'} />
        <Passerelle x={286} y={246} w={150} c={night ? '#0f1d47' : '#2f5a52'} />
      </g>
      <R x={356} y={40} w={8} h={250} f={C.cream} /><R x={264} y={118} w={192} h={7} f={C.cream} />
      <R x={250} y={292} w={220} h={12} r={4} f="#e3d2ac" />
      <Plant x={436} y={290} s={0.44} pot={C.blue} />
      {/* fifty years of the same back */}
      <Tableau x={26} y={52} w={84} h={104} vue="fenetre" />
      <Tableau x={136} y={40} w={98} h={76} vue="pluie" />
      <Tableau x={138} y={140} w={92} h={100} vue="banc" />
      <Tableau x={28} y={182} w={86} h={74} vue="velo" />
      <Tableau x={490} y={46} w={104} h={82} vue="pont" />
      <Tableau x={618} y={40} w={80} h={100} vue="nuit" />
      {/* the shelf with the pots, the teapot and one cup too many */}
      <R x={18} y={286} w={206} h={10} r={3} f={C.woodDark} /><R x={28} y={296} w={10} h={62} f={C.woodDark} /><R x={204} y={296} w={10} h={62} f={C.woodDark} />
      {[C.red, C.yellow, C.blue].map((c, i) => <g key={c}><R x={30 + i * 26} y={264} w={20} h={22} r={3} f={C.stone} /><R x={30 + i * 26} y={264} w={20} h={6} r={3} f={c} /></g>)}
      <path d="M124,286 q-6,-26 18,-26 q24,0 18,26 Z" fill="#2f6f7e" /><path d="M160,276 q16,-2 16,-14" fill="none" stroke="#2f6f7e" strokeWidth={6} strokeLinecap="round" /><path d="M124,270 q-14,0 -10,14" fill="none" stroke="#2f6f7e" strokeWidth={4.4} /><circle cx={142} cy={257} r={4} fill="#2f6f7e" />
      <Steam x={178} y={254} />
      <Cup x={198} y={287} s={0.66} saucer={false} />
      <Lamp x={360} y={0} drop={10} glow={night ? 0.3 : 0} />
    </g>
  );
}
/* His easel stands in front, with the one he never shows: no face. */
const PeintreFront = () => (
  <g>
    <L d="M556,410 L612,150 M690,410 L634,150 M622,150 L622,392" c={C.wood} w={8} />
    <R x={560} y={182} w={126} h={156} r={2} f="#fffaf0" /><R x={567} y={189} w={112} h={142} f="#e6cfa4" />
    <R x={567} y={292} w={112} h={39} f="#5d9099" />
    <path d="M584,331 Q586,276 610,268 L636,268 Q660,276 662,331 Z" fill="#2c8a4f" />
    <path d="M608,266 Q623,280 638,266 L642,276 Q623,292 604,276 Z" fill={C.yellow} />
    <path d="M598,232 Q594,200 623,198 Q652,200 648,232 Q650,254 640,258 L606,258 Q596,254 598,232 Z" fill="#3a2418" />
    <ellipse cx={623} cy={238} rx={18} ry={22} fill="#f6ead0" />
    <R x={552} y={336} w={142} h={12} r={4} f={C.wood} />
    <R x={574} y={330} w={24} h={7} r={2} f="#2c8a4f" /><R x={606} y={330} w={20} h={7} r={2} f={C.red} />
  </g>
);
export const peintre: Decor = {
  sky: (n) => (n ? '#c9a878' : '#d9bf90'), ground: () => '#a9743f', Back: PeintreBack, Front: PeintreFront,
  spots: { tableaux: [18, 34, 222, 228], fenetre: [256, 32, 208, 274], theiere: [104, 246, 118, 48], chevalet: [554, 176, 138, 170] },
};
