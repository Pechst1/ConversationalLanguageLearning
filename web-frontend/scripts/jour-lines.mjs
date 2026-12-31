// Prints what is said in the daily session as JSON, once each, with the first day it is heard:
// node scripts/jour-lines.mjs [words]. With `attente`: what the episodes that wait for their voices still need. Used by scripts/art/jour_voices.py and the word list.
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { outputFiles } = await build({
  stdin: { contents: `export { HISTOIRES, JOURS, JOURS_A1, JOURS_B1, ORDINAIRES, paquet } from './components/jour/script'; export { ATTENTE, SUITE } from './components/jour/script/livre'; export { PAROLES } from './components/jour/script/presse'; export { LIGNES } from './components/jour/poche'; export { appris, spoken } from './components/jour/engine'; export { clipId } from './components/jour/voice'; export { FICHIER } from './components/jour/mouvement/paliers'; export { voixDe } from './components/jour/mouvement/voix'; export { key } from './components/jour/script/glossary';`, resolveDir: root, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', alias: { '@': root }, external: ['@capacitor/*'], logLevel: 'error',
});
const { HISTOIRES, JOURS, JOURS_A1, JOURS_B1, ORDINAIRES, ATTENTE, SUITE, paquet, PAROLES, LIGNES, appris, spoken, clipId, FICHIER, voixDe, key } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);

const lines = new Map();
const add = (day, said, more = {}) => {
  for (const l of said) {
    if (!l.fr || lines.has(clipId(l.who, l.fr))) continue;
    lines.set(clipId(l.who, l.fr), { id: clipId(l.who, l.fr), day, who: l.who, fr: l.fr, de: l.de, en: l.en, face: l.face ?? 'neutre', band: day > 40 && day < 200 ? 'A1' : day > 300 || (day > 20 && day < 200) ? 'B1' : 'A2', ...more });
  }
};
// the first week, the ones that go round after it, the evenings behind the doors, the first words, what Romy says every day (0), and her seasonal stories
for (const day of [...JOURS, ...ORDINAIRES, ...JOURS_B1, ...Object.values(HISTOIRES).flat(), ...JOURS_A1]) add(paquet(day), [day.cover.line, ...spoken(day.steps), day.hook, ...appris(day)]);
add(0, PAROLES);
if (process.argv[2] !== 'words') add(JOURS.length + ORDINAIRES.length + 1, LIGNES);
// the episodes the phone fetches: their files are 206 and 306, 207 and 307 …
for (const day of [...SUITE.A2, ...SUITE.B1]) add(paquet(day), [day.cover.line, ...spoken(day.steps), day.hook, ...appris(day)]);
// the scenes that move, at four levels; last, so that a line somebody says elsewhere too stays in the file it is in
for (const p of ['A2', 'B1', 'B2', 'A1']) for (const [n, said] of voixDe(p)) add(FICHIER[p] + n, said, { scene: true });
// written, and not in the season yet: only for whoever asks for them, or for the word list, so that nothing is recorded by accident
const heard = new Set(lines.keys());
if (process.argv.includes('attente')) for (const day of [...ATTENTE.A1, ...ATTENTE.A2, ...ATTENTE.B1]) add(paquet(day), [day.cover.line, ...spoken(day.steps), day.hook, ...appris(day)]);
if (process.argv[2] === 'words') {
  const words = new Map();
  for (const l of lines.values()) for (const w of l.fr.split(' ')) { const k = key(w); if (/[a-zà-ÿ]/.test(k)) words.set(k, [...(words.get(k) ?? []), `${l.fr} = ${l.de} = ${l.en}`].slice(0, 3)); }
  console.log(JSON.stringify(Object.fromEntries(words)));
} else console.log(JSON.stringify([...lines.values()].filter((l) => process.argv[2] !== 'attente' || !heard.has(l.id))));
