/** Le jour · the sounds of the games, made on the spot like the others (../sounds.ts). */
import { pulseAppHaptic } from '@/lib/haptics';

import { play } from '../sounds';

/** A row of right answers climbs this little tune, and stays at its top. */
const AIR = [392, 440, 494, 523, 587, 659, 698, 784, 880, 988, 1047];

export const bruit = {
  compte: (last: boolean) => play([[last ? 784 : 392, 0, last ? 0.42 : 0.14, 0.12, 'triangle']]),
  juste: (serie: number) => {
    pulseAppHaptic('correct');
    const f = AIR[Math.min(serie, AIR.length - 1)];
    play([[f, 0, 0.14, 0.1, 'triangle'], [f * 1.25, 0.07, 0.16, 0.1, 'triangle'], [f * 1.5, 0.14, 0.34, 0.11, 'triangle']]);
  },
  faux: () => { pulseAppHaptic('repair'); play([[185, 0, 0.18, 0.13, 'triangle'], [139, 0.12, 0.3, 0.12, 'triangle']]); },
  /** a crumb, or a letter: each a little higher than the last */
  miette: (n: number) => { pulseAppHaptic('selection'); play([[660 + (n % 10) * 62, 0, 0.08, 0.06, 'triangle']]); },
  temps: () => play([[880, 0, 0.1, 0.07, 'sine'], [1318, 0.08, 0.26, 0.08, 'sine']]),
  /** what he says when he is off, or hits something */
  coin: () => play([[340, 0, 0.07, 0.07, 'sawtooth'], [255, 0.06, 0.12, 0.07, 'sawtooth']]),
  heurt: () => { pulseAppHaptic('repair'); play([[98, 0, 0.16, 0.2, 'square'], [340, 0.03, 0.07, 0.06, 'sawtooth'], [230, 0.1, 0.14, 0.06, 'sawtooth']]); },
  voie: () => play([[300, 0, 0.05, 0.035, 'sine'], [420, 0.03, 0.06, 0.035, 'sine']]),
  trait: () => { pulseAppHaptic('selection'); play([[1500, 0, 0.05, 0.03, 'sawtooth'], [1100, 0.03, 0.06, 0.03, 'sawtooth']]); },
  tampon: () => { pulseAppHaptic('correct'); play([[82, 0, 0.16, 0.24, 'square'], [120, 0.01, 0.08, 0.12, 'triangle']]); },
  rouleau: () => play([[110, 0, 0.09, 0.07, 'square'], [138, 0.09, 0.09, 0.07, 'square'], [110, 0.18, 0.09, 0.07, 'square'], [138, 0.27, 0.12, 0.07, 'square']]),
  loquet: () => { pulseAppHaptic('correct'); play([[1200, 0, 0.03, 0.09, 'square'], [700, 0.05, 0.05, 0.09, 'square']]); },
  /** a drum, one notch further */
  cran: () => { pulseAppHaptic('selection'); play([[1050, 0, 0.025, 0.05, 'square']]); },
  saut: () => play([[330, 0, 0.1, 0.07, 'sine'], [495, 0.06, 0.12, 0.07, 'sine'], [742, 0.14, 0.2, 0.06, 'sine']]),
  pose: () => play([[130, 0, 0.09, 0.12, 'triangle'], [196, 0.02, 0.08, 0.06, 'square']]),
  /** onto something that gives */
  rebond: () => { pulseAppHaptic('repair'); play([[330, 0, 0.12, 0.1, 'triangle'], [175, 0.1, 0.16, 0.13, 'triangle'], [262, 0.27, 0.16, 0.08, 'triangle']]); },
  /** the house laughs */
  rire: () => { pulseAppHaptic('repair'); play([[587, 0, 0.08, 0.08, 'triangle'], [523, 0.1, 0.08, 0.08, 'triangle'], [587, 0.2, 0.08, 0.08, 'triangle'], [494, 0.3, 0.08, 0.08, 'triangle'], [440, 0.4, 0.2, 0.08, 'triangle']]); },
  passe: () => { pulseAppHaptic('complete'); play([[523, 0, 0.12, 0.09, 'triangle'], [659, 0.09, 0.12, 0.09, 'triangle'], [784, 0.18, 0.12, 0.09, 'triangle'], [1047, 0.27, 0.5, 0.11, 'triangle']]); },
  presse: () => play([[880, 0, 0.05, 0.05, 'sine']]),
  fin: () => { pulseAppHaptic('complete'); play([[784, 0, 0.16, 0.11, 'triangle'], [784, 0.2, 0.16, 0.11, 'triangle'], [523, 0.4, 0.7, 0.13, 'triangle']]); },
  record: () => { pulseAppHaptic('complete'); play([[523, 0, 0.16], [659, 0.12, 0.16], [784, 0.24, 0.16], [1047, 0.36, 0.3], [784, 0.52, 0.14], [1047, 0.64, 1, 0.14, 'triangle'], [1318, 0.64, 1, 0.08, 'sine']]); },
  objet: () => { pulseAppHaptic('token'); play([[659, 0, 0.2, 0.09, 'triangle'], [880, 0.1, 0.2, 0.09, 'triangle'], [1318, 0.2, 0.6, 0.09, 'sine']]); },
};
