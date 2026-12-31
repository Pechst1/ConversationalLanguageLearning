/**
 * How lib/app-auth.tsx uses the kept web token: the real provider, with NextAuth replaced.
 *
 * node --test lib/app-auth-web-token.test.js
 */
const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');
require('sucrase/register/ts');
require('sucrase/register/tsx');

const root = path.resolve(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args);
};
function stub(name, exports) {
  const filename = require.resolve(name);
  require.cache[filename] = { id: filename, filename, loaded: true, exports };
}
global.window = { atob: (value) => Buffer.from(value, 'base64').toString('binary') };

const calls = [];
let provider = { data: undefined, status: 'loading' };
let cookie = null;
let during = null;
stub('next-auth/react', {
  SessionProvider: ({ children }) => children,
  useSession: () => ({ ...provider, update: async () => undefined }),
  getSession: async () => { calls.push('getSession'); return cookie; },
  signIn: async () => { calls.push('signIn'); await during?.(); return signInAnswer; },
  signOut: async () => { calls.push('signOut'); await during?.(); },
});
let signInAnswer = { ok: true };
stub('@/lib/native-platform', { isNativePlatform: () => false });
stub('@/lib/native-auth', {});
stub('@/lib/pilot-resilience', { clearPilotResilience: () => {} });

const React = require('react');
const { renderToString } = require('react-dom/server');
const { AppAuthProvider, appSignOut, getAppAccessToken, useAppAuth } = require('./app-auth.tsx');
const { forgetWebAccessToken } = require('./web-access-token.ts');

function jwt(marker) {
  const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${part({ alg: 'HS256' })}.${part({ m: marker, exp: Math.floor(Date.now() / 1000) + 3600 })}.sig`;
}
function open() {
  let auth;
  const Page = () => { auth = useAppAuth(); return null; };
  renderToString(React.createElement(AppAuthProvider, null, React.createElement(Page)));
  return auth;
}
const reads = () => calls.filter((name) => name === 'getSession').length;

beforeEach(() => {
  forgetWebAccessToken();
  calls.length = 0;
  during = null;
  signInAnswer = { ok: true };
  cookie = { accessToken: jwt('a') };
  provider = { data: cookie, status: 'authenticated' };
});

test('the session the page opened with serves its first requests', async () => {
  open();
  assert.equal(await getAppAccessToken(), cookie.accessToken);
  assert.equal(reads(), 0);
});

test('while the session is still being read a request asks for it itself', async () => {
  provider = { data: undefined, status: 'loading' };
  open();
  assert.equal(await getAppAccessToken(), cookie.accessToken);
  assert.equal(reads(), 1);
});

for (const [name, leave] of [
  ['appSignOut', () => appSignOut()],
  ['the provider’s signOut', (auth) => auth.signOut()],
]) {
  test(`${name}: the token is gone before the sign-out is sent`, async () => {
    const auth = open();
    during = async () => {
      cookie = null;
      assert.equal(await getAppAccessToken(), null);
    };
    await leave(auth);
    assert.deepEqual(calls, ['signOut', 'getSession']);
  });
}

test('signing in drops the old token, tells the other tabs once and keeps the new one', async () => {
  const auth = open();
  const old = cookie.accessToken;
  cookie = { accessToken: jwt('b') };
  await auth.signInWithCredentials('someone@example.com', 'x');
  // `getSession` is what other tabs hear of; `signIn` reads the session silently.
  assert.deepEqual(calls, ['signIn', 'getSession']);
  assert.equal(await getAppAccessToken(), cookie.accessToken);
  assert.notEqual(cookie.accessToken, old);
  assert.equal(reads(), 1);
});

test('a wrong password reads nothing', async () => {
  signInAnswer = { ok: false, error: 'CredentialsSignin' };
  const auth = open();
  assert.equal((await auth.signInWithCredentials('someone@example.com', 'x')).ok, false);
  assert.deepEqual(calls, ['signIn']);
});

test('the web provider listens for other tabs and stops when it goes', () => {
  // Effects do not run in a server render, so the real one is caught and run by hand.
  const effects = [];
  const real = React.useEffect;
  React.useEffect = (effect) => { effects.push(effect); };
  const heard = new Set();
  window.addEventListener = (name) => heard.add(name);
  window.removeEventListener = (name) => heard.delete(name);
  try {
    open();
    const stops = effects.map((effect) => effect());
    assert.deepEqual([...heard].sort(), ['pageshow', 'storage']);
    stops.forEach((stop) => stop?.());
    assert.equal(heard.size, 0);
  } finally {
    React.useEffect = real;
  }
});
