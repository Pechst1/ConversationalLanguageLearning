/**
 * Le cabinet · what can be said, and how surely. A claim lies on the table; the papers can be opened; then it gets one of
 * four stamps. What carries a claim is looked up, never known by heart.
 */
import React, { useCallback, useState } from 'react';

import { sound } from '../sounds';
import type { Lang } from '../types';
import { useTaille } from '../mouvement/commun';
import { ESSAIS, useDeroule } from './deroule';
import type { Conteur, PieceProps } from './deroule';
import { Feuille } from './Feuille';
import { IMAGES } from './images';
import { Toile, cadre } from './SceneTableau';
import { CACHETS, TEXTES } from './textes';
import type { Cachet, ImageId, Tampons } from './types';

type Cas = Tampons['cas'][number] & { t: 'cas' };
type Temps = { t: 'dit'; line: Tampons['line']; avec?: never } | (Cas & { avec?: never });

export function SceneTampons({ piece, ...props }: PieceProps & { piece: Tampons }) {
  const { lang } = props;
  const t = TEXTES[lang];
  const [cas, setCas] = useState<Cas | null>(null);
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [vus, setVus] = useState<string[]>([]);
  const [mis, setMis] = useState<{ cachet: Cachet; etat: 'oui' | 'non' } | null>(null);
  const [faits, setFaits] = useState<Array<{ fr: string; cachet: Cachet }>>([]);
  const avec = useCallback(() => undefined, []);

  const propre = async (x: Cas, c: Conteur) => {
    setCas(x); setMis(null); setVus([]);
    await c.parole.dit(x.dit);
    const pris: Cachet[] = [];
    for (let n = 0; ; n += 1) {
      c.tache({ quoi: 'autre', node: <Cachets key={n} ask={piece.ask[lang]} cachets={piece.cachets} pris={pris} montre={n >= ESSAIS ? x.ok : undefined} lang={lang} onPick={(k) => poser.current(k)} /> });
      const cachet = await c.attendre() as Cachet;
      if (!c.ici()) return;
      c.tache(null);
      const ok = cachet === x.ok;
      setMis({ cachet, etat: ok ? 'oui' : 'non' });
      if (!n) c.essai(ok); else if (ok) sound.right(0); else sound.wrong();
      await c.parole.dit(ok ? x.re : x.rate?.[cachet] ?? { ...x.re, fr: 'Relis les documents. Qui le dit ? Et qui l’a vu ?', de: 'Lies die Papiere noch mal. Wer sagt es? Und wer hat es gesehen?', en: 'Read the papers again. Who says so? And who saw it?' });
      if (!c.ici()) return;
      if (ok) break;
      pris.push(cachet);
      setMis(null);
    }
    setFaits((v) => [...v, { fr: x.dit.fr, cachet: x.ok }]);
    c.tache({ quoi: 'autre', node: <div className="jr-tache"><p className="cb-why">{x.why[lang]}</p><button type="button" className="jr-go" onClick={() => poser.current('')}>{t.suite}</button></div> });
    await c.attendre();
    c.tache(null);
  };
  const temps: Temps[] = React.useMemo(() => [{ t: 'dit', line: piece.line }, ...piece.cas.map((k): Temps => ({ ...k, t: 'cas' }))], [piece]);
  const { panneau, parole, occupe, passer, donner } = useDeroule<Cas & { avec?: never }, never>(temps as never, props, { avec: avec as never, propre });
  const poser = React.useRef(donner);
  poser.current = donner;
  const doc = piece.pieces.find((p) => p.id === ouvert);
  const fermer = () => { setOuvert(null); parole.resume(); };
  return (
    <div className="mv" data-scene="tampons" onClick={() => { if (!occupe) passer(); }}>
      <div className="cb-scene cb-bureau">
        {cas ? (
          <article className="cb-fiche" key={cas.dit.fr}>
            <p lang="fr">{cas.dit.fr.replace(/^«\s*|\s*»$/g, '')}</p>
            {mis ? <b className="cb-cachet" data-cachet={mis.cachet} data-etat={mis.etat} lang="fr">{CACHETS[mis.cachet]}</b> : null}
          </article>
        ) : null}
        {cas ? (
          <div className="cb-pieces" role="group" aria-label={t.documents}>
            {piece.pieces.filter((p) => cas.pieces.includes(p.id)).map((p) => (
              <button key={p.id} type="button" className="cb-doc" data-vu={vus.includes(p.id) || undefined} onClick={(e) => { e.stopPropagation(); parole.hold(); setOuvert(p.id); setVus((v) => [...v, p.id]); sound.tap(); }}>
                <span className="cb-doc__img">{p.image ? <Vignette image={p.image} vue={p.vue} /> : <Lettre />}</span><span lang="fr">{p.nom.fr}</span>
              </button>
            ))}
            {vus.length ? null : <p>{t.ouvre}</p>}
          </div>
        ) : faits.length ? null : <div className="cb-vide" aria-hidden="true">{piece.cachets.map((k) => <b key={k} className="cb-cachet" data-cachet={k}>{CACHETS[k]}</b>)}</div>}
      </div>
      {panneau}
      {doc ? (
        <Feuille nom={doc.nom[lang]} lecture onFermer={fermer}>
            {doc.image ? <div className="cb-lecture__img"><Vignette image={doc.image} vue={[doc.vue[0], doc.vue[1], Math.min(doc.vue[2], 1.14)]} /></div> : null}
            <p className="jr-label">{doc.nom[lang]} · {doc.image ? IMAGES[doc.image].date : '1789'}{doc.resume ? ` · ${t.resume}` : ''}</p>
            <p className="cb-lecture__fr" lang="fr">{doc.lit.fr}</p>
            <details><summary>{lang === 'de' ? 'Auf Deutsch' : 'In English'}</summary><p>{doc.lit[lang]}</p></details>
            <button type="button" className="jr-go" data-tone="calme" onClick={fermer}>{t.fermer}</button>
        </Feuille>
      ) : null}
    </div>
  );
}
/** A paper of which there is no picture here: his report is known from print only. */
const Lettre = () => <svg className="cb-lettre" viewBox="0 0 120 74" aria-hidden="true"><rect width="120" height="74" fill="#d8c49a" /><path d="M22,10 H98 V74 H22 Z" fill="#f7efdb" /><path d="M32,24 H88 M32,34 H84 M32,44 H88 M32,54 H70" stroke="#8a7a5c" strokeWidth="3" strokeLinecap="round" /></svg>;
/** One corner of a picture, as large as its box. */
export function Vignette({ image, vue }: { image: ImageId; vue: [number, number, number] }) {
  const [ref, taille] = useTaille<HTMLSpanElement>();
  return <span className="cb-vignette" ref={ref}>{taille.w ? <Toile image={image} camera={cadre(vue, IMAGES[image], taille, false)} vif /> : null}</span>;
}
function Cachets({ ask, cachets, pris, montre, lang, onPick }: { ask: string; cachets: Cachet[]; pris: Cachet[]; montre?: Cachet; lang: Lang; onPick: (k: Cachet) => void }) {
  return (
    <div className="jr-tache">
      <header className="jr-consigne"><h2>{ask}</h2></header>
      <div className="cb-tampons">
        {cachets.map((k) => <button key={k} type="button" data-cachet={k} data-mark={pris.includes(k) ? 'out' : montre === k ? 'ok' : undefined} disabled={pris.includes(k)} onClick={() => onPick(k)}><b lang="fr">{CACHETS[k]}</b><small>{TEXTES[lang].cachet[k]}</small></button>)}
      </div>
    </div>
  );
}
