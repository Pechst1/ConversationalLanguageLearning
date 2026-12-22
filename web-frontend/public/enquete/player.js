// The player of «Pourquoi Odile est partie». It knows how to show a step; what happens is in story.js.

import { CLUES, DAYS, NAMES, TALKS, clipId, pageText } from './story.js';
import { asksClaude, norm, read, words } from './judge.js';

const stage = document.getElementById('stage');
const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Build an element. Text always goes in as text. */
function h(tag, props = {}, ...kids) {
  const [name, ...cls] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') el.style.cssText = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
  return el;
}

/** French typography: thin spaces before double signs and inside guillemets. */
const fr = (text) => String(text).replace(/ ([?!;:])/g, '\u202f$1').replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»');

// ---- state --------------------------------------------------------------------------------------

const KEY = 'enquete-odile-1';
const fresh = () => ({ v: 1, won: {}, facts: 0, page: null, bets: {}, clues: [], links: [], pocket: {}, days: {}, said: [],
  lang: (navigator.language || '').toLowerCase().startsWith('de') ? 'de' : 'en', sound: true, updated: 0 });
let S = fresh();
let cloud = null;
let writing = Promise.resolve();
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* a private window: play without memory */ }

function save() {
  S.updated = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* same */ }
  if (cloud) { const copy = JSON.parse(JSON.stringify(S)); writing = writing.then(() => cloud.set(copy)).catch(() => {}); }
}
/** Where the page can keep data beyond this browser, the same game continues on the phone and the laptop. */
const played = (state) => Object.values(state.days || {}).filter((d) => d.done).length;
let waiting = null; // a further game from another device, found while a day was being played here
function adopt({ doc, data }) {
  if (data) S = { ...fresh(), ...JSON.parse(JSON.stringify(data)) };
  cloud = doc; waiting = null;
}
async function connect() {
  const loaded = S.updated;
  try {
    const db = window.claude?.use ? await window.claude.use('db') : null;
    if (!db) return;
    const doc = db.doc('plays/main');
    let snap = await doc.get();
    for (let i = 0; i < 3 && snap.metadata?.fromCache; i += 1) { await wait(3000); snap = await doc.get(); }
    if (snap.metadata?.fromCache) return; // not a real answer: never write over what may be there
    const data = snap.exists ? snap.data() : null;
    const newer = data && (data.updated || 0) > loaded;
    if (newer && !atHome) { waiting = { doc, data }; return; }
    adopt({ doc, data: newer ? data : null });
    if (!newer && S.updated) save();
  } catch { /* the browser's own memory is enough */ }
}
const native = (o) => (o ? o[S.lang] || o.en : '');
const minutes = () => 3 + [1, 2, 3, 4].filter((d) => S.won[d]).length;
const view = () => ({ ...S, ally: S.page === 'margaux' || S.won[1] === true });

// ---- sound --------------------------------------------------------------------------------------

// All clips of a day are one file, cut up by voices.json. There is a single player: a phone only lets a line
// play by itself (after a reply, say) on a player the person has already started with a tap.
const voice = new Audio();
let clips = null; const packs = {}; let playing = 0; let url = null;
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
addEventListener('click', () => { if (!voice.src) { voice.src = SILENCE; voice.play().catch(() => {}); } }, { capture: true, once: true });
const index = async () => (clips ||= fetch('audio/voices.json').then((r) => r.json()).catch(() => { clips = null; return {}; }));
const pack = async (n) => (packs[n] ||= fetch(`audio/day-${n}.mp3`).then((r) => r.arrayBuffer()).catch(() => { delete packs[n]; return null; }));

async function speak(line) {
  const me = ++playing; voice.pause();
  if (!S.sound || !line || line.who === 'recit' || line.made) return;
  const at = (await index())[clipId(line.who, line.fr)];
  const data = at && await pack(at[0]);
  if (!data || me !== playing) return;
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(new Blob([data.slice(at[1], at[1] + at[2])], { type: 'audio/mpeg' }));
  voice.src = url;
  await new Promise((done) => { voice.onended = done; voice.onerror = done; voice.onpause = done; voice.play().catch(done); });
}

// ---- pieces ------------------------------------------------------------------------------------

const picture = (img, extra = '') => h(`div.pic${extra}`, {}, h('img', { src: `img/${img}.webp`, alt: '' }));
function show(kind, ...kids) {
  stage.className = kind; stage.replaceChildren(...kids.filter(Boolean)); scrollTo(0, 0);
}
const button = (label, onclick, cls = '') => h(`button.go${cls}`, { type: 'button', onclick }, label);
const next = () => ({ de: 'Weiter', en: 'Continue' })[S.lang];

/** One spoken or told line, large. Tapping «?» shows the translation. */
function lineView(line) {
  const gloss = h('p.gloss', { hidden: !line.open }, native(line));
  const box = h(`div.line.w-${line.who}`, {},
    line.who === 'recit' ? null : h('span.who', {}, NAMES[line.who]),
    h('p.fr', { lang: 'fr' }, fr(line.fr)), gloss);
  return { box, reveal: () => { gloss.hidden = !gloss.hidden; } };
}

