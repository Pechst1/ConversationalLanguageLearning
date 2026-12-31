/**
 * Le jour · the little exercises for the very first words (debut.ts). Each of them plays its sound by itself,
 * keeps its own score and hands it on when it is over. Speaking is between the learner and the room: there is no
 * microphone here, nothing is kept and nobody judges it. Where nothing can be heard the word is shown instead.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Acteur } from './Acteur';
import { Speaker, serre } from './Bulle';
import { marked, plain, shuffled } from './engine';
import { Saisie } from './Exercices';
import { juger } from './jugement';
import { entiere } from './debut';
import type { Jeu } from './debut';
import { sound } from './sounds';
import { Choix, Consigne } from './Taches';
import type { Lang, Native, Say } from './types';
import { dire, prete, readingTime, say } from './voice';

const MOTS = {
  de: {
    ecoute: 'Hör zu', toi: 'Jetzt du: Sprich es laut nach', tete: 'Aus dem Kopf: laut oder ganz leise', voila: 'So klingt es', dit: 'Ich hab’s gesagt', su: 'Ich hab’s', muet: 'Lieber nur zuhören', montre: 'Zeig es mir', nom: 'dein Name',
    encore: 'Noch einmal', lent: 'Langsamer', suite: 'Weiter', son: 'Der Klang von heute', oui: 'Genau!', non: 'Den hört man.', toutes: 'Man hört alle', stumm: (l: string[]) => (!l.length ? 'Hier hört man jeden Buchstaben.' : l.length > 1 ? `Stumm sind ${l.join(' und ')}.` : `Stumm ist das ${l[0]}.`),
    sourd: 'Ich kann gerade nicht zuhören', lis: 'Dann lies es:', faux: 'Nicht ganz.', deux: 'Hör beide an und sprich sie nach.', dits: 'Ich hab beide gesagt', ecris: 'Aus dem Kopf: Schreib das Wort', lettres: 'Hier sind die Buchstaben. Zwei sind zu viel.', presque: 'Noch nicht ganz. Hier sind die Buchstaben. Zwei sind zu viel.', efface: 'Löschen', seul: 'Ganz allein geschrieben!', bien: 'Da steht es!', reponse: 'So schreibt man es:', aide: 'Buchstaben',
    regle: 'Deine erste Regel', compris: 'Verstanden', fini: 'Tag eins ist geschafft', demain: 'Bis morgen', deja: 'Gleich weitermachen',
  },
  en: {
    ecoute: 'Listen', toi: 'Now you: say it out loud', tete: 'From memory: out loud or in your head', voila: 'This is how it sounds', dit: 'I’ve said it', su: 'I’ve got it', muet: 'I’d rather just listen', montre: 'Show me', nom: 'your name',
    encore: 'Once more', lent: 'Slower', suite: 'Continue', son: 'Today’s sound', oui: 'Exactly!', non: 'You can hear that one.', toutes: 'You hear them all', stumm: (l: string[]) => (!l.length ? 'Here you hear every letter.' : l.length > 1 ? `${l.join(' and ')} are silent.` : `The ${l[0]} is silent.`),
    sourd: 'I can’t listen right now', lis: 'Then read it:', faux: 'Not quite.', deux: 'Listen to both and say them.', dits: 'I’ve said both', ecris: 'From memory: write the word', lettres: 'Here are the letters. Two don’t belong.', presque: 'Not quite yet. Here are the letters. Two don’t belong.', efface: 'Delete', seul: 'Written all by yourself!', bien: 'There it is!', reponse: 'This is how it’s written:', aide: 'Letters',
    regle: 'Your first rule', compris: 'Got it', fini: 'Day one is done', demain: 'See you tomorrow', deja: 'Carry on now',
  },
} as const;

type Of<K extends Jeu['type']> = Extract<Jeu, { type: K }>;
type Props<K extends Jeu['type']> = { jeu: Of<K>; lang: Lang; answer: (value: string) => void };

const Go = ({ children, onClick, off, tone }: { children: React.ReactNode; onClick: () => void; off?: boolean; tone?: 'ok' }) => <button type="button" className="jr-go" data-tone={tone} disabled={off} onClick={onClick}>{children}</button>;
const Lien = ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => <button type="button" className="jr-link" onClick={onClick}>{children}</button>;
const Marks = ({ text }: { text: string }) => <span lang="fr">{marked(serre(text)).map(([s, on], i) => (on ? <b key={i}>{s}</b> : <React.Fragment key={i}>{s}</React.Fragment>))}</span>;

/** In the recording of whoever says it, else the learner's own. */
const joue = ({ who, fr }: { who?: Say['who']; fr: string }, rate = 1) => (who ? say({ who, fr }, { rate }) : dire(fr, { rate }));

