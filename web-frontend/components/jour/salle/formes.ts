/**
 * Le jour · what is played on the roofs: one sentence, and before every jump exactly one thing about it changes: when
 * it happens, who does it, or whether at all. Every tense and mood the grammar plan has up to B1 is here, from the
 * présent to the subjonctif. The verbs are in verbes.json (`tests/test_jour_formes.py` reads them too).
 *
 * A sentence is three drums: who · the verb that changes · what follows it. «Hier, | nous | n’avons | pas pris | le métro.»
 *
 * Pure: no screen, no clock, no network.
 */
import { nameOf } from '../mots';
import type { Lang, T } from '../types';
import type { Matiere, Regle } from './matiere';
import type { Demande } from './memoire';
import VERBES from './verbes.json';

export type FormeId = 'pres' | 'pc' | 'fp' | 'imper' | 'impf' | 'fut' | 'cond' | 'subj' | 'pqp';
/** In the order in which they open. */
export const FORMES: readonly FormeId[] = ['pres', 'pc', 'fp', 'imper', 'impf', 'fut', 'cond', 'subj', 'pqp'];
export type Sujet = 'je' | 'tu' | 'il' | 'elle' | 'on' | 'nous' | 'vous' | 'ils' | 'elles';
export type Neg = null | 'pas' | 'plus' | 'jamais';
export type Verbe = {
  inf: string; avec: string; de: string; en: string; pres: string[]; pp: string; fut: string;
  /** goes with être */
  etre?: boolean;
  /** the stem of the imparfait and the forms of the subjonctif and the imperative, where they do not follow from the présent */
  impf?: string; subj?: string[]; imper?: string[];
  /** nobody says it like that */
  sans?: string[];
};
export const TOUS = VERBES as Verbe[];
export const verbe = (inf: string): Verbe | undefined => TOUS.find((v) => v.inf === inf);

export type Etat = { v: Verbe; f: FormeId; s: Sujet; n: Neg };
export type Trois = [string, string, string];
export const VIDE = '–';

