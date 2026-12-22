/* The rooms behind the doors of the house (docs/story/la-maison.md): Marin's kitchen, Gus's study with
 * his ancestors, the Gérance, Romy's newsroom, Lila's studio under the roof, and the learner's own flat. */
import React from 'react';
import type { ReactElement } from 'react';

import { C, Clock, Cup, Houses, L, Lamp, Plant, R, Steam } from './kit';
import type { Decor } from './kit';

type Lit = { night?: boolean };
const times = (n: number, draw: (i: number) => ReactElement) => Array.from({ length: n }, (_, i) => draw(i));

const Fenetre = ({ id, x, y, w, h, night, frame = C.cream, seed = 1 }: { id: string; x: number; y: number; w: number; h: number; night?: boolean; frame?: string; seed?: number }) => (
  <g>
    <R x={x - 9} y={y - 9} w={w + 18} h={h + 18} r={6} f={frame} />
    <R x={x} y={y} w={w} h={h} f={night ? C.night : C.sky} />
    <clipPath id={`jr-win-${id}`}><rect x={x} y={y} width={w} height={h} /></clipPath>
    <g clipPath={`url(#jr-win-${id})`}><Houses x={x} y={y + h * 0.42} w={w} h={h * 0.62} night={night} seed={seed} /></g>
    <R x={x + w / 2 - 4} y={y} w={8} h={h} f={frame} />
    <R x={x} y={y + h * 0.36} w={w} h={7} f={frame} />
  </g>
);