/** Hear it again, and slowly. */
function Sons({ play, lang }: { play: (rate?: number) => void; lang: Lang }) {
  const t = MOTS[lang];
  return (
    <div className="jr-pm-sons">
      <button type="button" className="jr-ecoute__slow" onClick={() => play()}><Speaker size={18} /> {t.encore}</button>
      <button type="button" className="jr-ecoute__slow" onClick={() => play(0.72)}>{t.lent}</button>
    </div>
  );
}

/** Whether this can be heard here and now; until that is known it counts as heard. */
function useSonne(fr: string, who?: Parameters<typeof prete>[1]): boolean {
  const [ok, setOk] = useState(true);
  useEffect(() => {
    let on = true;
    setOk(true);
    void prete(fr, who).then((x) => { if (on) setOk(x); });
    return () => { on = false; };
  }, [fr, who]);
  return ok;
}

/** «Say it along»: heard, then said. The dashes of a hidden sentence say how many words it has. */
function Dis({ jeu, lang, answer }: Props<'dis'>) {
  const t = MOTS[lang];
  const { line, modele } = jeu;
  const [etat, setEtat] = useState<'tete' | 'ecoute' | 'toi' | 'voila'>(jeu.cache ? 'tete' : 'ecoute');
  const seul = useRef(false);
  const play = useCallback(async (rate = 1) => {
    const heard = await (modele ? say({ who: modele.who, fr: modele.fr }, { rate }) : dire(line.fr, { rate }));
    // nothing to be heard: as long as it takes to read it
    if (!heard && !modele) await new Promise((done) => { setTimeout(done, readingTime(line.fr) * 0.7); });
  }, [line.fr, modele]);
  useEffect(() => {
    if (etat !== 'ecoute') return undefined;
    let on = true;
    void play().then(() => { if (on) setEtat('toi'); });
    return () => { on = false; };
  }, [etat, play]);
  const cache = etat === 'tete';
  const voir = (soi: boolean) => { seul.current = soi; if (soi) { setEtat('voila'); void play(); } else setEtat('ecoute'); };
  const label = { tete: t.tete, ecoute: t.ecoute, toi: t.toi, voila: t.voila }[etat];
  return (
    <div className="jr-pm" data-etat={etat}>
      <Consigne label={label}>{jeu.goal[lang]}</Consigne>
      <p className="jr-phrase jr-pm-dit" lang="fr" data-cache={cache || undefined}>
        {serre(line.fr).split(' ').map((mot, i) => (
          <React.Fragment key={i}>{i ? ' ' : ''}{mot === '…' ? <span className="jr-pm-nom" lang={lang}>{t.nom}</span> : cache ? <i style={{ width: `${Math.max(1.4, mot.replace(/[!,.?’\u00a0]/g, '').length * 0.46)}em` }} /> : mot}</React.Fragment>
        ))}
      </p>
      {cache ? null : <p className="jr-tr">{line[lang]}</p>}
      {cache ? null : <Sons play={(rate) => void play(rate)} lang={lang} />}
      <div className="jr-foot">
        {etat === 'voila' ? <Go tone="ok" onClick={() => answer('oui')}>{t.suite}</Go> : <Go off={etat === 'ecoute'} onClick={() => (cache ? voir(true) : answer('oui'))}>{cache ? t.su : t.dit}</Go>}
        {etat === 'voila' ? null : cache ? <Lien onClick={() => voir(false)}>{t.montre}</Lien> : <Lien onClick={() => answer('non')}>{t.muet}</Lien>}
      </div>
    </div>
  );
}

