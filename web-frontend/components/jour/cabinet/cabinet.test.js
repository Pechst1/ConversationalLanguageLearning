/* Le cabinet · the chapters of the themes, and what every level of one promises. Whoever writes the next chapter gets
 * these tests for nothing: they go over every journey there is.
 *   node --test components/jour/cabinet/cabinet.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');

require('../../../node_modules/sucrase/register/ts');
require('../../../node_modules/sucrase/register/tsx');
const ROOT = path.resolve(__dirname, '../../..');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  return originalResolve.call(this, request.startsWith('@/') ? path.join(ROOT, request.slice(2)) : request, ...rest);
};
const React = require(path.join(ROOT, 'node_modules/react'));
const { renderToStaticMarkup } = require(path.join(ROOT, 'node_modules/react-dom/server'));
global.React = React;

const engine = require('../engine.ts');
const { cahier } = require('../cahier.ts');
const { ajouterMots, gloss, key } = require('../script/glossary.ts');
const { LIVRE } = require('../script/livre.ts');
const { Cran, FAUX, JUSTE, Pratique, SU, hole } = require('../pratique.ts');
const { Regie } = require('../regie.ts');
const { Cabinet } = require('./Cabinet.tsx');
const { nu } = require('./deroule.tsx');
const { lire } = require('./SceneBoutique.tsx');
const PAROLES = require('./paroles.json');
const { IMAGES } = require('./images.ts');
const { MOTS } = require('./mots.ts');
const { BASE, VIDE, conseil, ecrits, jourDe, relire, reprise, suivant } = require('./niveaux.ts');
const { poudre } = require('./poudre.ts');
const { TEXTES } = require('./textes.ts');
const flags = require('../../../launch-flags.json');

const VOYAGES = [poudre];
const CLOUS = poudre.chapitres.find((c) => c.id === 'clous');
/** The scenes in which somebody writes a sentence of their own. */
const PARLANTES = ['tableau', 'plan', 'boutique', 'registre', 'route', 'proces', 'bourse', 'caisse', 'vote', 'frise'];
const FASSUNGEN = VOYAGES.flatMap((v) => v.chapitres.flatMap((c) => ecrits(c).map((niveau) => ({ c, niveau, f: c.niveaux[niveau], nom: `${c.id} ${niveau}` }))));
const plat = (steps) => steps.flatMap((s) => (s.do === 'when' ? [s, ...plat(s.then), ...plat(s.else)] : [s]));
const pieces = (f) => plat(f.day.steps).filter((s) => s.do === 'theme').map((s) => s.piece);
const temps = (f, genre, t) => pieces(f).filter((p) => p.genre === genre).flatMap((piece) => piece.temps.filter((x) => x.t === t).map((x) => ({ piece, x })));
/** Everything with a French and a German text, wherever it stands. */
function textes(o, sur = []) {
  if (!o || typeof o !== 'object' || o instanceof RegExp) return sur;
  if (Array.isArray(o)) { o.forEach((x) => textes(x, sur)); return sur; }
  // on the road «de» is where a messenger sets out from
  if (typeof o.de === 'string' && o.vers === undefined) sur.push(o);
  Object.values(o).forEach((x) => textes(x, sur));
  return sur;
}
const modeles = (o, sur = []) => {
  if (o instanceof RegExp) sur.push(o);
  else if (o && typeof o === 'object') Object.values(o).forEach((x) => modeles(x, sur));
  return sur;
};
ajouterMots(MOTS);

/** Somebody who plays a level without a screen; the big scenes say themselves when they are over. */
async function jouer(day, { bad = false } = {}) {
  const log = { dits: [], demande: [], at: [] };
  let kept = null;
  const book = cahier({ memory: { read: () => kept, write: (x) => { kept = x; } } });
  const cran = new Cran(2);
  const chosen = {};
  const regie = new Regie(day, {
    say: async (l) => { log.dits.push(l.fr); }, hush() {}, wait: async () => {}, sound: { right() {}, wrong() {}, found() {}, end() {} },
    chosen, choose: (k, v) => { chosen[k] = v; }, cran, oral: () => false,
    practice: async () => new Pratique(await book.open(day, 'de'), { cran, file() {} }),
  });
  let fini = false;
  void regie.play(0, (n) => log.at.push(n)).then(() => { fini = true; });
  const vus = new Set();
  const faux = (x) => { const k = x.id ?? x; if (!bad || vus.has(k)) return false; vus.add(k); return true; };
  for (let i = 0; i < 4000 && !fini; i += 1) {
    await new Promise((done) => { setImmediate(done); });
    const v = regie.view;
    if (v.over) break;
    if (v.verdict && (!v.verdict.ok || v.verdict.better || v.verdict.why)) { regie.next(); continue; }
    const s = v.ask;
    if (!s || v.verdict || v.live || v.thinking || v.found || !regie.reply) continue;
    if (s.do === 'prep') {
      if (!v.ex) continue;
      const { kind, format, phrase, carte } = v.ex;
      const mal = kind !== 'note' && faux(v.ex);
      regie.answer(mal ? '' : kind === 'note' ? 'ok' : kind === 'mot' ? carte.fr : kind === 'carte' ? SU : format === 'judge' ? (phrase.lie ? FAUX : JUSTE) : format === 'choose' || format === 'type' ? phrase.w : phrase.fr);
      continue;
    }
    log.demande.push(s.do);
    const mal = faux(s);
    if (s.do === 'theme') regie.answer('fin');
    else if (s.do === 'say') regie.answer(s.options.find((o) => Boolean(o.ok) !== mal).fr);
    else if (s.do === 'bet' || s.do === 'choice') regie.answer(s.options[bad ? 1 : 0].id);
    else if (s.do === 'free') regie.answer(mal ? 'xyz' : s.help.fr);
    else if (s.do === 'build') regie.answer(mal ? 'non' : s.fr);
    else if (s.do === 'write') regie.answer(mal ? 'non' : s.line.fr);
    else if (s.do === 'gap') regie.answer(mal ? s.not[0] : s.w);
    else regie.answer(mal ? 'non' : 'ok');
  }
  return { ...log, fini, regie };
}

test('the sample is switched off for everybody, and its days are none of the season’s', () => {
  assert.equal(flags.jourCabinet, false);
  const season = Object.values(LIVRE).flat().map((d) => d.n);
  assert.ok(!season.some((n) => n >= BASE && n < BASE + 10));
  for (const { c, f, niveau } of FASSUNGEN) assert.equal(f.day.n, jourDe(niveau, c.id));
  const ns = FASSUNGEN.map(({ f }) => f.day.n);
  assert.equal(new Set(ns).size, ns.length, 'every level of every chapter is a day of its own');
  // what somebody has already played keeps its number, whatever is written later
  assert.deepEqual(['A2', 'B1', 'B2'].map((x) => jourDe(x, 'clous')), [961, 962, 963]);
});

