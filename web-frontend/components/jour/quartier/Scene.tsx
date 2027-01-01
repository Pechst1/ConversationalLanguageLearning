/**
 * Le quartier · the town on the screen. Everything heavy is behind this file: it is fetched only where the quarter is
 * the start page, and given back completely when an episode, a game or another page opens.
 */
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';

import { Avatar } from '@/components/avatar/Avatar';
import type { AvatarConfig } from '@/lib/avatar';

import { calme } from '../salle/Cadre';
import { TITRES } from '../salle/textes';
import type { Lang } from '../types';
import { Guete } from './guete';
import type { Ankunft } from './ort';
import type { JeuId, Moment, Qui } from './socle/monde';
import type { Stade } from './socle/ville';
import { ANFANG, Steuerung } from './steuer';
import type { Bild, Ruf } from './steuer';
import { TUN, motsQuartier, nameVon, ortDe } from './textes';
import { HY, HY2 } from './ville/monde';
import { P3 } from './ville/plan';
import { Welt } from './vie/welt';
import { Auge, Buegel, Tuer } from './zeichen';

/** The signs of the overview: where they stand, from when on, and which ones give way first. */
const FERN: Array<{ id: string; ab?: number; p: [number, number, number]; jeu?: JeuId; w: number }> = [
  { id: 'haus', p: [1.1, 20.2, -6], w: 9 },
  { id: 'gare', p: [8.4, 7.4, 15.4], w: 8 },
  { id: 'service', p: P3(4.6, 4.4, -1.4), jeu: 'service', w: 7 },
  { id: 'coquilles', p: P3(-10.2, 8.2, -5), jeu: 'coquilles', w: 6 },
  { id: 'trou', p: [-13.6, HY + 10.2, -20.5], jeu: 'trou', w: 6 },
  { id: 'canal', p: P3(-20.4, 1.6, 7), jeu: 'canal', w: 6 },
  { id: 'valises', p: [-0.9, 5.3, 15.4], jeu: 'valises', w: 5 },
  { id: 'toits', p: [3.4, 15.4, -5], jeu: 'toits', w: 5 },
  { id: 'fleuriste', p: P3(13, 9.5, -5), w: 4 },
  { id: 'boutique', ab: 10, p: P3(-17.2, 10.4, -5), w: 4 },
  { id: 'meubles', ab: 40, p: P3(22.9, 17, -5), w: 4 },
  { id: 'jardin', ab: 100, p: [-8.4, 4.4, 28.5], w: 4 },
  { id: 'peniche', ab: 100, p: P3(-31, 3.6, 5), w: 4 },
  { id: 'moulin', ab: 365, p: [-14.2, HY2 + 5.4, -35.6], w: 4 },
];
/** The most points drawn for one point of the screen; a picture this small looks the same with less. */
const DICHTE = 2.5;

export type SceneProps = {
  lang: Lang; avatar: AvatarConfig | null;
  /** who may be met */ gens: Qui[];
  stade: Stade; moment: Moment; /** days played, so that not everybody stands where they stood yesterday */ jour: number; /** episodes played: so many windows are open */ fenster: number;
  ankunft: Ankunft;
  /** a page lies over the town */ zu: boolean;
  ruf: Ruf;
  onBild: (b: Bild) => void;
  /** it is on the screen */ onDa: () => void;
  /** it cannot be shown here */ onPanne: (warum: string) => void;
  /** what covers the foot of the picture, and its height */ leiste: React.RefObject<HTMLElement>;
};
export type SceneHand = { heim: () => void; weit: () => void; wohnen: () => void; hinaus: () => void };

/** What a button at a place is called: the game by its name, somebody by theirs. */
const nahDit = (n: NonNullable<Bild['nah']>, lang: Lang): { oben: string; tat: string } => {
  const tat = (n.id === 'colonne' ? TUN.colonne : n.id === 'boutique' ? TUN.kleider : TUN[n.art])[lang];
  return { oben: n.jeu ? TITRES[n.jeu].fr : n.who ? nameVon(n.who) : ortDe(n.id)[lang], tat };
};

