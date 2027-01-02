/**
 * Le jour · the director. Walks through a day's steps, cues the lines, waits for the learner, and
 * lets the scene answer. It holds the state of the stage and tells whoever is watching; how that
 * looks is somebody else's job (Jour.tsx), so a test can play a whole day without a screen.
 */
import type { Playing } from './Scene';
import { RETRY, answerOf, flat, isAsk, justes, meaning, nu, sentence, spoken, words } from './engine';
import type { Ask, StepOf } from './engine';
import { fold, juger } from './jugement';
import { Cran, JOURS } from './pratique';
import type { Nouvelle } from './nouvelle';
import type { Pratique, Question, Retour } from './pratique';
import { halte, points, revient, tranche } from './debut';
import { concerne, lieux, pareille, proche } from './reprise';
import type { Lieu, Mieux } from './reprise';
import { gloss, key } from './script/glossary';
import { ROMY } from './script/presse';
import type { Day, Marque, Native, ObjId, Say, Shot, Step, T, Tip, Who } from './types';

export type Verdict = {
  ok: boolean;
  /** the right answer, when it has to be shown */
  answer?: Partial<T> | null;
  tip?: Tip | null;
  /** a better way to put the learner's own sentence */
  better?: Mieux | null;
  /** the learner has tried to put it right: what they wrote first, and whether they found it alone */
  repris?: { was: string; seul: boolean };
  /** right but for an accent or a slip of the finger; or the reason it was wrong */
  note?: { kind: 'accent' | 'typo' | 'gender'; word?: string } | null;
  /** the reason, which is worth reading either way («Vrai ou Gus ?») */
  why?: Native;
  /** wrong: the learner's own sentence, to be laid beside the right one, and the reason in their language */
  was?: string | null;
  raison?: string | null;
  /** the wrong one stood there to be judged */
  montre?: boolean;
  /** a sentence without a mistake was taken for a wrong one */
  intact?: boolean;
  /** neither: one way to say it, next to the learner's own */
  open?: boolean;
  /** right, and nothing was there to choose from: written, or said aloud */
  fort?: 'main' | 'voix';
  /** the word was right on so many of its three days, today included; on the third it is nailed */
  mot?: { fr: string; jour: number };
};
/** How long a right answer stands before it goes on by itself. */
const DUREE = { note: 1700, sitzt: 1700, mot: 1000, fort: 800, juste: 520 };

export type View = {
  shot: Shot;
  playing: Playing;
  speaker: Who | null;
  line: Say | null;
  /** the line is on air (the button fills up) */
  live: boolean;
  /** heard, not shown */
  veiled: boolean;
  /** a first day (`Day.doux`): the line has its meaning under it, as long as something in it is new */
  doux: boolean;
  traduit: boolean;
  obj: ObjId | null;
  ask: Ask | null;
  /** the exercise on the table, while getting ready */
  ex: Question | null;
  /** how hard it is asked, 0–4 (pratique.ts); a question keeps the level it came with */
  cran: number;
  /** goes up with every question, so a screen knows it is a new one */
  turn: number;
  verdict: Verdict | null;
  /** options already tried */
  tried: string[];
  found: string | null;
  missed: string | null;
  /** which card, or which line of the recipe, of a game with several; and what is in the pot */
  tour: number;
  dedans: string[];
  helped: boolean;
  /** what the learner said or wrote that did not count, while they may try again */
  incompris: string | null;
  thinking: boolean;
  again: boolean;
  progress: number;
  streak: number;
  over: boolean;
};

export type Tally = { /** sentences of their own hand: put together or written */ said: number; /** … of which typed: no tiles, and no sentence that stood there already */ ecrit: number; /** said aloud, and understood */ oral: number; right: number; asked: number; /** the rule's questions, first tries only */ first: { right: number; asked: number }; /** the cards, the first time they were turned */ cartes: { su: number; vu: number }; /** what was understood by ear alone, first tries only */ ouie: { right: number; asked: number }; /** the learner's own sentences, as they were understood */ phrases: string[] };
export type Heard = {
  id: string | null;
  better?: Verdict['better'];
  /** the character's own answer to this very sentence; `say` is null where the written one is meant */
  live?: { on: boolean; say: Say | null; /** they ask something back: one thing the learner could say */ help?: T | null };
  /** not yet: the sentence comes back with the places to look at again */
  draft?: string;
  marks?: Marque[];
  /** after an honest try she may put it right herself */
  lache?: boolean;
};

export type Crew = {
  say: (line: Say) => Promise<unknown>;
  hush: () => void;
  wait: (ms: number) => Promise<void>;
  sound: { right: (streak: number, fort?: boolean) => void; wrong: () => void; found: () => void; end: () => void; nailed?: () => void };
  /** what a typed sentence means, and what is said to it; without it the written patterns and lines do */
  judge?: (step: StepOf<'free'>, text: string, again: boolean, helped: boolean, spoken: boolean) => Promise<Heard | null>;
  /** what they made of their own sentence at the second try */
  mended?: (step: StepOf<'free'>, text: string, alone: boolean) => void;
  /** sentences of the learner's own that somebody comes back to */
  said?: Record<string, string>;
  keep?: (key: string, text: string) => void;
  /** an ending was reached */
  fin?: (id: string) => void;
  chosen: Record<string, string>;
  choose: (key: string, value: string) => void;
  /** today's words and rules; without them the scene simply goes on */
  practice?: () => Promise<Pratique | null>;
  /** can the learner speak here and now? */
  oral?: () => boolean;
  /** Romy's true story, if there is one today */
  nouvelle?: () => Promise<Nouvelle | null>;
  /** a word or a sentence nobody recorded */
  utter?: (fr: string, /** a word of the round, whose voice was asked for */ mot?: boolean) => Promise<unknown>;
  /** the words that are about to be said, in their order */
  prepare?: (mots: string[]) => void;
  cran?: Cran;
};

