// Plays a scene of the cabinet (components/jour/cabinet) through the screen: looks things up in the picture, walks
// through Paris, buys nails, stamps what people claim. Every kind of question is got wrong once if `miss` says so.

/** `ecrire`: the hands of the walk (`playDay`). Resolves with what was asked. */
export async function jouerPiece(page, piece, { lang, ecrire, miss = () => false, onScreen = async () => {}, from = 0, budgetMs = 120000 }) {
  const until = Date.now() + budgetMs;
  const scene = page.locator('.mv');
  const panel = page.locator('.mv-panneau');
  // another scene may follow at once: it is this one that has to end
  const last = await scene.elementHandle({ timeout: 2000 }).catch(() => null);
  const log = [];
  const note = (text, wrong) => log.push({ kind: `theme-${piece.genre}`, text, wrong });
  const wait = (ms) => page.waitForTimeout(ms);
  /** Taps the talking away until this can be used. */
  const attendre = async (selector) => {
    while (Date.now() < until) {
      if (await page.locator(selector).count()) return;
      if (!(await scene.count())) throw new Error(`the scene was over before «${selector}»`);
      if (!(await panel.getAttribute('data-tache', { timeout: 300 }).catch(() => null))) { await onScreen('theme-line', from + log.length); await page.mouse.click(195, 130).catch(() => {}); }
      await wait(70);
    }
    throw new Error(`the scene never showed «${selector}»`);
  };
  const tache = (quoi) => attendre(`.mv-panneau[data-tache="${quoi}"]`);
  const press = (l) => l.first().click({ timeout: 2500 });
  const plain = (s) => String(s).replace(/'/g, '’').replace(/\s+/g, ' ').trim();
  const exactly = (s) => new RegExp(`^${plain(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s')}$`, 'i');
  const shot = async (what) => { await wait(260); await onScreen(`theme-${what}`, from + log.length); };
  const poser = async (ids) => {
    await attendre('.mv-cases .mv-mot:not([disabled])');
    await wait(120);
    for (const [i, fr] of ids.entries()) await press(page.locator('.mv-rang').nth(i).locator('button', { has: page.getByText(exactly(fr)) }));
    await shot('cases');
    await press(page.locator('.mv-panneau .jr-go'));
    await wait(150);
  };
  const dire = async (fr) => {
    await attendre('.mv-ecrire .jr-champ:not([disabled]), .mv-ecrire .jr-link');
    await wait(200);
    await onScreen('theme-ecris', from + log.length);
    if (!(await page.locator('.mv-ecrire .jr-champ').count())) await press(page.locator('.mv-ecrire .jr-link').first());
    await ecrire(fr);
    await press(page.locator('.mv-ecrire .jr-go, .mv-ecrire .jr-cl__go'));
    await wait(150);
  };
  /** The place is brought onto the glass with the finger, and then touched. */
  const toucher = async (id) => {
    const e = piece.endroits[id];
    await attendre('.cb-tableau[data-actif] .cb-endroit');
    await wait(1800);
    const el = page.locator(`.cb-endroit[aria-label="${e.nom[lang]}"]`);
    const stage = await page.locator('.cb-tableau').boundingBox();
    for (let i = 0; i < 14; i += 1) {
      const b = await el.boundingBox();
      const c = [b.x + b.width / 2, b.y + b.height / 2];
      const dx = c[0] < stage.x + 24 ? 90 : c[0] > stage.x + stage.width - 24 ? -90 : 0;
      const dy = c[1] < stage.y + 50 ? 60 : c[1] > stage.y + stage.height - 50 ? -60 : 0;
      if (!dx && !dy) {
        // a page is read, so its line has to be long enough to read and a thing large enough for a finger
        if (Math.max(b.width, b.height) < 30) throw new Error(`«${id}» is ${Math.round(b.width)}×${Math.round(b.height)} on the glass`);
        await page.mouse.click(...c);
        return;
      }
      const m = [stage.x + stage.width / 2, stage.y + stage.height / 2];
      await page.mouse.move(...m); await page.mouse.down(); await page.mouse.move(m[0] + dx / 2, m[1] + dy / 2); await page.mouse.move(m[0] + dx, m[1] + dy); await page.mouse.up();
      await wait(60);
    }
    throw new Error(`«${id}» cannot be brought onto the glass`);
  };

  /** A sentence out of pieces, once with a wrong one if it is to be wrong. */
  const phrase = async (x, wrong, what) => {
    const fr = (ids) => ids.map((id, i) => x.rangs[i].find((m) => m.id === id).fr);
    await tache('cases');
    if (wrong) {
      const i = x.rangs.length - 1;
      await poser(fr(x.ok.map((id, k) => (k === i ? x.rangs[i].find((m) => m.id !== id).id : id))));
      await wait(300); await tache('cases');
    }
    await poser(fr(x.ok)); await wait(900); await shot(what);
  };
  const commun = async (x) => {
    if (x.t === 'silence') { await attendre('.cb-suite'); await shot('silence'); await press(page.locator('.cb-suite')); return true; }
    if (x.t === 'choix') {
      await tache('choix'); await shot('choix');
      const libre = x.options.every((o) => o.ok);
      const wrong = !libre && miss('choix', from + log.length);
      const say = (o) => o.fr ?? o[lang];
      const pick = (o) => press(page.locator('.mv-panneau .jr-opt').filter({ hasText: exactly(say(o)) }));
      if (wrong) { await pick(x.options.find((o) => !o.ok)); await wait(200); await tache('choix'); }
      await pick(x.options.find((o) => o.ok));
      note(x.ask[lang], wrong);
      return true;
    }
    if (x.t === 'ecris') {
      const wrong = miss('ecris', from + log.length);
      if (wrong) { await dire('bla bla'); await wait(200); await tache('ecris'); }
      await dire(x.help.fr);
      note(x.help.fr, wrong);
      return true;
    }
    return x.t === 'dit';
  };

  if (piece.genre === 'cartel') {
    for (const x of piece.temps) if (x.retourne) { await tache('autre'); await shot('cartel'); await press(page.locator('.mv-panneau .jr-go')); await wait(200); await shot('tourne'); }
    if (!piece.temps.some((x) => x.retourne)) await shot('cartel');
  } else if (piece.genre === 'tampons') {
    for (const x of piece.cas) {
      await attendre('.cb-tampons button');
      await shot('tampons');
      for (const el of await page.locator('.cb-doc').all()) { await el.click(); await shot('document'); await press(page.locator('.cb-lecture .cb-ferme')); await wait(80); }
      const wrong = miss('tampons', from + log.length);
      if (wrong) { await press(page.locator(`.cb-tampons [data-cachet="${piece.cachets.find((c) => c !== x.ok)}"]`)); await wait(200); await attendre('.cb-tampons button'); }
      await press(page.locator(`.cb-tampons [data-cachet="${x.ok}"]`));
      await attendre('.cb-why');
      await shot('why');
      await press(page.locator('.mv-panneau .jr-go'));
      await wait(150);
      note(x.dit.fr, wrong);
    }
  } else {
    for (const x of piece.temps) {
      if (await commun(x)) continue;
      const wrong = miss(x.t, from + log.length);
      if (x.t === 'achete' || x.t === 'choisis') {
        await tache('autre'); await shot('bourse');
        const prendre = async (ids) => { for (const id of ids) await press(page.locator(`.cb-denree[data-denree="${id}"]`)); await wait(80); await shot('bourse-pris'); await press(page.locator('.cb-payer')); await wait(300); };
        const pris = page.locator('.cb-denree[aria-pressed="true"]');
        if (x.t === 'choisis') await prendre([Object.keys(x.avis).filter((id) => id !== 'rien' && piece.denrees[id]).sort((a, b) => piece.denrees[a].prix - piece.denrees[b].prix)[0]]);
        else {
          if (wrong) { await prendre(x.ok.slice(1)); await tache('autre'); }
          const la = await pris.evaluateAll((els) => els.map((el) => el.dataset.denree));
          await prendre(x.ok.filter((id) => !la.includes(id)));
        }
        note(x.line.fr, wrong);
      } else if (piece.genre === 'caisse' && x.t === 'cherche') {
        await tache('titre'); await shot('caisse');
        const poste = async (id) => { await press(page.locator(`.cb-poste[data-poste="${id}"]:not([disabled])`)); await wait(200); await shot('caisse-dit'); };
        if (wrong) { await poste(x.parmi.find((id) => id !== x.ok)); await tache('titre'); }
        await poste(x.ok); note(x.line.fr, wrong);
      } else if (x.t === 'touche' || x.t === 'carte' || x.t === 'an') {
        await tache('titre'); await shot(piece.genre);
        const sel = (id) => (x.t === 'touche' ? `.cb-ordre[data-ordre="${id}"]` : x.t === 'an' ? `.cb-an[data-an="${id}"]` : `.cb-carte[data-carte="${id}"]`);
        const toque = async (id) => { await press(page.locator(`${sel(id)}:not([disabled])`)); await wait(200); await shot(`${piece.genre}-dit`); };
        if (wrong) { await toque(x.parmi.find((id) => id !== x.ok)); await tache('titre'); }
        await toque(x.ok); note(x.line.fr, wrong);
      } else if (x.t === 'cherche') {
        await tache('titre'); await shot('cherche');
        if (wrong) { await toucher(x.parmi.find((id) => id !== x.ok && !x.aussi?.includes(id))); await shot('cherche-non'); }
        await toucher(x.ok);
        // somebody answers, and the touch itself does not tap the answer away
        await wait(200);
        const re = plain(x.re.fr);
        if (!plain(await panel.innerText()).includes(re)) throw new Error(`the answer «${re}» was not to be seen`);
        await shot('cherche-oui');
        note(x.line.fr, wrong);
      } else if (x.t === 'va') {
        await attendre('.cb-lieu:not([disabled])'); await shot('va');
        const lieu = async (id) => press(page.locator('.cb-lieu:not([disabled])').nth(x.parmi.indexOf(id)));
        if (wrong) { await lieu(x.parmi.find((id) => id !== x.ok)); await wait(300); await attendre('.cb-lieu:not([disabled])'); }
        await lieu(x.ok); await wait(200);
        note(x.line.fr, wrong);
      } else if (x.t === 'remonte') {
        await tache('autre'); await shot('remonte');
        const range = page.locator('.mv-panneau input[type=range]');
        await range.evaluate((el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, x.vers);
        await wait(300);
        if (await page.locator('.mv-panneau .jr-go').count()) await press(page.locator('.mv-panneau .jr-go'));
        note(x.line.fr, false);
      } else if (x.t === 'phrase') {
        const fr = (ids) => ids.map((id, i) => x.rangs[i].find((m) => m.id === id).fr);
        if (x.ok) {
          if (wrong) { await poser(fr(x.ok.map((id, i) => (i ? id : x.rangs[0].find((m) => m.id !== id).id)))); await wait(300); await tache('cases'); }
          await poser(fr(x.ok));
        } else for (let n = 0; n < (x.tours ?? 1); n += 1) { await tache('cases'); await poser(fr(x.rangs.map((r, i) => (i === x.rangs.length - 1 ? r[n].id : r[0].id)))); await wait(300); }
        note(x.ask[lang], wrong);
      } else if (x.t === 'refuse') {
        // as often as he has something else to offer
        for (let n = 0; n < 8; n += 1) {
          const veut = log.flatMap((l) => l.veut ?? []);
          const vus = log.flatMap((l) => l.vu ?? []);
          const la = x.articles.find((q) => !vus.includes(q.id) && veut.every((p) => q.a.includes(p))) ?? x.articles.at(-1);
          if (la === x.articles.at(-1)) break;
          const ids = la.modele.split(',');
          await tache('cases');
          if (wrong && !n) { const bad = Object.entries(la.dit).find(([, v]) => !v.veut); if (bad) { await poser(fr2(x, bad[0].split(','))); await wait(300); await tache('cases'); } }
          await poser(fr2(x, ids)); await wait(200);
          log.push({ kind: 'theme-boutique', text: la.id, wrong, vu: [la.id], veut: [la.dit[la.modele].veut] });
        }
      } else if (x.t === 'decris') {
        if (wrong) { await dire('bla bla'); await wait(200); }
        // one thing at a time, as somebody does who does not know the word
        for (const fr of ['Il me faut quelque chose qui est petit.', 'C’est trop mou, il faut que ce soit dur.', 'Il me faut quelque chose qui est en métal.', 'des clous']) {
          await attendre('.mv-panneau[data-tache="ecris"], .mv:not(:has(.mv-panneau[data-tache]))');
          for (let i = 0; i < 90 && !(await page.locator('.mv-panneau[data-tache="ecris"]').count()); i += 1) {
            if (!(await page.locator('.mv[data-scene=boutique]').count())) break;
            await page.mouse.click(195, 130); await wait(60);
          }
          if (!(await page.locator('.mv-panneau[data-tache="ecris"]').count())) break;
          await dire(fr); await shot('boutique');
        }
        note(x.line.fr, wrong);
      } else if (x.t === 'persuade') {
        for (const [i, tour] of x.tours.entries()) { await tache('ecris'); if (wrong && !i) { await dire('bla bla'); await wait(200); await tache('ecris'); } await dire(tour.help.fr); await shot('boutique'); note(tour.help.fr, wrong && !i); }
      } else if (x.t === 'note') {
        await tache('choix'); await shot('registre');
        const pick = (o) => press(page.locator('.mv-panneau .jr-opt').filter({ hasText: exactly(o.fr) }));
        if (wrong) { await pick(x.options.find((o) => !o.ok)); await shot('registre-non'); await tache('choix'); }
        await pick(x.options.find((o) => o.ok)); await shot('registre-oui');
        note(x.date, wrong);
      } else if (x.t === 'mien') {
        await tache('ecris');
        if (wrong) { await dire('bla bla'); await wait(200); await tache('ecris'); }
        await dire(x.help.fr); await shot('registre-mien');
        note(x.help.fr, wrong);
      } else if (x.t === 'rapporte') {
        await phrase(x, wrong, 'route');
        note(x.ask[lang], wrong);
      } else if (x.t === 'plaide') {
        await tache('titre'); await shot('proces');
        const poserDoc = async (id) => { await press(page.locator(`.cb-doc[data-doc="${id}"]`)); await shot('proces-doc'); await press(page.locator('.cb-pose-la')); await wait(200); };
        if (wrong) { await poserDoc(x.parmi.find((id) => id !== x.ok)); await tache('titre'); }
        await poserDoc(x.ok);
        await phrase(x.puis, wrong, 'proces-phrase');
        note(x.line.fr, wrong);
      } else throw new Error(`nobody here can play «${x.t}»`);
    }
  }
  // to the end of it, and out
  while (last && await last.evaluate((el) => el.isConnected).catch(() => false)) {
    if (Date.now() > until) throw new Error('the scene does not end');
    if (await panel.getAttribute('data-tache', { timeout: 200 }).catch(() => null)) throw new Error(`something is still asked at the end of a ${piece.genre}: ${(await panel.innerText()).slice(0, 120)}`);
    await onScreen('theme-line', from + log.length);
    await page.mouse.click(195, 130).catch(() => {});
    await wait(70);
  }
  return log;
}
const fr2 = (x, ids) => ids.map((id, i) => x.rangs[i].find((m) => m.id === id).fr);
