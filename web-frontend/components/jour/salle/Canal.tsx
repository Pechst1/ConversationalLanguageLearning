/**
 * Le jour · «Napoléon sur le canal»: grammar at the helm. A sentence with a hole hangs over the water, every answer
 * over a gate of the next lock. Napoléon is pulled in front of the right one; whoever is sure lets him dash. The
 * points are the metres he has come, and the others of the café stand on the quay where they got to.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Acteur } from '../Acteur';
import { bruit } from './bruits';
import { Cadre, Explication, calme, memoDe, useJeu } from './Cadre';
import type { JeuProps } from './Cadre';
import { ICI, canard, decor, ecluse, flottant, lumiere, vue } from './eau';
import type { Ecluse, Flottant } from './eau';
import { Sac, enOrdre, porteDe } from './matiere';
import type { Porte } from './matiere';
import { Allure } from './partie';
import type { Reglage } from './partie';
import { TABLEAU } from './tableau';
import { compte, textes } from './textes';

const REGLAGE: Reglage = { depart: 60, plein: 75, rendu: 15 };
/** Metres a second at the slowest and at the fastest, and how much faster he is when he dashes. */
const VITESSE = { min: 8, max: 14, elan: 2.3 };
const VOIES: Record<number, number[]> = { 2: [-1.75, 1.75], 3: [-2.35, 0, 2.35] };
/** So many crumbs make a second: they are a present, the answers are what keeps a round going. */
const MIETTES = 8;

/** Seconds to read a sentence and its answers, for somebody who is learning. */
const lecture = (p: Porte): number => 2.9 + (p.a.length + p.b.length + p.options.join('').length) * 0.034;

type Monde = {
  pos: number; x: number; voie: number; doigt: number | null; elan: boolean; lean: number; sonne: number; frein: number; bend: number; hy: number;
  porte: Porte | null; ecluse: (Ecluse & { at: number }) | null; franchie: (Ecluse & { at: number }) | null; objets: Flottant[]; miettes: number; jugee: boolean; n: number;
};

/** What lies on the water before the next lock: a row of crumbs to steer after, a buoy in the way. Never a sign of the right gate. */
function semer(from: number, to: number, n: number, alea: () => number): Flottant[] {
  const out: Flottant[] = [];
  const end = from + (to - from) * 0.62;
  const [a, b] = [(alea() * 2 - 1) * 2.4, (alea() * 2 - 1) * 2.4];
  const start = from + 12;
  const many = Math.max(3, Math.floor((end - start) / 5));
  for (let i = 0; i < many; i += 1) { const t = i / (many - 1); out.push({ x: a + (b - a) * (t * t * (3 - 2 * t)), at: start + i * 5, quoi: 'miette' }); }
  if (n > 1) {
    const side = (a + b) / 2 > 0 ? -1 : 1;
    out.push({ x: side * (0.9 + alea() * 1.5), at: start + (end - start) * (0.3 + alea() * 0.6), quoi: 'bouee' });
  }
  return out;
}

