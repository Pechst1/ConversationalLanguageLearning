// A screen-reading driver for the daily journey: it looks at what is on the phone-sized
// page, decides what a learner would do next, does it, and records every distinct screen.

/**
 * The one definition of «a field a learner can type into»: enabled and not read-only.
 * A graded answer stays on a miss screen read-only (a «Tape la forme» gap after its
 * verdict) above the repair field. #285: the walk asked «is there a field?» with this
 * predicate (fieldEnabled) but clicked the first field matching a looser one (not
 * disabled), so it clicked the graded gap, typed into nothing, and reported that focus
 * had landed on «Tipp die fehlende Form ein.».
 */
export const TYPEABLE_FIELD = 'textarea:not([disabled]):not([readonly]), input[type=text]:not([disabled]):not([readonly])';

/**
 * The one definition of «a word a learner can tap into the line»: an idle tile of a word
 * bank. Every bank on every surface is the system's `av2-tiles__bank` (the journey's
 * WordTiles, La Forge's EpTypecase and EpCase), so this one selector reaches them all.
 * The walk used to stand still on a La Forge «Build» item: its bank was a page-drawn
 * `ep-typecase` div this selector did not match (the guard:
 * components/epreuve/forge-word-bank-walk.test.js).
 */
export const WORD_BANK_TILE = '.av2-tiles__bank button.av2-tile:not([disabled])';

/**
 * La Forge «Copy the correction»: after a miss on a whole line the way on is the corrected
 * line, retyped, then «Compare» (components/epreuve/Epreuve.tsx EpRepair); «Continue»
 * waits for it. The correction to copy is the line printed in the card above
 * (EpLineFix). Checked against those components by
 * components/epreuve/forge-word-bank-walk.test.js.
 */
export const FORGE_REPAIR = {
  open: '.ep-repair:not([data-status="ok"])',
  field: 'input.ep-repair__input:not([disabled])',
  submit: 'button.ep-repair__submit:not([disabled])',
  correction: '.ep-galley .ep-linefix__new',
};

/**
 * La Forge «Trouve l'erreur» / «Ta phrase» (components/epreuve/ForgeDrills.tsx ForgeSpot):
 * the sentence's words are buttons; a tapped word opens in a field that holds it, and
 * what is typed replaces it. Checked against the component by
 * components/epreuve/forge-word-bank-walk.test.js.
 */
export const FORGE_SPOT = {
  word: 'button.forge-spot__word:not([disabled])',
  edited: 'button.forge-spot__word[data-edited="true"]',
  field: 'input.forge-spot__input',
};

/**
 * La Forge «Correct the sentence» (components/epreuve/ForgeFollowUp.tsx): after a right
 * «Needs fixing» the learner corrects the sentence, with tiles or in a field, and checks
 * it with the follow-up's own button; the verdict sheet's «Continue» waits for it.
 */
export const FORGE_FOLLOW = {
  open: '.ep-follow[data-outcome="open"]',
  quote: '.ep-follow__quote',
  field: 'textarea.ep-follow__input',
  check: '.ep-follow__actions button.ep-bar:not([disabled])',
};

/**
 * La Forge's verdict sheet (pages/atelier.tsx) when it has no «Continue»: an answer
 * saved but not checked («Skip without a check», `data-verdict="unscored"`), or a line
 * to rewrite that the walk cannot fix («Skip this exercise», under «Try the line
 * again»). The skip labels are epreuve-copy.ts's `skip`, in the three languages.
 */
export const FORGE_SHEET = {
  unscored: '.ep-feedback[data-verdict="unscored"] button.ep-bar:not([disabled])',
  primary: '.ep-feedback button.ep-bar.av2-btn--primary:not([disabled])',
  links: '.ep-feedback .ep-fb-links button',
  skip: /^\s*(Skip this exercise|Passer cet exercice|Übung überspringen)\s*$/,
  /**
   * Owner 2026-11-13: a miss with a second chance shows no solution and no «Continue»
   * (`data-solution="withheld"`); «Show the solution» spends the chance and brings both.
   */
  withheld: '.ep-feedback[data-solution="withheld"]',
  reveal: '.ep-feedback .ep-fb-links button[data-action="reveal"]:not([disabled])',
};

/**
 * Le Lexique's review deck (pages/vocabulary/review.tsx), where the day's words step
 * lands: a card is turned («Show the answer», `.lx-turn`), then filed with «Again» or
 * «I know it». Checked against the page by e2e/lib/lexique-deck-walk.test.mjs.
 */
export const LEXIQUE_DECK = {
  turn: 'button.lx-turn:not([disabled])',
  again: 'button.lx-rate--again:not([disabled])',
  know: 'button.lx-rate--know:not([disabled])',
};

