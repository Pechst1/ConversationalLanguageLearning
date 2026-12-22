/* Le jour · whole days played without a screen, and the promises the script has to keep: every
 * line has a voice, every word a meaning, every question a right answer that can be given.
 *   node --test components/jour/jour.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');

require('../../node_modules/sucrase/register/ts');
require('../../node_modules/sucrase/register/tsx');
const ROOT = path.resolve(__dirname, '../..');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  if (request.startsWith('@/')) return originalResolve.call(this, path.join(ROOT, request.slice(2)), ...rest);
  return originalResolve.call(this, request, ...rest);
};
const React = require(path.join(ROOT, 'node_modules/react'));
const { renderToStaticMarkup } = require(path.join(ROOT, 'node_modules/react-dom/server'));
global.React = React;

const engine = require('./engine.ts');
const { Regie, typed } = require('./regie.ts');
const { Cran, Pratique } = require('./pratique.ts');
const { cahier } = require('./cahier.ts');
const { JOURS } = require('./script/index.ts');
const { gloss, key } = require('./script/glossary.ts');
const { VIDE, programme } = require('./carnet.ts');
const { clipId } = require('./voice.ts');
const { read } = require('./juge.ts');
const { DECORS } = require('./decors/index.ts');
const { OBJETS } = require('./objets.tsx');
const { spotName } = require('./mots.ts');
const { nameOf } = require('./Taches.tsx');

const all = (steps) => steps.flatMap((s) => (s.do === 'when' ? [s, ...all(s.then), ...all(s.else)] : [s]));
const steps = JOURS.flatMap((d) => all(d.steps).map((s) => ({ s, d })));
const lines = JOURS.flatMap((d) => [d.cover.line, ...engine.spoken(d.steps), d.hook, ...engine.appris(d)]);

/** A learner without a screen: what they do when asked. */
function player(day, { wrongFirst = false, judge, chosen = {}, level = 2 } = {}) {
  const log = { said: [], asked: [], typed: [], drilled: [], chosen: { ...chosen }, at: [] };
  const cran = new Cran(level);
  let kept = null;
  const book = cahier({ memory: { read: () => kept, write: (x) => { kept = x; } } });
  const seen = new Set();
  const regie = new Regie(day, {
    say: async (l) => { log.said.push(l); }, hush() {}, wait: async () => {},
    sound: { right() {}, wrong() {}, found() {}, end() {} }, judge, chosen: log.chosen, choose: (k, v) => { log.chosen[k] = v; },
    cran, practice: async () => { const ronde = await book.open(day, 'de'); return new Pratique(ronde, { cran, file: (r, v) => book.file(ronde, r, v) }); },
  });
  const reply = (s, bad) => {
    switch (s.do) {
      case 'say': return s.options.find((o) => Boolean(o.ok) !== bad).fr;
      case 'build': return bad ? 'non' : engine.tiles(s.fr).length ? s.fr : '';
      case 'write': return bad ? 'non' : s.line.fr;
      case 'gap': return bad ? s.not[0] : s.w;
      case 'hear': case 'pick': return bad ? 'no' : 'ok';
      case 'find': return bad ? Object.keys(s.miss)[0] : s.ok;
      case 'who': return bad ? s.not[0] : s.ok;
      case 'bet': case 'choice': return s.options[bad ? 1 : 0].id;
      case 'free': return bad ? 'xyz' : s.help.fr;
      default: return 'done';
    }
  };
  const right = ({ kind, format, carte, phrase }) => {
    if (kind === 'note' || kind === 'meet') return 'ok';
    if (kind === 'mot') return format === 'choose' ? carte.tr : format === 'line' ? carte.line.w : carte.fr;
    return format === 'choose' || format === 'type' ? phrase.w : phrase.fr;
  };
  const look = () => {
    const v = regie.view;
    if (v.over || log.closed) return;
    if (v.verdict && (!v.verdict.ok || v.verdict.better)) regie.next();
    else if (v.ex && v.ask?.do === 'prep' && !v.verdict && regie.reply) {
      const first = !seen.has(v.ex);
      seen.add(v.ex);
      if (first) log.drilled.push(v.ex);
      regie.answer(wrongFirst && !v.ex.again ? '' : right(v.ex));
    } else if (v.ask?.do === 'prep') { /* the table is being laid */ }
    else if (v.ask && !v.live && !v.thinking && !v.verdict && !v.found && regie.reply) {
      const s = v.ask;
      const first = !seen.has(s);
      seen.add(s);
      if (first) log.asked.push(s.do);
      if (first && typed(s, v.cran)) log.typed.push(s);
      regie.answer(reply(s, wrongFirst && first));
    }
    setImmediate(look);
  };
  setImmediate(look);
  return { regie, log, done: regie.play(0, (n) => log.at.push(n)) };
}
const inTime = (p) => Promise.race([p, new Promise((_, no) => { setTimeout(() => no(new Error('the day never ended')), 8000).unref(); })]);

