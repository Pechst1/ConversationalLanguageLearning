/**
 * Le jour · the way in and the day itself, and what is kept of them.
 */
import React, { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';
import { jourEnsembleOn } from '@/lib/launch-flags';

import { Accueil } from './Accueil';
import type { Lettre, Suite } from './Aide';
import { Arrivee } from './Arrivee';
import { Examen } from './Examen';
import { Francais } from './Francais';
import { EnsembleContext } from './Lieux';
import { Avance } from './Ligne';
import { Stand } from './Stand';
import { Tempo } from './Tempo';
import type { Etape } from './Suite';
import { Themes } from './Themes';
import { Veillee } from './Veillee';
import type { Coulisse } from './Veillee';
import { cahier } from './cahier';
import { ENTRE, SEMAINE, VIDE, VU, choisie, compter, dayOf, dejaJoue, depuis, dite, encore, entre, episode, finir, fondre, garderLieu, lieuDici, local, marquer, nouveau, programme, racontee, rejouer, reprise, semaine, semaineDe, veille, versionOf, versionOfLevel, voir, voyage } from './carnet';
import type { Etat, Soiree, Store } from './carnet';
import { Chrono } from './chrono';
import { Jour } from './Jour';
import { JEU_COMPTE, JEU_SECONDES, allege, choisir, duJour, garnir, journee, plusCourt, preuves, ratees, soiree as nouvelleSoiree } from './journee';
import type { Reponse1 } from './journee';
import { Cran, Pratique } from './pratique';
import type { Ronde } from './pratique';
import type { StepOf } from './engine';
import type { Affiche, Kiosque, Nouvelle } from './nouvelle';
import type { Crew, Heard, Tally } from './regie';
import { PORTES, PORTE_IDS, jouees, ouvertes, tropHaut } from './portes';
import type { Maison } from './portes';
import type { Saison } from './saison';
import { mots, nommer } from './mots';
import { RIEN } from './salle/matiere';
import type { Matiere } from './salle/matiere';
import { AUCUN } from './salle/memoire';
import { Salle } from './salle/Salle';
import { HISTOIRES, enDouceur, enRevue, episodeDe, jourDe, paquets, saison as episodes, versionDe } from './script';
import { AVIS_APRES, NIVEAUX, ajuster } from './script/entree';
import type { Avis, Niveau } from './script/entree';
import type { Folge } from './Heft';
import { Chez, Soir } from './Soir';
import { motsEnsemble } from './soirees';
import { setSounds, sound, wakeSounds } from './sounds';
import type { Reveil } from './reveil';
import type { Bilan, Depart, How, Resultat, Source } from './source';
import { minutesDe, spreads } from './engine';
import type { Day, Lang, Lieu, PorteId, T, Version, Who } from './types';
import { VestiaireContext } from './vestiaire';
import type { Piece } from './vestiaire';
import { INVITE_APRES } from './voisinage';
import type { Ragot, Voisins } from './voisinage';
import { prepare, setMuted, unlock, warm } from './voice';

export type JourAppProps = { lang: Lang; avatar: AvatarConfig | null; /** who answers the learner's own sentences, if not the server */ judge?: (step: StepOf<'free'>, text: string, how: How) => Promise<Heard | null>; store?: Store; /** the learner's words and rules */ source?: Source; /** Romy's true stories */ presse?: Kiosque; /** may somebody from the house write in the morning? */ reveil?: Reveil; /** the episodes that do not come with the app */ saison?: Saison; /** the way to the settings */ onReglages?: () => void; now?: () => Date; /** straight into a day, at a step */ play?: number; from?: number; version?: Version; /** one more thing for the way in */ extra?: React.ReactNode; /** open where the learner stands first */ standing?: boolean; /** open Romy's compartment, for today's paper */ journal?: boolean };

/** Whether the story has gone on after its first week: then what was decided there stays. */
export const passee = (e: Etat): boolean => Object.keys(e.done).some((d) => episode(Number(d)) && Number(d) > SEMAINE) || (e.at !== null && episode(e.at.day) && e.at.day > SEMAINE);
/** The day to go back to for an ending of the first week not seen yet: the last one, or the evening before, where the other one is decided. */
export const autre = (e: Etat): number | null => {
  const seen = new Set(e.fins ?? []);
  if (passee(e)) return null;
  if (seen.size >= 3) return null;
  return [e.chosen.verite === 'tout' ? 'bus' : 'cafes', 'lettre'].some((id) => !seen.has(id)) ? 5 : 4;
};

/** Getting ready, where nobody knows how long it takes; and Romy's paper alone. */
const PRET = 215;
const MINUTES_JOURNAL = 4;
/** After so many days somebody has forgotten a little. */
const OUBLI = 4;
/** What a day is called while it is on its way: somebody from the café stands in for it. */
const attendue = (n: number, title: T): Day => ({ ...jourDe(ENTRE + 1), n, title });

/** What is on, and how: as it is written, with a hand to hold on to at A1, and without anything new while the story rests. */
type Joue = { n: number; version: Version; doux?: boolean; revue?: boolean };
const leJour = ({ n, version, doux, revue }: Joue): Day => {
  const day = jourDe(n, version);
  const told = revue ? enRevue(day) : day;
  return doux ? enDouceur(told) : told;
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

export function JourApp({ lang, avatar, judge, store = local, source: given, presse, reveil, saison, onReglages, now = () => new Date(), play: straight, from: at, version: voulu, extra, standing, journal: demande }: JourAppProps) {
  const [etat, setEtat] = useState<Etat | null>(null);
  const [playing, setPlaying] = useState<Joue & { from: number; run: number; /** seen once more: nothing is decided and nothing counts */ revoir?: boolean } | null>(straight ? { n: straight, from: at ?? 0, run: 1, version: voulu ?? 'A2', doux: straight > 0 && voulu === 'A1' } : null);
  // every time something is played has a number of its own: a chapter and then an episode are two rounds of exercises
  const runs = useRef(1);
  const [muted, mute] = useState(false);
  // the day as one way with a game at its end (journee.ts): a sample, and off unless it is switched on
  const [ensemble] = useState(jourEnsembleOn);
  /** what is being played is the thing of the day, so the game follows */
  const compteJour = useRef(false);
  /** its round and what was left out of it, what was answered so far, and what the games have anyway */
  const coulisse = useRef<Coulisse>({ ronde: null, laisse: null });
  const donnees = useRef<Reponse1[]>([]);
  const fonds = useRef<Matiere | null>(null);
  const [veillee, setVeillee] = useState<Soiree | null>(null);
  const [francais, setFrancais] = useState(false);
  const vers = useMemo(() => ({ onFrancais: () => setFrancais(true) }), []);
  const latest = useRef<Etat>(VIDE);
  useEffect(() => {
    let on = true;
    void Promise.resolve(store.load()).then((e) => {
      if (!on) return;
      latest.current = e ?? VIDE;
      setEtat(latest.current);
    });
    // more was played on another phone, or by somebody else on this one
    const stop = store.suivre?.((e) => {
      if (!on) return;
      latest.current = latest.current.pour === e.pour || !latest.current.pour ? fondre(latest.current, e) : e;
      setEtat(latest.current);
    });
    return () => { on = false; stop?.(); };
  }, [store]);
  const keep = useCallback((change: (e: Etat) => Etat) => {
    latest.current = change(latest.current);
    setEtat(latest.current);
    store.save(latest.current);
  }, [store]);

  // how long the day that is on is really played
  const chrono = useRef(new Chrono());
  const pas = useRef<number | null>(null);
  const vie = useCallback(() => chrono.current.vie(), []);
  useEffect(() => {
    if (!playing) return undefined;
    const { n, revoir } = playing;
    const see = () => {
      if (document.visibilityState === 'visible') { vie(); return; }
      chrono.current.pause();
      const counted = revoir || !n ? latest.current : compter(latest.current, n, chrono.current.lire());
      if (counted !== latest.current) keep(() => counted);
    };
    window.addEventListener('pointerdown', vie);
    window.addEventListener('keydown', vie);
    // before the account hears of it (compte.ts), so that it goes out with the rest
    document.addEventListener('visibilitychange', see, true);
    return () => { window.removeEventListener('pointerdown', vie); window.removeEventListener('keydown', vie); document.removeEventListener('visibilitychange', see, true); };
  }, [playing, vie, keep]);

  const visible = useVisible();
  const own = useMemo(() => cahier(), []);
  const source = given ?? own;
  const [bilan, setBilan] = useState<Bilan | null>(null);
  const asked = useRef<Promise<Bilan | null>>(Promise.resolve(null));
  const [attend, setAttend] = useState(true);
  const [stand, setStand] = useState(Boolean(standing));
  // the choice of the speed, over whatever page it was opened from
  const [tempo, setTempo] = useState(false);
  useEffect(() => {
    let on = true;
    setAttend(true);
    asked.current = source.standing(lang).then((b) => { if (on && b) setBilan(b); return b; }).finally(() => { if (on) setAttend(false); });
    return () => { on = false; };
  }, [source, lang]);
  const [epreuve, setEpreuve] = useState(false);
  const passer = source.examen ? () => { setPlaying(null); setStand(false); setEpreuve(true); } : undefined;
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
  // the pieces the day has brought to wear, for its last card
  const vestiaire = useContext(VestiaireContext);
  const [cadeaux, setCadeaux] = useState<Piece[]>([]);
  // the rule's questions of the day that has just ended, first tries only
  const [premiers, setPremiers] = useState<Tally['first'] | undefined>();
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
    const today = leJour(playing);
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

  // the way in: by itself for somebody new, and again from the page that explains the app
  const [entree, setEntree] = useState<'tout' | 'niveau' | null>(null);
  const [suite, setSuite] = useState<(Suite & { n: number }) | null>(null);
  const plan = programme(etat ?? VIDE, now());
  const route = voyage(etat ?? VIDE, now());
  // the story and the themes: it opens where one was last
  const [lieu, setLieu] = useState<Lieu>(() => (ensemble && !demande ? 'histoire' : lieuDici()));
  // the other learners of the house: asked for where they can be seen, and at the end of a day
  const [voisins, setVoisins] = useState<Voisins | null>(null);
  const [ragot, setRagot] = useState<Ragot | null>(null);
  const [soir, setSoir] = useState<'ragot' | 'invite' | null>(null);
  const [chez, setChez] = useState(false);
  const resteLa = useRef(false);
  /** the evening while it is on its way: who lives here, and what somebody has to tell. The server tells it once, so nobody walks past it */
  const raconte = useRef<Promise<{ gens?: Voisins | null; dit?: Ragot | null }> | null>(null);
  const enPartant = useRef(false);
  resteLa.current = playing !== null;
  const salle = ready && lieu === 'jeux';
  useEffect(() => {
    if (!salle || !source.voisins) return undefined;
    let on = true;
    void source.voisins.lire().then((v) => { if (on && v) setVoisins(v); });
    return () => { on = false; };
  }, [salle, source]);
  const aller = (l: Lieu) => { if (!ensemble) garderLieu(l); setFrancais(false); setLieu(l); };
  // the games are played with the learner's weak spots; without the server with those this phone knows
  const matiere = useCallback(async () => (await source.jeux?.(lang).catch(() => null)) ?? own.jeux?.(lang) ?? null, [source, own, lang]);
  /** what was fetched when the day began is enough for its end */
  const provision = useCallback(async () => fonds.current ?? matiere(), [matiere]);
  const version = versionOf(etat ?? VIDE);
  // the season as the server has it: how many episodes there are, and the next two on this phone
  const [vieille, setVieille] = useState(false);
  const [, setVenu] = useState(0);
  const [absent, setAbsent] = useState<string | null>(null);
  const suivant = episode(plan.n) ? plan.n : null;
  useEffect(() => {
    if (!saison || !ready) return undefined;
    let on = true;
    void saison.liste().then((list) => {
      if (!on || !list) return;
      const { n, vieille: old } = saison.ecrits();
      setVieille(old);
      if (n !== (latest.current.ecrits ?? 0)) keep((e) => ({ ...e, ecrits: n }));
      setVenu((x) => x + 1);
    });
    return () => { on = false; };
  }, [saison, ready, keep]);
  const chercher = useCallback(async (n: number, v: Version) => {
    if (!saison) return false;
    setAbsent(null);
    const ok = await saison.amener(n, v);
    if (ok) setVenu((x) => x + 1);
    else setAbsent(`${n}-${v}`);
    return ok;
  }, [saison]);
  useEffect(() => {
    if (!saison || !suivant) return;
    // this one with its voices, the next one after it, and then the words of the ones already played, for the notebook
    void (async () => {
      if (!await chercher(suivant, version)) return;
      await saison.sonner(suivant, version);
      if (suivant < saison.ecrits().n && await saison.amener(suivant + 1, version)) await saison.sonner(suivant + 1, version);
      let more = false;
      for (const n of Object.keys(latest.current.done).map(Number).filter((d) => episode(d) && !episodeDe(d, version))) more = (await saison.amener(n, version)) || more;
      if (more) setVenu((x) => x + 1);
    })();
  }, [saison, suivant, version, chercher, etat?.ecrits]);
  const la = !episode(plan.n) || episodeDe(plan.n, version) !== null;
  const titre = saison?.entree(plan.n)?.titre;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const next = useMemo(() => (la ? leJour({ n: plan.n, version, doux: version === 'A1', revue: entre(plan.n) && !plan.finished }) : attendue(plan.n, titre ?? { fr: '…', de: '', en: '' })), [la, plan.n, plan.finished, version, titre]);
  const enRoute = route ? jourDe(route.n) : null;
  useEffect(() => { if (ready) paquets(lieu === 'themes' && enRoute ? enRoute : next).forEach(warm); }, [ready, next, lieu, enRoute]);
  // what is in her paper today, while it has not been played
  const [affiche, setAffiche] = useState<Affiche | null>(null);
  // whoever comes for it finds her compartment open, once
  const [journal, setJournal] = useState(Boolean(demande));
  const idle = playing === null;
  useEffect(() => {
    if (!presse || !idle) return undefined;
    let on = true;
    void presse.affiche(lang).catch(() => null).then((a) => { if (on) setAffiche(a); });
    return () => { on = false; };
  }, [presse, lang, idle]);

  // once today is played, whether somebody may write tomorrow: asked anew each time one comes home, until there is an answer
  const [matin, setMatin] = useState<Lettre | null>(null);
  const jouee = idle && ready && plan.waiting;
  useEffect(() => {
    setMatin(null);
    if (!reveil || !jouee) return undefined;
    let on = true;
    void reveil.demander().catch(() => null).then((heure) => { if (on && heure) setMatin({ heure, dit: null }); });
    return () => { on = false; };
  }, [reveil, jouee]);
  const repondre = async (oui: boolean) => {
    if (!reveil || !matin) return;
    if (!oui) { reveil.non(); setMatin({ ...matin, dit: 'non' }); return; }
    setMatin({ ...matin, attend: true });
    const dit = await reveil.oui().catch(() => 'panne' as const);
    setMatin((m) => m && { heure: m.heure, dit });
  };

  if (!etat) return <div className="jr-app" />;
  // the app's server answers; on the private page Claude does (juge.ts)
  const answers: Crew['judge'] = async (step, text, again, helped, spoken) => {
    const how = { chosen: latest.current.chosen, again, helped, spoken };
    if (judge) {
      const heard = await judge(step, text, how);
      if (heard?.live?.on && !again) source.payer?.(step, text, helped);
      return heard;
    }
    const ronde = await round.current?.ronde;
    return ronde && source.parler ? source.parler(ronde, step, text, how, lang) : null;
  };
  // the server files it with the sentence it belongs to (app/services/jour/retour.py)
  const mended: Crew['mended'] = (step, text, ok) => {
    void round.current?.ronde.then((r) => { if (r?.id && step.talk) source.file(r, { id: `t:${step.talk.join(':')}`, format: 'fix', answer: text }, { ok, open: !ok, fr: '', tr: '' }); });
  };
  const play = async (n: number, how?: 'neuf' | 'revoir') => {
    unlock();
    wakeSounds();
    // the very first time the level may still be on its way
    if (!versionOfLevel(latest.current)) {
      const b = await Promise.race([asked.current.catch(() => null), new Promise<null>((done) => setTimeout(() => done(null), PATIENCE / 2))]);
      if (b?.level) keep((e) => ({ ...e, version: versionDe(b.level?.band) }));
    }
    const here = latest.current;
    compteJour.current = ensemble && how !== 'revoir' && duJour(journee(here, now(), { affiche: affiche !== null }), n);
    coulisse.current = { ronde: null, laisse: null };
    donnees.current = [];
    setVeillee(null);
    if (compteJour.current) void matiere().then((m) => { fonds.current = m; }).catch(() => undefined);
    if (episode(n) && !episodeDe(n, versionOf(here)) && !(await chercher(n, versionOf(here)))) return;
    // the first week once more, for another ending; the whole story from the beginning; or an episode just to see it again
    const back = how === 'neuf' || (how !== 'revoir' && episode(n) && n <= SEMAINE && racontee(here) && !passee(here));
    setLeaves(0);
    setCadeaux([]);
    setRagot(null);
    raconte.current = null;
    enPartant.current = false;
    setSoir(null);
    setNeuve(null);
    if (back) keep((e) => encore(e, n));
    runs.current += 1;
    const anew = back || how === 'revoir';
    const texte = episodeDe(n, versionOf(here))?.texte;
    const from = anew ? 0 : reprise(here, n, texte);
    chrono.current = new Chrono(anew ? 0 : dejaJoue(here, n, texte));
    pas.current = null;
    setPlaying({ n, from, run: runs.current, version: dite(n, versionOf(here)), doux: n > 0 && versionOf(here) === 'A1', revue: entre(n) && !programme(here, now()).finished, revoir: how === 'revoir' });
  };
  // where somebody begins: how the story is told changes at once, the exercises when the server has it
  const ici = (): Niveau => NIVEAUX.find((x) => x === bilan?.level?.band.slice(0, 2)) ?? versionOf(latest.current);
  const poser = async (v: Version, depart: Depart) => {
    keep((e) => ({ ...e, version: v, voulu: v }));
    const r = await Promise.race([source.niveau?.(depart) ?? Promise.resolve(null), new Promise<null>((done) => setTimeout(() => done(null), PATIENCE))]);
    if (r) setBilan(r.bilan);
    // from here on the level decides again, unless an exam has already said more
    if (r?.set) keep((e) => choisie(e, v, r.bilan.level ? versionDe(r.bilan.level.band) : v));
  };
  const arriver = async (v: Version, depart: Depart) => {
    const first = nouveau(latest.current);
    await poser(v, depart);
    keep((e) => voir(e, VU.arrivee));
    setEntree(null);
    if (first) await play(1);
  };
  const juger = (n: number, felt: Avis) => {
    const [v, niveau] = [versionOf(latest.current), ici()];
    const to = ajuster(felt, v, niveau);
    const same = to.version === v && to.niveau === niveau;
    keep((e) => ({ ...voir(e, VU.avis(n)), ...(same && felt === 'hard' ? { cran: 0 } : {}) }));
    setSuite({ n, ...(to.version !== v ? { version: to.version, up: felt === 'easy' } : same ? { soft: felt === 'hard', top: felt === 'easy' } : { niveau: to.niveau }) });
    const depart: Depart = { level: to.niveau, how: 'felt', day: n, felt };
    if (same) void source.niveau?.(depart); else void poser(to.version, depart);
  };
  const practice = async () => {
    const ronde = await round.current?.ronde;
    if (!ronde || ronde.done) return null;
    [...ronde.words, ...ronde.check].forEach((w) => prepare(w.fr));
    // the game asks for a part of it
    const leger = compteJour.current ? allege(ronde) : null;
    coulisse.current = { ronde, laisse: leger?.laisse ?? null };
    return new Pratique(leger?.ronde ?? ronde, {
      cran,
      file: (reponse, verite) => { if (!verite.open) donnees.current.push({ id: reponse.id, format: reponse.format, ok: verite.ok }); source.file(ronde, reponse, verite); keep((e) => ({ ...(playing?.revoir || !playing?.n ? e : compter(e, playing.n, chrono.current.lire())), cran: cran.value })); },
    });
  };
  const conclure = async (resultat?: Resultat): Promise<{ gens?: Voisins | null; dit?: Ragot | null }> => {
    const mine = runs.current;
    const gens = resultat || playing?.n ? source.voisins?.lire() : null;
    const b = await source.finish((await round.current?.ronde) ?? null, resultat).catch(() => null);
    if (b) setBilan(b);
    habite(b?.house);
    // what was decided today, and what was kept up, may have brought something to wear
    const won = await vestiaire?.relire();
    if (won?.length && runs.current === mine) setCadeaux(won);
    const v = await gens;
    if (v) setVoisins(v);
    // what is asked for is told: not to somebody who has gone already
    if (!v?.joined || !resteLa.current || runs.current !== mine) return { gens: v };
    const dit = await source.voisins?.soir().catch(() => null);
    if (dit && runs.current === mine) setRagot(dit);
    return { gens: v, dit };
  };
  const finish = (resultat?: Resultat) => { raconte.current = conclure(resultat).catch(() => ({})); };
  // the day is over: somebody may have something to tell, and once somebody asks whether one wants to be seen
  const rentrer = async () => {
    if (enPartant.current) return;
    enPartant.current = true;
    const mine = runs.current;
    const soiree = await Promise.race([raconte.current, new Promise<null>((done) => setTimeout(() => done(null), PATIENCE))]);
    const dit = ragot ?? soiree?.dit;
    const chezNous = soiree?.gens ?? voisins;
    enPartant.current = false;
    if (runs.current !== mine || !resteLa.current) return;
    const seul = chezNous?.on && !chezNous.joined && !(latest.current.vu ?? []).includes(VU.voisins) && Object.keys(latest.current.done).map(Number).filter(episode).length >= INVITE_APRES;
    if (dit) { setRagot(dit); setSoir('ragot'); }
    else if (seul) { keep((e) => voir(e, VU.voisins)); setSoir('invite'); } else setPlaying(null);
  };
  /** The day's own thing is over: somebody has a game, and which one follows from the day. */
  const inviter = async (tally: Tally) => {
    if (!compteJour.current) return;
    compteJour.current = false;
    // somebody who closed the app after getting ready did not come by it again: the round still knows what was wrong
    const avant = coulisse.current.ronde ? null : await round.current?.ronde;
    if (avant) coulisse.current = { ronde: avant, laisse: allege(avant).laisse };
    const { ronde, laisse } = coulisse.current;
    const sur = ratees(ronde, donnees.current);
    const s = nouvelleSoiree(choisir({ sur, ouie: tally.ouie, m: garnir(fonds.current ?? RIEN, sur, ronde, laisse), n: latest.current.jeux?.n, derniere: latest.current.soiree?.jeu, niveau: versionOf(latest.current), muet: muted }), sur, now());
    keep((e) => ({ ...e, soiree: s }));
    setVeillee(s);
  };
  const open = maison ? ouvertes(maison) : etat.portes ?? [];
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
  const taire = () => { setMuted(!muted); setSounds(muted); mute(!muted); };
  const day = playing ? leJour(playing) : null;
  // what is only seen again changes nothing
  const note = (change: (e: Etat) => Etat) => { if (!playing?.revoir) keep(change); };
  const playedLast = Object.entries(etat.done).filter(([d]) => episode(Number(d))).map(([, when]) => when).sort().pop();
  const hier = jourDe(veille(etat, plan.n), version) ?? jourDe(ENTRE + 1);
  const done = Object.keys(etat.done).map(Number);
  const finies = done.filter(episode).sort((a, b) => a - b);
  // the path of the story: from the season's list, and from the app itself for the first week
  const folgen: Folge[] = Array.from({ length: Math.max(etat.ecrits ?? 0, SEMAINE) }, (_, i) => {
    const e = saison?.entree(i + 1) ?? null;
    const d = episodeDe(i + 1, version);
    return { n: i + 1, title: e?.titre ?? d?.title ?? null, text: e?.bref ?? d?.bref ?? null, state: etat.done[i + 1] ? 'done' : i + 1 === plan.n && !plan.repos ? 'now' : 'later' };
  });
  const bref = folgen.flatMap(({ n, title, text, state }) => (state === 'done' && title && text ? [{ n, title, text }] : []));
  const joues = [...episodes(version, etat.ecrits), ...PORTE_IDS.flatMap((p) => HISTOIRES[p])].filter((d) => etat.done[d.n]);
  const derniere = Object.entries(etat.done).sort(([, a], [, b]) => (a < b ? 1 : -1))[0]?.[0];
  const avis = AVIS_APRES.find((n) => derniere === String(n) && (suite?.n === n || !(etat.vu ?? []).includes(VU.avis(n))));
  const repasse = programme({ ...etat, ecrits: 0 }, now()).n;
  const vus = Array.from(new Set(finies.flatMap((n) => spreads(episodeDe(n, version)?.steps ?? []).flatMap((s) => s.shot?.cast.map((p) => p.who) ?? [])))) as Who[];
  const soiree = (dernier: boolean) => veillee && (
    <Veillee
      soiree={veillee} coulisse={coulisse.current} fonds={provision} jeux={etat.jeux ?? AUCUN} jour={dayOf(now())} niveau={version} entendre={source.dicter} lang={lang} avatar={avatar} muet={muted} onSon={taire}
      onJeux={(change) => keep((e) => ({ ...e, jeux: change(e.jeux ?? AUCUN) }))} dernier={dernier} now={now}
      onFait={(fait, fin, laisse) => {
        keep((e) => (e.soiree ? { ...e, soiree: { ...e.soiree, fait } } : e));
        const { ronde } = coulisse.current;
        if (JEU_COMPTE && fin && ronde) preuves(veillee.jeu, fin.essais, laisse ?? null).forEach((r) => source.file(ronde, r, { ok: fin.essais.some((x) => x.id === r.id && x.ok), fr: '', tr: '' }));
      }}
      onLeave={() => { setVeillee(null); if (dernier) setPlaying(null); }}
    />
  );
  // where the day is one way: what comes next, for the start page
  const suitPas = ensemble ? journee(etat, now(), { affiche: affiche !== null }) : null;
  const jourDuPas = !suitPas || suitPas.quoi === 'jeu' || suitPas.quoi === 'fini' ? null : suitPas.quoi === 'folge' ? next : suitPas.quoi === 'chapitre' ? enRoute : suitPas.quoi === 'revue' ? leJour({ n: suitPas.n, version, doux: version === 'A1', revue: true }) : null;
  const avecJeu = (d: Day | null) => (d ? minutesDe(d, false, plusCourt(bilan?.ready_seconds ?? PRET)) : MINUTES_JOURNAL) + JEU_SECONDES / 60;
  const etape: Etape | undefined = suitPas ? {
    pas: suitPas, started: suitPas.quoi !== 'jeu' && suitPas.quoi !== 'fini' && suitPas.quoi !== 'romy' && jourDuPas ? reprise(etat, suitPas.n, jourDuPas.texte) > 0 : false,
    titre: suitPas.quoi === 'jeu' ? motsEnsemble(lang).jeuTitre : suitPas.quoi === 'romy' ? affiche?.titre ?? null : suitPas.quoi === 'revue' ? motsEnsemble(lang).revueTitre : jourDuPas?.title ?? null,
    de: suitPas.quoi === 'chapitre' && route && enRoute ? `${PORTES[route.porte].title.fr}, ${nommer(enRoute, lang)}` : suitPas.quoi === 'romy' ? mots(lang).news : undefined,
    minutes: suitPas.quoi === 'jeu' ? JEU_SECONDES / 60 : 'encore' in suitPas && suitPas.encore && jourDuPas ? minutesDe(jourDuPas, false, bilan?.ready_seconds) : avecJeu(jourDuPas),
    demain: episode(plan.n) && !plan.repos && la ? next.title.fr : null,
    onPas: async () => {
      if (suitPas.quoi === 'fini') return;
      if (suitPas.quoi !== 'jeu') { void play(suitPas.n); return; }
      unlock();
      if (etat.soiree?.jour === dayOf(now())) { setVeillee(etat.soiree); return; }
      const m = fonds.current ?? await matiere().catch(() => null) ?? RIEN;
      // the day was over before the way was switched on, or on another phone: then nothing is known to be shaky
      const s = nouvelleSoiree(choisir({ sur: [], m, n: etat.jeux?.n, derniere: etat.soiree?.jeu, niveau: version, muet: muted }), [], now());
      keep((e) => ({ ...e, soiree: s }));
      setVeillee(s);
    },
  } : undefined;
  const page = (
    <div className="jr-app" style={visible}>
      {day && playing ? (
        <Jour
          key={playing.run} day={day} lang={lang} avatar={avatar} from={playing.from} chosen={etat.chosen} judge={answers} mended={mended} said={etat.dit} fins={etat.fins} practice={practice} nouvelle={async () => (await round.current?.nouvelle) ?? null} cran={cran} entendre={entendre} muted={muted}
          leaves={leaves} cadeaux={cadeaux}
          fini={veillee ? motsEnsemble(lang)[episode(day.n) ? 'presque' : 'presqueLibre'] : undefined}
          after={veillee ? soiree(!day.n) : !day.n ? null : soir === 'ragot' && ragot && source.voisins ? <Soir ragot={ragot} maisonnee={source.voisins} lang={lang} onLeave={() => setPlaying(null)} />
            : soir === 'invite' && voisins && source.voisins ? <Chez voisins={voisins} maisonnee={source.voisins} avatar={avatar} lang={lang} onVoisins={setVoisins} onLeave={() => setPlaying(null)} />
              : <Avance bilan={bilan} first={premiers} lang={lang} onLeave={() => void rentrer()} onExam={passer} onStand={() => setStand(true)} />}
          onVie={vie} signaler={source.signaler ? (shown) => source.signaler!({ ...shown, day: day.n, version: playing.version, step: pas.current }) : undefined}
          onMute={taire}
          choose={(key, value) => note((e) => ({ ...e, chosen: { ...e.chosen, [key]: value } }))}
          keep={(key, text) => note((e) => ({ ...e, dit: { ...e.dit, [key]: text } }))}
          onFin={(id) => note((e) => ({ ...e, fins: (e.fins ?? []).includes(id) ? e.fins : [...(e.fins ?? []), id] }))}
          onAt={(step, fait) => { pas.current = step; if (day.n) note((e) => marquer(e, { day: day.n, step, version: playing.version, texte: day.texte, fait, le: now().toISOString(), s: chrono.current.lire() })); }}
          onDone={(tally: Tally) => {
            chrono.current.pause();
            const joue = chrono.current.lire();
            // her story alone is an extra: it does not stand for a day
            note((e) => ({ ...(day.n ? { ...finir(e, day.n, now().toISOString(), joue), cran: cran.value } : e), said: e.said + tally.said + tally.oral }));
            setPremiers(tally.first);
            void inviter(tally);
            finish(episode(day.n) && !playing.revoir ? { day: day.n, version: playing.version, heard: tally.ouie, first: { right: tally.right, asked: tally.asked }, said: tally.said, aloud: tally.oral, sentences: tally.phrases.slice(0, 20).map((s) => s.slice(0, 300)) } : undefined);
          }}
          onLeave={() => { if (day.n && !etat.done[day.n]) note((e) => compter(e, day.n, chrono.current.lire())); setPlaying(null); }}
        />
      ) : veillee ? soiree(true) : entree || nouveau(etat) ? (
        <Arrivee
          key={entree ?? 'neuf'} lang={lang} dit={ici()} niveau={entree === 'niveau'} encore={entree !== null} muted={muted} onMute={taire}
          onSkip={() => { keep((e) => voir(e, VU.arrivee)); setEntree(null); }} onFini={arriver}
        />
      ) : francais ? (
        <Francais jeux={etat.jeux ?? AUCUN} bilan={bilan} attend={attend} lang={lang} onExam={passer} onTempo={source.allure ? () => setTempo(true) : undefined} sammlung={source.sammlung} onLieu={aller} onReglages={onReglages} extra={extra} />
      ) : lieu === 'jeux' ? (
        <Salle matiere={matiere} jeux={etat.jeux ?? AUCUN} jour={dayOf(now())} niveau={version} entendre={source.dicter} lang={lang} avatar={avatar} muet={muted} onSon={taire} onJeux={(change) => keep((e) => ({ ...e, jeux: change(e.jeux ?? AUCUN) }))} onLieu={aller} onReglages={onReglages} extra={extra} voisins={voisins} onChez={source.voisins ? () => setChez(true) : undefined} now={now} />
      ) : lieu === 'themes' ? (
        <Themes
          porte={route?.porte ?? null} today={enRoute} waiting={route?.waiting ?? false} started={route !== null && enRoute !== null && reprise(etat, route.n, enRoute.texte) > 0} open={open} soirs={Object.fromEntries(PORTE_IDS.map((p) => [p, jouees(etat.done, p)])) as Record<PorteId, number>} hauts={PORTE_IDS.filter((p) => tropHaut(p, etat))}
          price={maison?.price ?? 0} or={maison?.gold?.balance ?? null} neuve={neuve} joues={joues} affiche={affiche} journal={journal} onJournal={() => setJournal(false)} bilan={bilan} lang={lang} avatar={avatar}
          onPlay={(n) => void play(n)} onOpen={ouvrir} onSuit={(p) => keep((e) => ({ ...e, suit: p }))} onAgain={(p) => keep((e) => rejouer(e, p, now()))} onLieu={aller} onStand={() => setStand(true)} onReglages={onReglages} extra={extra}
        />
      ) : (
        <Accueil
          etape={etape} chemin={semaineDe(suivant ?? Math.max(1, ...finies))} folgen={folgen} joues={joues} cinquieme={episodeDe(SEMAINE, version)} today={next} before={hier} done={done} vus={vus} started={reprise(etat, plan.n, next.texte) > 0} version={plan.finished || !la ? null : version}
          repos={plan.repos && suitPas?.quoi !== 'folge'} manque={la ? null : absent === `${plan.n}-${version}` ? 'absent' : 'charge'} vieille={vieille && plan.finished} bref={bref} oubli={Boolean(playedLast && depuis(playedLast, now()) >= OUBLI && episode(plan.n))}
          onSuite={(n) => { keep((e) => ({ ...e, vite: n })); void play(n); }} onRetry={() => void chercher(plan.n, version)} onExerce={() => void play(repasse)} onVersion={(v) => keep((e) => ({ ...e, voulu: v }))} waiting={plan.waiting}
          revue={minutesDe(leJour({ n: repasse, version, doux: version === 'A1', revue: true }), false, bilan?.ready_seconds)} onRevue={() => void play(repasse)}
          premiere={finies.length > 0 && finies.length < 3 && !(etat.vu ?? []).includes(VU.maison)} onExplique={() => keep((e) => voir(e, VU.maison))} onArrivee={(niveau) => setEntree(niveau ? 'niveau' : 'tout')}
          avis={avis ? { n: avis, suite: suite?.n === avis ? suite : null } : null} onAvis={(a) => { if (avis) juger(avis, a); }}
          matin={matin} onMatin={(oui) => void repondre(oui)}
          racontee={racontee(etat)} finished={plan.finished} semaine={semaine(etat, now())} lang={lang} avatar={avatar} onPlay={(n, how) => void play(n, how)} onLieu={aller} onReglages={onReglages} extra={extra} bilan={bilan} fins={etat.fins} other={autre(etat)} onStand={() => setStand(true)} onTempo={source.allure ? () => setTempo(true) : undefined}
        />
      )}
      {chez && voisins && source.voisins && !playing ? <Chez voisins={voisins} maisonnee={source.voisins} avatar={avatar} lang={lang} onVoisins={(v) => { setVoisins(v); keep((e) => voir(e, VU.voisins)); }} onLeave={() => setChez(false)} /> : null}
      {stand ? <Stand bilan={bilan} attend={attend} lang={lang} onLeave={() => setStand(false)} onExam={passer} onTempo={source.allure && !playing ? () => setTempo(true) : undefined} sammlung={source.sammlung} /> : null}
      {tempo && bilan?.speeds && !playing ? (
        <Tempo allures={bilan.speeds} to={bilan.level?.next ?? bilan.level?.band ?? null} minutes={(seconds) => minutesDe(next, false, seconds)} lang={lang} onLeave={() => setTempo(false)}
          onChoose={async (v) => { const b = await (source.allure?.(v) ?? Promise.resolve(null)); if (b) setBilan(b); return b !== null; }} />
      ) : null}
      {epreuve && !playing ? <Examen source={source} lang={lang} onNote={() => { void source.standing(lang).then((b) => { if (b) setBilan(b); }); }} onLeave={() => { setEpreuve(false); setStand(true); }} /> : null}
    </div>
  );
  return ensemble ? <EnsembleContext.Provider value={vers}>{page}</EnsembleContext.Provider> : page;
}
