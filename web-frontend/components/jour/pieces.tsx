/**
 * Le jour · what is found behind the doors of the house (portes.ts): Gus's proofs and Marin's evidence.
 * Drawn like the story's own things (objets.tsx).
 */
import React from 'react';

import { Acteur } from './Acteur';
import { C, L, R } from './decors/kit';
import { nameOf } from './mots';
import { HAND, MONO, SERIF, Text } from './traits';
import type { Obj } from './traits';
import type { PorteId, ObjId } from './types';

/* ---- Gus: history ---- */

/** The night of 23 February 1653, and one name in a very old pen. */
const programme: Obj = {
  w: 260, h: 320, tilt: -2,
  Art: () => (
    <>
      <R x={0} y={0} w={260} h={320} r={5} f="#f3e3bd" />
      <R x={10} y={10} w={240} h={300} r={3} f="#f8eccd" />
      <path d="M10,10 h240 v300 h-240 Z" fill="none" stroke={C.brass} strokeWidth={2.4} />
      <g transform="translate(130 62)">
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M-4,-24 L0,-40 L4,-24 Z" fill={C.yellow} transform={`rotate(${i * 30})`} />)}
        <circle r={22} fill={C.yellow} />
        <circle cx={-7} cy={-3} r={2.4} fill={C.ink} /><circle cx={7} cy={-3} r={2.4} fill={C.ink} />
        <path d="M-7,6 q7,7 14,0" fill="none" stroke={C.ink} strokeWidth={2.4} strokeLinecap="round" />
      </g>
      <Text x={130} y={130} s={25} font={SERIF} i b={600}>Ballet de la Nuit</Text>
      <Text x={130} y={152} s={15} font={SERIF} i f={C.slate}>23 février 1653</Text>
      <L d="M40,166 L220,166" c={C.brass} w={1.6} />
      <Text x={24} y={196} s={18} font={SERIF} a="start">Le Soleil</Text>
      <Text x={236} y={196} s={18} font={SERIF} a="end" b={600}>Louis, le Roi</Text>
      <Text x={24} y={226} s={18} font={SERIF} a="start">La Nuit</Text>
      <Text x={236} y={226} s={18} font={SERIF} a="end">un danseur</Text>
      <Text x={24} y={256} s={18} font={SERIF} a="start">L’Aurore</Text>
      <Text x={236} y={256} s={18} font={SERIF} a="end">une danseuse</Text>
      <Text x={24} y={294} s={24} font={HAND} a="start" f={C.blue}>La bougie : Gustave</Text>
    </>
  ),
  spots: { soleil: [18, 176, 224, 28], date: [66, 136, 128, 24], bougie: [18, 268, 224, 36] },
};

/** Everybody against the same wall. */
const toise: Obj = {
  w: 280, h: 310, tilt: 1,
  Art: () => {
    // a metre is 142 units high, the floor is at 292
    const at = (m: number) => 292 - m * 142;
    const Trait = ({ m, who, much, c = C.ink, b }: { m: number; who: string; much: string; c?: string; b?: number }) => (
      <g>
        <L d={`M58,${at(m)} L262,${at(m)}`} c={c} w={2.6} />
        <Text x={262} y={at(m) - 5} s={16} a="end" b={b} f={c}>{much}</Text>
        <Text x={66} y={at(m) - 5} s={21} font={HAND} a="start" f={c}>{who}</Text>
      </g>
    );
    return (
      <>
        <R x={0} y={0} w={280} h={310} r={6} f="#fbf6ea" />
        <R x={14} y={8} w={32} h={288} r={3} f={C.yellow} />
        {Array.from({ length: 20 }, (_, i) => <L key={i} d={`M${i % 5 ? 32 : 22},${at(i / 10)} L46,${at(i / 10)}`} c={C.ink} w={i % 5 ? 1.4 : 2.4} />)}
        <Text x={24} y={at(1) - 5} s={13} b={700}>1</Text>
        <Trait m={1.92} who="Gus (chapeau)" much="1,92 m" c={C.redDark} />
        <Trait m={1.69} who="l’Empereur" much="1,69 m" c={C.blue} b={700} />
        <Trait m={1.5} who="la moyenne" much="1,65 m" c={C.slate} />
        <Trait m={0.38} who="Napoléon" much="0,38 m" c={C.green} />
        <g transform="translate(214 266) scale(1.1)">
          <path d="M-20,8 Q-22,-8 0,-6 Q14,-6 24,-14 Q22,10 4,14 Q-14,16 -20,8 Z" fill={C.cream} stroke={C.stone} strokeWidth={1.4} />
          <circle cx={-18} cy={-10} r={8} fill={C.green} /><path d="M-26,-9 l-9,3 9,2 Z" fill={C.yellow} /><circle cx={-20} cy={-12} r={1.6} fill={C.ink} />
        </g>
      </>
    );
  },
  spots: { gus: [56, 0, 210, 24], empereur: [56, 28, 210, 27], moyenne: [56, 57, 210, 27], canard: [56, 210, 210, 78] },
};