test('A2, B1 and B2 are all there, each with its own rule, its own words and something only it finds', () => {
  for (const c of VOYAGES.flatMap((v) => v.chapitres)) {
    assert.deepEqual(ecrits(c), ['A2', 'B1', 'B2']);
    const all = ecrits(c).map((x) => c.niveaux[x]);
    const ids = all.map((f) => f.day.learn.lecon.unit);
    assert.equal(new Set(ids).size, all.length, 'three rules');
    const words = all.flatMap((f) => f.day.learn.words.map((w) => w.fr));
    assert.equal(new Set(words).size, words.length, 'no word is taught twice');
    const finds = all.flatMap((f) => f.trouvailles.map((x) => x.id));
    assert.equal(new Set(finds).size, finds.length, 'no find twice');
    for (const f of all) assert.ok(f.trouvailles.length >= 2 && f.sais.length === 3 && f.neuf.de && f.but.de);
    // a higher level is a chapter of its own: hardly a line of the lower one comes back word for word
    const dits = all.map((f) => new Set(textes(f.day).filter((l) => l.who && l.fr.split(' ').length > 3).map((l) => l.fr)));
    for (const [i, a] of dits.entries()) for (const b of dits.slice(i + 1)) assert.ok([...b].filter((l) => a.has(l)).length / b.size < 0.15, `${i}: too much of it is the same`);
  }
  const c = CLOUS;
  assert.deepEqual(['A1', 'A2', 'B1', 'B2', 'C1', null].map((x) => conseil(c, x)), ['A2', 'A2', 'B1', 'B2', 'B2', 'B1']);
  assert.deepEqual(['A2', 'B1', 'B2'].map((x) => suivant(c, x)), ['B1', 'B2', null]);
});

test('a level goes on where it was left, and a bookmark nobody can use any more starts it again', () => {
  const c = CLOUS;
  const long = c.niveaux.B1.day.steps.length;
  const le = (at, fait = {}) => reprise(c, 'B1', { ...VIDE, at: { 'clous.B1': at }, fait });
  assert.deepEqual([le(undefined), le(4), le(long - 1), le(long), le(-1), le('x')], [0, 4, long - 1, 0, 0, 0]);
  assert.equal(le(4, { 'clous.B1': 'x' }), 4, 'played before: the second time is kept as well');
  for (const text of [null, '', '{', '[]', '{"v":2}', '{"v":1}', '{"v":1,"fait":null,"at":[],"dit":3}']) assert.deepEqual(relire(text), VIDE, String(text));
  assert.deepEqual(relire('{"v":1,"at":{"clous.B1":3}}').at, { 'clous.B1': 3 });
});

test('every level is played to its end, whoever is right or wrong, and the learner speaks more than once', async () => {
  for (const { f, nom } of FASSUNGEN) for (const bad of [false, true]) {
    const { fini, demande, regie } = await jouer(f.day, { bad });
    assert.ok(fini || regie.view.over, `${nom}: ${demande.at(-1)}`);
    const innen = PARLANTES.reduce((s, g) => s + temps(f, g, 'ecris').length + temps(f, g, 'mien').length + temps(f, g, 'decris').length + temps(f, g, 'persuade').reduce((k, { x }) => k + x.tours.length, 0), 0);
    assert.ok(demande.filter((d) => d === 'free').length + innen >= { A2: 3, B1: 5, B2: 5 }[nom.slice(-2)], `${nom}: own sentences`);
    assert.ok(new Set(pieces(f).map((p) => p.genre)).size >= 4, `${nom}: four kinds of scene`);
  }
});

test('every text is there in all three languages, and keeps the typography', () => {
  for (const { f, nom } of FASSUNGEN) for (const x of textes(f)) {
    assert.ok(x.de.trim() && x.en?.trim(), `${nom}: ${JSON.stringify(x)}`);
    if (x.fr === undefined) continue;
    assert.doesNotMatch(x.fr, /'|"|\w[!?;»]|«\S/, `${nom}: ${x.fr}`);
  }
  for (const lang of ['de', 'en']) for (const [k, v] of Object.entries(TEXTES[lang])) assert.ok(v, `${lang} ${k}`);
});

test('nobody is told whether Camille or the learner is a man or a woman', () => {
  for (const { f, nom } of FASSUNGEN) {
    const all = textes(f.day);
    for (const l of all.filter((x) => x.fr)) assert.doesNotMatch(l.fr, /\b(monsieur|madame|mademoiselle)\b/i, `${nom}: ${l.fr}`);
    // what the learner says, or is offered to say
    const mine = [...all.filter((l) => l.who === 'vous'), ...plat(f.day.steps).filter((s) => s.do === 'free').map((s) => s.help), ...plat(f.day.steps).filter((s) => s.do === 'say').flatMap((s) => s.options)];
    for (const l of mine) assert.doesNotMatch(l.fr, /\bje (suis|serais|m’étais|me suis) (\w+ )?\w+(é|ée|i|ie|u|ue)\b/i, `${nom}: ${l.fr}`);
  }
});

test('what is not certain is not said as a fact', () => {
  // docs/story/kabinett.md: what the sources do not carry
  const JAMAIS = [/(n’avai(t|ent)|sans) (pas de |plus de |aucune )?poudre du tout/i, /qu’ils mangent de la brioche/i, /\b(tonnes?|kilos?) de poudre/i, /\bpièges? de Launay/i, /\b(a|ont) tiré (avec )?(ses|les|des) clous/i,
    /roi ne savait (absolument )?rien/i, /pas de pères/i,
    // who paid, who was asked, what was sold
    /Marie-Antoinette (a dit|aurait dit)/i, /tous les (députés|villages) (sont|ont|veulent)/i, /\b(pierre|encrier) authentique de la Bastille/i, /\b(est venu|est allé|va|entre) à pied/i, /(Lafayette|Ormesson)/,
    // the plate nobody can date, and the causes nobody can weigh
    /assiette de Lila (est|était) (vraie|fausse|authentique|ancienne|une copie)/i, /\b(la seule cause|l’unique cause)\b/i];
  for (const { f, nom } of FASSUNGEN) for (const x of textes(f)) for (const re of JAMAIS) assert.doesNotMatch(x.fr ?? '', re, nom);
});

test('a theme neither needs the main story nor gives it away', () => {
  const all = JSON.stringify(VOYAGES, (_, v) => (v instanceof RegExp ? undefined : v));
  assert.doesNotMatch(all, /\b(Odile|Lucien|incendie|Solvel|Marin|Margaux|Bastien)\b/);
});

test('every word has a meaning', () => {
  const noms = new Set(['alphonse', 'artois', 'bella', 'calonne', 'castres', 'chamonix', 'david', 'd', 'e', 'fresnoy', 'gavroche', 'gerle', 'gouges', 'hugo', 'karr', 'louis', 'marie-antoinette', 'martin-dauch', 'millin', 'mirabeau', 'nancy', 'napoléon', 'olympe', 'palloy', 'poitou', 'pommoy', 'pyrénées-orientales', 'robespierre', 'rousseau', 'saint-domingue', 'seine', 'sieyès', 'victor', 'villy', 'xvi',
    'f', 'gus', 'gustave', 'langres', 'n°', 'paris', 'romy', 'x', 'rait', 'bailly', 'besenval', 'châtillon', 'duquesnoy', 'franklin', 'liancourt', 'm', 'meudon', 'noailles', 'sainte-apolline', 'versailles', 'weber', 'champfleury', 'eudel', 'lila', 'loire', 'nevers', 'troyes', 'champagne', 'necker', 'paul']);
  const manque = new Set();
  for (const { f } of FASSUNGEN) for (const x of textes(f.day)) for (const w of (x.fr ?? '').replace(/\*/g, '').replace(/ ([!?:;»])/g, '$1').split(/\s+/)) {
    const k = key(w);
    if (!/[a-zà-ÿ]/i.test(k) || /^[a-z]{1,2}'«?$/.test(k) || noms.has(k) || noms.has(k.replace(/^[a-z]{1,2}'/, ''))) continue;
    if (!gloss(w, 'de') || !gloss(w, 'en')) manque.add(k);
  }
  assert.deepEqual([...manque], []);
});

