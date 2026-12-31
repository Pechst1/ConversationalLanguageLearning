/**
 * Le jour · what the games have in common: the clock and its bar, the row, whoever is next on the slate, the
 * three seconds before it begins, the pause, and the card that says why. While that card is open the clock stands
 * still: nobody is hurried while they are learning.
 */
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { Acteur } from '../Acteur';
import type { Lang, Version } from '../types';
import { VoisinsContext } from '../voisinage';
import { hush } from '../voice';
import { bruit } from './bruits';
import type { JeuId, Matiere, Regle } from './matiere';
import type { Demande } from './memoire';
import { Arrets, Partie, Registre } from './partie';
import type { Essai, Manque, Raison, Reglage } from './partie';
import { devant, nomDe } from './tableau';
import { TITRES, compte, textes } from './textes';

export type { Manque } from './partie';
export type Fin = { points: number; essais: Essai[]; asked: Demande[]; longue: number; justes: number; manques: Manque[]; /** forms of the verb whose card was shown */ formes?: string[] };
export type JeuProps = {
  matiere: Matiere; lang: Lang; avatar: AvatarConfig | null;
  /** the best so far */
  best: number;
  /** never played: it is shown first how it goes */
  premiere: boolean;
  muet: boolean; onSon: () => void;
  /** the level the story is told at, and the forms of the verb whose card has been shown */
  niveau: Version; vues: string[];
  /** what was said in a recording, as text; without it everything is written */
  entendre?: (take: Blob, lignes: string[]) => Promise<string>;
  onFin: (f: Fin) => void; onQuit: () => void;
  /** the game at the end of a day (journee.ts): so many questions and then it is over, without a clock and without the slate */
  soir?: number;
};
type Phase = 'mode' | 'compte' | 'joue' | 'arret' | 'pause' | 'fini';
type Eclat = { id: number; text: string; tone: 'temps' | 'points' | 'passe' };
/** `memo` is what this becomes if it goes wrong. */
export type Chose = { id: string; memo: Demande['coquille'] };

export const calme = () => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

/** Pictures move at the pace of the screen, but never by more than this at once. */
const PAS_MAX = 0.05;

/** In the evening nobody is hurried: everything that moves takes its time. */
const LENT = 0.75;

