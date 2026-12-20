// #1205 · what the story reader's vertical page must not do at phone size, read from the
// walk's snapshot (`readerClip` in driver.mjs). Pure, so the node suite, the fixture test
// (e2e/reader-clip.mjs) and the 7-day walk share one definition.
//
//   reader-panel-clear-of-the-nav   the panel (its balloons, its docked sheet, the learner's
//                                   line) ends where the pinned nav begins, not under it
//   reader-sheet-cues-hidden-text   a docked sheet that cuts a line it shows carries a visible
//                                   «more» cue ([data-sheet-more]); scrolled to its end, none
//
// Live walk 4 Dec (375x812, «Huit heures», panel 4): Margaux's longest line stopped after
// three lines at «Je ferme le 7. Et» under the nav's fade, with nothing to say it went on.

/** `[{ name, ok, detail }]` for every check the screen has the parts for; empty off the vertical page. */
export function readerClipChecks(clip) {
  if (!clip || !clip.panel) return [];
  const checks = [];
  // A screen too short for the panel's floor (380 px) scrolls the page instead; not judged here.
  if (clip.navTop !== null && clip.navTop !== undefined && clip.panel.height > clip.minHeight + 1) {
    checks.push({
      name: 'reader-panel-clear-of-the-nav',
      ok: clip.panel.bottom <= clip.navTop + 1,
      detail: `the panel ends at ${clip.panel.bottom}, ${clip.panel.bottom - clip.navTop} px under the pinned nav (it starts at ${clip.navTop}): its foot is behind «${clip.navText || 'the nav'}»`,
    });
  }
  const dock = clip.dock;
  if (dock) {
    const hides = dock.shownBottom > dock.scrollTop + dock.clientHeight + 1;
    checks.push({
      name: 'reader-sheet-cues-hidden-text',
      ok: !hides || dock.cue,
      detail: `the docked sheet shows ${dock.clientHeight} px of ${dock.shownBottom} px (scrolled ${dock.scrollTop}) with no «more» cue: «${dock.lastText}»`,
    });
  }
  return checks;
}
