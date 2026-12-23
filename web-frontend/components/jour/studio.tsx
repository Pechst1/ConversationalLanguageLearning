/** Le jour · the things of the second week (objets.tsx): Gus's badge, the back of a picture, a sum, two hands. */
import React from 'react';

import { CastRig } from '@/components/cast/CastRig';

import { C, L, R } from './decors/kit';
import { HAND, SERIF, Text } from './traits';
import type { Obj } from './traits';

const badge: Obj = {
  w: 290, h: 200, tilt: -2,
  Art: () => (
    <>
      <path d="M128,0 L162,0 L158,26 L132,26 Z" fill={C.red} />
      <R x={0} y={18} w={290} h={182} r={12} f="#ffffff" />
      <path d="M0,30 Q0,18 12,18 L278,18 Q290,18 290,30 L290,56 L0,56 Z" fill={C.blue} />
      <R x={128} y={26} w={34} h={7} r={3.5} f={C.navy} />
      <Text x={145} y={49} s={13} f="#fff" b={700}>SERVICE OFFICIEL</Text>
      <R x={16} y={70} w={84} h={100} r={4} f={C.sky} />
      <svg x={16} y={70} width={84} height={100} viewBox="0 0 84 100"><CastRig id="gus" mood="ravie" size={84} crop="bust" still /></svg>
      <Text x={116} y={98} s={17} a="start" b={700}>Inspecteur</Text>
      <Text x={116} y={120} s={17} a="start" b={700}>des ascenseurs</Text>
      <L d="M116,134 L212,134 M116,150 L190,150" c={C.stone} w={3} />
      <circle cx={242} cy={154} r={28} fill="none" stroke="#8a5a32" strokeWidth={5} opacity={0.75} /><circle cx={243} cy={155} r={22} fill="none" stroke="#8a5a32" strokeWidth={1.6} opacity={0.5} />
      <path d="M262,176 q8,6 5,12" fill="none" stroke="#8a5a32" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      <Text x={242} y={159} s={12} font={SERIF} i f="#8a5a32" b={700}>vu et bu</Text>
    </>
  ),
  spots: { metier: [110, 78, 168, 48], photo: [12, 66, 92, 108], tampon: [208, 128, 70, 64] },
};

/** The back of the picture in the Mistral. */
const dos: Obj = {
  w: 300, h: 220, tilt: 1,
  Art: () => (
    <>
      <R x={0} y={0} w={300} h={220} r={3} f="#8a5f38" /><R x={16} y={16} w={268} h={188} f="#e4d3ae" />
      <path d="M16,16 L46,46 M284,16 L254,46 M16,204 L46,174 M284,204 L254,174" stroke="#6b4428" strokeWidth={2} />
      <R x={143} y={16} w={14} h={188} f="#9b6d42" o={0.25} />
      {/* the string it hangs on */}
      <circle cx={44} cy={32} r={5} fill={C.steel} /><circle cx={256} cy={32} r={5} fill={C.steel} /><path d="M44,32 Q150,62 256,32" fill="none" stroke="#f3ead2" strokeWidth={4} />
      <Text x={36} y={94} s={27} font={HAND} a="start" f={C.blue}>Pour L.</Text>
      <Text x={150} y={134} s={30} font={HAND} f={C.blue}>Elle a tes mains.</Text>
      <Text x={250} y={180} s={25} font={HAND} a="end" f={C.blue}>le 3 mars 1971</Text>
    </>
  ),
  spots: { fil: [36, 20, 228, 36], texte: [30, 66, 240, 78], date: [122, 152, 150, 40] },
};

/** Lila's sum. */
const calcul: Obj = {
  w: 280, h: 240, tilt: -2,
  Art: () => (
    <>
      <R x={0} y={0} w={280} h={240} r={4} f="#fffdf6" />
      {Array.from({ length: 11 }, (_, i) => <L key={i} d={`M0,${20 + i * 20} H280`} c="#dbe6f0" w={1.4} />)}
      {Array.from({ length: 13 }, (_, i) => <L key={i} d={`M${20 + i * 20},0 V240`} c="#dbe6f0" w={1.4} />)}
      <Text x={20} y={50} s={25} font={HAND} a="start" f={C.blue}>août 1970</Text><Text x={134} y={50} s={22} font={HAND} a="start">Odile part</Text>
      <path d="M52,64 L52,92 M44,83 L52,94 L60,83" fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      <Text x={20} y={124} s={25} font={HAND} a="start" f={C.blue}>3 mars 1971</Text><Text x={150} y={124} s={22} font={HAND} a="start">Maman naît</Text>
      <L d="M18,146 L262,146" c={C.ink} w={3} />
      <Text x={20} y={186} s={31} font={HAND} a="start" f={C.red}>= 7 mois !</Text>
      <path d="M22,198 q14,-9 28,0 t28,0 t28,0 t24,-2" fill="none" stroke={C.red} strokeWidth={3} strokeLinecap="round" />
      <Text x={262} y={226} s={18} font={HAND} a="end" f={C.slate}>(recompté : 7 mois)</Text>
    </>
  ),
  spots: { depart: [12, 24, 252, 38], naissance: [12, 98, 252, 38], total: [12, 154, 252, 80] },
};

/* An open right hand, seen from the back, drawn with the thumb of a left one. */
const Main = ({ c, w }: { c: string; w: number }) => (
  <g fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    <path d="M24,150 L22,104 Q14,72 20,46 Q26,40 31,46 L36,78 Q35,44 40,24 Q47,17 53,24 L55,76 Q57,38 62,20 Q70,14 75,22 L74,78 Q80,48 86,34 Q94,30 97,38 L92,92" />
    <path d="M92,92 Q104,82 116,82 Q126,86 120,95 Q106,104 98,122 Q92,138 88,150" />
    <path d="M42,46 h8 M64,42 h9 M84,54 h8 M24,64 h7" strokeWidth={w * 0.6} />
  </g>
);
/** Two drawings, and the same mistake in both. */
const mains: Obj = {
  w: 320, h: 220, tilt: 0,
  Art: () => (
    <>
      <g transform="rotate(-3 80 110)"><R x={4} y={10} w={148} h={200} r={3} f="#f3e6c8" /><g transform="translate(14 26)"><Main c="#5b4a3a" w={3.4} /></g><Text x={132} y={200} s={18} font={SERIF} i a="end" f="#5b4a3a">L. Aubry</Text></g>
      <g transform="rotate(3 240 110)"><R x={168} y={10} w={148} h={200} r={3} f="#ffffff" /><g transform="translate(178 26)"><Main c={C.blue} w={3.4} /></g><Text x={296} y={200} s={20} font={HAND} a="end" f={C.red}>Lila</Text></g>
    </>
  ),
  spots: { pouce: [262, 100, 52, 52], doigts: [190, 28, 84, 68], signature: [246, 176, 62, 34] },
};

export const STUDIO = { badge, dos, calcul, mains };