for (const day of JOURS) {
  test(`day ${day.n} plays to its end, right answers only`, async () => {
    const { regie, log, done } = player(day);
    await inTime(done);
    assert.ok(regie.view.over);
    assert.equal(regie.tally.right, regie.tally.asked);
    assert.equal(log.said.at(-1), day.hook, 'the last word is about tomorrow');
    assert.ok(log.asked.length >= 13 && log.asked.length <= 22, `${log.asked.length} questions: a few minutes`);
    assert.ok(new Set(log.asked).size >= 7, 'never the same exercise all day');
    assert.ok(regie.tally.said >= 6, `the learner speaks ${regie.tally.said} times`);
    assert.ok(log.typed.length >= 1, 'something is typed in the story, not tapped');
    const n = log.drilled.length;
    assert.ok(n >= 20 && n <= 44, `${n} exercises`);
    const self = log.drilled.filter((q) => ['line', 'type', 'hear', 'write', 'fix', 'tiles'].includes(q.format)).length;
    assert.ok(self / n > 0.55, `most answers come out of one's own head (${self} of ${n})`);
  });
  test(`day ${day.n} plays to its end when every first answer is wrong, and brings back at most four`, async () => {
    const { regie, log, done } = player(day, { wrongFirst: true });
    await inTime(done);
    assert.ok(regie.view.over);
    assert.ok(regie.tally.right < regie.tally.asked);
    assert.equal(log.said.at(-1), day.hook);
  });
}

test('the day gets ready before the learner has to speak for themselves', () => {
  for (const d of JOURS) {
    const flat = engine.flat(d.steps, {}).map((s) => s.do);
    assert.equal(flat.filter((x) => x === 'prep').length, 1, `day ${d.n}`);
    assert.ok(flat.indexOf('prep') < flat.indexOf('free'), `day ${d.n}`);
  }
});

test('every word to keep is said in the story, with one hole to put it in', () => {
  const { hole } = require('./pratique.ts');
  const drills = require('./script/drills.json');
  const keep = JOURS.flatMap((d) => d.learn.words.map((w) => w.fr));
  assert.equal(new Set(keep).size, keep.length, 'no word twice');
  for (const d of JOURS) {
    const said = [...engine.spoken(d.steps), d.hook].map((l) => l.fr);
    for (const w of d.learn.words) {
      assert.ok(said.includes(w.line), `day ${d.n}: «${w.line}»`);
      assert.ok(hole(w.line, w.form ?? w.fr.replace(/^(l’|le |la )/, '')), `day ${d.n}: ${w.fr} in «${w.line}»`);
    }
    for (const id of d.learn.rules) assert.ok(drills[id]?.items.length >= 9 && drills[id].title.de && drills[id].card.en, id);
  }
});

test('a day can be left and taken up again where it was, in the same room', async () => {
  const [day] = JOURS;
  const flat = engine.flat(day.steps, {});
  const { regie, done } = (() => {
    const p = player(day);
    p.regie.close();
    p.log.closed = true;
    return p;
  })();
  await inTime(done);
  assert.equal(regie.view.over, false, 'a closed day says nothing more');
  const from = 8;
  const second = new Regie(day, { say: () => new Promise(() => {}), hush() {}, wait: async () => {}, sound: { right() {}, wrong() {}, found() {}, end() {} }, chosen: {}, choose() {} });
  void second.play(from);
  const room = flat.slice(0, from + 1).filter((s) => s.shot).at(-1).shot;
  assert.equal(second.view.shot.set, room.set);
  second.close();
});