/** Where one is in an exercise of several. */
const Points = ({ n, of }: { n: number; of: number }) => <span className="jr-pm-points" aria-hidden="true">{Array.from({ length: of }, (_, i) => <i key={i} data-on={i <= n || undefined} />)}</span>;

function Muettes({ jeu, lang, answer }: Props<'muettes'>) {
  const t = MOTS[lang];
  const [n, setN] = useState(0);
  const [mine, setMine] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const mot = jeu.mots[n];
  const play = useCallback((rate = 1) => { void joue(mot, rate); }, [mot]);
  useEffect(() => play(), [play]);
  const ok = mine !== null && (mine < 0 ? !mot.muet.length : mot.muet.includes(mine));
  const last = n === jeu.mots.length - 1;
  const [avant, apres] = mot.fr.split(mot.mot);
  const tap = (i: number) => {
    if (mine !== null) return;
    setMine(i);
    if (i < 0 ? !mot.muet.length : mot.muet.includes(i)) { setRight(right + 1); sound.right(n); } else sound.wrong();
    play(0.72);
  };
  const next = () => { if (last) answer(`${right}/${jeu.mots.length}`); else { setN(n + 1); setMine(null); } };
  return (
    <div className="jr-pm">
      <Consigne label={t.son}>{jeu.ask[lang]}</Consigne>
      <Points n={n} of={jeu.mots.length} />
      <p className="jr-pm-mot" lang="fr" key={n}>
        {avant ? <span>{serre(avant)}</span> : null}
        <span className="jr-pm-lettres">
          {Array.from(mot.mot).map((l, i) => {
            const silent = mot.muet.includes(i);
            return <button key={i} type="button" data-mark={mine === null ? undefined : silent ? 'muet' : i === mine ? 'no' : 'out'} disabled={mine !== null} aria-label={l} onClick={() => tap(i)}>{l}</button>;
          })}
        </span>
        {apres ? <span>{serre(apres)}</span> : null}
      </p>
      <p className="jr-tr">{mot[lang]}</p>
      {mine === null ? <Sons play={play} lang={lang} /> : (
        <p className="jr-pm-dire" role="status" data-tone={ok ? 'ok' : undefined}><b>{ok ? t.oui : mine < 0 ? t.faux : t.non}</b> {t.stumm(mot.muet.map((i) => (lang === 'de' ? `«${mot.mot[i]}»` : `“${mot.mot[i]}”`)))}{last ? ` ${jeu.why[lang]}` : ''}</p>
      )}
      {mine === null ? <div className="jr-opts jr-pm-toutes"><Choix onPick={() => tap(-1)}>{t.toutes}</Choix></div> : null}
      <div className="jr-foot">{mine === null ? <Lien onClick={() => answer('sourd')}>{t.sourd}</Lien> : <Go tone={ok ? 'ok' : undefined} onClick={next}>{t.suite}</Go>}</div>
    </div>
  );
}

