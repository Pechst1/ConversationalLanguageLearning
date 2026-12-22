/* Outside: the café's door on the quay, the 46 stop at the Gare de l'Est, the inside of the bus, the lake at Vincennes. */
import React from 'react';
import { C, Houses, L, Plant, R } from './kit';
import type { Decor } from './kit';

const Lantern = ({ x, y, night }: { x: number; y: number; night?: boolean }) => (
  <g>
    {night ? <circle cx={x} cy={y - 148} r={62} fill={C.yellow} opacity={0.18} className="jr-glow" /> : null}
    <L d={`M${x},${y} L${x},${y - 130}`} c={C.greenDark} w={7} />
    <path d={`M${x - 12},${y} L${x + 12},${y} L${x + 7},${y - 14} L${x - 7},${y - 14} Z`} fill={C.greenDark} />
    <path d={`M${x - 11},${y - 134} L${x + 11},${y - 134} L${x + 15},${y - 164} L${x - 15},${y - 164} Z`} fill={night ? '#ffe89a' : '#eef1ec'} />
    <path d={`M${x - 19},${y - 163} L${x + 19},${y - 163} L${x},${y - 180} Z`} fill={C.greenDark} />
  </g>
);

const PorteBack = ({ night }: { night?: boolean }) => (
  <g>
    <R x={0} y={0} w={720} h={420} f={night ? '#24386f' : '#ead9b4'} />
    {[0, -190, -380].flatMap((dy) => [56, 196, 336, 476, 616].map((x) => (
      <g key={`${x}${dy}`} transform={`translate(0 ${dy})`}>
        <R x={x} y={dy ? -40 : -6} w={64} h={dy ? 106 : 72} r={5} f={night ? '#1a2a5c' : '#9fb0c4'} />
        <R x={x + 29} y={dy ? -40 : -6} w={6} h={dy ? 106 : 72} f={night ? '#2d4380' : C.cream} />
        <L d={`M${x - 6},58 L${x + 70},58 M${x - 6},72 L${x + 70},72 ${Array.from({ length: 8 }, (_, i) => `M${x - 2 + i * 10},58 L${x - 2 + i * 10},72`).join(' ')}`} c={night ? C.navy : C.slate} w={2.4} />
      </g>
    )))}
    {/* the shopfront */}
    <R x={70} y={96} w={580} h={284} r={10} f={C.green} />
    <R x={70} y={96} w={580} h={40} r={10} f={C.greenDark} />
    <text x={360} y={125} textAnchor="middle" fontFamily="AtelierSerif, EB Garamond, serif" fontStyle="italic" fontWeight={600} fontSize={30} fill={C.yellow}>Le Mistral</text>
    {[[92, 190], [436, 192]].map(([x, w]) => (
      <g key={x}>
        <R x={x} y={176} w={w} h={150} r={7} f={night ? '#f0bf4a' : '#f3dfa9'} />
        <R x={x} y={176} w={w} h={150} r={7} f="#8a5a32" o={0.12} />
        <path d={`M${x + 24},326 L${x + 24},286 L${x + 76},286 L${x + 76},326 Z M${x + 50},286 L${x + 50},250`} fill="#7a4d28" stroke="#7a4d28" strokeWidth={4} opacity={0.75} />
        <circle cx={x + w - 56} cy={206} r={13} fill="#fff3c4" />
        <L d={`M${x + w - 56},176 L${x + w - 56},196`} c={C.ink} w={2} />
        <path d={`M${x + 14},192 L${x + 56},192 L${x + 26},250 L${x + 14},250 Z`} fill="#fff" opacity={0.22} />
        <R x={x} y={300} w={w} h={7} f={C.greenDark} />
      </g>
    ))}
    {/* the door, with what hangs on it */}
    <R x={304} y={160} w={112} h={220} r={8} f={C.greenDark} />
    <R x={316} y={174} w={88} h={150} r={5} f={night ? '#f0bf4a' : '#f3dfa9'} />
    <R x={388} y={300} w={8} h={34} r={4} f={C.brass} />
    <g transform="rotate(-2 344 222)">
      <R x={322} y={190} w={50} h={64} r={2} f="#ffffff" />
      <R x={328} y={197} w={38} h={7} f={C.red} />
      <L d="M329,212 L365,212 M329,220 L360,220 M329,228 L365,228 M329,240 L350,240" c={C.slate} w={2.2} />
    </g>
    <g>
      <R x={376} y={206} w={24} h={34} r={3} f={C.blue} />
      <text x={388} y={221} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={12} fill="#fff">7 h</text>
      <text x={388} y={234} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={9} fill="#fff">23 h</text>
    </g>
    {/* the awning */}
    {Array.from({ length: 14 }, (_, i) => (
      <path key={i} d={`M${78 + i * 40.3},134 L${78 + (i + 1) * 40.3},134 L${70 + (i + 1) * 41.4},170 q-20,13 -41.4,0 Z`} fill={i % 2 ? C.cream : C.red} />
    ))}
    <R x={0} y={376} w={720} h={44} f={night ? '#3a4a78' : '#cdbf9f'} />
    <R x={0} y={376} w={720} h={6} f={night ? '#4c5d8d' : '#dccfae'} />
    <Plant x={272} y={370} s={0.8} />
    <Plant x={450} y={370} s={0.8} />
    <Lantern x={36} y={386} night={night} />
    <Lantern x={686} y={386} night={night} />
  </g>
);

