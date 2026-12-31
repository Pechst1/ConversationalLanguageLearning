// Builds the sample of one way through the day (docs/story/ein-tag.md) as a page on its own, without a login:
//   node scripts/tag-page.mjs [folder]
// It is switched on here whatever launch-flags.json says. Open index.html from any web server.
import { build } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(process.argv[2] ?? path.join(root, 'out-tag'));
mkdirSync(path.join(out, 'fonts'), { recursive: true });

await build({
  entryPoints: [path.join(root, 'components/jour/essai.tsx')], outfile: path.join(out, 'app.js'), bundle: true, minify: true, jsx: 'automatic', target: 'es2020',
  alias: { '@': root }, define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' }, logLevel: 'error',
  loader: { '.webp': 'empty', '.png': 'empty', '.svg': 'empty' },
  plugins: [{ name: 'ensemble', setup: (b) => b.onLoad({ filter: /launch-flags\.json$/ }, (a) => ({ loader: 'json', contents: JSON.stringify({ ...JSON.parse(readFileSync(a.path, 'utf8')), jourEnsemble: true }) })) }],
});

const fonts = new Map();
const css = ['atelier-v2', 'cast-rig', 'cast-vivant', 'avatar', 'jour', 'clavier', 'salle']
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
<html lang="de" data-theme="light">
<head>
<meta charset="utf-8">
<title>Ein Tag aus einem Guss</title>
<meta name="claude:search" content="A playable sample of one day in a French course: exercises, an episode or a chapter, and a short game, joined into one evening with a single red button. Four days to choose from. In German or English, drawn in flat bright colours.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f1ece1">
<link rel="stylesheet" href="app.css">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#f1ece1}
.jr-essai{position:absolute;inset:0;z-index:90;margin:0 auto;box-sizing:border-box;max-width:560px;padding:calc(28px + env(safe-area-inset-top)) 22px 28px;overflow-y:auto;background:var(--av2-paper);text-align:center}
.jr-app.jr-essai h1{font-family:var(--av2-serif);font-style:italic;font-weight:600;font-size:2.2rem;line-height:1.1}
.jr-app.jr-essai p{margin:12px 0 18px;line-height:1.45}
.jr-essai ul{display:grid;gap:10px;margin:0 0 10px;padding:0;list-style:none}
.jr-app.jr-essai li button{display:grid;gap:3px;width:100%;padding:15px 18px 17px;border-radius:18px;background:var(--av2-card);text-align:left}
.jr-essai li b{font-size:1.1rem}.jr-essai li small{font-size:.95rem;color:var(--av2-muted)}</style>
</head>
<body><div id="jour"></div><script src="app.js"></script></body>
</html>
`);
console.log(out, [...fonts.keys()].join(' '));
