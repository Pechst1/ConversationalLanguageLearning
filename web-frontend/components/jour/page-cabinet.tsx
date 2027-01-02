/**
 * Le cabinet · the sample of the themes on a page of its own (`node scripts/cabinet-page.mjs <folder>`): the journey
 * « La poudre » with its chapters at three levels each, out of the app's own components. No login; what was played stays on the phone.
 * `?lang=en`, `?chapitre=rien`, `?niveau=B1` (straight in), `&pas=7` (from that step), `?muet`, `?neuf` (forgets what was played),
 * `?essai` (for the walk).
 */
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';

import { randomAvatar } from '@/lib/avatar';

import { cahier } from './cahier';
import { Cabinet } from './cabinet/Cabinet';
import { setImageBase } from './cabinet/images';
import { VIDE, telephone } from './cabinet/niveaux';
import paroles from './cabinet/paroles.json';
import { poudre } from './cabinet/poudre';
import { TEXTES } from './cabinet/textes';
import type { Niveau } from './cabinet/types';
import { ajouterParoles, judgeWith } from './juge';
import { setSounds } from './sounds';
import type { Lang } from './types';
import { setMuted, setProvisoire, setVoiceBase } from './voice';

type Claude = { use: (what: string) => Promise<Parameters<typeof judgeWith>[0]> };
const q = new URLSearchParams(window.location.search);
const memoire = () => { let kept: string | null = null; return { read: () => kept, write: (x: string) => { kept = x; } }; };
const T = {
  de: { autre: 'English', voix: 'Mit Stimme', muet: 'Still', zero: 'Alles vergessen und neu beginnen' },
  en: { autre: 'Deutsch', voix: 'With voices', muet: 'Silent', zero: 'Forget everything and start again' },
};

function Page() {
  const [lang, setLang] = useState<Lang>(q.get('lang') === 'en' ? 'en' : 'de');
  const [muet, setMuet] = useState(q.has('muet'));
  const [run, setRun] = useState(0);
  const t = T[lang];
  const avatar = useMemo(randomAvatar, []);
  const source = useMemo(() => {
    const book = cahier({ memory: memoire() as never });
    // the walk (`e2e/cabinet.mjs`) has to know which exercises were chosen
    return q.has('essai') ? { ...book, open: async (...a: Parameters<typeof book.open>) => { const r = await book.open(...a); (window as unknown as { atelierRonde: unknown }).atelierRonde = r; return r; } } : book;
  }, []);
  const [judge, setJudge] = useState<ReturnType<typeof judgeWith> | undefined>();
  useEffect(() => {
    let on = true;
    const claude = (window as unknown as { claude?: Claude }).claude;
    void claude?.use?.('sample').then((s) => { if (on && s) setJudge(() => judgeWith(s, lang)); }).catch(() => undefined);
    return () => { on = false; };
  }, [lang]);
  const son = (m: boolean) => { setMuet(m); setMuted(m); setSounds(!m); };
  const answers = judge ? (step: never, text: string, again: boolean, helped: boolean, spoken?: boolean) => judge(step, text, { chosen: {}, again, helped, spoken }) : undefined;
  return (
    <div className="jr-app">
      <Cabinet key={run} voyage={poudre} lang={lang} avatar={avatar} source={source} judge={answers as never} muted={muet} onMute={() => son(!muet)} tout={q.get('niveau') as Niveau | null} chapitre={q.get('chapitre')} from={Number(q.get('pas') ?? 0)}>
        <div className="cb-probe">
          <p className="jr-tr">{TEXTES[lang].provisoire}</p>
          <div className="jr-liens">
            <button type="button" className="jr-link" onClick={() => son(!muet)}>{muet ? t.voix : t.muet}</button>
            <button type="button" className="jr-link" onClick={() => setLang(lang === 'de' ? 'en' : 'de')}>{t.autre}</button>
            <button type="button" className="jr-link" onClick={() => { telephone.ecrire(VIDE); setRun(run + 1); }}>{t.zero}</button>
          </div>
        </div>
      </Cabinet>
    </div>
  );
}

setVoiceBase('audio/');
setImageBase('bilder/');
setProvisoire(true);
ajouterParoles(paroles);
// a browser gathers its voices only once it is asked for them
window.speechSynthesis?.getVoices();
if (q.has('neuf')) telephone.ecrire(VIDE);
if (q.has('muet')) { setSounds(false); setMuted(true); }
createRoot(document.getElementById('jour') as HTMLElement).render(<div className="av2"><Page /></div>);
