// The cloud build of the phone app: what can be checked without Apple.
import assert from 'node:assert/strict';
import { createPublicKey, generateKeyPairSync, verify } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { BUNDLE_ID, Hint, check, contactOf, credentials, entitlements, exportOptions, keyPem, redact, token } from './testflight.mjs';

const webRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const workflow = readFileSync(path.join(webRoot, '..', '.github', 'workflows', 'testflight.yml'), 'utf8');
const pem = generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ type: 'pkcs8', format: 'pem' });
const who = { id: 'KEY1234567', issuer: 'issuer', pem };
const TEAM = 'ABCDE12345';

test('the key is read however it was pasted, and a wrong one is said in a sentence', () => {
  for (const pasted of [pem, `  ${pem}\n`, pem.replaceAll('\n', ' '), pem.replaceAll('\n', '\\n'), Buffer.from(pem).toString('base64')]) assert.equal(keyPem(pasted), pem);
  assert.throws(() => keyPem('hello'), Hint);
  assert.throws(() => credentials({ ASC_KEY_ID: 'a' }), /ASC_ISSUER_ID, ASC_KEY\./);
  assert.throws(() => credentials({ ASC_KEY_ID: 'a', ASC_ISSUER_ID: 'b', ASC_KEY: pem.replace(/\n.{40}/, '\n') }), Hint);
  assert.deepEqual(credentials({ ASC_KEY_ID: ' KEY1234567\n', ASC_ISSUER_ID: 'issuer ', ASC_KEY: pem }), who);
});

test('Apple’s pass is signed with the key and is over within 20 minutes', () => {
  const [head, body, signature] = token(who, 1000).split('.');
  const read = (part) => JSON.parse(Buffer.from(part, 'base64url'));
  assert.deepEqual(read(head), { alg: 'ES256', kid: who.id, typ: 'JWT' });
  assert.deepEqual(read(body), { iss: 'issuer', iat: 1000, exp: 1600, aud: 'appstoreconnect-v1' });
  assert.ok(verify('sha256', Buffer.from(`${head}.${body}`), { key: createPublicKey(pem), dsaEncoding: 'ieee-p1363' }, Buffer.from(signature, 'base64url')));
});

test('before building, whatever is missing at Apple is named', async () => {
  const apple = (bundles, apps, status = 200) => async (url) => ({ status, ok: status === 200, json: async () => ({ data: url.includes('/bundleIds') ? bundles : apps }) });
  const bundle = { attributes: { identifier: BUNDLE_ID, seedId: TEAM } };
  const app = { attributes: { bundleId: BUNDLE_ID } };
  assert.deepEqual(await check(who, apple([{ attributes: { identifier: `${BUNDLE_ID}.dev`, seedId: 'ZZZZZZZZZ9' } }, bundle], [app])), { team: TEAM });
  await assert.rejects(check(who, apple([], [])), /not registered/);
  await assert.rejects(check(who, apple([bundle], [])), /no app for/);
  await assert.rejects(check(who, apple([], [], 401)), /does not accept the key/);
  await assert.rejects(check(who, apple([], [], 403)), /«Admin»/);
  await assert.rejects(check(who, apple([], [], 503)), Hint);
});

test('the app keeps its rights, for the App Store', () => {
  const rights = entitlements(readFileSync(path.join(webRoot, 'ios', 'App', 'App', 'App.entitlements'), 'utf8'), TEAM);
  assert.ok(!rights.includes('$('));
  assert.match(rights, /<key>aps-environment<\/key>\s*<string>production</);
  assert.match(rights, new RegExp(`<key>keychain-access-groups</key>\\s*<array>\\s*<string>${TEAM}\\.${BUNDLE_ID}<`));
  assert.match(rights, new RegExp(`<key>application-identifier</key>\\s*<string>${TEAM}\\.${BUNDLE_ID}<`));
  assert.match(exportOptions(TEAM), /<key>destination<\/key><string>upload<[\s\S]*<string>ABCDE12345</);
});

test('the public log never names the account holder', () => {
  const said = redact(`note: fine\nerror: No profile for team "Jane Doe" matching "Cloud Managed Apple Distribution: Jane Doe (${TEAM})" jane@doe.example /Users/runner/x`);
  assert.match(said, /No profile for team/);
  for (const secret of ['Jane', 'Doe', TEAM, 'doe.example', '/Users', 'note']) assert.ok(!said.includes(secret), secret);
});

test('the contact address comes from the privacy page', () => {
  assert.equal(contactOf('<a href="mailto:hello@atelier.example">'), 'hello@atelier.example');
  assert.throws(() => contactOf('<p>[contact e-mail]</p>'), Hint);
});

test('Apple’s keys are only there for a run by hand from main, and a push to main never waits for a Mac', () => {
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /branches-ignore: \[main\]/);
  assert.ok(!workflow.includes('pull_request'));
  assert.match(workflow, /if: github\.event_name == 'push' \|\| github\.ref == 'refs\/heads\/main'/);
  assert.match(workflow, /environment: \$\{\{ github\.event_name == 'workflow_dispatch' && 'testflight' \|\| '' \}\}/);
  const steps = workflow.split(/\n {6}- /).filter((step) => step.includes('secrets.'));
  assert.equal(steps.length, 2);
  for (const step of steps) assert.match(step, /if: github\.event_name == 'workflow_dispatch'/);
});
