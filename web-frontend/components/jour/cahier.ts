/**
 * Le jour · the notebook on the phone: the story's own words and rules, and when each comes back.
 * Used on the private page, and in the app when the server cannot be reached. It is small on
 * purpose: a word waits longer after every day it was right, and starts again when it was wrong.
 */
import { A1_ECRITS, dayOf } from './carnet';
import { spoken } from './engine';
import { hole } from './pratique';
import type { Carte, Phrase, Regle, Ronde } from './pratique';
import drills from './script/drills.json';
import { HISTOIRES, episodeDe } from './script';
import type { Bilan, MotDit, Source } from './source';
import { PORTE_IDS } from './portes';
import type { Maison } from './portes';
import type { Appris, Day, Lang, Lecon, Native, PorteId, T } from './types';

type Drill = Omit<Phrase, 'concept_id' | 'tr'> & Native;
type Card = { fr: string; tr: string; rule: string; wrong: string; right: string };
type Unit = { title: Native; card: Record<Lang, Card | null>; items: Drill[] };
const DRILLS = drills as unknown as Record<string, Unit>;
const RULES = Object.keys(DRILLS);

/** Days until a word is asked again, after so many days on which it was right. */
const WAITS = [1, 1, 3, 7, 14, 30];
/** So many days in a row known on the cards: understood. */
const COMPRIS = 2;
/** Written or said on so many days: nailed (`app/services/jour/preuve.py`). So many are asked for a day, two days apart. */
const PREUVES = 3;
const DEMANDES = 5;
const DUE = 8;
/** How many sentences today's rule gets, the one from the time before, and an older one; so many older ones a day. */
const PHRASES = { today: 5, opens: 3, due: 2 };
const VIEILLES = 2;
/** … and on a free day, on which nothing else is there. */
const REVUE = 3;
/** What the games get (salle/): so many words at least and at most, and so many rules. */
const JEU = { words: 16, max: 40, rules: 4 };

type Mot = { box: number; due: string; last: string; /** the days on which it was written or said right */ prouve?: string[] };
type Rule = { rung: number; due: string; right: number; used: string[]; /** the sentences that were wrong the last time, for the games */ rate?: string[] };
/** Gold leaf as the server counts it (`app/services/jour/maison.py`): for what is known or said, once each a day. */
type Bourse = { leaves: number; date: string; today: number; paid: Record<string, number>; open: PorteId[] };
const BOURSE: Bourse = { leaves: 100, date: '', today: 0, paid: {}, open: [] };
const PRIX = 100;
const PLEIN = 90;
type Livre = { v: 1; words: Record<string, Mot>; rules: Record<string, Rule>; days: string[]; /** words met in Romy's stories */ mots?: Appris[]; /** the first door is a present here: there is no account it could have been earned on */ or?: Bourse; /** what was practised first on a day, in full */ fait?: { date: string; day: number }; open: { day: number; date: string; lang: Lang; ronde: Ronde } | null };
const NEUF: Livre = { v: 1, words: {}, rules: {}, days: [], open: null };
const KEY = 'atelier.jour.cahier.v1';

export type Memoire = { read: () => string | null; write: (text: string) => void };
const phone: Memoire = {
  read: () => { try { return window.localStorage.getItem(KEY); } catch { return null; } },
  write: (text) => { try { window.localStorage.setItem(KEY, text); } catch { /* not remembered */ } },
};

const DAY = 24 * 3600 * 1000;
/** Days as text that can be compared: 2026-12-22. */
const iso = (when: Date) => dayOf(when).split('-').map((n) => n.padStart(2, '0')).join('-');
/** Every episode that is here by now, and every evening behind the doors. */
const tous = (): Day[] => {
  const story: Day[] = [];
  for (const version of ['A2', 'B1'] as const) for (let n = 1, d = episodeDe(n, version); d; n += 1, d = episodeDe(n, version)) story.push(d);
  for (let n = 1; n <= A1_ECRITS; n += 1) story.push(episodeDe(n, 'A1') as Day);
  return [...story, ...Object.values(HISTOIRES).flat()];
};
/** A word that two versions of an episode teach is one word. */
const unique = (words: Appris[]): Appris[] => words.filter((w, i) => words.findIndex((x) => x.fr === w.fr) === i);
/** Every line of the days, with its meaning, and every word. */
let known: { many: number; lines: Map<string, T>; words: Appris[] } | null = null;
const histoire = () => {
  const days = tous();
  if (known?.many !== days.length) known = { many: days.length, lines: new Map<string, T>(days.flatMap((d) => [...spoken(d.steps), d.hook]).map((l) => [l.fr, l])), words: unique(days.flatMap((d) => d.learn.words)) };
  return known;
};
const everyOf = (b: Livre): Appris[] => [...histoire().words, ...(b.mots ?? [])];
const KEPT = 80;

