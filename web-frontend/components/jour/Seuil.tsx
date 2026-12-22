/**
 * Le jour · in front of a door of the house: who lives there, what is told behind it, what stays with
 * you afterwards, and what it costs. Open, it is where the story goes on.
 */
import React, { useState } from 'react';

import { GoldGlyph } from '@/components/gold/GoldGlyph';
import type { AvatarConfig } from '@/lib/avatar';

import { Croix } from './Jour';
import { PIECES_MAISON } from './Maison';
import type { PieceId } from './Maison';
import { mots, nameOf } from './mots';
import { PORTES, SOIRS } from './portes';
import { Scene } from './Scene';
import { HISTOIRES } from './script';
import type { Lang, PorteId } from './types';

const Point = ({ d }: { d: string }) => <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></svg>;
const ICONS = { soirs: 'M20 14.5A8.5 8.5 0 1 1 9.5 4 7 7 0 0 0 20 14.5Z', jeu: 'M8 6 18 3l3 11-10 3ZM8 6 3 9l4 11 8-3', pour: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7Z' };

export type SeuilProps = {
  piece: PieceId;
  open: boolean;
  soirs: number;
  /** this is the story that is on */
  now: boolean;
  /** today is played */
  waiting: boolean;
  price: number;
  or: number | null;
  lang: Lang;
  avatar: AvatarConfig | null;
  /** opens it; false where that did not work */
  onOpen: (porte: PorteId) => Promise<boolean>;
  onSuit: (porte: PorteId) => void;
  onAgain: (porte: PorteId) => void;
  onLeave: () => void;
};

export function Seuil({ piece, open, soirs, now, waiting, price, or, lang, avatar, onOpen, onSuit, onAgain, onLeave }: SeuilProps) {
  const t = mots(lang);
  const [state, setState] = useState<'ready' | 'opening' | 'stuck'>('ready');
  const room = PIECES_MAISON.find((p) => p.id === piece);
  if (!room) return null;
  const id = piece in PORTES ? (piece as PorteId) : null;
  const porte = id ? PORTES[id] : null;
  const who = nameOf(room.who);
  const short = Math.max(0, price - (or ?? 0));
  const cover = id ? HISTOIRES[id][Math.min(soirs, SOIRS - 1)].cover : null;
  const shot = cover?.shot ?? { set: room.set, night: true, cast: [{ who: room.who, x: 360 }] };
  const act = async () => {
    if (!id) return;
    setState('opening');
    setState((await onOpen(id)) ? 'ready' : 'stuck');
  };
  return (
    <div className="jr-carnet jr-seuil" role="dialog" aria-modal="true" aria-label={porte ? porte.title[lang] : who}>
      <button type="button" className="jr-carnet__fond" aria-label={t.close} onClick={onLeave} />
      <div className="jr-carnet__in">
        <div className="jr-seuil__scene" data-close={!open || undefined}>
          <Scene shot={shot} playing={{ [room.who]: { face: cover?.line.who === room.who ? cover.line.face : 'joie', act: open ? 'salut' : null } }} speaker={cover?.line.who ?? room.who} frame="wide" avatar={avatar} />
          <button type="button" className="jr-rondel" aria-label={t.close} onClick={onLeave}><Croix /></button>
          <span className="jr-seuil__sujet">{porte ? porte.sujet[lang] : room.bientot?.[lang]}</span>
        </div>
        {porte && id ? (
          <>
            <h2 lang="fr">{porte.title.fr}</h2>
            <p className="jr-seuil__sous">{porte.title[lang]}</p>
            {open ? (
              <ol className="jr-seuil__soirs" aria-label={t.fiveEvenings}>{HISTOIRES[id].map((d, i) => <li key={d.n} data-state={i < soirs ? 'done' : i === soirs ? 'now' : 'later'}><i>{i + 1}</i><span lang={i <= soirs ? 'fr' : undefined}>{i <= soirs ? d.title.fr : '…'}</span></li>)}</ol>
            ) : (
              <>
                <p className="jr-seuil__pitch">{porte.pitch[lang]}</p>
                <ul className="jr-seuil__quoi">
                  <li><Point d={ICONS.soirs} />{t.fiveEvenings} · {porte.niveau}</li>
                  <li><Point d={ICONS.jeu} /><span><em lang="fr">{porte.jeu.fr}</em> {porte.jeu[lang]}</span></li>
                  <li><Point d={ICONS.pour} />{porte.pour[lang]}</li>
                </ul>
              </>
            )}
            {!open ? (
              <>
                {price ? (
                  <p className="jr-seuil__or"><span className="jr-seuil__barre" aria-hidden="true"><i style={{ width: `${Math.min(100, ((or ?? 0) / price) * 100)}%` }} /></span><GoldGlyph size={17} /> <b>{Math.min(or ?? 0, 9999)}</b> / {price}</p>
                ) : null}
                {short ? <p className="jr-tr">{t.missing(short)}. {t.earn}</p> : <button type="button" className="jr-go" disabled={state === 'opening'} onClick={() => void act()}>{state === 'opening' ? t.opening : t.openDoor}{price ? <small>{t.leavesOf(price)}</small> : null}</button>}
                {state === 'stuck' ? <p className="jr-tr" role="alert">{t.stuck}</p> : null}
              </>
            ) : soirs >= SOIRS ? (
              <button type="button" className="jr-go" data-tone="calme" onClick={() => onAgain(id)}>{t.againDoor}</button>
            ) : now ? (
              <button type="button" className="jr-go" data-tone="calme" onClick={onLeave}>{waiting ? t.tomorrowThis : t.now}</button>
            ) : (
              <button type="button" className="jr-go" onClick={() => onSuit(id)}>{t.playThis}</button>
            )}
          </>
        ) : (
          <>
            <h2>{t.nobody}</h2>
            <p className="jr-seuil__pitch">{t.movesIn(who)} {t.hisSubject}: {room.bientot?.[lang]}.</p>
          </>
        )}
      </div>
    </div>
  );
}
