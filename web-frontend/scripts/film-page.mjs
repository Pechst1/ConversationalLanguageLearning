// Builds the silent film of episode 7 as a page on its own, to be looked at without a login:
//   node scripts/film-page.mjs [folder]         the film alone
//   node scripts/film-page.mjs [folder] folge   episode 7 with the film in it, as the app plays it, with its voices
// Open index.html from any web server.
import { build } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const folge = process.argv[3] === 'folge';
const out = path.resolve(process.argv[2] ?? path.join(root, 'out-film'));
mkdirSync(path.join(out, 'fonts'), { recursive: true });

await build({
  entryPoints: [path.join(root, `components/jour/film/${folge ? 'folge' : 'page'}.tsx`)], outfile: path.join(out, 'app.js'), bundle: true, minify: true, jsx: 'automatic', target: 'es2020',
  // a page of its own is opened to see the film: it is switched on here whatever the app says
  define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' }, alias: { '@': root }, logLevel: 'error',
  loader: { '.webp': 'empty', '.png': 'empty', '.svg': 'empty' },
  plugins: [{ name: 'film', setup: (b) => b.onLoad({ filter: /launch-flags\.json$/ }, (a) => ({ loader: 'json', contents: JSON.stringify({ ...JSON.parse(readFileSync(a.path, 'utf8')), jourFilm: true }) })) }],
});

const fonts = new Map();
const css = ['atelier-v2', 'cast-rig', 'cast-vivant', 'avatar', 'jour', 'film', 'clavier', 'salle']
  .map((name) => path.join(root, 'styles', `${name}.css`)).filter(existsSync).map((file) => readFileSync(file, 'utf8')).join('\n')
  .replace(/url\((['"]?)(\/[^'")]+\.woff2)\1\)/g, (_, _q, file) => {
    const name = path.basename(file);
    fonts.set(name, path.join(root, 'public', file));
    return `url('fonts/${name}')`;
  });
for (const [name, file] of fonts) cpSync(file, path.join(out, 'fonts', name));
cpSync(path.join(root, 'public/jour/hand-LICENSE.txt'), path.join(out, 'fonts/hand-LICENSE.txt'));
writeFileSync(path.join(out, 'app.css'), css);

if (folge) {
  const data = path.join(root, '../app/data/jour');
  const { outputFiles } = await build({
    stdin: { contents: "export { LIVRE } from './components/jour/script/livre'; export { appris, spoken } from './components/jour/engine'; export { clipId } from './components/jour/voice';", resolveDir: root, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', alias: { '@': root }, external: ['@capacitor/*'], logLevel: 'error',
  });
  const { LIVRE, appris, spoken, clipId } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);
  const brought = JSON.parse(readFileSync(path.join(root, 'public/jour/audio/voices.json'), 'utf8'));
  const packs = new Set([0]);
  for (const v of ['A2', 'B1']) {
    const day = LIVRE[v].find((d) => d.n === 7);
    for (const l of [day.cover.line, ...spoken(day.steps), day.hook, ...appris(day)]) { const c = brought[clipId(l.who, l.fr)]; if (c) packs.add(c[0]); }
    cpSync(path.join(data, `saison/07-${v}.json`), path.join(out, `saison/07-${v}.json`));
    cpSync(path.join(data, `voix/${day.voix}.mp3`), path.join(out, `voix/${day.voix}.mp3`));
  }
  // only this episode is here
  const index = JSON.parse(readFileSync(path.join(data, 'saison/index.json'), 'utf8'));
  writeFileSync(path.join(out, 'saison/index.json'), JSON.stringify({ ...index, episodes: index.episodes.filter((e) => e.n === 7) }));
  for (const f of ['voices.json', ...[...packs].map((n) => `day-${n}.mp3`)]) cpSync(path.join(root, 'public/jour/audio', f), path.join(out, 'audio', f));
}

const [title, about] = folge
  ? ['Folge 7 mit Film', 'Entwurf der Folge 7 der Geschichte um Odile und Lucien, spielbar mit Stimmen: Nach der Wette kommt ein stummer Zeichentrickfilm, der zeigt, was man auf Französisch schreibt. Gezeichnete Kulissen in Creme, Blau, Rot und Grün, für das Telefon gebaut.']
  : ['Probefilm Folge 7', 'Probe eines stummen Zeichentrickfilms zu Folge 7 der Geschichte um Odile und Lucien. Der Film hält zweimal an, man schreibt auf Französisch, wie es weitergeht, und er zeigt genau das: nie, einmal oder jeden Morgen, Fenster zu oder offen. Gezeichnete Kulissen in Creme, Blau, Rot und Grün, für das Telefon gebaut.'];
writeFileSync(path.join(out, 'index.html'), `<!DOCTYPE html>
<html lang="de" data-theme="light">
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="claude:search" content="${about}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f1ece1">
<link rel="stylesheet" href="app.css">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#f1ece1}</style>
</head>
<body><div id="jour"></div><script src="app.js"></script></body>
</html>
`);
console.log(out, [...fonts.keys()].join(' '));
