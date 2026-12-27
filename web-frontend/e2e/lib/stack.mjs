// The walk's own stack: a throwaway Postgres database, the fake-provider API with the
// test clock, and a Next dev server with its own build directory. It never touches the
// owner's ports (3000, 8000, 8010, 8011) or databases: ports are picked free, the
// database name is atelier_walk_<timestamp>, and everything is torn down at the end.
import { spawn, spawnSync } from 'node:child_process';
import http from 'node:http';
import { existsSync, mkdirSync, createWriteStream, readFileSync, rmSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { pollUntil, waitForDevServer } from '../../scripts/dev-server-ready.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
export const WEB_ROOT = path.resolve(here, '../..');
export const REPO_ROOT = path.resolve(WEB_ROOT, '..');
const RESERVED = new Set([3000, 8000, 8010, 8011]);

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function canListen(port, host) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    // A host without IPv6 (some containers) cannot bind '::' at all: nothing can hold
    // the port there, so it does not count against it.
    srv.once('error', (e) => resolve(e.code === 'EAFNOSUPPORT' || e.code === 'EADDRNOTAVAIL'));
    srv.listen(port, host, () => srv.close(() => resolve(true)));
  });
}

/** A free port below the OS's ephemeral range (outgoing connections steal those). */
export async function freePort() {
  for (let i = 0; i < 200; i += 1) {
    const port = 21000 + Math.floor(Math.random() * 8000);
    if (RESERVED.has(port)) continue;
    if ((await canListen(port, '127.0.0.1')) && (await canListen(port, '::')) && (await canListen(port, '0.0.0.0'))) return port;
  }
  throw new Error('no free port found');
}

export function python() {
  if (process.env.WALK_PYTHON) return process.env.WALK_PYTHON;
  const venv = path.join(REPO_ROOT, 'venv/bin/python');
  return existsSync(venv) ? venv : 'python';
}

function pgUrls(dbName) {
  // Admin URL (to CREATE/DROP) and the app URL for the throwaway database.
  const admin = process.env.WALK_PG_ADMIN_URL || 'postgresql://localhost/postgres';
  const u = new URL(admin);
  const app = new URL(admin);
  app.pathname = `/${dbName}`;
  app.protocol = 'postgresql+psycopg2:';
  return { admin: u.toString(), app: app.toString() };
}

function pgAdmin(adminUrl, sql) {
  const code = [
    'import sys, psycopg2',
    'c = psycopg2.connect(sys.argv[1].replace("postgresql+psycopg2", "postgresql")); c.autocommit = True',
    'c.cursor().execute(sys.argv[2]); c.close()',
  ].join('\n');
  const r = spawnSync(python(), ['-c', code, adminUrl, sql], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`postgres admin failed: ${r.stderr}`);
}

async function waitFor(url, { timeoutMs = 120000, ok = (r) => r.status < 500 } = {}) {
  const r = await pollUntil(url, { budgetMs: timeoutMs, ok });
  if (!r.ready) throw new Error(`timed out waiting for ${url}: ${r.last}`);
}

/** The last lines of a log the stack writes, for an error that would otherwise say only «404». */
function logTail(file, lines = 40) {
  try {
    const tail = readFileSync(file, 'utf8').trimEnd().split('\n').slice(-lines).join('\n');
    return tail ? `--- last lines of ${path.basename(file)} ---\n${tail}` : '';
  } catch {
    return '';
  }
}

/** The pages the walk opens (its web.log's «Compiling …» lines), compiled before it plays. */
export const WARM_ROUTES = [
  '/atelier',
  '/missions',
  '/graphic-novel',
  '/vocabulary',
  '/vocabulary/review',
  '/fertig',
  '/jour',
  '/settings',
  '/audio-session',
  '/auth/signin',
  '/walk-warm-not-found',
];