/** The two sounds, each in a word: heard and said before anything is asked. */
function Modeles({ jeu, lang, onDone }: { jeu: Of<'oreille'>; lang: Lang; onDone: (heard: boolean) => void }) {
  const t = MOTS[lang];
  const [heard, setHeard] = useState<string[]>([]);
  const all = jeu.sons.every((s) => heard.includes(s.id));
  return (
    <div className="jr-pm">
      <Consigne label={t.son}>{t.deux}</Consigne>
      <div className="jr-pm-sonner">
        {jeu.sons.map((s) => <Choix key={s.id} fr onPick={() => { void joue({ fr: plain(s.fr) }, 0.85); if (!heard.includes(s.id)) setHeard([...heard, s.id]); }}><Speaker size={22} /><Marks text={s.fr} /><small lang={lang}>{s[lang]}</small><small lang={lang}>{s.how[lang]}</small></Choix>)}
      </div>
      <div className="jr-foot"><Go off={!all} onClick={() => onDone(true)}>{t.dits}</Go>{all ? null : <Lien onClick={() => onDone(false)}>{t.sourd}</Lien>}</div>
    </div>
  );
}

function Oreille(props: Props<'oreille'>) {
  const [pret, setPret] = useState<boolean | null>(null);
  return pret === null ? <Modeles jeu={props.jeu} lang={props.lang} onDone={setPret} /> : <Tours {...props} muet={!pret} />;
}

function Tours({ jeu, lang, answer, muet }: Props<'oreille'> & { muet: boolean }) {
  const t = MOTS[lang];
  const [n, setN] = useState(0);
  const [mine, setMine] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const [lu, setLu] = useState(muet);
  const tour = jeu.tours[n];
  const sonne = useSonne(tour.fr, tour.who);
  const play = useCallback((rate = 1) => { void joue(tour, rate); }, [tour]);
  useEffect(() => play(), [play]);
  const lire = lu || !sonne;
  const last = n === jeu.tours.length - 1;
  const pick = (id: string) => {
    setMine(id);
    if (id === tour.son) { setRight(right + 1); sound.right(n); } else { sound.wrong(); play(0.72); }
  };
  const next = () => { if (last) answer(`${right}/${jeu.tours.length}`); else { setN(n + 1); setMine(null); } };
  const son = jeu.sons.find((s) => s.id === tour.son);
  return (
    <div className="jr-pm">
      <Consigne label={t.son}>{jeu.ask[lang]}</Consigne>
      <Points n={n} of={jeu.tours.length} />
      <div className="jr-pm-ouie">
        {mine === null && !lire ? <button type="button" className="jr-ecoute__play" aria-label={t.encore} onClick={() => play()}><Speaker size={30} /></button> : (
          <p className="jr-phrase" lang="fr">
            {mine === null && lire ? <small lang={lang}>{t.lis} </small> : null}
            {mine === null || !son ? tour.fr : serre(tour.fr).split(new RegExp(`(${son.id === 'u' ? '(?<!o)u' : 'o[uù]'})`, 'i')).map((s, i) => (i % 2 ? <b key={i}>{s}</b> : s))}
            {mine === null ? null : <small lang={lang}> {tour[lang]}</small>}
          </p>
        )}
        {mine === null && !lire ? <button type="button" className="jr-ecoute__slow" onClick={() => play(0.72)}>{t.lent}</button> : null}
      </div>
      <div className="jr-pm-sonner">
        {jeu.sons.map((s) => <Choix key={s.id} fr mark={mine === null ? undefined : s.id === tour.son ? 'ok' : s.id === mine ? 'no' : 'out'} off={mine !== null} onPick={() => pick(s.id)}><Marks text={s.fr} /><small lang={lang}>{s.how[lang]}</small></Choix>)}
      </div>
      <div className="jr-foot">
        {mine !== null ? <Go tone={mine === tour.son ? 'ok' : undefined} onClick={next}>{t.suite}</Go> : lire ? null : <Lien onClick={() => setLu(true)}>{t.sourd}</Lien>}
      </div>
    </div>
  );
}

