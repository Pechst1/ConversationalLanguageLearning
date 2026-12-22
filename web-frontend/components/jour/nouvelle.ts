/**
 * Le jour · Romy's true story: a counter session of the Revue (`app/services/revue/comptoir_loop.py`)
 * played on the stage. The server owns it: every answer is one act, and what comes next follows from
 * the view it sends back, so a story left in the middle goes on where it was. Nothing here is graded
 * on the phone and nothing about the story is known here before the server says it.
 */
import { figureFor } from '@/components/cast/vivant/registry';
import { parceQue, A1_OPENERS } from '@/components/revue/comptoir/comptoir-model';
import type { RevueClient } from '@/lib/revue-api';
import type { RvComptoirBody, RvComptoirText, RvComptoirView, RvSessionView, RvStance } from '@/lib/revue-types';

import { hole } from './pratique';
import type { Heard } from './regie';
import { expliquer } from './script/glossary';
import { DIT, ROMY, coupable } from './script/presse';
import type { Appris, Lang, Native, Placed, Say, Shot, Step, T, Who } from './types';

export type Affiche = { titre: string; question: Say | null };
export type Nouvelle = {
  /** words of the story that are worth having before it is read */
  mots: Appris[];
  /** `ask` plays a step and resolves with what the learner answered; `part` is how far the story is */
  play: (ask: (step: Step, part: number) => Promise<string>) => Promise<void>;
};
export type Kiosque = {
  /** today's story, while it has not been played */
  affiche: (lang: Lang) => Promise<Affiche | null>;
  ouvrir: (lang: Lang) => Promise<Nouvelle | null>;
};
type Client = Pick<RevueClient, 'week' | 'start' | 'session' | 'comptoir' | 'close'>;

