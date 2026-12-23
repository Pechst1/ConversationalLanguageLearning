/* Le Mistral, seen from the door: the zinc on the right, the window and the red bench on the left. */
import React from 'react';
import { C, Cup, Houses, L, Lamp, Plant, R, Steam } from './kit';
import type { Decor } from './kit';
import { Toile } from './toile';

const BOTTLES: Array<[number, string, number, string]> = [
  [0, C.green, 40, C.cream], [19, C.red, 34, C.cream], [38, C.yellow, 44, C.ink], [58, C.blue, 38, C.cream], [78, C.olive, 46, C.yellow],
  [98, C.woodDark, 36, C.cream], [118, C.greenLight, 42, C.red], [138, C.redDark, 40, C.cream], [158, C.steel, 45, C.cream], [178, C.brass, 35, C.ink],
];
const Bottles = ({ x, y, from = 0, n = 10 }: { x: number; y: number; from?: number; n?: number }) => (
  <g>
    {BOTTLES.map((_, i) => BOTTLES[(i + from) % 10]).slice(0, n).map(([, c, h, label], i) => (
      <g key={i} transform={`translate(${x + i * 20} ${y})`}>
        <path d={`M-6.5,0 L-6.5,${-h * 0.62} Q-6.5,${-h * 0.74} -2.6,${-h * 0.8} L-2.6,${-h} L2.6,${-h} L2.6,${-h * 0.8} Q6.5,${-h * 0.74} 6.5,${-h * 0.62} L6.5,0 Z`} fill={c} />
        <rect x={-6.5} y={-h * 0.48} width={13} height={h * 0.24} fill={label} opacity={0.85} />
      </g>
    ))}
  </g>
);

function Back({ night }: { night?: boolean }) {
  return (
    <g>
      <R x={0} y={0} w={720} h={420} f="#efe3c8" />
      <R x={0} y={0} w={720} h={34} f="#e4d3ae" />
      <R x={0} y={246} w={720} h={130} f="#4d8576" />
      <R x={0} y={240} w={720} h={9} f="#3b7365" />
      {Array.from({ length: 13 }, (_, i) => <R key={i} x={14 + i * 58} y={262} w={42} h={98} r={5} f="#457c6d" />)}
      <R x={0} y={368} w={720} h={52} f="#d9c194" />
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${i * 60 - 10},368 L${i * 72 - 60},420 L${i * 72 - 24},420 L${i * 60 + 20},368 Z`} fill="#cfb380" />)}
      {/* the window on the quay */}
      <R x={26} y={42} w={196} h={186} r={12} f={C.green} />
      <R x={36} y={52} w={176} h={166} r={6} f={night ? C.night : C.sky} />
      <g clipPath="url(#jr-mistral-win)">
        <Houses x={36} y={104} w={176} h={120} night={night} seed={3} />
        {night ? <circle cx={182} cy={78} r={11} fill="#f8f3e8" /> : null}
      </g>
      <clipPath id="jr-mistral-win"><rect x={36} y={52} width={176} height={166} rx={6} /></clipPath>
      <R x={120} y={50} w={8} h={170} f={C.green} />
      <R x={36} y={104} w={176} h={6} f={C.green} />
      <text x={124} y={92} textAnchor="middle" fontFamily="AtelierSerif, EB Garamond, serif" fontStyle="italic" fontWeight={600} fontSize={25} fill={C.yellow}>Le Mistral</text>
      {/* bench and table */}
      <R x={0} y={262} w={246} h={62} r={14} f={C.red} />
      {[40, 82, 124, 166, 208].map((x) => <L key={x} d={`M${x},272 L${x},314`} c={C.redDark} w={2.4} />)}
      <R x={0} y={318} w={250} h={26} r={9} f="#c02c17" />
      <R x={0} y={342} w={250} h={28} f="#8f2412" />
      {/* a mirror, a picture, the shelf */}
      <R x={262} y={62} w={104} h={132} r={10} f={C.brass} />
      <R x={270} y={70} w={88} h={116} r={5} f="#dfe6e2" />
      <path d="M270,140 L322,70 L340,70 L270,166 Z M306,186 L358,112 L358,130 L318,186 Z" fill="#ffffff" opacity={0.5} />
      <R x={416} y={42} w={278} h={190} r={8} f="#a06d3f" />
      <R x={424} y={50} w={262} h={82} r={4} f="#7d5029" />
      <R x={424} y={142} w={262} h={82} r={4} f="#7d5029" />
      <Bottles x={438} y={131} n={3} />
      <Bottles x={632} y={131} from={6} n={3} />
      <Toile x={496} y={38} s={0.98} />
      <Bottles x={444} y={223} from={4} n={12} />
      <Plant x={390} y={226} s={0.62} pot={C.yellow} />
      <Lamp x={124} y={0} drop={36} glow={night ? 0.2 : 0.1} />
      <Lamp x={392} y={0} drop={30} glow={night ? 0.2 : 0.1} />
      <Lamp x={620} y={0} drop={30} glow={night ? 0.2 : 0.1} />
    </g>
  );
}

function Front() {
  return (
    <g>
      {/* the till, the machine, then the zinc */}
      <g>
        <R x={612} y={238} w={84} h={58} r={8} f={C.ink} />
        <R x={620} y={214} w={56} h={32} r={6} f="#2f2a22" />
        <R x={626} y={220} w={44} h={18} r={3} f="#9fd0b8" />
        {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <R key={`${r}${c}`} x={622 + c * 17} y={252 + r * 11} w={12} h={7} r={2} f={r === 2 && c === 3 ? C.red : '#5a5346'} />))}
        <R x={608} y={286} w={92} h={14} r={4} f="#2f2a22" />
        <circle cx={654} cy={293} r={3} fill={C.brass} />
      </g>
      <path d="M356,300 L720,300 L720,420 L372,420 Q360,360 356,300 Z" fill={C.green} />
      {[0, 1, 2, 3].map((i) => <R key={i} x={392 + i * 84} y={324} w={68} h={82} r={7} f={C.greenDark} />)}
      <R x={344} y={290} w={380} h={17} r={8} f="#b9b3a4" />
      <R x={344} y={290} w={380} h={7} r={3.5} f="#dcd7ca" />
      <Cup x={398} y={291} s={0.95} />
      <Steam x={398} y={266} />
    </g>
  );
}

export const mistral: Decor = { sky: () => '#e4d3ae', ground: () => '#d9c194',
  Back,
  Front,
  spots: { caisse: [604, 208, 100, 94], cafe: [372, 252, 52, 44], fenetre: [26, 42, 196, 186], miroir: [262, 62, 104, 132], plante: [366, 170, 48, 66], bouteilles: [424, 142, 262, 84], tableau: [494, 36, 122, 88] },
};
