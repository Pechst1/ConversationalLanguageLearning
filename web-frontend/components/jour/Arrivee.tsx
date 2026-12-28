/**
 * Le jour · the way in, before the first episode: the house, the four people one meets every day, how a line is
 * touched, what a day is made of, and where to begin. Nobody has to know anything about the app or about the story.
 * What is said and asked here stands in `script/entree.ts`. It can be skipped, and seen again from the page that
 * explains the app (Aide.tsx).
 */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { Bulle } from './Bulle';
import { shuffled } from './engine';
import { Haut } from './Jour';
import { mots } from './mots';
import { motsEntree } from './motsEntree';
import { Scene } from './Scene';
import type { Head } from './Scene';
import { ESSAI, TONS, VISAGES, niveauDe, suivante } from './script/entree';
import type { Faits, Niveau, Question } from './script/entree';
import { versionDe } from './script';
import { sound, wakeSounds } from './sounds';
import type { Depart } from './source';
import type { Lang, Say, Shot, Version } from './types';
import { hush, say, unlock, warm } from './voice';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const RIEN = {};
const DEHORS: Shot = { set: 'porte', cast: [] };
const CUISINE: Shot = { set: 'odile', cast: [{ who: 'lila', x: 330, act: 'montre' }] };
const COMPTOIR: Shot = { set: 'mistral', cast: [{ who: 'margaux', x: 480, behind: true }] };
const GUS: Shot = { set: 'mistral', cast: [{ who: 'gus', x: 300 }] };
const VERSIONS: Version[] = ['A1', 'A2', 'B1'];
/** Where the lines heard here were recorded: the first episode, three times. */
const PAQUETS = [41, 1, 21];

type Page = 'maison' | number | 'odile' | 'essai' | 'jour' | 'entree' | 'question' | 'depart';
const PAGES: Page[] = ['maison', 0, 1, 2, 3, 'odile', 'essai', 'jour', 'entree', 'question', 'depart'];

export type ArriveeProps = {
  lang: Lang;
  /** what they said about themselves at sign-up, or where they are now */
  dit: Niveau;
  /** only where to begin: somebody wants to know it again */
  niveau?: boolean;
  /** seen again: it does not end in an episode */
  encore?: boolean;
  muted: boolean;
  onMute: () => void;
  onSkip: () => void;
  onFini: (version: Version, depart: Depart) => Promise<void>;
};

