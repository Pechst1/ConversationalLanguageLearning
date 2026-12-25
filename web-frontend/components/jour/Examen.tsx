/**
 * Le jour · the exam at the end of a level: ten questions, everything typed, no words to tap and no
 * answer before the end. It opens when words and rules are there (app/services/jour/examen.py), and
 * the server marks it: what is right is not on this phone until it has been handed in.
 */
import React, { useEffect, useState } from 'react';

import { Saisie, curly } from './Exercices';
import { Croix } from './Jour';
import { jourDit, mots } from './mots';
import type { Epreuve, Note, Source } from './source';
import { Consigne } from './Taches';
import type { Lang } from './types';

export type ExamenProps = {
  source: Pick<Source, 'examen' | 'rendre'>;
  lang: Lang;
  /** it has been marked: the level may be another one now */
  onNote: (note: Note) => void;
  onLeave: () => void;
};

export function Examen({ source, lang, onNote, onLeave }: ExamenProps) {
  const t = mots(lang);
  const [epreuve, setEpreuve] = useState<Epreuve | null | undefined>(undefined);
  const [given, setGiven] = useState<string[] | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [stuck, setStuck] = useState(false);
  const [asked, ask] = useState(0);
  useEffect(() => {
    let on = true;
    setEpreuve(undefined);
    void (source.examen?.() ?? Promise.resolve(null)).catch(() => null).then((e) => { if (on) setEpreuve(e); });
    return () => { on = false; };
  }, [source, asked]);

  const hand = async (all: string[]) => {
    if (!epreuve) return;
    setStuck(false);
    const marked = await (source.rendre?.(epreuve.id, epreuve.tasks.map((task, i) => ({ id: task.id, answer: all[i] ?? '' }))) ?? Promise.resolve(null)).catch(() => null);
    if (!marked) { setStuck(true); return; }
    setNote(marked);
    onNote(marked);
  };
  const answer = (text: string) => {
    const all = [...(given ?? []), text];
    setGiven(all);
    if (epreuve && all.length === epreuve.tasks.length) void hand(all);
  };

  const n = given?.length ?? 0;
  const task = given && epreuve ? epreuve.tasks[n] : undefined;
  return (
    <div className="jr-stand jr-examen" role="dialog" aria-modal="true" aria-label={t.exam}>
      <div className="jr-stand__in">
        <header>
          {task && epreuve ? <div className="jr-barre" role="progressbar" aria-valuemin={0} aria-valuemax={epreuve.tasks.length} aria-valuenow={n} aria-label={t.exam}><i style={{ width: `${(n / epreuve.tasks.length) * 100}%` }} /></div> : <h2>{note ? (note.passed ? t.examPassed : t.examFailed) : t.exam}</h2>}
          <button type="button" className="jr-rondel" aria-label={t.close} onClick={onLeave}><Croix /></button>
        </header>
        {epreuve === undefined ? <p className="jr-tr" role="status">{t.loading}</p>
          : epreuve === null ? (
            <>
              <p className="jr-tr" role="status">{t.stuck}</p>
              <div className="jr-foot"><button type="button" className="jr-go" onClick={() => ask(asked + 1)}>{t.retry}</button></div>
            </>
          ) : note ? <Resultat note={note} lang={lang} />
            : given === null ? (
              <>
                <p className="jr-examen__dit">{t.examIntro(epreuve.tasks.length, epreuve.pass, epreuve.band)}</p>
                <p className="jr-tr">{t.examSafe}</p>
                <div className="jr-foot"><button type="button" className="jr-go" onClick={() => setGiven([])}>{t.start}</button></div>
              </>
            ) : task ? (
              <div className="jr-examen__tache" key={task.id}>
                {task.ask === 'fix' ? (
                  <>
                    <Consigne label={t.fix}>{task.tr}</Consigne>
                    <Saisie lang={lang} rows={2} start={curly(task.wrong ?? '')} over={false} mark={null} button={t.next} answer={answer} />
                  </>
                ) : (
                  <>
                    <Consigne label={t.gapType}>{task.word ?? undefined}</Consigne>
                    <Saisie lang={lang} hole={{ a: task.a, w: '', b: task.b }} over={false} mark={null} button={t.next} answer={answer}>
                      <p className="jr-tr">{task.verb ? <span className="jr-infinitif" lang="fr">{task.verb}</span> : null}{task.tr}</p>
                    </Saisie>
                  </>
                )}
              </div>
            ) : stuck ? (
              <>
                <p className="jr-tr" role="status">{t.examKept}</p>
                <div className="jr-foot"><button type="button" className="jr-go" onClick={() => void hand(given)}>{t.retry}</button></div>
              </>
            ) : <p className="jr-tr" role="status">{t.loading}</p>}
      </div>
      {note ? <div className="jr-stand__foot"><button type="button" className="jr-go" onClick={onLeave}>{t.finish}</button></div> : null}
    </div>
  );
}

function Resultat({ note, lang }: { note: Note; lang: Lang }) {
  const t = mots(lang);
  return (
    <>
      {note.passed && note.next ? <p className="jr-examen__niveau">{note.next}</p> : null}
      <p className="jr-examen__dit">{t.examScore(note.right, note.asked)}{note.passed ? '' : ` ${t.examAgain(note.retry_on ? jourDit(note.retry_on, lang) : null)}`}</p>
      <ol className="jr-examen__liste">
        {note.tasks.map((task) => (
          <li key={task.id} data-mark={task.ok ? 'ok' : 'no'}>
            <span lang="fr">{curly(task.fr)}</span>
            {task.ok ? null : <small>{task.given ? <>{t.youWrote} <span lang="fr">{curly(task.given)}</span></> : t.noAnswer}</small>}
          </li>
        ))}
      </ol>
    </>
  );
}
