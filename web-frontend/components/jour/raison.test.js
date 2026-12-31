/* Le jour · what is said when something went wrong: both sentences, the place, and a reason that is about it.
 *   node --test components/jour/raison.test.js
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
const { Verdict } = require('./Jour.tsx');
const { Cran, FAUX, JUSTE, Pratique, sentenceOf } = require('./pratique.ts');
const { compare, concerne, ecarts, voisine } = require('./reprise.ts');
const { flat } = require('./engine.ts');
const { fold } = require('./jugement.ts');
const { Regie } = require('./regie.ts');
const { JOURS, JOURS_B1 } = require('./script/index.ts');
const drills = require('./script/drills.json');

const RULE = 'avoir + Partizip.';
const phrase = (over) => ({
  id: 'r:1', concept_id: 1, a: 'La semaine dernière,', w: 'nous avons goûté', b: 'la tarte de Margaux.', fr: 'La semaine dernière, nous avons goûté la tarte de Margaux.', tr: '…',
  traps: ['nous sommes goûtés', 'nous avons goûter'], spare: [], wrong: 'La semaine dernière, nous sommes goûtés la tarte de Margaux.', fill: ['nous avons goûté', 'on a goûté'],
  accept: ['La semaine dernière, nous avons goûté la tarte de Margaux.', 'La semaine dernière, on a goûté la tarte de Margaux.', 'Nous avons goûté la tarte de Margaux la semaine dernière.'], strict: false, why: RULE, ...over,
});
/** One sentence of a rule, asked in one way and answered. */
const ask = (format, given, over = {}, card = null) => {
  const p = new Pratique({ id: 'r', words: [], check: [], answers: {}, rules: [{ concept_id: 1, role: 'today', is_new: false, rung: 3, title: 'x', card, items: [{ ...phrase(over), format }] }] }, { cran: new Cran() });
  const q = p.next();
  assert.equal(q.format, format);
  return p.answer(given);
};
const panel = (verdict) => renderToStaticMarkup(React.createElement(Verdict, { regie: { view: { verdict, streak: 0, turn: 1, tour: 0 }, next: () => {} }, lang: 'de' }));
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('a sentence put together wrongly is laid beside the right one, with the reason of its rule', () => {
  const v = ask('tiles', 'La semaine dernière nous avons goûter la tarte de Margaux');
  assert.deepEqual([v.ok, v.why, v.was], [false, RULE, 'La semaine dernière nous avons goûter la tarte de Margaux']);
  const html = panel({ ok: false, answer: { fr: v.fr, de: v.tr }, was: v.was, raison: v.why });
  assert.match(html, /<b>goûté<\/b>/);
  assert.match(html, /<s>goûter<\/s>/);
  assert.match(html, /avoir \+ Partizip/);
});

test('it is compared with the right sentence that is closest to it', () => {
  assert.match(ask('tiles', 'La semaine dernière on a goûter la tarte de Margaux').fr, /on a goûté/);
  assert.match(ask('tiles', 'Nous avons goûter la tarte de Margaux la semaine dernière').fr, /^Nous avons goûté/);
  assert.equal(ask('tiles', 'La tarte').fr, phrase().fr);
  assert.equal(voisine('x', ['a b', 'c d']), 'a b', 'where none is closer, the first');
});

test('a slip outside the rule is marked and not explained with the rule', () => {
  const v = ask('tiles', 'La semaine dernière nous avons goûté le tarte de Margaux');
  assert.equal(v.why, undefined);
  assert.deepEqual(ecarts(v.fr, v.was), ['la']);
});

test('a gap, a choice and a judgement say why as well, and what stood there is not put into the learner’s mouth', () => {
  const chosen = ask('choose', 'nous sommes goûtés');
  assert.deepEqual([chosen.was, chosen.why], ['La semaine dernière, nous sommes goûtés la tarte de Margaux.', RULE]);
  const lie = ask('judge', JUSTE, { lie: true });
  assert.deepEqual([lie.montre, lie.was, lie.why], [true, phrase().wrong, RULE]);
  assert.match(text(panel({ ok: false, answer: { fr: lie.fr }, was: lie.was, montre: true, raison: lie.why })), /Da stand:/);
  const fine = ask('judge', FAUX);
  assert.deepEqual([fine.intact, fine.was, fine.why], [true, undefined, RULE]);
  assert.match(text(panel({ ok: false, intact: true, answer: { fr: fine.fr }, raison: fine.why })), /Der Satz war richtig:/);
  assert.equal(ask('tiles', '').was, undefined, 'nothing was said');
  assert.equal(ask('tiles', '').why, RULE);
});

test('a trap with a reason of its own says that one; a sentence without any has the rule’s card', () => {
  assert.equal(ask('choose', 'nous avons goûter', { because: { 'nous avons goûter': 'Das ist die Grundform.' } }).why, 'Das ist die Grundform.');
  assert.equal(ask('choose', 'nous sommes goûtés', { because: { 'nous avons goûter': 'Das ist die Grundform.' } }).why, RULE);
  assert.equal(ask('choose', 'nous sommes goûtés', { why: undefined }, { rule: 'Die Karte.', fr: '', tr: '', wrong: '', right: '' }).why, 'Die Karte.');
});