const t = (fr: string, de: string, en: string): T => ({ fr, de, en });
type Fiche = {
  /** the rule's name in the grammar plan */
  unit: string;
  nom: T;
  /** the words that call for it */
  mot: string;
  /** how it is made */
  dit: { de: string; en: string };
  /** from this level on it is taken as known */
  niveau: 'A1' | 'A2' | 'B1';
};
export const FICHES: Record<FormeId, Fiche> = {
  pres: { unit: 'FR2_A12_IR_RE_VERBS', nom: t('présent', 'Gegenwart', 'present'), mot: 'En ce moment,', dit: { de: 'Die Endung sagt, wer etwas tut: je prends, nous prenons, ils prennent.', en: 'The ending says who does it: je prends, nous prenons, ils prennent.' }, niveau: 'A1' },
  pc: { unit: 'FR2_A21_PC_AVOIR', nom: t('passé composé', 'Vergangenheit', 'past'), mot: 'Hier,', dit: { de: 'avoir oder être in der Gegenwart, dann das Partizip: j’ai pris, elle est partie.', en: 'avoir or être in the present, then the participle: j’ai pris, elle est partie.' }, niveau: 'A2' },
  fp: { unit: 'FR2_A12_FUTUR_PROCHE', nom: t('futur proche', 'gleich', 'going to'), mot: 'Dans cinq minutes,', dit: { de: 'aller in der Gegenwart, dann die Grundform: je vais prendre.', en: 'aller in the present, then the infinitive: je vais prendre.' }, niveau: 'A1' },
  imper: { unit: 'FR2_A12_IMPERATIVE', nom: t('impératif', 'Aufforderung', 'imperative'), mot: '', dit: { de: 'Ohne Person davor: Prends ! Prenons ! Prenez ! Verben auf -er, auch ouvrir und aller, verlieren bei «du» das s: Mange ! Ouvre ! Va !', en: 'Without the person: Prends ! Prenons ! Prenez ! Verbs in -er, and also ouvrir and aller, lose the s with «tu»: Mange ! Ouvre ! Va !' }, niveau: 'A2' },
  impf: { unit: 'FR2_A22_IMPARFAIT', nom: t('imparfait', 'früher immer', 'used to'), mot: 'Autrefois,', dit: { de: 'Der Stamm von «nous», dann -ais, -ais, -ait, -ions, -iez, -aient: nous prenons, je prenais. Nur être ist eigen: j’étais.', en: 'The stem of «nous», then -ais, -ais, -ait, -ions, -iez, -aient: nous prenons, je prenais. Only être is special: j’étais.' }, niveau: 'A2' },
  fut: { unit: 'FR2_A22_FUTUR_SIMPLE', nom: t('futur simple', 'Zukunft', 'future'), mot: 'Dans dix ans,', dit: { de: 'Fast die Grundform, dann -ai, -as, -a, -ons, -ez, -ont: je prendrai. Manche haben einen eigenen Stamm: je serai, je ferai, j’irai.', en: 'Almost the infinitive, then -ai, -as, -a, -ons, -ez, -ont: je prendrai. Some have a stem of their own: je serai, je ferai, j’irai.' }, niveau: 'A2' },
  cond: { unit: 'FR2_B11_CONDITIONAL', nom: t('conditionnel', 'würde', 'would'), mot: 'Dans un monde idéal,', dit: { de: 'Der Stamm der Zukunft mit den Endungen des imparfait: je prendrai, je prendrais.', en: 'The stem of the future with the endings of the imparfait: je prendrai, je prendrais.' }, niveau: 'B1' },
  subj: { unit: 'FR2_B12_SUBJ_FORM', nom: t('subjonctif', 'nach «il faut que»', 'after «il faut que»'), mot: 'Il faut que', dit: { de: 'je, tu, il, ils: der Stamm von «ils», dann -e, -es, -e, -ent: ils prennent, que je prenne. nous und vous wie im imparfait: que nous prenions. Einige sind eigen: que je sois, que je fasse, que j’aille.', en: 'je, tu, il, ils: the stem of «ils», then -e, -es, -e, -ent: ils prennent, que je prenne. nous and vous as in the imparfait: que nous prenions. Some are special: que je sois, que je fasse, que j’aille.' }, niveau: 'B1' },
  pqp: { unit: 'FR2_B11_PLUS_QUE_PARFAIT', nom: t('plus-que-parfait', 'noch davor', 'even earlier'), mot: 'La veille,', dit: { de: 'avoir oder être im imparfait, dann das Partizip: j’avais pris, elle était partie.', en: 'avoir or être in the imparfait, then the participle: j’avais pris, elle était partie.' }, niveau: 'B1' },
};
const [GUS, LILA, MARGAUX, MARIN, ROMY] = ['gus', 'lila', 'margaux', 'marin', 'romy'].map(nameOf);
/** An order names whom it is for. */
const POUR: Partial<Record<Sujet, string>> = { tu: `${GUS},`, nous: 'Allez,', vous: 'Les amis,' };
const RANG: Record<Sujet, number> = { je: 0, tu: 1, il: 2, elle: 2, on: 2, nous: 3, vous: 4, ils: 5, elles: 5 };
export const SUJETS = Object.keys(RANG) as Sujet[];
const [AVOIR, ETRE, ALLER] = ['avoir', 'être', 'aller'].map((inf) => verbe(inf) as Verbe);
const COMPOSEES: readonly FormeId[] = ['pc', 'pqp'];
/** What sounds natural with each of them. «Hier, je n’ai plus pris le métro» does not. */
const NEGATIONS: Record<FormeId, Neg[]> = { pres: ['pas', 'plus', 'jamais'], pc: ['pas'], fp: ['pas', 'plus'], imper: ['pas', 'plus', 'jamais'], impf: ['pas', 'jamais'], fut: ['pas', 'plus'], cond: ['pas', 'jamais'], subj: ['plus'], pqp: ['pas'] };

const voyelle = (x: string): boolean => /^[aeiouhâàéèêîôûœ]/i.test(x);
const impfOf = (v: Verbe, i: number): string => {
  const stem = v.impf ?? v.pres[3].replace(/ons$/, '');
  const end = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'][i];
  // nous mangeons, nous mangions; nous commençons, nous commencions
  return (end[0] === 'i' ? stem.replace(/ge$/, 'g').replace(/ç$/, 'c') : stem) + end;
};

