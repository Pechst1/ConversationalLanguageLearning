/**
 * Le jour · the way in and the day itself, and what is kept of them.
 */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { Accueil } from './Accueil';
import { Stand } from './Stand';
import { cahier } from './cahier';
import { VIDE, encore, local, programme, racontee, rejouer, reprise, semaine, veille, versionOf, versionOfLevel } from './carnet';
import type { Etat, Store } from './carnet';
import { Jour } from './Jour';
import { Cran, Pratique } from './pratique';
import type { Ronde } from './pratique';
import type { StepOf } from './engine';
import type { Affiche, Kiosque, Nouvelle } from './nouvelle';
import type { Crew, Heard, Tally } from './regie';
import { PORTE_IDS, jouees, ouvertes } from './portes';
import type { Maison } from './portes';
import { HISTOIRES, JOURS, JOURS_B1, jourDe, paquets, versionDe } from './script';
import { setSounds, sound, wakeSounds } from './sounds';
import type { Bilan, How, Source } from './source';
import type { Lang, PorteId, Version } from './types';
import { prepare, setMuted, unlock, warm } from './voice';

export type JourAppProps = { lang: Lang; avatar: AvatarConfig | null; /** who answers the learner's own sentences, if not the server */ judge?: (step: StepOf<'free'>, text: string, how: How) => Promise<Heard | null>; store?: Store; /** the learner's words and rules */ source?: Source; /** Romy's true stories */ presse?: Kiosque; onLeave?: () => void; now?: () => Date; /** straight into a day, at a step */ play?: number; from?: number; version?: Version; /** one more thing for the way in */ extra?: React.ReactNode; /** open where the learner stands first */ standing?: boolean };

/** The day to go back to for an ending not seen yet: the last one, or the evening before, where the other one is decided. */
export const autre = (e: Etat): number | null => {
  const seen = new Set(e.fins ?? []);
  if (seen.size >= 3) return null;
  return [e.chosen.verite === 'tout' ? 'bus' : 'cafes', 'lettre'].some((id) => !seen.has(id)) ? 5 : 4;
};

/** How long the exercises wait for the words of today's story. */
const PATIENCE = 4000;

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** The keyboard takes half the screen: the session keeps to the half that is left. */
function useVisible(): React.CSSProperties {
  const [box, setBox] = useState<React.CSSProperties>({});
  useEffect(() => {
    const visual = window.visualViewport;
    if (!visual) return undefined;
    const read = () => setBox(window.innerHeight - visual.height > 90 ? { height: Math.round(visual.height), top: Math.round(visual.offsetTop), bottom: 'auto' } : {});
    visual.addEventListener('resize', read);
    visual.addEventListener('scroll', read);
    return () => { visual.removeEventListener('resize', read); visual.removeEventListener('scroll', read); };
  }, []);
  return box;
}

