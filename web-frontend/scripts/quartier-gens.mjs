// The people and the posters of the quarter: brings public/quartier-jour/ up to date with the drawings of the app.
//   node scripts/quartier-gens.mjs [who …]               the residents: reads their drawings (components/cast/vivant/) in a browser,
//                                                        writes <who>.bin (the triangles) and <who>.json (joints, faces, gestures)
//   node scripts/quartier-gens.mjs --affiches [game …]   the posters of the games instead (components/jour/salle/affiches.tsx),
//                                                        writes affiche-<game>.png
//   … --check                                            writes nothing; names the files that would change and exits with 1
//   … --out <folder>                                     another folder than public/quartier-jour/
// To be run again whenever one of these drawings changes. Needs Playwright's browser: npx playwright install chromium
// The residents are measured and come out the same each time. The posters are photographs, taken with the graphics card:
// on another machine an edge may come out a shade different, and --check then names them although nothing was redrawn.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { values: options, positionals: asked } = parseArgs({
  allowPositionals: true,
  options: {
    affiches: { type: 'boolean' },
    check: { type: 'boolean' },
    out: { type: 'string', default: path.join(root, 'public/quartier-jour') },
  },
});
const out = path.resolve(options.out);

async function bundle(file, format) {
  const { outputFiles } = await build({
    entryPoints: [path.join(root, 'scripts/quartier-gens', file)], bundle: true, write: false, jsx: 'automatic', target: 'es2020', logLevel: 'error', alias: { '@': root },
    define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' }, loader: { '.webp': 'empty', '.png': 'empty', '.svg': 'empty' },
    ...format,
  });
  return outputFiles[0].text;
}

const code = await bundle('index.ts', { format: 'esm', platform: 'node', external: ['@capacitor/*'] });
const { GENS, JEUX, packFigure } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
const all = options.affiches ? JEUX : GENS;
const unknown = asked.filter((name) => !all.includes(name));
if (unknown.length) throw new Error(`not known: ${unknown.join(', ')}; there are ${all.join(', ')}`);
const wanted = asked.length ? asked : all;

const changed = [];
function put(name, content) {
  const file = path.join(out, name);
  if (existsSync(file) && readFileSync(file).equals(Buffer.from(content))) return;
  changed.push(name);
  if (!options.check) writeFileSync(file, content);
}

const html = `<!DOCTYPE html>
<html lang="fr" data-theme="light">
<head><meta charset="utf-8"><link rel="stylesheet" href="/page.css"></head>
<body><div id="app"></div><script src="/page.js"></script></body>
</html>`;

/** A page with one script and the styles of Le jour. It is answered from here and from public/, so no server has to run. */
async function open(browser, script) {
  const styles = ['atelier-v2', 'cast-rig', 'cast-vivant', 'jour', 'salle'].map((name) => readFileSync(path.join(root, 'styles', `${name}.css`), 'utf8'));
  const own = {
    '/': { contentType: 'text/html', body: html },
    '/page.css': { contentType: 'text/css', body: styles.join('\n') },
    '/page.js': { contentType: 'text/javascript', body: await bundle(script) },
  };
  const page = await browser.newPage({ viewport: { width: 960, height: 900 }, deviceScaleFactor: 2 });
  page.on('pageerror', (error) => console.error(error));
  await page.route('**/*', (route) => {
    const { pathname } = new URL(route.request().url());
    const file = path.join(root, 'public', pathname);
    return route.fulfill(own[pathname] ?? (existsSync(file) ? { path: file } : { status: 404 }));
  });
  await page.goto('http://quartier.test/');
  return page;
}

if (!options.check) mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-gpu'] });
try {
  if (options.affiches) {
    const page = await open(browser, 'posters.tsx');
    for (const game of wanted) put(`affiche-${game}.png`, await page.locator(`#${game}`).screenshot({ animations: 'disabled' }));
  } else {
    const page = await open(browser, 'read-figure.tsx');
    for (const who of wanted) {
      const drawing = await page.evaluate((name) => JSON.stringify(window.readFigure(name)), who);
      const { json, bin } = packFigure(JSON.parse(drawing));
      put(`${who}.json`, json);
      put(`${who}.bin`, bin);
    }
  }
} finally {
  await browser.close();
}

if (!changed.length) {
  console.log(`up to date in ${out}: ${wanted.join(' ')}`);
} else if (options.check) {
  console.error(`would change in ${out}: ${changed.join(' ')}`);
  process.exitCode = 1;
} else {
  console.log(`written to ${out}: ${changed.join(' ')}`);
}
