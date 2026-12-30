/**
 * Le jour · the learner's own words and rules, from the app's server. An answer is kept on the
 * phone until the server has it, so a tunnel on the way to work costs nothing; when a day cannot be
 * opened at all, the notebook on the phone takes over (cahier.ts).
 */
import { frenchHeadword } from '@/lib/french-noun';
import apiService from '@/services/api';
import type { ExpressionId } from '@/components/cast/vivant/kit';

import { cahier } from './cahier';
import { spoken } from './engine';
import type { Carte, Reponse, Ronde } from './pratique';
import type { Bilan, Epreuve, Groupe, MotDit, Note, Recueil, Source } from './source';
import { fetched } from './voice';
import type { Maison } from './portes';
import { completer } from './salle/matiere';
import type { Matiere } from './salle/matiere';
import type { Day, Lang, Native, T } from './types';
import type { Ragot, Voisins } from './voisinage';

type Replique = { on: boolean; fr: string | null; tr: string | null; face: ExpressionId | null; better: string | null; why: string | null; hint?: string | null; clip: string | null; help: { fr: string; tr: string } | null };
type Attente = { ronde: string; reponse: Reponse };
const KEY = 'atelier.jour.attente.v1';
const waiting = {
  read: (): Attente[] => { try { return JSON.parse(window.localStorage.getItem(KEY) ?? '[]') as Attente[]; } catch { return []; } },
  write: (list: Attente[]) => { try { window.localStorage.setItem(KEY, JSON.stringify(list.slice(-200))); } catch { /* sent while the page is open, or not at all */ } },
};

