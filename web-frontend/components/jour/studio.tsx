/** Le jour · the things of the second and third week (objets.tsx): Gus's badge, the back of a picture, a sum, two hands; Camille's model, Gus's photo, a postcard. */
import React from 'react';

import { CastRig } from '@/components/cast/CastRig';

import { C, L, R } from './decors/kit';
import { HAND, MONO, Photo, SERIF, Text } from './traits';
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
      <Text x={48} y={180} s={27} font={HAND} a="start" f={C.blue}>O.</Text>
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

/* An open hand whose thumb grows next to the little finger: wrong at a glance, whichever hand one holds up beside it. */
const Main = ({ c, w }: { c: string; w: number }) => (
  <g fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    <path d="M24,150 L20,100 Q14,62 19,36 Q26,29 32,36 L37,78 Q36,40 41,20 Q48,13 54,20 L56,76 Q58,42 63,26 Q70,20 75,28 L75,82 Q80,68 84,60 Q91,56 94,63 L92,92" />
    <path d="M92,92 Q104,82 116,82 Q126,86 120,95 Q106,104 98,122 Q92,138 88,150" />
    <path d="M22,54 h8 M43,42 h9 M64,48 h8 M82,76 h8" strokeWidth={w * 0.6} />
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

/* Somebody of the house, two centimetres high: a head, a coat, and what one knows them by. */
const Pion = ({ x, y, coat, skin = '#e0a988', hair = '#4a3426', children }: { x: number; y: number; coat: string; skin?: string; hair?: string; children?: React.ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-8,0 L-6,-17 Q0,-21 6,-17 L8,0 Z" fill={coat} />
    <circle cx={0} cy={-24} r={6.4} fill={skin} />
    <path d="M-6.6,-24 Q-6,-32 0,-31.5 Q6,-32 6.6,-24 Q0,-28 -6.6,-24 Z" fill={hair} />
    {children}
  </g>
);
/** The house, 1:50, cut open like a cake. Everybody has a place in it but one. */
const maquette: Obj = {
  w: 330, h: 330, tilt: 0,
  Art: () => (
    <>
      <R x={0} y={0} w={330} h={330} r={8} f="#8a5a32" /><R x={0} y={0} w={330} h={318} r={8} f="#b9875a" />
      <R x={14} y={284} w={302} h={26} r={3} f={C.sand} /><R x={14} y={296} w={302} h={14} r={3} f={C.steel} />
      {/* the walls, the roof, five floors */}
      <path d="M34,62 L70,20 L206,20 L242,62 Z" fill={C.slate} /><R x={104} y={34} w={30} h={20} r={2} f={C.sky} />
      <R x={42} y={62} w={192} h={222} f="#fbf6e9" />
      {[[62, '#e8d6b0'], [106, '#f0dfb8'], [150, '#dfe8ee'], [194, '#e9ddc4'], [238, '#4d8576']].map(([y, f]) => <R key={y} x={48} y={(y as number) + 4} w={180} h={40} f={f as string} />)}
      {[106, 150, 194, 238].map((y) => <R key={y} x={42} y={y} w={192} h={4} f={C.stone} />)}
      {[84, 128, 172, 216].map((y) => <R key={y} x={196} y={y - 6} w={18} h={18} f={C.cream} />)}
      {/* third floor: her stove and her window */}
      <R x={56} y={130} w={16} h={20} r={2} f={C.cream} /><R x={58} y={136} w={12} h={9} f={C.slate} />
      {/* second floor: four centimetres of sofa */}
      <R x={78} y={176} w={62} h={18} r={5} f={C.red} /><R x={74} y={168} w={12} h={26} r={4} f={C.redDark} />
      {/* the bar */}
      <R x={48} y={242} w={180} h={8} f={C.red} /><Text x={138} y={249} s={8} font={SERIF} i f={C.cream} b={600}>Le Mistral</Text>
      <Pion x={176} y={283} coat={C.greenDark} hair="#8d8a86"><circle cx={11} cy={-13} r={3.4} fill="#fff" stroke={C.steel} /></Pion>
      <R x={150} y={268} w={74} h={16} r={2} f={C.wood} />
      <Pion x={110} y={284} coat={C.blue} hair="#c9803a" /><Pion x={76} y={284} coat={C.yellow} hair="#2a1c14" />
      <g transform="translate(112 180) rotate(-78)"><Pion x={0} y={18} coat="#6b4428" hair="#c9c2b2" /></g>
      {/* Marin on the roof, with a handkerchief */}
      <Pion x={178} y={24} coat={C.steel} hair="#7a4a2c"><path d="M6,-20 l9,-2 l-1,9 l-8,1 Z" fill="#fff" /></Pion>
      {/* Napoléon */}
      <g transform="translate(276 298)"><path d="M-13,0 Q-12,-9 0,-8 L6,-8 Q4,-16 11,-16 Q17,-15 15,-8 Q14,2 2,3 Q-9,4 -13,0 Z" fill="#fff" /><path d="M16,-12 l7,2 l-7,2 Z" fill={C.yellow} /><circle cx={12} cy={-12} r={1.3} fill={C.ink} /></g>
      {/* nobody has painted this one yet */}
      <ellipse cx={282} cy={196} rx={20} ry={5} fill="#8a5a32" opacity={0.4} />
      <g transform="translate(282 194) scale(1.35)"><Pion x={0} y={0} coat="#ffffff" skin="#f4efe3" hair="#e8dcc0" /></g>
      <Text x={282} y={220} s={20} font={HAND} f={C.blue}>?</Text>
      <Text x={282} y={42} s={17} font={MONO} b={700} f={C.cream}>1:50</Text>
    </>
  ),
  spots: { toi: [254, 142, 56, 84], toit: [150, 0, 58, 30], bar: [148, 244, 80, 42], canape: [72, 162, 76, 34], canard: [254, 276, 52, 32] },
};

/** Gus's photo of 14 March: Margaux at a microphone, in his jacket. The house is at the edge, and one window is orange. */
const alibi: Obj = {
  w: 310, h: 340, tilt: -2,
  Art: () => (
    <Photo caption="14 mars, 23 h : LA voix !" w={310} h={340}>
      <R x={0} y={0} w={282} h={264} f={C.night} />
      {/* the bar, lit, and the lamps over the quay */}
      <R x={0} y={96} w={206} h={120} f="#5b3a22" /><R x={14} y={120} w={74} h={78} r={3} f="#f1c65a" /><R x={128} y={120} w={66} h={78} r={3} f="#f1c65a" />
      <R x={0} y={84} w={206} h={22} f={C.red} /><Text x={58} y={100} s={14} font={SERIF} i b={600} f={C.cream}>Le Mistral</Text>
      <path d="M0,22 Q70,62 140,30 T282,26" fill="none" stroke="#0f1d47" strokeWidth={2.4} />
      {[[22, 32, C.yellow], [56, 43, C.red], [92, 44, C.greenLight], [128, 34, C.yellow], [166, 24, C.rose], [200, 24, C.yellow]].map(([x, y, c]) => <circle key={x} cx={x as number} cy={y as number} r={5.4} fill={c as string} />)}
      {/* the house at the edge */}
      <R x={222} y={14} w={60} h={202} f="#33436f" />
      {[30, 74, 118, 162].map((y) => <R key={y} x={238} y={y} w={26} h={30} r={2} f={y === 74 ? '#f08a24' : '#1c2a55'} />)}
      <R x={243} y={86} w={16} h={18} r={6} f={C.yellow} o={0.55} />
      <R x={0} y={214} w={282} h={50} f="#7a6f62" />
      <foreignObject x={34} y={42} width={172} height={222}><CastRig id="margaux" mood="ravie" size={172} crop="bust" still /></foreignObject>
      {/* Gus's jacket */}
      <path d="M52,264 L58,222 Q66,202 92,196 L104,214 L118,264 Z M190,264 L184,222 Q176,202 150,196 L138,214 L124,264 Z" fill="#7a3b8f" />
      {[[66, 226], [78, 214], [74, 242], [90, 232], [98, 250], [62, 254], [86, 256], [176, 226], [164, 214], [168, 242], [152, 232], [144, 250], [180, 254], [156, 256]].map(([x, y], i) => <path key={i} d={`M${x},${y - 5} l1.7,3.4 l3.4,1.6 l-3.4,1.6 l-1.7,3.4 l-1.7,-3.4 l-3.4,-1.6 l3.4,-1.6 Z`} fill={i % 3 ? '#f6e27a' : '#fff'} />)}
      {/* the microphone */}
      <L d="M121,262 L121,196" c={C.ink} w={5} /><g transform="rotate(-24 121 184)"><R x={116} y={180} w={10} h={24} r={3} f="#2f2a22" /><circle cx={121} cy={173} r={11} fill="#a59e8f" /><L d="M112,173 h18 M121,164 v18" c="#6b6560" w={1.6} /></g>
      {/* on the table, the siphon */}
      <R x={196} y={232} w={86} h={10} r={3} f={C.wood} />
      <path d="M224,232 L224,204 Q224,196 232,194 L240,194 Q248,196 248,204 L248,232 Z" fill="#9fd0d8" /><R x={230} y={182} w={12} h={13} r={2} f={C.steel} /><L d="M242,186 L254,184 L255,192" c={C.steel} w={4} /><L d="M230,206 V226" c="#e4f3f5" w={3} />
    </Photo>
  ),
  spots: { date: [40, 288, 230, 40], micro: [114, 170, 44, 74], veste: [64, 208, 48, 68], siphon: [232, 192, 44, 56], fenetre: [246, 80, 38, 42] },
};

/** The postcard Odile sent herself, with a hole where the street should be. */
const postale: Obj = {
  w: 330, h: 220, tilt: -2,
  Art: () => (
    <>
      <R x={0} y={0} w={330} h={220} r={5} f="#fffaf0" />
      <L d="M166,22 L166,198" c={C.stone} w={2} />
      <Text x={18} y={66} s={20} font={HAND} a="start" f={C.blue}>Je vois la mer.</Text>
      <Text x={18} y={100} s={16} font={HAND} a="start" f={C.blue}>Elle est très bleue,</Text>
      <Text x={18} y={122} s={16} font={HAND} a="start" f={C.blue}>ce matin.</Text>
      <Text x={138} y={176} s={27} font={HAND} a="end" f={C.blue}>O.</Text>
      {/* the stamp has been in the water, and so has the postmark */}
      <R x={264} y={14} w={48} h={56} r={2} f="#ffffff" /><R x={268} y={18} w={40} h={48} f={C.sky} /><path d="M268,50 q10,-8 20,0 t20,0 v16 h-40 Z" fill={C.steel} /><path d="M282,44 L290,24 L298,44 Z" fill={C.cream} /><path d="M278,46 h24 l-4,7 h-16 Z" fill={C.red} />
      <path d="M196,34 q9,-7 18,0 t18,0 t18,0 t18,0 M198,45 q9,-7 18,0 t18,0 t18,0 M202,56 q9,-7 18,0 t18,0" fill="none" stroke={C.slate} strokeWidth={2.6} strokeLinecap="round" opacity={0.45} /><circle cx={222} cy={44} r={21} fill="none" stroke={C.slate} strokeWidth={2.4} strokeDasharray="13 7 22 11" opacity={0.4} />
      <Text x={182} y={108} s={25} font={HAND} a="start" f={C.blue}>Odile</Text>
      <Text x={182} y={138} s={25} font={HAND} a="start" f={C.blue}>Rue</Text><L d="M216,139 L304,139" c={C.stone} w={2.4} />
      <Text x={182} y={164} s={14.5} font={HAND} a="start" f={C.blue}>la maison avec le bar</Text>
      <Text x={182} y={194} s={25} font={HAND} a="start" f={C.blue}>Paris</Text>
    </>
  ),
  spots: { texte: [14, 38, 146, 106], timbre: [258, 10, 60, 62], adresse: [176, 116, 142, 30] },
};

/** The other side: a harbour, and a house with one blue window. */
const port: Obj = {
  w: 330, h: 220, tilt: 2,
  Art: () => (
    <>
      <R x={0} y={0} w={330} h={220} r={5} f="#ffffff" />
      <svg x={10} y={10} width={310} height={200} viewBox="0 0 310 200">
        <R x={0} y={0} w={310} h={200} f="#bfd9e6" /><circle cx={258} cy={34} r={15} fill="#fff3c4" />
        <path d="M30,34 q8,-8 16,0 q8,-8 16,0 M88,22 q6,-6 12,0 q6,-6 12,0" fill="none" stroke={C.slate} strokeWidth={2.2} strokeLinecap="round" />
        {/* the houses on the quay */}
        {[[0, 58, 54, '#f4ead2', '#6b7ea8'], [54, 46, 60, '#ffffff', '#51607f'], [114, 64, 48, '#f0d6b0', '#6b7ea8'], [162, 40, 72, '#fffaf0', '#51607f'], [234, 60, 76, '#e9dcc0', '#6b7ea8']].map(([x, y, w, wall, roof]) => <g key={x as number}><R x={x as number} y={y as number} w={w as number} h={136 - (y as number)} f={wall as string} /><path d={`M${(x as number) - 2},${y} L${(x as number) + 8},${(y as number) - 16} L${(x as number) + (w as number) - 8},${(y as number) - 16} L${(x as number) + (w as number) + 2},${y} Z`} fill={roof as string} /></g>)}
        {[[12, 74], [32, 74], [12, 102], [32, 102], [66, 66], [90, 66], [66, 98], [90, 98], [130, 82], [130, 108], [252, 80], [280, 80], [252, 108], [280, 108]].map(([x, y]) => <R key={`${x}${y}`} x={x} y={y} w={11} h={16} r={1} f="#8d9ab3" />)}
        {/* the blue window */}
        <R x={184} y={58} w={28} h={32} r={2} f={C.skyLight} /><L d="M198,58 V90 M184,74 H212" c={C.blue} w={2.4} /><R x={171} y={57} w={12} h={34} r={1} f={C.blue} /><R x={213} y={57} w={12} h={34} r={1} f={C.blue} /><R x={182} y={91} w={32} h={6} r={2} f={C.red} />
        <R x={190} y={106} w={16} h={30} r={2} f={C.blue} />
        <R x={0} y={134} w={310} h={10} f="#a59e8f" /><R x={0} y={144} w={310} h={56} f="#4f8fa8" />
        <path d="M10,164 q10,-6 20,0 t20,0 M120,190 q10,-6 20,0 t20,0 M236,168 q10,-6 20,0 t20,0 M60,186 q8,-5 16,0" fill="none" stroke="#a9d0dd" strokeWidth={2.4} strokeLinecap="round" />
        <path d="M40,152 L112,152 L102,172 L52,172 Z" fill={C.red} /><R x={62} y={138} w={22} h={14} r={2} f={C.cream} /><L d="M92,152 V112" c={C.woodDark} w={3} /><path d="M92,114 L112,146 L92,146 Z" fill={C.cream} />
        <path d="M168,160 L232,160 L224,178 L178,178 Z" fill={C.green} /><R x={184} y={148} w={18} h={12} r={2} f={C.yellow} /><L d="M210,160 V130" c={C.woodDark} w={3} />
      </svg>
    </>
  ),
};

export const STUDIO = { badge, dos, calcul, mains, maquette, alibi, postale, port };