/** The beginning that was given and the rest: «parce que» loses its last letter before a vowel. */
const suite = (debut: string, text: string): string => (/que$/.test(debut) && /^[aeiouyàâäéèêëîïôöûü]/i.test(text) ? `${debut.slice(0, -1)}’${text}` : `${debut} ${text}`);

/** How many lines a day asks to be said after somebody, in the scenes and among the exercises. */
const REPETE = { scene: 3, prep: 2 };
/** So many times a word was there before a first day trusts the learner with it; a tap on it still explains it. */
const CONNU = 1;

/** How much of the day a step is, for the bar at the top. */
const weight = (step: Step): number => (step.do === 'prep' ? (step.part ? 4 : 8) : step.do === 'nouvelle' ? 12 : step.do === 'film' ? 4 : step.do === 'trajet' || step.do === 'chemin' || step.do === 'marche' ? 3 : 1);

export class Regie {
  view: View;
  tally: Tally = { said: 0, ecrit: 0, oral: 0, right: 0, asked: 0, first: { right: 0, asked: 0 }, cartes: { su: 0, vu: 0 }, ouie: { right: 0, asked: 0 }, phrases: [] };
  private readonly watchers = new Set<() => void>();
  private reply: ((value: string) => void) | null = null;
  private skip: (() => void) | null = null;
  private go: (() => void) | null = null;
  private held: Promise<void> | null = null;
  private release: (() => void) | null = null;
  private closed = false;
  private take = 0;
  /** the last one to speak who is not the learner */
  private other: Who | null = null;
  /** what could be said to the question a live answer has just ended with */
  private open: T | null = null;
  private readonly cran: Cran;
  /** the exercises of the day, where they come in two parts */
  private table: Pratique | null = null;
  /** how often each word was met today */
  private readonly vus = new Map<string, number>();

  constructor(private readonly day: Day, private readonly crew: Crew) {
    this.cran = crew.cran ?? new Cran();
    this.view = {
      shot: day.steps[0]?.shot ?? day.cover.shot, playing: {}, speaker: null, line: null, live: false, veiled: false, obj: null, ask: null, ex: null, cran: this.niveau, turn: 0, doux: Boolean(day.doux), traduit: false,
      verdict: null, tried: [], found: null, missed: null, tour: 0, dedans: [], helped: false, incompris: null, thinking: false, again: false, progress: 0, streak: 0, over: false,
    };
  }

  watch = (fn: () => void) => {
    this.watchers.add(fn);
    return () => {
      this.watchers.delete(fn);
    };
  };

  snapshot = () => this.view;

  private set(change: Partial<View>) {
    if (this.closed) return;
    this.view = { ...this.view, ...change };
    this.watchers.forEach((fn) => fn());
  }

  // ---- what the learner does --------------------------------------------------------------

  /** An answer, a spot, a choice: always a string. `aloud`: it was spoken, not tapped or typed; `posee`: laid from words that were there. */
  answer = (value: string, aloud = false, posee = false) => {
    const reply = this.reply;
    this.reply = null;
    if (reply) { this.aloud = aloud; this.posee = posee; }
    reply?.(value);
  };

  /** On from a line, or on from a verdict. */
  next = () => {
    if (this.go) {
      const go = this.go;
      this.go = null;
      go();
    } else this.skip?.();
  };

  /** Reading a word's meaning: nothing moves on until `resume`. */
  hold = () => {
    if (!this.held) this.held = new Promise((done) => { this.release = done; });
  };

  resume = () => {
    this.release?.();
    this.held = null;
    this.release = null;
  };

  again = () => {
    if (this.view.line) void this.crew.say(this.view.line);
  };

  help = () => this.set({ helped: true });

  close = () => {
    this.closed = true;
    this.crew.hush();
    this.watchers.clear();
  };

  // ---- the day ----------------------------------------------------------------------------

