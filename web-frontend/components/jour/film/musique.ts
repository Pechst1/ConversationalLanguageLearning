/**
 * Le film · the piano of a silent film, made on the spot like the other small sounds (sounds.ts).
 * A slow waltz: the evening has a tune of six notes; every morning only its first four come back,
 * a little lower and slower each year; at the handle it stops one note short, and stays there.
 * The other reels: with nobody on the bridge the four notes never get past the second; once is once;
 * and when the window opens the whole tune of the evening is there again.
 */
import { audioContext } from '../sounds';
import { BANDES } from './plans';
import type { BandeId } from './plans';

type Note = [at: number, midi: number, length: number, volume: number];
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** One bar of a waltz: the bass, and the chord twice. */
const mesure = (at: number, beat: number, bass: number, chord: number[], volume = 0.05): Note[] => [
  [at, bass, beat * 2.8, volume * 1.25],
  ...[1, 2].flatMap((k): Note[] => chord.map((n) => [at + k * beat, n, beat * 1.1, volume * 0.55])),
];
const air = (at: number, beat: number, notes: Array<[number, number]>, volume = 0.1): Note[] => notes.map(([b, n]) => [at + b * beat, n, beat * 2.6, volume]);

const AM: [number, number[]] = [45, [60, 64]];
const F: [number, number[]] = [41, [60, 65]];
const C: [number, number[]] = [48, [64, 67]];
const G: [number, number[]] = [43, [59, 65]];
const DM: [number, number[]] = [50, [62, 65]];
const E7: [number, number[]] = [40, [62, 68]];

function autres(bande: 'jamais' | 'une' | 'reve'): Note[] {
  const out: Note[] = [];
  if (bande === 'reve') {
    out.push([0.1, 80, 1.6, 0.08], [0.1, 57, 1.6, 0.05], [1.45, 81, 1.4, 0.08], [2.25, 83, 1.2, 0.09], [2.25, 43, 1.2, 0.06]);
    const b = 0.5;
    ([C, AM, F, G, C] as const).forEach(([bass, chord], i) => out.push(...mesure(3 + i * 3 * b, b, bass, chord, 0.05)));
    out.push(...air(3, b, [[0, 76], [2, 79], [3, 84], [5, 83], [6, 81], [8, 79], [9, 83], [11, 86], [12, 88]], 0.1), [10.4, 84, 1.6, 0.05]);
    return out;
  }
  const once = bande === 'une' ? 3.7 : 0;
  if (once) out.push(...mesure(0.3, 0.5, ...C, 0.045), ...mesure(1.8, 0.5, ...F, 0.045), ...air(0.3, 0.5, [[0, 76], [2, 79], [3, 84], [5, 81]], 0.095), [4.2, 91, 0.5, 0.02]);
  // two notes, and nothing answers them
  [[0.3, C, 76, 79], [1.5, DM, 74, 77], [2.7, AM, 72, 76], [3.9, F, 72, 77], [5.1, G, 71, 74]].forEach(([at, chord, one, two], i) => {
    const [bass, notes] = chord as [number, number[]];
    const from = once + (at as number);
    out.push([from, bass, 1.4, 0.05], ...notes.map((n): Note => [from + 0.4, n, 0.8, 0.02]), [from, one as number, 1, 0.075 - i * 0.008], [from + 0.45, two as number, 1.1, 0.07 - i * 0.008]);
  });
  out.push([once + 6.6, 45, 2.6, 0.05], [once + 6.6, 64, 2.4, 0.04]);
  return out;
}

