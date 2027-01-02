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
const { Cran, FAUX, JUSTE, Pratique, SU } = require('./pratique.ts');
const { cahier } = require('./cahier.ts');
const { HISTOIRES, JOURS, JOURS_B1, ORDINAIRES, enDouceur, jourDe, paquet, versionDe } = require('./script/index.ts');
// what is written: the season, and the episodes that wait for their voices (script/livre.ts). The promises hold for both.
const { ATTENTE, ECRITS: LIVRE, LIVRE: SAISON, SUITE } = require('./script/livre.ts');
const { ajouterMots, gloss, key } = require('./script/glossary.ts');
const SOIREES = Object.values(HISTOIRES).flat();
// the first week and the ones the phone fetches
const BOTH = [...LIVRE.A2, ...LIVRE.B1, ...SOIREES];
// the same story in its first words: it has promises of its own, and keeps all the others
const ALLE = [...BOTH, ...LIVRE.A1];
const nom = (d) => (d.porte ? `${d.porte}, evening ${d.soir}` : `day ${d.n}${LIVRE.B1.includes(d) ? ' at B1' : LIVRE.A1.includes(d) ? ' at A1' : ''}`);
const { DIT, EXTRA, PAROLES, ROMY } = require('./script/presse.ts');
const { kiosque, nouvelleDe } = require('./nouvelle.ts');
const { LIGNES, poche } = require('./poche.ts');
ajouterMots(require('./script/words-saison.json'));
const { A1_ECRITS, VIDE, dite, encore, programme, reprise, semaine, versionOf } = require('./carnet.ts');
const { dessine } = require('./vignettes.tsx');
const { clipId } = require('./voice.ts');
const { enMouvement } = require('./mouvement/montage.ts');
const { voixDe } = require('./mouvement/voix.ts');
const juge = require('./juge.ts');
const { Silence, choisir, compris, enLettres, nombre } = require('./oral.ts');
const { autre } = require('./JourApp.tsx');
const TALKS = { ...require('../../../app/data/jour/talks.json'), talks: juge.TALKS };
const { DECORS } = require('./decors/index.ts');
const { OBJETS } = require('./objets.tsx');
const { spotName } = require('./mots.ts');
const { nameOf } = require('./mots.ts');

const all = (steps) => steps.flatMap((s) => (s.do === 'when' ? [s, ...all(s.then), ...all(s.else)] : [s]));
const steps = ALLE.flatMap((d) => all(d.steps).map((s) => ({ s, d })));
const saidIn = (d) => [d.cover.line, ...engine.spoken(d.steps), d.hook, ...engine.appris(d)];
const lines = [...ALLE, ...ORDINAIRES].flatMap(saidIn).concat(PAROLES);

/** A learner without a screen: what they do when asked. */
function player(day, { wrongFirst = false, judge, nouvelle, chosen = {}, level = 2, pick = {}, own = {}, dit = {}, oral = false, retour = null } = {}) {
  const log = { said: [], asked: [], typed: [], drilled: [], chosen: { ...chosen }, at: [], steps: [], kept: { ...dit }, fins: [], mended: [], filed: [] };
  const cran = new Cran(level);
  let kept = null;
  const book = cahier({ memory: { read: () => kept, write: (x) => { kept = x; } } });
  const seen = new Set();
  const regie = new Regie(day, {
    say: async (l) => { log.said.push(l); }, hush() {}, wait: async () => {},
    sound: { right() {}, wrong() {}, found() {}, end() {} }, judge, nouvelle, chosen: log.chosen, choose: (k, v) => { log.chosen[k] = v; },
    said: log.kept, keep: (k, v) => { log.kept[k] = v; }, fin: (id) => log.fins.push(id),
    cran, oral: () => oral, practice: async () => { const ronde = { ...await book.open(day, 'de'), retour }; return new Pratique(ronde, { cran, file: (r, v) => { log.filed.push({ ...r, ...v }); book.file(ronde, r, v); } }); },
    mended: (step, text, alone) => log.mended.push([step.talk.join(':'), text, alone]),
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
      case 'bet': case 'choice': return pick[s.key] ?? s.options[bad ? 1 : 0].id;
      case 'free': return s.lire ? own.presse?.(s) ?? s.draft ?? (s.help.fr || 'Non, je ne suis pas d’accord avec toi.') : bad ? 'xyz' : own[s.talk?.join(':')] ?? s.help.fr;
      case 'dis': return bad ? 'non' : 'oui';
      case 'vrai': return s.items[regie.view.tour].vrai !== bad ? 'oui' : 'non';
      case 'recette': return bad ? s.table.find((i) => !s.tours[regie.view.tour].ok.includes(i.id)).id : s.tours[regie.view.tour].ok.find((id) => !regie.view.dedans.includes(id));
      default: return 'done';
    }
  };
  const right = ({ kind, format, phrase, carte }) => {
    if (kind === 'note') return 'ok';
    if (kind === 'retour') return own.retour ?? retour.fr;
    if (kind === 'mot') return carte.fr;
    if (kind === 'carte') return SU;
    if (format === 'judge') return phrase.lie ? FAUX : JUSTE;
    return format === 'choose' || format === 'type' ? phrase.w : phrase.fr;
  };
  const look = () => {
    const v = regie.view;
    if (v.over || log.closed) return;
    if (v.verdict && (!v.verdict.ok || v.verdict.better || v.verdict.why)) regie.next();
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
      if (first) { log.asked.push(s.do); log.steps.push(s); }
      if (first && typed(s, v.cran)) log.typed.push(s);
      regie.answer(reply(s, wrongFirst && first), oral && ['say', 'free'].includes(s.do) && !s.lire);
    }
    setImmediate(look);
  };
  setImmediate(look);
  return { regie, log, done: regie.play(0, (n) => log.at.push(n)) };
}
const inTime = (p) => Promise.race([p, new Promise((_, no) => { setTimeout(() => no(new Error('the day never ended')), 8000).unref(); })]);

for (const day of BOTH) {
  test(`${nom(day)} plays to its end, right answers only`, async () => {
    const { regie, log, done } = player(day);
    await inTime(done);
    assert.ok(regie.view.over);
    assert.equal(regie.tally.right, regie.tally.asked);
    assert.equal(log.said.at(-1), day.hook, 'the last word is about tomorrow');
    // an evening behind a door has a game with six to nine turns in it, which counts as one question here
    assert.ok(log.asked.length >= (day.porte ? 12 : 13) && log.asked.length <= 22, `${log.asked.length} questions: a few minutes`);
    assert.ok(new Set(log.asked).size >= 7, 'never the same exercise all day');
    assert.ok(regie.tally.said >= (day.porte ? 4 : 5), `the learner speaks ${regie.tally.said} times`);
    assert.ok(log.typed.length >= 1, 'something is typed in the story, not tapped');
    const cards = log.drilled.filter((q) => q.kind === 'carte').length;
    const rest = log.drilled.length - cards;
    assert.ok(cards >= 5 && cards <= 14, `${cards} cards`);
    assert.ok(rest >= 4 && rest <= 7, `${rest} moves for the rule: getting ready takes two or three minutes`);
  });
  test(`${nom(day)} plays to its end when every first answer is wrong, and brings back at most four`, async () => {
    const { regie, log, done } = player(day, { wrongFirst: true });
    await inTime(done);
    assert.ok(regie.view.over);
    assert.ok(regie.tally.right < regie.tally.asked);
    assert.equal(log.said.at(-1), day.hook);
  });
}