  /** Plays from step `from`; `at` is called with the place to come back to. */
  async play(from = 0, at?: (step: number, fait: string) => void): Promise<void> {
    const retry: Step[] = [];
    let steps = flat(this.day.steps, this.crew.chosen);
    // coming back in the middle: the room as it was
    for (const s of steps.slice(0, from)) {
      if (s.shot) this.set({ shot: s.shot, playing: {}, speaker: null });
      if (s.obj !== undefined) this.set({ obj: s.obj });
      // the second day of an episode: what was said on the first is known
      if (halte(s)) spoken(steps.slice(0, from)).forEach((l) => this.neuf(l));
    }
    for (let i = from; i < steps.length && !this.closed; i += 1) {
      at?.(i, steps[i].do);
      const [debut, fin] = tranche(steps, i);
      const done = steps.slice(debut, i).reduce((n, s) => n + weight(s), 0);
      const whole = steps.slice(debut, fin).reduce((n, s) => n + weight(s), 1);
      this.within = (part) => this.set({ progress: (done + part * weight(steps[i])) / whole });
      this.within(0);
      if (halte(steps[i])) await this.rattraper(retry.splice(0));
      const fine = await this.step(steps[i]);
      // «till tomorrow»: it goes on after this place
      if (halte(steps[i]) && this.given === 'demain') { at?.(i + 1, steps[i + 1].do); return; }
      if (!fine && RETRY.has(steps[i].do)) retry.push(steps[i]);
      steps = flat(this.day.steps, this.crew.chosen);
    }
    await this.rattraper(retry);
    if (this.closed) return;
    this.set({ progress: 1, ask: null, obj: null, shot: this.day.end ?? this.day.cover.shot });
    const star = this.view.shot.cast.some((p) => p.who === this.day.hook.who);
    if (!star) this.set({ shot: { ...this.view.shot, cast: [{ who: this.day.hook.who, x: 360 }] } });
    this.crew.sound.end();
    this.set({ over: true });
    await this.line(this.day.hook, true);
  }

  /** What went wrong comes back once, at the end of the day. */
  private async rattraper(retry: Step[]): Promise<void> {
    if (!retry.length || this.closed) return;
    this.set({ again: true, obj: null });
    for (const s of retry.slice(0, 4)) {
      if (this.closed) return;
      await this.step({ ...s, lines: undefined, after: undefined, shot: undefined, obj: undefined } as Step);
    }
    this.set({ again: false });
  }

  /** How hard it is asked; nobody types their very first words. */
  private get niveau(): number {
    return this.day.doux ? Math.min(1, this.cran.value) : this.cran.value;
  }

  /** Whether a line still needs its meaning on a first day; the words in it have then been met once more. Names have none. */
  private neuf(l: Say): boolean {
    if (!this.day.doux) return false;
    const mots = words(l.fr).filter((w) => gloss(w, 'de')).map(key);
    const fresh = mots.some((w) => (this.vus.get(w) ?? 0) < CONNU);
    this.rencontre(mots);
    return fresh || Boolean(this.day.aide && l.who !== 'toi');
  }

  private rencontre(mots: string[], fois = 1) {
    new Set(mots).forEach((w) => this.vus.set(w, (this.vus.get(w) ?? 0) + fois));
  }

  private within: (part: number) => void = () => undefined;

  private async step(written: Step): Promise<boolean> {
    let step = written;
    if (step.do === 'echo' && !this.crew.said?.[step.key]) return true;
    if (step.do === 'free' && step.follow && this.open) {
      // they have just asked something themselves: that is the question now
      step = { ...step, help: this.open, extra: undefined, lines: undefined };
      if (step.shot) this.set({ shot: step.shot });
    } else if (step.shot) this.set({ shot: step.shot, playing: {}, speaker: null, line: null });
    const asked = step !== written;
    if (step.do === 'free' && step.deja?.kw.test(nu(this.compris))) {
      const { goal, help, extra } = step.deja;
      // what would be offered means what was just said: another one is offered
      const pareil = meaning(step, this.compris) === meaning(step, step.help.fr);
      step = { ...step, goal, lines: undefined, ...(pareil ? { help, extra } : {}) };
    }
    this.open = null;
    this.compris = '';
    const hold = () => {
      if (step.obj === undefined) return;
      this.set({ obj: step.obj, found: null, missed: null });
      if (step.obj && this.view.shot.cast.length === 0) this.crew.sound.found();
    };
    // a thing is held up when it is asked about; with nobody on the stage it is what one looks at
    if (!step.obj || this.view.shot.cast.length === 0) hold();
    for (const l of step.lines ?? []) await this.line(l);
    hold();
    if (this.closed) return true;
    if (step.do === 'echo') await this.line({ who: 'toi', fr: this.crew.said?.[step.key] ?? '', de: '', en: '' });
    const fine = isAsk(step) ? await this.ask(step, asked) : true;
    for (const l of step.after ?? []) await this.line(l);
    return fine;
  }

  /** One line: the speaker acts, the voice plays, and then it goes on by itself. `heard`: the learner has just said it themselves. */
  private async line(l: Say, stay = false, heard = false): Promise<void> {
    if (this.closed) return;
    this.take += 1;
    const mine = { face: l.face ?? 'neutre', act: l.act ?? null, take: this.take };
    this.set({
      line: l, speaker: l.who, live: true, veiled: false, traduit: this.neuf(l), ask: null, verdict: null, missed: null, found: null,
      playing: l.who === 'toi' ? this.view.playing : { ...this.view.playing, [l.who]: mine },
    });
    if (l.who !== 'toi') this.other = l.who;
    const skipped = new Promise<true>((done) => { this.skip = () => done(true); });
    const cut = await Promise.race([(heard ? this.crew.wait(200) : this.crew.say(l)).then(() => false), skipped]);
    if (cut) this.crew.hush();
    else if (!stay) {
      // a breath to finish reading; longer lines get a little more
      await Promise.race([this.crew.wait(420 + l.fr.length * 9), skipped]);
    }
    while (this.held && !this.closed) await this.held;
    this.skip = null;
    if (!stay) this.set({ live: false });
  }

