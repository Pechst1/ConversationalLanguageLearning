#!/usr/bin/env node
// E-3 · the browser walk.  One command:   npm run walk        (from web-frontend/)
//
// Starts its own throwaway database, fake-provider API (with the test-only clock) and
// Next dev server on free ports, registers a learner per language by API, mints the
// NextAuth cookie (no password is ever typed), and plays day 1 (authored) .. day 7:
// the reader, the conversation, the drills, the recap, Home, Courrier and Feuilleton,
// at 375x812 in light and dark. Screenshots and a contact sheet go to e2e/out/<stamp>/.
// The assertions ask, for every screen: does the learner know what to do, whether they
// were right, and how to go on?  Any failed assertion makes the exit code 1.
//
//   --langs en,de,fr   chrome languages of the A1 learners   (default en,de,fr)
//   --days 7           days per learner                      (default 7)
//   --b1-days 3        days for the B1 learner (French chrome; default 3, 0 = skip)
//   --season-days 10   days for the season learner (English, A2; default 10, 0 = skip):
//                      T1 A/B, gap 1, T2 A/B and the first day of gap 2 of season 1
//                      «La clé d'Odile» (WP-111). The server starts every new learner on
//                      the season unless WALK_SEASON= (empty) is set.
//   --season-from 6    the season learner's first day in the browser (default 1). The days
//                      before it are played through the API (scripts/walk_fast_forward.py):
//                      CI's second season shard plays days 1-5 that way and 6-10 here.
//   --out DIR          output folder                         (default e2e/out/<stamp>)
//   --keep             leave the servers and database up (for debugging)
//   --token-minutes 1  expire access tokens during the walk (WP-107)
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Findings } from './lib/assertions.mjs';
import { dayPlanVerdict } from './lib/day-plan.mjs';
import { writeContactSheet } from './lib/contact-sheet.mjs';
import { LearnerWalk } from './lib/learner-walk.mjs';
import { daysSeen, SEASON_PAGES } from './lib/season-pages.mjs';
import { editionFirst, registerLearner } from './lib/session.mjs';
import { python, REPO_ROOT, sleep, startStack } from './lib/stack.mjs';
import { WALK_TIMEZONE } from './lib/walk-timezone.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
// The last occurrence wins, so CI can append a shorter run to a shard's own flags.
const opt = (name, dflt) => {
  const i = argv.lastIndexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : dflt;
};
if (argv.includes('--live')) {
  console.error('--live would make paid model calls; this harness only runs the fake provider. Not supported here.');
  process.exit(2);
}
const langs = opt('langs', 'en,de,fr').split(',').filter(Boolean);
const days = Number(opt('days', 7));
const b1Days = Number(opt('b1-days', 3));
const seasonDays = process.env.WALK_SEASON === '' ? 0 : Number(opt('season-days', 10));
const seasonFrom = Number(opt('season-from', 1));
if (!Number.isInteger(seasonFrom) || seasonFrom < 1 || (seasonDays > 0 && seasonFrom > seasonDays)) throw new Error('--season-from must be a day of the season walk');
const tokenMinutes = Number(opt('token-minutes', 1));
if (!Number.isInteger(tokenMinutes) || tokenMinutes < 1) throw new Error('--token-minutes must be a positive integer');
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const outDir = path.resolve(opt('out', path.join(here, 'out', stamp)));
const SECRET = 'e3-walk-secret-not-for-production';
const scale = Number(process.env.WALK_SCALE || 1);

mkdirSync(outDir, { recursive: true });
const findings = new Findings();
const shots = { root: outDir, list: [] };
const timings = [];
const coverage = {};
const t00 = Date.now();
let stack;
let browser;

