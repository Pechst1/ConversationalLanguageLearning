/**
 * Le jour · «How fast?»: the three speeds beside each other (app/services/jour/allure.py), and what each one means
 * for this learner: minutes, words, when the next level comes, and the gold there is for writing more.
 */
import React, { useState } from 'react';

import { GoldGlyph } from '@/components/gold/GoldGlyph';

import { Feuille } from './Heft';
import { Coche } from './Marques';
import { mots } from './mots';
import type { Allures, Vitesse } from './source';
import { sound } from './sounds';
import type { Lang } from './types';

/** The way in, wherever the speed says something: beside the minutes of a day, and under the way to the level. */
export function TempoLien({ allures, lang, onOpen }: { allures?: Allures; lang: Lang; onOpen?: () => void }) {
  return allures && onOpen ? <button type="button" className="jr-link" onClick={onOpen}>{mots(lang).paceNow(allures.now)}</button> : null;
}

export function Tempo({ allures, to, minutes, lang, onChoose, onLeave }: { allures: Allures; /** the next level */ to: string | null; /** how long a day gets when «Getting ready» takes so many seconds */ minutes: (seconds: number) => number; lang: Lang; /** false: it could not be kept */ onChoose: (v: Vitesse) => Promise<boolean>; onLeave: () => void }) {
  const t = mots(lang);
  const [wanted, setWanted] = useState<Vitesse | null>(null);
  const [state, setState] = useState<'idle' | 'kept' | 'failed'>('idle');
  const now = wanted ?? allures.now;
  const choose = (v: Vitesse) => {
    if (v === now) return;
    sound.tap();
    setWanted(v);
    setState('idle');
    void onChoose(v).then((ok) => { setWanted(null); setState(ok ? 'kept' : 'failed'); });
  };
  return (
    <Feuille title={t.paceTitle} lang={lang} onLeave={onLeave}>
      <div className="jr-allures" role="radiogroup" aria-label={t.paceTitle}>
        {allures.options.map(({ pace, seconds, written, words_week, weeks }) => (
          <button key={pace} type="button" role="radio" aria-checked={pace === now} disabled={wanted !== null} onClick={() => choose(pace)}>
            <strong>{t.paces[pace]}<i aria-hidden="true">{pace === now ? <Coche /> : null}</i></strong>
            <span>{t.paceDay(minutes(seconds))} · {t.paceWords(words_week)}</span>
            {to && weeks ? <span>{t.paceLevel(to, weeks[0], weeks[1])}</span> : null}
            <span className="jr-allures__or"><GoldGlyph size={15} />{t.paceWrite(written)}</span>
          </button>
        ))}
      </div>
      <p className="jr-tr" role="status">{state === 'failed' ? t.paceFailed : state === 'kept' ? t.paceKept : t.paceHow}</p>
    </Feuille>
  );
}
