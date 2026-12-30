/* Le jour · who these people are has one answer (app/data/jour/figures.json), and everything they say agrees with it.
 * What each check is for, and what to do when one fails: docs/story/figuren.md.
 *   node --test components/jour/script/figures.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');

require('../../../node_modules/sucrase/register/ts');
require('../../../node_modules/sucrase/register/tsx');
const ROOT = path.resolve(__dirname, '../../..');
const REPO = path.resolve(ROOT, '..');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  if (request.startsWith('@/')) return originalResolve.call(this, path.join(ROOT, request.slice(2)), ...rest);
  return originalResolve.call(this, request, ...rest);
};
const engine = require('../engine.ts');
const { HISTOIRES, ORDINAIRES } = require('./index.ts');
const { ECRITS: LIVRE } = require('./livre.ts');
const { chiffre, dits, feuille, motif, own, tutoie, vouvoie, vu } = require('./figures.js');

const BOOK = JSON.parse(fs.readFileSync(path.join(REPO, 'app/data/jour/figures.json'), 'utf8'));
const TALKS = JSON.parse(fs.readFileSync(path.join(REPO, 'app/data/jour/talks.json'), 'utf8'));
const VOICES = fs.readFileSync(path.join(REPO, 'app/services/cast_voices.py'), 'utf8');
const RECORDER = fs.readFileSync(path.join(REPO, 'scripts/art/jour_voices.py'), 'utf8');
const { people, events, now } = BOOK;

const said = (d) => [d.cover.line, ...engine.spoken(d.steps), d.hook].filter((l) => l.fr);
const EPISODES = Object.entries(LIVRE).flatMap(([version, days]) => days.map((d) => ({ d, n: d.n, version, name: `episode ${d.n} ${version}`, lines: said(d) })));
const THEMES = [...Object.values(HISTOIRES).flat().map((d) => ({ d, name: `${d.porte} ${d.soir}` })), ...ORDINAIRES.map((d) => ({ d, name: `free day ${d.n}` }))].map((x) => ({ ...x, lines: said(x.d) }));
const ALL = [...EPISODES, ...THEMES];
const each = (days, look) => days.flatMap(({ name, n, lines, version }) => lines.flatMap((l) => { const found = look(l, n, version); return found ? [`${name}, ${l.who}: «${l.fr}»${found === true ? '' : ` ${found}`}`] : []; }));
const none = (found, why) => assert.deepEqual([...new Set(found)], [], why);
const age = (id, year = now) => year - people[id].born;

test('the book agrees with itself: who is whose mother, and how old everybody was', () => {
  for (const [id, p] of Object.entries(people)) {
    for (const tie of ['mother', 'father']) if (p[tie]) {
      const gap = p.born - people[p[tie]].born;
      assert.ok(gap >= 16 && gap <= 45, `${id} is ${gap} years younger than ${p[tie]}`);
    }
    if (p.grandfather) assert.ok(p.born - people[p.grandfather].born >= 35, `${id} and ${p.grandfather}`);
    if (p.dead) assert.ok(p.dead > p.born && !p.to_learner, `${id} is dead and speaks to nobody`);
    if (p.regular || p.from) for (const field of ['work', 'wants', 'hurts', 'funny', 'not_like', 'habit', 'law', 'to_learner', 'changes']) assert.ok(p[field], `${id} has no «${field}»`);
    if (p.law) assert.ok(p.law.breaks === null || (p.law.breaks >= 11 && p.law.breaks <= 30), `${id}: the law breaks once, in an episode of the season`);
  }
  assert.equal(events.claire_born.year, people.claire.born);
  assert.equal(events.yvonne_dies.year, people.yvonne.dead);
});

/** The number a claim has to have, from the book. */
const due = (c) => {
  if (c.age) return age(c.age, c.in ? events[c.in].year : now);
  if (c.since) return now - events[c.since].year;
  if (c.year) return events[c.year].year;
  if (c.fact) return BOOK.facts[c.fact].value;
  if (c.months) { const [a, b] = c.months.map((e) => events[e].year * 12 + events[e].month); return b - a; }
  return people[c.floor[0]].home.floor;
};

