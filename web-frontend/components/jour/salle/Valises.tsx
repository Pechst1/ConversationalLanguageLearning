/**
 * Le jour · «Les valises perdues»: the words one has to learn, at Marin's lost property office. On the tag stands
 * what the word means; the lock wants its letters, drawn with one finger through the ring. A noun has a second lock:
 * un or une. Nobody is stuck: after a while Marin gives a letter, and then it says nothing about the word.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { ExpressionId, GestureId } from '@/components/cast/vivant/kit';
import { shuffled } from '../engine';

import { Acteur } from '../Acteur';
import { dire } from '../voice';
import { bruit } from './bruits';
import { Cadre, useJeu } from './Cadre';
import type { Chose, JeuProps } from './Cadre';
import { Sac, valiseDe } from './matiere';
import type { Valise } from './matiere';
import { Allure } from './partie';
import type { Reglage } from './partie';
import { textes } from './textes';

/** A word one knows is quick to draw: its time runs down sooner than that of a sentence. */
const REGLAGE: Reglage = { depart: 42, gain: 5.2, plein: 48, reste: 0.94 };
const POINTS = { lettre: 8, genre: 20 };
/** Seconds before Marin helps with a letter, and until his next one. */
const AIDE = { first: 11, next: 4.5 };
/** So many full tries at a word before he helps at once. */
const ESSAIS = 2;

type Etape = 'lettres' | 'genre' | 'ouvre' | 'part';
const TEINTES: Array<[string, string, string]> = [['#d8321a', '#9c2411', '#f3c318'], ['#1d3a8a', '#14285f', '#eba894'], ['#f3c318', '#c49a0a', '#d8321a'], ['#8a5a32', '#6b4428', '#c9d7e6'], ['#2c6a5d', '#1f4f45', '#f3c318'], ['#7f9bd0', '#4f6fae', '#d8321a']];

