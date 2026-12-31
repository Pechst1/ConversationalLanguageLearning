/**
 * Home, the door first: what `/atelier` asks the server for, and when.
 *
 * Run: node --test lib/home-first.test.js
 *
 *   1. only the bare address (and a reminder's `?start=today`) puts the door first; every other
 *      landing, and every build without Le jour, loads as it always did;
 *   2. nothing around the door is asked for before the door has its answer or has waited 2.5 s,
 *      and nothing more once the learner is on the way in;
 *   3. what only the older Home draws is not asked for behind the door;
 *   4. the page and its rows really obey (`pages/atelier.tsx`, `HomeScreen.tsx`, the four hooks).
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');

const WEB_ROOT = path.resolve(__dirname, '..');
require(path.join(WEB_ROOT, 'node_modules/sucrase/register/ts'));

/** The four hooks `useHomeDoor` uses, run by hand: there is no DOM in these tests. */
const hooks = { cells: [], at: 0, dirty: false, effects: [] };
const sameDeps = (a, b) => a && b && a.length === b.length && a.every((value, i) => Object.is(value, b[i]));
const fakeReact = {
  useState(initial) {
    const i = hooks.at++;
    hooks.cells[i] ??= { value: typeof initial === 'function' ? initial() : initial };
    const cell = hooks.cells[i];
    cell.set ??= (next) => { if (!Object.is(cell.value, next)) { cell.value = next; hooks.dirty = true; } };
    return [cell.value, cell.set];
  },
  useRef(initial) { const i = hooks.at++; return (hooks.cells[i] ??= { current: initial }); },
  useCallback(fn, deps) {
    const i = hooks.at++;
    if (!sameDeps(hooks.cells[i]?.deps, deps)) hooks.cells[i] = { fn, deps };
    return hooks.cells[i].fn;
  },
  useEffect(run, deps) {
    const i = hooks.at++;
    const cell = (hooks.cells[i] ??= {});
    if (sameDeps(cell.deps, deps)) return;
    cell.deps = deps;
    hooks.effects.push(() => { cell.stop?.(); cell.stop = run(); });
  },
};

const originalLoad = Module._load;
let leads = true;
Module._load = function load(request, ...rest) {
  if (request === 'react') return fakeReact;
  if (request === '@/lib/launch-flags') return { leJourOn: () => leads };
  return originalLoad.call(this, request, ...rest);
};
const { DOOR_PATIENCE_MS, homeDoorFirst, homeReads, useHomeDoor } = require('./home-first.ts');
Module._load = originalLoad;

/** What the page does with the hook. */
function Door({ router }) {
  return useHomeDoor(router);
}

/** The page standing at `search`, with a router whose events the test sends. */
function open(t, search, { on = true } = {}) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  leads = on;
  Object.assign(hooks, { cells: [], at: 0, dirty: false, effects: [] });
  const heard = {};
  const router = {
    pathname: '/atelier',
    events: {
      on: (name, fn) => { heard[name] = fn; },
      off: (name) => { delete heard[name]; },
    },
  };
  global.window = { location: { search }, setTimeout: (...a) => setTimeout(...a), clearTimeout: (id) => clearTimeout(id) };
  t.after(() => { delete global.window; });
  const page = {
    router,
    send: (name, url) => heard[name]?.(url),
    now() {
      let door;
      do {
        hooks.at = 0;
        hooks.dirty = false;
        door = Door({ router });
        hooks.effects.splice(0).forEach((run) => run());
      } while (hooks.dirty);
      return door;
    },
  };
  return page;
}

test('only the bare address and a reminder put the door first', () => {
  for (const search of ['', '?', '?start=today']) assert.equal(homeDoorFirst({ leads: true, search }), true, search);
  for (const search of ['?mode=forge', '?view=journey', '?session=12', '?start=today&x=1', '?start=plan', '?concept_id=3']) {
    assert.equal(homeDoorFirst({ leads: true, search }), false, search);
  }
  assert.equal(homeDoorFirst({ leads: false, search: '' }), false, 'without Le jour Home is the older page');
});

test('the rest of Home waits for the door’s answer', (t) => {
  const page = open(t, '');
  assert.equal(page.now().doorFirst, true);
  assert.equal(page.now().doorReady, false);
  page.now().doorAnswered();
  assert.equal(page.now().doorReady, true);
});

test('a door that gets no answer does not hold Home back for longer than its patience', (t) => {
  const page = open(t, '');
  page.now();
  t.mock.timers.tick(DOOR_PATIENCE_MS - 1);
  assert.equal(page.now().doorReady, false);
  t.mock.timers.tick(1);
  assert.equal(page.now().doorReady, true);
});

