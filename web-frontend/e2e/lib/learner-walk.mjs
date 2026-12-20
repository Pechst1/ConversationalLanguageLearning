// One learner, one day at a time, on a phone-sized page. The class reads the screen,
// does what a learner would do, takes screenshots (light + dark) on every new screen
// and runs the learner-clarity assertions as it goes.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { FORGE_FOLLOW, FORGE_REPAIR, FORGE_SHEET, FORGE_SPOT, LEXIQUE_DECK, snapshot, sleep, TYPEABLE_FIELD, WORD_BANK_TILE } from './driver.mjs';
import { forgeVisitEnd } from '../../lib/forge-walk.mjs';
import { missLayoutChecks, readingIsSteady } from './miss-layout.mjs';
import { readerClipChecks } from './reader-clip.mjs';
import { reversed, trackKey, trackVerdicts } from './verdict-timeline.mjs';
import { HAND_ON } from './day-plan.mjs';
import { bannersOn, englishOnFrenchScreen, serverBanner } from './assertions.mjs';
import { newTestOutTally, readTestOut } from './test-out-tally.mjs';

/**
 * A word a character says, in either reader: the list's caption cards, or the
 * vertical page's balloons and sheet rows (WP-144) — never the learner's own line
 * ([data-you]), never a balloon not yet out, never the vertical page's hidden
 * measuring copies.
 */
const CHARACTER_WORDS = [
  '.fr-captions button[data-word]',
  '.vp-panel > .vp-balloon:not([data-you]):not([data-shown="false"]) button[data-word]',
  '.vp-sheet__row:not([data-you]):not([data-kind="caption"]):not([data-shown="false"]) button[data-word]',
].join(', ');

const REPLIES = ['Oui, je peux vous aider samedi.', 'Merci, à samedi !', 'Avec plaisir, à bientôt.', 'D’accord, je viens.'];
const FREE = 'Je voudrais un café, s’il vous plaît.';

/** #319: a reading is settled when it repeats SETTLE_STEADY times, SETTLE_STEP_MS apart. */
const SETTLE_KEYS = ['cardTop', 'cardBottom', 'sheetTop', 'headerBottom', 'scrollY'];
const SETTLE_STEADY = 4;
const SETTLE_STEP_MS = 100;
const SETTLE_MAX_MS = 6000;

/**
 * Where the correction card is, in viewport pixels (runs in the page). null: no wrong verdict on screen.
 * The rafale's result lists all four sentences, right ones too; its correction card is the first
 * missed row, the one its page keeps above the sheet (run 43073091897, fr day 3: the whole list
 * was measured, and a right fourth row under the sheet read as a hidden correction).
 */
export function measureForgeMiss() {
  const feedback = document.querySelector('.ep-feedback[data-verdict="wrong"]');
  const foot = feedback && (feedback.querySelector('.ep-foot') || document.querySelector('.ep-foot'));
  const card = feedback && (
    feedback.querySelector('.forge-rafale__rows > li[data-correct="false"]')
    || [...feedback.children].find((el) => !el.classList.contains('ep-foot'))
  );
  if (!foot || !card) return null;
  const top = document.querySelector('.ep-top');
  const c = card.getBoundingClientRect();
  return {
    cardTop: Math.round(c.top),
    cardBottom: Math.round(c.bottom),
    sheetTop: Math.round(Math.min(foot.getBoundingClientRect().top, window.innerHeight)),
    headerBottom: Math.round(top ? Math.max(0, top.getBoundingClientRect().bottom) : 0),
    scrollY: Math.round(window.scrollY),
    // The page's own word that its miss scroll is done (lib/keep-above-sheet.ts); a page with
    // no scroll owner running has nothing pending.
    scroll: feedback.getAttribute('data-scroll') || 'settled',
    text: (card.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 120),
  };
}

export class LearnerWalk {
  constructor({ page, findings, outDir, lang, level, stack, shots, scale }) {
    Object.assign(this, { page, findings, outDir, lang, level, stack, shots, scale });
    this.day = 0;
    this.seq = 0;
    this.kindsSeen = new Set();
    this.replies = 0;
    /** #143: every «Step n of m» the header showed, in order (one entry per change). */
    this.stepCaptions = [];
    mkdirSync(outDir, { recursive: true });
    this.timelines = new Map();
    this.played = new Set();
    this.handOns = 0;
    /** #954: the verdicts a rule check's items showed, for its result to agree with. */
    this.testOutTally = newTestOutTally();
  }

  where(extra = {}) {
    return { lang: this.lang, level: this.level, day: this.day, ...extra };
  }

  async shoot(kind, note = '') {
    this.seq += 1;
    const base = `d${this.day}-${String(this.seq).padStart(2, '0')}-${kind}`;
    const files = {};
    for (const scheme of ['light', 'dark']) {
      await this.page.emulateMedia({ colorScheme: scheme });
      await sleep(120);
      const file = path.join(this.outDir, `${base}-${scheme}.png`);
      await this.page.screenshot({ path: file, animations: 'disabled' });
      files[scheme] = path.relative(this.shots.root, file);
    }
    await this.page.emulateMedia({ colorScheme: 'light' });
    this.shots.list.push({ lang: this.lang, level: this.level, day: this.day, kind, note, ...files });
    return files.light;
  }

  classify(s) {
    if (s.recap) return 'recap';
    if (s.homeDone) return 'home-done';
    if (s.reader.length) return 'reader';
    if (s.thread) return 'thread';
    if (s.dictation) return 'dictation';
    if (s.dataStep.includes('read')) return 'read';
    if (s.match) return 'match';
    if (s.tilesBox) return 'tiles';
    if (s.choices || s.whoSaid) return 'choice';
    if (s.dataStep.includes('rule')) return 'rule';
    if (s.forgeStep) return 'forge-offer';
    if (s.textarea) return 'field';
    // The cast intro, by its own element: a «guillemet» in a name or a teaser is not it.
    if (s.castIntro || /^(Cast|Characters|Personnages|Figuren|Die Figuren)\b/i.test(s.text.slice(0, 60))) return 'cast';
    return 'screen';
  }

