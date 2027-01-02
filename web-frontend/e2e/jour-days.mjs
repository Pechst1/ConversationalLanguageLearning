#!/usr/bin/env node
// «Le jour» against a real API: a new learner plays the season in a row, a day apart, with
// the exercises the server chose, and gets some of them wrong; Romy's story on its own after the
// second day, from her compartment in the themes, and inside the day that comes after the story. Fails when a day cannot be finished,
// an answer is refused, a learned word never comes back, the news is not played to its page,
// the streak does not count, or what was decided brings nothing to wear.
//
//   npm run walk:jour                      (from web-frontend/)
//     --days 6       how many days (on the sixth and seventh the story rests: the sixth is a review, on the seventh nothing is played)
//     --lang de      de or en
//     --level A2     or A1, B1, B2: the story is told another way, B2 as B1 with harder scenes that move
//     --miss 5       every fifth question is answered wrong; 0 = none
//     --size 390x844
//     --clavier off  write with the phone's keyboard, chosen in the settings; without it the house's, as in a new install, and the last day is on the phone's
//     --end bus      which ending: bus, lettre or cafes
//     --out DIR      pictures and server logs (default e2e/out/jour)
//     --film         a picture of every question
//     --stack FILE   a running stack ({web, api, secret}) instead of a new one
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { EARS, arriver, mouth, playDay, readScript, silence } from './lib/jour-player.mjs';
import { registerLearner } from './lib/session.mjs';
import { startStack } from './lib/stack.mjs';

