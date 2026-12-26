/**
 * Le jour · Romy's newsroom in a pocket: three of her checked seasonal stories, for the private page,
 * which has no server. The same rules as the server's counter (`lib/revue-mock-comptoir.ts`) behind the
 * same client, so the session cannot tell the difference. Their lines are recorded (`LIGNES`).
 */
import galetteTakes from '../../../app/services/revue/evergreen/comptoir/evergreen-galette-des-rois.json';
import noelTakes from '../../../app/services/revue/evergreen/comptoir/evergreen-noel-au-marche.json';
import soldesTakes from '../../../app/services/revue/evergreen/comptoir/evergreen-soldes-d-hiver.json';
import galette from '../../../app/services/revue/evergreen/evergreen-galette-des-rois.json';
import noel from '../../../app/services/revue/evergreen/evergreen-noel-au-marche.json';
import soldes from '../../../app/services/revue/evergreen/evergreen-soldes-d-hiver.json';
import { createRevueClient } from '@/lib/revue-api';
import type { RevueClient } from '@/lib/revue-api';
import { LAST_WORDS, applyComptoirAct, comptoirClose, comptoirView, newComptoirState } from '@/lib/revue-mock-comptoir';
import type { ComptoirContext, MockComptoirState, MockTakes } from '@/lib/revue-mock-comptoir';

import { dayOf } from './carnet';
import { qui, typeset } from './nouvelle';
import { t } from './script/dire';
import type { Lang, Say, T } from './types';

type Json = Record<string, any>;
type Fait = { id: string; kind: string; fr: string; quote: string; source_id: string };
type Dossier = { id: string; title_fr: string; topic: string; claims: Fait[]; sources: Json[] };
type Sujet = { d: Dossier; takes: MockTakes; lieu: string; lead: T };

/** Their openings, with what they mean: the desk's own words (`summary_fr`), a little shorter. */
const SUJETS: Sujet[] = [
  {
    d: noel as unknown as Dossier, takes: noelTakes as unknown as MockTakes, lieu: 'Strasbourg',
    lead: t(
      'En décembre, les marchés de Noël ouvrent dans beaucoup de villes. Celui de Strasbourg existe depuis 1570. Il attire chaque année des visiteurs de toute l’Europe.',
      'Im Dezember öffnen in vielen Städten die Weihnachtsmärkte. Den in Straßburg gibt es seit 1570. Er zieht jedes Jahr Besucher aus ganz Europa an.',
      'In December, Christmas markets open in many towns. The one in Strasbourg has existed since 1570. Every year it draws visitors from all over Europe.',
    ),
  },
  {
    d: galette as unknown as Dossier, takes: galetteTakes as unknown as MockTakes, lieu: 'France',
    lead: t(
      'En janvier, on partage la galette des rois en famille, entre amis ou au travail. Dans une part se cache une fève : qui la trouve devient le roi ou la reine.',
      'Im Januar teilt man sich den Dreikönigskuchen in der Familie, mit Freunden oder bei der Arbeit. In einem Stück steckt eine kleine Figur: Wer sie findet, wird König oder Königin.',
      'In January people share the kings’ cake with family, friends or colleagues. A charm hides in one slice: whoever finds it becomes king or queen.',
    ),
  },
  {
    d: soldes as unknown as Dossier, takes: soldesTakes as unknown as MockTakes, lieu: 'France',
    lead: t(
      'En janvier, les magasins baissent leurs prix : ce sont les soldes d’hiver. En 2027, ils durent cinq semaines. Les dates sont fixées par l’État et les règles sont strictes.',
      'Im Januar senken die Geschäfte ihre Preise: Das ist der Winterschlussverkauf. 2027 dauert er fünf Wochen. Der Staat legt die Termine fest, und die Regeln sind streng.',
      'In January the shops cut their prices: these are the winter sales. In 2027 they last five weeks. The state sets the dates, and the rules are strict.',
    ),
  },
];

/** Everything somebody says in them at A2, the private page's level, for the recordings. */
export const LIGNES: Say[] = SUJETS.flatMap(({ takes, lead, d }) => {
  const say = (id: string, x: T, face?: Say['face']): Say => ({ who: qui(id), fr: typeset(x.fr), de: x.de, en: x.en, ...(face ? { face } : {}) });
  const false_ = takes.intox;
  const claim = d.claims.find((c) => c.id === false_?.claim_id);
  return [
    say('romy_tremblay', lead), say('romy_tremblay', takes.question, 'malice'), ...takes.guests.map((g) => say(g.id, g.take.a2)),
    ...(false_ ? [say('romy_tremblay', false_.ask), say(false_.by, false_.caught, 'surprise')] : []), ...(claim ? [say('romy_tremblay', { fr: claim.fr, de: '', en: '' })] : []),
    ...Object.values(takes.replies).flatMap((r) => [say(r.by, r.line, 'malice'), ...['0', '1', '2'].map((i) => say(r.by, LAST_WORDS[i], 'joie'))]),
  ];
});

