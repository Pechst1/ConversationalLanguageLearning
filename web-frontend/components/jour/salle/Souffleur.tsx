/**
 * Le jour · «Le trou de mémoire»: whole sentences out of one's own head, said or typed. Gus stands on the stage and has
 * forgotten his lines; the learner sits in the prompter's box, sees what he means to say and whispers it to him in
 * French. He says exactly what he is given. The knack: he only hears it when he takes a breath, so the pause has to be
 * hit; until then he fills the silence. After a mistake the clock stands still, the right sentence is there with what was
 * different, and after three others it is asked again. What is said is never judged by its sound.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { ExpressionId, GestureId } from '@/components/cast/vivant/kit';
import { useClavier } from '@/lib/clavier';

import { Acteur } from '../Acteur';
import { Clavier, placer } from '../Clavier';
import { canListen } from '../micro';
import { nameOf } from '../mots';
import { IconeMicro, useMicro } from '../Parler';
import type { Oral } from '../Parler';
import { Atelier } from '../Taches';
import type { Who } from '../types';
import { dire, hush, prepare, readingTime } from '../voice';
import { bruit } from './bruits';
import { Cadre, Explication, marquer, useJeu } from './Cadre';
import type { JeuProps } from './Cadre';
import { Allure } from './partie';
import type { Partie, Reglage } from './partie';
import { MEUBLE, PATIENCE, Repertoire, VOULU, amorce, ecouter } from './repliques';
import type { Avis, Replique } from './repliques';
import { textes } from './textes';
import { Lambrequin, Public, Rideau, Scene, Trappe } from './Theatre';

const REGLAGE: Reglage = { depart: 90, plein: 120, rendu: 32 };
const POINTS = { bien: 50, pile: 35, vite: 35, aide: 10 };
/** He talks for a while and takes a breath: how long both together take, and what part of it is the breath. */
const SOUFFLE = { lent: 4.6, vif: 3.3, pause: 0.3 };
/** One stretch of his talk on the strip, in pixels, and where the needle stands. */
const RUBAN = { long: 210, aiguille: 78 };
/** A thumb is never quite on time. */
const MARGE = 0.03;
/** Below this it is too hard: the first letters are shown. */
const DUR = 0.1;

type Issue = { ok: boolean; dit: string; avis: Avis; n: number };
type Voie = 'dire' | 'ecrire';
/** How somebody would rather do it, for as long as the app is open. */
let prefere: Voie = 'dire';
/** The day on which it was heard that nobody listens any more: the allowance is one of the day (`ear.py`, in UTC). */
let sourd = '';
const aujourdhui = () => new Date().toISOString().slice(0, 10);

const au = <X,>(list: readonly X[]): X => list[Math.floor(Math.random() * list.length) % list.length];

/** His talk as a wave, with a gap where he breathes. */
const Ruban = React.forwardRef<HTMLDivElement>(function Ruban(_props, ref) {
  const { long } = RUBAN;
  const parle = long * (1 - SOUFFLE.pause);
  return (
    <div className="jx-haleine" ref={ref} style={{ width: long * 5, left: RUBAN.aiguille - long }}>
      {[0, 1, 2, 3, 4].map((k) => (
        <svg key={k} width={long} height={34} viewBox={`0 0 ${long} 34`}>
          <rect x={parle + 2} y={3} width={long - parle - 4} height={28} rx={9} className="jx-haleine__pause" />
          {Array.from({ length: 16 }, (_, i) => { const h = 6 + Math.abs(Math.sin(i * 1.9 + k)) * 18; return <rect key={i} x={5 + (i * (parle - 8)) / 16} y={17 - h / 2} width={4.4} height={h} rx={2.2} fill="#f8f3e8" opacity={0.6} />; })}
        </svg>
      ))}
    </div>
  );
});
const Touches = () => <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden="true"><rect x={2} y={5} width={20} height={14} rx={3} fill="none" stroke="currentColor" strokeWidth={2.2} /><path d="M6 9.4h.2M10 9.4h.2M14 9.4h.2M18 9.4h.2M8 14.6h8" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" /></svg>;

