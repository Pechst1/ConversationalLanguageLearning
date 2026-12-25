const test = require('node:test');
const assert = require('node:assert/strict');

test('production rewrites never expose AnkiConnect', async () => {
  const previous = process.env.NODE_ENV;
  const configPath = require.resolve('../next.config.js');
  process.env.NODE_ENV = 'production';
  delete require.cache[configPath];
  try {
    const config = require(configPath);
    const rewrites = config.rewrites ? await config.rewrites() : [];
    assert.equal(rewrites.some((rewrite) => rewrite.source === '/anki-connect'), false);
    assert.equal(rewrites.some((rewrite) => rewrite.destination.includes(':8765')), false);
  } finally {
    delete require.cache[configPath];
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  }
});
