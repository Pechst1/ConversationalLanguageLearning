// Builds the beginners' sample of episodes 1 to 5 as a page on its own, to be played without a login:
//   node scripts/debut-page.mjs [folder]
// Open index.html from any web server. The switch `jourDebut` is on here, whatever the app says.
import { build } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(process.argv[2] ?? path.join(root, 'out-debut'));
mkdirSync(path.join(out, 'fonts'), { recursive: true });

await build({
  entryPoints: [path.join(root, 'components/jour/page-debut.tsx')], outfile: path.join(out, 'app.js'), bundle: true, minify: true, jsx: 'automatic', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' }, alias: { '@': root }, logLevel: 'error',
  loader: { '.webp': 'empty', '.png': 'empty', '.svg': 'empty' },
  plugins: [{ name: 'debut', setup: (b) => b.onLoad({ filter: /launch-flags\.json$/ }, (a) => ({ loader: 'json', contents: JSON.stringify({ ...JSON.parse(readFileSync(a.path, 'utf8')), jourDebut: true }) })) }],
});

const fonts = new Map();
const css = ['atelier-v2', 'cast-rig', 'cast-vivant', 'avatar', 'jour', 'premiers', 'clavier', 'salle']
  .map((name) => path.join(root, 'styles', `${name}.css`)).filter(existsSync).map((file) => readFileSync(file, 'utf8')).join('\n')
  .replace(/url\((['"]?)(\/[^'")]+\.woff2)\1\)/g, (_, _q, file) => {
    const name = path.basename(file);
    fonts.set(name, path.join(root, 'public', file));
    return `url('fonts/${name}')`;
  });
for (const [name, file] of fonts) cpSync(file, path.join(out, 'fonts', name));
cpSync(path.join(root, 'public/jour/hand-LICENSE.txt'), path.join(out, 'fonts/hand-LICENSE.txt'));
writeFileSync(path.join(out, 'app.css'), css);

// only the recordings its lines are in
const { outputFiles } = await build({
  stdin: { contents: "export { DEBUTS } from './components/jour/script'; export { appris, spoken } from './components/jour/engine'; export { clipId } from './components/jour/voice';", resolveDir: root, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', alias: { '@': root }, external: ['@capacitor/*'], logLevel: 'error',
});
const { DEBUTS, appris, spoken, clipId } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);
const voices = JSON.parse(readFileSync(path.join(root, 'public/jour/audio/voices.json'), 'utf8'));
const packs = new Set();
for (const l of DEBUTS.flatMap((day) => [day.cover.line, ...spoken(day.steps), day.hook, ...appris(day)])) 
  // the learner's lines are there in two voices
  for (const who of l.who === 'toi' ? ['toi', 'lui'] : [l.who]) { const clip = voices[clipId(who, l.fr)]; if (clip) packs.add(clip[0]); }
for (const f of ['voices.json', ...[...packs].map((n) => `day-${n}.mp3`)]) cpSync(path.join(root, 'public/jour/audio', f), path.join(out, 'audio', f));

writeFileSync(path.join(out, 'index.html'), `<!DOCTYPE html>
<html lang="de" data-theme="light">
<head>
<meta charset="utf-8">
<title>Folge 1 bis 5 für echte Anfänger</title>
<meta name="claude:search" content="Eine spielbare Probe der ersten fünf Folgen von «Le jour» für Menschen ohne Französisch, jede in zwei Tagen: zuhören, nachsprechen, tippen, Wörter legen. Gezeichnete Figuren auf einer Bühne, auf Deutsch oder Englisch. Playable first French lessons told as a story.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f1ece1">
<link rel="stylesheet" href="app.css">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#f1ece1}</style>
</head>
<body><div id="jour"></div><script src="app.js"></script></body>
</html>
`);
console.log(out, 'voices:', [...packs].join(' '));
