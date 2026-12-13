// Load, render and timing measurements. Run: node test/perf.mjs
import { open } from './cdp.mjs';
const p = await open('file://' + new URL('../index.html', import.meta.url).pathname);
await p.sleep(800);
await p.ev(`FT.setPref('countdown', 0)`);
const out = await p.ev(`(async () => {
  const nav = performance.getEntriesByType('navigation')[0], o = { domContentLoaded: +nav.domContentLoadedEventEnd.toFixed(1), load: +nav.loadEventEnd.toFixed(1), domNodes: document.querySelectorAll('*').length };
  // 5000 synthetic sessions (test profile only)
  const rows = []; let t = Date.now() - 400 * 864e5;
  for (let i = 0; i < 5000; i++) { t += 864e5 * 0.08; rows.push({ t, drill: 'reaction', cfg: '', score: Math.round(300 - i * 0.01 + (Math.random() - 0.5) * 60), acc: null, trials: [250, 260, 270, 280, 290] }); }
  let a = performance.now(); await FT.importRows(rows); o.import5000 = +(performance.now() - a).toFixed(1);
  a = performance.now(); await FT.store.all(); o.readAll = +(performance.now() - a).toFixed(1);
  a = performance.now(); await FT.store.all(); o.readAllAgain = +(performance.now() - a).toFixed(1);
  FT.go('stats'); await new Promise(r => setTimeout(r, 1500));
  const s = document.querySelector('#stDrill'); s.value = 'reaction';
  a = performance.now(); s.dispatchEvent(new Event('change'));
  while (!document.querySelector('#stBody svg')) await new Promise(r => setTimeout(r, 5));
  o.statsRender = +(performance.now() - a).toFixed(1); o.statsNodes = document.querySelectorAll('#stBody *').length;
  // Stimulus onset: time from the code that turns the stage green to the frame that shows it
  FT.go('reaction'); FT.start('reaction');
  const st = document.querySelector('#v-reaction .stage'), gaps = [];
  for (let i = 0; i < 5; i++) {
    while (st.dataset.s !== 'go') await new Promise(r => requestAnimationFrame(r));
    const seen = performance.now(); await new Promise(r => requestAnimationFrame(r)); gaps.push(+(performance.now() - seen).toFixed(1));
    st.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await new Promise(r => setTimeout(r, 1100));
  }
  o.frameMs = gaps; o.stageTransition = getComputedStyle(st).transitionDuration + ' on ' + getComputedStyle(st).transitionProperty;
  return o; })()`);
console.log(JSON.stringify(out, null, 1));
p.close(); process.exit(0);
