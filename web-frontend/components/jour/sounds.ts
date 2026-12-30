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

/** So many right answers in a row are worth more than a nod. */
const SERIE = 5;
export const enSerie = (streak: number): boolean => streak > 0 && streak % SERIE === 0;

const SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880];

export const sound = {
  tap: () => {
    pulseAppHaptic('selection');
    play([[520, 0, 0.06, 0.05, 'triangle']]);
  },
  /** two notes up; each right answer in a row starts a little higher. What was written or said by oneself is felt more, and a fifth in a row most */
  right: (streak = 0, fort = false) => {
    const serie = enSerie(streak + 1);
    pulseAppHaptic(serie ? 'complete' : fort ? 'token' : 'correct');
    const f = SCALE[Math.min(streak, SCALE.length - 1)];
    play([[f, 0, 0.18, 0.11, 'triangle'], [f * 1.5, 0.09, 0.32, 0.12, 'triangle'], ...(serie || fort ? [[f * 2, 0.18, 0.42, serie ? 0.12 : 0.07, 'sine'] as Note] : [])]);
  },
  /** the third day: the word is the learner's now */
  nailed: () => {
    pulseAppHaptic('complete');
    play([[587, 0, 0.16, 0.11, 'triangle'], [784, 0.1, 0.16, 0.11, 'triangle'], [1175, 0.2, 0.6, 0.12, 'triangle']]);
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
  leaf: () => {
    pulseAppHaptic('token');
    play([[1568, 0, 0.12, 0.045, 'sine'], [2093, 0.06, 0.3, 0.05, 'sine']]);
  },
  /** on the line to the next level: some way further … */
  pas: () => {
    pulseAppHaptic('correct');
    play([[784, 0, 0.3, 0.07, 'sine']]);
  },
  /** … and a stop reached: the two notes of a train */
  halt: () => {
    pulseAppHaptic('complete');
    play([[659, 0, 0.5, 0.11, 'triangle'], [880, 0.28, 0.9, 0.12, 'triangle']]);
  },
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
