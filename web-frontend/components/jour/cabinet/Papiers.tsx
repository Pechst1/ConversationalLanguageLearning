/** Le cabinet · the papers on the table: small ones to tap, and the one that is open to be read. */
import React, { useState } from 'react';

import { serre } from '../Bulle';
import { useTaille } from '../mouvement/commun';
import { sound } from '../sounds';
import type { Lang } from '../types';
import { Feuille } from './Feuille';
import { IMAGES } from './images';
import { Toile, cadre } from './SceneTableau';
import { TEXTES } from './textes';
import type { ImageId, Papier } from './types';

/** `onOuvre` and `onFerme` hold and release whoever is talking; with `pose` the open paper can be laid on the table. */
export function Papiers({ pieces, lang, vus, onOuvre, onFerme, pose }: { pieces: Papier[]; lang: Lang; vus: string[]; onOuvre: (id: string) => void; onFerme: () => void; pose?: { dit: string; pris: string[]; faire: (id: string) => void } | null }) {
  const t = TEXTES[lang];
  const [ouvert, setOuvert] = useState<string | null>(null);
  const doc = pieces.find((p) => p.id === ouvert);
  const fermer = () => { setOuvert(null); onFerme(); };
  const date = doc?.image ? IMAGES[doc.image].date : doc?.an ?? '1789';
  return (
    <>
      <div className="cb-pieces" role="group" aria-label={t.documents}>
        {pieces.map((p) => (
          <button key={p.id} type="button" className="cb-doc" data-doc={p.id} data-vu={vus.includes(p.id) || undefined} data-mark={pose?.pris.includes(p.id) ? 'out' : undefined} onClick={(e) => { e.stopPropagation(); setOuvert(p.id); onOuvre(p.id); sound.tap(); }}>
            <span className="cb-doc__img">{p.image ? <Vignette image={p.image} vue={p.vue} /> : <Lettre />}</span><span lang="fr">{p.nom.fr}</span>
          </button>
        ))}
        {vus.length ? null : <p>{t.ouvre}</p>}
      </div>
      {doc ? (
        <Feuille nom={doc.nom[lang]} lecture onFermer={fermer}>
            {doc.image ? <div className="cb-lecture__img"><Vignette image={doc.image} vue={[doc.vue[0], doc.vue[1], Math.min(doc.vue[2], 1.14)]} /></div> : null}
            <p className="jr-label">{doc.nom[lang]}{doc.nom[lang].includes(date) ? '' : ` · ${date}`}{doc.resume ? ` · ${t.resume}` : ''}</p>
            <p className="cb-lecture__fr" lang="fr">{serre(doc.lit.fr)}</p>
            <details><summary>{lang === 'de' ? 'Auf Deutsch' : 'In English'}</summary><p>{doc.lit[lang]}</p></details>
            {pose && !pose.pris.includes(doc.id) ? <button type="button" className="jr-go cb-pose-la" onClick={() => { fermer(); pose.faire(doc.id); }}>{pose.dit}</button> : null}
            <button type="button" className="jr-go cb-ferme" data-tone="calme" onClick={fermer}>{t.fermer}</button>
        </Feuille>
      ) : null}
    </>
  );
}
/** A paper of which there is no picture here: it is known from print only. */
const Lettre = () => <svg className="cb-lettre" viewBox="0 0 120 74" aria-hidden="true"><rect width="120" height="74" fill="#d8c49a" /><path d="M22,10 H98 V74 H22 Z" fill="#f7efdb" /><path d="M32,24 H88 M32,34 H84 M32,44 H88 M32,54 H70" stroke="#8a7a5c" strokeWidth="3" strokeLinecap="round" /></svg>;
/** One corner of a picture, as large as its box. */
export function Vignette({ image, vue }: { image: ImageId; vue: [number, number, number] }) {
  const [ref, taille] = useTaille<HTMLSpanElement>();
  return <span className="cb-vignette" ref={ref}>{taille.w ? <Toile image={image} camera={cadre(vue, IMAGES[image], taille, false)} vif /> : null}</span>;
}
