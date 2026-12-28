// The service worker: the game opens and plays without internet. Patterned on Sumgeon's sw.js.
//
// scripts/stamp.mjs fills in VERSION and SHELL, every file the game is made of, each with its version in its address. A new
// deploy is a new sw.js: the browser saves the whole new set, or nothing if any of it fails, and only then lets the old set
// go. So what's saved is never half of one version and half of another. The page itself comes from the network when there is
// one, so it's always the newest; without one it's the saved page, whose files are all saved with it.
//
// The voice is saved by js/voice.js, in a cache of its own that outlives versions. Other games share this address, and what's
// saved is shared by address, so nothing here touches a cache that isn't ours.
// Unstamped (scripts/serve.mjs) it isn't used at all: js/offline.js doesn't register it.
const VERSION = 'dev', SHELL = [];
const OURS = 'pop-up-maze-shell-', CACHE = OURS + VERSION, SLOW = 5000;

/** What to do with a request: 'page', 'shell', or null for leaving it to the browser. files: SHELL as whole addresses. */
export const route = (url, scope, files) => {
  const u = new URL(url), home = new URL(scope);
  if (u.origin !== home.origin) return null;
  if (u.pathname === home.pathname || u.pathname === home.pathname + 'index.html') return 'page';
  return files.has(u.href) ? 'shell' : null;
};

const scope = globalThis.registration?.scope;
if (scope) {
  const home = new URL('./', scope).href, files = new Set(SHELL.map(f => new URL(f, scope).href));
  const saved = async key => (await caches.open(CACHE)).match(key);

  async function save() {
    const cache = await caches.open(CACHE), page = await fetch(new Request(home, { cache: 'reload' }));
    // Right after a deploy the page can still be the old one for a while. Then this fails, and it's tried again next time.
    if (!page.ok || !(await page.clone().text()).includes('?v=' + VERSION)) throw new Error('the page is another version');
    await cache.addAll(SHELL.map(f => new Request(new URL(f, scope), { cache: 'reload' })));
    await cache.put(home, page);
  }
  addEventListener('install', e => e.waitUntil(save().then(() => skipWaiting())));
  addEventListener('activate', e => e.waitUntil(caches.keys()
    .then(names => Promise.all(names.filter(n => n.startsWith(OURS) && n !== CACHE).map(n => caches.delete(n)))).then(() => clients.claim())));

  // The newest page, or the saved one if there's no network, or hardly any.
  async function page(request) {
    const net = fetch(request), late = new Promise(done => setTimeout(async () => { const r = await saved(home).catch(() => null); if (r) done(r); }, SLOW));
    try { return await Promise.race([net, late]); } catch (e) { const r = await saved(home); if (r) return r; throw e; }
  }
  addEventListener('fetch', e => {
    if (e.request.method !== 'GET') return;
    const what = route(e.request.url, scope, files);
    if (what === 'page') e.respondWith(page(e.request));
    if (what === 'shell') e.respondWith(saved(e.request.url).then(r => r ?? fetch(e.request)));
  });
}
