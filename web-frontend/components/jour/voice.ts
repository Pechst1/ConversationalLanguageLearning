/**
 * Le jour · the voices. All clips of a day are one file; `voices.json` says where each begins and
 * how open the mouth is, ten times a second, so the figure on the stage says what you hear.
 *
 * There is one audio element for everything: a phone lets a line play by itself only on an
 * element the person has already started with a tap (`unlock`).
 */
import type { Say, Who } from './types';

type Clip = [day: number, start: number, length: number, mouth: string];
type Listener = (who: Who | null, mouth: number | null) => void;

const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
export const MOUTHS_PER_SECOND = 10;

let base = '/jour/audio/';
let element: HTMLAudioElement | null = null;
let index: Promise<Record<string, Clip>> | null = null;
const packs: Record<number, Promise<ArrayBuffer | null>> = {};
const listeners = new Set<Listener>();
let turn = 0;
let url: string | null = null;
let muted = false;

/** The clip's name: who says it, and a hash of what they say. */
export function clipId(who: Who, fr: string): string {
  let h = 2166136261;
  for (const ch of `${who}|${fr}`) {
    h ^= ch.codePointAt(0) as number;
    h = Math.imul(h, 16777619);
  }
  return `${who}-${(h >>> 0).toString(16).padStart(8, '0')}`;
}

export function setVoiceBase(path: string): void {
  base = path;
}

export function setMuted(value: boolean): void {
  muted = value;
  if (value) hush();
}

const audio = () => {
  if (!element && typeof Audio !== 'undefined') element = new Audio();
  return element;
};

/** Call from a tap, once: from then on lines may play by themselves. */
export function unlock(): void {
  const el = audio();
  if (!el || el.src) return;
  el.src = SILENCE;
  el.play().catch(() => undefined);
}

const clips = () => {
  index ??= fetch(`${base}voices.json`)
    .then((r) => r.json() as Promise<Record<string, Clip>>)
    .catch(() => {
      index = null;
      return {};
    });
  return index;
};

const pack = (day: number) => {
  packs[day] ??= fetch(`${base}day-${day}.mp3`)
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .catch(() => {
      delete packs[day];
      return null;
    });
  return packs[day];
};

/** Fetch a day's voices before they are needed. */
export function warm(day: number): void {
  void clips();
  void pack(day);
}

export function onMouth(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

const tell: Listener = (who, mouth) => listeners.forEach((fn) => fn(who, mouth));

export function hush(): void {
  turn += 1;
  element?.pause();
  tell(null, null);
}

/** Which of the figure's talking mouths goes with this much voice (a, e, o, m, their own). */
export function mouthFor(level: number, beat: number): number {
  if (level <= 0) return 3;
  if (level === 1) return beat % 2 ? 3 : 1;
  if (level === 2) return beat % 2 ? 2 : 1;
  return beat % 3 === 2 ? 2 : 0;
}

/** How long somebody needs to read a line that cannot be heard. */
export const readingTime = (fr: string) => 700 + fr.length * 48;

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/**
 * Says one line and resolves when it is over (true if it was heard). Without a clip, without
 * sound or before the first tap the line is only shown, for as long as it takes to read.
 */
export async function say(line: Pick<Say, 'who' | 'fr'>, { quiet = false, rate = 1 } = {}): Promise<boolean> {
  hush();
  const me = turn;
  const el = audio();
  const silent = async () => {
    // the mouth moves anyway: somebody is talking, you just cannot hear it
    const until = Date.now() + readingTime(line.fr) * 0.55;
    for (let i = 0; Date.now() < until && me === turn; i += 1) {
      tell(line.who, mouthFor(i % 7 === 6 ? 0 : 1 + (i % 3), i));
      await wait(110);
    }
    if (me === turn) tell(null, null);
    await wait(readingTime(line.fr) * 0.45);
    return false;
  };
  if (quiet) return false;
  if (muted || !el) return silent();
  const clip = (await clips())[clipId(line.who, line.fr)];
  const data = clip ? await pack(clip[0]) : null;
  if (me !== turn) return false;
  if (!clip || !data) return silent();
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(new Blob([data.slice(clip[1], clip[1] + clip[2])], { type: 'audio/mpeg' }));
  el.src = url;
  el.playbackRate = rate;
  let frame = 0;
  const follow = () => {
    if (me !== turn) return;
    const beat = Math.floor(el.currentTime * MOUTHS_PER_SECOND);
    tell(line.who, mouthFor(Number(clip[3][beat] ?? 0), beat));
    frame = requestAnimationFrame(follow);
  };
  const heard = await new Promise<boolean>((done) => {
    el.onended = () => done(true);
    el.onerror = () => done(false);
    el.onpause = () => done(el.ended || me !== turn);
    el.play().then(follow).catch(() => done(false));
  });
  cancelAnimationFrame(frame);
  if (me !== turn) return heard;
  tell(null, null);
  return heard || silent();
}