async function makeLearner({ native, level, dayCount, tag, firstDay = 1 }) {
  const learner = await registerLearner({ api: stack.api, secret: SECRET, native, level, tag });
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    deviceScaleFactor: scale,
    isMobile: true,
    hasTouch: true,
    locale: native === 'fr' ? 'fr-FR' : native === 'de' ? 'de-DE' : 'en-GB',
    timezoneId: WALK_TIMEZONE,
  });
  await editionFirst(context);
  await context.addCookies([{ name: 'next-auth.session-token', value: learner.cookie, url: stack.web }]);
  // WP-116: WALK_ART_SET=drawn walks the drawn cast (the device switch, as Settings sets it).
  if (process.env.WALK_ART_SET) {
    await context.addInitScript((value) => {
      try { window.localStorage.setItem('atelier.artSet', value); } catch { /* storage refused */ }
    }, process.env.WALK_ART_SET);
  }
  const label = tag === 'b1' ? `${native}-${level}` : tag === 'season' ? `season-${native}` : native;
  const walk = new LearnerWalk({ page: null, findings, outDir: path.join(outDir, label), lang: native, level, stack, shots, scale });
  await walk.newSession(context);
  return { label, walk, context, dayCount, firstDay, covered: new Set(), userId: learner.id, learner };
}

// The season shard that starts on a later day: its learner's earlier days, played through
// the API on this stack (scripts/walk_fast_forward.py), one day per clock step as below.
// Returns what the server served on each of those days.
function fastForward(l, lastDay) {
  return new Promise((resolve, reject) => {
    const args = [
      'scripts/walk_fast_forward.py',
      '--api', stack.api.replace(/\/api\/v1$/, ''),
      '--db-url', stack.dbUrl,
      '--email', l.learner.email,
      '--password', l.learner.password,
      '--days', `1-${lastDay}`,
    ];
    const child = spawn(python(), args, { cwd: REPO_ROOT, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    child.stdout.on('data', (chunk) => { out += chunk; });
    child.stderr.on('data', (chunk) => process.stdout.write(chunk));
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) return reject(new Error(`fast-forward exited ${code}`));
      try {
        resolve(JSON.parse(out.trim().split('\n').pop()).days);
      } catch (e) {
        reject(new Error(`fast-forward printed no days: ${out.slice(-300)}`));
      }
    });
  });
}

async function playDay(l, day) {
  try {
    await playDayInner(l, day);
  } catch (e) {
    // One learner's failure is a finding with a screenshot, not the end of the walk.
    findings.check('day-completes', false, String(e.message).split('\n')[0].slice(0, 200), l.walk.where());
    await l.walk.shoot('error').catch(() => {});
    console.log(`[walk] ${l.label} day ${day} failed: ${String(e.message).split('\n')[0]}`);
  }
}