/** The suitcase: its lid comes off its hinges with a jump when the word is right. */
function Bagage({ n, ouvert }: { n: number; ouvert: boolean }) {
  const [corps, sombre, clair] = TEINTES[n % TEINTES.length];
  const coins = (y1: number, y2: number, up: boolean) => [12, 288].map((x, i) => <path key={x} d={up ? `M${x},${y2} V${y1 + 18} Q${x},${y1} ${x + (i ? -18 : 18)},${y1} h${i ? -16 : 16} Q${x + (i ? -34 : 34)},${y1 + 26} ${x},${y1 + 34} Z` : `M${x},${y1} V${y2 - 18} Q${x},${y2} ${x + (i ? -18 : 18)},${y2} h${i ? -16 : 16} Q${x + (i ? -34 : 34)},${y2 - 26} ${x},${y2 - 34} Z`} fill="#c49a0a" />);
  return (
    <svg className="jx-bagage" viewBox="0 0 300 214" aria-hidden="true" data-ouvert={ouvert || undefined}>
      <ellipse cx={150} cy={206} rx={132} ry={7} fill="rgba(0,0,0,0.3)" />
      <g className="jx-dedans"><rect x={20} y={92} width={260} height={30} fill="#ffe89a" /><path d="M36 96 6 20 96 74 150 2l54 72 90-54-30 76Z" fill="#f3c318" opacity={0.9} /></g>
      <path d={`M12,106 H288 V182 Q288,200 270,200 H30 Q12,200 12,182 Z`} fill={corps} /><path d="M12,160 H288 V182 Q288,200 270,200 H30 Q12,200 12,182 Z" fill={sombre} opacity={0.45} />
      {coins(106, 200, false)}
      {[58, 226].map((x) => <rect key={x} x={x} y={106} width={16} height={94} fill="#6b4428" />)}
      <g className="jx-couvercle">
        <path d="M112,30 V20 Q112,6 126,6 H174 Q188,6 188,20 V30 H176 V22 Q176,18 172,18 H128 Q124,18 124,22 V30 Z" fill="#6b4428" />
        <path d="M30,28 H270 Q288,28 288,46 V108 H12 V46 Q12,28 30,28 Z" fill={corps} /><path d="M30,28 H270 Q286,28 288,42 H12 Q14,28 30,28 Z" fill="#fff" opacity={0.2} /><rect x={12} y={101} width={276} height={7} fill={sombre} />
        {coins(28, 108, true)}
        {[58, 226].map((x) => <rect key={x} x={x} y={28} width={16} height={80} fill="#6b4428" />)}
        {n % 3 === 0 ? <g transform="rotate(-12 110 62)"><circle cx={110} cy={62} r={19} fill={clair} /><path d="M100 70 110 48l10 22Z" fill="#fff" /></g> : n % 3 === 1 ? <g transform="rotate(8 192 60)"><rect x={168} y={46} width={48} height={28} rx={4} fill={clair} /><path d="M174 68q9-15 17-4t18-8" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" /></g> : <g transform="rotate(6 104 62)"><rect x={84} y={44} width={40} height={36} rx={18} fill="#f8f3e8" /><path d="M104 50v24M92 62h24" stroke={clair} strokeWidth={6} strokeLinecap="round" /></g>}
      </g>
    </svg>
  );
}

/** What belongs to the room: the tiles, the sign, the shelves with what nobody has come for. */
function Bureau() {
  return (
    <svg className="jx-bureau" viewBox="0 0 390 330" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <rect width={390} height={330} fill="#d98f79" />
      {Array.from({ length: 11 }, (_, r) => Array.from({ length: 9 }, (_c, c) => <rect key={`${r}-${c}`} x={c * 48 - (r % 2) * 24 + 1.2} y={r * 30 + 1.2} width={45.6} height={27.6} rx={2} fill={(r * 5 + c * 3) % 7 === 0 ? '#f2bcab' : (r * 3 + c * 5) % 11 === 0 ? '#e59f8a' : '#eba894'} />))}
      <g className="jx-enseigne" transform="translate(28 0)"><path d="M64 88v24M246 88v24" stroke="#14110d" strokeWidth={3} /><rect x={40} y={110} width={230} height={38} rx={7} fill="#1f4f45" /><rect x={44} y={114} width={222} height={30} rx={5} fill="none" stroke="#f3c318" strokeWidth={2} /><text x={155} y={136} textAnchor="middle" fontFamily="AtelierSerif, 'EB Garamond', serif" fontStyle="italic" fontWeight={600} fontSize={22} fill="#f8f3e8">Objets trouvés</text></g>
      <rect y={186} width={390} height={12} fill="#8a5a32" /><rect y={198} width={390} height={5} fill="#6b4428" />
      {/* on the board: a box, a globe, a suitcase nobody has missed */}
      <g><rect x={14} y={148} width={52} height={38} rx={3} fill="#d6c4a0" /><path d="M14 160h52M40 148v38" stroke="#b9a67c" strokeWidth={3} /><rect x={22} y={122} width={36} height={26} rx={3} fill="#f3c318" /><path d="M22 135h36" stroke="#c49a0a" strokeWidth={3} /></g>
      <g><rect x={82} y={152} width={62} height={34} rx={6} fill="#1d3a8a" /><path d="M102 152v-6q0-5 5-5h12q5 0 5 5v6" stroke="#14285f" strokeWidth={5} fill="none" /><path d="M96 152v34M130 152v34" stroke="#c49a0a" strokeWidth={5} /></g>
    </svg>
  );
}

const R = 38;
/** Where a letter lies on the ring, in per cent of its size. */
const surAnneau = (i: number, n: number): [number, number] => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [50 + Math.cos(a) * R, 50 + Math.sin(a) * R]; };

