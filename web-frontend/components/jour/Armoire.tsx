/**
 * Le jour · the cabinet of the themes (docs/story/themen.md): eight compartments, one for each person and
 * their subject, twelve places in each. A journey that is written stands there as a parcel, with its
 * price; unwrapped it shows how far one is, and played to the end what it left behind. An empty
 * place is an empty place.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { GoldGlyph } from '@/components/gold/GoldGlyph';
import type { AvatarConfig } from '@/lib/avatar';

import { Acteur } from './Acteur';
import { DECORS } from './decors';
import { C, L, Plant, R } from './decors/kit';
import { mots, nameOf } from './mots';
import { OBJETS } from './objets';
import { SOUVENIR } from './pieces';
import { PLACES, PORTES, RAYONS, SOIRS } from './portes';
import type { Rayon } from './portes';
import type { Lang, PorteId, Say } from './types';

/** What one sees of a journey: still wrapped, on its way, or what it left. */
export type Paquet = 'ferme' | 'ouvert' | 'fini';
export const paquetDe = (porte: PorteId, open: PorteId[], soirs: Record<PorteId, number>): Paquet => (!open.includes(porte) ? 'ferme' : soirs[porte] >= SOIRS ? 'fini' : 'ouvert');

const FICELLE: Record<PorteId, string> = { marin: C.red, gus: C.blue };

/** One place, 40 × 40: the parcel, the open box, the keepsake, or nothing. */
export function Place({ porte, etat }: { porte?: PorteId; etat?: Paquet }) {
  if (!porte || !etat) return null;
  if (etat === 'fini') {
    const { w, h, Art } = OBJETS[SOUVENIR[porte]];
    const k = Math.min(34 / w, 35 / h);
    return <svg viewBox="0 0 40 40" aria-hidden="true"><svg x={20 - (w * k) / 2} y={39 - h * k} width={w * k} height={h * k} viewBox={`0 0 ${w} ${h}`}><Art /></svg></svg>;
  }
  const fil = FICELLE[porte];
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      {etat === 'ferme' ? (
        <>
          <R x={4} y={13} w={32} h={26} r={2.4} f="#d9b27a" /><R x={4} y={13} w={32} h={6} r={2.4} f="#e8c896" />
          <R x={17.6} y={13} w={4.8} h={26} f={fil} /><R x={4} y={24} w={32} h={4.4} f={fil} />
          <path d="M20,13 C12,12 8,4 13,3 C17,2.4 19,8 20,13 C21,8 23,2.4 27,3 C32,4 28,12 20,13 Z" fill={fil} />
        </>
      ) : (
        <>
          <path d="M20,5 l2.6,5.6 6,.7 -4.4,4.2 1.1,6 -5.3,-2.9 -5.3,2.9 1.1,-6 -4.4,-4.2 6,-.7 Z" fill={C.yellow} />
          <path d="M5,21 L1,14 L13,16 L20,21 Z M35,21 L39,14 L27,16 L20,21 Z" fill="#e8c896" />
          <R x={5} y={21} w={30} h={18} r={2} f="#d9b27a" /><R x={17.6} y={21} w={4.8} h={18} f={fil} />
        </>
      )}
    </svg>
  );
}

/** All twelve places of a compartment. */
export function Places({ rayon, open, soirs, lang }: { rayon: Rayon; open: PorteId[]; soirs: Record<PorteId, number>; lang: Lang }) {
  const t = mots(lang);
  return (
    <span className="jr-places" role="img" aria-label={t.places(rayon.voyages.length, PLACES)}>
      {Array.from({ length: PLACES }, (_, i) => {
        const p = rayon.voyages[i];
        return <i key={i} data-plein={p ? paquetDe(p, open, soirs) : undefined}>{p ? <Place porte={p} etat={paquetDe(p, open, soirs)} /> : null}</i>;
      })}
    </span>
  );
}

