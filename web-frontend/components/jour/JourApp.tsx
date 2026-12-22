/**
 * Le jour · the way in and the day itself, and what is kept of them.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { Accueil } from './Accueil';
import { VIDE, local, programme } from './carnet';
import type { Etat, Store } from './carnet';
import { Jour } from './Jour';
import type { Crew, Tally } from './regie';
import { JOURS } from './script';
import { setSounds, wakeSounds } from './sounds';
import type { Lang } from './types';
import { setMuted, unlock, warm } from './voice';

export type JourAppProps = { lang: Lang; avatar: AvatarConfig | null; judge?: Crew['judge']; store?: Store; onLeave?: () => void; now?: () => Date; /** straight into a day, at a step */ play?: number; from?: number; /** one more thing for the way in */ extra?: React.ReactNode };

export function JourApp({ lang, avatar, judge, store = local, onLeave, now = () => new Date(), play: straight, from: at, extra }: JourAppProps) {
  const [etat, setEtat] = useState<Etat | null>(null);
  const [playing, setPlaying] = useState<{ n: number; from: number; run: number } | null>(straight ? { n: straight, from: at ?? 0, run: 1 } : null);
  const [muted, mute] = useState(false);
  const latest = useRef<Etat>(VIDE);
  useEffect(() => {
    let on = true;
    void Promise.resolve(store.load()).then((e) => {
      if (!on) return;
      latest.current = e ?? VIDE;
      setEtat(latest.current);
    });
    return () => { on = false; };
  }, [store]);
  const keep = useCallback((change: (e: Etat) => Etat) => {
    latest.current = change(latest.current);
    setEtat(latest.current);
    store.save(latest.current);
  }, [store]);

  const plan = programme(etat ?? VIDE, JOURS.length, now());
  useEffect(() => { warm(plan.n); }, [plan.n]);

  if (!etat) return <div className="jr-app" />;
  const play = (n: number) => {
    unlock();
    wakeSounds();
    if (plan.finished) keep((e) => ({ ...VIDE, said: e.said }));
    setPlaying({ n, from: !plan.finished && etat.at?.day === n ? etat.at.step : 0, run: (playing?.run ?? 0) + 1 });
  };
  const day = JOURS.find((d) => d.n === playing?.n);
  return (
    <div className="jr-app">
      {day && playing ? (
        <Jour
          key={playing.run} day={day} lang={lang} avatar={avatar} from={playing.from} chosen={etat.chosen} judge={judge} muted={muted}
          onMute={() => { setMuted(!muted); setSounds(muted); mute(!muted); }}
          choose={(key, value) => keep((e) => ({ ...e, chosen: { ...e.chosen, [key]: value } }))}
          onAt={(step) => keep((e) => ({ ...e, at: { day: day.n, step } }))}
          onDone={(tally: Tally) => keep((e) => ({ ...e, at: null, said: e.said + tally.said, done: { ...e.done, [day.n]: now().toISOString() } }))}
          onLeave={() => setPlaying(null)}
        />
      ) : (
        <Accueil
          days={JOURS} today={JOURS[plan.n - 1]} done={Object.keys(etat.done).map(Number)} started={etat.at?.day === plan.n && etat.at.step > 0} waiting={plan.waiting}
          lang={lang} avatar={avatar} onPlay={play} onLeave={onLeave} extra={extra}
        />
      )}
    </div>
  );
}
