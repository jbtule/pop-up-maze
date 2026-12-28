// Saves the recorded voice on the device, so it's there without internet. A clip's address is made from everything that
// affects its sound, so a saved one is never out of date, and after an update only new lines are fetched.
// Only in the published game (js/offline.js). Without it, or with no room left, clips are just fetched as they're needed.
import { canSave } from './offline.js';

const NAME = 'pop-up-maze-voice', AT_ONCE = 3, AGAIN = 30000;
const box = canSave && globalThis.caches ? caches.open(NAME).catch(() => null) : Promise.resolve(null);
const wait = ms => new Promise(r => setTimeout(r, ms));
let wanted = 0, all = [], left = [], working = 0, kept = 0, full = false;

async function get(url) {
  const cache = await box, was = await cache?.match(url).catch(() => null);
  if (was) return was;
  const r = await fetch(url);
  if (!r.ok) throw new Error(r.status);
  if (cache && !full) await cache.put(url, r.clone()).catch(() => { full = true; });
  return r;
}
/** A clip the game needs now. The saving waits for it. */
export async function clip(url) { wanted++; try { return await (await get(url)).blob(); } finally { wanted--; } }

/** Saves these clips in the background, in this order, and lets go of any that aren't in the list any more. */
export async function saveAll(urls) {
  const cache = await box;
  if (!cache || !urls.length || navigator.connection?.saveData) return;
  const have = new Set((await cache.keys()).map(r => r.url)), want = new Set(urls);
  for (const url of have) if (!want.has(url)) cache.delete(url);
  all = urls; left = urls.filter(u => !have.has(u)); kept = all.length - left.length;
  addEventListener('pointerup', () => navigator.storage?.persist?.().catch(() => {}), { once: true }); // asks for it to be kept when space runs short
  addEventListener('online', work);
  work();
}
function work() { while (working < AT_ONCE && left.length > working) { working++; one().finally(() => { working--; }); } }
async function one() {
  while (left.length && !full) {
    while (wanted) await wait(200);
    const url = left.shift();
    if (!url) return;
    try { await (await get(url)).arrayBuffer(); kept++; } catch { left.push(url); await wait(AGAIN); }  // no network: later
  }
}
/** For the Players page: a line about playing without internet, or '' when that isn't offered. */
export function offlineNote() {
  if (!canSave) return '';
  if (!all.length) return 'Checking what\'s saved for offline play.';
  if (full) return 'There isn\'t room to save all of the voice for offline.';
  if (kept === all.length) return navigator.serviceWorker.controller ? 'Ready to play offline.' : 'Saving for offline play.';
  return navigator.onLine === false ? 'Some of the voice isn\'t saved yet. It needs the internet.' : `Saving for offline play: ${Math.floor(100 * kept / all.length)}%. Keep the game open.`;
}
