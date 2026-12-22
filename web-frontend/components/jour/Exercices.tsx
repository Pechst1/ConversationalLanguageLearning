/**
 * Le jour · the exercises of «Getting ready»: a rule, a new word, and the ways to ask for them.
 * What is asked and how hard is decided in pratique.ts; here it only gets a shape.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';

import { Speaker } from './Bulle';
import { marked, plain } from './engine';
import { mots } from './mots';
import { sentenceOf } from './pratique';
import type { Question } from './pratique';
import type { Verdict, View } from './regie';
import { Atelier, Consigne, Parmi, Trou } from './Taches';
import type { TacheProps } from './Taches';
import type { Lang } from './types';

/** Printed French: the item bank writes straight apostrophes. */
export const curly = (fr: string): string => fr.replace(/'/g, '’');

const Marks = ({ text }: { text: string }) => <span lang="fr">{marked(curly(text)).map(([s, on], i) => (on ? <b key={i}>{s}</b> : <React.Fragment key={i}>{s}</React.Fragment>))}</span>;

export type SaisieProps = {
  lang: Lang;
  /** the sentence around the hole; without it the whole answer is typed */
  hole?: { a: string; w: string; b: string };
  /** more than one line for a sentence */
  rows?: number;
  hint?: string | null;
  start?: string;
  over: boolean;
  mark: Verdict | null;
  answer: (value: string) => void;
  /** the way out: words to tap, or «I don't know» */
  help?: () => void;
  children?: React.ReactNode;
};

/** An answer from the keyboard, in the sentence itself where there is one. */
export function Saisie({ lang, hole, rows = 1, hint, start = '', over, mark, answer, help, children }: SaisieProps) {
  const t = mots(lang);
  const [text, setText] = useState(hint ?? start);
  const [sent, setSent] = useState(false);
  const [empty, setEmpty] = useState(false);
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = field.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    el.setSelectionRange?.(el.value.length, el.value.length);
  }, []);
  const off = sent || over;
  const send = () => {
    if (off) return;
    if (!text.trim() || (hint && text.trim() === hint)) { setEmpty(true); return; }
    setSent(true);
    field.current?.blur();
    answer(text.trim());
  };
  const state = over && mark ? (mark.open ? 'open' : mark.ok ? 'ok' : 'no') : undefined;
  const common = {
    ref: field, lang: 'fr', value: text, disabled: off, 'data-mark': state, spellCheck: false, autoCorrect: 'off', autoComplete: 'off', enterKeyHint: 'done' as const, 'aria-label': t.placeholder,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setText(e.target.value); setEmpty(false); },
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } },
  };
  return (
    <form className="jr-saisie" onSubmit={(e) => { e.preventDefault(); send(); }}>
      {hole ? (
        <p className="jr-phrase jr-phrase--saisie" lang="fr">
          {curly(hole.a)}{hole.a && !/[’']$/.test(hole.a) ? ' ' : ''}
          <input {...common} type="text" className="jr-blanc" autoCapitalize={hole.a ? 'none' : 'sentences'} maxLength={60} style={{ width: `${Math.min(17, Math.max(4.6, Math.max(hole.w.length, text.length) * 0.62 + 1.2))}em` }} />
          {/^[.,…]/.test(hole.b) ? '' : ' '}{curly(hole.b)}
        </p>
      ) : rows > 1 ? <textarea {...common} className="jr-champ" rows={rows} autoCapitalize="sentences" maxLength={240} placeholder={t.placeholder} />
        : <input {...common} type="text" className="jr-champ" autoCapitalize="none" maxLength={80} placeholder={t.placeholder} />}
      {children}
      {empty ? <p className="jr-tr" role="status">{t.empty}</p> : null}
      <div className="jr-foot" hidden={off}>
        <button type="submit" className="jr-go" disabled={!text.trim()}>{t.check}</button>
        <button type="button" className="jr-link" onClick={() => { if (help) help(); else { setSent(true); answer(''); } }}>{help ? t.words : t.dunno}</button>
      </div>
    </form>
  );
}

export function Exercice({ view, lang, answer, speak }: Pick<TacheProps, 'view' | 'lang' | 'answer' | 'speak'>) {
  const t = mots(lang);
  const { ex } = view;
  if (!ex) return <div className="jr-pense" role="status" aria-label={t.prep}><i /><i /><i /></div>;
  const common = { lang, over: Boolean(view.verdict), mark: view.verdict, answer };
  switch (ex.kind) {
    case 'note': return <Regle ex={ex} lang={lang} answer={answer} speak={speak} />;
    case 'meet': return <Rencontre ex={ex} lang={lang} answer={answer} speak={speak} />;
    case 'mot': return <Mot ex={ex} view={view} common={common} speak={speak} />;
    default: return <Phrase ex={ex} view={view} common={common} />;
  }
}

type Of<K extends Question['kind']> = Extract<Question, { kind: K }>;
type Common = Pick<SaisieProps, 'lang' | 'over' | 'mark' | 'answer'>;

function Regle({ ex, lang, answer, speak }: { ex: Of<'note'> } & Pick<TacheProps, 'lang' | 'answer' | 'speak'>) {
  const t = mots(lang);
  const { card, title } = ex.regle;
  if (!card) return null;
  return (
    <div className="jr-regle">
      <Consigne label={t.rule}>{curly(title)}</Consigne>
      <div className="jr-regle__carte">
        <p className="jr-regle__fr"><button type="button" className="jr-son" aria-label={t.replay} onClick={() => speak({ who: 'toi', fr: plain(card.fr) })}><Speaker /></button><Marks text={card.fr} /></p>
        <p className="jr-tr">{card.tr}</p>
      </div>
      <p className="jr-regle__texte">{curly(card.rule)}</p>
      {card.wrong && card.right ? (
        <ul className="jr-regle__paire">
          <li data-mark="no"><Marks text={card.wrong} /></li>
          <li data-mark="ok"><Marks text={card.right} /></li>
        </ul>
      ) : null}
      <div className="jr-foot"><button type="button" className="jr-go" onClick={() => answer('ok')}>{t.gotIt}</button></div>
    </div>
  );
}

function Rencontre({ ex, lang, answer, speak }: { ex: Of<'meet'> } & Pick<TacheProps, 'lang' | 'answer' | 'speak'>) {
  const t = mots(lang);
  const { carte } = ex;
  const say = () => speak({ who: 'toi', fr: carte.fr });
  // said once by itself, like somebody introducing them
  useEffect(say, [carte]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="jr-regle">
      <Consigne label={t.meet} />
      <p className="jr-mot-seul"><button type="button" className="jr-son" aria-label={t.replay} onClick={say}><Speaker /></button><span lang="fr">{carte.show ?? carte.fr}</span></p>
      <p className="jr-sens">{carte.tr}</p>
      {carte.line ? <div className="jr-regle__carte"><p className="jr-regle__fr"><Marks text={sentenceOf({ ...carte.line, w: `*${carte.line.w}*` })} /></p>{carte.line.tr ? <p className="jr-tr">{carte.line.tr}</p> : null}</div> : null}
      <div className="jr-foot"><button type="button" className="jr-go" onClick={() => answer('ok')}>{t.next}</button></div>
    </div>
  );
}

function Mot({ ex, view, common, speak }: { ex: Of<'mot'>; view: View; common: Common; speak: TacheProps['speak'] }) {
  const t = mots(common.lang);
  const { carte, format } = ex;
  const others = useMemo(() => ex.options.filter((o) => o !== carte.tr), [ex, carte]);
  const badge = ex.check ? <span className="jr-encore">{t.check1}</span> : null;
  useEffect(() => {
    if (format === 'hear') speak({ who: 'toi', fr: carte.fr }, { good: true });
  }, [format, carte, speak]);
  if (format === 'choose') {
    return (
      <Parmi label={t.chooseWord} ok={carte.tr} not={others} seed={carte.id} raw view={view} answer={common.answer}>
        <p className="jr-mot-seul"><button type="button" className="jr-son" aria-label={t.replay} onClick={() => speak({ who: 'toi', fr: carte.fr })}><Speaker /></button><span lang="fr">{carte.show ?? carte.fr}</span></p>
      </Parmi>
    );
  }
  if (format === 'line' && carte.line) {
    return (
      <>
        {badge}
        <Consigne label={t.gapType} />
        <Saisie {...common} hole={carte.line} hint={ex.hint}>{carte.line.tr ? <p className="jr-tr">{carte.line.tr}</p> : <p className="jr-tr">{carte.tr}</p>}</Saisie>
      </>
    );
  }
  if (format === 'hear') {
    return (
      <>
        <Consigne label={t.hearWord} />
        <div className="jr-ecoute jr-ecoute--seul">
          <button type="button" className="jr-ecoute__play" aria-label={t.replay} onClick={() => speak({ who: 'toi', fr: carte.fr }, { good: true })}><Speaker size={26} /></button>
          <button type="button" className="jr-ecoute__slow" onClick={() => speak({ who: 'toi', fr: carte.fr }, { good: true, rate: 0.72 })}>{t.slow}</button>
        </div>
        <Saisie {...common} />
      </>
    );
  }
  return (
    <>
      {badge}
      <Consigne label={t.typeWord}>{carte.tr}</Consigne>
      {carte.line?.tr ? <p className="jr-tr jr-tr--comme">{t.like} {carte.line.tr}</p> : null}
      <Saisie {...common} hint={ex.hint} />
    </>
  );
}

function Phrase({ ex, view, common }: { ex: Of<'regle'>; view: View; common: Common }) {
  const t = mots(common.lang);
  const { phrase, format } = ex;
  const others = useMemo(() => ex.options.filter((o) => o !== phrase.w).map(curly), [ex, phrase]);
  const { over } = common;
  switch (format) {
    case 'choose':
      return (
        <Parmi label={t.gap} ok={curly(phrase.w)} not={others} seed={phrase.id} fr raw view={view} answer={common.answer}>
          <Trou step={{ a: curly(phrase.a), w: curly(phrase.w), b: curly(phrase.b) }} done={over} />
          <p className="jr-tr">{phrase.tr}</p>
        </Parmi>
      );
    case 'tiles':
      return (
        <>
          <Consigne label={t.build}>{phrase.tr}</Consigne>
          <Atelier fr={curly(phrase.fr)} extra={phrase.spare.map(curly)} off={over} mark={over ? (view.verdict?.ok ? 'ok' : 'no') : undefined} onDone={common.answer} button={t.check} />
        </>
      );
    case 'type':
      return (
        <>
          <Consigne label={t.gapType} />
          <Saisie {...common} hole={phrase}><p className="jr-tr">{phrase.verb ? <span className="jr-infinitif" lang="fr">{phrase.verb}</span> : null}{phrase.tr}</p></Saisie>
        </>
      );
    case 'fix':
      return (
        <>
          <Consigne label={t.fix}>{phrase.tr}</Consigne>
          <Saisie {...common} rows={2} start={curly(phrase.wrong ?? '')} />
        </>
      );
    default:
      return (
        <>
          <Consigne label={t.build}>{phrase.tr}</Consigne>
          <Saisie {...common} rows={2} />
        </>
      );
  }
}
