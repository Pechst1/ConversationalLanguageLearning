#!/usr/bin/env node
// The sample of the themes, played through: every level from the cover to the last page, as a learner who gets some of it wrong.
// Fails when a chapter cannot be finished, something is wider than the screen, or what was found is not kept.
//
//   npm run walk:cabinet                    (from web-frontend/; needs no server of the app)
//     --chapitre clous,rien   which chapters, one after the other (default: all)
//     --niveau A2,B1,B2   which levels, one after the other on the same phone
//     --lang de           de or en
//     --size 390x844
//     --miss 5            every fifth question is answered wrong; 0 = none
//     --pas 0             from this step on (one level at a time)
//     --film              a picture of every moment
//     --out DIR           default e2e/out/cabinet
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { playDay } from './lib/jour-player.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const opt = (name, dflt) => { const i = argv.lastIndexOf(`--${name}`); return i >= 0 ? argv[i + 1] : dflt; };
const NIVEAUX = opt('niveau', 'A2,B1,B2').split(',');
const LANG = opt('lang', 'de');
const MISS = Number(opt('miss', 5));
const [width, height] = opt('size', '390x844').split('x').map(Number);
const OUT = path.resolve(opt('out', 'e2e/out/cabinet'));
const PAS = Number(opt('pas', 0));
const CHAPITRES = opt('chapitre', null)?.split(',');
const FILM = argv.includes('--film');
mkdirSync(OUT, { recursive: true });

const site = opt('site', null) ?? path.join(OUT, 'site');
if (!opt('site', null)) execFileSync('node', [path.join(ROOT, 'scripts/cabinet-page.mjs'), site], { stdio: 'inherit' });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = createServer((req, res) => {
  const file = path.join(site, path.normalize(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(site) || !existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
});
await new Promise((ok) => { server.listen(0, '127.0.0.1', ok); });
const url = `http://127.0.0.1:${server.address().port}/index.html`;

const built = await createRequire(import.meta.url)('esbuild').build({
  stdin: { contents: "export { poudre } from './components/jour/cabinet/poudre'; export { words } from './components/jour/engine'; import { nameOf } from './components/jour/mots'; export const REGLES = { nameOf };", resolveDir: ROOT, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', alias: { '@': ROOT }, external: ['@capacitor/*'], logLevel: 'error',
});
const { poudre, words, REGLES } = await import(`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`);

const failures = [];
const check = (ok, text) => { if (!ok) { failures.push(text); console.log(`  ✖ ${text}`); } };
const browser = await chromium.launch(process.env.WALK_CHROMIUM ? { executablePath: process.env.WALK_CHROMIUM } : {});
try {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: FILM ? 'no-preference' : 'reduce' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => check(false, `page error: ${e.message}`));
  let vus = 0;
  const kapitel = poudre.chapitres.filter((c) => !CHAPITRES || CHAPITRES.includes(c.id));
  check(kapitel.length === (CHAPITRES ?? kapitel).length, 'a chapter nobody knows');
  for (const chapitre of kapitel) for (const niveau of NIVEAUX) {
    const nom = `${chapitre.id}-${niveau}`;
    await page.goto(`${url}?muet&essai&chapitre=${chapitre.id}&lang=${LANG}${PAS ? `&niveau=${niveau}&pas=${PAS}` : ''}`);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${OUT}/${nom}-000-couverture.png` });
    const fassung = chapitre.niveaux[niveau];
    if (!PAS) await page.locator('.cb-niveau').filter({ hasText: fassung.day.title.fr }).first().click();
    const start = Date.now();
    const seen = new Set();
    let pic = 0;
    const log = await playDay(page, {
      day: { ...fassung.day, steps: fassung.day.steps.slice(PAS) }, lang: LANG, words, regles: REGLES, ronde: () => page.ronde, budgetMs: 480000,
      miss: (_kind, i) => MISS > 0 && i % MISS === MISS - 1,
      prepare: async () => { page.ronde = await page.evaluate(() => window.atelierRonde); },
      onScreen: async (kind, i) => {
        const key = `${i}-${kind}`;
        const text = FILM ? (await page.locator('.mv-panneau, .jr-tache').first().innerText({ timeout: 200 }).catch(() => '')) : '';
        if (seen.has(key + text)) return;
        seen.add(key + text);
        const wide = await page.evaluate(() => [...document.querySelectorAll('.jr-opt, .jr-mot, .jr-go, .jr-consigne h2, .mv-phrase, .jr-champ, .jr-blanc, .cb-cartel, .cb-tampons button')]
          .filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > window.innerWidth + 1); }).map((e) => `${e.className}: ${e.textContent.slice(0, 40)}`));
        check(!wide.length, `${nom}: wider than the screen: ${wide[0]}`);
        // what somebody says in a scene can be read
        const cache = await page.evaluate(() => [...document.querySelectorAll('.cb-dit')].filter((e) => e.textContent.trim() && (e.offsetHeight < 20 || e.offsetWidth < 60)).map((e) => e.textContent.slice(0, 40)));
        check(!cache.length, `${nom}: said, but not to be seen: ${cache[0]}`);
        if (FILM) { await page.waitForTimeout(/theme-line/.test(kind) ? 350 : 120); pic += 1; await page.screenshot({ path: `${OUT}/${nom}-${String(pic).padStart(3, '0')}-${kind}.png` }); }
      },
    });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/${nom}-999-fin.png` });
    const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('atelier.jour.cabinet.v1') ?? '{}'));
    vus += 1;
    check(JSON.stringify(kept).includes(`${chapitre.id}.${niveau}`), `${nom}: the sentence for the label is not kept`);
    console.log(`${nom}: ${log.length} questions, ${log.filter((l) => l.wrong).length} wrong, played in ${Math.round((Date.now() - start) / 1000)} s; ${JSON.stringify(kept).length} signs kept`);
  }
  check(vus === NIVEAUX.length * kapitel.length, 'not every level was played');
} catch (e) { check(false, process.env.WALK_STACK ? e.stack : e.message); } finally { await browser.close(); server.close(); }
if (failures.length) { console.log(`\n${failures.length} failed`); process.exit(1); }
console.log('all levels played to the end');
