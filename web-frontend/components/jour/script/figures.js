/* Le jour · reading a French line the way the figure book needs it: which numbers and dates are in it, whom it
 * speaks to, and whether it says tu or vous. Only for the tests and `scripts/jour-figures.mjs`; the app never loads it. */
const UNITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const TENS = { vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, 'quatre-vingt': 80, 'quatre-vingts': 80 };
const RANKS = ['', 'premier', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième'];

const NUMBERS = new Map(UNITS.map((w, i) => [w, i]));
NUMBERS.set('une', 1);
RANKS.forEach((w, i) => { if (w) NUMBERS.set(w, i); });
for (const [w, v] of Object.entries(TENS)) {
  NUMBERS.set(w, v);
  const top = v === 60 || v === 80 ? 19 : 9;
  for (let i = 1; i <= top; i += 1) NUMBERS.set(`${w}${(i === 1 || i === 11) && v !== 80 ? '-et-' : '-'}${UNITS[i]}`, v + i);
}

/** «quatre-vingt-dix-sept mille euros» → 97000; «au troisième» → 3; «1971» → 1971. */
const chiffre = (text) => {
  let total = 0;
  let part = null;
  for (const w of text.toLowerCase().replace(/ et (?=une?\b|onze\b)/g, '-et-').split(/[^\wà-ÿ-]+/)) {
    if (/^\d+$/.test(w)) part = Number(w);
    else if (w === 'mille') { total += (part ?? 1) * 1000; part = null; } else if (/^cents?$/.test(w)) part = (part ?? 1) * 100;
    else if (NUMBERS.has(w)) part = (part ?? 0) + NUMBERS.get(w);
    else if (part !== null || total) break;
  }
  return total + (part ?? 0);
};

const N = `(?:\\d+|${[...NUMBERS.keys(), 'mille', 'cent', 'cents'].sort((a, b) => b.length - a.length).join('|')})`;
const MONTHS = 'janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre';
const CLAIMS = [
  // how long, how many, how much: whatever can contradict another line
  `(?:${N}[ -])*${N} (?:ans|mois|semaines|mille euros|euros|étages|enfants|anniversaires|portraits|lettres)`,
  '1[5-9]\\d\\d|20\\d\\d',
  `(?:${RANKS.slice(1).join('|')}) étage`,
  `(?:au|le) (?:${RANKS.slice(2).join('|')})(?=[,.?!])`,
  MONTHS,
  'au printemps|en été|en automne|hiver',
].map((x) => new RegExp(`(?<![\\wà-ÿ])(?:${x})(?![\\wà-ÿ])`, 'gi'));

/** The numbers, dates and floors in a line that have to be true. */
const dits = (fr) => {
  const out = [];
  let rest = fr;
  for (const re of CLAIMS) rest = rest.replace(re, (m) => { out.push(m.toLowerCase()); return ' '; });
  return out;
};

const L = '[\\wà-ÿœ]';
/** The `words` of the book as a pattern; its `\b` knows that «à» and «ê» are letters. */
const motif = (words) => new RegExp(words.replaceAll('\\b', `(?:(?<!${L})(?=${L})|(?<=${L})(?!${L}))`), 'iu');

/** What somebody quotes is not how they speak. */
const own = (fr) => fr.replace(/«[^»]*»/g, ' ');
const tutoie = (fr) => /(?<![\wà-ÿ])(?:tu|toi|ton|ta|tes|te)(?![\wà-ÿ])|(?<![\wà-ÿ])t’/i.test(own(fr));
const vouvoie = (fr) => /(?<![\wà-ÿ])(?:vous|votre|vos)(?![\wà-ÿ])/i.test(own(fr));

const NAMES = { marchand: 'monsieur marchand|grand-père', lucien: 'lucien|monsieur aubry' };
/** Whom a line calls by name: «Camille, mes chaussures !», «Il est dix heures, grand-père.» */
const vu = (fr, people, who) => {
  const text = own(fr).toLowerCase();
  return Object.keys(people).find((id) => {
    if (id === who) return false;
    const name = who === 'lila' && id === 'lucien' ? 'lucien|grand-père' : who === 'lila' && id === 'marchand' ? 'monsieur marchand' : NAMES[id] ?? id;
    return new RegExp(`(?:^|[.!?…] *)(?:${name}) ?[,?!…]|^(?:${name})\\. |, (?:${name}) ?[.?!…,]`).test(text);
  }) ?? null;
};

const cell = (x) => String(x ?? '–').replaceAll('|', '/').replace(/\s+/g, ' ');
const table = (head, rows) => [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)].join('\n');

/** The book as tables, for `docs/story/figuren.md`. */
const tableau = ({ now, people, events, next_recording: next }) => {
  const all = Object.values(people);
  const name = (id) => people[id].name;
  const tie = (p) => [p.mother && `mother: ${name(p.mother)}`, p.father && `father: ${name(p.father)}`, p.grandfather && `grandfather: ${name(p.grandfather)}`, p.grandmother && `grandmother: ${name(p.grandmother)}`, p.daughter && `daughter: ${name(p.daughter)}`].filter(Boolean).join(', ');
  const pronouns = (p) => [`the learner: ${p.to_learner}`, ...Object.entries(p.to ?? {}).map(([id, how]) => `${id === '*' ? 'everybody else' : name(id)}: ${how}`)].join('; ');
  const alive = all.filter((p) => p.to_learner);
  return [
    `### Age, family, work (in ${now})`,
    table(['Who', 'Age', 'Born', 'Family', 'Work'], all.map((p) => [`**${p.name}**`, p.dead ? `died ${p.dead}` : p.to_learner ? now - p.born : 'long dead', p.born, tie(p) || '–', p.full_name ? `${p.full_name} ${p.work}` : p.work])),
    '### What drives them',
    table(['Who', 'Wants', 'Hurts', 'Changes in episode'], alive.map((p) => [`**${p.name}**`, p.wants, p.hurts, p.changes])),
    '### What makes them funny, and different from the next one',
    table(['Who', 'Funny', 'Not to be confused', 'Habit', 'Never', 'Until'], alive.map((p) => [`**${p.name}**`, p.funny, p.not_like, p.habit.what, p.law.what, p.law.breaks ?? 'always'])),
    '### Tu and vous',
    table(['Who', 'Says'], alive.map((p) => [`**${p.name}**`, pronouns(p)])),
    '### What happened when',
    table(['When', 'What'], Object.values(events).map((e) => [e.month ? `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][e.month - 1]} ${e.year}` : e.year, e.what])),
    '### Lines for the next recording',
    'Nothing here is in the app. Each needs a new recording and the owner\'s yes.',
    table(['Episode', 'Who', 'Now', 'Then', 'Why'], next.map((x) => [x.where, x.who === 'toi' ? 'the learner' : name(x.who), x.now ?? '(new)', x.then, x.why])),
  ].join('\n\n');
};
const DEBUT = '<!-- written by web-frontend/scripts/jour-figures.mjs from app/data/jour/figures.json: change the book, not this -->';
/** The document with its tables brought up to date. */
const feuille = (text, book) => `${text.split(DEBUT)[0]}${DEBUT}\n\n${tableau(book)}\n`;

module.exports = { chiffre, dits, feuille, motif, own, tutoie, vouvoie, vu };
