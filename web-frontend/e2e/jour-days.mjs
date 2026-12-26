#!/usr/bin/env node
// «Le jour» against a real API: a new learner plays the season in a row, a day apart, with
// the exercises the server chose, and gets some of them wrong; Romy's story on its own after the
// second day, from her compartment in the themes, and inside the day that comes after the story. Fails when a day cannot be finished,
// an answer is refused, a learned word never comes back, the news is not played to its page or
// the streak does not count.
//
//   npm run walk:jour                      (from web-frontend/)
//     --days 6       how many days (on the sixth and seventh the story rests: nothing starts by itself)
//     --lang de      de or en
//     --level A2     or B1: the story is told the other way
//     --miss 5       every fifth question is answered wrong; 0 = none
//     --size 390x844
//     --clavier on   write with the keyboard of the house, chosen in the settings; the last day is back on the phone's
//     --end bus      which ending: bus, lettre or cafes
//     --out DIR      pictures and server logs (default e2e/out/jour)
//     --stack FILE   a running stack ({web, api, secret}) instead of a new one
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { EARS, mouth, playDay, readScript } from './lib/jour-player.mjs';
import { registerLearner } from './lib/session.mjs';
import { startStack } from './lib/stack.mjs';

const { encode } = createRequire(import.meta.url)('next-auth/jwt');
const argv = process.argv.slice(2);
const opt = (name, dflt) => { const i = argv.lastIndexOf(`--${name}`); return i >= 0 ? argv[i + 1] : dflt; };
const DAYS = Number(opt('days', 6));
const LANG = opt('lang', 'de');
const LEVEL = opt('level', 'A2');
const VERSION = LEVEL.startsWith('B') ? 'B1' : 'A2';
const MISS = Number(opt('miss', 5));
const [width, height] = opt('size', '390x844').split('x').map(Number);
const OUT = opt('out', 'e2e/out/jour');
const END = opt('end', 'bus');
const CLAVIER = opt('clavier', 'off') === 'on';
const PICK = { bus: { secret: 'dire', promesse: 'oui', page: 'rendre', verite: 'tout', fin: 'chercher' }, lettre: { secret: 'garder', promesse: 'non', page: 'lire', verite: 'tout', fin: 'ecrire' }, cafes: { secret: 'garder', promesse: 'oui', page: 'lire', verite: 'oui', fin: 'attendre' } }[END];
// sentences nobody has written an answer for; a walk reaches no model, so the written answer is played
const OWN = { 'margaux-1:1': 'J’ai entendu Odile chanter une fois.', 'marchand-2:1': 'Mon chat aime votre escalier.', 'marchand-2:2': 'Je manque mon frère.', 'margaux-3:0': 'J’ai cherché mon chat dans l’escalier.', 'margaux-3:1': 'Il était chez Marin, avec un poisson.', 'margaux-3:2': 'Oui, il dort dans mon lit maintenant.', 'camille-4:1': 'Il met deux tasses sur la table chaque jour.', 'marchand-5:1': 'Un croissant chaud, c’est un bon début.' };
// the same scenes at B1 have names of their own
for (const [k, said] of Object.entries(OWN)) OWN[k.replace(':', 'b:')] = said;
const SECRET = 'jour-walk-secret-not-for-production';
mkdirSync(OUT, { recursive: true });