/* ---- Marin's kitchen: the far has a slice missing ---- */
const Casserole = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) => (
  <g>
    <L d={`M${x},${y} L${x},${y + 26}`} c={C.woodDark} w={5} />
    <circle cx={x} cy={y + 26 + r} r={r} fill={c} />
    <circle cx={x} cy={y + 26 + r} r={r * 0.72} fill={C.ink} opacity={0.14} />
  </g>
);
function CuisineBack({ night }: Lit) {
  return (
    <g>
      <R x={0} y={0} w={720} h={420} f="#8fb9c6" />
      <R x={0} y={196} w={720} h={140} f="#f6efe0" />
      {times(12, (i) => <L key={i} d={`M${i * 62},196 L${i * 62},336`} c="#d9cfb8" w={2.4} />)}
      {times(3, (i) => <L key={i} d={`M0,${230 + i * 36} L720,${230 + i * 36}`} c="#d9cfb8" w={2.4} />)}
      {times(6, (i) => <path key={i} d={`M${93 + i * 124},238 l12,12 l-12,12 l-12,-12 Z`} fill={C.blue} opacity={0.75} />)}
      <R x={0} y={336} w={720} h={84} f="#c4552f" />
      {times(13, (i) => <L key={i} d={`M${i * 60},336 L${i * 74 - 80},420`} c="#a8431f" w={3} />)}
      <Fenetre id="cuisine" x={42} y={40} w={150} h={136} night={night} seed={4} />
      {/* the pans, by size, like everything he loves */}
      <R x={246} y={34} w={238} h={9} r={4} f={C.woodDark} />
      <Casserole x={274} y={42} r={27} c="#c9743c" />
      <Casserole x={336} y={42} r={22} c="#d9864a" />
      <Casserole x={390} y={42} r={18} c="#c9743c" />
      <Casserole x={434} y={42} r={14} c="#d9864a" />
      <Casserole x={468} y={42} r={10} c="#c9743c" />
      {/* jars */}
      <R x={524} y={104} w={176} h={10} r={3} f={C.woodDark} />
      {[C.red, C.yellow, C.green, C.cream, C.redDark].map((c, i) => (
        <g key={c + i}><R x={532 + i * 34} y={62} w={25} h={42} r={5} f="#e9f1ef" /><R x={532 + i * 34} y={76} w={25} h={28} r={5} f={c} /><R x={534 + i * 34} y={56} w={21} h={9} r={3} f={C.ink} /></g>
      ))}
      {/* the stove, and what is on it */}
      <R x={540} y={212} w={156} h={134} r={8} f={C.ink} />
      <R x={556} y={256} w={124} h={74} r={7} f="#3a342c" />
      <R x={564} y={264} w={108} h={50} r={5} f="#f39a2c" />
      <R x={564} y={264} w={108} h={50} r={5} f="#ffcf6b" o={0.55} />
      {[566, 598, 630, 662].map((x) => <circle key={x} cx={x + 4} cy={234} r={7} fill={C.brass} />)}
      <path d="M566,212 L566,166 L664,166 L664,212 Z" fill={C.red} />
      <R x={558} y={156} w={114} h={14} r={6} f={C.redDark} />
      <Steam x={596} y={150} />
      <Steam x={634} y={144} />
      <Lamp x={336} y={0} drop={26} glow={night ? 0.26 : 0} />
    </g>
  );
}
const Far = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={74} ry={15} fill="#ffffff" />
    {/* somebody was here: the slice between two and five o'clock is gone */}
    <path d="M0,-31 L57,-34 L57,-12 L0,-7 Z" fill="#e3b05f" />
    <path d="M0,-31 L30,-16 L30,7 L0,-7 Z" fill="#f4d08a" />
    <path d="M30,-16 A58,14 0 0 1 -58,-29 L-58,-6 A58,14 0 0 0 30,7 Z" fill="#c98434" />
    <path d="M0,-31 L30,-16 A58,14 0 1 1 57,-34 Z" fill="#8a4a1f" />
    <path d="M-2,-32 L21,-20 A49,10.5 0 1 1 46,-36 Z" fill="#b86a2c" />
    {[[-32, -31], [-10, -37], [12, -36], [-14, -25]].map(([a, b]) => <ellipse key={a} cx={a} cy={b} rx={6} ry={3} fill="#3a1d12" />)}
  </g>
);
/** … and the same dish afterwards: empty, and washed. */
const PlatVide = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={0} rx={74} ry={15} fill="#ffffff" />
    <ellipse cx={0} cy={-3} rx={60} ry={10} fill="#e4ecee" />
    <L d="M-30,-6 Q0,-12 34,-5" c="#ffffff" w={4} />
    <path d="M52,-24 q6,9 0,12 q-6,-3 0,-12 Z" fill="#7fb4d6" />
  </g>
);
const CuisineFront = ({ vide }: { vide?: boolean }) => (
  <g>
    <L d="M136,352 L128,420 M472,352 L482,420" c={C.woodDark} w={14} />
    <R x={96} y={336} w={420} h={21} r={8} f={C.wood} />
    <R x={96} y={336} w={420} h={8} r={4} f={C.woodLight} />
    {vide ? <PlatVide x={398} y={332} /> : <Far x={398} y={332} />}
    <L d="M150,330 L212,322" c={C.stone} w={7} />
    <L d="M126,333 L152,330" c={C.woodDark} w={10} />
  </g>
);
export const cuisine: Decor = { sky: () => '#8fb9c6', ground: () => '#c4552f', Back: CuisineBack, Front: CuisineFront, spots: { gateau: [318, 282, 160, 62], casseroles: [244, 32, 246, 100], marmite: [552, 128, 126, 90], bocaux: [524, 52, 180, 66], four: [544, 222, 148, 116] } };

