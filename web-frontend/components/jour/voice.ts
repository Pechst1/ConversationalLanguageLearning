/**
 * Le jour · the voices. All clips of a day are one file; `voices.json` says where each begins and
 * how open the mouth is, ten times a second, so the figure on the stage says what you hear.
 *
 * There is one audio element for everything: a phone lets a line play by itself only on an
 * element the person has already started with a tap (`unlock`).
 */
import { pickFrenchVoice, speechSafetyMs } from '@/components/atelier-v2/journey/line-audio';
import { holdForAskedVoice } from '@/lib/audio-session';

import type { Say, Who } from './types';

type Clip = [day: number, start: number, length: number, mouth: string];
export type Clips = Record<string, Clip>;
type Listener = (who: Who | null, mouth: number | null) => void;

const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
export const MOUTHS_PER_SECOND = 10;

let base = '/jour/audio/';
let element: HTMLAudioElement | null = null;
let index: Promise<Clips> | null = null;
/** the same, once it is here */
let known: Clips | null = null;
const packs: Record<number, Promise<ArrayBuffer | null>> = {};
const listeners = new Set<Listener>();
let turn = 0;
let url: string | null = null;
let muted = false;

/** The clip's name: who says it, and a hash of what they say. `lui` is the learner in a man's voice (`setLui`). */
export function clipId(who: Who | 'lui', fr: string): string {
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

/** The learner's own lines are heard in a man's voice when that is how they are addressed (Réglages, «Anrede»),
 * else in the voice of «toi». A line that has not been recorded in his is heard in the other. */
let lui = false;
export function setLui(value: boolean): void {
  lui = value;
}
const clipOf = (all: Clips, who: Who, fr: string): Clip | undefined => (who === 'toi' && lui ? all[clipId('lui', fr)] : undefined) ?? all[clipId(who, fr)];

/** How fast everybody speaks (Réglages, «Sprechtempo»); «langsamer» on a line comes on top, but nobody drawls. */
let tempo = 1;
export function setTempo(value: unknown): void {
  const wanted = Number(value);
  tempo = wanted >= 0.5 && wanted <= 1.5 ? wanted : 1;
}
const pace = (rate: number) => Math.max(0.5, rate * tempo);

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

/** The voices of an episode that came from the server (saison.ts): where its lines are, and how to get their file. */
const venues: Clips = {};
const porteurs: Array<(day: number) => Promise<ArrayBuffer | null> | null> = [];
export function ajouter(more: Clips, porteur: (day: number) => Promise<ArrayBuffer | null> | null): void {
  Object.assign(venues, more);
  if (known) Object.assign(known, more);
  porteurs.unshift(porteur);
}

const clips = () => {
  index ??= fetch(`${base}voices.json`)
    .then(async (r) => {
      known = { ...((await r.json()) as Clips), ...venues };
      return known;
    })
    .catch(() => {
      index = null;
      return venues;
    });
  return index;
};

const fetchPack = (day: number): Promise<ArrayBuffer | null> => {
  for (const porteur of porteurs) {
    const data = porteur(day);
    if (data) return data;
  }
  // the iPhone app hands its own sound files on whole, but without a status (Capacitor's
  // WebViewAssetHandler): 0 is a file that is there. One that cannot be had is refused instead.
  return fetch(`${base}day-${day}.mp3`).then((r) => (r.ok || r.status === 0 ? r.arrayBuffer() : null));
};
const pack = (day: number) => {
  packs[day] ??= fetchPack(day)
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

/** Lets go of the phone's sound; the microphone must never find it still held for a voice. */
let rendre: (() => void) | null = null;
const tenir = () => {
  rendre?.();
  rendre = holdForAskedVoice();
  return rendre;
};

export function hush(): void {
  turn += 1;
  element?.pause();
  rendre?.();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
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
export async function say(line: Pick<Say, 'who' | 'fr' | 'live'>, { quiet = false, rate = 1 } = {}): Promise<boolean> {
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
  // a line made elsewhere may have been recorded all the same (Romy's seasonal stories)
  if (line.live !== undefined && !clipOf(await clips(), line.who, line.fr)) {
    if (me !== turn) return false;
    const said = line.live ? await Promise.race([fetched(line.live), wait(6000).then(() => null)]) : null; // empty: speech is off
    if (me !== turn) return false;
    // nobody has measured this one: the mouth goes at the pace of speech
    const heard = said ? await sound(el, said, pace(rate), me, () => { const beat = Math.floor(el.currentTime * MOUTHS_PER_SECOND); tell(line.who, mouthFor(beat % 7 === 6 ? 0 : 1 + (beat % 3), beat)); }) : false;
    if (me !== turn) return heard;
    tell(null, null);
    return heard || silent();
  }
  const clip = clipOf(await clips(), line.who, line.fr);
  const data = clip ? await pack(clip[0]) : null;
  if (me !== turn) return false;
  if (!clip || !data) {
    const voice = provisoire ? deviceVoice() : null;
    if (!voice) return silent();
    let beat = 0;
    const bouche = setInterval(() => { if (me === turn) { beat += 1; tell(line.who, mouthFor(beat % 7 === 6 ? 0 : 1 + (beat % 3), beat)); } }, 110);
    const heard = await parle(line.fr, voice, pace(rate), HAUTEUR[line.who]);
    clearInterval(bouche);
    if (me !== turn) return heard;
    tell(null, null);
    return heard || silent();
  }
  const heard = await sound(el, data.slice(clip[1], clip[1] + clip[2]), pace(rate), me, () => {
    const beat = Math.floor(el.currentTime * MOUTHS_PER_SECOND);
    tell(line.who, mouthFor(Number(clip[3][beat] ?? 0), beat));
  });
  if (me !== turn) return heard;
  tell(null, null);
  return heard || silent();
}

/** One clip on the one element; resolves when it is over, or somebody else speaks. The voices are the
 * story: like a film they are heard with the phone's switch on silent (lib/audio-session.ts). */
async function sound(el: HTMLAudioElement, data: ArrayBuffer | Blob, rate: number, me: number, onFrame?: () => void): Promise<boolean> {
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: 'audio/mpeg' }));
  el.src = url;
  el.playbackRate = rate;
  const release = tenir();
  let frame = 0;
  const follow = () => {
    if (me !== turn) return;
    onFrame?.();
    frame = requestAnimationFrame(follow);
  };
  const heard = await new Promise<boolean>((done) => {
    el.onended = () => done(true);
    el.onerror = () => done(false);
    el.onpause = () => done(el.ended || me !== turn);
    el.play().then(onFrame ? follow : undefined).catch(() => done(false));
  });
  cancelAnimationFrame(frame);
  release();
  return heard;
}

