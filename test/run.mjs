// End-to-end check in headless Chrome over file://. Run: node test/run.mjs   (takes about 3 minutes)
import { open } from './cdp.mjs';
import assert from 'node:assert/strict';
const p = await open('file://' + new URL('../index.html', import.meta.url).pathname);
await p.sleep(600);

// Countdown: the run exists at once, the drill starts only at zero, presses meanwhile do nothing, stop works during it.
const cd = await p.ev(`(async () => {
  const $ = s => document.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms)), o = {};
  FT.setPref('countdown', 0.5); FT.go('reaction'); FT.start('reaction');
  o.id = FT.run.id; o.hidden = $('#v-reaction .count').hidden; o.text = $('#v-reaction .count b').textContent; o.msg = $('#v-reaction .msg').textContent;
  $('#v-reaction .stage').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
  o.msgAfterTap = $('#v-reaction .msg').textContent;
  const sp = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }); document.body.dispatchEvent(sp); o.spaceHeld = sp.defaultPrevented; // Space must not scroll the page
  await sleep(750);
  o.hiddenAfter = $('#v-reaction .count').hidden; o.msgAfter = $('#v-reaction .msg').textContent;
  FT.start('reaction'); FT.stop(); o.stopped = FT.run === null && $('#v-reaction .count').hidden;
  FT.go('schulte'); FT.start('schulte');
  o.placeholders = document.querySelectorAll('#v-schulte .grid button.hide').length; await sleep(750);
  o.cells = [...document.querySelectorAll('#v-schulte .grid button')].filter(b => b.textContent).length; FT.stop();
  FT.setPref('countdown', 0); // the rest of this file drives drills directly
  return o; })()`);
console.log(JSON.stringify(cd));

// Touch: a sideways swipe moves between drills, resists at the ends, and does nothing during a run. Tabs switch on the way down.
const sw = await p.ev(`(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), ids = [...document.querySelectorAll('.drill')].map(v => v.id.slice(2));
  const swipe = async dx => {
    const el = document.querySelector('#v-' + FT.view + ' h1'), ev = (t, x) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: x, clientY: 300 }));
    ev('pointerdown', 200); for (let i = 1; i <= 8; i++) { ev('pointermove', 200 + dx * i / 8); await sleep(16); } ev('pointerup', 200 + dx); await sleep(700);
  };
  const o = {}; FT.go(ids[0]);
  await swipe(-260); o.next = FT.view === ids[1];
  await swipe(260); o.back = FT.view === ids[0];
  await swipe(260); o.wall = FT.view === ids[0] && !document.querySelector('#v-' + ids[0]).style.transform;
  await swipe(-30); o.short = FT.view === ids[0];
  const quick = async dx => { const el = document.querySelector('#v-' + FT.view + ' h1'), ev = (t, x) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 8, pointerType: 'touch', clientX: x, clientY: 300 }));
    ev('pointerdown', 200); for (let i = 1; i <= 4; i++) { ev('pointermove', 200 + dx * i / 4); await sleep(16); } ev('pointerup', 200 + dx); await sleep(230); };
  await quick(-260); await quick(-260); o.twice = FT.view === ids[2]; // back to back, no dead time
  await quick(-260); FT.go('settings'); await sleep(300); o.tapWins = FT.view === 'settings'; FT.go(ids[0]);
  FT.start(ids[0]); await swipe(-260); o.heldInRun = FT.view === ids[0] && FT.run !== null; FT.stop();
  const tab = document.querySelector('.tabbar [data-go=settings]');
  tab.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 })); o.tabDown = FT.view === 'settings' && tab.classList.contains('dn');
  tab.click(); o.tabStill = FT.view === 'settings';
  o.lock = getComputedStyle(document.documentElement).overscrollBehaviorY;
  FT.go(ids[0]); return o; })()`);
// Daily plan: one drill per group, stable within a day, prefers what was not practised, moves N-back up after three strong runs.
const pl = await p.ev(`(() => { const D = 864e5, t0 = new Date().setHours(0, 0, 0, 0), rows = [];
  for (let i = 0; i < 6; i++) rows.push({ t: t0 - D + i * 1000, drill: 'stroop', cfg: '', score: 600, acc: 1 }, { t: t0 - D + i * 1000, drill: 'schulte', cfg: '5×5 · 经典', score: 30 + i, acc: 1 });
  for (let i = 0; i < 3; i++) rows.push({ t: t0 - D + 9000 + i, drill: 'nback', cfg: '2-back', score: 95, acc: 0.95 });
  rows.sort((a, b) => a.t - b.t);
  const a = FT.plan(rows, t0), b = FT.plan(rows, t0), byId = Object.fromEntries(a.map(t => [t.id, t]));
  const after = FT.plan([...rows, { t: t0 + 5, drill: a[0].id, cfg: a[0].cfg, score: 1, acc: 1 }], t0);
  return { n: a.length, same: JSON.stringify(a) === JSON.stringify(b), attention: a[0].id, inhibit: a[1].id, nback: byId.nback.cfg, set: byId.nback.set, open: a.every(t => t.got === null), done: after[0].got, others: after.slice(1).every(t => t.got === null) }; })()`);
