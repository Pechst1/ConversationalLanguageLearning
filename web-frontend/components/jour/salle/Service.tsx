/**
 * Le jour · «Service compris»: French as it is really heard, once and quickly, with the answer in the small words. The
 * Mistral is full, somebody calls out what they want, and it is never shown in writing. The learner puts it on a tray
 * and carries the tray to the right table; whoever runs loses it on the way. It can be said again as often as one likes.
 * After a mistake the clock stands still, the sentence is heard slowly, and now it can be read.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { ExpressionId } from '@/components/cast/vivant/kit';
import { Acteur } from '../Acteur';
import { nameOf } from '../mots';
import type { Who } from '../types';
import { dire, hush, prepare, prete, readingTime } from '../voice';
import { bruit } from './bruits';
import { Cadre, Explication, calme, useJeu } from './Cadre';
import type { JeuProps } from './Cadre';
import { Appels, QUAND_MEME, entendu, juste, memo, nommer } from './commandes';
import type { Commande } from './commandes';
import { Allure } from './partie';
import type { Reglage } from './partie';
import { Provision } from './provisions';
import { textes } from './textes';

const REGLAGE: Reglage = { depart: 80, plein: 95, rendu: 18 };
const POINTS = { bien: 40, vite: 40 };
/** So many things fit on the tray. */
const PLACES = 3;
/** Faster than this, in pixels a second, and it slides off: sooner with more on it. */
const TROP_VITE = { un: 2300, chaque: 260 };

type Parle = null | 'dit' | 'ecrit';
type Issue = { ok: boolean; plateau: string[]; table: number };

/** The room behind the tables: the wall, the window and the lamps of the Mistral. */
const Murs = () => (
  <svg className="jx-murs" viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <rect width={390} height={420} fill="#efe0be" /><rect y={286} width={390} height={134} fill="#3b7365" /><rect y={280} width={390} height={9} fill="#2c6a5d" />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={8 + i * 48} y={302} width={36} height={104} rx={4} fill="#457c6d" />)}
    <rect x={20} y={112} width={138} height={148} rx={9} fill="#2c6a5d" /><rect x={29} y={121} width={120} height={130} rx={5} fill="#c9d7e6" />
    <path d="M29 208l16-9 14 9v-20l18-12 18 12v14l20-10 18 12v-8l16-8v63H29Z" fill="#9aa8c2" /><path d="M29 226h120v25H29Z" fill="#e2cfa6" /><path d="M85 121h8v130h-8ZM29 176h120v6H29Z" fill="#2c6a5d" />
    <rect x={226} y={128} width={146} height={112} rx={7} fill="#a06d3f" /><rect x={233} y={135} width={132} height={44} rx={3} fill="#7d5029" /><rect x={233} y={187} width={132} height={45} rx={3} fill="#7d5029" />
    {[['#2c6a5d', 0], ['#d8321a', 1], ['#f3c318', 2], ['#1d3a8a', 3], ['#5d6e35', 4], ['#eba894', 5], ['#9c2411', 6]].map(([f, i]) => <path key={i} d={`M${242 + Number(i) * 17} 179v-22l3-4v-9h5v9l3 4v22Z`} fill={f as string} />)}
    {[['#f3c318', 0], ['#7f9bd0', 1], ['#d8321a', 2], ['#8fb3a4', 3], ['#1d3a8a', 4], ['#c49a0a', 5], ['#2c6a5d', 6]].map(([f, i]) => <path key={i} d={`M${242 + Number(i) * 17} 232v-20l3-4v-10h5v10l3 4v20Z`} fill={f as string} />)}
    {[92, 300].map((x) => <g key={x}><path d={`M${x} 0v62`} stroke="#14110d" strokeWidth={3} /><path d={`M${x - 30} 88q4-28 30-28t30 28Z`} fill="#d8321a" /><path d={`M${x - 14} 88a14 9 0 0 0 28 0Z`} fill="#fbeeb0" /></g>)}
  </svg>
);
const Nappe = ({ grand }: { grand?: boolean }) => (
  <svg className="jx-nappe" viewBox="0 0 120 74" aria-hidden="true">
    <path d="M52 34h16l4 40H48Z" fill="#14110d" />
    {grand ? <><path d="M2 16h116v18q-6 7-12 0-6 8-13 0-6 8-13 0-6 8-13 0-6 8-14 0-6 8-13 0-6 8-13 0-6 8-13 0-6 7-12 0Z" fill="#f8f3e8" /><path d="M2 16h116v8H2Z" fill="#d8321a" /><rect y={9} width={120} height={9} rx={4.5} fill="#fffaf0" /></> : <><path d="M16 16h88v18q-6 7-12 0-6 8-13 0-6 8-13 0-6 8-12 0-6 8-13 0-6 8-13 0-6 7-12 0Z" fill="#f8f3e8" /><path d="M16 16h88v8H16Z" fill="#d8321a" /><rect x={12} y={9} width={96} height={9} rx={4.5} fill="#fffaf0" /></>}
  </svg>
);
const Ondes = () => <span className="jx-ondes" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <i key={i} />)}</span>;
const Oreille = () => <svg width={26} height={26} viewBox="0 0 26 26" aria-hidden="true"><path d="M4 9.5v7h4.5L14 21V5L8.5 9.5Z" fill="currentColor" /><path d="M17.5 9q3 4 0 8M20.5 6q6 7 0 14" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" /></svg>;