/** What :data:`SNAPSHOT_FN` reads the page with (Playwright hands a page function one argument). */
export const SNAPSHOT_ARGS = { typeable: TYPEABLE_FIELD, wordBankTile: WORD_BANK_TILE };

export const SNAPSHOT_FN = ({ typeable, wordBankTile }) => {
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
  };
  const q = (sel) => [...document.querySelectorAll(sel)].filter(vis);
  const buttons = q('button, a[role=button], [role=button]').map((el) => ({
    text: (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' '),
    cls: el.className && el.className.toString ? el.className.toString() : '',
    disabled: !!el.disabled || el.getAttribute('aria-disabled') === 'true',
    y: Math.round(el.getBoundingClientRect().top),
    h: Math.round(el.getBoundingClientRect().height),
  }));
  const frOnly = (root) => {
    const clone = root.cloneNode(true);
    clone.querySelectorAll('[lang=fr], script, style').forEach((n) => n.remove());
    return (clone.innerText || '').replace(/\s+/g, ' ').trim();
  };
  const main = document.querySelector('main') || document.body;
  // R4 (owner, 18–19 Nov 2026): an explanation is in the learner's mother tongue from B1 and
  // is marked with its `lang`. Each outermost marked non-French element (and its text, as
  // `nonFrText` reads it) is listed, so the walk can set aside only the walker's own language.
  const marked = [...main.querySelectorAll('[lang]')]
    .filter((el) => {
      const code = (el.getAttribute('lang') || '').toLowerCase().split('-')[0];
      if (!code || code === 'fr') return false;
      const outer = el.parentElement && el.parentElement.closest('[lang]');
      return !(outer && main.contains(outer));
    })
    .map((el) => ({
      lang: (el.getAttribute('lang') || '').toLowerCase().split('-')[0],
      text: frOnly(el),
    }))
    .filter((item) => item.text);
  return {
    url: location.pathname + location.search,
    text: (main.innerText || '').replace(/\s+/g, ' ').trim(),
    nonFrText: frOnly(main),
    marked,
    buttons,
    choices: q('.av2-choice').length,
    whoSaid: q('.av2-who-said__card').length,
    tiles: q('.av2-tiles__bank button.av2-tile, .av2-tiles__bank .av2-tile:not(.av2-tile--mould)').length,
    tappableTiles: q(wordBankTile).length,
    // An exercise of La Forge is on screen (its drill, or «Correct the sentence» under a verdict).
    forgeExercise: q('.ep-exercise').length > 0,
    tilesBox: q('.av2-tiles').length,
    textarea: q('textarea, input[type=text], input:not([type])').length,
    dictation: q('.av2-dictation, [data-step=dictation]').length,
    match: q('.av2-match__card').length,
    goal: q('[data-goal]').map((n) => n.innerText.trim()),
    bodyLg: q('.av2-body--lg').map((n) => n.innerText.trim()),
    // Owner 2026-11-13: a scene prompt says its situation and instruction as quiet sans
    // prose (components/epreuve/Epreuve.tsx EpScenePrompt), not as a headline and cue.
    scene: q('.ep-prompt--scene .ep-situation, .ep-prompt--scene .ep-instruction, .ep-prompt--scene .ep-cue').map((n) => n.innerText.trim()),
    headline: q('.av2-headline').map((n) => n.innerText.trim()),
    stepLabel: (q('.av2-label')[0] || {}).innerText || '',
    // The journey step on screen (JourneySession's header), for the verdict timeline.
    stepId: (document.querySelector('[data-step-id]') || { getAttribute: () => null }).getAttribute('data-step-id'),
    dataStep: q('[data-step]').map((n) => n.getAttribute('data-step')),
    graded: q('.av2-graded').map((n) => ({ state: n.getAttribute('data-state'), text: n.innerText.trim() })),
    // #333: every line that says nobody read an answer carries its state.
    dataCheck: q('[data-check]').map((n) => n.getAttribute('data-check')),
    connection: q('.journey-connection').map((n) => n.getAttribute('data-state')),
    // #794: every sentence the app says about the connection carries this marker
    // (lib/connection-banner.ts). The walk reads it, never the screen's prose.
    connectionBanners: q('[data-connection-banner]').map((n) => n.getAttribute('data-connection-banner')),
    dataStates: q('[data-state]').map((n) => n.getAttribute('data-state')),
    reader: q('.fr-next').map((n) => {
      const r = n.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), disabled: !!n.disabled, text: n.innerText.trim() };
    }),
    thread: q('.av2-step--thread').length,
    recap: document.querySelectorAll('.journey-recap, .av2-reward').length,
    castIntro: q('.cast-intro__member').length,
    // Home once the day is done («Done for today» / «Fini pour aujourd'hui» / «Für heute»),
    // and /fertig in every language (its title is «Fertig für heute» even while a step is
    // left: the walk's `nextStep` reads `data-fertig` to tell the day's end from a stop).
    homeDone: location.pathname.startsWith('/fertig') || (/^\/atelier/.test(location.pathname) && /Done for today|Fini pour aujourd|Journée bouclée|Fertig für heute|Für heute (fertig|geschafft|erledigt)/i.test((document.querySelector('main') || document.body).innerText || '')),
    forgeStep: q('[data-step=forge]').length,
    // #954: a La Forge item's head, whether it is a rule check's (its épreuve eyebrow), and
    // the rule check's result line («3 von 3 richtig, …»), for `rule-check-tally-matches-its-items`.
    forgeHead: q('.forge-head').length,
    testOut: q('.forge-head__eyebrow').length > 0,
    forgeResult: (q('.forge-result__sub')[0] || {}).innerText || '',
    // A request the screen says is in flight (Action's `pending`: disabled,
    // aria-busy, «La scène se prépare…»): waiting, not stuck.
    pending: document.querySelector('[data-pending="true"], [aria-busy="true"]') !== null,
    epFeedback: q('.ep-feedback').map((n) => ({ verdict: n.getAttribute('data-verdict'), text: n.innerText.trim() })),
    frTexts: q('[lang=fr]').map((n) => n.innerText.trim()).filter(Boolean),
    threadCue: (q('.av2-thread__cue')[0] || {}).innerText || '',
    fieldEnabled: q(typeable).length > 0,
    // #282: the miss screen's geometry, for the layout checks (e2e/lib/miss-layout.mjs).
    layout: (() => {
      const box = (n) => {
        const r = n.getBoundingClientRect();
        return { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom) };
      };
      return {
        height: window.innerHeight,
        exercise: q('.ep-exercise').map(box),
        bubbles: q('.cameo-bubble').map(box),
        sheet: q('.ep-foot').map(box),
        compare: q('.ep-repair__submit').map(box),
        gaps: q('.ep-parts__gap').map((n) => n.value),
        hints: q('.ep-repair-hint').map((n) => n.innerText.trim()),
        // #381: each repair on screen («ok» once accepted) and the «Not yet» bands under them.
        repairs: q('.ep-repair').map((n) => n.getAttribute('data-status') || 'open'),
        failBands: q('.ep-feedback .ep-verdict[data-tone="wrong"]').length,
        // #665: whether the page's miss scroll was done when this was read (lib/keep-above-sheet.ts).
        scroll: (q('.ep-feedback[data-verdict="wrong"]')[0] || { getAttribute: () => null }).getAttribute('data-scroll'),
      };
    })(),
    // #1205: the vertical page's foot, for the clip checks (e2e/lib/reader-clip.mjs).
    readerClip: (() => {
      const panel = document.querySelector('.vp-panel[data-laid-out="true"]');
      if (!panel) return null;
      const nav = document.querySelector('.fr-reader[data-story] .fr-nav');
      const pinned = nav && getComputedStyle(nav).position === 'fixed';
      const p = panel.getBoundingClientRect();
      const sheet = panel.querySelector('.vp-sheet[data-sheet="dock"]');
      let dock = null;
      if (sheet) {
        const rows = [...sheet.querySelectorAll('.vp-sheet__row[data-shown="true"]')];
        const last = rows[rows.length - 1];
        const cue = panel.querySelector('[data-sheet-more]');
        dock = {
          clientHeight: sheet.clientHeight,
          scrollTop: Math.round(sheet.scrollTop),
          shownBottom: last ? last.offsetTop + last.offsetHeight : 0,
          cue: Boolean(cue && vis(cue)),
          lastText: last ? (last.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 140) : '',
        };
      }
      return {
        panel: { top: Math.round(p.top), bottom: Math.round(p.bottom), height: Math.round(p.height) },
        minHeight: parseFloat(getComputedStyle(panel).minHeight) || 0,
        navTop: pinned ? Math.round(nav.getBoundingClientRect().top) : null,
        navText: pinned ? (nav.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40) : '',
        dock,
      };
    })(),
    theme: document.documentElement.getAttribute('data-theme'),
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
  };
};

export async function snapshot(page) {
  // GENTLE-ONBOARDING: a learner reads a first-time note («Zum ersten Mal») and taps
  // it away, so the note never reads as part of the question under it.
  const note = page.locator('[data-first-step] .first-sticker__ok');
  if (await note.count()) await note.first().click().catch(() => {});
  return page.evaluate(SNAPSHOT_FN, SNAPSHOT_ARGS);
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
