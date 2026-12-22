/**
 * Le jour · the things you hold: drawn flat like the season's objects, with real words on them,
 * because reading them is the point. `spots` are the parts a learner can touch.
 */
import React from 'react';
import type { ReactElement } from 'react';

import { CastRig } from '@/components/cast/CastRig';

import { Acteur } from './Acteur';
import { C, L, R } from './decors/kit';
import type { Spot } from './decors/kit';
import type { ObjId } from './types';

const SERIF = 'AtelierSerif, "EB Garamond", Garamond, serif';
const SANS = 'AtelierSans, "Instrument Sans", sans-serif';
const HAND = 'JourHand, "La Belle Aurore", cursive';
const MONO = 'ui-monospace, Menlo, "Courier New", monospace';

type Obj = { w: number; h: number; tilt?: number; Art: () => ReactElement; spots?: Record<string, Spot> };

const Text = ({ x, y, s, f = C.ink, font = SANS, a = 'middle', b, i, children }: { x: number; y: number; s: number; f?: string; font?: string; a?: 'start' | 'middle' | 'end'; b?: number; i?: boolean; children: React.ReactNode }) => (
  <text x={x} y={y} fontSize={s} fill={f} fontFamily={font} textAnchor={a} fontWeight={b} fontStyle={i ? 'italic' : undefined}>{children}</text>
);

const affiche: Obj = {
  w: 260, h: 300, tilt: -2,
  Art: () => (
    <>
      <R x={0} y={0} w={260} h={300} r={6} f="#ffffff" />
      <R x={0} y={0} w={260} h={54} r={6} f={C.red} />
      <R x={0} y={40} w={260} h={14} f={C.red} />
      <Text x={130} y={36} s={24} f="#fff" b={700}>AVIS</Text>
      <Text x={130} y={92} s={19} b={700}>VENTE DE L’IMMEUBLE</Text>
      <L d="M40,108 L220,108" c={C.stone} w={2} />
      <Text x={130} y={148} s={28} font={SERIF} i b={600}>mercredi</Text>
      <Text x={130} y={176} s={20} font={SERIF} i>23 décembre</Text>
      <Text x={130} y={216} s={30} b={700} f={C.red}>10 h</Text>
      <Text x={130} y={252} s={13} f={C.slate}>chez Maître Vasseur, notaire</Text>
      <Text x={130} y={276} s={13} f={C.slate}>M. Marchand, propriétaire</Text>
    </>
  ),
  spots: { jour: [40, 118, 180, 68], heure: [80, 188, 100, 38], vente: [14, 70, 232, 34], nom: [30, 260, 200, 28] },
};

const carnet: Obj = {
  w: 300, h: 230, tilt: 2,
  Art: () => (
    <>
      <R x={0} y={0} w={300} h={230} r={12} f={C.ink} />
      <R x={10} y={10} w={138} h={210} r={4} f="#fbf6ea" />
      {[46, 72, 98, 124, 150, 176, 202].map((y) => <L key={y} d={`M22,${y} L138,${y}`} c="#dbe2ec" w={1.6} />)}
      <Text x={24} y={42} s={24} font={HAND} a="start" f={C.blue}>12 mars.</Text>
      <Text x={24} y={68} s={21} font={HAND} a="start" f={C.blue}>Gus a cassé</Text>
      <Text x={24} y={94} s={21} font={HAND} a="start" f={C.blue}>deux verres.</Text>
      <Text x={24} y={120} s={21} font={HAND} a="start" f={C.blue}>Margaux n’a</Text>
      <Text x={24} y={146} s={21} font={HAND} a="start" f={C.blue}>rien dit.</Text>
      <Text x={24} y={184} s={21} font={HAND} a="start" f={C.blue}>13 mars. M.</Text>
      <Text x={24} y={210} s={21} font={HAND} a="start" f={C.blue}>m’a demandé…</Text>
      {/* what is left of the next page, and the clean one under it */}
      <R x={152} y={10} w={138} h={210} r={4} f="#fffdf6" />
      <path d="M152,10 L164,10 L162,34 L167,58 L161,82 L166,110 L162,138 L168,162 L161,190 L165,220 L152,220 Z" fill="#efe5cb" />
      <path d="M164,10 L162,34 L167,58 L161,82 L166,110 L162,138 L168,162 L161,190 L165,220" fill="none" stroke={C.brass} strokeWidth={1.6} />
      <R x={147} y={4} w={6} h={222} f={C.redDark} />
    </>
  ),
  spots: { coupure: [146, 6, 34, 218], date: [18, 164, 124, 50], gauche: [14, 22, 126, 132], blanc: [184, 10, 106, 210] },
};

