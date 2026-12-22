/**
 * Le jour · the daily session as one path with one button, played on a stage by la troupe vivante
 * (components/jour). The story is written by hand and lies in the build: nothing to wait for.
 *
 * The page is always served; Home leads to it while `leJour` is on (`lib/launch-flags.ts`).
 * A learner's own sentence is read here by the written patterns (components/jour/engine.ts).
 */
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { useRouter } from 'next/router';
import React, { useEffect } from 'react';

import { AtelierV2Root } from '@/components/atelier-v2/ui/AtelierV2Root';
import { enterImmersiveSurface } from '@/lib/immersive-surface';
import { useLearnerAvatar } from '@/lib/learner-avatar';
import { quartierNative, useLearnerLanguage } from '@/lib/learner-language';

const JourApp = dynamic(() => import('@/components/jour/JourApp').then((m) => m.JourApp), { ssr: false });

export default function JourPage() {
  const router = useRouter();
  const language = useLearnerLanguage();
  const { avatar } = useLearnerAvatar();
  useEffect(() => enterImmersiveSurface(), []);
  return (
    <AtelierV2Root as="main" language={language}>
      <Head><title>Le jour · L’Atelier</title></Head>
      <JourApp lang={quartierNative(language)} avatar={avatar} onLeave={() => { void router.push('/atelier'); }} />
    </AtelierV2Root>
  );
}