export function Arrivee({ lang, dit, niveau, encore, muted, onMute, onSkip, onFini }: ArriveeProps) {
  const t = mots(lang);
  const e = motsEntree(lang);
  const [page, setPage] = useState<Page>(niveau ? 'entree' : 'maison');
  const [faits, setFaits] = useState<Faits>({});
  const [from, setFrom] = useState<Niveau>(dit);
  const [trouve, setTrouve] = useState<Niveau | null>(null);
  const [version, setVersion] = useState<Version>('A2');
  const [touche, setTouche] = useState(false);
  const [attend, setAttend] = useState(false);
  useEffect(() => { PAQUETS.forEach(warm); return () => hush(); }, []);

  const visage = typeof page === 'number' ? VISAGES[page] : null;
  const line: Say | null = visage ? visage.line : page === 'essai' ? ESSAI : page === 'depart' ? TONS[version] : null;
  const shot = visage ? visage.shot : page === 'maison' ? DEHORS : page === 'odile' || page === 'essai' ? CUISINE : page === 'depart' ? GUS : COMPTOIR;
  const take = useRef(0);
  const playing = useMemo(() => {
    if (!line) return RIEN;
    take.current += 1;
    return { [line.who]: { face: line.face, act: line.act ?? null, take: take.current } };
  }, [line]);
  useEffect(() => { if (line && !muted) void say(line); }, [line, muted]);

  const asked = Object.keys(faits).length;
  const q = page === 'question' ? (suivante(from, faits) as Question) : null;
  const aller = (to: Page) => { unlock(); wakeSounds(); hush(); setPage(to); };
  const next = () => aller(PAGES[PAGES.indexOf(page) + 1]);
  const partir = (n: Niveau) => { setTrouve(n); setVersion(versionDe(n)); aller('depart'); };
  const demander = (start: Niveau) => { setFrom(start); aller('question'); };
  const repondre = (right: boolean) => {
    if (!q) return;
    const all = { ...faits, [q.id]: right };
    sound.tap();
    setFaits(all);
    const then = suivante(from, all);
    if (typeof then === 'string') partir(then);
  };
  const finir = () => {
    if (!trouve || attend) return;
    setAttend(true);
    const said = versionDe(trouve) === version;
    const result = asked ? { result: { right: Object.values(faits).filter(Boolean).length, asked } } : {};
    void onFini(version, { level: niveauDe(version, trouve), how: asked && said ? 'check' : 'chosen', ...result });
  };

  // the panel is as high as what stands in it; the rest is the stage
  const area = useRef<HTMLDivElement>(null);
  const task = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(720);
  const [needed, setNeeded] = useState(300);
  useIsoLayoutEffect(() => {
    const read = () => { setTall(area.current?.clientHeight || 720); setNeeded(task.current?.offsetHeight || 300); };
    read();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(read);
    if (area.current) ro.observe(area.current);
    if (task.current) ro.observe(task.current);
    return () => ro.disconnect();
  }, [page, q?.id]);
  const covered = Math.min(needed, tall - Math.max(150, tall * (line ? 0.3 : 0.2)));
  const [head, setHead] = useState<{ head: Head | null; view: { w: number; h: number } }>({ head: null, view: { w: 390, h: 420 } });
  const onHead = useCallback((h: Head | null, view: { w: number; h: number }) => setHead({ head: h, view }), []);
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => { titre.current?.focus({ preventScroll: true }); }, [page, q?.id]);

  const part = page === 'question' ? 0.82 + Math.min(asked, 8) * 0.015 : (PAGES.indexOf(page) + 1) / PAGES.length;
  const options = q ? shuffled([q.ok, ...q.not], q.id) : [];
  return (
    <div className="jr-jour jr-arrivee" ref={area} data-page={page}>
      <Scene shot={shot} playing={playing} speaker={line?.who ?? null} frame={shot === COMPTOIR ? 'coach' : page === 'depart' ? 'talk' : 'wide'} covered={covered} onHead={onHead} />
      <header className="jr-haut">
        <div className="jr-barre" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(part * 100)}><i style={{ width: `${part * 100}%` }} /></div>
        <button type="button" className="jr-rondel" aria-label={muted ? t.soundOn : t.soundOff} onClick={onMute}><Haut on={!muted} /></button>
        <button type="button" className="jr-passer" onClick={onSkip}>{encore ? t.close : e.skip}</button>
      </header>
      {line ? (
        <Bulle key={line.fr} line={line} lang={lang} at={page === 'depart' ? 'side' : 'head'} head={head.head} view={head.view} aide={page !== 'essai'}
          onHold={() => setTouche(true)} onResume={() => undefined} onAgain={(rate) => void say(line, { rate })} />
      ) : null}
      <section className="jr-panneau" data-up="" style={{ height: covered }} aria-live="polite">
        <div className="jr-defile">
          <div className="jr-tache jr-arrivee__in" ref={task} key={q ? q.id : String(page)}>
            {page === 'maison' ? (
              <><h2 ref={titre} tabIndex={-1}>{e.maison}</h2><p>{e.maisonDit}</p><button type="button" className="jr-go" onClick={next}>{e.begin}</button></>
            ) : visage ? (
              <><h2 ref={titre} tabIndex={-1}>{visage.titre[lang]}</h2><p>{visage.dit[lang]}</p><button type="button" className="jr-go" onClick={next}>{e.next}</button></>
            ) : page === 'odile' ? (
              <><h2 ref={titre} tabIndex={-1}>{e.odile}</h2><p>{e.odileDit}</p><button type="button" className="jr-go" onClick={next}>{e.next}</button></>
            ) : page === 'essai' ? (
              <><h2 ref={titre} tabIndex={-1}>{e.essai}</h2><p role="status">{touche ? e.essaiOui : e.essaiDit}</p>{touche ? <button type="button" className="jr-go" onClick={next}>{e.next}</button> : <button type="button" className="jr-link" onClick={next}>{e.next}</button>}</>
            ) : page === 'jour' ? (
              <>
                <h2 ref={titre} tabIndex={-1}>{e.jour}</h2>
                <ol className="jr-etapes">{e.jourDit.map(([what, how], i) => <li key={what}><i aria-hidden="true">{i + 1}</i><div><strong>{what}</strong><p>{how}</p></div></li>)}</ol>
                <p>{e.jourFin}</p>
                <button type="button" className="jr-go" onClick={next}>{e.next}</button>
              </>
            ) : page === 'entree' ? (
              <>
                <h2 ref={titre} tabIndex={-1}>{e.entree}</h2>
                <p>{dit === 'A1' && !niveau ? e.entreeZero : e.entreeDit}</p>
                {dit === 'A1' && !niveau ? (
                  <><button type="button" className="jr-go" onClick={() => partir('A1')}>{e.zero}</button><button type="button" className="jr-link" onClick={() => demander('A2')}>{e.some}</button></>
                ) : (
                  <><button type="button" className="jr-go" onClick={() => demander(dit)}>{e.check}</button><button type="button" className="jr-link" onClick={() => partir(dit)}>{e.without}</button></>
                )}
              </>
            ) : q ? (
              <>
                <p className="jr-label">{e.question(asked + 1)}</p>
                <h2 ref={titre} tabIndex={-1} className="jr-arrivee__q">{e[q.but]}</h2>
                <p className="jr-arrivee__fr" lang="fr">{q.fr.split('…').map((s, i) => <React.Fragment key={i}>{i ? <span className="jr-trou" aria-label="…">&nbsp;</span> : null}{s}</React.Fragment>)}</p>
                <div className="jr-opts">
                  {options.map((o) => {
                    const text = typeof o === 'string' ? o : o[lang];
                    return <button key={text} type="button" className="jr-opt" data-fr={typeof o === 'string' || undefined} lang={typeof o === 'string' ? 'fr' : undefined} onClick={() => repondre(o === q.ok)}>{text}</button>;
                  })}
                </div>
                <button type="button" className="jr-link" onClick={() => repondre(false)}>{e.dunno}</button>
              </>
            ) : trouve ? (
              <>
                <h2 ref={titre} tabIndex={-1}>{e.depart(niveauDe(version, trouve))}</h2>
                <p>{asked ? e.departCheck : e.departSaid}</p>
                <div className="jr-tons" role="group" aria-label={t.told}>
                  {VERSIONS.map((v) => <button key={v} type="button" className="jr-opt" aria-pressed={v === version} onClick={() => { unlock(); setVersion(v); }}><b>{e.ton[v]}</b><span lang="fr">{TONS[v].fr}</span></button>)}
                </div>
                {version === 'A1' ? <p className="jr-tr">{e.departA1}</p> : version === 'B1' && niveauDe(version, trouve) !== 'B1' ? <p className="jr-tr">{e.departHaut(trouve)}</p> : null}
                <button type="button" className="jr-go" disabled={attend} onClick={finir}>{attend ? e.wait : encore ? e.back : e.go}</button>
              </>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