export type Jeu = ReturnType<typeof useJeu>;
export function useJeu(jeu: JeuId, reglage: Reglage, { lang, best, premiere, onFin, onQuit, soir }: Pick<JeuProps, 'lang' | 'best' | 'premiere' | 'onFin' | 'onQuit' | 'soir'>, tic: (dt: number, partie: Partie) => void) {
  const partie = useMemo(() => new Partie(reglage, soir), [reglage, soir]);
  const [phase, setPhase] = useState<Phase>(premiere ? 'mode' : 'compte');
  const now = useRef(phase);
  now.current = phase;
  const arrets = useMemo(() => new Arrets(), []);
  const [tenu, setTenu] = useState(false);
  const registre = useMemo(() => new Registre(), []);
  const [eclats, setEclats] = useState<Eclat[]>([]);
  const count = useRef(0);
  const [serie, setSerie] = useState(0);
  const voisins = useContext(VoisinsContext);
  const passe = useRef(soir ? null : devant(jeu, 0, voisins));
  const formes = useRef<string[]>([]);
  const over = useRef(false);
  const go = useRef(tic);
  go.current = tic;

  const eclat = useCallback((text: string, tone: Eclat['tone']) => {
    // neither seconds nor points are won there
    if (soir) return;
    count.current += 1;
    const id = count.current;
    setEclats((all) => [...all.slice(-3), { id, text, tone }]);
    setTimeout(() => setEclats((all) => all.filter((e) => e.id !== id)), tone === 'passe' ? 1900 : 950);
  }, [soir]);
  const finir = useCallback(() => {
    if (over.current) return;
    over.current = true;
    registre.regler();
    hush();
    setPhase('fini');
    bruit.fin();
    setTimeout(() => onFin({ points: Math.floor(partie.points), essais: partie.essais, asked: registre.demandes, longue: partie.longue, justes: partie.justes, manques: registre.manques, formes: formes.current }), 1250);
  }, [onFin, partie, registre]);

  // one loop for everything that moves
  useEffect(() => {
    let id = 0;
    let last = 0;
    let beep = 0;
    const loop = (at: number) => {
      id = requestAnimationFrame(loop);
      const dt = Math.min(PAS_MAX, last ? (at - last) / 1000 : 0);
      last = at;
      if (now.current !== 'joue' || arrets.tenu) return;
      const before = partie.temps;
      partie.tic(dt);
      go.current(soir ? dt * LENT : dt, partie);
      if (partie.temps < 5 && Math.ceil(partie.temps) < Math.ceil(before) && Math.ceil(partie.temps) !== beep && partie.temps > 0) { beep = Math.ceil(partie.temps); bruit.presse(); }
      // somebody on the slate has been passed
      while (passe.current && partie.points >= passe.current.points) {
        if (passe.current.points > best) { eclat(textes(lang).passe(nomDe(passe.current)), 'passe'); bruit.passe(); }
        passe.current = devant(jeu, partie.points, voisins);
      }
      if (partie.finie) finir();
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [partie, arrets, jeu, lang, best, eclat, finir, voisins, soir]);

  const pauser = useCallback(() => {
    if (now.current === 'fini' || now.current === 'mode' || now.current === 'pause') return;
    setPhase('pause');
  }, []);
  // whoever looks away loses nothing
  useEffect(() => {
    const see = () => { if (document.visibilityState === 'hidden') pauser(); };
    document.addEventListener('visibilitychange', see);
    return () => document.removeEventListener('visibilitychange', see);
  }, [pauser]);

  // held while it is still being counted down: the card first, then three, two, one
  const vue: Phase = tenu && (phase === 'joue' || phase === 'compte') ? 'arret' : phase;
  return {
    jeu, lang, best, partie, phase: vue, serie, eclats, eclat, finir, pauser,
    court: vue === 'joue',
    soir,
    /** Before the next question: whether the evening has had enough of them. `faite`: one has just been answered. Without `soir` it never has. */
    assez: useCallback((faite: boolean): boolean => {
      if (!soir) return false;
      if (faite) partie.faites += 1;
      if (partie.faites < soir) return false;
      finir();
      return true;
    }, [soir, partie, finir]),
    /** the card of a form was shown */
    montree: useCallback((f: string) => { formes.current.push(f); }, []),
    partir: useCallback(() => setPhase('compte'), []),
    commencer: useCallback(() => setPhase('joue'), []),
    reprendre: useCallback(() => setPhase('compte'), []),
    /** stops for good, with what is there */
    arreter: useCallback(() => { registre.regler(); if (partie.essais.length) finir(); else onQuit(); }, [partie, registre, finir, onQuit]),
    /** the clock stands still, and goes on: each for its own reason */
    tenir: useCallback((pour: Raison) => { arrets.tenir(pour); setTenu(arrets.tenu); }, [arrets]),
    lacher: useCallback((pour: Raison) => { arrets.lacher(pour); setTenu(arrets.tenu); }, [arrets]),
    /** should the round end before this has been settled, it is done then; null: it is settled */
    suspendre: useCallback((fn: (() => void) | null) => registre.suspendre(fn), [registre]),
    juste: useCallback((c: Chose): number => {
      registre.juste(c.id, c.memo);
      const won = partie.juste(c.id);
      setSerie(partie.serie);
      eclat(`+${Math.max(1, Math.round(won))}\u00a0s`, 'temps');
      return won;
    }, [partie, registre, eclat]),
    /** right, but not alone: it counts neither way */
    aide: useCallback((c: Chose) => partie.aide(c.id), [partie]),
    faux: useCallback((c: Chose, m: Omit<Manque, 'id'>) => {
      registre.faux(c.id, c.memo, m);
      partie.faux(c.id);
      setSerie(0);
    }, [partie, registre]),
  };
}

/** What a rule and its sentence leave behind when they went wrong. */
export const memoDe = (p: { fr: string; tr: string; unit?: string; a: string; w: string; b: string; traps: string[] }, regle: Regle, faux: string): Demande['coquille'] =>
  ({ fr: p.fr, faux, tr: p.tr, unit: p.unit, titre: regle.title, a: p.a, w: p.w, b: p.b, traps: p.traps.slice(0, 2) });

const Trait = ({ d, w = 2.6 }: { d: string; w?: number }) => <path d={d} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
/** The little pictures beside each step of how it goes. */
const SIGNES: Record<string, React.ReactElement> = {
  pousse: <><Trait d="M5 14h18M5 14l4-4M5 14l4 4M23 14l-4-4M23 14l-4 4" /></>,
  fonce: <><Trait d="M14 24V6M7 12l7-7 7 7" /></>,
  temps: <><circle cx={14} cy={15} r={9} fill="none" stroke="currentColor" strokeWidth={2.6} /><Trait d="M14 10v5l3.4 2.4M11.4 3h5.2" /></>,
  raye: <><Trait d="M4 9h20M4 19h13" w={2.2} /><path d="M3 11.5 25 7" stroke="var(--av2-red)" strokeWidth={3.6} strokeLinecap="round" /></>,
  bon: <><Trait d="M10 5.4a4 4 0 0 1 8 0c0 3-2 4.6-2 8.6h6v5H6v-5h6c0-4-2-5.6-2-8.6ZM6 23.6h16" /></>,
  relie: <><circle cx={6.5} cy={20} r={3} fill="currentColor" /><circle cx={13} cy={8} r={3} fill="currentColor" /><circle cx={22} cy={17} r={3} fill="currentColor" /><Trait d="M6.5 20 13 8l9 9" /></>,
  rouleaux: <><rect x={3} y={5} width={6.4} height={18} rx={3} fill="none" stroke="currentColor" strokeWidth={2.4} /><rect x={10.8} y={5} width={6.4} height={18} rx={3} fill="currentColor" /><rect x={18.6} y={5} width={6.4} height={18} rx={3} fill="none" stroke="currentColor" strokeWidth={2.4} /></>,
  saut: <><Trait d="M2 22h7M20 22h6M6 17q8-15 16-3M22 14l1-5M22 14l-5-1" /></>,
  oreille: <><Trait d="M9 11a6 6 0 1 1 11 3.4c-1.6 2.4-3.4 3-3.6 5.6a3.6 3.6 0 0 1-6.6 1.6M12.4 11a2.6 2.6 0 0 1 5 1" /></>,
  plateau: <><Trait d="M3 19h22M7 23h14" /><path d="M8 16h5V9H8Zm7 0q0-5 4-5t4 5Z" fill="currentColor" /></>,
  souffle: <><Trait d="M4 10q5-5 10 0-5 6-10 0ZM17 9h6M17 14h8M17 19h5" /></>,
  pause: <><Trait d="M4 14h3l2-6 3 12 2-6h2" /><Trait d="M20 7v14M24.6 7v14" w={3} /></>,
  fil: <><Trait d="M4 14h20" w={2.2} />{[5, 14, 23].map((x) => <circle key={x} cx={x} cy={14} r={3.6} fill="currentColor" />)}</>,
  loquet: <><rect x={5} y={12} width={18} height={12} rx={3} fill="none" stroke="currentColor" strokeWidth={2.6} /><Trait d="M9 12V9a5 5 0 0 1 10 0v3M14 17v3" /></>,
};
function Mode({ jeu, lang, soir }: { jeu: JeuId; lang: Lang; soir?: number }) {
  const t = textes(lang);
  const pas: Array<[string, string]> = soir ? [...t.mode[jeu].filter(([signe]) => signe !== 'temps').map(([signe, text]): [string, string] => [signe, t.modeSoir[signe] ?? text]), ['fil', t.sansMontre(soir)]] : t.mode[jeu];
  return (
    <ul className="jx-mode">
      {pas.map(([signe, text]) => <li key={signe}><i aria-hidden="true"><svg width={28} height={28} viewBox="0 0 28 28">{SIGNES[signe]}</svg></i><span>{text}</span></li>)}
    </ul>
  );
}

/** 3, 2, 1. */
function Compte({ onZero }: { onZero: () => void }) {
  const [n, setN] = useState(3);
  const done = useRef(onZero);
  done.current = onZero;
  useEffect(() => {
    bruit.compte(n === 0);
    if (n === 0) { done.current(); return undefined; }
    const id = setTimeout(() => setN(n - 1), 620);
    return () => clearTimeout(id);
  }, [n]);
  return n ? <div className="jx-compte" aria-hidden="true"><b key={n}>{n}</b></div> : null;
}

export function Cadre({ j, avatar, muet, onSon, children }: { j: Jeu; avatar: AvatarConfig | null; muet: boolean; onSon: () => void; children: React.ReactNode }) {
  const { jeu, lang, partie, phase, best, soir } = j;
  const t = textes(lang);
  const barre = useRef<HTMLElement>(null);
  const points = useRef<HTMLElement>(null);
  const reste = useRef<HTMLElement>(null);
  const voisins = useContext(VoisinsContext);
  const [cible, setCible] = useState(() => devant(jeu, 0, voisins));
  const { partir, reprendre } = j;
  useEffect(() => {
    if (phase !== 'mode' && phase !== 'pause') return undefined;
    const key = (e: KeyboardEvent) => { if (e.key === 'Enter' && !(e.target as HTMLElement).closest?.('button')) (phase === 'mode' ? partir : reprendre)(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [phase, partir, reprendre]);
  useEffect(() => {
    let id = 0;
    let was = '';
    const paint = () => {
      id = requestAnimationFrame(paint);
      if (barre.current) {
        barre.current.style.transform = `scaleX(${partie.reste.toFixed(3)})`;
        const low = partie.temps < 10 ? '1' : '';
        if (barre.current.dataset.bas !== low) barre.current.dataset.bas = low;
      }
      const text = soir ? `${Math.min(soir, partie.faites)} / ${soir}` : compte(jeu, Math.floor(partie.points));
      if (text === was) return;
      was = text;
      if (points.current) points.current.textContent = text;
      if (soir) return;
      const next = devant(jeu, partie.points, voisins);
      setCible((old) => (old?.id === next?.id ? old : next));
      if (reste.current && next) reste.current.textContent = compte(jeu, next.points - Math.floor(partie.points));
    };
    paint();
    return () => cancelAnimationFrame(id);
  }, [partie, jeu, voisins, soir]);
  return (
    <div className="jx-jeu" data-jeu={jeu} data-phase={phase} data-soir={soir ? '' : undefined}>
      {children}
      <header className="jx-tete">
        <button type="button" className="jx-pause" aria-label={t.pause} onClick={j.pauser}><svg width={18} height={18} viewBox="0 0 18 18" aria-hidden="true"><rect x={3} y={2} width={4} height={14} rx={1.4} fill="currentColor" /><rect x={11} y={2} width={4} height={14} rx={1.4} fill="currentColor" /></svg></button>
        <div className="jx-barre"><i ref={barre} /></div>
        <p className="jx-points"><b ref={points}>{soir ? `0 / ${soir}` : '0'}</b></p>
      </header>
      <div className="jx-sous">
        <p className="jx-serie" data-n={Math.min(5, Math.floor(j.serie / 3))} hidden={j.serie < 2} key={j.serie} aria-label={t.serie(j.serie)}>
          <svg width={13} height={16} viewBox="0 0 13 16" aria-hidden="true"><path d="M7.6 0 1 9h4.2L4 16l8-9.6H7.2Z" fill="currentColor" /></svg><b>{j.serie}</b>{!soir && jeu !== 'canal' && partie.multi > 1 ? <em>×{partie.multi}</em> : null}
        </p>
        {soir ? null : cible ? (
          <p className="jx-cible" key={cible.id} data-vieux={best >= cible.points || undefined}>
            <span className="jr-tete" data-who={cible.who}><Acteur who={cible.who} face="malice" width={34} crop="head" avatar={cible.voisin ? cible.voisin.avatar : avatar} /></span>
            <span><b>{nomDe(cible)}</b> <em ref={reste}>{compte(jeu, cible.points)}</em></span>
          </p>
        ) : <p className="jx-cible"><b>{t.sommet}</b></p>}
      </div>
      <div className="jx-eclats" aria-hidden="true">{j.eclats.map((e) => <span key={e.id} data-tone={e.tone}>{e.text}</span>)}</div>
      {phase === 'compte' ? <Compte onZero={j.commencer} /> : null}
      {phase === 'fini' ? <div className="jx-compte jx-compte--fin"><b>{soir ? t.fini : t.stop}</b></div> : null}
      {phase === 'mode' || phase === 'pause' ? (
        <div className="jx-voile">
          <div className="jx-carton" role="dialog" aria-modal="true" aria-label={phase === 'mode' ? t.regle : t.pause}>
            <p className="jr-label">{phase === 'mode' ? t.regle : t.pause}</p>
            <h2 lang="fr">{TITRES[jeu].fr}</h2>
            <Mode jeu={jeu} lang={lang} soir={j.soir} />
            <button type="button" className="jr-go" onClick={phase === 'mode' ? j.partir : j.reprendre}>{phase === 'mode' ? t.pret : t.reprendre}</button>
            <p className="jx-carton__pied"><button type="button" className="jr-link" onClick={onSon}>{muet ? t.muet : t.ton}</button><button type="button" className="jr-link" onClick={j.arreter}>{t.arreter}</button></p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** A part of a sentence: its words, looked for after the part before it and as whole words first, or just where it is. */
export type Part = string | [number, number];
/** The sentence with the parts that matter marked. */
export function marquer(fr: string, parts: Part[]): React.ReactNode {
  const spans: Array<[number, number]> = [];
  let from = 0;
  const lettre = (x: string | undefined) => Boolean(x && /[a-zà-ÿœæ\d]/i.test(x));
  for (const part of parts) {
    const long = typeof part === 'string' ? part.length : part[1] - part[0];
    // a word too many: in the right sentence there is nothing to look at
    if (long <= 0) continue;
    let at = typeof part === 'string' ? fr.indexOf(part, from) : part[0];
    while (typeof part === 'string' && at >= 0 && (lettre(fr[at - 1]) || lettre(fr[at + part.length])) && fr.indexOf(part, at + 1) >= 0) at = fr.indexOf(part, at + 1);
    if (at < 0) continue;
    const before = spans[spans.length - 1];
    // two parts side by side are one
    if (before && /^[\s-]*$/.test(fr.slice(before[1], at))) before[1] = at + long;
    else spans.push([at, at + long]);
    from = at + long;
  }
  return <>{spans.map(([a, b], i) => <React.Fragment key={a}>{fr.slice(i ? spans[i - 1][1] : 0, a)}<mark>{fr.slice(a, b)}</mark></React.Fragment>)}{fr.slice(spans.length ? spans[spans.length - 1][1] : 0)}</>;
}

/** «falsch» with a line through it, the right sentence, what it means and why. */
export function Explication({ lang, faux, fr, juste, tr, regle, titre, onSuite, children }: { lang: Lang; faux: React.ReactNode; fr: string; /** the part to look at, or the parts, in their order */ juste?: string | Part[]; tr?: string; regle: Regle | null; titre: string; onSuite: () => void; /** one more way out, or something to hear */ children?: React.ReactNode }) {
  const t = textes(lang);
  // a finger that was still playing must not close it
  const [pret, setPret] = useState(false);
  useEffect(() => { const id = setTimeout(() => setPret(true), 380); return () => clearTimeout(id); }, []);
  const suite = useRef(onSuite);
  suite.current = onSuite;
  useEffect(() => {
    if (!pret) return undefined;
    const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { if ((e.target as HTMLElement).closest?.('button')) return; e.preventDefault(); suite.current(); } };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [pret]);
  return (
    <div className="jx-pourquoi" role="alertdialog" aria-label={titre}>
      <p className="jr-label">{titre}</p>
      {faux ? <p className="jx-pourquoi__faux" lang="fr"><s>{faux}</s></p> : null}
      <p className="jx-pourquoi__fr" lang="fr">{marquer(fr, typeof juste === 'string' ? [juste] : juste ?? [])}</p>
      {tr ? <p className="jr-tr">{tr}</p> : null}
      {regle?.card?.rule ? <p className="jx-pourquoi__regle">{regle.card.rule}</p> : regle?.title ? <p className="jx-pourquoi__regle">{regle.title}</p> : null}
      {children}
      <button type="button" className="jr-go" disabled={!pret} onClick={() => onSuite()}>{t.suite}</button>
    </div>
  );
}
