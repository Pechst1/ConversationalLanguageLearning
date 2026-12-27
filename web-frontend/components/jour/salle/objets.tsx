/**
 * Le jour · Marin's lost property office: what the others leave behind once they have been passed on the slate
 * (tableau.ts). Every thing has its card, in his way: «Parapluie. Noir. Attend depuis mardi.»
 */
import React from 'react';
import type { ReactElement } from 'react';

import { C, L, R } from '../decors/kit';
import type { T } from '../types';

export type Trouve = { nom: T; fiche: T; Art: () => ReactElement };
const t = (fr: string, de: string, en: string): T => ({ fr, de, en });
const o = (nom: T, fiche: T, Art: () => ReactElement): Trouve => ({ nom, fiche, Art });

export const TROUVES: Record<string, Trouve> = {
  // the canal
  tuba: o(t('le tuba', 'der Schnorchel', 'the snorkel'), t('Tuba. Jaune. Sent la mer.', 'Schnorchel. Gelb. Riecht nach Meer.', 'Snorkel. Yellow. Smells of the sea.'), () => (
    <>
      <path d="M68,8 V58 Q68,80 46,80 H40" fill="none" stroke={C.yellow} strokeWidth={9} strokeLinecap="round" />
      <R x={62} y={6} w={12} h={13} r={4} f={C.red} />
      <path d="M12,34 Q12,24 24,24 H46 Q56,24 56,34 V44 Q56,56 45,56 Q38,56 34,48 Q30,56 23,56 Q12,56 12,44 Z" fill={C.blue} />
      <path d="M18,35 Q18,30 25,30 H43 Q50,30 50,35 V43 Q50,50 44,50 Q39,50 34,40 Q29,50 24,50 Q18,50 18,43 Z" fill={C.sky} />
      <path d="M22,34 L30,34 L24,46 Z" fill="#fff" opacity={0.6} />
      <R x={30} y={73} w={14} h={14} r={5} f={C.brass} />
    </>
  )),
  longuevue: o(t('la longue-vue', 'das Fernrohr', 'the spyglass'), t('Longue-vue. Dorée. En carton.', 'Fernrohr. Golden. Aus Pappe.', 'Spyglass. Gold. Made of cardboard.'), () => (
    <g transform="rotate(-28 48 48)">
      <R x={4} y={39} w={26} h={18} r={3} f={C.brass} /><R x={27} y={36} w={28} h={24} r={3} f={C.yellow} /><R x={52} y={32} w={34} h={32} r={4} f={C.brass} />
      <R x={82} y={29} w={9} h={38} r={3} f={C.woodDark} /><R x={24} y={35} w={5} h={26} r={2} f={C.woodDark} /><R x={50} y={32} w={5} h={32} r={2} f={C.woodDark} />
      <R x={58} y={36} w={22} h={5} r={2.5} f="#fff" o={0.45} />
    </g>
  )),
  chapeau: o(t('le chapeau', 'der Hut', 'the hat'), t('Chapeau. Gris. Attend son monsieur.', 'Hut. Grau. Wartet auf seinen Herrn.', 'Hat. Grey. Waiting for its gentleman.'), () => (
    <>
      <ellipse cx={48} cy={68} rx={42} ry={11} fill={C.slate} />
      <path d="M22,66 L25,32 Q28,20 40,24 Q48,28 56,24 Q68,20 71,32 L74,66 Q48,76 22,66 Z" fill="#847d73" />
      <path d="M23,56 Q48,66 73,56 L74,66 Q48,77 22,66 Z" fill={C.redDark} />
      <path d="M33,30 Q31,42 31,50" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.25} />
    </>
  )),
  metre: o(t('le mètre', 'das Maßband', 'the tape measure'), t('Mètre. Jaune. Deux mètres. Exactement.', 'Maßband. Gelb. Zwei Meter. Genau.', 'Tape measure. Yellow. Two metres. Exactly.'), () => (
    <>
      <path d="M50,66 H90 V80 H44 Z" fill={C.cream} /><path d="M90,64 V84" stroke={C.slate} strokeWidth={5} strokeLinecap="round" />
      {[56, 63, 70, 77, 84].map((x, i) => <path key={x} d={`M${x},66 V${i % 2 ? 71 : 75}`} stroke={C.ink} strokeWidth={2} />)}
      <R x={8} y={18} w={58} h={64} r={16} f={C.yellow} /><circle cx={37} cy={49} r={19} fill={C.ink} /><circle cx={37} cy={49} r={12} fill={C.cream} />
      <text x={37} y={54} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={13} fill={C.red}>2 m</text>
      <R x={16} y={24} w={26} h={5} r={2.5} f="#fff" o={0.5} />
    </>
  )),
  micro: o(t('le micro', 'das Mikrofon', 'the microphone'), t('Micro. Noir. Encore allumé.', 'Mikrofon. Schwarz. Noch an.', 'Microphone. Black. Still on.'), () => (
    <g transform="rotate(32 48 48)">
      <path d="M38,42 H58 L54,90 Q48,94 42,90 Z" fill={C.ink} /><circle cx={48} cy={25} r={20} fill={C.slate} />
      <path d="M31,17 H65 M28,25 H68 M31,33 H65 M40,7 V43 M48,5 V45 M56,7 V43" stroke={C.stone} strokeWidth={2} opacity={0.75} />
      <R x={33} y={39} w={30} h={8} r={3} f={C.red} /><circle cx={48} cy={57} r={4} fill="#6fdc9d" />
    </g>
  )),
  bouee: o(t('la bouée', 'der Rettungsring', 'the lifebuoy'), t('Bouée. Rouge et blanche. Personne ne demande pourquoi.', 'Rettungsring. Rot-weiß. Niemand fragt, warum.', 'Lifebuoy. Red and white. Nobody asks why.'), () => (
    <>
      <circle cx={48} cy={48} r={29} fill="none" stroke={C.cream} strokeWidth={20} />
      <circle cx={48} cy={48} r={29} fill="none" stroke={C.red} strokeWidth={20} strokeDasharray="22.8 22.8" transform="rotate(-22 48 48)" />
      <circle cx={48} cy={48} r={39.5} fill="none" stroke={C.woodLight} strokeWidth={3} strokeDasharray="38 24" transform="rotate(30 48 48)" />
      <path d="M27,30 Q34,20 46,19" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
    </>
  )),
  patin: o(t('le patin à roulettes', 'der Rollschuh', 'the roller skate'), t('Patin. Gauche. Cherche le droit.', 'Rollschuh. Links. Sucht den rechten.', 'Roller skate. Left. Looking for the right one.'), () => (
    <>
      <path d="M24,12 H52 V38 Q54,48 70,50 Q86,53 86,66 H18 Q18,40 24,12 Z" fill={C.red} /><path d="M24,12 H52 V22 H22 Z" fill={C.cream} />
      <path d="M42,30 L54,28 M43,38 L56,35 M47,46 L60,41" stroke={C.cream} strokeWidth={4} strokeLinecap="round" />
      <R x={14} y={64} w={76} h={8} r={3} f={C.ink} /><path d="M86,58 L94,64 L90,70 H84 Z" fill={C.yellow} />
      {[28, 74].map((x) => <g key={x}><circle cx={x} cy={80} r={10} fill={C.yellow} /><circle cx={x} cy={80} r={4} fill={C.ink} /></g>)}
    </>
  )),
  // the press
  bouteille: o(t('la bouteille à la mer', 'die Flaschenpost', 'the message in a bottle'), t('Bouteille. Verte. Avec une lettre. Pas lue.', 'Flasche. Grün. Mit einem Brief. Nicht gelesen.', 'Bottle. Green. With a letter. Not read.'), () => (
    <g transform="rotate(24 48 48)">
      <path d="M41,8 H55 V26 Q66,32 66,46 V82 Q66,90 58,90 H38 Q30,90 30,82 V46 Q30,32 41,26 Z" fill={C.green} opacity={0.8} />
      <R x={39} y={42} w={18} h={38} r={8} f="#fffaf0" /><path d="M43,52 H53 M43,59 H53 M43,66 H50" stroke={C.steel} strokeWidth={2.6} strokeLinecap="round" /><R x={37} y={58} w={22} h={5} r={2} f={C.red} />
      <R x={40} y={3} w={16} h={12} r={3} f={C.woodLight} /><path d="M35,48 V76" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={0.5} />
    </g>
  )),
  couronne: o(t('la couronne', 'die Krone', 'the crown'), t('Couronne. En plastique. Réclamée par un vrai comte.', 'Krone. Aus Plastik. Gehört angeblich einem echten Grafen.', 'Crown. Plastic. Claimed by a real count.'), () => (
    <>
      <path d="M12,74 L6,30 L28,48 L48,16 L68,48 L90,30 L84,74 Z" fill={C.yellow} /><path d="M48,16 L68,48 L90,30 L84,74 H48 Z" fill={C.brass} opacity={0.35} />
      <R x={12} y={70} w={72} h={12} r={4} f={C.brass} />
      {[[6, 28, C.red], [48, 13, C.blue], [90, 28, C.red]].map(([x, y, c]) => <circle key={x as number} cx={x as number} cy={y as number} r={6} fill={c as string} />)}
      {[[28, C.red], [48, C.blue], [68, C.red]].map(([x, c]) => <circle key={x as number} cx={x as number} cy={76} r={4} fill={c as string} />)}
    </>
  )),
  tampon: o(t('le tampon', 'der Stempel', 'the rubber stamp'), t('Tampon. Carré. Il dit « reçu ».', 'Stempel. Quadratisch. Er sagt „erhalten“.', 'Stamp. Square. It says “received”.'), () => (
    <>
      <path d="M36,34 Q36,10 48,10 Q60,10 60,34 Q58,44 66,52 H30 Q38,44 36,34 Z" fill={C.wood} /><path d="M42,18 Q40,28 42,38" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.35} />
      <R x={18} y={50} w={60} h={14} r={4} f={C.woodDark} /><R x={22} y={63} w={52} h={6} f={C.red} />
      <g transform="rotate(-4 48 82)"><R x={16} y={74} w={64} h={17} r={3} f="none" /><rect x={16} y={74} width={64} height={17} rx={3} fill="none" stroke={C.red} strokeWidth={3} /><text x={48} y={87} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={12} letterSpacing={2} fill={C.red}>REÇU</text></g>
    </>
  )),
  tirebouchon: o(t('le tire-bouchon', 'der Korkenzieher', 'the corkscrew'), t('Tire-bouchon. Vieux. Sait tout, ne dit rien.', 'Korkenzieher. Alt. Weiß alles, sagt nichts.', 'Corkscrew. Old. Knows everything, says nothing.'), () => (
    <>
      <R x={16} y={10} w={64} h={16} r={8} f={C.redDark} /><R x={22} y={13} w={30} h={4} r={2} f="#fff" o={0.35} /><R x={44} y={24} w={8} h={20} f={C.slate} />
      <path d="M48,42 Q62,46 48,52 Q34,57 48,62 Q62,66 48,72 Q36,76 48,82 L49,91" fill="none" stroke={C.slate} strokeWidth={5.5} strokeLinecap="round" />
    </>
  )),
  pinceau: o(t('le pinceau', 'der Pinsel', 'the paintbrush'), t('Pinceau. Bleu. Encore mouillé.', 'Pinsel. Blau. Noch nass.', 'Paintbrush. Blue. Still wet.'), () => (
    <>
      <path d="M10,86 Q26,92 40,84 T72,86" fill="none" stroke={C.blue} strokeWidth={9} strokeLinecap="round" opacity={0.9} />
      <g transform="rotate(38 48 48)"><path d="M44,-4 H52 L54,46 H42 Z" fill={C.yellow} /><R x={40} y={42} w={16} h={14} r={2} f={C.stone} /><path d="M39,56 H57 Q60,72 48,88 Q36,72 39,56 Z" fill={C.blue} /><path d="M44,60 Q42,68 46,76" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.4} /></g>
    </>
  )),
  regle: o(t('la règle', 'das Lineal', 'the ruler'), t('Règle. Trente centimètres. Pas trente et un.', 'Lineal. Dreißig Zentimeter. Nicht einunddreißig.', 'Ruler. Thirty centimetres. Not thirty-one.'), () => (
    <g transform="rotate(-32 48 48)">
      <R x={-2} y={34} w={100} h={28} r={4} f={C.woodLight} /><R x={-2} y={34} w={100} h={6} r={3} f="#d3a677" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${6 + i * 8},62 V${i % 3 ? 54 : 48}`} stroke={C.ink} strokeWidth={2.2} />)}
      <circle cx={88} cy={46} r={3.6} fill={C.paper} />
    </g>
  )),
  machine: o(t('la machine à écrire', 'die Schreibmaschine', 'the typewriter'), t('Machine à écrire. Rouge. Il manque le « e ».', 'Schreibmaschine. Rot. Das „e“ fehlt.', 'Typewriter. Red. The “e” is missing.'), () => (
    <>
      <R x={26} y={6} w={44} h={34} r={2} f="#fffaf0" /><path d="M33,15 H63 M33,22 H56" stroke={C.steel} strokeWidth={3} strokeLinecap="round" />
      <R x={8} y={32} w={80} h={13} r={6} f={C.ink} /><circle cx={7} cy={38} r={6} fill={C.brass} /><circle cx={89} cy={38} r={6} fill={C.brass} />
      <path d="M18,42 H78 L88,80 Q89,88 81,88 H15 Q7,88 8,80 Z" fill={C.red} />
      {[54, 64, 74].map((y, r) => Array.from({ length: 6 }, (_, i) => (r === 0 && i === 2 ? <circle key="e" cx={24 + i * 10} cy={y} r={3.8} fill={C.redDark} /> : <circle key={`${r}${i}`} cx={22 + i * 10.4 + r} cy={y} r={3.8} fill={C.cream} />)))}
      <R x={34} y={80} w={28} h={5} r={2.5} f={C.cream} />
    </>
  )),
  // the suitcases
  trompette: o(t('la trompette', 'die Trompete', 'the trumpet'), t('Trompette. Bouchée. Les voisins disent merci.', 'Trompete. Verstopft. Die Nachbarn sagen danke.', 'Trumpet. Blocked. The neighbours say thank you.'), () => (
    <g transform="rotate(-18 48 48)">
      <path d="M8,46 H66 Q80,44 92,28 V68 Q80,52 66,50 H8 Z" fill={C.yellow} /><path d="M92,28 V68 Q85,58 85,48 Q85,38 92,28 Z" fill={C.brass} />
      <path d="M26,50 Q16,50 16,60 Q16,70 26,70 H58 Q68,70 68,60 Q68,50 58,50" fill="none" stroke={C.yellow} strokeWidth={7} />
      {[34, 43, 52].map((x) => <g key={x}><R x={x - 3} y={34} w={6} h={34} r={2} f={C.brass} /><R x={x - 4.5} y={29} w={9} h={6} r={3} f={C.cream} /></g>)}
      <R x={1} y={42} w={8} h={12} r={3} f={C.brass} />
    </g>
  )),
  cactus: o(t('le cactus', 'der Kaktus', 'the cactus'), t('Cactus. Petit. Apporté avec des gants.', 'Kaktus. Klein. Mit Handschuhen abgegeben.', 'Cactus. Small. Brought in with gloves.'), () => (
    <>
      <path d="M38,64 V26 Q38,12 48,12 Q58,12 58,26 V64 Z" fill={C.green} /><path d="M40,50 H30 Q22,50 22,42 V34" fill="none" stroke={C.green} strokeWidth={11} strokeLinecap="round" /><path d="M56,44 H66 Q74,44 74,36 V30" fill="none" stroke={C.green} strokeWidth={11} strokeLinecap="round" />
      <path d="M44,24 l-3,-3 M52,30 l4,-2 M43,40 l-4,2 M53,52 l4,2 M47,58 l-3,3 M22,36 l-4,-2 M74,34 l4,-2" stroke={C.cream} strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={48} cy={11} r={6} fill={C.red} /><circle cx={48} cy={11} r={2.2} fill={C.yellow} />
      <path d="M26,62 H70 L64,90 H32 Z" fill="#c9683c" /><R x={23} y={59} w={50} h={9} r={3} f="#dd7f50" />
    </>
  )),
  reveil: o(t('le réveil', 'der Wecker', 'the alarm clock'), t('Réveil. Rouge. Sonne tous les jours. Nous aussi, on se lève.', 'Wecker. Rot. Klingelt jeden Tag. Wir stehen auch auf.', 'Alarm clock. Red. Rings every day. We get up too.'), () => (
    <>
      <circle cx={26} cy={22} r={13} fill={C.brass} /><circle cx={70} cy={22} r={13} fill={C.brass} /><path d="M28,82 L20,92 M68,82 L76,92" stroke={C.ink} strokeWidth={6} strokeLinecap="round" /><R x={45} y={8} w={6} h={14} r={3} f={C.ink} />
      <circle cx={48} cy={54} r={34} fill={C.red} /><circle cx={48} cy={54} r={25} fill={C.cream} />
      {[0, 90, 180, 270].map((a) => <rect key={a} x={46.6} y={32} width={2.8} height={6} fill={C.ink} transform={`rotate(${a} 48 54)`} />)}
      <L d="M48,54 V40" c={C.ink} w={4} /><L d="M48,54 L58,60" c={C.red} w={3.4} />
    </>
  )),
  boule: o(t('la boule à neige', 'die Schneekugel', 'the snow globe'), t('Boule à neige. Il ne neige plus.', 'Schneekugel. Es schneit nicht mehr.', 'Snow globe. It has stopped snowing.'), () => (
    <>
      <circle cx={48} cy={42} r={34} fill={C.sky} /><path d="M17,56 Q48,46 79,56 Q70,76 48,76 Q26,76 17,56 Z" fill="#fff" />
      <path d="M48,16 L51,34 L56,56 H52 Q48,48 44,56 H40 L45,34 Z" fill={C.slate} /><path d="M42,46 H54" stroke={C.slate} strokeWidth={3} />
      {[[30, 60], [60, 62], [70, 58], [38, 66]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={2} fill={C.stone} />)}
      <path d="M24,30 Q30,18 42,15" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85} /><path d="M22,72 H74 L80,90 H16 Z" fill={C.blue} /><R x={16} y={84} w={64} h={7} r={3} f={C.navy} />
    </>
  )),
  tuque: o(t('la tuque', 'die Wollmütze', 'the woolly hat'), t('Tuque. Rouge. À Montréal, un bonnet s’appelle comme ça.', 'Wollmütze. Rot. In Montréal heißt sie „tuque“ und nicht „bonnet“.', 'Woolly hat. Red. In Montréal that is a “tuque”, not a “bonnet”.'), () => (
    <>
      <circle cx={48} cy={14} r={11} fill={C.cream} /><path d="M18,68 Q14,20 48,20 Q82,20 78,68 Z" fill={C.red} />
      <path d="M19,48 L29,40 L39,48 L48,40 L57,48 L67,40 L77,48" fill="none" stroke={C.cream} strokeWidth={5} strokeLinejoin="round" />
      <R x={12} y={62} w={72} h={22} r={9} f={C.redDark} />{[22, 32, 42, 52, 62, 72].map((x) => <path key={x} d={`M${x},66 V80`} stroke="#7d1b0c" strokeWidth={3} strokeLinecap="round" />)}
    </>
  )),
  boussole: o(t('la boussole', 'der Kompass', 'the compass'), t('Boussole. Montre le nord. Toujours le même.', 'Kompass. Zeigt nach Norden. Immer nach demselben.', 'Compass. Points north. Always the same one.'), () => (
    <>
      <circle cx={48} cy={9} r={7} fill="none" stroke={C.brass} strokeWidth={5} /><circle cx={48} cy={53} r={38} fill={C.brass} /><circle cx={48} cy={53} r={30} fill={C.cream} />
      <text x={48} y={36} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={12} fill={C.ink}>N</text>
      <g transform="rotate(24 48 53)"><path d="M48,30 L55,53 H41 Z" fill={C.red} /><path d="M48,76 L55,53 H41 Z" fill={C.blue} /></g><circle cx={48} cy={53} r={4} fill={C.ink} />
    </>
  )),
  parapluie: o(t('le parapluie', 'der Regenschirm', 'the umbrella'), t('Parapluie. Noir. Attend depuis mardi.', 'Regenschirm. Schwarz. Wartet seit Dienstag.', 'Umbrella. Black. Waiting since Tuesday.'), () => (
    <>
      <path d="M48,10 V80 Q48,90 57,90 Q66,90 66,80" fill="none" stroke={C.wood} strokeWidth={6} strokeLinecap="round" /><path d="M6,52 Q10,14 48,14 Q86,14 90,52 Q83,45 76,52 Q69,44 62,52 Q55,44 48,52 Q41,44 34,52 Q27,44 20,52 Q13,45 6,52 Z" fill={C.ink} />
      <path d="M48,14 Q36,28 34,52 M48,14 Q60,28 62,52" fill="none" stroke="#4a443a" strokeWidth={2.4} /><R x={45.5} y={4} w={5} h={12} r={2.5} f={C.ink} /><path d="M18,38 Q24,24 38,20" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.25} />
    </>
  )),
};

export function Objet({ id, size = 64 }: { id: string; size?: number }) {
  const Art = TROUVES[id]?.Art;
  return Art ? <svg className="jx-objet" width={size} height={size} viewBox="0 0 96 96" aria-hidden="true"><Art /></svg> : null;
}
