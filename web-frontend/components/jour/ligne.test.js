/* Le jour · the end of a day and what a right answer is worth: the line to the next level, what is said about today,
 * and which answers are felt more than others.
 *   node --test components/jour/ligne.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');

require('../../node_modules/sucrase/register/ts');
require('../../node_modules/sucrase/register/tsx');
const ROOT = path.resolve(__dirname, '../..');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  return originalResolve.call(this, request.startsWith('@/') ? path.join(ROOT, request.slice(2)) : request, ...rest);
};
const React = require(path.join(ROOT, 'node_modules/react'));
global.React = React;
const { renderToStaticMarkup } = require(path.join(ROOT, 'node_modules/react-dom/server'));
const { Avance, arrive, halt } = require('./Ligne.tsx');
const { Stand } = require('./Stand.tsx');
const { mots } = require('./mots.ts');
const { Cran, Pratique } = require('./pratique.ts');
const { Regie } = require('./regie.ts');
const { enSerie } = require('./sounds.ts');

const LINE = { at: 1.4, stops: 10, from: 1.2, next_days: 4, weeks: [10, 16] };
const known = (line = LINE, today = {}, over = {}) => ({
  level: { band: 'A2.1', next: 'A2.2', percent: 12, words: { known: 47, required: 377 }, rules: { held: 3, required: 17, total: 20 }, exam: { state: 'locked', retry_on: null, tasks: 12, pass: 9 }, line, ...over },
  today: today && { met: 12, nailed: [], rule: null, ...today },
  words: { nailed: 7, understood: 34, shaky: 12, due_now: 0, due_tomorrow: 14, nailed_list: [], understood_list: [], shaky_list: [] },
  rules: { nailed: 3, shaky: 5, nailed_list: [], shaky_list: [], steps: [] }, check: null, streak: { days: 5, today: true },
});
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const end = (bilan, props = {}) => renderToStaticMarkup(React.createElement(Avance, { bilan, lang: 'de', onLeave: () => {}, onStand: () => {}, ...props }));

test('a stop counts when it is reached, not before', () => {
  assert.deepEqual([halt(0), halt(1.99), halt(2), halt(9)], [0, 1, 2, 9]);
  assert.equal(arrive({ ...LINE, from: 1.9, at: 2.1 }), 2);
  assert.equal(arrive(LINE), null);
  assert.equal(arrive({ ...LINE, from: null, at: 2.1 }), null, 'nobody is congratulated on what they had before the line was there');
  assert.equal(arrive({ ...LINE, from: 2.1, at: 1.9 }), null);
});

test('the end of a day says where somebody is, how far the next stop is, and when the level comes', () => {
  const said = text(end(known()));
  assert.match(said, /Dein Weg zu A2\.2/);
  assert.match(said, /Noch etwa 4 Tage bis zum nächsten Halt/);
  assert.match(said, /A2\.2 schaffst du in etwa 10 bis 16 Wochen/);
  assert.match(text(end(known({ ...LINE, from: 0.9, at: 1.1 }))), /Halt 1 erreicht!/);
  assert.match(text(end(known({ ...LINE, next_days: 1 }))), /Noch ein, zwei Tage/, 'tomorrow is not promised');
  assert.match(text(end(known({ ...LINE, from: 1.4 }))), /Heute hast du gefestigt, was du schon kannst/, 'a day without a step is not a day for nothing');
  assert.doesNotMatch(text(end(known({ ...LINE, from: 1.4 }, null))), /gefestigt/, 'nothing is said about a day the server has not seen');
  assert.doesNotMatch(text(end(known({ ...LINE, weeks: null, next_days: null }))), /Wochen|Tage/, 'what nobody can know is not said');
});

test('at most three things are told of a day, the best first', () => {
  const words = ['la clé', 'partout', 'ailleurs', 'devenir'].map((fr) => ({ fr, tr: fr }));
  const html = end(known(LINE, { nailed: words, rule: { title: 'avoir', done: 1, steps: 3 } }), { first: { right: 4, asked: 5 } });
  assert.equal((html.match(/<li/g) ?? []).length, 3);
  assert.match(text(html), /la clé, partout, ailleurs .*1 weiteres sitzen jetzt.*avoir.*12 neue Wörter/);
  assert.equal((html.match(/data-f="true"/g) ?? []).length, 1, 'one of three steps');
  assert.doesNotMatch(text(html), /auf Anhieb/);
  assert.match(text(end(known(LINE, { met: 0 }), { first: { right: 4, asked: 5 } })), /4 von 5 auf Anhieb richtig/);
  assert.doesNotMatch(end(known(LINE, { met: 0 })), /<li/, 'and nothing is made up');
});

test('«where you stand» says in one line what today was, with the count the end of the day gave', () => {
  const stand = (today, lang = 'de') => text(renderToStaticMarkup(React.createElement(Stand, { bilan: known(LINE, today), lang, onLeave: () => {} })));
  const day = { cards: 14, right: 5, asked: 6, met: 3 };
  assert.match(stand(day), /Heute: 14 Karten, 5 von 6 Fragen auf Anhieb richtig, 3 neue Wörter\./);
  assert.match(stand(day, 'en'), /Today: 14 cards, 5 of 6 questions right first time, 3 new words\./);
  assert.match(stand({ cards: 1, right: 1, asked: 1, met: 0 }), /Heute: eine Karte, 1 von 1 Frage auf Anhieb richtig\./);
  assert.doesNotMatch(stand(null), /Heute:/, 'nothing was answered');
  assert.doesNotMatch(stand({ cards: 0, right: 0, asked: 0, met: 0 }), /Heute:/);
  assert.match(text(end(known(LINE, day), { first: { right: 1, asked: 2 } })), /5 von 6 auf Anhieb/);
});

test('there is one thing to do: go home, or to the exam once it is there', () => {
  assert.equal((end(known()).match(/class="jr-go"/g) ?? []).length, 1);
  const ready = known({ ...LINE, at: 9, from: 8.8, next_days: null, weeks: null }, {}, { exam: { state: 'ready', retry_on: null, tasks: 12, pass: 9 } });
  const html = end(ready, { onExam: () => {} });
  assert.match(html, /class="jr-go">Zur Prüfung<.*class="jr-calme">Fertig</);
  assert.match(text(html), /Halt 9 erreicht!/);
});

test('without a net, and from a server that knows no line, the page still ends the day', () => {
  assert.match(end(null), /Fertig/);
  const old = known(undefined);
  delete old.level.line;
  delete old.today;
  assert.match(text(end(old, { first: { right: 4, asked: 5 } })), /4 von 5.*14 .*Fertig/);
  assert.match(renderToStaticMarkup(React.createElement(Stand, { bilan: old, lang: 'de', onLeave: () => {} })), /12 %/, 'the percent stays where there is no line');
  const page = renderToStaticMarkup(React.createElement(Stand, { bilan: known(), lang: 'de', onLeave: () => {} }));
  assert.match(page, /jr-trajet/);
  assert.doesNotMatch(text(page), /12 %/);
});

test('a time is said the way people say it', () => {
  const { levelIn } = mots('de');
  assert.match(levelIn('A2.2', 1, 1), /einer Woche/);
  assert.match(levelIn('A2.2', 6, 6), /6 Wochen/);
  assert.match(levelIn('A2.2', 9, 14), /9 bis 14 Wochen/);
  assert.match(levelIn('A2.2', 33, 50), /8 bis 11 Monaten/);
  assert.match(mots('en').levelIn('A2.2', 33, 50), /8 to 11 months/);
});

// -- what a right answer is worth -----------------------------------------------------

const settle = () => new Promise((done) => { setTimeout(done, 5); });
const word = (over) => ({ id: 'm', word_id: 1, fr: 'clé', tr: 'Schlüssel', show: 'la clé', gender: 'f', accept: ['clé'], kind: 'due', ask: 'type', ...over });

test('a word written right shows which of its three days this is', () => {
  const answer = (carte, given) => { const p = new Pratique({ id: 'r', words: [carte], check: [], rules: [], answers: {} }, { cran: new Cran() }); p.next(); return p.answer(given); };
  assert.equal(answer(word({ days: 0 }), 'clé').jour, 1);
  assert.equal(answer(word({ days: 2 }), 'la clé').jour, 3);
  assert.equal(answer(word({ days: 3 }), 'clé').jour, 3, 'three are three');
  assert.equal(answer(word({ days: 1 }), 'gare').jour, undefined);
  assert.equal(answer(word({}), 'clé').jour, undefined, 'a server from before does not say');
});

/** One word to write, then the end: what was shown, what was heard, and how long it stood. */
async function wrote(carte, given, aloud) {
  const heard = [];
  const waited = [];
  const [asked, uttered] = [[], []];
  let hushed = 0;
  const shot = { place: 'zinc', cast: [{ who: 'gus', x: 100 }] };
  const ronde = { id: 'r', words: [carte], check: [], rules: [], answers: {} };
  const regie = new Regie({ n: 4, title: {}, cover: { shot }, hook: { who: 'gus', fr: 'À demain.', de: '', en: '' }, learn: { words: [], rules: [] }, steps: [{ do: 'prep', shot }] }, {
    say: async () => undefined, hush: () => { hushed += 1; }, wait: async (ms) => { waited.push(ms); if (regie.view.verdict) shown = regie.view.verdict; },
    sound: { right: (n, fort) => heard.push(fort ? 'fort' : 'right'), wrong: () => heard.push('wrong'), found: () => undefined, end: () => undefined, nailed: () => heard.push('nailed') },
    chosen: {}, choose: () => undefined, practice: async () => new Pratique(ronde, { cran: new Cran() }),
    prepare: (mots) => asked.push(...mots), utter: async (fr, mot) => { uttered.push([fr, Boolean(mot)]); },
  });
  let shown = null;
  void regie.play();
  for (let i = 0; i < 40 && !regie.reply; i += 1) await settle();
  regie.answer(given, aloud);
  await settle();
  return { shown: shown ?? regie.view.verdict, heard, waited, asked, uttered, regie, hushed: () => hushed };
}