/** The verb as it is with this person, without anything around it; null where it does not exist. */
export function conjuguer(v: Verbe, f: FormeId, i: number): string | null {
  switch (f) {
    case 'pres': return v.pres[i];
    case 'impf': return impfOf(v, i);
    case 'fut': return v.fut + ['ai', 'as', 'a', 'ons', 'ez', 'ont'][i];
    case 'cond': return v.fut + ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'][i];
    case 'subj': return v.subj ? v.subj[i] : i === 3 || i === 4 ? impfOf(v, i) : v.pres[5].replace(/ent$/, '') + ['e', 'es', 'e', '', '', 'ent'][i];
    case 'imper': {
      const at = [1, 3, 4].indexOf(i);
      if (at < 0 || v.sans?.includes('imper')) return null;
      return v.imper ? v.imper[at] : at === 0 ? v.pres[1].replace(/es$/, 'e') : v.pres[i];
    }
    case 'pc': return (v.etre ? ETRE : AVOIR).pres[i];
    case 'pqp': return impfOf(v.etre ? ETRE : AVOIR, i);
    case 'fp': return ALLER.pres[i];
  }
}

/** «partie», «partis», «parties»: only where it is plain who it is. */
const ACCORD: Partial<Record<Sujet, string>> = { il: '', elle: 'e', nous: 's', ils: 's', elles: 'es' };
/** Nothing in the app says whether the learner is a man or a woman, so nobody is asked «je suis parti» or «partie». */
export const possible = ({ v, f, s, n }: Etat): boolean =>
  !v.sans?.includes(f) && (f !== 'imper' || s in POUR) && !(v.etre && COMPOSEES.includes(f) && !(s in ACCORD)) && (n === null || NEGATIONS[f].includes(n))
  // «ne pas devoir» is «not be allowed to» as often as «not have to»
  && !(f === 'fp' && v.inf === 'aller') && !(v.inf === 'devoir' && n);

const ne = (x: string): string => (voyelle(x) ? `n’${x}` : `ne ${x}`);
const GRAND = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);

/** What the three drums have to say. */
export function rouleaux({ v, f, s, n }: Etat): Trois {
  const i = RANG[s];
  const mot = conjuguer(v, f, i) as string;
  const suite = f === 'fp' ? v.inf : COMPOSEES.includes(f) ? v.pp + (v.etre ? ACCORD[s] : '') : '';
  const milieu = n ? ne(mot) : mot;
  const qui = f === 'imper' ? VIDE : s === 'je' && voyelle(milieu) ? 'j’' : s;
  return [qui, milieu, [n, suite].filter(Boolean).join(' ') || VIDE];
}

/** The beginning that never turns: «Hier,», «Il faut que». It gives way to a vowel. */
export function debut(e: Pick<Etat, 'f' | 's'>, qui: string): string {
  if (e.f === 'imper') return POUR[e.s] as string;
  const mot = FICHES[e.f].mot;
  return e.f === 'subj' && voyelle(qui) ? mot.replace(/que$/, 'qu’') : mot;
}
const colle = (words: string[]): string => words.filter((x) => x && x !== VIDE).join(' ').replace(/’ /g, '’');
/** The whole sentence, with whatever stands on the drums. */
export const phrase = (e: Pick<Etat, 'v' | 'f' | 's'>, trois: Trois): string => GRAND(colle([debut(e, trois[0]), ...trois, e.v.avec])) + (e.f === 'imper' ? '\u00a0!' : '.');
export const dite = (e: Etat): string => phrase(e, rouleaux(e));

/** What the next sign says. */
export type Signe = { quoi: 'forme'; f: FormeId; mot: string } | { quoi: 'sujet'; mot: string } | { quoi: 'neg'; mot: string; /** it goes away again */ sans?: boolean };
/** Who it is, by name: whoever is meant has to be turned into «il», «elles», «nous». */
const NOMS: Record<Sujet, string[]> = {
  je: ['moi'], tu: ['toi'], il: [GUS, MARIN], elle: [LILA, MARGAUX], on: ['on'], nous: [`${GUS} et moi`, `${MARIN} et moi`], vous: [`toi et ${GUS}`, 'vous'], ils: [`${GUS} et ${MARIN}`, `${MARIN} et ${LILA}`], elles: [`${LILA} et ${MARGAUX}`, `${ROMY} et ${LILA}`],
};
const ORDRES: Partial<Record<Sujet, string>> = { tu: GUS, nous: 'toi et moi', vous: 'les amis' };

