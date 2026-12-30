/**
 * Le jour · the little stage of «Le trou de mémoire»: the curtain, what stands behind Gus in each of his parts, the
 * people in the first row and the box in which the learner sits. Only drawing.
 */
import React from 'react';

const C = { ink: '#14110d', cream: '#f8f3e8', red: '#d8321a', deep: '#9c2411', blue: '#1d3a8a', navy: '#14285f', yellow: '#f3c318', brass: '#c49a0a', green: '#2c6a5d', wood: '#a06d3f', dark: '#7d5029', grey: '#9aa8c2', rose: '#eba894' };

const Roi = () => (
  <g>
    {[34, 134, 234].map((x) => <path key={x} d={`M${x} 330V190q0-46 44-46t44 46v140Z`} fill="#5470b4" />)}
    <path d="M96 340V170l18-26 18 26h126l18-26 18 26v170Z" fill={C.brass} /><path d="M112 340V186h166v154Z" fill={C.deep} />
    {[114, 276].map((x) => <circle key={x} cx={x} cy={138} r={11} fill={C.yellow} />)}
    <path d="M171 168l-6-28 16 12 14-20 14 20 16-12-6 28Z" fill={C.yellow} />
  </g>
);
const Baguette = () => (
  <g>
    <path d="M16 340V150h146v190Z" fill="#c9745a" /><path d="M28 340V204h72v136Z" fill={C.navy} /><path d="M112 340V204h38v136Z" fill={C.dark} />
    <path d="M12 200V172h154v28q-13 12-26 0-13 12-25 0-13 12-26 0-13 12-26 0-13 12-25 0-13 12-26 0Z" fill={C.red} />
    {[40, 58, 76].map((x) => <path key={x} d={`M${x} 322l12-68q8-4 10 4l-12 66Z`} fill="#dca04c" />)}
    <path d="M318 340V146" stroke={C.ink} strokeWidth={8} /><path d="M298 146h40l-8-36h-24Z" fill={C.yellow} /><path d="M294 110h48l-24-18Z" fill={C.ink} />
    <circle cx={318} cy={128} r={50} fill={C.yellow} opacity={0.2} />
  </g>
);
const Lion = () => (
  <g>
    {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M195 60 L${-30 + i * 64} 340 h32 Z`} fill={C.red} opacity={0.75} />)}
    <g transform="translate(296 262)">
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={Math.cos(i * 0.628) * 40} cy={Math.sin(i * 0.628) * 40} r={17} fill="#a8551c" />)}
      <circle r={39} fill="#e9a63a" /><circle cx={-13} cy={-7} r={4.6} fill={C.ink} /><circle cx={13} cy={-7} r={4.6} fill={C.ink} /><path d="M-8 6H8L0 14Z" fill={C.ink} /><path d="M0 14v6q-8 9-16 3M0 20q8 9 16 3" fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
    </g>
    {[232, 258, 284, 310, 336, 362].map((x) => <path key={x} d={`M${x} 190V340`} stroke={C.ink} strokeWidth={5} />)}<path d="M224 188h146M224 336h146" stroke={C.ink} strokeWidth={8} />
  </g>
);
const Tante = () => (
  <g>
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${20 + i * 70} 60V340`} stroke="#5470b4" strokeWidth={18} opacity={0.55} />)}
    <circle cx={86} cy={164} r={34} fill={C.cream} stroke={C.dark} strokeWidth={9} /><path d="M86 164v-20M86 164l13 8" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
    <path d="M250 340V222q0-28 28-28h50q28 0 28 28v118Z" fill={C.green} /><path d="M236 340v-64q0-15 16-15t16 15v20h70v-20q0-15 16-15t16 15v64Z" fill="#457c6d" />
    <path d="M34 340v-62h92v62" fill="none" stroke={C.dark} strokeWidth={7} /><path d="M26 276h108" stroke={C.dark} strokeWidth={9} strokeLinecap="round" />
    <path d="M52 270v-26q0-6 6-6h44q6 0 6 6v26Z" fill={C.cream} /><path d="M52 246q9 9 18 0 10 9 19 0 10 9 19 0v-8H52Z" fill={C.rose} /><circle cx={80} cy={232} r={6} fill={C.red} />
  </g>
);
const Voleur = () => (
  <g>
    <rect x={26} y={118} width={132} height={150} rx={5} fill={C.cream} /><rect x={36} y={128} width={112} height={130} fill={C.navy} /><circle cx={112} cy={162} r={18} fill={C.yellow} /><circle cx={104} cy={157} r={16} fill={C.navy} />
    <path d="M92 128v130M36 194h112" stroke={C.cream} strokeWidth={7} /><path d="M18 104h148l-10 60q-22 10-32-26h-64q-10 36-32 26Z" fill={C.deep} />
    <path d="M232 340V214h136v126Z" fill={C.ink} /><path d="M224 268h152v22H224Z" fill="#2b2620" /><path d="M230 262h140v11H230Z" fill={C.cream} />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${240 + i * 15} 262v7`} stroke={C.ink} strokeWidth={6} />)}
    <path d="M300 214v-30M300 184q18-16 0-30-18 14 0 30Z" fill={C.yellow} stroke={C.brass} strokeWidth={5} />
  </g>
);
const Discours = () => (
  <g>
    {[60, 330].map((x) => <g key={x}><path d={`M${x} 340V104`} stroke={C.brass} strokeWidth={6} /><circle cx={x} cy={102} r={8} fill={C.yellow} /></g>)}
    {[[63, 1], [327, -1]].map(([x, s]) => <g key={x} transform={`translate(${x} 114) scale(${s} 1)`}><path d="M0 0q14 8 24 2v84q-10 8-24 0Z" fill={C.navy} /><path d="M24 2q12-6 22 0v84q-10-6-22 0Z" fill={C.cream} /><path d="M46 2q12 6 24-2v84q-12 10-24 2Z" fill={C.red} /></g>)}
    <circle cx={195} cy={150} r={42} fill={C.yellow} opacity={0.9} /><path d="M195 122l8 18 20 2-15 13 5 20-18-11-18 11 5-20-15-13 20-2Z" fill={C.deep} />
  </g>
);
const Fantome = () => (
  <g>
    <path d="M-20 340 195 40 410 340" fill="none" stroke={C.dark} strokeWidth={22} /><path d="M30 262h330" stroke={C.dark} strokeWidth={14} />
    <circle cx={92} cy={166} r={34} fill={C.navy} stroke={C.dark} strokeWidth={8} /><circle cx={98} cy={162} r={15} fill={C.yellow} />
    <path d="M288 340V226q0-42 36-42t36 42v114l-12-12-12 12-12-12-12 12-12-12Z" fill={C.cream} opacity={0.92} /><ellipse cx={312} cy={226} rx={5} ry={8} fill={C.ink} /><ellipse cx={336} cy={226} rx={5} ry={8} fill={C.ink} /><ellipse cx={324} cy={250} rx={7} ry={9} fill={C.ink} />
    <path d="M40 340v-52h76v52Z" fill={C.wood} /><path d="M40 306h76M78 288v52" stroke={C.dark} strokeWidth={5} />
  </g>
);
const DECORS: Record<string, () => React.ReactElement> = { roi: Roi, baguette: Baguette, lion: Lion, tante: Tante, voleur: Voleur, discours: Discours, fantome: Fantome };

/** The stage without anybody on it. */
export function Scene({ piece }: { piece: string }) {
  const Decor = DECORS[piece] ?? Discours;
  return (
    <svg className="jx-planches" viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect y={-400} width={390} height={760} fill="#3f5ba3" /><ellipse cx={195} cy={250} rx={150} ry={150} fill="#7f9bd0" opacity={0.55} />
      <g key={piece} className="jx-decor"><Decor /></g>
      <path d="M0 336h390v84H0Z" fill={C.wood} /><path d="M0 336h390v6H0Z" fill="#c08a52" />
      {[352, 372, 396].map((y) => <path key={y} d={`M0 ${y}h390`} stroke={C.dark} strokeWidth={2.4} />)}
      <ellipse cx={195} cy={372} rx={118} ry={20} fill="#ffe9a8" opacity={0.55} />
    </svg>
  );
}
/** The curtain hangs from the top of the screen, whatever its height. */
export const Rideau = () => (
  <svg className="jx-rideau" viewBox="0 0 390 600" preserveAspectRatio="none" aria-hidden="true">
    {[[0, 1], [390, -1]].map(([x, s]) => (
      <g key={x} transform={`translate(${x} 0) scale(${s} 1)`}><path d="M0 0h62q-2 300-24 600H0Z" fill={C.red} /><path d="M12 0h11q0 300-8 600H6ZM38 0h11q-2 300-20 600h-9Z" fill={C.deep} opacity={0.6} /></g>
    ))}
  </svg>
);
export const Lambrequin = () => (
  <svg className="jx-lambrequin" viewBox="0 0 390 70" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 0h390v44q-32 34-65 0-32 34-65 0-33 34-65 0-33 34-65 0-33 34-65 0-33 34-65 0Z" fill={C.red} /><path d="M0 44q32 34 65 0 32 34 65 0 32 34 65 0 32 34 65 0 32 34 65 0 32 34 65 0" fill="none" stroke={C.yellow} strokeWidth={6} />
    {[65, 130, 195, 260, 325].map((x) => <path key={x} d={`M${x} 0v42`} stroke={C.deep} strokeWidth={6} opacity={0.5} />)}
  </svg>
);
/** The heads of the first row, from behind. */
const TETES: Array<[number, string]> = [
  [0, 'M4 60q0-34 22-34t22 34ZM26 28q-14 0-14-14T26 0t14 14-14 14Z'], [1, 'M2 60q2-26 24-26t24 26ZM26 36q-15 0-15-16h30q0 16-15 16ZM6 20h40q0-5-8-5l-3-13H17l-3 13q-8 0-8 5Z'], [2, 'M4 60q0-28 22-28t22 28ZM26 34q-15 0-15-15T26 5t15 14-15 15ZM20 6q0-6 6-6t6 6-6 6-6-6Z'],
  [3, 'M2 60q2-26 24-26t24 26ZM26 36q-18 0-18-18T26 2t18 16-18 18Z'], [4, 'M4 60q0-28 22-28t22 28ZM26 34q-13 0-13-14T26 6t13 14-13 14ZM12 16q14-16 28 0l6 2q-20-8-40 0Z'], [5, 'M4 60q0-32 22-32t22 32ZM26 30q-14 0-14-14T26 2t14 14-14 14ZM10 40V14q4-12 16-12t16 12v26Z'],
];
export const Public = ({ humeur }: { humeur: 'rit' | 'bravo' | null }) => (
  <div className="jx-public" data-humeur={humeur ?? undefined} aria-hidden="true">
    {TETES.map(([i, d]) => <svg key={i} viewBox="0 0 52 60" style={{ '--i': i } as React.CSSProperties}><path d={d} fill={i % 2 ? '#2a2119' : C.ink} /></svg>)}
  </div>
);
/** The prompter's box: a little roof, open towards the stage. */
export const Trappe = () => (
  <svg viewBox="0 0 120 76" aria-hidden="true"><path d="M4 76V52Q4 6 60 6t56 46v24Z" fill={C.dark} /><path d="M14 76V54q0-38 46-38t46 38v22Z" fill={C.wood} /><path d="M26 76V60q0-30 34-30t34 30v16Z" fill={C.ink} /></svg>
);
