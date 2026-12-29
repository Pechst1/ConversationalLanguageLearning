/** Le jour · the three posters in the back room, 300 × 420, in the flat shapes of the stage. */
import React from 'react';
import type { ReactElement } from 'react';

import { C, L, R } from '../decors/kit';
import type { JeuId } from './matiere';

const Titre = ({ y, size, c, children }: { y: number; size: number; c: string; children: string }) => <text x={150} y={y} textAnchor="middle" fontFamily="AtelierSerif, 'EB Garamond', serif" fontStyle="italic" fontWeight={600} fontSize={size} fill={c}>{children}</text>;
const Sous = ({ y, c, children }: { y: number; c: string; children: string }) => <text x={150} y={y} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={14.5} fill={c}>{children}</text>;

/** Napoléon as he sees himself. */
function Napoleon() {
  return (
    <g className="jx-nap">
      <ellipse cx={0} cy={86} rx={104} ry={15} fill={C.navy} opacity={0.35} />
      <path d="M-86 58Q-112 20-92 2q10 14 30 16Q-44-14 0-14q58 0 78 42 8 18 4 36-6 24-50 28h-66q-44-2-52-34Z" fill="#fffaf0" />
      <path d="M-52 34q8-34 50-32 36 2 42 32-6 24-44 26-40 0-48-26Z" fill="#e6dbc1" /><path d="M-34 36q22 12 54-4M-26 48q20 8 42-4" stroke="#c9ba96" strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d="M20 6q-2-40 6-66h44q8 34-2 74-22 16-48-8Z" fill="#fffaf0" /><path d="M22-14q24 12 50 0l-2 13q-24 11-48 0Z" fill="#fff" />
      <path d="M20-18q-6-34 0-56h54q6 26 0 56-26 14-54 0Z" fill={C.green} />
      <circle cx={47} cy={-84} r={32} fill={C.green} /><path d="M24-104q8-10 22-11" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.22} />
      <path d="M72-94q34-2 48 10 4 8-8 9-22 4-42-1-8-10 2-18Z" fill={C.yellow} /><path d="M76-79q20 4 42-2" stroke={C.brass} strokeWidth={3} strokeLinecap="round" fill="none" />
      <circle cx={62} cy={-93} r={8.5} fill="#fff" /><circle cx={64.5} cy={-92} r={5} fill={C.ink} /><circle cx={66.5} cy={-94} r={1.7} fill="#fff" /><path d="M50-106 72-103" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      {/* the hat, worn across */}
      <path d="M-22-103Q2-112 8-130 20-164 50-160 82-156 88-128 94-112 118-104 104-90 48-92-8-92-22-103Z" fill={C.ink} /><path d="M-18-102Q46-86 113-103" stroke={C.yellow} strokeWidth={5} strokeLinecap="round" fill="none" />
      <circle cx={48} cy={-128} r={13} fill={C.red} /><circle cx={48} cy={-128} r={9} fill="#fff" /><circle cx={48} cy={-128} r={4.6} fill={C.blue} />
      {/* his orders */}
      <path d="M30 6l8 16M44 8v16" stroke={C.red} strokeWidth={6} /><circle cx={39} cy={29} r={7.5} fill={C.yellow} /><circle cx={45} cy={31} r={7.5} fill={C.brass} />
    </g>
  );
}