export function signe(from: Etat, to: Etat, alea: () => number = Math.random): Signe {
  if (from.f !== to.f) return { quoi: 'forme', f: to.f, mot: to.f === 'imper' ? `${POUR[to.s]} … !` : `${FICHES[to.f].mot} …` };
  if (from.s !== to.s) { const all = NOMS[to.s]; return { quoi: 'sujet', mot: to.f === 'imper' ? (ORDRES[to.s] as string) : all[Math.floor(alea() * all.length)] }; }
  return to.n ? { quoi: 'neg', mot: `ne … ${to.n}` } : { quoi: 'neg', mot: `ne … ${from.n}`, sans: true };
}

const prends = <X,>(list: X[], alea: () => number): X => list[Math.min(list.length - 1, Math.floor(alea() * list.length))];
const melee = <X,>(list: X[], alea: () => number): X[] => list.map((x) => [alea(), x] as const).sort(([a], [b]) => a - b).map(([, x]) => x);
export const QUATRE = 4;

/**
 * Four parts on every drum: the right one, the one that was there, and what is most easily taken for it. Three drums
 * of four are 64 sentences, and one of them is right.
 */
export function options(from: Etat, to: Etat, alea: () => number = Math.random): [string[], string[], string[]] {
  const [now, goal] = [rouleaux(from), rouleaux(to)];
  const { v, f, s, n } = to;
  const i = RANG[s];
  const like = (all: string[], at: number): string[] => {
    const out = [goal[at], ...(now[at] === goal[at] ? [] : [now[at]])];
    for (const x of all) if (out.length < QUATRE && x && !out.includes(x)) out.push(x);
    return melee(out, alea);
  };
  // who
  // «toi et moi» is «on» just as well: it is not offered beside «nous»
  const others = melee(SUJETS.filter((x) => RANG[x] !== i && !(s === 'nous' && x === 'on')), alea).map(String);
  const qui = [...(s === 'je' && f !== 'imper' ? [goal[0] === 'je' ? 'j’' : 'je'] : []), ...(f === 'imper' ? [s] : []), ...others];
  // the verb: with another person, in another tense, with the other helper, without its «ne»
  const put = (x: string | null): string => (x ? (n ? ne(x) : x) : '');
  // «Gus, mangeons !» is good French: with an order it is the other forms of the same person that are wrong
  const persons = f === 'imper' ? [] : melee([0, 1, 2, 3, 4, 5].filter((x) => x !== i), alea).map((x) => put(conjuguer(v, f, x)));
  const helper = COMPOSEES.includes(f) ? [put((f === 'pc' ? (v.etre ? AVOIR : ETRE).pres[i] : impfOf(v.etre ? AVOIR : ETRE, i)))] : [];
  const mine = f === 'imper' ? put(v.pres[i]) : '';
  const near = melee(FORMES.filter((x) => x !== f && x !== 'pc' && x !== 'fp' && x !== 'pqp'), alea).map((x) => put(conjuguer(v, x, i)));
  // another tense that would be good French with the same sign is not offered with the right person: one answer, not two
  const both = SOSIES[f].flatMap((x) => [put(conjuguer(v, x, i))]);
  const simple = !COMPOSEES.includes(f) && f !== 'fp';
  const verb = [...helper, mine, persons[0], near[0], persons[1], near[1], ...persons, ...near].filter((x) => x && (x === now[1] || !(simple && both.includes(x))));
  // what follows
  const parts = f === 'fp' || COMPOSEES.includes(f) ? [v.inf, v.pp] : [v.pp, v.inf];
  const accords = v.etre && COMPOSEES.includes(f) ? melee(['', 'e', 's', 'es'], alea).map((x) => v.pp + x).filter((x) => !(s === 'nous' && x === `${v.pp}es`)) : [];
  const end = goal[2] === VIDE ? '' : goal[2].replace(/^(pas|plus|jamais) ?/, '');
  const wrap = (x: string) => (n ? `${n} ${x}` : x);
  const suite = [...(n && end ? [`${end} ${n}`] : []), ...accords.map(wrap), ...parts.map(wrap), ...(n ? [end || VIDE] : [`pas${end ? ` ${end}` : ''}`]), VIDE, 'pas', v.pp, v.inf];
  return [like(qui, 0), like(verb, 1), like(suite, 2)];
}
/** Which other form could be said after the same first word. */
const SOSIES: Record<FormeId, FormeId[]> = { pres: [], pc: ['impf'], fp: ['fut', 'pres'], imper: [], impf: ['pc'], fut: ['fp', 'pres'], cond: ['fut', 'pres'], subj: [], pqp: ['impf', 'pc'] };

