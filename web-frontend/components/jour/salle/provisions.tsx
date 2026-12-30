/** Le jour · what is carried at the Mistral, 64 × 64 each, in the flat shapes of the stage. No words: what it is has to be known. */
import React from 'react';
import type { ReactElement } from 'react';

import { C, L, R } from '../decors/kit';
import { lire } from './commandes';
import type { Chose } from './commandes';

const VERRE = '#cfe3ea';
const Assiette = ({ y = 50 }: { y?: number }) => <><ellipse cx={32} cy={y} rx={28} ry={8} fill="#fff" /><ellipse cx={32} cy={y - 1} rx={19} ry={4.6} fill="#e4ddcc" /></>;
const Vapeur = ({ x = 32 }: { x?: number }) => <L d={`M${x - 7} 16q-4-4 0-8t0-6M${x + 5} 16q-4-4 0-8t0-6`} c="#b9b2a2" w={2.6} />;
const Tasse = ({ c, dans, children }: { c: string; dans: string; children?: React.ReactNode }) => (
  <><ellipse cx={30} cy={56} rx={24} ry={5} fill={c} opacity={0.55} /><path d="M46 31h5a8 8 0 0 1 0 16h-6" fill="none" stroke={c} strokeWidth={5} /><path d="M11 24h37v14q0 17-18.5 17T11 38Z" fill={c} /><ellipse cx={29.5} cy={24.5} rx={18.5} ry={5} fill={dans} />{children}</>
);