test('a word that was answered is heard in the voice that was bought for it, and one with its article as before', async () => {
  const alone = await wrote(word({ fr: 'vendre', show: 'vendre', accept: ['vendre'] }), 'vendre');
  assert.deepEqual([alone.asked, alone.uttered], [['vendre'], [['vendre', true]]]);
  const noun = await wrote(word({}), 'clé');
  assert.deepEqual([noun.asked, noun.uttered], [[], [['la clé', false]]]);
});

test('a word that went wrong is asked for before it comes back as a card', async () => {
  const { regie, asked, hushed } = await wrote(word({}), 'gare');
  assert.deepEqual(asked, ['clé'], 'while the learner reads what was wrong');
  const before = hushed();
  regie.next();
  await settle();
  assert.equal(regie.view.ex.kind, 'carte');
  assert.ok(hushed() > before, 'and the word that was heard does not go on over it');
});

test('a card that is swiped away takes its word along', async () => {
  const { regie, hushed } = await wrote(word({ ask: undefined }), 'again');
  assert.equal(regie.view.ex.kind, 'carte');
  assert.ok(regie.view.ex.again && hushed() > 0, 'or it would be said over the next card, which asks for it');
});

test('a card says its word in the voice that was bought', () => {
  const { Paquet } = require('./Cartes.tsx');
  const { MOT } = require('./voice.ts');
  const { useEffect } = React;
  const said = [];
  // what a drawing does once it is on the screen
  React.useEffect = (then) => { then(); };
  try {
    const draw = (front) => renderToStaticMarkup(React.createElement(Paquet, { ex: { kind: 'carte', carte: word({}), front, left: 1, n: 0, again: false }, lang: 'de', answer() {}, speak: (...what) => said.push(what) }));
    draw('fr');
    draw('tr');
  } finally { React.useEffect = useEffect; }
  assert.deepEqual(said, [[{ who: 'toi', fr: 'clé' }, MOT]], 'and not before it can be seen');
  // the screen hands that on: without it every word was bought and none of them heard (December 2026)
  const screen = require('node:fs').readFileSync(path.join(__dirname, 'Jour.tsx'), 'utf8');
  for (const handed of ['dire(l.fr, how)', 'dire(fr, mot ? MOT : undefined)', 'mots.forEach(prepare)']) assert.ok(screen.includes(handed), handed);
});

test('what was written or said by oneself is felt more, and the third day most', async () => {
  const second = await wrote(word({ days: 1 }), 'clé');
  assert.deepEqual([second.shown.fort, second.shown.mot, second.heard[0]], ['main', { fr: 'la clé', jour: 2 }, 'fort']);
  assert.equal((await wrote(word({ days: 1 }), 'clé', true)).shown.fort, 'voix');
  const third = await wrote(word({ days: 2 }), 'clé');
  assert.deepEqual([third.shown.mot.jour, third.heard[0]], [3, 'nailed']);
  assert.ok(Math.max(...third.waited) <= 1700, 'and the session is not held up by it');
  const missed = await wrote(word({ days: 2 }), 'gare');
  assert.deepEqual([missed.shown.fort, missed.shown.mot, missed.heard[0]], [undefined, undefined, 'wrong']);
});

test('every fifth right answer in a row is one to notice', () => {
  assert.deepEqual([0, 1, 4, 5, 6, 10].map(enSerie), [false, false, false, true, false, true]);
});
