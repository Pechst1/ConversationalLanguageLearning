/**
 * Le jour · «Deine Sammlung»: the grammar met so far, by topic, and every word with its three days
 * (app/services/jour/collection.py). What was learned stays here when a level is reached.
 */
import React, { useEffect, useState } from 'react';

import { curly } from './Exercices';
import { champ, plein } from './Famille';
import { Coche } from './Marques';
import { mots } from './mots';
import type { FormeDite, Groupe, MotDit, Recueil as Grammaire, Sammlung, Theme } from './source';
import type { Lang } from './types';

/** So many topics stand there at least; the ones still to come wait behind a button. */
const THEMES = 6;
const GROUPES: Groupe[] = ['nailed', 'understood', 'shaky'];

/** What stands beside a topic: how many of its forms hold, or were begun, or were known before. */
export function resumeDe(theme: Theme, lang: Lang): string {
  const t = mots(lang);
  const n = theme.formes.length;
  const fields = theme.formes.map(champ);
  const held = fields.filter((f) => f === 'full').length;
  const begun = held + fields.filter((f) => f === 'half').length;
  const known = fields.filter((f) => f === 'avant').length;
  if (begun > held) return t.formsBegun(begun, n);
  if (held) return t.formsHeld(held, n);
  return known === n ? t.knownAll : known ? t.formsKnown(known, n) : t.notYet;
}

/** What stands beside a form: it holds, its part, known before, or the level it comes with. */
export function resteDe(forme: FormeDite, lang: Lang): string {
  const t = mots(lang);
  const f = champ(forme);
  if (f === 'full') return t.formHeld;
  if (f === 'half') return forme.parts > 1 && forme.met ? t.part(forme.met, forme.parts) : t.formBegun;
  return f === 'avant' ? t.formKnown : forme.level ?? '';
}

/** Topics somebody is in come first, then those known before, then the rest, each in its own order. */
export function ranger(themes: Theme[]): { list: Theme[]; begun: number } {
  const rank = ({ formes }: Theme) => { const all = formes.map(champ); return all.some((f) => f === 'half' || f === 'full') ? 0 : all.some((f) => f === 'avant') ? 1 : 2; };
  const list = [0, 1, 2].flatMap((r) => themes.filter((x) => rank(x) === r));
  return { list, begun: themes.filter((x) => rank(x) < 2).length };
}