  /** the learner's own sentence of the step before, where it was understood */
  private compris = '';
  /** what was answered last: how a story told from elsewhere learns it */
  private given = '';
  get reponse(): string { return this.given; }
  /** … and whether it was spoken */
  private aloud = false;
  /** … or laid from tiles */
  private posee = false;
  private repeated = { scene: 0, prep: 0 };

  /** A sentence of the learner's own, by mouth or by hand. */
  private count() {
    if (this.aloud) { this.tally.oral += 1; return; }
    this.tally.said += 1;
    if (!this.posee) this.tally.ecrit += 1;
  }

  /** «Now you»: the sentence is heard and said after. False where nobody can speak; then the scene says it. */
  private async repeat(line: T, where: keyof typeof REPETE): Promise<boolean> {
    if (this.closed || this.view.again || this.repeated[where] >= REPETE[where] || !this.crew.oral?.()) return false;
    this.repeated[where] += 1;
    this.set({ ask: { do: 'dis', line }, turn: this.view.turn + 1, verdict: null, line: null });
    if (await this.wanted() === 'oui') this.tally.oral += 1;
    return true;
  }

  private wanted(): Promise<string> {
    return new Promise((done) => { this.reply = (value) => { this.given = value; done(value); }; });
  }

  private tapped(): Promise<void> {
    return new Promise((done) => { this.go = done; });
  }

  private react(ok: boolean) {
    const { speaker, shot, playing } = this.view;
    const who = shot.cast.find((p) => p.who === speaker)?.who ?? shot.cast.find((p) => p.who !== 'toi')?.who;
    if (!who || who === 'toi') return;
    this.take += 1;
    this.set({ playing: { ...playing, [who]: { face: ok ? 'joie' : 'neutre', act: ok ? 'bravo' : 'oups', take: this.take } } });
  }

  private async verdict(v: Verdict, { act = true } = {}): Promise<void> {
    if (v.open) {
      this.set({ verdict: v });
      this.crew.sound.right(0);
      return;
    }
    const streak = v.ok ? this.view.streak + 1 : 0;
    this.tally.asked += 1;
    if (v.ok) {
      this.tally.right += 1;
      if (v.mot?.jour === JOURS && this.crew.sound.nailed) this.crew.sound.nailed();
      else this.crew.sound.right(streak - 1, Boolean(v.fort));
    } else this.crew.sound.wrong();
    this.set({ verdict: v, streak });
    // the one who asked answers with their whole body: always when it went wrong, now and then when it went right
    if (act && (!v.ok || streak % 3 === 0)) this.react(v.ok);
    if (v.ok && !v.better && !v.why) await this.crew.wait(v.note ? DUREE.note : v.mot ? (v.mot.jour === JOURS ? DUREE.sitzt : DUREE.mot) : v.fort ? DUREE.fort : DUREE.juste);
  }

  /** Getting ready: one exercise after another until everything has been right once. */
  private async prep(step: StepOf<'prep'>): Promise<boolean> {
    this.set({ ask: step, ex: null, thinking: true, line: null, speaker: step.coach });
    const table = this.table ?? (await this.crew.practice?.().catch(() => null)) ?? null;
    this.table = step.part ? table : null;
    this.set({ thinking: false });
    if (!table) return true;
    if (this.day.doux) table.doucement();
    this.crew.prepare?.(table.dits);
    // where nothing is kept for later, the rest belongs to today's rule
    const part = step.part === 'regle' && !flat(this.day.steps, this.crew.chosen).some((s) => s.do === 'prep' && s.part === 'reste') ? undefined : step.part;
    for (let ex = table.next(part); ex && !this.closed; ex = table.next(part)) {
      if (ex.kind === 'carte' && !ex.again) this.rencontre(words(ex.carte.fr).map(key), CONNU);
      // the deck stays on the table while its cards change
      const same = ex.kind === 'carte' && this.view.ex?.kind === 'carte';
      this.set({ ask: step, ex, cran: this.niveau, turn: this.view.turn + (same ? 0 : 1), verdict: null, missed: null, again: ex.kind !== 'carte' && ex.again });
      this.within(table.progress);
      const given = await this.wanted();
      if (this.closed) return true;
      const truth = table.answer(given);
      this.tally.first = { ...table.first };
      this.tally.cartes = { ...table.cartes };
      // a card that is swiped away takes its word along: on the next one it would give the answer away
      if (ex.kind === 'carte') this.crew.hush();
      // a rule read, a card turned: nothing to be right about
      if (!truth) continue;
      if (ex.kind === 'retour') {
        await this.retrouve(ex.retour, truth.ok);
        continue;
      }
      const { ok, open, fr, tr } = truth;
      const note = truth.note ? { kind: truth.note, word: truth.word } : null;
      const heard = this.crew.utter?.(fr, ex.kind === 'mot' && fr === ex.carte.fr) ?? Promise.resolve();
      // it comes back as a card, which says the word alone
      if (ex.kind === 'mot' && !ok) this.crew.prepare?.([ex.carte.fr]);
      const own = ex.kind === 'mot' || (ex.kind === 'regle' && (ex.format === 'write' || ex.format === 'type' || ex.format === 'fix'));
      await this.verdict({ ok, open, note, answer: { fr, de: tr, en: tr }, was: truth.was, raison: truth.why, montre: truth.montre, intact: truth.intact, ...(ok && own ? { fort: this.aloud ? 'voix' as const : 'main' as const } : {}), ...(ok && truth.jour ? { mot: { fr, jour: truth.jour } } : {}) });
      if (ok) await Promise.race([heard, this.crew.wait(1500)]);
      else await this.tapped();
      if (ex.kind === 'mot') this.crew.hush();
      if (ex.kind !== 'regle' || !ok) continue;
      if (ex.format === 'tiles' || ex.format === 'fix' || ex.format === 'write') this.tally.said += 1;
      if (ex.format === 'write' && !this.aloud) this.tally.ecrit += 1;
      // a whole sentence that has just come out right: now by mouth
      if (ex.format !== 'judge' && !open) await this.repeat({ fr, de: tr, en: tr }, 'prep');
    }
    this.set({ ex: null, again: false });
    return true;
  }