/** The word's letters on the table, with a few that do not belong. */
function Lettres({ w, de_trop, lang, onDone }: { w: string; de_trop: string; lang: Lang; onDone: (said: string) => void }) {
  const t = MOTS[lang];
  const all = useMemo(() => shuffled(Array.from(w + de_trop), w), [w, de_trop]);
  const [line, setLine] = useState<number[]>([]);
  const full = line.length === w.length;
  const tap = (i: number) => {
    if (full) return;
    sound.tap();
    const now = [...line, i];
    setLine(now);
    if (now.length === w.length) onDone(now.map((k) => all[k]).join(''));
  };
  return (
    <div className="jr-pm-epele" lang="fr">
      <p>{Array.from({ length: w.length }, (_, k) => <i key={k}>{line[k] === undefined ? '' : all[line[k]]}</i>)}</p>
      <div>
        {all.map((l, i) => <button key={i} type="button" className="jr-mot" disabled={line.includes(i) || full} onClick={() => tap(i)}>{l}</button>)}
        <button type="button" className="jr-mot" lang={lang} aria-label={t.efface} disabled={!line.length || full} onClick={() => setLine(line.slice(0, -1))}>⌫</button>
      </div>
    </div>
  );
}

/** A word without a model: typed, else laid with its letters, else read. */
function Memoire({ jeu, lang, answer }: Props<'memoire'>) {
  const t = MOTS[lang];
  const [etat, setEtat] = useState<'ecris' | 'aide' | 'presque' | 'seul' | 'bien' | 'reponse'>('ecris');
  const over = etat === 'seul' || etat === 'bien' || etat === 'reponse';
  const article = jeu.a.split(' ').pop() ?? '';
  const finir = (fin: 'seul' | 'bien' | 'reponse') => {
    setEtat(fin);
    if (fin === 'reponse') sound.wrong(); else sound.right(fin === 'seul' ? 2 : 0);
    void dire(entiere(jeu));
  };
  const ecrit = (text: string) => { if (juger(text, [jeu.w, `${article} ${jeu.w}`, entiere(jeu)]).ok) finir('seul'); else { sound.wrong(); setEtat('presque'); } };
  return (
    <div className="jr-pm">
      <Consigne label={over ? t[etat] : etat === 'ecris' ? t.ecris : t[etat === 'aide' ? 'lettres' : 'presque']}>{jeu.goal[lang]}</Consigne>
      {etat === 'ecris' ? <Saisie lang={lang} hole={jeu} over={false} mark={null} answer={ecrit} help={() => setEtat('aide')} aide={t.aide} /> : (
        <>
          <p className="jr-phrase" lang="fr">{jeu.a} {over ? <b className="jr-pm-la" data-tone={etat === 'reponse' ? 'no' : 'ok'}>{jeu.w}</b> : <span className="jr-trou" data-now />}{/^[.,…]/.test(jeu.b) ? '' : '\u00a0'}{serre(jeu.b)}</p>
          {over ? <p className="jr-tr">{jeu.tr[lang]}</p> : <Lettres w={jeu.w} de_trop={jeu.de_trop} lang={lang} onDone={(said) => finir(said === jeu.w ? 'bien' : 'reponse')} />}
          <div className="jr-foot">{over ? <Go tone={etat === 'reponse' ? undefined : 'ok'} onClick={() => answer(etat === 'seul' ? '1/1' : '0/1')}>{t.suite}</Go> : null}</div>
        </>
      )}
    </div>
  );
}

