#!/usr/bin/env node
// #1205 · the story reader's vertical page at phone size, measured in a real browser.   (from web-frontend/)
//
//   node e2e/reader-clip.mjs [--out DIR]
//   CHROMIUM_PATH=/path/to/chrome node e2e/reader-clip.mjs      (when Playwright's own build is absent)
//   READER_CLIP_URL=http://localhost:3000 node e2e/reader-clip.mjs   (a dev server already up)
//
// Starts only the Next dev server (no database, no API: pages/dev/reader-clip.tsx holds
// «Huit heures», panel 4, Margaux's two lines, the second «Marchand part, Solvel achète…
// Propre.»), opens it at 375x812 in the journey's shell and under the phone's tab bar (the
// archive's replay), and asserts that
//   * the panel ends where the pinned nav begins: no balloon and no docked sheet under it;
//   * every line on the panel and in its docked sheet is whole on screen, or the sheet
//     carries a visible «more» cue (scrollHeight ≤ clientHeight, or [data-sheet-more]);
//   * the cue scrolls the sheet on, and is gone once the line's end is on screen.
// The same predicates run in the 7-day walk (e2e/lib/reader-clip.mjs). Exit 1 on a failure.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SNAPSHOT_ARGS, SNAPSHOT_FN } from './lib/driver.mjs';
import { readerClipChecks } from './lib/reader-clip.mjs';
import { freePort, sleep, WEB_ROOT } from './lib/stack.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const outIndex = argv.indexOf('--out');
const outDir = path.resolve(outIndex >= 0 ? argv[outIndex + 1] : path.join(here, 'out', 'reader-clip'));
mkdirSync(outDir, { recursive: true });

async function waitFor(url, timeoutMs) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch { /* not up yet */ }
    await sleep(1000);
  }
  throw new Error(`${url} did not answer in ${timeoutMs / 1000}s`);
}

let base = process.env.READER_CLIP_URL || '';
let stop = () => {};
if (!base) {
  const port = await freePort();
  base = `http://localhost:${port}`;
  const distDir = `.next-walk-reader-${port}`;
  const next = spawn('npx', ['next', 'dev', '-p', String(port)], {
    cwd: WEB_ROOT,
    env: { ...process.env, NEXT_DIST_DIR: distDir, NEXT_TELEMETRY_DISABLED: '1', NEXTAUTH_URL: base, NEXTAUTH_SECRET: 'reader-clip-not-for-production' },
    detached: true,
    stdio: 'ignore',
  });
  stop = () => {
    try { process.kill(-next.pid, 'SIGKILL'); } catch { /* already gone */ }
    rmSync(path.join(WEB_ROOT, distDir), { recursive: true, force: true });
  };
  process.on('exit', stop);
}

let failed = 0;
const check = (name, ok, detail) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : `: ${detail}`}`);
  if (!ok) failed += 1;
};

/** Every line of panel 4 out, the layout settled; the clip checks on what is on screen. */
async function measure(page, label) {
  await page.waitForSelector('.vp-panel[data-laid-out="true"]', { timeout: 120000 });
  // A tap on the panel shows every line at once (the learner's «all at once»).
  await page.locator('.vp-panel').click({ position: { x: 20, y: 20 } });
  await sleep(1200);
  await page.screenshot({ path: path.join(outDir, `reader-${label}.png`) });
  const snap = await page.evaluate(SNAPSHOT_FN, SNAPSHOT_ARGS);
  const clip = snap.readerClip;
  console.log(`[${label}] ${JSON.stringify(clip)}`);
  check(`${label} panel 4 is on screen`, Boolean(clip) && /Propre/.test(snap.text), 'no laid-out panel with «… Propre.»');
  const checks = readerClipChecks(clip);
  for (const name of ['reader-panel-clear-of-the-nav']) {
    const found = checks.find((entry) => entry.name === name);
    check(`${label} ${name}`, Boolean(found) && found.ok, found ? found.detail : 'the screen did not offer the parts to check');
  }
  const cued = checks.find((entry) => entry.name === 'reader-sheet-cues-hidden-text');
  check(`${label} reader-sheet-cues-hidden-text`, !cued || cued.ok, cued && cued.detail);
  // Every balloon on the picture is whole and above the nav.
  const cut = await page.evaluate(() => {
    const nav = document.querySelector('.fr-reader[data-story] .fr-nav');
    const navTop = nav ? nav.getBoundingClientRect().top : window.innerHeight;
    return [...document.querySelectorAll('.vp-panel > .vp-balloon[data-shown="true"]')]
      .filter((el) => el.getBoundingClientRect().bottom > navTop + 1)
      .map((el) => (el.innerText || '').replace(/\s+/g, ' ').slice(0, 80));
  });
  check(`${label} every balloon stands above the nav`, cut.length === 0, `under the nav: ${cut.join(' | ')}`);
  return clip;
}

/** The cue scrolls the sheet until its last line is whole, then goes. */
async function readOn(page, label) {
  const cue = page.locator('[data-sheet-more] button');
  if (!(await cue.count())) return;
  for (let tap = 0; tap < 6 && (await cue.count()); tap += 1) {
    await cue.click();
    await sleep(600);
  }
  await page.screenshot({ path: path.join(outDir, `reader-${label}-read-on.png`) });
  const snap = await page.evaluate(SNAPSHOT_FN, SNAPSHOT_ARGS);
  const dock = snap.readerClip && snap.readerClip.dock;
  check(`${label} «more» scrolls the sheet to its line's end`, Boolean(dock) && dock.shownBottom <= dock.scrollTop + dock.clientHeight + 1, JSON.stringify(dock));
  check(`${label} the cue is gone at the sheet's end`, (await cue.count()) === 0, 'the cue still stands');
}

let browser;
try {
  await waitFor(`${base}/api/auth/csrf`, 120000);
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, locale: 'en-GB' });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log(`[page error] ${error.message}`));
  for (const [label, query] of [['journey', ''], ['tab-bar', '?shell=tabs']]) {
    await page.goto(`${base}/dev/reader-clip${query}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    const clip = await measure(page, label);
    if (clip && clip.dock) await readOn(page, label);
  }
  // The tab bar's case must have exercised the cue: its sheet is shorter than its line.
  await page.goto(`${base}/dev/reader-clip?shell=tabs`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForSelector('.vp-panel[data-laid-out="true"]', { timeout: 120000 });
  await page.locator('.vp-panel').click({ position: { x: 20, y: 20 } });
  await sleep(1200);
  check('tab-bar a short sheet shows its «more» cue', (await page.locator('[data-sheet-more] button').count()) === 1, 'no cue on the short sheet');
} catch (error) {
  console.log(`FAIL the page did not come up: ${error.message}`);
  failed += 1;
} finally {
  if (browser) await browser.close().catch(() => {});
  stop();
}
process.exit(failed ? 1 : 0);