type Ouvert = { id: string; sujet: string; state: MockComptoirState; closing: Json | null; at: string };
type Memoire = { read: () => string | null; write: (text: string) => void };
const KEY = 'atelier.jour.poche.v1';
const phone: Memoire = {
  read: () => { try { return window.localStorage.getItem(KEY); } catch { return null; } },
  write: (text) => { try { window.localStorage.setItem(KEY, text); } catch { /* not remembered */ } },
};

export function poche(lang: Lang, { memory = phone, now = () => new Date(), band = 'A2' }: { memory?: Memoire; now?: () => Date; band?: ComptoirContext['band'] } = {}): RevueClient {
  const read = (): Ouvert[] => { try { return JSON.parse(memory.read() ?? '[]') as Ouvert[]; } catch { return []; } };
  const write = (all: Ouvert[]) => memory.write(JSON.stringify(all.slice(-12)));
  const fail = (status: number, detail: unknown) => Object.assign(new Error(String(status)), { response: { status, data: { detail } } });
  const sujetDe = (id: string) => SUJETS.find((s) => s.d.id === id) ?? SUJETS[0];
  /** the one played longest ago, or never, in the order of the year */
  const next = () => {
    const last = (s: Sujet) => read().reduce((at, o) => (o.sujet === s.d.id && o.at > at ? o.at : at), '');
    return [...SUJETS].sort((a, b) => (last(a) < last(b) ? -1 : last(a) > last(b) ? 1 : 0))[0];
  };
  const source = (d: Dossier, id: string) => d.sources.find((s) => s.id === id) ?? d.sources[0];
  const context = (o: Ouvert): ComptoirContext => {
    const { d, takes, lieu, lead } = sujetDe(o.sujet);
    return {
      takes, band, language: lang, sessionId: o.id, closed: Boolean(o.closing), datelineFr: lieu, lead, sources: d.sources, fail, pourquoi: true,
      claim: (id) => { const c = d.claims.find((x) => x.id === id); return c ? { ...c, source: source(d, c.source_id) } : null; },
    };
  };
  const words = (o: Ouvert) => sujetDe(o.sujet).takes.bank.slice(0, 5).map((w) => ({ fr: w.fr, gloss: w[lang], claim_id: '', used: false, outcome: null }));
  const view = (o: Ouvert): Json => {
    const { d, lead } = sujetDe(o.sujet);
    return {
      id: o.id, status: o.closing ? 'closed' : 'active', started_at: o.at, dossier: { id: d.id, title_fr: d.title_fr, summary_fr: lead.fr, topic: d.topic, evergreen: true, sources: d.sources },
      plan: { band, ui_language: lang, gloss_language: lang, vocabulary: words(o) }, closing: o.closing, mode: 'comptoir', comptoir: comptoirView(o.state, context(o)),
    };
  };
  const change = (id: string, go: (o: Ouvert) => Json): Json => {
    const all = read();
    const o = all.find((x) => x.id === id);
    if (!o) throw fail(404, 'revue_session_not_found');
    const out = go(o);
    write(all);
    return out;
  };
  const week = (): Json => {
    const all = read();
    const open = all.find((o) => !o.closing);
    const filed = all.find((o) => o.closing && dayOf(new Date(o.at)) === dayOf(now()));
    const { d, takes, lieu } = next();
    const card = { dossier_id: d.id, title_fr: d.title_fr, question_fr: takes.question.fr, topic: d.topic, place_fr: lieu, evergreen: true };
    const brief = (o: Ouvert) => ({ session_id: o.id, dossier_id: o.sujet, title_fr: sujetDe(o.sujet).d.title_fr });
    return { recommended: card, resume: open ? { ...brief(open), started_at: open.at } : null, filed: filed ? { ...brief(filed), closed_at: filed.at } : null };
  };
  const close = (o: Ouvert): Json => {
    if (!o.closing) {
      const { page, dispatch } = comptoirClose(o.state, { ...context(o), words: words(o).map((w) => w.fr) });
      o.closing = { romy_line_fr: '', dispatch, kept: { words: words(o), claims: [] }, comptoir_page: page };
      // a story counts for the day it was finished
      o.at = now().toISOString();
    }
    return { session: view(o), closing: o.closing };
  };
  return createRevueClient({
    get: async (url) => (/\/week/.test(url) ? week() : change(decodeURIComponent(url.split('/').pop() as string), view)),
    post: async (url, body) => {
      const [, id, act] = /\/sessions\/([^/]+)\/(comptoir|close)$/.exec(url) ?? [];
      if (!id) {
        const o: Ouvert = { id: `poche-${now().getTime()}`, sujet: String((body as Json)?.dossier_id ?? next().d.id), state: newComptoirState(), closing: null, at: now().toISOString() };
        write([...read(), o]);
        return view(o);
      }
      return change(id, (o) => {
        if (act === 'close') return close(o);
        const error_fr = applyComptoirAct(o.state, body as Json, context(o));
        return { session: view(o), error_fr };
      });
    },
  });
}