type Nom = { fr: string; gender?: string | null; number?: string | null };
const named = (w: Nom) => frenchHeadword({ word: w.fr, gender: w.gender, number: w.number }).replace(/'/g, '’');
const listed = (list: Array<MotDit & Nom> | undefined): MotDit[] => (list ?? []).map((w) => ({ ...w, fr: named(w) }));
/** A story word comes with its article from the script; a word of the deck gets the app's. */
const dressed = (c: Carte): Carte => ({ ...c, show: c.kind === 'story' ? c.fr : named(c) });

/** So long the games wait for what the server knows. */
const PATIENCE = 4000;

export function serveur({ api = apiService, phone = cahier() }: { api?: Pick<typeof apiService, 'openJourPractice' | 'answerJourPractice' | 'finishJour' | 'getJourStanding' | 'setJourLevel' | 'setJourSpeed' | 'getJourGrammar' | 'getJourWords' | 'getJourGames' | 'answerInJour' | 'hearInJour' | 'getJourHouse' | 'openJourDoor' | 'openJourExam' | 'handInJourExam' | 'submitFeedbackReport' | 'getJourNeighbours' | 'moveIntoJour' | 'moveOutOfJour' | 'getJourEvening' | 'permitJourNews' | 'raiseHatInJour'>; phone?: Source } = {}): Source {
  let queue = waiting.read();
  let running: Promise<void> | null = null;
  const purses = new Set<(leaves: number) => void>();
  const paid = (leaves?: number) => { if (leaves) purses.forEach((tell) => tell(leaves)); };

  const send = async () => {
    while (queue.length) {
      const { ronde } = queue[0];
      const batch = queue.filter((a) => a.ronde === ronde).slice(0, 50);
      try {
        const { gold } = ((await api.answerJourPractice(ronde, batch.map((a) => a.reponse))) ?? {}) as { gold?: number };
        paid(gold);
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

  const seen = (b: Bilan): Bilan => ({
    ...b,
    // a server from before «understood» was counted says nothing about it
    words: { ...b.words, understood: b.words.understood ?? 0, nailed_list: listed(b.words.nailed_list), understood_list: listed(b.words.understood_list), shaky_list: listed(b.words.shaky_list) },
    ...(b.today ? { today: { ...b.today, nailed: listed(b.today.nailed) } } : {}),
  });

  return {
    open: async (day: Day, lang: Lang) => {
      await flush();
      const lines = new Map<string, T>([...spoken(day.steps), day.hook].map((l) => [l.fr, l]));
      try {
        const ronde = (await api.openJourPractice({
          // the other version of a day is another round: it has other words
          day: day.voix ?? day.n, rules: day.learn.rules, review: Boolean(day.revue),
          words: day.learn.words.map((w) => ({ fr: w.fr, tr: w[lang], line: w.line, line_tr: w.dit?.[lang] ?? lines.get(w.line)?.[lang] ?? '', form: w.form ?? null })),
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
    finish: async (ronde, episode) => {
      await flush();
      // what is still under way stays in the queue; the day itself counts now
      if (ronde && !ronde.id) await phone.finish(ronde);
      try {
        return seen((await api.finishJour(ronde?.id ?? null, episode)) as Bilan);
      } catch {
        return null;
      }
    },
    niveau: async (depart) => {
      try {
        const { set, standing } = (await api.setJourLevel(depart)) as { set: boolean; standing: Bilan };
        return { set, bilan: seen(standing) };
      } catch { return null; }
    },
    allure: async (pace) => { try { return seen((await api.setJourSpeed({ pace })) as Bilan); } catch { return null; } },
    parler: async (ronde, step, text, { chosen, again, helped, spoken }, lang) => {
      if (!ronde.id || !step.talk) return null;
      const [talk, turn] = step.talk;
      const { reply: r, gold } = (await api.answerInJour(ronde.id, { talk, turn, text, chosen, again, helped, spoken })) as { reply: Replique | null; gold?: number };
      if (!r) return null;
      paid(gold);
      const both = (tr: string): Native => ({ de: '', en: '', [lang]: tr });
      const live = r.clip ? `${ronde.id}/voice/${r.clip}` : '';
      void fetched(live);
      const who = step.other[0].who;
      return {
        id: null, better: r.better ? { fr: r.better, why: r.why ?? '', hint: r.hint ?? '' } : null,
        live: { on: r.on, say: r.fr ? { who, fr: r.fr, ...both(r.tr ?? ''), face: r.face ?? 'neutre', live } : null, help: r.help ? { fr: r.help.fr, ...both(r.help.tr) } : null },
      };
    },
    // out of reach: what this phone remembers of the house stays as it is (JourApp)
    maison: async () => { try { return (await api.getJourHouse()) as Maison; } catch { return null; } },
    ouvrir: async (porte) => { try { return (await api.openJourDoor(porte)) as Maison; } catch { return null; } },
    // the last answers of the day may be what opens it
    examen: async () => { await flush(); try { return (await api.openJourExam()) as Epreuve; } catch { return null; } },
    rendre: async (id, answers) => { try { return (await api.handInJourExam(id, answers)) as Note; } catch { return null; } },
    gagne: (tell) => { purses.add(tell); const phoned = phone.gagne(tell); return () => { purses.delete(tell); phoned(); }; },
    signaler: async (shown) => {
      try {
        await api.submitFeedbackReport({ category: 'looks_wrong', route: '/jour', screen: 'jour', context_payload: shown });
        return true;
      } catch { return false; }
    },
    entendre: (ronde, take, lignes) => api.hearInJour(ronde.id as string, take, lignes),
    dicter: (take, lignes) => api.hearInJour(null, take, lignes),
    sammlung: {
      grammatik: async () => { try { return (await api.getJourGrammar()) as Recueil; } catch { return null; } },
      woerter: async (ask) => {
        try {
          const page = (await api.getJourWords(ask)) as { counts: Record<Groupe, number>; total: number; words: Array<MotDit & Nom & { group: Groupe }> };
          return { ...page, words: page.words.map((w) => ({ ...w, fr: named(w) })) };
        } catch {
          return null;
        }
      },
    },
    // the last answers of the day are among what the games are about; what is missing yet, the season has.
    // The lock asks for the gender, so the name does not say it (l’escalier, not l’escalier (m.))
    jeux: async (lang) => {
      const own = (await phone.jeux?.(lang)) ?? null;
      const theirs = (async () => {
        await flush();
        const m = (await api.getJourGames()) as Matiere;
        return completer({ ...m, words: m.words.map((w) => ({ ...w, show: named(w).replace(/ \([mf]\.\)$/, '') })) }, own);
      })().catch(() => own);
      // nobody waits long for a game: after a few seconds it is played with what the phone has
      let clock: ReturnType<typeof setTimeout> | undefined;
      const late = new Promise<Matiere | null>((done) => { clock = setTimeout(() => done(own), PATIENCE); });
      return Promise.race(own ? [theirs, late] : [theirs]).finally(() => clearTimeout(clock));
    },
    // nobody waits for the neighbours: without an answer the day ends as it always did
    voisins: {
      lire: async () => { try { return (await api.getJourNeighbours()) as Voisins; } catch { return null; } },
      entrer: async (name) => {
        try {
          return (await api.moveIntoJour(name)) as Voisins;
        } catch (error) {
          const status = (error as { response?: { status?: number } }).response?.status;
          return status === 409 ? 'pris' : status === 422 ? 'refuse' : null;
        }
      },
      partir: async () => { try { return (await api.moveOutOfJour()) as Voisins; } catch { return null; } },
      soir: async () => { try { return ((await api.getJourEvening()) as { item: Ragot | null }).item; } catch { return null; } },
      permettre: async (id, yes) => { try { await api.permitJourNews(id, yes); } catch { /* not answered: it is not told, and asked once more */ } },
      chapeau: async (id) => { try { await api.raiseHatInJour(id); } catch { /* a hat less */ } },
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
