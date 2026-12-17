/**
 * A development page that holds the story reader on «Huit heures», panel 4, at phone size
 * (#1205), so the browser test (e2e/reader-clip.mjs) can measure the vertical page without a
 * database or a walk: the real StoryEpisodeReader, drawn art set, vertical layout, with
 * Margaux's two lines of that panel (the second is the scene's longest). Not in a
 * production build.
 *
 * The page draws its own shell (`lib/places.ts`): by default the journey's, as the learner
 * reads the scene in the day (no masthead, no tab bar); `?shell=tabs` adds the phone's tab
 * bar, as the archive's replay draws it (the reader's nav then stands on the bar).
 */
import Head from 'next/head';
import { useRouter } from 'next/router';
import React from 'react';

import { StoryEpisodeReader } from '@/components/atelier-v2/journey/StoryEpisodeReader';
import { AtelierV2Root } from '@/components/atelier-v2/ui';
import PhoneProductNav from '@/components/layout/PhoneProductNav';
import type { StoryEpisode } from '@/types/daily-journey';

export async function getStaticProps() {
  if (process.env.NODE_ENV === 'production') {
    return { notFound: true };
  }
  return { props: {} };
}

const PLATE = '/assets/serial/locations/le_mistral-counter.webp';
const MARGAUX = { character_id: 'margaux_barman', character_name: 'Margaux', mood: 'neutral' };

const panel = (index: number, dialogue: Array<{ text_fr: string; text_native: string }>, narration = '') => ({
  id: `huit-heures-p${index}`,
  index,
  narration_fr: narration,
  alt_native: null,
  dialogue: dialogue.map((line) => ({ ...MARGAUX, ...line })),
  image_url: PLATE,
  image_status: 'setting_reference',
  plate_url: PLATE,
});

// «Huit heures» (s1, t7 day b), at A1, as the live walk of 4 Dec read it.
const EPISODE = {
  id: 'huit-heures-fixture',
  scene_id: 'huit-heures-fixture',
  title_fr: 'Huit heures',
  status: 'available',
  chapter: null,
  panel_index: 3,
  grammar_focus: null,
  page: null,
  resolution: null,
  panels: [
    panel(0, [{ text_fr: 'Ta même chose.', text_native: 'Your usual.' }]),
    panel(1, [], 'Margaux se sert un café.'),
    panel(2, [
      { text_fr: 'Je suis fatiguée.', text_native: "I'm tired." },
      { text_fr: 'Vingt-cinq ans. Je veux voir la mer. Pas encore vieille.', text_native: 'Twenty-five years. I want to see the sea. Not old yet.' },
    ]),
    panel(3, [
      {
        text_fr: 'Je signe ? Alors je reste ici neuf ans. Je ne signe pas ? Alors je suis libre, moi. Mais vous, vous perdez le Mistral. Voilà le problème. Tu comprends ?',
        text_native: "I sign? Then I stay here nine years. I don't sign? Then I'm free. But you all lose Le Mistral. That's the problem. Do you understand?",
      },
      {
        text_fr: "Marchand part, Solvel achète. Et moi ? Solvel donne de l'argent. Je pars avant. Je ferme le 7. Et toi ? Solvel achète ton appartement ? Alors tu paies le feu, et c'est fini. Propre.",
        text_native: "Marchand is leaving, Solvel is buying. And me? Solvel gives me money. I leave early. I close on the 7th. And you? Solvel buys your flat? Then you pay for the fire, and it's over. Clean.",
      },
    ]),
    panel(4, [{ text_fr: 'Choisis.', text_native: 'Choose.' }]),
  ],
} as unknown as StoryEpisode;

export default function ReaderClipFixture() {
  const { query, isReady } = useRouter();
  if (!isReady) return null;
  return (
    <>
      <Head>
        <title>Reader clip</title>
      </Head>
      <AtelierV2Root as="main" language="en" className="journey-shell">
        <div className="av2-screen">
          <div className="av2-screen__body">
            <StoryEpisodeReader episode={EPISODE} mode="replay" savePosition={false} layout="vertical" />
          </div>
        </div>
      </AtelierV2Root>
      {query.shell === 'tabs' && <PhoneProductNav active="feuilleton" />}
    </>
  );
}
