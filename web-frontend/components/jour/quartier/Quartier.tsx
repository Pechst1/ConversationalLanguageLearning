/**
 * Le quartier · the start page of «Le jour» as a place: the house by the canal, one's own figure before it, and the day
 * on one button below. The day is not worked out here; it comes with the same props as the old start page (`Accueil`),
 * and this page stands at once: the town arrives behind it, and the lesson never waits for it.
 */
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { Aujourdhui, Feuilles } from '../Accueil';
import type { AccueilProps, FeuilleId } from '../Accueil';
import { Matin, Question } from '../Aide';
import { episode } from '../carnet';
import { Feuille, trouvailles } from '../Heft';
import { mots, nameOf } from '../mots';
import { wakeSounds } from '../sounds';
import { say, unlock } from '../voice';
import { motsEntree } from '../motsEntree';
import { Affiche } from '../salle/affiches';
import { JEUX, combien, jouable } from '../salle/matiere';
import type { JeuId, Matiere } from '../salle/matiere';
import { TITRES, textes } from '../salle/textes';
import type { T } from '../types';
import { VestiaireContext } from '../vestiaire';
import { SAISON, gensDe, gespielt, momentDe, stadeDe, tagDe } from './etat';
import { garde } from './garde';
import type { PromenadeHand, PromenadeProps } from './Promenade';
import { Rundgang, gesehen } from './Rundgang';
import type { Schritt } from './Rundgang';
import type { Bild } from './steuer';
import { ANFANG_ORT } from './ort';
import type { Ankunft } from './ort';
import { AIDE, fensterMehr, folgeVon, gespieltDit, minuten, motsQuartier, nochMinuten } from './textes';
import { Buegel, Daheim, Frage, Hak, HeftZ, Koffer, Liste, Regler, Sessel, Ton, Treppe, Viertel, Wegweiser, Weiter } from './zeichen';

type Stadt = React.ForwardRefExoticComponent<PromenadeProps & React.RefAttributes<PromenadeHand>>;
/** Should drawing the town fail in a way nobody has thought of, the page around it still stands. */
class Netz extends React.Component<{ onPanne: (warum: string) => void; children: React.ReactNode }, { kaputt: boolean }> {
  state = { kaputt: false };
  static getDerivedStateFromError() { return { kaputt: true }; }
  componentDidCatch(e: Error) { this.props.onPanne(e.message); }
  render() { return this.state.kaputt ? null : this.props.children; }
}

export type QuartierProps = AccueilProps & {
  /** the step where today's day was left */ pas: number;
  /** the theme journey somebody is on, and which evening comes next */ voyage: { title: T; soir: number; von: number } | null;
  /** what the games have to play with (`salle/matiere.ts`) */ matiere: () => Promise<Matiere | null>;
  onJeu: (jeu: JeuId) => void;
  muet: boolean; onMuet: () => void;
  now: () => Date;
  /** nobody has shown them around yet */ visite: boolean; onVisite: () => void;
  /** another page lies over this one */ dessus: boolean;
  /** the town cannot be shown here: the old start page takes over */ onPanne: (warum: string) => void;
};
type Blatt = FeuilleId | 'mehr' | 'heute';

/** What is remembered while the app is open: where one comes back to, how many episodes were played when one left, and what was waved away. */
const bleibt: { ort: Ankunft; folgen: number | null; weg: Set<string> } = { ort: ANFANG_ORT, folgen: null, weg: new Set() };