/* ---- Gus's study: every ancestor looks like Gus ---- */
const Ancetre = ({ x, y, w, h, hat }: { x: number; y: number; w: number; h: number; hat: 'roi' | 'bicorne' | 'casque' | 'melon' | 'plume' }) => {
  const [m, face] = [x + w / 2, y + h * 0.5];
  const r = w * 0.2;
  return (
    <g>
      <R x={x - 8} y={y - 8} w={w + 16} h={h + 16} r={7} f={C.brass} />
      <R x={x - 3} y={y - 3} w={w + 6} h={h + 6} r={4} f="#8f6f06" />
      <R x={x} y={y} w={w} h={h} r={2} f="#33432f" />
      <path d={`M${x + 4},${y + h} Q${m},${y + h * 0.52} ${x + w - 4},${y + h} Z`} fill={{ roi: C.blue, bicorne: C.navy, casque: C.steel, melon: C.ink, plume: C.redDark }[hat]} />
      <ellipse cx={m} cy={face} rx={r} ry={r * 1.25} fill="#efc7a0" />
      <path d={`M${m - r * 0.95},${face + r * 0.42} q${r * 0.5},${-r * 0.4} ${r * 0.95},0 q${r * 0.45},${-r * 0.4} ${r * 0.95},0 q${-r * 0.35},${r * 0.62} ${-r * 0.95},${r * 0.24} q${-r * 0.6},${r * 0.38} ${-r * 0.95},${-r * 0.24} Z`} fill="#5b3a20" />
      <circle cx={m - r * 0.38} cy={face - r * 0.12} r={r * 0.1} fill={C.ink} /><circle cx={m + r * 0.38} cy={face - r * 0.12} r={r * 0.1} fill={C.ink} />
      {hat === 'roi' ? <path d={`M${m - r},${face - r * 0.9} l0,${-r * 0.9} l${r * 0.5},${r * 0.45} l${r * 0.5},${-r * 0.62} l${r * 0.5},${r * 0.62} l${r * 0.5},${-r * 0.45} l0,${r * 0.9} Z`} fill={C.yellow} /> : null}
      {hat === 'bicorne' ? <path d={`M${m - r * 1.9},${face - r * 0.72} Q${m},${face - r * 2.7} ${m + r * 1.9},${face - r * 0.72} Q${m},${face - r * 1.25} ${m - r * 1.9},${face - r * 0.72} Z`} fill={C.ink} /> : null}
      {hat === 'casque' ? <path d={`M${m - r * 1.15},${face - r * 0.35} Q${m - r * 1.1},${face - r * 1.9} ${m},${face - r * 1.9} Q${m + r * 1.1},${face - r * 1.9} ${m + r * 1.15},${face - r * 0.35} Z`} fill={C.stone} /> : null}
      {hat === 'melon' ? <path d={`M${m - r * 1.6},${face - r * 0.75} h${r * 3.2} M${m - r},${face - r * 0.75} Q${m - r},${face - r * 1.95} ${m},${face - r * 1.95} Q${m + r},${face - r * 1.95} ${m + r},${face - r * 0.75} Z`} fill={C.ink} stroke={C.ink} strokeWidth={r * 0.3} strokeLinecap="round" /> : null}
      {hat === 'plume' ? <><path d={`M${m - r * 1.9},${face - r * 0.62} Q${m},${face - r * 1.4} ${m + r * 1.9},${face - r * 0.62} L${m + r},${face - r * 1.5} L${m - r},${face - r * 1.5} Z`} fill="#5b3a20" /><path d={`M${m + r * 0.7},${face - r * 1.2} q${r * 1.5},${-r * 1.5} ${r * 1.8},${r * 0.1}`} fill="none" stroke={C.cream} strokeWidth={r * 0.4} strokeLinecap="round" /></> : null}
    </g>
  );
};
function CabinetBack({ night }: Lit) {
  return (
    <g>
      <R x={0} y={0} w={720} h={420} f="#8e2f26" />
      {times(15, (i) => <R key={i} x={i * 50 + 6} y={-400} w={16} h={700} f="#97392e" />)}
      <R x={0} y={264} w={720} h={76} f="#5a3520" />
      <R x={0} y={256} w={720} h={11} f="#7a4a2c" />
      {times(8, (i) => <R key={i} x={16 + i * 90} y={278} w={66} h={48} r={5} f="#4c2c1a" />)}
      <R x={0} y={340} w={720} h={80} f="#7a4a2c" />
      <path d="M96,356 L620,356 L690,420 L20,420 Z" fill="#c49a0a" /><path d="M120,364 L596,364 L650,420 L60,420 Z" fill={C.blue} />
      <Ancetre x={34} y={44} w={84} h={108} hat="casque" />
      <Ancetre x={154} y={28} w={104} h={134} hat="roi" />
      <Ancetre x={296} y={48} w={80} h={102} hat="plume" />
      <Ancetre x={412} y={30} w={98} h={126} hat="bicorne" />
      <Ancetre x={548} y={50} w={76} h={98} hat="melon" />
      {/* a globe that still has a few countries too many, and a sword */}
      <L d="M664,250 L664,340 M640,342 L688,342" c={C.brass} w={7} />
      <circle cx={664} cy={210} r={38} fill={C.steel} />
      <path d="M636,196 q18,-20 38,-10 q-4,22 -24,22 Z M664,224 q22,-8 30,-4 q-6,20 -22,24 Z" fill={C.greenLight} />
      <L d="M622,210 A42,42 0 0 0 706,210" c={C.brass} w={5} />
      <L d="M40,196 L250,236" c={C.stone} w={7} /><L d="M66,184 L58,216" c={C.brass} w={8} /><L d="M28,194 L44,197" c={C.brass} w={9} />
      <Lamp x={360} y={0} drop={-8} glow={night ? 0.22 : 0} colour={C.green} />
    </g>
  );
}
const CabinetFront = () => (
  <g>
    <path d="M430,420 L430,296 Q430,268 458,268 L596,268 Q624,268 624,296 L624,420 Z" fill="#2c6a5d" />
    {[468, 504, 540, 576].map((x) => <circle key={x} cx={x + 4} cy={296} r={4.4} fill={C.greenDark} />)}
    <R x={410} y={338} w={36} h={82} r={14} f={C.greenDark} /><R x={608} y={338} w={36} h={82} r={14} f={C.greenDark} />
  </g>
);
export const cabinet: Decor = { sky: () => '#8e2f26', ground: () => '#7a4a2c', Back: CabinetBack, Front: CabinetFront, spots: { chevalier: [26, 36, 100, 124], roi: [146, 20, 120, 150], mousquetaire: [288, 40, 96, 118], empereur: [404, 22, 114, 142], monsieur: [540, 42, 92, 114], globe: [620, 166, 90, 180], epee: [24, 176, 234, 70] } };

