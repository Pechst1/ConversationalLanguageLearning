/* Le jour · a line is heard: in a browser, and in the iPhone app, which hands on its own sound files
 * without a status (seen in WebKit on a Mac, 25 December 2026: `ok` false, `status` 0, the whole file).
 *   node --test components/jour/voice.test.js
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
  if (request.startsWith('@/')) return originalResolve.call(this, path.join(ROOT, request.slice(2)), ...rest);
  return originalResolve.call(this, request, ...rest);
};

/** A phone with one line of Gus on it; `file` is what asking for the day's voices gives. */
function phone(file, end = 'onended') {
  const played = [];
  const session = { type: 'ambient' };
  global.window = {};
  Object.defineProperty(global, 'navigator', { value: { audioSession: session }, configurable: true });
  global.requestAnimationFrame = (fn) => setTimeout(fn, 5);
  global.cancelAnimationFrame = clearTimeout;
  global.Audio = class {
    currentTime = 0;
    pause() {}
    load() {}
    async play() { played.push({ src: this.src, session: session.type, rate: this.playbackRate }); setTimeout(() => this[end](), 10); }
  };
  delete require.cache[require.resolve('./voice.ts')];
  const voice = require('./voice.ts');
  const line = { who: 'gus', fr: 'Oui.' };
  global.fetch = async (url) => (url.endsWith('.json')
    ? { ok: true, status: 200, json: async () => ({ [voice.clipId(line.who, line.fr)]: [1, 2, 4, '1'] }) }
    : file());
  return { voice, line, played, session };
}
const bytes = async () => new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7]).buffer;

for (const [where, status] of [['a browser', 200], ['the iPhone app', 0]]) {
  test(`a line is heard in ${where}`, async () => {
    const { voice, line, played, session } = phone(async () => ({ ok: status === 200, status, arrayBuffer: bytes }));
    assert.equal(await voice.say(line), true);
    assert.equal(played.length, 1);
    assert.match(played[0].src, /^blob:/);
    assert.equal(played[0].session, 'playback', 'the switch on silent does not take the voices');
    assert.equal(session.type, 'ambient', 'and everything is as it was once the line is over');
  });
}

test('a file that is not there leaves the line to be read', async () => {
  for (const file of [async () => ({ ok: false, status: 404, arrayBuffer: bytes }), async () => { throw new TypeError('Load failed'); }]) {
    const { voice, line, played } = phone(file);
    assert.equal(await voice.say(line), false);
    assert.equal(played.length, 0);
  }
});

test('a line that breaks off gives the phone its sound back', async () => {
  const { voice, line, session } = phone(async () => ({ ok: true, status: 200, arrayBuffer: bytes }), 'onerror');
  assert.equal(await voice.say(line), false);
  assert.equal(session.type, 'ambient');
});

test('whoever is interrupted lets go at once: the microphone is next', async () => {
  // the phone never says that it has paused
  const { voice, line, played, session } = phone(async () => ({ ok: true, status: 200, arrayBuffer: bytes }), 'load');
  void voice.say(line);
  await new Promise((done) => setTimeout(done, 8));
  assert.equal(played.length, 1);
  assert.equal(session.type, 'playback');
  voice.hush();
  assert.equal(session.type, 'ambient');
});

test('the learner is heard in a man’s voice when addressed as one, and in the usual one where his is missing', async () => {
  const { voice } = phone(async () => ({ ok: true, status: 200, arrayBuffer: bytes }));
  const heard = [];
  const Blob0 = global.Blob;
  global.Blob = class extends Blob0 { constructor(parts, how) { super(parts, how); heard.push([...new Uint8Array(parts[0])]); } };
  voice.ajouter({
    [voice.clipId('toi', 'Merci.')]: [1, 0, 2, '1'], [voice.clipId('lui', 'Merci.')]: [1, 2, 2, '1'],
    [voice.clipId('toi', 'Non.')]: [1, 4, 2, '1'],
  }, () => null);
  try {
    await voice.dire('Merci.');
    voice.setLui(true);
    await voice.dire('Merci.');
    await voice.say({ who: 'toi', fr: 'Merci.' });
    await voice.dire('Non.');
    voice.setLui(false);
    await voice.dire('Merci.');
  } finally { global.Blob = Blob0; }
  assert.deepEqual(heard, [[0, 1], [2, 3], [2, 3], [4, 5], [0, 1]]);
});

