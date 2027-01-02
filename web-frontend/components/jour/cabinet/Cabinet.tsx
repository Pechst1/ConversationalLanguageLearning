/**
 * Le cabinet · one journey: its sheet with the question and the levels, the chapter itself (played like a day, Jour.tsx),
 * and afterwards what one can do now and what the next level still hides.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { Acteur } from '../Acteur';
import { Croix, Jour } from '../Jour';
import { Coche } from '../Marques';
import { Cran, Pratique } from '../pratique';
import type { Ronde } from '../pratique';
import type { Crew } from '../regie';
import type { Source } from '../source';
import type { Day, Lang } from '../types';
import { prepare, unlock } from '../voice';
import { IMAGES } from './images';
import { cle, conseil, ecrits, ouvert, prochain, reprise, suivant, telephone, trouvees } from './niveaux';
import type { Memoire, Tiroir } from './niveaux';
import { Dos } from './SceneTableau';
import { Vignette } from './Papiers';
import { TEXTES } from './textes';
import type { Chapitre, Fassung, ImageId, Niveau, Voyage } from './types';

export type CabinetProps = {
  voyage: Voyage; lang: Lang; avatar: AvatarConfig | null; source: Source; niveau?: string | null; tiroir?: Tiroir;
  judge?: Crew['judge']; muted: boolean; onMute: () => void; onLeave?: () => void; /** straight in */ tout?: Niveau | null; from?: number; /** the chapter to open at */ chapitre?: string | null; children?: React.ReactNode;
};
/** Without anybody to answer live, the written answers are the whole talk, and nobody is told that an AI speaks. */
const ecrite = (day: Day): Day => ({ ...day, steps: day.steps.map((s) => (s.do === 'free' ? { ...s, talk: undefined } : s)) });
type Partie = { chapitre: Chapitre; niveau: Niveau; from: number; run: number };

export function Cabinet({ voyage, lang, avatar, source, niveau, tiroir = telephone, judge, muted, onMute, onLeave, tout, from = 0, chapitre, children }: CabinetProps) {
  const [memoire, setMemoire] = useState<Memoire>(() => tiroir.lire());
  const m = useRef(memoire);
  const note = useCallback((change: (x: Memoire) => Memoire) => { m.current = change(m.current); setMemoire(m.current); tiroir.ecrire(m.current); }, [tiroir]);
  const [ici, setIci] = useState<Chapitre>(() => voyage.chapitres.find((c) => c.id === chapitre) ?? ouvert(voyage, memoire));
  const [partie, setPartie] = useState<Partie | null>(tout ? { chapitre: ici, niveau: tout, from, run: 1 } : null);
  const fassung = partie ? (partie.chapitre.niveaux[partie.niveau] as Fassung) : null;

  const live = Boolean(judge);
  const jour = useMemo(() => fassung && (live ? fassung.day : ecrite(fassung.day)), [fassung, live]);
  const ronde = useRef<Promise<Ronde | null>>(Promise.resolve(null));
  useEffect(() => { if (fassung) ronde.current = source.open(fassung.day, lang).catch(() => null); }, [partie?.run, fassung, source, lang]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cran = useMemo(() => new Cran(), [partie?.run]);
  const practice = async () => {
    const r = await ronde.current;
    if (!r || r.done) return null;
    [...r.words, ...r.check].forEach((w) => prepare(w.fr));
    return new Pratique(r, { cran, file: (reponse, verite) => source.file(r, reponse, verite) });
  };
  const joue = (c: Chapitre, n: Niveau) => { unlock(); setIci(c); setPartie((p) => ({ chapitre: c, niveau: n, from: reprise(c, n, m.current), run: (p?.run ?? 0) + 1 })); };

  if (partie && fassung) {
    const id = cle(partie.chapitre, partie.niveau);
    return (
      <Jour
        key={partie.run} day={jour as Day} lang={lang} avatar={avatar} from={partie.from} chosen={memoire.chosen} said={memoire.dit} judge={judge} practice={practice} cran={cran} muted={muted} onMute={onMute}
        choose={(key, value) => note((x) => ({ ...x, chosen: { ...x.chosen, [key]: value } }))}
        keep={(key, text) => note((x) => ({ ...x, dit: { ...x.dit, [key]: text } }))}
        onAt={(step) => note((x) => ({ ...x, at: { ...x.at, [id]: step } }))}
        onDone={() => { note((x) => ({ ...x, fait: { ...x.fait, [id]: new Date().toISOString() }, at: { ...x.at, [id]: 0 } })); void ronde.current.then((r) => source.finish(r)).catch(() => null); }}
        onLeave={() => setPartie(null)}
        after={<Apres chapitre={partie.chapitre} niveau={partie.niveau} autre={prochain(voyage, partie.chapitre, partie.niveau, memoire)} lang={lang} onJoue={joue} onLeave={() => setPartie(null)} />}
      />
    );
  }
  return <Reise voyage={voyage} chapitre={ici} onChapitre={setIci} memoire={memoire} niveau={niveau} lang={lang} avatar={avatar} onJoue={joue} onLeave={onLeave}>{live ? null : <p className="jr-tr">{TEXTES[lang].sansIA}</p>}{children}</Reise>;
}

function Reise({ voyage, chapitre: c, onChapitre, memoire, niveau, lang, avatar, onJoue, onLeave, children }: { voyage: Voyage; chapitre: Chapitre; onChapitre: (c: Chapitre) => void; memoire: Memoire; niveau?: string | null; lang: Lang; avatar: AvatarConfig | null; onJoue: (c: Chapitre, n: Niveau) => void; onLeave?: () => void; children?: React.ReactNode }) {
  const t = TEXTES[lang];
  const mien = conseil(c, niveau);
  return (
    <div className="cb-reise">
      <div className="cb-reise__in">
        <div className="cb-reise__image">
          <Vignette key={c.id} image={c.image.id} vue={c.image.vue} />
          {onLeave ? <button type="button" className="jr-rondel" aria-label={t.fermer} onClick={onLeave}><Croix /></button> : null}
          <div className="cb-reise__titre"><p className="jr-label" lang="fr">{voyage.titre.fr} · {c.titre.fr}</p><h1 lang="fr">{c.question.fr}</h1></div>
        </div>
        <div className="cb-reise__corps">
          {voyage.chapitres.length > 1 ? (
            <div className="cb-chapitres" role="group" aria-label={t.chapitres}>
              {voyage.chapitres.map((x) => <button key={x.id} type="button" aria-pressed={x === c} data-fait={ecrits(x).some((n) => memoire.fait[cle(x, n)]) || undefined} onClick={() => onChapitre(x)}><b>{x.n}</b><span lang="fr">{x.titre.fr}</span></button>)}
            </div>
          ) : null}
          <div className="cb-reise__hote"><Acteur who={voyage.qui} face={voyage.face} width={74} crop="head" avatar={avatar} /><p>{c.dit[lang]}</p></div>
          <h2>{t.choisis}</h2>
          {ecrits(c).map((n) => {
            const f = c.niveaux[n] as Fassung;
            const fait = Boolean(memoire.fait[cle(c, n)]);
            const on = reprise(c, n, memoire) > 0;
            return (
              <button key={n} type="button" className="cb-niveau" data-fait={fait || undefined} onClick={() => onJoue(c, n)}>
                <b>{n}</b><strong lang="fr">{f.day.title.fr}</strong><span>{f.neuf[lang]}</span>
                <em>{niveau && n === mien ? <i>{t.recommande} · </i> : null}{on ? `${t.reprends} · ` : fait ? `${t.joue} · ` : ''}{t.minutes(f.minutes)}</em>
              </button>
            );
          })}
          <Trouvailles key={c.id} chapitre={c} memoire={memoire} lang={lang} />
          {children}
          <details className="cb-sources">
            <summary>{t.plus}</summary>
            <ul>{c.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.titre}</a><br />{s.dit[lang]}</li>)}</ul>
          </details>
        </div>
      </div>
    </div>
  );
}

