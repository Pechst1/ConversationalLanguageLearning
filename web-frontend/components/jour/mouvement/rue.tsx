/**
 * Le mouvement · the street outside the bus, piece by piece. A piece is 360 wide and 420 high with the pavement at
 * the bottom; on a small phone only the lower 250 are seen, so whatever matters is down there: doors, shops, the
 * first balcony. `CHOSES` says where the things one can touch are.
 */
import React from 'react';

import { C, L, Plant, R } from '../decors/kit';
import { BLOC } from './trajet';
import { Chat, Chien, Parapluie, Passant, Velo } from './passants';
import type { BlocId, VuId } from './types';

const SOL = 386;
/** in the piece's own units: whose piece, and the box a finger may hit */
export const CHOSES: Record<VuId, { bloc: BlocId; box: [x: number, y: number, w: number, h: number] }> = {
  'chat-balcon': { bloc: 'chatdog', box: [56, 164, 104, 92] },
  'chien-porte': { bloc: 'chatdog', box: [212, 300, 104, 96] },
  'dame-fleurs': { bloc: 'boulangerie', box: [212, 146, 110, 108] },
  'velo-mur': { bloc: 'boulangerie', box: [242, 304, 112, 92] },
  'chien-balcon': { bloc: 'linge', box: [192, 164, 112, 92] },
  'dame-velo': { bloc: 'fleuriste', box: [226, 250, 128, 146] },
  'monsieur-parapluie': { bloc: 'feu', box: [120, 204, 120, 190] },
};
export const chosesDe = (bloc: BlocId): VuId[] => (Object.keys(CHOSES) as VuId[]).filter((id) => CHOSES[id].bloc === bloc);

const Trottoir = ({ c = '#d9cdb4' }: { c?: string }) => (
  <g><R x={0} y={376} w={BLOC + 1} h={46} f={c} /><R x={0} y={408} w={BLOC + 1} h={14} f="#bdb29a" /><path d="M58,376 v32 M148,376 v32 M238,376 v32 M328,376 v32" stroke="#c6baa0" strokeWidth={2} /></g>
);
const Croisee = ({ x, y, w = 46, h = 66, volet }: { x: number; y: number; w?: number; h?: number; volet?: string }) => (
  <g>
    {volet ? <><R x={x - 17} y={y} w={15} h={h} r={2} f={volet} /><R x={x + w + 2} y={y} w={15} h={h} r={2} f={volet} /></> : null}
    <R x={x} y={y} w={w} h={h} r={3} f="#9fb0c4" /><path d={`M${x + 4},${y + h - 6} L${x + w * 0.62},${y + 4} L${x + w * 0.86},${y + 4} L${x + 4},${y + h * 0.96 - 2} Z`} fill="#fff" opacity={0.24} />
    <path d={`M${x + w / 2},${y} v${h} M${x},${y + h * 0.42} h${w}`} stroke={C.cream} strokeWidth={4} />
  </g>
);
const Balcon = ({ x, w, y = 252 }: { x: number; w: number; y?: number }) => (
  <g>
    <R x={x - 6} y={y} w={w + 12} h={8} r={2} f={C.cream} />
    <path d={`M${x},${y - 30} h${w} ${Array.from({ length: Math.floor(w / 11) + 1 }, (_, i) => `M${x + 2 + i * 11},${y - 30} v30`).join(' ')}`} stroke={C.slate} strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>
);
const Maison = ({ x = 0, w = BLOC, top = 124, mur, toit = '#8d9ab3', children }: { x?: number; w?: number; top?: number; mur: string; toit?: string; children?: React.ReactNode }) => (
  <g>
    <path d={`M${x},${top} L${x + 14},${top - 52} L${x + w - 14},${top - 52} L${x + w},${top} Z`} fill={toit} />
    {Array.from({ length: Math.floor(w / 90) }, (_, i) => <g key={i}><R x={x + 34 + i * 90} y={top - 42} w={30} h={36} r={4} f={C.cream} /><R x={x + 39 + i * 90} y={top - 37} w={20} h={31} r={2} f="#9fb0c4" /></g>)}
    <R x={x} y={top} w={w} h={378 - top} f={mur} /><R x={x} y={top} w={w} h={7} f={C.cream} o={0.7} /><R x={x} y={262} w={w} h={6} f={C.ink} o={0.1} />
    {children}
  </g>
);
const Porte = ({ x, c, w = 58 }: { x: number; c: string; w?: number }) => (
  <g><path d={`M${x},378 V300 Q${x},282 ${x + w / 2},282 Q${x + w},282 ${x + w},300 V378 Z`} fill={c} /><R x={x + 8} y={314} w={w - 16} h={26} r={3} f={C.ink} o={0.14} /><R x={x + 8} y={346} w={w - 16} h={26} r={3} f={C.ink} o={0.14} /><circle cx={x + w - 10} cy={336} r={3.4} fill={C.brass} /></g>
);
const Enseigne = ({ x, y, w, c, t, encre = C.cream, h = 28 }: { x: number; y: number; w: number; c: string; t: string; encre?: string; h?: number }) => (
  <g><R x={x} y={y} w={w} h={h} r={5} f={c} /><text x={x + w / 2} y={y + h * 0.72} textAnchor="middle" fontFamily="AtelierSerif, EB Garamond, serif" fontStyle="italic" fontWeight={600} fontSize={h * 0.76} fill={encre}>{t}</text></g>
);
const Store = ({ x, y, w, a, b }: { x: number; y: number; w: number; a: string; b: string }) => {
  const n = Math.round(w / 22);
  return <g>{Array.from({ length: n }, (_, i) => <path key={i} d={`M${x + (i * w) / n},${y} h${w / n} v22 a${w / n / 2},${w / n / 2} 0 0 1 ${-w / n},0 Z`} fill={i % 2 ? b : a} />)}</g>;
};
const Fleurs = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <g><path d={`M${x - 13},${y - 20} h26 l-4,20 h-18 Z`} fill={C.steel} />{[[-9, -30], [0, -37], [9, -30], [-4, -26], [5, -25]].map(([dx, dy]) => <circle key={`${dx}`} cx={x + dx} cy={y + dy} r={6} fill={c} />)}{[[-9, -30], [0, -37], [9, -30]].map(([dx, dy]) => <circle key={`${dx}`} cx={x + dx} cy={y + dy} r={2} fill={C.cream} />)}</g>
);
const Arbre = ({ x, h = 170, c = '#7fa08c' }: { x: number; h?: number; c?: string }) => (
  <g><L d={`M${x},${SOL} L${x},${SOL - h * 0.6}`} c={C.woodDark} w={10} /><circle cx={x - 20} cy={SOL - h * 0.72} r={30} fill={c} /><circle cx={x + 20} cy={SOL - h * 0.76} r={33} fill={c} /><circle cx={x} cy={SOL - h * 0.96} r={32} fill={c} /></g>
);

