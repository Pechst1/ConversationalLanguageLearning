// The phone app without a Mac of one's own: the steps of .github/workflows/testflight.yml that are more than
// one command. docs/ops/testflight-without-a-mac.md says what the owner does.
//
//   node scripts/testflight.mjs contact          the server's contact address, into $GITHUB_ENV
//   node scripts/testflight.mjs check            is Apple ready for a build? the team, into $GITHUB_ENV
//   node scripts/testflight.mjs seal <archive>   writes the app's rights into an unsigned archive
//   node scripts/testflight.mjs send <archive>   signs it with Apple's own certificate and uploads it
//
// The archive is built unsigned and signed only when it is sent. Signing it while building would leave a new
// development certificate in the Apple account with every run, because each run is a new machine.
//
// The logs of this repository are public, and Apple's answers and Xcode's output name the account holder. So
// only our own sentences are printed, and Xcode's error lines without names (`redact`); besides, `check` has
// GitHub hide the holder's name in every later line.
import { spawnSync } from 'node:child_process';
import { createPrivateKey, sign } from 'node:crypto';
import { appendFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const BUNDLE_ID = 'com.pixellab.feuilleton';
const APPLE = 'https://api.appstoreconnect.apple.com/v1';
const webRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

/** A problem the owner can solve: it is said in one sentence, without a stack. */
export class Hint extends Error {}

/** The .p8 file's text, as it is or as base64; pasted on a phone it may have lost its line breaks. */
export function keyPem(raw) {
  const text = String(raw ?? '').trim();
  const pem = text.includes('BEGIN PRIVATE KEY') ? text : Buffer.from(text, 'base64').toString('utf8');
  const body = pem.match(/-----BEGIN PRIVATE KEY-----([\s\S]+?)-----END PRIVATE KEY-----/)?.[1].replace(/\\n|\s/g, '');
  if (!body) throw new Hint('ASC_KEY is not the text of the .p8 file: it begins with -----BEGIN PRIVATE KEY----- and ends with -----END PRIVATE KEY-----.');
  return `-----BEGIN PRIVATE KEY-----\n${body.match(/.{1,64}/g).join('\n')}\n-----END PRIVATE KEY-----\n`;
}

export function credentials(env = process.env) {
  const id = String(env.ASC_KEY_ID ?? '').trim();
  const issuer = String(env.ASC_ISSUER_ID ?? '').trim();
  const missing = [['ASC_KEY_ID', id], ['ASC_ISSUER_ID', issuer], ['ASC_KEY', String(env.ASC_KEY ?? '').trim()]].filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) throw new Hint(`Not entered in the GitHub environment «testflight» yet: ${missing.join(', ')}.`);
  const pem = keyPem(env.ASC_KEY);
  try {
    createPrivateKey(pem);
  } catch {
    throw new Hint('ASC_KEY is not complete: copy the whole text of the .p8 file once more.');
  }
  return { id, issuer, pem };
}