const caisse: Obj = {
  w: 210, h: 300, tilt: 3,
  Art: () => (
    <>
      <path d={`M0,0 L210,0 L210,288 ${Array.from({ length: 14 }, (_, i) => `L${202.5 - i * 15},${i % 2 ? 288 : 300}`).join(' ')} L0,288 Z`} fill="#ffffff" />
      <Text x={105} y={38} s={24} font={SERIF} i b={600}>Le Mistral</Text>
      <Text x={105} y={58} s={11} font={MONO} f={C.slate}>quai de Valmy, Paris 10e</Text>
      <L d="M20,74 L190,74" c={C.stone} w={1.6} />
      <Text x={22} y={106} s={15} font={MONO} a="start">Date</Text>
      <Text x={188} y={106} s={15} font={MONO} a="end" b={700}>06/12</Text>
      <Text x={22} y={136} s={15} font={MONO} a="start">Heure</Text>
      <Text x={188} y={136} s={15} font={MONO} a="end" b={700}>06:12</Text>
      <L d="M20,154 L190,154" c={C.stone} w={1.6} />
      <Text x={22} y={184} s={15} font={MONO} a="start">1 café crème</Text>
      <Text x={188} y={184} s={15} font={MONO} a="end">3,20</Text>
      <L d="M20,202 L190,202" c={C.stone} w={1.6} />
      <Text x={22} y={232} s={17} font={MONO} a="start" b={700}>TOTAL</Text>
      <Text x={188} y={232} s={17} font={MONO} a="end" b={700}>3,20 €</Text>
      <Text x={105} y={264} s={12} font={MONO} f={C.slate}>Merci et à bientôt !</Text>
    </>
  ),
  spots: { nom: [36, 14, 138, 50], date: [14, 84, 182, 30], heure: [14, 116, 182, 30], cafe: [14, 162, 182, 32], total: [14, 210, 182, 32] },
};

const ticket: Obj = {
  w: 290, h: 150, tilt: -4,
  Art: () => (
    <>
      <path d="M8,0 H282 Q290,0 290,8 V56 A18,18 0 0 0 290,94 V142 Q290,150 282,150 H8 Q0,150 0,142 V94 A18,18 0 0 0 0,56 V8 Q0,0 8,0 Z" fill="#cfe3da" />
      <R x={24} y={22} w={82} h={58} r={12} f={C.blue} />
      <Text x={65} y={65} s={42} f="#fff" b={700}>46</Text>
      <Text x={124} y={44} s={15} a="start" b={700}>AUTOBUS</Text>
      <Text x={124} y={68} s={15} a="start" f={C.slate}>Gare de l’Est → Lac</Text>
      <L d="M24,96 L266,96" c="#a9c9bb" w={2} />
      <Text x={24} y={126} s={15} a="start" b={600}>dimanche 12 mars</Text>
      <Text x={272} y={133} s={29} a="end" font={HAND} f={C.blue}>avec M.</Text>
    </>
  ),
  spots: { bus: [20, 16, 92, 70], trajet: [118, 26, 160, 54], jour: [18, 104, 146, 34], main: [172, 100, 100, 44] },
};

const cle: Obj = {
  w: 250, h: 190, tilt: 0,
  Art: () => (
    <>
      <g transform="translate(86 62) rotate(24)">
        <circle r={36} fill="none" stroke={C.brass} strokeWidth={15} />
        <R x={34} y={-7} w={106} h={14} r={6} f={C.brass} />
        <R x={108} y={5} w={11} h={22} r={3} f={C.brass} />
        <R x={126} y={5} w={11} h={16} r={3} f={C.brass} />
        <path d="M-24,-20 A30,30 0 0 1 4,-31" stroke="#fff3c4" strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      <L d="M62,92 Q40,112 46,128" c={C.red} w={3} />
      <g transform="rotate(-5 90 152)">
        <path d="M30,126 L156,126 Q162,126 162,132 L162,174 Q162,180 156,180 L30,180 L14,153 Z" fill={C.cream} />
        <circle cx={32} cy={153} r={5} fill={C.stone} />
        <Text x={98} y={150} s={27} font={HAND} f={C.blue}>Odile</Text>
        <Text x={98} y={173} s={20} font={HAND} f={C.blue}>4e étage</Text>
      </g>
    </>
  ),
  spots: { nom: [50, 122, 96, 34], etage: [50, 156, 96, 30], cle: [40, 14, 190, 100] },
};

const Photo = ({ children, caption, w = 230, h = 270 }: { children: React.ReactNode; caption: string; w?: number; h?: number }) => (
  <>
    <R x={0} y={0} w={w} h={h} r={4} f="#ffffff" />
    <svg x={14} y={14} width={w - 28} height={h - 76} viewBox={`0 0 ${w - 28} ${h - 76}`}>
      {children}
    </svg>
    <Text x={w / 2} y={h - 24} s={20} font={HAND} f={C.blue}>{caption}</Text>
  </>
);

const polaroid: Obj = {
  w: 230, h: 270, tilt: -5,
  Art: () => (
    <Photo caption="Dimanche. M. rit. Enfin.">
      <R x={0} y={0} w={202} h={194} f="#bcd4dc" />
      <path d="M0,120 Q60,100 110,116 T202,108 L202,194 L0,194 Z" fill="#8fb08f" />
      <foreignObject x={24} y={18} width={160} height={190}><Acteur who="marchand" face="joie" width={156} crop="bust" /></foreignObject>
    </Photo>
  ),
  spots: { photo: [14, 14, 202, 194], texte: [14, 214, 202, 46] },
};