const DESSINS: Record<Chose, () => ReactElement> = {
  cafe: () => <><Vapeur x={30} /><Tasse c={C.blue} dans="#3a2115" /></>,
  the: () => <><Vapeur x={30} /><Tasse c={C.green} dans="#d98a2b"><L d="M22 26q-2 10-4 13" c={C.cream} w={2} /><R x={11} y={37} w={12} h={13} r={2} f={C.yellow} /><path d="M17 40q5 3 0 7-5-4 0-7Z" fill={C.green} /></Tasse></>,
  eau: () => <><path d="M17 10h30l-4 46H21Z" fill={VERRE} /><path d="M19 26h26l-2.5 29H21.5Z" fill="#8fc0d6" /><path d="M23 30l1.5 20" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.75} /></>,
  verre: () => <><path d="M17 8h30l-4 48H21Z" fill="none" stroke="#8aa9b8" strokeWidth={3.6} strokeLinejoin="round" /><path d="M20 50h24l-.6 6H21Z" fill="#b8d1db" /><path d="M24 15l2 27" stroke="#c9dde6" strokeWidth={3.4} strokeLinecap="round" /></>,
  carafe: () => <><path d="M26 4h13l-2 14q13 8 13 23 0 18-18 18T14 41q0-15 14-23Z" fill={VERRE} /><path d="M17 32h31q2 4 2 9 0 18-18 18T14 41q0-5 3-9Z" fill="#8fc0d6" /><path d="M21 38q-1 9 4 14" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.75} /></>,
  jus: () => <><L d="M36 24 44 3h8" c={C.red} w={3.6} /><path d="M17 16h30l-4 41H21Z" fill={VERRE} /><path d="M18 23h28l-3.3 33H21.3Z" fill="#f08a24" /><circle cx={18} cy={17} r={9} fill={C.yellow} /><circle cx={18} cy={17} r={6} fill="#f9a93c" /></>,
  lait: () => <><path d="M18 10h26l7 7-5 4v31q0 6-6 6H22q-6 0-6-6V24Z" fill="#fff" /><path d="M46 26h6q6 0 6 8t-7 11l-5 1" fill="none" stroke="#fff" strokeWidth={5} /><ellipse cx={31} cy={14} rx={13} ry={3.6} fill="#e6e0d2" /><path d="M16 38h30v8H16Z" fill={C.blue} /></>,
  sucre: () => <>{[[8, 34], [31, 34], [20, 13]].map(([x, y]) => <g key={x}><path d={`M${x} ${y + 6} ${x + 9} ${y} ${x + 25} ${y + 3} ${x + 16} ${y + 9}Z`} fill="#fff" /><path d={`M${x} ${y + 6} ${x + 16} ${y + 9}v15L${x} ${y + 21}Z`} fill="#efe8d8" /><path d={`M${x + 16} ${y + 9} ${x + 25} ${y + 3}v15l-9 6Z`} fill="#d8cdb6" /></g>)}</>,
  sel: () => <><path d="M21 20h22l5 33q0 5-5 5H21q-5 0-5-5Z" fill={VERRE} /><path d="M19 37h26l3 16q0 5-5 5H21q-5 0-5-5Z" fill="#fff" /><path d="M21 20q0-13 11-13t11 13Z" fill={C.slate} />{[27, 32, 37].map((x) => <circle key={x} cx={x} cy={14} r={1.7} fill="#fff" />)}<L d="M22 4l-3-2M42 4l3-2" c="#fff" w={2} /></>,
  moutarde: () => <><path d="M14 22h36v28q0 8-8 8H22q-8 0-8-8Z" fill="#e0a91a" /><R x={12} y={12} w={40} h={11} r={4} f={C.greenDark} /><R x={14} y={32} w={36} h={14} f={C.cream} /><L d="M20 39h24" c={C.red} w={3} /></>,
  beurre: () => <><Assiette y={49} /><path d="M12 32 40 26l13 6-28 8Z" fill="#fbe38a" /><path d="M12 32v12l13 6V40Z" fill="#f3cf56" /><path d="M25 40 53 32v11l-28 7Z" fill="#e9bd3a" /></>,
  pain: () => <g transform="rotate(-32 32 32)"><path d="M2 32q0-11 12-11h36q12 0 12 11t-12 11H14Q2 43 2 32Z" fill="#c98338" /><path d="M5 30q2-7 10-7h34q8 0 10 7Z" fill="#dfa259" />{[15, 27, 39, 50].map((x) => <L key={x} d={`M${x - 4} 37l8-12`} c="#f6dcae" w={4} />)}</g>,
  croissant: () => <><path d="M4 46Q2 20 32 14 62 20 60 46q-1 6-7 3-7-13-21-13T11 49q-6 3-7-3Z" fill="#d98c36" /><path d="M15 25q4 6 3 17M27 17q0 9 1 19M41 18q-1 9-3 18M51 27q-5 5-5 15" stroke="#b56a20" strokeWidth={3.4} strokeLinecap="round" fill="none" /><path d="M10 34Q14 20 30 17" stroke="#f3bd72" strokeWidth={3.4} strokeLinecap="round" fill="none" /></>,
  sandwich: () => <g transform="rotate(-12 32 34)"><path d="M4 27q0-13 28-13t28 13Z" fill="#d9964a" /><path d="M3 28h58q-2 7-8 3-5 6-11 0-5 6-10 0-6 6-11 0-6 5-10 0-6 3-8-3Z" fill="#6da34d" /><R x={5} y={33} w={54} h={5} f="#eb9c98" /><R x={5} y={38} w={54} h={4} f={C.yellow} /><path d="M4 42h56v3q0 6-6 6H10q-6 0-6-6Z" fill="#c98338" /></g>,
  soupe: () => <><Vapeur /><path d="M5 28h54q0 26-20 29H25Q5 54 5 28Z" fill={C.red} /><ellipse cx={32} cy={28} rx={27} ry={7} fill="#fff" /><ellipse cx={32} cy={28.5} rx={22.5} ry={5} fill="#f0a03a" /><circle cx={25} cy={28} r={2.2} fill={C.green} /><circle cx={38} cy={29.5} r={2.2} fill={C.green} /></>,
  salade: () => <><path d="M8 32q-4-10 7-12 2-12 14-9 8-9 16 2 12 0 9 11 7 4 1 11Z" fill="#6da34d" /><path d="M17 30q2-10 12-14M34 31q2-9 12-10" stroke="#a9cf7c" strokeWidth={3} strokeLinecap="round" fill="none" /><circle cx={23} cy={28} r={6} fill={C.red} /><circle cx={42} cy={29} r={5} fill={C.red} /><path d="M4 33h56q-1 25-20 25H24Q5 58 4 33Z" fill="#fff" /><path d="M8 42h48" stroke="#d8cdb6" strokeWidth={2.6} /></>,
  frites: () => <>{[[14, 12, -10], [21, 5, -4], [28, 10, 2], [35, 4, 3], [42, 9, 8], [48, 15, 13]].map(([x, y, a]) => <R key={x} x={x} y={y} w={7} h={36} r={1.5} f={x % 4 ? '#f6cb4a' : '#eab52c'} />)}<path d="M9 30q23 9 46 0l-6 29H15Z" fill={C.red} /><path d="M22 34l2 24M42 34l-2 24" stroke="#fff" strokeWidth={4.6} /></>,
  fromage: () => <><path d="M4 36 44 12q14 6 16 22Z" fill="#fbdc74" /><path d="M4 36l56-2v19L4 56Z" fill={C.yellow} /><circle cx={19} cy={46} r={4.6} fill="#d8a514" /><circle cx={36} cy={43} r={3.3} fill="#d8a514" /><circle cx={49} cy={48} r={4.2} fill="#d8a514" /></>,
  oeuf: () => <><path d="M18 27Q19 5 32 5t14 22Z" fill="#f6dfc4" /><path d="M24 20q1-9 6-10" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" /><path d="M14 27h36q0 14-13 17v7q8 1 9 7H18q1-6 9-7v-7Q14 41 14 27Z" fill={C.blue} /></>,
  tarte: () => <><Assiette y={50} /><path d="M6 34 52 17q8 7 8 17Z" fill="#c93a2b" />{[[25, 31], [38, 25], [49, 27], [39, 32]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={4.6} fill="#e86a4c" />)}<path d="M6 34h54v8L6 41Z" fill="#dfa259" /><path d="M52 14q12 8 11 27h-6q0-15-9-23Z" fill="#c98338" /></>,
  gateau: () => <><ellipse cx={32} cy={56} rx={29} ry={5} fill="#fff" /><path d="M8 27h48v26q0 3-24 3T8 53Z" fill="#6b3a22" /><path d="M8 27q0-7 24-7t24 7v7q-3 7-6 0-4 8-9 1-4 8-9 0-5 7-9-1-5 6-9 0-4 5-6 0Z" fill="#f6b8c0" /><path d="M8 44h48v4H8Z" fill="#f6dcae" /><circle cx={32} cy={15} r={6.5} fill={C.red} /><L d="M33 9q2-6 8-6" c={C.green} w={2.6} /></>,
  glace: () => <><path d="M20 36h24L32 61Z" fill="#d99a4e" /><path d="M24 44l12 8M40 44l-12 8" stroke="#b97a32" strokeWidth={2} /><circle cx={22} cy={26} r={11.5} fill="#f6b8c0" /><circle cx={42} cy={26} r={11.5} fill="#8a5a3c" /><circle cx={32} cy={14} r={11.5} fill="#fbeec4" /><path d="M27 9q2-3 5-3" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" fill="none" /></>,
  citron: () => <><path d="M3 33q4-3 6-9 7-13 24-13 15 0 20 12 3 5 8 7-5 4-8 9-6 13-21 13-17 0-23-12-2-5-6-7Z" fill={C.yellow} /><path d="M16 25q6-8 17-8" stroke="#fbeec4" strokeWidth={4} strokeLinecap="round" fill="none" /><g transform="translate(43 46)"><circle r={15} fill="#e9b400" /><circle r={12} fill="#fdf3b4" />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M0-2 4-9.5q-4-2.5-8 0Z" fill={C.yellow} transform={`rotate(${a})`} />)}</g></>,
  couteau: () => <g transform="rotate(38 32 32)"><path d="M27-4q12 6 11 38H27Z" fill="#dfe6ea" /><path d="M27-4v38h3V0Z" fill="#fff" /><R x={26} y={34} w={12} h={33} r={5} f={C.ink} /><circle cx={32} cy={43} r={1.7} fill="#dfe6ea" /><circle cx={32} cy={55} r={1.7} fill="#dfe6ea" /></g>,
  fourchette: () => <g transform="rotate(38 32 32)"><path d="M22-4v16q0 9 7 10v42q0 4 3 4t3-4V22q7-1 7-10V-4h-4v14h-4V-4h-4v14h-4V-4Z" fill="#b4c0c8" /><path d="M31 24v38" stroke="#fff" strokeWidth={2} opacity={0.6} /></g>,
  cuillere: () => <g transform="rotate(38 32 32)"><ellipse cx={32} cy={8} rx={11} ry={15} fill="#b4c0c8" /><ellipse cx={32} cy={7} rx={7} ry={10.5} fill="#dfe6ea" /><path d="M29.5 22h5l1 42q0 4-3.5 4t-3.5-4Z" fill="#b4c0c8" /></g>,
  serviette: () => <><path d="M8 12h40l8 8v36H16l-8-8Z" fill="#fff" /><path d="M8 12h40v36H8Z" fill="#f4efe4" /><path d="M8 21h40M8 39h40M17 12v36M39 12v36" stroke={C.red} strokeWidth={3} /><path d="M48 12l8 8v36l-8-8Z" fill="#ddd3bf" /></>,
  addition: () => <><path d="M13 4h38v54l-6-5-6 5-7-5-7 5-6-5-6 5Z" fill="#fff" /><path d="M20 14h13M20 22h13M20 30h13M39 14h6M39 22h6M39 30h6" stroke="#b9b2a2" strokeWidth={2.8} strokeLinecap="round" /><text x={32} y={50} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={16} fill={C.red}>€</text></>,
  carte: () => <><path d="M32 10Q20 3 5 7v46q15-3 27 4Z" fill={C.green} /><path d="M32 10Q44 3 59 7v46q-15-3-27 4Z" fill={C.greenDark} /><path d="M32 13Q22 8 10 10v38q12-2 22 4Z" fill={C.cream} /><path d="M32 13q10-5 22-3v38q-12-2-22 4Z" fill="#fff" /><path d="M15 20q7-1 12 2M15 28q7-1 12 2M15 36q7-1 12 2M37 30q6-3 12-2M37 38q6-3 12-2" stroke="#b9b2a2" strokeWidth={2.6} strokeLinecap="round" fill="none" /><circle cx={43} cy={20} r={4} fill={C.red} /></>,
};

const Un = ({ chose }: { chose: Chose }) => { const D = DESSINS[chose]; return <D />; };
/** One card of the counter: the thing, and how many of it. */
export function Provision({ carte, size = 58 }: { carte: string; size?: number }) {
  const { chose, n } = lire(carte);
  const shown = n === 1 ? [[0, 0, 1]] : n === 2 ? [[-1, 12, 0.72], [19, -1, 0.72]] : [[-4, 18, 0.62], [28, 18, 0.62], [12, -4, 0.62]];
  return (
    <span className="jx-prov" style={{ width: size, height: size }}>
      <svg viewBox="-3 -3 70 70" width={size} height={size} aria-hidden="true">{shown.map(([x, y, k]) => <g key={`${x}`} transform={`translate(${x} ${y}) scale(${k})`}><Un chose={chose} /></g>)}</svg>
      {n > 1 ? <b>{n}</b> : null}
    </span>
  );
}