assert.deepEqual(pl, { n: 5, same: true, attention: 'sart', inhibit: pl.inhibit, nback: '3-back', set: { n: 3 }, open: true, done: 1, others: true });
assert.notEqual(pl.inhibit, 'stroop', 'a drill never done beats one done yesterday');

// Install offer: shown when the browser says the app can be installed, "稍后" is remembered.
const inst = await p.ev(`(() => { const t = document.querySelector('#toast'), fire = () => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.prompted = true; }; dispatchEvent(e); };
  localStorage.removeItem('ft-noinstall'); fire(); const o = { shown: t.classList.contains('on') && t.textContent.includes('安装') };
  document.querySelector('#toastGo').click(); o.prompted = window.prompted === true && !t.classList.contains('on');
  fire(); document.querySelector('#toastLater').click(); fire(); o.remembered = !t.classList.contains('on'); localStorage.removeItem('ft-noinstall'); return o; })()`);
assert.deepEqual(inst, { shown: true, prompted: true, remembered: true });
console.log(JSON.stringify(sw));
assert.deepEqual(sw, { next: true, back: true, wall: true, short: true, twice: true, tapWins: true, heldInRun: true, tabDown: true, tabStill: true, lock: 'none' });
assert.equal(cd.id, 'reaction'); assert.equal(cd.hidden, false); assert.match(cd.text, /^0\.[1-5]$/); assert.equal(cd.msg, ''); assert.equal(cd.msgAfterTap, ''); assert.equal(cd.spaceHeld, true);
assert.equal(cd.hiddenAfter, true); assert.equal(cd.msgAfter, '等待变绿'); assert.equal(cd.stopped, true);
assert.equal(cd.placeholders, 25); assert.equal(cd.cells, 25);
const key = async (k, code = k) => { for (const type of ['keyDown', 'keyUp']) await p.send('Input.dispatchKeyEvent', { type, key: k, code, text: type === 'keyDown' && k.length === 1 ? k : undefined }); await p.sleep(80); };

