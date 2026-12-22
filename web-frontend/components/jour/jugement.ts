/**
 * Le jour · reading what somebody typed. The same rules as the server's one judge
 * (`app/services/answer_acceptance.py`), so the phone can answer at once and the server agrees:
 * capitals, punctuation and quotes never count; a missing accent or one slip of the finger is
 * forgiven and named; another form, another word or the wrong article is wrong.
 * `tests/fixtures/jour_grading.json` holds both to the same answers.
 */
import soft from './doux.json';

export type Jugement = {
  ok: boolean;
  /** what to say about it, right or wrong */
  note?: 'accent' | 'typo' | 'gender';
  /** the word as it is written */
  word?: string;
};
export type Regles = { strict?: boolean; gender?: string | null; article?: boolean };

export const fold = (text: string): string =>
  text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[‘’‚‛′´`ʹʻʼʽ]/g, "'")
    .replace(/[“”„‟″«»‹›"]/g, ' ')
    .replace(/[‐‑‒–—−]/g, '-')
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/[.,;:!?…()[\]/]+/g, ' ')
    .replace(/'\s+/g, "'")
    .replace(/\s*-\s*/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[-' ]+|[-' ]+$/g, '');

export const bare = (text: string): string => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Words that are another word without their accent. */
const TWINS = new Set(
  ('a à ou où la là du dû sur sûr sure sûre des dès mur mûr mure mûre tache tâche pecher pêcher pécher jeune jeûne cote côte côté coté roder rôder foret forêt mais maïs çà '
    + 'eut eût fut fût notre nôtre votre vôtre crue crûe age âge ai aï es ès interne interné marche marché peche pêche pèche prés près pres rue rué').split(' '),
);
/** Endings that make another form of the same word: never a slip. */
const ENDINGS = new Set(
  ('|e|s|es|x|t|d|nt|ent|ons|ez|ais|ait|ions|iez|aient|ai|as|a|ames|ates|erent|rai|ras|ra|rons|rez|ront|rais|rait|rions|riez|raient|er|ir|re|oir|ee|ees|i|ie|is|ies|u|ue|us|ues|ant'
    + '|eons|eais|eait|eant|le|lle|lles|les|ne|nne|nnes|nes|ve|ves|f|fs|se|ses|euse|euses|eur|eurs|rice|rices|eux|al|aux|ale|ales|ere|eres|ier|iers|iere|ieres').split('|'),
);
const SOFT = new Set(soft as string[]);

/** Is this accent grammar or meaning («mangé» / «mange», «où» / «ou»), not spelling («clé» / «cle»)? */
function accentCounts(got: string, want: string): boolean {
  if (TWINS.has(got) || TWINS.has(want)) return true;
  const end = /(ées|és|ée|é)$/.exec(want)?.[1];
  return Boolean(end) && !SOFT.has(want) && !SOFT.has(want.replace(/s$/, '')) && !got.endsWith(end as string);
}

/** One letter too many, too few, wrong or swapped. */
function oneOff(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < Math.min(a.length, b.length) && a[i] === b[i]) i += 1;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return a.length < b.length ? a.slice(i) === b.slice(i + 1) : a.slice(i + 1) === b.slice(i);
}

function otherForm(a: string, b: string): boolean {
  let i = 0;
  while (i < Math.min(a.length, b.length) && a[i] === b[i]) i += 1;
  for (let cut = i; cut >= Math.max(i - 3, 1); cut -= 1) if (ENDINGS.has(a.slice(cut)) && ENDINGS.has(b.slice(cut))) return true;
  return false;
}

const slip = (got: string, want: string): boolean => {
  const [a, b] = [bare(got), bare(want)];
  return b.length >= 5 && !/['-]/.test(b) && oneOff(a, b) && !otherForm(a, b);
};

function against(said: string, key: string, strict: boolean): Jugement {
  if (said === key) return { ok: true };
  if (said.split("'").length < key.split("'").length) {
    // «s il vous plait»: the apostrophe typed as a space
    const [a, b] = [said, key].map((x) => x.replace(/'/g, ' '));
    if (a.split(' ').length === b.split(' ').length) {
      const loose = against(a, b, strict);
      if (loose.ok) return loose;
    }
  }
  const got = said.split(' ');
  const want = key.split(' ');
  if (got.length !== want.length) return { ok: false };
  const accents = got.map((g, i) => [g, want[i]]).filter(([g, w]) => g !== w && bare(g) === bare(w));
  const wrong = got.map((g, i) => [g, want[i]]).filter(([g, w]) => bare(g) !== bare(w));
  const hard = accents.find(([g, w]) => accentCounts(g, w)) ?? (strict ? accents[0] : undefined);
  if (wrong.length === 0) return { ok: !hard, note: 'accent', word: (hard ?? accents[0])[1] };
  if (wrong.length === 1 && slip(wrong[0][0], wrong[0][1])) return { ok: !hard, note: 'typo', word: wrong[0][1] };
  return { ok: false };
}

const ARTICLE = /^(l'|les |le |la |une |un |des )(?=\S)/;
const GENDER: Record<string, string> = { 'le ': 'm', 'un ': 'm', 'la ': 'f', 'une ': 'f' };

/** The best reading of `text` over everything that is accepted. */
export function juger(text: string, accepted: string[], { strict = false, gender = null, article = false }: Regles = {}): Jugement {
  const said = fold(text);
  if (!said) return { ok: false };
  let best: Jugement | null = null;
  const take = (j: Jugement) => {
    const rank = (x: Jugement) => (x.ok ? (x.note ? 2 : 3) : x.note ? 1 : 0);
    if (!best || rank(j) > rank(best)) best = j;
  };
  for (const key of accepted.map(fold)) {
    take(against(said, key, strict));
    if (!article) continue;
    const mine = ARTICLE.exec(said)?.[1];
    const theirs = ARTICLE.exec(key)?.[1];
    const noun = against(said.replace(ARTICLE, ''), key.replace(ARTICLE, ''), strict);
    const [a, b] = [mine && GENDER[mine], (theirs && GENDER[theirs]) || gender];
    take(noun.ok && a && b && a !== b ? { ok: false, note: 'gender' } : noun);
  }
  return best ?? { ok: false };
}