export function Service(props: JeuProps) {
  const { matiere, lang, avatar, niveau, muet } = props;
  const t = textes(lang);
  const appels = useMemo(() => new Appels(niveau, matiere), [niveau, matiere]);
  const allure = useMemo(() => new Allure(0.2), []);
  const [c, setC] = useState<Commande>(() => appels.prochaine());
  const [n, setN] = useState(0);
  const [plateau, setPlateau] = useState<string[]>([]);
  const [parle, setParle] = useState<Parle>(null);
  const [issue, setIssue] = useState<Issue | null>(null);
  const [montre, setMontre] = useState(false);
  // a tall phone has room for bigger people
  const [taille] = useState(() => (typeof window !== 'undefined' && window.innerHeight > 760 ? 1.16 : 1));
  const [vise, setVise] = useState<number | null>(null);
  const [tombe, setTombe] = useState<string[] | null>(null);
  const [plein, setPlein] = useState(0);
  const suivante = useRef<Commande | null>(null);
  /** seconds since the order was heard out */
  const depuis = useRef(0);
  const tour = useRef(0);
  /** the order whose voice has been there, the one that has been served, and whether the tray is on its way by itself */
  const entendue = useRef(-1);
  const servie = useRef(-1);
  const route = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audible = useRef(true);
  const tic = useCallback((dt: number) => { depuis.current += dt; }, []);
  const j = useJeu('service', REGLAGE, props, tic);
  const { court, phase, tenir, lacher } = j;

  const dite = useRef(-1);
  /** Somebody calls out. Until it can be heard the clock waits; without any sound it is there to be read, for a moment. */
  const appeler = useCallback(async (cmd: Commande, premier: boolean, rate = 1) => {
    tour.current += 1;
    const me = tour.current;
    if (premier) {
      let here = false;
      // only if it takes a while: a clock that stops for a blink looks broken
      const slow = setTimeout(() => { if (!here && me === tour.current) tenir('voix'); }, 160);
      audible.current = await prete(cmd.fr, cmd.who);
      here = true;
      clearTimeout(slow);
      if (me !== tour.current) return;
      lacher('voix');
      if (entendue.current !== dite.current) { entendue.current = dite.current; depuis.current = 0; }
    }
    if (audible.current) {
      setParle('dit');
      const heard = await dire(cmd.fr, { good: true, who: cmd.who, rate });
      if (me !== tour.current) return;
      if (heard) { setParle(null); return; }
      audible.current = false;
    }
    setParle('ecrit');
    setTimeout(() => { if (me === tour.current) setParle(null); }, readingTime(cmd.fr) * 0.9);
  }, [tenir, lacher]);

  useEffect(() => {
    if (!court || dite.current === n) return;
    dite.current = n;
    void appeler(c, true, 1 + 0.12 * allure.v);
  }, [court, n, c, appeler, allure]);
  // after a pause it is said once more, unless it has been served already
  useEffect(() => {
    if (phase !== 'pause') return;
    tour.current += 1;
    hush(); setParle(null); lacher('voix');
    if (servie.current !== n) dite.current = -1;
  }, [phase, n, lacher]);
  useEffect(() => () => { tour.current += 1; if (route.current) clearTimeout(route.current); hush(); }, []);

  const { assez } = j;
  const avancer = useCallback(() => {
    if (assez(true)) return;
    setIssue(null); setMontre(false); setPlateau([]); setVise(null);
    setC(suivante.current ?? appels.prochaine());
    suivante.current = null;
    setN((x) => x + 1);
  }, [appels, assez]);

  const libre = court && !issue && !tombe;
  const servir = useCallback((table: number) => {
    if (!libre || !plateau.length || servie.current === n) return;
    servie.current = n;
    const ok = juste(c, plateau, table);
    const { coquille, regle } = memo(c, plateau, table, lang);
    const chose = { id: c.id, memo: coquille };
    tour.current += 1;
    hush();
    setParle(null);
    allure.note(ok);
    setIssue({ ok, plateau, table });
    setVise(null);
    if (ok) {
      const vite = Math.max(0, Math.min(1, 1 - (depuis.current - 2 - c.fr.length * 0.07) / 9));
      j.juste(chose);
      j.eclat(`+${j.partie.marque(POINTS.bien + POINTS.vite * vite)}`, 'points');
      bruit.juste(Math.max(0, j.partie.serie - 1));
      appels.juste();
    } else {
      j.faux(chose, { faux: coquille.faux, fr: c.fr, tr: coquille.tr, regle });
      appels.encore(c);
      bruit.faux();
    }
    const next = appels.prochaine();
    suivante.current = next;
    prepare(next.fr);
  }, [libre, plateau, c, n, lang, allure, appels, j]);
  const servirRef = useRef(servir);
  servirRef.current = servir;
  // right: they eat, and the next one calls; wrong: they take it as it is, and then it is explained
  useEffect(() => {
    if (!issue || montre) return undefined;
    if (!court) return undefined;
    const id = setTimeout(() => { if (issue.ok) avancer(); else { setMontre(true); tenir('carte'); } }, issue.ok ? 780 : 1500);
    return () => clearTimeout(id);
  }, [issue, montre, court, avancer, tenir]);
  useEffect(() => { if (montre && audible.current) { const id = setTimeout(() => { void dire(c.fr, { good: true, who: c.who, rate: 0.8 }); }, 420); return () => clearTimeout(id); } return undefined; }, [montre, c]);

  const mettre = (carte: string) => {
    if (!libre || route.current) return;
    if (plateau.includes(carte)) { setPlateau(plateau.filter((x) => x !== carte)); bruit.voie(); return; }
    if (plateau.length >= PLACES) { setPlein((k) => k + 1); bruit.coin(); return; }
    setPlateau([...plateau, carte]);
    bruit.miette(plateau.length);
  };

  // ---- the tray in the hand
  const porte = useRef<HTMLDivElement>(null);
  const salle = useRef<HTMLDivElement>(null);
  const comptoir = useRef<HTMLDivElement>(null);
  const main = useRef<{ id: number; x: number; y: number; at: number; px: number; py: number; v: number; vx: number; moved: boolean } | null>(null);
  const penche = useRef(0);
  const poser = (dx: number, dy: number, a: number, glisse: boolean) => {
    const el = porte.current;
    if (!el) return;
    el.style.transition = glisse ? 'transform 0.3s cubic-bezier(0.3, 1.2, 0.5, 1)' : 'none';
    el.style.transform = dx || dy || a ? `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${a.toFixed(1)}deg)` : '';
    el.style.setProperty('--glisse', `${(a * 0.9).toFixed(1)}px`);
  };
  const sous = (x: number, y: number): number | null => {
    const all = Array.from(salle.current?.querySelectorAll('[data-table]') ?? []);
    const at = all.findIndex((el) => { const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top - 20 && y <= r.bottom + 14; });
    return at < 0 ? null : at;
  };
  const lache = (glisse = true) => { main.current = null; penche.current = 0; setVise(null); poser(0, 0, 0, glisse); };
  useEffect(() => { if (!libre && main.current) lache(false); });
  const renverser = () => {
    setTombe(plateau); setPlateau([]); lache(false); bruit.heurt();
    setTimeout(() => setTombe(null), 620);
  };
  /** Without dragging: a tap on the table, and the tray goes there by itself. */
  const envoyer = (i: number) => {
    if (!libre || route.current) return;
    if (!plateau.length) { setPlein((k) => k + 1); bruit.coin(); return; }
    const [a, b] = [porte.current?.getBoundingClientRect(), salle.current?.querySelector(`[data-table="${i}"]`)?.getBoundingClientRect()];
    if (!a || !b || calme()) { servir(i); return; }
    poser(b.left + b.width / 2 - a.left - a.width / 2, b.bottom - a.bottom - 20, 0, true);
    setVise(i);
    route.current = setTimeout(() => { route.current = null; setVise(null); poser(0, 0, 0, false); servirRef.current(i); }, 270);
  };

  // whoever plays with the keys is on the counter again when the next order comes
  const touches = useRef(false);
  useEffect(() => {
    if (!libre || !touches.current) return;
    const here = document.activeElement as HTMLButtonElement | null;
    if (!here || here === document.body || here.disabled) comptoir.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  }, [libre, n]);
  const dits = (w: Who[]) => w.map(nameOf).join(` ${t.etE} `);
  const face = (w: Who, i: number): ExpressionId => (issue ? (i === issue.table ? (issue.ok ? 'joie' : 'surprise') : 'neutre') : w === c.who ? (parle === 'dit' ? 'neutre' : 'malice') : 'neutre');
  const chez = issue && !issue.ok ? issue.table : null;
  const mot = chez === null ? null : (() => { const at = c.tables[chez]; const w = chez === c.table && at.includes(c.who) ? c.who : at[0]; return QUAND_MEME[w]?.[chez === c.table ? 'autre' : 'ailleurs'] ?? null; })();
  const frere = issue && !issue.ok ? entendu(c, issue.plateau, issue.table) : null;
  return (
    <Cadre j={j} avatar={avatar} muet={muet} onSon={props.onSon}>
      <div className="jx-service" onKeyDownCapture={() => { touches.current = true; }} onPointerDownCapture={() => { touches.current = false; }}>
        <div className="jx-mistral" ref={salle}>
          <Murs />
          <div className="jx-tables">
            {c.tables.map((table, i) => (
              <button type="button" className="jx-table" key={i} data-table={i} data-vise={vise === i || undefined} data-issue={issue?.table === i ? (issue.ok ? 'ok' : 'no') : undefined} aria-label={t.table(dits(table))} disabled={!court} onClick={() => envoyer(i)}>
                <span className="jx-gens" data-deux={table.length > 1 || undefined}>{table.map((w) => <span key={w} className="jx-client" data-parle={(parle && w === c.who) || undefined}><Acteur who={w} face={face(w, i)} act={issue?.ok && issue.table === i ? 'bravo' : null} take={n} width={Math.round((table.length > 1 ? 72 : 88) * taille)} crop="bust" avatar={avatar} /></span>)}</span>
                <Nappe grand={table.length > 1} />
                {issue?.table === i ? <span className="jx-servi">{issue.plateau.map((p) => <Provision key={p} carte={p} size={38} />)}</span> : null}
              </button>
            ))}
          </div>
          {parle && !issue ? (
            <div className="jx-bulle" key={`${n}-${parle}`} data-a={c.tables.findIndex((x) => x.includes(c.who))} data-ecrit={parle === 'ecrit' || undefined}>
              {parle === 'dit' ? <Ondes /> : <p lang="fr">{c.fr}</p>}
            </div>
          ) : null}
          {mot && chez !== null ? <div className="jx-bulle" data-a={chez} data-ecrit><p lang="fr">{mot.fr}</p></div> : null}
        </div>
        <div className="jx-zinc">
          <div className="jx-passe">
            <button type="button" className="jx-encore" aria-label={t.encoreUneFois} disabled={!libre || parle !== null} onClick={() => void appeler(c, false)}><Oreille /></button>
            <div
              className="jx-porte" ref={porte} role="group" aria-label={`${t.plateau}: ${plateau.map((p) => nommer(p, lang)).join(', ') || t.rienDessus}`} data-plein={plateau.length || undefined} data-non={plein ? plein % 2 + 1 : undefined}
              onPointerDown={(e) => { if (!libre || !plateau.length || route.current) return; e.currentTarget.setPointerCapture(e.pointerId); main.current = { id: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, at: performance.now(), v: 0, vx: 0, moved: false }; }}
              onPointerMove={(e) => {
                const m = main.current;
                if (!m || m.id !== e.pointerId) return;
                const now = performance.now();
                const dt = Math.max(4, now - m.at) / 1000;
                const [dx, dy] = [e.clientX - m.px, e.clientY - m.py];
                m.v += (Math.hypot(dx, dy) / dt - m.v) * Math.min(1, dt * 14);
                m.vx += (dx / dt - m.vx) * Math.min(1, dt * 14);
                Object.assign(m, { at: now, px: e.clientX, py: e.clientY, moved: m.moved || Math.hypot(e.clientX - m.x, e.clientY - m.y) > 8 });
                if (m.v > TROP_VITE.un - TROP_VITE.chaque * plateau.length && m.moved) { renverser(); return; }
                penche.current = Math.max(-24, Math.min(24, m.vx / 50));
                poser(e.clientX - m.x, e.clientY - m.y, penche.current, false);
                setVise(sous(e.clientX, e.clientY));
              }}
              onPointerUp={(e) => {
                const m = main.current;
                if (!m || m.id !== e.pointerId) return;
                const at = m.moved ? sous(e.clientX, e.clientY) : null;
                lache(at === null);
                if (at !== null) servir(at);
              }}
              onPointerCancel={() => lache()}
            >
              <span className="jx-dessus">{(issue ? [] : plateau).map((p) => <Provision key={p} carte={p} size={52} />)}</span>
              <svg viewBox="0 0 220 30" aria-hidden="true"><ellipse cx={110} cy={17} rx={108} ry={12} fill="#8f99a3" /><ellipse cx={110} cy={13} rx={108} ry={12} fill="#dfe5e9" /><ellipse cx={110} cy={13} rx={92} ry={8.5} fill="#c5ced5" /></svg>
              {tombe ? <span className="jx-dessus jx-tombe-la" aria-hidden="true">{tombe.map((p) => <Provision key={p} carte={p} size={52} />)}</span> : null}
            </div>
          </div>
          <div className="jx-cartes" key={n} ref={comptoir} role="group" aria-label={t.comptoir} data-n={c.cartes.length}>
            {c.cartes.map((p) => <button type="button" key={p} aria-label={nommer(p, lang)} aria-pressed={plateau.includes(p)} disabled={!libre} onClick={() => mettre(p)}><Provision carte={p} size={60} /></button>)}
          </div>
        </div>
      </div>
      {montre && issue && phase === 'arret' ? (
        <Explication lang={lang} titre={t.pasCa} faux={frere?.fr ?? null} fr={c.fr} juste={c.v.cle} tr={lang === 'de' ? c.v.de : c.v.en} regle={memo(c, issue.plateau, issue.table, lang).regle} onSuite={() => { hush(); avancer(); lacher('carte'); }}>
          <div className="jx-recu">
            {([[t.voulu, c.v.p, c.table], [t.apporte, issue.plateau, issue.table]] as const).map(([nom, quoi, ou]) => (
              <p key={nom}><small>{nom}</small><span>{quoi.map((p) => <Provision key={p} carte={p} size={36} />)}</span><i aria-hidden="true">→</i><span>{c.tables[ou].map((w) => <span key={w} className="jr-tete" data-who={w}><Acteur who={w} face="neutre" width={34} crop="head" avatar={avatar} /></span>)}</span></p>
            ))}
            {audible.current ? <button type="button" className="jx-encore" aria-label={t.lentement} onClick={() => void dire(c.fr, { good: true, who: c.who, rate: 0.8 })}><Oreille /></button> : null}
          </div>
        </Explication>
      ) : null}
      <span className="jx-lu" role="status">{mot && chez !== null ? mot.fr : parle === 'ecrit' ? c.fr : ''}</span>
    </Cadre>
  );
}