export function Souffleur(props: JeuProps) {
  const { matiere, lang, avatar, niveau, muet, entendre } = props;
  const t = textes(lang);
  const roles = useMemo(() => new Repertoire(niveau, matiere, lang), [niveau, matiere, lang]);
  const allure = useMemo(() => new Allure(0.3), []);
  const [r, setR] = useState<Replique>(() => roles.prochaine());
  const [n, setN] = useState(0);
  const [piece, setPiece] = useState(roles.piece);
  const [text, setText] = useState('');
  const [attend, setAttend] = useState(false);
  const [mots, setMots] = useState(false);
  const [issue, setIssue] = useState<Issue | null>(null);
  const [bulle, setBulle] = useState<{ fr: string; tr?: string; ou?: Array<[number, number]>; ton: 'bien' | 'rate' | 'meuble'; k: number } | null>(null);
  const [montre, setMontre] = useState(false);
  const [geste, setGeste] = useState<{ face: ExpressionId; act: GestureId | null; k: number }>({ face: 'neutre', act: null, k: 0 });
  const [grand] = useState(() => (typeof window !== 'undefined' ? window.innerHeight > 760 : true));

  // ---- saying it, or writing it
  const [tu, setTu] = useState(() => sourd === aujourdhui());
  const oral = useMemo<Oral | undefined>(() => (entendre && matiere.aloud !== false && !tu && canListen() ? { entendre, taire: () => { sourd = aujourdhui(); setTu(true); } } : undefined), [entendre, matiere.aloud, tu]);
  const [voie, setVoie] = useState<Voie>(prefere);
  const parle = Boolean(oral) && voie === 'dire';
  const maison = useClavier();
  const field = useRef<HTMLTextAreaElement>(null);

  // ---- his breath
  const root = useRef<HTMLDivElement>(null);
  const ruban = useRef<HTMLDivElement>(null);
  const x = useRef(0.1);
  const silence = useRef(0);
  const depuis = useRef(0);
  const vide = useRef(0);
  const envoi = useRef<(pile: boolean) => void>(() => undefined);
  const attendRef = useRef(false);
  attendRef.current = attend;
  const occupe = useRef(false);
  occupe.current = Boolean(issue);
  const respire = () => { const p = x.current % 1; return p >= 1 - SOUFFLE.pause; };
  const ditQuelqueChose = useCallback((b: Omit<NonNullable<typeof bulle>, 'k'>, ms: number) => {
    setBulle({ ...b, k: performance.now() });
    const mine = b.fr;
    setTimeout(() => setBulle((old) => (old && old.fr === mine ? null : old)), ms);
  }, []);
  const tic = useCallback((dt: number, partie: Partie) => {
    void partie;
    depuis.current += dt;
    if (!occupe.current) silence.current += dt;
    x.current += dt / (SOUFFLE.lent - (SOUFFLE.lent - SOUFFLE.vif) * allure.v);
    if (ruban.current) ruban.current.style.transform = `translate3d(${(-(x.current % 1) * RUBAN.long).toFixed(1)}px, 0, 0)`;
    const now = respire() && !occupe.current ? '1' : '';
    if (root.current && root.current.dataset.pause !== now) root.current.dataset.pause = now;
    if (now && attendRef.current) { attendRef.current = false; envoi.current(false); return; }
    // nobody whispers anything: he does what he can
    if (vide.current < PATIENCE.length && silence.current > PATIENCE[vide.current] && !now) {
      const mot = au(MEUBLE[vide.current]);
      const act = (['reflechit', 'montre', 'salut'] as const)[vide.current];
      vide.current += 1;
      setGeste((g) => ({ face: 'malice', act, k: g.k + 1 }));
      ditQuelqueChose({ fr: mot.fr, tr: mot[lang], ton: 'meuble' }, 2600 + readingTime(mot.fr) * 0.5);
    }
  }, [allure, ditQuelqueChose, lang]);
  const j = useJeu('trou', REGLAGE, props, tic);
  const { court, phase, tenir, lacher } = j;
  const libre = court && !issue;

  const micro = useMicro({ oral, lang, max: 12000, onTexte: (said) => { if (!occupe.current) setText(said); } });
  // while it is being listened to, or written down elsewhere, the clock waits
  const occupeMicro = micro.etat === 'ouvre' || micro.etat === 'lit';
  useEffect(() => { if (occupeMicro) tenir('micro'); else lacher('micro'); }, [occupeMicro, tenir, lacher]);
  // nobody is listened to in a pause, or once it is over
  const { drop: taisToi } = micro;
  useEffect(() => { if (phase === 'pause' || phase === 'fini') taisToi(); }, [phase, taisToi]);

  const chose = (dit: string) => ({ id: r.id, memo: { ...r.memo, faux: r.moi ? r.memo.faux : dit } });
  const { assez } = j;
  const avancer = useCallback(() => {
    if (assez(true)) return;
    setIssue(null); setMontre(false); setText(''); setAttend(false); setMots(false);
    const next = roles.prochaine();
    setR(next); setPiece(roles.piece); setN((k) => k + 1);
    silence.current = 0; vide.current = 0; depuis.current = 0;
    prepare(next.fr);
  }, [roles, assez]);

  /** It was wrong: with the tiles it counts neither way. */
  const compter = (dit: string, avis: Avis) => {
    if (mots) j.aide(chose(dit)); else j.faux(chose(dit), { faux: dit, fr: avis.fr, tr: r.tr, regle: r.regle });
  };
  const livrer = (pile: boolean, dit = text) => {
    if (!libre || !dit.trim() || occupe.current) return;
    occupe.current = true;
    taisToi();
    setAttend(false);
    const avis = ecouter(r, dit);
    setIssue({ ok: avis.ok, dit: dit.trim(), avis, n });
    if (avis.ok) {
      const at = avis.note && avis.word ? avis.fr.toLowerCase().indexOf(avis.word) : -1;
      setGeste((g) => ({ face: 'fier', act: pile ? 'bravo' : 'signature', k: g.k + 1 }));
      ditQuelqueChose({ fr: avis.fr, ou: at >= 0 ? [[at, at + (avis.word as string).length]] : undefined, ton: 'bien' }, Math.max(1900, readingTime(avis.fr)));
      if (mots) {
        j.aide(chose(dit)); j.partie.plus(3); roles.encore(r);
        j.eclat(`+${j.partie.marque(POINTS.aide)}`, 'points');
        bruit.temps();
      } else {
        const vite = Math.max(0, Math.min(1, 1 - (depuis.current - 3 - r.fr.length * 0.16) / 14));
        j.juste(chose(dit));
        j.eclat(`+${j.partie.marque(POINTS.bien + (pile ? POINTS.pile : 0) + POINTS.vite * vite)}`, 'points');
        bruit.juste(Math.max(0, j.partie.serie - 1));
        allure.note(true);
        roles.juste();
      }
      void dire(avis.fr, { good: true, who: 'gus' });
    } else {
      setGeste((g) => ({ face: 'malice', act: 'montre', k: g.k + 1 }));
      ditQuelqueChose({ fr: dit.trim(), ton: 'rate' }, 60000);
      bruit.rire();
      if (!mots) allure.note(false);
      // the clock may run out while they are still laughing
      j.suspendre(() => compter(dit.trim(), avis));
      const mot = au(VOULU);
      setTimeout(() => setBulle((old) => (old?.ton === 'rate' ? { fr: mot.fr, tr: mot[lang], ton: 'rate', k: performance.now() } : old)), 1500);
    }
  };
  envoi.current = (pile) => livrer(pile);
  const souffler = () => {
    if (!libre || !text.trim() || attend) return;
    const p = x.current % 1;
    if (p >= 1 - SOUFFLE.pause - MARGE || p < MARGE) livrer(true);
    else { setAttend(true); bruit.voie(); }
  };
  // right: on with the play; wrong: they laugh, he has meant it, and then it is explained
  useEffect(() => {
    if (!issue || montre || !court) return undefined;
    const id = setTimeout(() => { if (issue.ok) avancer(); else { setMontre(true); tenir('carte'); } }, issue.ok ? 900 : 2600);
    return () => clearTimeout(id);
  }, [issue, montre, court, avancer, tenir]);
  const reprendre = (aussi: boolean) => {
    if (!issue) return;
    hush();
    j.suspendre(null);
    if (aussi) j.aide(chose(issue.dit)); else compter(issue.dit, issue.avis);
    if (aussi) allure.note(true); else roles.encore(r);
    setBulle(null);
    setGeste((g) => ({ face: 'neutre', act: null, k: g.k + 1 }));
    avancer();
    lacher('carte');
  };
  // the right one is heard as well as seen
  const bon = montre && issue ? issue.avis.fr : null;
  useEffect(() => { if (!bon) return undefined; const id = setTimeout(() => { void dire(bon, { good: true, who: 'gus' }); }, 420); return () => clearTimeout(id); }, [bon]);
  useEffect(() => () => hush(), []);
  const ecrit = !parle && !mots;
  useEffect(() => { if (ecrit && court) placer(field.current); }, [ecrit, court, n]);
  const change = (v: Voie) => { taisToi(); prefere = v; setVoie(v); setMots(false); };

  const change2 = (v: string) => { if (!issue) { setText(v); setAttend(false); } };
  const tete = grand ? (parle ? 236 : 176) : parle ? 172 : 122;
  const aMoi = r.moi;
  const humeur = issue ? (issue.ok ? 'bravo' as const : 'rit' as const) : null;
  const dur = !mots && !aMoi && allure.v < DUR;
  const note = parle || !maison ? null : micro.mots;
  return (
    <Cadre j={j} avatar={avatar} muet={muet} onSon={props.onSon}>
      <div className="jx-souffleur" ref={root} data-voie={parle ? 'dire' : 'ecrire'}>
        <div className="jx-theatre" role="img" aria-label={`${t.scene}: ${piece.titre[lang]}`}>
          <Scene piece={piece.id} />
          <Rideau /><Lambrequin />
          {phase === 'mode' ? null : <p className="jx-ecriteau" key={piece.id}><b lang="fr">{piece.titre.fr}</b></p>}
          <div className="jx-gus" data-rate={(issue && !issue.ok) || undefined}><Acteur who="gus" face={geste.face} act={geste.act} take={geste.k} width={tete} crop="bust" avatar={avatar} /></div>
          {bulle ? (
            <div className="jx-bulle jx-bulle--gus" key={bulle.k} data-ton={bulle.ton}><p lang="fr">{bulle.ou ? marquer(bulle.fr, bulle.ou) : bulle.fr}</p>{bulle.tr ? <small>{bulle.tr}</small> : null}</div>
          ) : <div className="jx-bla" aria-hidden="true"><i /><i /><i /></div>}
          <Public humeur={humeur} />
          <div className="jx-trappe" data-attend={attend || undefined}><Trappe /><span><Acteur who="toi" face={attend ? 'malice' : 'neutre'} width={46} crop="head" avatar={avatar} /></span></div>
        </div>
        <div className="jx-rampe" role="img" aria-label={t.rythme}><Ruban ref={ruban} /><b style={{ left: RUBAN.aiguille }} /></div>
        <div className="jx-pupitre">
          <div className="jx-veut">
            <div className="jx-veut__haut"><p className="jr-label" data-moi={Boolean(aMoi) || undefined}>{aMoi ? t.moiDit(nameOf(aMoi.who as Who)) : r.memo.unit && r.regle ? `${t.veutDire} · ${r.regle.title}` : t.veutDire}</p>
            {mots ? null : <button type="button" className="jr-link" disabled={!libre} onClick={() => { taisToi(); setMots(true); hush(); }}>{t.mots}</button>}</div>
            {aMoi ? <p className="jx-veut__fr" lang="fr" key={n}>{aMoi.was}</p> : <p className="jx-veut__tr" key={n}>{r.tr}</p>}
            {dur ? <p className="jx-amorce" lang="fr">{amorce(r.fr)}</p> : null}
          </div>
          {mots ? <div className="jx-mots"><Atelier key={n} fr={r.fr} off={!libre} button={t.souffler} onDone={(said) => livrer(false, said)} /></div> : (
            <form className="jx-champ" onSubmit={(e) => { e.preventDefault(); souffler(); }}>
              {parle && !text ? null : (
                <textarea
                  ref={field} lang="fr" rows={r.fr.length > 30 || parle ? 2 : 1} value={text} className="jr-champ" placeholder={t.champ} aria-label={t.champ} spellCheck={false} autoCorrect="off" autoComplete="off" autoCapitalize="sentences" enterKeyHint="send"
                  inputMode={maison ? 'none' : undefined} maxLength={160} data-attend={attend || undefined} data-mark={issue ? (issue.ok ? 'ok' : 'no') : undefined}
                  onChange={(e) => change2(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); souffler(); } }}
                />
              )}
              {note ? <p className="jx-note" role="status">{note}</p> : null}
              {parle ? (
                <div className="jx-dire" data-pret={Boolean(text) || undefined}>
                  <button type="button" className="jx-rond" onClick={() => change('ecrire')} aria-label={t.ecrire}><Touches /></button>
                  <div className="jr-micro" data-etat={micro.etat}>
                    <button ref={micro.button} type="button" className="jr-micro__b" aria-label={micro.nom} aria-pressed={micro.etat === 'ecoute'} disabled={!court || Boolean(issue) || occupeMicro} onClick={() => { hush(); setText(''); setAttend(false); micro.tap(); }}>
                      {micro.etat === 'lit' ? <span className="jr-micro__lit"><i /><i /><i /></span> : <IconeMicro on={micro.etat === 'ecoute'} />}
                    </button>
                  </div>
                  {text ? <button type="submit" className="jr-go" disabled={!libre || attend}>{attend ? t.attend : t.souffler}</button> : <p className="jx-note" role="status">{micro.mots ?? micro.nom}</p>}
                </div>
              ) : maison ? (
                <Clavier lang={lang} field={field} text={text} phrase max={160} off={false} go={t.souffler} canGo={Boolean(text.trim()) && libre && !attend} onGo={souffler} onText={change2}
                  extra={oral ? { label: micro.etat === 'ecoute' ? micro.nom : t.parler, icon: <IconeMicro on={micro.etat === 'ecoute'} />, onTap: () => { if (!libre && micro.etat !== 'ecoute') return; hush(); micro.tap(); }, etat: micro.etat, bouton: micro.button } : undefined} />
              ) : (
                <div className="jx-envoi">
                  {oral ? <button type="button" className="jx-rond" onClick={() => change('dire')} aria-label={t.parler}><IconeMicro on={false} /></button> : null}
                  <button type="submit" className="jr-go" disabled={!text.trim() || !libre || attend}>{attend ? t.attend : t.souffler}</button>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
      {montre && issue && phase === 'arret' ? (
        <Explication lang={lang} titre={t.ilVoulait} faux={issue.dit} fr={issue.avis.fr} juste={issue.avis.manque} tr={r.tr || undefined} regle={r.regle} onSuite={() => reprendre(false)}>
          <p className="jx-aussi"><button type="button" className="jr-link" onClick={() => reprendre(true)}>{t.aussiBon}</button></p>
        </Explication>
      ) : null}
    </Cadre>
  );
}