  /** A sentence of one's own has come back and was mended, or not: both versions, and the right one said aloud. It counts for nothing. */
  private async retrouve({ was, fr, why }: Retour, seul: boolean): Promise<void> {
    this.crew.sound.right(0);
    this.set({ verdict: { ok: true, open: !seul, better: { fr, why: why ?? '' }, repris: { was, seul } } });
    await this.tapped();
    if (!this.closed) await this.repeat({ fr, de: '', en: '' }, 'prep');
  }

  /** Romy's story: it is told step by step, and every answer decides what comes next. */
  private async nouvelle(): Promise<boolean> {
    this.set({ ask: null, line: null, speaker: 'romy', thinking: true });
    const story = (await this.crew.nouvelle?.().catch(() => null)) ?? null;
    this.set({ thinking: false });
    if (this.closed) return true;
    if (!story) {
      // a day has more to it; her story alone does not
      if (this.day.steps.length === 1) await this.line(ROMY.panne);
      return true;
    }
    try {
      await story.play(async (step, part) => {
        this.within(part);
        await this.step(step);
        // nobody is there any more to hear the rest
        return this.closed ? new Promise<string>(() => undefined) : this.given;
      });
    } catch {
      await this.line(ROMY.panne);
    }
    return true;
  }

  private async ask(step: Ask, asked = false): Promise<boolean> {
    if (step.do === 'nouvelle') return this.nouvelle();
    if (step.do === 'film') return this.film(step);
    if (step.do === 'trajet' || step.do === 'chemin' || step.do === 'marche') return this.mouvement(step);
    this.set({
      ask: step, ex: null, cran: this.niveau, turn: this.view.turn + 1, verdict: null, tried: [], found: null, missed: null, tour: 0, dedans: [], helped: step.do === 'free' && this.view.doux, incompris: null, veiled: step.do === 'hear' || step.do === 'write',
      ...(step.do === 'hear' || step.do === 'write' ? { line: step.line, speaker: step.line.who, traduit: this.view.doux } : {}),
      // what is looked for stands above the picture in one's own language already
      ...(step.do === 'find' ? { line: step.ask, speaker: step.ask.who, traduit: false } : {}),
    });
    switch (step.do) {
      case 'say': return this.pickLine(step);
      case 'find': return this.find(step);
      case 'who': return this.point(step);
      case 'free': return this.free(step, asked);
      case 'prep': return this.prep(step);
      case 'vrai': return this.vrai(step);
      case 'recette': return this.recette(step);
      case 'pairs':
      case 'page':
        await this.wanted();
        this.tally.right += 1;
        this.tally.asked += 1;
        return true;
      case 'dis':
        await this.wanted();
        return true;
      case 'papier':
      case 'clue':
        this.crew.sound.found();
        await this.wanted();
        return true;
      case 'premier': {
        const said = await this.wanted();
        const n = points(said);
        // the first try counts; that somebody says they have said it does not
        if (n && !this.view.again) { this.tally.right += n.right; this.tally.asked += n.asked; }
        return !revient(step.jeu, said);
      }
      case 'fin':
        this.crew.fin?.(step.id);
        this.crew.sound.end();
        await this.wanted();
        return true;
      case 'hold':
        await this.wanted();
        this.crew.sound.found();
        await this.crew.wait(1100);
        return true;
      case 'bet': {
        this.pari = [step.key, await this.wanted()];
        this.crew.choose(...this.pari);
        this.crew.sound.right(0);
        await this.crew.wait(500);
        return true;
      }
      case 'choice': {
        const id = await this.wanted();
        if (step.key) this.crew.choose(step.key, id);
        const mine = step.options.find((o) => o.id === id);
        if (mine && !step.muet) await this.line({ fr: mine.fr, de: mine.de, en: mine.en, who: 'toi' });
        for (const l of mine?.re ?? []) await this.line(l);
        return true;
      }
      default: return this.graded(step);
    }
  }

  /** what was bet today; an episode that is only seen again keeps nothing of it */
  private pari: [key: string, id: string] | null = null;