  async newSession(context) {
    // A fresh page per learner; runtime errors and server errors are findings.
    const page = await context.newPage();
    this.page = page;
    page.on('pageerror', (e) => this.findings.check('no-uncaught-error', false, String(e.message).slice(0, 200), this.where()));
    page.on('response', (r) => {
      // The day plan as the page receives it (`TodayEnvelope.session`): its steps, which
      // are done, and whether the day is. The first one of a day is the plan the day is
      // held to (`beginDay`, `dayPlanChecks`); the latest says where the day stands.
      if (r.url().includes('/daily-journeys/today') && r.request().method() === 'GET' && r.ok()) {
        r.json().then((body) => {
          // The chrome language the server serves this learner now: French from B1 on the
          // learner's current estimate (app/services/chrome_language.py), so a B1 walker
          // whose wrong answers pull the estimate under B1 is rightly served English.
          if (body && typeof body.control_language === 'string' && body.control_language !== this.chrome) {
            if (this.chrome) console.log(`[walk] ${this.lang}-${this.level} day ${this.day}: chrome ${this.chrome} → ${body.control_language} (the server's level rule)`);
            this.chrome = body.control_language;
          }
          if (!body || !body.session || !Array.isArray(body.session.steps)) return;
          this.lastSession = body.session;
          if (!this.planAtStart) this.planAtStart = body.session;
        }, () => {});
      }
      const st = r.status();
      if (st >= 500 && r.url().includes('/api/')) {
        this.findings.check('no-server-error', false, `${st} ${r.request().method()} ${new URL(r.url()).pathname}`, this.where());
      }
      if (st >= 400 && st < 500 && r.url().includes('/api/') && r.request().method() !== 'GET') {
        // #770/#771: a stalled item showed only «The correction could not be sent.»; what the
        // server answered stayed in the CI artifact. The stuck findings now name it.
        const said = `${st} ${r.request().method()} ${new URL(r.url()).pathname}`;
        r.text().then((body) => { this.noteRefusal(said, body); }, () => { this.noteRefusal(said, ''); });
      }
    });
    return page;
  }

  /** Read-only page checks that hold on every screen. */
  pageChecks(s, kind) {
    const w = this.where({ kind });
    this.findings.check('no-horizontal-scroll', s.scrollW <= s.innerW + 1, `scrollWidth ${s.scrollW} > ${s.innerW}`, w);
    // A B1+ learner's French screen: while the server serves them French chrome (`this.chrome`,
    // read off GET /daily-journeys/today; before it answers, the registered level stands).
    const frenchChrome = (this.level.startsWith('B') || this.level.startsWith('C')) && (!this.chrome || this.chrome === 'fr');
    if (frenchChrome) {
      // Réglages is not a French screen: the owner carved it out on 2026-09-17 and it
      // follows the learner's native language (lib/settings-copy.ts). Every other
      // screen keeps the check.
      if (kind !== 'settings') {
        // Owner, 18–19 Nov 2026: from B1 the chrome is French, but explanations (a rule, a
        // hint, why an answer was wrong, a correction's tag, a word's gloss) are in the
        // learner's mother tongue, marked `lang` on the element that holds only them. Text
        // marked as this walker's own language (`this.lang`) is set aside; unmarked English,
        // or English marked for another learner, still fails (assertions.englishOnFrenchScreen).
        const { ok, words, around } = englishOnFrenchScreen(s, this.lang);
        this.findings.check('no-english-on-french-b1', ok, `English chrome on a French screen: ${words.slice(0, 8).join(', ')} — «${around}»`, w);
      }
      const englishLabels = /present condition|future result|imperative result|background\/habit|bounded event|article changes/i;
      this.findings.check('b1-classification-labels-are-french', !englishLabels.test(s.text), 'Classification labels and corrections must be French, including inside lang="fr".', w);
    }
  }

  async stepPass(s, kind, state) {
    const w = this.where({ kind });
    // Drill goal line (WP-103 T3): a learner must be told what to produce.
    if (['tiles', 'choice', 'match', 'dictation', 'field', 'read'].includes(kind) && !s.thread) {
      const goalText = [...s.goal, ...s.bodyLg, ...s.headline, ...(s.scene || [])].join(' ').trim();
      this.findings.check('drill-shows-a-goal', goalText.length >= 8, `no goal/instruction on a ${kind} drill: «${s.text.slice(0, 100)}»`, w);
      if (kind === 'tiles') this.findings.check('tiles-drill-goal-line', s.goal.length > 0, `word bank without a [data-goal] line: «${s.text.slice(0, 100)}»`, w);
    }
    // A way forward on every screen. A screen that says it is waiting on the
    // server (aria-busy) is not a dead end; the run loop's 45 s guard holds it.
    const forward = s.buttons.some((b) => !b.disabled && b.text && !/^(Pause|Stop|Hint|Translation|Show the answer|Tipp|Übersetzung|Indice|Traduction|Leave|Previous)/i.test(b.text));
    const inputs = s.choices || s.tiles || s.textarea || s.match || s.dictation;
    if (!s.pending && !forward && !inputs && !s.buttons.some((b) => b.disabled)) {
      this.findings.check('a-way-forward', false, `nothing to do on «${s.text.slice(0, 100)}»`, w);
    }
    // Connection banner while typing.
    if (state.typing) {
      this.findings.check('no-server-banner-while-typing', !serverBanner(s), `banner while typing [${bannersOn(s)}]: «${s.text.slice(0, 160)}»`, w);
    }
  }

  trackVerdicts(s, kind) {
    // One verdict per question: a conversation is one question for its whole length;
    // any other item is identified by the text it showed before it was answered.
    const timeline = trackVerdicts(this, s, kind);
    // #954: a rule check's result counts the verdicts its items showed: an item shown «Noch
    // nicht» is not one of «3 von 3 richtig».
    const tally = readTestOut(this.testOutTally, s, trackKey(this, s, kind));
    if (tally) this.findings.check('rule-check-tally-matches-its-items', tally.ok, tally.detail, this.where({ kind }));
    return timeline;
  }

  finishTimelines() {
    for (const [k, t] of this.timelines) {
      const { flips, distinct } = reversed(t);
      this.findings.check('one-verdict-never-reversed', !flips, `verdict changed on ${k}: ${distinct.join(' → ')}`, this.where());
    }
    this.timelines.clear();
  }

