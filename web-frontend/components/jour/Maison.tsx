/**
 * Le jour · the house of the story (docs/story/la-maison.md): cut open like a doll's house, drawn from
 * the very sets the story is played in. Whoever is on tonight stands in the light; the others are at
 * home once one has met them, and until then somebody moves in the dark. Nothing here has a price.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { Acteur } from './Acteur';
import { Bulle } from './Bulle';
import { DECORS } from './decors';
import { SOUVENIRS_AT } from './decors/chambres';
import { L, R } from './decors/kit';
import { mots, nameOf } from './mots';
import { OBJETS } from './objets';
import type { Lang, ObjId, Say, SetId, Who } from './types';

export type PieceId = 'gus' | 'marin' | 'lila' | 'marchand' | 'odile' | 'camille' | 'romy' | 'moi' | 'mistral';

type Piece = {
  id: PieceId;
  set: SetId;
  who: Who;
  /** where they stand in the set, and how far right the part of the set begins that is shown */
  x: number;
  from: number;
};
const G = { w: 360, wall: 9, h: 118, slab: 9, roof: 92, street: 62 };
/** From the roof down. One room takes the whole floor. */
const ETAGES: Piece[][] = [
  [{ id: 'lila', set: 'atelier', who: 'lila', x: 250, from: 60 }, { id: 'marin', set: 'cuisine', who: 'marin', x: 250, from: 110 }],
  [{ id: 'marchand', set: 'gerance', who: 'marchand', x: 330, from: 90 }, { id: 'gus', set: 'cabinet', who: 'gus', x: 330, from: 30 }],
  [{ id: 'odile', set: 'odile', who: 'odile', x: 0, from: 0 }],
  [{ id: 'camille', set: 'palier', who: 'camille', x: 320, from: 120 }, { id: 'romy', set: 'redaction', who: 'romy', x: 330, from: 90 }],
  [{ id: 'moi', set: 'chezmoi', who: 'toi', x: 520, from: 0 }],
  [{ id: 'mistral', set: 'mistral', who: 'margaux', x: 300, from: 0 }],
];
const TOTAL = G.roof + ETAGES.length * (G.h + G.slab) + G.street;

export type MaisonProps = {
  /** whose evening it is, and what they say */
  ici: PieceId;
  line: Say;
  /** whoever one has met in the story */
  vus: Who[];
  /** what stands on the learner's shelf */
  souvenirs: ObjId[];
  lang: Lang;
  avatar: AvatarConfig | null;
  /** the learner's own flat */
  onMoi: () => void;
  onLine: () => void;
};

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function Maison({ ici, line, vus, souvenirs, lang, avatar, onMoi, onLine }: MaisonProps) {
  const ref = useRef<HTMLDivElement>(null);
  // whoever is touched says hello
  const [salut, setSalut] = useState<{ id: PieceId; take: number } | null>(null);
  const [view, setView] = useState({ w: 390, h: 560 });
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const read = () => setView((v) => (v.w === el.clientWidth && v.h === el.clientHeight ? v : { w: el.clientWidth || 390, h: el.clientHeight || 560 }));
    read();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const k = view.w / G.w;
  const floor = ETAGES.findIndex((e) => e.some((p) => p.id === ici));
  const topOf = (n: number) => (G.roof + n * (G.h + G.slab)) * k;
  // whoever is on tonight is in the picture, with room for what they say
  const scroll = Math.max(0, Math.min(TOTAL * k - view.h, topOf(floor) + G.h * k - view.h * 0.86));
  useIsoLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = scroll;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [floor, view.w, view.h]);

  const boxOf = (row: Piece[], i: number) => {
    const w = (G.w - G.wall * (row.length + 1)) / row.length;
    return { w, x: G.wall + i * (w + G.wall) };
  };
  const at = ETAGES[floor].findIndex((p) => p.id === ici);
  const spot = ETAGES[floor][at];
  const box = boxOf(ETAGES[floor], at);
  const scale = scaleOf(box.w);
  const tall = 300 * scale;
  const head = { x: (box.x + (spot.x - spot.from) * scale) * k, y: topOf(floor) + (G.h - 6 - tall * 0.66) * k, r: tall * 0.17 * k };
  return (
    <div className="jr-maison" ref={ref} data-ici={ici}>
      <div className="jr-maison__in" style={{ height: TOTAL * k }}>
        <svg className="jr-maison__murs" viewBox={`0 0 ${G.w} ${TOTAL}`} aria-hidden="true"><Murs /></svg>
        {ETAGES.map((row, n) => row.map((p, i) => {
          const { w, x } = boxOf(row, i);
          const chezToi = p.id === 'moi';
          const lit = chezToi || p.id === ici || p.id === 'mistral' || p.id === 'odile' || vus.includes(p.who);
          const nom = nomDe(p, lang);
          return (
            <button
              key={p.id} type="button" className="jr-piece" data-piece={p.id} data-state={lit ? 'lit' : 'close'} data-ici={p.id === ici || undefined} disabled={!lit}
              onClick={() => { if (chezToi) onMoi(); else if (p.id === ici) onLine(); else setSalut({ id: p.id, take: (salut?.take ?? 0) + 1 }); }}
              style={{ left: x * k, top: topOf(n), width: w * k, height: G.h * k }} aria-label={lit ? nom : undefined} aria-hidden={!lit || undefined}
            >
              <Chambre piece={p} w={w} line={p.id === ici ? line : null} lit={lit} salut={salut?.id === p.id ? salut.take : 0} avatar={avatar} souvenirs={chezToi ? souvenirs : []} />
              {chezToi || p.id === 'mistral' || !lit ? null : <span className="jr-piece__nom"><b>{nom}</b></span>}
            </button>
          );
        }))}
        <Bulle line={line} lang={lang} at="head" from={scroll} head={head} view={{ w: view.w, h: TOTAL * k }} onHold={() => undefined} onResume={() => undefined} onAgain={onLine} />
      </div>
    </div>
  );
}