export function Canal(props: JeuProps) {
  const { matiere, lang, avatar, best } = props;
  const t = textes(lang);
  const alea = Math.random;
  const portes = useMemo(() => new Sac(enOrdre(matiere.rules, String(Date.now())).flatMap(({ phrase, regle }) => { const p = porteDe(phrase, regle); return p ? [p] : []; })), [matiere]);
  const allure = useMemo(() => new Allure(0.15), []);
  const [porte, setPorte] = useState<Porte | null>(null);
  const [voie, setVoie] = useState(0);
  const [verdict, setVerdict] = useState<{ ok: boolean; i: number } | null>(null);
  const [miettes, setMiettes] = useState(0);
  const m = useRef<Monde>({ pos: 0, x: 0, voie: 0, doigt: null, elan: false, lean: 0, sonne: 0, frein: 0, bend: 0, hy: 0, porte: null, ecluse: null, franchie: null, objets: [], miettes: 0, jugee: false, n: 0 });
  const toile = useRef<HTMLCanvasElement>(null);
  const panneau = useRef<HTMLDivElement>(null);
  const quai = useRef<HTMLDivElement>(null);
  const jeuRef = useRef<ReturnType<typeof useJeu> | null>(null);

  /** The next sentence, and its lock as far away as it takes to read it. */
  const suivante = useCallback(() => {
    const w = m.current;
    if (jeuRef.current?.assez(w.porte !== null)) return;
    const raw = portes.next();
    if (!raw) return;
    // the same sentence has its answers in another order the next time
    const p = porteDe(raw.phrase, raw.regle, alea) ?? raw;
    const v = VITESSE.min + (VITESSE.max - VITESSE.min) * allure.v;
    const at = w.pos + ICI + Math.max(34, v * lecture(p) * (1.3 - 0.55 * allure.v));
    w.n += 1;
    w.porte = p;
    w.jugee = false;
    w.elan = false;
    w.franchie = w.ecluse;
    w.ecluse = { at, z: at - w.pos, voies: VOIES[p.options.length], ouvert: p.options.map(() => 0), fermee: null };
    w.objets = [...w.objets.filter((o) => o.at > w.pos - 4), ...semer(w.pos + ICI, at, w.n, alea)];
    w.voie = Math.min(w.voie, p.options.length - 1);
    setVoie(w.voie);
    setPorte(p);
    setVerdict(null);
  }, [portes, allure, alea]);

  const tic = useCallback((dt: number, partie: { points: number; plus: (s: number) => void }) => {
    const w = m.current;
    const j = jeuRef.current;
    if (!w.porte || !w.ecluse || !j) { suivante(); return; }
    const wanted = w.doigt ?? w.ecluse.voies[w.voie] ?? 0;
    const dx = wanted - w.x;
    w.x += dx * Math.min(1, dt * 9);
    w.lean += (Math.max(-1, Math.min(1, dx * 1.1)) - w.lean) * Math.min(1, dt * 12);
    w.sonne = Math.max(0, w.sonne - dt * 1.8);
    w.frein = Math.max(0, w.frein - dt);
    const v = (VITESSE.min + (VITESSE.max - VITESSE.min) * allure.v) * (w.elan ? VITESSE.elan : 1) * (w.frein > 0 ? 0.35 : 1);
    w.pos += v * dt;
    partie.points = Math.max(partie.points, w.pos);
    // what he swims over
    for (const o of w.objets) {
      if (o.pris || Math.abs(o.at - w.pos - ICI) > 0.8 || Math.abs(o.x - w.x) > (o.quoi === 'bouee' ? 0.8 : 1)) continue;
      o.pris = true;
      if (o.quoi === 'bouee') { w.sonne = 0.7; w.frein = 0.7; w.elan = false; bruit.heurt(); continue; }
      w.miettes += 1;
      bruit.miette(w.miettes - 1);
      if (w.miettes >= MIETTES) { w.miettes = 0; partie.plus(1); j.eclat('+1\u00a0s', 'temps'); bruit.temps(); }
      setMiettes(w.miettes);
    }
    const lock = w.ecluse;
    lock.z = lock.at - w.pos;
    const here = lock.voies.reduce((near, x, i) => (Math.abs(x - w.x) < Math.abs(lock.voies[near] - w.x) ? i : near), 0);
    if (!w.jugee && lock.z <= ICI + 1.5) {
      w.jugee = true;
      const p = w.porte;
      const ok = here === p.bonne;
      setVerdict({ ok, i: here });
      const chose = { id: p.id, memo: memoDe(p.phrase, p.regle, `${p.a} ${p.options[here]} ${p.b}`.trim()) };
      allure.note(ok);
      if (ok) {
        j.juste(chose);
        bruit.juste(Math.max(0, j.partie.serie - 1));
      } else {
        lock.fermee = here;
        w.sonne = 1;
        w.doigt = null;
        j.faux(chose, { faux: p.options[here], fr: p.fr, tr: p.tr, regle: p.regle });
        portes.encore(p);
        bruit.heurt();
        j.tenir('carte');
      }
    }
    if (w.jugee) {
      lock.ouvert = lock.ouvert.map((o, i) => (i === (lock.fermee === null ? here : w.porte?.bonne) || (lock.fermee !== null && i === lock.fermee) ? Math.min(1, o + dt * 6) : o));
      if (lock.z < ICI - 0.8) suivante();
    }
  }, [allure, portes, suivante]);

  const j = useJeu('canal', REGLAGE, props, tic);
  jeuRef.current = j;
  useEffect(() => { if (!m.current.porte) suivante(); }, [suivante]);

  // the picture has a loop of its own: it goes on breathing while the clock stands still
  const court = j.court;
  useEffect(() => {
    const el = toile.current;
    const c = el?.getContext('2d');
    if (!el || !c) return undefined;
    let id = 0;
    let last = 0;
    let time = 0;
    let [w, h] = [0, 0];
    const still = calme();
    const size = () => {
      const box = el.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      [w, h] = [box.width, box.height];
      el.width = Math.round(w * dpr); el.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const see = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(size);
    see?.observe(el);
    const paint = (at: number) => {
      id = requestAnimationFrame(paint);
      const dt = Math.min(0.05, last ? (at - last) / 1000 : 0);
      last = at;
      time += dt;
      const g = m.current;
      const signs = panneau.current;
      // the horizon keeps under the answers, however long the sentence is
      const under = signs ? signs.offsetTop + signs.offsetHeight + 16 : h * 0.4;
      const wantedY = Math.min(h * 0.56, Math.max(h * 0.3, under));
      g.hy = g.hy ? g.hy + (wantedY - g.hy) * Math.min(1, dt * 3) : wantedY;
      const duckY = h - Math.max(64, h * 0.115);
      const turn = still ? 0 : Math.sin(g.pos / 95) * 0.7 + Math.sin(g.pos / 41) * 0.25;
      g.bend += (turn - g.bend) * Math.min(1, dt * 2);
      const v = vue(w, h, g.hy, duckY, g.x * 0.42, g.bend);
      const l = lumiere(g.pos);
      decor(c, v, g.pos, l, time);
      if (g.ecluse) ecluse(c, v, l, { ...g.ecluse, z: g.ecluse.at - g.pos });
      [...g.objets].sort((a, b) => b.at - a.at).forEach((o) => { const z = o.at - g.pos; if (z > 3 && z < 90 && !(o.pris && o.quoi !== 'bouee')) flottant(c, v, o, z, time); });
      const size60 = Math.min(1.15, w / 390) * 46;
      if (g.elan && !still) { c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 7; i += 1) { const sx = v.x(g.x, ICI) + ((i * 53) % 150) - 75; const sy = duckY + 16 + ((time * 420 + i * 47) % 90); c.moveTo(sx, sy); c.lineTo(sx, sy + 22); } c.stroke(); }
      canard(c, v.x(g.x, ICI), duckY, size60 * (g.elan ? 1.05 : 1), g.lean, time * (g.elan ? 2.2 : 1), g.sonne);
      if (g.franchie) { g.franchie.z = g.franchie.at - g.pos; if (g.franchie.z > 2.6) ecluse(c, v, l, g.franchie); else g.franchie = null; }
      // whoever got this far stands on the quay
      const el2 = quai.current;
      if (el2) {
        for (const child of Array.from(el2.children) as HTMLElement[]) {
          const z = Number(child.dataset.at) + ICI - g.pos;
          const on = z > 3.2 && z < 75;
          if (child.hidden === on) child.hidden = !on;
          if (!on) continue;
          const k = v.k(z);
          child.style.transform = `translate(${(v.x(Number(child.dataset.x), z)).toFixed(1)}px, ${v.y(0.8, z).toFixed(1)}px) scale(${((k * 2.3) / 150).toFixed(3)})`;
          child.style.opacity = String(Math.min(1, (75 - z) / 12));
        }
      }
    };
    id = requestAnimationFrame(paint);
    return () => { cancelAnimationFrame(id); see?.disconnect(); };
  }, []);

  // the helm: a finger pulls him, a tap on a sign or an arrow sends him, a swipe up lets him dash
  const choisir = useCallback((i: number) => {
    const w = m.current;
    if (!w.porte || w.jugee) return;
    const to = Math.max(0, Math.min(w.porte.options.length - 1, i));
    w.doigt = null;
    if (to !== w.voie) { w.voie = to; setVoie(to); bruit.voie(); }
  }, []);
  const foncer = useCallback(() => {
    const w = m.current;
    // the way through the last gate gives him the momentum: dashing blindly gets nobody far
    if (w.jugee || w.elan || !w.ecluse || w.ecluse.z < ICI + 6 || !jeuRef.current?.partie.serie) return;
    w.elan = true;
    bruit.coin();
  }, []);
  const tire = useRef<{ x: number; y: number; from: number; id: number; le: number } | null>(null);
  const near = (x: number): number => { const v = m.current.ecluse?.voies ?? [0]; return v.reduce((best2, y, i) => (Math.abs(y - x) < Math.abs(v[best2] - x) ? i : best2), 0); };
  useEffect(() => {
    if (!court) return undefined;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') choisir(m.current.voie - 1);
      else if (e.key === 'ArrowRight') choisir(m.current.voie + 1);
      else if (e.key === 'ArrowUp' || (e.key === ' ' && !(e.target as HTMLElement | null)?.closest?.('button'))) foncer();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [court, choisir, foncer]);

  const p = porte;
  const shown = verdict && p ? p.options[p.bonne] : null;
  return (
    <Cadre j={j} avatar={avatar} muet={props.muet} onSon={props.onSon}>
      <canvas ref={toile} className="jx-eau"
        onPointerDown={(e) => { if (!court) return; e.currentTarget.setPointerCapture(e.pointerId); tire.current = { x: e.clientX, y: e.clientY, from: m.current.x, id: e.pointerId, le: Date.now() }; }}
        onPointerMove={(e) => {
          const d = tire.current;
          if (!d || d.id !== e.pointerId || m.current.jugee) return;
          if (d.y - e.clientY > 46 && d.y - e.clientY > Math.abs(e.clientX - d.x) * 1.3) { foncer(); return; }
          if (Math.abs(e.clientX - d.x) < 5) return;
          const w = m.current;
          w.doigt = Math.max(-2.6, Math.min(2.6, d.from + (e.clientX - d.x) / 48));
          const i = near(w.doigt);
          if (i !== w.voie) { w.voie = i; setVoie(i); bruit.voie(); }
        }}
        onPointerUp={(e) => {
          const d = tire.current;
          tire.current = null;
          m.current.doigt = null;
          if (!d || Math.abs(e.clientX - d.x) > 8 || Math.abs(e.clientY - d.y) > 8 || Date.now() - d.le > 350) return;
          // a tap: to that side of him
          const box = e.currentTarget.getBoundingClientRect();
          const n = m.current.porte?.options.length ?? 2;
          choisir(Math.floor(((e.clientX - box.left) / box.width) * n));
        }}
        onPointerCancel={() => { tire.current = null; m.current.doigt = null; }}
      />
      <div className="jx-quai" ref={quai} aria-hidden="true">
        {TABLEAU.canal.map((r, i) => (
          <div key={r.who} data-at={r.points} data-x={i % 2 ? 4.7 : -4.7} hidden>
            <Acteur who={r.who} face={r.dit.face} act="salut" loop width={86} avatar={avatar} />
            <b>{compte('canal', r.points)}</b>
          </div>
        ))}
        {best > 40 ? <div data-at={best} data-x={-4.7} data-moi="" hidden><Acteur who="toi" face="joie" act="bravo" loop width={86} avatar={avatar} /><b>{compte('canal', best)}</b></div> : null}
      </div>
      {p ? (
        <div className="jx-phrase" key={`${p.id}-${m.current.n}`} data-verdict={verdict ? (verdict.ok ? 'ok' : 'no') : undefined}>
          <div className="jx-carte">
            <p lang="fr">{p.a} <span className="jx-trou" data-full={shown ? '' : undefined}>{shown ?? '\u00a0'}</span> {p.b}</p>
            <small>{p.tr}</small>
          </div>
          <div className="jx-panneaux" ref={panneau} data-n={p.options.length} role="radiogroup">
            {p.options.map((o, i) => (
              <button key={o} type="button" role="radio" lang="fr" aria-checked={voie === i} data-mark={verdict ? (i === p.bonne ? 'ok' : i === verdict.i ? 'no' : 'out') : undefined} data-long={o.length > 11 || undefined}
                onClick={() => { if (voie === i) foncer(); else choisir(i); }}><span>{o}</span></button>
            ))}
          </div>
        </div>
      ) : null}
      <p className="jx-miettes" aria-label={t.miettes}>{Array.from({ length: MIETTES }, (_, i) => <i key={i} data-on={i < miettes || undefined} />)}</p>
      {j.phase === 'arret' && p && verdict ? (
        <Explication lang={lang} titre={t.etait} faux={p.options[verdict.i]} fr={p.fr} juste={p.w} tr={p.tr} regle={p.regle} onSuite={() => j.lacher('carte')} />
      ) : null}
      <span className="jx-lu" role="status">{verdict?.ok && p ? p.fr : ''}</span>
    </Cadre>
  );
}
