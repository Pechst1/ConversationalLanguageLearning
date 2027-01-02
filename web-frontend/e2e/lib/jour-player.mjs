// Plays a day of «Le jour» through the screen: reads the question, finds the answer in the
// written script or in the round the server opened, and taps or types it like a learner.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { jouerPiece } from './jour-cabinet.mjs';
import { bouger } from './jour-scenes.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** The script of the days, as the app has it. */
export async function readScript() {
  const built = await require('esbuild').build({
    stdin: { contents: "export { JOURS } from './components/jour/script'; export { enHauteur } from './components/jour/script'; import { enDouceur, enRevue, jourDe as brought } from './components/jour/script'; export { NIVEAUX, PALIERS, VISAGES } from './components/jour/script/entree'; import { LIVRE } from './components/jour/script/livre'; import { enMouvement } from './components/jour/mouvement/montage'; import { jourMouvementOn } from './lib/launch-flags'; import * as chemin from './components/jour/mouvement/chemin'; import * as marche from './components/jour/mouvement/marche'; import { nameOf } from './components/jour/mots'; export const REGLES = { chemin, marche, nameOf }; import { dite } from './components/jour/carnet'; export const jourDe = (n: number, version: 'A1' | 'A2' | 'B1' = 'A2', revue = false) => { const plain = LIVRE[dite(n, version)].find((d) => d.n === n); const day = plain ? (jourMouvementOn() ? enMouvement(plain, dite(n, version)) : plain) : brought(n, version); const told = revue ? enRevue(day) : day; return version === 'A1' && n > 0 ? enDouceur(told) : told; }; export const EPISODES = LIVRE.A2.length; export { ENTRE, LIBRES, SEMAINE } from './components/jour/carnet'; export { words } from './components/jour/engine'; export { DEFAULT_AVATAR } from './lib/avatar'; import { AVATAR_COPY } from './components/avatar/avatar-copy'; export const AVATAR_NAMES = Object.fromEntries(Object.entries(AVATAR_COPY.fr.parts).map(([k, v]) => [k.split('.')[1], v]));", resolveDir: ROOT, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', alias: { '@': ROOT }, external: ['@capacitor/*'], logLevel: 'error',
  });
  return import(`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`);
}

const CABINET = ['tableau', 'plan', 'boutique', 'tampons', 'cartel', 'registre', 'route', 'proces', 'bourse', 'caisse', 'vote', 'frise'];
const every = (steps) => steps.flatMap((s) => (s.do === 'when' ? [...every(s.then), ...every(s.else)] : [s]));
const plain = (s) => String(s).replace(/'/g, '’').replace(/\s+/g, ' ').trim();
/** The app sets « ? ! : with a space that never breaks: any space will do. */
const exactly = (s) => new RegExp(`^${plain(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s')}$`, 'i');
const NAMES = { marchand: 'M. Marchand', margaux: 'Margaux', marin: 'Marin', gus: 'Gus', lila: 'Lila', camille: 'Camille', lucien: 'Lucien' };

/** Chromium with a microphone that is always allowed; what it hears is decided by `mouth`. */
export const EARS = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'];

/**
 * Nothing is read aloud by the computer itself: lines without a recording go to the system's voice, which no mute flag
 * of the browser reaches. Without it the page goes on as in a browser that has no French voice.
 */
export const silence = (ctx) => ctx.addInitScript(() => {
  try { SpeechSynthesis.prototype.speak = () => {}; } catch { /* there is none */ }
  try { delete window.speechSynthesis; } catch { /* it stays, and says nothing */ }
});

/**
 * The learner's voice: the recording really is made and sent, only the sound in it is swapped for the
 * words the server's fake reads out of it (`FakeTranscriber`). Resolves with what says one line.
 */
export async function mouth(page) {
  let now = '';
  await page.route('**/jour/practice/*/listen', async (route) => {
    if (route.request().method() !== 'POST') { await route.continue(); return; }
    const edge = 'walk-voice';
    const body = `--${edge}\r\nContent-Disposition: form-data; name="file"; filename="audio.webm"\r\nContent-Type: audio/webm\r\n\r\nTRANSCRIPT:${now}\r\n--${edge}--\r\n`;
    await route.continue({ headers: { ...route.request().headers(), 'content-type': `multipart/form-data; boundary=${edge}` }, postData: Buffer.from(body) });
  });
  return async (fr) => {
    now = fr;
    const button = page.locator('.jr-tache .jr-micro__b, .jr-tache .jr-cl__f[data-etat]');
    await button.click({ timeout: 1500 });
    await page.locator("[data-etat='ecoute']").waitFor({ timeout: 4000 });
    await page.waitForTimeout(260);
    await button.click({ timeout: 1500 }).catch(() => {});
    await page.locator("[data-etat='ecoute'], [data-etat='lit']").waitFor({ state: 'detached', timeout: 8000 });
  };
}

const VERS = { droite: [16, -16], haut: [0, -24], gauche: [-16, -16], bas: [0, 24] };
/**
 * Fingers for the keyboard of the house: a sentence is written the way a learner does, one real touch a
 * key, accents and l’ d’ qu’ drawn. Resolves with `(field, fr)`, which fails when the field says anything else.
 */
export async function clavier(page) {
  const built = await require('esbuild').build({ entryPoints: [path.join(ROOT, 'components/jour/frappe.ts')], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'error' });
  const { LETTRES, SIGNES, POINT } = await import(`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`);
  const ways = new Map([[' ', { k: ' ' }]]);
  const learn = (t, signes) => { for (const [s, k] of [[t.fr, { k: t.id, signes }], ...Object.entries(t.gestes ?? {}).map(([to, said]) => [said, { k: t.id, to, signes }])]) if (!ways.has(s)) ways.set(s, k); };
  learn(POINT);
  LETTRES.de.flat().forEach((t) => learn(t, false));
  SIGNES.flat().forEach((t) => learn(t, true));
  const cdp = await page.context().newCDPSession(page);
  const keys = page.locator('.jr-tache .jr-cl');
  const touch = async (k, [dx, dy] = [0, 0]) => {
    const r = await keys.locator(`[data-k="${k}"]`).boundingBox({ timeout: 1500 });
    const at = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    const send = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ ...p, id: 1 }] : [] });
    await send('touchStart', at);
    if (dx || dy) for (const part of [0.5, 1]) await send('touchMove', { x: at.x + dx * part, y: at.y + dy * part });
    await send('touchEnd');
  };
  return async (field, fr) => {
    // a sentence with a mistake in it is there already: a word at a time to the left, until it is gone
    for (let i = 0; i < 60 && (await field.inputValue()); i += 1) await touch('⌫', [-40, 0]);
    let rest = plain(fr);
    while (rest) {
      const low = rest.toLowerCase();
      const s = [3, 2, 1].map((n) => low.slice(0, n)).find((x) => ways.has(x));
      if (!s) throw new Error(`no key writes «${rest[0]}»`);
      const { k, to, signes } = ways.get(s);
      if (signes !== undefined && (await keys.locator('[data-k="123"]').innerText()) !== (signes ? 'abc' : '123')) await touch('123');
      const capital = rest[0] !== low[0];
      if (/^\p{L}/u.test(s) && ((await keys.getAttribute('data-haut')) !== null) !== capital) await touch('maj');
      await touch(k, VERS[to]);
      rest = rest.slice(s.length);
    }
    const got = plain(await field.inputValue());
    // the space before ? and ! comes by itself
    if (got.replace(/ (?=[?!:;])/g, '') !== plain(fr).replace(/ (?=[?!:;])/g, '')) throw new Error(`the keys wrote «${got}» for «${fr}»`);
  };
}

