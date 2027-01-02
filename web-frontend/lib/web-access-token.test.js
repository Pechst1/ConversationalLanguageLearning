/**
 * The web session's access token is asked for once, not before every API call.
 * What must not change: a refused, expired or foreign token is never used on.
 *
 * node --test lib/web-access-token.test.js
 */
const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
require('sucrase/register/ts');

const listeners = {};
const browser = {
  atob: (value) => Buffer.from(value, 'base64').toString('binary'),
  addEventListener: (name, fn) => { listeners[name] = fn; },
  removeEventListener: (name, fn) => { if (listeners[name] === fn) delete listeners[name]; },
};
global.window = browser;

const { forgetWebAccessToken, rememberWebSession, watchWebSessionChanges, webAccessToken } = require('./web-access-token.ts');
const { webSessionRecovery } = require('./session-recovery.ts');

function jwt(marker, secondsFromNow = 3600) {
  const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${part({ alg: 'HS256' })}.${part({ m: marker, exp: Math.floor(Date.now() / 1000) + secondsFromNow })}.sig`;
}

let reads = 0;
let session = null;
const read = async () => { reads++; return session; };

/** A read that answers when the test says so. */
function slowRead() {
  let answer;
  const asked = new Promise((resolve) => { answer = resolve; });
  return { read: () => { reads++; return asked; }, answer };
}

beforeEach(() => {
  forgetWebAccessToken();
  reads = 0;
  session = { accessToken: jwt('a') };
});
afterEach(() => { global.window = browser; });

test('ten calls after one another ask for the session once', async () => {
  for (let i = 0; i < 10; i++) assert.equal(await webAccessToken(read), session.accessToken);
  assert.equal(reads, 1);
});

test('ten calls at the same moment share one read', async () => {
  const tokens = await Promise.all(Array.from({ length: 10 }, () => webAccessToken(read)));
  assert.deepEqual(new Set(tokens), new Set([session.accessToken]));
  assert.equal(reads, 1);
});

test('the session the page opened with is enough: no further read', async () => {
  rememberWebSession(session);
  assert.equal(await webAccessToken(read), session.accessToken);
  assert.equal(reads, 0);
});

test('a token that runs out within 30 s is asked for again', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  session = { accessToken: jwt('old', 600) };
  await webAccessToken(read);
  t.mock.timers.tick(569_000);
  await webAccessToken(read);
  assert.equal(reads, 1);
  t.mock.timers.tick(2_000);
  session = { accessToken: jwt('new', 3600) };
  assert.equal(await webAccessToken(read), session.accessToken);
  assert.equal(reads, 2);
});

test('nothing is kept of a signed-out, failed or unreadable session', async () => {
  for (const [said, expected] of [
    [null, null],
    [{ accessToken: 'no-expiry' }, 'no-expiry'],
    [{ accessToken: jwt('refused'), error: 'RefreshAccessTokenError' }, 'as said'],
  ]) {
    forgetWebAccessToken();
    reads = 0;
    session = said;
    const token = await webAccessToken(read);
    assert.equal(token, expected === 'as said' ? said.accessToken : expected);
    await webAccessToken(read);
    assert.equal(reads, 2);
  }
});

test('a failed read is not kept and does not block the next one', async () => {
  await assert.rejects(webAccessToken(async () => { throw new Error('offline'); }));
  assert.equal(await webAccessToken(read), session.accessToken);
});

test('the provider learning of a sign-out clears the kept token', async () => {
  await webAccessToken(read);
  rememberWebSession(null);
  session = null;
  assert.equal(await webAccessToken(read), null);
});

test('a read begun before a sign-out is not kept after it', async () => {
  const before = slowRead();
  const asked = webAccessToken(before.read);
  forgetWebAccessToken();
  const mine = jwt('b');
  session = { accessToken: mine };
  const after = webAccessToken(read);
  before.answer({ accessToken: jwt('a') });
  await asked;
  assert.equal(await after, mine);
  assert.equal(await webAccessToken(read), mine);
});

test('a refused token is replaced for every later call by what the recovery read', async () => {
  await webAccessToken(read);
  const fresh = jwt('fresh');
  const recover = webSessionRecovery(async () => ({ accessToken: fresh }));
  assert.equal(await recover(), fresh);
  assert.equal(await webAccessToken(read), fresh);
  assert.equal(reads, 1);
});

test('a refused token is not used again when the recovery finds no session', async () => {
  await webAccessToken(read);
  assert.equal(await webSessionRecovery(async () => null)(), null);
  session = null;
  assert.equal(await webAccessToken(read), null);
});

test('a recovery begun before a sign-out does not bring the old account back', async () => {
  const before = slowRead();
  const recovered = webSessionRecovery(before.read)();
  forgetWebAccessToken();
  const mine = jwt('b');
  rememberWebSession({ accessToken: mine });
  before.answer({ accessToken: jwt('a') });
  await recovered;
  assert.equal(await webAccessToken(read), mine);
});

test('while a refused token is renewed nobody is handed it again', async () => {
  await webAccessToken(read);
  const refused = session.accessToken;
  const renewing = slowRead();
  const recovered = webSessionRecovery(renewing.read)();
  session = { accessToken: jwt('fresh') };
  assert.notEqual(await webAccessToken(read), refused);
  renewing.answer(session);
  await recovered;
});

test('a read that was dropped does not end the sharing of the one after it', async () => {
  const first = slowRead();
  const dropped = webAccessToken(first.read);
  forgetWebAccessToken();
  const second = slowRead();
  const running = webAccessToken(second.read);
  first.answer(session);
  await dropped;
  await new Promise(setImmediate);
  const joined = webAccessToken(read);
  second.answer(session);
  await Promise.all([running, joined]);
  assert.equal(reads, 2);
});

test('another tab signing out or changing the account drops the token, other storage does not', async () => {
  const stop = watchWebSessionChanges();
  await webAccessToken(read);
  listeners.storage({ key: 'something-else' });
  await webAccessToken(read);
  assert.equal(reads, 1);
  session = { accessToken: jwt('other-account') };
  listeners.storage({ key: 'nextauth.message' });
  assert.equal(await webAccessToken(read), session.accessToken);
  assert.equal(reads, 2);
  listeners.storage({ key: null });
  await webAccessToken(read);
  assert.equal(reads, 3);
  stop();
  assert.deepEqual(listeners, {});
});

test('a page brought back by the browser asks again, a first show does not', async () => {
  const stop = watchWebSessionChanges();
  await webAccessToken(read);
  listeners.pageshow({ persisted: false });
  await webAccessToken(read);
  assert.equal(reads, 1);
  listeners.pageshow({ persisted: true });
  await webAccessToken(read);
  assert.equal(reads, 2);
  stop();
});

test('on the server nothing is kept: its memory is shared by all learners', async () => {
  delete global.window;
  rememberWebSession(session);
  await webAccessToken(read);
  await webAccessToken(read);
  assert.equal(reads, 2);
  global.window = browser;
  assert.equal(await webAccessToken(read), session.accessToken);
  assert.equal(reads, 3);
});