export const Scene = forwardRef<SceneHand, SceneProps>(function Scene({ lang, avatar, gens, stade, moment, jour, fenster, ankunft, zu, ruf, onBild, onDa, onPanne, leiste }, hand) {
  const t = motsQuartier(lang);
  const wurzel = useRef<HTMLDivElement>(null);
  const buehne = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const blase = useRef<HTMLDivElement>(null);
  const hier = useRef<HTMLDivElement>(null);
  const schilder = useRef<HTMLDivElement>(null);
  const schleier = useRef<HTMLCanvasElement>(null);
  const welt = useRef<Welt | null>(null);
  const steuer = useRef<Steuerung | null>(null);
  const laufen = useRef<() => void>(() => undefined);
  const [bild, setBild] = useState<Bild>(ANFANG);
  const [da, setDa] = useState(false);
  // what the town calls back is always the newest, without building it anew
  const rufe = useRef({ ruf, onBild, onDa, onPanne });
  rufe.current = { ruf, onBild, onDa, onPanne };

  useEffect(() => {
    let aus = false;
    let w: Welt;
    const panne = (warum: unknown) => {
      if (aus) return;
      aus = true;
      rufe.current.onPanne(warum instanceof Error ? warum.message : String(warum));
    };
    try {
      w = new Welt({ gens, moi: avatar, ouvertes: ankunft.art === 'heim' && ankunft.fenster ? Math.max(0, fenster - 1) : fenster });
    } catch (e) {
      panne(e);
      return undefined;
    }
    welt.current = w;
    w.stade = stade;
    w.moment = moment;
    w.jour = jour;
    w.vite = calme();
    w.toile.className = 'qt-toile';
    buehne.current?.appendChild(w.toile);
    const verloren = (e: Event) => { e.preventDefault(); w.ruhen(); panne('contextlost'); };
    w.toile.addEventListener('webglcontextlost', verloren);
    const guete = new Guete(Math.min(DICHTE, window.devicePixelRatio || 1), (d) => w.taille(w.W, w.H, d));
    const messen = () => {
      const b = buehne.current;
      if (!b?.clientWidth || !b.clientHeight) return;
      w.oben = 20 + (parseFloat(getComputedStyle(b).getPropertyValue('--qt-kopf')) || 0);
      w.taille(b.clientWidth, b.clientHeight, guete.dichte);
      if (w.gang && !w.vole && w.ou === 'matin') w.poserVue(w.vue('matin'));
    };
    const decken = (sofort: boolean) => {
      const h = leiste.current?.offsetHeight ?? 0;
      w.couvrir(h > 30 ? h - 14 : 0, sofort);
    };
    messen();
    const groesse = new ResizeObserver(() => { messen(); decken(false); });
    if (buehne.current) groesse.observe(buehne.current);
    if (leiste.current) groesse.observe(leiste.current);
    const sicht = () => laufen.current();
    document.addEventListener('visibilitychange', sicht);
    void w.charger().then(() => {
      if (aus) return;
      decken(true);
      const s = new Steuerung(
        w,
        { buehne: buehne.current as HTMLElement, wurzel: wurzel.current as HTMLElement, ring: ring.current, blase: () => blase.current, hier: hier.current, schilder: schilder.current, schleier: schleier.current, leiste: () => leiste.current },
        { jeu: (j) => rufe.current.ruf.jeu(j), themen: () => rufe.current.ruf.themen(), mehr: () => rufe.current.ruf.mehr(), heft: () => rufe.current.ruf.heft(), garderobe: () => rufe.current.ruf.garderobe(), bereit: () => rufe.current.ruf.bereit() },
        (b) => { setBild(b); rufe.current.onBild(b); },
      );
      steuer.current = s;
      s.beginnen(ankunft);
      const folgen = w.on.image;
      w.on.image = () => { guete.bild(w.eilt); folgen?.(); };
      // one picture before anybody sees it, so that nothing jumps
      w.avancer(0);
      w.rendre();
      setDa(true);
      rufe.current.onDa();
    }).catch(panne);
    return () => {
      aus = true;
      document.removeEventListener('visibilitychange', sicht);
      groesse.disconnect();
      steuer.current?.enden();
      steuer.current = null;
      w.toile.removeEventListener('webglcontextlost', verloren);
      w.detruire();
      w.toile.remove();
      welt.current = null;
    };
    // the town is built once; what changes while it stands is told below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (da) welt.current?.habille(avatar); }, [avatar, da]);
  useEffect(() => { if (da) welt.current?.heure(moment); }, [moment, da]);
  // under another page, and in the background, the town stands still: no picture, no power
  laufen.current = () => { const w = welt.current; if (!w || !da) return; if (!zu && document.visibilityState === 'visible') w.demarrer(); else w.ruhen(); };
  useLayoutEffect(() => { const s = steuer.current; if (s) { s.zu = zu; if (zu) s.allesLos(); } laufen.current(); }, [zu, da]);
  useImperativeHandle(hand, () => ({
    heim: () => steuer.current?.heim(), weit: () => steuer.current?.weit(), wohnen: () => steuer.current?.wohnen(), hinaus: () => steuer.current?.hinaus(),
  }), []);
  const tun = useCallback(() => { const s = steuer.current; if (s?.bild.nah) s.tun(s.bild.nah.id); }, []);

  const drin = bild.ort === 'wohnung';
  const { nah, bulle, schild } = bild;
  const nd = nah ? nahDit(nah, lang) : null;
  return (
    <div className="qt-welt" ref={wurzel} data-da={da || undefined} aria-hidden={zu || undefined}>
      <div className="qt-buehne" ref={buehne} role="img" aria-label={t.barre} />
      <canvas className="qt-schleier" ref={schleier} aria-hidden="true" />
      <div className="qt-schilder" ref={schilder}>
        {bild.viertel ? FERN.filter((f) => stade >= (f.ab ?? 1)).sort((a, b) => b.w - a.w).map((f) => (
          <button key={f.id} type="button" data-zu="" data-p={f.p.join(',')} data-haus={f.id === 'haus' || undefined} data-jeu={f.jeu} onClick={() => steuer.current?.reise(f.id)}>
            <span>{ortDe(f.id)[lang]}{f.jeu ? <small lang="fr">{TITRES[f.jeu].fr}</small> : null}</span>
          </button>
        )) : null}
      </div>
      <div className="qt-hier" ref={hier} data-zu="" aria-hidden="true">{avatar ? <Avatar config={avatar} still size={30} /> : <i />}</div>
      <div className="qt-ring" ref={ring} aria-hidden="true"><i /></div>
      {bulle ? (
        <div className="qt-blase" ref={blase} key={bulle.n} role="status">
          <span lang="fr">{bulle.text.fr}</span>
          {bulle.who === 'chat' ? <small>{t.chatDit}</small> : bulle.who === 'napoleon' ? <small>{t.coinDit}</small> : <small>{bulle.text[lang]}</small>}
        </div>
      ) : null}
      {schild ? <div className="qt-schild" key={schild.n} role="status"><strong lang="fr">{schild.name.fr}</strong><span>{schild.name[lang]}</span>{schild.satz ? <p><q lang="fr">{schild.satz.fr}</q><small>{schild.satz[lang]}</small></p> : null}</div> : null}
      <div className="qt-ueber" data-drin={drin || undefined}>
        {bild.augen ? <button type="button" className="qt-pille" onClick={() => steuer.current?.augen(false)}><Auge /><strong>{t.revenir}</strong></button>
          : bild.unterwegs ? <button type="button" className="qt-pille" onClick={() => steuer.current?.eile()}><strong>{t.encore}</strong></button>
            : drin ? (
              <div className="qt-tun">
                <button type="button" onClick={() => steuer.current?.augen(true)}><Auge />{t.fenetre}</button>
                <button type="button" onClick={() => rufe.current.ruf.garderobe()}><Buegel />{t.vetements}</button>
                <button type="button" onClick={() => steuer.current?.hinaus()}><Tuer />{t.sortir}</button>
              </div>
            )
              : nd ? <button type="button" className="qt-pille qt-pille--tun" onClick={tun}><span lang={nah?.jeu ? 'fr' : undefined}>{nd.oben}</span><strong>{nd.tat}</strong></button>
                : bild.sitzt ? <button type="button" className="qt-pille" onClick={() => steuer.current?.augen(true)}><Auge /><strong>{t.regarder}</strong></button> : null}
      </div>
    </div>
  );
});