function Rappel({ jeu, lang, answer }: Props<'rappel'>) {
  const t = MOTS[lang];
  const { line } = jeu;
  const sonne = useSonne(line.fr, line.who);
  const [lu, setLu] = useState(false);
  const [mine, setMine] = useState<Native | null>(null);
  const play = useCallback((rate = 1) => { void say(line, { rate }); }, [line]);
  useEffect(() => play(), [play]);
  const list = useMemo(() => shuffled([jeu.ok, ...jeu.not], line.fr), [jeu, line.fr]);
  const lire = lu || !sonne || mine !== null;
  const ok = mine === jeu.ok;
  return (
    <div className="jr-pm">
      <div className="jr-pm-hier">
        {jeu.la ? null : <Acteur who={line.who} width={76} crop="head" />}
        <div>
          <Consigne label={jeu.label[lang]}>{jeu.ask[lang]}</Consigne>
          {lire ? <p className="jr-phrase" lang="fr">{serre(line.fr)}</p> : null}
          <Sons play={play} lang={lang} />
        </div>
      </div>
      <div className="jr-opts">
        {list.map((o) => <Choix key={o.en} mark={mine === null ? undefined : o === jeu.ok ? 'ok' : o === mine ? 'no' : 'out'} off={mine !== null} onPick={() => { setMine(o); if (o === jeu.ok) sound.right(1); else sound.wrong(); }}>{o[lang]}</Choix>)}
      </div>
      <div className="jr-foot">{mine ? <Go tone={ok ? 'ok' : undefined} onClick={() => answer(ok ? '1/1' : '0/1')}>{t.suite}</Go> : lire ? null : <Lien onClick={() => setLu(true)}>{t.sourd}</Lien>}</div>
    </div>
  );
}

function Regle({ jeu, lang, answer }: Props<'regle'>) {
  const t = MOTS[lang];
  return (
    <div className="jr-pm jr-regle">
      <Consigne label={t.regle}>{jeu.title[lang]}</Consigne>
      <div className="jr-regle__carte jr-pm-regle">
        {[jeu.avant, jeu.apres].map((s, i) => (
          <div key={s.fr} data-apres={i || undefined}>
            <p className="jr-phrase"><button type="button" className="jr-son" aria-label={t.encore} onClick={() => void dire(plain(s.fr))}><Speaker /></button> <Marks text={s.fr} /></p>
            <p className="jr-tr">{s[lang]}</p>
          </div>
        ))}
      </div>
      <p className="jr-regle__texte">{jeu.rule[lang]}</p>
      <div className="jr-foot"><Go onClick={() => answer('ok')}>{t.compris}</Go></div>
    </div>
  );
}

/** The end of day one. Nobody is made to wait: whoever wants to goes on at once. */
function Halte({ jeu, lang, answer, onLeave }: Props<'halte'> & { onLeave?: () => void }) {
  const t = MOTS[lang];
  const demain = () => { answer('demain'); if (onLeave) setTimeout(onLeave, 0); };
  return (
    <div className="jr-pm jr-pm-halte">
      <Consigne label={t.fini}>{jeu.title[lang]}</Consigne>
      <ul>
        {jeu.phrases.map((p) => (
          <li key={p.fr}>
            {p.fr.includes('…') ? <span className="jr-pm-tu" aria-hidden="true">✓</span> : <button type="button" className="jr-son" aria-label={t.encore} onClick={() => void dire(p.fr)}><Speaker /></button>}
            <p><span lang="fr">{serre(p.fr)}</span><small>{p[lang]}</small></p>
          </li>
        ))}
      </ul>
      <p className="jr-pm-suite">{jeu.text[lang]}</p>
      <div className="jr-foot">
        <Go onClick={demain}>{t.demain}</Go>
        <Lien onClick={() => answer('ok')}>{t.deja}</Lien>
      </div>
    </div>
  );
}

export function Premiers({ jeu, lang, answer, onLeave }: { jeu: Jeu; lang: Lang; answer: (value: string) => void; onLeave?: () => void }) {
  const common = { lang, answer };
  switch (jeu.type) {
    case 'dis': return <Dis jeu={jeu} {...common} />;
    case 'muettes': return <Muettes jeu={jeu} {...common} />;
    case 'oreille': return <Oreille jeu={jeu} {...common} />;
    case 'memoire': return <Memoire jeu={jeu} {...common} />;
    case 'rappel': return <Rappel jeu={jeu} {...common} />;
    case 'regle': return <Regle jeu={jeu} {...common} />;
    default: return <Halte jeu={jeu} {...common} onLeave={onLeave} />;
  }
}
