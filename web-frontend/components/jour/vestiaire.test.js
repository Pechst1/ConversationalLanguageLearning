/* Le jour · the wardrobe: which pieces are news, what putting one on changes, and what is shown of it.
 *   node --test components/jour/vestiaire.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');

require('../../node_modules/sucrase/register/ts');
require('../../node_modules/sucrase/register/tsx');

const ROOT = path.resolve(__dirname, '../..');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  return originalResolve.call(this, request.startsWith('@/') ? path.join(ROOT, request.slice(2)) : request, ...rest);
};

const React = require(path.join(ROOT, 'node_modules/react'));
const { renderToStaticMarkup } = require(path.join(ROOT, 'node_modules/react-dom/server'));
global.React = React;

const { DEFAULT_AVATAR, REWARDS } = require('@/lib/avatar.ts');
const { AVATAR_COPY } = require('@/components/avatar/avatar-copy.ts');
const { VestiaireContext, change, nouvelles, raconte } = require('./vestiaire.ts');
const { Cadeaux, Garderobe } = require('./Garderobe.tsx');

const NOW = new Date('2026-12-26T20:00:00Z');
const RARE = { kepi_46: 'epique', couronne: 'legendaire' };
const won = (item, hours) => ({ item, slot: REWARDS[item].slot, achievement_key: REWARDS[item].achievement, name: '', description: null, tier: RARE[item] ?? 'commun', current: 1, target: 1, unlocked: hours !== null, unlocked_at: hours === null ? null : new Date(NOW.getTime() - hours * 36e5).toISOString() });
const names = (pieces) => pieces.map((p) => p.item);
const room = (more = {}) => ({ avatar: DEFAULT_AVATAR, eues: 2, toutes: 22, neuves: [], relire: async () => [], vu: () => {}, porter: async () => true, ouvrir: () => {}, ...more });
const drawn = (what, value) => renderToStaticMarkup(React.createElement(VestiaireContext.Provider, { value }, what));

test('news is what was won and not shown yet, the story first and then the latest', () => {
  const all = [won('montre', 60), won('bulle', 1), won('kepi_46', 0.1), won('cadenas', null)];
  // the day itself is counted after its decision was made, and still comes second
  assert.deepEqual(names(nouvelles([won('pins_atelier', 0), won('crayon', 0.1), won('bulle', 1)], [], NOW)), ['bulle', 'pins_atelier', 'crayon']);
  assert.deepEqual(names(nouvelles(all, ['montre'], NOW)), ['kepi_46', 'bulle']);
  assert.deepEqual(names(nouvelles(all, ['montre', 'bulle', 'kepi_46'], NOW)), []);
  // the rarest comes before the story
  assert.deepEqual(names(nouvelles([won('bulle', 0), won('couronne', 5), won('kepi_46', 1)], [], NOW)), ['couronne', 'kepi_46', 'bulle']);
  // a new phone does not celebrate last month again; what an update brought just now is news
  assert.deepEqual(names(nouvelles(all, null, NOW)), ['kepi_46', 'bulle']);
  // a piece this app cannot draw yet is not announced
  assert.deepEqual(nouvelles([{ ...won('bulle', 1), item: 'cape_2028' }], [], NOW), []);
});

test('a piece is put on in its place, and taken off again', () => {
  const worn = change(DEFAULT_AVATAR, { item: 'kepi_46', slot: 'hat' });
  assert.deepEqual(worn, { ...DEFAULT_AVATAR, hat: 'kepi_46' });
  assert.deepEqual(change(worn, { item: 'kepi_46', slot: 'hat' }), DEFAULT_AVATAR);
  const top = change(DEFAULT_AVATAR, { item: 'mariniere', slot: 'top' });
  assert.equal(change(top, { item: 'mariniere', slot: 'top' }).top, 'pull');
});

test('the last card shows one piece by name, says how many more there are, and whether it is worn', () => {
  const pieces = ['croissants', 'cadre', 'bulle'].map((item) => ({ item, slot: REWARDS[item].slot, tier: 'rare' }));
  const card = (lang, avatar, list = pieces) => drawn(React.createElement(Cadeaux, { pieces: list, lang }), room({ avatar }));
  const html = card('de', DEFAULT_AVATAR);
  assert.match(html, /<h3>Neu in deiner Garderobe<\/h3>/, 'one is shown, so one is announced');
  assert.match(html, /2 weitere Stücke liegen in deiner Garderobe/);
  assert.doesNotMatch(card('de', DEFAULT_AVATAR, pieces.slice(0, 1)), /weitere/);
  assert.match(html, /lang="fr">Demi-croissants<\/strong> <span>Halbe Croissants/);
  assert.match(html, /class="rarete" data-tier="rare" data-vif="true" data-arrive="true"/);
  assert.match(html, /class="rarete-mot" data-tier="rare">Selten/);
  assert.match(html, /aria-pressed="false">Anziehen/);
  assert.ok(!html.includes('Petit cadre'));
  // what the learner said stands under the piece that remembers it, a long sentence cut at a word
  assert.ok(!html.includes('jr-cadeaux__dit'));
  const said = card('de', DEFAULT_AVATAR, [{ item: 'saliere', slot: 'pin', tier: 'rare', quote: { who: 'Marin', fr: `Le dimanche, on mangeait ${'du poulet, '.repeat(9)}chez nous.` } }]);
  assert.match(said, /jr-cadeaux__dit">Du hast zu Marin gesagt: <q lang="fr">«\u202fLe dimanche, on mangeait (du poulet, )+du( poulet)?…\u202f»<\/q>/);
  assert.match(card('en', { ...DEFAULT_AVATAR, ears: 'croissants' }, pieces.slice(0, 1)), /<h3>New in your wardrobe[^]*aria-pressed="true">Wearing it/);
  // whoever has no character yet is told, not asked to put it on
  assert.ok(!card('en', null).includes('<button'));
});

test('without anything new, and without a server, there is no card', () => {
  assert.equal(drawn(React.createElement(Cadeaux, { pieces: [], lang: 'de' }), room()), '');
  assert.equal(drawn(React.createElement(Cadeaux, { pieces: [{ item: 'bulle', slot: 'pin' }], lang: 'de' }), null), '');
  assert.equal(drawn(React.createElement(Garderobe, { lang: 'de' }), null), '');
});

test('the notebook leads to the wardrobe, and says what waits there', () => {
  const html = drawn(React.createElement(Garderobe, { lang: 'en' }), room({ neuves: [{ item: 'bulle', slot: 'pin' }] }));
  assert.match(html, /Your wardrobe/);
  assert.match(html, /2 of 22 pieces/);
  assert.match(html, /1 new/);
  assert.ok(!drawn(React.createElement(Garderobe, { lang: 'en' }), room()).includes(' new'));
});

test('how a piece of the story is won does not tell what to decide, and says that the other way has one too', () => {
  const pairs = { secret: ['garder', 'dire'], page: ['rendre', 'lire'], croissant: ['couper', 'donner'], portrait: ['attendre', 'lila'], promesse: ['oui', 'non'], attente: ['garder', 'dire'], serment: ['cafe', 'un'], sel: ['doux', 'vrai'], fin: ['bus', 'lettre', 'cafes'] };
  const told = Object.entries(pairs).flatMap(([key, options]) => options.map((o) => `${key}_${o}`));
  assert.deepEqual(Object.keys(REWARDS).filter(raconte).map((item) => REWARDS[item].achievement).sort(), told.sort());
  for (const copy of Object.values(AVATAR_COPY)) {
    for (const [key, options] of Object.entries(pairs)) {
      assert.equal(new Set(options.map((o) => copy.earn[`${key}_${o}`])).size, 1, `${key}: every way reads the same`);
    }
  }
});