async function playDayInner(l, day) {
  const { walk, label } = l;
  const d0 = Date.now();
  walk.beginDay(day);
  console.log(`[walk] ${label} day ${day}`);
  // WP-109: on day 2 the day is entered from the Feuilleton's «today» card.
  if (day === 2) await walk.enterFromFeuilleton();
  // The whole day: scene, grammar, words, then /fertig (12 minutes is the cap, not the pace).
  const kinds = await walk.playJourney({ toTheEnd: true, maxSeconds: 720 });
  kinds.forEach((k) => l.covered.add(k));
  findings.check('day-reaches-the-recap', kinds.includes('recap') || kinds.includes('home-done'), `day ${day} never reached the recap; kinds: ${kinds.join(' > ')}`, walk.where());
  // The day is played to its end: every step its plan listed, then /fertig or the last recap.
  const verdict = dayPlanVerdict({ plan: walk.planAtStart, last: walk.lastSession, played: walk.played, dayEnd: walk.dayEnd });
  findings.check('day-plays-its-plan', verdict.ok, `day ${day}: ${verdict.detail}${verdict.ok ? '' : walk.refusalNote()}`, walk.where());
  console.log(`[walk] ${label} day ${day}: ${verdict.ok ? 'played its plan' : verdict.detail}`);
  await walk.visit('/atelier', 'home-after');
  if (day >= 2 && day % 2 === 0) await walk.playJourney({ entry: '/atelier?mode=forge', maxSeconds: 60, label: 'forge-' });
  l.pages = l.pages || [];
  l.pages.push({ day, text: walk.dayText || '' });
  if (label.startsWith('season-') || day === 1 || day === l.dayCount) await readPage(l, day);
  if (day === l.dayCount && !label.startsWith('season-')) {
    // WP-115a: the learner's caps, and the word drill (graded answers).
    // WP-115b: the word kept from the story comes back on its own line. The walk's
    // clock does not move the vocabulary scheduler, and the day's practice has already
    // reviewed the word, so the kept card is staged here as due and seen once — test
    // data on the walk's own database, for the screenshot of the «scene» rung.
    if (l.userId && /^[0-9a-f-]{36}$/.test(l.userId)) {
      stack.sql(
        `UPDATE user_vocabulary_progress SET due_at = now() - interval '30 days', `
        + `next_review_date = now() - interval '30 days', due_date = (now() - interval '30 days')::date, `
        + `reps = 1, lapses = 0, stability = 2 `
        + `WHERE user_id = '${l.userId}' AND context IS NOT NULL`,
      );
      // A word the learner kept missing is a leech, and the drill rightly opens on
      // its «rescue» card; this check is about the kept word, so the learner's
      // other cards wait a day while it is read — a day past the walk's clock, which
      // runs day - 1 days ahead of the database's now().
      const later = `now() + interval '${day} days'`;
      stack.sql(
        `UPDATE user_vocabulary_progress SET due_at = ${later}, `
        + `next_review_date = ${later}, due_date = (${later})::date `
        + `WHERE user_id = '${l.userId}' AND context IS NULL`,
      );
    }
    // The deck as the page receives it: rescue cards (words that don't stick) open
    // it by design, then the story's lines — so «the first card» is not the question.
    const deckResponse = walk.page
      .waitForResponse((r) => r.url().includes('/vocabulary/due-context') && r.request().method() === 'GET', { timeout: 30000 })
      .then((r) => r.json(), () => null);
    await walk.visit('/vocabulary/review', 'drill');
    const deck = await deckResponse;
    // Its own list: this check must not lean on another package's constant.
    const keptDeckLists = ['due_words', 'fragile_words', 'linked_words', 'topic_compatible_words', 'new_words'];
    const deckItems = deck ? keptDeckLists.flatMap((list) => deck[list] || []) : [];
    const keptIdsOnDeck = new Set(walk.keptWordIds || []);
    const keptCard = deckItems.find((item) => keptIdsOnDeck.has(item.word_id));
    const rung = keptCard ? keptCard.ladder || null : null;
    const kept = walk.keptWords || [];
    const first = await walk.page.locator('.lx-card .lx-card__word').first().innerText().catch(() => '');
    // A word is kept only with a meaning in the learner's own language, and the core
    // lexicon glosses in English and German: a French-native walker has nothing to
    // keep, and «Garder» is not offered to them.
    if (walk.lang !== 'fr') {
      findings.check('walk-keeps-a-word', kept.length > 0, `no word kept from the story in ${day} days`, walk.where({ kind: 'drill' }));
    }
    if (kept.length) {
      findings.check(
        'drill-brings-a-kept-word-back-on-its-line',
        rung === 'scene',
        keptCard
          ? `the kept word's card is on the «${rung}» rung, not its scene line; kept on the walk: ${kept.map((w) => `«${w}»`).join(', ')}`
          : `no kept word on the drill's deck (${deckItems.length} cards; first «${first.replace(/\s+/g, ' ').trim().slice(0, 60)}»); kept on the walk: ${kept.map((w) => `«${w}»`).join(', ')}`,
        walk.where({ kind: 'drill' }),
      );
    }
    await drillReloadKeepsTheBatch(l);
    await walk.visit('/settings?section=practice', 'settings');
    const caps = walk.page.locator('#st-reviews-label');
    const shown = await caps.count().then((n) => n > 0, () => false);
    findings.check('settings-has-anki-like-caps', shown, 'no «maximum reviews per day» row in Réglages', walk.where({ kind: 'settings' }));
    if (shown) {
      await caps.evaluate((node) => node.scrollIntoView({ block: 'center' }));
      await walk.shoot('settings-caps');
    }
  }
  if (day === 1 || day === l.dayCount) {
    await walk.visit('/missions', 'courrier');
    await walk.visit('/graphic-novel', 'feuilleton');
  }
  timings.push({ label, day, seconds: +((Date.now() - d0) / 1000).toFixed(1) });
}

