// Builds the daily session as one page on its own: node scripts/jour-page.mjs [folder]
// The same components as /jour in the app, without a login; open index.html from any web server.
import { build } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(process.argv[2] ?? path.join(root, 'out-jour'));
mkdirSync(path.join(out, 'fonts'), { recursive: true });

await build({
  entryPoints: [path.join(root, 'components/jour/seul.tsx')], outfile: path.join(out, 'app.js'), bundle: true, minify: true, jsx: 'automatic', target: 'es2020',
  alias: { '@': root }, define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' }, logLevel: 'error',
  loader: { '.webp': 'empty', '.png': 'empty', '.svg': 'empty' },
  // the town of the start page stays outside: it is large, and this page shows the days; without it the plain start page stands there
  external: ['./Promenade'],
});

const fonts = new Map();
const css = ['atelier-v2', 'cast-rig', 'cast-vivant', 'avatar', 'jour', 'jour-quartier', 'clavier', 'salle']
  .map((name) => path.join(root, 'styles', `${name}.css`)).filter(existsSync).map((file) => readFileSync(file, 'utf8')).join('\n')
  .replace(/url\((['"]?)(\/[^'")]+\.woff2)\1\)/g, (_, _q, file) => {
    const name = path.basename(file);
    fonts.set(name, path.join(root, 'public', file));
    return `url('fonts/${name}')`;
  });
for (const [name, file] of fonts) cpSync(file, path.join(out, 'fonts', name));
cpSync(path.join(root, 'public/jour/hand-LICENSE.txt'), path.join(out, 'fonts/hand-LICENSE.txt'));
writeFileSync(path.join(out, 'app.css'), css);
const audio = path.join(root, 'public/jour/audio');
if (existsSync(audio)) cpSync(audio, path.join(out, 'audio'), { recursive: true });

writeFileSync(path.join(out, 'index.html'), `<!DOCTYPE html>
<html lang="fr" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f1ece1">
<title>L’Atelier · Cinq jours</title>
<link rel="stylesheet" href="app.css">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#f1ece1}</style>
</head>
<body><div id="jour"></div><script src="app.js"></script></body>
</html>
`);
console.log(out, [...fonts.keys()].join(' '));