/**
 * Production's story flags, read from `render.yaml`: every `STORY_*` key with its value.
 * The walk server runs with them, so CI plays the story as production serves it (the scene
 * record, the day contract and its re-ask, the stand-in page, the shared pages). Both
 * services carry the same values; a manifest where they differ is refused, since the walk
 * could match only one of them. `stack.test.mjs` fails when a key is not passed on.
 */
export function productionStoryFlags(text = readFileSync(path.join(REPO_ROOT, 'render.yaml'), 'utf8')) {
  const flags = {};
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const key = lines[i].match(/^\s*-\s*key:\s*(STORY_[A-Z0-9_]+)\s*$/);
    if (!key) continue;
    const value = (lines[i + 1] || '').match(/^\s*value:\s*(?:"([^"]*)"|'([^']*)'|(\S+))\s*$/);
    if (!value) throw new Error(`render.yaml: ${key[1]} has no literal value on the next line`);
    const v = value[1] ?? value[2] ?? value[3];
    if (key[1] in flags && flags[key[1]] !== v) {
      throw new Error(`render.yaml: ${key[1]} is «${flags[key[1]]}» on one service and «${v}» on another`);
    }
    flags[key[1]] = v;
  }
  return flags;
}

/** The proxy variables a walk process never inherits: through them a provider is reachable. */
const PROXY_VARIABLES = ['HTTPS_PROXY', 'https_proxy', 'HTTP_PROXY', 'http_proxy', 'ALL_PROXY', 'all_proxy'];

/**
 * Integration 2026-11-22: the walk's speech, on a local fake. The provider keys are fake, but an
 * environment whose proxy injects real credentials made one real speech call from a walk. This
 * answers ElevenLabs' `…/text-to-speech/…` and an OpenAI chat that asks for audio with half a second
 * of silent MP3 and everything else with a 404, on 127.0.0.1; `calls()` counts the lines spoken.
 */
