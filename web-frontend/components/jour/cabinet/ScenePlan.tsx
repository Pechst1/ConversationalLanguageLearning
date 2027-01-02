/**
 * Le cabinet · Paris from above, and French moves it. Somebody is sent to a place that was described; a sentence moves
 * the powder, and the crowd goes where the powder is; two nights are turned back by hand, and then it all runs forward.
 */
import React, { useCallback, useMemo, useRef, useState } from 'react';

import { motionIsStill } from '@/lib/motion';

import { sound } from '../sounds';
import { attends, useIso, useTaille } from '../mouvement/commun';
import { ESSAIS, useDeroule } from './deroule';
import type { Conteur, PieceProps } from './deroule';
import { JETONS, Paris } from './paris';
import { LIEUX, TEXTES } from './textes';
import type { AvecPlan, Jeton, LieuId, Mvt, Plan } from './types';
import { BOITE, COTE, LIEU, VILLE, chemin, longueur } from './ville';

/** What the buttons at the top cover. */
const HAUT = 50;
type Pose = { lieu: LieuId; fantome?: boolean };
const PAS = 5.4;

export function ScenePlan({ piece, ...props }: PieceProps & { piece: Plan }) {
  const { lang } = props;
  const t = TEXTES[lang];
  const still = useMemo(motionIsStill, []);
  const [ref, taille] = useTaille<HTMLDivElement>();
  const debut = useMemo(() => Object.fromEntries((piece.depart.mvt ?? []).flatMap((m) => (m.vers ? [[m.jeton, { lieu: m.vers, fantome: m.fantome }]] : []))) as Partial<Record<Jeton, Pose>>, [piece]);
  const [poses, setPoses] = useState(debut);
  const ou = useRef(debut);
  const els = useRef<Partial<Record<Jeton, HTMLDivElement | null>>>({});
  const [jour, setJour] = useState(piece.depart.jour ?? 14);
  const [nuit, setNuit] = useState(Boolean(piece.depart.nuit));
  const [trace, setTrace] = useState<Array<{ points: Array<[number, number]>; fantome?: boolean }>>([]);
  const [parmi, setParmi] = useState<LieuId[] | null>(null);
  const [marque, setMarque] = useState<{ id: LieuId; etat: 'non' | 'montre' | 'oui' } | null>(null);
  // all of it, as a rule; while a long question takes the room it is seen from nearer, where somebody is
  const tout = Math.min(taille.w / VILLE.w, taille.h / VILLE.h);
  const zoom = parmi ? tout : Math.max(tout, (taille.w / VILLE.w) * 0.9);
  const la_ = Object.values(poses).map((p) => LIEU[p.lieu][1]);
  const milieu = la_.length ? la_.reduce((a, b) => a + b, 0) / la_.length : VILLE.h / 2;
  const ox = (taille.w - VILLE.w * zoom) / 2;
  const oy = VILLE.h * zoom <= taille.h ? (taille.h - VILLE.h * zoom) / 2 : Math.min(0, Math.max(taille.h - VILLE.h * zoom, (taille.h + HAUT) / 2 - milieu * zoom));
  const la = useRef(true);
  useIso(() => { la.current = true; return () => { la.current = false; }; }, []);

  const ecrire = (jeton: Jeton, p: Pose | null) => {
    const suite = { ...ou.current };
    if (p) suite[jeton] = p; else delete suite[jeton];
    ou.current = suite;
    setPoses(suite);
  };
  /** One after the other: first the powder, and then whoever wants it. */
  const bouger = useCallback(async (mvts: Mvt[]) => {
    for (const m of mvts) {
      if (!la.current) return;
      const de = ou.current[m.jeton]?.lieu;
      if (!m.vers) { ecrire(m.jeton, null); continue; }
      if (!de || m.pose || de === m.vers) { ecrire(m.jeton, { lieu: m.vers, fantome: m.fantome }); continue; }
      const par = chemin(de, m.vers);
      const [cx, cy] = COTE[m.jeton];
      setTrace((v) => [...v.slice(-2), { points: par, fantome: m.fantome }]);
      const el = els.current[m.jeton];
      const long = longueur(par);
      ecrire(m.jeton, { lieu: m.vers, fantome: m.fantome });
      if (!el || still || typeof el.animate !== 'function') { await attends(still ? 120 : 400); continue; }
      let fait = 0;
      const pas = par.map((p, i) => { if (i) fait += Math.hypot(p[0] - par[i - 1][0], p[1] - par[i - 1][1]); return { transform: `translate3d(${p[0] + cx}px,${p[1] + cy}px,0)`, offset: long ? fait / long : 1 }; });
      el.dataset.va = '';
      await el.animate(pas, { duration: Math.min(3200, Math.max(700, long * PAS)), easing: 'linear' }).finished.catch(() => undefined);
      delete el.dataset.va;
    }
  }, [still]);

  const avec = useCallback(async (a: AvecPlan) => {
    if (a.jour) setJour(a.jour);
    if (a.nuit !== undefined) setNuit(a.nuit);
    setMarque(a.montre ? { id: a.montre, etat: 'montre' } : null);
    if (a.mvt) { setTrace([]); await bouger(a.mvt); }
  }, [bouger]);

  const propre = async (x: Exclude<Plan['temps'][number], { t: 'dit' | 'silence' | 'choix' | 'ecris' }>, c: Conteur) => {
    setMarque(null);
    if (x.t === 'va') {
      await c.ecoute(x.line);
      for (let n = 0; ; n += 1) {
        setParmi(x.parmi);
        c.tache({ quoi: 'titre', ask: t.va });
        const id = await c.attendre() as LieuId;
        if (!c.ici()) return;
        setParmi(null); c.tache(null); c.montre(); setTrace([]);
        const ok = id === x.ok;
        if (!n) c.essai(ok); else if (ok) sound.right(0); else sound.wrong();
        const de = x.jeton ? ou.current[x.jeton]?.lieu : undefined;
        setMarque({ id, etat: ok ? 'oui' : 'non' });
        if (x.jeton) await bouger([{ jeton: x.jeton, vers: id }]);
        const re = ok ? x.re : x.rate[id];
        if (re) await c.parole.dit(re);
        if (!c.ici() || ok) return;
        if (x.jeton && de) await bouger([{ jeton: x.jeton, vers: de }]);
        setMarque(n + 1 >= ESSAIS ? { id: x.ok, etat: 'montre' } : null);
        void c.parole.dit(x.line);
      }
    }
    if (x.t === 'remonte') {
      await c.parole.dit(x.line);
      c.tache({ quoi: 'autre', node: <Temps ask={x.ask[lang]} de={14} vers={x.vers} aide={t.remonte} onJour={(j) => { setJour(j as 12 | 13 | 14); setNuit(j < 14); }} onFin={() => fini.current("")} /> });
      await c.attendre();
      setTrace([]);
      c.tache(null);
      sound.found();
      return;
    }
    if (x.line) void c.parole.dit(x.line);
    const faits = new Set<string>();
    for (let n = 0; ; n += 1) {
      const rangs = x.tours ? x.rangs.map((r, i) => (i === x.rangs.length - 1 ? r.filter((m) => !faits.has(m.id)) : r)) : x.rangs;
      const ids = await c.cases({ ask: x.ask, debut: x.debut, liens: x.liens, fin: x.fin, rangs, modele: !x.tours && n >= ESSAIS ? x.ok : null });
      if (!c.ici()) return;
      const fr = [x.debut, ...x.rangs.map((r, i) => [x.liens?.[i], r.find((m) => m.id === ids[i])?.fr].filter(Boolean).join(' '))].filter(Boolean).join(' ').replace(/ ,/g, ',') + (x.fin ?? '.');
      const dernier = ids[ids.length - 1];
      const ok = !x.ok || ids.join('|') === x.ok.join('|');
      await c.parole.dit({ who: 'toi', fr, de: '', en: '' });
      if (!c.ici()) return;
      if (x.ok) { if (!n) c.essai(ok, ok ? fr : undefined); else if (ok) sound.right(0); else sound.wrong(); }
      setTrace([]);
      await bouger(x.mvt?.[ids.join('|')] ?? x.mvt?.[dernier] ?? []);
      for (const l of x.re[ids.join('|')] ?? x.re[dernier] ?? []) await c.parole.dit(l);
      if (!c.ici()) return;
      faits.add(dernier);
      if (x.ok ? ok : faits.size >= (x.tours ?? 1)) return;
    }
  };
  const fini = useRef<(v: string) => void>(() => undefined);
  const { panneau, occupe, passer, donner } = useDeroule(piece.temps, props, { avec, propre });
  fini.current = donner;

  const noms = LIEUX;
  return (
    <div className="mv" data-scene="plan" onClick={() => { if (!occupe) passer(); }}>
      <div className="cb-scene cb-ville" ref={ref} data-nuit={nuit || undefined} role="group" aria-label={t.carte}>
        <svg className="cb-ville__fond" viewBox={`${-ox / zoom} ${-oy / zoom} ${taille.w / zoom} ${taille.h / zoom}`} aria-hidden="true">
          <Paris lieux={piece.lieux} noms={noms} />
          {trace.map((r, i) => <polyline key={i} points={r.points.map((p) => p.join(',')).join(' ')} fill="none" stroke={r.fantome ? '#6b6560' : '#1d3a8a'} strokeWidth={4.5} strokeLinecap="round" strokeDasharray="0.1 11" opacity={0.7} />)}
        </svg>
        <i className="cb-nuit" aria-hidden="true" />
        <div className="cb-ville__gens" style={{ transform: `translate(${ox}px,${oy}px) scale(${zoom})`, width: VILLE.w, height: VILLE.h }}>
          {parmi || marque ? (parmi ?? (marque ? [marque.id] : [])).map((id) => {
            const [x, y, w, h] = BOITE[id];
            return <button key={id} type="button" className="mv-lieu cb-lieu" data-etat={marque?.id === id ? marque.etat : undefined} disabled={!parmi} aria-label={t.lieu[id]} style={{ left: x, top: y, width: w, height: h }} onClick={(e) => { e.stopPropagation(); donner(id); }} />;
          }) : null}
          {(Object.keys(JETONS) as Jeton[]).map((j) => {
            const p = poses[j];
            if (!p) return null;
            const [x, y] = LIEU[p.lieu];
            return <div key={j} className="cb-jeton" data-jeton={j} data-fantome={p.fantome || undefined} ref={(el) => { els.current[j] = el; }} style={{ transform: `translate3d(${x + COTE[j][0]}px,${y + COTE[j][1]}px,0)` }}><svg viewBox="-60 -64 120 84" aria-hidden="true">{nuit && (j === 'soldats' || j === 'poudre') ? <circle cx={0} cy={-18} r={44} fill="#f3c318" opacity={0.2} /> : null}{JETONS[j]}</svg></div>;
          })}
        </div>
        <p className="cb-date" aria-live="polite"><b>{nuit ? `${jour}/${Number(jour) + 1}` : jour}</b> {nuit ? `${t.juillet}, ${t.nuit}` : t.juillet}</p>
      </div>
      {panneau}
    </div>
  );
}

/** The knob that turns back two nights. */
function Temps({ ask, de, vers, aide, onJour, onFin }: { ask: string; de: number; vers: number; aide: string; onJour: (jour: number) => void; onFin: () => void }) {
  const [v, setV] = useState(de);
  const fait = useRef(false);
  const va = (n: number) => {
    if (fait.current) return;
    setV(n);
    if (n !== v) { sound.pas(); onJour(n); }
    if (n === vers) { fait.current = true; setTimeout(onFin, 520); }
  };
  return (
    <div className="jr-tache cb-temps">
      <div className="jr-consigne"><h2>{ask}</h2></div>
      <input type="range" min={12} max={14} step={1} value={v} aria-label={aide} onChange={(e) => va(Number(e.target.value))} />
      <p aria-hidden="true"><span>12</span><span>13</span><span>14</span></p>
      <p className="jr-tr">{aide}</p>
    </div>
  );
}
