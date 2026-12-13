import { open } from './cdp.mjs';
const out = process.argv[2];
const p = await open('file://' + new URL('../index.html', import.meta.url).pathname);
await p.sleep(600);
await p.ev(`FT.setPref('countdown', 0)`);
// Seed plausible rows so the records view has something to draw (test profile only).
await p.ev(`(async () => { const rows = []; let t = Date.now() - 32 * 864e5;
  for (let i = 0; i < 34; i++) { t += 864e5 * (0.3 + Math.random() * 0.6); const s = 290 - i * 1.6 + (Math.random() - 0.5) * 40;
    rows.push({ t, drill: 'reaction', cfg: '', score: Math.round(s), acc: null, fouls: 0, trials: [0,1,2,3,4].map(() => Math.round(s + (Math.random() - 0.5) * 50)) }); }
  await FT.importRows(rows); })()`);
const views = [['schulte', "FT.go('schulte'); FT.start('schulte')"], ['stroop', "FT.go('stroop'); FT.start('stroop'); new Promise(r => setTimeout(r, 900))"],
  ['reaction', "FT.go('reaction'); FT.start('reaction')"], ['idle', "FT.go('gonogo')"], ['stats', "(async () => { FT.go('stats'); await new Promise(r => setTimeout(r, 300)); (s => { s.value = 'reaction'; s.dispatchEvent(new Event('change')); })(document.querySelector('#stDrill')); await new Promise(r => setTimeout(r, 300)); })()"], ['settings', "FT.go('settings')"]];
for (const [name, js] of views) { await p.ev(js); await p.shot(`${out}/${name}-desktop.png`, 1280, 800); await p.shot(`${out}/${name}-phone.png`, 390, 844, name !== 'stats'); }
// Ready panel with history, the countdown, and a finished run (a 160 ms bot plays the reaction drill).
await p.ev("FT.go('reaction')"); await p.shot(`${out}/ready-desktop.png`, 1280, 800); await p.shot(`${out}/ready-phone.png`, 390, 844, true);
await p.ev("FT.setPref('countdown', 3); FT.start('reaction'); new Promise(r => setTimeout(r, 700))"); await p.shot(`${out}/countdown-desktop.png`, 1280, 800); await p.shot(`${out}/countdown-phone.png`, 390, 844, true);
await p.ev(`(async () => { FT.setPref('countdown', 0); FT.start('reaction'); const st = document.querySelector('#v-reaction .stage'), sleep = ms => new Promise(r => setTimeout(r, ms));
  while (!document.querySelector('#v-reaction .result')) { if (st.dataset.s === 'go') { await sleep(160); st.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await sleep(60); } await sleep(25); }
  await sleep(1300); document.querySelector('#v-reaction .result').scrollIntoView({ block: 'center' }); })()`);
await p.shot(`${out}/result-desktop.png`, 1280, 800); await p.shot(`${out}/result-phone.png`, 390, 844, true);
await p.ev("FT.go('stats')"); await p.shot(`${out}/stats-dark.png`, 1280, 800, true);
for (const th of ['gold', 'mono', 'aimlab', 'kovaak']) { await p.ev(`FT.go('settings'); document.querySelector('#themes [data-v=${th}]').click(); FT.go('${th === 'gold' ? 'settings' : th === 'mono' ? 'stats' : 'stroop'}'); ${th === 'aimlab' || th === 'kovaak' ? "FT.start('stroop'); new Promise(r => setTimeout(r, 900))" : '0'}`); await p.shot(`${out}/theme-${th}.png`, 1280, 800, true); }
await p.ev(`document.querySelector('#themes [data-v=auto]').click(); FT.go('stats')`);
await p.ev("scrollTo(0, 99999)"); await p.shot(`${out}/stats-bottom.png`, 1280, 800);
console.log(JSON.stringify(p.events.filter(e => /exception|Log.entry|consoleAPI/i.test(e.method)).map(e => e.params).slice(0, 5)));
p.close(); process.exit(0);