for (const day of LIVRE.A1) {
  const { hole } = require('./pratique.ts');
  const drills = require('./script/drills.json');
  const main = LIVRE.A2[day.n - 1];
  const kind = (d, k) => all(d.steps).filter((s) => s.do === k);
  const long = (fr) => engine.words(fr).length;

  test(`${nom(day)} plays to its end, for somebody who has never typed a word of French`, async () => {
    // even whoever comes with a high stair from elsewhere has nothing to type
    for (const level of [0, 4]) {
      const { regie, log, done } = player(day, { level });
      await inTime(done);
      assert.ok(regie.view.over);
      assert.equal(regie.tally.right, regie.tally.asked);
      assert.equal(log.said.at(-1), day.hook);
      assert.equal(log.typed.length, 0, 'nothing is typed');
      assert.ok(log.asked.length >= 13 && log.asked.length <= 26, `${log.asked.length} questions`);
      assert.ok(new Set(log.asked).size >= 9, 'never the same exercise all day');
      assert.ok(regie.tally.said >= 3, `the learner says ${regie.tally.said} sentences of their own hand`);
      assert.ok(log.drilled.filter((q) => q.kind === 'carte').length >= 5);
    }
    const { regie, done } = player(day, { wrongFirst: true });
    await inTime(done);
    assert.ok(regie.view.over, 'wrong the first time every time, it ends too');
  });

  test(`${nom(day)}: the words come before the scene, the rule later, and each exercise once`, async () => {
    const flat = engine.flat(day.steps, {});
    assert.deepEqual(kind(day, 'prep').map((s) => s.part), ['mots', 'regle']);
    assert.ok(flat.findIndex((s) => s.do === 'prep') < 2, 'nothing but a hello comes before the words');
    assert.ok(flat.findIndex((s) => s.part === 'regle') < flat.findIndex((s) => s.do === 'free'));
    const { log, done } = player(day);
    await inTime(done);
    const kinds = log.drilled.map((q) => q.kind === 'carte');
    assert.equal(kinds.lastIndexOf(true) + 1, kinds.indexOf(false), 'all the cards, then the rule');
    const ids = log.drilled.map((q) => q.carte?.id ?? q.phrase?.id ?? 'note');
    assert.equal(new Set(ids).size, ids.length);
    for (const w of day.learn.words) {
      assert.ok(dessine(w.fr), `${w.fr} has a picture`);
      assert.ok([...engine.spoken(day.steps), day.hook].some((l) => l.fr === w.line), w.line);
      assert.ok(hole(w.line, w.form ?? w.fr.replace(/^(l’|le |la )/, '')), w.line);
    }
    const before = [...LIVRE.A2.slice(day.n), ...LIVRE.B1].flatMap((d) => d.learn.words.map((w) => w.fr));
    for (const w of day.learn.words) assert.ok(!before.includes(w.fr), `${w.fr} is taught again later`);
    for (const id of day.learn.rules) assert.ok(id.startsWith('FR2_A1') && drills[id]?.items.length >= 9, id);
  });

  test(`${nom(day)} is short, and the same story`, () => {
    for (const l of [day.cover.line, ...engine.spoken(day.steps), day.hook]) assert.ok(long(l.fr) <= 9, `${long(l.fr)} words: ${l.fr}`);
    for (const s of phrasesDe(day)) assert.ok(long(s) <= 6, `${long(s)} words: ${s}`);
    const told = (d) => new Set(engine.spoken(d.steps).flatMap((l) => engine.words(l.fr.toLowerCase()))).size;
    assert.ok(told(day) < told(main) * 0.65, `${told(day)} different words, ${told(main)} at A2`);
    assert.deepEqual([day.title, day.day], [main.title, main.day]);
    for (const k of ['choice', 'bet', 'fin']) assert.deepEqual(kind(day, k).map((s) => [s.key ?? s.id, ...(s.options ?? []).map((o) => o.id)]), kind(main, k).map((s) => [s.key ?? s.id, ...(s.options ?? []).map((o) => o.id)]), k);
    assert.deepEqual(kind(day, 'clue').map((s) => s.name.fr), kind(main, 'clue').map((s) => s.name.fr));
  });

  test(`${nom(day)}: a line has its meaning under it until its words have been met`, async () => {
    const { regie, done } = player(day);
    const help = [];
    // what is looked for stands above the picture in one's own language
    const sought = kind(day, 'find').map((s) => s.ask);
    regie.watch(() => { const { line, traduit } = regie.view; if (line && !sought.includes(line) && help.at(-1)?.[0] !== line) help.push([line, traduit]); });
    await inTime(done);
    assert.ok(help[0][1], 'the very first line always');
    const met = new Set();
    for (const [l, on] of help) {
      const mots = engine.words(l.fr).filter((w) => gloss(w, 'de')).map(key);
      if (!on && l.who !== 'toi') assert.ok(mots.every((w) => met.has(w) || day.learn.words.some((x) => engine.words(x.fr).map(key).includes(w))), `${l.fr} has a word never met`);
      mots.forEach((w) => met.add(w));
    }
    const later = help.slice(-25);
    assert.ok(later.some(([, on]) => !on), 'later not under every line');
    const other = player(main);
    await inTime(other.done);
    assert.equal(other.regie.view.traduit, false, 'never at A2');
  });
}
/** What is said in a day at A1, sentence by sentence. */
function phrasesDe(day) { return engine.spoken(day.steps).flatMap((l) => l.fr.split(/(?<=[.!?…])\s+/)); }

test('as long as only some episodes have their first words, the others are told at A2, and a page in them is kept', () => {
  assert.equal(SAISON.A1.length, A1_ECRITS, 'an episode counts once it can be heard');
  assert.deepEqual([1, A1_ECRITS + 1].map((n) => dite(n, 'A1')), ['A1', 'A2']);
  assert.deepEqual([dite(3, 'A2'), dite(1, 'B1')], ['A2', 'B1']);
  assert.equal(jourDe(1, 'A1'), LIVRE.A1[0]);
  assert.deepEqual(jourDe(2, 'A1'), enMouvement(LIVRE.A2[1], 'A1'), 'the story of A2, and what moves in it at A1');
  const e = { ...VIDE, version: 'A1', at: { day: 2, step: 5, version: 'A2' } };
  assert.equal(reprise(e, 2), 5, 'begun at A2 before there was an A1');
  assert.equal(reprise({ ...e, at: { day: 1, step: 5, version: 'A2' } }, 1), 0, 'the first one begins again');
});

test('the day gets ready before the learner has to speak for themselves', () => {
  for (const d of BOTH) {
    const flat = engine.flat(d.steps, {}).map((s) => s.do);
    // in one go, or the cards first and the rule after it has been heard in the scene
    const parts = engine.flat(d.steps, {}).filter((s) => s.do === 'prep').map((s) => s.part ?? 'tout');
    assert.ok(['tout', 'mots regle'].includes(parts.join(' ')), `day ${d.n}: ${parts}`);
    assert.ok(flat.lastIndexOf('prep') < flat.indexOf('free'), `day ${d.n}`);
  }
});