test('everybody speaks at the speed chosen in the settings, and «slower» comes on top of it', async () => {
  const { voice, line, played } = phone(async () => ({ ok: true, status: 200, arrayBuffer: bytes }));
  await voice.say(line);
  voice.setTempo('0.8');
  await voice.say(line);
  await voice.say(line, { rate: 0.75 });
  await voice.dire(line.fr);
  await voice.rejouer(new Blob([new Uint8Array(4)]));
  voice.setTempo('0.5');
  await voice.say(line, { rate: 0.75 });
  for (const nothing of [undefined, null, '', 'fast', 9]) { voice.setTempo(nothing); await voice.say(line); }
  assert.deepEqual(played.map((p) => Math.round(p.rate * 100) / 100), [1, 0.8, 0.6, 0.8, 1, 0.5, 1, 1, 1, 1, 1], 'the learner’s own recording stays as it was said');
});

test('«Töne» switched off in the settings keeps the small sounds still', () => {
  phone(async () => ({ ok: true, status: 200, arrayBuffer: bytes }));
  let notes = 0;
  const kept = {};
  const gain = { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} };
  global.window = {
    localStorage: { getItem: (key) => kept[key] ?? null, setItem: (key, value) => { kept[key] = value; } },
    AudioContext: class {
      state = 'running'; currentTime = 0;
      createOscillator() { notes += 1; return { frequency: {}, connect: (to) => to, start() {}, stop() {} }; }
      createGain() { return { gain, connect: (to) => to }; }
    },
  };
  const { play, wakeSounds } = require('./sounds.ts');
  const { SOUND_PREFERENCE_KEY } = require('../../lib/sound.ts');
  wakeSounds();
  play([[440, 0, 0.1]]);
  assert.equal(notes, 1);
  window.localStorage.setItem(SOUND_PREFERENCE_KEY, 'off');
  play([[440, 0, 0.1]]);
  assert.equal(notes, 1);
});

test('a round of words is asked for one after the other, and whoever taps one does not wait', async () => {
  const { voice, played } = phone(async () => ({ ok: true, status: 200, arrayBuffer: bytes }));
  const asked = [];
  const finish = {};
  voice.setStudio((fr) => {
    asked.push(fr);
    return new Promise((ok, no) => { finish[fr] = (good = true) => (good ? bytes().then(ok) : no(new Error('refused'))); });
  });
  const soon = () => new Promise((done) => setTimeout(done, 10));
  ['un', 'deux', 'trois', 'quatre'].forEach(voice.prepare);
  await soon();
  assert.deepEqual(asked, ['un'], 'the studio speaks a few lines at a time, for everybody');

  const heard = voice.dire('quatre', { good: true });
  await soon();
  assert.deepEqual(asked, ['un', 'quatre'], 'a tap goes past the words that are only for later');
  finish.quatre();
  assert.equal(await heard, true);
  assert.equal(played.length, 1);

  finish.un(false);
  await soon();
  assert.deepEqual(asked, ['un', 'quatre', 'deux'], 'one that is refused does not hold up the others');
  finish.deux();
  await soon();
  finish.trois();
  await soon();
  assert.deepEqual(asked, ['un', 'quatre', 'deux', 'trois'], 'and nothing is asked for twice');
});

test('a word of the round is heard in the studio’s voice; when that is late the phone says it, and the voice is there the next time', async () => {
  const { voice, played } = phone(async () => ({ ok: true, status: 200, arrayBuffer: bytes }));
  const said = [];
  global.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  window.SpeechSynthesisUtterance = global.SpeechSynthesisUtterance;
  window.speechSynthesis = { speaking: false, cancel() {}, getVoices: () => [{ lang: 'fr-FR', name: 'Thomas', localService: true }], speak(u) { said.push(u.text); setTimeout(() => u.onend(), 5); } };
  const asked = [];
  let late;
  voice.setStudio((fr) => { asked.push(fr); return fr === 'tard' ? new Promise((ok) => { late = () => bytes().then(ok); }) : bytes(); });
  assert.ok(voice.MOT.patience <= 2000, 'a card is turned every few seconds');
  assert.equal(await voice.dire('mer', voice.MOT), true);
  assert.deepEqual([asked, played.length, said], [['mer'], 1, []]);

  assert.equal(await voice.dire('tard', { ...voice.MOT, patience: 20 }), true);
  assert.deepEqual([played.length, said], [1, ['tard']]);
  late();
  assert.equal(await voice.dire('tard', { ...voice.MOT, patience: 20 }), true);
  assert.deepEqual([asked, played.length, said], [['mer', 'tard'], 2, ['tard']], 'and it is asked for once');
});
