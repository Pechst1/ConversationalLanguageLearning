/**
 * Le jour · the live conversations on the private page, where Claude answers and not the app's
 * server: the same scenes and rules (app/data/jour/talks.json) and the same checks
 * (app/services/jour/talk.py). The app itself never loads this file, so nobody finds the secrets of
 * a scene in their browser.
 */
import book from '../../../app/data/jour/talks.json';

import type { ExpressionId } from '@/components/cast/vivant/kit';

import { norm } from './engine';
import type { StepOf } from './engine';
import type { Heard } from './regie';
import type { How } from './source';
import type { Lang, Native } from './types';

type Sample = { json: (prompt: string, options: { modelTier: string; cache: boolean; signal: AbortSignal }) => Promise<unknown> };
type Dit = { turn: number; said: string; fr: string };
type Paroles = Record<string, Dit[]>;

type Turn = { asked: string; must: string | null; next: string; lead: string };
type Character = { name: string; address: string; how: string; sounds_like: string[][] };
type Talk = { who: string; day: number; band: 'A2' | 'B1' | 'B2'; like?: string; choices: string[]; scene: string; facts: string[]; secret: string; never: string; turns: Turn[] };
const written = book.talks as unknown as Record<string, Partial<Talk>>;
/** The same scene for another level names only what is its own. */
export const TALKS = Object.fromEntries(Object.entries(written).map(([key, talk]) => [key, { band: 'A2', ...(talk.like ? written[talk.like] : {}), ...talk } as Talk]));
const CHARACTERS: Record<string, Character> = { ...(book.characters as unknown as Record<string, Character>) };
const BANDS: Record<string, { length: string; help: string; words: number; chars: number }> = { ...book.bands };
/** Talks from outside the season (cabinet/paroles.json), with whoever and whatever they need. */
export function ajouterParoles(more: { talks: Record<string, unknown>; characters?: Record<string, unknown>; bands?: Record<string, unknown> }): void {
  Object.assign(TALKS, more.talks);
  Object.assign(CHARACTERS, more.characters);
  Object.assign(BANDS, more.bands);
}
const sceneOf = (key: string) => TALKS[key].like ?? key;
const FACES = ['neutre', 'joie', 'malice', 'fier', 'surprise', 'emu', 'fatigue'];
const TU = /(^|[^a-zà-ÿœ])((tu|te|toi|ton|ta|tes)(?![a-zà-ÿœ])|t['’])/i;
const VOUS = /(^|[^a-zà-ÿœ])(vous|votre|vos)(?![a-zà-ÿœ])/i;

const clean = (v: unknown, max: number) => (typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim().replace(/\s+/g, ' ') : null);
const bare = (s: string) => norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const curly = (s: string) => s.replace(/'/g, '’');

export function prompt(key: string, turn: number, text: string, { chosen, again }: How, soFar: Dit[], memory: string[], lang: Lang): string {
  const talk = TALKS[key];
  const band = BANDS[talk.band];
  const who = CHARACTERS[talk.who];
  const step = talk.turns[turn];
  const decided = talk.choices.map((c) => (book.choices as Record<string, Record<string, string>>)[c]?.[chosen[c] ?? '']).filter(Boolean);
  return [...book.rules.map((r) => r.replace('{length}', band.length).replace('{help}', band.help)), '', JSON.stringify({
    character: `${who.name}: ${who.how}`,
    sounds_like: who.sounds_like.map(([said, answer]) => ({ somebody: said, you: answer })),
    address: who.address, scene: talk.scene, facts: [...talk.facts, ...decided], kept_to_themselves: talk.secret,
    said_to_you_on_earlier_days: memory, conversation_so_far: soFar.map((d) => ({ learner: d.said, you: d.fr || '…' })),
    the_learner_was_asked_to: step.asked, must: again && step.next !== 'judge' ? null : step.must, learner_says: text,
    then: again && step.next === 'follow' ? 'goodbye' : step.next, lead: step.lead, translation: lang === 'de' ? 'German' : 'English',
  })].join('\n');
}

/** The answer as the learner may see it, or null when it breaks a rule of the scene. */
export function read(key: string, turn: number, text: string, r: unknown, again: boolean, lang: Lang, who: 'margaux' | 'marchand' | 'camille' | 'lucien'): Heard | null {
  const talk = TALKS[key];
  const band = BANDS[talk.band];
  const { next } = talk.turns[turn];
  const o = (r ?? {}) as Record<string, unknown>;
  if (typeof o !== 'object' || !('on' in o)) return null;
  const on = o.on !== false || (again && next !== 'judge');
  const mended = clean(o.better, 300);
  const better = mended && bare(mended) !== bare(text) ? { fr: curly(mended), why: /^.{7,}[.!?»“)]$/.test(clean(o.why, 200) ?? '') ? clean(o.why, 200) ?? '' : '', hint: clean(o.hint, 200) ?? '' } : null;
  if (next === 'judge' && (on || again)) return { id: null, better, live: { on, say: null } };
  const fr = clean(o.fr, band.chars);
  const tr = clean(o.tr, 260);
  if (!fr || !tr || fr.split(' ').length > band.words) return null;
  if (new RegExp(curly(talk.never), 'i').test(curly(fr))) return null;
  if ((CHARACTERS[talk.who].address === 'tu' ? VOUS : TU).test(fr)) return null;
  if (on && fr.endsWith('?') && (next === 'react' || again)) return null;
  const both = (said: string): Native => ({ de: '', en: '', [lang]: said });
  const offered = (o.help ?? {}) as Record<string, unknown>;
  const [help, meant] = [clean(offered.fr, 90), clean(offered.tr, 120)];
  const follow = on && next === 'follow' && !again;
  if (follow && (!fr.includes('?') || !help || !meant)) return null;
  const face = typeof o.face === 'string' ? bare(o.face) : '';
  return {
    id: null, better,
    live: {
      on, say: { who, fr: curly(fr), ...both(tr), face: (FACES.includes(face) ? face : 'neutre') as ExpressionId, live: '' },
      help: follow && help && meant ? { fr: curly(help), ...both(meant) } : null,
    },
  };
}

const KEY = 'atelier.jour.paroles.v1';
const heard = {
  read: (): Paroles => { try { return JSON.parse(window.localStorage.getItem(KEY) ?? '{}') as Paroles; } catch { return {}; } },
  write: (p: Paroles) => { try { window.localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* they will not remember it */ } },
};

export function judgeWith(sample: Sample, lang: Lang) {
  let refused = false;
  let answered = false;
  return async (step: StepOf<'free'>, text: string, how: How): Promise<Heard | null> => {
    const [key, turn] = step.talk ?? ['', 0];
    if (refused || !(key in TALKS)) return null;
    const all = heard.read();
    const soFar = (all[key] ?? []).filter((d) => d.turn < turn || (how.again && d.turn === turn));
    const memory = Object.keys(all).filter((k) => k in TALKS && sceneOf(k) !== sceneOf(key) && TALKS[k].who === TALKS[key].who).flatMap((k) => all[k].map((d) => d.said)).slice(-4);
    const stop = new AbortController();
    // the first call may wait for the learner's permission
    const timer = setTimeout(() => stop.abort(), answered ? 9000 : 90000);
    try {
      const r = await sample.json(prompt(key, turn, text, how, soFar, memory, lang), { modelTier: 'default', cache: false, signal: stop.signal });
      answered = true;
      const h = read(key, turn, text, r, how.again, lang, step.other[0].who as 'margaux');
      if (h?.live) heard.write({ ...all, [key]: [...soFar, { turn, said: h.better?.fr ?? text, fr: h.live.say?.fr ?? '' }] });
      return h;
    } catch (e) {
      if ((e as { code?: string })?.code === 'not_granted') refused = true;
      return null;
    } finally {
      clearTimeout(timer);
    }
  };
}