/** The Eiffel Tower, as seen, in good condition. */
const vente: Obj = {
  w: 260, h: 310, tilt: 2,
  Art: () => (
    <>
      <R x={0} y={0} w={260} h={310} r={5} f="#ffffff" />
      <Text x={130} y={36} s={17} b={700}>RÉPUBLIQUE FRANÇAISE</Text>
      <Text x={130} y={60} s={22} font={SERIF} i b={600}>Acte de vente</Text>
      <L d="M30,72 L230,72" c={C.stone} w={2} />
      <path d="M52,196 Q68,166 73,96 L81,96 Q86,166 102,196 L90,196 Q77,170 64,196 Z M64,148 L90,148 M58,172 L96,172" fill={C.woodDark} stroke={C.woodDark} strokeWidth={3} strokeLinejoin="round" />
      <Text x={118} y={106} s={16} a="start" b={600}>1 tour Eiffel</Text>
      <Text x={118} y={128} s={14} a="start" f={C.slate}>bon état, belle vue</Text>
      <Text x={118} y={158} s={16} a="start" font={MONO}>7 300 tonnes</Text>
      <Text x={118} y={186} s={16} a="start" font={MONO}>Paris, 1925</Text>
      <g transform="rotate(-12 74 248)">
        <circle cx={74} cy={248} r={33} fill="none" stroke={C.red} strokeWidth={3} opacity={0.75} />
        <Text x={74} y={244} s={10} b={700} f={C.red}>MINISTÈRE</Text>
        <Text x={74} y={258} s={10} b={700} f={C.red}>DES POSTES</Text>
      </g>
      <Text x={186} y={232} s={14} f={C.slate}>Signé :</Text>
      <Text x={186} y={258} s={25} font={HAND} f={C.blue}>le vrai</Text>
      <Text x={186} y={282} s={25} font={HAND} f={C.blue}>ministre</Text>
    </>
  ),
  spots: { poids: [112, 140, 130, 26], annee: [112, 168, 130, 26], tampon: [34, 208, 82, 82], signature: [134, 212, 108, 80] },
};

/** December 1913: she is back. */
const une: Obj = {
  w: 260, h: 320, tilt: -3,
  Art: () => (
    <>
      <R x={0} y={0} w={260} h={320} r={3} f="#efe5cb" />
      <Text x={130} y={36} s={22} font={SERIF} b={700}>LE GRAND JOURNAL</Text>
      <L d="M14,46 L246,46 M14,68 L246,68" c={C.ink} w={1.6} />
      <Text x={130} y={62} s={13} font={SERIF} i>Paris, décembre 1913 · 5 centimes</Text>
      <Text x={130} y={102} s={31} font={SERIF} b={700}>LA JOCONDE</Text>
      <Text x={130} y={132} s={28} font={SERIF} b={700}>RETROUVÉE !</Text>
      <R x={76} y={146} w={108} h={132} f={C.brass} />
      <R x={84} y={154} w={92} h={116} f="#7d8a55" />
      <path d="M84,270 Q92,226 130,226 Q168,226 176,270 Z" fill="#3a2f22" />
      <path d="M106,236 Q100,176 130,172 Q160,176 154,236 Z" fill="#2c2014" />
      <ellipse cx={130} cy={202} rx={16} ry={21} fill="#e7bf8a" />
      <circle cx={124} cy={199} r={1.9} fill={C.ink} /><circle cx={136} cy={199} r={1.9} fill={C.ink} />
      <path d="M124,211 q6,4 13,-1" fill="none" stroke="#8a4a2a" strokeWidth={2} strokeLinecap="round" />
      <path d="M112,254 q18,-10 36,0" fill="none" stroke="#e7bf8a" strokeWidth={9} strokeLinecap="round" />
      {[[14, 64], [14, 50], [196, 50], [196, 46]].map(([x, w], c) => (c % 2 ? null : Array.from({ length: 11 }, (_, i) => <L key={`${c}-${i}`} d={`M${x},${154 + i * 11} L${x + (i % 4 === 3 ? w * 0.6 : w)},${154 + i * 11}`} c="#a59b80" w={2} />)))}
      <Text x={130} y={302} s={14} font={SERIF} i>Elle était dans une chambre, à Paris.</Text>
    </>
  ),
  spots: { titre: [22, 76, 216, 64], date: [22, 46, 216, 24], photo: [76, 146, 108, 132] },
};