// ---- words and sentences nobody recorded -------------------------------------------------

type Studio = (fr: string) => Promise<ArrayBuffer | null>;
let studio: Studio | null = null;
const made = new Map<string, Promise<ArrayBuffer | null>>();

/** Where a good voice can be had for any French (the app's own speech service). */
export function setStudio(fn: Studio | null): void {
  studio = fn;
}

const taken = (fr: string) => {
  // a text on trial costs nothing: the phone reads its words as well
  if (!studio || provisoire) return Promise.resolve(null);
  if (!made.has(fr)) {
    made.set(fr, studio(fr).catch(() => {
      made.delete(fr);
      return null;
    }));
  }
  return made.get(fr) as Promise<ArrayBuffer | null>;
};

// ---- answers made up a moment ago ---------------------------------------------------------

let live: Studio | null = null;
const answers = new Map<string, Promise<ArrayBuffer | null>>();

/** Where a live answer's voice is fetched (`Say.live`). */
export function setLive(fn: Studio | null): void {
  live = fn;
}

/** Ask for it as soon as the answer is there; it is spoken a moment later. */
export const fetched = (ref: string): Promise<ArrayBuffer | null> => {
  if (!live || !ref) return Promise.resolve(null);
  if (!answers.has(ref)) answers.set(ref, live(ref).catch(() => null));
  return answers.get(ref) as Promise<ArrayBuffer | null>;
};

const deviceVoice = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? pickFrenchVoice(window.speechSynthesis.getVoices()) : null);

/** A text on trial has no recordings yet: the phone reads its lines, so that they can be listened to all the same
 * (cabinet/). Never for the story itself: a line that is not recorded there is shown and stays silent. */
