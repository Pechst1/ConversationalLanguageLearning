/**
 * Le cabinet · what can be said, and how surely. A claim lies on the table; the papers can be opened; then it gets one of
 * four stamps. What carries a claim is looked up, never known by heart.
 */
import React, { useCallback, useState } from 'react';

import { serre } from '../Bulle';
import { sound } from '../sounds';
import type { Lang } from '../types';
import { ESSAIS, useDeroule } from './deroule';
import type { Conteur, PieceProps } from './deroule';
import { Papiers } from './Papiers';
import { CACHETS, TEXTES } from './textes';
import type { Cachet, Tampons } from './types';

type Cas = Tampons['cas'][number] & { t: 'cas' };
type Temps = { t: 'dit'; line: Tampons['line']; avec?: never } | (Cas & { avec?: never });

export function SceneTampons({ piece, ...props }: PieceProps & { piece: Tampons }) {
  const { lang } = props;
  const t = TEXTES[lang];
  const [cas, setCas] = useState<Cas | null>(null);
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
  return (
    <div className="mv" data-scene="tampons" onClick={() => { if (!occupe) passer(); }}>
      <div className="cb-scene cb-bureau">
        {cas ? (
          <article className="cb-fiche" key={cas.dit.fr}>
            <p lang="fr">{serre(cas.dit.fr.replace(/^«\s*([^»]*?)\s*»$/, '$1'))}</p>
            {mis ? <b className="cb-cachet" data-cachet={mis.cachet} data-etat={mis.etat} lang="fr">{CACHETS[mis.cachet]}</b> : null}
          </article>
        ) : null}
        {cas ? (
          <Papiers key={`papiers ${cas.dit.fr}`} pieces={piece.pieces.filter((p) => cas.pieces.includes(p.id))} lang={lang} vus={vus} onOuvre={(id) => { parole.hold(); setVus((v) => [...v, id]); }} onFerme={parole.resume} />
        ) : faits.length ? null : <div className="cb-vide" aria-hidden="true">{piece.cachets.map((k) => <b key={k} className="cb-cachet" data-cachet={k}>{CACHETS[k]}</b>)}</div>}
      </div>
      {panneau}
    </div>
  );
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
