// The players who are linked with another device, and when they sync. No DOM. Someone who isn't linked never sends anything.
import { newKey, isKey, keysFor } from './seal.js';
import { SYNCED_KEYS, canon } from './merge.js';
import { syncPlayer, isSaved, SYNC_URL } from './sync.js';

const AGAIN = 10 * 60e3, SOON = 20e3;
const midnight = now => { const d = new Date(now); d.setHours(24, 0, 0, 0); return d.getTime(); };

/** may(id): whether something new can be saved for this player now. Never while they're in a maze, or the game would save over
    it. changed(id): something new was saved. told(): there's something new to say about how syncing is going. */
export function openLinks(store, { may = () => true, changed = () => {}, told = () => {}, url = SYNC_URL, fetch = (...a) => globalThis.fetch(...a), clock = Date.now } = {}) {
  const trouble = new Map(); let going = null, last = -Infinity;
  const linkOf = id => { const l = store.player(id).get('link'); return isKey(l?.key) ? l : null; };
  const read = id => { const p = store.player(id); return Object.fromEntries(SYNCED_KEYS.map(k => [k, p.get(k)]).filter(([, v]) => v !== null)); };
  const me = () => { let id = store.device.get('device'); if (typeof id !== 'string') { id = Math.random().toString(36).slice(2, 10); store.device.set('device', id); } return id; };

  async function one(id) {
    const { key } = linkOf(id), own = store.player(id), keys = await keysFor(key);
    const still = () => linkOf(id)?.key === key && store.profiles().some(p => p.id === id);  // not removed meanwhile
    await syncPlayer({
      fetch, url, keys, me: me(), base: own.get('syncBase'), read: () => read(id),
      keep(data, base) {
        if (!still() || !may(id)) return;                // the next sync brings it
        const was = canon(read(id));
        // The base goes first. Without it, what came from the others would be counted again as this device's own.
        if (!own.set('syncBase', base)) throw Object.assign(new Error('sync: no room to save'), { why: 'full' });
        for (const [k, v] of Object.entries(data)) own.set(k, v);
        if (canon(read(id)) !== was) changed(id);
      },
    });
    if (still()) own.set('link', { key, at: clock() });
  }
  async function all() {
    last = clock();
    for (const { id } of store.profiles()) {
      if (!linkOf(id) || !may(id)) continue;
      try { await one(id); trouble.delete(id); } catch (e) {
        trouble.set(id, e.why ?? 'offline');
        if (e.why === 'limit') store.device.set('syncHold', midnight(clock()));
      }
    }
  }
  /** Syncs every linked player. force: a grown-up asked for it, so it goes even if the service said to wait until tomorrow. */
  async function sync(force = false) {
    while (going) { await going; if (!force) return; }
    if (!store.profiles().some(p => linkOf(p.id)) || (!force && clock() < (store.device.get('syncHold') ?? 0))) return;
    going = all().finally(() => { going = null; told(); }); told(); await going;
  }
  return {
    linkOf, sync,
    /** They're back: a sync if it's been a while, or the last one couldn't get through. soon: they've just been playing, or a
        grown-up wants to see how it's going, so it only waits if there was one moments ago. */
    due(soon = false) { return clock() - last >= (soon || trouble.size ? SOON : AGAIN) ? sync() : going ?? Promise.resolve(); },
    /** The player's key, made now if they weren't linked. */
    link(id) { const had = linkOf(id); if (had) return had.key; const key = newKey(); store.player(id).set('link', { key }); return key; },
    /** Links a player here with one from another device. What each has done is all kept. */
    join(id, key) { const own = store.player(id); own.clear('syncBase'); own.set('link', { key }); },
    /** Nothing has been done here as this player yet. */
    unused: id => !linkOf(id) && !store.player(id).get('run') && canon(read(id)) === '{}',
    /** Who has this key here already. */
    holder: key => store.profiles().find(p => linkOf(p.id)?.key === key)?.id ?? null,
    /** Whether there's anything to get with a key. */
    async saved(key) { return isSaved({ fetch, url, keys: await keysFor(key) }); },
    /** { linked, going, at, why }: at: the last time it worked. why: what stopped the last one (js/sync.js), or null. */
    how(id) { const l = linkOf(id); return { linked: !!l, going: !!going, at: l?.at ?? null, why: trouble.get(id) ?? null }; },
  };
}