/* ---- Gérance Marchand: everything in writing, and a piano nobody is allowed to mention ---- */
function GeranceBack({ night }: Lit) {
  return (
    <g>
      <R x={0} y={0} w={720} h={420} f="#6f8a70" />
      <R x={0} y={250} w={720} h={90} f="#4d6550" />
      <R x={0} y={243} w={720} h={10} f="#3d5341" />
      <R x={0} y={340} w={720} h={80} f="#a9764a" />
      {times(12, (i) => <L key={i} d={`M${i * 66},340 L${i * 82 - 90},420`} c="#93623a" w={3} />)}
      {/* the pigeonholes */}
      <R x={28} y={34} w={226} h={206} r={6} f={C.woodDark} />
      {times(5, (c) => <g key={c}>{times(5, (r) => {
        const full = (c * 3 + r * 5) % 7;
        return <g key={r}><R x={38 + c * 42} y={44 + r * 38} w={36} h={31} r={2} f="#4a2e1a" />{full > 1 ? <><R x={42 + c * 42} y={56 + r * 38} w={28} h={4} f={C.cream} /><R x={41 + c * 42} y={62 + r * 38} w={29} h={4} f={full > 4 ? C.rose : C.kraft} /><R x={42 + c * 42} y={68 + r * 38} w={28} h={5} f={C.cream} /></> : null}</g>;
      })}</g>)}
      <Fenetre id="gerance" x={318} y={48} w={122} h={150} night={night} seed={6} />
      <Clock x={492} y={84} r={30} h={9} m={2} />
      {/* the piano */}
      <R x={500} y={176} w={196} h={168} r={8} f={C.ink} />
      <R x={512} y={188} w={172} h={42} r={4} f="#2f2a22" />
      <R x={488} y={246} w={220} h={22} r={5} f="#2f2a22" />
      <R x={504} y={236} w={188} h={12} f={C.cream} />
      {times(13, (i) => (i % 7 === 2 || i % 7 === 6 ? <g key={i} /> : <R key={i} x={514 + i * 13.6} y={236} w={7} h={7} f={C.ink} />))}
      <R x={560} y={150} w={76} h={36} r={3} f={C.cream} /><L d="M570,162 h56 M570,172 h40" c={C.red} w={4} />
      <Lamp x={380} y={0} drop={0} glow={night ? 0.22 : 0} />
    </g>
  );
}
const GeranceFront = () => (
  <g>
    <R x={150} y={308} w={330} h={112} r={6} f={C.woodDark} />
    <R x={138} y={296} w={354} h={18} r={7} f={C.wood} />
    {times(5, (i) => <R key={i} x={170 + (i % 2) * 4} y={286 - i * 7} w={74} h={6} r={1} f={i % 2 ? C.kraft : C.cream} />)}
    <R x={196} y={248} w={20} h={12} r={2} f={C.red} />
    <R x={410} y={278} w={42} h={18} r={4} f={C.ink} /><R x={424} y={254} w={14} h={26} r={6} f={C.red} />
  </g>
);
export const gerance: Decor = { sky: () => '#6f8a70', ground: () => '#a9764a', Back: GeranceBack, Front: GeranceFront, spots: { casiers: [28, 34, 226, 206], piano: [488, 176, 220, 168], horloge: [456, 48, 72, 72], lettres: [160, 238, 96, 62], tampon: [404, 246, 54, 54] } };

