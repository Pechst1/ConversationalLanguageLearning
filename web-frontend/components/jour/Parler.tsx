/**
 * Le jour · speaking: the round button, and «now you say it». The button opens the microphone, shows
 * that it hears something, stops by itself and hands on what was understood. It always leaves another
 * way: a tap, the keyboard, or «not now».
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';

import { Speaker, serre } from './Bulle';
import { ErreurMicro, Prise } from './micro';
import { mots } from './mots';
import { compris, enLettres } from './oral';
import type { StepOf } from './engine';
import { sound } from './sounds';
import type { Lang, Say } from './types';
import { rejouer } from './voice';

export type Oral = {
  /** a recording as text; `lignes` are the lines on the screen. Rejects when it cannot be done */
  entendre: (blob: Blob, lignes: string[]) => Promise<string>;
  /** not here, not now: nothing more is to be said aloud today */
  taire: () => void;
};

export const IconeMicro = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {on ? <rect x="6.5" y="6.5" width="11" height="11" rx="2.6" fill="currentColor" /> : (
      <>
        <rect x="8.6" y="2.6" width="6.8" height="11.6" rx="3.4" fill="currentColor" />
        <path d="M5.4 11.2a6.6 6.6 0 0 0 13.2 0M12 17.8v3.2" stroke="currentColor" strokeWidth={2.3} strokeLinecap="round" />
      </>
    )}
  </svg>
);

type Etat = 'pret' | 'ouvre' | 'ecoute' | 'lit';
type Ecoute = { oral?: Oral; lang: Lang; lignes?: string[]; max?: number; /** may answer with something to say about it, and the button is there again */ onTexte: (text: string, take: Blob) => string | void };
/** The microphone behind a button, whatever the button looks like: `mots` is what there is to say about it, `null` while it waits. */
export function useMicro({ oral, lang, lignes = [], max, onTexte }: Ecoute) {
  const t = mots(lang);
  const [etat, setEtat] = useState<Etat>('pret');
  const [note, setNote] = useState<string | null>(null);
  const prise = useRef<Prise | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  // leaving the question closes the microphone
  useEffect(() => () => { prise.current?.drop(); prise.current = null; }, []);
  const tap = async () => {
    if (!oral) return;
    if (etat === 'ecoute') { prise.current?.stop(); return; }
    if (etat !== 'pret') return;
    const mine = new Prise(max);
    prise.current = mine;
    const here = () => prise.current === mine;
    setNote(null);
    setEtat('ouvre');
    let said: string | void;
    try {
      const take = await mine.record(() => { if (here()) { sound.tap(); setEtat('ecoute'); } }, (level) => button.current?.style.setProperty('--voix', level.toFixed(2)));
      if (!here()) return;
      setEtat('lit');
      const text = enLettres((await oral.entendre(take, lignes)).trim());
      if (!here()) return;
      said = text ? onTexte(text, take) : t.microRien;
    } catch (error) {
      if (!here()) return;
      const panne = error instanceof ErreurMicro ? error.panne : null;
      const status = (error as { response?: { status?: number } })?.response?.status;
      if (status === 404 || status === 429) { setEtat('pret'); oral.taire(); return; }
      said = panne === 'refus' ? t.microRefus : panne === 'sans' ? t.microSans : panne === 'rien' ? t.microRien : t.microPanne;
    }
    button.current?.style.setProperty('--voix', '0');
    setNote(said || null);
    setEtat('pret');
  };
  /** Never mind: nothing is sent, and what is still on its way is not wanted any more. */
  const drop = useCallback(() => {
    if (!prise.current) return;
    prise.current.drop();
    prise.current = null;
    button.current?.style.setProperty('--voix', '0');
    setNote(null);
    setEtat('pret');
  }, []);
  return { etat, note, tap: () => void tap(), drop, button, mots: etat === 'ecoute' ? t.microEcoute : etat === 'lit' ? t.microLit : note, nom: etat === 'ecoute' ? t.microFini : t.microPret };
}