test('a right answer has nothing to explain, and what counts for nothing is not called wrong', () => {
  const v = ask('tiles', phrase().fr);
  assert.deepEqual([v.ok, v.was, v.why], [true, undefined, undefined]);
  assert.equal(ask('tiles', 'Nous avons goûté la tarte de Margaux la semaine dernière').ok, true, 'the time may stand at the end');
});

test('every trap of every rule of the season has its place marked and its reason', () => {
  let n = 0;
  for (const { card, items } of Object.values(drills)) {
    for (const item of items) {
      for (const trap of item.traps) {
        const v = ask('tiles', sentenceOf({ ...item, w: trap }), { ...item, why: undefined }, card.de);
        if (v.ok) continue;
        n += 1;
        assert.ok(v.why, item.fr);
        assert.ok(v.was === undefined || compare(v.was, v.fr, true).some(([, on]) => on) || compare(v.fr, v.was, true).some(([, on]) => on), `${v.was} / ${v.fr}`);
      }
    }
  }
  assert.ok(n > 300, `${n}`);
});

test('the tip of the story is only given where it is about the slip', () => {
  const tip = { fr: 'Elle voulait *dire* oui.', de: 'Nach voulait steht die Grundform: dire.', en: '' };
  assert.equal(concerne(tip, 'Elle voulait dire oui.', 'Elle veut dire oui'), false);
  assert.equal(concerne(tip, 'Elle voulait dire oui.', 'Elle voulait dit oui'), true);
  assert.equal(concerne({ ...tip, fr: 'a été sauv*é* par' }, 'Le canal a été sauvé par eux !', 'Le canal a été sauver par eux'), true, 'the end of a word stands for the word');
  assert.equal(concerne({ ...tip, fr: 'il *croit*' }, 'Vous croyez ?', 'Vous croit ?'), true, 'a tip with another form is the best there is');
});

test('no tip of the season is lost for the slip it was written for', () => {
  let n = 0;
  for (const day of [...JOURS, ...JOURS_B1]) {
    for (const step of flat(day.steps, {}).filter((s) => s.do === 'build' && s.tip)) {
      const words = step.fr.split(' ');
      const about = step.tip.fr.split(' ').filter((w) => w.includes('*')).map((w) => fold(w.replace(/\*/g, '')));
      words.forEach((w, i) => {
        if (!about.includes(fold(w))) return;
        for (const extra of step.extra ?? []) {
          n += 1;
          assert.ok(concerne(step.tip, step.fr, words.map((x, k) => (k === i ? extra : x)).join(' ')), `${step.fr} · ${extra}`);
        }
      });
    }
  }
  assert.ok(n > 30, `${n}`);
});

/** One step of the story, answered: what the panel is told. */
async function played(step, given) {
  const shot = { place: 'zinc', cast: [{ who: 'gus', x: 100 }] };
  const regie = new Regie({ n: 4, title: {}, cover: { shot }, hook: { who: 'gus', fr: 'À demain.', de: '', en: '' }, learn: { words: [], rules: [] }, steps: [{ ...step, shot }] }, {
    say: async () => undefined, hush: () => undefined, wait: async () => undefined, sound: { right: () => undefined, wrong: () => undefined, found: () => undefined, end: () => undefined }, chosen: {}, choose: () => undefined, cran: new Cran(0),
  });
  void regie.play();
  for (let i = 0; i < 40 && !regie.reply; i += 1) await new Promise((done) => { setTimeout(done, 5); });
  regie.answer(given);
  await new Promise((done) => { setTimeout(done, 5); });
  return regie.view.verdict;
}

test('in the story too: «veut» for «voulait» is marked, and nothing is said about the infinitive that was right', async () => {
  const step = { do: 'build', goal: { de: 'Sie wollte Ja sagen.', en: 'She wanted to say yes.' }, fr: 'Elle voulait dire oui.', extra: ['veut', 'dit'], tip: { fr: 'Elle voulait *dire* oui.', de: 'Nach voulait steht die Grundform: dire.', en: '' } };
  const tense = await played(step, 'Elle veut dire oui');
  assert.deepEqual([tense.ok, tense.tip, tense.was], [false, null, 'Elle veut dire oui']);
  const form = await played(step, 'Elle voulait dit oui');
  assert.deepEqual([form.ok, form.tip], [false, step.tip]);
  const gap = await played({ do: 'gap', a: 'Il', w: 'croit', b: 'Gus.', not: ['croient'], tr: { de: '', en: '' }, tip: { fr: 'il *croit*', de: 'il → croit.', en: '' } }, 'croient');
  assert.deepEqual([gap.ok, gap.was, gap.tip?.fr], [false, 'Il croient Gus.', 'il *croit*']);
});

test('a sentence that was understood carries no cross and no look of a wrong answer (#1375)', () => {
  for (const ok of [true, false]) {
    const html = panel({ ok, better: { fr: 'Le poisson peut attendre un peu.', why: '' } });
    assert.doesNotMatch(html, /data-tone="wrong"/);
    assert.doesNotMatch(html, /M5 5 15 15/);
  }
  assert.match(panel({ ok: false, answer: { fr: 'Oui.' } }), /data-tone="wrong"/);
});