/** Lines one at a time under a picture. */
function lines(img, list, { cta, cls = '' } = {}) {
  return new Promise((done) => {
    let i = 0; let current = null; let shown = img; let busy = false;
    const slot = h('div.slot', { 'aria-live': 'polite' });
    const pic = picture(img, cls);
    const step = (by) => {
      if (busy) return;
      if (i + by >= list.length) { speak(null); done(); return; }
      i = Math.max(0, i + by); draw(); busy = true; setTimeout(() => { busy = false; }, 180);
    };
    const back = h('button.quiet', { type: 'button', onclick: () => step(-1), 'aria-label': 'Zurück, back' }, '‹');
    const help = h('button.quiet', { type: 'button', onclick: () => current.reveal() }, S.lang === 'de' ? 'Übersetzen' : 'Translate');
    const again = h('button.quiet', { type: 'button', onclick: () => speak(list[i]) }, S.lang === 'de' ? 'Hören' : 'Listen');
    const on = button('', () => step(1));
    function draw() {
      const l = list[i];
      if (l.img && l.img !== shown) { shown = l.img; pic.firstChild.src = `img/${l.img}.webp`; }
      current = lineView(l); slot.replaceChildren(current.box);
      back.disabled = i === 0; again.hidden = l.who === 'recit';
      on.textContent = i === list.length - 1 && cta ? cta : next();
      speak(l);
    }
    pic.addEventListener('click', () => step(1));
    show('scene', pic, h('section.words', {}, slot, h('nav', {}, back, help, again, on)));
    draw();
  });
}

// ---- things you can read ------------------------------------------------------------------------

const DOCS = {
  affiche: { de: 'Verkauf des Hauses. Unterschrift am Mittwoch, 23. Dezember, zehn Uhr, beim Notar. An der Tür steht: geöffnet von 7 Uhr bis Mitternacht.',
    en: 'Sale of the building. Signing on Wednesday 23 December, ten o’clock, at the notary’s. On the door: open from 7 a.m. to midnight.',
    draw: () => [h('div.sheet', {}, h('b', {}, 'Vente de l’immeuble'), h('p', {}, 'Signature : mercredi 23 décembre, 10 h'), h('p', {}, 'chez Maître Vasseur, notaire'), h('p.sig', {}, 'Gérance Marchand')),
      h('div.plate', {}, h('b', {}, 'Le Mistral'), 'ouvert de 7 h à minuit')] },
  coupee: { de: '13. März. M. hat mich gebeten… Der Rest ist abgeschnitten.', en: '13 March. M. asked me… The rest has been cut off.',
    draw: () => [h('div.stub', {}, h('span', {}, '13 mars.'), h('span', {}, 'M. m’a demandé'))] },
  caisse: { de: 'Ein Kassenbon: Le Mistral, 6. Dezember, 6:12 Uhr, ein Kaffee mit Sahne.', en: 'A receipt: Le Mistral, 6 December, 6:12, one coffee with cream.',
    draw: (tap) => [h('div.receipt', {}, ...[['nom', 'LE MISTRAL'], ['date', '06/12/2026'], ['heure', '06:12'], ['creme', '1 café crème   3,20 €']]
      .map(([id, text]) => (tap ? h('button', { type: 'button', 'data-spot': id, onclick: (e) => tap(id, e.currentTarget) }, text) : h('span', {}, text))))] },
  bus: { de: 'Ein Busticket: Linie 46, Sonntag, 12. März 2023. Von Hand: „mit M.“', en: 'A bus ticket: line 46, Sunday 12 March 2023. By hand: “with M.”',
    draw: () => [h('div.ticket', {}, h('b', {}, '46'), h('p', {}, 'dimanche 12 mars 2023'), h('span.hand', {}, 'avec M.'))] },
  cle: { de: '„Odile, 4. Stock“', en: '“Odile, 4th floor”', draw: () => [h('div.tag', {}, h('span.hand', {}, 'Odile, 4e étage'))] },
  enveloppe: { de: '„Für dich. Wenn du Französisch sprichst.“', en: '“For you. When you speak French.”',
    draw: () => [h('div.envelope', {}, h('span.hand', {}, 'Pour toi.'), h('span.hand', {}, 'Quand tu parleras français.'))] },
};

function withThing(img, parts) {
  const pic = picture(img, '.dim'); pic.append(h('div.thing', {}, parts)); return pic;
}

function docStep(step) {
  return new Promise((done) => {
    const d = DOCS[step.doc]; const gloss = h('p.gloss', { hidden: true }, native(d));
    show('scene', withThing(step.img, d.draw()),
      h('section.words', {}, gloss, h('nav', {},
        h('button.quiet', { type: 'button', onclick: () => { gloss.hidden = !gloss.hidden; } }, S.lang === 'de' ? 'Übersetzen' : 'Translate'),
        button(step.cta ? fr(step.cta.fr) : next(), () => done()))));
  });
}

function lookStep(step) {
  return new Promise((done) => {
    const slot = h('div.slot', { 'aria-live': 'polite' });
    const nav = h('nav');
    const ask = h('div.ask', {}, h('p.fr', { lang: 'fr' }, fr(step.ask.fr)), h('p.gloss', {}, native(step.ask)));
    const tap = async (id, el) => {
      nav.replaceChildren(); el.classList.add(id === step.ok ? 'yes' : 'seen'); if (id === step.ok) ask.remove();
      const said = step.spots[id];
      slot.replaceChildren(...said.map((l) => lineView({ ...l, open: true }).box));
      if (id === step.ok) nav.replaceChildren(button(next(), () => { speak(null); done(); }));
      for (const l of said) await speak(l);
    };
    show('scene', withThing(step.img, DOCS[step.doc].draw(tap)), h('section.words', {}, ask, slot, nav));
  });
}

function polaroidStep(step) {
  const p = lines(step.img, step.lines);
  stage.classList.add('polaroid');
  stage.querySelector('.pic').append(h('span.hand', {}, step.hand));
  return p;
}

// ---- conversations ------------------------------------------------------------------------------

