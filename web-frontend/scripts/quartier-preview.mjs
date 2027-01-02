// The quarter to try, in the real app, on a server and a database of its own that are thrown away at the end:
//   node scripts/quartier-preview.mjs          on this computer:  http://localhost:4680
//   node scripts/quartier-preview.mjs --wlan   also for a phone in the same Wi-Fi; the address is printed
// The page that opens first asks which day it should be. Every choice is a new learner; no real account is touched, no
// model is asked. Ctrl+C ends it. Needs Postgres and the Python environment of the tests (`WALK_PYTHON`, else ~/.venvs/atelier).
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdtempSync } from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import { homedir, networkInterfaces, tmpdir } from 'node:os';
import path from 'node:path';

const PORT = 4680;
const wlan = process.argv.includes('--wlan');
const venv = path.join(homedir(), '.venvs/atelier/bin/python');
if (!process.env.WALK_PYTHON && existsSync(venv)) process.env.WALK_PYTHON = venv;
process.env.SECRET_KEY ||= randomBytes(32).toString('hex');
const { startStack } = await import('../e2e/lib/stack.mjs');
const { registerLearner } = await import('../e2e/lib/session.mjs');

const TAG = 24 * 3600 * 1000;
/** So many episodes played, the last one `vor` days ago, two free days after every fifth. */
const gespielt = (n, vor = 1, mehr = {}) => {
  const done = {};
  for (let i = 1; i <= n; i += 1) done[i] = new Date(Date.now() - vor * TAG - (n - i) * TAG - Math.floor((n - i) / 5) * 2 * TAG).toISOString();
  return { v: 1, compte: 2, done, at: null, chosen: {}, said: n * 6, version: 'A2', vu: ['arrivee', 'maison', 'voisins', 'visite', ...Object.keys(done).map((d) => `avis-${d}`)], ...mehr };
};
const TAGE = {
  neu: ['Ganz neu', 'Kennenlernen, Einstufung, dann das Viertel', null],
  rundgang: ['Nach der allerersten Folge', 'das Viertel stellt sich vor', () => gespielt(1, 0, { vu: ['arrivee'] })],
  visite0: ['Einführung übersprungen', 'das Viertel vor der ersten Folge', () => gespielt(0, 1, { vu: ['arrivee'] })],
  visite8: ['Folge 8 wartet, Rundgang noch nicht gesehen', 'wer schon spielt, sieht ihn einmal', () => gespielt(7, 1, { vu: ['arrivee', 'maison', 'voisins'] })],
  heute: ['Folge 8 wartet', 'ein gewöhnlicher Tag', () => gespielt(7)],
  fertig: ['Heute schon gespielt', 'so sieht es nach der Folge aus', () => gespielt(8, 0)],
  frei: ['Freier Tag', 'nach fünf Folgen', () => gespielt(5)],
  lange: ['Nach fünf Wochen zurück', 'mit Rückblick', () => gespielt(8, 36)],
  ende: ['Alle Folgen erzählt', 'das Viertel bei vollem Licht', () => gespielt(30)],
};
const seite = () => `<!DOCTYPE html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Das Viertel ausprobieren</title>
<style>body{margin:0;padding:28px 20px 60px;background:#f1ece1;color:#14110d;font:17px/1.45 system-ui,sans-serif}main{max-width:430px;margin:auto}h1{font-size:1.5rem;margin:0 0 6px}p{margin:0 0 18px}
form{display:grid;gap:10px}button{padding:14px 16px;border:0;border-radius:16px;background:#faf6ec;box-shadow:0 3px 0 #d8cfba;font:inherit;text-align:left;cursor:pointer}button b{display:block}button small{color:#5f5848}
fieldset{display:flex;gap:18px;border:0;padding:0;margin:0 0 6px}a{color:#1d3a8a}</style>
<main><h1>Das Viertel ausprobieren</h1><p>Welcher Tag soll es sein? Jede Wahl legt ein frisches Testkonto an.</p><form method="post" action="/vorschau">
<fieldset><label><input type="radio" name="lang" value="de" checked> Deutsch</label><label><input type="radio" name="lang" value="en"> English</label></fieldset>
<fieldset><label><input type="radio" name="quartier" value="on" checked> mit Viertel</label><label><input type="radio" name="quartier" value="off"> bisherige Startseite</label></fieldset>
${Object.entries(TAGE).map(([id, [t, d]]) => `<button name="tag" value="${id}"><b>${t}</b><small>${d}</small></button>`).join('')}</form>
<p style="margin-top:22px"><a href="/jour">Zurück zum zuletzt gewählten Tag</a><br><a href="/jour?quartier=on">Viertel einschalten</a> · <a href="/jour?quartier=off">Viertel ausschalten</a></p></main></html>`;

