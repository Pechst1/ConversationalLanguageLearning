/**
 * Le clavier · the app's own keyboard, for French only. The field stays a real field (`inputMode="none"`):
 * caret, selection, paste and a keyboard on a cable go on working. Strokes and geometry: frappe.ts. Whether it
 * is there at all is the learner's choice (`lib/clavier.ts`). It never suggests, corrects or knows the answer.
 */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { LETTRES, POINT, SIGNES, debut, deplacer, effacer, majuscule, sens, taper, viser } from './frappe';
import type { Boite, Etat, Sens, Touche } from './frappe';
import { mots } from './mots';
import type { Lang } from './types';

type Champ = HTMLInputElement | HTMLTextAreaElement;
export type ClavierProps = {
  lang: Lang;
  field: React.RefObject<Champ | null>;
  text: string;
  onText: (text: string) => void;
  /** the red key */
  go: string;
  canGo: boolean;
  onGo: () => void;
  /** a whole sentence: capitals and the full stop come by themselves */
  phrase?: boolean;
  /** the blue key: what this exercise listens to or speaks with */
  extra?: { label: string; icon: React.ReactNode; onTap: () => void; /** what a microphone behind it is doing */ etat?: string; bouton?: React.Ref<HTMLButtonElement> };
  max?: number;
  off?: boolean;
};

type Doigt = { id: string; x: number; y: number; way: Sens | null; moved: number; timer?: ReturnType<typeof setTimeout>; done?: boolean };
const TRAIT: Record<Sens, string> = { droite: 'M2,7 L7,2', haut: 'M1,6 L4.5,2 L8,6', gauche: 'M2,2 L7,7', bas: 'M4.5,1 q3,1.6 0,4' };
const VOYELLES = 'eauio';
const seul = (text: string): Etat => ({ text, a: text.length, b: text.length });

/** What a key can do is drawn on it, where the finger has to go. */
function Marques({ t }: { t: Touche }) {
  if (!t.gestes) return null;
  const ways = (Object.keys(t.gestes) as Sens[]).filter((s) => !/[ëæüïœ:]/.test(t.gestes?.[s] ?? '') && !(t.id === 'q' && s === 'droite'));
  return <>{ways.map((s) => (VOYELLES.includes(t.id) || s === 'bas'
    ? <svg key={s} className="jr-cl__trait" data-s={s} viewBox="0 0 9 9" aria-hidden="true"><path d={TRAIT[s]} /></svg>
    : <span key={s} className="jr-cl__signe" data-s={s} aria-hidden="true">{t.id === '?' || t.id === '’' ? t.gestes?.[s] : '’'}</span>))}</>;
}

const Fleche = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 21 19H3Z" /></svg>;
const Efface = () => <svg viewBox="0 0 28 24" aria-hidden="true"><path d="M10 4h13a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H10L3 12Z" /><path className="x" d="m13 9 6 6m0-6-6 6" /></svg>;

/** The caret at the end of the field, and the field above the keys: a long question on a small phone lies behind them. */
export function placer(el: Champ | null): void {
  if (!el) return;
  el.focus({ preventScroll: true });
  el.setSelectionRange(el.value.length, el.value.length);
  if (el.inputMode !== 'none') return;
  el.scrollTop = el.scrollHeight;
  el.scrollIntoView?.({ block: 'nearest' });
}

