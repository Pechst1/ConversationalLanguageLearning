// Builds the three scenes that move as a page on its own, to be played without a login:
//   node scripts/mouvement-page.mjs [folder]
// Open index.html from any web server.
import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(process.argv[2] ?? path.join(root, 'out-mouvement'));
mkdirSync(path.join(out, 'fonts'), { recursive: true });
await build({
  entryPoints: [path.join(root, 'components/jour/mouvement/page.tsx')], outfile: path.join(out, 'app.js'), bundle: true, minify: true, jsx: 'automatic', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' }, alias: { '@': root }, logLevel: 'error',
  loader: { '.webp': 'empty', '.png': 'empty', '.svg': 'empty' },
});
const fonts = new Map();
const css = ['atelier-v2', 'cast-rig', 'cast-vivant', 'jour', 'clavier'].map((name) => readFileSync(path.join(root, 'styles', `${name}.css`), 'utf8')).join('\n')
  .replace(/url\((['"]?)(\/[^'")]+\.woff2)\1\)/g, (_, _q, file) => { const name = path.basename(file); fonts.set(name, path.join(root, 'public', file)); return `url('fonts/${name}')`; });
for (const [name, file] of fonts) cpSync(file, path.join(out, 'fonts', name));
cpSync(path.join(root, 'public/jour/hand-LICENSE.txt'), path.join(out, 'fonts/hand-LICENSE.txt'));
writeFileSync(path.join(out, 'app.css'), css);

// only its own recordings, cut out of the episodes' files
const { outputFiles } = await build({
  stdin: { contents: "export { voixDe } from './components/jour/mouvement/voix'; export { PALIERS } from './components/jour/mouvement/paliers'; export { clipId } from './components/jour/voice';", resolveDir: root, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', alias: { '@': root }, external: ['@capacitor/*'], logLevel: 'error',
});
const { voixDe, PALIERS, clipId } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);
const audio = path.join(root, 'public/jour/audio');
const voices = JSON.parse(readFileSync(path.join(audio, 'voices.json'), 'utf8'));
const files = new Map();
const own = {};
for (const p of Object.keys(PALIERS)) for (const [, said] of voixDe(p)) for (const l of said) for (const who of l.who === 'toi' ? ['toi', 'lui'] : [l.who]) {
  const id = clipId(who, l.fr);
  const clip = voices[id];
  if (!clip) { console.warn('no recording:', who, l.fr); continue; }
  if (own[id]) continue;
  const [day, start, length, mouth] = clip;
  const f = files.get(day) ?? { from: readFileSync(path.join(audio, `day-${day}.mp3`)), parts: [], at: 0 };
  own[id] = [day, f.at, length, mouth];
  f.parts.push(f.from.subarray(start, start + length));
  f.at += length;
  files.set(day, f);
}
mkdirSync(path.join(out, 'audio'), { recursive: true });
writeFileSync(path.join(out, 'audio/voices.json'), JSON.stringify(own));
for (const [day, f] of files) writeFileSync(path.join(out, `audio/day-${day}.mp3`), Buffer.concat(f.parts));

writeFileSync(path.join(out, 'index.html'), `<!DOCTYPE html>
<html lang="de" data-theme="light">
<head>
<meta charset="utf-8">
<title>Drei bewegte Szenen</title>
<meta name="claude:search" content="Drei kurze spielbare Szenen zum Französischlernen: aus dem Busfenster schauen, einen Schrank durch ein Viertel lenken, Leute für ein Foto aufstellen. Gezeichnet, mit Stimmen, auf vier Lernstufen, auf Deutsch. Three playable French scenes: a bus ride, giving directions, a group photo, with voices and at four levels.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f1ece1">
<link rel="stylesheet" href="app.css">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#f1ece1}</style>
</head>
<body><div id="jour"></div><script src="app.js"></script></body>
</html>
`);
console.log(out, `${Object.keys(own).length} recordings`);