export function JourApp({ lang, avatar, judge, store = local, source: given, presse, onLeave, now = () => new Date(), play: straight, from: at, version: voulu, extra, standing }: JourAppProps) {
  const [etat, setEtat] = useState<Etat | null>(null);
  const [playing, setPlaying] = useState<{ n: number; from: number; run: number; version: Version } | null>(straight ? { n: straight, from: at ?? 0, run: 1, version: voulu ?? 'A2' } : null);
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

  const visible = useVisible();
  const own = useMemo(() => cahier(), []);
  const source = given ?? own;
  const [bilan, setBilan] = useState<Bilan | null>(null);
  const asked = useRef<Promise<Bilan | null>>(Promise.resolve(null));
  const [stand, setStand] = useState(Boolean(standing));
  useEffect(() => {
    let on = true;
    asked.current = source.standing(lang).then((b) => { if (on && b) setBilan(b); return b; });
    return () => { on = false; };
  }, [source, lang]);
  const ready = etat !== null;
  // the house as the server last said; what this phone remembers of it until then, and without a net
  const [maison, setMaison] = useState<Maison | null>(null);
  const [neuve, setNeuve] = useState<PorteId | null>(null);
  const habite = useCallback((m: Maison | null | undefined) => {
    if (!m) return;
    setMaison(m);
    const open = ouvertes(m);
    if (open.join() !== (latest.current.portes ?? []).join()) keep((e) => ({ ...e, portes: open }));
  }, [keep]);
  useEffect(() => {
    if (!ready) return undefined;
    let on = true;
    void source.maison().catch(() => null).then((m) => { if (on) habite(m); });
    return () => { on = false; };
  }, [ready, source, habite]);
  // the leaves of this session, as they are paid
  const [leaves, setLeaves] = useState(0);
  useEffect(() => source.gagne((n) => { setLeaves((all) => all + n); setTimeout(sound.leaf, 260); }), [source]);
  // the level decides how the story is told; a day that is being played stays as it is
  const band = bilan?.level?.band;
  useEffect(() => { if (ready && band && versionDe(band) !== latest.current.version) keep((e) => ({ ...e, version: versionDe(band) })); }, [ready, band, keep]);
  const run = playing?.run ?? 0;
  // one stair for the day, from where it was left; it moves by itself while playing
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cran = useMemo(() => new Cran(latest.current.cran), [run, ready]);
  // today's round is asked for before the day begins to play (its first step may need it)
  const round = useRef<{ run: number; ronde: Promise<Ronde | null>; nouvelle: Promise<Nouvelle | null> } | null>(null);
  useIsoLayoutEffect(() => {
    if (!ready || playing === null || round.current?.run === run) return;
    const today = jourDe(playing.n, playing.version);
    const nouvelle = today.steps.some((s) => s.do === 'nouvelle') && presse ? presse.ouvrir(lang).catch(() => null) : Promise.resolve(null);
    const open = async () => {
      if (!today.steps.some((s) => s.do === 'prep')) return null;
      // the words of her story are met first, if it is here in time
      const story = await Promise.race([nouvelle, new Promise<null>((done) => setTimeout(() => done(null), PATIENCE))]);
      return source.open(story ? { ...today, learn: { ...today.learn, words: [...today.learn.words, ...story.mots] } } : today, lang);
    };
    round.current = { run, nouvelle, ronde: open().catch(() => null) };
  }, [playing, run, ready, source, presse, lang]);

  // whether the learner may answer aloud, once today's round is there
  const [aloud, setAloud] = useState<Ronde | null>(null);
  useEffect(() => {
    let on = true;
    setAloud(null);
    void round.current?.ronde.then((r) => { if (on && r?.id && r.aloud && source.entendre) setAloud(r); });
    return () => { on = false; };
  }, [playing, ready, source]);
  const entendre = useMemo(() => (aloud && source.entendre ? (take: Blob, lignes: string[]) => source.entendre!(aloud, take, lignes) : undefined), [aloud, source]);

  const plan = programme(etat ?? VIDE, now());
  const version = versionOf(etat ?? VIDE);
  const next = jourDe(plan.n, version);
  useEffect(() => { if (ready) paquets(next).forEach(warm); }, [ready, next]);
  // what is in her paper today, while it has not been played
  const [affiche, setAffiche] = useState<Affiche | null>(null);
  const idle = playing === null;
  useEffect(() => {
    if (!presse || !idle) return undefined;
    let on = true;
    void presse.affiche(lang).catch(() => null).then((a) => { if (on) setAffiche(a); });
    return () => { on = false; };
  }, [presse, lang, idle]);

  if (!etat) return <div className="jr-app" />;
  // the app's server answers; on the private page Claude does (juge.ts)
  const answers: Crew['judge'] = async (step, text, again, helped) => {
    const how = { chosen: latest.current.chosen, again, helped };
    if (judge) {
      const heard = await judge(step, text, how);
      if (heard?.live?.on && !again) source.payer?.(step, text, helped);
      return heard;
    }
    const ronde = await round.current?.ronde;
    return ronde && source.parler ? source.parler(ronde, step, text, how, lang) : null;
  };
  const play = async (n: number) => {
    unlock();
    wakeSounds();
    // the very first time the level may still be on its way
    if (!versionOfLevel(latest.current)) {
      const b = await Promise.race([asked.current.catch(() => null), new Promise<null>((done) => setTimeout(() => done(null), PATIENCE / 2))]);
      if (b?.level) keep((e) => ({ ...e, version: versionDe(b.level?.band) }));
    }
    const here = latest.current;
    // the story once more, for another ending
    const back = n > 0 && n <= JOURS.length && racontee(here);
    setLeaves(0);
    setNeuve(null);
    if (back) keep((e) => encore(e, n));
    setPlaying({ n, from: back ? 0 : reprise(here, n), run: run + 1, version: versionOf(here) });
  };
  const practice = async () => {
    const ronde = await round.current?.ronde;
    if (!ronde || ronde.done) return null;
    [...ronde.words, ...ronde.check].forEach((w) => prepare(w.fr));
    return new Pratique(ronde, {
      cran,
      file: (reponse, verite) => { source.file(ronde, reponse, verite); keep((e) => ({ ...e, cran: cran.value })); },
    });
  };
  const finish = async () => {
    const b = await source.finish((await round.current?.ronde) ?? null).catch(() => null);
    if (b) setBilan(b);
    habite(b?.house);
  };
  const open = maison ? ouvertes(maison) : etat.portes ?? [];
  const closed = PORTE_IDS.some((p) => !open.includes(p));
  const ouvrir = async (porte: PorteId) => {
    wakeSounds();
    const m = await source.ouvrir(porte).catch(() => null);
    if (!m || !m.open.includes(porte)) return false;
    sound.door();
    setNeuve(porte);
    habite(m);
    keep((e) => ({ ...e, suit: porte }));
    return true;
  };
  const day = playing ? jourDe(playing.n, playing.version) : null;
  return (
    <div className="jr-app" style={visible}>
      {day && playing ? (
        <Jour
          key={playing.run} day={day} lang={lang} avatar={avatar} from={playing.from} chosen={etat.chosen} judge={answers} said={etat.dit} fins={etat.fins} practice={practice} nouvelle={async () => (await round.current?.nouvelle) ?? null} cran={cran} entendre={entendre} muted={muted}
          leaves={leaves} porte={closed && maison?.gold ? { balance: maison.gold.balance, price: maison.price } : null}
          after={day.n ? <Stand bilan={bilan} lang={lang} onLeave={() => setPlaying(null)} last /> : null}
          onMute={() => { setMuted(!muted); setSounds(muted); mute(!muted); }}
          choose={(key, value) => keep((e) => ({ ...e, chosen: { ...e.chosen, [key]: value } }))}
          keep={(key, text) => keep((e) => ({ ...e, dit: { ...e.dit, [key]: text } }))}
          onFin={(id) => keep((e) => ({ ...e, fins: (e.fins ?? []).includes(id) ? e.fins : [...(e.fins ?? []), id] }))}
          onAt={(step) => { if (day.n) keep((e) => ({ ...e, at: { day: day.n, step, version: playing.version } })); }}
          onDone={(tally: Tally) => {
            // her story alone is an extra: it does not stand for a day
            keep((e) => ({ ...e, said: e.said + tally.said + tally.oral, ...(day.n ? { at: null, cran: cran.value, done: { ...e.done, [day.n]: now().toISOString() } } : {}) }));
            void finish();
          }}
          onLeave={() => setPlaying(null)}
        />
      ) : (
        <Accueil
          days={plan.porte ? HISTOIRES[plan.porte] : version === 'B1' ? JOURS_B1 : JOURS} toutes={[...(version === 'B1' ? JOURS_B1 : JOURS), ...open.flatMap((p) => HISTOIRES[p])]} today={next} before={jourDe(veille(etat, plan.n), version)} done={Object.keys(etat.done).map(Number)} started={reprise(etat, plan.n) > 0} version={plan.finished || plan.porte ? null : version} onVersion={(v) => keep((e) => ({ ...e, voulu: v }))} waiting={plan.waiting}
          porte={plan.porte} racontee={racontee(etat)} maison={{ open, soirs: Object.fromEntries(PORTE_IDS.map((p) => [p, jouees(etat.done, p)])) as Record<PorteId, number>, price: maison?.price ?? 0, or: maison?.gold?.balance ?? null, neuve }}
          onOpen={ouvrir} onSuit={(p) => keep((e) => ({ ...e, suit: p ?? undefined }))} onAgain={(p) => keep((e) => rejouer(e, p))}
          finished={plan.finished} semaine={semaine(etat, now())} affiche={affiche} lang={lang} avatar={avatar} onPlay={(n) => void play(n)} onLeave={onLeave} extra={extra} bilan={bilan} fins={etat.fins} other={autre(etat)} onStand={() => setStand(true)}
        />
      )}
      {stand && !playing ? <Stand bilan={bilan} lang={lang} onLeave={() => setStand(false)} /> : null}
    </div>
  );
}