test('the words to keep are heard in the chapter, and its sentences can be told apart', () => {
  for (const { f, nom } of FASSUNGEN) {
    const dits = new Set(textes(f.day).filter((l) => l.fr && l.line === undefined).map((l) => l.fr));
    for (const w of f.day.learn.words) {
      assert.ok(dits.has(w.line), `${nom}: «${w.line}»`);
      assert.ok(hole(w.line, w.form ?? w.fr.replace(/^(l’|le |la |les )/, '')), `${nom}: ${w.fr} in «${w.line}»`);
    }
    const { lecon, rules } = f.day.learn;
    assert.equal(rules[0], lecon.unit);
    assert.ok(lecon.items.length === 5 && new Set(lecon.items.map((i) => i.format)).size >= 4, `${nom}: five, asked in different ways`);
    for (const i of lecon.items) {
      const good = [...i.accept, i.fr].map(engine.norm);
      for (const x of i.traps) assert.ok(!i.fill.includes(x) && !good.includes(engine.norm([i.a, x, i.b].join(' '))), `${i.id}: ${x}`);
      assert.ok(i.de && i.en && !good.includes(engine.norm(i.wrong)), i.id);
    }
  }
});

test('the rule of a chapter is the one that is practised in it', async () => {
  // a rule the season has no sentences for needs its own title, or the notebook quietly takes another one
  for (const { f, nom } of FASSUNGEN) {
    const ronde = await cahier({ memory: { read: () => null, write() {} } }).open(f.day, 'de');
    const today = ronde.rules.filter((r) => r.role === 'today');
    assert.deepEqual(today.map((r) => r.unit), [f.day.learn.lecon.unit], nom);
    assert.deepEqual(today[0].items.map((i) => i.id), f.day.learn.lecon.items.map((i) => i.id), nom);
  }
});

test('the right piece is not always the first one', () => {
  for (const { f, nom } of FASSUNGEN) {
    const firsts = ['rapporte', 'plaide', 'phrase'].flatMap((was) => ['route', 'proces', 'caisse', 'vote'].flatMap((g) => temps(f, g, was))).filter(({ x }) => x.puis || x.ok).flatMap(({ x }) => {
      const q = x.puis?.rangs ? x.puis : x;
      return q.rangs.map((r, i) => engine.shuffled(r, `${q.ask.en} ${i}`)[0].id === q.ok[i]);
    });
    if (firsts.length > 1) assert.ok(!firsts.every(Boolean) && firsts.filter(Boolean).length <= firsts.length * 0.6, `${nom}: ${firsts}`);
  }
});