const QUESTION = /\?|^(est ce que|qu'est|qui|quoi|ou|quand|comment|pourquoi|tu as|tu es|tu fais|combien)\b/;

function clockText(conv, c) {
  const left = c.turns - c.used;
  if (conv.clock === 'gus') { const m = 40 + Math.round((20 / c.turns) * c.used); return [m >= 60 ? '8 h 00' : `7 h ${m}`, S.lang === 'de' ? 'Gus kommt um acht' : 'Gus arrives at eight']; }
  if (conv.clock === 'bus') return [`${left}`, S.lang === 'de' ? (left === 1 ? 'Haltestelle bis zum Zoo' : 'Haltestellen bis zum Zoo') : (left === 1 ? 'stop to the zoo' : 'stops to the zoo')];
  if (conv.clock === 'mots') return [`${Math.min(c.secs, conv.need)} / ${conv.need} s`, S.lang === 'de' ? `Gus sucht. Noch ${left} Sätze.` : `Gus is searching. ${left} replies left.`];
  if (conv.clock === 'lampe') return [`${left}`, S.lang === 'de' ? 'Sätze, dann geht das Licht aus' : 'replies before the light goes out'];
  return [`${left}`, S.lang === 'de' ? (left === 1 ? 'Minute' : 'Minuten') : (left === 1 ? 'minute' : 'minutes')];
}

function talkStep(step, dayNo) {
  const conv = TALKS[step.id];
  const c = { score: 0, used: 0, dry: 0, facts: new Set(), hit: new Set(), shown: {}, secs: 0, seen: new Set(), tu: 0, lost: 0, hinted: false,
    turns: conv.minutes ? minutes() : conv.turns, others: 0 };
  const log = [];
  return new Promise((done) => {
    let busy = true;
    const pic = picture(conv.img);
    const clock = h('div.clock');
    const facts = conv.facts ? h('div.facts', { 'aria-label': S.lang === 'de' ? 'Drei Dinge' : 'Three things' }, conv.facts.map(() => h('i'))) : null;
    const list = h('div.log', { 'aria-live': 'polite' });
    const field = h('textarea', { id: 'reply', rows: 1, maxlength: 400, lang: 'fr', autocapitalize: 'sentences', autocomplete: 'off', spellcheck: 'false',
      placeholder: S.lang === 'de' ? 'Antworte auf Französisch' : 'Answer in French' });
    const send = h('button.send', { type: 'submit' }, S.lang === 'de' ? 'Sagen' : 'Say it');
    const form = h('form', { onsubmit: (e) => { e.preventDefault(); say(); } }, field, send);
    const tools = h('div.tools');
    for (const [id, o] of Object.entries(conv.objects || {})) {
      tools.append(h('button.chip', { type: 'button', onclick: (e) => place(id, o, e.currentTarget) }, o.label));
    }
    const pocket = S.pocket[dayNo] || [];
    if (pocket.length) {
      const list2 = h('ul.pocket', { hidden: true }, pocket.map((p) => h('li', { lang: 'fr' }, fr(p))));
      tools.append(h('button.chip', { type: 'button', onclick: () => { list2.hidden = !list2.hidden; } }, `Ta poche (${pocket.length})`), list2);
    }
    field.addEventListener('focus', () => stage.classList.add('typing'));
    field.addEventListener('blur', () => setTimeout(() => stage.classList.remove('typing'), 150));
    field.addEventListener('input', () => { field.style.height = 'auto'; field.style.height = `${Math.min(field.scrollHeight, 110)}px`; });
    field.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); say(); } });

    const tick = () => {
      const [big, small] = clockText(conv, c);
      clock.replaceChildren(h('b', {}, big), h('span', {}, small));
      if (conv.clock === 'mots') clock.style.setProperty('--p', `${Math.min(100, (c.secs / conv.need) * 100)}%`);
      if (conv.clock === 'lampe') pic.style.filter = `brightness(${1 - 0.55 * (c.used / c.turns)})`;
      facts?.querySelectorAll('i').forEach((el, i) => el.classList.toggle('on', i < c.facts.size));
    };
    const bottom = () => { list.scrollTop = list.scrollHeight; };
    const lock = (on) => { busy = on; send.disabled = on; form.classList.toggle('wait', on); };
    async function add(l) {
      if (l.img) pic.firstChild.src = `img/${l.img}.webp`;
      log.push(l);
      const gloss = h('span.gloss', { hidden: !l.open }, native(l));
      list.append(h(`button.said.w-${l.who}`, { type: 'button', onclick: () => { gloss.hidden = !gloss.hidden || !native(l); speak(l); bottom(); } },
        l.who === 'recit' ? null : h('span.who', {}, NAMES[l.who]), h('span.fr', { lang: 'fr' }, fr(l.fr)), gloss));
      bottom();
      await Promise.race([speak(l), wait(S.sound && l.who !== 'recit' && !l.made ? 9000 : 1)]);
      await wait(l.who === 'recit' ? Math.min(1500, 350 + l.fr.length * 16) : 200);
    }
    const addAll = async (ls) => { for (const l of ls || []) await add(l); };

    async function place(id, o, el) {
      if (busy || c.shown[id]) return;
      lock(true); c.shown[id] = true; el.disabled = true; el.classList.add('used');
      await addAll(o.lines); lock(false);
    }

    async function say() {
      const text = field.value.trim();
      if (busy || !text) return;
      lock(true); field.value = ''; field.style.height = 'auto';
      list.append(h('p.mine', { lang: 'fr' }, fr(text))); bottom();
      const thinking = h('p.thinking', { 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
      list.append(thinking); bottom();
      const before = log.slice(); log.push({ who: 'learner', fr: text });
      const [r] = await Promise.all([read(conv, text, before, S.lang), wait(500)]);
      thinking.remove();
      S.said.push({ day: dayNo, text, ids: r.ids, better: r.better, why: r.why, by: r.by }); save();

      const n = norm(text);
      if (!r.french && c.lost < 2) { c.lost += 1; await add(conv.lost[0]); lock(false); return; }
      c.used += 1;
      if (conv.tu?.test.test(n)) { c.tu += 1; if (c.tu <= 1) await addAll(conv.tu.lines.map((l) => ({ ...l, open: true }))); }
      if (conv.clock === 'mots') await chatter(text, n, r); else await answer(r);
      for (const ev of conv.events || []) if (ev.at === c.used && (!ev.if || ev.if(view())) && !conv.win(c)) await addAll(ev.lines);
      tick();
      if (conv.win ? conv.win(c) : c.secs >= conv.need) return end(true);
      if (c.used >= c.turns) return end(false);
      if (conv.hint && !c.hinted && c.dry >= 2) { c.hinted = true; await add({ ...conv.hint, open: true }); }
      lock(false);
      return undefined;
    }

    const other = () => conv.other[c.others++ % conv.other.length];
    const made = (line) => ({ who: conv.who, fr: line, de: '', en: '', made: true });

    /** Monday: every new word is a second for Gus. */
    async function chatter(text, n, r) {
      if (conv.danger.test.test(n)) { c.secs = Math.max(0, c.secs - conv.danger.cost); await addAll(conv.danger.lines); return; }
      let gain = 0;
      for (const w of words(text)) if (!c.seen.has(w)) { c.seen.add(w); gain += 1; }
      const asked = QUESTION.test(n) && words(text).length >= 3;
      const was = c.secs; c.secs += gain + (asked ? 10 : 0); tick();
      if (was < conv.mid.at && c.secs >= conv.mid.at) pic.firstChild.src = `img/${conv.mid.img}.webp`;
      list.append(h('p.gain', {}, `+${gain}${asked ? ' + 10' : ''} s`)); bottom();
      await reply(r);
    }

    /** The character's answer to what was meant. Returns the intent it used. */
    async function reply(r) {
      const found = r.ids.map((id) => conv.intents.find((i) => i.id === id));
      const pick = found.find((i) => !c.hit.has(i.id)) || found[0];
      if (!pick) { await add(r.line ? made(r.line) : other()); return null; }
      if (pick.needs && !pick.needs(c)) { await addAll(pick.otherwise); return null; }
      if (!c.hit.has(pick.id)) { if (r.fits || !r.line || (pick.score ?? 0) !== 0) await addAll(pick.lines); else await add(made(r.line)); }
      else if (r.line) await add(made(r.line));
      else await addAll(pick.again || [other()]);
      return pick;
    }

    async function answer(r) {
      if (conv.facts) return tell(r);
      const pick = await reply(r);
      let gained = 0;
      for (const id of r.ids) {
        const i = conv.intents.find((x) => x.id === id);
        if (c.hit.has(id) || (i.needs && !i.needs(c))) continue;
        if ((i.score ?? 0) < 0 && i !== pick) continue;
        c.hit.add(id); c.score += i.score ?? 0; gained += Math.max(0, i.score ?? 0);
      }
      c.dry = gained ? 0 : c.dry + 1;
      return undefined;
    }

    /** Wednesday: three things he has to hear, and he asks for the one that is missing. */
    async function tell(r) {
      const told = r.ids.map((id) => conv.intents.find((i) => i.id === id)).filter((i) => i.fact && !c.facts.has(i.id));
      if (!told.length) { c.dry += 1; await reply({ ...r, ids: r.ids.filter((id) => !c.facts.has(id)) }); r.ids.forEach((id) => c.hit.add(id)); return; }
      c.dry = 0;
      for (const i of told) { c.facts.add(i.id); await addAll(i.lines); tick(); }
      const missing = conv.facts.find((f) => !c.facts.has(f) && told.at(-1).next[f]);
      if (missing && c.used < c.turns) await addAll(told.at(-1).next[missing]);
    }

    async function end(won) {
      if (conv.facts) { S.facts = c.facts.size; won = c.facts.size >= 3; } // eslint-disable-line no-param-reassign
      S.won[dayNo] = won; save(); tick();
      form.replaceWith(h('nav.after', {}, button(next(), () => { speak(null); done(); }))); tools.remove(); bottom();
    }

    show('talk', h('div.top', {}, pic, clock, facts),
      h('section.words', {}, h('div.goal', {}, h('p.fr', { lang: 'fr' }, fr(conv.goal.fr)), h('p.gloss', {}, native(conv.goal))), list, tools, form));
    tick(); lock(true);
    (async () => { await wait(400); await addAll(conv.open); lock(false); })();
  });
}