/** One jump. `id` names what is learnt by it: this verb, in this form. */
export type Saut = { id: string; de: Etat; a: Etat; signe: Signe; options: [string[], string[], string[]]; juste: Trois; fr: string };
export const idDe = (e: Etat): string => `f:${e.v.inf}:${e.f}`;
export function saut(from: Etat, to: Etat, alea: () => number = Math.random): Saut {
  return { id: idDe(to), de: from, a: to, signe: signe(from, to, alea), options: options(from, to, alea), juste: rouleaux(to), fr: dite(to) };
}
/** Which of the three stand wrong. */
export const erreurs = (x: Saut, trois: Trois): number[] => [0, 1, 2].filter((i) => trois[i] !== x.juste[i]);

/** With its «tu» in front it is a sentence about Gus and no order, and good French all the same. */
const DIT: FormeId[] = ['pres', 'fut', 'impf', 'cond'];
/** Good French, though not the form that was asked for: «Dans cinq minutes, elle finit le gâteau.», «Gus, tu manges les croissants !» That is no mistake. */
export const aussi = (x: Saut, trois: Trois): boolean => x.a.f !== 'cond' && (x.a.f === 'imper' ? DIT : SOSIES[x.a.f]).map((f): Etat => ({ ...x.a, f })).filter(possible).some((e) => rouleaux(e).every((w, i) => w === trois[i]));

/** Without its «ne … pas». */
const affirme = (trois: Trois): string => trois.map((w) => w.replace(/^(ne |n’)/, '').replace(/\b(pas|plus|jamais)\b/, '').replace('j’', 'je').replace(VIDE, '').trim()).join(' ');
/** Why it is as it is: where only the «ne … pas» stood wrong it is about that, and else about the form. */
export function pourquoi(x: Saut, trois: Trois, lang: Lang): string {
  const { f, n } = x.a;
  if (affirme(trois) !== affirme(x.juste)) return FICHES[f].dit[lang === 'de' ? 'de' : 'en'];
  if (!n) return lang === 'de' ? 'Ohne Verneinung fallen beide weg: ne vor dem Verb und das Wort dahinter.' : 'Without the negative both go: ne before the verb and the word behind it.';
  const ex = f === 'imper' ? `ne prends ${n} le métro` : COMPOSEES.includes(f) ? `je n’ai ${n} pris le métro` : f === 'fp' ? `je ne vais ${n} prendre le métro` : `je ne prends ${n} le métro`;
  return lang === 'de' ? `ne und ${n} stehen um das Verb, das sich verändert: ${ex}.` : `ne and ${n} go around the verb that changes: ${ex}.`;
}

/** What it leaves behind when it went wrong: a sentence with a hole, for the other games too. The wrong ones are the same verb with other people. */
export function memo(x: Saut, trois: Trois, lang: Lang): { coquille: Demande['coquille']; regle: Regle } {
  const { a } = x;
  const [qui, mot, suite] = x.juste;
  const w = colle([mot, suite]);
  const i = RANG[a.s];
  // nobody can tell from «Allez, mange !» that «mangeons» was meant: an order is asked for among the forms of one person
  const autres = a.f === 'imper' ? [a.v.pres[i], a.v.inf, impfOf(a.v, i), a.v.fut + ['ai', 'as', 'a', 'ons', 'ez', 'ont'][i]] : [0, 1, 2, 3, 4, 5].filter((k) => k !== i).map((k) => conjuguer(a.v, a.f, k));
  const others = autres.filter((y): y is string => Boolean(y)).map((y) => colle([a.n ? ne(y) : y, suite])).filter((y, i, all) => y !== w && all.indexOf(y) === i);
  // «je a» would give itself away by the letter alone: with «j’» only what begins like that
  const traps = others.filter((y) => a.f === 'imper' || a.s !== 'je' || voyelle(y) === (qui === 'j’'));
  return {
    coquille: {
      fr: x.fr, faux: phrase(a, trois), tr: `${a.v.inf}: ${lang === 'de' ? a.v.de : a.v.en}`, unit: uniteDe(a), titre: titre(a.f, lang),
      a: GRAND(colle([debut(a, qui), qui])), w, b: `${a.v.avec}${a.f === 'imper' ? '\u00a0!' : '.'}`, traps: (traps.length ? traps : others).slice(0, 2),
    },
    regle: { title: titre(a.f, lang), card: { fr: x.fr, tr: '', rule: pourquoi(x, trois, lang), wrong: '', right: '' } },
  };
}
export const titre = (f: FormeId, lang: Lang): string => GRAND(`${FICHES[f].nom.fr}: ${FICHES[f].nom[lang]}`);
const IRREGULIERS = new Set(['être', 'avoir', 'aller', 'faire', 'venir', 'voir', 'pouvoir', 'savoir', 'devoir', 'vouloir', 'tenir', 'courir']);
export const uniteDe = ({ v, f, n }: Pick<Etat, 'v' | 'f' | 'n'>): string =>
  (f === 'pc' ? (n ? 'FR2_A21_PC_NEGATION' : v.etre ? 'FR2_A21_PC_ETRE' : 'FR2_A21_PC_AVOIR') : f === 'fut' && IRREGULIERS.has(v.inf) ? 'FR2_A22_FUTUR_IRREGULAR' : f === 'subj' && v.subj ? 'FR2_B12_SUBJ_IRREGULAR' : FICHES[f].unit);

