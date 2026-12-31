/**
 * Le jour · «Lila sur les toits»: the forms of the verb, until they come by themselves. Lila skates over the zinc, a
 * street sign says the one thing that changes, and the learner turns the sentence into it on three drums before the
 * roof ends. Whoever is sure jumps early and far; whoever is not lands on an awning, sees which drum stood wrong,
 * and meets the verb again a few roofs later.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Acteur } from '../Acteur';
import type { ExpressionId, GestureId } from '@/components/cast/vivant/kit';
import { bruit } from './bruits';
import { Cadre, Explication, calme, useJeu } from './Cadre';
import type { JeuProps } from './Cadre';
import { ETAPE, hasard, lumiere } from './eau';
import { FICHES, FORMES, Parcours, VIDE, aussi, debut, dite, erreurs, memo, phrase, rouleaux, verbe } from './formes';
import type { FormeId, Saut, Trois } from './formes';
import { Allure } from './partie';
import type { Reglage } from './partie';
import { Rouleau } from './Rouleau';
import { textes } from './textes';
import { STORE, peindre } from './zinc';
import type { Pigeon, Rang } from './zinc';

const REGLAGE: Reglage = { depart: 75, plein: 90, rendu: 17 };
/** What a jump counts, and what being early adds. */
const POINTS = { saut: 40, tot: 40 };
/** Pixels a second in a scene 390 wide, and where in it she stands. */
const VITESSE = { min: 84, max: 132 };
const ICI = 0.3;
const SAUT = 0.72;
const CHUTE = 0.95;
/** So far from the edge she stands still, where nobody hurries her. */
const BORD = 14;

/** Seconds until the edge, for somebody who is learning: to read the sign, and to turn what has to be turned. */
const delai = (x: Saut, premier: boolean): number => {
  const avant = rouleaux(x.de);
  const tourne = x.juste.filter((p, i) => p !== avant[i]).length;
  return 8.5 + tourne * 2.6 + (premier ? 2.5 : 0) + x.fr.length * 0.03;
};

type Etape = 'roule' | 'elan' | 'saute' | 'tombe' | 'terre' | 'rebond';
type Monde = {
  saut: Saut | null; etape: Etape; t: number; pos: number; v: number; bord: number; depart: number; rangs: Rang[]; n: number;
  /** her feet, up from the roof line, and how she leans */ y: number; lean: number; de: number; vers: number; pigeons: Pigeon[]; time: number; store: number;
};

/** The card of a form nobody has met here yet: how it is made, on a verb that is not the one being asked. */
function Nouvelle({ f, sauf, lang, onSuite }: { f: FormeId; sauf: string; lang: JeuProps['lang']; onSuite: () => void }) {
  const t = textes(lang);
  const v = verbe(sauf === 'prendre' ? 'mettre' : 'prendre') as NonNullable<ReturnType<typeof verbe>>;
  const qui = f === 'imper' ? (['tu', 'nous', 'vous'] as const) : (['je', 'nous', 'ils'] as const);
  return (
    <div className="jx-pourquoi jx-neuf" role="alertdialog" aria-label={t.neuf}>
      <p className="jr-label">{t.neuf}</p>
      <h2 lang="fr">{FICHES[f].nom.fr}</h2>
      <ul lang="fr">{qui.map((s) => { const e = { v, f, s, n: null }; const p = rouleaux(e); const d = debut(e, p[0]); return <li key={s}>{d}{d.endsWith('’') ? '' : ' '}{p[0] === VIDE ? '' : p[0]}{p[0] === VIDE || p[0].endsWith('’') ? '' : ' '}<mark>{p.slice(1).filter((x) => x !== VIDE).join(' ')}</mark> {v.avec}</li>; })}</ul>
      <p className="jx-pourquoi__regle">{FICHES[f].dit[lang === 'de' ? 'de' : 'en']}</p>
      <button type="button" className="jr-go" autoFocus onClick={onSuite}>{t.compris}</button>
    </div>
  );
}

const explique = (x: Saut, dit: Trois, lang: JeuProps['lang']) => { const { coquille, regle } = memo(x, dit, lang); return { tr: coquille.tr, regle }; };

