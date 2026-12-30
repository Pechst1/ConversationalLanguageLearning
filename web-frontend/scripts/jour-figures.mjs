// The people of «Le jour»: brings the tables in docs/story/figuren.md up to date, and prints the blind test.
//   node scripts/jour-figures.mjs                    writes the tables from app/data/jour/figures.json
//   node scripts/jour-figures.mjs blind <folder> [from] [to]
//        lines.txt: up to ten lines of each person, without names, mixed; key.json: who said them.
//        Whoever has not seen the key says for every line who is speaking.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { feuille } = require('../components/jour/script/figures.js');
const book = JSON.parse(fs.readFileSync(path.join(root, '../app/data/jour/figures.json'), 'utf8'));

if (process.argv[2] === 'blind') {
  const [folder, from = 1, to = 30] = process.argv.slice(3);
  if (!folder) throw new Error('blind needs a folder');
  const { build } = await import('esbuild');
  const { outputFiles } = await build({
    stdin: { contents: `export { ECRITS as LIVRE } from './components/jour/script/livre'; export { shuffled, spoken } from './components/jour/engine';`, resolveDir: root, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', alias: { '@': root }, external: ['@capacitor/*'], logLevel: 'error',
  });
  const { LIVRE, shuffled, spoken } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);
  const days = LIVRE.B1.filter((d) => d.n >= Number(from) && d.n <= Number(to));
  const names = new RegExp(Object.values(book.people).map((p) => p.name.replace('Monsieur ', '')).join('|'), 'i');
  const lines = Object.entries(book.people).filter(([, p]) => p.to_learner).flatMap(([who]) => {
    const own = [...new Set(days.flatMap((d) => spoken(d.steps)).filter((l) => l.who === who).map((l) => l.fr))].filter((fr) => fr.split(' ').length >= 5 && !names.test(fr));
    return own.length < 5 ? [] : shuffled(own, `${who}${from}`).slice(0, 10).map((fr) => ({ who, fr }));
  });
  const mixed = shuffled(lines, `blind${from}${to}`);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'lines.txt'), `${mixed.map((l, i) => `${i + 1}. ${l.fr}`).join('\n')}\n`);
  fs.writeFileSync(path.join(folder, 'key.json'), JSON.stringify(mixed.map((l) => l.who)));
  console.log(`${mixed.length} lines of ${new Set(mixed.map((l) => l.who)).size} people`);
} else {
  const doc = path.join(root, '../docs/story/figuren.md');
  fs.writeFileSync(doc, feuille(fs.readFileSync(doc, 'utf8'), book));
  console.log('docs/story/figuren.md is up to date');
}
