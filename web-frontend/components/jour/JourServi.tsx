/**
 * Le jour, as the app shows it: with the learner's own words and rules from the server, Romy's story
 * of the day, and the studio voice for words that were never recorded. JourApp itself knows none of it.
 */
import React, { useEffect, useState } from 'react';

import { oncePerLoad } from '@/lib/once-per-load';
import { revueClient } from '@/lib/revue-api';
import apiService from '@/services/api';

import { leCompte } from './compte';
import { JourApp } from './JourApp';
import type { JourAppProps } from './JourApp';
import { kiosque } from './nouvelle';
import { leReveil } from './reveil';
import { laSaison } from './saison';
import { serveur } from './serveur';
import { VestiaireContext, useVestiaire } from './vestiaire';
import { setLive, setLui, setStudio, setTempo } from './voice';

/** A line of Romy's story (`presse|session|who|line`) or an answer made up a moment ago. */
async function voix(ref: string): Promise<ArrayBuffer | null> {
  const [desk, session, who, line] = ref.split('|');
  if (desk !== 'presse') return apiService.getJourVoice(ref);
  const clip = await apiService.speakRevueLine(session, line, who);
  return clip ? (await apiService.getDailyJourneyLineAudio(clip)).arrayBuffer() : null;
}

export function JourServi({ onGarderobe, ...props }: Omit<JourAppProps, 'source' | 'presse' | 'reveil' | 'store' | 'saison'> & { /** the way to everything there is to wear */ onGarderobe: () => void }) {
  const vestiaire = useVestiaire(onGarderobe);
  const [source] = useState(() => serveur());
  const [presse] = useState(() => kiosque(revueClient()));
  const [reveil] = useState(() => leReveil());
  useEffect(() => {
    // when it cannot be had the phone says it: nobody has to be told
    setStudio((fr) => apiService.synthesizeSpeech(fr, undefined, true));
    setLive(voix);
    // whose voice the learner's lines are heard in (until it is known, and for «neutral», the voice of «toi»), and how fast
    let here = true;
    void oncePerLoad('users/me/settings', () => apiService.getSettings()).then((settings: any) => { if (here) { setLui(settings?.address_preference === 'masculine'); setTempo(settings?.tts_speed); } }).catch(() => undefined);
    return () => { here = false; setStudio(null); setLive(null); setLui(false); setTempo(1); };
  }, []);
  return (
    <VestiaireContext.Provider value={vestiaire}>
      <JourApp {...props} source={source} presse={presse} reveil={reveil} store={leCompte()} saison={laSaison()} />
    </VestiaireContext.Provider>
  );
}
