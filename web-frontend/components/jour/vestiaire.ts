/**
 * Le jour · the wardrobe: what was decided in the story, and what was kept up, brings something to wear.
 *
 * What has been won is the server's to say (`app/services/achievement.py`); this knows which pieces the
 * learner has not been shown yet, and puts one on. JourApp and the notebook read it from the context;
 * on the private page there is none, and nothing about a wardrobe is shown.
 */
import { createContext, useCallback, useMemo, useState } from 'react';

import type { AvatarConfig, AvatarSlot } from '@/lib/avatar';
import { TIERS, tierOf } from '@/components/avatar/Rarete';
import type { Tier } from '@/components/avatar/Rarete';
import { REWARDS, SLOT_OPTIONS } from '@/lib/avatar';
import { refreshLearnerAvatar, saveLearnerAvatar, useLearnerAvatar } from '@/lib/learner-avatar';
import type { AvatarRewardState } from '@/services/api';

import { leCompte } from './compte';

export type Piece = { item: string; slot: AvatarSlot; tier: Tier; /** what the learner said, and to whom, if the piece remembers it */ quote?: AvatarRewardState['quote'] };
export type Vestiaire = {
  avatar: AvatarConfig | null;
  /** how many are the learner's, of how many there are */
  eues: number;
  toutes: number;
  /** won and not shown yet, the rarest first */
  neuves: Piece[];
  /** asks the server again, and says what is new now */
  relire: () => Promise<Piece[]>;
  vu: (pieces: Piece[]) => void;
  /** puts it on, or takes it off again; false if that could not be saved */
  porter: (piece: Piece) => Promise<boolean>;
  /** the way to all of it */
  ouvrir: () => void;
};
export const VestiaireContext = createContext<Vestiaire | null>(null);

/** Under `pilot:`, so it goes with the learner who signs out (`clearPilotResilience`). */
const KEY = 'pilot:vestiaire:v1';
/** On a phone that remembers nothing, what was won this long ago is no news. */
const FRAIS = 2 * 24 * 60 * 60 * 1000;

const lire = (): string[] | null => {
  try {
    const kept: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? 'null');
    return Array.isArray(kept) ? kept.filter((x): x is string => typeof x === 'string') : null;
  } catch { return null; }
};

/** A piece that stands for a decision or an ending, not for something counted (`told` in achievement.py). */
export const raconte = (item: string): boolean => /^(secret|promesse|page|fin|attente|croissant|portrait|serment|sel)_/.test(REWARDS[item]?.achievement ?? '');

/** What was won and not shown yet: the rarest first, among those what the story brought, then the latest. `seen` is null on a phone that remembers nothing. */
export function nouvelles(rewards: AvatarRewardState[], seen: string[] | null, now: Date): Piece[] {
  const when = (r: AvatarRewardState) => (r.unlocked_at ? new Date(r.unlocked_at).getTime() : 0);
  return rewards
    .filter((r) => r.unlocked && REWARDS[r.item] && (seen ? !seen.includes(r.item) : now.getTime() - when(r) < FRAIS))
    .sort((a, b) => TIERS.indexOf(tierOf(b.tier)) - TIERS.indexOf(tierOf(a.tier)) || Number(raconte(b.item)) - Number(raconte(a.item)) || when(b) - when(a))
    .map((r) => ({ item: r.item, slot: REWARDS[r.item].slot, tier: tierOf(r.tier), quote: r.quote ?? null }));
}

/** The character with this piece on, or without it if they wear it. */
export const change = (avatar: AvatarConfig, { item, slot }: Pick<Piece, 'item' | 'slot'>): AvatarConfig => ({ ...avatar, [slot]: avatar[slot] === item ? (slot === 'top' ? 'pull' : SLOT_OPTIONS[slot][0]) : item });

export function useVestiaire(ouvrir: () => void): Vestiaire {
  const { avatar, rewards } = useLearnerAvatar();
  // read once the page is there, and again whenever something was shown
  const [seen, setSeen] = useState<string[] | null>(() => (typeof window === 'undefined' ? null : lire()));
  const neuves = useMemo(() => nouvelles(rewards, seen, new Date()), [rewards, seen]);
  const vu = useCallback((pieces: Piece[]) => {
    const shown = pieces.map((p) => p.item);
    // whatever was old news on this phone is known from now on
    const known = lire() ?? rewards.filter((r) => r.unlocked && !nouvelles(rewards, null, new Date()).some((p) => p.item === r.item)).map((r) => r.item);
    const all = Array.from(new Set([...known, ...shown]));
    try { window.localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* shown again next time */ }
    setSeen(all);
  }, [rewards]);
  const relire = useCallback(async () => {
    // what was decided a moment ago is still on its way
    await leCompte().envoyer();
    const state = await refreshLearnerAvatar();
    return state ? nouvelles(state.rewards, lire(), new Date()) : [];
  }, []);
  const porter = useCallback(async (piece: Piece) => (avatar ? (await saveLearnerAvatar(change(avatar, piece))).ok : false), [avatar]);
  return useMemo(() => ({
    avatar, neuves, vu, relire, porter, eues: rewards.filter((r) => r.unlocked).length, toutes: rewards.length,
    ouvrir: () => { vu(neuves); ouvrir(); },
  }), [avatar, rewards, neuves, vu, relire, porter, ouvrir]);
}
