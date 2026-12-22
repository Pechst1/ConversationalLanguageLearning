/**
 * Le jour, as the app shows it: with the learner's own words and rules from the server, and with the
 * studio voice for words that were never recorded. JourApp itself knows neither.
 */
import React, { useEffect, useState } from 'react';

import apiService from '@/services/api';

import { JourApp } from './JourApp';
import type { JourAppProps } from './JourApp';
import { serveur } from './serveur';
import { setLive, setStudio } from './voice';

export function JourServi(props: Omit<JourAppProps, 'source'>) {
  const [source] = useState(() => serveur());
  useEffect(() => {
    setStudio((fr) => apiService.synthesizeSpeech(fr));
    setLive((ref) => apiService.getJourVoice(ref));
    return () => { setStudio(null); setLive(null); };
  }, []);
  return <JourApp {...props} source={source} />;
}