test('on the way in nothing more is asked for; a way that fails brings the rest of Home', (t) => {
  const page = open(t, '');
  page.now();
  page.send('routeChangeStart', '/jour');
  page.now().doorAnswered();
  t.mock.timers.tick(DOOR_PATIENCE_MS);
  assert.equal(page.now().doorReady, false);
  page.send('routeChangeError', '/jour');
  assert.equal(page.now().doorReady, true);
});

test('a change of address inside Home is no way out', (t) => {
  const page = open(t, '');
  page.now();
  page.send('routeChangeStart', '/atelier?x=1');
  page.now().doorAnswered();
  assert.equal(page.now().doorReady, true);
});

test('once the address asked for the older page, it stays the older page', (t) => {
  const page = open(t, '?mode=forge');
  assert.equal(page.now().doorFirst, false);
  global.window.location.search = '';
  assert.equal(page.now().doorFirst, false);
});

test('leaving for another page’s address does not start the older reads', (t) => {
  const page = open(t, '');
  page.now();
  page.router.pathname = '/jour';
  global.window.location.search = '?thema=foo';
  assert.equal(page.now().doorFirst, true);
});

test('without Le jour nothing waits', (t) => {
  assert.equal(open(t, '', { on: false }).now().doorFirst, false);
  assert.deepEqual(
    homeReads({ doorFirst: false, doorReady: false, settling: true, journeyDay: true }),
    { day: true, olderRows: true, session: true },
  );
});

test('a reminder passes through: no door is drawn', (t) => {
  assert.equal(open(t, '?start=today').now().passing, true);
});

const behindDoor = { doorFirst: true, doorReady: true, settling: false, journeyDay: true };

test('behind the door the older rows and the open session are not asked for', () => {
  assert.deepEqual(homeReads({ ...behindDoor, doorReady: false, settling: true }), { day: false, olderRows: false, session: false });
  assert.deepEqual(homeReads({ ...behindDoor, settling: true, journeyDay: false }), { day: true, olderRows: false, session: false });
  assert.deepEqual(homeReads(behindDoor), { day: true, olderRows: false, session: false });
});

test('an older Home brings all it draws', () => {
  assert.deepEqual(homeReads({ ...behindDoor, journeyDay: false }), { day: true, olderRows: true, session: true });
});

const read = (file) => fs.readFileSync(path.join(WEB_ROOT, file), 'utf8');
/** The effect in which `call` stands. */
const effectAround = (source, call) => {
  const at = source.indexOf(call);
  assert.ok(at > 0, `${call} is still in the page`);
  return source.slice(source.lastIndexOf('useEffect(', at), at);
};

test('the page asks for each row only when homeReads says so', () => {
  const page = read('pages/atelier.tsx');
  for (const [call, gate] of [
    ['apiService.getWordsOfTheDay()', 'reads.olderRows'],
    ['apiService.getRehearsalState()', 'reads.olderRows'],
    ['apiService.getIntakeArtefacts()', 'reads.olderRows'],
    ['revueClient().week()', 'reads.day'],
  ]) {
    assert.ok(effectAround(page, call).includes(`if (!${gate}) return undefined;`), call);
  }
  assert.ok(effectAround(page, "oncePerLoad('atelier/today'").includes('if (!readDay) return undefined;'));
  assert.match(page, /doorFirst \? null : apiService\.getVocabularyDueContext\(/);
  assert.match(page, /doorFirst \? null : loadActiveSession\(/);
  assert.match(page, /useDailyJourney\(\{\s*enabled: readDay && /);
  for (const call of ["useCourrierHomeEntry('fr', reads.day)", 'useRadioWeek(reads.day)', 'useCorrecteurWeek(reads.day)', 'useUneSemaine(undefined, reads.day)']) {
    assert.ok(page.includes(call), call);
  }
});

test('«Réessayer» builds Home anew, so the door and every row ask again', () => {
  assert.match(read('pages/atelier.tsx'), /<TodayView\s+(?:\/\/[^\n]*\s+)?key=\{reloadKey\}/);
});

test('opening the edition asks for nothing, so a lost net cannot take it away', () => {
  assert.match(read('components/atelier-v2/home/HomeScreen.tsx'), /data-chip="edition" onClick=\{\(\) => setEdition\(true\)\}/);
});

test('the four hooks ask for nothing while they are not enabled', () => {
  for (const file of ['lib/radio-une.ts', 'lib/correcteur-une.ts', 'lib/revue-une-semaine.ts', 'components/courrier/courrier-waiting.tsx']) {
    assert.match(read(file), /if \(!enabled(?: \|\| [^{]+)?\) return undefined;/, file);
  }
});

test('while only the door stands, the rows that ask for themselves are not drawn', () => {
  const home = read('components/atelier-v2/home/HomeScreen.tsx');
  assert.match(home, /\{settling \? null : <GoldPill \/>\}/);
  assert.match(home, /\{settling \? null : <PlacementOfferChip /);
  assert.match(home, /!settling && shownChips\.length === 0 && <MurChip /);
});