const Ecole = ({ porte }: { porte: string }) => (
  <g>
    <Maison mur="#e9c9a0" top={150} toit="#a4553f">
      {[26, 88].map((x) => <Croisee key={x} x={x} y={186} w={44} h={58} />)}{[230, 292].map((x) => <Croisee key={x} x={x} y={186} w={44} h={58} />)}
      <Enseigne x={128} y={236} w={104} c={C.blue} t="École" h={34} />
      <Porte x={146} w={68} c={porte} />
      <L d="M180,232 L180,176" c={C.slate} w={4} /><path d="M180,176 h12 v24 h-12 Z" fill={C.blue} /><path d="M192,176 h12 v24 h-12 Z" fill="#fff" /><path d="M204,176 h12 v24 h-12 Z" fill={C.red} />
      {[[30, C.red], [66, C.yellow], [102, C.green], [238, C.blue], [274, C.red], [310, C.yellow]].map(([x, c]) => <path key={x} d={`M${x},376 v-50 l9,-13 l9,13 v50 Z`} fill={c as string} />)}
    </Maison>
    <Trottoir />
  </g>
);

const DESSINS: Record<BlocId, () => React.ReactElement> = {
  chatdog: () => (
    <g>
      <Maison mur="#ead9b4" top={138}>
        <Croisee x={84} y={176} volet="#8fb3a4" /><Croisee x={236} y={180} volet="#8fb3a4" />
        <Chat x={108} y={252} s={0.98} /><Balcon x={52} w={112} />
        <Croisee x={40} y={300} h={52} w={70} /><Porte x={160} c={C.green} /><R x={150} y={374} w={78} h={6} r={2} f={C.stone} />
      </Maison>
      <Trottoir /><Chien x={266} y={SOL + 4} s={1.06} c="#c49a6a" />
    </g>
  ),
  boulangerie: () => (
    <g>
      <Maison mur="#e6cfa8" top={118} toit="#7f8ba3">
        <Croisee x={56} y={180} volet={C.steel} /><Croisee x={244} y={164} h={84} w={48} />
        <Passant x={266} y={262} s={0.86} dame manteau="#b8557a" cheveux="#c9c2b2" bras />
        <Balcon x={212} w={110} />{[226, 246, 290, 310].map((x, i) => <circle key={x} cx={x} cy={222 - (i % 2) * 4} r={9} fill={i % 2 ? C.red : C.rose} />)}
        <R x={18} y={284} w={206} h={94} r={5} f={C.wood} /><Enseigne x={18} y={264} w={206} c={C.woodDark} t="Boulangerie" encre={C.yellow} />
        <R x={30} y={312} w={118} h={50} r={3} f="#fbe7b4" />{[42, 60, 78, 96].map((x) => <path key={x} d={`M${x},356 L${x + 22},318`} stroke="#c98d45" strokeWidth={9} strokeLinecap="round" />)}<ellipse cx={130} cy={350} rx={13} ry={8} fill="#c98d45" />
        <R x={160} y={306} w={52} h={72} r={3} f="#f3dfa9" /><R x={202} y={338} w={4} h={16} f={C.brass} />
      </Maison>
      <Trottoir /><Velo x={298} y={SOL + 2} s={1.04} c={C.green} />
    </g>
  ),
  linge: () => (
    <g>
      <Maison mur="#f0e3c6" top={130}>
        <Croisee x={40} y={178} volet={C.rose} /><Croisee x={226} y={164} h={84} w={48} />
        <path d="M24,172 Q92,184 160,172" stroke={C.slate} strokeWidth={2} fill="none" /><path d="M104,178 h30 v26 h-30 Z" fill={C.red} /><path d="M140,176 h16 v34 h-6 l-2,-18 l-2,18 h-6 Z" fill={C.blue} />
        <Chien x={252} y={253} s={0.98} c="#8a5a32" /><Balcon x={192} w={112} />
        <Porte x={48} c={C.blue} /><Croisee x={156} y={300} h={52} w={64} /><Croisee x={256} y={300} h={52} w={64} />
      </Maison>
      <Trottoir /><Plant x={28} y={376} s={0.6} pot={C.yellow} /><Plant x={128} y={376} s={0.6} pot={C.yellow} />
    </g>
  ),
  fleuriste: () => (
    <g>
      <Maison mur="#dfe0c8" top={146} toit="#8d9ab3">
        <Croisee x={62} y={184} volet={C.greenLight} /><Croisee x={250} y={184} volet={C.greenLight} />
        <R x={16} y={292} w={216} h={86} r={5} f={C.green} /><Enseigne x={16} y={264} w={216} c={C.greenDark} t="Fleurs" encre={C.cream} /><Store x={16} y={292} w={216} a={C.rose} b={C.cream} />
        <R x={150} y={318} w={54} h={60} r={3} f="#f3dfa9" /><R x={28} y={322} w={110} h={40} r={3} f="#cfe0d4" />
      </Maison>
      <Trottoir />{[[36, C.red], [70, C.yellow], [104, '#b8557a'], [136, C.cream]].map(([x, c]) => <Fleurs key={x} x={x as number} y={SOL + 2} c={c as string} />)}
      <Velo x={306} y={SOL + 4} s={1.02} c={C.red} /><Passant x={258} y={SOL + 6} dame manteau={C.blue} cheveux="#5b3a22" />
    </g>
  ),
  feu: () => (
    <g>
      <Arbre x={40} h={196} /><Arbre x={322} h={176} c="#8fb3a4" />
      <R x={0} y={352} w={361} h={26} f="#9db27c" />
      <Trottoir />{[20, 66, 112, 158, 204, 250, 296, 342].map((x) => <path key={x} d={`M${x},420 l5,-13 h24 l-5,13 Z`} fill={C.cream} />)}
      <L d={`M262,${SOL} L262,216`} c={C.greenDark} w={8} /><R x={246} y={164} w={32} h={74} r={9} f={C.ink} /><circle cx={262} cy={182} r={10} fill={C.red} /><circle cx={262} cy={182} r={19} fill={C.red} opacity={0.22} /><circle cx={262} cy={220} r={9} fill="#2a4a40" />
      <Passant x={170} y={SOL + 6} s={1.1} manteau="#4a4338" bras flip /><Parapluie x={136} y={SOL - 112} s={1.1} c={C.red} />
    </g>
  ),
  ecole: () => <Ecole porte={C.greenDark} />,
  ecole2: () => <Ecole porte={C.redDark} />,
  pont: () => (
    <g>
      <R x={0} y={-60} w={361} h={482} f="#262b33" />
      {Array.from({ length: 9 }, (_, r) => <path key={r} d={Array.from({ length: 7 }, (_c, c) => `M${c * 60 - (r % 2 ? 30 : 0)},${40 + r * 38} h44`).join(' ')} stroke="#343a44" strokeWidth={14} strokeLinecap="round" fill="none" />)}
      <R x={0} y={64} w={361} h={20} f="#454c57" />{[60, 180, 300].map((x) => <g key={x}><ellipse cx={x} cy={112} rx={26} ry={11} fill="#f7e3a1" /><path d={`M${x - 26},112 L${x + 26},112 L${x + 74},300 L${x - 74},300 Z`} fill="#f7e3a1" opacity={0.09} /></g>)}
      <R x={0} y={376} w={361} h={46} f="#1c2027" />
    </g>
  ),
  piscine: () => (
    <g>
      <R x={0} y={196} w={361} h={182} f="#cfe0e6" /><path d="M0,196 Q90,150 180,196 T361,196 L361,208 L0,208 Z" fill={C.steel} />
      <Enseigne x={92} y={222} w={176} c={C.blue} t="Piscine" h={38} />
      {[16, 74, 246, 304].map((x) => <R key={x} x={x} y={276} w={42} h={76} r={4} f="#8fb6cf" />)}<R x={136} y={286} w={88} h={92} r={5} f="#f3dfa9" /><path d="M180,286 v92" stroke={C.steel} strokeWidth={5} />
      <g transform="translate(300 214)"><circle r={24} fill="none" stroke={C.cream} strokeWidth={11} /><circle r={24} fill="none" stroke={C.red} strokeWidth={11} strokeDasharray="19 19" /></g>
      <path d="M16,340 q7,-8 14,0 t14,0 t14,0 M246,340 q7,-8 14,0 t14,0 t14,0" stroke={C.cream} strokeWidth={4} fill="none" strokeLinecap="round" /><Trottoir />
    </g>
  ),
  travaux: () => (
    <g>
      <Arbre x={318} h={186} /><R x={0} y={330} w={361} h={48} f="#c2a982" />
      <Trottoir c="#cbb893" /><path d="M96,408 Q104,372 180,372 Q256,372 264,408 Z" fill="#4a3a28" />
      <path d="M196,376 Q212,318 258,332 Q286,342 296,378 Z" fill="#a98b5e" />
      <L d="M60,392 L60,326 M150,392 L150,326" c={C.slate} w={6} /><R x={44} y={318} w={122} h={24} r={4} f={C.cream} />{[52, 82, 112, 142].map((x) => <path key={x} d={`M${x},342 l14,-24 h13 l-14,24 Z`} fill={C.red} />)}
      <path d="M208,250 L240,306 L176,306 Z" fill={C.yellow} stroke={C.red} strokeWidth={6} strokeLinejoin="round" /><L d="M208,266 L208,284" c={C.ink} w={5} /><circle cx={208} cy={294} r={3} fill={C.ink} /><L d="M208,310 L208,376" c={C.slate} w={5} />
    </g>
  ),
};
export const Bloc = React.memo(function Bloc({ id }: { id: BlocId }) {
  return <svg className="mv-bloc__dessin" viewBox={`0 0 ${BLOC} 420`} aria-hidden="true">{DESSINS[id]()}</svg>;
});

/** The town behind the street, twice as wide as its piece so that it can go round. */
export const Lointain = React.memo(function Lointain() {
  const tour = (dx: number) => (
    <g key={dx} transform={`translate(${dx} 0)`}>
      <path d="M0,210 L0,150 h44 v-26 h34 v36 h40 v-52 h30 v40 h46 v-20 h30 v34 h52 v-58 h26 v46 h44 v-24 h38 v40 h56 v-34 h40 v26 h40 V210 Z" fill="#b9c5d3" />
      <path d="M150,108 l15,-34 l15,34 Z M296,114 l13,-30 l13,30 Z" fill="#a8b6c6" /><path d="M400,126 q24,-44 48,0 Z" fill={C.cream} /><path d="M422,96 v-16" stroke={C.cream} strokeWidth={4} />
    </g>
  );
  return <svg className="mv-loin" viewBox="0 0 1560 210" aria-hidden="true">{[0, 520, 1040].map(tour)}</svg>;
});
