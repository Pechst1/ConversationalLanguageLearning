/**
 * Le cabinet · the sample inside the app, behind `jourCabinet` (lib/launch-flags.ts). It keeps to itself: nothing is sent
 * to the server, nothing pays gold, no word moves in the learner's notebook. The lines are not recorded, so the phone
 * reads them, and the answers to the learner's own sentences are the written ones.
 */
import React, { useEffect, useMemo } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { cahier } from '../cahier';
import type { Lang } from '../types';
import { setProvisoire } from '../voice';
import { Cabinet } from './Cabinet';
import { poudre } from './poudre';
import { TEXTES } from './textes';

export default function Probe({ lang, avatar, niveau, muted, onMute, onLeave }: { lang: Lang; avatar: AvatarConfig | null; niveau?: string | null; muted: boolean; onMute: () => void; onLeave: () => void }) {
  const source = useMemo(() => { let kept: string | null = null; return cahier({ memory: { read: () => kept, write: (text) => { kept = text; } } }); }, []);
  useEffect(() => { setProvisoire(true); return () => setProvisoire(false); }, []);
  return <Cabinet voyage={poudre} lang={lang} avatar={avatar} source={source} niveau={niveau} muted={muted} onMute={onMute} onLeave={onLeave}><p className="jr-tr">{TEXTES[lang].provisoire}</p></Cabinet>;
}
