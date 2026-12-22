/**
 * Le jour · the learner's own words and rules, from the app's server. An answer is kept on the
 * phone until the server has it, so a tunnel on the way to work costs nothing; when a day cannot be
 * opened at all, the notebook on the phone takes over (cahier.ts).
 */
import { frenchHeadword } from '@/lib/french-noun';
import apiService from '@/services/api';

import { cahier } from './cahier';
import { spoken } from './engine';
import type { Carte, Reponse, Ronde } from './pratique';
import type { Bilan, MotDit, Source } from './source';
import type { Day, Lang, T } from './types';

type Attente = { ronde: string; reponse: Reponse };
const KEY = 'atelier.jour.attente.v1';
const waiting = {
  read: (): Attente[] => { try { return JSON.parse(window.localStorage.getItem(KEY) ?? '[]') as Attente[]; } catch { return []; } },
  write: (list: Attente[]) => { try { window.localStorage.setItem(KEY, JSON.stringify(list.slice(-200))); } catch { /* sent while the page is open, or not at all */ } },
};

type Nom = { fr: string; gender?: string | null; number?: string | null };
const named = (w: Nom) => frenchHeadword({ word: w.fr, gender: w.gender, number: w.number }).replace(/'/g, '’');
/** A story word comes with its article from the script; a word of the deck gets the app's. */
const dressed = (c: Carte): Carte => ({ ...c, show: c.kind === 'story' ? c.fr : named(c) });

export function serveur({ api = apiService, phone = cahier() }: { api?: Pick<typeof apiService, 'openJourPractice' | 'answerJourPractice' | 'finishJour' | 'getJourStanding'>; phone?: Source } = {}): Source {
  let queue = waiting.read();
  let running: Promise<void> | null = null;

  const send = async () => {
    while (queue.length) {
      const { ronde } = queue[0];
      const batch = queue.filter((a) => a.ronde === ronde).slice(0, 50);
      try {
        await api.answerJourPractice(ronde, batch.map((a) => a.reponse));
      } catch (error) {
        const status = (error as { response?: { status?: number } }).response?.status;
        // the server does not know this round, or not these answers: asking again changes nothing
        if (status !== 404 && status !== 422) return;
      }
      queue = queue.filter((a) => !batch.includes(a));
      waiting.write(queue);
    }
  };
  const flush = (): Promise<void> => {
    running ??= send().finally(() => { running = null; });
    return running;
  };

  const seen = (b: Bilan & { words: { nailed_list: Array<MotDit & Nom>; shaky_list: Array<MotDit & Nom> } }): Bilan => ({
    ...b,
    words: { ...b.words, nailed_list: b.words.nailed_list.map((w) => ({ ...w, fr: named(w) })), shaky_list: b.words.shaky_list.map((w) => ({ ...w, fr: named(w) })) },
  });

  return {
    open: async (day: Day, lang: Lang) => {
      await flush();
      const lines = new Map<string, T>([...spoken(day.steps), day.hook].map((l) => [l.fr, l]));
      try {
        const ronde = (await api.openJourPractice({
          day: day.n, rules: day.learn.rules,
          words: day.learn.words.map((w) => ({ fr: w.fr, tr: w[lang], line: w.line, line_tr: lines.get(w.line)?.[lang] ?? '', form: w.form ?? null })),
        })) as Ronde;
        return { ...ronde, words: ronde.words.map(dressed), check: ronde.check.map(dressed) };
      } catch {
        return phone.open(day, lang);
      }
    },
    file: (ronde, reponse, verite) => {
      if (!ronde.id) {
        phone.file(ronde, reponse, verite);
        return;
      }
      queue = [...queue, { ronde: ronde.id, reponse }];
      waiting.write(queue);
      void flush();
    },
    finish: async (ronde) => {
      await flush();
      // what is still under way stays in the queue; the day itself counts now
      if (ronde && !ronde.id) await phone.finish(ronde);
      try {
        return seen((await api.finishJour(ronde?.id ?? null)) as Bilan);
      } catch {
        return null;
      }
    },
    standing: async () => {
      try {
        return seen((await api.getJourStanding()) as Bilan);
      } catch {
        return null;
      }
    },
  };
}