const played = await p.ev(`(async () => {
  const $ = s => document.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms));
  const dn = el => el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
  const result = id => $('#v-' + id + ' .result'), num = id => result(id).querySelector('.num').firstChild.textContent;
  const out = { kind: FT.store.kind };
  // Schulte 3x3, hide mode, one wrong tap
  FT.go('schulte');
  for (const [k, v] of [['size', '3'], ['mark', 'hide']]) { const s = $('#v-schulte [data-opt=' + k + ']'); s.value = v; s.dispatchEvent(new Event('change')); }
  FT.start('schulte');
  const cells = [...document.querySelectorAll('#v-schulte .grid button')], cell = n => cells.find(b => b.textContent === String(n));
  dn(cell(5)); out.afterWrong = $('#v-schulte .status').textContent;
  dn(cell(1)); out.hidden = cell(1).classList.contains('hide');
  for (let i = 2; i <= 9; i++) dn(cell(i));
  while (!result('schulte')) await sleep(30);
  out.schulte = num('schulte');
  // Stroop: always answer the ink
  FT.go('stroop'); FT.start('stroop');
  while (!result('stroop')) { const w = $('#v-stroop .word'); if (w.textContent) dn($('#v-stroop [data-ans="' + w.dataset.ink + '"]')); await sleep(25); }
  out.stroop = result('stroop').innerText;
  // Go/No-Go: respond to green only
  FT.go('gonogo'); FT.start('gonogo');
  while (!result('gonogo')) { if ($('#v-gonogo .shape').classList.contains('go')) { await sleep(160); dn($('#v-gonogo .stage')); } await sleep(25); }
  out.gonogo = result('gonogo').innerText;
  // Task switching: the bot reads the cue and the digit and always answers right
  FT.go('taskswitch'); FT.start('taskswitch');
  while (!result('taskswitch')) { const w = $('#v-taskswitch .word'), d = +w.textContent; if (d) dn($('#v-taskswitch [data-ans="' + ($('#v-taskswitch .cue').dataset.rule === '0' ? +(d % 2 === 0) : +(d > 5)) + '"]')); await sleep(25); }
  out.taskswitch = result('taskswitch').innerText;
  // Antisaccade: tap the half opposite the dot
  FT.go('antisaccade'); FT.start('antisaccade');
  while (!result('antisaccade')) { const st = $('#v-antisaccade .stage'), sd = st.dataset.side; if (sd) { await sleep(150); const b = st.getBoundingClientRect();
    st.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: sd === 'l' ? b.right - 20 : b.left + 20, clientY: b.top + 50 })); } await sleep(25); }
  out.antisaccade = result('antisaccade').innerText;
  // SART: press every digit but 3
  FT.go('sart'); FT.start('sart');
  { let seen = ''; while (!result('sart')) { const t = $('#v-sart .letter').textContent; if (t && !seen) { if (t !== '3') dn($('#v-sart .stage')); } seen = t; await sleep(20); } }
  out.sart = result('sart').innerText;
  // 2-back: respond to true targets only
  FT.go('nback'); FT.start('nback');
  const seen = []; let blank = true;
  while (!result('nback')) {
    const t = $('#v-nback .letter').textContent;
    if (t && blank) { seen.push(t); const i = seen.length - 1; if (i >= 2 && seen[i] === seen[i - 2]) dn($('#v-nback .stage')); }
    blank = !t; await sleep(25);
  }
  out.nback = result('nback').innerText;
  // Reaction: one early press, then respond to green
  FT.go('reaction'); FT.start('reaction');
  dn($('#v-reaction .stage')); out.foul = $('#v-reaction .msg').textContent;
  while (!result('reaction')) { if ($('#v-reaction .stage').dataset.s === 'go') { await sleep(160); dn($('#v-reaction .stage')); await sleep(60); } await sleep(25); }
  out.reaction = result('reaction').innerText;
  out.rows = (await FT.store.all()).map(({ t, id, ...r }) => r);
  return out;
})()`);
console.log(JSON.stringify(played, null, 1));
assert.equal(played.kind, 'IndexedDB');
assert.equal(played.afterWrong, '找 1'); assert.equal(played.hidden, true);
assert.equal(played.rows.length, 8);
const row = d => played.rows.find(r => r.drill === d);
assert.equal(row('schulte').cfg, '3×3 · 消失'); assert.equal(row('schulte').errors, 1);
assert.equal(row('stroop').acc, 1); assert.equal(row('stroop').trials.length, 30);
assert.equal(row('gonogo').misses, 0); assert.equal(row('gonogo').falseAlarms, 0); assert.equal(row('gonogo').acc, 1);
assert.equal(row('nback').score, 100); assert.equal(row('nback').falseAlarms, 0); assert.equal(row('nback').cfg, '2-back');
assert.equal(row('reaction').fouls, 1); assert.ok(row('reaction').trials.every(x => x >= 150 && x <= 230), 'reaction times should match the 160 ms bot');
assert.ok(row('gonogo').trials.every(x => x >= 150 && x <= 230), 'go/no-go times should match the 160 ms bot'); assert.equal(row('gonogo').early, 0); assert.equal(row('reaction').trials.length, 5); assert.equal(played.foul, '太早了');

// Hotkeys: R starts, Delete/Backspace/Escape stop, a stopped run is not recorded, rebinding works
const st = () => p.ev(`JSON.stringify([FT.run && FT.run.id, document.querySelector('#v-schulte .status').textContent])`);
await p.ev(`FT.go('schulte')`);
await key('r', 'KeyR'); assert.equal(JSON.parse(await st())[0], 'schulte');
await key('Backspace'); assert.deepEqual(JSON.parse(await st()), [null, '已停止，这次不记录。']);
await key('r', 'KeyR'); await key('Delete'); assert.equal(JSON.parse(await st())[0], null);
await key('r', 'KeyR'); await key('Escape'); assert.equal(JSON.parse(await st())[0], null);
// Theme choice is applied and remembered
await p.ev(`FT.go('settings'); document.querySelector('#themes [data-v=gold]').click()`);
assert.equal(await p.ev(`document.documentElement.dataset.theme + '|' + JSON.parse(localStorage.getItem('ft-prefs')).theme`), 'gold|gold');
await p.ev(`FT.go('settings'); document.querySelector('[data-bind=keyRestart]').click()`);
await key('g', 'KeyG');
assert.equal(await p.ev(`document.querySelector('[data-bind=keyRestart]').textContent`), 'G');
await p.ev(`FT.go('schulte')`);
await key('r', 'KeyR'); assert.equal(JSON.parse(await st())[0], null);
await key('g', 'KeyG'); assert.equal(JSON.parse(await st())[0], 'schulte');
await key('Escape');
assert.equal(await p.ev(`FT.store.all().then(r => r.length)`), 8);