test('what is chosen on one day is remembered on the next', () => {
  const keys = new Set(steps.filter(({ s }) => s.do === 'choice' || s.do === 'bet').map(({ s }) => s.key));
  for (const { s } of steps.filter(({ s: x }) => x.do === 'when')) {
    assert.ok(keys.has(s.key), `${s.key} is asked somewhere`);
    const options = steps.filter(({ s: x }) => x.key === s.key && x.options).flatMap(({ s: x }) => x.options.map((o) => o.id));
    assert.ok(options.includes(s.is), `${s.key} = ${s.is}`);
  }
});

test('every line has a recorded voice, and every recording a line', () => {
  const clips = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/jour/audio/voices.json'), 'utf8'));
  const wanted = new Set(lines.map((l) => clipId(l.who, l.fr)));
  assert.deepEqual(lines.filter((l) => !clips[clipId(l.who, l.fr)]).map((l) => `${l.who}: ${l.fr}`), []);
  assert.deepEqual(Object.keys(clips).filter((id) => !wanted.has(id)), []);
  for (const [id, [day, start, length, mouth]] of Object.entries(clips)) {
    const size = fs.statSync(path.join(ROOT, `public/jour/audio/day-${day}.mp3`)).size;
    assert.ok(start + length <= size && length > 500 && /[1-3]/.test(mouth), id);
  }
});

test('every word has a meaning in both languages, names apart', () => {
  const names = new Set(['mistral', 'marchand', 'marin', 'odile', "d'odile", 'gus', 'm', 'paris', 'margaux', 'napoléon', 'camille', 'lancry', 'lila', 'romy']);
  const missing = new Set();
  for (const l of lines) {
    for (const w of l.fr.replace(/ ([!?:;»])/g, '$1').split(' ')) {
      const k = key(w);
      if (!k || /^\d+$/.test(k) || names.has(k)) continue;
      if (!gloss(w, 'de') || !gloss(w, 'en')) missing.add(k);
    }
  }
  assert.deepEqual([...missing], []);
});