function Canal(): ReactElement {
  return (
    <>
      <R x={0} y={0} w={300} h={420} f="#f2a65a" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d="M150 232 L128 -160 L172 -160 Z" fill="#f7c26b" transform={`rotate(${i * 25.7} 150 232)`} />)}
      <circle cx={150} cy={214} r={94} fill={C.yellow} />
      {/* the quays */}
      <path d="M0 176 34 164v-22h22v16l26-9v-24h20v18l16-5v88H0Z" fill="#c9745a" /><path d="M300 176l-34-12v-22h-22v16l-26-9v-24h-20v18l-16-5v88h118Z" fill="#c9745a" />
      {[[14, 190], [38, 182], [62, 174], [86, 168], [286, 190], [262, 182], [238, 174], [214, 168]].map(([x, y]) => <R key={x} x={x - 5} y={y} w={10} h={18} r={2} f={C.yellow} />)}
      <path d="M0 236h300v184H0Z" fill="#3f7f8f" /><path d="M112 236h76l74 184H38Z" fill="#5aa0ad" />
      <path d="M0 384q38-16 75 0t75 0 75 0 75 0v36H0Z" fill={C.blue} /><path d="M0 398q38-14 75 0t75 0 75 0 75 0v22H0Z" fill={C.navy} />
      <path d="M22 262h34M236 288h42M30 322h26" stroke="#bfe0df" strokeWidth={5} strokeLinecap="round" />
      <g transform="translate(136 296) scale(1.02)"><Napoleon /></g>
      <path d="M0 392q38-14 75 0t75 0 75 0 75 0v28H0Z" fill={C.navy} opacity={0.94} />
      <Titre y={62} size={54} c={C.ink}>Napoléon</Titre><Sous y={91} c={C.ink}>sur le canal</Sous>
    </>
  );
}