/** In units of the drawing, which is as wide as the screen. */
const G = { w: 360, wall: 10, top: 78, h: 124, shelf: 10, foot: 30 };
const COLS = 2;
const ROWS = RAYONS.length / COLS;
const WIDE = (G.w - G.wall * (COLS + 1)) / COLS;
const TOTAL = G.top + ROWS * (G.h + G.shelf) + G.foot;
/** Where somebody stands in their compartment, beside the places. */
const QUI = { x: 31, h: 132, y: 8 };

export type ArmoireProps = {
  /** the journey that is on, and how whoever keeps it looks just now */
  ici: PorteId | null;
  line: Say | null;
  open: PorteId[];
  soirs: Record<PorteId, number>;
  /** the journeys told above the learner's level */
  hauts: PorteId[];
  price: number;
  or: number | null;
  /** unwrapped a moment ago */
  neuve?: PorteId | null;
  /** there is a paper of today, in the compartment of the news */
  journal: boolean;
  lang: Lang;
  avatar: AvatarConfig | null;
  onRayon: (r: Rayon) => void;
};

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function Armoire({ ici, line, open, soirs, hauts, price, or, neuve, journal, lang, avatar, onRayon }: ArmoireProps) {
  const t = mots(lang);
  const ref = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ w: 390, h: 480 });
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const read = () => setView((v) => (v.w === el.clientWidth && v.h === el.clientHeight ? v : { w: el.clientWidth || 390, h: el.clientHeight || 480 }));
    read();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const k = view.w / G.w;
  const at = ici ? RAYONS.findIndex((r) => r.voyages.includes(ici)) : -1;
  const row = Math.max(0, Math.floor(at / COLS));
  const topOf = (n: number) => (G.top + n * (G.h + G.shelf)) * k;
  const leftOf = (i: number) => (G.wall + (i % COLS) * (WIDE + G.wall)) * k;
  // the compartment one is at is in the picture, with room for what is said there
  const scroll = row ? Math.max(0, Math.min(TOTAL * k - view.h, topOf(row) + G.h * k - view.h * 0.86)) : 0;
  useIsoLayoutEffect(() => { if (ref.current) ref.current.scrollTop = scroll; }, [scroll]);
  return (
    <div className="jr-armoire" ref={ref} data-ici={ici ?? undefined}>
      <div className="jr-armoire__in" style={{ height: Math.max(TOTAL * k, view.h) }}>
        <svg className="jr-armoire__bois" style={{ height: TOTAL * k }} viewBox={`0 0 ${G.w} ${TOTAL}`} aria-hidden="true"><Bois /></svg>
        {RAYONS.map((r, i) => {
          const voyage = r.voyages[0];
          const nom = r.who ? nameOf(r.who) : null;
          const etat = voyage ? paquetDe(voyage, open, soirs) : null;
          const haut = voyage && etat === 'ferme' && hauts.includes(voyage) ? t.fromLevel(PORTES[voyage].niveau) : null;
          const box: React.CSSProperties = { left: leftOf(i), top: topOf(Math.floor(i / COLS)), width: WIDE * k, height: G.h * k };
          const inside = (
            <>
              <Fond rayon={r} avatar={avatar} line={at === i ? line : null} />
              <Places rayon={r} open={open} soirs={soirs} lang={lang} />
              {r.id === 'romy' && journal ? <Gazette /> : null}
              <span className="jr-rayon__nom"><b>{r.sujet[lang]}</b></span>
              {haut ? <span className="jr-rayon__prix">{haut}</span>
                : etat === 'ferme' && price ? <span className="jr-rayon__prix" data-assez={(or ?? 0) >= price || undefined}><GoldGlyph size={14} /> {price}</span>
                : etat === 'ouvert' ? <span className="jr-rayon__prix">{soirs[voyage]}/{SOIRS}</span> : null}
            </>
          );
          // only where something stands is there anything to touch
          return voyage || (r.id === 'romy' && journal) ? (
            <button key={r.id} type="button" className="jr-rayon" data-rayon={r.id} data-ici={at === i || undefined} data-neuve={(voyage && neuve === voyage) || undefined} style={box} onClick={() => onRayon(r)}
              aria-label={[r.sujet[lang], nom, haut, etat === 'ferme' ? `${t.packed}${price ? `, ${t.leavesOf(price)}` : ''}` : etat === 'ouvert' ? t.unpacked : etat === 'fini' ? t.tripTold : t.newsToday].filter(Boolean).join(', ')}>{inside}</button>
          ) : <div key={r.id} className="jr-rayon" data-rayon={r.id} style={box}>{inside}</div>;
        })}
      </div>
    </div>
  );
}

