// Plays a day of «Le jour» through the screen: reads the question, finds the answer in the
// written script or in the round the server opened, and taps or types it like a learner.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** The script of the days, as the app has it. */
export async function readScript() {
  const built = await require('esbuild').build({
    stdin: { contents: "export { JOURS, jourDe } from './components/jour/script'; export { words } from './components/jour/engine';", resolveDir: ROOT, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', alias: { '@': ROOT }, external: ['@capacitor/*'], logLevel: 'error',
  });
  return import(`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`);
}

const every = (steps) => steps.flatMap((s) => (s.do === 'when' ? [...every(s.then), ...every(s.else)] : [s]));
const plain = (s) => String(s).replace(/'/g, '’').replace(/\s+/g, ' ').trim();
const exactly = (s) => new RegExp(`^${plain(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
const NAMES = { marchand: 'M. Marchand', margaux: 'Margaux', marin: 'Marin', gus: 'Gus', lila: 'Lila', camille: 'Camille' };

/** Chromium with a microphone that is always allowed; what it hears is decided by `mouth`. */
export const EARS = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'];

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
    const button = page.locator('.jr-tache .jr-micro__b');
    await button.click({ timeout: 1500 });
    await page.locator(".jr-micro[data-etat='ecoute']").waitFor({ timeout: 4000 });
    await page.waitForTimeout(260);
    await button.click({ timeout: 1500 }).catch(() => {});
    await page.locator(".jr-micro[data-etat='ecoute'], .jr-micro[data-etat='lit']").waitFor({ state: 'detached', timeout: 8000 });
  };
}

/**
 * `dire(fr)`: say it aloud (`mouth`); without it everything is tapped and typed, and the first line to
 * be said is declined for the day. `miss(kind, n)`: get this one wrong. `ronde()`: the round as the server sent it.
 * `onScreen(kind, n)`: every question once it stands still, for pictures and layout checks.
 * `pick`: what to decide, by the decision's name; `own`: a sentence of one's own for a turn of a
 * conversation (`'margaux-3:0'`), else the one the script offers.
 * Resolves with what was asked: `[{ kind, text, wrong }]`.
 */
export async function playDay(page, { day, lang, ronde, words, miss = () => false, pick = {}, own = {}, onScreen = async () => {}, dire = null, budgetMs = 240000 }) {
  const steps = every(day.steps);
  const task = page.locator('.jr-tache');
  const verdict = page.locator('.jr-verdict');
  const tap = page.locator('.jr-tap');
  const said = async () => plain(await task.innerText({ timeout: 200 }).catch(() => ''));
  const press = (locator) => locator.first().click({ timeout: 1500 });
  const go = page.locator('.jr-tache .jr-go');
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

  /** One exercise between the scenes. */
  const exercise = async (text, n) => {
    const round = ronde();
    const phrase = round.rules.flatMap((r) => r.items).find((i) => text.includes(plain(i.tr)));
    if (await page.locator('.jr-regle').count()) { await press(go); return { kind: 'note' }; }
    const single = page.locator('.jr-mot-seul span');
    if (await single.count()) {
      const shown = plain(await single.first().innerText());
      const card = [...round.check, ...round.words].find((c) => [c.fr, c.show].some((x) => x && plain(x) === shown) || plain(`${c.fr}`).endsWith(shown.split(/[ ’]/).pop()));
      if (!(await page.locator('.jr-tache .jr-opt').count())) { await press(go); return { kind: 'meet' }; }
      const wrong = miss('choose', n);
      await press(wrong ? page.locator('.jr-tache .jr-opt').filter({ hasNotText: exactly(card.tr) }) : option(card.tr));
      return { kind: 'choose', wrong };
    }
    if (await page.locator('.jr-tache .jr-opt').count()) {
      const wrong = miss('rule', n);
      await press(option(wrong ? phrase.traps[0] : phrase.w));
      return { kind: 'rule', wrong };
    }
    if (await page.locator('.jr-tache .jr-table').count()) { await tiles(phrase.fr); await press(go); return { kind: 'tiles' }; }
    const hole = page.locator('.jr-tache .jr-blanc');
    const field = page.locator('.jr-tache .jr-champ');
    const dunno = () => press(page.locator('.jr-tache .jr-link').last());
    if (await hole.count()) {
      const card = round.words.find((c) => c.line && text.includes(plain(c.line.tr)));
      const wrong = miss('line', n);
      if (wrong) await dunno(); else { await hole.fill(phrase ? phrase.w : card.line.w); await press(go); }
      return { kind: phrase ? 'rule-type' : 'line', wrong };
    }
    if (await field.count()) {
      const card = [...round.check, ...round.words].find((c) => text.includes(plain(c.tr)));
      const wrong = miss('type', n) || (!phrase && !card);
      if (wrong) await dunno(); else { await field.fill(phrase ? phrase.fr : card.fr); await press(go); }
      return { kind: phrase ? 'write' : card ? 'type' : 'hear', wrong };
    }
    return null;
  };

  /** Romy's true story: nobody here knows it, so a learner reads it, taps, and writes a sentence. */
  let written = 0;
  const news = async (kind, n) => {
    if (kind === 'papier') { await press(go); return { kind: 'papier' }; }
    if (kind === 'choice') { await press(page.locator('.jr-tache .jr-opt')); return { kind: 'news-choice' }; }
    if (kind !== 'free') return null;
    const field = page.locator('.jr-tache .jr-champ');
    if (await page.locator('.jr-tache .jr-souligne').count()) {
      const show = page.locator('.jr-tache .jr-link');
      if (await show.count()) await press(show);
      else { await field.fill(`${(await field.inputValue()).replace(/[.\s]+$/, '')} vraiment`); await press(go); }
      return { kind: 'news-fix' };
    }
    // too short the first time: Romy asks for more
    written += 1;
    await field.fill(written === 1 && miss('news', n) ? 'oui' : own.news ?? 'c’est une tradition et les gens aiment ça');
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
    const write = async (fr) => { await page.locator('.jr-tache .jr-blanc, .jr-tache .jr-champ').first().fill(wrong ? 'bla bla' : fr); await press(go); };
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
    } else if (kind === 'clue' || kind === 'fin') await press(go);
    else if (kind === 'hold') {
      const box = await page.locator('.jr-page--hold').boundingBox();
      await page.mouse.move(box.x + 50, box.y + 80);
      await page.mouse.down();
      await page.waitForTimeout(1500);
      await page.mouse.up();
    } else if (kind === 'free' && dire && await page.locator('.jr-micro').count()) {
      await dire(wrong ? 'bla bla' : own[step.talk.join(':')] ?? step.help.fr);
      await onScreen('free-heard', n);
      await press(go);
      return { kind: 'free-aloud', wrong };
    } else if (kind === 'free') {
      // the words on the table may belong to a question somebody has just made up: write it oneself
      if (!typed) await press(page.locator('.jr-tache .jr-link'));
      await write(own[step.talk.join(':')] ?? step.help.fr);
    }
    else return null;
    return { kind, wrong };
  };

  const log = [];
  const until = Date.now() + budgetMs;
  let lost = 0;
  while (Date.now() < until) {
    if (await page.locator('.jr-fin').count()) return log;
    const on = page.locator('.jr-verdict .jr-go');
    if (await on.count()) { await on.click({ timeout: 1500 }).catch(() => {}); await page.waitForTimeout(60); continue; }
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