const { encode } = createRequire(import.meta.url)('next-auth/jwt');
const argv = process.argv.slice(2);
const opt = (name, dflt) => { const i = argv.lastIndexOf(`--${name}`); return i >= 0 ? argv[i + 1] : dflt; };
const DAYS = Number(opt('days', 6));
const LANG = opt('lang', 'de');
const LEVEL = opt('level', 'A2');
const VERSION = LEVEL.startsWith('B') ? 'B1' : LEVEL.startsWith('A1') ? 'A1' : 'A2';
const MISS = Number(opt('miss', 5));
const [width, height] = opt('size', '390x844').split('x').map(Number);
const OUT = opt('out', 'e2e/out/jour');
// the learner's own sentence in the news: put together from its words at A1, written from A2 on
const MINE = VERSION === 'A1' ? 'news-build' : 'news-write';
const MINE_BACK = { id: 's:2026-12-25:gus-901:1', who: 'Gus', on: '2026-12-25', was: 'Les enfants vont demander des questions à leur grand-mère.', fr: 'Les enfants vont poser des questions à leur grand-mère.', ...(LANG === 'de' ? { hint: 'Welches Verb gehört zu «questions»?', why: 'Man sagt «poser une question», nicht «demander».' } : { hint: 'Which verb goes with «questions»?', why: 'You say «poser une question», not «demander».' }) };
const FILM = argv.includes('--film');
const END = opt('end', 'bus');
const CLAVIER = opt('clavier', 'on') === 'on';
const PICK = { bus: { secret: 'dire', promesse: 'oui', page: 'rendre', verite: 'tout', fin: 'chercher', attente: 'garder', croissant: 'couper', portrait: 'attendre' }, lettre: { secret: 'garder', promesse: 'non', page: 'lire', verite: 'tout', fin: 'ecrire', attente: 'dire', croissant: 'donner', portrait: 'lila' }, cafes: { secret: 'garder', promesse: 'oui', page: 'lire', verite: 'oui', fin: 'attendre', attente: 'garder', croissant: 'couper', portrait: 'attendre' } }[END];
// what the episodes of this walk bring to wear, the piece of its decision last (app/services/achievement.py)
const WEARS = { 1: ['pins_atelier', PICK.secret === 'dire' ? 'bulle' : 'cadenas'], 2: [PICK.promesse === 'oui' ? 'pochette' : 'cravate'], 3: ['montre', PICK.page === 'lire' ? 'demi_lune' : 'noeud'], 5: ['collier_cle', { bus: 'kepi_46', lettre: 'chapeau_papier', cafes: 'feutre' }[END]], 6: [PICK.attente === 'dire' ? 'enveloppe' : 'sablier'], 8: [PICK.croissant === 'donner' ? 'croissant' : 'croissants'], 10: [PICK.portrait === 'lila' ? 'pinceau' : 'cadre'] };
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
// the day it is, for what is lent to the round
let lent = 0;
try {
  const script = await readScript();
  const { jourDe, enHauteur, words, REGLES, EPISODES, ENTRE, LIBRES, SEMAINE, DEFAULT_AVATAR, AVATAR_NAMES } = script;
  // five episodes, two days on which the story rests (a review on the first, nothing on the second), five episodes …; after the last one days of practice
  const plan = [];
  const reviews = new Set();
  for (let e = 1, free = 1; plan.length < DAYS;) {
    if (e <= EPISODES) plan.push(e);
    if (e > EPISODES) plan.push(ENTRE + free++);
    else if (e % SEMAINE === 0 && e < EPISODES) for (let i = 0; i < LIBRES; i += 1) { if (!i) reviews.add(ENTRE + free); plan.push(i ? null : ENTRE + free++); }
    e += 1;
  }
  browser = await chromium.launch({ args: EARS, ...(process.env.WALK_CHROMIUM ? { executablePath: process.env.WALK_CHROMIUM } : {}) });
  const learner = await registerLearner({ api: stack.api, secret, native: LANG, level: LEVEL, tag: 'jour' });
  // a character of their own, to put things on
  const dressed = await fetch(`${stack.api}/avatar`, { method: 'PUT', headers: { 'content-type': 'application/json', authorization: `Bearer ${learner.accessToken}` }, body: JSON.stringify({ avatar: DEFAULT_AVATAR }) });
  check(dressed.ok, `the character is not kept: ${dressed.status}`);
  const ctx = await browser.newContext({ viewport: { width, height }, ...(FILM ? { deviceScaleFactor: 2 } : {}), hasTouch: true, reducedMotion: 'reduce', timezoneId: 'Europe/Berlin', permissions: ['microphone'] });
  await silence(ctx);
  // this walk plays the plain start page, which a phone without 3D still gets; what a day holds is the same behind the quarter
  await ctx.addInitScript(() => { try { localStorage.setItem('atelier.jourQuartier', 'off'); } catch { /* no storage on this page */ } });
  const page = await ctx.newPage();
  // a walk reaches no model, so nothing it says is kept: the pieces that remember a sentence are lent a long one
  await page.route('**/api/v1/avatar', async (route) => {
    if (route.request().method() !== 'GET') { await route.fallback(); return; }
    const response = await route.fetch();
    const body = await response.json();
    for (const piece of body.rewards ?? []) if (piece.unlocked && /^(promesse|attente)_/.test(piece.achievement_key)) piece.quote = { who: 'Monsieur Marchand', fr: 'Votre maison est pleine de souvenirs, et Odile connaît encore chaque marche de l’escalier.' };
    await route.fulfill({ response, json: body });
  });
  // … and from the third day on a sentence comes back that was said to Gus with a mistake in it
  await page.route('**/api/v1/jour/practice', async (route) => {
    if (route.request().method() !== 'POST' || lent < 3) { await route.fallback(); return; }
    const response = await route.fetch();
    await route.fulfill({ response, json: { ...await response.json(), retour: MINE_BACK } });
  });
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
  let reported = false;
  let run = 0;
  let asked = 0;
  let fields = 0;
  for (let n = 1; n <= DAYS; n += 1) {
    const no = plan[n - 1];
    const review = reviews.has(no);
    // above B1 the story is the one of B1, and what moves in it asks for more
    const day = no ? (/^(B2|C)/.test(LEVEL) ? enHauteur : (d) => d)(jourDe(no, VERSION, review)) : null;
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
    lent = n;
    if (n === 1) {
      // the app opens in Le jour; from there one way leads to the settings and back, and the older pages are behind them
      await page.goto(stack.web, { waitUntil: 'domcontentloaded' });
      await page.waitForURL(/\/jour\/?$/, { timeout: 40000 });
      // somebody new meets the house first, and is asked how much French they know
      let screens = 0;
      const { found, asked: questions } = await arriver(page, {
        level: LEVEL, lang: LANG, script,
        onScreen: async (name) => {
          screens += 1;
          await page.screenshot({ path: `${OUT}/${LANG}-0-${String(screens).padStart(2, '0')}-${name}.png` });
          const fits = await page.evaluate(() => { const el = document.querySelector('.jr-arrivee .jr-defile'); return el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1; });
          check(fits || height < 700, `the way in: «${name}» does not fit on the screen`);
        },
      });
      check(found === LEVEL, `the way in finds ${found} for a learner at ${LEVEL}`);
      for (let i = 0; i < 40 && !standing?.level; i += 1) await page.waitForTimeout(100);
      check(standing?.level?.band.startsWith(LEVEL), `the server has the learner at ${standing?.level?.band}, not ${LEVEL}`);
      console.log(`the way in: ${questions} questions, ${found}`);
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
    if (CLAVIER ? n === DAYS && DAYS > 1 : n === 1) await clavier(false);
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
      check(await page.locator('.jr-accueil[data-lieu=histoire]').count() === 1 && await page.locator('.jr-app .jr-go').count() === 1, `day ${n}: the story does not rest`);
      check(await page.locator('.jr-accueil__pied .jr-link').count() === 3, `day ${n}: nobody can go on anyway`);
      console.log(`day ${n}: the story rests`);
      continue;
    }
    if (review) {
      // on a free day the older front page leads to Romy; whoever opens the app is in the story, and finds the review there
      await page.goto(`${stack.web}/jour`, { waitUntil: 'domcontentloaded' });
      await page.locator('.jr-lieux button').first().click({ timeout: 40000 });
    } else await page.locator('a.jr-porte').click();
    await page.locator('.jr-app .jr-go').first().waitFor({ timeout: 40000 });
    await page.waitForTimeout(400);
    if (n === 2) {
      // back from the first episode: the page that explains the app is there by itself, once
      await page.locator('.jr-aide').waitFor({ timeout: 5000 });
      await page.screenshot({ path: `${OUT}/${LANG}-aide.png` });
      await page.locator('.jr-carnet__in .jr-rondel').click();
      check(await page.locator('.jr-avis button').count() === 3, 'nobody asks how the first episode was');
      await page.screenshot({ path: `${OUT}/${LANG}-avis.png` });
      await page.locator('.jr-avis button').nth(1).click();
      await page.locator('.jr-avis[role=status]').waitFor({ timeout: 3000 });
      // how fast one learns is chosen here too, and the server keeps it
      await page.locator('.jr-accueil__pied .jr-link').filter({ hasText: LANG === 'de' ? 'Tempo' : 'Speed' }).click({ timeout: 20000 });
      const speeds = page.locator('.jr-allures [role=radio]');
      check(await speeds.count() === 3, `day ${n}: ${await speeds.count()} speeds to choose from`);
      const kept = async (at) => {
        const [answer] = await Promise.all([page.waitForResponse((r) => r.url().endsWith('/jour/speed') && r.request().method() === 'POST', { timeout: 10000 }), speeds.nth(at).click()]);
        await page.locator('.jr-allures [role=radio]:nth-child(' + (at + 1) + ')[aria-checked=true]:not(:disabled)').waitFor({ timeout: 8000 }).catch(() => check(false, `day ${n}: speed ${at} is not kept`));
        return answer.json();
      };
      check((await kept(2)).speeds?.now === 'schnell', `day ${n}: «Fast» is not kept`);
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/${LANG}-speed.png` });
      // the walk goes on at the speed everybody starts with
      check((await kept(1)).speeds?.now === 'normal', `day ${n}: the speed cannot be changed back`);
      await page.locator('.jr-carnet__in .jr-rondel').click();
    }
    await page.screenshot({ path: `${OUT}/${LANG}-${n}-start.png` });
    if (review) check(await page.locator('.jr-accueil[data-lieu=histoire] .jr-demain').count() === 1, `day ${n}: the story does not rest`);
    await page.locator('.jr-app .jr-go').first().click();
    for (let i = 0; i < 100 && !round; i += 1) await page.waitForTimeout(100);
    if (!round) throw new Error(`day ${n}: the server opened no round`);
    check(round.words.length > 0 && round.rules.length > 0, `day ${n}: the round has ${round.words.length} words and ${round.rules.length} rules`);
    for (const c of [...round.words, ...round.check]) check(c.tr && !/[~]/.test(c.tr) && c.tr.length <= 48, `day ${n}: «${c.fr}» is asked as «${c.tr}»`);
    const returning = round.words.filter((c) => c.kind !== 'new' && learned.has(c.id));
    back += returning.length;
    round.words.forEach((c) => learned.add(c.id));
    if (review) {
      check(!round.words.some((c) => c.is_new) && !round.rules.some((r) => r.is_new || r.role === 'today'), `day ${n}: the review has something new in it`);
      check(round.rules.length >= 3, `day ${n}: only ${round.rules.length} rules come back`);
    }

    const from = Date.now();
    const shot = new Set();
    const log = await playDay(page, {
      day, lang: LANG, words, regles: REGLES, ronde: () => round, miss: (_kind, i) => MISS > 0 && i % MISS === MISS - 1, pick: PICK, own: OWN,
      // aloud on every other day; on the others the learner is somewhere they cannot speak
      dire: n % 2 ? dire : null,
      onScreen: async (kind, i) => {
        const field = page.locator('.jr-tache .jr-blanc, .jr-tache .jr-champ').first();
        if (await field.count()) {
          const ours = await page.locator('.jr-tache .jr-cl').count() === 1;
          check(ours === (await field.getAttribute('inputmode') === 'none') && ours === (CLAVIER && (n < DAYS || DAYS === 1)), `day ${n}: the wrong keyboard at a «${kind}»`);
          fields += 1;
          if (CLAVIER) await page.screenshot({ path: `${OUT}/${LANG}-${n}-champ-${fields}-${kind}.png` });
        }
        if (FILM) await page.evaluate(() => document.querySelector('nextjs-portal')?.remove());
        if (FILM) await page.waitForTimeout(500).then(() => page.screenshot({ path: `${OUT}/${LANG}-${n}-film-${String(i).padStart(2, '0')}-${kind}.png` }));
        if (/^(word|mine|scene)/.test(kind) && !shot.has(kind)) { shot.add(kind); await page.waitForTimeout(350); await page.screenshot({ path: `${OUT}/${LANG}-${n}-${kind}.png` }); }
        if (kind === 'verdict' && await page.locator('.jr-verdict__title').count()) {
          // however much there is to say, the first line of it is on the screen
          await page.waitForTimeout(280);
          const seen = await page.evaluate(() => {
            const title = document.querySelector('.jr-verdict__title');
            if (!title) return true;
            const { left, top, height } = title.getBoundingClientRect();
            return title.contains(document.elementFromPoint(left + 15, top + height / 2));
          });
          check(seen, `day ${n}: the top of what is said to an answer is cut off (question ${i})`);
        }
        if (kind === 'verdict' && !reported) {
          // one correction is reported, the way a learner would who does not believe it
          await page.screenshot({ path: `${OUT}/${LANG}-verdict.png` });
          await page.locator('.jr-verdict .jr-signal button').click({ timeout: 3000 });
          await page.locator('.jr-verdict p.jr-signal').waitFor({ timeout: 8000 });
          await page.screenshot({ path: `${OUT}/${LANG}-reported.png` });
          reported = true;
        }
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
    if (WEARS[no]) {
      await page.locator('.jr-cadeaux').waitFor({ timeout: 8000 }).catch(() => {});
      const held = await page.evaluate(() => JSON.parse(localStorage.getItem('pilot:avatar:v1')));
      for (const item of WEARS[no]) check(held.unlocked.includes(item), `day ${n}: no ${item} in the wardrobe: ${held.unlocked}`);
      // the piece of the story is the one shown, unless luck has brought a rarer one
      const luck = ['bouton', 'ticket', 'plume', 'monocle', 'couronne'].map((item) => AVATAR_NAMES[item]);
      const named = (await page.locator('.jr-cadeaux strong').innerText({ timeout: 2000 }).catch(() => 'nothing')).trim();
      check(named === AVATAR_NAMES[WEARS[no].at(-1)] || luck.includes(named), `day ${n}: the last card shows ${named}, not ${AVATAR_NAMES[WEARS[no].at(-1)]}`);
      const fits = await page.evaluate(() => { const go = document.querySelector('.jr-fin > .jr-go').getBoundingClientRect(); const last = document.querySelector('.jr-cadeaux')?.getBoundingClientRect(); return go.bottom <= window.innerHeight - 10 && (!last || last.bottom <= go.top); });
      check(fits, `day ${n}: the last card does not fit`);
      if (no === 2 && !luck.includes(named)) check((await page.locator('.jr-cadeaux__dit q').innerText({ timeout: 2000 }).catch(() => '')).includes('Votre maison'), `day ${n}: the piece does not say what it remembers`);
      if (held.avatar) {
        const wear = page.locator('.jr-cadeaux button');
        await wear.click();
        await page.locator('.jr-cadeaux button[aria-pressed=true]').waitFor({ timeout: 8000 }).catch(() => check(false, `day ${n}: the new piece cannot be put on`));
        await page.waitForTimeout(300);
        await page.screenshot({ path: `${OUT}/${LANG}-${n}-worn.png` });
      }
    }
    // the second page: where today has brought one. One thing to do on it, and all of it on one screen
    await page.locator('.jr-fin > .jr-go').click();
    await page.locator('.jr-avance .jr-trajet').waitFor({ timeout: 8000 }).catch(() => check(false, `day ${n}: the end of the day shows no way`));
    await page.waitForTimeout(2600);
    await page.screenshot({ path: `${OUT}/${LANG}-${n}-way.png` });
    const way = await page.evaluate(() => {
      const page_ = document.querySelector('.jr-avance .jr-stand__in');
      const me = document.querySelector('.jr-trajet__moi')?.getBoundingClientRect();
      return { red: document.querySelectorAll('.jr-avance .jr-go').length, rows: document.querySelectorAll('.jr-avance li').length, fits: page_ && page_.scrollHeight <= page_.clientHeight + 1, inside: me && me.left >= 0 && me.right <= window.innerWidth, text: document.querySelector('.jr-avance')?.innerText.replace(/\s+/g, ' ') };
    });
    check(way.red === 1 && way.fits && way.inside && way.rows > 0 && way.rows <= 3, `day ${n}: the page about the way is not right: ${JSON.stringify(way)}`);
    console.log(`  way: ${way.text}`);
    if (n === 1) {
      await page.locator('.jr-avance .jr-link').click();
      await page.locator('.jr-stand:not(.jr-avance)').waitFor({ timeout: 5000 });
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/${LANG}-stand.png` });
      await page.locator('.jr-stand:not(.jr-avance) .jr-rondel').click();
      check(await page.locator('.jr-avance').count() === 1, 'from everything there is no way back to the end of the day');
    }
    const told = await page.evaluate(() => JSON.parse(localStorage.getItem('atelier.jour.v1')).version);
    const lasted = await page.evaluate((d) => JSON.parse(localStorage.getItem('atelier.jour.v1')).duree?.[d], no);
    const real = Math.round((Date.now() - from) / 1000);
    check(lasted > 0 && lasted <= real + 60, `day ${n}: it took ${real} s and is kept as ${lasted}`);
    check(told === VERSION, `day ${n}: a learner at ${LEVEL} is told the story at ${told}`);
    const wrong = log.filter((x) => x.wrong).length;
    const aloud = log.filter((x) => x.kind === 'dis' || x.kind === 'free-aloud').length;
    check(n % 2 ? aloud >= 3 : aloud === 0 && log.filter((x) => x.kind === 'dis-no').length === 1, `day ${n}: ${aloud} sentences said aloud, asked and declined ${log.filter((x) => x.kind === 'dis-no').length} times`);
    console.log(`day ${n}: ${log.length} questions, ${wrong} wrong, ${aloud} aloud, ${round.words.length} words (${returning.length} back), rules ${round.rules.map((r) => r.role).join('+')}, ${Math.round((Date.now() - from) / 1000)} s · asked in French ${log.filter((x) => x.kind === 'word').length}, nailed ${standing?.words.nailed}, understood ${standing?.words.understood}, shaky ${standing?.words.shaky}, tomorrow ${standing?.words.due_tomorrow}, streak ${standing?.streak.days}`);
    check(standing?.level?.band.startsWith(LEVEL), `day ${n}: the level went from ${LEVEL} to ${standing?.level?.band}`);
    check(standing?.streak?.days === run, `day ${n}: the streak says ${standing?.streak?.days}`);
    asked += log.filter((x) => x.kind === 'word').length;
    check(standing?.words.nailed + standing?.words.understood + standing?.words.shaky >= 5, `day ${n}: nothing learned is counted`);
    // at A1 nothing is typed, so no sentence of one's own has a mistake in it to mend
    if (n >= 3) check(log.filter((x) => x.kind === 'mine').length === (LEVEL === 'A1' ? 0 : 1), `day ${n}: one's own sentence came back ${log.filter((x) => x.kind === 'mine').length} times`);
    const printed = (l) => l.filter((x) => x.kind === 'papier').length === 2 && l.some((x) => x.kind === MINE);
    // the paper offers one story a week inside a free day; the next free day goes without when it has been read
    const offered = log.some((x) => x.kind === 'papier') || (no > ENTRE && !(plan[n - 2] > ENTRE));
    if (review) check(!log.some((x) => x.kind === 'papier'), `day ${n}: the review has the news in it`);
    if (no > ENTRE && !review && offered) check(printed(log), `day ${n}: the news was not played to its page: ${log.map((x) => x.kind).slice(-14).join(' ')}`);
    if (n === 2) {
      // it goes on tomorrow; until then the door on Home offers Romy's story, and that is not a day
      await page.goto(`${stack.web}/atelier`, { waitUntil: 'domcontentloaded' });
      await page.locator('a.jr-porte .jr-porte__go:not([data-tone])').waitFor({ timeout: 20000 });
      // Home shows what it knew first; the count of today comes in with the server's answer
      const count = page.locator('.av2-home__streak-n');
      await count.filter({ hasText: /^2$/ }).waitFor({ timeout: 10000 }).catch(() => {});
      const cups = await count.innerText({ timeout: 5000 }).catch(() => 'none');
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
  if (MISS > 0) check(reported, 'no correction could be reported');
  if (DAYS >= 5) {
    // all of it is one tap away from the notebook, and the way back leads here
    await page.goto(`${stack.web}/jour`, { waitUntil: 'domcontentloaded' });
    await page.locator('.jr-accueil[data-lieu]').waitFor({ timeout: 40000 });
    await page.locator('.jr-heft').first().click();
    await page.locator('.jr-garderobe').waitFor({ timeout: 8000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${LANG}-notebook.png` });
    await page.locator('.jr-garderobe').click();
    await page.waitForURL(/\/personnage/, { timeout: 40000 });
    await page.locator('.pe-tile[data-value]').first().waitFor({ timeout: 40000 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/${LANG}-wardrobe.png` });
    if (DAYS >= 2) {
      // touched, a piece says which of the learner's own sentences it remembers
      await page.locator(`.pe-tile[data-value=${WEARS[2][0]}]`).click();
      check((await page.locator('.pe-foot__msg').innerText()).includes('Votre maison est pleine'), 'the wardrobe does not say what a piece remembers');
      await page.screenshot({ path: `${OUT}/${LANG}-remembers.png` });
    }
    await page.locator('.pe-page header button, .pe-close').first().click();
    await page.waitForURL(/\/jour\/?$/, { timeout: 40000 });
  }
  // the games: what was missed is what they are played with, and a round can be begun and left
  await page.goto(`${stack.web}/jour`, { waitUntil: 'domcontentloaded' });
  await page.locator('.jr-accueil[data-lieu]').waitFor({ timeout: 40000 });
  if (DAYS === 1) await page.locator('.jr-carnet__in .jr-rondel').click();
  const games = page.waitForResponse((r) => r.url().endsWith('/jour/games'), { timeout: 20000 });
  await page.locator('.jr-lieux [data-lieu=jeux]').click();
  const weak = await (await games).json();
  await page.locator('.jx-salle .jr-go:not([disabled])').waitFor({ timeout: 10000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${LANG}-games.png` });
  check(weak.rules.length > 0 && weak.rules.every((r) => r.title && r.items.length > 1), 'the games have no rules');
  if (MISS > 0) check([...weak.words, ...weak.rules.flatMap((r) => r.items)].some((x) => x.missed), 'nothing that was missed comes to the games');
  for (const jeu of ['canal', 'coquilles', 'valises']) {
    const poster = page.locator(`.jx-affiches [data-jeu=${jeu}]`);
    await poster.click();
    if (!(await page.locator('.jx-jeu').count())) { await page.locator(`.jx-affiches [data-jeu=${jeu}][data-on]`).waitFor({ timeout: 5000 }); await page.locator('.jx-bas .jr-go').click(); }
    // the first time somebody says how it works
    await page.locator('.jx-carton .jr-go').click({ timeout: 8000 });
    await page.waitForTimeout(3600);
    await page.screenshot({ path: `${OUT}/${LANG}-game-${jeu}.png` });
    await page.locator('.jx-pause').click();
    await page.locator('.jx-carton .jr-link').last().click();
    // whoever has answered something sees what came of it first
    await page.locator('.jx-salle, .jx-bilan').first().waitFor({ timeout: 5000 });
    if (await page.locator('.jx-bilan').count()) await page.locator('.jx-bilan .jr-link').click();
    await page.locator('.jx-salle').waitFor({ timeout: 5000 });
  }
  if (DAYS >= 3) check(back > 0, 'no word of an earlier day ever came back');
  if (CLAVIER) check(fields > 0, 'nothing was ever written');
  // … which takes typing, so not at A1
  if (DAYS >= 5) check(LEVEL === 'A1' ? asked === 0 : asked > 0, `${asked} words were asked for in French`);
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