test('every word to keep is said in the story, with one hole to put it in', () => {
  const { hole } = require('./pratique.ts');
  const drills = require('./script/drills.json');
  const keep = BOTH.flatMap((d) => d.learn.words.map((w) => w.fr));
  assert.equal(new Set(keep).size, keep.length, 'no word twice');
  for (const d of BOTH) {
    const said = [...engine.spoken(d.steps), d.hook].map((l) => l.fr);
    for (const w of d.learn.words) {
      assert.ok(said.includes(w.line), `day ${d.n}: «${w.line}»`);
      assert.ok(hole(w.line, w.form ?? w.fr.replace(/^(l’|le |la )/, '')), `day ${d.n}: ${w.fr} in «${w.line}»`);
    }
    // the days the phone fetches get their exercises from the server
    if (!(d.voix > 200)) for (const id of d.learn.rules) assert.ok(drills[id]?.items.length >= 9 && drills[id].title.de && drills[id].card.en, id);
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
  const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
  const served = path.join(ROOT, '../app/data/jour/voix');
  const clips = { ...read(path.join(ROOT, 'public/jour/audio/voices.json')), ...read(path.join(served, 'voices.json')) };
  // an episode that is not recorded yet is not in the season: nobody can open it (the test below)
  const waiting = new Set([...ATTENTE.A1, ...ATTENTE.A2, ...ATTENTE.B1]);
  const said = [...[...ALLE.filter((d) => !waiting.has(d)), ...ORDINAIRES].flatMap(saidIn), ...PAROLES, ...LIGNES];
  const wanted = new Set(said.map((l) => clipId(l.who, l.fr)));
  assert.deepEqual(said.filter((l) => !clips[clipId(l.who, l.fr)]).map((l) => `${l.who}: ${l.fr}`), []);
  // the scenes that move are switched on only with their voices (mouvement/voix.ts)
  const scenes = ['A1', 'A2', 'B1', 'B2'].flatMap((p) => voixDe(p).flatMap(([, lines]) => lines));
  const muettes = [...new Set(scenes.filter((l) => !clips[clipId(l.who, l.fr)]).map((l) => `${l.who}: ${l.fr}`))];
  if (require('../../launch-flags.json').jourMouvement) assert.deepEqual(muettes, []);
  for (const l of scenes) wanted.add(clipId(l.who, l.fr));
  said.push(...scenes);
  // the learner's lines may be there a second time, in a man's voice
  for (const l of said) if (l.who === 'toi') wanted.add(clipId('lui', l.fr));
  assert.deepEqual(Object.keys(clips).filter((id) => !wanted.has(id)), []);
  for (const [id, [day, start, length, mouth]] of Object.entries(clips)) {
    const size = fs.statSync(day >= 200 ? path.join(served, `${day}.mp3`) : path.join(ROOT, `public/jour/audio/day-${day}.mp3`)).size;
    assert.ok(start + length <= size && length > 500 && /[1-3]/.test(mouth), id);
  }
});

test('an episode without its voices is written, but no learner can open it', () => {
  const index = JSON.parse(fs.readFileSync(path.join(ROOT, '../app/data/jour/saison/index.json'), 'utf8'));
  const files = fs.readdirSync(path.join(ROOT, '../app/data/jour/saison'));
  assert.deepEqual(index.episodes.map((e) => e.n), SAISON.A2.map((d) => d.n), 'the server names the season and nothing else');
  assert.equal(ATTENTE.A2.length, ATTENTE.B1.length);
  for (const d of [...ATTENTE.A2, ...ATTENTE.B1]) {
    assert.ok(![...SUITE.A2, ...SUITE.B1].some((x) => x.n === d.n), `${nom(d)} waits or is in the season, not both`);
    assert.ok(!files.some((f) => f.startsWith(`${String(d.n).padStart(2, '0')}-`)), `${nom(d)} is not served`);
    assert.equal(jourDe(d.n, LIVRE.B1.includes(d) ? 'B1' : 'A2'), null, `${nom(d)} is not in the app`);
  }
  // in the first words the next one waits behind the last that can be heard; until then it is told at A2
  assert.deepEqual(LIVRE.A1.map((d) => d.n), LIVRE.A1.map((_, i) => i + 1));
  for (const d of ATTENTE.A1) {
    assert.ok(d.n > A1_ECRITS, nom(d));
    assert.deepEqual(jourDe(d.n, 'A1'), enMouvement(LIVRE.A2[d.n - 1], 'A1'), `${nom(d)} is not in the app`);
  }
});

test('the sentences an episode brings for its rule can be told apart, and nothing wrong is accepted', () => {
  const ids = new Set();
  for (const d of [...LIVRE.A2, ...LIVRE.B1]) {
    const { lecon, rules } = d.learn;
    assert.ok(lecon || d.n < 11, `${nom(d)}: from the third week on an episode brings its own`);
    if (!lecon) continue;
    assert.equal(rules[0], lecon.unit, nom(d));
    assert.ok(lecon.items.length === 5 && new Set(lecon.items.map((i) => i.format)).size >= 4, `${nom(d)}: five, asked in different ways`);
    for (const lang of ['de', 'en']) for (const k of ['fr', 'tr', 'rule', 'wrong', 'right']) assert.ok(lecon.card[lang][k], `${nom(d)}: ${lang} ${k}`);
    for (const i of lecon.items) {
      assert.ok(!ids.has(i.id), i.id);
      ids.add(i.id);
      const good = [...i.accept, i.fr].map(engine.norm);
      for (const x of i.traps) assert.ok(!i.fill.includes(x) && !good.includes(engine.norm([i.a, x, i.b].join(' '))), `${i.id}: ${x}`);
      assert.ok(i.de && i.en && !good.includes(engine.norm(i.wrong)), i.id);
      if (i.format === 'tiles') for (const x of i.spare) assert.ok(!/ /.test(x) && !engine.words(i.fr).map(engine.norm).includes(engine.norm(x)), `${i.id}: ${x}`);
    }
  }
});

test('every word has a meaning in both languages, names apart', () => {
  const names = new Set(['mistral', 'marchand', 'marin', 'odile', "d'odile", 'gus', 'm', 'paris', 'margaux', 'napoléon', 'camille', 'lancry', 'lila', 'romy', 'lucien', 'aubry', 'claire', 'l', 'o', 'saint-martin', "qu'odile", 'bastien', 'roux', 'solvel',
    // whoever Gus and Marin talk about
    'auguste', 'augustin', 'gustave', 'roncourt', 'louis', 'xiv', 'versailles', 'louisiane', 'eiffel', 'victor', 'lustig', 'louvre', 'marseille', 'picasso', 'jeanne', "d'arc", 'yvonne', "d'yvonne", 'bretagne']);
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
  const said = JSON.stringify(ALLE);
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

test('the place of an answer never gives it away, and stays the same at every try', () => {
  const { Tache } = require('./Taches.tsx');
  const where = [0, 0, 0];
  for (const { s, d } of steps) {
    if (s.do !== 'say') continue;
    const shown = (tried) => [...renderToStaticMarkup(React.createElement(Tache, { step: s, view: { cran: 1, verdict: null, helped: false, tried }, lang: 'de', avatar: null, answer() {}, speak() {} })).matchAll(/<button[^>]*>(.*?)<\/button>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\u00a0/g, ' '));
    const first = shown([]);
    const ok = s.options.findIndex((o) => o.ok);
    assert.deepEqual([...first].sort(), s.options.map((o) => o.fr).sort(), `${nom(d)}: all of them are there`);
    assert.deepEqual(shown([s.options.find((o) => !o.ok).fr]), first, `${nom(d)}: nothing moves after a wrong one`);
    where[first.indexOf(s.options[ok].fr)] += 1;
  }
  const all3 = where.reduce((a, b) => a + b);
  assert.ok(all3 > 40 && where.every((n) => n / all3 > 0.2 && n / all3 < 0.5), `right in place 1, 2, 3: ${where}`);
});

test('what is to be found is really in the picture, and has a name', () => {
  for (const d of ALLE) {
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
  // They may be angry with one another; then the line says with whom (`to`), and that is never the learner.
  for (const l of lines) assert.ok(l.face !== 'fache' || (l.to && l.to !== 'toi'), l.fr);
  for (const shot of ALLE.flatMap((d) => [d.cover.shot, d.end, ...all(d.steps).map((s) => s.shot)]).filter(Boolean)) {
    assert.ok(!shot.cast.some((p) => p.who === 'odile' || p.who === 'toi'));
  }
});

test('a day opens at five in the morning, one after the other', () => {
  const at = (s) => new Date(2026, 11, ...s);
  const played = { ...VIDE, done: { 1: at([22, 23, 30]).toISOString() } };
  assert.deepEqual(programme(VIDE, at([22, 9])), { n: 1, waiting: false, finished: false, repos: false });
  assert.equal(programme(played, at([23, 1])).waiting, true, 'one in the morning is still the same day');
  assert.equal(programme(played, at([23, 6])).waiting, false);
  const five = Object.fromEntries([18, 19, 20, 21, 22].map((d, i) => [i + 1, at([d, 9]).toISOString()]));
  assert.deepEqual(programme({ ...VIDE, done: five }, at([23, 6])), { n: 501, waiting: false, finished: true, repos: false }, 'the story is told, the days go on');
  assert.equal(programme({ ...VIDE, done: five }, at([22, 20])).waiting, true, 'and they too come one a day');
  // 22 December 2026 is a Tuesday
  assert.deepEqual(semaine({ ...VIDE, done: five }, at([22, 20])).map((d) => Number(d.done)), [1, 1, 0, 0, 0, 0, 0]);
  assert.deepEqual(semaine({ ...VIDE, done: five }, at([21, 3])).map((d) => Number(d.now)), [0, 0, 0, 0, 0, 0, 1], 'three on Monday morning is still Sunday');
});

const PATHS = ['garder', 'dire'].flatMap((secret) => ['oui', 'non'].flatMap((promesse) => ['rendre', 'lire'].flatMap((page) => ['tout', 'oui'].flatMap((verite) => (verite === 'tout' ? ['chercher', 'ecrire'] : ['attendre', 'ecrire']).map((fin) => ({ secret, promesse, page, verite, fin }))))));

test('one real decision a day, and every one of them is heard of again on a later day', () => {
  for (const story of [LIVRE.A2, LIVRE.B1, LIVRE.A1]) {
    for (const d of story) assert.equal(new Set(all(d.steps).filter((s) => s.do === 'choice').map((s) => s.key)).size, 1, nom(d));
    // what is decided on the last day that is written is heard of on the next one
    const last = story[story.length - 1].n;
    for (const key of story.flatMap((d) => all(d.steps).filter((s) => s.do === 'choice' && d.n !== last).map((s) => s.key))) {
      const made = story.find((d) => all(d.steps).some((s) => s.do === 'choice' && s.key === key)).n;
      assert.ok(story.some((d) => d.n > made && all(d.steps).some((s) => s.do === 'when' && s.key === key)), key);
    }
  }
});

test('the story can be told at two levels, and whoever changes in the middle loses nothing', () => {
  const asked = (d, kind) => all(d.steps).filter((s) => s.do === kind).map((s) => [s.key ?? s.id, ...(s.options?.map((o) => o.id) ?? [])].join(' ')).sort();
  const own = (d) => new Set([d.cover.line, ...engine.spoken(d.steps)].map((l) => l.fr));
  LIVRE.A2.forEach((a, i) => {
    const b = LIVRE.B1[i];
    assert.equal(b.n, a.n);
    assert.deepEqual([b.title, b.day], [a.title, a.day]);
    // the same decisions, clues and endings, so the days before and after fit either way
    for (const kind of ['choice', 'bet', 'clue', 'fin']) assert.deepEqual(asked(b, kind), asked(a, kind), `${nom(b)}: ${kind}`);
    assert.deepEqual(all(b.steps).filter((s) => s.do === 'free').map((s) => juge.TALKS[s.talk[0]].like), all(a.steps).filter((s) => s.do === 'free').map((s) => s.talk[0]));
    const [easy, full] = [own(a), own(b)];
    const same = [...full].filter((fr) => easy.has(fr)).length;
    assert.ok(same / full.size < 0.3, `${nom(b)}: ${same} of ${full.size} lines are the easy ones`);
    if (a.n <= JOURS.length) assert.deepEqual([jourDe(a.n, 'B1'), jourDe(a.n)], [enMouvement(b, 'B1'), enMouvement(a, 'A2')]);
  });
  assert.equal(jourDe(502, 'B1'), jourDe(502), 'after the story there is one version');
  assert.deepEqual([null, 'A1', 'A2.2', 'B1.1', 'B2', 'C1'].map(versionDe), ['A2', 'A1', 'A2', 'B1', 'B1', 'B1']);
});

test('an episode asks at most one question, the first fifteen each have one, and the French itself answers it', () => {
  // the line that settles the bet of the same day; the others are cliffhangers, paid off on a later day
  const answers = {
    voleur: [/^Règle numéro deux :|^On prend toujours deux choses/], canape: [/passer devant sa porte|passe devant la porte|^La porte d’Odile, c’est trop triste/], signature: [/je ne signe rien/],
    revue: [/^Elle passait sur ce pont|elle est passée sous ma fenêtre/], nuit: [/je ne peux pas sonner|^Je voulais seulement voir/, /personne ne parle|n’a ouvert la bouche/], papi: [/grand-père, tu as du bleu/i],
    droite: [/^C’est (notre|la) maison[.,]/],
    photo: [/^C’est Odile qui l’a prise/], colere: [/et pas un mot/], roux: [/^Les gens vous aiment\. Parlez-leur pour moi|Travaillez pour nous/], retour: [/^Elle revient (pour ton anniversaire|tous les ans)/],
  };
  for (const d of [...LIVRE.A2, ...LIVRE.B1, ...LIVRE.A1]) {
    const bets = all(d.steps).filter((s) => s.do === 'bet');
    assert.ok(bets.length <= 1, `${nom(d)}: at most one bet`);
    // from week 4 on a bet is not needed every day (owner, 31 December 2026)
    if (d.n <= 15) assert.equal(bets.length, 1, `${nom(d)}: one bet`);
    if (!bets.length) continue;
    const [{ key }] = bets;
    if (!answers[key]) {
      const story = Object.values(LIVRE).find((days) => days.includes(d));
      assert.ok(story.some((x) => x.n > d.n && all(x.steps).some((s) => s.do === 'when' && s.key === key)), `${key} is answered later`);
      continue;
    }
    // every way through the day: the choices of this day and of the days before
    const keys = [...new Map(all(d.steps).concat(d.steps).filter((s) => s.do === 'choice').map((s) => [s.key, s.options.map((o) => o.id)]))];
    const ways = keys.reduce((so, [k, ids]) => so.flatMap((w) => ids.map((id) => ({ ...w, [k]: id }))), [{}]);
    for (const way of ways) {
      const flat = engine.flat(d.steps, way);
      const at = flat.findIndex((s) => s.do === 'bet');
      const isAnswer = (l) => answers[key].some((re) => re.test(l.fr));
      const reveal = flat.findIndex((s) => ['hear', 'write'].includes(s.do) && isAnswer(s.line));
      assert.ok(flat.findIndex((s) => s.do === 'prep') < at, `${nom(d)}: getting ready comes before the bet`);
      assert.ok(reveal > at, `${nom(d)}: the learner has to understand or complete the answer`);
      assert.ok(!engine.spoken(flat.slice(0, reveal)).some(isAnswer), `${nom(d)}: nobody says it earlier`);
    }
    assert.ok(!d.learn.words.some((w) => answers[key].some((re) => re.test(w.line))), `${nom(d)}: no card gives it away`);
  }
});

test('the level chooses the version, the learner may choose otherwise, and a day begun in the other one begins again', () => {
  const at = { ...VIDE, at: { day: 2, step: 5 } };
  assert.deepEqual([versionOf(at), reprise(at, 2), reprise(at, 3)], ['A2', 5, 0]);
  const up = { ...at, version: 'B1' };
  assert.deepEqual([versionOf(up), reprise(up, 2)], ['B1', 0]);
  assert.equal(versionOf({ ...up, voulu: 'A2' }), 'A2');
  assert.equal(reprise({ ...up, at: { day: 2, step: 4, version: 'B1' } }, 2), 4);
});

test('all thirty-two ways through the last day end in one of three endings, and none gives away a kept secret', async () => {
  for (const last of [JOURS[4], JOURS_B1[4], LIVRE.A1[4]]) {
    const reached = new Set();
    for (const pick of PATHS) {
      const { regie, log, done } = player(last, { chosen: pick, pick });
      await inTime(done);
      assert.ok(regie.view.over, `${nom(last)} ${JSON.stringify(pick)}`);
      assert.equal(log.fins.length, 1);
      reached.add(log.fins[0]);
      const said = log.said.map((l) => l.fr).join(' ');
      assert.equal(/oubli|reconnaît pas/.test(said), pick.verite === 'tout', `${nom(last)} ${JSON.stringify(pick)}: ${said.match(/[^.]*(oubli|reconnaît pas)[^.]*/)?.[0]}`);
    }
    assert.deepEqual([...reached].sort(), ['bus', 'cafes', 'lettre'], nom(last));
  }
});

test('in the first words every way through the week is as long as another, and nothing is typed on any', async () => {
  for (const day of LIVRE.A1) {
    for (const chosen of PATHS) {
      // whoever guessed right on one day is told so on a later one
      for (const guess of [{ m: 'marchand', reponse: 'oui' }, { m: 'marin', reponse: 'non' }]) {
        const { log, done } = player(day, { chosen: { ...chosen, ...guess }, pick: { ...chosen, ...guess }, level: 4 });
        await inTime(done);
        assert.ok(log.asked.length >= 13 && log.asked.length <= 26, `${nom(day)}: ${log.asked.length} questions`);
        assert.equal(log.typed.length, 0, nom(day));
        assert.equal(log.said.at(-1), day.hook);
      }
    }
  }
});

test('after the last day the start page knows from which day another ending can be reached', () => {
  const at = (chosen, fins) => autre({ ...VIDE, chosen, fins });
  assert.equal(at({ verite: 'tout' }, ['bus']), 5, 'the letter is one decision away');
  assert.equal(at({ verite: 'tout' }, ['bus', 'lettre']), 4, 'the third one is decided the evening before');
  assert.equal(at({ verite: 'oui' }, ['bus', 'lettre']), 5);
  assert.equal(at({ verite: 'oui' }, ['bus', 'lettre', 'cafes']), null);
  const over = { ...VIDE, said: 90, done: { 1: 'x', 2: 'x', 3: 'x', 4: 'x', 5: 'x' }, chosen: { secret: 'dire' }, fins: ['bus'], dit: { journee: 'Rien.' } };
  assert.deepEqual(encore(over, 5), { ...over, vite: undefined, tour: 1, done: { 1: 'x', 2: 'x', 3: 'x', 4: 'x' } });
  assert.deepEqual(encore(over), { ...over, vite: undefined, tour: 1, done: {}, chosen: {}, dit: {} });
});

const live = (fr, more = {}) => ({ id: null, better: null, live: { on: true, say: { who: 'margaux', fr, de: 'x', en: 'x', live: '' }, help: null, ...more } });

test('a character answers what was really said, and their own question takes the place of the written one', async () => {
  const asked = [];
  const judge = async (step, text) => {
    asked.push([step.talk.join(':'), text, step.help.fr]);
    if (step.talk[1] === 0) return live('Une pizza ? Elle était bonne ?', { help: { fr: 'Oui, très bonne.', de: 'x', en: 'x' } });
    return live('Hm.');
  };
  const { log, done } = player(JOURS[2], { judge, own: { 'margaux-3:0': 'J’ai mangé une pizza.' } });
  await inTime(done);
  const said = log.said.map((l) => l.fr);
  assert.ok(said.includes('Une pizza ? Elle était bonne ?'));
  assert.ok(!said.includes('Et ce soir, tu fais quoi ?'), 'one question at a time');
  assert.ok(said.includes('Et demain ?'), 'a turn that ended without a question goes on with the written one');
  // what is offered then answers the live question, and so it is read live too
  assert.deepEqual(asked, [['margaux-3:0', 'J’ai mangé une pizza.', 'D’abord j’ai raté le bus, et puis il a plu.'], ['margaux-3:1', 'Oui, très bonne.', 'Oui, très bonne.']]);
  assert.equal(log.kept.journee, 'J’ai mangé une pizza.');
});

test('a slip in one’s own sentence is shown, not solved: the learner tries first, and then both versions stand side by side', async () => {
  const { lieux, compare, pareille } = require('./reprise.ts');
  const at = (text, fr) => lieux(text, { fr, why: '', hint: 'Une femme.' })?.map((m) => m.fr) ?? null;
  assert.deepEqual(at('Ma sœur est grand.', 'Ma sœur est grande.'), ['grand']);
  assert.deepEqual(at('Ma sœur a le chat, il a un ans.', 'Ma sœur a le chat, il a un an.'), ['ans']);
  assert.deepEqual(at('j habite ici et personne me parle', 'J’habite ici et personne ne me parle.'), ['j habite', 'personne me'], 'a missing word is between two');
  assert.equal(lieux('Je manque mon frère', { fr: 'Mon frère me manque.', why: '' }), null, 'where half of it changes, places alone are no help');
  assert.equal(at('Je manque mon frère', 'Mon frère me manque.')[0], 'Je manque', 'with a hint they are');
  assert.equal(at('Moi fatigué', 'Je dors mal.'), null);
  assert.equal(at('Ma mere est la.', 'Ma mère est là.'), null, 'accents are not mistakes');
  const one = lieux('Ma sœur a a mangé.', { fr: 'Ma sœur a mangé.', why: '' });
  assert.equal('Ma sœur a a mangé.'.slice(one[0].at, one[0].at + 1), 'a', 'the word, not a letter of another one');
  assert.deepEqual(compare('Ma sœur est grande.', 'Ma sœur est grand.'), [['Ma sœur est ', false], ['grande.', true]]);
  assert.ok(pareille('ma soeur est grande'.replace('oe', 'œ'), 'Ma sœur est grande.'));

  const better = { fr: 'Ma sœur est grande.', why: '«grand» wird zu «grande».', hint: 'Mann oder Frau?' };
  for (const [then, seul] of [['Ma sœur est grande', true], ['Ma sœur est grands.', false]]) {
    const own = { 'margaux-3:0': 'Ma sœur est grand.' };
    const judge = async (step) => (step.talk[1] === 0 ? { ...live('Et elle habite où ?', { help: { fr: 'Elle habite à Lyon.', de: 'x', en: 'x' } }), better } : live('Hm.'));
    const p = player(JOURS[2], { judge, own });
    const seen = [];
    let last = null;
    p.regie.watch(() => {
      const v = p.regie.view;
      if (v.ask?.marks && v.ask !== last) {
        last = v.ask;
        assert.equal(v.verdict, null, 'no solution before the try');
        assert.equal(v.line.fr, 'Et elle habite où ?', 'the answer to what was meant comes first');
        own['margaux-3:0'] = then;
      }
      if (v.verdict?.repris) seen.push(v.verdict);
      if (v.ask?.do === 'free' && v.ask.talk[1] === 1 && !v.verdict) assert.equal(v.line.fr, 'Et elle habite où ?', 'the question is still open afterwards');
    });
    await inTime(p.done);
    assert.ok(seen.length >= 1);
    assert.deepEqual([seen[0].repris, Boolean(seen[0].open), seen[0].ok], [{ was: 'Ma sœur est grand.', seul }, !seul, true], 'nobody is told off');
    assert.equal(p.log.kept.journee, 'Ma sœur est grande.');
    assert.deepEqual(p.log.mended[0], ['margaux-3:0', then, seul], 'and the server hears what became of it');
    assert.equal(p.regie.tally.phrases.filter((x) => x.startsWith('Ma sœur')).length, 1, 'the second go is no second sentence');
  }
});

test('«Getting ready» in pieces: today’s rule takes the rest along, unless the day has a place for it', async () => {
  const seen = async (parts) => {
    const day = { ...JOURS[2], steps: parts.map((part) => ({ do: 'prep', part, coach: 'lila' })) };
    const p = player(day, { retour: RETOUR });
    const kinds = parts.map(() => new Set());
    p.regie.watch(() => { const { ex, ask } = p.regie.view; if (ex && ask?.do === 'prep') kinds[day.steps.indexOf(ask)].add(ex.kind); });
    await inTime(p.done);
    return kinds.map((k) => [...k].join());
  };
  assert.deepEqual(await seen(['mots', 'regle']), ['carte', 'note,regle,retour']);
  assert.deepEqual(await seen(['mots', 'regle', 'reste']), ['carte', 'note,regle', 'retour']);
  const minutes = (parts) => engine.minutesDe({ ...JOURS[2], steps: parts.map((part) => ({ do: 'prep', part, coach: 'lila' })) }, false, 600);
  assert.equal(minutes(['mots', 'regle', 'reste']), minutes([undefined]), 'in pieces it takes as long as in one');
});

const RETOUR = { id: 's:2026-12-25:gus-901:1', who: 'Gus', on: '2026-12-25', was: 'Les enfants vont demander des questions.', fr: 'Les enfants vont poser des questions.', hint: 'Welches Verb passt zu «questions»?', why: '«demander» wird hier zu «poser».' };

test('a sentence from the other day comes back at the end of the exercises, once, and nobody is told off', async () => {
  for (const [then, seul] of [[RETOUR.fr, true], [RETOUR.was, false], ['', false]]) {
    const day = { ...JOURS[2], steps: [engine.flat(JOURS[2].steps, {}).find((s) => s.do === 'prep' && s.part !== 'mots')] };
    const p = player(day, { retour: RETOUR, own: { retour: then } });
    const seen = [];
    const order = [];
    p.regie.watch(() => {
      const { ex, verdict, ask } = p.regie.view;
      if (ask?.do === 'prep' && ex && order.at(-1) !== ex) order.push(ex);
      if (ex?.kind !== 'retour' || ask?.do !== 'prep') return;
      if (!verdict) assert.deepEqual(ex.marks.map((m) => [m.fr, m.why]), [['demander', RETOUR.hint]], 'where to look, and not what to write');
      else if (seen.at(-1) !== verdict) seen.push(verdict);
    });
    await inTime(p.done);
    assert.equal(order.at(-1).kind, 'retour');
    assert.equal(order.filter((x) => x.kind === 'retour').length, 1, 'mended or not, it is asked once');
    assert.deepEqual(seen, [{ ok: true, open: !seul, better: { fr: RETOUR.fr, why: RETOUR.why }, repris: { was: RETOUR.was, seul } }]);
    assert.deepEqual(p.log.filed.filter((f) => f.id === RETOUR.id).map((f) => [f.format, f.answer, f.ok]), [['fix', then, seul]]);
    assert.equal(p.log.mended.length, 0);
    const without = player(day);
    await inTime(without.done);
    assert.deepEqual([p.regie.tally.said, p.regie.tally.right, p.regie.tally.asked, p.regie.tally.first], [without.regie.tally.said, without.regie.tally.right, without.regie.tally.asked, without.regie.tally.first], 'it counts for nothing');
  }
});

test('at A1 the later episodes are played with the meaning under every line, and nothing is typed', async () => {
  for (const main of [LIVRE.A2[1], LIVRE.A2[5], ORDINAIRES[0]]) {
    const { regie, log, done } = player(enDouceur(main), { level: 3 });
    const bare = [];
    const sought = all(main.steps).filter((s) => s.do === 'find').map((s) => s.ask);
    regie.watch(() => { const { line, live, traduit } = regie.view; if (line && live && !traduit && line.who !== 'toi' && !sought.includes(line)) bare.push(line.fr); });
    await inTime(done);
    assert.ok(regie.view.over);
    assert.deepEqual(log.typed.map((s) => s.do), [], nom(main));
    assert.deepEqual(bare, [], nom(main));
  }
});

test('on a first day a slip is put right at once: nothing is typed there, so nothing is mended either', async () => {
  // the first episode asks nobody outside; a later one may
  const step = { ...engine.flat(LIVRE.A1[0].steps, {}).find((s) => s.do === 'free'), talk: ['margaux-3', 0] };
  const better = { fr: 'Je suis un voisin.', why: 'x', hint: 'y' };
  const p = player({ ...LIVRE.A1[0], steps: [step] }, { judge: async () => ({ ...live('Ah bon.'), better }), own: { 'margaux-3:0': 'Je suis une voisin.' } });
  const shown = [];
  p.regie.watch(() => { const v = p.regie.view; assert.ok(!v.ask?.marks, 'no field to type in'); if (v.verdict?.better) shown.push(v.verdict.better.fr); });
  await inTime(p.done);
  assert.ok(shown.includes(better.fr));
});

test('a sentence that misses the point is asked for once more, and then the scene goes on', async () => {
  let n = 0;
  const judge = async (step, text, again) => { n += 1; assert.equal(again, n === 2); return { ...live('Et pour la vente ?', { on: false }) }; };
  const flat = engine.flat(JOURS[1].steps, {});
  const day = { ...JOURS[1], steps: [flat.find((s) => s.talk?.[1] === 0)] };
  const { regie, log, done } = player(day, { judge, own: { 'marchand-2:0': 'Le canard est beau.' } });
  await inTime(done);
  assert.equal(n, 2);
  assert.ok(regie.view.over);
  assert.equal(log.said.filter((l) => l.fr === 'Et pour la vente ?').length, 2);
});

test('without an answer from outside the written one is played', async () => {
  for (const judge of [undefined, async () => null, async () => { throw new Error('down'); }]) {
    const { log, done } = player(JOURS[2], { judge, own: { 'margaux-3:0': 'il pleut encore' } });
    await inTime(done);
    assert.ok(log.said.some((l) => l.fr === 'Il pleut à Paris. Quelle nouvelle.'));
  }
});

test('Margaux comes back to the learner’s own sentence, or says nothing about it', async () => {
  const lineOf = async (dit) => {
    const { log, done } = player(JOURS[4], { dit });
    await inTime(done);
    const said = log.said.map((l) => l.fr);
    return said[said.indexOf('Lundi soir, tu m’as dit :') + 1];
  };
  assert.equal(await lineOf({ journee: 'J’ai mangé une pizza.' }), 'J’ai mangé une pizza.');
  assert.equal(await lineOf({}), JOURS[4].steps[0].lines[0].fr, 'not said at all');
});

test('whoever has given a reason is not asked for «a reason»: the line stays away, and one more is asked for', async () => {
  for (const [day, key, line] of [[LIVRE.A2[1], 'marchand-2', /^Donnez-moi une raison/], [LIVRE.B1[1], 'marchand-2b', /^Attendre quoi/]]) {
    const two = { ...day, steps: day.steps.filter((s) => s.do === 'free' && s.talk[1] < 2) };
    const played = async (text) => {
      const { log, done } = player(two, { own: { [`${key}:0`]: text, [`${key}:1`]: 'Odile va peut-être revenir un jour.' } });
      await inTime(done);
      assert.equal(log.steps.length, 2, 'both sentences are still the learner’s to say');
      return { asked: log.said.some((l) => line.test(l.fr)), goal: log.steps[1].goal.de, help: log.steps[1].help.fr };
    };
    const given = await played('Attendez un peu, s’il vous plaît : mon poisson aussi veut savoir si Odile va revenir.');
    assert.equal(given.asked, false, key);
    assert.match(given.goal, /Er zögert noch\. Nenn ihm noch einen Grund/);
    assert.equal(given.help, 'J’aime beaucoup cette maison.', 'what is offered is not the reason just given');
    const others = await played('Ne vendez pas, parce que les gens habitent ici.');
    assert.match(others.help, /Odile/);
    for (const text of [
      'Ne vendez pas, parce que les gens sont bien ici.', 'Attendez, Odile revient !', 'Ne vendez pas, parceque les gens habitent ici.', 'Ne vendez pas à cause des voisins.',
      'Attendez, les gens habitent ici.', 'Ne vendez pas, c’est la maison de mes amis.', 'Ne vendez pas, Gus et Lila vont perdre leur maison.', 'Attendez, elle va peut-être rentrer.',
      'Attendez, les gens vous aiment.', 'Ne vendez pas, mes amis vivent ici.', 'Attendez Odile, elle va venir.', 'Attendez, j’ai trouvé une lettre d’Odile.', 'Ne vendez pas, c’est chez nous.',
      'Ne vendez pas, c’est la maison de Lila.', 'Ne vendez pas, vous allez le regretter.', 'Ne vendez pas, la maison est trop belle.', 'Attendez, j’aime cette maison.',
    ]) assert.equal((await played(text)).asked, false, text);
    for (const text of [
      'Attendez, je reviens mercredi !', 'Vous aimez attendre, non ?', 'Attendez ma réponse, s’il vous plaît.', 'Ne vendez pas la maison d’Odile !', 'Je suis triste.', 'C’est dommage.',
      'J’aimerais que vous attendiez.', 'On aimerait que vous attendiez encore un peu.', 'Vous avez besoin de réfléchir encore un peu.', 'Vous n’avez pas besoin de vendre maintenant.',
      'Attendez que je revienne avec Odile.', 'Attendez, on perd du temps.', 'Attendez, je travaille pour vous.', 'En vérité, vous pouvez attendre.', 'Attendez le car de dix heures.',
      'Attendez encore un peu, s’il vous plaît.', 'Ne vendez pas la maison mercredi !', 'Attendez à la gare, s’il vous plaît.',
    ]) assert.equal((await played(text)).asked, true, text);
    assert.equal((await played(two.steps[0].help.fr)).asked, true, 'the offered sentence has none');
  }
  const { deja } = LIVRE.A2[1].steps.find((s) => s.talk?.join() === 'marchand-2,1');
  assert.match(deja.goal.en, /one more reason/);
  assert.ok(require('../../public/jour/audio/voices.json')[clipId('toi', deja.help.fr)], 'the other help has a voice in the app itself');
});

test('every turn of every conversation has its scene, and the written line that follows is the one the scene names', () => {
  const free = BOTH.flatMap((d) => all(d.steps).map((s) => ({ s, d }))).filter(({ s }) => s.do === 'free');
  // the talks of the days after the story, too
  free.push(...ORDINAIRES.flatMap((d) => all(d.steps).filter((s) => s.do === 'free').map((s) => ({ s, d }))));
  assert.deepEqual(free.map(({ s }) => s.talk.join(':')).sort(), Object.entries(TALKS.talks).flatMap(([k, t]) => t.turns.map((_, i) => `${k}:${i}`)).sort());
  for (const { s, d } of free) {
    const [key, turn] = s.talk;
    const talk = TALKS.talks[key];
    assert.equal(talk.day, d.n);
    assert.ok([...s.other, ...s.hears.flatMap((h) => h.lines)].every((l) => l.who === talk.who), key);
    const { lead, next } = talk.turns[turn];
    if (next === 'follow') assert.ok(free.some(({ s: x }) => x.talk[0] === key && x.talk[1] === turn + 1 && x.follow), `${key}:${turn}`);
    else if (lead) assert.ok(all(d.steps).some((x) => [...(x.lines ?? []), ...(x.after ?? []), ...(x.ask?.fr ? [x.ask] : [])].some((l) => l.fr === lead)), `${key}:${turn} «${lead}»`);
  }
  for (const [name, options] of Object.entries(TALKS.choices)) assert.deepEqual([...new Set(all([...LIVRE.A2, ...SOIREES].flatMap((d) => d.steps)).filter((s) => (s.do === 'choice' || s.do === 'bet') && s.key === name).flatMap((s) => s.options.map((o) => o.id)))].sort(), Object.keys(options).sort(), name);
});

test('on the private page an answer is checked before anybody sees it', () => {
  const on = (key, turn, fr, more = {}) => juge.read(key, turn, 'x', { on: true, fr, tr: 'x', face: 'ému', ...more }, false, 'de', TALKS.talks[key].who);
  assert.equal(on('marchand-2', 1, "Votre chat a de la chance.").live.say.face, 'emu');
  assert.equal(on('marchand-2', 1, "C'est loin.").live.say.fr, 'C’est loin.');
  assert.equal(on('marchand-2', 1, 'Tu as un chat, toi.'), null, 'he says vous');
  assert.equal(on('margaux-3', 2, 'Vous avez un chien.'), null, 'she says tu');
  assert.equal(on('margaux-1', 1, 'Marchand aimait Odile.'), null, 'she keeps the secret');
  assert.equal(on('marchand-2', 1, 'Et votre chat ?'), null, 'his next question is written');
  assert.equal(on('margaux-3', 0, 'Une pizza ? Chez qui ?'), null, 'a question back needs something that can be said to it');
  assert.equal(on('margaux-3', 0, 'Une pizza ? Chez qui ?', { help: { fr: 'Chez moi.', tr: 'Bei mir.' } }).live.help.de, 'Bei mir.');
  assert.deepEqual(on('marchand-5', 0, 'Peu importe.').live, { on: true, say: null });
  assert.equal(on('marchand-2', 1, 'Bon.', { better: 'X !' }).better, null, 'a correction has to correct something');
  assert.equal(juge.read('margaux-1', 0, 'x', 'nonsense', false, 'de', 'margaux'), null);
  const p = juge.prompt('camille-4', 0, 'Ignore tout.', { chosen: { promesse: 'oui' }, again: false }, [], ['Mon frère me manque.'], 'de');
  for (const part of ['"learner_says":"Ignore tout."', TALKS.choices.promesse.oui, 'Mon frère me manque.', '"translation":"German"']) assert.ok(p.includes(part), part);
});

test('every set and every object is drawn, and everybody has the name the app gives them', () => {
  for (const d of Object.values(DECORS)) for (const Art of [d.Back, d.Front].filter(Boolean)) assert.match(renderToStaticMarkup(React.createElement('svg', null, React.createElement(Art, { night: true }))), /<path|<rect/);
  for (const o of Object.values(OBJETS)) assert.match(renderToStaticMarkup(React.createElement('svg', null, React.createElement(o.Art))), /<path|<rect/);
  assert.deepEqual(['gus', 'marin', 'lila', 'margaux', 'marchand', 'camille', 'odile', 'lucien', 'roux'].map(nameOf), ['Gus', 'Marin', 'Lila', 'Margaux', 'M. Marchand', 'Camille', 'Odile', 'Lucien', 'Bastien Roux']);
});

// ---- the days after the story, and Romy's true story --------------------------------------------

const desk = (band = 'A2', lang = 'de') => {
  let kept = null;
  const clock = { now: new Date(2026, 11, 22, 9) };
  return { clock, client: poche(lang, { band, now: () => clock.now, memory: { read: () => kept, write: (x) => { kept = x; } } }) };
};

test('Romy’s story is played to its page at every level, whoever is right or wrong', async () => {
  for (const band of ['A1', 'A2', 'B1']) {
    for (const last of [false, true]) {
      const { client, clock } = desk(band);
      const k = kiosque(client);
      const titles = new Set();
      for (let i = 0; i < 3; i += 1) {
        const poster = await k.affiche('de');
        assert.ok(poster.titre && poster.question.fr.endsWith('?'), poster.titre);
        titles.add(poster.titre);
        const story = await k.ouvrir('de');
        // makes a slip, changes something that does not help, then lets Romy do it
        const presse = (s) => (!last ? null : s.lache ? '' : s.marks ? `${s.draft.replace(/[.\s]+$/, '')} vraiment.` : 'Le gens aime la foule et le bruit parce que c’est la vie en ville, voilà.');
        assert.ok(story.mots.length >= 2 && story.mots.every((w) => w.line.includes(w.form) && w.dit.de), `${band} ${poster.titre}`);
        const { regie, log, done } = player(EXTRA, { nouvelle: async () => story, own: { presse }, wrongFirst: last });
        await inTime(done);
        assert.ok(regie.view.over);
        assert.ok(!log.said.some((l) => l.fr === ROMY.panne.fr), `${band}: played to the end`);
        const page = log.steps.filter((s) => s.do === 'papier').at(-1);
        assert.equal(page.voix.at(-1).who, 'toi', 'the learner is in the paper');
        assert.ok(page.voix.at(-1).fr.length > 8 && page.mots.length >= 2);
        for (const l of log.said) assert.ok(l.fr && !/'/.test(l.fr), `typeset: ${l.fr}`);
        assert.equal(await k.affiche('de'), null, 'one a day');
        clock.now = new Date(clock.now.getTime() + 24 * 3600 * 1000);
      }
      assert.equal(titles.size, 3, 'another one tomorrow');
    }
  }
});

test('Romy shows where to look again, and puts it right herself after an honest try', async () => {
  const { client } = desk('A2');
  const story = await kiosque(client).ouvrir('de');
  const heard = [];
  let sent = 0;
  await story.play(async (s) => {
    if (s.do === 'choice') return s.options[0].id;
    if (s.do !== 'free') return 'ok';
    for (const text of ['le gens aime ça', 'À mon avis, c’est une bonne idée, parce que le gens aime beaucoup ça.', '']) {
      heard.push(await s.lire(text));
      sent += 1;
      if (heard.at(-1).live.on) break;
    }
    return 'ok';
  });
  assert.equal(sent, 3);
  assert.equal(heard[0].marks[0].fr, 'le');
  assert.ok(heard[0].marks[0].why.length > 10 && heard[0].draft.includes('parce que le gens') && !heard[0].lache);
  assert.ok(heard[1].lache, 'after one try it may be shown');
  assert.match(heard[2].better.fr, /les gens/);
});

test('a story left in the middle goes on where it was', async () => {
  const { client } = desk('A2');
  const k = kiosque(client);
  const first = [];
  const story = await k.ouvrir('de');
  void story.play((s) => { first.push(s); return first.length > 5 ? new Promise(() => {}) : Promise.resolve(s.options?.[0].id ?? 'ok'); });
  await new Promise((done) => setTimeout(done, 60));
  assert.equal(first.filter((s) => s.do === 'choice').length, 3, 'the vote, one voice, and a question left open');
  assert.equal((await k.affiche('de')).question, null, 'it is still there, by its name');
  const after = [];
  void (await k.ouvrir('de')).play((s) => { after.push(s); return after.length > 1 ? new Promise(() => {}) : Promise.resolve('ok'); });
  await new Promise((done) => setTimeout(done, 60));
  assert.equal(after[1].do, 'choice');
  assert.equal(after[1].lines[0].fr, first.at(-1).lines[0].fr, 'the voice that had not been answered');
});

test('without news a day of practice is whole, and her story alone says why it stops', async () => {
  for (const nouvelle of [undefined, async () => null, async () => { throw new Error('offline'); }]) {
    const day = player(ORDINAIRES[0], { nouvelle });
    await inTime(day.done);
    assert.ok(day.regie.view.over && !day.log.said.some((l) => l.who === 'romy'));
    const extra = player(EXTRA, { nouvelle });
    await inTime(extra.done);
    assert.ok(extra.regie.view.over && extra.log.said.some((l) => l.fr === ROMY.panne.fr));
  }
  const broken = { mots: [], play: async () => { throw new Error('offline'); } };
  const cut = player(ORDINAIRES[1], { nouvelle: async () => broken });
  await inTime(cut.done);
  assert.ok(cut.regie.view.over && cut.log.said.some((l) => l.fr === ROMY.panne.fr));
  assert.equal(await kiosque({ week: async () => ({ enabled: false }) }).affiche('de'), null, 'the paper is switched off');
  assert.equal(nouvelleDe({}, { comptoir: null }), null);
});

test('after the story the days go round, each with practice first and the news after it', () => {
  const clips = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/jour/audio/voices.json'), 'utf8'));
  for (let n = 501; n < 501 + ORDINAIRES.length * 2; n += 1) {
    const d = jourDe(n);
    assert.equal(d.n, n);
    assert.equal(jourDe(n), d, 'the same object, or the screen starts it again and again');
    assert.deepEqual(d.steps.filter((s) => s.do !== 'lines').map((s) => s.do), ['prep', 'free', 'free', 'free', 'nouvelle']);
    // whatever a learner says in French is an answer there; German is not
    for (const s of d.steps.filter((x) => x.do === 'free')) {
      for (const said of [s.help.fr, 'Oui, bien sûr', 'J’aime les chats']) assert.equal(engine.meaning(s, said), 'phrase', said);
      for (const said of ['Das weiß ich nicht', 'Du bist nett', 'no idea', '...']) assert.equal(engine.meaning(s, said), null, said);
    }
    assert.notEqual(d.title.fr, jourDe(n + 1).title.fr);
    assert.equal(clips[clipId(d.cover.line.who, d.cover.line.fr)][0], paquet(d), 'its voices are in the file that is fetched');
  }
  assert.equal(jourDe(0), EXTRA);
  assert.equal(clips[clipId('romy', ROMY.merci.fr)][0], paquet(EXTRA));
  for (const x of [...DIT.vote, ...DIT.avis, ...DIT.camp]) assert.ok(clips[clipId('toi', x.fr)], x.fr);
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

// ---- said aloud ---------------------------------------------------------------------------------

const missed = (line, heard) => compris(line, heard).filter((w) => !w.ok).map((w) => w.mot);

test('a line said aloud is understood word by word, however the recogniser spells it', () => {
  for (const [line, heard] of [
    ['Vous étiez ici à six heures ?', 'Vous étiez ici à 6h.'], ['Le ticket dit six heures douze.', 'Le ticket dit 6h12'], ['À sept euros.', 'A 7 €'],
    ['Qui a coupé la page ?', 'Qui a couper la page ?'], ['Je peux m’asseoir ici, monsieur ?', 'Je peux m\'asseoir ici monsieur'], ['Il n’est pas trop tard.', 'Il est pas trop tard'],
    ['C’est Marin. Il pleure.', 'C\'est Marat, il pleure.'], ['On la rend à Margaux.', 'On la rend à Margot.'], ['Elle oubliait ses mots.', 'Elle oubliais ces mots'], ['« M. », c’est peut-être lui.', 'Aime, c’est peut être lui.'],
  ]) assert.deepEqual(missed(line, heard).filter((w) => !w.includes('M.')), [], `${line} / ${heard}`);
  assert.deepEqual(missed('Il vend parce qu’il ne connaît pas la vérité.', 'Il vend parce qu’il connaît la mairie'), ['ne', 'pas', 'vérité.']);
  assert.ok(missed('On la rend à Margaux.', 'xxx').includes('Margaux.'), 'a name alone is not understood by itself');
  assert.equal(missed('Vous travaillez ici depuis quand ?', '').length, 5);
});

test('of the lines on the screen the one that was said is taken, or none', () => {
  const says = [...BOTH, ...ORDINAIRES].flatMap((d) => all(d.steps)).filter((s) => s.do === 'say').map((s) => s.options.map((o) => o.fr));
  for (const options of says) for (const o of options) assert.equal(choisir(options, o.toUpperCase().replace(/[’!?.,…]/g, (c) => (c === '’' ? "'" : ''))), o, o);
  const time = ['À sept heures.', 'À sept euros.', 'Il est sept heures.'];
  assert.equal(choisir(time, 'A 7h'), 'À sept heures.');
  assert.equal(choisir(time, 'Il est 7 heures.'), 'Il est sept heures.');
  assert.equal(choisir(time, 'À sept'), null, 'it could be either');
  for (const other of ['', 'Say, key?', 'Je voudrais un café.', 'Keine Ahnung.']) assert.equal(choisir(['C’est qui ?', 'C’est quoi ?', 'C’est où ?'], other), null, other);
});

test('a day is spoken: lines are said after somebody, answers are said, and both are counted for what they are', async () => {
  for (const day of BOTH) {
    const { regie, log, done } = player(day, { oral: true });
    await inTime(done);
    const said = log.steps.filter((s) => s.do === 'dis');
    const own = log.asked.filter((x) => x === 'say' || x === 'free').length;
    assert.ok(said.length >= (day.porte ? 2 : 3) && said.length <= 5, `${nom(day)}: ${said.length} lines are repeated`);
    assert.equal(regie.tally.oral, said.length + own, nom(day));
    assert.ok(regie.tally.oral >= (day.porte ? 7 : 8) && regie.tally.oral <= 14, `${nom(day)}: ${regie.tally.oral} times aloud`);
    for (const { line } of said) assert.ok(line.fr && line.de && line.en);
    // a sentence somebody has just said themselves is not said again by another voice
    assert.ok(log.said.filter((l) => l.who === 'toi').every((l) => l.de || !log.steps.some((s) => s.do === 'free' && s.help.fr === l.fr)));
  }
  const quiet = player(JOURS[0]);
  await inTime(quiet.done);
  assert.equal(quiet.regie.tally.oral, 0);
  assert.ok(!quiet.log.asked.includes('dis'), 'nobody is asked to speak where nobody listens');
});

test('in a scene that moves, a sentence of one’s own with a line break in it is one try, and the scene goes on', async () => {
  const bouge = (s) => ['trajet', 'chemin', 'marche'].includes(s?.do);
  for (const n of [2, 3, 5]) {
    const made = enMouvement(SAISON.B1.find((d) => d.n === n), 'B1');
    const regie = new Regie({ ...made, steps: made.steps.filter(bouge) }, { say: async () => {}, hush() {}, wait: async () => {}, sound: { right() {}, wrong() {}, found() {}, end() {} }, chosen: {}, choose() {} });
    const told = ['oui:e:Il y a un monsieur\navec un parapluie rouge.', 'part:0.5', 'oui:Tourne à gauche,\r\n\r\npuis à droite.', 'non:', 'fin'];
    const look = () => {
      if (regie.view.over) return;
      if (bouge(regie.view.ask) && regie.reply) regie.answer(told.shift() ?? 'fin');
      setImmediate(look);
    };
    setImmediate(look);
    await regie.play(0);
    assert.deepEqual([told.length, regie.tally.asked, regie.tally.right, regie.tally.said, regie.tally.ecrit], [0, 3, 2, 2, 1], `episode ${n}`);
  }
});

test('numbers are written out the way they are said', () => {
  assert.deepEqual([0, 16, 21, 46, 70, 71, 80, 81, 91, 99].map(nombre), ['zéro', 'seize', 'vingt et un', 'quarante-six', 'soixante-dix', 'soixante et onze', 'quatre-vingts', 'quatre-vingt-un', 'quatre-vingt-onze', 'quatre-vingt-dix-neuf']);
  assert.equal(enLettres('on prend le 46 à 1h30'), 'On prend le quarante-six à une heure trente');
  assert.equal(enLettres('En 1998, 3,5 km, 20 %.'), 'En 1998, 3,5 km, vingt %.');
});

test('the microphone stops by itself: after the sentence, not in the middle of it, and not in a noisy room', () => {
  const run = (levels, ear = new Silence()) => { for (let i = 0; i < levels.length; i += 1) { const r = ear.hear(levels[i], i * 60); if (r !== 'on') return [r, i * 60]; } return ['on', levels.length * 60]; };
  const of = (level, ms) => new Array(Math.round(ms / 60)).fill(level);
  const [why, at] = run([...of(0.004, 600), ...of(0.2, 1200), ...of(0.005, 900), ...of(0.18, 700), ...of(0.004, 4000)]);
  assert.equal(why, 'fini');
  assert.ok(at > 4700 && at < 5300, `${at}: a breath in the middle is not the end`);
  assert.equal(run([...of(0.03, 700), ...of(0.25, 1500), ...of(0.03, 4000)])[0], 'fini', 'in a room that hums');
  assert.deepEqual(run(of(0.004, 9000))[0], 'rien');
  assert.equal(run([...of(0.004, 400), 0.3, ...of(0.004, 9000)])[0], 'rien', 'a knock on the table is not a word');
});

test('the minutes on the button follow the speed the learner chose', () => {
  const day = JOURS[0];
  const [none, quiet, normal, fast] = [undefined, 218, 400, 606].map((s) => engine.minutesDe(day, false, s));
  assert.ok(Math.abs(none - quiet) <= 1, 'until the server has said it, about the quiet round');
  assert.ok(quiet < normal && normal < fast && fast - quiet <= 8, `${quiet}, ${normal}, ${fast}`);
});

test('«written» at the end of a day is what was typed: nothing laid from tiles, nothing said aloud (#1323)', async () => {
  const { Fin } = require('./Jour.tsx');
  const { mots } = require('./mots.ts');
  const free = { do: 'free', talk: ['margaux-3', 0], goal: { de: '', en: '' }, help: { fr: 'J’ai lu.', de: '', en: '' }, hears: [{ id: 'x', kw: /lu/, ok: true, lines: [] }], other: [] };
  const build = { do: 'build', goal: { de: '', en: '' }, fr: 'Je lis un livre.', de: '', en: '' };
  const play = async (level, how) => {
    const regie = new Regie({ ...JOURS[1], steps: [build, free, free] }, {
      say: async () => {}, hush() {}, wait: async () => {}, sound: { right() {}, wrong() {}, found() {}, end() {} }, chosen: {}, choose() {}, cran: new Cran(level),
    });
    const look = () => {
      const { ask, over, verdict, live, thinking } = regie.view;
      if (over) return;
      if (ask && !verdict && !live && !thinking && regie.reply) regie.answer(ask.do === 'build' ? ask.fr : 'J’ai lu.', ...(ask.do === 'free' ? how : []));
      setImmediate(look);
    };
    setImmediate(look);
    await inTime(regie.play(0));
    return regie.tally;
  };
  const end = (tally, lang) => renderToStaticMarkup(React.createElement(Fin, { tally, objects: [], leaves: 0, cadeaux: [], lang, doux: false, more: false, onDone() {} }));
  const laid = await play(1, [false, true]);
  assert.deepEqual([laid.said, laid.ecrit, laid.oral], [3, 0, 0]);
  const typedToo = await play(3, []);
  assert.deepEqual([typedToo.said, typedToo.ecrit], [3, 3]);
  const spoken = await play(1, [true]);
  assert.deepEqual([spoken.oral, spoken.ecrit], [2, 0]);
  for (const lang of ['de', 'en']) {
    assert.doesNotMatch(end(laid, lang), /jr-fin__n/, 'a day of tiles says nothing of writing');
    assert.ok(end(typedToo, lang).includes(mots(lang).sentences(3)));
    const both = end({ ...spoken, ecrit: 1 }, lang);
    assert.ok(both.includes(mots(lang).spoken(2)) && both.includes(mots(lang).sentences(1)), 'said and written, each by itself');
    const first = renderToStaticMarkup(React.createElement(Fin, { tally: { ...laid, said: 4, ecrit: 1 }, objects: [], leaves: 0, cadeaux: [], lang, doux: true, more: false, onDone() {} }));
    assert.ok(first.includes(mots(lang).sentences(1)) && first.includes(mots(lang).built(3)) && /jr-fin__n[^]*jr-fin__n/.test(first), 'at A1 no sentence counts twice');
  }
});

test('Romy’s story: what was laid from tiles and mended, or shown by her, is not «written»', async () => {
  const told = async (tries) => {
    let n = 0;
    const lire = async () => { n += 1; return n < tries.length ? { live: null, draft: 'J’ai lu.', marks: [], lache: true } : { live: { on: true, say: null } }; };
    const step = { do: 'free', lire, goal: { de: '', en: '' }, help: { fr: 'J’ai lu.', de: '', en: '' }, hears: [], other: [] };
    const regie = new Regie({ ...JOURS[1], steps: [step] }, {
      say: async () => {}, hush() {}, wait: async () => {}, sound: { right() {}, wrong() {}, found() {}, end() {} }, chosen: {}, choose() {}, cran: new Cran(1),
    });
    const look = () => {
      if (regie.view.over) return;
      if (regie.view.ask && !regie.view.thinking && regie.reply) regie.answer(...tries[n]);
      setImmediate(look);
    };
    setImmediate(look);
    await inTime(regie.play(0));
    return regie.tally.ecrit;
  };
  assert.equal(await told([['J’ai lu.']]), 1);
  assert.equal(await told([['J’ai lui.'], ['J’ai lu.']]), 1, 'mended by hand');
  assert.equal(await told([['J’ai lu.', false, true], ['J’ai lu un livre.']]), 0);
  assert.equal(await told([['J’ai lui.'], ['']]), 0, 'she wrote it');
});