// WP-154: a reload mid-drill shows the rest of the batch the drill dealt, in the same
// order — never new words in the slots of the cards already answered. The deck is read
// off the page's own due-context responses (the page renders one card at a time); three
// cards are answered through the page's own buttons.
const DECK_LISTS = ['due_words', 'fragile_words', 'linked_words', 'topic_compatible_words', 'new_words'];

async function drillReloadKeepsTheBatch(l) {
  const { walk } = l;
  const page = walk.page;
  const where = walk.where({ kind: 'drill' });
  const deckResponse = () => page.waitForResponse(
    (r) => r.url().includes('/vocabulary/due-context') && r.request().method() === 'GET',
    { timeout: 30000 },
  );
  const reload = async () => {
    const waiting = deckResponse();
    await page.reload({ waitUntil: 'domcontentloaded' });
    const response = await waiting;
    await page.locator('.lx-card').first().waitFor({ timeout: 20000 }).catch(() => {});
    await sleep(800);
    return { url: response.url(), deck: await response.json() };
  };
  const ids = (deck) => Object.fromEntries(DECK_LISTS.map((name) => [name, (deck[name] || []).map((w) => w.word_id)]));
  const word = () => page.locator('.lx-card .lx-card__word').first().innerText().then((t) => t.replace(/\s+/g, ' ').trim(), () => '');

  const before = await reload();
  findings.check('drill-asks-for-its-batch', /[?&]drill=session\b/.test(before.url), `the drill's deck request carries no drill=session: ${before.url.slice(0, 160)}`, where);
  const dealt = ids(before.deck);
  const size = DECK_LISTS.reduce((n, name) => n + dealt[name].length, 0);
  if (size < 4) {
    console.log(`[walk] ${l.label}: drill-reload check skipped, the deck holds ${size} cards`);
    return;
  }
  const answered = [];
  for (let i = 0; i < 3; i += 1) {
    // Walk finding 725: a front is the French, or it says that the French is asked
    // («school» stood alone on the front with only «Tap to turn»).
    const front = await page.locator('.lx-card[data-face="front"]').first().evaluate((card) => {
      const headword = card.querySelector('.lx-card__word');
      return {
        word: (headword?.textContent || '').trim(),
        french: headword?.getAttribute('lang') === 'fr',
        ask: (card.querySelector('.lx-card__ask')?.textContent || '').trim(),
      };
    }).catch(() => null);
    if (front) {
      findings.check(
        'card-front-says-its-direction',
        front.french || Boolean(front.ask),
        `the front shows «${front.word}» (not French) with no line that asks for the French`,
        where,
      );
    }
    const filed = page.waitForRequest(
      (r) => r.url().includes('/anki/review') && r.method() === 'POST',
      { timeout: 20000 },
    );
    // An unturned card offers only its turn button (owner, 1 Nov: no grade that only
    // turns the card); once turned, the grade files it (on a graded card, its one «next»).
    await page.locator('.lx-review__foot .lx-turn').click();
    await sleep(300);
    await page.locator('.lx-review__foot .lx-rate').last().click();
    const request = await filed;
    answered.push(Number(JSON.parse(request.postData() || '{}').word_id));
    await page.waitForResponse((r) => r.url().includes('/anki/review'), { timeout: 20000 }).catch(() => {});
    await sleep(600);
  }
  const shownBefore = await word();
  const after = await reload();
  const kept = ids(after.deck);
  const expected = Object.fromEntries(DECK_LISTS.map((name) => [name, dealt[name].filter((id) => !answered.includes(id))]));
  const same = DECK_LISTS.every((name) => JSON.stringify(kept[name]) === JSON.stringify(expected[name]));
  findings.check(
    'drill-reload-keeps-the-batch',
    same,
    `answered ${answered.join(', ')}; expected ${JSON.stringify(expected)}, the reload served ${JSON.stringify(kept)}`,
    where,
  );
  const shownAfter = await word();
  findings.check('drill-reload-resumes-on-the-same-card', shownAfter === shownBefore, `before the reload «${shownBefore}», after «${shownAfter}»`, where);
  await walk.shoot('drill-after-reload');
}