  async typeInto(locator, text, state) {
    await locator.click();
    await locator.fill('');
    const half = Math.floor(text.length / 2);
    state.typing = true;
    await locator.pressSequentially(text.slice(0, half), { delay: 25 });
    // #197: what was typed must be in the field. On 16 Oct the reprise sheet moved
    // focus to its close button after one key, the next space closed it, and the
    // second half then waited 30 s for a field that was gone. Name that screen.
    const held = await this.page.evaluate((typed) => {
      const field = [...document.querySelectorAll('textarea, input[type=text]')].find((n) => n.value.includes(typed));
      const at = document.activeElement;
      return { kept: Boolean(field) && at === field, focus: at ? `${at.tagName.toLowerCase()} «${(at.getAttribute('aria-label') || at.innerText || '').trim().slice(0, 40)}»` : 'nothing' };
    }, text.slice(0, half));
    this.findings.check('typing-stays-in-the-field', held.kept, `typed «${text.slice(0, half)}»; the field does not hold it, focus is on ${held.focus}`, this.where({ kind: 'typing' }));
    if (!held.kept) {
      state.typing = false;
      await this.shoot('typing-lost');
      return;
    }
    let s = await snapshot(this.page);
    this.findings.check('no-server-banner-while-typing', !serverBanner(s), `banner mid-typing [${bannersOn(s)}]: «${s.text.slice(0, 160)}»`, this.where({ kind: 'typing' }));
    await locator.pressSequentially(text.slice(half), { delay: 25 });
    s = await snapshot(this.page);
    this.findings.check('no-server-banner-while-typing', !serverBanner(s), `banner after typing [${bannersOn(s)}]: «${s.text.slice(0, 160)}»`, this.where({ kind: 'typing' }));
    state.typing = false;
  }

  /** Reader: the Next button must never move between panels. */
  readerChecks(s, state) {
    const btn = s.reader.find((r) => !r.disabled && !/^(Prev|Zur|Préc)/i.test(r.text) && r.w > 0) || s.reader[s.reader.length - 1];
    if (!btn) return;
    if (!state.readerBox) state.readerBox = btn;
    const b0 = state.readerBox;
    const moved = ['x', 'y', 'w', 'h'].some((k) => Math.abs(b0[k] - btn[k]) > 1);
    this.findings.check('reader-next-never-moves', !moved, `Next moved from ${JSON.stringify(b0)} to ${JSON.stringify(btn)} («${btn.text}»)`, this.where({ kind: 'reader' }));
    // #1205: no line of the vertical page is cut under the nav, or in a sheet that does not say it scrolls.
    for (const check of readerClipChecks(s.readerClip)) {
      this.findings.check(check.name, check.ok, check.detail, this.where({ kind: 'reader' }));
    }
  }

  /** WP-116 phase 4: tap a speaking face once and count the drawn mouth's shapes while it talks. */
  async sampleMouth() {
    const face = this.page.locator('.fr-stage .av2-speaking-portrait').first();
    if (!(await face.count())) return;
    await face.click().catch(() => {});
    const shapes = new Set();
    for (let k = 0; k < 24; k += 1) {
      const mouth = await face.evaluate((node) => {
        const svg = node.querySelector('svg.cast-rig');
        const paths = svg ? Array.from(svg.querySelectorAll('g[transform*="scale"] path')) : [];
        return paths.map((p) => p.getAttribute('d') || '').join('|');
      }).catch(() => '');
      if (mouth) shapes.add(mouth);
      await sleep(80);
    }
    this.mouthShapes = shapes.size;
    await this.shoot('reader-speaking');
    await face.click().catch(() => {});
  }

  /**
   * #239: after a La Forge miss the correction card (the right sentence and why) is
   * fully visible between the sticky header and the sticky verdict sheet, without
   * the learner scrolling. Measured once the page has scrolled it there.
   *
   * #319: the page scrolls smoothly, and how long that takes depends on the distance
   * and on how busy the machine is, so a fixed wait measured a card still on its way
   * (fr, 23 Oct). The card is measured until it has stopped moving, not after a guess;
   * and since the page looks at its layout again at 150 and 600 ms, and can pause
   * between, a quiet window alone is not enough: the page must also say its scroll is
   * «settled» (`data-scroll`). The walk never touches the scroll itself.
   */
  async forgeMissInView(kind) {
    const box = await this.settledBox(measureForgeMiss);
    if (!box) return;
    const fits = box.cardBottom - box.cardTop <= box.sheetTop - box.headerBottom;
    const inView = fits
      ? box.cardTop >= box.headerBottom - 1 && box.cardBottom <= box.sheetTop + 1
      : box.cardTop >= box.headerBottom - 1 && box.cardTop < box.sheetTop;
    this.findings.check(
      'forge-miss-correction-above-the-sheet',
      inView,
      `the correction runs under the verdict sheet: card ${box.cardTop}–${box.cardBottom}, header ends ${box.headerBottom}, sheet starts ${box.sheetTop}: «${box.text}»`,
      this.where({ kind }),
    );
  }

  /**
   * Measures with `measure` (run in the page) until the same numbers come back
   * SETTLE_STEADY times in a row, then returns them; after SETTLE_MAX_MS it returns
   * the last reading, so a card that never stops still gets judged where it is.
   * null when there is nothing to measure.
   */
  async settledBox(measure) {
    const t0 = Date.now();
    let last = null;
    let steady = 0;
    for (;;) {
      const box = await this.page.evaluate(measure).catch(() => null);
      if (!box) return null;
      steady = readingIsSteady(last, box, SETTLE_KEYS) ? steady + 1 : 0;
      last = box;
      if (steady >= SETTLE_STEADY || Date.now() - t0 >= SETTLE_MAX_MS) return box;
      await sleep(SETTLE_STEP_MS);
    }
  }

