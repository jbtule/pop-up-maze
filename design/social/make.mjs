// Makes social.jpg, the picture a link to the game shows in Messages and the like: the game's own hill, with a cottage somebody has earned.
//   node scripts/serve.mjs 8124      in another window
//   node design/social/make.mjs [http://localhost:8124/]
// It needs Google Chrome (CHROME says where, if it isn't in the usual place on a Mac).
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const site = process.argv[2] ?? 'http://localhost:8124/', port = 9333, wait = ms => new Promise(r => setTimeout(r, ms));
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', folder = mkdtempSync(join(tmpdir(), 'social-'));
const browser = spawn(chrome, ['--headless', '--mute-audio', `--remote-debugging-port=${port}`, `--user-data-dir=${folder}`, 'about:blank'], { stdio: 'ignore' });
try {
  let page;
  for (let i = 0; i < 60 && !page; i++) { await wait(250); page = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).then(all => all.find(t => t.type === 'page')).catch(() => null); }
  const ws = new WebSocket(page.webSocketDebuggerUrl), waiting = new Map(); let id = 0;
  await new Promise(r => { ws.onopen = r; }); ws.onmessage = e => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m.result); };
  const send = (method, params = {}) => new Promise(r => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const run = async expression => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception.description); return r.result.value; };
  const open = async () => { await send('Page.navigate', { url: site }); await wait(500); for (let i = 0; i < 80 && !(await run("!!document.querySelector('#go')?.onclick")); i++) await wait(100); };
  // The size links show, drawn at twice that and made smaller, so the edges are smooth
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 2, mobile: false });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await open();
  await run(`(async () => {
    const { openStore } = await import('./js/store.js'), { SIGNS } = await import('./js/gifts.js'), { TREASURES } = await import('./js/treasure.js');
    localStorage.clear(); const store = openStore(localStorage), own = store.player(store.active());
    own.set('gifts', SIGNS.map(sign => ({ sign }))); own.set('home', TREASURES);
  })()`);
  await open(); await wait(1500);
  await run("document.querySelector('#home-later')?.click(); document.querySelector('#loading button')?.click()"); await wait(2500);   // past the Start button
  await run(`(() => {
    for (const id of ['go', 'in', 'me', 'version', 'invite', 'home-tip']) document.getElementById(id)?.style.setProperty('display', 'none', 'important');
    const line = document.createElement('p'); line.textContent = 'Read the clues. Find the center!';
    line.style.cssText = 'position:absolute;right:26px;bottom:24px;margin:0;padding:9px 20px;border:4px solid #fff6de;border-radius:16px;background:#5b3d7e;color:#fff6de;font:800 27px Nunito;box-shadow:0 6px 0 #0a0b2a88';
    document.getElementById('start').append(line);
  })()`);
  await wait(400);
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: 1200, height: 630, scale: .5 } });
  writeFileSync(join(import.meta.dirname, '../../social.jpg'), Buffer.from(data, 'base64')); console.log('wrote social.jpg');
  ws.close();
} finally { browser.kill(); await wait(500); rmSync(folder, { recursive: true, force: true, maxRetries: 5 }); }