/**
 * The way in of somebody new: meets everybody, touches a word, answers the questions as somebody would who starts at
 * `level`, and leaves the first episode again before it has begun. Resolves with the level the app has found.
 */
export async function arriver(page, { level, lang, script, onScreen = async () => {} }) {
  const at = page.locator('.jr-arrivee');
  const go = page.locator('.jr-arrivee .jr-go');
  const on = (name) => page.locator(`.jr-arrivee[data-page="${name}"]`).waitFor({ timeout: 8000 });
  const seen = async (name) => { await on(name); await page.waitForTimeout(700); await onScreen(name); };
  await at.waitFor({ timeout: 40000 });
  await seen('maison');
  for (const name of [...script.VISAGES.map((_, i) => String(i)), 'odile', 'essai']) { await go.click(); await seen(name); }
  await page.locator('.jr-arrivee .jr-w').first().click();
  await page.locator('.jr-gloss').first().waitFor({ timeout: 3000 });
  // the panel grows a little for its button
  await page.waitForTimeout(500);
  await onScreen('essai-oui');
  // the first tap beside the word only closes it
  await page.locator('.jr-arrivee__in h2').click();
  await go.click(); await seen('jour');
  await go.click(); await seen('entree');
  await go.click();
  const upTo = script.NIVEAUX.indexOf(level);
  let asked = 0;
  if (upTo > 0) {
    await seen('question');
    const all = script.PALIERS.flatMap((group, i) => group.map((q) => ({ ...q, knows: i < upTo })));
    while (await page.locator('.jr-arrivee[data-page="question"]').count()) {
      const fr = plain(await page.locator('.jr-arrivee__fr').innerText()).replace(/ /g, '');
      const q = all.find((x) => plain(x.fr.replace('…', '')).replace(/ /g, '') === fr);
      if (!q) throw new Error(`no question «${fr}»`);
      const ok = typeof q.ok === 'string' ? q.ok : q.ok[lang];
      if (asked) await onScreen(`question-${q.id}`);
      await (q.knows ? page.locator('.jr-arrivee .jr-opt').filter({ hasText: exactly(ok) }) : page.locator('.jr-arrivee .jr-link')).click();
      asked += 1;
      await page.waitForTimeout(120);
    }
  }
  await seen('depart');
  const found = (await page.locator('.jr-arrivee__in h2').innerText()).match(/[ABC][12]/)[0];
  await go.click();
  await page.locator('.jr-jour:not(.jr-arrivee) .jr-haut .jr-rondel').first().click({ timeout: 15000 });
  await page.locator('.jr-accueil[data-lieu]').waitFor({ timeout: 10000 });
  return { found, asked };
}