const MOTS = 4;
export const typeset = (s: string) => s.replace(/'/g, '’');
const both = (tr: string | null | undefined): Native => ({ de: tr ?? '', en: tr ?? '' });
export const qui = (id: string): Who => (figureFor(id)?.key ?? 'romy') as Who;

/** Romy is always there; whoever talks stands next to her, Margaux behind her counter. */
const place = (who: Who): Placed => (who === 'margaux' ? { who, x: 480, behind: true } : { who, x: 430 });
const scene = (who?: Who): Shot => ({ set: 'mistral', cast: [{ who: 'romy', x: who && who !== 'romy' ? 270 : 330 }, ...(who && who !== 'romy' ? [place(who)] : [])] });

/** The words Romy's desk explains, with the sentence of the story they stand in. */
function motsDe(v: RvComptoirView, session: RvSessionView): Appris[] {
  const sentences = (x: RvComptoirText) => {
    const cut = (s: string) => s.match(/[^.!?…]+[.!?…]+/g)?.map((p) => p.trim()) ?? [];
    const [fr, tr] = [cut(x.fr), cut(x.tr ?? '')];
    return fr.map((line, i) => ({ line, tr: tr.length === fr.length ? tr[i] : x.tr ?? '' }));
  };
  const said = [v.read.lead, ...v.cast.map((c) => c.take)].flatMap(sentences);
  return session.plan.vocabulary.flatMap(({ fr, gloss }) => {
    const bare = fr.replace(/^(l['’]|les |le |la |une |un )/, '');
    const found = said.find((s) => hole(typeset(s.line), typeset(bare)));
    return found && gloss ? [{ fr: typeset(fr), ...both(gloss), line: typeset(found.line), form: typeset(bare), dit: both(found.tr) }] : [];
  }).slice(0, MOTS);
}

export function nouvelleDe(client: Pick<Client, 'comptoir' | 'close'>, opened: RvSessionView): Nouvelle | null {
  let session = opened;
  const view = () => session.comptoir as RvComptoirView;
  if (!session.comptoir) return null;
  let failed: unknown = null;
  for (const w of session.plan.vocabulary) if (w.gloss) expliquer(w.fr, w.gloss);

  /** A line the server wrote, with where its voice is. */
  const dit = (id: string, x: RvComptoirText, face?: Say['face'], act?: Say['act']): Say => ({
    who: qui(id), fr: typeset(x.fr), ...both(x.tr), face: face ?? 'neutre', ...(act ? { act } : {}), live: `presse|${session.id}|${id}|${x.fr}`,
  });
  const act = async (body: RvComptoirBody): Promise<string | null> => {
    const r = await client.comptoir(session.id, body);
    session = r.session;
    return r.errorFr;
  };
  /** An answer that is read elsewhere: a failure ends the story, not the sentence. */
  const reading = (go: (text: string) => Promise<Heard>) => async (text: string): Promise<Heard> => {
    try { return await go(text); } catch (e) { failed = e; return { id: null, live: { on: true, say: null } }; }
  };
  const again = (error: string): Heard => ({ id: null, live: { on: false, say: { ...ROMY.encore, fr: typeset(error), de: '', en: '', live: '' } } });

  return {
    mots: motsDe(view(), session),
    play: async (tell) => {
      const count = view().steps.length;
      const ask = async (step: Step) => {
        const given = await tell(step, Math.max(0, view().steps.indexOf(view().step)) / count);
        if (failed) throw failed;
        return given;
      };
      const plan = session.plan;
      const first = view();
      await ask({ do: 'lines', shot: scene(), lines: [ROMY.intro[first.question.fr.length % ROMY.intro.length]] });

      if (!first.vote) {
        await ask({
          do: 'papier', titre: typeset(session.dossier.titleFr), date: typeset(first.read.datelineFr), texte: dit('romy_tremblay', first.read.lead),
          source: first.read.sources[0] ? { name: first.read.sources[0].name, url: first.read.sources[0].url } : undefined,
        });
        const value = await ask({
          do: 'choice', key: '', lines: [dit('romy_tremblay', first.question, 'malice')], ask: { de: 'Was sagst du spontan?', en: 'What’s your gut feeling?' },
          options: DIT.vote,
        });
        await act({ act: 'vote', value: value as RvStance });
        await ask({ do: 'lines', lines: [ROMY.autres] });
      }

      for (const c of first.cast) {
        if (c.reaction) continue;
        const value = await ask({
          do: 'choice', key: '', shot: scene(qui(c.id)), lines: [dit(c.id, c.take, { pour: 'joie', contre: 'fatigue', nuance: 'malice' }[c.stance] as Say['face'])],
          ask: { de: 'Siehst du das auch so?', en: 'Do you see it that way too?' }, options: DIT.avis,
        });
        await act({ act: 'react', guestId: c.id, value: value as 'agree' | 'disagree' });
      }

      if (view().step === 'intox') {
        for (let i = 0; !view().intox?.resolved; i += 1) {
          const { quotes, tries } = view().intox!;
          const guest = await ask({
            do: 'choice', key: '', muet: true, shot: scene(), lines: i ? undefined : [ROMY.intox], ask: { de: 'Wer sagt etwas Falsches?', en: 'Who is saying something false?' },
            options: quotes.filter((q) => !tries.includes(q.castId)).map((q) => ({ id: q.castId, who: qui(q.castId), fr: typeset(q.quoteFr), de: '', en: '' })),
          });
          await act({ act: 'intox_who', guestId: guest });
          const { resolved, hintClaim } = view().intox!;
          if (!resolved) await ask({ do: 'lines', lines: [ROMY.vrai, ...(hintClaim ? [dit('romy_tremblay', { fr: hintClaim.fr, tr: null })] : [])] });
        }
        const { by, found, ask: question, options, hintClaim } = view().intox!;
        const liar = by ?? 'romy_tremblay';
        const lines = [found ? ROMY.bien : coupable(qui(liar)), ...(question ? [dit('romy_tremblay', question)] : [])];
        if (options.length) {
          const value = await ask({ do: 'choice', key: '', shot: scene(qui(liar)), lines, ask: { de: 'Was stimmt wirklich?', en: 'What is really true?' }, options: options.map((o) => ({ id: o, fr: typeset(o), de: '', en: '' })) });
          await act({ act: 'intox_fix', value });
        } else {
          await ask({
            do: 'free', shot: scene(qui(liar)), lines, goal: { de: 'Sag, was wirklich stimmt. In einem ganzen Satz.', en: 'Say what is really true. In a full sentence.' },
            help: { fr: typeset(hintClaim?.fr ?? ''), de: '', en: '' }, hears: [], other: [],
            lire: reading(async (text) => { const error = await act({ act: 'intox_fix', text }); return error ? again(error) : { id: null, live: { on: true, say: null } }; }),
          });
        }
        const { fix } = view().intox!;
        if (fix) await ask({ do: 'lines', lines: [...(fix.correct ? [] : [ROMY.relis, dit('romy_tremblay', { fr: fix.claim?.fr ?? fix.rightFr, tr: null })]), dit(liar, fix.caught, 'surprise')] });
      }

      let mind = view().opinion?.stance ?? view().vote ?? 'nuance';
      const opinion = () => view().opinion;
      const settled = (): Heard => {
        const o = opinion()!;
        if (o.proof === 'marked') return { id: null, draft: typeset(o.draftFr), marks: o.marks.map((m) => ({ fr: typeset(m.spanFr), why: m.why ?? '' })), lache: o.tries >= 1, live: { on: false, say: null } };
        const better = o.proof === 'corrected' && o.printedFr ? { fr: typeset(o.printedFr), why: o.notes?.find((x) => x.why)?.why ?? '' } : null;
        return { id: null, better, live: { on: true, say: null } };
      };
      if (!opinion() || opinion()!.proof === 'marked') {
        const kit = view().kit!;
        if (!opinion()) {
          mind = (await ask({ do: 'choice', key: '', shot: scene(), lines: [ROMY.toi], ask: { de: 'Was denkst du jetzt?', en: 'What do you think now?' }, options: DIT.camp })) as RvStance;
        }
        const reasons = kit.reasons[mind];
        if (kit.input === 'tiles' && !opinion()) {
          // the learner's sentence is put together out of the side and a reason: always correct
          const why = await ask({ do: 'choice', key: '', muet: true, ask: { de: 'Warum? Such dir einen Grund aus.', en: 'Why? Pick a reason.' }, options: reasons.map((r, i) => ({ id: String(i), fr: typeset(r.fr), ...both(r.tr) })) });
          const reason = reasons[Number(why)];
          const whole = typeset(`${A1_OPENERS[mind]}, ${parceQue(reason.fr.replace(/[\s.!…]+$/, ''))}.`);
          await ask({ do: 'build', goal: { de: `Sag deine Meinung: ${sideOf(mind).de}. Grund: ${reason.tr ?? ''}.`, en: `Say what you think: ${sideOf(mind).en}. Reason: ${reason.tr ?? ''}.` }, fr: whole });
          await act({ act: 'opinion', value: mind, reasonIndex: Number(why) });
        } else {
          const frame = kit.input === 'frame' ? typeset(kit.frames[mind].fr) : '';
          const o = opinion();
          await ask({
            do: 'free', shot: scene(),
            goal: frame ? { de: 'Warum? Schreib den Satz zu Ende, mit mindestens vier Wörtern.', en: 'Why? Finish the sentence, with at least four words.' } : { de: 'Schreib deine Meinung: ein bis zwei Sätze, mindestens zwölf Wörter.', en: 'Write what you think: one or two sentences, at least twelve words.' },
            debut: frame || undefined,
            help: frame ? assez(reasons) : { fr: typeset(long(kit.frames[mind].fr, reasons.map((r) => r.fr))), de: '', en: '' },
            hears: [], other: [], ...(o ? { draft: typeset(o.draftFr), marks: settled().marks, lache: settled().lache } : {}),
            lire: reading(async (text) => {
              const error = await act(opinion() ? (text ? { act: 'opinion_fix', text } : { act: 'opinion_fix', value: 'romy' }) : { act: 'opinion', value: mind, text });
              return error ? again(error) : settled();
            }),
          });
        }
      }

      const { reply, comebacks, comeback } = opinion()!;
      if (!comeback) {
        const lines = reply ? [dit(reply.by, reply.line, 'malice')] : [];
        const by = reply ? qui(reply.by) : 'romy';
        if (comebacks.length) {
          const chip = await ask({ do: 'choice', key: '', shot: scene(by), lines, ask: { de: 'Was sagst du dazu?', en: 'What do you say to that?' }, options: comebacks.map((c, i) => ({ id: String(i), fr: typeset(c.fr), ...both(c.tr) })) });
          await act({ act: 'comeback', index: Number(chip) });
        } else {
          await ask({
            do: 'free', shot: scene(by), lines, goal: { de: 'Lass das nicht so stehen: antworte!', en: 'Don’t leave it at that: answer!' }, help: { fr: '', de: '', en: '' }, hears: [], other: [],
            lire: reading(async (text) => { const error = await act({ act: 'comeback', text }); return error ? again(error) : { id: null, live: { on: true, say: null } }; }),
          });
        }
        const last = opinion()!.comeback?.lastWord;
        if (last) await ask({ do: 'lines', lines: [dit(reply?.by ?? 'romy_tremblay', last, 'joie')] });
      }

      const { closing } = await client.close(session.id);
      const page = closing.comptoirPage;
      await ask({ do: 'lines', shot: scene(), lines: [ROMY.merci] });
      if (page) {
        await ask({
          do: 'papier', titre: typeset(page.questionFr), date: typeset(page.datelineFr),
          voix: [...page.quotes.map((q) => ({ who: qui(q.castId), fr: typeset(q.quoteFr) })), { who: 'toi' as const, fr: typeset(page.mine.quoteFr) }],
          mots: closing.kept.words.slice(0, 4).map((w) => ({ fr: typeset(w.fr), tr: plan.glossLanguage === 'fr' ? '' : w.gloss })),
        });
      }
    },
  };
}
/** The paper wants four words at A2: a reason that has them, or two reasons together. */
const assez = (reasons: { fr: string; tr: string | null }[]) => {
  const one = reasons.find((r) => r.fr.trim().split(/\s+/).length >= 4);
  if (one || reasons.length < 2) return { fr: typeset(one?.fr ?? reasons[0]?.fr ?? ''), ...both(one?.tr ?? reasons[0]?.tr) };
  const [a, b] = reasons;
  return { fr: typeset(`${a.fr} et ${b.fr}`), de: `${a.tr ?? ''} und ${b.tr ?? ''}`, en: `${a.tr ?? ''} and ${b.tr ?? ''}` };
};
/** A whole opinion out of the desk's beginning and its reasons: long enough for the paper. */
const long = (frame: string, reasons: string[]): string => {
  const [first = '', ...rest] = reasons.map((r) => r.replace(/[\s.!…]+$/, ''));
  const whole = (/^[aeiouyàâäéèêëîïôöûü]/i.test(first) && /que$/.test(frame) ? `${frame.slice(0, -1)}'${first}` : `${frame} ${first}`) + '.';
  return [whole, ...rest.map((r) => `${r.charAt(0).toUpperCase()}${r.slice(1)}.`)].join(' ');
};
const sideOf = (s: RvStance): T => DIT.camp.find((o) => o.id === s) as T;

export function kiosque(client: Client): Kiosque {
  const offer = async () => {
    const week = await client.week(undefined, true);
    return week.enabled ? week.offer : null;
  };
  return {
    affiche: async () => {
      const o = await offer();
      if (!o || (o.filed && !o.resume)) return null;
      const card = o.recommended;
      if (o.resume) return { titre: typeset(o.resume.titleFr), question: null };
      if (!card?.questionFr) return null;
      return { titre: typeset(card.headlineFr ?? card.titleFr), question: { who: 'romy', fr: typeset(card.questionFr), de: '', en: '', live: '' } };
    },
    ouvrir: async () => {
      const o = await offer();
      if (!o) return null;
      let session: RvSessionView | null = null;
      if (o.resume) session = await client.session(o.resume.sessionId);
      else if (!o.filed && o.recommended) session = await client.start({ dossierId: o.recommended.dossierId, assignment: 'comptoir' });
      return session?.mode === 'comptoir' ? nouvelleDe(client, session) : null;
    },
  };
}