const nomDe = (p: Piece, lang: Lang): string => (p.id === 'moi' ? mots(lang).myFlat : p.id === 'mistral' ? 'Le Mistral' : nameOf(p.who));

const scaleOf = (w: number) => (w > 200 ? w / 720 : (G.h + 16) / 420);

/** One room: its set, cut to the box, and who lives there. */
function Chambre({ piece: p, w, line, lit, salut, avatar, souvenirs }: { piece: Piece; w: number; line: Say | null; lit: boolean; /** how often they have waved */ salut: number; avatar: AvatarConfig | null; souvenirs: ObjId[] }) {
  const { Back, Front } = DECORS[p.set];
  const s = scaleOf(w);
  const vw = w / s;
  const vh = G.h / s;
  const vy = 414 - vh;
  const who = line?.who ?? p.who;
  const h = 300;
  // Odile is not at home
  const someone = p.id !== 'odile' || line;
  const pct = (n: number, of: number) => `${(n / of) * 100}%`;
  return (
    <span className="jr-piece__in">
      <svg viewBox={`${p.from} ${vy} ${vw} ${vh}`} aria-hidden="true"><Back night /></svg>
      {someone ? (
        <span className="jr-piece__qui" data-ombre={!lit || undefined} style={{ left: pct(p.x - p.from - h * 0.238, vw), top: pct(404 - h - vy, vh), width: pct(h * 0.476, vw), height: pct(h, vh) }}>
          <Acteur who={who} face={line?.face ?? (salut ? 'joie' : 'neutre')} act={line ? line.act ?? null : salut ? 'salut' : null} take={salut} loop={Boolean(line?.act)} width={86} avatar={avatar} />
        </span>
      ) : null}
      {Front ? <svg viewBox={`${p.from} ${vy} ${vw} ${vh}`} aria-hidden="true"><Front night /></svg> : null}
      {souvenirs.slice(0, SOUVENIRS_AT.length).map((id, i) => {
        const { w: ow, h: oh, Art } = OBJETS[id];
        const [x, y] = SOUVENIRS_AT[i];
        const tall = 62;
        const wide = (ow / oh) * tall;
        return <svg key={id} className="jr-piece__souvenir" viewBox={`${p.from} ${vy} ${vw} ${vh}`} aria-hidden="true"><svg x={x - wide / 2} y={y - tall} width={wide} height={tall} viewBox={`0 0 ${ow} ${oh}`}><Art /></svg></svg>;
      })}
      {lit ? null : <i className="jr-piece__nuit" />}
    </span>
  );
}

/** What holds the rooms together: the zinc roof, the walls, the street and the canal in front of it. */
function Murs() {
  const wall = '#e6d3a8';
  const shade = '#cdb684';
  const y0 = G.roof;
  const y1 = TOTAL - G.street;
  return (
    <g>
      <R x={0} y={0} w={G.w} h={TOTAL} f="#1a2a5c" />
      {[[30, 14], [92, 30], [150, 10], [214, 22], [262, 8], [330, 34], [54, 46], [190, 44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 1.1 : 1.7} fill="#f3dc8a" />)}
      <circle cx={306} cy={22} r={13} fill="#f6e6ae" /><circle cx={300} cy={19} r={12} fill="#1a2a5c" />
      {/* chimneys, a cat, and the zinc */}
      {[62, 236].map((x) => <g key={x}><R x={x} y={34} w={48} h={34} f="#b0583a" /><R x={x - 3} y={31} w={54} h={6} f="#8c4128" />{[5, 19, 33].map((d) => <R key={d} x={x + d} y={21} w={9} h={12} r={2} f="#d98a5c" />)}</g>)}
      <path d={`M0,${y0} L16,58 H344 L360,${y0} Z`} fill="#8fa0bd" /><path d="M16,58 H344 L346,64 H14 Z" fill="#aab8d0" />
      {Array.from({ length: 11 }, (_, i) => <L key={i} d={`M${34 + i * 29.2},66 L${26 + i * 30.8},${y0 - 6}`} c="#7a8cab" w={1.6} />)}
      <g transform="translate(168 58)" fill="#14110d"><path d="M-13,0 q-2,-15 8,-17 q2,-12 9,-10 l1,-5 3,4 4,-1 0,5 q4,5 -1,9 q5,6 4,15 Z" /><path d="M-12,-2 q-11,1 -11,-9" fill="none" stroke="#14110d" strokeWidth={3.4} strokeLinecap="round" /></g>
      {/* walls and floors */}
      <R x={0} y={y0} w={G.w} h={y1 - y0} f={wall} />
      {Array.from({ length: ETAGES.length }, (_, n) => <g key={n}><R x={0} y={y0 + n * (G.h + G.slab) + G.h} w={G.w} h={G.slab} f={shade} /><R x={0} y={y0 + n * (G.h + G.slab) + G.h} w={G.w} h={2.4} f="#f3e6c6" /></g>)}
      {/* the pavement and the water */}
      <R x={0} y={y1} w={G.w} h={16} f="#8a8f9e" /><R x={0} y={y1 + 14} w={G.w} h={5} f="#5f6577" />
      <R x={0} y={y1 + 19} w={G.w} h={G.street} f="#14285f" />
      {[[30, 30, 60], [140, 38, 44], [230, 28, 74], [90, 48, 90], [260, 50, 50]].map(([x, y, w], i) => <R key={i} x={x} y={y1 + y} w={w} h={3} r={1.5} f="#f3c318" o={0.55 - i * 0.07} />)}
    </g>
  );
}