/* ---- Romy's newsroom: one night, one front page ---- */
function RedactionBack({ night }: Lit) {
  return (
    <g>
      <R x={0} y={0} w={720} h={420} f="#e8b93b" />
      <R x={0} y={330} w={720} h={90} f="#5d6a86" />
      <R x={0} y={322} w={720} h={11} f="#c4950f" />
      {/* pages drying on a line */}
      <L d="M10,40 Q200,72 402,38" c={C.ink} w={3} />
      {[[36, 48, -3], [122, 58, 2], [208, 58, -2], [294, 50, 3]].map(([x, y, a], i) => (
        <g key={x} transform={`rotate(${a} ${x + 34} ${y})`}>
          <R x={x} y={y} w={68} h={92} r={2} f={C.cream} />
          <R x={x + 7} y={y + 8} w={54} h={11} f={C.ink} />
          <R x={x + 7} y={y + 25} w={i % 2 ? 54 : 24} h={28} f={[C.blue, C.red, C.greenLight, C.steel][i]} />
          {i % 2 ? null : <L d={`M${x + 38},${y + 29} h22 M${x + 38},${y + 38} h22 M${x + 38},${y + 47} h16`} c={C.grey} w={3} />}
          <L d={`M${x + 8},${y + 63} h52 M${x + 8},${y + 72} h52 M${x + 8},${y + 81} h34`} c={C.grey} w={3} />
          <R x={x + 30} y={y - 6} w={7} h={14} r={2} f={C.wood} />
        </g>
      ))}
      <Fenetre id="redaction" x={448} y={42} w={118} h={150} night={night} frame={C.ink} seed={3} />
      <Clock x={640} y={86} r={38} h={11} m={48} />
      {/* the board: who said what to whom */}
      <R x={34} y={176} w={236} h={126} r={5} f={C.woodDark} /><R x={42} y={184} w={220} h={110} f="#c99a5e" />
      {[[58, 196, C.cream], [120, 204, C.rose], [186, 194, C.cream], [84, 246, C.skyLight], [168, 246, C.cream]].map(([x, y, f]) => <g key={`${x}${y}`}><R x={x as number} y={y as number} w={46} h={34} f={f as string} /><circle cx={(x as number) + 23} cy={(y as number) + 4} r={4} fill={C.red} /></g>)}
      <L d="M81,200 L143,208 L209,198 L191,250 L107,250 L81,200" c={C.red} w={3} />
      <R x={600} y={176} w={92} h={150} r={5} f={C.slate} />
      {[190, 238, 286].map((y) => <g key={y}><R x={608} y={y} w={76} h={40} r={3} f="#7d7770" /><R x={634} y={y + 16} w={24} h={6} r={3} f={C.ink} /></g>)}
      <Lamp x={330} y={0} drop={8} glow={night ? 0.24 : 0} colour={C.red} />
    </g>
  );
}
const RedactionFront = () => (
  <g>
    <L d="M330,344 L322,420 M660,344 L668,420" c={C.ink} w={11} />
    <R x={300} y={328} w={390} h={18} r={6} f={C.cream} />
    <path d="M384,328 L396,284 L492,284 L504,328 Z" fill={C.green} /><R x={410} y={262} w={68} h={30} f="#ffffff" /><L d="M420,272 h48 M420,281 h30" c={C.grey} w={3} />
    {times(8, (i) => <circle key={i} cx={410 + (i % 4) * 23} cy={302 + Math.floor(i / 4) * 13} r={4.6} fill={C.cream} />)}
    <R x={556} y={306} w={74} h={22} r={8} f={C.red} /><path d="M550,304 q43,-28 86,0" fill="none" stroke={C.redDark} strokeWidth={13} strokeLinecap="round" />
  </g>
);
export const redaction: Decor = { sky: () => '#e8b93b', ground: () => '#5d6a86', Back: RedactionBack, Front: RedactionFront, spots: { pages: [30, 40, 340, 120], tableau: [34, 176, 236, 126], horloge: [592, 38, 96, 96], machine: [380, 258, 128, 72], telephone: [544, 280, 100, 50] } };