export function Toits(props: JeuProps) {
  const { matiere, lang, avatar, niveau, vues, soir } = props;
  const t = textes(lang);
  const parcours = useMemo(() => new Parcours(niveau, matiere), [niveau, matiere]);
  const allure = useMemo(() => new Allure(0.12), []);
  const [x, setX] = useState<Saut | null>(null);
  const [at, setAt] = useState<[number, number, number]>([0, 0, 0]);
  const [verdict, setVerdict] = useState<{ ok: boolean; faux: number[]; dit: Trois; bord: boolean; /** good French, but not the form that was asked for */ aussi?: boolean } | null>(null);
  const [presque, setPresque] = useState(0);
  const [neuve, setNeuve] = useState<FormeId | null>(null);
  const [lila, setLila] = useState<{ face: ExpressionId; act: GestureId | null; take: number }>({ face: 'joie', act: null, take: 0 });
  const [n, setN] = useState(0);
  const w = useRef<Monde>({ saut: null, etape: 'roule', t: 0, pos: 0, v: 90, bord: 0, depart: 0, rangs: [{ n: 0, de: -400, a: 5000, dy: 0 }], n: 0, y: 0, lean: 0, de: 0, vers: 0, pigeons: [], time: 0, store: 0 });
  const roule = useRef(at);
  roule.current = at;
  const vu = useRef(new Set<string>([...vues, ...FORMES.filter((f) => ({ A1: 0, A2: 1, B1: 2 })[FICHES[f].niveau] < ({ A1: 0, A2: 1, B1: 2 })[niveau]), 'pres']));
  const toile = useRef<HTMLCanvasElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const jauge = useRef<HTMLElement>(null);
  const jeuRef = useRef<ReturnType<typeof useJeu> | null>(null);
  const [actif, setActif] = useState(1);

  /** The next sign, and as much roof as it takes to turn the drums. */
  const suivante = useCallback(() => {
    const m = w.current;
    if (jeuRef.current?.assez(m.saut !== null)) return;
    const premier = parcours.nouveau() !== null;
    const next = parcours.prochain();
    const v = VITESSE.min + (VITESSE.max - VITESSE.min) * allure.v;
    m.saut = next; m.etape = 'roule'; m.t = 0; m.v = v; m.depart = m.pos; m.n += 1;
    const last = m.rangs[m.rangs.length - 1];
    m.bord = m.pos + v * delai(next, premier) * (1.5 - 0.62 * allure.v);
    last.a = m.bord;
    const gap = 150 + hasard(m.n, 61) * 40;
    m.rangs = [...m.rangs.slice(-2), { n: last.n + 1, de: m.bord + gap, a: m.bord + 9000, dy: Math.round((hasard(m.n, 62) - 0.5) * 34) }];
    m.pigeons = [...m.pigeons.filter((p) => p.at > m.pos - 200), ...[0, 1, 2].map((i) => ({ at: m.pos + (m.bord - m.pos) * (0.45 + hasard(m.n, 63) * 0.3) + i * 19, parti: 0, n: i }))];
    const now = rouleaux(next.de);
    setAt(next.options.map((o, i) => Math.max(0, o.indexOf(now[i]))) as [number, number, number]);
    setX(next); setVerdict(null); setN(m.n); setPresque(0);
    // the drum that has to turn first is the one the keys turn
    setActif(1);
    if (!vu.current.has(next.a.f)) {
      vu.current.add(next.a.f);
      setNeuve(next.a.f);
      jeuRef.current?.tenir('fiche');
    }
  }, [parcours, allure]);

  /** Whether she gets across; at the edge there is no more turning. */
  const passe = useRef(false);
  const juger = useCallback((bord: boolean) => {
    const m = w.current;
    const j = jeuRef.current;
    if (!m.saut || !j || m.etape !== 'roule') return;
    const dit = m.saut.options.map((o, i) => o[roule.current[i]]) as Trois;
    const faux = erreurs(m.saut, dit);
    const ok = faux.length === 0;
    const autre = !ok && aussi(m.saut, dit);
    // she does not jump yet: the drums can still be turned
    if (autre && !bord) { bruit.voie(); setPresque((k) => k + 1); return; }
    const { coquille, regle } = memo(m.saut, dit, lang);
    const chose = { id: m.saut.id, memo: coquille };
    if (!autre) allure.note(ok);
    passe.current = ok;
    setVerdict({ ok, faux, dit, bord, aussi: autre });
    if (ok) {
      const tot = Math.max(0, (m.bord - m.pos) / Math.max(1, m.bord - m.depart));
      j.juste(chose);
      j.eclat(`+${j.partie.marque(POINTS.saut + POINTS.tot * tot)}`, 'points');
      bruit.juste(Math.max(0, j.partie.serie - 1));
      parcours.juste();
      m.etape = 'elan';
      // from wherever she is, she is at the edge in half a second
      m.v = Math.max(m.v * 2.2, (m.bord - m.pos) / 0.55);
      setLila((l) => ({ face: 'joie', act: j.partie.serie % 5 === 0 ? 'bravo' : null, take: l.take + 1 }));
    } else {
      if (autre) j.aide(chose);
      else j.faux(chose, { faux: phrase(m.saut.a, dit), fr: m.saut.fr, tr: coquille.tr, regle });
      parcours.encore(m.saut);
      bruit.faux();
      m.etape = 'elan';
      m.v = Math.max(m.v * 1.6, (m.bord - m.pos) / 0.55);
      setLila((l) => ({ face: 'surprise', act: null, take: l.take + 1 }));
    }
    m.t = 0;
  }, [allure, lang, parcours]);

  const tic = useCallback((dt: number) => {
    const m = w.current;
    const j = jeuRef.current;
    if (!m.saut || !j) { suivante(); return; }
    m.t += dt;
    const here = m.rangs[m.rangs.length - 2];
    const next = m.rangs[m.rangs.length - 1];
    if (m.etape === 'roule' || m.etape === 'elan') {
      m.pos += m.v * dt;
      // in the evening she waits at the edge until she is told to jump
      if (soir && m.etape === 'roule') m.pos = Math.min(m.pos, m.bord - BORD);
      for (const p of m.pigeons) if (!p.parti && p.at - m.pos < 46) { p.parti = m.time; }
      if (m.pos >= m.bord) {
        m.pos = m.bord;
        if (m.etape === 'roule') { juger(true); m.pos = m.bord; }
        const good = passe.current;
        m.etape = good ? 'saute' : 'tombe';
        m.t = 0; m.de = here.dy; m.vers = next.dy;
        if (good) bruit.saut();
      }
    } else if (m.etape === 'saute') {
      const k = Math.min(1, m.t / SAUT);
      m.pos = m.bord + (next.de + 26 - m.bord) * k;
      m.y = 96 * 4 * k * (1 - k) - (m.de + (m.vers - m.de) * k);
      m.lean = -12 + 30 * k;
      if (k >= 1) { m.lean = 0; m.y = -m.vers; bruit.pose(); suivante(); }
    } else if (m.etape === 'tombe') {
      const k = Math.min(1, m.t / CHUTE);
      const mid = (m.bord + next.de) / 2;
      const f = Math.min(1, k / 0.55);
      m.pos = m.bord + (mid - m.bord) * f;
      m.y = f < 1 ? 40 * 4 * f * (1 - f) * 0.5 - m.de - (STORE - 8 - m.de) * f * f : -STORE + 8 - m.store * 22;
      if (f >= 1 && m.store === 0) { bruit.rebond(); m.store = 0.01; }
      if (f >= 1) m.store = Math.abs(Math.sin(((k - 0.55) / 0.45) * Math.PI * 1.5)) * (1.1 - (k - 0.55) / 0.45) + 0.02;
      m.lean = 26 * f;
      if (k >= 1) { m.etape = 'terre'; m.store = 0.3; m.y = -STORE + 2; j.tenir('carte'); }
    } else if (m.etape === 'rebond') {
      const k = Math.min(1, m.t / (SAUT + 0.1));
      const mid = (m.bord + next.de) / 2;
      m.store = Math.max(0, 0.3 - k);
      m.pos = mid + (next.de + 26 - mid) * k;
      m.y = 150 * 4 * k * (1 - k) * 0.72 + (-STORE) * (1 - k) - next.dy * k;
      m.lean = 20 * (1 - k);
      if (k >= 1) { m.lean = 0; m.store = 0; m.y = -next.dy; bruit.pose(); suivante(); }
    }
  }, [suivante, juger, soir]);
  const j = useJeu('toits', REGLAGE, props, tic);
  jeuRef.current = j;
  const court = j.court;
  useEffect(() => { if (!w.current.saut) suivante(); }, [suivante]);

  // the picture has a loop of its own: it goes on breathing while the clock stands still
  useEffect(() => {
    const el = toile.current;
    const c = el?.getContext('2d');
    if (!el || !c) return undefined;
    let id = 0;
    let last = 0;
    let [large, haut] = [0, 0];
    const still = calme();
    const size = () => {
      const box = el.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      [large, haut] = [box.width, box.height];
      el.width = Math.round(large * dpr); el.height = Math.round(haut * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const see = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(size);
    see?.observe(el);
    const paint = (now: number) => {
      id = requestAnimationFrame(paint);
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
      last = now;
      const m = w.current;
      m.time += dt;
      const u = Math.min(1.25, large / 390) * Math.min(1, Math.max(0.7, haut / 500));
      const sol = haut - Math.max(72, haut * 0.24);
      peindre(c, { w: large, h: haut, u, cam: m.pos * u - large * ICI, sol, rangs: m.rangs.map((r) => ({ ...r, de: r.de * u, a: r.a * u, dy: r.dy * u })), time: m.time, pigeons: m.pigeons.map((p) => ({ ...p, at: p.at * u })), store: m.store, vite: m.etape === 'elan' && !still ? 1 : 0 }, lumiere((m.pos / 34) % (ETAPE * 4)));
      if (m.etape === 'roule' || m.etape === 'elan') {
        const here = m.rangs[m.rangs.length - 2];
        if (here) m.y = -here.dy;
        m.lean += ((m.etape === 'elan' ? 9 : 2 + Math.sin(m.time * 5) * 1.6) - m.lean) * Math.min(1, dt * 9);
      }
      if (figure.current) figure.current.style.transform = `translate3d(${(large * ICI).toFixed(1)}px, ${(sol - m.y * u).toFixed(1)}px, 0) rotate(${still ? 0 : m.lean.toFixed(1)}deg) scale(${u.toFixed(3)})`;
      if (jauge.current) jauge.current.style.transform = `scaleX(${m.etape === 'roule' ? Math.max(0, Math.min(1, (m.bord - m.pos) / Math.max(1, m.bord - m.depart))).toFixed(3) : 0})`;
    };
    paint(0);
    return () => { cancelAnimationFrame(id); see?.disconnect(); };
  }, []);

  const libre = court && w.current.etape === 'roule' && !verdict;
  const sauter = useCallback(() => { if (jeuRef.current?.court) juger(false); }, [juger]);
  const tourner = (i: number) => (k: number) => setAt((old) => old.map((v, d) => (d === i ? k : v)) as [number, number, number]);
  useEffect(() => {
    if (!court) return undefined;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setActif((a) => Math.max(0, Math.min(2, a + (e.key === 'ArrowLeft' ? -1 : 1)))); return; }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setAt((old) => old.map((v, d) => (d === actif ? (v + (e.key === 'ArrowDown' ? 1 : 3)) % 4 : v)) as [number, number, number]); bruit.cran(); return; }
      if (e.key === 'Enter' && !(e.target as HTMLElement).closest?.('button')) sauter();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [court, actif, sauter]);

  const suite = () => {
    const m = w.current;
    if (m.etape === 'terre') { m.etape = 'rebond'; m.t = 0; bruit.saut(); }
    setVerdict(null);
    setLila((l) => ({ ...l, face: 'malice' }));
    j.lacher('carte');
  };
  const trois = x ? (x.options.map((o, i) => o[at[i]]) as Trois) : null;
  const tete = x && trois ? debut(x.a, trois[0]) : '';
  const mal = verdict && !verdict.ok && x ? verdict : null;
  return (
    <Cadre j={j} avatar={avatar} muet={props.muet} onSon={props.onSon}>
      <div className="jx-toits">
        <div className="jx-ciel">
          <canvas ref={toile} aria-hidden="true" />
          <div className="jx-lila" ref={figure} aria-hidden="true">
            <Acteur who="lila" face={lila.face} act={lila.act} take={lila.take} width={104} avatar={avatar} />
            <svg className="jx-patins" viewBox="0 0 60 16" width={60} height={16}>{[4, 33].map((px) => <g key={px} transform={`translate(${px} 0)`}><path d="M1 0h19q3 3 2 6H1Z" fill="#d8321a" /><path d="M0 6h23v2.6H0Z" fill="#14110d" />{[5, 17].map((cx) => <circle key={cx} cx={cx} cy={11.4} r={4} fill="#f3c318" stroke="#14110d" strokeWidth={1.6} />)}</g>)}</svg>
          </div>
          {x ? (
            <div className="jx-plaque-rue" key={n} data-quoi={x.signe.quoi} data-fait={verdict?.ok || undefined}>
              <p lang="fr" data-sans={(x.signe.quoi === 'neg' && x.signe.sans) || undefined} data-long={x.signe.mot.length > 17 || undefined}>{x.signe.mot}</p>
              {x.signe.quoi === 'forme' ? <small lang="fr">{FICHES[x.signe.f].nom.fr}</small> : null}
            </div>
          ) : null}
          {verdict?.ok && x ? <p className="jx-vol" lang="fr">{x.fr}</p> : null}
        </div>
        <div className="jx-tambour" data-n={n}>
          <div className="jx-bord" aria-hidden="true"><i ref={jauge} /></div>
          <p className="jx-debut" lang="fr"><span>{tete || '\u00a0'}</span>{x ? <small key={`${n}-${presque}`} data-presque={presque > 0 || undefined}>{presque ? `${t.aussi} ` : ''}<b>{FICHES[x.a.f].nom.fr}</b></small> : null}</p>
          <div className="jx-rouleaux" role="group" aria-label={t.roule}>
            {x ? x.options.map((o, i) => <Rouleau key={`${n}-${i}`} mots={o} at={at[i]} onAt={tourner(i)} nom={t.walze[i]} off={!libre} actif={i === actif} marque={verdict ? (verdict.faux.includes(i) ? 'no' : 'ok') : undefined} />) : null}
          </div>
          <p className="jx-fin" lang="fr">{x ? `${x.a.v.avec}${x.a.f === 'imper' ? '\u00a0!' : '.'}` : '\u00a0'}</p>
          <button type="button" className="jr-go jx-sauter" disabled={!libre} onClick={sauter}>{t.sauter}</button>
        </div>
      </div>
      {j.phase === 'arret' && neuve && x ? <Nouvelle f={neuve} sauf={x.a.v.inf} lang={lang} onSuite={() => { j.montree(neuve); setNeuve(null); j.lacher('fiche'); }} /> : null}
      {j.phase === 'arret' && !neuve && mal && x ? (
        <Explication lang={lang} titre={mal.aussi ? t.aussiFin(FICHES[x.a.f].nom.fr) : mal.bord && mal.faux.length === 3 ? t.bord : t.cetteWalze(mal.faux.length)} faux={mal.aussi ? null : phrase(x.a, mal.dit)} fr={x.fr} juste={[0, 1, 2].filter((i) => mal.faux.includes(i) && x.juste[i] !== VIDE).map((i) => x.juste[i])} {...explique(x, mal.dit, lang)} onSuite={suite} />
      ) : null}
      <span className="jx-lu" role="status">{verdict && x ? x.fr : x ? `${x.signe.mot} ${dite(x.de)}` : ''}</span>
    </Cadre>
  );
}
