/* The start page leads whoever is signed in into Le jour, once. While a page leaves, the Layout keeps it on the screen
 * for its fade, and every navigation hands it a new router: it used to lead on again, and so on, a few hundred times
 * («Attempt to use history.replaceState() more than 100 times per 10 seconds», the iPhone, since 25 December 2026).
 *   node --test lib/opening-once.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');

require('../node_modules/sucrase/register/ts');
require('../node_modules/sucrase/register/tsx');
const ROOT = path.resolve(__dirname, '..');
const React = require('react');

/** The page's own state and effects, without a screen: an effect runs again when what it depends on is another object. */
const page = { at: 0, cells: [], effects: [] };
const hooks = {
  ...React,
  useState(first) {
    const i = page.at; page.at += 1;
    if (!(i in page.cells)) page.cells[i] = typeof first === 'function' ? first() : first;
    return [page.cells[i], (v) => { page.cells[i] = v; }];
  },
  useEffect(run, deps) {
    const i = page.at; page.at += 1;
    const was = page.cells[i];
    if (!was || !deps || deps.some((d, k) => !Object.is(d, was[k]))) page.effects.push(run);
    page.cells[i] = deps;
  },
};
let router = null;
let status = 'loading';
const load = Module._load;
const resolve = Module._resolveFilename;
Module._resolveFilename = function named(request, ...rest) {
  return resolve.call(this, request.startsWith('@/') ? path.join(ROOT, request.slice(2)) : request, ...rest);
};
Module._load = function lent(request, parent, ...rest) {
  const own = parent?.filename?.endsWith('pages/index.tsx');
  if (own && request === 'react') return hooks;
  if (own && request === 'next/router') return { useRouter: () => router };
  if (own && request === '@/lib/app-auth') return { useAppSession: () => ({ status }) };
  if (own && request === '@/lib/use-le-jour') return { useLeJour: () => true };
  if (own && request.startsWith('@/components/')) return { useOnboardingLanguage: () => ['en', () => {}] };
  return load.call(this, request, parent, ...rest);
};
global.React = React;
const HomePage = require('../pages/index.tsx').default;

/** Opens the app at the start page; `frames`: how often it is drawn again before it has faded away. */
function open(as, frames = 60) {
  Object.assign(page, { at: 0, cells: [], effects: [] });
  status = 'loading';
  const calls = [];
  // as Next does it: every navigation draws the app again, with a new router
  const routerAt = (pathname) => ({ pathname, asPath: pathname, replace: (to) => { calls.push(to); router = routerAt(to); return Promise.resolve(true); } });
  router = routerAt('/');
  for (let i = 0; i < frames; i += 1) {
    if (i === 2) status = as;
    page.at = 0;
    HomePage();
    page.effects.splice(0).forEach((run) => run());
  }
  return calls;
}

test('whoever is signed in is led into Le jour once, however long the start page takes to fade', () => {
  assert.deepEqual(open('authenticated'), ['/jour']);
});

test('whoever is signed out stays at the front door', () => {
  assert.deepEqual(open('unauthenticated'), []);
});