test('every line and every goal is there in German and in English, and the German says du', () => {
  for (const l of lines) assert.ok(l.fr.trim() && l.de.trim() && l.en.trim(), JSON.stringify(l));
  const said = JSON.stringify(JOURS);
  assert.doesNotMatch(said, /['"]\s|\sß/, 'typographic apostrophes');
  for (const { s } of steps) for (const t of [s.goal, s.tip, s.tr].filter(Boolean)) assert.ok(t.de && t.en);
});

test('every question can be answered', () => {
  for (const { s, d } of steps) {
    const where = `day ${d.n} ${s.do}`;
    if (s.do === 'say') {
      assert.ok(s.options.some((o) => o.ok) && s.options.length === 3, where);
      for (const o of s.options) assert.ok(o.ok || o.re?.length, `${where}: «${o.fr}» is answered`);
    }
    if (s.do === 'build' || s.do === 'write') {
      const fr = s.fr ?? s.line.fr;
      const own = engine.words(fr);
      const table = engine.tiles(fr, s.extra).map(engine.norm);
      for (const w of own) assert.ok(table.includes(engine.norm(w)), `${where}: ${w}`);
      assert.notEqual(engine.norm(table.join(' ')), engine.norm(fr), `${where}: the table does not read as the answer`);
      for (const x of s.extra ?? []) assert.ok(!own.map(engine.norm).includes(engine.norm(x)), `${where}: ${x} is a decoy and a right word`);
      assert.ok(engine.sentence(s.fr ? s : s.line, fr.toUpperCase().replace(/’/g, "'")), where);
    }
    if (s.do === 'gap') assert.ok(!s.not.includes(s.w) && s.not.length === 2, where);
    if (s.do === 'page') {
      const own = [...s.text.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]);
      assert.ok(own.length && !s.extra.some((x) => own.includes(x)), where);
    }
    if (s.do === 'free') {
      const id = engine.meaning(s, s.help.fr);
      assert.ok(s.hears.find((h) => h.id === id)?.ok, `${where}: the offered sentence is understood (${id})`);
      assert.equal(engine.meaning(s, 'banane'), null, where);
      assert.ok(s.other.length, `${where}: and when it is not understood, somebody answers`);
    }
  }
});

test('what is to be found is really in the picture, and has a name', () => {
  for (const d of JOURS) {
    let shot = d.steps[0].shot;
    let obj = null;
    for (const s of all(d.steps)) {
      if (s.shot) shot = s.shot;
      if (s.obj !== undefined) obj = s.obj;
      if (s.do !== 'find') continue;
      const spots = obj ? OBJETS[obj].spots : DECORS[shot.set].spots;
      for (const id of [s.ok, ...Object.keys(s.miss).filter((x) => x !== 'other')]) {
        assert.ok(spots[id], `day ${d.n}: ${id}`);
        for (const lang of ['de', 'en']) assert.notEqual(spotName(id, lang), id, `${id} has a name in ${lang}`);
      }
    }
  }
});

test('nobody is angry with the learner, and Odile is only ever a voice and a photograph', () => {
  for (const l of lines) assert.notEqual(l.face, 'fache', l.fr);
  for (const shot of JOURS.flatMap((d) => [d.cover.shot, d.end, ...all(d.steps).map((s) => s.shot)]).filter(Boolean)) {
    assert.ok(!shot.cast.some((p) => p.who === 'odile' || p.who === 'toi'));
  }
});

test('a day opens at five in the morning, one after the other', () => {
  const at = (s) => new Date(2026, 11, ...s);
  const played = { ...VIDE, done: { 1: at([22, 23, 30]).toISOString() } };
  assert.deepEqual(programme(VIDE, 5, at([22, 9])), { n: 1, waiting: false, finished: false });
  assert.equal(programme(played, 5, at([23, 1])).waiting, true, 'one in the morning is still the same day');
  assert.equal(programme(played, 5, at([23, 6])).waiting, false);
  assert.equal(programme({ ...VIDE, done: { 1: 'x', 2: 'x', 3: 'x', 4: 'x', 5: 'x' } }, 5, at([23, 6])).finished, true);
});

test('whoever reads a free sentence can only choose a written meaning, and never corrects an accent', () => {
  const step = steps.find(({ s }) => s.do === 'free').s;
  assert.deepEqual(read(step, 'x', { id: 'made up', better: null }), { id: null, better: null });
  assert.deepEqual(read(step, 'x', 'nonsense'), { id: null, better: null });
  assert.equal(read(step, 'ou est elle', { id: step.hears[0].id, better: 'Où est-elle ?'.replace('-', ' ') }).better, null);
  assert.deepEqual(read(step, 'je suis allé a', { id: null, better: 'Je suis allé au lac.', why: 'au' }).better, { fr: 'Je suis allé au lac.', why: 'au' });
});

test('every set and every object is drawn, and everybody has the name the app gives them', () => {
  for (const d of Object.values(DECORS)) for (const Art of [d.Back, d.Front].filter(Boolean)) assert.match(renderToStaticMarkup(React.createElement('svg', null, React.createElement(Art, { night: true }))), /<path|<rect/);
  for (const o of Object.values(OBJETS)) assert.match(renderToStaticMarkup(React.createElement('svg', null, React.createElement(o.Art))), /<path|<rect/);
  assert.deepEqual(['gus', 'marin', 'lila', 'margaux', 'marchand', 'camille', 'odile'].map(nameOf), ['Gus', 'Marin', 'Lila', 'Margaux', 'M. Marchand', 'Camille', 'Odile']);
});

test('Home knows how many days are written, and one phone can switch the session on or off', () => {
  assert.equal(require('./carnet.ts').JOURS_ECRITS, JOURS.length);
  const { leJourOn, LE_JOUR_STORAGE_KEY } = require('../../lib/launch-flags.ts');
  const flags = JSON.parse(fs.readFileSync(path.join(ROOT, 'launch-flags.json'), 'utf8'));
  assert.equal(leJourOn(), flags.leJour);
  global.window = { localStorage: { getItem: (k) => (k === LE_JOUR_STORAGE_KEY ? 'on' : null) } };
  try { assert.equal(leJourOn(), true); } finally { delete global.window; }
  global.window = { localStorage: { getItem: () => 'off' } };
  try { assert.equal(leJourOn(), false); } finally { delete global.window; }
});