// WP-110: a whole episode reads as one page on a phone, with the learner's lines in it.
async function readPage(l, day) {
  let seen;
  try {
    seen = await l.walk.readThePage();
  } catch (e) {
    findings.check('page-reads-through', false, `day ${day}: ${String(e.message).split('\n')[0].slice(0, 160)}`, l.walk.where({ kind: 'page' }));
    await l.walk.shoot('page-error').catch(() => {});
    return;
  }
  const where = l.walk.where({ kind: 'page' });
  if (seen.authored) {
    findings.check('authored-day-keeps-its-replies', seen.replyBox, `day ${day}: an authored day without its reply box`, where);
    return;
  }
  findings.check('page-draws-your-line', seen.you.length >= 1, `day ${day}: no balloon of yours in ${seen.panels} panels (${seen.movements.join(' > ')})`, where);
  findings.check('page-has-the-six-movements', seen.movements.includes('turn') && seen.movements.includes('reaction'), `day ${day}: ${seen.movements.join(' > ')}`, where);
  findings.check('page-ends-a-suivre', seen.aSuivre || seen.movements[seen.movements.length - 1] === 'resolution', `day ${day}: the page never reached its ending (${seen.movements.join(' > ')})`, where);
  if (process.env.WALK_ART_SET === 'drawn') {
    findings.check('page-draws-the-cast', seen.castPanels >= Math.min(3, seen.panels), `day ${day}: people on ${seen.castPanels} of ${seen.panels} panels`, where);
    if (l.walk.mouthShapes != null) findings.check('face-mouth-follows-the-voice', l.walk.mouthShapes >= 3, `day ${day}: ${l.walk.mouthShapes} mouth shapes while a line played`, where);
  }
  if (seen.you.length) l.covered.add('page');
  if (l.label.startsWith('season') && day >= 2) {
    findings.check('season-choice-asked-as-cards', (l.walk.cardsTapped || 0) >= 1, `day ${day}: no «Le choix» card tapped yet`, where);
  }
}

function seasonChecks(l) {
  // A shorter walk (pull requests play 3 days) asks only for the pages it reached.
  // #717: a page counts in the wording of any level (lib/season-pages.mjs).
  // A shard that starts later (--season-from) did not see its first days: for those it
  // holds the page the server served on each day (the fast-forward's report, a reprise
  // not counted) to the same days.
  const first = l.firstDay || 1;
  const served = (page) => (l.fastForward || []).filter((row) => row.day < first && row.key === page.key && !row.reprise).map((row) => row.day);
  for (const page of SEASON_PAGES.filter((row) => Math.max(...row.days) <= l.dayCount)) {
    const where = [...new Set([...served(page), ...daysSeen(page, l.pages)])].sort((a, b) => a - b);
    const how = first > 1 && Math.min(...page.days) < first ? ` (days before ${first} served through the API, not seen)` : '';
    console.log(`[walk] ${l.label}: ${page.key} on day(s) ${where.join(', ') || 'none'}${how}`);
    findings.check(
      'season-tentpole-on-its-day',
      where.length >= 1 && where.every((day) => page.days.includes(day)) && where.length === 1,
      `${page.key}: «${page.line}» (or its wording at another level) seen on day(s) ${where.join(', ') || 'none'} (expected one of ${page.days.join(', ')})${how}`,
      l.walk.where({ kind: 'reader' }),
    );
  }
}

