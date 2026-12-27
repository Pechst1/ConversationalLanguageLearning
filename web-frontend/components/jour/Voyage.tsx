/**
 * Le jour · in front of a compartment of the cabinet: who keeps it, its twelve places, and the journey
 * that stands there: what it tells, what stays with you, what it costs. Unwrapped, it goes on here.
 */
import React, { useState } from 'react';

import { GoldGlyph } from '@/components/gold/GoldGlyph';
import type { AvatarConfig } from '@/lib/avatar';

import { Places } from './Armoire';
import { Francais } from './Bulle';
import { Croix } from './Jour';
import { mots } from './mots';
import type { Affiche } from './nouvelle';
import { PORTES, SOIRS } from './portes';
import type { Rayon } from './portes';
import { Scene } from './Scene';
import { HISTOIRES, jourDe } from './script';
import type { Lang, PorteId } from './types';

const Point = ({ d }: { d: string }) => <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></svg>;
const ICONS = { soirs: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3Zm0 13a3 3 0 0 1 3-3h11', jeu: 'M8 6 18 3l3 11-10 3ZM8 6 3 9l4 11 8-3', pour: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7Z' };

export type VoyageProps = {
  rayon: Rayon;
  open: PorteId[];
  soirs: Record<PorteId, number>;
  /** the journeys told above the learner's level */
  hauts: PorteId[];
  /** this is the journey that is on */
  now: boolean;
  /** today's chapter is played */
  waiting: boolean;
  price: number;
  or: number | null;
  /** Romy's story of today, in her own compartment */
  affiche: Affiche | null;
  lang: Lang;
  avatar: AvatarConfig | null;
  /** unwraps it; false where that did not work */
  onOpen: (porte: PorteId) => Promise<boolean>;
  onSuit: (porte: PorteId) => void;
  onAgain: (porte: PorteId) => void;
  onNews: () => void;
  onLeave: () => void;
};

export function Voyage({ rayon, open: all, soirs: played, hauts, now, waiting, price, or, affiche, lang, avatar, onOpen, onSuit, onAgain, onNews, onLeave }: VoyageProps) {
  const t = mots(lang);
  const [state, setState] = useState<'ready' | 'opening' | 'stuck'>('ready');
  const id = rayon.voyages[0] ?? null;
  const porte = id ? PORTES[id] : null;
  const open = id ? all.includes(id) : false;
  const soirs = id ? played[id] : 0;
  const haut = id !== null && hauts.includes(id);
  const short = Math.max(0, price - (or ?? 0));
  const cover = id ? HISTOIRES[id][Math.min(soirs, SOIRS - 1)].cover : jourDe(0).cover;
  const who = rayon.who ?? cover.line.who;
  const act = async () => {
    if (!id) return;
    setState('opening');
    setState((await onOpen(id)) ? 'ready' : 'stuck');
  };
  return (
    <div className="jr-carnet jr-seuil" role="dialog" aria-modal="true" aria-label={rayon.sujet[lang]}>
      <button type="button" className="jr-carnet__fond" aria-label={t.close} onClick={onLeave} />
      <div className="jr-carnet__in">
        <div className="jr-seuil__scene">
          <Scene shot={cover.shot} playing={{ [who]: { face: cover.line.who === who ? cover.line.face : 'joie', act: 'salut' } }} speaker={cover.line.who} frame="wide" avatar={avatar} />
          <button type="button" className="jr-rondel" aria-label={t.close} onClick={onLeave}><Croix /></button>
          <span className="jr-seuil__sujet">{rayon.sujet[lang]}</span>
        </div>
        <Places rayon={rayon} open={all} soirs={played} lang={lang} />
        {porte && id ? (
          <>
            <h2 lang="fr">{porte.title.fr}</h2>
            <p className="jr-seuil__sous">{porte.title[lang]}</p>
            {open ? (
              <ol className="jr-seuil__soirs" aria-label={t.chapters}>{HISTOIRES[id].map((d, i) => <li key={d.n} data-state={i < soirs ? 'done' : i === soirs ? 'now' : 'later'}><i>{i + 1}</i><span lang={i <= soirs ? 'fr' : undefined}>{i <= soirs ? d.title.fr : '…'}</span></li>)}</ol>
            ) : (
              <>
                <p className="jr-seuil__pitch">{porte.pitch[lang]}</p>
                <ul className="jr-seuil__quoi">
                  {haut ? null : <li><Point d={ICONS.soirs} />{t.chapters} · {porte.niveau}</li>}
                  <li><Point d={ICONS.jeu} /><span><em lang="fr">{porte.jeu.fr}</em> {porte.jeu[lang]}</span></li>
                  <li><Point d={ICONS.pour} />{porte.pour[lang]}</li>
                </ul>
              </>
            )}
            {!open ? (
              <>
                {/* read on the smallest phone, too, with the button under it: the row with the level and the bar make room */}
                {haut ? <p className="jr-seuil__haut">{t.tooHigh(porte.niveau)}</p> : null}
                {price && !(haut && !short) ? (
                  <p className="jr-seuil__or"><span className="jr-seuil__barre" aria-hidden="true"><i style={{ width: `${Math.min(100, ((or ?? 0) / price) * 100)}%` }} /></span><GoldGlyph size={17} /> <b>{Math.min(or ?? 0, 9999)}</b> / {price}</p>
                ) : null}
                {short ? <p className="jr-tr">{t.missing(short)}. {t.earn}</p> : <button type="button" className="jr-go" data-tone={haut ? 'calme' : undefined} disabled={state === 'opening'} onClick={() => void act()}>{state === 'opening' ? t.unpacking : haut ? t.openAnyway : t.openTrip}{price ? <small>{t.leavesOf(price)}</small> : null}</button>}
                {state === 'stuck' ? <p className="jr-tr" role="alert">{t.stuck}</p> : null}
              </>
            ) : soirs >= SOIRS ? (
              <button type="button" className="jr-go" data-tone="calme" onClick={() => onAgain(id)}>{t.againDoor}</button>
            ) : now ? (
              <button type="button" className="jr-go" data-tone="calme" onClick={onLeave}>{waiting ? t.tripTomorrow : t.tripOn}</button>
            ) : (
              <button type="button" className="jr-go" onClick={() => onSuit(id)}>{t.playTrip}</button>
            )}
          </>
        ) : affiche ? (
          <>
            <p className="jr-label">{t.newsToday}</p>
            <h2><Francais text={affiche.question?.fr ?? affiche.titre} lang={lang} /></h2>
            <button type="button" className="jr-go" onClick={onNews}>{t.news}<small>{t.minutes(4)}</small></button>
          </>
        ) : null}
      </div>
    </div>
  );
}