const enveloppe: Obj = {
  w: 290, h: 190, tilt: -2,
  Art: () => (
    <>
      <R x={0} y={0} w={290} h={190} r={7} f="#f3e3bd" />
      <path d="M3,4 L145,104 L287,4" fill="none" stroke="#d9c390" strokeWidth={3} />
      <path d="M0,186 L108,86 M290,186 L182,86" stroke="#e4d1a3" strokeWidth={2.4} />
      <Text x={145} y={150} s={27} font={HAND} f={C.blue}>Pour toi. Quand tu</Text>
      <Text x={145} y={176} s={27} font={HAND} f={C.blue}>parleras français.</Text>
      <circle cx={145} cy={98} r={23} fill={C.red} />
      <circle cx={145} cy={98} r={17} fill="#c02c17" />
      <Text x={145} y={106} s={23} f="#f7c7ba" font={SERIF} i b={600}>O</Text>
    </>
  ),
  spots: { cachet: [116, 70, 58, 58], texte: [24, 126, 242, 58] },
};

const lettre: Obj = {
  w: 230, h: 270, tilt: 3,
  Art: () => (
    <Photo caption="Pour toi. O.">
      <R x={0} y={0} w={202} h={194} f="#f0d9a8" />
      <R x={0} y={0} w={202} h={60} f={C.red} o={0.75} />
      <R x={128} y={26} w={60} h={78} r={4} f="#cfe0e8" />
      <foreignObject x={14} y={8} width={172} height={210}><CastRig id="odile" mood="ravie" size={168} crop="bust" /></foreignObject>
    </Photo>
  ),
};

const page: Obj = {
  w: 220, h: 290, tilt: -3,
  Art: () => (
    <>
      <path d="M12,0 L220,0 L220,290 L8,290 L13,262 L7,236 L12,204 L6,176 L12,148 L7,118 L12,92 L6,62 L11,30 Z" fill="#fffdf6" />
      {Array.from({ length: 9 }, (_, i) => <L key={i} d={`M26,${52 + i * 26} L206,${52 + i * 26}`} c="#dbe2ec" w={1.6} />)}
      <Text x={28} y={47} s={22} font={HAND} a="start" f={C.blue}>…de venir ______ chez lui.</Text>
      <Text x={28} y={99} s={22} font={HAND} a="start" f={C.blue}>15 mars. Hier soir,</Text>
      <Text x={28} y={125} s={22} font={HAND} a="start" f={C.blue}>il y a eu le ______.</Text>
      <Text x={28} y={177} s={22} font={HAND} a="start" f={C.blue}>Alors je vais ______.</Text>
      <Text x={28} y={229} s={22} font={HAND} a="start" f={C.blue}>Mais c’était</Text>
      <path d="M124,222 q12,-14 22,2 t22,-4 t24,4 M126,230 q18,-16 34,0 t30,-6" fill="none" stroke={C.blue} strokeWidth={4} strokeLinecap="round" />
    </>
  ),
};

export const OBJETS: Record<ObjId, Obj> = { affiche, carnet, caisse, ticket, cle, polaroid, enveloppe, lettre, page };

export type ObjetProps = {
  id: ObjId;
  /** as large as the place it is in allows */
  big?: boolean;
  width?: number;
  onSpot?: ((id: string) => void) | null;
  spotName?: (id: string) => string;
  found?: string | null;
  missed?: string | null;
  /** the spot that lights up after two misses */
  hint?: string | null;
};

export function Objet({ id, big, width, onSpot, spotName, found, missed, hint }: ObjetProps) {
  const o = OBJETS[id];
  const { Art } = o;
  const style = { '--tilt': `${o.tilt ?? 0}deg`, '--ratio': o.w / o.h, aspectRatio: `${o.w} / ${o.h}`, width: big ? undefined : width ?? o.w } as React.CSSProperties;
  return (
    <div className="jr-objet" style={style} data-obj={id} data-big={big || undefined}>
      <svg viewBox={`0 0 ${o.w} ${o.h}`} width="100%" height="100%" aria-hidden="true"><Art /></svg>
      {onSpot && o.spots
        ? Object.entries(o.spots).map(([spot, [x, y, sw, sh]]) => (
            <button
              key={spot} type="button" className="jr-spot" data-spot={spot} data-hint={hint === spot || undefined} aria-label={spotName?.(spot) ?? spot}
              data-state={found === spot ? 'found' : missed === spot ? 'missed' : undefined}
              style={{ left: `${(x / o.w) * 100}%`, top: `${(y / o.h) * 100}%`, width: `${(sw / o.w) * 100}%`, height: `${(sh / o.h) * 100}%` }}
              onClick={() => onSpot(spot)}
            />
          ))
        : null}
    </div>
  );
}
