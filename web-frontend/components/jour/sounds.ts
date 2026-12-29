/**
 * Le jour · the small sounds of an answer, made on the spot so there is nothing to load.
 */
import { pulseAppHaptic } from '@/lib/haptics';
import { readSoundPreference } from '@/lib/sound';

let ctx: AudioContext | null = null;
let off = false;

export function setSounds(on: boolean): void {
  off = !on;
}

/** From a tap: a phone starts an audio context only then. */
export function wakeSounds(): void {
  if (typeof window === 'undefined') return;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  ctx ??= new Ctx();
  // a phone also interrupts it, when the microphone opens or somebody calls
  if (ctx.state !== 'running' && ctx.state !== 'closed') void ctx.resume();
}

/** The one audio context of the session, once it is awake. */
export const audioContext = (): AudioContext | null => {
  wakeSounds();
  return ctx;
};

export type Note = [frequency: number, at: number, length: number, volume?: number, type?: OscillatorType];

/** Some notes, unless the sound is off, here or in the settings («Töne»); the games have their own (salle/bruits.ts). */
export function play(notes: Note[]): void {
  if (off || !ctx || ctx.state !== 'running' || readSoundPreference() === false) return;
  const now = ctx.currentTime;
  for (const [f, at, length, volume = 0.12, type = 'sine'] of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0, now + at);
    gain.gain.linearRampToValueAtTime(volume, now + at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + at + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + at);
    osc.stop(now + at + length + 0.02);
  }
}

const SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880];

export const sound = {
  tap: () => {
    pulseAppHaptic('selection');
    play([[520, 0, 0.06, 0.05, 'triangle']]);
  },
  /** two notes up; each right answer in a row starts a little higher */
  right: (streak = 0) => {
    pulseAppHaptic('correct');
    const f = SCALE[Math.min(streak, SCALE.length - 1)];
    play([[f, 0, 0.18, 0.11, 'triangle'], [f * 1.5, 0.09, 0.32, 0.12, 'triangle']]);
  },
  /** low and soft: something to look at, not a punishment */
  wrong: () => {
    pulseAppHaptic('repair');
    play([[233, 0, 0.16, 0.1, 'triangle'], [196, 0.12, 0.26, 0.1, 'triangle']]);
  },
  found: () => {
    pulseAppHaptic('token');
    play([[659, 0, 0.2, 0.09, 'triangle'], [880, 0.1, 0.2, 0.09, 'triangle'], [1318, 0.2, 0.5, 0.09, 'sine']]);
  },
  /** a leaf of gold falls into the hand */
  leaf: () => play([[1568, 0, 0.12, 0.045, 'sine'], [2093, 0.06, 0.3, 0.05, 'sine']]),
  /** a key, a latch, and light */
  door: () => {
    pulseAppHaptic('complete');
    play([[196, 0, 0.07, 0.12, 'square'], [147, 0.13, 0.1, 0.12, 'square'], [523, 0.36, 0.5, 0.09, 'triangle'], [784, 0.46, 0.5, 0.09, 'triangle'], [1046, 0.56, 1, 0.11, 'triangle']]);
  },
  end: () => {
    pulseAppHaptic('complete');
    play([[523, 0, 0.3], [659, 0.12, 0.3], [784, 0.24, 0.3], [1046, 0.38, 0.9, 0.14, 'triangle']]);
  },
};