// ---- the case board -----------------------------------------------------------------------------

function boardStep(step) {
  return new Promise((done) => {
    const old = S.clues.slice();
    for (const id of step.add || []) if (!S.clues.includes(id)) S.clues.push(id);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    const cards = {}; let first = null; let solved = false;
    const thread = (a, b, isNew) => {
      const box = wall.getBoundingClientRect(); const at = (id) => { const r = cards[id].getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + 9 - box.top]; };
      const [x1, y1] = at(a); const [x2, y2] = at(b);
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', `M${x1} ${y1} Q${(x1 + x2) / 2 + 14} ${(y1 + y2) / 2 + 30} ${x2} ${y2}`);
      p.setAttribute('pathLength', '1'); if (isNew) p.setAttribute('class', 'new'); svg.append(p);
    };
    const wall = h('div.wall', {}, svg, S.clues.map((id, i) => {
      const k = CLUES[id];
      cards[id] = h(`button.card${old.includes(id) ? '' : '.fresh'}`, { type: 'button', 'data-clue': id, style: `--r:${[-2.2, 1.6, -1, 2.4, -1.8, 1.2, -2, 1.8, -1.2][i]}deg;--i:${i}`, onclick: () => tap(id) },
        k.img ? h('img', { src: `img/${k.img}.webp`, alt: '' }) : null, h('span.hand', { lang: 'fr' }, fr(k.hand)), h('b', { lang: 'fr' }, k.t), h('small', {}, native(k)));
      return cards[id];
    }));
    const foot = h('section.foot');
    const head = h('h2', { lang: 'fr' }, fr('Pourquoi Odile est partie ?'));
    show('board', head, wall, foot);
    const redraw = () => { svg.replaceChildren(); const b = wall.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`); S.links.forEach(([a, b2]) => cards[a] && cards[b2] && thread(a, b2)); };
    const ro = new ResizeObserver(redraw); ro.observe(wall); redraw();
    const finish = () => { ro.disconnect(); speak(null); save(); done(); };

    async function tap(id) {
      if (solved || !step.link) return;
      if (!first) { first = id; cards[id].classList.add('held'); return; }
      if (first === id) { cards[id].classList.remove('held'); first = null; return; }
      const pair = [first, id]; cards[first].classList.remove('held'); first = null;
      if (step.link.every((x) => pair.includes(x))) {
        solved = true; S.links.push(step.link); save(); thread(step.link[0], step.link[1], true);
        pair.forEach((x) => cards[x].classList.add('linked'));
        const low = cards[pair[0]].offsetTop > cards[pair[1]].offsetTop ? pair[0] : pair[1];
        cards[low].scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
        await wait(calm ? 0 : 700); sayAll(step.says);
      } else { const l = { ...step.wrong, open: true }; foot.replaceChildren(ask(), lineView(l).box); speak(l); }
    }
    const ask = () => h('div.ask', {}, h('p.fr', { lang: 'fr' }, fr(step.ask.fr)), h('p.gloss', {}, native(step.ask)));
    function sayAll(ls) {
      let i = 0;
      const draw = () => {
        const v = lineView(ls[i]);
        foot.replaceChildren(v.box, h('nav', {}, h('button.quiet', { type: 'button', onclick: v.reveal }, S.lang === 'de' ? 'Übersetzen' : 'Translate'),
          button(next(), () => { i += 1; if (i < ls.length) draw(); else if (step.settle) settle(foot, step.settle, finish); else finish(); })));
        speak(ls[i]);
      };
      draw();
    }
    if (step.intro) {
      foot.replaceChildren(h('p.lead', {}, S.lang === 'de'
        ? 'Das weißt du schon. Am Mittwoch um zehn unterschreibt Monsieur Marchand den Verkauf des Hauses. Finde vorher heraus, warum Odile gegangen ist. Jeder Tag, den du gewinnst, gibt dir am Mittwoch eine Minute mehr mit ihm.'
        : 'This is what you already know. On Wednesday at ten, Monsieur Marchand signs the sale of the building. Find out before then why Odile left. Every day you win gives you one more minute with him on Wednesday.'), h('nav', {}, button(next(), finish)));
    } else foot.replaceChildren(ask());
  });
}

/** What you bet yesterday, and what is true. */
function settle(where, { bet, truth }, then) {
  const mine = S.bets[bet]; const all = DAYS.flatMap((d) => d.steps).find((s) => s.t === 'bet' && s.id === bet).options;
  const label = (id) => fr(all.find((o) => o[0] === id)?.[1] || '');
  if (!mine) { then(); return; }
  const right = mine === truth;
  where.replaceChildren(h(`div.settle${right ? '.right' : ''}`, {},
    h('p', {}, S.lang === 'de' ? 'Deine Wette war:' : 'You bet on:'), h('b', { lang: 'fr' }, label(mine)),
    h('p', {}, right ? (S.lang === 'de' ? 'Du hattest recht.' : 'You were right.') : (S.lang === 'de' ? 'Daneben. Die Wahrheit:' : 'Wrong. The truth:')),
    right ? null : h('b.truth', { lang: 'fr' }, label(truth))), h('nav', {}, button(next(), then)));
}

// ---- betting, choosing, the minute --------------------------------------------------------------

function betStep(step) {
  return new Promise((done) => {
    show('bet', h('h2', {}, S.lang === 'de' ? 'Deine Wette' : 'Your bet'), h('div.ask', {}, h('p.fr', { lang: 'fr' }, fr(step.ask.fr)), h('p.gloss', {}, native(step.ask))),
      h('div.options', {}, step.options.map(([id, f, de, en]) => h('button', { type: 'button', onclick: () => { S.bets[step.id] = id; save(); done(); } }, h('b', { lang: 'fr' }, fr(f)), h('small', {}, S.lang === 'de' ? de : en)))),
      h('p.small', {}, S.lang === 'de' ? 'Die Antwort kommt, wenn du sie findest.' : 'The answer comes when you find it.'));
  });
}
function choiceStep(step) {
  return new Promise((done) => {
    show('bet.choice', h('div.ask', {}, h('p.fr', { lang: 'fr' }, fr(step.ask.fr)), h('p.gloss', {}, native(step.ask))),
      h('div.options', {}, step.options.map(([id, f, de, en]) => h('button', { type: 'button', onclick: () => { S[step.key] = id; save(); done(); } }, h('b', { lang: 'fr' }, fr(f)), h('small', {}, S.lang === 'de' ? de : en)))));
    stage.className = 'bet choice';
  });
}
function minuteStep(step) {
  return new Promise((done) => {
    const won = S.won[step.day] === true; const n = minutes(); const de = S.lang === 'de';
    show('minute', h('p.big', {}, h('b', {}, String(n)), h('span', {}, 'minutes')), h('p.lead', {}, won
      ? (de ? 'Eine Minute gewonnen. So viele hast du am Mittwoch mit Monsieur Marchand.' : 'You won a minute. That’s how many you have with Monsieur Marchand on Wednesday.')
      : (de ? 'Heute keine Minute gewonnen. So viele hast du am Mittwoch mit Monsieur Marchand.' : 'No minute won today. That’s how many you have with Monsieur Marchand on Wednesday.')),
    h('div.dots', { 'aria-hidden': 'true' }, Array.from({ length: 7 }, (_, i) => h(`i${i < n ? '.on' : ''}${won && i === n - 1 ? '.new' : ''}`))), h('nav', {}, button(next(), () => done())));
  });
}

// ---- your sentences, and tomorrow's -------------------------------------------------------------

function phrasesStep(dayNo) {
  const rows = S.said.filter((s) => s.day === dayNo && s.better).slice(-3);
  if (!rows.length) return Promise.resolve();
  return new Promise((done) => {
    show('paper', h('h2', {}, S.lang === 'de' ? 'Deine Sätze' : 'Your sentences'),
      h('p.lead', {}, S.lang === 'de' ? 'Alle haben dich verstanden. So sagt man es noch besser.' : 'Everyone understood you. This is how to say it even better.'),
      h('div.fixes', {}, rows.map((s) => h('article', {}, h('p.was', { lang: 'fr' }, s.text), h('p.fr', { lang: 'fr' }, fr(s.better)), s.why ? h('p.small', {}, s.why) : null))),
      h('nav', {}, button(next(), () => done())));
  });
}

const bare = (w) => w.replace(/[?!.,;:]+$/, '');
function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

function prepStep(step, dayNo) {
  return new Promise((done) => {
    let at = 0; const got = []; S.pocket[dayNo + 1] = got;
    const intro = () => show('paper', h('h2', {}, S.lang === 'de' ? 'Für morgen' : 'For tomorrow'), h('p.fr.why', { lang: 'fr' }, fr(step.why.fr)), h('p.lead', {}, native(step.why)),
      h('p.lead', {}, S.lang === 'de' ? 'Bau fünf Sätze. Was du schaffst, steckst du ein und hast es morgen dabei.' : 'Build five sentences. The ones you get go in your pocket, and you have them with you tomorrow.'),
      h('nav', {}, h('button.quiet', { type: 'button', onclick: () => { save(); done(); } }, S.lang === 'de' ? 'Ohne Vorbereitung' : 'Go unprepared'), button(S.lang === 'de' ? 'Los' : 'Start', ask)));
    function ask() {
      if (at >= step.items.length) { finish(); return; }
      const [text, de, en, note] = step.items[at];
      const goal = text.replace(/ ([?!])$/, '').split(' ').map(bare).filter((w) => /[\p{L}]/u.test(w));
      const low = (w, i) => (i === 0 && !/^(M|Mistral)$/.test(w) ? w[0].toLowerCase() + w.slice(1) : w);
      const target = goal.map(low);
      const stray = step.items.filter((_, i) => i !== at).flatMap((x) => x[0].split(' ').map(bare)).filter((w) => /^[a-zà-ÿ’]{2,}$/.test(w) && !target.includes(w));
      const pool = shuffle([...target, ...shuffle(stray).slice(0, 2)]).map((w, id) => ({ w, id }));
      let put = []; let tries = 0;
      const answer = h('div.answer', { 'aria-live': 'polite' }); const tiles = h('div.tiles'); const foot = h('div.foot'); const nav = h('nav');
      const check = button(S.lang === 'de' ? 'Prüfen' : 'Check', test);
      const draw = (marks) => {
        answer.replaceChildren(...put.map((t, i) => h(`button.tile${marks ? (marks[i] ? '.yes' : '.no') : ''}`, { type: 'button', onclick: () => { put = put.filter((x) => x !== t); draw(); } }, t.w)));
        tiles.replaceChildren(...pool.map((t) => h('button.tile', { type: 'button', disabled: put.includes(t), onclick: () => { put.push(t); draw(); } }, t.w)));
        check.disabled = put.length === 0;
      };
      function test() {
        const ok = put.length === target.length && put.every((t, i) => t.w === target[i]);
        if (ok || tries >= 1) { settleItem(ok); return; }
        tries += 1; draw(put.map((t, i) => t.w === target[i]));
        foot.replaceChildren(h('p.small', {}, S.lang === 'de' ? 'Grün sitzt richtig. Noch ein Versuch.' : 'Green is in place. One more try.'));
      }
      function settleItem(ok) {
        if (ok) got.push(text);
        save(); tiles.remove(); answer.replaceChildren(h(`p.fr${ok ? '.got' : ''}`, { lang: 'fr' }, fr(text)));
        foot.replaceChildren(h('p.small', {}, ok ? (S.lang === 'de' ? 'Eingesteckt.' : 'In your pocket.') : (S.lang === 'de' ? 'So geht er. Diesmal bleibt er hier.' : 'This is how it goes. This one stays behind.')), note ? h('p.small', {}, native(note)) : '');
        nav.replaceChildren(button(next(), () => { at += 1; ask(); })); speak({ who: 'lila', fr: text });
      }
      show('paper', h('p.count', {}, `${at + 1} / ${step.items.length}`), h('p.lead.ask', {}, S.lang === 'de' ? de : en), answer, tiles, foot, nav);
      nav.append(check); draw();
    }
    function finish() {
      save();
      show('paper', h('h2', {}, S.lang === 'de' ? `${got.length} Sätze in der Tasche` : `${got.length} sentences in your pocket`), h('ul.got', {}, got.map((g) => h('li', { lang: 'fr' }, fr(g)))), h('nav', {}, button(next(), () => done())));
    }
    intro();
  });
}

// ---- Tuesday: the page with holes ---------------------------------------------------------------

function holesStep(step) {
  return new Promise((done) => {
    const holes = step.text.filter((r) => r.w); let at = 0; let tries = 0;
    const page = h('div.page', { lang: 'fr' }); const foot = h('section.words');
    const rowOf = new Map();
    for (const r of step.text) {
      if (r.stub) { page.append(h('p.cut', {}, fr(r.stub))); continue; }
      if (r.d) { page.append(h('p.date', {}, r.d)); continue; }
      const gap = r.w ? h('span.gap', {}, '\u00a0') : null;
      const p = h('p', {}, fr(r.a) + (r.w && !r.tight ? ' ' : ''), gap, r.b ? (/^[.,]/.test(r.b) ? fr(r.b) : ` ${fr(r.b)}`) : ''); rowOf.set(r, { p, gap }); page.append(p);
    }
    const inked = h('span.inked', { role: 'button', tabindex: '0', 'aria-label': S.lang === 'de' ? 'durchgestrichenes Wort' : 'crossed-out word' }, step.last.w);
    const lastRow = h('p.last', { hidden: true }, `${step.last.a} `, inked, '.'); page.append(lastRow);
    show('scene.holes', picture(step.img, '.dim'), page, foot); stage.className = 'scene holes';

    const ask = () => {
      if (at >= holes.length) { ink(); return; }
      const r = holes[at]; tries = 0; const { gap } = rowOf.get(r);
      page.querySelectorAll('.now').forEach((el) => el.classList.remove('now')); gap.classList.add('now');
      const field = h('input', { id: 'word', type: 'text', lang: 'fr', autocapitalize: 'none', autocomplete: 'off', spellcheck: 'false', 'aria-label': S.lang === 'de' ? 'Fehlendes Wort' : 'Missing word' });
      const tip = h('div.tiles');
      const right = (w) => { gap.textContent = w; gap.classList.remove('now'); gap.classList.add('found'); at += 1; ask(); };
      const test = (v) => {
        if ([r.w, ...(r.alt || [])].some((w) => norm(w) === norm(v))) { right(r.w); return; }
        tries += 1; field.value = ''; field.classList.add('no'); setTimeout(() => field.classList.remove('no'), 400);
        tip.replaceChildren(...shuffle(r.tiles).map((w) => h('button.tile', { type: 'button', onclick: (e) => { if (w === r.w) right(w); else e.currentTarget.disabled = true; } }, w)));
      };
      foot.replaceChildren(h('div.ask', {}, h('p.fr', { lang: 'fr' }, fr(step.ask.fr)), h('p.gloss', {}, native(r))),
        h('form.word', { onsubmit: (e) => { e.preventDefault(); if (field.value.trim()) test(field.value); } }, field, h('button.send', { type: 'submit' }, S.lang === 'de' ? 'Schreiben' : 'Write')), tip);
      gap.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    };
    /** Hold the crossed-out word until the ink gives way. */
    function ink() {
      lastRow.hidden = false; let hold = null;
      foot.replaceChildren(h('div.ask', {}, h('p.fr', { lang: 'fr' }, fr(step.lastAsk.fr)), h('p.gloss', {}, native(step.lastAsk))));
      lastRow.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      const open = () => {
        if (inked.classList.contains('open')) return;
        inked.classList.add('open'); speak({ who: 'odile', fr: pageText(step) });
        foot.replaceChildren(h('p.gloss', {}, native(step.last)), h('nav', {}, button(next(), () => settle(foot, step.settle, () => { speak(null); done(); }))));
      };
      const down = (e) => { e.preventDefault(); inked.classList.add('press'); hold = setTimeout(open, 1100); };
      const up = () => { clearTimeout(hold); inked.classList.remove('press'); };
      inked.addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up);
      inked.addEventListener('contextmenu', (e) => e.preventDefault());
      inked.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    }
    ask();
  });
}

// ---- the letter and the question at the end ----------------------------------------------------

async function letterStep(step) {
  const sheet = h('div.page.letter', { lang: 'fr' }); const foot = h('section.words');
  show('scene holes', picture(step.img), sheet, foot); stage.className = 'scene holes letterstep';
  for (const l of step.lines) {
    const gloss = h('span.gloss', { hidden: true }, native(l));
    sheet.append(h('p', { onclick: () => { gloss.hidden = !gloss.hidden; } }, fr(l.fr), gloss));
    await new Promise((r) => { speak(l); foot.replaceChildren(h('nav', {}, h('button.quiet', { type: 'button', onclick: () => { gloss.hidden = !gloss.hidden; } }, S.lang === 'de' ? 'Übersetzen' : 'Translate'), button(next(), r))); });
  }
  speak(null);
}
function verdictStep() {
  return new Promise((done) => {
    const de = S.lang === 'de';
    const note = h('textarea', { id: 'note', rows: 4, placeholder: de ? 'Wo war es langweilig, falsch oder zu schwer?' : 'Where was it boring, wrong or too hard?' }); note.value = S.note || '';
    const pick = (v) => { S.verdict = v; S.note = note.value.trim(); save(); show('bet', h('p.fr', { lang: 'fr' }, v === 'oui' ? 'Alors, à demain.' : 'Alors, merci d’avoir essayé.'),
      h('p.lead', {}, de ? 'Gespeichert. Sag Claude Bescheid, dass du fertig bist.' : 'Saved. Tell Claude you have finished.'), h('nav', {}, button(de ? 'Zur Übersicht' : 'Back to the start', () => done()))); };
    show('bet', h('h2', { lang: 'fr' }, 'À suivre'), h('p.lead', {}, de ? 'Tag sechs gibt es noch nicht. Willst du wissen, wer in der Rue de Lancry wartet?' : 'Day six doesn’t exist yet. Do you want to know who is waiting in the rue de Lancry?'),
      note, h('div.options.two', {}, h('button', { type: 'button', onclick: () => pick('oui') }, h('b', {}, 'Oui')), h('button', { type: 'button', onclick: () => pick('non') }, h('b', {}, 'Non'))));
  });
}
async function endStep(step) {
  await lines(step.img, [step.line], { cta: S.lang === 'de' ? 'Bis morgen' : 'See you tomorrow' });
}

// ---- running a day ------------------------------------------------------------------------------

let atHome = true; let run = 0;
async function play(dayNo) {
  const day = DAYS[dayNo - 1]; const me = ++run; atHome = false;
  const info = (S.days[dayNo] ||= { at: 0, started: new Date().toISOString() });
  if (info.done) { info.at = 0; delete info.done; info.replays = (info.replays || 0) + 1; }
  save(); let seen = 0;
  $('where').textContent = `${day.day} · ${day.title}`;
  const todo = async (steps) => {
    for (const s of steps) {
      if (me !== run) return;
      if (s.t === 'when') { await todo(s.if(view()) ? s.then : s.else || []); continue; }
      seen += 1;
      if (seen <= info.at) continue;
      await one(s, dayNo);
      if (me !== run) return;
      info.at = seen; save();
    }
  };
  preload(day.steps); index(); pack(dayNo);
  await todo(day.steps);
  if (me !== run) return;
  info.done = new Date().toISOString(); save(); home();
}
function one(s, dayNo) {
  switch (s.t) {
    case 'scene': return lines(s.img, s.lines);
    case 'doc': return docStep(s);
    case 'look': return lookStep(s);
    case 'polaroid': return polaroidStep(s);
    case 'talk': return talkStep(s, dayNo);
    case 'board': return boardStep(s);
    case 'bet': return betStep(s);
    case 'choice': return choiceStep(s);
    case 'set': S[s.key] = s.value; return Promise.resolve();
    case 'minute': return minuteStep(s);
    case 'phrases': return phrasesStep(dayNo);
    case 'prep': return prepStep(s, dayNo);
    case 'holes': return holesStep(s);
    case 'letter': return letterStep(s);
    case 'verdict': return verdictStep();
    case 'end': return endStep(s);
    default: throw new Error(`unknown step ${s.t}`);
  }
}
function preload(steps) {
  const want = new Set();
  const walk = (x) => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (k === 'img' && typeof v === 'string') want.add(v); else if (k === 'id' && x.t === 'talk') walk(TALKS[v]); else walk(v); } };
  walk(steps); want.forEach((n) => { new Image().src = `img/${n}.webp`; });
}

/** A day opens at five in the morning after the one before it. */
function opensAt(n) {
  const before = S.days[n - 1]?.done; if (n === 1) return 0; if (!before) return Infinity;
  const d = new Date(before); d.setHours(5, 0, 0, 0); if (new Date(before) >= d) d.setDate(d.getDate() + 1); return d.getTime();
}

function home() {
  run += 1; atHome = true; speak(null);
  if (waiting) { adopt({ doc: waiting.doc, data: played(waiting.data) >= played(S) ? waiting.data : null }); save(); } $('where').textContent = ''; const de = S.lang === 'de';
  const rows = DAYS.map((d) => {
    const info = S.days[d.n]; const at = opensAt(d.n); const open = at <= Date.now(); const going = info && !info.done && info.at > 0;
    const state = info?.done ? (S.won[d.n] === false ? (de ? 'Gespielt, nicht gewonnen' : 'Played, not won') : (de ? 'Gespielt' : 'Played')) : going ? (de ? 'Weiterspielen' : 'Carry on') : open ? (de ? 'Jetzt spielen' : 'Play now') : at === Infinity ? '' : (de ? 'Ab morgen früh' : 'From tomorrow morning');
    const early = !open && at !== Infinity;
    return h(`li.${info?.done ? 'past' : open ? 'open' : early ? 'shut.soon' : 'shut'}`, {}, h('button', { type: 'button', disabled: at === Infinity || early, onclick: () => play(d.n) },
      h('span.day', { lang: 'fr' }, d.day), h('b', { lang: 'fr' }, fr(d.title)), at === Infinity ? null : h('small', {}, info?.done || open ? native(d.teaser) : ''), h('em', {}, state)),
    early ? h('button.quiet', { type: 'button', onclick: () => { (S.days[d.n] ||= { at: 0, started: new Date().toISOString() }).early = true; play(d.n); } }, de ? 'Ich kann nicht warten' : 'I can’t wait') : null);
  });
  const begun = Object.keys(S.days).length > 0;
  show('home', h(`div.hero${begun ? '.low' : ''}`, {}, picture('cover'), h('div.title', {}, h('h1', { lang: 'fr' }, 'Pourquoi Odile est partie'),
    h('p', {}, de ? 'Ein Fall in fünf Tagen. Du löst ihn auf Französisch.' : 'A case in five days. You solve it in French.'))),
  h('ol.days', {}, rows),
  asksClaude() && !S.said.length ? h('p.small', {}, de ? 'Beim ersten Satz fragt die Seite, ob sie dein Claude benutzen darf. Sag Ja: Dann versteht sie auch holpriges Französisch und verbessert dich.' : 'At your first sentence the page asks to use your Claude. Say yes: then it understands clumsy French too, and corrects you.') : null,
  h('p.small', {}, cloud ? (de ? 'Deine Antworten werden mit dieser Seite gespeichert, damit Claude sie nach dem Test lesen kann.' : 'Your answers are saved with this page so that Claude can read them after the test.') : (de ? 'Dein Spielstand liegt in diesem Browser.' : 'Your progress is kept in this browser.')),
  S.updated && Object.keys(S.days).length ? h('button.quiet.reset', { type: 'button', onclick: (e) => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = de ? 'Wirklich alles löschen?' : 'Really delete everything?'; return; } const keep = { lang: S.lang, sound: S.sound }; S = { ...fresh(), ...keep }; save(); home(); } }, de ? 'Von vorn beginnen' : 'Start over') : null);
  if (begun) stage.querySelector('.open, .soon')?.scrollIntoView({ block: 'nearest' });
}

function bar() {
  $('lang').textContent = S.lang === 'de' ? 'DE' : 'EN'; $('sound').setAttribute('aria-pressed', String(S.sound)); $('sound').setAttribute('aria-label', S.lang === 'de' ? 'Stimmen' : 'Voices');
}
$('home').onclick = home;
$('lang').onclick = () => { S.lang = S.lang === 'de' ? 'en' : 'de'; save(); bar(); if (atHome) home(); };
$('sound').onclick = () => { S.sound = !S.sound; if (!S.sound) speak(null); save(); bar(); };
bar(); home();
connect().then(() => { if (atHome) { bar(); home(); } });
addEventListener('claude-ready', () => { if (atHome) home(); });