/* ---- Lila's studio under the roof: one of the two is a forgery ---- */
const Toile = ({ x, y, w, h, faux }: { x: number; y: number; w: number; h: number; faux?: boolean }) => (
  <g>
    <L d={`M${x + w * 0.2},${y + h} L${x - 4},${y + h + 96} M${x + w * 0.8},${y + h} L${x + w + 4},${y + h + 96} M${x + w / 2},${y - 22} L${x + w / 2},${y + 8}`} c={C.woodDark} w={9} />
    <R x={x - 12} y={y + h} w={w + 24} h={11} r={3} f={C.wood} />
    <R x={x} y={y} w={w} h={h} r={2} f="#7fb0d6" />
    <path d={`M${x},${y + h * 0.62} Q${x + w * 0.3},${y + h * 0.42} ${x + w * 0.6},${y + h * 0.6} T${x + w},${y + h * 0.52} L${x + w},${y + h} L${x},${y + h} Z`} fill={C.greenLight} />
    <path d={`M${x},${y + h * 0.82} Q${x + w * 0.4},${y + h * 0.66} ${x + w},${y + h * 0.84} L${x + w},${y + h} L${x},${y + h} Z`} fill={C.blue} />
    <circle cx={x + w * 0.76} cy={y + h * 0.24} r={w * 0.1} fill={C.yellow} />
    <R x={x + w * 0.2} y={y + h * 0.42} w={w * 0.2} h={h * 0.2} f={C.cream} /><path d={`M${x + w * 0.16},${y + h * 0.42} l${w * 0.14},${-h * 0.14} l${w * 0.14},${h * 0.14} Z`} fill={C.red} />
    {faux ? null : <path d={`M${x + w * 0.62},${y + h * 0.74} l${w * 0.22},0 l${-w * 0.05},${h * 0.07} l${-w * 0.12},0 Z M${x + w * 0.73},${y + h * 0.73} l0,${-h * 0.18} l${w * 0.1},${h * 0.16} Z`} fill={C.cream} />}
  </g>
);
function AtelierBack({ night }: Lit) {
  return (
    <g>
      <R x={0} y={0} w={720} h={420} f="#eec6ae" />
      <path d="M0,0 L720,0 L720,196 L0,40 Z" fill="#e3b297" />
      <R x={0} y={336} w={720} h={84} f="#d9c194" />
      {times(12, (i) => <L key={i} d={`M${i * 66},336 L${i * 82 - 90},420`} c="#c5aa78" w={3} />)}
      {/* the skylight */}
      <g transform="rotate(12.2 360 118)">
        <R x={226} y={34} w={256} h={112} r={6} f={C.ink} />
        <R x={236} y={44} w={112} h={92} f={night ? C.night : C.sky} /><R x={360} y={44} w={112} h={92} f={night ? C.night : C.sky} />
        {night ? <><circle cx={430} cy={78} r={17} fill="#f8f3e8" />{[[262, 66], [300, 104], [326, 62], [384, 112]].map(([a, b]) => <circle key={a} cx={a} cy={b} r={3} fill={C.yellow} />)}</> : null}
      </g>
      {/* the children's pictures */}
      {[[26, 82, C.yellow], [84, 92, C.skyLight], [30, 142, C.rose], [90, 152, C.greenLight]].map(([x, y, f], i) => (
        <g key={i} transform={`rotate(${[-4, 3, 2, -3][i]} ${x} ${y})`}><R x={x as number} y={y as number} w={50} h={42} f={C.cream} /><circle cx={(x as number) + 25} cy={(y as number) + 19} r={12} fill={f as string} /><L d={`M${(x as number) + 18},${(y as number) + 21} q7,7 14,0`} c={C.ink} w={2.6} /></g>
      ))}
      <Toile x={428} y={168} w={112} h={86} />
      <Toile x={578} y={178} w={112} h={86} faux />
      <R x={24} y={248} w={150} h={90} r={5} f={C.woodDark} />
      {[C.red, C.blue, C.yellow, C.green, C.rose, C.steel].map((c, i) => <R key={c} x={34 + i * 23} y={226} w={15} h={24} r={3} f={c} />)}
      <R x={34} y={262} w={130} h={28} r={3} f="#55361f" /><R x={34} y={298} w={130} h={28} r={3} f="#55361f" />
    </g>
  );
}
const AtelierFront = () => (
  <g>
    <L d="M196,356 L186,420 M330,356 L340,420" c={C.woodDark} w={10} /><R x={170} y={344} w={184} h={15} r={6} f={C.wood} />
    <R x={196} y={312} w={28} h={33} r={5} f={C.steel} />
    <L d="M203,314 L194,274 M210,314 L212,264 M217,314 L230,278" c={C.woodDark} w={5} /><circle cx={194} cy={272} r={6} fill={C.red} /><circle cx={212} cy={262} r={6} fill={C.blue} /><circle cx={230} cy={276} r={6} fill={C.yellow} />
    <ellipse cx={296} cy={340} rx={42} ry={9} fill={C.kraft} />{[C.red, C.yellow, C.blue, C.green].map((c, i) => <ellipse key={c} cx={272 + i * 16} cy={337 + (i % 2) * 4} rx={6} ry={3} fill={c} />)}
  </g>
);
export const atelier: Decor = { sky: () => '#e3b297', ground: () => '#d9c194', Back: AtelierBack, Front: AtelierFront, spots: { original: [416, 158, 136, 180], faux: [566, 168, 136, 170], dessins: [20, 76, 126, 124], lucarne: [232, 24, 256, 160], couleurs: [28, 222, 146, 32] } };