test('every number and every date somebody says is in the book, and right', () => {
  for (const c of BOOK.said) {
    if (c.true) { assert.ok(c.true.length > 3, c.words); continue; }
    if (c.floor) assert.ok(c.floor.every((id) => people[id].home.floor === due(c)), `${c.words}: ${c.floor}`);
    const says = chiffre(c.words);
    const is = due(c);
    // «cinquante ans» for fifty-six is how people talk; «quarante» would not be
    assert.ok(says === is || (c.since && says >= 30 && says % 10 === 0 && is - says >= 0 && is - says < 10), `${c.who} says «${c.words}», the book says ${is}`);
  }
  const claims = BOOK.said.map((c) => ({ who: c.who.split('|'), re: new RegExp(`^(?:${c.words})$`, 'i'), used: false }));
  const unknown = each(ALL, (l) => {
    const loose = dits(l.fr).filter((words) => {
      const c = claims.filter((x) => x.who.includes(l.who) && x.re.test(words));
      for (const x of c) x.used = true;
      return !c.length;
    });
    return loose.length ? `(${loose.join(', ')})` : false;
  });
  none(unknown, 'put it under «said» in figures.json with what it is counted from, or change the line');
  none(claims.filter((c) => !c.used).map((c) => `${c.who}: ${c.re}`), 'nobody says this any more: take it out of «said»');
});

/** How `who` speaks to somebody. */
const pronoun = (who, to) => (to === 'toi' ? people[who].to_learner : people[who].to?.[to] ?? people[who].to?.['*'] ?? 'tu');

test('everybody says tu or vous to the same person every time', () => {
  none(each(ALL, (l, n) => {
    const p = people[l.who];
    if (!p) return false; // the learner chooses, and is corrected
    const to = l.to ?? vu(l.fr, people, l.who);
    if (to && to !== 'toi' && people[to]) {
      const should = pronoun(l.who, to);
      if (should === 'vous' && tutoie(l.fr) && !BOOK.slips.some((s) => s.who === l.who && s.to === to && s.in === n)) return `says tu to ${to}`;
      // to a grandchild and a grandfather «vous» can only be a slip; to a friend it may be the plural
      if (should === 'tu' && p.to?.[to] === 'tu' && vouvoie(l.fr)) return `says vous to ${to}`;
      return false;
    }
    return p.to_learner === 'vous' && tutoie(l.fr) ? 'says tu' : false;
  }));
});

const words = (text) => text.split(/\s+/).filter((w) => /[a-zà-ÿ0-9]/i.test(w)).length;
const sentences = (text) => text.replace(/[«»]/g, '').split(/(?<=[.!?…])\s+/).filter(Boolean);

test('nobody says before its episode what they never say', () => {
  for (const [id, { law }] of Object.entries(people)) {
    if (!law?.words) continue;
    const re = motif(law.words);
    none(each(ALL, (l, n) => l.who === id && re.test(own(l.fr)) && !(law.breaks && n >= law.breaks)), `${id}: ${law.what}`);
  }
  for (const { name, n, lines } of EPISODES) {
    for (const [id, { law }] of Object.entries(people)) if (law?.words_a_day && n < law.breaks) assert.ok(words(lines.filter((l) => l.who === id).map((l) => l.fr).join(' ')) <= law.words_a_day, `${name}, ${id}: ${law.what}`);
  }
});

test('nothing Camille says about Camille has an ending that tells', () => {
  const tells = /\b(?:je (?:me |m’)?(?:suis|serai|serais|étais)|j’étais) (?:\p{L}+ment |déjà |encore |pas |toute? )?\p{L}+(?:é|ée|i|ie|u|ue|if|ive|eux|euse|ert|erte|is|ise)(?!\p{L})/iu;
  none(each(EPISODES, (l) => l.who === 'camille' && tells.test(l.fr)), 'say it without the participle');
});

test('whoever is short stays short', () => {
  for (const [id, p] of Object.entries(people)) {
    if (!p.longest) continue;
    for (const { name, n, lines } of EPISODES) {
      if (n === p.law.breaks) continue;
      const long = [...new Set(lines.filter((l) => l.who === id).flatMap((l) => sentences(l.fr)).filter((s) => words(s) > p.longest.words))];
      assert.ok(long.length <= p.longest.more, `${name}, ${id}: ${p.longest.what}\n${long.join('\n')}`);
    }
  }
});