export const porte: Decor = { sky: (n) => (n ? '#24386f' : '#ead9b4'), ground: (n) => (n ? '#3a4a78' : '#cdbf9f'), Back: PorteBack, spots: { affiche: [314, 184, 62, 76], horaires: [374, 200, 32, 46], enseigne: [250, 96, 220, 40], plante: [246, 306, 52, 76] } };

const ArretBack = () => (
  <g>
    <R x={0} y={0} w={720} h={420} f={C.skyLight} />
    <path d="M0,120 Q180,70 360,110 T720,90 L720,300 L0,300 Z" fill="#d3e0e8" />
    <Houses x={0} y={104} w={250} h={226} seed={5} />
    <Houses x={520} y={112} w={200} h={220} seed={9} />
    {/* the station: its fan window and its clock */}
    <R x={228} y={150} w={312} h={190} f="#eee2c6" />
    <path d="M384,82 L548,152 L220,152 Z" fill="#dcc99c" />
    <path d="M304,300 L304,236 A80,72 0 0 1 464,236 L464,300 Z" fill="#9fb8c6" />
    <path d="M384,300 L384,164 M384,236 L310,206 M384,236 L458,206 M384,236 L340,176 M384,236 L428,176 M304,236 L464,236" fill="none" stroke="#eee2c6" strokeWidth={5} />
    <text x={384} y={140} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={16} letterSpacing={1.5} fill={C.slate}>GARE DE L’EST</text>
    {[246, 494].map((x) => <R key={x} x={x} y={190} w={30} h={86} r={14} f="#9fb8c6" />)}
    <R x={0} y={330} w={720} h={90} f="#cdbf9f" />
    <R x={0} y={330} w={720} h={7} f="#dccfae" />
    {/* the shelter */}
    <R x={92} y={156} w={270} h={14} r={6} f={C.greenDark} />
    <R x={104} y={170} w={246} h={172} f="#ffffff" o={0.34} />
    <R x={100} y={168} w={8} h={216} f={C.greenDark} />
    <R x={346} y={168} w={8} h={216} f={C.greenDark} />
    <R x={130} y={312} w={130} h={10} r={5} f={C.wood} />
    <L d="M146,320 L146,378 M244,320 L244,378" c={C.greenDark} w={6} />
    {/* the stop */}
    <R x={576} y={150} w={8} h={234} f={C.slate} />
    <R x={546} y={128} w={68} h={52} r={9} f={C.blue} />
    <text x={580} y={166} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={34} fill="#fff">46</text>
    <R x={554} y={186} w={52} h={66} r={4} f={C.cream} />
    <L d="M562,198 L598,198 M562,208 L590,208 M562,218 L598,218 M562,228 L586,228 M562,238 L596,238" c={C.steel} w={2.6} />
  </g>
);

export const arret: Decor = { sky: () => C.skyLight, ground: () => '#cdbf9f', Back: ArretBack, spots: { arret: [540, 122, 80, 134], banc: [124, 300, 142, 82], gare: [220, 82, 328, 110] } };

