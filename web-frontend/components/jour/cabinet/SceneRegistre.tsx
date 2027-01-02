/**
 * Le cabinet · the king's book. Somebody tells how a day went, and the learner guesses what he wrote about it that
 * evening; page after page the one word that always comes back gets its meaning. At the end stands a day of one's own.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { shuffled } from '../engine';
import { sound } from '../sounds';
import { ESSAIS, useDeroule } from './deroule';
import type { Conteur, PieceProps } from './deroule';
import { IMAGES } from './images';
import { Vignette } from './Papiers';
import { TEXTES } from './textes';
import type { AvecRegistre, ImageId, Ligne, Registre, Vue } from './types';

type X = Extract<Registre['temps'][number], { t: 'note' | 'mien' }>;
type Essai = Ligne & { etat?: 'essai' | 'non'; /** it stood there before: it does not write itself again */ sec?: boolean };

export function SceneRegistre({ piece, ...props }: PieceProps & { piece: Registre }) {
  const { lang } = props;
  const t = TEXTES[lang];
  const [lignes, setLignes] = useState<Essai[]>(piece.depart?.lignes ?? []);
  const [image, setImage] = useState<{ id: ImageId; vue: Vue } | null>(piece.depart?.image ? { id: piece.depart.image, vue: piece.depart.vue ?? [50, 50, 1] } : null);
  const fin = useRef<HTMLLIElement>(null);
  useEffect(() => { fin.current?.scrollIntoView?.({ block: 'nearest' }); }, [lignes]);

  const avec = useCallback((a: AvecRegistre) => {
    if (a.image !== undefined) setImage(a.image ? { id: a.image, vue: a.vue ?? [50, 50, 1] } : null);
    if (a.neuf || a.lignes) setLignes((v) => [...(a.neuf ? [] : v), ...(a.lignes ?? [])]);
  }, []);
  const propre = async (x: X, c: Conteur) => {
    if (x.t === 'mien') {
      await c.parole.dit(x.line);
      await c.ecris(x, true, (fr) => { if (c.ici()) setLignes((v) => [...v, { date: x.date, fr, de: '', en: '', mien: true }]); });
      return;
    }
    for (const l of x.lines.slice(0, -1)) await c.parole.dit(l);
    void c.parole.dit(x.lines[x.lines.length - 1]);
    const options = shuffled(x.options, x.date);
    const pris: number[] = [];
    for (;;) {
      c.tache({ quoi: 'choix', ask: x.ask, options, pris: [...pris], montre: pris.length >= ESSAIS ? options.findIndex((o) => o.ok) : undefined });
      const i = Number(await c.attendre());
      if (!c.ici()) return;
      c.tache(null);
      const o = options[i];
      const ligne = { date: x.date, fr: o.fr, de: o.de, en: o.en };
      setLignes((v) => [...v, { ...ligne, etat: o.ok ? undefined : 'non' }]);
      if (!pris.length) c.essai(Boolean(o.ok)); else if (o.ok) sound.right(0); else sound.wrong();
      await c.parole.dit(o.re);
      if (!c.ici() || o.ok) return;
      setLignes((v) => v.slice(0, -1).map((l) => ({ ...l, sec: true })));
      pris.push(i);
    }
  };
  const { panneau, occupe, passer } = useDeroule(piece.temps, props, { avec, propre });
  const derniere = lignes.length - 1;
  const titre = useMemo(() => (image ? IMAGES[image.id] : null), [image]);
  return (
    <div className="mv" data-scene="registre" onClick={() => { if (!occupe) passer(); }}>
      <div className="cb-scene cb-registre">
        {image && titre ? <figure key={image.id}><Vignette image={image.id} vue={image.vue} /><figcaption>{titre.date}</figcaption></figure> : null}
        <div className="cb-livre" role="group" aria-label={t.livre}>
          <ol>
            {lignes.map((l, i) => (
              <li key={`${i}${l.fr}`} ref={i === derniere ? fin : undefined} data-etat={l.etat} data-sec={l.sec || undefined} data-mien={l.mien || undefined}>
                <b lang="fr">{l.date}</b><span lang="fr">{l.fr}{piece.traduit && l[lang] ? <small lang={lang}>{l[lang]}</small> : null}</span>
              </li>
            ))}
            {lignes.length ? null : <li className="cb-livre__vide" aria-hidden="true"><b /><span /></li>}
          </ol>
        </div>
      </div>
      {panneau}
    </div>
  );
}