export async function startFakeSpeech() {
  // MPEG-1 Layer III, 128 kbit/s, 44.1 kHz: 417-byte frames whose side info is all zero (silence).
  const frame = Buffer.alloc(417);
  frame.set([0xff, 0xfb, 0x90, 0x00]);
  const clip = Buffer.concat(Array.from({ length: 19 }, () => frame));
  let spoken = 0;
  const server = http.createServer((req, res) => {
    let sent = '';
    req.on('data', (part) => { sent += part; });
    req.on('end', () => {
      if (req.method === 'POST' && (req.url || '').endsWith('/chat/completions') && sent.includes('"modalities"')) {
        spoken += 1;
        const line = JSON.parse(sent).messages.at(-1).content.replace(/<\/?texte>/g, '');
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ choices: [{ message: { audio: { data: clip.toString('base64'), transcript: line } } }] }));
        return;
      }
      if (req.method === 'POST' && (req.url || '').includes('/text-to-speech/')) {
        spoken += 1;
        res.writeHead(200, { 'content-type': 'audio/mpeg', 'content-length': clip.length });
        res.end(clip);
        return;
      }
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: { message: 'walk: no provider here' } }));
    });
  });
  const port = await freePort();
  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${port}`,
    calls: () => spoken,
    stop: () => new Promise((resolve) => server.close(() => resolve())),
  };
}

/** The walk API's environment: the caller's, the throwaway database, then production's story flags. */
export function walkApiEnv({ dbUrl, tokenMinutes = 1, comptoir = false, web, base = process.env, storyFlags = productionStoryFlags(), speech = null, aloud = false }) {
  const inherited = { ...base };
  // No proxy: nothing this process sends can reach a provider through one (and so spend money).
  for (const key of PROXY_VARIABLES) delete inherited[key];
  const local = ['127.0.0.1', 'localhost', inherited.NO_PROXY || inherited.no_proxy || ''].filter(Boolean).join(',');
  return {
    ...inherited,
    NO_PROXY: local,
    no_proxy: local,
    // Speech goes to the walk's local fake (`startFakeSpeech`): without ElevenLabs' key the backup speaks.
    ...(speech ? { OPENAI_API_BASE: `${speech}/v1`, ELEVENLABS_API_KEY: '' } : {}),
    DATABASE_URL: dbUrl,
    ACCESS_TOKEN_EXPIRE_MINUTES: String(tokenMinutes),
    ...(comptoir ? { REVUE_COMPTOIR_ENABLED: 'true', REVUE_VOIX_ENABLED: 'true', REVUE_CADENCE: 'daily' } : {}),
    // Said aloud: heard by the server's own fake, which reads the words out of the upload.
    ...(aloud ? { ATELIER_SPOKEN_REPLY_ENABLED: 'true', ATELIER_FAKE_TRANSCRIBER_ENABLED: 'true' } : {}),
    BACKEND_CORS_ORIGINS: JSON.stringify([web, web.replace('localhost', '127.0.0.1')]),
    // Last: a shell that set one of these differently does not walk another story.
    ...storyFlags,
  };
}

export async function startStack({ logDir, secret, live = false, tokenMinutes = 1, revue = false, comptoir = false, grammar = false, aloud = false }) {
  if (live) throw new Error('--live is not wired up in this harness: it would make paid model calls.');
  mkdirSync(logDir, { recursive: true });
  // Two walks started in the same millisecond (two shards side by side) took one name,
  // and the loser's teardown dropped the winner's database: a random tail, and a stack
  // drops only a database it created.
  const dbName = `atelier_walk_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
  let created = false;
  const { admin, app: dbUrl } = pgUrls(dbName);
  const apiPort = await freePort();
  const webPort = await freePort();
  const children = [];
  // dbUrl: the season walk's fast-forward (scripts/walk_fast_forward.py) reads the learner's
  // season state from the same throwaway database.
  const stack = { dbName, dbUrl, apiPort, webPort, children };
  // Test data only, on the walk's own throwaway database (the name is checked below).
  stack.sql = (statement) => pgAdmin(dbUrl, statement);

  const log = (name) => createWriteStream(path.join(logDir, `${name}.log`));
  const stop = async () => {
    for (const child of children.reverse()) {
      try {
        process.kill(-child.pid, 'SIGTERM');
      } catch { /* already gone */ }
    }
    await sleep(800);
    try {
      if (created) pgAdmin(admin, `DROP DATABASE IF EXISTS ${dbName} WITH (FORCE)`);
    } catch (e) {
      console.error(`[walk] could not drop ${dbName}: ${e.message}`);
    }
    if (stack.distDir) rmSync(stack.distDir, { recursive: true, force: true });
    if (stack.speech) await stack.speech.stop().catch(() => {});
  };
  stack.stop = stop;

  try {
    if (!dbName.startsWith('atelier_walk_')) throw new Error('refusing an unexpected database name');
    pgAdmin(admin, `CREATE DATABASE ${dbName}`);
    created = true;
    const t0 = Date.now();
    // `heads`: parallel work packages branch the migration graph until a merge revision
    // lands; the throwaway database takes every branch (WALK_ALEMBIC_TARGET overrides).
    const mig = spawnSync(python(), ['-m', 'alembic', 'upgrade', process.env.WALK_ALEMBIC_TARGET || 'heads'], {
      cwd: REPO_ROOT,
      env: { ...process.env, DATABASE_URL: dbUrl },
      encoding: 'utf8',
    });
    if (mig.status !== 0) throw new Error(`alembic upgrade head failed:\n${mig.stderr.slice(-2000)}`);
    // The core word list (A1 → C1), as production's entrypoint syncs it after every
    // migration (docker/entrypoint.sh). Without it the catalogue held only the season's
    // own dozen words: almost every tapped word had no lookup and no «Garder», and the
    // day-7 drill had no kept word to bring back on its line (a flake that depended on
    // whether the day's lines happened to use one of those words).
    const lex = spawnSync(python(), ['scripts/sync_core_lexicon.py'], {
      cwd: REPO_ROOT,
      env: { ...process.env, DATABASE_URL: dbUrl },
      encoding: 'utf8',
    });
    if (lex.status !== 0) throw new Error(`core lexicon sync failed:\n${lex.stderr.slice(-2000)}`);
    // The grammar catalogue, as production bootstraps it. «Le jour» asks a rule from it; the other
    // walks play without.
    if (grammar) {
      const rules = spawnSync(python(), ['scripts/import_french_core_grammar.py'], { cwd: REPO_ROOT, env: { ...process.env, DATABASE_URL: dbUrl }, encoding: 'utf8' });
      if (rules.status !== 0) throw new Error(`grammar import failed:\n${rules.stderr.slice(-2000)}`);
    }
    stack.migrateSeconds = (Date.now() - t0) / 1000;

    const web = `http://localhost:${webPort}`;
    const speech = await startFakeSpeech();
    stack.speech = speech;
    const apiLog = log('api');
    // WP-120 phase D: `revue` starts the same API with La Revue on (e2e/lib/carte_server.py).
    // «Au comptoir» (`comptoir`, implies `revue`): the same server with its switch on.
    const server = revue || comptoir ? 'web-frontend/e2e/lib/carte_server.py' : 'scripts/dev_walk_server.py';
    const api = spawn(python(), [server, '--port', String(apiPort)], {
      cwd: REPO_ROOT,
      env: walkApiEnv({ dbUrl, tokenMinutes, comptoir, web, speech: speech.url, aloud }),
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    api.stdout.pipe(apiLog);
    api.stderr.pipe(apiLog);
    children.push(api);
    await waitFor(`http://127.0.0.1:${apiPort}/health`, { timeoutMs: 90000 });

    stack.distDir = path.join(WEB_ROOT, `.next-walk-${webPort}`);
    const webLog = log('web');
    const next = spawn('npx', ['next', 'dev', '-p', String(webPort)], {
      cwd: WEB_ROOT,
      env: {
        ...process.env,
        API_URL: `http://127.0.0.1:${apiPort}`,
        NEXT_PUBLIC_API_URL: `http://127.0.0.1:${apiPort}/api/v1`,
        NEXTAUTH_URL: web,
        NEXTAUTH_SECRET: secret,
        NEXT_DIST_DIR: path.basename(stack.distDir),
        NEXT_TELEMETRY_DISABLED: '1',
      },
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    next.stdout.pipe(webLog);
    next.stderr.pipe(webLog);
    children.push(next);
    // #1041: the server's own readiness (a page answering 200 once compiled) on a cold-compile
    // budget, then the csrf probe, retried once (scripts/dev-server-ready.mjs).
    stack.webReady = await waitForDevServer(web, { context: () => logTail(path.join(logDir, 'web.log')) });
    // The dev server compiles a page the first time it is asked for, and a request in
    // flight while it writes its manifests can fail: main's 7-day walk (run 43027305551,
    // A1 day 2) got a 500 on GET /api/auth/session («SyntaxError: Unexpected end of JSON
    // input») while /vocabulary/review compiled for the first time. Every page the walk
    // opens is compiled here, before any learner plays, so no walk request meets a compile.
    for (const route of WARM_ROUTES) {
      await fetch(`${web}${route}`, { redirect: 'manual', signal: AbortSignal.timeout(120000) }).catch(() => {});
    }

    stack.web = web;
    stack.api = `http://127.0.0.1:${apiPort}/api/v1`;
    stack.setClock = async (days) => {
      const r = await fetch(`${stack.api}/dev/test-clock`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ offset_days: days }),
      });
      if (!r.ok) throw new Error(`test clock refused: ${r.status} ${await r.text()}`);
    };
    return stack;
  } catch (e) {
    await stop();
    throw e;
  }
}