const BusBack = () => (
  <g>
    <R x={0} y={0} w={720} h={420} f="#e9efe9" />
    <R x={0} y={40} w={720} h={206} f={C.skyLight} />
    <g className="jr-pass">
      {[0, 720].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <Houses x={0} y={84} w={720} h={164} seed={7} />
          {[70, 260, 430, 640].map((t, i) => (
            <g key={t}>
              <R x={t - 3} y={196} w={6} h={54} f={C.woodDark} />
              <circle cx={t} cy={184 - (i % 2) * 8} r={26} fill={i % 2 ? '#b9b36a' : '#c9a24a'} />
            </g>
          ))}
        </g>
      ))}
    </g>
    {/* the bus around the windows */}
    <path fillRule="evenodd" d="M0,0 H720 V420 H0 Z M26,58 h196 a14,14 0 0 1 14,14 v158 a14,14 0 0 1 -14,14 h-196 a14,14 0 0 1 -14,-14 v-158 a14,14 0 0 1 14,-14 Z M266,58 h196 a14,14 0 0 1 14,14 v158 a14,14 0 0 1 -14,14 h-196 a14,14 0 0 1 -14,-14 v-158 a14,14 0 0 1 14,-14 Z M506,58 h196 a14,14 0 0 1 14,14 v158 a14,14 0 0 1 -14,14 h-196 a14,14 0 0 1 -14,-14 v-158 a14,14 0 0 1 14,-14 Z" fill="#b7d0c4" />
    <R x={0} y={0} w={720} h={34} f="#9dbfae" />
    <R x={0} y={256} w={720} h={164} f="#8fb3a4" />
    <R x={0} y={372} w={720} h={48} f="#6d7f78" />
    <L d="M0,46 L720,46" c={C.yellow} w={6} />
    {[90, 210, 330, 450, 570, 690].map((x) => (
      <g key={x} className="jr-strap">
        <L d={`M${x},46 L${x},66`} c={C.slate} w={3} />
        <circle cx={x} cy={74} r={8} fill="none" stroke={C.slate} strokeWidth={4} />
      </g>
    ))}
    <R x={466} y={72} w={0} h={0} f="none" />
    {/* the double seat */}
    <R x={206} y={214} w={136} h={150} r={18} f={C.blue} />
    <R x={352} y={214} w={136} h={150} r={18} f={C.blue} />
    {[206, 352].map((x) => <path key={x} d={`M${x + 18},238 h100 M${x + 18},256 h100 M${x + 18},274 h100`} stroke={C.navy} strokeWidth={5} strokeLinecap="round" opacity={0.5} />)}
  </g>
);
const BusFront = () => (
  <g>
    <R x={196} y={346} w={304} h={34} r={12} f="#28489f" />
    <R x={0} y={378} w={720} h={42} f="#5f716a" />
    <R x={544} y={-400} w={12} h={1100} f={C.yellow} />
    <R x={538} y={196} w={24} h={34} r={6} f={C.red} />
    <text x={550} y={217} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={8} fill="#fff">STOP</text>
  </g>
);
export const bus: Decor = { sky: () => '#9dbfae', ground: () => '#5f716a', Back: BusBack, Front: BusFront, spots: { place: [352, 214, 136, 150], fenetre: [252, 58, 224, 150], stop: [532, 188, 36, 48] } };

const LacBack = () => (
  <g>
    <R x={0} y={0} w={720} h={420} f="#e4ecee" />
    <circle cx={560} cy={86} r={30} fill="#f7e3a1" />
    <path d="M0,150 Q90,96 190,136 T400,118 T590,140 T720,120 L720,240 L0,240 Z" fill="#a9bfae" />
    <path d="M0,176 Q120,140 250,170 T520,158 T720,172 L720,240 L0,240 Z" fill="#7fa08c" />
    <R x={0} y={206} w={720} h={112} f="#9dbfd0" />
    <g className="jr-water">
      <L d="M70,232 h70 M210,252 h92 M420,230 h64 M560,262 h84 M330,284 h70 M96,280 h54 M612,226 h44" c="#c9dfe8" w={4} />
    </g>
    <g className="jr-duck">
      <path d="M0,0 q-4,-14 12,-13 q22,2 34,-6 q3,20 -18,22 q-22,2 -28,-3 Z" fill={C.cream} transform="translate(580 262)" />
      <circle cx={583} cy={243} r={8.5} fill={C.green} />
      <path d="M575,244 l-10,3 l10,3 Z" fill={C.yellow} />
      <circle cx={581} cy={241} r={1.6} fill={C.ink} />
    </g>
    <path d="M0,306 Q200,292 380,304 T720,298 L720,420 L0,420 Z" fill="#b9b878" />
    <path d="M0,346 Q240,330 720,350 L720,420 L0,420 Z" fill="#d9c9a0" />
    <g>
      <path d="M86,356 Q92,240 80,160 M86,250 Q56,220 44,176 M84,216 Q112,190 122,150 M82,196 Q70,150 78,110" fill="none" stroke={C.woodDark} strokeWidth={11} strokeLinecap="round" />
      {[[44, 160, 9], [122, 138, 10], [78, 98, 9], [60, 128, 6], [104, 116, 7]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#d8a03a" />)}
    </g>
    <path className="jr-leaf" d="M0,0 q8,-8 14,0 q-6,8 -14,0 Z" fill="#d8742a" transform="translate(150 120)" />
    {/* the bench */}
    <R x={214} y={246} w={300} h={16} r={7} f={C.wood} />
    <R x={214} y={270} w={300} h={16} r={7} f={C.wood} />
    <R x={206} y={320} w={316} h={15} r={7} f={C.woodDark} />
    <L d="M236,250 L236,384 M492,250 L492,384" c={C.greenDark} w={9} />
  </g>
);
export const lac: Decor = { sky: () => '#e4ecee', ground: () => '#d9c9a0', Back: LacBack, spots: { banc: [380, 236, 140, 100], canard: [556, 226, 88, 52], arbre: [30, 90, 110, 270] } };