/** The empty place on the wall, and who hangs there now. */
const cadre: Obj = {
  w: 240, h: 300, tilt: 1,
  Art: () => (
    <>
      <R x={0} y={0} w={240} h={300} r={10} f={C.brass} />
      <R x={9} y={9} w={222} h={282} r={6} f={C.yellow} />
      <R x={22} y={22} w={196} h={206} r={3} f="#8e2f26" />
      {[[22, 22], [218, 22], [22, 228], [218, 228]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={9} fill={C.brass} />)}
      <foreignObject x={36} y={34} width={170} height={194}><Acteur who="toi" face="fier" width={168} crop="bust" /></foreignObject>
      <R x={46} y={244} w={148} h={36} r={5} f={C.ink} />
      <Text x={120} y={269} s={23} font={SERIF} i f={C.cream}>Vrai de vrai.</Text>
    </>
  ),
  spots: { plaque: [42, 240, 156, 44], cadre: [10, 10, 220, 222] },
};

/* ---- Marin: food ---- */

/** The dish: empty, clean, and wet. */
const assiette: Obj = {
  w: 290, h: 220, tilt: 0,
  Art: () => (
    <>
      <ellipse cx={145} cy={124} rx={141} ry={86} fill="#c9d6d8" />
      <ellipse cx={145} cy={114} rx={141} ry={86} fill="#ffffff" />
      <ellipse cx={145} cy={117} rx={108} ry={62} fill="#e8eff0" />
      <ellipse cx={145} cy={121} rx={104} ry={57} fill="#f6fafa" />
      <path d="M36,92 q-14,20 -4,46" fill="none" stroke={C.blue} strokeWidth={5} strokeLinecap="round" />
      <path d="M254,92 q14,20 4,46" fill="none" stroke={C.blue} strokeWidth={5} strokeLinecap="round" />
      <Text x={145} y={52} s={27} font={SERIF} i b={600} f={C.blue}>Y</Text>
      <g fill="#6fb0d8">
        <path d="M196,118 q12,18 0,25 q-12,-7 0,-25 Z" /><path d="M176,140 q7,11 0,16 q-7,-5 0,-16 Z" /><path d="M213,144 q6,9 0,13 q-6,-4 0,-13 Z" />
      </g>
      <path d="M191,132 q0,5 3,6" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <g transform="rotate(-24 96 128)"><R x={58} y={122} w={46} h={11} r={5} f={C.woodDark} /><path d="M104,121 L152,121 Q148,133 104,133 Z" fill={C.stone} /></g>
    </>
  ),
  spots: { initiale: [120, 26, 50, 36], goutte: [164, 108, 62, 56], couteau: [48, 100, 104, 62] },
};

