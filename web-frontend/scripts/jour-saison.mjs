// Writes the season for the server: the list of its episodes, and each one the phone fetches as plain data
// with the places of its voices and the meanings of its words. Run it after the script or a voice has changed.
//   node scripts/jour-saison.mjs           writes app/data/jour/saison
//   node scripts/jour-saison.mjs --check   fails when it is out of date
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = path.join(root, '../app/data/jour');
const out = path.join(data, 'saison');
const { outputFiles } = await build({
  stdin: { contents: `export { LIVRE, SAISON, SUITE, TITRE, moteurDe } from './components/jour/script/livre'; export { ecrire } from './components/jour/texte'; export { appris, spoken } from './components/jour/engine'; export { clipId } from './components/jour/voice'; export { key } from './components/jour/script/glossary';`, resolveDir: root, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', alias: { '@': root }, external: ['@capacitor/*'], logLevel: 'error',
});
const { LIVRE, SAISON, SUITE, TITRE, moteurDe, ecrire, appris, spoken, clipId, key } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);

const json = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {});
const brought = json(path.join(root, 'public/jour/audio/voices.json'));
const voices = json(path.join(data, 'voix/voices.json'));
const known = json(path.join(root, 'components/jour/script/words.json'));
const more = json(path.join(root, 'components/jour/script/words-saison.json'));
const short = (what) => createHash('sha256').update(what).digest('hex').slice(0, 12);
const T = ({ fr, de, en }) => ({ fr, de, en });

const files = new Map();
const silent = [];
const text = (day) => {
  const said = [day.cover.line, ...spoken(day.steps), day.hook, ...appris(day)].filter((l) => l.fr);
  const clips = {};
  for (const l of said) {
    const id = clipId(l.who, l.fr);
    // the learner's line in a man's voice, where there is one
    const lui = l.who === 'toi' ? clipId('lui', l.fr) : '';
    if (voices[lui]) clips[lui] = voices[lui];
    if (voices[id]) clips[id] = voices[id];
    else if (!brought[id]) silent.push(`${l.who}: ${l.fr}`);
  }
  const mots = {};
  for (const l of [...said, { fr: day.bref.fr }, { fr: day.title.fr }]) for (const w of l.fr.replace(/ ([!?:;»])/g, '$1').split(' ')) { const k = [key(w), key(w).replace(/^[a-zà-ÿ]{1,2}'/, '')].find((x) => more[x]); if (k && !known[k]) mots[k] = more[k]; }
  return ecrire({ day, clips, mots });
};
const episodes = LIVRE.A2.map((day, i) => {
  const entry = { n: day.n, moteur: moteurDe(day.n), titre: T(day.title), bref: T(day.bref), who: day.hook.who, hook: T(day.hook) };
  if (!SUITE.A2.includes(day)) return entry;
  for (const [version, d] of [['A2', day], ['B1', LIVRE.B1[i]]]) {
    const raw = text(d);
    files.set(`${String(d.n).padStart(2, '0')}-${version}.json`, raw);
    const sound = path.join(data, `voix/${d.voix}.mp3`);
    entry[version] = { texte: short(raw), voix: d.voix, son: fs.existsSync(sound) ? short(fs.readFileSync(sound)) : '' };
  }
  return entry;
});
files.set('index.json', `${JSON.stringify({ saison: SAISON, titre: TITRE, episodes }, null, 1)}\n`);

if (silent.length) console.log(`${silent.length} lines without a voice (scripts/art/jour_voices.py), the first: ${silent[0]}`);
if (process.argv.includes('--check')) {
  const stale = [...files].filter(([name, raw]) => !fs.existsSync(path.join(out, name)) || fs.readFileSync(path.join(out, name), 'utf8') !== raw).map(([name]) => name);
  const gone = fs.readdirSync(out).filter((name) => !files.has(name));
  if (stale.length || gone.length || silent.length) {
    console.error(`Out of date: ${[...stale, ...gone].join(', ') || 'voices'}. Run node scripts/jour-saison.mjs.`);
    process.exit(1);
  }
} else {
  fs.mkdirSync(out, { recursive: true });
  for (const name of fs.readdirSync(out)) if (!files.has(name)) fs.rmSync(path.join(out, name));
  for (const [name, raw] of files) fs.writeFileSync(path.join(out, name), raw);
  console.log(`${episodes.length} episodes, ${files.size - 1} texts`);
}
