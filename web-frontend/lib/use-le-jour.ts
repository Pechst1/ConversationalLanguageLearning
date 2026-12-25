/** Whether the app opens in Le jour, for a component: the build's answer for the first paint, this phone's own right after. */
import { useEffect, useState } from 'react';

import launchFlags from '@/launch-flags.json';

import { leJourOn } from './launch-flags';

export function useLeJour(): boolean {
  const [on, setOn] = useState<boolean>(Boolean(launchFlags.leJour));
  useEffect(() => setOn(leJourOn()), []);
  return on;
}