export function Micro({ row, idle, ...ecoute }: Ecoute & { oral: Oral; /** beside its words, not above them */ row?: boolean; idle?: string }) {
  const { etat, note, tap, button, mots: dit, nom } = useMicro(ecoute);
  return (
    <div className="jr-micro" data-etat={etat} data-row={row || undefined}>
      <button ref={button} type="button" className="jr-micro__b" aria-label={nom} aria-pressed={etat === 'ecoute'} disabled={etat === 'ouvre' || etat === 'lit'} onClick={tap}>
        {etat === 'lit' ? <span className="jr-micro__lit"><i /><i /><i /></span> : <IconeMicro on={etat === 'ecoute'} />}
      </button>
      <p className="jr-micro__mots" role="status" data-note={(etat === 'pret' && note) || undefined}>{dit ?? idle ?? mots(ecoute.lang).microPret}</p>
    </div>
  );
}

/** «Now you»: the line is heard, the learner says it, and sees which words came across. Never a wall: two tries, then on. */
export function Dis({ step, lang, oral, answer, speak }: { step: StepOf<'dis'>; lang: Lang; oral?: Oral; answer: (value: string, aloud?: boolean) => void; speak: (line: Pick<Say, 'who' | 'fr'>) => void }) {
  const t = mots(lang);
  const { line } = step;
  const [take, setTake] = useState<{ heard: string; blob: Blob; n: number } | null>(null);
  const model = useCallback(() => speak({ who: 'toi', fr: line.fr }), [speak, line.fr]);
  useEffect(model, [model]);
  // nobody listens any more: the day goes on
  const over = !oral;
  useEffect(() => { if (over) answer('non'); }, [over, answer]);
  const mine = take ? compris(line.fr.replace(/'/g, '’'), take.heard) : null;
  const all = Boolean(mine?.every((w) => w.ok));
  // it counts as said once half of it has come across
  const said = mine && mine.filter((w) => w.ok).length * 2 >= mine.length ? 'oui' : 'non';
  useEffect(() => {
    if (!all) return undefined;
    sound.right(0);
    const id = setTimeout(() => answer('oui', true), 1300);
    return () => clearTimeout(id);
  }, [all, answer]);
  if (!oral) return null;
  const enough = (take?.n ?? 0) >= 2;
  return (
    <div className="jr-dis">
      <header className="jr-consigne"><p className="jr-label">{all ? t.disOui : take ? t.disPresque : t.dis}</p></header>
      <p className="jr-phrase jr-dis__fr" lang="fr">
        {(mine ?? serre(line.fr).split(' ').map((mot) => ({ mot, ok: null }))).map(({ mot, ok }, i) => (
          <React.Fragment key={i}>{i ? ' ' : ''}{ok === false ? <button type="button" className="jr-dis__mot" onClick={() => speak({ who: 'toi', fr: mot.replace(/[«».,!?…:;]/g, '') })}>{mot}</button> : <span data-ok={ok || undefined}>{mot}</span>}</React.Fragment>
        ))}
      </p>
      <p className="jr-tr">{line[lang]}</p>
      <div className="jr-dis__sons">
        <button type="button" className="jr-ecoute__slow" onClick={model}><Speaker size={18} /> {t.disModele}</button>
        {take ? <button type="button" className="jr-ecoute__slow" onClick={() => void rejouer(take.blob)}><Speaker size={18} /> {t.disMoi}</button> : null}
      </div>
      {all ? <div className="jr-micro" data-etat="compris"><span className="jr-micro__b"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10.5 4 4 8-9" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg></span></div> : null}
      {all || enough ? null : <Micro key={take?.n ?? 0} oral={oral} lang={lang} lignes={[line.fr]} max={12000} idle={take ? t.disEncore : undefined} onTexte={(heard, blob) => setTake({ heard, blob, n: (take?.n ?? 0) + 1 })} />}
      {all ? <div className="jr-foot"><span className="jr-link" /></div> : (
        <div className="jr-foot">
          {enough ? <button type="button" className="jr-go" onClick={() => answer(said, true)}>{t.next}</button>
            : take ? <button type="button" className="jr-link" onClick={() => answer(said, true)}>{t.next}</button>
              : <button type="button" className="jr-link" onClick={oral.taire}>{t.pasMaintenant}</button>}
        </div>
      )}
    </div>
  );
}
