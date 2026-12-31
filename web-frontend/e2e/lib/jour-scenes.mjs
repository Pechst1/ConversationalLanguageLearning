// Plays a scene that moves (components/jour/mouvement) through the screen, at whatever level the day has it:
// looks out of the window, follows a way and tells one, sends everybody to their place.

/** `regles`: what the scenes are made of, as the app has it (`readScript`). `ecrire` and `go`: the hands of the walk (`playDay`). */
export async function bouger(page, step, { regles, ecrire, onScreen = async () => {}, budgetMs = 120000 }) {
  const { chemin, marche, nameOf } = regles;
  const until = Date.now() + budgetMs;
  const { width } = page.viewportSize();
  const log = [];
  const box = (locator) => locator.first().boundingBox({ timeout: 80 }).catch(() => null);
  /** Taps the talking away until this can be used; a scene that is over has nothing more to ask. */
  const attendre = async (selector) => {
    while (Date.now() < until) {
      if (await page.locator(selector).count()) return;
      if (!(await page.locator('.mv').count())) throw new Error(`the scene was over before «${selector}»`);
      await page.mouse.click(width / 2, 90).catch(() => {});
      await page.waitForTimeout(90);
    }
    throw new Error(`the scene never showed «${selector}»`);
  };
  /** With reduced motion the street goes on by a button. */
  const plusLoin = async () => { await page.locator('.mv-doux').click({ timeout: 250 }).catch(() => {}); await page.waitForTimeout(60); };
  const poser = async (mots) => {
    await attendre('.mv-cases .mv-mot:not([disabled])');
    await page.waitForTimeout(150);
    for (const [i, fr] of mots.entries()) await page.locator('.mv-rang').nth(i).locator('button', { has: page.getByText(fr, { exact: true }) }).click({ timeout: 2000 });
    await onScreen('scene-pieces', log.length);
    await page.locator('.mv .jr-go').click({ timeout: 2000 });
    log.push({ kind: 'scene', text: mots.join(' ') });
    await page.waitForTimeout(250);
  };
  const dire = async (fr) => {
    await attendre('.mv-ecrire .jr-champ:not([disabled]), .mv-ecrire .jr-link');
    await page.waitForTimeout(250);
    if (!(await page.locator('.mv-ecrire .jr-champ').count())) await page.locator('.mv-ecrire .jr-link').first().click({ timeout: 2000 });
    await ecrire(fr);
    await onScreen('scene-free', log.length);
    await page.locator('.mv-ecrire .jr-go, .mv-ecrire .jr-cl__go').first().click({ timeout: 2000 });
    log.push({ kind: 'scene', text: fr });
    await page.waitForTimeout(250);
  };

  if (step.do === 'trajet') {
    for (const tour of step.trajet.tours) {
      if (tour.quoi === 'dire') await poser(tour.ok.map((id, i) => tour.cases[i].find((m) => m.id === id).fr));
      else if (tour.quoi === 'raconter') await dire(tour.modele.fr);
      else {
        const vu = tour.quoi === 'trouver';
        const what = vu ? page.locator(`.mv-vu[data-vu="${tour.ok}"]:not([disabled])`) : page.locator(`.mv-bloc[data-bloc="${tour.ok}"]`);
        await attendre(vu ? '.mv-vu:not([disabled])' : '.mv-stop:not([disabled])');
        for (;;) {
          if (Date.now() > until) throw new Error(`«${tour.ok}» never came past`);
          const b = await box(what);
          if (b && (vu ? b.x > 4 && b.x + b.width < width - 4 : Math.abs(b.x + b.width / 2 - width / 2) < 90)) {
            await onScreen(vu ? 'scene-look' : 'scene-stop', log.length);
            if (vu) await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); else await page.locator('.mv-stop').click({ timeout: 1000 });
            log.push({ kind: 'scene', text: tour.ok });
            await page.waitForTimeout(400);
            break;
          }
          await plusLoin();
        }
      }
    }
  } else if (step.do === 'chemin') {
    const c = step.chemin;
    let at = c.depart;
    for (const s of c.suivre) {
      await attendre('.mv-lieu:not([disabled])');
      await onScreen('scene-follow', log.length);
      await page.locator(`.mv-lieu[data-lieu="${s.ok}"]`).click({ timeout: 2000 });
      log.push({ kind: 'scene', text: s.ok });
      at = s.ordres.reduce((o, ordre) => chemin.execute(c.plan, o, ordre).fin, at);
      await page.waitForTimeout(300);
    }
    const way = chemin.route(c.plan, at, c.but, c.reperes, Boolean(c.libre));
    if (c.libre) await dire(chemin.ditTout(way));
    else for (const o of way) await poser([chemin.DIT_VA[o.va], ...(o.repere ? [chemin.ditRepere(o.va, o.repere)] : [])]);
  } else {
    const m = step.marche;
    for (const tour of m.tours) {
      const [verbe, place] = tour.ok[0];
      const w = marche.voisin(place, m.pres);
      const cote = w ? nameOf(w) : '';
      if (m.libre) await dire(marche.phrase(nameOf(tour.who), { verbe, place }, cote)); else await poser([marche.VERBES[verbe], marche.ditPlace(place, cote)]);
    }
    await attendre('.mv-photo');
    await page.waitForTimeout(400);
    await onScreen('scene-photo', log.length);
  }
  // to the end of it, and out
  while (await page.locator('.mv').count()) {
    if (Date.now() > until) throw new Error('the scene does not end');
    const go = page.locator('.mv-photo .jr-go, .mv .jr-go:not([disabled])');
    if (await go.count()) await go.first().click({ timeout: 500 }).catch(() => {}); else await page.mouse.click(width / 2, 90).catch(() => {});
    await page.waitForTimeout(90);
  }
  if (!log.length) throw new Error('nothing was asked in the scene');
  return log;
}