function Coquilles(): ReactElement {
  return (
    <>
      <R x={0} y={0} w={300} h={420} f={C.red} />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-120 + i * 58} 420 L${40 + i * 58} 0`} stroke="#c42c16" strokeWidth={22} />)}
      <Titre y={56} size={33} c={C.cream}>La chasse aux</Titre><Titre y={104} size={54} c={C.yellow}>coquilles</Titre>
      {/* the page as it leaves the press */}
      <g transform="rotate(-7 150 250)">
        <R x={42} y={132} w={216} h={256} r={3} f="#d6c4a0" /><R x={36} y={126} w={216} h={256} r={3} f="#fffaf0" />
        <text x={144} y={158} textAnchor="middle" fontFamily="AtelierSerif, serif" fontStyle="italic" fontWeight={600} fontSize={24} fill={C.ink}>Le journal de Romy</text><R x={50} y={167} w={188} h={2.5} f={C.ink} />
        <text x={50} y={212} fontFamily="AtelierSerif, serif" fontStyle="italic" fontWeight={600} fontSize={27} fill={C.ink}>Il a parti</text><text x={50} y={240} fontFamily="AtelierSerif, serif" fontStyle="italic" fontWeight={600} fontSize={27} fill={C.ink}>ce matin.</text>
        {Array.from({ length: 11 }, (_, i) => <R key={i} x={50} y={257 + i * 11} w={i % 4 === 3 ? 58 : 86} h={4.5} r={2} f="#d8cdb6" />)}{Array.from({ length: 6 }, (_, i) => <R key={i} x={152} y={257 + i * 11} w={i % 3 === 2 ? 60 : 86} h={4.5} r={2} f="#d8cdb6" />)}
        <path d="M68 207q14-5 28-4" stroke={C.red} strokeWidth={5.5} strokeLinecap="round" fill="none" />
        <text x={70} y={190} fontFamily="JourHand, cursive" fontSize={24} fill={C.red}>est</text>
      </g>
      {/* the red pencil */}
      <g transform="translate(160 214) rotate(-42)"><path d="M0 0 26-11V11Z" fill="#f0d2a4" /><path d="M0 0 10-4.2V4.2Z" fill={C.red} /><R x={26} y={-11} w={128} h={22} f={C.yellow} /><R x={26} y={-11} w={128} h={7} f="#f9dc6a" /><R x={26} y={4} w={128} h={7} f={C.brass} /><R x={154} y={-11} w={13} h={22} f={C.stone} /><path d="M167-11h10q8 0 8 11t-8 11h-10Z" fill={C.rose} /></g>
      {/* the shell */}
      <g transform="translate(206 338)"><path d="M0 62Q-62 50-74 4q-6-34 18-38 16-2 20 10-2-32 20-34 14 0 16 16 2-16 16-16 22 2 20 34 4-12 20-10 24 4 18 38Q62 50 0 62Z" fill={C.rose} /><path d="M0 60-2-46M0 60-36-26M0 60 34-26M0 60-62 0M0 60 60 0" stroke="#c9745a" strokeWidth={4} strokeLinecap="round" fill="none" /><path d="M-22 58h44l-7 14h-30Z" fill="#c9745a" /><circle cy={16} r={21} fill="#fffaf0" /><circle cx={-7} cy={8} r={6.5} fill="#fff" /><circle cy={16} r={21} fill="none" stroke="#d8cdb6" strokeWidth={2.5} /></g>
    </>
  );
}

const Malle = ({ x, y, w, h, c, d, a = 0 }: { x: number; y: number; w: number; h: number; c: string; d: string; a?: number }) => (
  <g transform={`rotate(${a} ${x + w / 2} ${y + h})`}>
    <path d={`M${x + w / 2 - 17} ${y} v-6 q0-7 7-7 h20 q7 0 7 7 v6`} stroke={C.woodDark} strokeWidth={6} fill="none" />
    <R x={x} y={y} w={w} h={h} r={9} f={c} /><path d={`M${x} ${y + h * 0.62} h${w} v${h * 0.38 - 9} q0 9 -9 9 h${18 - w} q-9 0 -9 -9 Z`} fill={d} opacity={0.5} />
    {[0.2, 0.72].map((k) => <R key={k} x={x + w * k} y={y} w={w * 0.07} h={h} f={C.woodDark} />)}
    <R x={x + w / 2 - 13} y={y + h * 0.42} w={26} h={h * 0.26} r={4} f={C.yellow} /><circle cx={x + w / 2} cy={y + h * 0.55} r={3} fill={C.ink} />
  </g>
);
function Valises(): ReactElement {
  return (
    <>
      <R x={0} y={0} w={300} h={420} f={C.blue} />
      {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={150} cy={262} r={228 - i * 38} fill={i % 2 ? '#2648a4' : C.blue} />)}
      <Titre y={52} size={31} c={C.cream}>Les valises</Titre><Titre y={104} size={56} c={C.yellow}>perdues</Titre>
      <R x={0} y={372} w={300} h={48} f={C.woodDark} /><R x={0} y={366} w={300} h={10} f={C.woodLight} />
      <Malle x={40} y={300} w={218} h={68} c={C.red} d={C.redDark} /><Malle x={64} y={236} w={168} h={58} c={C.yellow} d={C.brass} a={-3} /><Malle x={92} y={184} w={128} h={48} c={C.green} d={C.greenDark} a={5} />
      {/* the letters that belong into the locks */}
      {[['m', 52, 206, -14, C.cream], ['o', 252, 218, 12, C.rose], ['t', 40, 262, 9, C.yellow], ['s', 262, 278, -10, C.cream], ['é', 238, 160, 16, C.yellow], ['a', 66, 156, -8, C.rose]].map(([l, x, y, a, f]) => (
        <g key={l as string} transform={`translate(${x} ${y}) rotate(${a})`}><circle r={18} fill={f as string} /><text y={9} textAnchor="middle" fontFamily="AtelierSerif, serif" fontStyle="italic" fontWeight={600} fontSize={29} fill={C.ink}>{l as string}</text></g>
      ))}
      {/* the key */}
      <g transform="translate(150 146) rotate(-32)"><circle cx={-24} r={15} fill="none" stroke={C.yellow} strokeWidth={8} /><path d="M-9 0h54M30 0v14M42 0v11" stroke={C.yellow} strokeWidth={8} strokeLinecap="round" /></g>
      <L d="M20 392h40M84 398h54M168 390h36M230 398h44" c="#8a5a32" w={4} />
    </>
  );
}

const DESSINS: Record<JeuId, () => ReactElement> = { canal: Canal, coquilles: Coquilles, valises: Valises, toits: Valises, service: Valises, trou: Valises };
export function Affiche({ jeu }: { jeu: JeuId }) {
  const Dessin = DESSINS[jeu];
  return <svg className="jx-dessin" viewBox="0 0 300 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Dessin /></svg>;
}