  /**
   * La Forge «Copy the correction»: a learner retypes the corrected line printed above
   * the field and taps «Compare»; «Continue» waits for it. One open repair per call (the
   * run loop comes back for the next). False when no repair is open.
   */
  async copyForgeCorrection() {
    const page = this.page;
    const open = page.locator(FORGE_REPAIR.open).filter({ has: page.locator(FORGE_REPAIR.field) });
    if (!(await open.count())) return false;
    const repair = open.first();
    // The correction this repair copies: the last corrected line printed before it.
    const fix = await repair.evaluate((node, selector) => {
      const lines = [...document.querySelectorAll(selector)].filter(
        (line) => line.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
      return (lines.at(-1)?.innerText || '').trim();
    }, FORGE_REPAIR.correction).catch(() => '');
    if (!fix) return false;
    await repair.locator(FORGE_REPAIR.field).first().fill(fix, { timeout: 3000 }).catch(() => {});
    await sleep(120);
    const submit = repair.locator(FORGE_REPAIR.submit).first();
    if (await submit.count()) await submit.click({ timeout: 3000 }).catch(() => {});
    await sleep(400);
    return true;
  }

  /**
   * Package V stage 5: once a day, in the languages named by WALK_APPEAL_LANGS (de, fr), the
   * learner says «I think this is right» under a drill's miss. The fake provider upholds it:
   * the verdict must turn, and the line must say so. With the provider down it cannot be
   * read: the verdict must stay.
   */
  owesAppeal() {
    const langs = (process.env.WALK_APPEAL_LANGS ?? 'de,fr').split(',').filter(Boolean);
    return langs.includes(this.lang) && this.appealedDay !== this.day && this.level !== 'B1.1';
  }

  async appealOnce(s) {
    if (!this.owesAppeal()) return false;
    const line = this.page.locator('.av2-graded [data-appeal="offered"] button').first();
    if (!(await line.count())) return false;
    this.appealedDay = this.day;
    const before = s.graded[0]?.state;
    await this.shoot('appeal-offered');
    await line.click({ timeout: 3000 }).catch(() => {});
    const answer = this.page.locator('.av2-graded [data-appeal]:not([data-appeal="offered"])').first();
    await answer.waitFor({ timeout: 20000 }).catch(() => {});
    const state = (await answer.getAttribute('data-appeal').catch(() => null)) || 'none';
    const after = await this.page.locator('.av2-graded').first().getAttribute('data-state').catch(() => null);
    await this.shoot(`appeal-${state}`);
    const w = this.where({ kind: 'appeal', before, after, state, drill: s.match ? 'match' : s.choices ? 'choice' : s.tilesBox ? 'tiles' : 'other' });
    const t = this.timelines.get(`${this.day}:${trackKey(this, await snapshot(this.page), 'drill')}`);
    if (t) t.appeal = state;
    this.appeals = [...(this.appeals || []), { lang: this.lang, day: this.day, before, after, state }];
    if (process.env.WALK_PROVIDER_DOWN) {
      this.findings.check('appeal-unread-keeps-the-verdict', state === 'unread' && after === before, `appeal ${state}: ${before} → ${after}`, w);
    } else {
      this.findings.check('appeal-upheld-turns-the-verdict', state === 'upheld' && after !== before && /^(correct|supported)$/.test(after || ''), `appeal ${state}: ${before} → ${after}`, w);
    }
    return true;
  }

  /**
   * La Forge «Correct the sentence»: after a right «Needs fixing» the sheet and its
   * «Continue» wait until the sentence is corrected and checked. The walk sets the tiles
   * in the order offered (or retypes the quoted sentence) and checks; right or wrong,
   * the step settles. False when no follow-up is open.
   */
  async answerForgeFollowUp() {
    const page = this.page;
    const follow = page.locator(FORGE_FOLLOW.open).first();
    if (!(await follow.count())) return false;
    const tiles = follow.locator(WORD_BANK_TILE);
    for (let i = 0; i < 20 && (await tiles.count()); i += 1) {
      await tiles.first().click({ timeout: 2000 }).catch(() => {});
      await sleep(80);
    }
    const field = follow.locator(FORGE_FOLLOW.field);
    if (await field.count()) {
      // The sentence as quoted, without its screen-reader label.
      const quoted = await follow.locator(FORGE_FOLLOW.quote).first().evaluate((node) => {
        const copy = node.cloneNode(true);
        copy.querySelectorAll('.av2-sr').forEach((label) => label.remove());
        return (copy.textContent || '').trim();
      }).catch(() => '');
      await field.first().fill(quoted || FREE, { timeout: 3000 }).catch(() => {});
      await sleep(120);
    }
    const check = follow.locator(FORGE_FOLLOW.check).first();
    if (await check.count()) await check.click({ timeout: 3000 }).catch(() => {});
    await sleep(300);
    return true;
  }

  /**
   * La Forge's verdict sheet with no «Continue»: an unchecked answer goes on with «Skip
   * without a check»; a line the walk cannot rewrite («Try the line again» only) is
   * skipped. False when the sheet has its «Continue».
   */
  async leaveForgeSheet() {
    const page = this.page;
    const unscored = page.locator(FORGE_SHEET.unscored).first();
    if (await unscored.count()) {
      await unscored.click({ timeout: 3000 }).catch(() => {});
      return true;
    }
    if (await page.locator(FORGE_SHEET.primary).count()) return false;
    // Owner 2026-11-13: a miss with its second chance open holds its solution back; the walk
    // takes «Show the solution», and the sheet then offers «Continue» — or, for a whole
    // line, «Copy the correction» first (#779), which the walk's copy step then fills.
    const reveal = page.locator(FORGE_SHEET.reveal).first();
    if (await reveal.count()) {
      await reveal.click({ timeout: 3000 }).catch(() => {});
      await page.locator(`${FORGE_SHEET.primary}, ${FORGE_REPAIR.open}`).first().waitFor({ timeout: 10000 }).catch(() => {});
      return true;
    }
    const skip = page.locator(FORGE_SHEET.links).filter({ hasText: FORGE_SHEET.skip }).first();
    if (!(await skip.count())) return false;
    await skip.click({ timeout: 3000 }).catch(() => {});
    return true;
  }

  async act(s, kind, state) {
    const page = this.page;
    // La Forge's end («Les règles du jour sont forgées.», or «Terminée en avance» when the
    // séance's time ran out first) offers «Passer l'épreuve», which is not the day's step,
    // and its hand-off home below the fold. A day played to its end takes the day's next
    // step from there (B1 day 2 stood 30 s on it, the first local full walk of 11 Nov).
    if (state.toTheEnd && (await page.locator('.ep-bat-stage').count())) {
      return (await this.nextStep(s)) === 'next';
    }
    if (kind === 'reader') {
      if (process.env.WALK_ART_SET === 'drawn' && this.mouthShapes == null) await this.sampleMouth();
      const next = page.locator('.fr-next:not([disabled])').last();
      if (await next.count()) { await next.click({ timeout: 3000 }).catch(() => {}); return true; }
      return false;
    }
    // Le Montage (the grammar pilot): one thing to tap at a time, then «Try it» as a primary.
    const montageTap = page.locator('.rm-tap').first();
    if (await montageTap.count()) { await montageTap.click({ timeout: 3000 }).catch(() => {}); await sleep(300); return true; }
    // Le Lexique's deck (the day's words step): turn the card, then file it, «I know it»
    // mostly and «Again» every fourth card. Main's season walk stood 10 s on «Lexique —
    // review 0/27» on day 8 (run 43000929857): the walk had no hand for the grades.
    const grade = page.locator(state.itemIndex % 4 === 3 ? LEXIQUE_DECK.again : LEXIQUE_DECK.know).first();
    if (await grade.count()) {
      state.itemIndex += 1;
      await grade.click({ timeout: 3000 }).catch(() => {});
      await sleep(250);
      return true;
    }
    const turn = page.locator(LEXIQUE_DECK.turn).first();
    if (await turn.count()) {
      await turn.click({ timeout: 3000 }).catch(() => {});
      return true;
    }
    if (s.epFeedback.length && (await this.copyForgeCorrection())) return true;
    if (s.epFeedback.length && (await this.answerForgeFollowUp())) return true;
    if (s.epFeedback.length && (await this.leaveForgeSheet())) return true;
    if (s.graded.length && (await this.appealOnce(s))) return true;
    if (s.graded.length || s.epFeedback.length) {
      const prim = page.locator('.av2-graded .av2-btn, .av2-btn--primary:not([disabled])').last();
      if (await prim.count()) { await prim.click({ timeout: 3000 }).catch(() => {}); return true; }
    }
    // WP-113 «Le choix»: a season question answered by tapping a card (it sends at once).
    const card = page.locator('.av2-respond__choices .av2-choice:not([disabled])');
    if (await card.count()) {
      const n = await card.count();
      this.cardsTapped = (this.cardsTapped || 0) + 1;
      await this.shoot('respond-choice');
      await card.nth((this.day + state.itemIndex) % n).click({ timeout: 3000 }).catch(() => {});
      state.itemIndex += 1;
      return true;
    }
    const enabledChoice = page.locator('.av2-choice:not([disabled])');
    if (await enabledChoice.count()) {
      const n = await enabledChoice.count();
      // Package V stage 5: on a day that still owes its appeal, the learner picks the other
      // option, so a miss comes to appeal (the walk's own picks are right on day 1).
      const shift = this.owesAppeal() ? 1 : 0;
      await enabledChoice.nth((this.day + state.itemIndex + shift) % n).click({ timeout: 3000 }).catch(() => {});
      state.itemIndex += 1;
      await sleep(150);
      const check = page.locator('.av2-btn--primary:not([disabled])').first();
      if (await check.count()) await check.click({ timeout: 3000 }).catch(() => {});
      return true;
    }
    // «Qui a dit ça ?»: the faces are cards, not .av2-choice buttons.
    const faces = page.locator('.av2-who-said__card:not([disabled])');
    if (await faces.count()) {
      const n = await faces.count();
      await faces.nth((this.day + state.itemIndex) % n).click({ timeout: 3000 }).catch(() => {});
      state.itemIndex += 1;
      await sleep(150);
      const check = page.locator('.av2-btn--primary:not([disabled])').first();
      if (await check.count()) await check.click({ timeout: 3000 }).catch(() => {});
      return true;
    }
    // La Forge «Trouve l'erreur»: tap a word, type its replacement, Check. Main's 7-day
    // walk stood 10 s on «Trouve l'erreur» at 11/12 of B1 day 3's grammar step
    // (run 42995373157): the walk had no hand for it.
    const spotWords = page.locator(FORGE_SPOT.word);
    if ((await spotWords.count()) && !(await page.locator(FORGE_SPOT.edited).count())) {
      const n = await spotWords.count();
      const word = spotWords.nth((this.day + state.itemIndex) % n);
      state.itemIndex += 1;
      const was = ((await word.innerText().catch(() => '')) || '').trim().toLowerCase();
      await word.click({ timeout: 3000 }).catch(() => {});
      const field = page.locator(FORGE_SPOT.field).first();
      await field.fill(was === 'le' ? 'la' : 'le', { timeout: 3000 }).catch(() => {});
      await field.press('Enter').catch(() => {});
      await sleep(150);
      const check = page.locator('.av2-btn--primary:not([disabled])').first();
      if (await check.count()) await check.click({ timeout: 3000 }).catch(() => {});
      return true;
    }
    const bank = page.locator(WORD_BANK_TILE);
    if (await bank.count()) {
      for (let i = 0; i < 14 && (await bank.count()); i += 1) {
        await bank.first().click({ timeout: 2000 }).catch(() => {});
        await sleep(80);
      }
      const check = page.locator('.av2-btn--primary:not([disabled])').first();
      if (await check.count()) await check.click({ timeout: 3000 }).catch(() => {});
      return true;
    }
    const cards = page.locator('.av2-match__card:not([disabled])');
    if (await cards.count()) {
      // Pairs: the first idle French card, tried against each idle meaning until it
      // is matched (keyed: a wrong pair flashes and returns to idle).
      const french = page.locator('.av2-match__col').nth(0).locator('.av2-match__card[data-state="idle"]');
      const meanings = page.locator('.av2-match__col').nth(1).locator('.av2-match__card[data-state="idle"]');
      for (let round = 0; round < 12 && (await french.count()); round += 1) {
        const before = await french.count();
        const n = await meanings.count();
        let paired = false;
        for (let j = 0; j < n && !paired; j += 1) {
          await french.first().click({ timeout: 1500 }).catch(() => {});
          await meanings.nth(j).click({ timeout: 1500 }).catch(() => {});
          await sleep(600);
          paired = (await french.count()) < before;
        }
        if (!paired) break;
      }
      return true;
    }
    if (s.fieldEnabled) {
      // The same definition as `fieldEnabled`: a graded, read-only gap above the repair field
      // is not the field a learner types into (#285).
      const field = page.locator(TYPEABLE_FIELD).filter({ visible: true }).first();
      const text = kind === 'thread' ? REPLIES[this.replies++ % REPLIES.length] : FREE;
      await this.typeInto(field, text, state);
      const send = page.locator('.av2-btn--primary:not([disabled])').first();
      if (await send.count()) await send.click({ timeout: 3000 }).catch(() => {});
      return true;
    }
    const prim = page.locator('.av2-btn--primary:not([disabled])').first();
    if (await prim.count()) { await prim.click({ timeout: 3000 }).catch(() => {}); return true; }
    return false;
  }

  /** Play one journey from Home to the recap. Returns the kinds seen. */
  async playJourney({ maxSeconds = 240, entry = null, label = '', toTheEnd = false } = {}) {
    const page = this.page;
    const state = { itemIndex: 0, typing: false, readerBox: null, toTheEnd };
    if (!entry) this.timelines.clear();
    if (entry) {
      await page.goto(`${this.stack.web}${entry}`, { waitUntil: 'domcontentloaded' });
      await sleep(2500);
    } else {
      await page.goto(`${this.stack.web}/atelier`, { waitUntil: 'domcontentloaded' });
      // The first cold compile of a page can take a while on a dev server; one reload is allowed.
      const ready = await page.locator('.av2-btn--primary').first().waitFor({ timeout: 45000 }).then(() => true, () => false);
      if (!ready) {
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.locator('.av2-btn--primary').first().waitFor({ timeout: 60000 });
      }
      const home = await snapshot(page);
      this.pageChecks(home, 'home');
      await this.homeChecks();
      await this.shoot('home-before');
      await page.locator('.av2-btn--primary').first().click();
    }

    const t0 = Date.now();
    // WP-111: every line the story put on screen today (reader and thread), so the
    // walk can tell which season page a day served.
    if (!entry) this.dayText = '';
    let lastSig = '';
    let sameFor = 0;
    let shotSig = '';
    const kinds = [];
    while (Date.now() - t0 < maxSeconds * 1000) {
      await sleep(250);
      const s = await snapshot(page);
      // A visit that led out of its page (a finished La Forge séance opens the day's
      // letter) is over: the screen it reached is not one of its drills to check.
      if (entry && !s.url.startsWith('/atelier')) break;
      const kind = this.classify(s);
      const sig = `${kind}|${s.text.slice(0, 160)}|${s.graded.map((g) => g.state).join()}|${s.reader.map((r) => r.text).join()}`;
      this.trackVerdicts(s, kind);
      if (kind === 'reader') this.readerChecks(s, state);
      // The whole screen, not its first 200 characters: on the vertical page a
      // panel's balloons arrive one by one under the same opening text.
      if (!entry && (kind === 'reader' || kind === 'thread') && !this.dayText.includes(s.text)) {
        this.dayText += `\n${s.text}`;
      }
      if (sig !== lastSig) {
        lastSig = sig;
        sameFor = 0;
        this.kindsSeen.add(kind);
        kinds.push(kind);
        this.pageChecks(s, kind);
        await this.stepPass(s, kind, state);
        // #333: a screen that says nobody read the answer prints no verdict beside it.
        if (s.dataCheck.length) {
          const judged = [...s.graded.map((g) => g.state), ...s.epFeedback.map((f) => f.verdict)]
            .filter((state) => state && state !== 'unscored');
          this.findings.check('unread-answer-shows-no-verdict', judged.length === 0, `«${s.dataCheck[0]}» beside a verdict: ${judged.join(', ')}`, this.where({ kind }));
        }
        // With the provider forced down, a reply the scene took as read is the bug itself.
        if (process.env.WALK_PROVIDER_DOWN && s.graded.some((g) => g.state === 'story')) {
          this.findings.check('provider-down-reads-not-checked', false, 'a reply nobody could read was shown as read', this.where({ kind }));
        }
        const verdict = s.graded[0]?.state || s.epFeedback[0]?.verdict;
        if (verdict) {
          this.findings.check('one-verdict-on-screen', s.graded.length + s.epFeedback.length === 1, `${s.graded.length + s.epFeedback.length} verdicts at once`, this.where({ kind }));
          if (verdict === 'wrong') {
            // #282: a miss at phone size covers neither the prompt nor «Compare», and the field
            // holds the words the instruction names. A cameo and the scroll to the repair arrive
            // a moment after the verdict, so the screen is read once more.
            await sleep(700);
            // #665: and, like the card (#319), only once the page says its miss scroll is done:
            // a reading taken while it is still «settling» judged «Compare» on its way.
            if (s.epFeedback.length) await this.settledBox(measureForgeMiss);
            const settled = await snapshot(page);
            for (const check of missLayoutChecks(settled.layout)) {
              this.findings.check(check.name, check.ok, check.detail, this.where({ kind }));
            }
            const gt = (s.graded[0]?.text || '').replace(/Continue|Weiter|Continuer|Not yet|Noch nicht|Pas encore/gi, '').trim();
            this.findings.check('wrong-verdict-shows-the-right-form', gt.length >= 8 || s.frTexts.length > 0, `«Not yet» with no correct form on screen: «${s.text.slice(0, 140)}»`, this.where({ kind }));
            if (s.epFeedback.length) await this.forgeMissInView(kind);
          }
        }
        const shotKey = `${kind}|${verdict || ''}|${kind === 'reader' ? s.reader.map((r) => r.text).join() : s.text.slice(0, 60)}`;
        const isReaderMid = kind === 'reader' && s.text.match(/Panel (\d+) of (\d+)/) && !/Panel 1 of|Panel (\d+) of \1/.test(s.text) && (() => { const m = s.text.match(/Panel (\d+) of (\d+)/); return m[1] !== '1' && m[1] !== m[2]; })();
        if (shotKey !== shotSig && !isReaderMid) {
          shotSig = shotKey;
          await this.shoot(label + kind + (verdict ? `-${verdict}` : ''));
          // The two shots take ~300 ms. A screen that moved on meanwhile (the recap
          // mounting after «awaiting_finish», 8 October 2026: the B1 life's recap was
          // shot, then the stale snapshot's button tapped it away, and the day read
          // as «no recap screen») is classified afresh instead of acted on.
          const after = await snapshot(page);
          if (this.classify(after) !== kind) continue;
        }
      } else sameFor += 1;
      if (toTheEnd) this.markPlayed(s, kind);
      // A day is played to its end, whatever the scene's save timing: «Scène terminée ·
      // Suite : grammaire» is a step of the day, not its recap. The walk takes the next
      // step for as long as the day plan has one, and stops only at /fertig with the day
      // done, or at a recap the server's plan agrees is the last screen (`nextStep`).
      // `toTheEnd` is the daily walk's (walk.mjs); the one-off scripts stop at the recap.
      if (toTheEnd && (kind === 'recap' || kind === 'home-done')) {
        if ((await this.nextStep(s)) === 'next') {
          lastSig = '';
          continue;
        }
        break;
      }
      if (kind === 'recap' || kind === 'home-done') break;
      const acted = await this.act(s, kind, state);
      // 10 s without change is stuck — unless the screen honestly says it is
      // waiting on the server (a cold scene is budgeted at ~20 s, WP-76; several
      // learners generating at once on one walk server take longer): 45 s then.
      if (!acted && sameFor > (s.pending ? 180 : 40) && !entry) {
        this.findings.check('a-way-forward', false, `stuck for ${(sameFor * 0.25).toFixed(0)}s on «${s.text.slice(0, 140)}»${this.refusalNote()}`, this.where({ kind }));
        await this.shoot('stuck');
        break;
      }
      if (entry) {
        // The loop ended by itself (no recap to reach) — but not on an exercise it could
        // not get past. A La Forge visit used to stop here silently in front of a «Build»
        // word bank, and the next day's journey met the same item and failed there.
        // lib/forge-walk.mjs decides which end it is (and is unit-tested).
        const end = forgeVisitEnd(s, sameFor);
        if (end) {
          if (end.stalled) {
            this.findings.check('a-way-forward', false, end.detail, this.where({ kind, entry }));
            await this.shoot('stuck');
          }
          break;
        }
      }
      // The 30 s cap must not undercut the server wait above.
      if (sameFor > (s.pending ? 180 : 120)) {
        this.findings.check('a-way-forward', false, `no change for ${(sameFor * 0.25).toFixed(0)}s on «${s.text.slice(0, 140)}»${this.refusalNote()}`, this.where({ kind }));
        await this.shoot('stuck');
        break;
      }
    }
    this.finishTimelines();
    return kinds;
  }

  /** A new day: the plan it is held to, the steps played, and how it ended. */
  /** A write the server refused this day (4xx), counted: the stuck findings say it. */
  noteRefusal(said, body) {
    this.refusals = this.refusals || new Map();
    const seen = this.refusals.get(said) || { count: 0, body: '' };
    this.refusals.set(said, { count: seen.count + 1, body: String(body || '').replace(/\s+/g, ' ').slice(0, 140) });
  }

  /** « · refused: 409 POST /api/v1/… ×3 («…»)» for the most repeated refusal of the day, or ''. */
  refusalNote() {
    const rows = [...(this.refusals || new Map()).entries()].sort((a, b) => b[1].count - a[1].count);
    if (!rows.length) return '';
    const [said, { count, body }] = rows[0];
    return ` · refused: ${said} ×${count}${body ? ` («${body}»)` : ''}`;
  }

  beginDay(day) {
    this.day = day;
    this.seq = 0;
    this.refusals = new Map();
    this.planAtStart = null;
    this.lastSession = null;
    this.played = new Set();
    this.dayEnd = null;
    this.handOns = 0;
  }

  /** Which step of the day plan this screen belongs to. */
  markPlayed(s, kind) {
    const url = s.url || '';
    if (url.startsWith('/vocabulary/review')) this.played.add('words');
    else if (url.startsWith('/atelier') && /[?&]mode=forge\b/.test(url)) this.played.add('grammar');
    else if (url.startsWith('/atelier') && ['reader', 'thread', 'cast', 'read', 'choice', 'field', 'tiles', 'match', 'dictation', 'rule'].includes(kind)) this.played.add('scene');
  }

  /**
   * At a screen that looks like the end of the day: take the day's next step when one is
   * offered («Suite : grammaire», «Weiter: 20 Wörter», «Next: grammar»), on the screen
   * itself or, when it offers none, on Home, where the server's plan says what is left.
   * 'next' when a step was taken; 'over' when the day is done (/fertig with the day done,
   * or a recap whose plan has nothing left); 'stuck' when the plan has a step and no
   * screen offers it.
   */
  async nextStep(s) {
    const page = this.page;
    if (this.handOns > 8) return 'stuck';
    const handOn = () => page.locator('button:not([disabled]), a').filter({ hasText: HAND_ON });
    if (await handOn().count()) {
      this.handOns += 1;
      await this.shoot('hand-on');
      await handOn().first().click({ timeout: 3000 }).catch(() => {});
      await sleep(800);
      return 'next';
    }
    // Fertig prints nothing until the day is read (`data-fertig="pending"`, #727): read
    // whether the day is done once it has answered, not off the empty first paint.
    if ((s.url || '').startsWith('/fertig')) {
      await page.locator('[data-fertig]:not([data-fertig="pending"])').first().waitFor({ timeout: 15000 }).catch(() => {});
    }
    if ((s.url || '').startsWith('/fertig') && (await page.locator('[data-fertig="done"]').count())) {
      this.played.add('finish');
      this.dayEnd = 'fertig';
      return 'over';
    }
    // The screen offers no next step. Home asks the server again: a scene whose save
    // had not landed when its recap mounted left this screen without its «Suite».
    const today = page
      .waitForResponse((r) => r.url().includes('/daily-journeys/today') && r.request().method() === 'GET', { timeout: 30000 })
      .then((r) => r.json())
      // A body the page navigated away from cannot be read; the listener's copy stands in.
      .catch(() => null);
    await page.goto(`${this.stack.web}/atelier`, { waitUntil: 'domcontentloaded' });
    const body = await today;
    await sleep(1200);
    const session = (body && body.session) || this.lastSession;
    if (!session || session.done) {
      this.played.add('finish');
      this.dayEnd = session ? 'recap' : 'recap-no-plan';
      return 'over';
    }
    const homeNext = page.locator('[data-session-next] .av2-btn--primary:not([disabled])');
    await homeNext.first().waitFor({ timeout: 15000 }).catch(() => {});
    if (await homeNext.count()) {
      this.handOns += 1;
      await this.shoot('home-next');
      await homeNext.first().click({ timeout: 3000 }).catch(() => {});
      await sleep(800);
      return 'next';
    }
    // Home itself starts the day's first open step: its primary button (the scene).
    this.findings.check('a-way-forward', false, `the day plan has «${session.next_kind}» left and no screen offers it`, this.where({ kind: 'home' }));
    await this.shoot('stuck');
    return 'stuck';
  }

  /** WP-109: the four places in order, and Home headlining today's episode. */
  async homeChecks() {
    const page = this.page;
    const w = this.where({ kind: 'home' });
    const tabs = await page.locator('nav.phone-product-nav a, .phone-product-nav a').allInnerTexts().catch(() => []);
    const labels = tabs.map((text) => text.replace(/\s+/g, ' ').trim()).filter(Boolean);
    this.findings.check('tabs-la-une-feuilleton-courrier-cahier',
      labels.join(' · ') === 'La Une · Feuilleton · Courrier · Cahier',
      `tabs read «${labels.join(' · ')}»`, w);
    if (this.day >= 2) {
      const card = (await page.locator('.journey-today-card').first().innerText().catch(() => '')) || '';
      this.findings.check('home-headlines-the-episode', /Nº\s*\d+/.test(card),
        `no episode number on Home's card: «${card.replace(/\s+/g, ' ').slice(0, 120)}»`, w);
    }
  }

  /**
   * WP-109: one tap from the Feuilleton reaches today's episode — the day starts
   * (or resumes) in the session. Returns whether it did.
   */
  async enterFromFeuilleton() {
    const page = this.page;
    const w = this.where({ kind: 'feuilleton-today' });
    await page.goto(`${this.stack.web}/graphic-novel`, { waitUntil: 'domcontentloaded' });
    const link = page.locator('[data-today-episode] a').first();
    const shown = await link.waitFor({ timeout: 20000 }).then(() => true, () => false);
    this.findings.check('feuilleton-opens-on-today', shown, 'no «today» card on the Feuilleton', w);
    if (!shown) return false;
    await this.shoot('feuilleton-today');
    await link.click();
    const reached = await page
      .waitForFunction(
        () => location.pathname.startsWith('/atelier')
          && /(Step \d+ of \d+|Schritt \d+ von \d+|Étape \d+ sur \d+)/.test(document.body.innerText || ''),
        null,
        { timeout: 60000 },
      )
      .then(() => true, () => false);
    this.findings.check('feuilleton-today-in-one-tap', reached, 'one tap on today’s card did not open the day', w);
    if (reached) await this.shoot('feuilleton-today-opened');
    return reached;
  }

  /**
   * WP-110: the day just played, re-read from the Feuilleton as one page — every
   * panel shot, the learner's own line looked for as a balloon, the page read to its
   * «À suivre…». Returns what was seen.
   */
  async readThePage() {
    const page = this.page;
    await page.goto(`${this.stack.web}/graphic-novel`, { waitUntil: 'domcontentloaded' });
    await page.locator('a[data-planche]').first().waitFor({ timeout: 20000 });
    const planches = await page.locator('a[data-planche]').evaluateAll((nodes) =>
      nodes.map((n) => ({ key: n.getAttribute('data-planche') || '', href: n.getAttribute('href') || '' })),
    );
    const latest = planches.sort((a, b) => (a.key < b.key ? 1 : -1))[0];
    await page.goto(`${this.stack.web}${latest.href}`, { waitUntil: 'domcontentloaded' });
    const stage = page.locator('.fr-stage');
    await stage.first().waitFor({ timeout: 20000 });
    await sleep(800);
    // An authored stand-in day (the café fallback) has no engine page: it keeps
    // its plain panels and the reply box under them.
    const authored = (await page.locator('.fa-day[data-authored]').count()) > 0;
    const seen = { movements: [], you: [], aSuivre: false, panels: 0, castPanels: 0, authored, replyBox: (await page.locator('[data-reply]').count()) > 0 };
    for (let i = 0; i < 40; i += 1) {
      // WP-115b: once a day, a word a character says is kept («Garder»), as a learner
      // would — so the drill has a word from the story to bring back in its own line.
      // A French-native walker is never offered «Garder» (the core lexicon glosses in
      // English and German): trying meant 4 s × 8 words on every panel, minutes a page.
      if (this.lang !== 'fr' && !this.keptToday && (await page.locator(CHARACTER_WORDS).count())) {
        this.keptToday = await this.keepAWord();
      }
      const movement = (await stage.getAttribute('data-movement').catch(() => null)) || (await stage.getAttribute('data-kind'));
      seen.movements.push(movement);
      seen.panels += 1;
      // WP-144: the vertical page draws the learner's line as its own docked balloon
      // (or a sheet row); the list reader as a .fr-bubble. Both carry data-you.
      for (const text of await page.locator('.fr-bubble[data-you], [data-you="true"]').allInnerTexts()) seen.you.push(text.replace(/\s+/g, ' ').trim());
      if (await page.locator('[data-a-suivre]').count()) seen.aSuivre = true;
      // WP-116: in the drawn set the people stand on the plate.
      if (await page.locator('.fr-stage .cast-stage__figure').count()) seen.castPanels += 1;
      await this.shoot(`page-${movement}`);
      const position = (await stage.getAttribute('aria-label')) || '';
      const [, at, of] = position.match(/(\d+)\D+(\d+)/) || [];
      if (!at || Number(at) >= Number(of)) break;
      // The reader pages with the arrow keys (its own shortcut); the day view's nav
      // row can sit under the phone's tab bar.
      await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
      await page.keyboard.press('ArrowRight');
      await sleep(500);
    }
    return seen;
  }

  /** WP-115b: tap a word in a character's line and keep it; true when kept. */
  async keepAWord() {
    const page = this.page;
    const words = page.locator(CHARACTER_WORDS);
    const count = Math.min(await words.count(), 8);
    for (let i = count - 1; i >= 0; i -= 1) {
      const text = ((await words.nth(i).innerText().catch(() => '')) || '').trim();
      if (text.length < 4) continue;
      await words.nth(i).click().catch(() => {});
      const keep = page.locator('.fr-keep-btn');
      const offered = await keep.waitFor({ timeout: 4000 }).then(() => true, () => false);
      let kept = false;
      if (offered) {
        // Kept means the server stored it: a refused keep (422, no gloss in the
        // learner's language) is not a kept word, and the next word is tried.
        const stored = page
          .waitForResponse((r) => r.url().includes('/vocabulary/keep') && r.request().method() === 'POST', { timeout: 8000 })
          .then(async (r) => {
            if (!r.ok()) return false;
            const body = await r.json().catch(() => null);
            if (body && Number.isInteger(body.word_id)) (this.keptWordIds ||= []).push(body.word_id);
            return true;
          }, () => false);
        await keep.click();
        kept = await stored;
        if (kept) (this.keptWords ||= []).push(text);
        await sleep(1200);
        await this.shoot('kept-word');
      }
      await page.keyboard.press('Escape').catch(() => {});
      await page.locator('.fr-scrim').click({ timeout: 1000 }).catch(() => {});
      await sleep(300);
      if (kept) return true;
    }
    return false;
  }

  async visit(routePath, label) {
    const page = this.page;
    await page.goto(`${this.stack.web}${routePath}`, { waitUntil: 'domcontentloaded' });
    await sleep(1800);
    const s = await snapshot(page);
    this.pageChecks(s, label);
    this.findings.check('page-has-content', s.text.length > 40, `«${s.text.slice(0, 80)}»`, this.where({ kind: label }));
    await this.shoot(label);
    return s;
  }
}