/** Gus's scarf, through the magnifying glass. */
const miette: Obj = {
  w: 260, h: 290, tilt: -3,
  Art: () => (
    <>
      <g transform="rotate(38 190 220)"><R x={176} y={196} w={26} h={96} r={12} f={C.woodDark} /><R x={176} y={196} w={26} h={14} r={5} f={C.brass} /></g>
      <circle cx={122} cy={122} r={122} fill={C.ink} />
      <clipPath id="jr-loupe"><circle cx={122} cy={122} r={108} /></clipPath>
      <g clipPath="url(#jr-loupe)">
        <R x={0} y={0} w={244} h={244} f={C.red} />
        {Array.from({ length: 9 }, (_, i) => <L key={i} d={`M${i * 40 - 80},250 L${i * 40 + 40},-10`} c={C.redDark} w={12} />)}
        {Array.from({ length: 13 }, (_, i) => <L key={i} d={`M0,${i * 20} L250,${i * 20 + 6}`} c="#e8553d" w={2} />)}
        <circle cx={76} cy={72} r={25} fill={C.brass} /><circle cx={76} cy={72} r={18} fill={C.yellow} />
        {[[70, 66], [82, 66], [70, 78], [82, 78]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={2.6} fill={C.woodDark} />)}
        <path d="M46,168 q26,-20 34,6 t34,10" fill="none" stroke={C.cream} strokeWidth={4} strokeLinecap="round" />
        <path d="M150,112 L176,102 L198,118 L194,146 L166,156 L146,138 Z" fill="#e3b05f" />
        <path d="M150,112 L176,102 L198,118 L176,128 Z" fill="#8a4a1f" />
        <ellipse cx={170} cy={139} rx={9} ry={7} fill="#3a1d12" />
        <circle cx={142} cy={166} r={5} fill="#e3b05f" /><circle cx={206} cy={160} r={3.6} fill="#c98434" />
      </g>
      <path d="M42,66 A98,98 0 0 1 92,26" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
    </>
  ),
  spots: { bouton: [46, 42, 60, 60], fil: [38, 146, 86, 54], miette: [138, 94, 76, 84] },
};

/** Yvonne's own hand, 1974. The stain in the last line has two letters under it. */
const recette: Obj = {
  w: 290, h: 330, tilt: 2,
  Art: () => (
    <>
      <R x={0} y={0} w={290} h={330} r={6} f="#fbf3df" />
      <R x={0} y={0} w={290} h={48} r={6} f={C.red} />
      <R x={0} y={34} w={290} h={14} f={C.red} />
      <Text x={20} y={34} s={27} font={HAND} a="start" f="#fff">Le far. Yvonne, 1974</Text>
      {Array.from({ length: 8 }, (_, i) => <L key={i} d={`M18,${84 + i * 32} L272,${84 + i * 32}`} c="#e3d6b8" w={1.6} />)}
      <Text x={22} y={79} s={24} font={HAND} a="start" f={C.blue}>220 g de farine</Text>
      <Text x={22} y={111} s={24} font={HAND} a="start" f={C.blue}>1 poignée de sucre</Text>
      <Text x={22} y={143} s={24} font={HAND} a="start" f={C.blue}>4 œufs</Text>
      <g transform="translate(118 136)" fill="none" stroke={C.blue} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M0,0 q2,-14 14,-12 q10,2 16,-6 q2,18 -12,20 q-12,2 -18,-2 Z M0,-4 l-6,2 6,3 M10,8 l-1,7 M18,8 l1,7" /><circle cx={6} cy={-5} r={1} /></g>
      <Text x={22} y={175} s={24} font={HAND} a="start" f={C.blue}>75 cl de lait, tiède</Text>
      <Text x={22} y={207} s={24} font={HAND} a="start" f={C.blue}>du beurre</Text>
      <path d="M108,196 q12,-20 40,-14 q34,-4 38,14 q6,18 -20,22 q-44,8 -56,-4 q-10,-8 -2,-18 Z" fill="#e2b25c" opacity={0.85} />
      <Text x={22} y={239} s={24} font={HAND} a="start" f={C.blue}>des pruneaux (au fond !)</Text>
      <Text x={22} y={271} s={24} font={HAND} a="start" f={C.blue}>1 heure au four</Text>
      <Text x={22} y={306} s={24} font={HAND} a="start" f={C.blue}>Et surtout, jamais s</Text>
      <Text x={222} y={306} s={24} font={HAND} a="start" f={C.blue}>l.</Text>
      <path d="M188,300 q2,-18 18,-16 q16,-2 16,12 q2,16 -14,16 q-18,2 -20,-12 Z" fill="#b98a4a" opacity={0.9} />
    </>
  ),
  spots: { farine: [16, 58, 160, 28], oeufs: [16, 120, 140, 34], tache: [104, 178, 90, 42], derniere: [14, 280, 262, 40] },
};