/** Which forms a rule of the plan is about. */
const REGLES: Array<[RegExp, FormeId]> = [[/_PC_/, 'pc'], [/FUTUR_PROCHE/, 'fp'], [/IMPERATIVE/, 'imper'], [/IMPARFAIT|IMP_VS_PC/, 'impf'], [/FUTUR_(SIMPLE|IRREGULAR)|TEMPORAL_FUTURE/, 'fut'], [/CONDITIONAL$/, 'cond'], [/SUBJ/, 'subj'], [/PLUS_QUE_PARFAIT/, 'pqp'], [/(ER|IR_RE)_VERBS/, 'pres']];
export const formeDe = (unit: string): FormeId | null => REGLES.find(([like]) => like.test(unit))?.[1] ?? null;

export type Niveau = 'A1' | 'A2' | 'B1';
/** So many forms are there from the first roof on; the others open as the round goes on, so everybody can get to all of them. */
const OUVERTES: Record<Niveau, number> = { A1: 3, A2: 6, B1: 9 };
/** After so many right jumps another one opens. */
export const PALIER = 6;
/** So many jumps with one verb, then the next. */
const CHAINE = [4, 6];

/** «Autrefois, nous venions» and «Il faut que nous venions»: nothing to turn, so it is no jump. */
const tourne = (from: Etat, to: Etat): boolean => { const now = rouleaux(from); return rouleaux(to).some((w, i) => w !== now[i]); };

/** Whether it can be turned to somebody else, so that it was wrong before. «Gus, mangeons !» would not have been. */
const autre = (from: Etat, s: Sujet): boolean => RANG[s] !== RANG[from.s] && !(s === 'nous' && from.s === 'on') && !(from.f === 'imper' && (s === 'nous' || from.s === 'nous'));

/** The way over the roofs: which verb, and what changes next. What went wrong comes back a few jumps later. */
export class Parcours {
  private etat: Etat | null = null;
  private reste = 0;
  private verbes: Verbe[];
  private revient: Array<{ inf: string; f: FormeId; dans: number }> = [];
  private readonly faibles: Set<FormeId>;
  private readonly dus: Array<{ inf: string; f: FormeId }>;
  private vus: FormeId[] = [];
  justes = 0;

  constructor(private readonly niveau: Niveau, m: Matiere, private readonly alea: () => number = Math.random) {
    this.verbes = [];
    this.faibles = new Set(m.rules.map((r) => formeDe(r.unit)).filter((f): f is FormeId => Boolean(f)));
    // the shells that are open: this verb, in this form
    this.dus = (m.dus ?? []).filter((id) => id.startsWith('f:')).map((id) => { const [, inf, f] = id.split(':'); return { inf, f: f as FormeId }; }).filter((d) => verbe(d.inf) && FORMES.includes(d.f));
  }

  /** What may be asked by now. A shell opens its own form. */
  get ouvertes(): FormeId[] {
    const n = OUVERTES[this.niveau] + Math.floor(this.justes / PALIER);
    return FORMES.filter((f, i) => i < n || this.dus.some((d) => d.f === f));
  }