export function Quartier(props: QuartierProps) {
  const { lang, avatar, done, vus, joues, today: day, onExplique, onArrivee, onPlay, onRevue, onLieu, onReglages, extra, onStand, avis, onAvis, matin, onMatin, vieille, pas, voyage, matiere, onJeu, muet, onMuet, now, visite, onVisite, dessus, onPanne } = props;
  const t = motsQuartier(lang);
  const a = mots(lang);
  const tag = tagDe(props, pas);
  const folgen = gespielt(done);
  // the town itself, and all of its 3D, is a file of its own: fetched only once this page is shown
  const [Stadt, setStadt] = useState<Stadt | null>(null);
  const panne = useRef(onPanne);
  panne.current = onPanne;
  useEffect(() => {
    let on = true;
    import('./Promenade').then((m) => { if (on) setStadt(() => m.Promenade as Stadt); }).catch((e: unknown) => { if (on) panne.current(e instanceof Error ? e.message : String(e)); });
    return () => { on = false; };
  }, []);
  // a phone takes the picture away when it is short of memory: it is built once more, and no second time
  const [bau, setBau] = useState(0);
  const verloren = useCallback((warum: string) => {
    if (warum !== 'contextlost') { panne.current(warum); return; }
    setDa(false);
    setBild(null);
    setRund(false);
    setBau((n) => { if (n > 0) window.setTimeout(() => panne.current(warum), 0); return n + 1; });
  }, []);
  const hand = useRef<PromenadeHand>(null);
  const leiste = useRef<HTMLElement>(null);
  const [blatt, setBlatt] = useState<Blatt | null>(null);
  const [da, setDa] = useState(false);
  const [bild, setBild] = useState<Bild | null>(null);
  const oben = !!bild?.viertel;
  // the first walk: by itself once, and again whenever somebody asks for it
  const [rund, setRund] = useState(false);
  const [lauf, setLauf] = useState(0);
  const [schritt, setSchritt] = useState<Schritt | null>(null);
  const [moment, setMoment] = useState(() => momentDe(now()));
  // an episode more than when one left: its window opens, once
  const [neu] = useState(() => bleibt.folgen !== null && folgen > bleibt.folgen);
  const [ankunft] = useState<Ankunft>(() => (neu ? { art: 'heim', fenster: true } : bleibt.ort));
  const [fertig, setFertig] = useState(neu);
  const [, neuMalen] = useState(0);
  useEffect(() => { bleibt.folgen = folgen; bleibt.ort = ANFANG_ORT; }, [folgen]);
  useEffect(() => { const u = window.setInterval(() => setMoment(momentDe(now())), 60_000); return () => window.clearInterval(u); }, [now]);
  // the mark that says: the town is on the screen (garde.ts)
  useEffect(() => {
    const sicht = () => (document.visibilityState === 'visible' ? garde.ouvre() : garde.ferme());
    const zu = () => garde.ferme();
    // an app that is swiped away out of the switcher loses the focus first, and perhaps hears nothing more
    const wieder = () => { if (document.visibilityState === 'visible') garde.ouvre(); };
    sicht();
    document.addEventListener('visibilitychange', sicht);
    window.addEventListener('pagehide', zu);
    window.addEventListener('blur', zu);
    window.addEventListener('focus', wieder);
    return () => {
      document.removeEventListener('visibilitychange', sicht);
      window.removeEventListener('pagehide', zu);
      window.removeEventListener('blur', zu);
      window.removeEventListener('focus', wieder);
      garde.ferme();
    };
  }, []);
  // what the day brought is said once, and goes away by itself
  useEffect(() => { if (!fertig || !da || blatt) return undefined; const u = window.setTimeout(() => setFertig(false), visite ? 5200 : 7200); return () => window.clearTimeout(u); }, [fertig, da, blatt, visite]);
  // it begins when the picture stands still, and never over another page
  const wartet = visite && !bleibt.weg.has('visite');
  useEffect(() => {
    if (!wartet || rund || !da || fertig || blatt || dessus) return undefined;
    const u = window.setTimeout(() => setRund(true), 900);
    return () => window.clearTimeout(u);
  }, [wartet, rund, da, fertig, blatt, dessus]);
  const rundZu = () => { bleibt.weg.add('visite'); setRund(false); setSchritt(null); if (oben) hand.current?.heim(); if (visite) onVisite(); };
  // off to the day, a game or the station: the walk is over, and nobody is shown around again for doing what it says
  const fort = useRef(() => {});
  fort.current = () => { if (!rund) return; bleibt.weg.add('visite'); setRund(false); setSchritt(null); if (visite && gesehen(schritt)) onVisite(); };

  const gens = useMemo(() => gensDe(vus, vus.length ? [] : day.cover.shot.cast.map((p) => p.who)), [vus, day]);
  const vestiaire = useContext(VestiaireContext);
  const spiel = useCallback((j: JeuId) => { fort.current(); bleibt.ort = { art: 'ort', id: j }; onJeu(j); }, [onJeu]);
  const reisen = useCallback(() => { fort.current(); bleibt.ort = { art: 'ort', id: 'gare' }; onLieu('themes'); }, [onLieu]);
  const garderobe = useCallback(() => { if (!vestiaire) return; bleibt.ort = { art: 'wohnung' }; vestiaire.ouvrir(); }, [vestiaire]);
  const ruf = useMemo(() => ({ jeu: spiel, themen: reisen, mehr: () => setBlatt('mehr'), heft: () => setBlatt('heft'), garderobe, bereit: () => { unlock(); wakeSounds(); } }), [spiel, reisen, garderobe]);

  const zu = () => { setBlatt(null); };
  // under a sheet nothing can be reached, by key either; Escape closes it, and one is back where one was
  const seite = useRef<HTMLDivElement>(null);
  const schliessen = useRef(zu);
  schliessen.current = zu;
  useEffect(() => {
    const q = seite.current;
    if (!blatt || !q) return undefined;
    const vorher = document.activeElement as HTMLElement | null;
    const unten = Array.from(q.querySelectorAll<HTMLElement>(':scope > .qt-welt, :scope > .qt-fuss'));
    unten.forEach((e) => e.setAttribute('inert', ''));
    const blattForm = q.querySelector<HTMLElement>('.jr-carnet__in');
    blattForm?.setAttribute('tabindex', '-1');
    blattForm?.focus({ preventScroll: true });
    const taste = (e: KeyboardEvent) => { if (e.key === 'Escape') schliessen.current(); };
    window.addEventListener('keydown', taste);
    return () => {
      window.removeEventListener('keydown', taste);
      unten.forEach((e) => e.removeAttribute('inert'));
      if (vorher?.isConnected) vorher.focus({ preventScroll: true });
    };
  }, [blatt, Stadt, bau]);
  const los = () => {
    fort.current();
    if (tag.tut === 'jouer') onPlay(day.n);
    else if (tag.tut === 'rappel') setBlatt('rappel');
    else if (tag.tut === 'revue') onRevue();
    else setBlatt('heute');
  };
  const min = tag.minutes === null ? '' : ` · ${(tag.art === 'begun' ? nochMinuten(tag.minutes) : minuten(tag.minutes))[lang]}`;
  const folge = episode(tag.n) ? folgeVon(tag.n, SAISON)[lang] : t.pratique;
  const knopf: { klein: string; gross: string; fr?: boolean } = {
    folge: { klein: `${folge}${min}`, gross: day.title.fr, fr: true },
    begun: { klein: `${folge}${min}`, gross: day.title.fr, fr: true },
    recap: { klein: `${folge} · ${t.recap}`, gross: day.title.fr, fr: true },
    pratique: { klein: `${t.pratique}${min}`, gross: day.title.fr, fr: true },
    fini: { klein: t.fini, gross: tag.n ? gespieltDit(tag.n)[lang] : t.fini },
    saison: { klein: t.fini, gross: t.saison },
    libre: { klein: `${t.libre}${min}`, gross: t.reviser },
    'libre-fini': { klein: t.libre, gross: t.revu },
    charge: { klein: folge, gross: t.arrive },
    absent: { klein: folge, gross: t.absent },
  }[tag.art];
  // after the day the bar steps back and leaves the picture to the quarter
  const klein = tag.art === 'fini' || tag.art === 'saison' || tag.art === 'libre-fini';
  const frage = (avis && !bleibt.weg.has(`avis-${avis.n}${avis.suite ? 's' : ''}`)) ? 'avis' : matin && (!avis || avis.suite) && !bleibt.weg.has('matin') ? 'matin' : null;
  const wegDamit = () => { if (frage === 'avis' && avis) bleibt.weg.add(`avis-${avis.n}${avis.suite ? 's' : ''}`); if (frage === 'matin') bleibt.weg.add('matin'); neuMalen((n) => n + 1); };

  return (
    <div className="qt" ref={seite} data-moment={moment} data-da={da || undefined} data-ruhe={klein || undefined} data-rund={rund || undefined}>
      <div className="qt-seuil" aria-hidden="true" style={{ backgroundImage: `url(/quartier-jour/seuil-${moment}.webp)` }} />
      {Stadt && bau < 2 ? (
        <Netz key={bau} onPanne={onPanne}>
          <Stadt
            ref={hand} lang={lang} avatar={avatar} gens={gens} stade={stadeDe(done.length)} moment={moment} jour={done.length} fenster={folgen} ankunft={bau ? ANFANG_ORT : ankunft} zu={blatt !== null || dessus} ruf={ruf} leiste={leiste}
            onBild={setBild} onDa={() => setDa(true)} onPanne={verloren}
          />
        </Netz>
      ) : null}
      {fertig && !blatt ? <div className="qt-fertig" role="status"><i><Hak /></i><p><strong>{t.fini}</strong>{folgen ? <span>{fensterMehr(Math.min(folgen, SAISON), SAISON)[lang]}</span> : null}</p></div> : null}
      <footer className="qt-fuss" ref={leiste} data-geht="0">
        {rund ? <Rundgang key={lauf} lang={lang} hand={hand} bild={bild} fertig={klein || tag.ruhig} onSchritt={setSchritt} onEnde={rundZu} /> : frage && !wartet && !fertig && !blatt ? (
          <div className="qt-karte">
            {frage === 'avis' && avis ? <Question n={avis.n} suite={avis.suite} lang={lang} onAvis={onAvis} /> : matin ? <Matin {...matin} lang={lang} onOui={() => onMatin(true)} onNon={() => onMatin(false)} /> : null}
            <button type="button" className="qt-karte__x" aria-label={a.close} onClick={wegDamit}>×</button>
          </div>
        ) : null}
        <nav className="qt-leiste" aria-label={t.barre}>
          <button type="button" className="qt-seite" aria-label={oben ? t.maisonDit : t.quartierDit} disabled={!da} onClick={() => (oben ? hand.current?.heim() : hand.current?.weit())}>{oben ? <Daheim /> : <Viertel />}<span>{oben ? t.maison : t.quartier}</span></button>
          <button type="button" className="qt-tag" data-ruhig={tag.ruhig || undefined} data-art={tag.art} data-zeigt={(rund && schritt === 'tag') || undefined} onClick={los}>
            <small>{knopf.klein}</small>
            <strong lang={knopf.fr ? 'fr' : undefined}>{klein ? <Hak /> : null}{knopf.gross}</strong>
            {klein ? null : <i className="qt-weg" aria-hidden="true"><b style={{ width: `${Math.round(tag.weg * 100)}%` }} /></i>}
          </button>
          <button type="button" className="qt-seite" aria-label={t.plusDit} aria-haspopup="dialog" onClick={() => setBlatt('mehr')}><Wegweiser /><span>{t.plus}</span>{vieille ? <em aria-hidden="true" /> : null}</button>
        </nav>
      </footer>
      {blatt === 'mehr' ? (
        <Mehr
          onSalle={() => onLieu('jeux')} {...{ lang, matiere, voyage, muet, onMuet, extra }} funde={trouvailles(joues).length} onZu={zu} onSpiel={spiel} onReisen={reisen} onReglages={onReglages} onStand={onStand}
          onGarderobe={vestiaire ? garderobe : undefined} onBlatt={setBlatt} onWohnung={da ? () => { zu(); hand.current?.wohnen(); } : undefined}
        />
      ) : null}
      {blatt === 'heute' ? <Feuille title={t.aujourdhui} lang={lang} onLeave={zu}><div className="jr-accueil qt-heute"><Wort {...props} /><Aujourdhui {...props} onFeuille={setBlatt} /></div></Feuille> : null}
      {blatt === 'aide' ? <Hilfe lang={lang} onLeave={zu} onRund={da ? () => { zu(); hand.current?.heim(); setLauf((l) => l + 1); setRund(true); } : undefined} onArrivee={(niveau) => { zu(); onExplique(); onArrivee(niveau); }} /> : null}
      <Feuilles {...props} sheet={blatt === 'mehr' || blatt === 'heute' ? null : blatt} onLeave={zu} />
    </div>
  );
}

