/**
 * Le jour · «La chasse aux coquilles»: the learner's own mistakes, on Romy's press. The sentences run up into the
 * rollers; whatever is wrong is struck out with the red pencil and put right, whatever is right gets its stamp. What
 * reaches the rollers with its mistake in it is stopped and explained: nothing wrong is ever printed.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Acteur } from '../Acteur';
import { nameOf } from '../mots';
import type { ExpressionId, GestureId } from '@/components/cast/vivant/kit';
import { bruit } from './bruits';
import { Cadre, Explication, memoDe, useJeu } from './Cadre';
import type { Chose, JeuProps } from './Cadre';
import { Sac, enOrdre, epreuveAMoi, epreuveDe, seVoit } from './matiere';
import type { Epreuve } from './matiere';
import { Allure } from './partie';
import type { Partie, Reglage } from './partie';
import { textes } from './textes';

const REGLAGE: Reglage = { depart: 60, plein: 75, rendu: 14 };
/** What finding it, putting it right and letting a good sentence through bring. */
const POINTS = { trouve: 30, juste: 40, bon: 50 };
/** So many of the sentences have a mistake in them. */
const FAUTES = 0.68;

const lecture = (e: Epreuve): number => 3.4 + e.vu.length * 0.055;
type Etape = 'lit' | 'choisis' | 'part' | 'bute';
type Point = { x: number; y: number };

/** Where the finger went, as a line of the red pencil. */
const trace = (pts: Point[]): string => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('');

/** The press: two rollers, the wheels that turn them, and the name of her paper on a plate. */
function Machine() {
  return (
    <svg className="jx-machine" viewBox="0 0 390 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width={390} height={230} fill="#9c2411" /><rect x={14} y={-20} width={362} height={246} rx={18} fill="#d8321a" />
      <g className="jx-plaque">
        <rect x={76} y={111} width={238} height={32} rx={9} fill="#14110d" /><text x={195} y={134} textAnchor="middle" fontFamily="AtelierSerif, 'EB Garamond', serif" fontStyle="italic" fontWeight={600} fontSize={21} fill="#f3c318">Le journal de Romy</text>
        {[86, 304].map((x) => <circle key={x} cx={x} cy={127} r={3} fill="#c49a0a" />)}
      </g>
      <g transform="translate(0 82)">
      {[[22, 1], [368, -1]].map(([x, s]) => (
        <g key={x} transform={`translate(${x} 104)`}>
          <g className="jx-roue" data-s={s}>{Array.from({ length: 10 }, (_, i) => <rect key={i} x={-5} y={-35} width={10} height={12} rx={2} fill="#c49a0a" transform={`rotate(${i * 36})`} />)}<circle r={27} fill="#c49a0a" /><circle r={19} fill="#d8321a" />{[0, 60, 120].map((a) => <rect key={a} x={-24} y={-3.5} width={48} height={7} fill="#c49a0a" transform={`rotate(${a})`} />)}<circle r={7} fill="#14110d" /></g>
        </g>
      ))}
      <rect x={52} y={72} width={286} height={32} rx={16} fill="#3a342b" /><rect className="jx-cylindre" x={52} y={77} width={286} height={7} rx={3.5} fill="#6b6257" /><rect x={52} y={94} width={286} height={6} rx={3} fill="#211c15" />
      <rect x={46} y={106} width={298} height={38} rx={19} fill="#14110d" /><rect className="jx-cylindre" x={52} y={111} width={286} height={9} rx={4.5} fill="#4a4438" /><rect x={52} y={132} width={286} height={7} rx={3.5} fill="#000" />
      </g>
    </svg>
  );
}

