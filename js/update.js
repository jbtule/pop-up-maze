// Picks up a new version. A game on the Home Screen is usually brought back, not opened again, so without this it would run
// an old version for days. Patterned on Sumgeon's checkUpdate: whenever it comes back into view, and whenever they
// get to the start screen, it asks for version.json (made by scripts/stamp.mjs). A newer one is loaded only on the start screen, never in a maze.
const KEY = 'pop-up-maze:update', SOON = 5000, AGAIN = 10 * 60e3;
/** This version, the start of its commit, or null while working on the game. */
export const version = new URL(import.meta.url).searchParams.get('v');

/** Whether to load `live`. tried: { v, at }, the last one loaded for. If the page was still the old one then, it's left a while. */
export const isNew = (live, mine, tried, now) => /^[0-9a-f]{7}$/.test(live) && live !== mine && !(tried?.v === live && now - tried.at < AGAIN);

const remembered = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } };
const before = globalThis.sessionStorage && remembered();
/** It has just loaded itself again for a new version, with a player already chosen: no need to ask who's playing. */
export const chosen = !!before?.chosen;
if (chosen) try { sessionStorage.setItem(KEY, JSON.stringify({ ...before, chosen: false })); } catch { /* it asks again, that's all */ }

let next = null, asked = 0, may = null;
/** Loads the new version if this is a good moment. */
function update() {
  const now = may();
  if (!now) return;
  try { sessionStorage.setItem(KEY, JSON.stringify({ v: next, at: Date.now(), chosen: now.chosen })); } catch { return; }  // or it could go round and round
  const to = new URL(location.href); to.searchParams.set('v', next); location.replace(to);   // a new address, so it can't be the browser's old copy
}
/** Asks whether there's a newer version, and loads it if this is still a good moment by then. Otherwise it waits for the next one. */
export async function check() {
  if (!may || document.hidden) return;
  if (next) { update(); return; }
  if (Date.now() - asked < SOON) return;                 // coming back sends several events at once
  asked = Date.now();
  try {
    const r = await fetch(new URL('../version.json?t=' + asked, import.meta.url), { cache: 'no-store' }), { sha } = await r.json();
    if (isNew(sha, version, remembered(), Date.now())) { next = sha; update(); }
  } catch { /* no internet: next time */ }
}
/** safe(): null when it isn't a good moment, else { chosen }: whether a player is already chosen. */
export function watch(safe) {
  if (!version) return;
  may = safe;
  const here = new URL(location.href);
  if (here.searchParams.has('v')) { here.searchParams.delete('v'); history.replaceState(null, '', here); }
  document.addEventListener('visibilitychange', check);
  for (const e of ['focus', 'pageshow', 'online']) addEventListener(e, check);
  check();
}
