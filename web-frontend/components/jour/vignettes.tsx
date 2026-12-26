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
};

/** Whether a word has a picture. */
export const dessine = (fr: string): boolean => fr in VIGNETTES;

export function Vignette({ fr }: { fr: string }) {
  const Art = VIGNETTES[fr];
  return Art ? <svg className="jr-vignette" viewBox="0 0 120 108" aria-hidden="true"><Art /></svg> : null;
}
