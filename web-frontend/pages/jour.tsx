/**
 * Le jour · the daily session as one path with one button, played on a stage by la troupe vivante
 * (components/jour). The story is written by hand and lies in the build: nothing to wait for.
 * The exercises between its scenes are the learner's own words and rules, from the server.
 *
 * The app opens here while `leJour` is on (`lib/launch-flags.ts`); from here there is one way on, to Réglages.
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

const JourServi = dynamic(() => import('@/components/jour/JourServi').then((m) => m.JourServi), { ssr: false });

export default function JourPage() {
  const router = useRouter();
  const language = useLearnerLanguage();
  const { avatar } = useLearnerAvatar();
  useEffect(() => enterImmersiveSurface(), []);
  return (
    <AtelierV2Root as="main" language={language}>
      <Head><title>Le jour · L’Atelier</title></Head>
      {/* the query is empty on the first paint of a static page */}
      {router.isReady ? <JourServi lang={quartierNative(language)} avatar={avatar} standing={router.query.stand === '1'} journal={router.query.journal === '1'} onReglages={() => { void router.push('/settings'); }} /> : null}
    </AtelierV2Root>
  );
}