const given = opt('stack', null);
const stack = given ? JSON.parse(readFileSync(given, 'utf8')) : await startStack({ logDir: OUT, secret: SECRET, tokenMinutes: 240, grammar: true, revue: true, comptoir: true, aloud: true });
const secret = stack.secret ?? SECRET;
const failures = [];
const check = (ok, text) => { if (!ok) { failures.push(text); console.log(`  ✖ ${text}`); } };
const post = async (path, body) => {
  const r = await fetch(`${stack.api}${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path} ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.json();
};

let browser;
try {
  const { jourDe, words, EPISODES, ENTRE, LIBRES, SEMAINE } = await readScript();
  // five episodes, two days on which the story rests (null), five episodes …; after the last one days of practice
  const plan = [];
  for (let e = 1, free = 1; plan.length < DAYS;) {
    if (e <= EPISODES) plan.push(e);
    if (e > EPISODES) plan.push(ENTRE + free++);
    else if (e % SEMAINE === 0 && e < EPISODES) for (let i = 0; i < LIBRES; i += 1) plan.push(null);
    e += 1;
  }
  browser = await chromium.launch({ args: EARS, ...(process.env.WALK_CHROMIUM ? { executablePath: process.env.WALK_CHROMIUM } : {}) });
  const learner = await registerLearner({ api: stack.api, secret, native: LANG, level: LEVEL, tag: 'jour' });
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: 'reduce', timezoneId: 'Europe/Berlin', permissions: ['microphone'] });
  const page = await ctx.newPage();
  const dire = await mouth(page);
  let round = null;
  let standing = null;
  page.on('pageerror', (e) => check(false, `page error: ${e.message}`));
  page.on('response', async (r) => {
    if (!/\/api\/v1\/(jour|revue\/(week|sessions))\b/.test(r.url()) || r.request().method() === 'OPTIONS') return;
    // the desk's own «not enough yet» is a 200; everything else has to work
    check(r.status() < 400, `${r.request().method()} ${r.url().split('/api/v1')[1]} → ${r.status()}`);
    const body = await r.json().catch(() => null);
    if (r.url().endsWith('/practice')) round = body;
    if (/\/(finish|standing)$/.test(r.url()) && body) standing = body;
  });

  // the switch is where a learner finds it, and it holds from the next question on
  const clavier = async (on) => {
    await page.goto(`${stack.web}/settings`, { waitUntil: 'domcontentloaded' });
    const choice = page.getByRole('radiogroup', { name: LANG === 'de' ? 'Tastatur' : 'Keyboard' }).getByRole('radio').nth(on ? 1 : 0);
    await choice.click({ timeout: 40000 });
    check(await choice.getAttribute('aria-checked') === 'true', 'the keyboard cannot be chosen');
    await choice.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${OUT}/${LANG}-clavier-${on ? 'on' : 'off'}.png` });
  };
  const learned = new Set();
  let back = 0;
  let run = 0;
  let asked = 0;
  let fields = 0;
  for (let n = 1; n <= DAYS; n += 1) {
    const no = plan[n - 1];
    const day = no ? jourDe(no, VERSION) : null;
    // a day of rest ends the row of days
    run = no ? run + 1 : 0;
    await post('/dev/test-clock', { offset_days: n - 1 });
    const now = new Date(Date.now() + (n - 1) * 864e5);
    await page.clock.setSystemTime(now);
    // the token of yesterday is over; a new one, the way the app would fetch it
    const tokens = await post('/auth/login', { email: learner.email, password: learner.password });
    await ctx.addCookies([{
      name: 'next-auth.session-token', url: stack.web, expires: Math.round(now.getTime() / 1000) + 30 * 86400,
      value: await encode({ secret, maxAge: 60 * 86400, token: { accessToken: tokens.access_token, refreshToken: tokens.refresh_token, accessTokenExpires: now.getTime() + 36e5, id: learner.id, sub: learner.id, email: learner.email, name: 'Walk' } }),
    }]);
    round = null;
    if (n === 1) {
      // the app opens in Le jour; from there one way leads to the settings and back, and the older pages are behind them
      await page.goto(stack.web, { waitUntil: 'domcontentloaded' });
      await page.waitForURL(/\/jour\/?$/, { timeout: 40000 });
      await page.locator('.jr-accueil[data-lieu]').waitFor({ timeout: 40000 });
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${OUT}/${LANG}-opens.png` });
      check(await page.locator('.av2-tabbar').count() === 0, 'Le jour shows the old tabs');
      await page.locator('.jr-accueil__x').click();
      await page.waitForURL(/\/settings/, { timeout: 40000 });
      const old = page.locator('.st-row, .st-card').filter({ hasText: 'Feuilleton, Courrier' }).getByRole('button').first();
      await old.waitFor({ timeout: 40000 });
      await page.screenshot({ path: `${OUT}/${LANG}-settings.png` });
      check(await page.locator('.av2-tabbar').count() === 0, 'the settings show the old tabs');
      await old.scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${OUT}/${LANG}-older.png` });
      await page.locator('.app-brand--back').click();
      await page.waitForURL(/\/jour\/?$/, { timeout: 40000 });
      await page.locator('.jr-accueil__x').click();
      await old.click();
      await page.waitForURL(/\/atelier\/?$/, { timeout: 40000 });
      // a reminder is «today», and that is Le jour
      await page.goto(`${stack.web}/atelier?start=today`, { waitUntil: 'domcontentloaded' });
      await page.waitForURL(/\/jour\/?$/, { timeout: 40000 });
    }
    if (CLAVIER && (n === 1 || n === DAYS)) await clavier(n < DAYS || DAYS === 1);
    // the older front page still leads into the day by its one red button
    await page.goto(`${stack.web}/atelier`, { waitUntil: 'domcontentloaded' });
    await page.locator('a.jr-porte').waitFor({ timeout: 40000 });
    if (n > 1) await page.locator('.jr-porte__ou').waitFor({ timeout: 15000 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/${LANG}-${n}-home.png` });
    check(await page.locator('.av2-btn--primary').count() === 0, `day ${n}: Home has a second red button`);
    if (!no) {
      await page.goto(`${stack.web}/jour`, { waitUntil: 'domcontentloaded' });
      await page.locator('.jr-accueil[data-lieu]').waitFor({ timeout: 40000 });
      const story = page.locator('.jr-lieux button').first();
      await story.click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/${LANG}-${n}-start.png` });
      check(await page.locator('.jr-accueil[data-lieu=histoire]').count() === 1 && await page.locator('.jr-app .jr-go').count() === 0, `day ${n}: the story does not rest`);
      check(await page.locator('.jr-accueil__pied .jr-link').count() === 2, `day ${n}: nobody can go on anyway`);
      console.log(`day ${n}: the story rests`);
      continue;
    }
    await page.locator('a.jr-porte').click();
    await page.locator('.jr-app .jr-go').first().waitFor({ timeout: 40000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${LANG}-${n}-start.png` });
    await page.locator('.jr-app .jr-go').first().click();
    for (let i = 0; i < 100 && !round; i += 1) await page.waitForTimeout(100);
    if (!round) throw new Error(`day ${n}: the server opened no round`);
    check(round.words.length > 0 && round.rules.length > 0, `day ${n}: the round has ${round.words.length} words and ${round.rules.length} rules`);
    for (const c of [...round.words, ...round.check]) check(c.tr && !/[~]/.test(c.tr) && c.tr.length <= 48, `day ${n}: «${c.fr}» is asked as «${c.tr}»`);
    const returning = round.words.filter((c) => c.kind !== 'new' && learned.has(c.id));
    back += returning.length;
    round.words.forEach((c) => learned.add(c.id));

    const from = Date.now();
    const shot = new Set();
    const log = await playDay(page, {
      day, lang: LANG, words, ronde: () => round, miss: (_kind, i) => MISS > 0 && i % MISS === MISS - 1, pick: PICK, own: OWN,
      // aloud on every other day; on the others the learner is somewhere they cannot speak
      dire: n % 2 ? dire : null,
      onScreen: async (kind) => {
        const field = page.locator('.jr-tache .jr-blanc, .jr-tache .jr-champ').first();
        if (await field.count()) {
          const ours = await page.locator('.jr-tache .jr-cl').count() === 1;
          check(ours === (await field.getAttribute('inputmode') === 'none') && ours === (CLAVIER && (n < DAYS || DAYS === 1)), `day ${n}: the wrong keyboard at a «${kind}»`);
          fields += 1;
          if (CLAVIER) await page.screenshot({ path: `${OUT}/${LANG}-${n}-champ-${fields}-${kind}.png` });
        }
        if (/^word/.test(kind) && !shot.has(kind)) { shot.add(kind); await page.waitForTimeout(350); await page.screenshot({ path: `${OUT}/${LANG}-${n}-${kind}.png` }); }
        const wide = await page.evaluate(() => [...document.querySelectorAll('.jr-opt, .jr-mot, .jr-go, .jr-consigne h2, .jr-phrase, .jr-champ, .jr-blanc, .jr-cl button')]
          .filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > window.innerWidth + 1); }).map((e) => `${e.className}: ${e.textContent.slice(0, 40)}`));
        if (wide.length) {
          // a panel still sliding in is not one that does not fit
          await page.waitForTimeout(350);
          const still = await page.evaluate(() => document.querySelector('.jr-defile')?.scrollWidth > window.innerWidth + 1);
          check(!still, `day ${n}: wider than the screen: ${wide[0]}`);
        }
      },
    });
    for (let i = 0; i < 60 && standing?.streak?.days !== run; i += 1) await page.waitForTimeout(100);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/${LANG}-${n}-end.png` });
    const told = await page.evaluate(() => JSON.parse(localStorage.getItem('atelier.jour.v1')).version);
    check(told === VERSION, `day ${n}: a learner at ${LEVEL} is told the story at ${told}`);
    const wrong = log.filter((x) => x.wrong).length;
    const aloud = log.filter((x) => x.kind === 'dis' || x.kind === 'free-aloud').length;
    check(n % 2 ? aloud >= 3 : aloud === 0 && log.filter((x) => x.kind === 'dis-no').length === 1, `day ${n}: ${aloud} sentences said aloud, asked and declined ${log.filter((x) => x.kind === 'dis-no').length} times`);
    console.log(`day ${n}: ${log.length} questions, ${wrong} wrong, ${aloud} aloud, ${round.words.length} words (${returning.length} back), rules ${round.rules.map((r) => r.role).join('+')}, ${Math.round((Date.now() - from) / 1000)} s · asked in French ${log.filter((x) => x.kind === 'word').length}, nailed ${standing?.words.nailed}, understood ${standing?.words.understood}, shaky ${standing?.words.shaky}, tomorrow ${standing?.words.due_tomorrow}, streak ${standing?.streak.days}`);
    check(standing?.streak?.days === run, `day ${n}: the streak says ${standing?.streak?.days}`);
    asked += log.filter((x) => x.kind === 'word').length;
    check(standing?.words.nailed + standing?.words.understood + standing?.words.shaky >= 5, `day ${n}: nothing learned is counted`);
    const printed = (l) => l.filter((x) => x.kind === 'papier').length === 2 && l.some((x) => x.kind === 'news-write');
    // the paper offers one story a week inside a free day; the next free day goes without when it has been read
    const offered = log.some((x) => x.kind === 'papier') || (no > ENTRE && !(plan[n - 2] > ENTRE));
    if (no > ENTRE && offered) check(printed(log), `day ${n}: the news was not played to its page: ${log.map((x) => x.kind).slice(-14).join(' ')}`);
    if (n === 2) {
      // it goes on tomorrow; until then the door on Home offers Romy's story, and that is not a day
      await page.goto(`${stack.web}/atelier`, { waitUntil: 'domcontentloaded' });
      await page.locator('a.jr-porte .jr-porte__go:not([data-tone])').waitFor({ timeout: 20000 });
      const cups = await page.locator('.av2-home__streak-n').innerText({ timeout: 5000 }).catch(() => 'none');
      check(cups === '2', `Home counts ${cups} days after two`);
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/${LANG}-news-home.png` });
      await page.locator('a.jr-porte').click();
      // it leads to her compartment in the themes
      await page.locator('.jr-seuil .jr-go').first().click({ timeout: 40000 });
      const story = await playDay(page, { day: jourDe(0), lang: LANG, words, ronde: () => round, miss: (kind) => MISS > 0 && kind === 'news' });
      check(printed(story), `the news was not played to its page: ${story.map((x) => x.kind).join(' ')}`);
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${OUT}/${LANG}-news-end.png` });
      console.log(`Romy's story: ${story.map((x) => x.kind).join(' ')} · streak ${standing?.streak.days}`);
      const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('atelier.jour.v1')));
      check(Object.keys(kept.done).length === 2, 'her story counted as a day');
    }
  }
  if (DAYS >= 5) {
    const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('atelier.jour.v1')));
    check(kept.fins?.join() === END, `the ending is ${kept.fins}, not ${END}`);
  }
  if (DAYS >= 3) check(back > 0, 'no word of an earlier day ever came back');
  if (CLAVIER) check(fields > 0, 'nothing was ever written');
  if (DAYS >= 5) check(asked > 0, 'no word was ever asked for in French');
} catch (error) {
  failures.push(String(error?.stack || error));
  await browser?.contexts()[0]?.pages()[0]?.screenshot({ path: `${OUT}/${LANG}-stuck.png` }).catch(() => {});
} finally {
  await browser?.close();
  await stack.stop?.();
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('jour-days: ok');
