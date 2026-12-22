/* Inside: Odile's kitchen on the first floor, the landing in front of the Gérance, the notary's office. */
import React from 'react';
import { C, Clock, Cup, Houses, L, Lamp, Plant, R } from './kit';
import type { Decor } from './kit';

const OdileBack = ({ night }: { night?: boolean }) => (
  <g>
    <R x={0} y={0} w={720} h={420} f={night ? '#d9c79f' : '#f0dfb8'} />
    {Array.from({ length: 12 }, (_, i) => <R key={i} x={i * 64} y={-400} w={30} h={730} f={night ? '#d3bf93' : '#ecd8ab'} />)}
    <R x={0} y={326} w={720} h={94} f="#b9875a" />
    <R x={0} y={318} w={720} h={12} f={C.cream} />
    {[360, 392].map((y) => <L key={y} d={`M0,${y} L720,${y}`} c="#a87748" w={2.4} />)}
    {/* the window over the canal */}
    <R x={246} y={44} w={168} h={194} r={6} f={C.cream} />
    <R x={256} y={54} w={148} h={174} f={night ? C.night : C.sky} />
    <clipPath id="jr-odile-win"><rect x={256} y={54} width={148} height={174} /></clipPath>
    <g clipPath="url(#jr-odile-win)">
      <Houses x={256} y={122} w={148} h={110} night={night} seed={2} />
      {night ? <circle cx={374} cy={86} r={13} fill="#f8f3e8" /> : null}
    </g>
    <R x={326} y={50} w={8} h={182} f={C.cream} />
    <path d="M232,36 L302,36 Q296,140 236,236 Z M428,36 L358,36 Q364,140 424,236 Z" fill={C.red} opacity={0.9} />
    <R x={222} y={30} w={216} h={9} r={4} f={C.brass} />
    {/* her stove, with the wall painted over */}
    <R x={478} y={86} w={226} h={110} r={5} f={night ? '#e2d2ab' : '#f8ecd0'} />
    <R x={500} y={206} w={96} h={128} r={7} f={C.cream} />
    <R x={500} y={206} w={96} h={16} r={7} f={C.stone} />
    <R x={512} y={250} w={72} h={58} r={6} f={C.slate} />
    <R x={518} y={256} w={60} h={34} r={4} f="#3a342c" />
    {[518, 536, 554, 572].map((x) => <circle key={x} cx={x + 3} cy={236} r={5} fill={C.ink} />)}
    <path d="M524,206 L574,206 L570,180 L528,180 Z M574,190 h26" fill={C.red} stroke={C.red} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    <R x={596} y={222} w={124} h={112} f="#5d8f80" />
    <R x={596} y={212} w={124} h={12} r={3} f={C.wood} />
    <L d="M650,268 h18 M700,268 h10" c={C.brass} w={5} />
    <Plant x={668} y={200} s={0.7} pot={C.blue} />
    {/* Polaroids on a string */}
    <L d="M24,72 Q120,104 214,70" c={C.slate} w={2} />
    {[[44, 80, -5, C.steel], [88, 88, 4, C.greenLight], [134, 90, -3, C.rose], [178, 80, 6, C.yellow]].map(([x, y, r, f]) => (
      <g key={x as number} transform={`rotate(${r} ${x} ${y})`}>
        <R x={(x as number) - 15} y={y as number} w={32} h={38} f="#ffffff" />
        <R x={(x as number) - 11} y={(y as number) + 4} w={24} h={22} f={f as string} />
        <R x={(x as number) - 2} y={(y as number) - 5} w={5} h={10} r={1} f={C.wood} />
      </g>
    ))}
    <Lamp x={330} y={0} drop={20} colour={C.green} glow={night ? 0.3 : 0} />
  </g>
);
const OdileFront = () => (
  <g>
    <L d="M196,362 L188,420 M520,362 L528,420" c={C.woodDark} w={13} />
    <R x={156} y={346} w={404} h={20} r={8} f={C.wood} />
    <R x={156} y={346} w={404} h={7} r={3.5} f={C.woodLight} />
    <Cup x={500} y={348} s={0.9} />
  </g>
);
export const odile: Decor = { sky: (n) => (n ? '#d9c79f' : '#f0dfb8'), ground: () => '#b9875a', Back: OdileBack, Front: OdileFront, spots: { cuisiniere: [496, 170, 106, 166], fenetre: [236, 40, 188, 200], photos: [24, 66, 190, 66], plante: [636, 140, 64, 76] } };