/** What was found so far, and the empty frames of what was not. */
function Trouvailles({ chapitre, memoire, lang }: { chapitre: Chapitre; memoire: Memoire; lang: Lang }) {
  const t = TEXTES[lang];
  const [dos, setDos] = useState<ImageId | null>(null);
  const tout = trouvees(chapitre, memoire);
  const n = tout.filter((x) => x.fait).reduce((s, x) => s + x.fassung.trouvailles.length, 0);
  return (
    <section>
      <h2>{t.trouve} {n} / {tout.reduce((s, x) => s + x.fassung.trouvailles.length, 0)}</h2>
      <ul className="cb-trouvailles">
        {tout.flatMap(({ niveau, fassung, fait }) => fassung.trouvailles.map((x) => (
          <li key={`${niveau}${x.id}`}>
            {fait ? (
              <button type="button" onClick={() => x.image && setDos(x.image)}>{x.image ? <Vignette image={x.image} vue={x.vue ?? [50, 50, 1]} /> : null}<span lang="fr">{x.titre.fr}</span><small>{IMAGES[x.image as ImageId]?.date}</small></button>
            ) : <div><span className="cb-vignette cb-vignette--vide" aria-hidden="true">?</span><small>{niveau}</small></div>}
          </li>
        )))}
      </ul>
      {dos ? <Dos image={dos} lang={lang} onFermer={() => setDos(null)} /> : null}
    </section>
  );
}

function Apres({ chapitre: c, niveau, autre, lang, onJoue, onLeave }: { chapitre: Chapitre; niveau: Niveau; /** the next chapter, at this level */ autre: Chapitre | null; lang: Lang; onJoue: (c: Chapitre, n: Niveau) => void; onLeave: () => void }) {
  const t = TEXTES[lang];
  const fassung = c.niveaux[niveau] as Fassung;
  const suite = suivant(c, niveau);
  const next = suite ? (c.niveaux[suite] as Fassung) : null;
  return (
    <div className="cb-apres">
      <div>
        <p className="jr-label" lang="fr">{c.titre.fr} · {niveau}</p>
        <h1>{t.sais}</h1>
        <ul className="cb-sais">{fassung.sais.map((s) => <li key={s.fr}><Coche />{s[lang]}<span lang="fr">{s.fr}</span></li>)}</ul>
        <h2 className="jr-label">{t.trouve}</h2>
        <ul className="cb-trouvailles">{fassung.trouvailles.map((x) => <li key={x.id}><div>{x.image ? <Vignette image={x.image} vue={x.vue ?? [50, 50, 1]} /> : null}<span lang="fr">{x.titre.fr}</span></div></li>)}</ul>
        {autre ? <button type="button" className="jr-go cb-prochain" onClick={() => onJoue(autre, niveau)}><small>{t.prochain}</small><span lang="fr">{autre.question.fr}</span></button> : null}
        {next && suite ? <p className="cb-suivant"><b>{t.suivant(suite)}</b>{next.neuf[lang]}</p> : null}
        {next && suite ? <button type="button" className="jr-go" data-tone={autre ? 'calme' : undefined} onClick={() => onJoue(c, suite)}>{suite}: <span lang="fr">{next.day.title.fr}</span></button> : null}
        <button type="button" className={next || autre ? 'jr-link' : 'jr-go'} onClick={onLeave}>{t.fini}</button>
      </div>
    </div>
  );
}
