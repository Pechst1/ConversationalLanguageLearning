/** Le jour · «Mein Französisch»: where the learner stands, as a place of its own at the foot of the screen (docs/story/ein-tag.md). The same page that lies behind the notebook, with the mistakes from the games. */
import React, { useState } from 'react';

import { GearIcon } from '@/components/atelier-v2/ui/Shapes';

import { Lieux } from './Lieux';
import { Stand } from './Stand';
import { mots } from './mots';
import { Fautes } from './salle/Salle';
import type { Jeux } from './salle/memoire';
import { motsEnsemble } from './soirees';
import type { Lang, Lieu } from './types';

export function Francais({ jeux, lang, onLieu, onReglages, extra, ...stand }: { jeux: Jeux; lang: Lang; onLieu: (l: Lieu) => void; onReglages?: () => void; extra?: React.ReactNode } & Pick<React.ComponentProps<typeof Stand>, 'bilan' | 'attend' | 'onExam' | 'onTempo' | 'sammlung'>) {
  const t = motsEnsemble(lang);
  const [fautes, setFautes] = useState(false);
  const n = Object.keys(jeux.coquilles).length;
  return (
    <div className="jr-accueil jr-francais" data-lieu="francais">
      <Stand
        {...stand} lang={lang}
        page={{
          titre: t.francais,
          coin: onReglages ? <button type="button" className="jr-rondel" aria-label={mots(lang).reglages} onClick={onReglages}><GearIcon size={22} /></button> : extra,
          dessous: n || jeux.perles.length ? <button type="button" className="jr-francais__fautes" onClick={() => setFautes(true)}><b>{t.fautes}</b><span>{n}</span></button> : null,
        }}
      />
      <Lieux lieu="francais" lang={lang} onLieu={onLieu} />
      {fautes ? <Fautes jeux={jeux} lang={lang} onClose={() => setFautes(false)} /> : null}
    </div>
  );
}
