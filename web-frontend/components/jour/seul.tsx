/**
 * Le jour · on its own: the same components as in the app, as one page without a login. Used for
 * the private page on the phone and for looking at a change quickly (scripts/jour-page.mjs).
 * `?lang=en`, `?play=2` (straight into a day), `?from=7` (at a step), `?still=1` (no animation).
 */
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';

import { randomAvatar } from '@/lib/avatar';
import type { AvatarConfig } from '@/lib/avatar';

import { VIDE, local } from './carnet';
import type { Etat, Store } from './carnet';
import { JourApp } from './JourApp';
import { judgeWith } from './juge';
import { kiosque } from './nouvelle';
import { poche } from './poche';
import type { Lang } from './types';
import { setVoiceBase } from './voice';

type Doc = { get: () => Promise<{ exists: boolean; data: () => unknown; metadata?: { fromCache?: boolean } }>; set: (d: unknown) => Promise<unknown> };
type Claude = { use: (what: string) => Promise<unknown> };
const claude = () => (window as unknown as { claude?: Claude }).claude;

const query = new URLSearchParams(window.location.search);
const LANG = 'atelier.jour.lang';
const LOOK = 'atelier.jour.avatar';
const memory = { get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* not remembered */ } } };

const first: Lang = (query.get('lang') ?? memory.get(LANG) ?? (navigator.language.startsWith('de') ? 'de' : 'en')) === 'de' ? 'de' : 'en';

function look(): AvatarConfig {
  try {
    const kept = JSON.parse(memory.get(LOOK) ?? 'null') as AvatarConfig | null;
    if (kept) return kept;
  } catch { /* a new one */ }
  const made = randomAvatar();
  memory.set(LOOK, JSON.stringify(made));
  return made;
}

/** The browser's own memory first; where the page has a database, the further of the two wins. */
const store: Store = (() => {
  let doc: Doc | null = null;
  // nobody has measured a level here: the story is told the way people talk, and can be told more simply
  const told = (e: Etat | null): Etat => ({ ...VIDE, ...e, version: e?.version ?? 'B1' });
  const far = (e: Etat | null) => (e ? Object.keys(e.done).length * 1000 + (e.at?.step ?? 0) : -1);
  return {
    load: async () => {
      const here = await local.load();
      const ask = async () => {
        const db = (await claude()?.use('db')) as { doc: (path: string) => Doc } | null | undefined;
        if (!db) return here;
        doc = db.doc('plays/jour');
        const snap = await doc.get();
        if (snap.metadata?.fromCache) { doc = null; return here; }
        const there = snap.exists ? (JSON.parse(JSON.stringify(snap.data())) as Etat) : null;
        return there?.v === 1 && far(there) > far(here) ? there : here;
      };
      return told(await Promise.race([ask().catch(() => here), new Promise<Etat | null>((done) => setTimeout(() => done(here), 2500))]));
    },
    save: (e) => { local.save(e); doc?.set(e).catch(() => undefined); },
  };
})();

function Page() {
  const [lang, setLang] = useState<Lang>(first);
  const [sample, setSample] = useState<Parameters<typeof judgeWith>[0] | null>(null);
  const avatar = useMemo(look, []);
  useEffect(() => { void claude()?.use('sample').then((s) => setSample(s as typeof sample)).catch(() => undefined); }, []);
  const judge = useMemo(() => (sample ? judgeWith(sample, lang) : undefined), [sample, lang]);
  const presse = useMemo(() => kiosque(poche(lang)), [lang]);
  const swap = () => { const l = lang === 'de' ? 'en' : 'de'; memory.set(LANG, l); setLang(l); };
  return (
    <div className="av2">
      <JourApp lang={lang} avatar={avatar} judge={judge} presse={presse} store={store} play={Number(query.get('play')) || undefined} from={Number(query.get('from')) || undefined}
        extra={<button type="button" className="jr-langue" onClick={swap} lang={lang === 'de' ? 'en' : 'de'}>{lang === 'de' ? 'English' : 'Deutsch'}</button>} />
    </div>
  );
}

setVoiceBase('audio/');
createRoot(document.getElementById('jour') as HTMLElement).render(<Page />);