// Persistence across reload, then export -> clear -> import -> import again
await p.send('Page.reload'); await p.sleep(900);
assert.equal(await p.ev(`FT.store.all().then(r => r.length)`), 8);
assert.equal(await p.ev(`document.documentElement.dataset.theme`), 'gold');
const trip = await p.ev(`(async () => { const text = await FT.exportText(); await FT.store.clear(); const empty = (await FT.store.all()).length;
  const a = await FT.importRows(JSON.parse(text)), b = await FT.importRows(JSON.parse(text));
  const bad = await FT.importRows([{ t: 1, drill: 'nope', score: 1 }, { t: 2, drill: 'stroop', score: 'x' }, null, { t: 3, drill: 'schulte', level: 5, score: 30, cfg: undefined, evil: '<img>' }]);
  const old = (await FT.store.all()).find(r => r.t === 3);
  return { empty, a, b, bad, old, n: (await FT.store.all()).length }; })()`);
console.log(JSON.stringify(trip));
assert.equal(trip.empty, 0); assert.deepEqual(trip.a, { added: 8, skipped: 0 }); assert.deepEqual(trip.b, { added: 0, skipped: 8 });
assert.deepEqual(trip.bad, { added: 1, skipped: 3 }); assert.equal(trip.old.cfg, '5×5 · 经典'); assert.equal('evil' in trip.old, false);

// Records view renders for every drill without throwing
assert.equal(row('taskswitch').acc, 1); assert.equal(row('taskswitch').trials.length, 40); assert.equal(typeof row('taskswitch').switchCost, 'number');
assert.equal(row('antisaccade').acc, 1); assert.ok(row('antisaccade').trials.every(x => x >= 140 && x <= 230), 'antisaccade times should match the 150 ms bot');
assert.equal(row('sart').acc, 1); assert.equal(row('sart').falseAlarms, 0); assert.equal(row('sart').trials.length, 53);
// Every drill belongs to a group, and the lists are grouped
assert.equal(await p.ev(`document.querySelectorAll('#sideDrills .nav').length + '/' + document.querySelectorAll('#sideDrills .cap').length + '/' + document.querySelectorAll('#picker button').length`), '8/5/8');
for (const d of ['schulte', 'sart', 'stroop', 'gonogo', 'antisaccade', 'taskswitch', 'nback', 'reaction']) {
  const html = await p.ev(`(async () => { FT.go('stats'); const s = document.querySelector('#stDrill'); s.value = '${d}'; s.dispatchEvent(new Event('change')); await new Promise(r => setTimeout(r, 200)); return document.querySelector('#stBody').innerText; })()`);
  assert.match(html, /训练次数/);
}

// Statistics fixtures for the Python cross-check
const y = [312, 298, 305, 280, 291, 276, 284, 269, 277, 262, 270, 255, 266, 249, 258, 262];
const stats = await p.ev(`(() => { const S = FT.S, y = ${JSON.stringify(y)}; return JSON.stringify({ mean: S.mean(y), sd: S.sd(y), median: S.median(y), q25: S.quantile(y, .25),
  ts: S.theilSen(y), mk: S.mannKendall(y), ci: S.bootCI(y), perm: S.permTest(y.slice(0, 8), y.slice(8)), permSame: S.permTest([1,2,3,4,5,6], [1,2,3,4,5,6]),
  cdf: [-2.5, -1, 0, 0.3, 1.96].map(S.normCdf), probit: [0.001, 0.02, 0.3, 0.5, 0.9, 0.999].map(S.probit), dp: S.dprime(6, 0, 0, 14), dp2: S.dprime(20, 10, 3, 7) }); })()`);
console.log('STATS ' + stats);

// No network requests of any kind
const urls = p.events.filter(e => e.method === 'Network.requestWillBeSent').map(e => e.params.request.url).filter(u => !u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:'));
assert.deepEqual(urls, []);
const errs = p.events.filter(e => e.method === 'Runtime.exceptionThrown');
assert.equal(errs.length, 0, JSON.stringify(errs));
console.log('ALL PASSED');
p.close(); process.exit(0);