/** A piece of where they live, and whoever keeps the compartment. */
function Fond({ rayon: { set, from, who }, avatar, line }: { rayon: Rayon; avatar: AvatarConfig | null; line: Say | null }) {
  const { Back } = DECORS[set];
  return (
    <span className="jr-rayon__fond">
      <svg viewBox={`${from} ${404 - G.h * 2.35} ${WIDE * 2.35} ${G.h * 2.35}`} aria-hidden="true"><Back /></svg>
      {who ? <span className="jr-rayon__qui" style={{ left: `${((QUI.x - (QUI.h * 200) / 420 / 2) / WIDE) * 100}%`, top: `${(QUI.y / G.h) * 100}%`, width: `${((QUI.h * 200) / 420 / WIDE) * 100}%`, height: `${(QUI.h / G.h) * 100}%` }}>
        <Acteur who={who} face={line?.who === who ? line.face ?? 'neutre' : 'neutre'} act={line?.who === who ? line.act ?? null : null} loop={Boolean(line?.act)} width={70} avatar={avatar} />
      </span> : null}
    </span>
  );
}

/** Today's paper, folded, on the shelf of the news. */
const Gazette = () => (
  <svg className="jr-rayon__journal" viewBox="0 0 64 46" aria-hidden="true">
    <g transform="rotate(-5 32 23)">
      <R x={4} y={5} w={56} h={36} r={2} f="#fffdf6" /><R x={4} y={5} w={56} h={9} r={2} f={C.ink} />
      <R x={9} y={18} w={20} h={18} f={C.steel} /><L d="M34,20 H55 M34,25 H55 M34,30 H55 M34,35 H48" c={C.grey} w={2} />
    </g>
  </svg>
);

/** The wood: cornice, posts, shelves and feet, and what stands on top. */
function Bois() {
  const wood = '#a8703f';
  const dark = '#7c4e2a';
  const light = '#c68f5a';
  const y1 = TOTAL - G.foot;
  return (
    <g>
      <R x={0} y={0} w={G.w} h={TOTAL} f="#dfe6dc" />
      {Array.from({ length: 12 }, (_, i) => <R key={i} x={i * 32} y={0} w={14} h={TOTAL} f="#d5decf" />)}
      <R x={0} y={y1 + 12} w={G.w} h={G.foot} f="#c9a878" />
      <Plant x={186} y={54} s={0.62} pot={C.blue} />
      <R x={0} y={G.top - 24} w={G.w} h={13} r={3} f={light} /><R x={0} y={G.top - 13} w={G.w} h={13} f={wood} /><R x={0} y={G.top - 13} w={G.w} h={3} f={dark} o={0.5} />
      <R x={0} y={G.top} w={G.w} h={y1 - G.top} f={wood} />
      {[0, WIDE + G.wall, G.w - G.wall].map((x) => <R key={x} x={x + 3} y={G.top} w={2} h={y1 - G.top} f={light} o={0.7} />)}
      {Array.from({ length: ROWS }, (_, n) => <g key={n}><R x={0} y={G.top + n * (G.h + G.shelf) + G.h} w={G.w} h={G.shelf} f={wood} /><R x={0} y={G.top + n * (G.h + G.shelf) + G.h} w={G.w} h={2.6} f={light} /></g>)}
      {[16, G.w - 44].map((x) => <path key={x} d={`M${x},${y1} h28 l-5,18 h-18 Z`} fill={dark} />)}
    </g>
  );
}