export function Clavier({ lang, field, text, onText, go, canGo, onGo, phrase = false, extra, max = 240, off = false }: ClavierProps) {
  const t = mots(lang);
  const [signes, setSignes] = useState(false);
  const [haut, setHaut] = useState(() => phrase && debut(seul(text)));
  const [vus, setVus] = useState<Record<number, Doigt>>({});
  const box = useRef<HTMLDivElement>(null);
  const keys = useRef<Boite[]>([]);
  const doigts = useRef(new Map<number, Doigt>());
  // a text that did not come from here (said aloud, pasted, emptied) says for itself whether a sentence begins
  const mien = useRef(text);
  useEffect(() => { if (text !== mien.current) { mien.current = text; setHaut(phrase && debut(seul(text))); } }, [text, phrase]);
  const rows = signes ? SIGNES : LETTRES[lang];
  const all = useMemo(() => new Map(rows.flat().concat(POINT).map((k) => [k.id, k])), [rows]);

  const measure = useCallback(() => {
    const base = box.current;
    if (!base) return;
    const o = base.getBoundingClientRect();
    const k = o.width / base.offsetWidth || 1;
    keys.current = Array.from(base.querySelectorAll<HTMLElement>('[data-k]')).map((el) => {
      const r = el.getBoundingClientRect();
      return { id: el.dataset.k as string, x: (r.left + r.width / 2 - o.left) / k, y: (r.top + r.height / 2 - o.top) / k, w: r.width / k, h: r.height / k };
    });
  }, []);
  useLayoutEffect(measure);
  useEffect(() => { window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure); }, [measure]);

  const lire = (): Etat => {
    const el = field.current;
    const now = el?.value ?? '';
    return { text: now, a: el?.selectionStart ?? now.length, b: el?.selectionEnd ?? now.length };
  };
  const ecrire = (e: Etat) => {
    const el = field.current;
    if (!el || (e.text.length > max && e.text.length > el.value.length)) return;
    if (e.text !== el.value) { mien.current = e.text; flushSync(() => onText(e.text)); }
    if (document.activeElement !== el) el.focus({ preventScroll: true });
    el.setSelectionRange(e.a, e.b);
    // two lines of a longer text: the ones with the caret
    if (el instanceof HTMLTextAreaElement) el.scrollTop = (el.scrollHeight * e.a) / (e.text.length || 1) - el.clientHeight / 2;
    setHaut(phrase && debut(e));
  };

  const montrer = () => setVus(Object.fromEntries(doigts.current));
  const finir = (n: number, d: Doigt) => {
    clearTimeout(d.timer);
    doigts.current.delete(n);
    if (d.done || off) return;
    d.done = true;
    const { id } = d;
    if (id === 'go') { if (canGo) onGo(); return; }
    if (id === 'maj') { setHaut((x) => !x); return; }
    if (id === '123') { setSignes((x) => !x); return; }
    if (id === 'extra') { extra?.onTap(); return; }
    if (id === '⌫') { if (!d.moved) ecrire(effacer(lire())); return; }
    if (id === ' ') { if (!d.moved) { ecrire(taper(lire(), ' ', phrase)); if (signes) setSignes(false); } return; }
    const k = all.get(id);
    if (!k) return;
    const said = (d.way && k.gestes?.[d.way]) || k.fr;
    ecrire(taper(lire(), haut && !signes ? majuscule(said) : said, phrase));
    if (signes && id === '’') setSignes(false);
  };

  const at = (e: React.PointerEvent) => {
    const base = box.current as HTMLDivElement;
    const o = base.getBoundingClientRect();
    const k = o.width / base.offsetWidth || 1;
    return { x: (e.clientX - o.left) / k, y: (e.clientY - o.top) / k };
  };
  const down = (e: React.PointerEvent) => {
    if (off || (e.pointerType === 'mouse' && e.button)) return;
    e.preventDefault();
    const { x, y } = at(e);
    // two thumbs: what the first one holds is done when the second comes down, whichever lifts first
    for (const [n, d] of Array.from(doigts.current)) finir(n, d);
    const el = lire();
    const id = viser(keys.current, x, y, el.text.charAt(el.a - 1) || ' ');
    if (!id) return;
    const d: Doigt = { id, x, y, way: null, moved: 0 };
    if (id === '⌫') {
      let n = 0;
      const again = () => { d.moved = d.moved || 1; n += 1; ecrire(effacer(lire(), n > 9)); d.timer = setTimeout(again, n > 9 ? 230 : 85); };
      d.timer = setTimeout(again, 420);
    }
    doigts.current.set(e.pointerId, d);
    try { box.current?.setPointerCapture(e.pointerId); } catch { /* the finger is gone already */ }
    montrer();
  };
  const move = (e: React.PointerEvent) => {
    const d = doigts.current.get(e.pointerId);
    if (!d) return;
    const { x, y } = at(e);
    if (d.id === ' ') {
      const steps = Math.trunc((x - d.x) / 9);
      if (steps) { d.moved += Math.abs(steps); d.x += steps * 9; ecrire(deplacer(lire(), steps)); montrer(); }
      return;
    }
    if (d.id === '⌫') {
      if (x - d.x < -26) { clearTimeout(d.timer); d.moved += 1; d.x = x; ecrire(effacer(lire(), true)); }
      return;
    }
    const k = all.get(d.id);
    const way = k ? sens(k, x - d.x, y - d.y) : null;
    if (way !== d.way) { d.way = way; montrer(); }
  };
  const up = (e: React.PointerEvent) => {
    const d = doigts.current.get(e.pointerId);
    if (d) finir(e.pointerId, d);
    montrer();
  };
  const lost = (e: React.PointerEvent) => {
    const d = doigts.current.get(e.pointerId);
    if (d) { clearTimeout(d.timer); doigts.current.delete(e.pointerId); montrer(); }
  };
  useEffect(() => {
    const live = doigts.current;
    const el = box.current;
    // without this a long press opens the magnifier on iOS
    const stop = (e: TouchEvent) => e.preventDefault();
    el?.addEventListener('touchstart', stop, { passive: false });
    return () => { el?.removeEventListener('touchstart', stop); for (const d of Array.from(live.values())) clearTimeout(d.timer); };
  }, []);

  const pressed = new Map(Object.values(vus).map((d) => [d.id, d]));
  const tap = (id: string) => (e: React.MouseEvent) => { if (e.detail === 0) finir(-1, { id, x: 0, y: 0, way: null, moved: 0 }); };
  const show = (s: string) => (haut && !signes ? majuscule(s) : s);
  const key = (k: Touche) => {
    const d = pressed.get(k.id);
    return (
      <button key={k.id} type="button" tabIndex={-1} className="jr-cl__t" data-k={k.id} data-on={d ? '' : undefined} data-fr={/[éèà]/.test(k.id) || undefined} aria-label={k.fr} onClick={tap(k.id)}>
        <span lang="fr">{show(k.fr)}</span>
        {signes && k.id !== '?' ? null : <Marques t={k} />}
        {d ? (
          <span className="jr-cl__bulle" data-way={d.way ?? undefined} aria-hidden="true">
            {k.gestes ? (Object.keys(k.gestes) as Sens[]).filter((s) => s !== 'bas').map((s) => <i key={s} data-s={s} data-on={d.way === s || undefined}>{show(k.gestes?.[s] ?? '')}</i>) : null}
            <b>{show((d.way && k.gestes?.[d.way]) || k.fr)}</b>
          </span>
        ) : null}
      </button>
    );
  };
  const fn = (id: string, label: string, child: React.ReactNode, more?: React.ComponentPropsWithRef<'button'>) => (
    <button type="button" tabIndex={-1} className="jr-cl__f" data-k={id} data-on={pressed.has(id) ? '' : undefined} aria-label={label} onClick={tap(id)} {...more}>{child}</button>
  );
  return (
    <div className="jr-cl" ref={box} data-off={off || undefined} data-haut={(haut && !signes) || undefined} role="group" aria-label={t.clavier}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={lost} onContextMenu={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()}>
      <div className="jr-cl__r">{rows[0].map(key)}</div>
      <div className="jr-cl__r">{rows[1].map(key)}</div>
      <div className="jr-cl__r">
        {fn('maj', t.clMaj, <Fleche />, { 'data-lit': haut || undefined } as object)}
        {rows[2].map(key)}
        {fn('⌫', t.clEfface, <Efface />)}
      </div>
      <div className="jr-cl__r">
        {fn('123', signes ? 'abc' : '123', signes ? 'abc' : '123')}
        {extra ? fn('extra', extra.label, extra.icon, { ref: extra.bouton, 'data-bleu': true, 'data-etat': extra.etat } as object) : null}
        <button type="button" tabIndex={-1} className="jr-cl__t jr-cl__espace" data-k=" " data-on={pressed.has(' ') ? '' : undefined} aria-label={t.clEspace} onClick={tap(' ')}><i data-moved={pressed.get(' ')?.moved ? '' : undefined} /></button>
        {key(POINT)}
        <button type="button" className="jr-cl__go" data-k="go" data-on={pressed.has('go') ? '' : undefined} disabled={!canGo} onClick={tap('go')}>{go}</button>
      </div>
    </div>
  );
}