const PalierBack = ({ night }: { night?: boolean }) => (
  <g>
    <R x={0} y={0} w={720} h={420} f={night ? '#c3b391' : '#e6d6b0'} />
    <R x={0} y={236} w={720} h={140} f={night ? '#477667' : '#5d8f80'} />
    <R x={0} y={230} w={720} h={8} f={C.greenDark} />
    <R x={0} y={374} w={720} h={46} f="#8a5a32" />
    <R x={0} y={374} w={720} h={6} f="#b9875a" />
    {/* the stairs going up */}
    {[0, 1, 2, 3, 4, 5].map((i) => <R key={i} x={0} y={344 - i * 32} w={212 - i * 34} h={34} f={i % 2 ? '#a87748' : '#b9875a'} />)}
    <L d="M226,372 L226,286 M192,340 L192,252 M158,308 L158,220 M124,276 L124,188 M90,244 L90,156 M56,212 L56,124" c={C.greenDark} w={5} />
    <L d="M230,284 L48,112" c={C.woodDark} w={10} />
    {/* the Gérance's door */}
    <R x={392} y={72} w={176} h={306} r={8} f={C.woodDark} />
    <R x={404} y={84} w={152} h={294} r={4} f="#7c2b1c" />
    {[[418, 100], [488, 100], [418, 226], [488, 226]].map(([x, y]) => <R key={`${x}${y}`} x={x} y={y} w={54} h={y === 100 ? 104 : 130} r={5} f="#6a2215" />)}
    <circle cx={542} cy={238} r={8} fill={C.brass} />
    <R x={436} y={196} w={88} h={34} r={4} f={C.brass} />
    <text x={480} y={210} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={10} fill={C.ink}>GÉRANCE</text>
    <text x={480} y={223} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={10} fill={C.ink}>MARCHAND</text>
    <R x={414} y={372} w={134} h={12} r={5} f={C.olive} />
    <text x={352} y={112} textAnchor="middle" fontFamily="AtelierSerif, EB Garamond, serif" fontStyle="italic" fontWeight={600} fontSize={62} fill={C.greenDark} opacity={0.8}>2</text>
    <circle cx={640} cy={110} r={88} fill="#f3c318" opacity={night ? 0.22 : 0.1} className="jr-glow" />
    <path d="M622,96 Q640,76 658,96 L664,124 L616,124 Z" fill="#fff3c4" />
    <R x={632} y={124} w={16} h={20} r={4} f={C.brass} />
    <Plant x={646} y={362} s={1} pot={C.yellow} />
  </g>
);
export const palier: Decor = { sky: (n) => (n ? '#c3b391' : '#e6d6b0'), ground: () => '#8a5a32', Back: PalierBack, spots: { porte: [392, 72, 176, 306], lampe: [610, 74, 60, 74], escalier: [0, 110, 230, 266] } };

const NotaireBack = () => (
  <g>
    <R x={0} y={0} w={720} h={420} f="#d9e0d2" />
    <R x={0} y={352} w={720} h={68} f={C.wood} />
    <R x={0} y={344} w={720} h={10} f={C.cream} />
    <R x={20} y={34} w={168} h={312} r={6} f={C.woodDark} />
    {[0, 1, 2, 3].map((r) => (
      <g key={r}>
        <R x={30} y={44 + r * 75} w={148} h={64} f="#55351f" />
        {Array.from({ length: 11 }, (_, i) => {
          const h = 42 + ((i * 7 + r * 5) % 14);
          return <R key={i} x={34 + i * 13} y={108 + r * 75 - h} w={11} h={h} r={1.5} f={[C.redDark, C.green, C.navy, C.brass, C.cream][(i * 3 + r) % 5]} />;
        })}
      </g>
    ))}
    <R x={494} y={44} w={192} h={210} r={6} f={C.cream} />
    <R x={504} y={54} w={172} h={190} f={C.sky} />
    <clipPath id="jr-not-win"><rect x={504} y={54} width={172} height={190} /></clipPath>
    <g clipPath="url(#jr-not-win)"><Houses x={504} y={122} w={172} h={130} seed={4} /></g>
    <R x={586} y={50} w={8} h={196} f={C.cream} />
    <path d="M480,36 L530,36 L520,268 L484,268 Z M700,36 L654,36 L662,268 L696,268 Z" fill={C.green} />
    <R x={474} y={30} w={232} h={9} r={4} f={C.brass} />
    <Clock x={340} y={92} r={36} h={9} m={55} />
    <R x={250} y={150} w={0} h={0} f="none" />
    <Plant x={228} y={344} s={1} pot={C.cream} />
  </g>
);
const NotaireFront = () => (
  <g>
    <R x={150} y={318} w={430} h={102} f={C.woodDark} />
    <R x={176} y={340} w={120} h={70} r={5} f="#5c3820" />
    <R x={434} y={340} w={120} h={70} r={5} f="#5c3820" />
    <R x={132} y={302} w={466} h={20} r={8} f={C.wood} />
    <R x={132} y={302} w={466} h={7} r={3.5} f={C.woodLight} />
    <path d="M300,304 L392,304 L380,294 L312,294 Z" fill="#ffffff" />
    <path d="M396,302 L430,284" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    <path d="M396,302 L402,299" stroke={C.brass} strokeWidth={5} strokeLinecap="round" />
    <path d="M520,302 q0,-22 22,-22 q22,0 22,22 Z" fill={C.green} />
    <R x={538} y={250} w={7} h={34} f={C.brass} />
    <path d="M510,254 q2,-22 32,-22 q30,0 32,22 Z" fill={C.green} />
  </g>
);
export const notaire: Decor = { sky: () => '#d9e0d2', ground: () => C.wood, Back: NotaireBack, Front: NotaireFront, spots: { stylo: [386, 274, 54, 36], contrat: [296, 286, 98, 24], horloge: [296, 48, 88, 88], livres: [20, 34, 168, 312] } };