  /**
   * The silent film: it asks, listens and answers by itself (film/Tournage.tsx). Here every sentence that became
   * a film arrives, `e:` typed or `t:` laid, and anything else when it is over.
   */
  private async film(step: StepOf<'film'>): Promise<boolean> {
    this.crew.hush();
    const pari = this.pari?.[0] === step.key ? this.pari[1] : this.crew.chosen[step.key];
    this.set({ ask: { ...step, pari }, ex: null, turn: this.view.turn + 1, verdict: null, line: null, speaker: null, incompris: null });
    for (let n = 1; ; n += 1) {
      const [, how, fr] = /^([et]):(.+)$/.exec(await this.wanted()) ?? [];
      if (this.closed || !fr) break;
      this.tally.said += 1;
      if (how === 'e') { this.tally.ecrit += 1; this.tally.phrases.push(fr); }
      this.within(Math.min(n, 4) / 5);
    }
    this.tally.asked += 1;
    this.tally.right += 1;
    return true;
  }

  /**
   * A scene that moves (mouvement/): it tells and asks by itself. `oui:` and `non:` are first tries, which count like
   * everywhere else, with the sentence if it was one (`oui:e:` typed; `non:muet`: it counts, and nobody makes a sound); `part:` is how far it is; anything else, and it is over.
   */
  private mouvement(step: StepOf<'trajet'> | StepOf<'chemin'> | StepOf<'marche'>): Promise<boolean> {
    this.crew.hush();
    this.set({ ask: step, ex: null, turn: this.view.turn + 1, verdict: null, line: null, speaker: null, incompris: null });
    return new Promise((done) => {
      const hear = (value: string) => {
        const [, what, rest] = /^(oui|non|part):(.*)$/.exec(value) ?? [];
        if (!what || this.closed) { done(true); return; }
        this.reply = hear;
        if (what === 'part') { this.within(Math.min(1, Number(rest) || 0)); return; }
        const ok = what === 'oui';
        this.tally.asked += 1;
        if (ok) this.tally.right += 1;
        if (ok && rest) this.tally.said += 1;
        if (ok && rest.startsWith('e:')) this.tally.ecrit += 1;
        const streak = ok ? this.view.streak + 1 : 0;
        if (ok) this.crew.sound.right(streak - 1); else if (rest !== 'muet') this.crew.sound.wrong();
        this.set({ streak });
      };
      this.reply = hear;
    });
  }

  /** One right answer: words in order, a missing word, a meaning. */
  private async graded(step: StepOf<'build'> | StepOf<'write'> | StepOf<'gap'> | StepOf<'hear'> | StepOf<'pick'>): Promise<boolean> {
    if (step.do === 'hear' || step.do === 'write') {
      this.take += 1;
      this.set({ playing: { ...this.view.playing, [step.line.who]: { face: step.line.face ?? 'neutre', act: step.line.act ?? null, take: this.take } } });
      void this.crew.say(step.line);
    }
    const said = await this.wanted();
    if (this.closed) return true;
    const j = this.read(step, said);
    // typed by oneself, and it is not that: once more with the words on the table
    if (!j.ok && !this.view.helped && typed(step, this.view.cran) && step.do !== 'write') {
      this.crew.sound.wrong();
      this.set({ helped: true, streak: 0, incompris: said });
      return this.graded(step);
    }
    const { ok } = j;
    if (!this.view.again && !(ok && this.view.helped)) this.cran.note(ok);
    if (!this.view.again && (step.do === 'hear' || step.do === 'write')) {
      this.tally.ouie.asked += 1;
      if (ok) this.tally.ouie.right += 1;
    }
    // the learner's own sentence beside the right one; a word that was only heard or picked has none
    const juste = answerOf(step)?.fr ?? '';
    const fait = ok || !said.trim() || step.do === 'hear' || step.do === 'pick' ? null : step.do === 'gap' ? answerOf({ ...step, w: said })?.fr ?? null : said;
    const tip = 'tip' in step && step.tip && !ok && (!fait || step.do === 'gap' || concerne(step.tip, juste, fait)) ? step.tip : null;
    this.set({ veiled: false });
    const own = ok && !this.view.helped && typed(step, this.view.cran);
    await this.verdict({ ok, answer: ok ? null : answerOf(step), tip, was: fait && proche(juste, fait) ? fait : null, note: ok && j.note ? { kind: j.note, word: j.word } : null, ...(own ? { fort: this.aloud ? 'voix' as const : 'main' as const } : {}) });
    if (!ok) await this.tapped();
    if (ok && step.do === 'build') {
      this.tally.said += 1;
      if (own) this.tally.ecrit += 1;
      if (await this.repeat(answerOf(step) as T, 'scene')) return ok;
    }
    // your sentence, out loud
    if (step.do === 'build' || (step.do === 'gap' && (step.who ?? 'toi') === 'toi')) await this.line({ ...(answerOf(step) as T), who: 'toi' });
    return ok;
  }

  private read(step: StepOf<'build'> | StepOf<'write'> | StepOf<'gap'> | StepOf<'hear'> | StepOf<'pick'>, said: string): ReturnType<typeof juger> {
    if (step.do === 'hear' || step.do === 'pick') return { ok: said === 'ok' };
    if (step.do === 'gap') {
      // another word that is right here too, letter for letter: «pensé» and «panse» are not «pense»
      if (step.alt?.some((w) => fold(w) === fold(said))) return { ok: true };
      return step.not.includes(said) ? { ok: false } : juger(said, [step.w]);
    }
    // what was heard has one wording; what one says oneself has several
    const right = step.do === 'write' ? [step.line.fr] : justes(step);
    return sentence({ fr: right[0], alt: right }, said) ? { ok: true } : typed(step, this.view.cran) && !this.view.helped ? juger(said, right) : { ok: false };
  }