/**
 * `dire(fr)`: say it aloud (`mouth`); without it everything is tapped and typed, and the first line to
 * be said is declined for the day. `miss(kind, n)`: get this one wrong. `ronde()`: the round as the server sent it.
 * `onScreen(kind, n)`: every question once it stands still, for pictures and layout checks.
 * `regles`: `REGLES` of the script, for the scenes that move.
 * `pick`: what to decide, by the decision's name; `own`: a sentence of one's own for a turn of a
 * conversation (`'margaux-3:0'`), else the one the script offers.
 * Resolves with what was asked: `[{ kind, text, wrong }]`.
 */
export async function playDay(page, { day, lang, ronde, words, regles, miss = () => false, pick = {}, own = {}, onScreen = async () => {}, dire = null, budgetMs = 240000, prepare = async () => {} }) {
  const steps = every(day.steps);
  const task = page.locator('.jr-tache');
  const verdict = page.locator('.jr-verdict');
  const tap = page.locator('.jr-tap');
  const said = async () => plain(await task.innerText({ timeout: 200 }).catch(() => ''));
  const press = (locator) => locator.first().click({ timeout: 1500 });
  // on the keyboard of the house the red key is the button
  const go = page.locator('.jr-tache .jr-go, .jr-tache .jr-cl__go');
  const taps = await clavier(page);
  /** Into the field: by its keys where the keyboard of the house is there, at once where the phone's own would be. */
  const ecrire = async (fr) => {
    const field = page.locator('.jr-tache .jr-blanc, .jr-tache .jr-champ').first();
    if (await page.locator('.jr-tache .jr-cl').count()) await taps(field, fr); else await field.fill(fr);
  };
  const option = (text) => page.locator('.jr-tache .jr-opt').filter({ hasText: exactly(text) });
  const listen = async () => {
    for (let i = 0; i < 80 && !(await task.count()); i += 1) {
      await tap.click({ timeout: 200, force: true }).catch(() => {});
      await page.waitForTimeout(40);
    }
  };
  const tiles = async (fr) => {
    for (const w of words(fr)) await press(page.locator('.jr-table .jr-mot:not(.jr-mot--ghost):not([disabled])').filter({ hasText: exactly(w) }));
  };
  const oneTile = () => press(page.locator('.jr-table .jr-mot:not(.jr-mot--ghost)'));

  /** One exercise between the scenes: a card, the rule, or a question about it. */
  const exercise = async (text, n) => {
    const round = ronde();
    // a rule that builds itself: every tap it asks for, then «Try it»
    if (await page.locator('.jr-montage').count()) {
      const end = page.locator('.jr-montage .av2-btn--primary, .jr-resume .jr-go');
      for (let i = 0; i < 60 && !(await end.count()); i += 1) {
        // the verbs that choose a side: the other one where the first was wrong
        const tri = page.locator('.jr-tri');
        if (await tri.count()) await tri.locator((await tri.getAttribute('data-etat')) === 'non' ? "button[data-cote='être']" : "button[data-cote='avoir']").click({ timeout: 6000 }).catch(() => {});
        else await page.locator('.jr-montage .rm-tap').first().click({ timeout: 2600 }).catch(() => {});
        await onScreen('montage', n);
      }
      await onScreen('montage-end', n);
      await press(end);
      return { kind: 'note', moving: true };
    }
    if (await page.locator('.jr-regle').count()) { await press(go); return { kind: 'note' }; }
    const card = page.locator('.jr-carte[data-carte]');
    if (await card.count()) {
      const wrong = miss('card', n);
      if ((await card.getAttribute('data-face')) === 'front') {
        // turned by a tap on the card or by the button, whichever comes to hand
        await (n % 2 ? card.click({ position: { x: 24, y: 24 }, timeout: 1500 }) : press(go));
        await page.locator(".jr-carte[data-face='back']").waitFor({ timeout: 1500 });
        await page.waitForTimeout(440);
        await onScreen('card-back', n);
      }
      // every third card is swiped, the others go by the buttons
      if (n % 3 === 0) {
        const box = await card.boundingBox();
        const y = box.y + 40;
        const way = wrong ? -1 : 1;
        await page.mouse.move(box.x + box.width / 2, y);
        await page.mouse.down();
        for (let i = 1; i <= 6; i += 1) await page.mouse.move(box.x + box.width / 2 + way * i * 26, y);
        await onScreen('card-swipe', n);
        await page.mouse.up();
      } else await press(page.locator(`.jr-paire [data-cote=${wrong ? 'no' : 'yes'}]`));
      return { kind: 'card', wrong };
    }
    // a word asked for in French: into its sentence, or alone
    if (await page.locator('.jr-tache .jr-paquet__n').count() && !(await page.locator('.jr-carte--phrase').count())) {
      const gloss = await page.locator('.jr-tache .jr-consigne h2').innerText();
      const mot = [...round.words, ...round.check].find((w) => w.ask && plain(w.tr) === plain(gloss));
      const wrong = miss('word', n);
      await onScreen(mot.line && mot.ask === 'line' ? 'word-line' : 'word', n);
      if (wrong) await press(page.locator('.jr-tache .jr-saisie .jr-link'));
      else if (dire && n % 2) { await dire(mot.fr); await press(go); }
      else { await ecrire(mot.fr); await press(go); }
      return { kind: 'word', wrong };
    }
    // a sentence of one's own from the other day: mended, or sent back as it is
    if (await page.locator('.jr-tache .jr-souligne').count()) {
      const wrong = miss('mine', n);
      await onScreen('mine', n);
      if (!wrong) await ecrire(round.retour.fr);
      await press(go);
      return { kind: 'mine', wrong };
    }
    const phrase = round.rules.flatMap((r) => r.items).find((i) => text.includes(plain(i.tr)));
    if (await page.locator('.jr-carte--phrase').count()) {
      const wrong = miss('judge', n);
      await onScreen('judge', n);
      await press(page.locator(`.jr-paire [data-cote=${Boolean(phrase.lie) !== wrong ? 'no' : 'yes'}]`));
      await page.waitForTimeout(420);
      await onScreen('judged', n);
      return { kind: 'judge', wrong };
    }
    if (await page.locator('.jr-tache .jr-opt').count()) {
      const wrong = miss('rule', n);
      await press(option(wrong ? phrase.traps[0] : phrase.w));
      return { kind: 'rule', wrong };
    }
    if (await page.locator('.jr-tache .jr-table').count()) { await tiles(phrase.fr); await press(go); return { kind: 'tiles' }; }
    if (phrase && await page.locator('.jr-tache .jr-blanc').count()) {
      const wrong = miss('type', n);
      if (wrong) await press(page.locator('.jr-tache .jr-saisie .jr-link, .jr-tache .jr-link').last()); else { await ecrire(phrase.w); await press(go); }
      return { kind: 'type', wrong };
    }
    const field = page.locator('.jr-tache .jr-champ');
    if (await field.count()) {
      const wrong = miss('write', n);
      if (wrong) await press(page.locator('.jr-tache .jr-link').last()); else { await ecrire(phrase.fr); await press(go); }
      return { kind: 'write', wrong };
    }
    return null;
  };

  /** Romy's true story: nobody here knows it, so a learner reads it, taps, and writes a sentence. */
  let written = 0;
  const news = async (kind, n) => {
    if (kind === 'papier') { await press(go); return { kind: 'papier' }; }
    if (kind === 'choice') { await press(page.locator('.jr-tache .jr-opt')); return { kind: 'news-choice' }; }
    // at A1 her sentence lies there in pieces; which order is hers only she knows, so she shows it
    if (kind === 'build') {
      // a high stair asks for it typed: then the words are fetched first
      if (!await page.locator('.jr-table').count()) await press(page.locator('.jr-tache .jr-link').last());
      await oneTile();
      await press(go);
      return { kind: 'news-build' };
    }
    if (kind !== 'free') return null;
    const field = page.locator('.jr-tache .jr-champ');
    if (await page.locator('.jr-tache .jr-souligne').count()) {
      const show = page.locator('.jr-tache .jr-link');
      if (await show.count()) await press(show);
      else { await ecrire(`${(await field.inputValue()).replace(/[.\s]+$/, '')} vraiment`); await press(go); }
      return { kind: 'news-fix' };
    }
    // too short the first time: Romy asks for more; at B1 she wants twelve words
    written += 1;
    const whole = /zwölf|twelve/.test(await said());
    await ecrire(written === 1 && miss('news', n) ? 'oui' : own.news ?? `${whole ? 'Je suis d’accord, parce que ' : ''}c’est une tradition et les gens aiment ça${whole ? ' depuis longtemps.' : ''}`);
    await press(go);
    return { kind: 'news-write' };
  };

  const seen = new Set();
  const nat = (x) => plain(x[lang]);
  const find = (kind, text, typed) => {
    if (kind === 'write' && typed) return steps.find((x) => x.do === 'write' && !seen.has(x)) ?? [...seen].reverse().find((x) => x.do === 'write');
    return steps.find((x) => x.do === kind && ({
      hear: () => text.includes(nat(x.ok)),
      // the last decision is asked in two ways, with other options
      choice: () => text.includes(nat(x.ask)) && x.options.every((o) => text.includes(plain(o.fr))),
      pairs: () => text.includes(plain(x.pairs[0].fr)),
      write: () => words(x.line.fr).every((w) => text.toLowerCase().includes(w.toLowerCase())),
      gap: () => text.includes(nat(x.tr)),
      clue: () => text.includes(plain(x.name.fr)),
      fin: () => text.includes(plain(x.all.find((f) => f.id === x.id).fr)),
      vrai: () => x.items.some((i) => text.includes(plain(i.fr))),
      papier: () => text.includes(plain(x.titre)),
    }[kind] ?? (() => text.includes(nat(x.goal ?? x.ask))))());
  };

  /** One question of the story. */
  const story = async (kind, text, n) => {
    if (kind === 'dis') {
      if (!dire) { await press(page.locator('.jr-tache .jr-link').last()); return { kind: 'dis-no' }; }
      const line = plain(await page.locator('.jr-dis__fr').innerText());
      // half of it the first time: what is missing is underlined, and it is said once more
      if (miss(kind, n)) { await dire(line.split(' ').slice(0, -2).join(' ') || 'euh'); await onScreen('dis-again', n); }
      await dire(line);
      return { kind };
    }
    const typed = (await page.locator('.jr-tache .jr-blanc, .jr-tache .jr-champ').count()) > 0;
    const step = find(kind, text, typed);
    if (!step) return news(kind, n);
    const wrong = !seen.has(step) && miss(kind, n);
    seen.add(step);
    const write = async (fr) => { await ecrire(wrong ? 'bla bla' : fr); await press(go); };
    if (kind === 'say' && dire) await dire(step.options.find((o) => Boolean(o.ok) !== wrong).fr);
    else if (kind === 'say') await press(option(step.options.find((o) => Boolean(o.ok) !== wrong).fr));
    else if (kind === 'build' || kind === 'write') {
      const fr = kind === 'write' ? step.line.fr : step.fr;
      if (typed) await write(fr); else { await (wrong ? oneTile() : tiles(fr)); await press(go); }
    } else if (kind === 'gap') await (typed ? write(step.w) : press(option(wrong ? step.not[0] : step.w)));
    else if (kind === 'hear' || kind === 'pick') await press(option(nat(wrong ? step.not[0] : step.ok)));
    else if (kind === 'find') await press(page.locator(`.jr-spot[data-spot=${wrong ? Object.keys(step.miss)[0] : step.ok}]`));
    else if (kind === 'who') await press(page.locator('.jr-tache .jr-opt').filter({ hasText: NAMES[wrong ? step.not[0] : step.ok] }));
    else if (kind === 'pairs') {
      for (const x of step.pairs) {
        await press(page.locator('.jr-paires > div:first-child .jr-opt').filter({ hasText: exactly(x.fr) }));
        await press(page.locator('.jr-paires > div:last-child .jr-opt').filter({ hasText: exactly(x[lang]) }));
        await page.waitForTimeout(60);
      }
    } else if (kind === 'page') {
      for (const m of step.text.matchAll(/\[([^\]]+)\]/g)) await press(page.locator('.jr-table .jr-mot').filter({ hasText: exactly(m[1]) }));
      await task.filter({ has: page.locator('.jr-page') }).waitFor({ state: 'detached', timeout: 4000 }).catch(() => {});
    } else if (kind === 'bet' || kind === 'choice') {
      const o = step.options.find((x) => x.id === pick[step.key]) ?? step.options[0];
      await press(page.locator('.jr-tache .jr-opt').filter({ hasText: plain(o.fr) }));
    } else if (kind === 'vrai') {
      const now = page.locator('.jr-carte--vrai');
      const fr = plain(await now.locator('.jr-carte__mot').innerText());
      const item = step.items.find((i) => plain(i.fr) === fr);
      if (!item) throw new Error(`«${fr}» is not in the game`);
      await press(page.locator(`.jr-paire [data-cote=${item.vrai !== wrong ? 'yes' : 'no'}]`));
      return { kind, wrong };
    } else if (kind === 'recette') {
      if (wrong) await press(page.locator(`[data-ingredient=${step.table.find((i) => !step.tours.some((t) => t.ok.includes(i.id))).id}]`));
      // the bowl says which line of the recipe is being read
      const turn = await page.locator('.jr-saladier li[data-state=done]').count();
      for (const id of step.tours[turn]?.ok ?? []) await press(page.locator(`[data-ingredient=${id}]:not([disabled])`));
      return { kind, wrong };
    } else if (kind === 'papier') await press(go);
    else if (kind === 'clue' || kind === 'fin') await press(go);
    else if (kind === 'hold') {
      const box = await page.locator('.jr-page--hold').boundingBox();
      await page.mouse.move(box.x + 50, box.y + 80);
      await page.mouse.down();
      await page.waitForTimeout(1500);
      await page.mouse.up();
    } else if (kind === 'free' && await page.locator('.jr-tache .jr-souligne').count()) {
      // one's own sentence, marked: sent as it is, the right one is shown next to it
      await press(go);
      return { kind: 'free-again' };
    } else if (kind === 'free' && dire && await page.locator('.jr-micro').count()) {
      await dire(wrong ? 'bla bla' : own[step.talk?.join(':')] ?? step.help.fr);
      await onScreen('free-heard', n);
      await press(go);
      return { kind: 'free-aloud', wrong };
    } else if (kind === 'free' && !step.talk && !typed) {
      // a first sentence of one's own: its words lie on the table
      await (wrong ? oneTile() : tiles(step.help.fr));
      await press(go);
    } else if (kind === 'free') {
      // the words on the table may belong to a question somebody has just made up: write it oneself
      if (!typed) await press(page.locator('.jr-tache .jr-link'));
      await write(own[step.talk?.join(':')] ?? step.help.fr);
    }
    else return null;
    return { kind, wrong };
  };

  const log = [];
  const until = Date.now() + budgetMs;
  let lost = 0;
  await prepare();
  while (Date.now() < until) {
    if (await page.locator('.jr-fin').count()) return log;
    const scene = await page.locator('.mv').count() ? await page.locator('.mv').first().getAttribute('data-scene', { timeout: 300 }).catch(() => null) : null;
    if (CABINET.includes(scene)) {
      const theme = steps.find((x) => x.do === 'theme' && !seen.has(x));
      if (!theme) throw new Error('a scene of the cabinet is on the screen, and the script has no more of them');
      seen.add(theme);
      log.push(...await jouerPiece(page, theme.piece, { lang, ecrire, miss, onScreen, from: log.length }));
      continue;
    }
    if (scene) {
      const step = steps.find((x) => ['trajet', 'chemin', 'marche'].includes(x.do));
      if (!step) throw new Error('something moves on the screen, and nothing does in the script');
      log.push(...await bouger(page, step, { regles, ecrire, onScreen }));
      continue;
    }
    const on = page.locator('.jr-verdict .jr-go');
    if (await on.count() && await page.locator('.jr-verdict__was').count()) await onScreen('mended', log.length);
    if (await on.count()) { await onScreen('verdict', log.length); await on.click({ timeout: 1500 }).catch(() => {}); await page.waitForTimeout(60); continue; }
    if (await tap.count()) { await tap.click({ timeout: 300, force: true }).catch(() => {}); await page.waitForTimeout(40); continue; }
    if (!(await task.count()) || (await verdict.count())) { await page.waitForTimeout(50); continue; }
    const kind = await task.getAttribute('data-do', { timeout: 200 }).catch(() => null);
    await page.waitForTimeout(240);
    const text = await said();
    if (!kind || !text || (await verdict.count())) continue;
    await onScreen(kind, log.length);
    let done = null;
    let reason = 'no answer known for it';
    try { done = await (kind === 'prep' ? exercise(text, log.length) : story(kind, text, log.length)); } catch (e) { reason = e.message.split('\n')[0]; }
    if (done) { log.push({ text: text.slice(0, 90), ...done }); lost = 0; } else {
      if (text !== (await said())) continue;
      lost += 1;
      if (lost > 4) throw new Error(`stuck at a «${kind}»: ${text.slice(0, 160)} (${reason})`);
      await listen();
    }
    for (let i = 0; i < 40 && (await said()) === text && !(await verdict.count()); i += 1) await page.waitForTimeout(40);
  }
  throw new Error(`the day did not end in ${budgetMs / 1000}s; last: ${JSON.stringify(log.at(-1))}`);
}
