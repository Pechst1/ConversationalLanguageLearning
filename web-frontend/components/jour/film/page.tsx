/**
 * Le film · the trial on a page of its own: a way in, and the film the learner directs (Tournage.tsx). It
 * needs no login, sends nothing anywhere and remembers nothing; `node scripts/film-page.mjs <folder>` builds it.
 * `?at=6&bande=une` stands still there (`&von` goes on from there), `?cadre=8,322,384,384` shows a part,
 * `?ici=revue` or `?ici=fenetre` begins at that stop, `?ici=fin` at the end, `?pari=une` after that bet,
 * `?doux` for somebody's first words, `?lang=en`, `?muet` makes no sound.
 */
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

import { setSounds, wakeSounds } from '../sounds';
import type { Lang } from '../types';
import { Film } from './Film';
import { Tournage } from './Tournage';
import type { TournageProps } from './Tournage';
import type { BandeId } from './plans';
import { TEXTES } from './textes';

const q = new URLSearchParams(window.location.search);
const LANG: Lang = q.get('lang') === 'en' ? 'en' : 'de';
const ENTREE: Record<Lang, { quoi: string; titre: string; dit: string }> = {
  de: { quoi: 'Probefilm zu Folge 7', titre: 'Der Film spielt, was du schreibst', dit: '1970 malt Lucien ein Bild von Odile. Eines Abends geht sie hinaus. Zweimal hält der Film an, und du schreibst auf Französisch, wie es weitergeht.' },
  en: { quoi: 'Trial film for episode 7', titre: 'The film plays what you write', dit: 'In 1970 Lucien is painting a picture of Odile. One evening she walks out. The film stops twice, and you write in French how it goes on.' },
};

function Page() {
  const ici = (q.get('ici') ?? undefined) as TournageProps['ici'];
  const [on, setOn] = useState(Boolean(ici));
  const [muted, setMuted] = useState(q.has('muet'));
  const e = ENTREE[LANG];
  const debut = () => setOn(false);
  if (on) return <Tournage lang={LANG} muted={muted} ici={ici} pari={q.get('pari') ?? undefined} doux={q.has('doux')} onFin={debut} barre={{ onMute: () => { setSounds(muted); setMuted(!muted); }, onLeave: debut }} />;
  return (
    <div className="fp-page">
      <div className="fp-affiche">{/* nothing of the window here: whether she comes back is the question */}<Film from={3.4} arrete seul muted cadre={[8, 300, 384, 400]} label="" /></div>
      <main>
        <p className="jr-label">{e.quoi}</p>
        <h1>{e.titre}</h1>
        <p>{e.dit}</p>
        <button type="button" className="jr-go" onClick={() => { wakeSounds(); setOn(true); }}>{TEXTES[LANG].go}</button>
      </main>
    </div>
  );
}

if (q.has('muet')) setSounds(false);
const at = q.get('at');
const cadre = q.get('cadre')?.split(',').map(Number) as [number, number, number, number] | undefined;
createRoot(document.getElementById('jour') as HTMLElement).render(
  <div className="av2"><div className="jr-app fp">{at ? <Film bande={(q.get('bande') as BandeId) ?? 'vrai'} from={Number(at)} muted arrete={!q.has('von')} cadre={cadre} oeil={!cadre} label="" /> : <Page />}</div></div>,
);