let exitCode = 0;
let learnersList = [];
const learnersFastForward = () => Object.fromEntries(learnersList.filter((l) => l.fastForward).map((l) => [l.label, l.fastForward]));
try {
  console.log(`[walk] output: ${outDir}`);
  stack = await startStack({ logDir: path.join(outDir, 'logs'), secret: SECRET, tokenMinutes });
  console.log(`[walk] stack up: api :${stack.apiPort}, web :${stack.webPort}, db ${stack.dbName} (migrate ${stack.migrateSeconds}s)`);
  // Warm the dev server's on-demand compiles so the first screenshots are not spinners.
  // WALK_CHROMIUM: a preinstalled Chromium when Playwright's own download is not there.
  browser = await chromium.launch(process.env.WALK_CHROMIUM ? { executablePath: process.env.WALK_CHROMIUM } : {});
  {
    const warm = await registerLearner({ api: stack.api, secret: SECRET, native: 'en', level: 'A1.1', tag: 'warm' });
    for (const route of ['/atelier', '/missions', '/graphic-novel', '/atelier?mode=forge']) {
      await fetch(`${stack.web}${route}`, { headers: { cookie: `next-auth.session-token=${warm.cookie}` } }).catch(() => {});
    }
  }
  // Learners walk side by side: the test clock is global, so every day is played by all of
  // them before the clock moves on. It also exercises the engine's writer under concurrency.
  const learners = [];
  learnersList = learners;
  for (const native of langs) learners.push(await makeLearner({ native, level: 'A1.1', dayCount: days, tag: 'walk' }));
  if (b1Days > 0) learners.push(await makeLearner({ native: 'en', level: 'B1.1', dayCount: b1Days, tag: 'b1' }));
  if (seasonDays > 0) learners.push(await makeLearner({ native: 'en', level: 'A2.1', dayCount: seasonDays, tag: 'season', firstDay: seasonFrom }));
  for (const l of learners.filter((row) => row.firstDay > 1)) {
    const t0 = Date.now();
    l.fastForward = await fastForward(l, l.firstDay - 1);
    // «Le choix» is asked as cards from day 2 on (readPage): the cards the API days tapped count.
    l.walk.cardsTapped = l.fastForward.reduce((n, row) => n + (row.cards || 0), 0);
    timings.push({ label: l.label, day: `1-${l.firstDay - 1} (API)`, seconds: +((Date.now() - t0) / 1000).toFixed(1) });
    console.log(`[walk] ${l.label}: days 1-${l.firstDay - 1} through the API in ${((Date.now() - t0) / 1000).toFixed(0)}s: ${l.fastForward.map((row) => `${row.day}:${row.key}${row.reprise ? '(reprise)' : ''}`).join(' ')}`);
  }
  const lastDay = Math.max(days, b1Days, seasonDays);
  const firstDay = Math.min(...learners.map((l) => l.firstDay));
  for (let day = firstDay; day <= lastDay; day += 1) {
    await stack.setClock(day - 1);
    await Promise.all(learners.filter((l) => day >= l.firstDay && day <= l.dayCount).map((l) => playDay(l, day)));
  }
  for (const l of learners.filter((row) => row.label.startsWith('season-'))) seasonChecks(l);
  for (const l of learners) {
    for (const need of ['reader', 'thread', 'recap']) {
      findings.check('walk-covers-' + need, l.covered.has(need), `${l.label}: no ${need} screen in ${l.dayCount} days (saw ${[...l.covered].join(', ')})`, l.walk.where());
    }
    coverage[l.label] = [...l.covered];
    console.log(`[walk] ${l.label}: screens seen: ${[...l.covered].join(', ')}`);
    // WP-107: a refused replay has a clear reconnect action, in every chrome
    // language. This fault is local to this browser; it changes no user row.
    await l.walk.page.route(`${stack.api}/**`, (route) => {
      const preflight = route.request().method() === 'OPTIONS';
      return route.fulfill({
        status: preflight ? 204 : 401,
        headers: {
          'access-control-allow-origin': stack.web,
          'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
          'access-control-allow-headers': route.request().headers()['access-control-request-headers'] || 'authorization, content-type, x-request-id',
        },
        contentType: 'application/json', body: preflight ? '' : '{"detail":"Expired test session"}',
      });
    });
    await l.walk.page.goto(`${stack.web}/atelier`);
    const expired = l.walk.page.getByText(/Your session has expired|Deine Sitzung ist abgelaufen|Ta session a expiré/);
    await expired.waitFor({ timeout: 15000 });
    findings.check('expired-session-has-reconnect-action',
      await l.walk.page.getByRole('button', { name: /Sign in again|Erneut anmelden|Se reconnecter/ }).count() === 1,
      'The expired session needs one sign-in action', l.walk.where());
    await l.walk.shoot('session-expired');
    await l.walk.page.getByRole('button', { name: /Sign in again|Erneut anmelden|Se reconnecter/ }).click();
    await l.walk.page.waitForURL('**/auth/signin?callbackUrl=*', { timeout: 15000 });
    await l.walk.page.locator('#signin-email').waitFor({ timeout: 15000 });
    findings.check('expired-session-can-sign-in', true, 'The reconnect action opens the sign-in form', l.walk.where());
    await l.context.close();
  }
} catch (e) {
  console.error('[walk] harness error:', e);
  findings.check('harness-ran', false, String(e.stack || e).slice(0, 400), {});
  exitCode = 1;
} finally {
  if (browser) await browser.close().catch(() => {});
  // #333: a walk with the provider forced down that never read «not checked» proves nothing.
  if (process.env.WALK_PROVIDER_DOWN) {
    const named = findings.results.filter((r) => r.id === 'unread-answer-shows-no-verdict').length;
    findings.check('provider-down-reads-not-checked', named > 0, 'the provider was down and no screen said a check did not run', {});
  }
  const seconds = Math.round((Date.now() - t00) / 1000);
  const meta = `${new Date().toISOString()} · ${langs.join('/')} × ${days} days + B1 × ${b1Days} + season × ${seasonDays}${seasonFrom > 1 ? ` (days 1-${seasonFrom - 1} through the API)` : ''} · fake provider · ${seconds}s`;
  writeContactSheet({ outDir, shots: shots.list, findings, meta });
  writeFileSync(
    path.join(outDir, 'report.json'),
    JSON.stringify({ meta, seconds, timings, coverage, fastForward: learnersFastForward(), summary: findings.summary(), failures: findings.failures, known: findings.known, shots: shots.list.length }, null, 2),
  );
  if (stack && !argv.includes('--keep')) await stack.stop();
  await sleep(200);
  console.log(`\n[walk] ${shots.list.length} screens, ${findings.results.length} checks, ${findings.failures.length} failed, ${findings.known.length} known (open issues), ${seconds}s`);
  for (const r of findings.summary()) console.log(`  ${r.fail ? 'FAIL' : ' ok '} ${r.id}: ${r.pass} pass, ${r.fail} fail${r.known ? `, ${r.known} known` : ''}`);
  for (const r of findings.known) console.log(`  known #${r.known}: ${r.id} — ${r.detail.slice(0, 160)}`);
  console.log(`[walk] contact sheet: ${path.join(outDir, 'index.html')}`);
  if (findings.failures.length) exitCode = 1;
  process.exit(exitCode);
}
