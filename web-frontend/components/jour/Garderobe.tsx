/**
 * Le jour · what there is to wear: a new piece on the last card of a day, and the way to all of them
 * in the notebook (vestiaire.ts).
 */
import React, { useContext, useEffect, useState } from 'react';

import { AvatarPortrait, SLOT_VIEW } from '@/components/avatar/AvatarEditor';
import { Rarete, RareteMot } from '@/components/avatar/Rarete';
import { AVATAR_COPY, cited, fill } from '@/components/avatar/avatar-copy';
import { DEFAULT_AVATAR } from '@/lib/avatar';

import { mots } from './mots';
import type { Lang } from './types';
import { VestiaireContext } from './vestiaire';
import type { Piece } from './vestiaire';

/**
 * The last card of a day: what it brought to wear, to put on right there. There is room for one, the
 * rarest, and what was decided before what was counted; the others stay new, in the notebook.
 */
export function Cadeaux({ pieces, lang }: { pieces: Piece[]; lang: Lang }) {
  const t = mots(lang);
  const vestiaire = useContext(VestiaireContext);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [piece] = pieces;
  const vu = vestiaire?.vu;
  useEffect(() => { if (piece) vu?.([piece]); }, [vu, piece]);
  if (!vestiaire || !piece) return null;
  const { avatar, porter } = vestiaire;
  const name = `${piece.slot}.${piece.item}`;
  const on = avatar?.[piece.slot] === piece.item;
  const wear = async () => {
    setBusy(true);
    setFailed(!(await porter(piece)));
    setBusy(false);
  };
  return (
    <section className="jr-cadeaux" aria-label={t.gift(pieces.length)}>
      <h3>{t.gift(1)}</h3>
      <div>
        <Rarete key={piece.item} tier={piece.tier} vif arrive><AvatarPortrait config={{ ...(avatar ?? DEFAULT_AVATAR), [piece.slot]: piece.item }} view={SLOT_VIEW[piece.slot]} size={64} /></Rarete>
        <p>
          <RareteMot tier={piece.tier} copy={AVATAR_COPY[lang]} /> <strong lang="fr">{AVATAR_COPY.fr.parts[name]}</strong> <span role={failed ? 'alert' : undefined}>{failed ? t.wearFailed : AVATAR_COPY[lang].parts[name]}</span>
        </p>
        {avatar ? <button type="button" aria-pressed={on} disabled={busy} onClick={() => void wear()}>{on ? t.worn : t.wear}</button> : null}
      </div>
      {piece.quote ? <p className="jr-cadeaux__dit">{fill(AVATAR_COPY[lang].said_to, { who: piece.quote.who })} <q lang="fr">{cited(piece.quote.fr, 52)}</q></p> : null}
      {pieces.length > 1 && !piece.quote ? <p className="jr-cadeaux__plus">{t.giftMore(pieces.length - 1)}</p> : null}
    </section>
  );
}

/** In the notebook: the learner's character, and the way to everything they can wear. */
export function Garderobe({ lang }: { lang: Lang }) {
  const t = mots(lang);
  const vestiaire = useContext(VestiaireContext);
  if (!vestiaire?.avatar || !vestiaire.toutes) return null;
  const { avatar, eues, toutes, neuves, ouvrir } = vestiaire;
  return (
    <button type="button" className="jr-garderobe" onClick={ouvrir}>
      <span className="jr-cadeaux__art" aria-hidden="true"><AvatarPortrait config={avatar} view="head" size={64} /></span>
      <span><strong>{t.wardrobe}</strong><small>{t.wardrobeOf(eues, toutes)}</small></span>
      {neuves.length ? <b>{t.wardrobeNew(neuves.length)}</b> : null}
      <svg width={9} height={14} viewBox="0 0 9 14" aria-hidden="true"><path d="m1.5 1.5 5.5 5.5-5.5 5.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  );
}