/** Three euros, a date, a signature. */
const monnaie: Obj = {
  w: 280, h: 230, tilt: -2,
  Art: () => (
    <>
      <R x={0} y={18} w={280} h={196} r={4} f="#ffffff" />
      <Text x={22} y={54} s={15} font={MONO} a="start" f={C.slate}>dimanche, 17 h 40</Text>
      <L d="M22,66 L258,66" c={C.stone} w={1.6} />
      <Text x={22} y={96} s={21} font={HAND} a="start" f={C.ink}>Une part de far : 3 euros.</Text>
      <Text x={22} y={126} s={21} font={HAND} a="start" f={C.ink}>Merci de me faire un reçu.</Text>
      <path d="M172,178 q6,-26 14,-2 q4,12 10,-8 q6,-14 10,4 q4,12 12,-2 q8,-10 14,2 q6,8 18,-6" fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
      <Text x={214} y={204} s={13} f={C.slate}>H. Marchand</Text>
      {[[52, 176, '2'], [104, 188, '1']].map(([x, y, n]) => (
        <g key={n as string}>
          <circle cx={x as number} cy={(y as number) + 4} r={27} fill="#8a6a08" />
          <circle cx={x as number} cy={y as number} r={27} fill={n === '2' ? C.stone : C.brass} />
          <circle cx={x as number} cy={y as number} r={18} fill={n === '2' ? C.yellow : '#e9e4d8'} />
          <Text x={x as number} y={(y as number) + 8} s={23} b={700}>{n}</Text>
        </g>
      ))}
    </>
  ),
  spots: { date: [14, 34, 170, 30], recu: [14, 72, 250, 64], pieces: [22, 146, 112, 74], signature: [160, 150, 108, 60] },
};

/** Eight slices, eight flags. */
const far: Obj = {
  w: 300, h: 250, tilt: 0,
  Art: () => {
    const cut = (i: number, r = 1): [number, number] => { const a = ((i * 45 - 112.5) * Math.PI) / 180; return [150 + Math.cos(a) * 118 * r, 142 + Math.sin(a) * 70 * r]; };
    return (
      <>
        <ellipse cx={150} cy={170} rx={148} ry={78} fill="#d8e0e2" />
        <ellipse cx={150} cy={160} rx={148} ry={80} fill="#ffffff" />
        <path d="M32,142 A118,70 0 0 0 268,142 L268,162 A118,70 0 0 1 32,162 Z" fill="#c98434" />
        <ellipse cx={150} cy={142} rx={118} ry={70} fill="#8a4a1f" />
        <ellipse cx={150} cy={139} rx={106} ry={61} fill="#b86a2c" />
        {[[112, 112], [166, 104], [206, 126], [92, 146], [136, 176], [188, 172], [148, 138], [220, 154]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={9} ry={5} fill="#3a1d12" />)}
        {Array.from({ length: 8 }, (_, i) => { const [x, y] = cut(i); return <L key={i} d={`M150,142 L${x},${y}`} c="#5c2f12" w={3} />; })}
        {DRAPEAUX.map(([i, who, c]) => {
          // a small flag: «Marchand», without the «M.»
          const name = who === 'toi' ? 'Toi' : nameOf(who).replace('M. ', '');
          const [x, y] = cut(i + 0.5, 0.64);
          const w = name.length * 8.6 + 14;
          return (
            <g key={name}>
              <L d={`M${x},${y} L${x},${y - 34}`} c={C.woodDark} w={3} />
              <path d={`M${x},${y - 36} h${w} l-6,9 6,9 h${-w} Z`} fill={c} />
              <Text x={x + w / 2 - 2} y={y - 22} s={13} b={700} f={c === C.yellow ? C.ink : '#fff'}>{name}</Text>
            </g>
          );
        })}
      </>
    );
  },
  // over the slices with a flag that can be asked for
  spots: { gus: [150, 52, 62, 50], margaux: [216, 74, 78, 48], toi: [124, 150, 66, 60], marchand: [32, 88, 88, 48] },
};
const DRAPEAUX: Array<[number, string, string]> = [[0, 'gus', C.redDark], [1, 'margaux', C.green], [4, 'toi', C.yellow], [6, 'marchand', C.blue]];

export const PIECES: Record<Extract<ObjId, 'programme' | 'toise' | 'vente' | 'une' | 'cadre' | 'assiette' | 'miette' | 'recette' | 'monnaie' | 'far'>, Obj> = { programme, toise, vente, une, cadre, assiette, miette, recette, monnaie, far };

/** What stands on the learner's shelf once a story has been played to its end. */
export const SOUVENIR: Record<PorteId, ObjId> = { gus: 'cadre', marin: 'recette' };
