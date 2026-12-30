/** Le jour · a small picture for each of the very first words, on its card (Cartes.tsx). */
import React from 'react';
import type { ReactElement } from 'react';

import { C, L, R } from './decors/kit';

const VIGNETTES: Record<string, () => ReactElement> = {
  'la maison': () => (
    <>
      <R x={30} y={44} w={60} h={50} f={C.sand} />
      <path d="M20,48 L60,14 L100,48 Z" fill={C.red} />
      <R x={52} y={66} w={16} h={28} r={2} f={C.blue} />
      <R x={36} y={54} w={12} h={12} r={1} f={C.yellow} />
      <R x={72} y={54} w={12} h={12} r={1} f={C.yellow} />
    </>
  ),
  'le carnet': () => (
    <>
      <R x={32} y={14} w={58} h={80} r={6} f={C.blue} />
      <R x={32} y={14} w={12} h={80} r={5} f={C.navy} />
      <R x={52} y={28} w={30} h={18} r={2} f={C.cream} />
      <R x={80} y={14} w={4} h={80} f={C.red} />
    </>
  ),
  'la page': () => (
    <>
      <path d="M34,12 L74,12 L90,28 L90,96 L34,96 Z" fill="#ffffff" stroke={C.stone} strokeWidth={2} />
      <path d="M74,12 L74,28 L90,28 Z" fill={C.stone} />
      {[42, 54, 66, 78].map((y, i) => <L key={y} d={`M44,${y} L${i === 3 ? 64 : 80},${y}`} c={C.steel} w={3} />)}
    </>
  ),
  'l’heure': () => (
    <>
      <circle cx={60} cy={54} r={41} fill={C.ink} />
      <circle cx={60} cy={54} r={34} fill={C.cream} />
      {[0, 90, 180, 270].map((a) => <rect key={a} x={58.5} y={24} width={3} height={7} fill={C.slate} transform={`rotate(${a} 60 54)`} />)}
      <L d="M60,54 L60,72" c={C.ink} w={5} />
      <L d="M60,54 L60,30" c={C.red} w={3.4} />
    </>
  ),
  fermé: () => (
    <>
      <path d="M42,50 L42,36 A18,18 0 0 1 78,36 L78,50" fill="none" stroke={C.slate} strokeWidth={8} />
      <R x={30} y={48} w={60} h={46} r={8} f={C.yellow} />
      <circle cx={60} cy={66} r={6} fill={C.ink} />
      <path d="M57,66 L63,66 L65,82 L55,82 Z" fill={C.ink} />
    </>
  ),
  // ---- episode 2
  toujours: () => (
    <>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${31 + (i % 2) * 58} ${31 + (i > 1 ? 46 : 0)})`}>
          <rect x={-25} y={-20} width={50} height={40} rx={4} fill="#ffffff" stroke={C.stone} strokeWidth={2} />
          <R x={-26} y={-21} w={52} h={10} r={4} f={C.red} />
          <path d="M-18,14 Q-20,-6 0,-7 Q20,-6 18,14 Q12,14 9,7 Q0,2 -9,7 Q-12,14 -18,14 Z" fill={C.woodLight} />
          <L d="M-6,-5 L-8,5 M6,-5 L8,5" c={C.wood} w={2.4} />
        </g>
      ))}
    </>
  ),
  'la fenêtre': () => (
    <>
      <R x={24} y={10} w={72} h={82} r={4} f={C.wood} />
      <R x={31} y={17} w={58} h={68} f={C.sky} />
      <circle cx={74} cy={33} r={8} fill={C.yellow} />
      <path d="M31,85 L31,68 Q46,56 60,66 Q74,58 89,70 L89,85 Z" fill={C.greenLight} />
      <R x={57} y={17} w={6} h={68} f={C.wood} />
      <R x={31} y={47} w={58} h={6} f={C.wood} />
      <R x={18} y={90} w={84} h={8} r={3} f={C.woodDark} />
    </>
  ),
  'la clé': () => (
    <>
      <circle cx={34} cy={54} r={21} fill={C.brass} />
      <circle cx={34} cy={54} r={10} fill={C.cream} />
      <R x={52} y={49} w={52} h={10} r={3} f={C.brass} />
      <R x={80} y={56} w={8} h={16} r={2} f={C.brass} />
      <R x={94} y={56} w={8} h={20} r={2} f={C.brass} />
    </>
  ),
  'le canard': () => (
    <>
      <path d="M22,56 Q30,64 46,62 Q58,58 62,48 L84,48 Q92,62 86,74 Q80,86 58,86 Q28,86 22,56 Z" fill={C.woodLight} />
      <path d="M64,50 Q64,28 80,28 Q96,28 96,44 Q96,54 86,58 L66,58 Z" fill={C.green} />
      <path d="M94,40 L112,45 L94,51 Z" fill={C.yellow} />
      <circle cx={84} cy={39} r={3} fill={C.ink} />
      <path d="M8,82 Q21,75 34,82 T60,82 T86,82 T112,82 L112,96 Q112,100 108,100 L12,100 Q8,100 8,96 Z" fill={C.steel} />
      <L d="M40,68 Q54,77 68,66" c={C.wood} w={4} />
      <L d="M66,56 L86,56" c="#ffffff" w={4} />
    </>
  ),
  'la porte': () => (
    <>
      <R x={30} y={6} w={60} h={94} r={3} f={C.woodDark} />
      <R x={36} y={12} w={48} h={88} r={2} f={C.red} />
      <R x={43} y={20} w={34} h={28} r={2} f={C.redDark} />
      <R x={43} y={58} w={34} h={34} r={2} f={C.redDark} />
      <circle cx={78} cy={54} r={4} fill={C.yellow} />
      <R x={20} y={98} w={80} h={6} r={2} f={C.stone} />
    </>
  ),
  // ---- episode 3
  'la nuit': () => (
    <>
      <R x={16} y={8} w={88} h={92} r={10} f={C.night} />
      <path d="M70,24 A24,24 0 1 0 82,66 A20,20 0 1 1 70,24 Z" fill={C.yellow} />
      {[[34, 28, 2.6], [90, 34, 2], [38, 76, 2], [94, 82, 2.6], [28, 52, 1.8]].map(([x, y, r]) => <circle key={`${x}`} cx={x} cy={y} r={r} fill={C.cream} />)}
    </>
  ),
  'la boîte': () => (
    <>
      <path d="M18,46 L60,58 L102,46 L102,86 L60,100 L18,86 Z" fill={C.kraft} />
      <path d="M60,58 L102,46 L102,86 L60,100 Z" fill={C.woodLight} />
      <path d="M18,46 L60,34 L102,46 L60,58 Z" fill={C.woodDark} />
      <path d="M18,46 L60,34 L48,18 L8,30 Z" fill={C.sand} />
      <path d="M102,46 L60,34 L72,18 L112,30 Z" fill={C.sand} />
    </>
  ),
  pleurer: () => (
    <>
      <circle cx={60} cy={50} r={38} fill={C.rose} />
      <L d="M38,42 Q45,48 52,42 M68,42 Q75,48 82,42" c={C.ink} w={4} />
      <L d="M48,70 Q60,60 72,70" c={C.ink} w={4} />
      <path d="M43,52 Q34,68 43,72 Q52,68 43,52 Z" fill={C.steel} />
      <path d="M77,56 Q66,78 77,83 Q88,78 77,56 Z" fill={C.steel} />
    </>
  ),
  'le lait': () => (
    <>
      <path d="M46,10 L74,10 L74,28 Q86,38 86,52 L86,94 Q86,100 80,100 L40,100 Q34,100 34,94 L34,52 Q34,38 46,28 Z" fill={C.sky} />
      <path d="M34,54 L86,54 L86,94 Q86,100 80,100 L40,100 Q34,100 34,94 Z" fill="#ffffff" stroke={C.sky} strokeWidth={3} />
      <R x={43} y={6} w={34} h={10} r={3} f={C.blue} />
      <L d="M44,62 L44,88" c={C.skyLight} w={5} />
    </>
  ),
  'le sucre': () => (
    <>
      {[[14, 58], [62, 58], [38, 16]].map(([x, y]) => (
        <g key={`${x}`} transform={`translate(${x} ${y})`}>
          <path d="M0,12 L22,18 L22,42 L0,36 Z" fill={C.stone} />
          <path d="M44,12 L22,18 L22,42 L44,36 Z" fill="#ffffff" stroke={C.stone} strokeWidth={1.6} />
          <path d="M0,12 L22,4 L44,12 L22,18 Z" fill={C.sand} />
        </g>
      ))}
    </>
  ),
  // ---- episode 4
  'le feu': () => (
    <>
      <path d="M60,6 Q66,28 82,42 Q96,58 90,76 Q82,98 60,98 Q38,98 30,76 Q26,60 38,48 Q42,58 48,58 Q46,30 60,6 Z" fill={C.red} />
      <path d="M61,46 Q64,58 72,66 Q80,76 74,86 Q68,96 60,96 Q50,96 46,86 Q42,76 52,68 Q60,60 61,46 Z" fill={C.yellow} />
    </>
  ),
  'la rue': () => (
    <>
      <R x={8} y={8} w={104} h={56} r={4} f={C.sky} />
      <path d="M8,64 L8,24 L22,14 L38,24 L38,64 Z" fill={C.sand} />
      <path d="M112,64 L112,20 L96,10 L82,20 L82,64 Z" fill={C.rose} />
      {[[15, 30], [25, 30], [15, 46], [25, 46], [88, 28], [100, 28], [88, 44], [100, 44]].map(([x, y]) => <R key={`${x}-${y}`} x={x} y={y} w={7} h={10} f={C.blue} />)}
      <path d="M44,64 L76,64 L108,102 L12,102 Z" fill={C.slate} />
      <L d="M60,68 L60,74 M60,81 L60,88 M60,95 L60,100" c={C.cream} w={4} />
    </>
  ),
  'la peur': () => (
    <>
      <circle cx={60} cy={54} r={38} fill={C.greenLight} />
      <circle cx={46} cy={46} r={10} fill="#ffffff" />
      <circle cx={74} cy={46} r={10} fill="#ffffff" />
      <circle cx={46} cy={47} r={3.6} fill={C.ink} />
      <circle cx={74} cy={47} r={3.6} fill={C.ink} />
      <ellipse cx={60} cy={76} rx={9} ry={11} fill={C.ink} />
      <L d="M34,30 L46,26 M74,26 L86,30" c={C.ink} w={4} />
      <L d="M14,34 Q8,54 14,74 M106,34 Q112,54 106,74" c={C.stone} w={4} />
    </>
  ),
  dormir: () => (
    <>
      <R x={10} y={38} w={8} h={58} r={3} f={C.woodDark} />
      <R x={102} y={56} w={8} h={40} r={3} f={C.woodDark} />
      <R x={14} y={72} w={92} h={16} r={3} f={C.wood} />
      <R x={20} y={52} w={30} h={20} r={8} f="#ffffff" />
      <circle cx={42} cy={54} r={13} fill={C.rose} />
      <L d="M37,54 Q41,58 45,54" c={C.ink} w={2.6} />
      <path d="M50,74 L50,60 Q74,44 104,60 L104,74 Z" fill={C.blue} />
      <L d="M62,28 L74,28 L62,42 L74,42" c={C.ink} w={4} />
      <L d="M84,10 L100,10 L84,28 L100,28" c={C.ink} w={5} />
    </>
  ),
  'la tasse': () => (
    <>
      <path d="M82,48 Q104,46 102,62 Q100,78 78,76" fill="none" stroke={C.blue} strokeWidth={8} />
      <path d="M24,42 L86,42 L82,76 Q80,88 68,88 L42,88 Q30,88 28,76 Z" fill={C.blue} />
      <ellipse cx={55} cy={42} rx={31} ry={8} fill={C.woodDark} />
      <R x={14} y={90} w={82} h={8} r={4} f={C.stone} />
      <L d="M44,28 Q38,20 44,12 M62,28 Q56,20 62,12" c={C.grey} w={4} />
    </>
  ),
  // ---- episode 5
  signer: () => (
    <>
      <rect x={14} y={12} width={78} height={86} rx={3} fill="#ffffff" stroke={C.stone} strokeWidth={2} />
      {[26, 38, 50].map((y) => <L key={y} d={`M24,${y} L82,${y}`} c={C.stone} w={3} />)}
      <L d="M24,82 Q32,62 38,80 T52,78 T66,80" c={C.blue} w={4} />
      <path d="M66,80 L72,66 L104,28 L113,36 L81,74 Z" fill={C.red} />
      <path d="M66,80 L72,66 L81,74 Z" fill={C.ink} />
    </>
  ),
  'le stylo': () => (
    <>
      <path d="M12,96 L22,72 L78,14 L98,32 L40,88 Z" fill={C.blue} />
      <path d="M12,96 L22,72 L40,88 Z" fill={C.brass} />
      <path d="M12,96 L16,86 L22,92 Z" fill={C.ink} />
      <path d="M62,30 L82,48 L98,32 L78,14 Z" fill={C.navy} />
      <L d="M88,26 L64,52" c={C.yellow} w={5} />
    </>
  ),
  attendre: () => (
    <>
      <R x={12} y={68} w={64} h={8} r={3} f={C.wood} />
      <R x={12} y={50} w={64} h={7} r={3} f={C.wood} />
      <L d="M20,76 L20,96 M68,76 L68,96" c={C.slate} w={5} />
      <circle cx={38} cy={26} r={11} fill={C.rose} />
      <path d="M26,40 Q38,34 50,40 L52,70 L24,70 Z" fill={C.green} />
      <L d="M44,72 L60,72 L60,96" c={C.navy} w={8} />
      <circle cx={95} cy={28} r={16} fill={C.ink} />
      <circle cx={95} cy={28} r={12} fill={C.cream} />
      <L d="M95,28 L95,20 M95,28 L101,31" c={C.ink} w={2.6} />
      <R x={92} y={44} w={6} h={54} f={C.ink} />
    </>
  ),
  'la question': () => (
    <>
      <path d="M22,10 L98,10 Q108,10 108,20 L108,66 Q108,76 98,76 L58,76 L36,98 L38,76 L22,76 Q12,76 12,66 L12,20 Q12,10 22,10 Z" fill={C.yellow} />
      <L d="M48,34 Q48,22 60,22 Q73,22 73,34 Q73,42 60,46 L60,52" c={C.ink} w={7} />
      <circle cx={60} cy={64} r={4.4} fill={C.ink} />
    </>
  ),
  'la lettre': () => (
    <>
      <rect x={12} y={22} width={96} height={68} rx={4} fill="#ffffff" stroke={C.stone} strokeWidth={2.4} />
      <L d="M15,87 L48,56 M105,87 L72,56" c={C.stone} w={3} />
      <path d="M12,26 L60,64 L108,26 Q108,22 104,22 L16,22 Q12,22 12,26 Z" fill={C.kraft} />
      <circle cx={60} cy={62} r={10} fill={C.red} />
    </>
  ),
};

/** Whether a word has a picture. */
export const dessine = (fr: string): boolean => fr in VIGNETTES;

export function Vignette({ fr }: { fr: string }) {
  const Art = VIGNETTES[fr];
  return Art ? <svg className="jr-vignette" viewBox="0 0 120 108" aria-hidden="true"><Art /></svg> : null;
}
