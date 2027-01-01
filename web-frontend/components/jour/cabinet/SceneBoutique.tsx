/**
 * Le cabinet · the shop on the square. He brings whatever the sentence asks for, to the letter: whoever wants something
 * small gets an egg. At B2 he is shutting up for the day, and only reasons lift the shutter again.
 */
import React, { useCallback, useState } from 'react';

import { Acteur } from '../Acteur';
import { nameOf } from '../mots';
import { sound } from '../sounds';
import { useTaille } from '../mouvement/commun';
import { ARTICLES, BOUTIQUE, Comptoir, Fond, Tablier } from './articles';
import { ESSAIS, nu, useDeroule } from './deroule';
import type { Conteur, PieceProps } from './deroule';
import { TEXTES } from './textes';
import type { ArticleId, AvecBoutique, Boutique, Propriete } from './types';

/** What a description says of the thing, and what it says it is not. Written for `nu`. */
const PROPRIETES: Array<[Propriete, RegExp]> = [
  ['petit', /\b(petite?s?|minuscules?|tout petit|fins?|fines?)\b/],
  ['grand', /\b(grande?s?|gros|grosses?|longs?|longues?)\b/],
  ['dur', /\b(dure?s?|solides?|resistante?s?|costaud|lourde?s?|pas fragile)\b/],
  ['mou', /\b(mou|molle|mous|molles|tendres?|souples?)\b/],
  ['metal', /\b(fer|metal|metalliques?|acier|plomb|cuivre)\b/],
  ['mange', /\b(mange\w*|manger|cuisine\w*|cuire|comestibles?|nourriture)\b/],
  ['fusil', /\b(fusils?|canons?|tirer|tire|charger|balles?|entrer?|rentrer?|mettre dedans|remplacer?)\b/],
];
/** What is asked for, and what is asked not to be. */
export function lire(text: string): { oui: Propriete[]; non: Propriete[] } {
  const said = nu(text);
  const non: Propriete[] = [];
  const oui: Propriete[] = [];
  for (const [p, kw] of PROPRIETES) {
    if (!kw.test(said)) continue;
    if (p === 'mange' && /(ne|n'|pas|jamais|sans).{0,14}(mange|cuis|comestible|nourriture)/.test(said)) non.push(p);
    else if (p === 'grand' && /\b(pas|moins|ni|jamais)( etre| trop| tres| si| aussi| plus)* (grand|gros|long)/.test(said)) { if (!oui.includes('petit')) oui.push('petit'); } else if (p === 'petit' && /\b(pas|moins|ni)( etre| trop| tres| si| aussi)* petit/.test(said)) oui.push('grand');
    else if (p === 'dur' && /\b(pas|moins|ni)( etre| trop| tres| si| aussi)* (dur|solide)/.test(said)) oui.push('mou');
    else if (p === 'mou' && /\b(pas|moins|ni)( etre| trop| tres| si| aussi)* (mou|molle|tendre|souple)/.test(said)) { if (!oui.includes('dur')) oui.push('dur'); } else if (!oui.includes(p)) oui.push(p);
  }
  return { oui, non };
}
/** The first thing on the shelves that is all of that; the right one is fetched last. */
export function trouver(articles: Record<string, { a: Propriete[] }>, oui: Propriete[], non: Propriete[], vus: string[]): ArticleId | null {
  const va = Object.keys(articles).filter((id) => oui.every((p) => articles[id].a.includes(p)) && !non.some((p) => articles[id].a.includes(p)));
  return (va.find((id) => !vus.includes(id)) ?? null) as ArticleId | null;
}

export function SceneBoutique({ piece, ...props }: PieceProps & { piece: Boutique }) {
  const { lang } = props;
  const t = TEXTES[lang];
  const [ref, taille] = useTaille<HTMLDivElement>();
  // on a long stage he is nearer, and the ends of his shelves are out of the picture
  const zoom = Math.min(Math.max(taille.w / BOUTIQUE.w, taille.h / 470), (1.36 * taille.w) / BOUTIQUE.w);
  // on a low one his head stays below the buttons, and the counter gives way
  const haut = Math.max(taille.h - BOUTIQUE.h * zoom, 44 - (BOUTIQUE.comptoir - 192) * zoom);
  const [article, setArticle] = useState<ArticleId | null>(null);
  const [volet, setVolet] = useState(piece.volet ?? 0);
  const avec = useCallback((a: AvecBoutique) => {
    if (a.article !== undefined) setArticle(a.article);
    if (a.volet !== undefined) { setVolet(a.volet); sound.door(); }
  }, []);
  const poser = (id: ArticleId) => { setArticle(id); sound.pas(); };

  const propre = async (x: Exclude<Boutique['temps'][number], { t: 'dit' | 'silence' | 'choix' | 'ecris' }>, c: Conteur) => {
    if (x.t === 'refuse') {
      const veut: Propriete[] = [];
      const vus: string[] = [];
      for (;;) {
        // the first thing on his list that is everything that was asked for so far
        const la = x.articles.find((q) => !vus.includes(q.id) && veut.every((p) => q.a.includes(p))) ?? x.articles[x.articles.length - 1];
        vus.push(la.id);
        poser(la.id);
        await c.parole.dit(la.line);
        if (!c.ici() || la === x.articles[x.articles.length - 1]) return;
        for (let n = 0; ; n += 1) {
          const ids = await c.cases({ ask: x.ask, rangs: x.rangs, modele: n >= ESSAIS ? la.modele.split(',') : null });
          if (!c.ici()) return;
          const fr = `${x.rangs.map((r, i) => r.find((m) => m.id === ids[i])?.fr).join(' ')}.`;
          const dit = la.dit[ids.join(',')];
          const ok = Boolean(dit?.veut);
          await c.parole.dit({ who: 'toi', fr, de: '', en: '' });
          if (!n) c.essai(ok, ok ? fr : undefined); else if (ok) sound.right(0); else sound.wrong();
          if (dit) await c.parole.dit(dit.re);
          if (!c.ici()) return;
          if (dit?.veut) { veut.push(dit.veut); break; }
        }
        setArticle(null);
      }
    }
    if (x.t === 'persuade') {
      const dites: string[] = [];
      const pas = (piece.volet ?? 0.75) / x.tours.length;
      for (const tour of x.tours) {
        await c.parole.dit(tour.line);
        const r = await c.ecris({
          goal: tour.goal, help: tour.help, extra: x.extra, other: [x.faible],
          hears: [...x.raisons.filter((q) => !dites.includes(q.id)).map((q) => ({ id: q.id, kw: q.kw, ok: true, re: [q.re] })), ...x.raisons.filter((q) => dites.includes(q.id)).map((q) => ({ id: `deja:${q.id}`, kw: q.kw, re: [x.deja] }))],
        });
        if (!c.ici()) return;
        if (r.id && !r.id.startsWith('deja')) dites.push(r.id);
        // he gives way in the end: nobody is turned out of this shop
        setVolet((v) => Math.max(0, v - pas));
        sound.pas();
      }
      setVolet(0);
      sound.door();
      return;
    }
    const oui: Propriete[] = [];
    const non: Propriete[] = [];
    const vus: string[] = [];
    let compte = false;
    await c.parole.dit(x.line);
    for (let n = 0; n < 6; n += 1) {
      const su = oui.length + non.length;
      // the words on the table ask for what is still missing
      const manque = x.articles[x.ok].a.filter((p) => !oui.includes(p));
      const aide = n ? { ...x.help, ...AIDE[manque[0] ?? 'metal'] } : x.help;
      const dit = await c.ecris({ goal: x.goal, help: aide, extra: x.extra, other: [], hears: [{ id: 'tout', kw: /./, ok: true, re: [] }] }, false);
      if (!c.ici()) return;
      const lu = lire(dit.fr);
      const nomme = x.nomme.kw.test(nu(dit.fr));
      // the word itself is no description: it is taken the second time
      if (nomme && !n && !lu.oui.length && !lu.non.length) { await c.parole.dit(x.dabord); continue; }
      lu.oui.forEach((p) => { if (!oui.includes(p)) oui.push(p); });
      lu.non.forEach((p) => { if (!non.includes(p)) non.push(p); });
      const neuf = nomme || oui.length + non.length > su;
      if (!compte) { compte = true; c.essai(neuf, neuf ? dit.fr : undefined); }
      if (nomme) { poser(x.ok); for (const l of x.nomme.re) await c.parole.dit(l); return; }
      if (!neuf) { await c.parole.dit(x.flou); continue; }
      const id = trouver(x.articles, oui, non, vus);
      if (!id) { await c.parole.dit(x.rien); oui.length = 0; lu.oui.forEach((p) => oui.push(p)); continue; }
      poser(id);
      for (const l of x.articles[id].re) await c.parole.dit(l);
      if (!c.ici() || id === x.ok) return;
      vus.push(id);
      setArticle(null);
    }
    poser(x.ok);
    for (const l of x.articles[x.ok].re) await c.parole.dit(l);
  };
  const { panneau, parole, occupe, passer } = useDeroule(piece.temps, props, { avec, propre });
  const lui = parole.playing[piece.qui];
  const h = 300;
  return (
    <div className="mv" data-scene="boutique" onClick={() => { if (!occupe) passer(); }}>
      <div className="cb-scene cb-boutique" ref={ref} role="img" aria-label={`${t.etagere}, ${nameOf(piece.qui)}`}>
        <div className="cb-place" style={{ width: BOUTIQUE.w, height: BOUTIQUE.h, transform: `translate(${(taille.w - BOUTIQUE.w * zoom) / 2}px,${haut}px) scale(${zoom})` }}>
          <svg className="cb-couche" viewBox={`0 0 ${BOUTIQUE.w} ${BOUTIQUE.h}`} aria-hidden="true"><Fond /></svg>
          <div className="cb-marchand" style={{ left: BOUTIQUE.w / 2 - (h * 200) / 840, top: BOUTIQUE.comptoir - h * 0.64, width: (h * 200) / 420 }} data-sort={volet > 0.5 || undefined}>
            <Acteur who={piece.qui} face={lui?.face ?? 'neutre'} act={lui?.act} take={lui?.take} width={(h * 200) / 420} /><Tablier />
          </div>
          <svg className="cb-couche" viewBox={`0 0 ${BOUTIQUE.w} ${BOUTIQUE.h}`} aria-hidden="true"><Comptoir />{article ? <g key={article} className="cb-pose"><g transform={`translate(190 ${BOUTIQUE.comptoir + 9}) scale(1.5)`}>{ARTICLES[article]}</g></g> : null}</svg>
        </div>
        <div className="cb-volet" style={{ transform: `translateY(${(volet - 1) * 100}%)` }} aria-hidden="true" />
      </div>
      {panneau}
    </div>
  );
}
/** A second sentence on offer, for what has not been said yet. */
const AIDE: Partial<Record<Propriete, { fr: string; de: string; en: string }>> = {
  petit: { fr: 'Il me faut quelque chose de plus petit.', de: 'Ich brauche etwas, das kleiner ist.', en: 'I need something that is smaller.' },
  dur: { fr: 'Il me faut quelque chose de vraiment dur.', de: 'Ich brauche etwas, das wirklich hart ist.', en: 'I need something that is really hard.' },
  metal: { fr: 'Il me faut quelque chose en métal.', de: 'Ich brauche etwas, das aus Metall ist.', en: 'I need something that is made of metal.' },
  fusil: { fr: 'Il me faut quelque chose pour mettre dans un fusil.', de: 'Ich brauche etwas, das in ein Gewehr passt.', en: 'I need something that fits into a gun.' },
};