test('nothing is given away before its episode', () => {
  for (const r of BOOK.reveals) {
    const re = motif(r.words);
    for (const { d, n, name } of EPISODES) if (n < r.from) assert.ok(!re.test(JSON.stringify(d)), `${name}: ${r.what} is for episode ${r.from}`);
    for (const { d, name } of THEMES) assert.ok(!re.test(JSON.stringify(d)), `${name}: ${r.what} belongs to the story`);
    for (const [key, talk] of Object.entries(TALKS.talks)) if (talk.day < r.from || talk.day > 30) assert.ok(!re.test(JSON.stringify({ ...talk, never: '', secret: '' })), `talk ${key}: ${r.what}`);
    for (const [id, c] of Object.entries(TALKS.characters)) assert.ok(!re.test(JSON.stringify(c)), `card ${id}: ${r.what}`);
  }
});

const weeks = Object.entries(LIVRE).flatMap(([version, days]) => Array.from({ length: Math.floor(days.length / 5) }, (_, i) => ({ week: i + 1, version, lines: days.slice(i * 5, i * 5 + 5).flatMap(said) })));

test('none of the regulars goes missing for a week', () => {
  const { from_week: from, lines_a_week: many } = BOOK.regulars;
  for (const { week, version, lines } of weeks.filter((w) => w.week >= from)) {
    for (const [id, p] of Object.entries(people)) if (p.regular) assert.ok(new Set(lines.filter((l) => l.who === id).map((l) => l.fr)).size >= many, `week ${week} ${version}: ${id} says fewer than ${many} things`);
  }
});

test('these people are angry with one another now and then, on the stage, and never with the learner', () => {
  none(each(ALL, (l) => l.face === 'fache' && (!l.to || l.to === 'toi') && 'says to nobody in particular that they are angry: give the line a `to`'));
  for (const { week, version, lines } of weeks.filter((w) => w.week >= BOOK.friction.from_week)) assert.ok(lines.some((l) => l.face === 'fache'), `week ${week} ${version}: ${BOOK.friction.what}`);
});

const CAST = { margaux: 'margaux_barman', marchand: 'landlord_marchand', lila: 'lila_bonnet', gus: 'augustin_de_roncourt', marin: 'marin_leveque', camille: 'camille_marchand', romy: 'romy_tremblay', lucien: 'lucien_aubry' };

test('the live talks and the voices know the same people', () => {
  for (const [id, card] of Object.entries(TALKS.characters)) {
    const p = people[id];
    assert.equal(card.address, p.to_learner, `${id} and the learner`);
    assert.deepEqual([...card.how.matchAll(/\b[1-9]\d\b/g)].map((m) => Number(m[0])), [age(id)], `the card of ${id} says how old they are, once`);
    if (p.law.words) for (const [, line] of card.sounds_like) assert.ok(!motif(p.law.words).test(line), `the card of ${id}: ${p.law.what} «${line}»`);
  }
  for (const [key, talk] of Object.entries(TALKS.talks)) {
    const text = [talk.scene, talk.secret, ...(talk.facts ?? [])].filter(Boolean).join(' ');
    for (const [, name, old] of text.matchAll(/(Lucien|Marchand|Margaux|Camille|Marin|Lila|Gus|Odile|Romy)(?: Aubry)?, (\d\d)\b/g)) assert.equal(Number(old), age(name.toLowerCase()), `talk ${key}: ${name}`);
    for (const [, gap, name] of text.matchAll(/([a-z]+) years younger than (\w+)/g)) assert.equal(age(name.toLowerCase()) - age(talk.who), ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'].indexOf(gap), `talk ${key}: ${gap} years younger than ${name}`);
  }
  for (const [id, cast] of Object.entries(CAST)) {
    const [, persona] = VOICES.split('_PERSONA: dict')[1].split(`"${cast}": (`);
    const [old] = persona.split('\n    ),')[0].match(/([\wà-ÿ-]+) ans\b/);
    assert.equal(chiffre(`${old} ans`), age(id), `the voice of ${id} (app/services/cast_voices.py)`);
  }
  assert.equal(chiffre(RECORDER.match(/Odile, ([\wà-ÿ-]+ ans)/)[1]), age('odile'), 'the voice of Odile (scripts/art/jour_voices.py)');
});

test('the tables for the writers show the book as it is', () => {
  const doc = fs.readFileSync(path.join(REPO, 'docs/story/figuren.md'), 'utf8');
  assert.equal(doc, feuille(doc, BOOK), 'run node scripts/jour-figures.mjs');
});