/** What was said last, or what today begins with: the line that hangs over the house on the old start page. Touched, it is spoken. */
function Wort({ waiting, repos, before, today, lang }: Pick<QuartierProps, 'waiting' | 'repos' | 'before' | 'today' | 'lang'>) {
  const line = waiting || repos ? before.hook : today.cover.line;
  return (
    <button type="button" className="qt-wort" onClick={() => void say(line)}>
      <small>{nameOf(line.who)}</small>
      <q lang="fr">{line.fr}</q>
      <span>{line[lang]}</span>
      <Ton an />
    </button>
  );
}

/** Everything else there is, without having to walk there: the six games first, then the journeys, the flat and the rest. */
function Mehr({ onSalle, lang, matiere, voyage, funde, muet, onMuet, extra, onZu, onSpiel, onReisen, onReglages, onStand, onGarderobe, onBlatt, onWohnung }: Pick<QuartierProps, 'lang' | 'matiere' | 'voyage' | 'muet' | 'onMuet' | 'extra' | 'onReglages' | 'onStand'> & {
  onSalle: () => void; funde: number; onZu: () => void; onSpiel: (j: JeuId) => void; onReisen: () => void; onGarderobe?: () => void; onBlatt: (b: Blatt) => void; onWohnung?: () => void;
}) {
  const t = motsQuartier(lang);
  const a = mots(lang);
  const s = textes(lang);
  const [m, setM] = useState<Matiere | null>(null);
  useEffect(() => { let on = true; void matiere().then((x) => { if (on) setM(x); }).catch(() => undefined); return () => { on = false; }; }, [matiere]);
  const dus = m ? combien(m) : null;
  return (
    <Feuille title={t.plus} lang={lang} onLeave={onZu}>
      <div className="qt-mehr">
        <header><h3>{t.jeux}</h3><button type="button" className="jr-link" onClick={onSalle}>{t.salle}</button></header>
        <div className="qt-spiele">
          {JEUX.map((j) => (
            <button key={j} type="button" data-jeu={j} disabled={m ? !jouable(m, j) : undefined} aria-label={`${TITRES[j].fr}, ${s.matiere[j]}`} onClick={() => onSpiel(j)}>
              <span className="qt-affiche"><Affiche jeu={j} /></span><strong lang="fr">{s.court[j]}</strong><small>{s.matiere[j]}</small>{dus?.[j] ? <em aria-label={s.attendent[j](dus[j] as number)}>{dus[j]}</em> : null}
            </button>
          ))}
        </div>
        <button type="button" className="qt-reise" onClick={onReisen}><Koffer /><span><strong>{t.voyages}</strong><small>{voyage ? <><span lang="fr">{voyage.title.fr}</span> · {voyage.soir}/{voyage.von}</> : t.voyagesDit}</small></span><Weiter /></button>
        <div className="qt-kacheln">
          {onWohnung ? <button type="button" onClick={onWohnung}><Sessel /><span>{t.appartement}</span></button> : null}
          {onGarderobe ? <button type="button" onClick={onGarderobe}><Buegel /><span>{t.personnage}</span></button> : null}
          <button type="button" onClick={() => onBlatt('heft')}><HeftZ /><span>{t.carnet}{funde ? <em>{funde}</em> : null}</span></button>
          {onStand ? <button type="button" onClick={() => { onZu(); onStand(); }}><Treppe /><span>{t.progres}</span></button> : null}
        </div>
        <ul className="qt-liste">
          <li><button type="button" onClick={() => onBlatt('heute')}><Daheim />{t.aujourdhui}<Weiter /></button></li>
          <li><button type="button" onClick={() => onBlatt('folgen')}><Liste />{t.episodes}<Weiter /></button></li>
          <li><button type="button" aria-pressed={!muet} onClick={onMuet}><Ton an={!muet} />{muet ? a.soundOn : a.soundOff}</button></li>
          <li><button type="button" onClick={() => onBlatt('aide')}><Frage />{t.aide}<Weiter /></button></li>
          {onReglages ? <li><button type="button" onClick={onReglages}><Regler />{t.reglages}<Weiter /></button></li> : null}
        </ul>
        {onReglages ? null : extra}
      </div>
    </Feuille>
  );
}

function Hilfe({ lang, onLeave, onRund, onArrivee }: Pick<QuartierProps, 'lang' | 'onArrivee'> & { onLeave: () => void; onRund?: () => void }) {
  const e = motsEntree(lang);
  return (
    <Feuille title={e.how} lang={lang} onLeave={onLeave}>
      <dl className="jr-aide">{AIDE.map(({ id, was, wie }) => <div key={id}><dt>{was[lang]}</dt><dd>{wie[lang]}</dd></div>)}</dl>
      <div className="jr-aide__pied">
        {onRund ? <button type="button" className="jr-link" onClick={onRund}>{motsQuartier(lang).rundgangEncore}</button> : null}
        <button type="button" className="jr-link" onClick={() => onArrivee(false)}>{e.again}</button>
        <button type="button" className="jr-link" onClick={() => onArrivee(true)}>{e.level}</button>
      </div>
    </Feuille>
  );
}