const preuves = (m?: Mot): number => m?.prouve?.length ?? 0;
const nu = (fr: string): string => fr.replace(/^(l’|les |le |la |une |un )/, '');
function lineOf(w: Appris, lang: Lang): Carte['line'] {
  const found = hole(w.line, w.form ?? nu(w.fr));
  const said = w.dit ?? histoire().lines.get(w.line);
  return found && said ? { ...found, accept: [found.w], tr: said[lang] } : null;
}
const card = (w: Appris, lang: Lang, kind: 'story' | 'due', is_new: boolean, asked = false): Carte => ({
  id: `l:${w.fr}`, word_id: null, kind, is_new, front: is_new ? 'fr' : 'tr', fr: w.fr, tr: w[lang], accept: [w.fr], line: lineOf(w, lang),
  // into its line only where it stands there as it is learned
  ...(asked ? { ask: (w.form ?? nu(w.fr)) === nu(w.fr) ? 'line' as const : 'type' as const } : {}),
  gender: /^(la|une) /.test(w.fr) ? 'f' : /^(le|un) /.test(w.fr) ? 'm' : null,
});

export function cahier({ memory = phone, now = () => new Date() }: { memory?: Memoire; now?: () => Date } = {}): Source {
  const read = (): Livre => {
    try {
      const b = JSON.parse(memory.read() ?? 'null') as Livre | null;
      return b?.v === 1 ? b : structuredClone(NEUF);
    } catch { return structuredClone(NEUF); }
  };
  const write = (b: Livre) => memory.write(JSON.stringify(b));
  const purses = new Set<(leaves: number) => void>();
  /** Leaves for one thing, today; the better proof of the same thing pays the difference. */
  const pay = (b: Livre, what: string, leaves: number) => {
    const date = iso(now());
    const or = b.or?.date === date ? b.or : { ...(b.or ?? BOURSE), date, today: 0, paid: {} };
    const more = leaves - (or.paid[what] ?? 0);
    b.or = or;
    if (more <= 0 || or.today >= PLEIN) return;
    b.or = { ...or, leaves: or.leaves + more, today: or.today + more, paid: { ...or.paid, [what]: leaves } };
    purses.forEach((tell) => tell(more));
  };
  const maison = (): Maison => {
    const or = read().or ?? BOURSE;
    return { gold: { balance: or.leaves, today: or.date === iso(now()) ? or.today : 0 }, price: PRIX, doors: PORTE_IDS, open: or.open };
  };
  const inDays = (n: number) => iso(new Date(now().getTime() + n * DAY));

  const rule = (b: Livre, unit: string, role: keyof typeof PHRASES, lang: Lang, lecon: Lecon | null = null): Regle => {
    const mine = b.rules[unit];
    const concept = RULES.indexOf(unit) + 1;
    const plain = { concept_id: concept, unit, role: role === 'today' ? 'today' as const : 'due' as const, is_new: !mine, rung: mine?.rung ?? 0, title: (lecon?.title ?? DRILLS[unit].title)[lang], ...(role === 'opens' ? { opens: true } : {}) };
    if (lecon) return { ...plain, card: lecon.card?.[lang] ?? DRILLS[unit].card[lang], items: lecon.items.map(({ de, en, ...i }) => ({ ...i, concept_id: concept, tr: lang === 'de' ? de : en })) };
    const all = DRILLS[unit].items;
    // sentences not seen yet first
    const fresh = [...all.filter((i) => !mine?.used.includes(i.id)), ...all.filter((i) => mine?.used.includes(i.id))].slice(0, PHRASES[role]);
    return {
      ...plain, card: DRILLS[unit].card[lang],
      // one of the first two is shown with its mistake, and which one is not the same every day
      items: fresh.map(({ de, en, ...i }, at) => ({ ...i, concept_id: concept, lie: Boolean(i.wrong) && (at + (mine?.used.length ?? 0)) % 2 === 1, tr: lang === 'de' ? de : en })),
    };
  };

  const standing = (lang: Lang): Bilan => {
    const b = read();
    const today = iso(now());
    const every = everyOf(b);
    const words = Object.entries(b.words).flatMap(([fr, w]) => { const known = every.find((x) => x.fr === fr); return known ? [{ fr, tr: known[lang], ...w }] : []; });
    const there = words.filter((w) => w.box >= COMPRIS && w.due >= today);
    const nailed = there.filter((w) => preuves(w) >= PREUVES);
    const understood = there.filter((w) => preuves(w) < PREUVES).sort((x, y) => preuves(y) - preuves(x));
    const shaky = words.filter((w) => !there.includes(w)).sort((x, y) => x.box - y.box);
    const rules = Object.entries(b.rules).filter(([u]) => DRILLS[u]).map(([u, r]) => ({ title: DRILLS[u].title[lang], held: r.rung >= 3 && r.right >= 4 }));
    let days = 0;
    while (b.days.includes(inDays(-days - (b.days.includes(today) ? 0 : 1)))) days += 1;
    const plain = (w: MotDit & Mot): MotDit => ({ fr: w.fr, tr: w.tr, days: preuves(w) });
    return {
      level: null, check: null, streak: { days, today: b.days.includes(today) },
      words: {
        nailed: nailed.length, understood: understood.length, shaky: shaky.length, due_now: words.filter((w) => w.due <= today).length, due_tomorrow: words.filter((w) => w.due === inDays(1)).length,
        nailed_list: nailed.map(plain), understood_list: understood.map(plain), shaky_list: shaky.map(plain),
      },
      rules: { nailed: rules.filter((r) => r.held).length, shaky: rules.filter((r) => !r.held).length, nailed_list: rules.filter((r) => r.held).map((r) => r.title), shaky_list: rules.filter((r) => !r.held).map((r) => r.title) },
    };
  };

  return {
    open: async (day, lang) => {
      const b = read();
      const date = iso(now());
      const begun = b.open && (Object.keys(b.open.ronde.answers).length > 0 || b.fait?.date !== date);
      if (b.open && begun && b.open.day === (day.voix ?? day.n) && b.open.date === date && b.open.lang === lang) return b.open.ronde;
      const mine = new Set(day.learn.words.map((w) => w.fr));
      b.mots = [...(b.mots ?? []).filter((w) => !mine.has(w.fr)), ...day.learn.words.filter((w) => w.dit)].slice(-KEPT);
      const every = everyOf(b);
      // the second round of a day has the words of its own story, an episode's own rule, and nothing else
      const short = !day.revue && b.fait?.date === date && b.fait.day !== (day.voix ?? day.n);
      // a free day brings back what was met, the weakest first, and nothing new; before the first rule it is a day like any other
      const met = Object.keys(b.rules).filter((u) => DRILLS[u]);
      const revue = Boolean(day.revue) && met.length > 0;
      const story = day.learn.words.filter((w) => (b.words[w.fr]?.box ?? 0) < COMPRIS).map((w) => card(w, lang, 'story', !b.words[w.fr]));
      const old = Array.from(new Map(every.filter((w) => !mine.has(w.fr) && b.words[w.fr] && b.words[w.fr].last < date).map((w) => [w.fr, w])).values());
      // on top of the cards; whichever needs the fewest more days comes first, and what is not understood yet is only turned
      const asked = old.filter((w) => { const m = b.words[w.fr]; return m.box >= COMPRIS && preuves(m) < PREUVES && (m.due <= date || m.last <= inDays(-2)); })
        .sort((x, y) => preuves(b.words[y.fr]) - preuves(b.words[x.fr]) || b.words[x.fr].due.localeCompare(b.words[y.fr].due)).slice(0, DEMANDES);
      const due = old.filter((w) => !asked.includes(w) && b.words[w.fr].due <= date).sort((x, y) => b.words[x.fr].box - b.words[y.fr].box);
      const lecon = day.learn.lecon && (DRILLS[day.learn.lecon.unit] || (day.learn.lecon.title && day.learn.lecon.card)) ? day.learn.lecon : null;
      // the first rule of an episode is the one its scene turns on; a journey's come from different places on the way
      const today = revue ? undefined : lecon?.unit ?? (day.porte ? day.learn.rules.find((u) => DRILLS[u] && !b.rules[u]) : undefined) ?? day.learn.rules.find((u) => DRILLS[u])
        // after the story: the next one not met yet, then whichever is weakest
        ?? RULES.find((u) => !b.rules[u]) ?? RULES.reduce((x, y) => (b.rules[y].rung < b.rules[x].rung ? y : x));
      const back = Object.entries(b.rules).filter(([u, r]) => u !== today && DRILLS[u] && (revue || r.due <= date)).sort(([, x], [, y]) => x.rung - y.rung || x.right - y.right);
      // practised on one day only: it is the one from the time before, and the round begins with it
      const opens = revue ? undefined : back.filter(([, r]) => r.used.length <= PHRASES.today).sort(([, x], [, y]) => y.due.localeCompare(x.due))[0]?.[0];
      const ronde: Ronde = {
        id: null, check: [], answers: {},
        words: short ? story : [...story, ...asked.map((w) => card(w, lang, 'due', false, true)), ...due.slice(0, DUE).map((w) => card(w, lang, 'due', false))],
        rules: short ? (today && day.learn.rules.length && !day.porte ? [rule(b, today, 'today', lang, lecon)] : []) : [
          ...(opens ? [rule(b, opens, 'opens', lang)] : []), ...(today ? [rule(b, today, 'today', lang, lecon)] : []),
          ...back.filter(([u]) => u !== opens).slice(0, revue ? REVUE : VIEILLES).map(([u]) => rule(b, u, 'due', lang)),
        ],
      };
      write({ ...b, open: { day: day.voix ?? day.n, date, lang, ronde } });
      return ronde;
    },
    file: (ronde, reponse, verite) => {
      const b = read();
      const date = iso(now());
      if (reponse.id.startsWith('l:')) {
        const fr = reponse.id.slice(2);
        const box = verite.ok ? Math.min((b.words[fr]?.box ?? 0) + 1, WAITS.length - 1) : 0;
        const days = b.words[fr]?.prouve ?? [];
        // after a miss one more day is needed, however many there were
        const prouve = !verite.ok ? days.slice(0, PREUVES - 1) : reponse.format === 'card' || days.includes(date) ? days : [...days, date].slice(-PREUVES);
        b.words[fr] = { box, due: inDays(WAITS[box]), last: date, prouve };
      }
      const regle = ronde.rules.find((r) => r.items.some((i) => i.id === reponse.id));
      if (regle && !verite.open) {
        const unit = regle.unit ?? RULES[regle.concept_id - 1];
        const was = b.rules[unit] ?? { rung: 0, right: 0, due: date, used: [] };
        const proves = { card: 0, line: 0, judge: 1, choose: 1, tiles: 2, type: 3, fix: 4, write: 4 }[reponse.format];
        if (verite.ok && proves) pay(b, unit, proves > 2 ? 2 : 1);
        b.rules[unit] = {
          rung: verite.ok ? Math.max(was.rung, proves) : Math.max(0, was.rung - 1), right: verite.ok ? was.right + 1 : Math.max(0, was.right - 1),
          due: inDays(was.rung >= 3 ? 3 : 1), used: [...was.used.filter((id) => id !== reponse.id), reponse.id].slice(-30),
          rate: [...(was.rate ?? []).filter((id) => id !== reponse.id), ...(verite.ok ? [] : [reponse.id])].slice(-12),
        };
      }
      const result = verite.open ? 'open' as const : verite.ok ? 'right' as const : 'wrong' as const;
      if (b.open) {
        b.open.ronde.answers[reponse.id] = result;
        if (b.fait?.date !== date) b.fait = { date, day: b.open.day };
      }
      write(b);
    },
    finish: async () => {
      const b = read();
      const date = iso(now());
      const lang = b.open?.lang ?? 'de';
      write({ ...b, open: null, days: [...b.days.filter((d) => d !== date), date].slice(-60) });
      return { ...standing(lang), house: maison() };
    },
    maison: async () => maison(),
    ouvrir: async (porte) => {
      const b = read();
      const or = b.or ?? BOURSE;
      if (or.open.includes(porte)) return maison();
      if (or.leaves < PRIX) return null;
      write({ ...b, or: { ...or, leaves: or.leaves - PRIX, open: [...or.open, porte] } });
      return maison();
    },
    gagne: (tell) => { purses.add(tell); return () => { purses.delete(tell); }; },
    payer: (step, text, helped) => {
      const b = read();
      pay(b, `talk:${step.talk?.join(':') ?? step.help.fr}`, helped || text.trim().split(/\s+/).length < 4 ? 2 : 5);
      write(b);
    },
    standing: async (lang) => standing(lang),
    jeux: async (lang) => {
      const b = read();
      const every = everyOf(b);
      const met = every.filter((w) => b.words[w.fr]).sort((x, y) => b.words[x.fr].box - b.words[y.fr].box || b.words[x.fr].due.localeCompare(b.words[y.fr].due));
      const words = [...met, ...every.filter((w) => !b.words[w.fr]).slice(0, Math.max(0, JEU.words - met.length))].slice(0, JEU.max);
      const rules = Object.keys(b.rules).filter((u) => DRILLS[u]).sort((x, y) => b.rules[x].rung - b.rules[y].rung || b.rules[x].right - b.rules[y].right);
      // whoever has practised nothing yet begins with the easiest ones
      for (const u of [...RULES].sort((x, y) => (x.slice(0, 7) < y.slice(0, 7) ? -1 : 1))) if (rules.length < JEU.rules && !rules.includes(u)) rules.push(u);
      return {
        words: words.map((w) => { const c = card(w, lang, 'due', false); return { id: c.id, fr: c.fr, tr: c.tr, gender: c.gender, missed: b.words[w.fr]?.box === 0 }; }),
        rules: rules.slice(0, JEU.rules + 1).map((u) => ({ unit: u, title: DRILLS[u].title[lang], card: DRILLS[u].card[lang], items: DRILLS[u].items.map(({ de, en, ...i }) => ({ ...i, concept_id: RULES.indexOf(u) + 1, unit: u, tr: lang === 'de' ? de : en, missed: b.rules[u]?.rate?.includes(i.id) })) })),
        mine: [],
      };
    },
  };
}