const secret = randomBytes(24).toString('hex');
console.log('Die Vorschau wird vorbereitet, das dauert etwa eine Minute …');
const stack = await startStack({ logDir: mkdtempSync(path.join(tmpdir(), 'quartier-')), secret, tokenMinutes: 60 * 24, grammar: true, revue: true, comptoir: true });
const ende = async () => { await stack.stop(); process.exit(0); };
process.on('SIGINT', ende);
process.on('SIGTERM', ende);

const lies = (req) => new Promise((ok) => { let s = ''; req.on('data', (d) => { s += d; }); req.on('end', () => ok(new URLSearchParams(s))); });
async function anlegen(req, res) {
  const wahl = await lies(req);
  const tag = TAGE[wahl.get('tag')] ?? TAGE.heute;
  const l = await registerLearner({ api: stack.api, secret, native: wahl.get('lang') === 'en' ? 'en' : 'de', level: 'A2', tag: 'vorschau' });
  const etat = tag[2]?.();
  if (etat) {
    const r = await fetch(`${stack.api}/jour/state`, { method: 'PUT', headers: { 'content-type': 'application/json', authorization: `Bearer ${l.accessToken}` }, body: JSON.stringify({ rev: 0, owner: l.id, etat }) });
    if (!r.ok) throw new Error(`state refused: ${r.status} ${await r.text()}`);
  }
  // what the last learner left on this device goes first; the switch is set by the address
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'set-cookie': `next-auth.session-token=${l.cookie}; Path=/; HttpOnly; SameSite=Lax` });
  res.end(`<script>for(const k of Object.keys(localStorage))if(k.startsWith('atelier.'))localStorage.removeItem(k);location.replace('/jour?quartier=${wahl.get('quartier') === 'off' ? 'off' : 'on'}')</script>`);
}

// One address for page and server, so that a phone needs no other: the app's own code names the server by this computer's
// inner address, which is put right on the way through.
const innen = stack.api;
const weiter = (req, res, port) => {
  const aussen = `http://${req.headers.host}/api/v1`;
  const headers = { ...req.headers, 'accept-encoding': 'identity' };
  if (port === stack.apiPort) delete headers.origin;
  const up = http.request({ host: port === stack.apiPort ? '127.0.0.1' : 'localhost', port, path: req.url, method: req.method, headers }, (r) => {
    if (!/javascript/.test(r.headers['content-type'] ?? '')) { res.writeHead(r.statusCode, r.headers); r.pipe(res); return; }
    const teile = [];
    r.on('data', (d) => teile.push(d));
    r.on('end', () => {
      const text = Buffer.from(Buffer.concat(teile).toString('utf8').split(innen).join(aussen));
      const h = { ...r.headers, 'content-length': text.length };
      delete h['transfer-encoding'];
      res.writeHead(r.statusCode, h);
      res.end(text);
    });
  });
  up.on('error', () => { if (!res.headersSent) res.writeHead(502); res.end(); });
  req.pipe(up);
};
const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/vorschau/') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(seite()); return; }
  if (req.url === '/vorschau' && req.method === 'POST') { anlegen(req, res).catch((e) => { res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }); res.end(String(e)); }); return; }
  weiter(req, res, req.url.startsWith('/api/v1/') ? stack.apiPort : stack.webPort);
});
server.on('upgrade', (req, socket, head) => {
  const up = net.connect(stack.webPort, 'localhost', () => {
    up.write(`${req.method} ${req.url} HTTP/1.1\r\n${Object.entries(req.headers).map(([k, v]) => `${k}: ${v}`).join('\r\n')}\r\n\r\n`);
    up.write(head);
    socket.pipe(up).pipe(socket);
  });
  up.on('error', () => socket.destroy());
  socket.on('error', () => up.destroy());
});
server.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Unter http://localhost:${PORT} läuft schon eine Vorschau.` : e); void ende(); });
server.listen(PORT, wlan ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`\nBereit:  http://localhost:${PORT}`);
  if (wlan) for (const n of Object.values(networkInterfaces()).flat()) if (n.family === 'IPv4' && !n.internal) console.log(`iPhone im selben WLAN:  http://${n.address}:${PORT}`);
  console.log('Beenden mit Ctrl+C.\n');
  if (process.platform === 'darwin' && !process.argv.includes('--still')) spawn('open', [`http://localhost:${PORT}`], { stdio: 'ignore' });
});
