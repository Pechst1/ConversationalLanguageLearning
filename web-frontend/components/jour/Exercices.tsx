/**
 * Le jour · the exercises of «Getting ready»: a deck of cards (Cartes.tsx), a rule, and the ways to ask for it.
 * What is asked and how hard is decided in pratique.ts; here it only gets a shape.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { RuleMontage } from '@/components/atelier-v2/rule/RuleMontage';
import { grammarPilotOn } from '@/lib/launch-flags';
import { markMontageSeen, montageFor, montageSeen, montageSentence } from '@/lib/rule-montage';

import { useClavier } from '@/lib/clavier';

import { Speaker } from './Bulle';
import { Juger, Paquet } from './Cartes';
import { Clavier, placer } from './Clavier';
import { marked, plain } from './engine';
import { mots } from './mots';
import type { Question, Regle as RegleDuJour } from './pratique';
import { IconeMicro, Micro, useMicro } from './Parler';
import type { Oral } from './Parler';
import type { Verdict, View } from './regie';
import { Balken } from './Famille';
import { Resume, Tri } from './Numero';
import { numeroDe } from './numeros';
import { sound } from './sounds';
import { Atelier, Consigne, Marques, Parmi, Souligne, Suite, Trou } from './Taches';
import type { TacheProps } from './Taches';
import type { Lang } from './types';
import { dire, hush, prepare } from './voice';

/** Printed French: the item bank writes straight apostrophes. */
export const curly = (fr: string): string => fr.replace(/'/g, '’');

const Marks = ({ text }: { text: string }) => <span lang="fr">{marked(curly(text)).map(([s, on], i) => (on ? <b key={i}>{s}</b> : <React.Fragment key={i}>{s}</React.Fragment>))}</span>;

export type SaisieProps = {
  lang: Lang;
  /** the sentence around the hole; without it the whole answer is typed */
  hole?: { a: string; w: string; b: string };
  /** more than one line for a sentence */
  rows?: number;
  start?: string;
  over: boolean;
  mark: Verdict | null;
  answer: (value: string) => void;
  /** the way out: words to tap, or «I don't know» */
  help?: () => void;
  /** what it says, where it is something else than words */
  aide?: string;
  /** what the button says, where nothing is checked on the spot */
  button?: string;
  /** one word may be said as well: what was heard stands in the field and can be put right */
  oral?: Oral;
  /** hear it again, where something is written down by ear */
  ecoute?: () => void;
  children?: React.ReactNode;
};
/** A word as it was heard: no capital, no full stop. */
const motDit = (heard: string): string => heard.replace(/[\s.!?…,]+$/, '').replace(/^./, (c) => c.toLowerCase());

/** An answer from the keyboard, in the sentence itself where there is one. */
export function Saisie({ lang, hole, rows = 1, start = '', over, mark, answer, help, aide, button, oral, ecoute, children }: SaisieProps) {
  const t = mots(lang);
  const maison = useClavier();
  const [text, setText] = useState(start);
  const [sent, setSent] = useState(false);
  const [empty, setEmpty] = useState(false);
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  useEffect(() => placer(field.current), []);
  const off = sent || over;
  const entendu = (heard: string) => { setText(motDit(heard)); setEmpty(false); };
  const micro = useMicro({ oral, lang, max: 8000, onTexte: entendu });
  const send = () => {
    if (off) return;
    if (!text.trim()) { setEmpty(true); return; }
    setSent(true);
    field.current?.blur();
    answer(text.trim());
  };
  const passer = () => { if (help) help(); else { setSent(true); answer(''); } };
  const max = hole ? 60 : rows > 1 ? 240 : 80;
  const state = over && mark ? (mark.open ? 'open' : mark.ok ? 'ok' : 'no') : undefined;
  const common = {
    ref: field, lang: 'fr', value: text, disabled: off, 'data-mark': state, spellCheck: false, autoCorrect: 'off', autoComplete: 'off', enterKeyHint: 'done' as const, inputMode: maison ? 'none' as const : undefined, maxLength: max, 'aria-label': t.placeholder,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setText(e.target.value); setEmpty(false); },
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } },
  };
  return (
    <form className="jr-saisie" onSubmit={(e) => { e.preventDefault(); send(); }}>
      {hole ? (
        <p className="jr-phrase jr-phrase--saisie" lang="fr">
          {curly(hole.a)}{hole.a && !/[’']$/.test(hole.a) ? ' ' : ''}
          <Suite b={curly(hole.b)}><input {...common} type="text" className="jr-blanc" autoCapitalize={hole.a ? 'none' : 'sentences'} style={{ width: `${Math.min(17, Math.max(4.6, Math.max(hole.w.length, text.length) * 0.62 + 1.2))}em` }} /></Suite>
        </p>
      ) : rows > 1 ? <textarea {...common} className="jr-champ" rows={rows} autoCapitalize="sentences" placeholder={t.placeholder} />
        : <input {...common} type="text" className="jr-champ" autoCapitalize="none" placeholder={t.placeholder} />}
      {children}
      {oral && !off && !maison ? <Micro row oral={oral} lang={lang} max={8000} idle={t.sayWord} onTexte={entendu} /> : null}
      {empty ? <p className="jr-tr" role="status">{t.empty}</p> : maison && micro.mots ? <p className="jr-tr" role="status">{micro.mots}</p> : null}
      {maison ? (
        <>
          {off ? null : <button type="button" className="jr-link jr-saisie__aide" onClick={passer}>{help ? aide ?? t.words : t.dunno}</button>}
          <Clavier lang={lang} field={field} text={text} phrase={hole ? !hole.a : rows > 1} max={max} off={off} go={button ?? t.check} canGo={Boolean(text.trim())} onGo={send} onText={(x) => { setText(x); setEmpty(false); }}
            extra={oral ? { label: micro.etat === 'ecoute' ? micro.nom : t.sayWord, icon: <IconeMicro on={micro.etat === 'ecoute'} />, onTap: micro.tap, etat: micro.etat, bouton: micro.button } : ecoute ? { label: t.replay, icon: <Speaker />, onTap: ecoute } : undefined} />
        </>
      ) : (
        <div className="jr-foot" hidden={off}>
          <button type="submit" className="jr-go" disabled={!text.trim()}>{button ?? t.check}</button>
          <button type="button" className="jr-link" onClick={passer}>{help ? aide ?? t.words : t.dunno}</button>
        </div>
      )}
    </form>
  );
}

export function Exercice({ view, lang, answer, speak, oral, onMise }: Pick<TacheProps, 'view' | 'lang' | 'answer' | 'speak' | 'oral' | 'onMise'>) {
  const t = mots(lang);
  const { ex } = view;
  if (!ex) return <div className="jr-pense" role="status" aria-label={t.prep}><i /><i /><i /></div>;
  const common = { lang, over: Boolean(view.verdict), mark: view.verdict, answer };
  switch (ex.kind) {
    case 'note': return <Regle ex={ex} lang={lang} answer={answer} speak={speak} onMise={onMise} />;
    case 'mot': return <Mot ex={ex} common={common} oral={oral} />;
    case 'retour': return <Retrouve ex={ex} common={common} />;
    case 'carte': return <Paquet ex={ex} image={view.doux} lang={lang} answer={answer} speak={speak} />;
    default: return ex.format === 'judge' ? <Juger ex={ex} view={view} lang={lang} answer={answer} speak={speak} /> : <Phrase ex={ex} view={view} common={common} />;
  }
}

type Of<K extends Question['kind']> = Extract<Question, { kind: K }>;
type Common = Pick<SaisieProps, 'lang' | 'over' | 'mark' | 'answer'>;

/** A word of the deck asked for in French: written into its sentence, or alone. */
function Mot({ ex, common, oral }: { ex: Of<'mot'>; common: Common; oral?: Oral }) {
  const t = mots(common.lang);
  const { carte, format, left } = ex;
  const line = format === 'line' ? carte.line : null;
  return (
    <>
      <p className="jr-paquet__n"><span className="jr-label">{t.inFrench}</span><span aria-label={t.left(left)}>{left}</span></p>
      <Consigne label="">{carte.tr}</Consigne>
      <Saisie {...common} oral={oral} hole={line ?? undefined}>{line?.tr ? <p className="jr-tr">{line.tr}</p> : null}</Saisie>
    </>
  );
}

/** A sentence of one's own from the other day, with a mistake in it: the place is underlined, the answer is not there. */
function Retrouve({ ex, common }: { ex: Of<'retour'>; common: Common }) {
  const t = mots(common.lang);
  const { was, who } = ex.retour;
  return (
    <>
      <Consigne label={t.yourSentence(who)}><Souligne text={was} marks={ex.marks} /></Consigne>
      <Marques marks={ex.marks} />
      <Saisie {...common} rows={2} start={was} />
    </>
  );
}

/** The rule built in a few taps on one sentence (lib/rule-montage.ts), for the rules that have it. */
export const montageDe = (regle: RegleDuJour) => (grammarPilotOn() ? montageFor(regle.unit ?? regle.items[0]?.unit) : null);

/** Shown moving the first time, and on the card from then on; the card has the way back to it. */
function Regle({ ex, lang, answer, speak, onMise }: { ex: Of<'note'> } & Pick<TacheProps, 'lang' | 'answer' | 'speak' | 'onMise'>) {
  const t = mots(lang);
  const { card, title, famille } = ex.regle;
  const montage = useMemo(() => montageDe(ex.regle), [ex.regle]);
  const [moving, setMoving] = useState(() => Boolean(montage && !montageSeen(montage.unit)));
  // a rule that is acted out: the stage plays what the sentence says, then the verbs choose their side
  const numero = onMise && montage && moving ? numeroDe(montage.unit) : null;
  const [acte, setActe] = useState<'regle' | 'tri' | 'resume'>('regle');
  const mise = useCallback((state: number) => { if (numero) onMise?.(numero.mises[state] ?? null); }, [numero, onMise]);
  useEffect(() => {
    if (!numero || !montage) return undefined;
    montage.beats.forEach((b) => { if (!b.then.some((k) => k.off)) prepare(montageSentence(b.then)); });
    return () => { hush(); onMise?.(null); };
  }, [numero, montage, onMise]);
  if (!card) return null;
  if (montage && moving) {
    const seen = () => markMontageSeen(montage.unit);
    return (
      <div className="jr-montage" data-joue={numero ? '' : undefined} onClickCapture={(e) => { if ((e.target as Element).closest('.rm-tap')) sound.tap(); }}>
        {acte === 'resume' ? null : <p className="jr-label">{numero && acte === 'tri' ? numero.tri.label[lang] : t.rule}</p>}
        <RuleMontage
          script={montage} card={{ rule: { de: card.rule, en: card.rule } }} language={lang} face="md"
          onDone={() => { seen(); answer('ok'); }} onSkip={() => { seen(); setMoving(false); }}
          voice={(fr) => <button type="button" className="jr-son" aria-label={t.listenTo} onClick={() => speak({ who: 'toi', fr: fr.replace(/[[\]]/g, '') })}><Speaker /></button>}
          head={famille ? (ended) => <Balken famille={famille} lang={lang} gagne={ended} /> : undefined}
          live={numero ? {
            stage: (state) => { setActe('regle'); mise(state); },
            said: (fr) => dire(fr, { good: true }),
            then: (again) => (acte === 'resume'
              ? <Resume numero={numero} famille={famille} lang={lang} onMise={onMise!} onDone={() => { seen(); answer('ok'); }} onAgain={again} />
              : <Tri numero={numero} lang={lang} onMise={onMise!} onShow={() => setActe('tri')} onDone={() => { seen(); setActe('resume'); }} onSkip={() => { seen(); setMoving(false); }} />),
          } : undefined}
        />
      </div>
    );
  }
  return (
    <div className="jr-regle">
      {famille ? <><p className="jr-label">{t.rule}</p><Balken famille={famille} lang={lang} /></> : null}
      <Consigne label={famille ? '' : t.rule}>{curly(title)}</Consigne>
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
      <div className="jr-foot"><button type="button" className="jr-go" onClick={() => answer('ok')}>{t.gotIt}</button>
        {montage ? <button type="button" className="jr-link" onClick={() => setMoving(true)}>{t.inTaps}</button> : null}
      </div>
    </div>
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