export function Presse(props: JeuProps) {
  const { matiere, lang, avatar } = props;
  const t = textes(lang);
  const alea = Math.random;
  const sac = useMemo(() => {
    const visibles = matiere.rules.filter((r) => seVoit(r.unit) && r.items.length);
    // what was missed is printed with its mistake: only then it says something when it is found
    const list = enOrdre(visibles.length ? visibles : matiere.rules, String(Date.now())).flatMap(({ phrase, regle }) => { const e = (phrase.missed || alea() < FAUTES ? epreuveDe(phrase, regle, true, alea) : null) ?? epreuveDe(phrase, regle, false, alea); return e ? [e] : []; });
    // the learner's own sentences come early, and one at a time
    matiere.mine.flatMap((r) => { const e = epreuveAMoi(r); return e ? [e] : []; }).slice(0, 6).forEach((e, i) => list.splice(1 + i * 4, 0, e));
    return new Sac(list);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matiere]);
  const allure = useMemo(() => new Allure(0.15), []);
  const [e, setE] = useState<Epreuve | null>(null);
  const [etape, setEtape] = useState<Etape>('lit');
  const [raye, setRaye] = useState<[number, number] | null>(null);
  const [ecrit, setEcrit] = useState<string | null>(null);
  const [bon, setBon] = useState(false);
  const [mal, setMal] = useState<'propre' | 'rate' | 'mot' | null>(null);
  const [romy, setRomy] = useState<{ face: ExpressionId; act: GestureId | null; take: number }>({ face: 'neutre', act: null, take: 0 });
  const [n, setN] = useState(0);
  const y = useRef(1);
  const w = useRef<{ e: Epreuve | null; etape: Etape }>({ e: null, etape: 'lit' });
  const bande = useRef<HTMLDivElement>(null);
  const feuille = useRef<HTMLDivElement>(null);
  const crayon = useRef<SVGPathElement>(null);
  const jeuRef = useRef<ReturnType<typeof useJeu> | null>(null);
  const passer = useCallback((next: Etape) => { w.current.etape = next; setEtape(next); }, []);

  const suivante = useCallback(() => {
    if (jeuRef.current?.assez(w.current.e !== null)) return;
    const raw = sac.next();
    if (!raw) return;
    // the second time it is not the same picture again: another order, perhaps without the mistake
    const again = raw.phrase && raw.regle ? epreuveDe(raw.phrase, raw.regle, raw.faux !== null, alea) : null;
    const next = again ?? raw;
    y.current = 1.25;
    w.current = { e: next, etape: 'lit' };
    setE(next); setEtape('lit'); setRaye(null); setEcrit(null); setBon(false); setMal(null); setN((x) => x + 1);
  }, [sac, alea]);

  const chose = (x: Epreuve): Chose => ({ id: x.id, memo: x.phrase && x.regle ? memoDe(x.phrase, x.regle, x.vu) : { fr: x.fr, faux: x.vu, tr: x.tr, who: x.moi?.who } });
  const rate = useCallback((why: 'propre' | 'rate' | 'mot') => {
    const j = jeuRef.current;
    const x = w.current.e;
    if (!j || !x || w.current.etape === 'bute' || w.current.etape === 'part') return;
    allure.note(false);
    j.faux(chose(x), { faux: x.faux ? x.mots.slice(x.faux[0], x.faux[1] + 1).join(' ') : '', fr: x.fr, tr: x.tr, regle: x.regle });
    sac.encore(x);
    bruit.faux();
    setMal(why);
    setRomy((r) => ({ face: 'surprise', act: 'oups', take: r.take + 1 }));
    passer('bute');
    j.tenir('carte');
  }, [allure, sac, passer]);
  const reussir = useCallback((points: number) => {
    const j = jeuRef.current;
    const x = w.current.e;
    if (!j || !x) return;
    allure.note(true);
    j.juste(chose(x));
    j.eclat(`+${j.partie.marque(points)}`, 'points');
    bruit.juste(Math.max(0, j.partie.serie - 1));
    setTimeout(bruit.rouleau, 260);
    setRomy((r) => ({ face: 'joie', act: j.partie.serie % 4 === 0 ? 'bravo' : null, take: r.take + 1 }));
    passer('part');
  }, [allure, passer]);

  const tic = useCallback((dt: number, partie: Partie) => {
    const x = w.current.e;
    if (!x) { suivante(); return; }
    const step = w.current.etape;
    if (step === 'part') {
      y.current -= dt * (y.current < 0.9 ? 2.1 : 1.6);
      if (y.current < -0.55) suivante();
    } else if (step === 'lit') {
      const secs = lecture(x) * (1.45 - 0.65 * allure.v);
      y.current -= y.current > 0.86 ? dt * 1.7 : (dt * 0.86) / secs;
      // in the evening the paper waits before the roller
      if (props.soir) y.current = Math.max(0.03, y.current);
      if (y.current <= 0) rate('rate');
    } else if (step === 'choisis') y.current = Math.max(0.12, y.current - dt * 0.02);
    void partie;
  }, [suivante, allure, rate, props.soir]);
  const j = useJeu('coquilles', REGLAGE, props, tic);
  jeuRef.current = j;
  useEffect(() => { if (!w.current.e) suivante(); }, [suivante]);
  const court = j.court;

  // the paper runs, whether or not the clock does
  useEffect(() => {
    let id = 0;
    const paint = () => {
      id = requestAnimationFrame(paint);
      const box = bande.current;
      const el = feuille.current;
      if (!box || !el) return;
      const room = box.clientHeight - el.offsetHeight;
      const top = y.current >= 0 ? y.current * room : y.current * (el.offsetHeight + 40);
      el.style.transform = `translate3d(0, ${top.toFixed(1)}px, 0)`;
      box.style.backgroundPositionY = `${top.toFixed(1)}px`;
    };
    paint();
    return () => cancelAnimationFrame(id);
  }, []);

  const tampon = useCallback(() => {
    const x = w.current.e;
    if (!court || !x || w.current.etape !== 'lit' || y.current > 0.95) return;
    if (x.faux) { rate('rate'); return; }
    bruit.tampon();
    setBon(true);
    reussir(POINTS.bon);
  }, [court, rate, reussir]);
  const biffer = useCallback((from: number, to: number) => {
    const x = w.current.e;
    const jeu = jeuRef.current;
    if (!x || !jeu || w.current.etape !== 'lit') return;
    if (!x.faux) { setRaye([from, to]); rate('propre'); return; }
    const [a, b] = x.faux;
    const hits = Math.min(to, b) - Math.max(from, a) + 1;
    const outside = to - from + 1 - Math.max(0, hits);
    if (hits < 1 || outside > hits + 1) { setRaye([from, to]); rate('mot'); return; }
    setRaye([a, b]);
    if (x.options.length > 1) { jeu.partie.marque(POINTS.trouve); passer('choisis'); return; }
    setEcrit(x.juste);
    reussir(POINTS.trouve + POINTS.juste);
  }, [rate, reussir, passer]);
  const choisir = useCallback((o: string) => {
    const x = w.current.e;
    if (!court || !x || w.current.etape !== 'choisis') return;
    if (o !== x.juste) { rate('mot'); return; }
    setEcrit(o);
    reussir(POINTS.juste);
  }, [court, rate, reussir]);

  // the red pencil: a stroke through a word, or a tap on it
  const pts = useRef<Point[] | null>(null);
  const at = (ev: React.PointerEvent): Point => { const box = (feuille.current as HTMLDivElement).getBoundingClientRect(); return { x: ev.clientX - box.left, y: ev.clientY - box.top }; };
  const poser = (ev: React.PointerEvent<HTMLDivElement>) => {
    if (!court || w.current.etape !== 'lit' || !feuille.current) return;
    ev.currentTarget.setPointerCapture(ev.pointerId);
    pts.current = [at(ev)];
  };
  const tirer = (ev: React.PointerEvent) => {
    if (!pts.current || !crayon.current) return;
    if (pts.current.length === 1) bruit.trait();
    pts.current.push(at(ev));
    crayon.current.setAttribute('d', trace(pts.current));
  };
  const lever = () => {
    const line = pts.current;
    pts.current = null;
    crayon.current?.setAttribute('d', '');
    if (!line || !feuille.current || !court) return;
    const box = feuille.current.getBoundingClientRect();
    const [x1, x2] = [Math.min(...line.map((p) => p.x)), Math.max(...line.map((p) => p.x))];
    const tap = x2 - x1 < 14;
    const cover = Array.from(feuille.current.querySelectorAll<HTMLElement>('[data-mot]')).map((el) => {
      const r = el.getBoundingClientRect();
      const [l, t2, right, b] = [r.left - box.left, r.top - box.top - 9, r.right - box.left, r.bottom - box.top + 9];
      const inside = line.filter((p) => p.y >= t2 && p.y <= b);
      if (!inside.length) return 0;
      const [a, c] = tap ? [line[0].x, line[0].x] : [Math.min(...inside.map((p) => p.x)), Math.max(...inside.map((p) => p.x))];
      if (tap) return a >= l - 3 && a <= right + 3 ? 1 : 0;
      return Math.max(0, Math.min(c, right) - Math.max(a, l)) / (right - l);
    });
    const best = cover.indexOf(Math.max(...cover));
    if (cover[best] < 0.3) return;
    let [from, to] = [best, best];
    while (!tap && cover[from - 1] >= 0.55) from -= 1;
    while (!tap && cover[to + 1] >= 0.55) to += 1;
    biffer(from, to);
  };
  useEffect(() => {
    if (!court) return undefined;
    const key = (ev: KeyboardEvent) => {
      const x = w.current.e;
      if (ev.key === 'Enter' && !(ev.target as HTMLElement).closest?.('button')) { tampon(); return; }
      const i = Number(ev.key) - 1;
      if (w.current.etape === 'choisis' && x?.options[i]) choisir(x.options[i]);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [court, tampon, choisir]);

  return (
    <Cadre j={j} avatar={avatar} muet={props.muet} onSon={props.onSon}>
      <div className="jx-atelier" data-court={court || etape === 'part' || undefined}>
        <div className="jx-bande" ref={bande} onPointerDown={poser} onPointerMove={tirer} onPointerUp={lever} onPointerCancel={() => { pts.current = null; crayon.current?.setAttribute('d', ''); }}>
          {e ? (
            <div className="jx-epreuve" ref={feuille} key={n} data-etape={etape}>
              {e.moi ? <p className="jx-epreuve__moi">{t.aToi(nameOf(e.moi.who))}</p> : null}
              <p className="jx-epreuve__fr" lang="fr">
                {e.mots.map((mot, i) => {
                  const on = raye !== null && i >= raye[0] && i <= raye[1];
                  const first = on && i === raye[0];
                  return (
                    <React.Fragment key={i}>
                      {i ? ' ' : ''}
                      <span data-mot={i} data-raye={on || undefined} role="button" tabIndex={court && etape === 'lit' ? 0 : -1} onKeyDown={(ev) => { if (ev.key === 'Enter') { ev.stopPropagation(); biffer(i, i); } }}>{mot}{first && ecrit ? <em>{ecrit}</em> : null}</span>
                    </React.Fragment>
                  );
                })}
              </p>
              {e.tr ? <small>{e.tr}</small> : null}
              {bon ? <span className="jx-bon" lang="fr">Bon à tirer</span> : null}
              <svg className="jx-crayon" aria-hidden="true"><path ref={crayon} /></svg>
            </div>
          ) : null}
        </div>
        <Machine />
        <div className="jx-etabli">
          <div className="jx-romy" aria-hidden="true"><Acteur who="romy" face={romy.face} act={romy.act} take={romy.take} width={150} crop="bust" avatar={avatar} /></div>
          {etape === 'choisis' && e ? (
            <div className="jx-choix">
              <p>{t.choisis}</p>
              {e.options.map((o) => <button key={o} type="button" lang="fr" onClick={() => choisir(o)}>{o}</button>)}
            </div>
          ) : (
            <button type="button" className="jx-tampon" disabled={!court || etape !== 'lit'} data-bas={bon || undefined} onClick={tampon} aria-label={t.bat}>
              <svg viewBox="0 0 120 92" width={120} height={92} aria-hidden="true"><path d="M44 8q0-8 16-8t16 8q0 9-5 17t-4 21H53q1-13-4-21T44 8Z" fill="#8a5a32" /><path d="M50 7q2-4 9-4" stroke="#b9875a" strokeWidth={4} strokeLinecap="round" fill="none" /><rect x={34} y={44} width={52} height={13} rx={5} fill="#6b4428" /><rect x={8} y={55} width={104} height={24} rx={8} fill="#14110d" /><rect x={12} y={78} width={96} height={12} rx={4} fill="#d8321a" /></svg>
              <b lang="fr">Bon à tirer</b><small>{t.bat}</small>
            </button>
          )}
        </div>
      </div>
      {j.phase === 'arret' && e && mal ? (
        <Explication lang={lang} titre={e.faux ? t.trouve : t.propre} faux={e.faux ? e.vu : null} fr={e.fr} juste={e.faux ? e.juste : undefined} tr={e.tr || undefined} regle={e.faux ? e.regle : null} onSuite={() => { suivante(); j.lacher('carte'); }} />
      ) : null}
      <span className="jx-lu" role="status">{ecrit && e ? e.fr : ''}</span>
    </Cadre>
  );
}
