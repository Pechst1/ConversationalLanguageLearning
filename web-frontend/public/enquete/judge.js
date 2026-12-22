// What does the learner's sentence mean? That is the only question asked here.
//
// The story is written by hand (story.js). The judge picks which of the listed intents a sentence
// expresses, so a clumsy sentence that means the right thing works exactly as well as a perfect one.
// Where the page can ask Claude it does; everywhere else the word patterns in story.js decide.

let sample = null;
let refused = false; // the player said no: do not ask again
let answered = false;
let restUntil = 0;
const ready = (async () => {
  try { sample = window.claude?.use ? await window.claude.use('sample') : null; } catch { sample = null; }
  if (sample) dispatchEvent(new Event('claude-ready'));
})();
export const asksClaude = () => !!sample && !refused;

/** Lower case, no accents, straight apostrophes: what the patterns in story.js are written against. */
export const norm = (text) => String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[’‘`´]/g, "'").replace(/œ/g, 'oe').replace(/\s+/g, ' ')
  .replace(/\b([cdjlmnst]|qu) (?=[aeiouy])/g, "$1'").trim();

export const words = (text) => norm(text).match(/[a-z0-9]+/g) || [];

/** The offline reading: patterns only, no correction. */
export function local(conv, text) {
  const n = norm(text);
  const hits = conv.intents.filter((i) => i.kw.some((re) => re.test(n)));
  hits.sort((a, b) => Math.sign(b.score ?? 0) - Math.sign(a.score ?? 0));
  return { ids: hits.slice(0, conv.facts ? 3 : 2).map((i) => i.id), fits: true, line: null, better: null, why: null,
    french: /[a-z]{2}/.test(n), by: 'patterns' };
}

export function prompt(conv, text, log, lang) {
  const list = conv.intents.map((i) => `- ${i.id}: the learner ${i.desc}. Written reply: ${i.lines.filter((l) => l.who !== 'recit').map((l) => l.fr).join(' ') || '(a gesture)'}`);
  return [
    'You read one sentence by a beginner learner of French (A2) inside an interactive story, and say what it means. The story is already written; you never add to it.',
    `Situation: ${conv.situation}`,
    'Last lines:', ...log.slice(-6).map((l) => `${l.who}: ${l.fr}`),
    `The learner now writes: ${JSON.stringify(text)}`,
    'Possible meanings:', ...list,
    'Answer with JSON only: {"ids": [], "fits": true, "line": "", "better": null, "why": null, "french": true}',
    `- "ids": the meanings the sentence really expresses, most important first, at most ${conv.facts ? 3 : 2}. Read for meaning: ignore spelling, accents, grammar and word order. Only what is said, not what might be hinted. Empty if none fits.`,
    '- "fits": true if the written reply of the first id is a sensible answer to exactly this sentence.',
    `- "line": one short reply by ${conv.who} to what was actually said, at most 12 words, simple spoken French, in character. No new facts about the plot. No adjective or participle that agrees with the learner. ${conv.secret}`,
    `- "better": null for almost every sentence that a French person would accept in conversation. Only if there is a real mistake (wrong verb form, wrong word, missing word, wrong preposition, wrong gender) give the sentence again with that mistake repaired and every other word left as it is. Never improve the style, add information or explain who is meant. Missing accents, commas and full stops are not mistakes, but write them correctly in the repaired sentence.${conv.vous ? ' The learner says vous.' : ''}`,
    `- "why": null if better is null. Otherwise what was wrong, in at most 12 words, in ${lang === 'de' ? 'German, addressing the learner as du' : 'English'}, naming the wrong and the right form.`,
    '- "french": false only if the sentence is not an attempt at French at all.',
  ].join('\n');
}

/** A correction that only touches accents, commas or capitals is not worth the learner's time. */
export function fix(text, r) {
  const better = clean(r?.better, 300);
  if (!better || words(better).join(' ') === words(text).join(' ')) return { better: null, why: null };
  return { better, why: clean(r?.why, 200) };
}

const clean = (v, max) => (typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : null);

/** Read one sentence. Never throws; without an answer in time, the patterns decide. */
export async function read(conv, text, log, lang) {
  const fallback = local(conv, text);
  await Promise.race([ready, new Promise((r) => setTimeout(r, 1500))]);
  if (!sample || refused || Date.now() < restUntil) return fallback;
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), answered ? 20000 : 120000); // the first call waits for the player's permission
  try {
    const r = await sample.json(prompt(conv, text, log, lang), { modelTier: 'default', cache: false, signal: stop.signal });
    answered = true;
    const known = new Set(conv.intents.map((i) => i.id));
    return {
      ids: (Array.isArray(r?.ids) ? r.ids : []).filter((id) => known.has(id)).slice(0, 3),
      fits: r?.fits !== false, line: clean(r?.line, 120), ...fix(text, r),
      french: r?.french !== false, by: 'claude',
    };
  } catch (e) {
    if (e?.code === 'not_granted') refused = true;
    if (e?.code === 'rate_limited') restUntil = Date.now() + 60000;
    return fallback;
  } finally { clearTimeout(timer); }
}