function Sujet({ theme, lang, open, onOpen }: { theme: Theme; lang: Lang; open: boolean; onOpen: () => void }) {
  return (
    <li className="jr-sujet">
      <button type="button" aria-expanded={open} onClick={onOpen}>
        <span className="jr-famille__tete"><strong>{theme.title}</strong><small>{resumeDe(theme, lang)}</small></span>
        <span className="jr-famille__barre" aria-hidden="true">{theme.formes.map((f) => <i key={f.fr} data-f={champ(f) || undefined}><b /></i>)}</span>
      </button>
      {open ? (
        <ul>
          {theme.formes.map((f) => (
            <li key={f.fr} data-f={champ(f) || undefined}>
              <i aria-hidden="true">{plein(f) ? <Coche /> : null}</i>
              <span><strong lang="fr">{f.fr}</strong><small>{f.dit}</small></span>
              <span>{resteDe(f, lang)}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function Grammatik({ grammaire, lang }: { grammaire: Grammaire; lang: Lang }) {
  const t = mots(lang);
  const { list, begun } = ranger(grammaire.familles);
  const [open, setOpen] = useState<string | null>(list[0]?.id ?? null);
  const [all, setAll] = useState(false);
  const shown = all ? list : list.slice(0, Math.max(THEMES, begun));
  return (
    <>
      <p className="jr-tr">{t.barHow}{list.some((x) => x.formes.some((f) => champ(f) === 'avant')) ? ` ${t.paleHow}` : ''}</p>
      <ul className="jr-sujets">
        {shown.map((x) => <Sujet key={x.id} theme={x} lang={lang} open={open === x.id} onOpen={() => setOpen(open === x.id ? null : x.id)} />)}
      </ul>
      {list.length > shown.length ? <button type="button" className="jr-link" onClick={() => setAll(true)}>{t.moreTopics(list.length - shown.length)}</button> : null}
      {grammaire.others.length ? (
        <div className="jr-stand__liste">
          <h3>{t.beyond}</h3>
          <ul>{grammaire.others.map((o) => <li key={o.title}><span className="jr-stand__regle">{curly(o.title)}</span><small>{o.held ? t.formHeld : t.formBegun}</small></li>)}</ul>
        </div>
      ) : null}
    </>
  );
}

type Page = { counts: Record<Groupe, number>; total: number; words: Array<MotDit & { group: Groupe }> };

function Woerter({ sammlung, lang, counts: before }: { sammlung: Sammlung; lang: Lang; counts: Record<Groupe, number> }) {
  const t = mots(lang);
  const [group, setGroup] = useState<Groupe>(() => (before.understood ? 'understood' : before.nailed ? 'nailed' : 'shaky'));
  const [q, setQ] = useState('');
  const [page, setPage] = useState<Page | null>(null);
  const [state, setState] = useState<'load' | 'there' | 'off'>('load');
  const [more, setMore] = useState(false);
  const asked = q.trim();
  useEffect(() => {
    let on = true;
    setState('load');
    setMore(false);
    // a word is typed letter by letter: only the pause asks
    const id = setTimeout(() => {
      void sammlung.woerter({ group, q: asked, offset: 0 }).then((p) => { if (on) { setPage(p); setState(p ? 'there' : 'off'); } });
    }, asked ? 250 : 0);
    return () => { on = false; clearTimeout(id); };
  }, [sammlung, group, asked]);
  const weiter = () => {
    if (!page || more) return;
    setMore(true);
    const from = page;
    void sammlung.woerter({ group, q: asked, offset: from.words.length }).then((p) => {
      setMore(false);
      // what was asked for meanwhile stays
      if (p) setPage((now) => (now === from ? { ...p, words: [...from.words, ...p.words] } : now));
    });
  };
  const counts = page?.counts ?? before;
  const names: Record<Groupe, string> = { nailed: t.nailedN(counts.nailed), understood: t.understoodN, shaky: t.shakyN(counts.shaky) };
  return (
    <>
      <div className="jr-trois">
        {GROUPES.map((g) => <button key={g} type="button" aria-pressed={!asked && g === group} onClick={() => { setGroup(g); setQ(''); }}><b>{counts[g]}</b>{names[g]}</button>)}
      </div>
      <label className="jr-cherche">
        <svg width={18} height={18} viewBox="0 0 18 18" aria-hidden="true"><circle cx={8} cy={8} r={5.5} fill="none" stroke="currentColor" strokeWidth={2.4} /><path d="m12.2 12.2 4 4" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" /></svg>
        <input type="search" value={q} maxLength={60} placeholder={t.search} aria-label={t.search} autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="search" onChange={(e) => setQ(e.target.value)} />
      </label>
      <p className="jr-tr">{!asked && group === 'shaky' ? t.shakyHow : t.dotsHow}</p>
      <div aria-live="polite" aria-busy={state === 'load'}>
        {state === 'off' ? <p className="jr-tr">{t.offline}</p> : !page ? <p className="jr-tr">{t.loading}</p> : page.words.length ? (
          <ul className="jr-mots" data-attend={state === 'load' || undefined}>
            {page.words.map((w, i) => (
              <li key={`${w.fr}-${i}`}>
                <span><strong lang="fr">{w.fr}</strong><small>{w.tr}{asked && w.group === 'shaky' ? ` · ${t.shakyN(1)}` : ''}</small></span>
                <span className="jr-points" role="img" aria-label={t.ofDays(w.days ?? 0)}>{[0, 1, 2].map((d) => <i key={d} data-f={d < (w.days ?? 0) || undefined} />)}</span>
              </li>
            ))}
          </ul>
        ) : state === 'load' ? null : <p className="jr-tr">{asked ? t.noWord(asked) : t.noWords}</p>}
      </div>
      {state === 'there' && page && page.total > page.words.length ? <button type="button" className="jr-link" disabled={more} onClick={weiter}>{t.moreWords(page.total - page.words.length)}</button> : null}
    </>
  );
}

/** `counts` are the numbers of the day (`Bilan`), shown until the words themselves are there. */
export function Recueil({ sammlung, counts, lang }: { sammlung: Sammlung; counts: Record<Groupe, number>; lang: Lang }) {
  const t = mots(lang);
  const [tab, setTab] = useState<'grammar' | 'words'>('grammar');
  const [grammaire, setGrammaire] = useState<Grammaire | null>(null);
  const [off, setOff] = useState(false);
  useEffect(() => {
    let on = true;
    void sammlung.grammatik().then((g) => { if (!on) return; setOff(!g); if (g) setGrammaire(g); });
    return () => { on = false; };
    // the day may still be on its way when the page opens: new numbers, new bars
  }, [sammlung, counts]);
  return (
    <section className="jr-recueil">
      <h3>{t.collection}</h3>
      <div className="jr-onglets" role="group" aria-label={t.collection}>
        {(['grammar', 'words'] as const).map((k) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}>{k === 'grammar' ? t.tabGrammar : t.tabWords}</button>)}
      </div>
      {tab === 'words' ? <Woerter sammlung={sammlung} lang={lang} counts={counts} /> : grammaire ? <Grammatik grammaire={grammaire} lang={lang} /> : <p className="jr-tr">{off ? t.offline : t.loading}</p>}
    </section>
  );
}