export function Valises(props: JeuProps) {
  const { matiere, lang, avatar } = props;
  const t = textes(lang);
  const sac = useMemo(() => {
    const all = matiere.words.flatMap((m) => (valiseDe(m) ? [m] : []));
    const [bad, rest] = [all.filter((m) => m.missed), all.filter((m) => !m.missed)];
    const seed = String(Date.now());
    // the weakest third first, and a few easy ones between them
    const cut = Math.ceil(rest.length / 3);
    return new Sac([...shuffled([...bad, ...rest.slice(0, cut)], seed), ...shuffled(rest.slice(cut), `${seed}r`)]);
  }, [matiere]);
  const allure = useMemo(() => new Allure(0.2), []);
  const [v, setV] = useState<Valise | null>(null);
  const [ring, setRing] = useState<string[]>([]);
  const [path, setPath] = useState<number[]>([]);
  const [montre, setMontre] = useState(0);
  const [etape, setEtape] = useState<Etape>('lettres');
  const [rate, setRate] = useState(false);
  const [genre, setGenre] = useState<{ choisi: 'm' | 'f'; ok: boolean } | null>(null);
  const [marin, setMarin] = useState<{ face: ExpressionId; act: GestureId | null; take: number }>({ face: 'neutre', act: null, take: 0 });
  const [n, setN] = useState(0);
  const w = useRef<{ v: Valise | null; etape: Etape; aide: boolean; depuis: number; essais: number; montre: number; path: number[]; ring: string[] }>({ v: null, etape: 'lettres', aide: false, depuis: 0, essais: 0, montre: 0, path: [], ring: [] });
  const anneau = useRef<HTMLDivElement>(null);
  const fil = useRef<SVGPolylineElement>(null);
  const jeuRef = useRef<ReturnType<typeof useJeu> | null>(null);
  const suite = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(suite.current), []);

  const tracer = (list: number[], finger?: [number, number]) => {
    const pts = list.map((i) => surAnneau(i, w.current.ring.length));
    fil.current?.setAttribute('points', [...pts, ...(finger && list.length ? [finger] : [])].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '));
  };
  const poser = useCallback((list: number[]) => { w.current.path = list; setPath(list); tracer(list); }, []);

  const suivante = useCallback(() => {
    const m = sac.next();
    const next = m ? valiseDe(m) : null;
    if (!next) return;
    w.current = { v: next, etape: 'lettres', aide: false, depuis: 0, essais: 0, montre: next.montre, path: [], ring: next.lettres };
    setV(next); setRing(next.lettres); setPath([]); setMontre(next.montre); setEtape('lettres'); setRate(false); setGenre(null); setN((x) => x + 1);
    tracer([]);
  }, [sac]);

  const chose = (x: Valise): Chose => ({ id: x.id, memo: { fr: x.show, faux: '', tr: x.tr, mot: x.mot, genre: x.genre } });
  const donner = useCallback(() => {
    const g = w.current;
    if (!g.v || g.etape !== 'lettres' || g.montre >= g.v.mot.length - 1) return;
    g.aide = true;
    g.montre += 1;
    g.depuis = AIDE.first - AIDE.next;
    setMontre(g.montre);
    bruit.presse();
    setMarin((r) => ({ face: 'malice', act: 'montre', take: r.take + 1 }));
  }, []);

  /** The lid flies open: with the word aloud, and the clock standing still. */
  const ouvrir = useCallback((ok: boolean, taken: 'm' | 'f' | null) => {
    const g = w.current;
    const j = jeuRef.current;
    if (!g.v || !j) return;
    const known = ok && !g.aide && !g.essais;
    const wrong = !ok || g.essais > 0;
    if (known || wrong) allure.note(known);
    const c = chose(g.v);
    if (known) {
      j.juste(c, 0.62 + g.v.mot.length * 0.075);
      bruit.juste(Math.max(0, j.partie.serie - 1));
    } else {
      if (wrong) j.faux(c, { faux: '', fr: g.v.show, tr: g.v.tr, regle: null, mot: true });
      else j.aide(c);
      j.partie.plus(1.5);
      sac.encore({ id: g.v.id, fr: g.v.mot, show: g.v.show, gender: g.v.genre, tr: g.v.tr, missed: true });
      if (!ok) bruit.faux(); else bruit.loquet();
    }
    const won = j.partie.marque((g.v.mot.length - g.montre) * POINTS.lettre + (taken && ok ? POINTS.genre : 0));
    if (won) j.eclat(`+${won}`, 'points');
    g.etape = 'ouvre';
    setEtape('ouvre');
    setMarin((r) => (known ? { face: 'joie', act: j.partie.serie % 4 === 0 ? 'bravo' : null, take: r.take + 1 } : { face: 'surprise', act: null, take: r.take + 1 }));
    j.tenir();
    if (!props.muet) void dire(g.v.show);
    suite.current = setTimeout(() => { setEtape('part'); suite.current = setTimeout(() => { suivante(); jeuRef.current?.lacher(); }, 260); }, known ? 1050 : 1900);
  }, [allure, sac, suivante, props.muet]);

  const tic = useCallback((dt: number) => {
    const g = w.current;
    if (!g.v) { suivante(); return; }
    if (g.etape !== 'lettres') return;
    g.depuis += dt;
    if (g.depuis > AIDE.first - allure.v * 3) donner();
  }, [suivante, donner, allure]);
  const j = useJeu('valises', REGLAGE, props, tic);
  jeuRef.current = j;
  useEffect(() => { if (!w.current.v) suivante(); }, [suivante]);
  const court = j.court;

  const essayer = useCallback((list: number[], fini: boolean) => {
    const g = w.current;
    if (!g.v || g.etape !== 'lettres') return;
    const said = list.map((i) => g.ring[i]).join('');
    if (said === g.v.mot) {
      poser([]);
      if (g.v.genre) { g.etape = 'genre'; setEtape('genre'); bruit.loquet(); } else ouvrir(true, null);
      return;
    }
    if (!fini) return;
    if (list.length >= g.v.mot.length) {
      g.essais += 1;
      setRate(true);
      setTimeout(() => setRate(false), 360);
      bruit.faux();
      // told at once: the time may run out before the word is found
      if (g.essais === 1) jeuRef.current?.faux(chose(g.v), { faux: '', fr: g.v.show, tr: g.v.tr, regle: null, mot: true });
      if (g.essais % ESSAIS === 0) donner();
    }
    setTimeout(() => { if (w.current.path === list) poser([]); }, list.length >= g.v.mot.length ? 300 : 0);
  }, [ouvrir, poser, donner]);
  const fermoir = useCallback((g: 'm' | 'f') => {
    const x = w.current.v;
    if (!court || !x || w.current.etape !== 'genre') return;
    setGenre({ choisi: g, ok: g === x.genre });
    ouvrir(g === x.genre, g);
  }, [court, ouvrir]);

  // one finger through the ring, or letter after letter: what is tapped stays, a line that is let go too early does not
  const finger = useRef<{ id: number; x: number; y: number; /** the letter it came down on, when that one lies in the word already */ sur: number | null; tire: boolean } | null>(null);
  const doigt = useRef(false);
  const place = (e: React.PointerEvent): [number, number] => { const b = (anneau.current as HTMLDivElement).getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * 100, ((e.clientY - b.top) / b.height) * 100]; };
  const sous = (x: number, y: number): number => {
    const g = w.current;
    // on a full ring the way from one letter to the next but one runs close by the one between them
    const near = Math.min(9.4, R * (1 - Math.cos((2 * Math.PI) / g.ring.length)) * 0.8);
    return g.ring.findIndex((_, k) => { const [lx, ly] = surAnneau(k, g.ring.length); return Math.hypot(lx - x, ly - y) < near; });
  };
  const ajouter = (i: number, fini: boolean) => {
    const next = [...w.current.path, i];
    poser(next);
    bruit.miette(next.length);
    essayer(next, fini && next.length >= (w.current.v?.mot.length ?? 0));
  };
  const toucher = (x: number, y: number) => {
    const f = finger.current;
    const i = sous(x, y);
    if (i < 0 || !f || w.current.etape !== 'lettres') return;
    if (f.sur !== null) {
      if (i === f.sur) return;
      // it was the start of a line after all
      poser(w.current.path.slice(0, w.current.path.indexOf(f.sur) + 1));
      f.sur = null;
    }
    const list = w.current.path;
    if (list[list.length - 1] === i) return;
    f.tire = true;
    if (list[list.length - 2] === i) { poser(list.slice(0, -1)); return; }
    if (!list.includes(i)) ajouter(i, false);
  };
  /** Tapped, or pressed with a key: it joins the word, and a letter that is in it already leaves it again. */
  const taper = (i: number) => {
    if (!court || w.current.etape !== 'lettres') return;
    const at = w.current.path.indexOf(i);
    if (at >= 0) { poser(w.current.path.slice(0, at)); bruit.voie(); } else ajouter(i, true);
  };
  const bouger = (e: React.PointerEvent) => {
    const f = finger.current;
    if (!f || f.id !== e.pointerId || w.current.etape !== 'lettres') return;
    const [x, y] = place(e);
    // a quick finger jumps: every letter on its way is meant
    const far = Math.hypot(x - f.x, y - f.y);
    for (let s = 4; s < far; s += 4) toucher(f.x + ((x - f.x) * s) / far, f.y + ((y - f.y) * s) / far);
    toucher(x, y);
    f.x = x; f.y = y;
    tracer(w.current.path, [x, y]);
  };
  const poserDoigt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!court || w.current.etape !== 'lettres' || (e.target as HTMLElement).closest('.jx-milieu')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    doigt.current = true;
    const [x, y] = place(e);
    const i = sous(x, y);
    const la = i >= 0 && w.current.path.includes(i);
    finger.current = { id: e.pointerId, x, y, sur: la ? i : null, tire: false };
    if (i >= 0 && !la) ajouter(i, true);
  };
  const lever = () => {
    const f = finger.current;
    finger.current = null;
    // the click that comes after it has been dealt with
    setTimeout(() => { doigt.current = false; }, 60);
    if (!f) return;
    if (f.sur !== null) taper(f.sur);
    tracer(w.current.path);
    if (f.tire) essayer(w.current.path, true);
  };
  const melanger = useCallback(() => { const g = w.current; if (!g.v) return; g.ring = shuffled(g.ring, `${g.ring.join('')}${g.depuis}`); setRing(g.ring); poser([]); bruit.voie(); }, [poser]);

  useEffect(() => {
    if (!court) return undefined;
    const key = (e: KeyboardEvent) => {
      const g = w.current;
      if (g.etape === 'genre') { if (e.key === 'ArrowLeft') fermoir('m'); if (e.key === 'ArrowRight') fermoir('f'); return; }
      if (e.key === 'Backspace') { poser(g.path.slice(0, -1)); return; }
      if (e.key.length !== 1 || e.ctrlKey || e.metaKey) return;
      const typed = e.key.toLowerCase();
      const libre = (same: (l: string) => boolean) => g.ring.findIndex((l, k) => same(l) && !g.path.includes(k));
      // a keyboard without é, ç or œ writes them with the letter under them
      const exact = libre((l) => l === typed);
      const i = exact >= 0 ? exact : libre((l) => l.normalize('NFD').charAt(0) === typed || (l === 'œ' && typed === 'o'));
      if (i < 0) return;
      e.preventDefault();
      const next = [...g.path, i];
      poser(next);
      bruit.miette(next.length);
      essayer(next, next.length >= (g.v?.mot.length ?? 0));
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [court, essayer, fermoir, poser]);

  const solved = etape !== 'lettres';
  const said = path.map((i) => ring[i]);
  return (
    <Cadre j={j} avatar={avatar} muet={props.muet} onSon={props.onSon}>
      <div className="jx-consigne-v">
        <Bureau />
        <div className="jx-marin" aria-hidden="true"><Acteur who="marin" face={marin.face} act={marin.act} take={marin.take} width={168} crop="bust" avatar={avatar} /></div>
        <div className="jx-tapis" data-court={etape === 'part' || undefined} aria-hidden="true" />
        {v ? (
          <div className="jx-valise" key={n} data-etape={etape} data-n={v.mot.length}>
            <Bagage n={n} ouvert={etape === 'ouvre' || etape === 'part'} />
            <p className="jx-etiquette">{v.tr}</p>
            <div className="jx-serrure" data-rate={rate || undefined} aria-label={solved ? v.show : undefined}>
              {Array.from(v.mot).map((l, i) => <i key={i} data-la={solved || said[i] !== undefined || undefined} data-aide={(!solved && said[i] === undefined && i < montre) || undefined}>{solved ? l : said[i] ?? (i < montre ? l : '')}</i>)}
            </div>
            {etape === 'ouvre' ? <p className="jx-dit" lang="fr">{v.show}</p> : null}
            {etape === 'ouvre' && !w.current.aide && !w.current.essais && !(genre && !genre.ok) ? <div className="jx-fete" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--a': `${i * 30 + (i % 2) * 9}deg`, '--d': `${90 + (i % 3) * 26}px` } as React.CSSProperties} data-c={i % 4} />)}</div> : null}
          </div>
        ) : null}
      </div>
      <div className="jx-comptoir">
        {etape === 'genre' || genre ? (
          <div className="jx-loquets" role="group" aria-label={t.quelGenre}>
            <p>{t.quelGenre}</p>
            {(['m', 'f'] as const).map((g) => <button key={g} type="button" lang="fr" data-mark={genre ? (g === v?.genre ? 'ok' : g === genre.choisi ? 'no' : 'out') : undefined} disabled={Boolean(genre)} onClick={() => fermoir(g)}>{g === 'm' ? 'un' : 'une'}</button>)}
          </div>
        ) : (
          <div className="jx-anneau" ref={anneau} data-off={etape !== 'lettres' || undefined}
            onPointerDown={poserDoigt} onPointerMove={bouger} onPointerUp={lever} onPointerCancel={() => { finger.current = null; doigt.current = false; poser([]); }}>
            <svg viewBox="0 0 100 100" aria-hidden="true"><polyline ref={fil} fill="none" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
            {ring.map((l, i) => { const [x, y] = surAnneau(i, ring.length); return <button key={`${l}${i}`} type="button" lang="fr" aria-pressed={path.includes(i)} data-on={path.includes(i) || undefined} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => { if (!doigt.current) taper(i); }}>{l}</button>; })}
            <div className="jx-milieu">
              <button type="button" aria-label={t.melanger} onClick={melanger}><svg width={26} height={26} viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7h4l10 12h6M3 19h4l3.4-4M13.6 11 17 7h6M20 4l3 3-3 3M20 16l3 3-3 3" /></svg></button>
              <button type="button" onClick={donner} disabled={!court || montre >= (v?.mot.length ?? 0) - 1}><svg width={26} height={26} viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx={8.5} cy={8.5} r={5} /><path d="m12.2 12.2 9.3 9.3M17.5 17.5l3-3" /></svg><small>{t.aide}</small></button>
            </div>
          </div>
        )}
      </div>
      <span className="jx-lu" role="status">{etape === 'ouvre' && v ? v.show : ''}</span>
    </Cadre>
  );
}