let provisoire = false;
export function setProvisoire(value: boolean): void {
  provisoire = value;
}
const HAUTEUR: Partial<Record<Who, number>> = { gus: 0.72, marchand: 0.8, romy: 1.12, margaux: 1.2 };
/** Whether a line is going to be heard when it is said: one that is to be understood by ear is only then hidden. */
export async function entendue(line: Pick<Say, 'who' | 'fr'>): Promise<boolean> {
  if (muted || !audio()) return false;
  const clip = clipOf(await clips(), line.who, line.fr);
  return Boolean(clip && (await pack(clip[0]))) || (provisoire && Boolean(deviceVoice()));
}

/** The learner's own voice if there is one, else whoever says it in the story. */
const VOICES: Who[] = ['toi', 'lila', 'marchand', 'margaux', 'gus', 'marin', 'camille', 'odile', 'lucien', 'romy', 'roux'];
const recorded = (all: Clips, fr: string) => VOICES.map((who) => clipOf(all, who, fr)).find(Boolean);

/**
 * Says a word or a sentence of the exercises: the recording if there is one; for something that has
 * to be understood from the ear alone (`good`) the studio's voice; else the phone's own. Resolves
 * when it is over, false when nothing could be heard.
 */
export async function dire(fr: string, { good = false, rate = 1, who }: { good?: boolean; rate?: number; /** whose mouth goes with it */ who?: Who } = {}): Promise<boolean> {
  hush();
  const me = turn;
  const el = audio();
  if (muted || !el) return false;
  const all = await clips();
  const clip = (who && clipOf(all, who, fr)) ?? recorded(all, fr);
  const own = clip ? await pack(clip[0]) : null;
  if (me !== turn) return false;
  const bouche = (mouth?: string) => (who ? () => { const beat = Math.floor(el.currentTime * MOUTHS_PER_SECOND); tell(who, mouthFor(mouth ? Number(mouth[beat] ?? 0) : beat % 7 === 6 ? 0 : 1 + (beat % 3), beat)); } : undefined);
  const fini = (heard: boolean) => { if (who && me === turn) tell(null, null); return heard; };
  if (clip && own) return sound(el, own.slice(clip[1], clip[1] + clip[2]), pace(rate), me, bouche(clip[3])).then(fini);
  // nobody waits longer than for a live answer; what comes later is there for the next time
  const data = good ? await Promise.race([taken(fr), wait(6000).then(() => null)]) : null;
  if (me !== turn) return false;
  if (data) return sound(el, data, pace(rate), me, bouche()).then(fini);
  const voice = deviceVoice();
  return voice ? parle(fr, voice, pace(rate)) : false;
}

/** The phone reads it. */
function parle(fr: string, voice: SpeechSynthesisVoice, rate: number, pitch = 1): Promise<boolean> {
  const release = tenir();
  return new Promise<boolean>((done) => {
    const u = new SpeechSynthesisUtterance(fr);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.95 * rate;
    u.pitch = pitch;
    const end = (ok: boolean) => () => { release(); done(ok); };
    u.onend = end(true);
    u.onerror = end(false);
    // a voice that never starts must not hold up the day; one that is only slow is heard to its end
    setTimeout(() => (window.speechSynthesis.speaking ? done(false) : end(false)()), speechSafetyMs(fr));
    window.speechSynthesis.speak(u);
  });
}

/** What the learner has just said, once more. */
export async function rejouer(take: Blob): Promise<boolean> {
  hush();
  const el = audio();
  return muted || !el ? false : sound(el, take, 1, turn);
}

/** Fetches it, and says whether it is going to be heard: whoever has to understand by ear alone is not left with silence. */
export async function prete(fr: string, who?: Who): Promise<boolean> {
  if (muted || !audio()) return false;
  const all = await clips();
  const clip = (who && clipOf(all, who, fr)) ?? recorded(all, fr);
  if (clip && (await pack(clip[0]))) return true;
  return Boolean(await Promise.race([taken(fr), wait(6000).then(() => null)])) || Boolean(deviceVoice());
}

let ahead: Promise<unknown> = Promise.resolve();

/**
 * Ask for a voice before it is needed: one after the other. The studio speaks only a few lines at a
 * time for everybody, and a round has a dozen words. Whoever taps one does not wait for its turn (`dire`).
 */
export const prepare = (fr: string): void => {
  if (muted) return;
  ahead = ahead
    .then(clips)
    .then((all) => (muted || recorded(all, fr) ? undefined : Promise.race([taken(fr), wait(6000)])))
    .catch(() => undefined);
};
