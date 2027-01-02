// Builds the sample of the themes, the journey « La poudre » at its three levels, as a page on its own, to be played without a login:
//   node scripts/cabinet-page.mjs [folder]
// Open index.html from any web server. Nothing is recorded yet: the phone's own voice reads the lines (`setProvisoire`).
import { build } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(process.argv[2] ?? path.join(root, 'out-cabinet'));
for (const dir of ['fonts', 'bilder', 'audio']) mkdirSync(path.join(out, dir), { recursive: true });

await build({
  entryPoints: [path.join(root, 'components/jour/page-cabinet.tsx')], outfile: path.join(out, 'app.js'), bundle: true, minify: true, jsx: 'automatic', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' }, alias: { '@': root }, logLevel: 'error',
  loader: { '.webp': 'empty', '.png': 'empty', '.svg': 'empty' },
});

const fonts = new Map();
const css = ['atelier-v2', 'grammar-pilot', 'cast-rig', 'cast-vivant', 'avatar', 'jour', 'film', 'clavier', 'cabinet']
  .map((name) => path.join(root, 'styles', `${name}.css`)).filter(existsSync).map((file) => readFileSync(file, 'utf8')).join('\n')
  .replace(/url\((['"]?)(\/[^'")]+\.woff2)\1\)/g, (_, _q, file) => {
    const name = path.basename(file);
    fonts.set(name, path.join(root, 'public', file));
    return `url('fonts/${name}')`;
  });
for (const [name, file] of fonts) cpSync(file, path.join(out, 'fonts', name));
cpSync(path.join(root, 'public/jour/hand-LICENSE.txt'), path.join(out, 'fonts/hand-LICENSE.txt'));
writeFileSync(path.join(out, 'app.css'), css);
cpSync(path.join(root, 'public/jour/cabinet'), path.join(out, 'bilder'), { recursive: true });
writeFileSync(path.join(out, 'audio/voices.json'), '{}');

writeFileSync(path.join(out, 'index.html'), `<!DOCTYPE html>
<html lang="de" data-theme="light">
<head>
<meta charset="utf-8">
<title>La poudre, spielbar</title>
<meta name="claude:search" content="Die neue Themenwelt von L’Atelier zum Spielen: die Reise «La poudre» mit fünf Kapiteln und einer Abschlussprobe, alles auf A2, B1 und B2. Was wusste der König? Wer zahlt? Wer hat eine Stimme? Warum die Bastille? Ist der Stein echt? Mit echten Bildern und Drucken von 1684 bis 1892, einer Karte von Paris, einem Laden und Gesprächen auf Französisch.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f1ece1">
<link rel="stylesheet" href="app.css">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#f1ece1}</style>
</head>
<body><div id="jour"></div><script src="app.js"></script></body>
</html>
`);
console.log(out);
