// Prints what is said in the daily session as JSON, once each, with the first day it is heard:
// node scripts/jour-lines.mjs [words]. Used by scripts/art/jour_voices.py and the word list.
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { outputFiles } = await build({
  stdin: { contents: `export { HISTOIRES, JOURS, JOURS_B1, ORDINAIRES, paquet } from './components/jour/script'; export { PAROLES } from './components/jour/script/presse'; export { LIGNES } from './components/jour/poche'; export { appris, spoken } from './components/jour/engine'; export { clipId } from './components/jour/voice'; export { key } from './components/jour/script/glossary';`, resolveDir: root, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', alias: { '@': root }, external: ['@capacitor/*'], logLevel: 'error',
});
const { HISTOIRES, JOURS, JOURS_B1, ORDINAIRES, paquet, PAROLES, LIGNES, appris, spoken, clipId, key } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);

const lines = new Map();
const add = (day, said) => {
  for (const l of said) {
    if (!l.fr || lines.has(clipId(l.who, l.fr))) continue;
    lines.set(clipId(l.who, l.fr), { id: clipId(l.who, l.fr), day, who: l.who, fr: l.fr, de: l.de, en: l.en, face: l.face ?? 'neutre', band: day > 20 ? 'B1' : 'A2' });
  }
};
// the story's days, the ones that go round after it, the evenings behind the doors, what Romy says every day (0), and her seasonal stories
for (const day of [...JOURS, ...ORDINAIRES, ...JOURS_B1, ...Object.values(HISTOIRES).flat()]) add(paquet(day), [day.cover.line, ...spoken(day.steps), day.hook, ...appris(day)]);
add(0, PAROLES);
if (process.argv[2] !== 'words') add(JOURS.length + ORDINAIRES.length + 1, LIGNES);
if (process.argv[2] === 'words') {
  const words = new Map();
  for (const l of lines.values()) for (const w of l.fr.split(' ')) { const k = key(w); if (/[a-zà-ÿ]/.test(k)) words.set(k, [...(words.get(k) ?? []), `${l.fr} = ${l.de} = ${l.en}`].slice(0, 3)); }
  console.log(JSON.stringify(Object.fromEntries(words)));
} else console.log(JSON.stringify([...lines.values()]));