  private async pickLine(step: StepOf<'say'>): Promise<boolean> {
    let first = true;
    for (;;) {
      const fr = await this.wanted();
      if (this.closed) return true;
      const o = step.options.find((x) => x.fr === fr);
      if (!o) continue;
      const { tried, turn } = this.view;
      if (o.ok) this.crew.sound.right(first ? this.view.streak : 0);
      if (this.aloud) this.tally.oral += 1;
      await this.line({ ...o, who: 'toi' });
      if (o.ok) {
        this.tally.asked += 1;
        if (first) {
          this.tally.right += 1;
          this.set({ streak: this.view.streak + 1 });
        }
        for (const l of o.re ?? []) await this.line(l);
        return true;
      }
      first = false;
      this.set({ streak: 0 });
      for (const l of o.re ?? []) await this.line(l);
      this.set({ ask: step, turn, tried: [...tried, fr] });
    }
  }

  private async find(step: StepOf<'find'>): Promise<boolean> {
    void this.crew.say(step.ask);
    let misses = 0;
    for (;;) {
      const id = await this.wanted();
      if (this.closed) return true;
      if (id === step.ok) {
        this.set({ found: id, missed: null });
        await this.verdict({ ok: true }, { act: false });
        return misses < 2;
      }
      misses += 1;
      this.crew.sound.wrong();
      this.set({ missed: id, streak: 0 });
      const back = this.view;
      const re = step.miss[id] ?? step.miss.other;
      if (re) await this.line(re);
      this.set({ ask: step, turn: back.turn, line: re ?? step.ask, missed: null, helped: misses > 1 });
    }
  }

  private async point(step: StepOf<'who'>): Promise<boolean> {
    let fine = true;
    for (;;) {
      const who = await this.wanted();
      if (this.closed) return true;
      if (who === step.ok) {
        this.set({ found: who });
        await this.verdict({ ok: true }, { act: false });
        return fine;
      }
      fine = false;
      const { tried, turn } = this.view;
      this.crew.sound.wrong();
      this.set({ streak: 0 });
      if (step.miss) await this.line(step.miss);
      this.set({ ask: step, turn, tried: [...tried, who] });
    }
  }

  /** «Vrai ou Gus ?»: somebody claims something, the learner believes it or not, and either way learns why. */
  private async vrai(step: StepOf<'vrai'>): Promise<boolean> {
    let fine = true;
    for (let tour = 0; tour < step.items.length; tour += 1) {
      const item = step.items[tour];
      this.set({ ask: step, tour, verdict: null, line: null });
      const { who } = item;
      this.take += 1;
      this.set({ speaker: who, playing: { ...this.view.playing, [who]: { face: item.face ?? 'malice', act: item.act ?? null, take: this.take } } });
      void this.crew.say(item);
      const said = await this.wanted();
      if (this.closed) return true;
      this.crew.hush();
      const ok = (said === 'oui') === item.vrai;
      fine &&= ok;
      await this.verdict({ ok, why: item.why }, { act: false });
      await this.tapped();
    }
    return fine;
  }

  /** «La recette»: a step is heard; what it asks for goes into the pot. After a miss it can be read too. */
  private async recette(step: StepOf<'recette'>): Promise<boolean> {
    let whole = true;
    for (let tour = 0; tour < step.tours.length; tour += 1) {
      const { line, ok } = step.tours[tour];
      this.take += 1;
      this.set({ ask: step, tour, line, speaker: line.who, veiled: true, missed: null, verdict: null, playing: { ...this.view.playing, [line.who]: { face: line.face ?? 'neutre', act: line.act ?? null, take: this.take } } });
      void this.crew.say(line);
      const wanted = new Set(ok);
      let fine = true;
      while (wanted.size) {
        const id = await this.wanted();
        if (this.closed) return true;
        if (wanted.delete(id)) {
          this.crew.sound.right(fine ? this.view.dedans.length % 4 : 0);
          this.set({ dedans: [...this.view.dedans, id], missed: null });
          continue;
        }
        fine = false;
        this.crew.sound.wrong();
        this.set({ missed: id, veiled: false, streak: 0 });
        void this.crew.say(line);
      }
      this.tally.asked += 1;
      if (fine) { this.tally.right += 1; this.set({ streak: this.view.streak + 1 }); }
      whole &&= fine;
      this.set({ veiled: false });
      await this.crew.wait(900);
    }
    this.crew.sound.found();
    return whole;
  }

