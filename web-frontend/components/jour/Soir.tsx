/**
 * Le jour · the last page of a day, when there is something to tell: somebody at the Mistral says one thing about
 * somebody else in the house. An embarrassing thing is not told but asked about, and both answers look the same: nobody
 * is nudged towards a yes. The way into the house and out of it is here as well (`Chez`).
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { LegalDocumentView } from '@/components/legal/LegalDocumentView';
import type { AvatarConfig } from '@/lib/avatar';

import { Acteur } from './Acteur';
import { Bulle, serre } from './Bulle';
import { Feuille } from './Heft';
import { Scene } from './Scene';
import type { Head } from './Scene';
import { sound } from './sounds';
import type { Lang, Say, Shot } from './types';
import { NOM_MAX, motsVoisins } from './voisinage';
import type { Maisonnee, Ragot, Voisins } from './voisinage';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const rien = () => undefined;
/** Where they stand in the café in the evening; Margaux behind her counter. */
const place = (who: Say['who']): Shot => ({ set: 'mistral', night: true, cast: [who === 'margaux' ? { who, x: 480, behind: true } : { who, x: 300, h: 262 }] });
/** There are no buttons at the top here: on a small phone, which has no notch either, the balloon may use their room. */
const HAUT = -46;

/** Somebody says one line in the café, and under it lies what there is to do. */
export function Comptoir({ line, lang, name, dessus, children }: { line: Say; lang: Lang; /** what this page is called */ name: string; /** a sheet over it */ dessus?: React.ReactNode; children: React.ReactNode }) {
  const area = useRef<HTMLDivElement>(null);
  const task = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(720);
  const [needed, setNeeded] = useState(260);
  useIsoLayoutEffect(() => {
    const read = () => { setTall(area.current?.clientHeight || 720); setNeeded(task.current?.offsetHeight || 260); };
    read();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(read);
    if (area.current) ro.observe(area.current);
    if (task.current) ro.observe(task.current);
    return () => ro.disconnect();
  }, []);
  const covered = Math.min(needed, tall - Math.max(190, tall * 0.3));
  const [shot] = useState(() => place(line.who));
  const [at, setAt] = useState<{ head: Head | null; view: { w: number; h: number } }>({ head: null, view: { w: 390, h: 420 } });
  const onHead = useCallback((head: Head | null, view: { w: number; h: number }) => setAt({ head, view }), []);
  useEffect(() => { area.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className="jr-jour jr-soir" ref={area} role="dialog" aria-modal="true" aria-label={name} tabIndex={-1}>
      <Scene shot={shot} playing={{ [line.who]: { face: line.face } }} speaker={line.who} frame={line.who === 'margaux' ? 'coach' : 'wide'} covered={covered} onHead={onHead} />
      <Bulle line={line} lang={lang} at="head" head={at.head} view={at.view} from={tall < 700 ? HAUT : 0} aide onHold={rien} onResume={rien} onAgain={rien} />
      <section className="jr-panneau" data-up="" style={{ height: covered }}>
        <div className="jr-defile"><div className="jr-tache jr-soir__in" ref={task}>{children}</div></div>
      </section>
      {dessus}
    </div>
  );
}

export function Soir({ ragot, maisonnee, lang, onLeave }: { ragot: Ragot; maisonnee: Maisonnee; lang: Lang; onLeave: () => void }) {
  const t = motsVoisins(lang);
  const [salue, setSalue] = useState(false);
  const { id, told, person, sentence } = ragot;
  const line: Say = { ...ragot.line, who: ragot.who, face: ragot.face };
  const repondre = (yes: boolean) => { sound.tap(); if (id) void maisonnee.permettre(id, yes); onLeave(); };
  return (
    <Comptoir line={line} lang={lang} name={ragot.line[lang]}>
      {told ? (
        <>
          <p>{t.autres}</p>
          <blockquote>{told[lang]}</blockquote>
          <div className="jr-duo"><button type="button" onClick={() => repondre(false)}>{t.entreNous}</button><button type="button" onClick={() => repondre(true)}>{t.raconte}</button></div>
        </>
      ) : (
        <>
          {sentence ? <p className="jr-soir__phrase"><b lang="fr">{serre(sentence.fr)}</b><small>{sentence.tr}</small></p> : null}
          <button type="button" className="jr-go" onClick={onLeave}>{t.suite}</button>
          {ragot.hat && person && id ? (
            salue ? <p className="jr-soir__salue" role="status">{t.chapeauFait(person.name)}</p> : (
              <button type="button" className="jr-link jr-soir__salue" onClick={() => { sound.tap(); setSalue(true); void maisonnee.chapeau(id); }}>
                <span className="jr-tete" data-who="toi"><Acteur who="toi" face="joie" width={36} crop="head" avatar={person.avatar} /></span>{t.chapeau(person.name)}
              </button>
            )
          ) : null}
        </>
      )}
    </Comptoir>
  );
}

/** Moving in, under a name of one's own; for whoever lives here already: another name, or out again. */
export function Chez({ voisins, maisonnee, avatar, lang, onVoisins, onLeave }: { voisins: Voisins; maisonnee: Maisonnee; avatar: AvatarConfig | null; lang: Lang; onVoisins: (v: Voisins) => void; onLeave: () => void }) {
  const t = motsVoisins(lang);
  const [name, setName] = useState(voisins.name);
  const [attend, setAttend] = useState(false);
  const [mal, setMal] = useState<'pris' | 'refuse' | 'panne' | null>(null);
  const [part, setPart] = useState(false);
  const [prive, setPrive] = useState(false);
  const dedans = voisins.joined;
  const entrer = async () => {
    if (attend || !name.trim()) return;
    setAttend(true);
    const v = await maisonnee.entrer(name.trim());
    setAttend(false);
    if (!v || typeof v === 'string') { setMal(v ?? 'panne'); return; }
    onVoisins(v);
    onLeave();
  };
  const partir = async () => {
    setAttend(true);
    const v = await maisonnee.partir();
    setAttend(false);
    if (!v) { setMal('panne'); return; }
    onVoisins(v);
    onLeave();
  };
  const champ = (
    <label className="jr-soir__nom">
      <span className="jr-tete" data-who="toi"><Acteur who="toi" face="joie" width={48} crop="head" avatar={avatar} /></span>
      <span>{t.nom}<input className="jr-champ" value={name} maxLength={NOM_MAX} autoComplete="off" autoCapitalize="words" spellCheck={false} aria-invalid={mal !== null} onChange={(e) => { setName(e.target.value); setMal(null); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void entrer(); } }} /></span>
    </label>
  );
  const alerte = mal ? <p className="jr-soir__mal" role="alert">{t[mal]}</p> : null;
  const titre = dedans ? t.chezToi : t.titre;
  // what was typed is still there after reading
  const texte = prive ? <Feuille title={t.prive} lang={lang} onLeave={() => setPrive(false)}><LegalDocumentView kind="privacy" language={lang} showTitle={false} /></Feuille> : null;
  return (
    <Comptoir line={{ ...(dedans ? t.dedans : t.demande), who: 'margaux', face: 'malice' }} lang={lang} name={titre} dessus={texte}>
      <h2>{titre}</h2>
      {part ? (
        <>
          <p>{t.partirDit}</p>{alerte}
          <div className="jr-duo"><button type="button" disabled={attend} onClick={() => setPart(false)}>{t.partirNon}</button><button type="button" disabled={attend} onClick={() => void partir()}>{t.partirOui}</button></div>
        </>
      ) : (
        <>
          {dedans ? null : <p>{t.dit}</p>}
          <p>{t.voient} <button type="button" className="jr-soir__prive" onClick={() => setPrive(true)}>{t.prive}</button></p>
          {champ}{alerte}
          {dedans ? (
            <>
              <button type="button" className="jr-go" disabled={attend || !name.trim()} onClick={() => void (name.trim() === voisins.name ? onLeave() : entrer())}>{name.trim() === voisins.name ? t.fermer : t.garder}</button>
              <div className="jr-soir__liens">
                {name.trim() === voisins.name ? null : <button type="button" className="jr-link" onClick={onLeave}>{t.fermer}</button>}
                <button type="button" className="jr-link" onClick={() => setPart(true)}>{t.partir}</button>
              </div>
            </>
          ) : (
            <div className="jr-duo"><button type="button" disabled={attend} onClick={onLeave}>{t.non}</button><button type="button" disabled={attend || !name.trim()} onClick={() => void entrer()}>{attend ? t.attend : t.oui}</button></div>
          )}
        </>
      )}
    </Comptoir>
  );
}
