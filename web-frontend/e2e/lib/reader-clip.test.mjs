// node --test e2e/lib/reader-clip.test.mjs
//
// #1205 on the walk's side: the clip checks of the story reader's vertical page, on the
// numbers the browser measured for «Huit heures», panel 4, at 375x812.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { readerClipChecks } from './reader-clip.mjs';

const byName = (clip) => Object.fromEntries(readerClipChecks(clip).map((check) => [check.name, check]));

// The journey after the fix: the panel ends where the nav begins; the docked line fits.
const CLEAN = {
  panel: { top: 80, bottom: 684, height: 604 },
  minHeight: 380,
  navTop: 684,
  navText: 'Suivant',
  dock: { clientHeight: 141, scrollTop: 0, shownBottom: 127, cue: false, lastText: 'Margaux Marchand part, Solvel achète… Propre.' },
};

test('a clean reader passes every check it has the parts for', () => {
  const checks = byName(CLEAN);
  assert.deepEqual(Object.keys(checks).sort(), ['reader-panel-clear-of-the-nav', 'reader-sheet-cues-hidden-text']);
  assert.ok(Object.values(checks).every((check) => check.ok));
});

test('a panel running under the pinned nav is named (the stylesheet’s guess, before #1205)', () => {
  const checks = byName({ ...CLEAN, panel: { top: 80, bottom: 700, height: 620 } });
  assert.equal(checks['reader-panel-clear-of-the-nav'].ok, false);
  assert.match(checks['reader-panel-clear-of-the-nav'].detail, /16 px under the pinned nav/);
  // The archive's replay: the nav stands on the tab bar, the panel's whole sheet behind it.
  assert.equal(byName({ ...CLEAN, panel: { top: 134, bottom: 754, height: 620 }, navTop: 592 })['reader-panel-clear-of-the-nav'].ok, false);
});

test('a docked sheet that cuts a line is named unless it shows its «more» cue', () => {
  const cut = { clientHeight: 119, scrollTop: 0, shownBottom: 141, cue: false, lastText: 'Margaux Je signe ? …' };
  assert.equal(byName({ ...CLEAN, dock: cut })['reader-sheet-cues-hidden-text'].ok, false);
  assert.equal(byName({ ...CLEAN, dock: { ...cut, cue: true } })['reader-sheet-cues-hidden-text'].ok, true);
  // Scrolled to its end: nothing hidden, no cue needed.
  assert.equal(byName({ ...CLEAN, dock: { ...cut, scrollTop: 22 } })['reader-sheet-cues-hidden-text'].ok, true);
});

test('off the vertical page, and on a screen below the panel’s floor, nothing is judged', () => {
  assert.deepEqual(readerClipChecks(null), []);
  const short = byName({ ...CLEAN, panel: { top: 80, bottom: 460, height: 380 }, navTop: 300, dock: null });
  assert.deepEqual(Object.keys(short), []);
  // The list reader's nav is not pinned: no panel-vs-nav check.
  assert.deepEqual(Object.keys(byName({ ...CLEAN, navTop: null, dock: null })), []);
});
