// The five-day story in public/enquete: everything it shows or says exists, and it understands plain French
// even where the page cannot ask Claude.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';

const ROOT = new URL('../public/enquete/', import.meta.url);
const { CLUES, DAYS, NAMES, TALKS, clipId, spokenLines } = await import(new URL('story.js', ROOT));
const { local } = await import(new URL('judge.js', ROOT));

const walk = (x, visit) => {
  if (Array.isArray(x)) x.forEach((y) => walk(y, visit));
  else if (x && typeof x === 'object' && !(x instanceof RegExp)) { visit(x); Object.values(x).forEach((y) => walk(y, visit)); }
};

test('every picture and every voice clip exists, and no clip is left over', () => {
  walk([CLUES, DAYS, TALKS], (x) => { if (typeof x.img === 'string') assert.ok(existsSync(new URL(`img/${x.img}.webp`, ROOT)), x.img); });
  const where = JSON.parse(readFileSync(new URL('audio/voices.json', ROOT), 'utf8'));
  assert.deepEqual(new Set(Object.keys(where)), new Set(spokenLines().map((l) => clipId(l.who, l.fr))));
  for (const [id, [day, start, size]] of Object.entries(where)) assert.ok(size > 1000 && start + size <= statSync(new URL(`audio/day-${day}.mp3`, ROOT)).size, id);
});

test('every line has a speaker and both translations', () => {
  walk([DAYS, TALKS], (x) => {
    if (!x.who || !x.fr) return;
    assert.ok(x.who === 'recit' || NAMES[x.who], x.who);
    assert.ok(x.de && x.en, x.fr);
  });
});

test('the board only links cards that are on it', () => {
  const on = new Set();
  const steps = (list) => list.forEach((s) => {
    if (s.t === 'when') { steps(s.then); steps(s.else || []); }
    if (s.t !== 'board') return;
    (s.add || []).forEach((id) => { assert.ok(CLUES[id], id); on.add(id); });
    (s.link || []).forEach((id) => assert.ok(on.has(id), id));
  });
  DAYS.forEach((d) => steps(d.steps));
});

test('the prepared sentences work in the conversation they prepare', () => {
  const used = { 1: 'marchand', 2: 'bavarde', 3: 'camille', 4: 'notaire' };
  for (const [day, talk] of Object.entries(used)) {
    const items = DAYS[day - 1].steps.find((s) => s.t === 'prep').items.map((i) => i[0]);
    const known = items.filter((fr) => local(TALKS[talk], fr).ids.length);
    assert.ok(known.length >= (talk === 'bavarde' ? 3 : 4), `${talk}: ${items.filter((i) => !known.includes(i))}`);
  }
});

// What a learner types: accents missing, words misspelt.
export const SAID = JSON.parse(readFileSync(new URL('enquete-said.json', import.meta.url), 'utf8'));
test('plain French is understood without Claude', () => {
  const wrong = SAID.filter(([talk, text, want]) => {
    const got = local(TALKS[talk], text).ids;
    return want.length ? !want.includes(got[0]) : got.length > 0;
  });
  assert.ok(wrong.length <= SAID.length * 0.15, `${wrong.length} of ${SAID.length}: ${wrong.map((w) => `${w[1]} -> ${local(TALKS[w[0]], w[1]).ids}`).join(' | ')}`);
});