test('the patterns are written the way a sentence reaches them: small, without accents', () => {
  for (const { f, nom } of FASSUNGEN) for (const re of modeles(f.day)) assert.doesNotMatch(re.source.replace(/\[’'?[^\]]*\]/g, ''), /[à-ÿA-ZÀ-ß]/, `${nom}: ${re.source.slice(0, 60)}`);
});

test('what the help offers is understood, and nonsense is not', () => {
  for (const { f, nom } of FASSUNGEN) {
    for (const s of plat(f.day.steps).filter((x) => x.do === 'free')) {
      const id = engine.meaning(s, s.help.fr);
      assert.ok(s.hears.find((h) => h.id === id)?.ok, `${nom}: «${s.help.fr}» (${id})`);
      // «what do you take along?» may be answered with anything; everywhere else nonsense is not praised
      if (!s.hears.some((h) => h.kw.source === '.')) assert.equal(engine.meaning(s, 'banane'), null, nom);
      assert.ok(s.other.length, nom);
    }
    for (const genre of PARLANTES) for (const { x } of [...temps(f, genre, 'ecris'), ...temps(f, genre, 'mien')]) {
      assert.ok(x.hears.find((h) => h.kw.test(nu(x.help.fr)))?.ok, `${nom}: «${x.help.fr}»`);
      assert.ok(!x.hears.some((h) => h.kw.test('banane')) && x.other.length, nom);
    }
  }
});

/** Sentences of learners, and what they have to be heard as; `null`: nobody understands it, and somebody asks again. */
test('a choice can be got right', () => {
  const sans = (o) => (!o || typeof o !== 'object' || o instanceof RegExp ? [] : [...(o.t === 'choix' && !o.options.some((x) => x.ok) ? [o.ask.de] : []), ...Object.values(o).flatMap(sans)]);
  for (const { f, nom } of FASSUNGEN) assert.deepEqual(sans(f.day.steps), [], nom);
});
const PHRASES = {
  'clous A2': [
    [/neue Schild/, { poudre: ['Ils vont à la Bastille pour la poudre.', 'Les gens cherchent des balles.', 'Il n’y a plus de poudre à l’Arsenal, mais il y en a à la Bastille.', 'Ce n’est pas pour libérer les prisonniers, c’est pour la poudre.'], '!': ['Il n’y a pas de poudre à la Bastille.', 'Ils ne vont pas chercher la poudre.', 'Pour libérer les prisonniers.', 'Parce que c’est beau.'] }],
    [/wohin du gehst/, { maison: ['Je reste à la maison.'], bastille: ['Je vais avec la foule.'], '!': ['Je ne sais pas.', 'asdf', 'bonjour'] }],
    [/nicht mehr gibt/, { prison: ['Il n’y a plus de prison.', 'Les tours ne sont plus là.', 'La Bastille a disparu.'], '!': ['Il n’y a plus personne.', 'Il n’y a plus de maisons.', 'La prison.'] }],
  ],
  'clous B1': [
    [/neue Schild/, { poudre: ['Parce qu’on y avait mis la poudre.', 'Ce n’était pas pour les prisonniers : on y avait transporté des barils de poudre.', 'On avait transporté la poudre de l’Arsenal à la Bastille.'], '!': ['On n’avait pas transporté la poudre.', 'On avait transporté la poudre à l’Arsenal.', 'Ils voulaient libérer les prisonniers.', 'Parce que le roi était méchant.'] }],
    [/was du gemacht hast/, { maison: ['J’avais peur, alors je n’ai rien fait.', 'Je ne suis pas sorti, parce que j’avais entendu des coups de fusil.'], aller: ['J’ai suivi la foule parce qu’on avait trouvé de la poudre.'], loin: ['J’avais quitté Paris la veille.'], '!': ['Je ne sais pas.', 'banane banane'] }],
    [/in Rage/, { menage: ['Chez nous, c’est la poubelle.'], autre: ['C’est quand il pleut.'], '!': ['Je ne sais pas.', 'banane banane'] }],
    [/Nägel nicht mehr/, { avait: ['Parce qu’il avait trouvé des balles.', 'On lui avait donné six balles.'], balles: ['Il a six balles.'], '!': ['Il ne les aimait pas.'] }],
  ],
  'clous B2': [
    [/offen bleibt/, { deux: ['On sait que la poudre était à la Bastille, mais on ignore ce que sont devenus les clous.', 'Humbert a reçu six balles ; en revanche, rien ne prouve qu’il ait tiré avec.', 'La poudre avait été transportée à la Bastille. Humbert aurait acheté des clous.'], '!': ['La poudre était à la Bastille.', 'On ne sait pas si Humbert a acheté des clous.', 'Personne ne sait ce que sont devenus les clous.', 'C’est une belle histoire.'] }],
    [/Pulver oder Symbol/, { deux: ['Certes, c’était un symbole, mais ils voulaient la poudre.'], poudre: ['Ce n’était pas un symbole, ils avaient besoin de munitions.'], symbole: ['La Bastille était le symbole du pouvoir du roi.'], '!': ['Ce n’était pas un symbole.'] }],
  ],
  'rien A2': [
    [/neue Schild/, { chasse: ['Il ne chasse pas.', 'Parce qu’il n’a pas chassé.', 'Il n’a rien pris ce jour-là.', 'Le roi n’est pas allé à la chasse.', 'Il n’a pas pris de cerf.'], '!': ['Il a chassé.', 'Le roi a chassé le 14 juillet.', 'Parce que le roi dormait.', 'Il n’a rien fait.', 'Je ne sais pas.', 'Il n’a chassé pas.', 'Le roi n’a pas pris la Bastille.', 'Il n’a rien compris, il chassait.'] }],
    [/noch nie/, { voyage: ['Je n’ai jamais visité Rome.'], manger: ['Je n’ai jamais mangé d’huîtres.'], autre: ['Je n’ai jamais appris le piano.'], '!': ['Je ne sais pas.', 'J’ai un chien.', 'Je n’ai vu jamais Paris.'] }],
    [/gestern nicht/, { travail: ['Je n’ai pas travaillé.'], mange: ['Je n’ai rien mangé.'], sorti: ['Rien, je ne suis pas sorti.', 'Je n’ai vu personne.'], autre: ['Je n’ai pas dormi.', 'J’ai pas dormi.', 'Je n’ai pas fait la cuisine.'], '!': ['bonjour', 'J’ai travaillé.', 'Je n’ai mangé rien.', 'Je ne sais pas.', 'Rien.'] }],
  ],
  'rien B1': [
    [/was das Wort bedeutet und/, { deux: ['On l’avait prévenu, mais il n’avait rien pris.', 'On lui avait dit que la Bastille était prise, mais il n’avait pas chassé.', 'Le roi le savait, mais « rien » veut dire : pas de chasse.'], chasse: ['Parce qu’il n’avait pas pris de cerf.'], '!': ['Personne n’avait prévenu le roi, et il n’avait pas chassé.', 'On ne lui avait rien dit, il n’a pas chassé.', 'Le roi avait bien chassé.', 'On avait prévenu le roi.', 'Il était fatigué.', 'Le roi avait chassé ce jour-là.'] }],
    [/was «rien» in diesem/, { chasse: ['Quand il ne chasse pas, il écrit « rien ».', 'Les autres ont chassé, mais pas lui.', 'Il n’a pas chassé.', 'Ça veut dire qu’il n’était pas à la chasse.', 'Un jour sans chasse.'], '!': ['Il est allé à la chasse.', 'Il est triste.'] }],
    [/Was hatte der König getan/, { renvoye: ['Le roi lui a écrit de quitter la France.', 'Il l’avait congédié.', 'Le roi l’avait renvoyé.', 'Il a viré Necker.', 'Le roi lui avait demandé de partir.'], aime: ['Les Parisiens l’aimaient beaucoup.'], '!': ['Je ne sais pas.', 'Il est parti en voyage.', 'Le roi ne l’avait pas renvoyé.', 'Le roi aimait la chasse.', 'Les Parisiens n’aimaient pas Necker.'] }],
    [/Berichte dem König/, { avait: ['On m’a dit que les gens avaient faim.', 'Sire, on m’a raconté que la prison était tombée.'], present: ['On m’a dit que le gouverneur est mort.', 'On m’a dit que les Parisiens ont pris la Bastille.'], bastille: ['La Bastille est prise !'], '!': ['Bonjour.', 'Je ne sais pas.'] }],
  ],
  'rien B2': [
    [/was das Wort im Tagebuch/, { deux: ['« Rien » signifie qu’il n’a pas chassé ; on ne peut pas en conclure qu’il était indifférent.', 'Bien que ce mot parle de la chasse, il ne dit pas ce que le roi pensait.'], '!': ['Le roi n’a pas chassé, et il s’en moquait.', '« Rien » prouve qu’il était indifférent et qu’il n’a pas chassé.', 'Il n’a pas chassé.', 'Ça ne prouve pas qu’il était indifférent.', 'Le roi s’en moquait.'] }],
    [/Nimm Stellung/, { deux: ['D’accord, c’est choquant, mais c’était un carnet privé.'], devait: ['Oui, il aurait dû parler du peuple.'], fils: ['Son fils venait de mourir.'], '!': ['Bien que c’est un roi, il a raison.', 'Je ne sais pas.', 'Bonjour Gus.'] }],
    [/Stück weit recht/, { deux: ['C’est froid, certes, mais ça veut juste dire : pas de chasse.'], chasse: ['Il n’a pas pu chasser.'], '!': ['Je ne sais pas.'] }],
    [/zum Sieger/, { concede: ['Tu as beau être fier, tu n’as rien prouvé.', 'Bien que tu aies une balance, tu n’as pas gagné.'], preuve: ['Ça ne prouve rien.', 'Je ne suis pas d’accord.'], '!': ['Bravo, Gus.', 'Oui, tu as raison, le roi s’en moquait.', 'Bien que tu as raison, il chasse.'] }],
    [/was in deinem Kalender/, { travail: ['Il verrait seulement mes réunions.'], grave: ['Mon père est malade, et ce n’est pas écrit.'], '!': ['Je ne sais pas.', 'Je veux partir.'] }],
  ],
  'paie A2': [
    [/teurer oder billiger ist als früher/, { cafe: ['Le café est plus cher qu’avant.', 'Chez nous, la bière est moins chère.'], loyer: ['Mon appartement est plus cher.', 'Les loyers sont trop hauts.'], transport: ['Le train coûte plus qu’avant.'], '!': ['Le café est plus cher comme avant.', 'Je ne sais pas.', 'bonjour'] }],
    [/zwei der Männer/, { compare: ['Le paysan est plus vieux.', 'Il est plus fatigué que l’abbé.'], riche: ['L’homme d’Église est moins fatigué que le paysan.', 'Les deux autres sont plus riches que lui.'], '!': ['Le paysan est plus riche que le noble.', 'Le paysan est plus vieux comme les autres.', 'Il est fatigué.'] }],
    [/fünfundzwanzig Sous/, { cher: ['C’est trop cher !', 'Je n’ai pas assez d’argent.'], famille: ['J’ai trois enfants et ils ont faim.'], moitie: ['Je voudrais la moitié.'], '!': ['Bonjour.', 'Il fait beau.'] }],
    [/teurer oder größer als was/, { pain: ['Le pain est plus cher en 1789 qu’en 1788.', 'Un pain coûte plus de la moitié de la journée.'], dette: ['La dette du roi est plus grande que la cour.'], '!': ['Le pain est moins cher qu’en 1788.', 'Le pain n’est pas plus cher.', 'La cour est plus grande que la dette.', 'Je ne sais pas.'] }],
  ],
  'paie B1': [
    [/was die Zeichnung sagen will/, { paie: ['C’est toujours le paysan qui paie.', 'Les pauvres paient pour les riches.'], travaille: ['Le vieux travaille pour les autres.'], '!': ['Le paysan ne paie rien.', 'Il est content.'] }],
    [/als Erstes ändern würdest/, { ecole: ['Je donnerais plus d’argent aux écoles.'], riches: ['Les riches paieraient plus d’impôts.'], sante: ['Il y aurait plus de médecins.'], '!': ['Si je serais ministre, je changerais tout.', 'Je ne sais pas.'] }],
    [/beiden Zeichnungen/, { toujours: ['Il y a toujours quelqu’un qui porte les autres.'], change: ['Avant, c’était le paysan en bas.'], '!': ['Je ne sais pas.', 'C’est joli.'] }],
    [/Überzeuge den Grafen/, { danger: ['Si vous ne payez pas, le peuple viendra au château.'], juste: ['Ce serait plus juste.'], '!': ['Si vous paieriez, tout irait mieux.', 'Bonjour.'] }],
    [/Warum war die Kasse leer/, { deux: ['Le roi avait beaucoup de dettes et les nobles payaient peu.'], dette: ['Parce que le roi avait emprunté pour la guerre.', 'À cause des vieilles dettes.'], '!': ['C’est la faute de la reine.', 'Il n’y avait pas de dettes.', 'Parce que personne ne payait.', 'Le roi n’avait pas de dettes, mais les nobles ne payaient pas.'] }],
  ],
  'paie B2': [
    [/ein ehrlicher Satz/, { peu: ['Ils payaient, mais très peu par rapport à leurs revenus.'], trompe: ['C’est vrai, mais incomplet : ils étaient exemptés de la taille.'], '!': ['Faute de la vérité, c’est un mensonge.', 'Oui, c’est bien.'] }],
    [/Welche Steuer findest du gerecht/, { progressif: ['Les riches devraient payer davantage.'], pareil: ['Le même pourcentage pour tous, c’est plus simple.'], somme: ['Chacun paie la même somme.'], '!': ['Je ne sais pas.', 'Faute de l’argent, les pauvres paient moins.'] }],
    [/Was wäre das Problem dabei/, { trou: ['La caisse serait encore plus vide.', 'Le roi perdrait cinquante-huit millions.'], autre: ['Il faudrait un autre impôt pour remplacer le sel.'], '!': ['Il n’y a pas de problème.', 'Ça ne changerait rien.', 'Le trou ne serait pas plus grand.', 'Bonne idée !'] }],
    [/Argument des Notabeln/, { caisse: ['Certes, mais vu que la caisse est vide, le roi ne peut plus payer son armée.'], merite: ['L’honneur n’a pas besoin de privilèges.'], peuple: ['Le peuple aussi peut défendre le roi.'], '!': ['Faute de l’argent, tout s’arrête.', 'Vous avez raison.'] }],
    [/zahlten nichts» falsch/, { nuance: ['Les nobles payaient peu et échappaient à la taille.', 'La noblesse était exemptée de la taille, mais pas de tous les impôts.'], '!': ['Les nobles ne payaient rien.', 'Les nobles ne payaient jamais rien.', 'Le roi avait des dettes.', 'Les nobles payaient trop.'] }],
  ],
  'voix A2': [
    [/wovon es bei dir zu viel/, { voiture: ['Il y a trop de bruit.'], vert: ['Il n’y a pas assez de parcs.'], ville: ['Il y a trop de gens.'], '!': ['Il y a trop des voitures.', 'bonjour', 'Je ne sais pas.'] }],
    [/Beschreib den Saal/, { femmes: ['Il n’y a pas de femmes.'], voit: ['Il y a beaucoup de chapeaux.', 'Des colonnes, il y en a beaucoup.'], '!': ['Je ne sais pas.', 'Il y a beaucoup des hommes.'] }],
    [/Satz für den König/, { lapin: ['Il y a trop de lapins.'], sel: ['Nous n’avons pas de sel.'], argent: ['Les impôts sont trop chers.'], '!': ['Il y a trop des lapins.', 'Bonjour.'] }],
    [/Wer schreibt 1789/, { village: ['Les villages écrivent au roi, parce que le sel est trop cher.', 'Les gens parlent des lapins dans leur cahier.'], '!': ['Le roi écrit aux villages.', 'Le roi écrit au peuple.', 'Les villages n’écrivent pas au roi.', 'Je ne sais pas.'] }],
  ],
  'voix B1': [
    [/von deinem Platz aus/, { loin: ['Je suis très loin du roi.', 'Je ne vois rien.'], perruque: ['Je vois beaucoup de chapeaux.'], sens: ['J’ai faim.'], '!': ['Je ne sais pas.', 'bonjour'] }],
    [/für dein Viertel/, { calme: ['Je veux qu’il y ait plus d’arbres.'], gratuit: ['Je demande que le loyer soit moins cher.'], temps: ['Nous voulons que la pause soit plus longue.'], '!': ['Je veux que le bus est gratuit.', 'Je ne sais pas.'] }],
    [/Nein stehen lassen/, { libre: ['Chacun a le droit de dire non.'], preuve: ['Ils veulent montrer qu’ils sont honnêtes.'], '!': ['Je ne sais pas.'] }],
    [/Sag dem Präsidenten/, { nombre: ['Nous voulons que chaque voix compte, car nous sommes plus nombreux.'], juste: ['Je demande qu’on compte les têtes, c’est plus juste.'], gagne: ['Avec votre système, nous perdons toujours.'], '!': ['Nous voulons que chaque député a une voix.', 'Bonjour.', 'Vous avez raison.'] }],
    [/Was verlangte der Dritte Stand/, { pourquoi: ['Le tiers voulait que chaque tête compte, parce qu’il perdait toujours.'], voix: ['Le tiers voulait voter par tête.'], '!': ['Le tiers voulait du pain.', 'Je ne sais pas.'] }],
  ],
  'voix B2': [
    [/Abwesenden ins Bild/, { union: ['Il veut montrer l’union des religions.', 'David l’ajoute afin que l’Église catholique soit là.'], symbole: ['Il voulait créer un symbole plus fort.'], '!': ['Afin que tout le monde est là.', 'Je ne sais pas.'] }],
    [/Wählen ab sechzehn/, { oui: ['Oui, car le climat les concerne.'], non: ['Non, ils sont trop jeunes.', 'Je suis contre.'], '!': ['Oui, afin qu’ils peuvent décider.', 'Je ne sais pas.'] }],
    [/mit eigenen Worten/, { si: ['Si on peut la condamner à mort, on doit la laisser parler.', 'Puisqu’elle peut être exécutée, elle doit avoir une voix.'], egal: ['Elle demande l’égalité.'], '!': ['Je ne sais pas.', 'Elle a raison.'] }],
    [/1789 keine Stimme hat/, { femme: ['Je suis la veuve d’un boulanger et je veux voter.'], valet: ['Je travaille comme valet et j’exige une voix.'], esclave: ['Je viens de Saint-Domingue et je demande la liberté.'], '!': ['Afin que vous m’écoutez, je crie.', 'Je ne sais pas.'] }],
    [/Was wollte David zeigen/, { deux: ['David montre une nation unie, mais les femmes manquent.', 'Le tableau montre un serment ; les esclaves et les domestiques n’y sont pas.'], '!': ['David montre la nation unie.', 'Je ne sais pas.', 'Afin que la nation est unie, David oublie les femmes.'] }],
  ],
  'pierres A2': [
    [/Was machst du damit/, { prend: ['Je la prends et je la mets sur ma table.', 'Oui, je la garde à la maison.'], donne: ['Je la donne à ma mère.'], non: ['Non, elle est trop lourde.'], '!': ['Je mets la dans mon sac.', 'bonjour'] }],
    [/Andenken, das du hast/, { photo: ['J’ai une vieille photo de Paris.'], pierre: ['J’ai un coquillage dans ma chambre.'], cher: ['C’est une bague. Je la porte toujours.'], '!': ['J’ai une tasse. Je garde la dans ma cuisine.', 'Je ne sais pas.'] }],
    [/frag ihn etwas/, { vraie: ['Elle vient d’où ?', 'Vous avez un certificat ?'], cher: ['C’est trop cher.'], prend: ['Je la prends !'], oui: ['Oui, d’accord.'], non: ['Non merci.', 'Je ne la veux pas.'], '!': ['Je prends la.', 'bonjour'] }],
    [/Leute 1790 mit den Steinen/, { vendre: ['Les gens vendent des pierres de la Bastille.', 'Ils prennent les pierres et ils font des encriers.'], '!': ['Les gens ne vendent pas les pierres.', 'Ils prennent des pierres et ils vendent les.', 'Je ne sais pas.'] }],
  ],
  'pierres B1': [
    [/was man behalten sollte/, { garde: ['Je garderais un mur, pour se souvenir.'], tout: ['On devrait tout effacer.'], '!': ['Je ne sais pas.'] }],
    [/Lehne das Geschenk höflich ab/, { merci: ['Merci, c’est très gentil, mais je n’ai pas de place.'], sec: ['Non, c’est trop lourd.'], oui: ['D’accord, je la prends.'], '!': ['bonjour'] }],
    [/Mitbringsel/, { manger: ['J’achète toujours du fromage.'], rien: ['Je ne rapporte jamais rien.'], nature: ['Je prends un coquillage sur la plage.'], '!': ['Il est été acheté à Rome.', 'bonjour'] }],
    [/auf diesem Platz gebaut/, { elephant: ['On a construit un éléphant.'], bal: ['Une fête a été donnée sur les ruines.'], colonne: ['Une colonne a été construite.'], '!': ['L’éléphant est été démoli.', 'Je ne sais pas.'] }],
    [/Frag Palloy aus/, { preuve: ['Vous avez une preuve ?'], qui: ['Par qui est-ce que la pierre a été taillée ?'], prix: ['Combien coûte cette maquette ?'], '!': ['Bonjour.', 'Je ne sais pas.'] }],
    [/Was geschah mit der Bastille/, { deux: ['Elle a été démolie et les gens voulaient un souvenir.', 'Les pierres ont été vendues parce que la Bastille était un symbole.'], '!': ['La Bastille a été démolie.', 'Je ne sais pas.', 'La Bastille n’a pas été démolie, parce que les gens l’aimaient.'] }],
  ],
  'pierres B2': [
    [/Ist der Stoff falsch/, { nuance: ['C’est un vrai tissu d’époque, mais la date est fausse.'], erreur: ['Il s’est trompé de date, c’est tout.'], '!': ['Je ne sais pas.', 'Oui, on le jette.'] }],
    [/Ehrliche Kopie/, { copie: ['Une copie honnête me suffit.'], original: ['Je préfère voir un original, même douteux, pour l’émotion.'], '!': ['Je ne sais pas.'] }],
    [/Beschreib das Tintenfass/, { participe: ['Encrier ancien, provenant peut-être de la Bastille.'], prudent: ['Encrier en pierre, origine inconnue.'], '!': ['Encrier de la Bastille.', 'Encrier en pierre provenant de la Bastille.'] }],
    [/Du kaufst für ein Museum/, { qui: ['Qui pourrait confirmer cette histoire ?'], papier: ['Pourquoi le nom est-il en blanc ?'], chemin: ['Où cette pierre a-t-elle été trouvée ?'], '!': ['Je l’achète !', 'Bonjour.'] }],
    [/ehrliches Schild/, { honnete: ['Pierre dont l’origine reste inconnue ; le certificat est signé par son propriétaire.', 'On ne sait pas si cette pierre vient de la Bastille.', 'Cette pierre vient peut-être de la Bastille.'], '!': ['Cette pierre vient de la Bastille.', 'C’est un faux.', 'Pierre authentique de la Bastille.', 'Sans aucun doute, une pierre de la Bastille.'] }],
  ],
};
test('a sentence that says the opposite is not praised, and a good one is not refused', () => {
  for (const { f, nom } of FASSUNGEN) {
    const fragen = [
      ...plat(f.day.steps).filter((s) => s.do === 'free').map((s) => ({ s, was: (fr) => engine.meaning(s, fr) })),
      ...PARLANTES.flatMap((g) => [...temps(f, g, 'ecris'), ...temps(f, g, 'mien')]).map(({ x }) => ({ s: x, was: (fr) => x.hears.find((h) => h.kw.test(nu(fr)))?.id ?? null })),
    ];
    for (const [goal, faelle] of PHRASES[nom] ?? []) {
      const found = fragen.filter(({ s }) => goal.test(s.goal.de));
      assert.equal(found.length, 1, `${nom}: ${goal}`);
      const [{ s, was }] = found;
      for (const [id, saetze] of Object.entries(faelle)) for (const fr of saetze) {
        const got = was(fr);
        if (id === '!') assert.ok(!s.hears.find((h) => h.id === got)?.ok, `${nom}: «${fr}» is not praised (${got})`);
        else assert.equal(got, id, `${nom}: «${fr}»`);
      }
    }
  }
});

/** Sentences as learners write them, sorted by a teacher: `oui` is answered and accepted, `non` is asked again. */
test('a teacher’s learners are judged the way the teacher would', () => {
  const ALLES = require('./phrases.json');
  for (const { f, nom } of FASSUNGEN.filter((x) => ALLES[x.nom])) {
    const fragen = [
      ...plat(f.day.steps).filter((s) => s.do === 'free').map((s) => ({ s, was: (fr) => engine.meaning(s, fr) })),
      ...PARLANTES.flatMap((g) => [...temps(f, g, 'ecris'), ...temps(f, g, 'mien')]).map(({ x }) => ({ s: x, was: (fr) => x.hears.find((h) => h.kw.test(nu(fr)))?.id ?? null })),
    ];
    for (const { but, oui, non } of ALLES[nom]) {
      const found = fragen.filter(({ s }) => s.goal.de === but);
      assert.equal(found.length, 1, `${nom}: ${but}`);
      const [{ s, was }] = found;
      const ok = (fr) => Boolean(s.hears.find((h) => h.id === was(fr))?.ok);
      assert.deepEqual(oui.filter((fr) => !ok(fr)), [], `${nom}: ${but}: refused`);
      assert.deepEqual(non.filter(ok), [], `${nom}: ${but}: praised`);
    }
  }
});

test('votes are only counted where it is known who said yes', () => {
  for (const { f, nom } of FASSUNGEN) for (const p of pieces(f).filter((x) => x.genre === 'vote')) {
    let pour = p.depart.pour;
    assert.ok(!p.depart.mode || pour, nom);
    for (const x of p.temps) {
      pour = x.avec?.pour ?? pour;
      for (const a of [x.avec, ...Object.values(x.effet ?? {})]) assert.ok(!a?.mode || a.pour || pour, `${nom}: «${x.line?.fr}»`);
    }
  }
});

test('what somebody describes to the grocer is read with its «not»', () => {
  assert.deepEqual(lire('Ça ne doit pas être grand.'), { oui: ['petit'], non: [] });
  assert.deepEqual(lire('C’est petit, mais pas trop mou.').oui.sort(), ['dur', 'petit']);
  assert.deepEqual(lire('Quelque chose de lourd, en métal.').oui.sort(), ['dur', 'metal']);
  assert.deepEqual(lire('On ne peut pas le manger.').non, ['mange']);
});

test('whoever really answers knows which level is played', () => {
  for (const { f, nom } of FASSUNGEN) {
    const talks = plat(f.day.steps).filter((s) => s.do === 'free' && s.talk).map((s) => ({ s, t: PAROLES.talks[s.talk[0]] }));
    for (const { s, t } of talks) {
      assert.ok(t, `${nom}: ${s.talk}`);
      assert.equal(t.day, f.day.n, `${nom}: ${s.talk}`);
      assert.ok(t.turns[s.talk[1]], `${nom}: ${s.talk}`);
    }
    assert.ok(talks.length >= 2, nom);
  }
});

test('whatever is to be touched is really there, and every wrong touch has an answer', () => {
  for (const { f, nom } of FASSUNGEN) {
    for (const p of pieces(f).filter((x) => x.genre === 'tableau')) {
      assert.ok(IMAGES[p.image], `${nom}: ${p.image}`);
      for (const [id, e] of Object.entries(p.endroits)) { const [x, y, w, h] = e.at; assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 100.5 && y + h <= 100.5, `${nom}: ${p.image} ${id}`); }
    }
    for (const { piece, x } of temps(f, 'tableau', 'cherche')) {
      const where = `${nom}: ${piece.image} «${x.line.fr}»`;
      assert.ok(x.parmi.includes(x.ok) && x.parmi.length >= 3, where);
      for (const id of x.parmi) assert.ok(piece.endroits[id], `${where}: ${id}`);
      for (const id of x.parmi) assert.ok(id === x.ok || x.rate[id], `${where}: ${id} is answered`);
    }
    for (const { x } of temps(f, 'plan', 'va')) for (const id of x.parmi) assert.ok(x.parmi.includes(x.ok) && (id === x.ok || x.rate[id]), `${nom}: «${x.line.fr}» ${id}`);
    for (const genre of PARLANTES) for (const { x } of temps(f, genre, 'choix')) for (const o of x.options) assert.ok(x.options.every((y) => y.ok === undefined) || o.ok || o.re, `${nom}: «${o.fr}»`);
  }
});

test('every wrong line in the king’s book, every wrong message and every wrong paper has an answer', () => {
  const phrase = (x, nom) => {
    for (const [i, id] of x.ok.entries()) assert.ok(x.rangs[i].some((m) => m.id === id), `${nom}: ${id}`);
    assert.equal(x.ok.length, x.rangs.length, nom);
    for (const [i, r] of x.rangs.entries()) for (const m of r) if (m.id !== x.ok[i]) assert.ok(x.re[m.id] ?? x.re[x.ok.map((ok, j) => (j === i ? m.id : ok)).join('|')], `${nom}: «${m.fr}» is answered`);
    assert.ok(x.re[x.ok.join('|')], `${nom}: what is right is answered`);
  };
  for (const { f, nom } of FASSUNGEN) {
    for (const genre of ['caisse', 'vote']) for (const { x } of temps(f, genre, 'phrase')) {
      if (x.ok) { phrase(x, nom); continue; }
      const dernier = x.rangs.at(-1);
      assert.ok(x.tours <= dernier.length && dernier.every((m) => x.re[m.id]), `${nom}: «${x.ask.de}»`);
    }
    for (const { x } of temps(f, 'registre', 'note')) assert.ok(x.options.length >= 3 && x.options.filter((o) => o.ok).length === 1 && x.options.every((o) => o.re), `${nom}: ${x.date}`);
    for (const { x } of temps(f, 'route', 'rapporte')) phrase(x, nom);
    for (const { piece, x } of temps(f, 'proces', 'plaide')) {
      for (const id of x.parmi) assert.ok(piece.pieces.some((p) => p.id === id) && (id === x.ok || x.rate[id]), `${nom}: «${x.line.fr}» ${id}`);
      assert.ok(x.parmi.includes(x.ok) && x.parmi.length >= 3, `${nom}: «${x.line.fr}»`);
      phrase(x.puis, nom);
    }
  }
});

test('a purse that has to do really does, and every thing on the table has an answer', () => {
  for (const { f, nom } of FASSUNGEN) for (const p of pieces(f).filter((x) => x.genre === 'bourse')) {
    let argent = p.depart.argent ?? 0;
    let etal = p.depart.etal ?? Object.keys(p.denrees);
    const prix = { ...Object.fromEntries(Object.entries(p.denrees).map(([id, d]) => [id, d.prix])), ...p.depart.prix };
    for (const x of p.temps) {
      argent = x.avec?.argent ?? argent; etal = x.avec?.etal ?? etal; Object.assign(prix, x.avec?.prix);
      assert.ok(etal.every((id) => p.denrees[id]), nom);
      if (x.t === 'choisis') for (const id of [...etal, 'rien']) assert.ok(x.avis[id], `${nom}: «${x.line.fr}» ${id}`);
      if (x.t !== 'achete') continue;
      const somme = x.ok.reduce((s, id) => s + prix[id], 0);
      assert.ok(somme <= argent, `${nom}: «${x.line.fr}» costs ${somme} and there is ${argent}`);
      for (const id of etal) assert.ok(x.ok.includes(id) ? x.manque[id] : x.rate[id], `${nom}: «${x.line.fr}» ${id}`);
      for (const id of x.ok) assert.ok(etal.includes(id), `${nom}: ${id} can be bought`);
      if (x.paye) argent -= somme;
    }
  }
});

test('what is touched in the till, the hall and the line of years is there, and every wrong touch has an answer', () => {
  for (const { f, nom } of FASSUNGEN) for (const [genre, was, la] of [['caisse', 'cherche', (p) => [...Object.keys(p.entre), ...Object.keys(p.sort)]], ['vote', 'touche', () => ['clerge', 'noblesse', 'tiers']], ['frise', 'carte', (p) => Object.keys(p.cartes)], ['frise', 'an', (p) => p.ans.map((a) => a.id)]]) {
    for (const { piece, x } of temps(f, genre, was)) {
      assert.ok(x.parmi.includes(x.ok) && x.parmi.length >= 3, `${nom}: «${x.line.fr}»`);
      for (const id of x.parmi) assert.ok(la(piece).includes(id) && (id === x.ok || x.rate[id]), `${nom}: «${x.line.fr}» ${id}`);
    }
  }
});

test('the grocer has an answer to everything that can be said to him', () => {
  for (const { f, nom } of FASSUNGEN) {
    // the last thing he brings is the right one: nothing is wrong with it
    for (const { x } of temps(f, 'boutique', 'refuse')) for (const a of x.articles.slice(0, -1)) {
      const say = x.rangs.reduce((all, r) => all.flatMap((d) => r.map((m) => [...d, m.id])), [[]]).map((k) => k.join(','));
      for (const k of say) assert.ok(a.dit[k], `${nom}: ${a.id} ${k}`);
    }
    for (const { x } of temps(f, 'boutique', 'decris')) assert.ok(x.articles[x.ok] && x.nomme.kw.test('des clous'), nom);
    for (const { x } of temps(f, 'boutique', 'persuade')) {
      const heard = x.tours.map((t) => x.raisons.find((r) => r.kw.test(nu(t.help.fr)))?.id);
      assert.ok(heard.every(Boolean) && new Set(heard).size === x.tours.length, `${nom}: the help gives a new reason every time (${heard})`);
      assert.ok(x.raisons.length >= x.tours.length + 2, `${nom}: more reasons than are asked for`);
    }
  }
});

test('every claim is stamped against papers that are on the table', () => {
  for (const { f, nom } of FASSUNGEN) for (const p of pieces(f).filter((x) => x.genre === 'tampons')) {
    const la = p.pieces.map((x) => x.id);
    for (const c of p.cas) {
      assert.ok(p.cachets.includes(c.ok) && c.pieces.every((x) => la.includes(x)), `${nom}: «${c.dit.fr}»`);
      assert.ok(c.why.de && c.re, nom);
    }
    assert.ok(new Set(p.cas.map((c) => c.ok)).size >= 2, `${nom}: not the same stamp every time`);
    const justes = new Set(p.cas.map((c) => c.ok)).size;
    assert.ok(p.cas.length > justes || p.cachets.length > justes, `${nom}: the last stamp is not simply the one that is left`);
  }
});

test('every picture is there, says where it comes from, and is free', () => {
  for (const [id, x] of Object.entries(IMAGES)) {
    assert.ok(fs.existsSync(path.join(ROOT, 'public/jour/cabinet', x.src)), id);
    assert.ok(x.w > 0 && x.h > 0 && JSON.stringify(x).includes('http'), id);
  }
  const used = new Set(FASSUNGEN.flatMap(({ f }) => textes(f).length ? JSON.stringify(f).match(/"image":"(\w+)"/g) ?? [] : []).map((x) => x.slice(9, -1)));
  for (const id of Object.keys(IMAGES)) assert.ok(used.has(id), `${id} is used`);
  for (const c of VOYAGES.flatMap((v) => v.chapitres)) assert.ok(c.sources.length >= 4 && c.sources.every((s) => s.url.startsWith('https://') && s.dit.de), c.id);
});

test('the page of a journey stands: its question, its levels, and it says when no AI answers', () => {
  const html = (m, judge, chapitre = 'clous') => renderToStaticMarkup(React.createElement(Cabinet, { voyage: poudre, chapitre, judge, lang: 'de', avatar: null, source: cahier({ memory: { read: () => null, write() {} } }), niveau: 'B1', muted: true, onMute() {}, onLeave() {}, tiroir: { lire: () => m, ecrire() {} } }));
  const neu = html(VIDE);
  for (const x of ['Pourquoi la Bastille', 'A2', 'B1', 'B2']) assert.ok(neu.includes(x), x);
  // whoever comes for the first time starts with the first chapter
  for (const x of ['Le roi n’a rien vu', 'Des clous']) assert.ok(html(VIDE, undefined, null).includes(x), x);
  assert.ok(neu.includes(TEXTES.de.sansIA) && !html(VIDE, async () => null).includes(TEXTES.de.sansIA));
  // what a level finds hangs there for good, and the others’ frames stay empty
  const un = html({ ...VIDE, fait: { 'clous.A2': 'x' } });
  for (const x of CLOUS.niveaux.A2.trouvailles) assert.ok(un.includes(x.titre.fr.replace(/'/g, '&#x27;')) && !neu.includes(`<span lang="fr">${x.titre.fr}`), x.id);
});
