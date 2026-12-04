// #1041: the walk failed `harness-ran` twice in three days before its first screen, with
// «timed out waiting for …/api/auth/csrf: HTTP 404»: the dev server was still compiling
// when the walk's single fixed budget ran out. These run the wait against stand-in servers
// that answer the way a cold `next dev` does.
//
// #1209: the window tests used to race real windows (250 ms, 50 ms) against a real local
// server and assert on what happened first, so a loaded CI runner turned main red twice in
// three days. They now run on a simulated clock handed to the wait: time moves only when
// every request and pause in flight is waiting on it, and then straight to the next thing
// due, so each test sees the same timeline on any machine. Two tests keep the wall clock and
// the network, and assert only what was heard, never how long it took.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const MODULE = path.join(here, 'dev-server-ready.mjs');
const ready = () => import('./dev-server-ready.mjs');

/** A stand-in dev server on the network: `answer(path, nth)` gives [status, delayMs] for the nth request to a path. */
async function devServer(answer) {
  const seen = {};
  const server = http.createServer((req, res) => {
    const p = (req.url || '').split('?')[0];
    seen[p] = (seen[p] || 0) + 1;
    const [status, delay = 0] = answer(p, seen[p]);
    if (status === null) return; // hangs, as a request held by a compile that never ends
    setTimeout(() => {
      res.writeHead(status, { 'content-type': 'text/plain' });
      res.end(String(status));
    }, delay);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    web: `http://127.0.0.1:${server.address().port}`,
    seen,
    close: () => new Promise((resolve) => { server.closeAllConnections(); server.close(() => resolve()); }),
  };
}

/** A clock whose time moves only when nothing else can: `now`, `sleep` and `timeout` as the wait uses them. */
function simulatedClock() {
  let now = 0;
  let seq = 0;
  let stepping = false;
  const due = [];
  const step = () => {
    stepping = false;
    if (!due.length) return;
    due.sort((a, b) => a.at - b.at || a.seq - b.seq);
    const next = due.shift();
    now = Math.max(now, next.at);
    next.fire();
    schedule();
  };
  // setImmediate runs once every promise the last step settled has run its course.
  const schedule = () => {
    if (stepping) return;
    stepping = true;
    setImmediate(step);
  };
  const at = (ms, fire) => {
    due.push({ at: now + Math.max(0, ms), seq: (seq += 1), fire });
    schedule();
  };
  return {
    now: () => now,
    sleep: (ms) => new Promise((resolve) => at(ms, resolve)),
    timeout: (ms) => {
      const c = new AbortController();
      at(ms, () => c.abort(new DOMException('The operation was aborted due to timeout', 'TimeoutError')));
      return c.signal;
    },
  };
}

/**
 * A stand-in `next dev` on a simulated clock: `answer(path, nth, t)` gives [status, delayMs]
 * for the nth request to a path, made at time t (status null: the request hangs). `log` holds
 * every request as [path, t, status].
 */
function simulatedDevServer(answer) {
  const clock = simulatedClock();
  const seen = {};
  const log = [];
  const fetch = async (url, { signal } = {}) => {
    const p = new URL(url).pathname;
    seen[p] = (seen[p] || 0) + 1;
    const t = clock.now();
    const [status, delay = 0] = answer(p, seen[p], t);
    log.push([p, t, status]);
    await new Promise((resolve, reject) => {
      if (signal?.aborted) return reject(signal.reason);
      signal?.addEventListener('abort', () => reject(signal.reason), { once: true });
      if (status !== null) clock.sleep(delay).then(resolve);
    });
    return new Response(String(status), { status });
  };
  // Nothing listens there: a wait that ignores the simulated server is refused at once.
  return { web: 'http://127.0.0.1:9', clock, fetch, seen, log };
}

/** Run the wait against `s` and settle either way, so a test can first check it ran on the simulation. */
async function waitOn(s, options) {
  const { waitForDevServer } = await ready();
  return waitForDevServer(s.web, { ...options, clock: s.clock, fetch: s.fetch }).then(
    (result) => ({ result }),
    (error) => ({ error }),
  );
}

/** The wait asked the simulated server, on the simulated clock, not the network on the wall clock. */
function assertSimulated(s, outcome) {
  assert.ok(
    s.log.length > 0,
    `the wait ran on the clock and server it was handed, not on the wall clock and the network (it ended: ${outcome.error?.message ?? 'ready'})`,
  );
}

test('#1041: the walk waits for its dev server with a tested module', () => {
  assert.ok(existsSync(MODULE), "the walk's web-server readiness wait is a unit-tested module: scripts/dev-server-ready.mjs");
});

test('#1041: a server that answers 404 while it compiles and 200 after is waited for', async () => {
  const s = simulatedDevServer((p, nth, t) => [t >= 700 ? 200 : 404]);
  const outcome = await waitOn(s, { compileMs: 5000, probeMs: 2000, intervalMs: 50 });
  assertSimulated(s, outcome);
  assert.ifError(outcome.error);
  assert.equal(outcome.result.probeWindows, 1);
  assert.equal(outcome.result.compiledMs, 700, 'the page was ready on the first poll after its compile ended');
  assert.equal(s.seen['/auth/signin'], 15, 'the readiness page was polled through its 404s, every 50 ms');
});

test('#1041: a csrf probe whose first window ends on a 404 is retried once, and the walk starts', async () => {
  // The page is compiled; the csrf route still answers 404 for longer than one probe window.
  const s = simulatedDevServer((p, nth, t) => (p !== '/api/auth/csrf' ? [200] : [t < 500 ? 404 : 200]));
  const outcome = await waitOn(s, { compileMs: 2000, probeMs: 300, intervalMs: 50 });
  assertSimulated(s, outcome);
  assert.ifError(outcome.error);
  assert.equal(outcome.result.probeWindows, 2, 'the walk started on the retried probe');
  const csrf = s.log.filter(([p]) => p === '/api/auth/csrf');
  assert.deepEqual(csrf.at(-1), ['/api/auth/csrf', 500, 200], 'the retry heard the route once it had compiled');
});

test('#1041: a request held past the deadline by a compile does not end the wait on its answer', async () => {
  // The first csrf request is held by a compile for longer than the whole window and then
  // answers 404, the way run 120 ended; the next one answers 200.
  const s = simulatedDevServer((p, nth) => (p !== '/api/auth/csrf' ? [200] : nth === 1 ? [404, 900] : [200]));
  const outcome = await waitOn(s, { compileMs: 2000, probeMs: 400, intervalMs: 50 });
  assertSimulated(s, outcome);
  assert.ifError(outcome.error);
  assert.equal(outcome.result.probeWindows, 2);
  const csrf = s.log.filter(([p]) => p === '/api/auth/csrf');
  assert.deepEqual(csrf.map(([, t]) => t), [0, 400], 'the held request was cut at the 400 ms window, not waited out for 900 ms');
});

test('#1041: a csrf route that never answers fails after one retry, naming both windows and the log', async () => {
  const s = simulatedDevServer((p) => [p === '/api/auth/csrf' ? 404 : 200]);
  const outcome = await waitOn(s, {
    compileMs: 2000,
    probeMs: 250,
    intervalMs: 50,
    context: () => 'web.log: ○ Compiling /api/auth/[...nextauth] ...',
  });
  assertSimulated(s, outcome);
  assert.ok(outcome.error, 'the wait failed');
  assert.match(outcome.error.message, /\/api\/auth\/csrf after \/auth\/signin answered: HTTP 404, then on the retry HTTP 404/);
  assert.match(outcome.error.message, /web\.log: ○ Compiling/);
  assert.equal(s.clock.now(), 500, 'it gave up when the retried window ended');
});

test('#1209: a request the window cuts short does not hide the 404 the window heard', async () => {
  // Each csrf answer takes 30 ms, so the last request of a 250 ms window goes out with 10 ms
  // left and is cut by the deadline. On a busy runner the same happened to a request sent
  // 1 ms before the end, and the error said «no answer» of a route that had answered 404
  // all along (CI runs 1835 and 1849).
  const s = simulatedDevServer((p) => (p === '/api/auth/csrf' ? [404, 30] : [200]));
  const outcome = await waitOn(s, { compileMs: 2000, probeMs: 250, intervalMs: 50 });
  assertSimulated(s, outcome);
  assert.ok(outcome.error, 'the wait failed');
  const cut = s.log.filter(([p, t]) => p === '/api/auth/csrf' && t === 240);
  assert.equal(cut.length, 1, 'the first window ended on a request it cut short');
  assert.match(
    outcome.error.message,
    /\/api\/auth\/csrf after \/auth\/signin answered: HTTP 404, then on the retry HTTP 404/,
    'the error names what the route answered, not the request the deadline cut',
  );
});

test('#1041: a page that never compiles fails inside its budget, though its requests hang', async () => {
  const s = simulatedDevServer(() => [null]);
  const outcome = await waitOn(s, { compileMs: 400, probeMs: 200, intervalMs: 50 });
  assertSimulated(s, outcome);
  assert.ok(outcome.error, 'the wait failed');
  assert.match(outcome.error.message, /\/auth\/signin to compile .*: no answer/);
  assert.equal(s.clock.now(), 400, 'the wait gave up at its 400 ms budget');
});

test('#1209: on the wall clock, the wait polls a real server through its 404s', async () => {
  const { waitForDevServer } = await ready();
  const s = await devServer((p, nth) => [p === '/auth/signin' && nth <= 3 ? 404 : 200]);
  try {
    const result = await waitForDevServer(s.web, { compileMs: 60000, probeMs: 60000, intervalMs: 20 });
    assert.equal(result.probeWindows, 1);
    assert.equal(s.seen['/auth/signin'], 4, 'the readiness page was polled until it answered 200');
  } finally {
    await s.close();
  }
});

test('#1209: on the wall clock, a request that hangs is cut off at the budget', async () => {
  const { waitForDevServer } = await ready();
  const s = await devServer(() => [null]);
  try {
    await assert.rejects(waitForDevServer(s.web, { compileMs: 300, probeMs: 300, intervalMs: 20 }), /\/auth\/signin to compile .*: no answer/);
  } finally {
    await s.close();
  }
});