  /**
   * The learner's own words. It is never a dead end: the second time the scene goes on. `asked`: the
   * question came from a live answer, so the sentence on offer has no written answer.
   */
  private async free(step: StepOf<'free'>, asked: boolean): Promise<boolean> {
    if (step.lire) return this.redaction(step, step.lire);
    // the words on the table: a sentence made of nothing else was helped
    const bank = new Set([step.help.fr, ...(step.extra ?? [])].flatMap((w) => words(w.toLowerCase())));
    for (let i = 0; ; i += 1) {
      const text = await this.wanted();
      if (this.closed) return true;
      const own = sentence({ fr: step.help.fr }, text);
      const written = (): Heard => ({ id: meaning(step, text) });
      const reading: Promise<Heard> = own && !asked ? Promise.resolve(written()) : (this.crew.judge?.(step, text, i > 0, this.view.helped || words(text.toLowerCase().replace(/'/g, '’')).every((w) => bank.has(w)), this.aloud) ?? Promise.resolve(null)).catch(() => null).then((h) => h ?? written());
      // while it is being read the sentence is said, so nobody waits for nothing
      let there = false;
      void reading.then(() => { there = true; });
      const { aloud } = this;
      await this.line(own ? { ...step.help, who: 'toi' } : { who: 'toi', fr: text, de: '', en: '' }, false, aloud);
      if (!there) this.ponder();
      const heard = await reading;
      this.set({ thinking: false });
      if (this.closed) return true;
      const { live } = heard;
      const hit = step.hears.find((h) => h.id === heard.id) ?? (live?.on ? step.hears.find((h) => h.ok) : undefined);
      const fine = live ? live.on : Boolean(hit?.ok);
      // a slip in a sentence that was understood is the learner's to mend, once the other one has answered it;
      // on a first day nothing is typed, so there the better sentence is shown at once
      const marks = heard.better && fine && !this.view.doux ? lieux(text, heard.better) : null;
      if (heard.better && !marks) {
        this.set({ ask: step, verdict: { ok: Boolean(hit) || fine, better: heard.better } });
        this.crew.sound.right(0);
        await this.tapped();
      }
      this.tally.asked += 1;
      if (fine || aloud) this.count();
      if (fine) {
        this.tally.right += 1;
        if (!own) this.tally.phrases.push(text);
        if (step.keep) this.crew.keep?.(step.keep, heard.better?.fr ?? text);
      }
      for (const l of live?.say ? [live.say] : live && !fine ? step.other : hit?.lines ?? step.other) await this.line(l);
      if (heard.better && marks) await this.reprise(step, text, heard.better, marks);
      if (fine || i > 0) {
        this.open = (fine && live?.help) || null;
        this.compris = fine ? text : '';
        return true;
      }
      this.set({ ask: step, turn: this.view.turn, helped: true, incompris: text });
    }
  }

  /**
   * The learner's sentence once more, with the places underlined and no answer. One try; then both versions
   * stand side by side, and the right one is said aloud where that is possible. It counts for nothing else.
   */
  private async reprise(step: StepOf<'free'>, was: string, better: Mieux, marks: Lieu[]): Promise<void> {
    if (this.closed) return;
    // what was said to the learner may be a question, and that is still open afterwards
    const { line, speaker } = this.view;
    const again: StepOf<'free'> = { ...step, lines: undefined, debut: undefined, draft: was, marks };
    this.set({ ask: again, turn: this.view.turn + 1, verdict: null, helped: false });
    const text = await this.wanted();
    if (this.closed) return;
    const seul = pareille(text, better.fr);
    this.crew.mended?.(step, text, seul);
    this.crew.sound.right(0);
    this.set({ verdict: { ok: true, open: !seul, better, repris: { was, seul } } });
    await this.tapped();
    if (this.closed) return;
    await this.repeat({ fr: better.fr, de: '', en: '' }, 'scene');
    if (!this.closed) this.set({ line, speaker, ask: null, verdict: null });
  }

  /** A sentence for the paper: Romy shows where to look again, and it is printed when she is content. */
  private async redaction(step: StepOf<'free'>, lire: (text: string) => Promise<Heard>): Promise<boolean> {
    let laid = false;
    for (let now = step; ; ) {
      const text = await this.wanted();
      if (this.closed) return true;
      // laid from tiles and then mended, or shown by Romy («»): not written by the learner
      laid = laid || this.posee || !text;
      const reading = lire(text);
      const whole = now.marks || !step.debut ? text : suite(step.debut, text);
      if (text) await this.line({ who: 'toi', fr: whole, de: '', en: '' }, false, this.aloud);
      this.other = 'romy';
      this.ponder();
      const { live, better, draft, marks, lache } = await reading;
      this.set({ thinking: false });
      if (this.closed) return true;
      if (better) {
        this.set({ ask: now, verdict: { ok: true, better } });
        this.crew.sound.right(0);
        await this.tapped();
      }
      if (live?.on) {
        this.posee = laid;
        this.count();
        this.tally.asked += 1;
        this.tally.right += 1;
        if (!better) this.crew.sound.right(0);
        return true;
      }
      if (live?.say) await this.line(live.say);
      if (marks?.length) await this.line(ROMY.marques);
      // what was written stays on the table
      now = { ...now, lines: undefined, draft: draft ?? text, marks: marks ?? now.marks, lache: lache ?? now.lache };
      this.set({ ask: now, turn: this.view.turn + 1, helped: false });
    }
  }

  /** The other one thinks about what was said. */
  private ponder() {
    const who = this.view.shot.cast.find((p) => p.who === this.other)?.who;
    this.take += 1;
    this.set({ thinking: true, ...(who ? { playing: { ...this.view.playing, [who]: { face: 'neutre', act: 'reflechit', take: this.take } } } : {}) });
  }
}

/** From which level a question is answered with the keyboard instead of with words to tap. */
export const typed = (step: Pick<Step, 'do'>, cran: number): boolean => (step.do === 'gap' || step.do === 'write' ? cran >= 2 : step.do === 'build' ? cran >= 3 : false);
