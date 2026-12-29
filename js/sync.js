// One sync of a linked player with the sync service (sync/). No DOM. Patterned on sumgeon's js/sync.js: fetch the sealed record,
// combine it with what this device has (js/merge.js), save it back from the version it was fetched at, then hand over what to
// keep here. js/linked.js decides when.
//
// At most two requests, and usually one, since the service's free limits are shared:
//   nothing new here    asks whether there's anything newer than the version it has. Usually not, and that's a tiny answer
//   something new here  saves it straight from that version
//   the first sync, or another device saved meanwhile: fetches, combines and saves
// If another device gets in first a second time, it's left for the next sync, never tried round and round.
import { seal, unseal } from './seal.js';
import { toRecord, merge, fromRecord, canon, RECORD_VERSION } from './merge.js';

export const SYNC_URL = 'https://pop-up-maze-sync.asset-data.stream';
const PART = 'p';                                        // the one record a player keeps (sync/src/api.js)

/* why: 'busy' for a minute, 'limit' until tomorrow (too many new players, or the service is full), 'big', 'newer' (saved by a newer
   version of the game, so this one mustn't save over it), 'later' (another device keeps getting in first), or 'offline' */
const fail = (why, text) => Object.assign(new Error('sync: ' + text), { why });
const refused = res => fail({ 503: 'busy', 429: 'limit', 507: 'limit', 413: 'big' }[res.status] ?? 'offline', 'the service said ' + res.status);
const asking = (fetch, url, keys) => (more = {}) => fetch(`${url}/v1/p/${keys.lookup}`, { cache: 'no-store', ...more, headers: { 'x-write-token': keys.writeToken, ...more.headers } });

/** Whether anything is saved for a link. */
export async function isSaved({ fetch, url = SYNC_URL, keys }) {
  const res = await asking(fetch, url, keys)();
  if (res.status === 404) return false;
  if (!res.ok) throw refused(res);
  return true;
}

/** read(): what the player has saved now. It's asked again at the end, since they may play on meanwhile. base: { version, rec },
    the last record combined here, or null. me: this device's id. keep(data, base): saves what came of it. */
export async function syncPlayer({ fetch, url = SYNC_URL, keys, me, read, base, keep }) {
  const ask = asking(fetch, url, keys), mine = toRecord(read(), base?.rec, me), changed = !base || canon(mine) !== canon(base.rec);

  async function get(known) {
    const res = await ask(known ? { headers: { 'x-known-version': String(known) } } : {});
    if (res.status === 304) return { same: true };
    if (res.status === 404) return { version: 0, rec: null };
    if (!res.ok) throw refused(res);
    const rec = await unseal(keys, PART, new Uint8Array(await res.arrayBuffer()));
    if (!(rec?.v <= RECORD_VERSION)) throw fail('newer', 'the record is from a newer version of the game');
    return { version: Number(res.headers.get('x-version')), rec };
  }
  async function put(rec, version) {                     // the new version, or 0 if another device saved first
    const res = await ask({ method: 'PUT', headers: { 'content-type': 'application/octet-stream', 'x-base-version': String(version) }, body: await seal(keys, PART, rec) });
    if (res.status === 409) return 0;
    if (!res.ok) throw refused(res);
    return (await res.json()).version;
  }
  /* rec, and whatever they did while this was waiting. next: the base from now on */
  const done = (rec, next) => { const now = read(); keep(fromRecord(merge(rec, toRecord(now, mine, me)), now), next); };

  let got;
  if (!changed) { got = await get(base.version); if (got.same) return; }
  else {
    if (base?.version) { const version = await put(mine, base.version); if (version) return done(mine, { version, rec: mine }); }
    got = await get(0);
  }
  const all = merge(mine, got.rec);
  if (got.rec && canon(all) === canon(got.rec)) return done(all, got);
  const version = await put(all, got.version);
  if (version) return done(all, { version, rec: all });
  if (got.rec) done(all, got);                           // what the others had is kept here, and ours goes next time
  throw fail('later', 'another device is saving too');
}
