// Offline and update check. Load over http once; publish a changed page and see the reload offer, then the new page;
// stop the server and see the app still run. Run: node test/offline.mjs
import { open } from './cdp.mjs';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const root = new URL('..', import.meta.url), types = { html: 'text/html', js: 'text/javascript', webmanifest: 'application/manifest+json', png: 'image/png', svg: 'image/svg+xml' };
// Served under a subpath, like GitHub Pages, so an absolute URL in the manifest or worker would fail here.
let published = ''; // appended to index.html to stand in for a new release
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  if (!path.startsWith('/reflex-lab/') || path.includes('..')) return res.writeHead(404).end();
  const file = path.slice(12) || 'index.html';
  try { let body = await readFile(new URL(file, root)); if (file === 'index.html') body = Buffer.concat([body, Buffer.from(published)]); res.writeHead(200, { 'content-type': types[file.split('.').pop()] || 'application/octet-stream' }).end(body); }
  catch { res.writeHead(404).end(); }
}).listen(8765);
const p = await open('http://localhost:8765/reflex-lab/', 9334);
for (let i = 0; i < 80 && !(await p.ev(`location.protocol === 'http:' && !!navigator.serviceWorker.controller`)); i++) await p.sleep(200);
assert.ok(await p.ev(`navigator.serviceWorker.controller !== null`), 'service worker should control the page');
const cached = await p.ev(`caches.open('reflex-lab-v1').then(c => c.keys()).then(k => k.map(r => new URL(r.url).pathname))`);
assert.ok(cached.includes('/reflex-lab/') && cached.includes('/reflex-lab/icons/icon-512.png'), JSON.stringify(cached));
const manifest = await p.send('Page.getAppManifest');
assert.deepEqual(manifest.result.errors, []); assert.equal(JSON.parse(manifest.result.data).name, 'Reflex Lab');

// Opening another file of the app in the tab must not replace the cached page.
await p.send('Page.navigate', { url: 'http://localhost:8765/reflex-lab/manifest.webmanifest' }); await p.sleep(800);
await p.send('Page.navigate', { url: 'http://localhost:8765/reflex-lab/' }); await p.sleep(900);
assert.equal(await p.ev(`document.title + '|' + typeof FT.start`), 'Reflex Lab|function', 'the app survives a visit to its manifest');

// Update: the first load after a release still shows the cached page and offers a reload; the reload shows the new page.
const url0 = 'http://localhost:8765/reflex-lab/', toast = `document.querySelector('#toast').classList.contains('on')`, isNew = `[...document.childNodes].some(n => n.nodeType === 8 && n.data.includes('release-2'))` // a comment after </html> hangs off the document;
assert.equal(await p.ev(toast), false, 'no offer when nothing changed');
published = '<!-- release-2 -->';
await p.send('Page.navigate', { url: url0 }); await p.sleep(1500);
assert.equal(await p.ev(isNew), false, 'first load after a release is still the cached page');
assert.equal(await p.ev(toast), true, 'and it offers a reload');
await p.ev(`FT.setPref('countdown', 3); FT.start('reaction')`);
assert.equal(await p.ev(toast), false, 'the offer hides while a run is on'); await p.ev(`FT.stop()`);
assert.equal(await p.ev(toast), true, 'and returns when the run ends');
await p.ev(`document.querySelector('#toastGo').click()`); await p.sleep(1500);
assert.equal(await p.ev(isNew), true, 'the reload shows the new page');
assert.equal(await p.ev(toast), false);
server.close(); server.closeAllConnections();
for (const url of ['http://localhost:8765/reflex-lab/', 'http://localhost:8765/reflex-lab/index.html']) {
  await p.send('Page.navigate', { url }); await p.sleep(900);
  assert.equal(await p.ev(`document.title + '|' + typeof FT.start + '|' + FT.store.kind`), 'Reflex Lab|function|IndexedDB', url);
}
await assert.rejects(fetch('http://localhost:8765/reflex-lab/'), 'server must really be down');
console.log('OFFLINE OK', JSON.stringify(cached));
p.close(); process.exit(0);