  /** The easier verbs lie in front, and each has its turn before one comes again. */
  private suivant(): Verbe {
    if (!this.verbes.length) {
      const pas = 9;
      this.verbes = Array.from({ length: Math.ceil(TOUS.length / pas) }, (_, i) => melee(TOUS.slice(i * pas, (i + 1) * pas), this.alea)).flat();
    }
    const back = this.revient.find((r) => r.dans <= 1) ?? this.revient[0];
    const due = back && back.inf !== this.etat?.v.inf ? back.inf : this.dus.find((d) => d.inf !== this.etat?.v.inf)?.inf;
    const at = Math.max(0, due ? this.verbes.findIndex((v) => v.inf === due) : 0);
    const found = this.verbes.splice(at, 1)[0];
    return due && found.inf !== due ? (verbe(due) as Verbe) : found;
  }

  /** The next verb, as it is said today: from here the first thing changes. Null while there is still something to do with the one before. */
  nouveau(): Etat | null {
    if (this.etat && this.reste > 0) return null;
    const v = this.suivant();
    this.reste = CHAINE[0] + Math.floor(this.alea() * (CHAINE[1] - CHAINE[0] + 1));
    this.vus = ['pres'];
    this.etat = { v, f: 'pres', s: prends(['je', 'tu', 'nous', 'elle'] as Sujet[], this.alea), n: null };
    return this.etat;
  }

  prochain(): Saut {
    const from = this.etat ?? (this.nouveau() as Etat);
    this.reste -= 1;
    this.revient.forEach((r) => { r.dans -= 1; });
    const to = this.change(from);
    this.etat = to;
    this.vus.push(to.f);
    return saut(from, to, this.alea);
  }

  private change(from: Etat): Etat {
    const open = this.ouvertes;
    const formes = (list: readonly FormeId[]) => list.filter((f) => f !== from.f).map((f): Etat => ({ ...from, f, n: from.n && NEGATIONS[f].includes(from.n) ? from.n : null })).filter((e) => (e.n === from.n || from.n === null) && possible(e) && tourne(from, e));
    // first what went wrong with this verb, then the learner's shells
    const back = this.revient.find((r) => r.dans <= 0 && r.inf === from.v.inf && r.f !== from.f);
    if (back) { const [e] = this.vers(from, back.f); if (e) { this.revient = this.revient.filter((r) => r !== back); return e; } }
    const due = this.dus.findIndex((d) => d.inf === from.v.inf && d.f !== from.f);
    if (due >= 0) { const [e] = this.vers(from, this.dus[due].f); if (e) { if (e.f === this.dus[due].f) this.dus.splice(due, 1); return e; } }
    const temps = formes(open);
    // a form that has just opened, or is weak, or has not been there with this verb, comes sooner
    const poids = (e: Etat) => (this.vus.includes(e.f) ? 1 : 4) * (this.faibles.has(e.f) ? 2 : 1) * (e.f === open[open.length - 1] ? 2 : 1) * (e.f === 'pres' ? 0.4 : 1);
    const qui = SUJETS.filter((s) => autre(from, s)).map((s): Etat => ({ ...from, s })).filter(possible);
    const non = (from.n ? [null] : NEGATIONS[from.f].slice(0, this.niveau === 'A1' ? 1 : 3)).map((n): Etat => ({ ...from, n })).filter(possible);
    const roll = this.alea();
    // the first change of a new verb is always the tense: that is the hard part
    if (temps.length && (this.vus.length === 1 || roll < 0.56 || (from.f === 'pres' && roll < 0.8))) {
      const sum = temps.reduce((x, e) => x + poids(e), 0);
      let at = this.alea() * sum;
      return temps.find((e) => { at -= poids(e); return at <= 0; }) ?? temps[temps.length - 1];
    }
    return prends(roll > 0.84 && non.length ? non : qui.length ? qui : temps, this.alea);
  }

  /** One step towards a form: the form itself, or first whoever it can be said of. */
  private vers(from: Etat, f: FormeId): Etat[] {
    const direct: Etat = { ...from, f };
    if (possible(direct) && tourne(from, direct)) return [direct];
    if (from.n) { const oui: Etat = { ...from, n: null }; return possible(oui) ? [oui] : []; }
    return melee(SUJETS.filter((s) => autre(from, s)), this.alea).map((s): Etat => ({ ...from, s })).filter((e) => possible(e) && possible({ ...e, f })).slice(0, 1);
  }

  juste(): void {
    this.justes += 1;
  }

  encore(x: Saut): void {
    const { v: { inf }, f } = x.a;
    if (!this.revient.some((r) => r.inf === inf && r.f === f)) this.revient.push({ inf, f, dans: 2 });
    // the verb stays until it has been put right
    if (this.reste < 3) this.reste = 3;
  }
}
