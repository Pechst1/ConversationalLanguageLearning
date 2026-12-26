/**
 * How rare a piece of the wardrobe is: the frame round its picture, and the word for it (styles/rarete.css).
 * Which piece is how rare is the server's to say (`tier` in `app/services/achievement.py`).
 */
import React from 'react';

import type { AvatarCopy } from './avatar-copy';

/** The rarest last. */
export const TIERS = ['commun', 'rare', 'epique', 'legendaire'] as const;
export type Tier = (typeof TIERS)[number];
/** An older server names them otherwise: then nothing is claimed. */
export const tierOf = (name: string | null | undefined): Tier => TIERS.find((tier) => tier === name) ?? 'commun';

const FEU = 'M7 0 C7.6 4.6 9.4 6.4 14 7 C9.4 7.6 7.6 9.4 7 14 C6.4 9.4 4.6 7.6 0 7 C4.6 6.4 6.4 4.6 7 0 Z';

/** `vif`: it moves the way its rarity does; `arrive`: it has just been won. */
export function Rarete({ tier, vif = false, arrive = false, children }: { tier: Tier; vif?: boolean; arrive?: boolean; children: React.ReactNode }) {
  return (
    <span className="rarete" data-tier={tier} data-vif={vif || undefined} data-arrive={arrive || undefined} aria-hidden="true">
      <span className="rarete__art">{children}</span>
      {vif && tier === 'legendaire' ? [0, 1, 2].map((n) => <svg key={n} className="rarete__feu" viewBox="0 0 14 14"><path d={FEU} /></svg>) : null}
    </span>
  );
}

export const RareteMot = ({ tier, copy }: { tier: Tier; copy: AvatarCopy }) => <span className="rarete-mot" data-tier={tier}>{copy.tiers[tier]}</span>;
