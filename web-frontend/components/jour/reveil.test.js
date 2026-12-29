/* Le jour · whether somebody from the house may write in the morning: asked once, only where a letter can arrive, and
 * the phone's own question only after a yes.
 *   node --test components/jour/reveil.test.js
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
global.React = require(path.join(ROOT, 'node_modules/react'));
const { renderToStaticMarkup } = require(path.join(ROOT, 'node_modules/react-dom/server'));
const { leReveil } = require('./reveil.ts');
const { Matin } = require('./Aide.tsx');
const { enHeure, motsEntree } = require('./motsEntree.ts');

const kept = new Map();
globalThis.window = { localStorage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => { kept.set(k, String(v)); } } };
test.beforeEach(() => kept.clear());

/** A phone, and the account behind it; `says` is what the learner answers when the phone itself asks. */
function phone({ capability = 'native', permission = 'prompt', says = 'granted', reaches = true, settings = {}, refuses = null } = {}) {
  const s = { asked: 0, saved: [], permission, reaches, refuses };
  s.reveil = leReveil({
    phone: {
      pushAvailability: async () => ({ capability, permission: s.permission }),
      enablePush: async () => { if (s.permission === 'prompt') { s.asked += 1; s.permission = says; } return s.permission === 'granted' && s.reaches; },
    },
    api: { getSettings: async () => ({ reminder_time: '09:00', practice_reminders: true, notifications_enabled: true, ...settings }), updateSettings: async (x) => { if (s.refuses) throw s.refuses; s.saved.push(x); } },
  });
  return s;
}

test('a yes opens the phone’s own question, keeps where the clock is, and is never asked again', async () => {
  const s = phone();
  assert.equal(await s.reveil.demander(), '09:00');
  assert.equal(s.asked, 0, 'asking whether somebody may write does not ask the phone');
  assert.equal(await s.reveil.oui(), 'ok');
  assert.deepEqual([s.asked, s.saved], [1, [{ timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }]]);
  assert.equal(await s.reveil.demander(), null);
});

test('a no is a no, and the phone never hears of it', async () => {
  const s = phone();
  s.reveil.non();
  assert.equal(await s.reveil.demander(), null);
  assert.deepEqual([s.asked, s.saved], [0, []]);
});

test('a phone that says no is believed; one that could not get through is asked another time', async () => {
  const no = phone({ says: 'denied' });
  assert.equal(await no.reveil.oui(), 'refus');
  assert.equal(await no.reveil.demander(), null);
  kept.clear();
  const line = phone({ reaches: false });
  assert.equal(await line.reveil.oui(), 'panne');
  assert.equal(await line.reveil.demander(), '09:00', 'allowed, but the server does not know this phone yet');
  line.reaches = true;
  assert.equal(await line.reveil.oui(), 'ok');
});

test('the yes counts only once the hour is the hour where the phone is', async () => {
  const s = phone({ refuses: new Error('Network Error') });
  assert.equal(await s.reveil.oui(), 'panne');
  assert.equal(await s.reveil.demander(), '09:00');
  s.refuses = null;
  assert.equal(await s.reveil.oui(), 'ok');
  assert.deepEqual([s.asked, s.saved.length], [1, 1], 'the phone’s own question came once');
  kept.clear();
  const unknown = phone({ refuses: Object.assign(new Error('422'), { response: { status: 422 } }) });
  assert.equal(await unknown.reveil.oui(), 'ok', 'a zone the server does not know is not asked about for ever');
});

test('nobody is asked where no letter can arrive, or who has switched it off', async () => {
  for (const [why, how] of Object.entries({
    'no push here': { capability: 'none', permission: 'unknown' },
    'the phone was asked before and said no': { permission: 'denied' },
    'switched off in the settings': { settings: { practice_reminders: false } },
    'all of it switched off': { settings: { notifications_enabled: false } },
  })) assert.equal(await phone(how).reveil.demander(), null, why);
});

test('the hour is said the way people say it', () => {
  assert.deepEqual(['09:00', '07:30', '18:00', '00:15', '12:00'].map((t) => enHeure('de', t)), ['9 Uhr', '7:30 Uhr', '18 Uhr', '0:15 Uhr', '12 Uhr']);
  assert.deepEqual(['09:00', '07:30', '18:00', '00:15', '12:00'].map((t) => enHeure('en', t)), ['9 am', '7:30 am', '6 pm', '12:15 am', '12 pm']);
});

test('one question with two answers, then one sentence; a second try only where it broke', () => {
  const show = (lang, dit) => renderToStaticMarkup(React.createElement(Matin, { heure: '09:00', dit, lang, onOui() {}, onNon() {} }));
  for (const lang of ['de', 'en']) {
    const e = motsEntree(lang);
    assert.ok(show(lang, null).includes(e.matin('09:00')) && show(lang, null).match(/<button/g).length === 2);
    for (const dit of ['ok', 'non', 'refus']) assert.ok(show(lang, dit).includes(e.matinDit[dit]) && !show(lang, dit).includes('<button'), `${lang} ${dit}`);
    assert.ok(show(lang, 'panne').includes(e.matinEncore) && show(lang, 'panne').includes('role="status"'));
  }
});

test('it waits for a day that was played, and never stands beside the other question', () => {
  const read = (file) => fs.readFileSync(path.join(__dirname, file), 'utf8');
  assert.match(read('JourApp.tsx'), /const jouee = idle && ready && plan\.waiting;/);
  assert.match(read('Accueil.tsx'), /matin && \(!avis \|\| avis\.suite\) \? <Matin/);
});