/** The short-lived pass Apple's API asks for (ES256, at most 20 minutes). */
export function token({ id, issuer, pem }, now = Math.floor(Date.now() / 1000)) {
  const part = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const body = `${part({ alg: 'ES256', kid: id, typ: 'JWT' })}.${part({ iss: issuer, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
  return `${body}.${sign('sha256', Buffer.from(body), { key: pem, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}

/** Whether Apple has everything a build needs. Returns the team and the words no log may show; throws a `Hint` for whatever the owner has to do. */
export async function check(who, ask = fetch) {
  const get = async (where) => {
    const answer = await ask(`${APPLE}${where}`, { headers: { Authorization: `Bearer ${token(who)}` } });
    if (answer.status === 401) throw new Hint('Apple does not accept the key: ASC_KEY_ID, ASC_ISSUER_ID and ASC_KEY have to belong together, and the key must not be revoked.');
    if (answer.status === 403) throw new Hint('Apple refuses the key: it needs the role «Admin», and the newest agreement has to be accepted at appstoreconnect.apple.com under Business.');
    if (!answer.ok) throw new Hint(`Apple’s server answered ${answer.status}. Try again later.`);
    return (await answer.json()).data ?? [];
  };
  // the filter also finds ids that merely begin with ours
  const bundle = (await get(`/bundleIds?filter[identifier]=${BUNDLE_ID}&limit=200`)).find((b) => b.attributes?.identifier === BUNDLE_ID);
  if (!bundle) throw new Hint(`The app id ${BUNDLE_ID} is not registered in this Apple account: developer.apple.com → Identifiers → + → App IDs, with Push Notifications.`);
  const app = (await get(`/apps?filter[bundleId]=${BUNDLE_ID}&limit=200`)).find((a) => a.attributes?.bundleId === BUNDLE_ID);
  if (!app) throw new Hint(`App Store Connect has no app for ${BUNDLE_ID} yet: Apps → + → New App.`);
  const team = bundle.attributes.seedId;
  if (!/^[A-Z0-9]{10}$/.test(team ?? '')) throw new Hint('Apple did not name the team of the app id.');
  const rights = await get(`/bundleIds/${bundle.id}/bundleIdCapabilities`);
  if (!rights.some((r) => r.attributes?.capabilityType === 'PUSH_NOTIFICATIONS')) throw new Hint(`The app id ${BUNDLE_ID} has no Push Notifications: developer.apple.com → Identifiers → the app id → tick it.`);
  const holders = await get('/users?filter[roles]=ACCOUNT_HOLDER&limit=10');
  const secret = holders.flatMap(({ attributes: { firstName = '', lastName = '', username = '' } }) => [`${firstName} ${lastName}`.trim(), ...`${firstName} ${lastName}`.split(/\s+/), username]);
  return { team, secret: Array.from(new Set(secret)).filter((word) => word.length > 2) };
}

export function contactOf(html) {
  const found = html.match(/href="mailto:([^"?]+@[^"?]+)"/)?.[1];
  if (!found) throw new Hint('The server’s privacy page names no contact address (LEGAL_CONTACT_EMAIL).');
  return found;
}

/** The app's rights with this team in place of Xcode's variables. */
export const entitlements = (xml, team) => xml
  .replaceAll('$(AppIdentifierPrefix)', `${team}.`)
  .replace(/(<key>aps-environment<\/key>\s*<string>)development/, '$1production')
  .replace('<dict>', `<dict>\n\t<key>application-identifier</key>\n\t<string>${team}.${BUNDLE_ID}</string>\n\t<key>com.apple.developer.team-identifier</key>\n\t<string>${team}</string>`);

export const exportOptions = (team) => `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>method</key><string>app-store-connect</string>
	<key>destination</key><string>upload</string>
	<key>signingStyle</key><string>automatic</string>
	<key>teamID</key><string>${team}</string>
	<key>manageAppVersionAndBuildNumber</key><false/>
	<key>uploadSymbols</key><true/>
</dict>
</plist>
`;

/** Xcode's error lines, without the account holder's name, the team, addresses and folders. */
export const redact = (text) => text.split('\n').filter((line) => /error|not permitted|denied/i.test(line)).slice(-25).map((line) => line
  .replace(/\bUserInfo=.*/, 'UserInfo=…')
  .replace(/\bteamName=.*/, 'teamName=…')
  .replace(/((?:Apple |iPhone |iOS |Cloud Managed )*(?:Distribution|Development|Developer)): [^"\n]*?\([A-Z0-9]{10}\)/g, '$1: …')
  .replace(/\b([Tt]eam|for|account|user) (?:"[^"]*"|“[^”]*”|'[^']*'(?!\w)|‘[^’]*’(?!\w))/g, (all, word) => (all.includes(BUNDLE_ID) ? all : `${word} "…"`))
  .replace(/\b([Tt]eam) [^"“'‘:;,]*?\([A-Z0-9]{10}\)/g, '$1 …')
  .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '…@…')
  .replace(/\b(?=[A-Z0-9]*\d)[A-Z0-9]{10}\b/g, '…')
  .replace(/\/(?:Users|var|private)\/\S+/g, '…')).join('\n');

const run = (command, args) => {
  const done = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (done.status !== 0) throw new Error(`${command} failed\n${redact(`${done.stdout ?? ''}\n${done.stderr ?? ''}\n${done.error ?? ''}`)}`);
  return `${done.stdout}`;
};
/** Hidden in every later line of the public log. */
const hide = (value) => console.log(`::add-mask::${value}`);
const remember = (name, value) => {
  hide(value);
  if (process.env.GITHUB_ENV) appendFileSync(process.env.GITHUB_ENV, `${name}=${value}\n`);
};
const appIn = (archive) => {
  const apps = path.join(archive, 'Products', 'Applications');
  return path.join(apps, readdirSync(apps).find((name) => name.endsWith('.app')));
};
const teamOf = (env) => {
  if (!/^[A-Z0-9]{10}$/.test(env.APPLE_TEAM_ID ?? '')) throw new Error('APPLE_TEAM_ID is missing: run `check` first.');
  return env.APPLE_TEAM_ID;
};

/** An unsigned app carries no rights, and signing for the App Store only keeps the ones that are there. */
function seal(archive, team) {
  const app = appIn(archive);
  const dir = mkdtempSync(path.join(os.tmpdir(), 'atelier-'));
  const rights = path.join(dir, 'app.entitlements');
  writeFileSync(rights, entitlements(readFileSync(path.join(webRoot, 'ios', 'App', 'App', 'App.entitlements'), 'utf8'), team));
  const parts = path.join(app, 'Frameworks');
  for (const part of existsSync(parts) ? readdirSync(parts) : []) run('codesign', ['--force', '--sign', '-', path.join(parts, part)]);
  run('codesign', ['--force', '--sign', '-', '--entitlements', rights, '--generate-entitlement-der', app]);
  run('codesign', ['--verify', '--deep', '--strict', app]);
  const kept = run('codesign', ['-d', '--entitlements', '-', '--xml', app]);
  for (const right of ['aps-environment', 'keychain-access-groups', `${team}.${BUNDLE_ID}`]) if (!kept.includes(right)) throw new Error(`The app has lost a right: ${right.replace(team, '…')}`);
  rmSync(dir, { recursive: true });
  console.log('The app carries its rights: push and keychain.');
}

function send(archive, team, who) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'atelier-'));
  const [key, options] = [path.join(dir, `AuthKey_${who.id}.p8`), path.join(dir, 'ExportOptions.plist')];
  try {
    writeFileSync(key, who.pem, { mode: 0o600 });
    writeFileSync(options, exportOptions(team));
    run('xcodebuild', ['-exportArchive', '-archivePath', archive, '-exportPath', path.join(dir, 'out'), '-exportOptionsPlist', options,
      '-allowProvisioningUpdates', '-authenticationKeyPath', key, '-authenticationKeyID', who.id, '-authenticationKeyIssuerID', who.issuer]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  console.log('Uploaded. Apple prepares the build for some minutes, then TestFlight offers it on the phone.');
}

async function main([what, archive], env = process.env) {
  if (what === 'contact') {
    const page = await fetch(`${env.ATELIER_API_URL}/privacy`, { signal: AbortSignal.timeout(60000) });
    remember('NEXT_PUBLIC_LEGAL_CONTACT_EMAIL', contactOf(await page.text()));
  } else if (what === 'check') {
    const { team, secret } = await check(credentials(env));
    for (const word of secret) hide(word);
    remember('APPLE_TEAM_ID', team);
    console.log('Apple is ready for a build.');
  } else if (what === 'seal' && archive) seal(path.resolve(archive), teamOf(env));
  else if (what === 'send' && archive) send(path.resolve(archive), teamOf(env), credentials(env));
  else throw new Error('testflight.mjs contact | check | seal <archive> | send <archive>');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => {
    console.log(`::error title=TestFlight::${error.message.replaceAll('\n', '%0A')}`);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### ${error instanceof Hint ? 'Still to do' : 'It did not work'}\n\n${error.message}\n`);
    process.exit(1);
  });
}