export function partition(bande: BandeId): Note[] {
  const { duree, clous } = BANDES[bande];
  if (bande === 'jamais' || bande === 'une' || bande === 'reve') return autres(bande).filter(([at]) => at < duree).sort((x, y) => x[0] - y[0]);
  const out: Note[] = [];
  // I · the two of them, then the door
  const b = 0.52;
  ([C, AM, F] as const).forEach(([bass, chord], i) => out.push(...mesure(1.7 + i * 3 * b, b, bass, chord)));
  out.push(...air(1.7, b, [[0, 76], [2, 79], [3, 84], [5, 83], [6, 81], [8, 79]]));
  out.push(...mesure(6.38, 0.6, ...G, 0.04), [7.72, 31, 1.2, 0.12], [9.1, 72, 2.2, 0.06], [10.35, 71, 2.4, 0.05]);
  if (bande === 'debut') {
    out.push([11.7, 48, 2.6, 0.05], [11.7, 76, 1.4, 0.07], [12.7, 79, 2, 0.06]);
    return out.filter(([at]) => at < duree).sort((x, y) => x[0] - y[0]);
  }
  // II · the same four notes every morning
  const matins: Array<[number, number, [number, number[]], [number, number[]], number[]]> = [
    [11.6, 0.5, C, F, [76, 79, 84, 81]], [14.8, 0.36, AM, F, [76, 79, 84, 81]], [17, 0.36, DM, G, [74, 77, 83, 79]],
    [19.2, 0.4, AM, E7, [72, 76, 80, 76]], [21.6, 0.36, F, G, [72, 77, 79, 74]], [23.9, 0.52, C, AM, [72, 76, 79, 76]],
  ];
  matins.forEach(([at, beat, one, two, tune], i) => {
    out.push(...mesure(at, beat, ...one, 0.045), ...mesure(at + 3 * beat, beat, ...two, 0.045));
    out.push(...tune.map((n, k): Note => [at + [0, 2, 3, 5][k] * beat, n, beat * 2.8, 0.095 - i * 0.007]));
  });
  clous.forEach((at, i) => out.push([at, 91 + [0, 5, 3][i % 3], 0.5, 0.02]));
  // III · up to the handle, and no further
  out.push([27.4, 57, 3.4, 0.055], [27.4, 72, 1.6, 0.075], [28.1, 76, 1.6, 0.08], [28.8, 80, 2.6, 0.085], [30.6, 52, 3, 0.05], [30.6, 68, 2.6, 0.04]);
  ([[31.7, F], [33.3, C]] as const).forEach(([at, [bass, chord]]) => out.push(...mesure(at, 0.52, bass, chord, 0.035)));
  out.push(...air(35, 0.62, [[0, 76], [2, 79], [3, 84]], 0.07), [35, 48, 3, 0.05], [36.9, 43, 2.4, 0.045]);
  return out.filter(([at]) => at < duree).sort((x, y) => x[0] - y[0]);
}

/** Plays from `from` on; the function it gives back stops it, softly. */
export function piano(bande: BandeId, from: number, until: number): () => void {
  const ctx = audioContext();
  if (!ctx || ctx.state === 'closed') return () => undefined;
  const out = ctx.createGain();
  const soft = ctx.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.value = 2600;
  out.connect(soft).connect(ctx.destination);
  const zero = ctx.currentTime + 0.03 - from;
  for (const [at, midi, length, volume] of partition(bande)) {
    if (at < from - 0.02 || at >= until) continue;
    // a struck string: the note and its octave, and the octave dies first
    for (const [k, v, l] of [[1, 1, 1], [2.001, 0.28, 0.5], [3.003, 0.08, 0.25]]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = hz(midi) * k;
      gain.gain.setValueAtTime(0, zero + at);
      gain.gain.linearRampToValueAtTime(volume * v, zero + at + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, zero + at + length * l + 0.25);
      osc.connect(gain).connect(out);
      osc.start(zero + at);
      osc.stop(zero + at + length * l + 0.3);
    }
  }
  return () => {
    const now = ctx.currentTime;
    out.gain.cancelScheduledValues(now);
    out.gain.setValueAtTime(1, now);
    out.gain.linearRampToValueAtTime(0, now + 0.12);
    setTimeout(() => out.disconnect(), 220);
  };
}