/* ---- the learner's own flat: boxes still to unpack, and a shelf for what is brought back from the others ---- */
export const SOUVENIRS_AT: Array<[number, number]> = [[96, 128], [168, 128], [240, 128], [312, 128], [96, 206], [168, 206], [240, 206], [312, 206]];
function ChezMoiBack({ night }: Lit) {
  return (
    <g>
      <R x={0} y={0} w={720} h={420} f="#7d92c4" />
      <R x={0} y={332} w={720} h={88} f="#b9875a" />
      <R x={0} y={322} w={720} h={13} f={C.cream} />
      {[362, 392].map((y) => <L key={y} d={`M0,${y} L720,${y}`} c="#a3713f" w={2.6} />)}
      <Fenetre id="moi" x={430} y={44} w={130} h={156} night={night} seed={5} />
      {/* the shelf */}
      <R x={52} y={128} w={310} h={11} r={3} f={C.woodDark} /><R x={52} y={206} w={310} h={11} r={3} f={C.woodDark} />
      {[70, 344].map((x) => <g key={x}><R x={x - 4} y={138} w={8} h={16} f={C.ink} /><R x={x - 4} y={216} w={8} h={16} f={C.ink} /></g>)}
      <R x={596} y={92} w={96} h={118} r={4} f={C.cream} /><R x={604} y={100} w={80} h={102} f={C.red} /><circle cx={644} cy={146} r={24} fill={C.yellow} />
      {/* the bed under the window */}
      <R x={420} y={270} w={284} h={70} r={10} f={C.cream} /><R x={420} y={250} w={16} h={98} r={5} f={C.wood} />
      <path d="M520,268 L704,268 L704,332 L520,332 Q506,300 520,268 Z" fill={C.red} /><R x={440} y={254} w={70} h={28} r={12} f="#ffffff" />
      <Lamp x={238} y={0} drop={12} glow={night ? 0.26 : 0} />
      <Plant x={700} y={318} s={0.9} pot={C.yellow} />
    </g>
  );
}
const ChezMoiFront = () => (
  <g>
    <R x={28} y={318} w={112} h={92} r={3} f="#c79a62" /><path d="M28,318 L14,300 L68,300 L84,318 Z M140,318 L156,302 L102,300 L84,318 Z" fill="#dcb27a" /><R x={76} y={318} w={16} h={40} f="#e9d1a4" />
    <R x={156} y={350} w={84} h={62} r={3} f="#b98a52" /><R x={192} y={350} w={13} h={62} f="#e9d1a4" />
    <Cup x={196} y={350} s={0.8} />
  </g>
);
export const chezmoi: Decor = { sky: () => '#7d92c4', ground: () => '#b9875a', Back: ChezMoiBack, Front: ChezMoiFront };
