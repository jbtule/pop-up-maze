// The sync service (sync/), run here in memory and on real SQL. Most of it is from sumgeon's scripts/sync.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { handle, MAX_BYTES, networkOf, looksRandom, NET_PER_MINUTE, PART } from '../sync/src/api.js';
import { Profile, memoryStore, Limiter, memoryLimiterStore, NEW_PER_NETWORK, NEW_PER_DAY, Space, memorySpaceStore, BLOCK, SPACE_BYTES, KEEP_DAYS } from '../sync/src/profile.js';
import { newKey, keysFor, seal, unseal, linkFor, keyFromLink, isKey, toB64url } from '../js/seal.js';

const BIG = Array.from({ length: 60 }, () => toB64url(crypto.getRandomValues(new Uint8Array(750))));   // about 45 KB sealed, like years of play
const SITE = 'https://tools.tuley.name';
const HOST = 'https://pop-up-maze-sync.asset-data.stream';
const TOKEN = 'T'.repeat(43);
// A Durable Object's storage, for its alarm: set, read, and cleared when it goes off (expire).
const fakeStorage = (sql) => ({ sql, at: null, async setAlarm(t) { this.at = t; }, async getAlarm() { return this.at; } });
async function expire(profile) {
  if (profile.storage) profile.storage.at = null;
  const now = profile.now;
  profile.now = () => Date.now() + (KEEP_DAYS + 1) * 86400000;
  try { await profile.alarm(); } finally { profile.now = now; }
}
function service() {
  const profiles = new Map(), limiters = new Map(), space = new Space({ store: memorySpaceStore() });
  const alarmAt = (id) => profiles.get(id).storage.at;
  const env = {
    PROFILE: {
      idFromName: (name) => name,
      get: (id) => {
        if (!profiles.has(id)) profiles.set(id, new Profile({ name: id, store: memoryStore(), storage: fakeStorage() }, env));
        return { fetch: (req) => profiles.get(id).fetch(req) };
      }
    },
    SPACE: { idFromName: (name) => name, get: () => ({ fetch: (url, init) => space.fetch(new Request(url, init)) }) },
    LIMITER: {
      idFromName: (name) => name,
      get: (id) => {
        if (!limiters.has(id)) limiters.set(id, new Limiter({ store: memoryLimiterStore() }));
        return { fetch: (url, init) => limiters.get(id).fetch(new Request(url, init)) };
      }
    }
  };
  // Every request counted, for checking how few a sync sends.
  const log = [];
  const call = (path, init = {}) => {
    log.push((init.method || 'GET') + ' ' + path);
    return handle(new Request(HOST + path, { ...init, headers: { origin: SITE, 'x-write-token': TOKEN, ...init.headers } }), env);
  };
  return { call, profiles, limiters, space, alarmAt, log, env };
}
const put = (call, lookup, base, body, token = TOKEN, ip) =>
  call(`/v1/p/${lookup}`, { method: 'PUT', headers: { 'x-base-version': String(base), 'x-write-token': token, ...(ip ? { 'cf-connecting-ip': ip } : {}) }, body });
const get = (call, lookup, token = TOKEN, more = {}) => call(`/v1/p/${lookup}`, { headers: { 'x-write-token': token, ...more } });

test('save and fetch a sealed record; a stale save gets 409; a known version gets 304', async () => {
  const { call } = service();
  const keys = await keysFor(newKey()), tok = keys.writeToken;
  assert.equal((await get(call, keys.lookup, tok)).status, 404);
  let res = await put(call, keys.lookup, 0, await seal(keys, PART, { n: 1 }), tok);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { version: 1 });
  res = await get(call, keys.lookup, tok);
  assert.equal(res.headers.get('x-version'), '1');
  assert.equal(res.headers.get('access-control-allow-origin'), SITE);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await unseal(keys, PART, new Uint8Array(await res.arrayBuffer())), { n: 1 });
  // Another device saved from version 0 too: refused, told the current version.
  res = await put(call, keys.lookup, 0, await seal(keys, PART, { n: 2 }), tok);
  assert.equal(res.status, 409);
  assert.deepEqual(await res.json(), { version: 1 });
  assert.equal((await put(call, keys.lookup, 1, await seal(keys, PART, { n: 2 }), tok)).status, 200);
  // A device that already has version 2: nothing to send.
  res = await get(call, keys.lookup, tok, { 'x-known-version': '2' });
  assert.equal(res.status, 304);
  assert.equal((await res.arrayBuffer()).byteLength, 0);
  assert.equal((await get(call, keys.lookup, tok, { 'x-known-version': '1' })).status, 200);
});

test("refuses other sites, bad paths, and anything that isn't a sealed record", async () => {
  const { call } = service();
  const lookup = (await keysFor(newKey())).lookup;
  const ok = await seal(await keysFor(newKey()), PART, {});
  assert.equal((await call(`/v1/p/${lookup}`, { headers: { origin: 'https://example.com' } })).status, 403);
  assert.equal((await call(`/v1/p/${lookup}`, { headers: { origin: 'https://sound-box.example' } })).status, 403);
  assert.equal((await call(`/v1/p/${lookup}`, { headers: { origin: 'http://localhost:8000' } })).status, 404);
  assert.equal((await call(`/v1/p/short`)).status, 404);
  assert.equal((await call(`/v1/p/${lookup}/g3`)).status, 404, 'one record a player: no parts');
  assert.equal((await call(`/other`)).status, 404);
  assert.equal((await put(call, lookup, 0, new TextEncoder().encode('hello, this is not sealed at all'))).status, 400);
  assert.equal((await put(call, lookup, 0, new Uint8Array(MAX_BYTES + 1).fill(1))).status, 413);
  assert.equal((await call(`/v1/p/${lookup}`, { method: 'PUT', body: ok })).status, 400); // no base version
  assert.equal((await call(`/v1/p/${lookup}`, { method: 'DELETE' })).status, 405);
  const pre = await call(`/v1/p/${lookup}`, { method: 'OPTIONS', headers: { 'access-control-request-method': 'PUT' } });
  assert.equal(pre.status, 204);
  assert.match(pre.headers.get('access-control-allow-headers'), /x-base-version/);
  assert.match(pre.headers.get('access-control-allow-headers'), /x-known-version/);
  // Plain text and files are refused; random bytes of the same size aren't.
  const text = new TextEncoder().encode('x'.repeat(4000));
  const fake = new Uint8Array(13 + text.length); fake[0] = 1; fake.set(text, 13);
  assert.equal((await put(call, lookup, 0, fake)).status, 400);
  assert.ok(!looksRandom(text));
  assert.ok(looksRandom(crypto.getRandomValues(new Uint8Array(4000))));
});

test("only the player's own devices can read or save: the token", async () => {
  const { call, profiles } = service();
  const keys = await keysFor(newKey()), other = await keysFor(newKey());
  const rec = await seal(keys, PART, { n: 1 });
  assert.equal((await put(call, keys.lookup, 0, rec, keys.writeToken)).status, 200);
  assert.equal((await put(call, keys.lookup, 1, rec, other.writeToken)).status, 403);
  assert.equal((await put(call, keys.lookup, 1, rec, '')).status, 400);
  assert.equal((await get(call, keys.lookup, other.writeToken)).status, 403);
  assert.equal((await get(call, keys.lookup, '')).status, 400);
  assert.equal((await get(call, keys.lookup, keys.writeToken)).headers.get('x-version'), '1');
  assert.notEqual(profiles.get(keys.lookup).store.owner(), keys.writeToken, 'the server keeps a hash, not the token');
});

test('replies never show as a page, and no Origin gets nothing', async () => {
  const { call } = service();
  const keys = await keysFor(newKey());
  await put(call, keys.lookup, 0, await seal(keys, PART, {}), keys.writeToken);
  assert.equal((await handle(new Request(`${HOST}/v1/p/${keys.lookup}`, { headers: { 'x-write-token': keys.writeToken } }), {})).status, 403);
  for (const res of [await get(call, keys.lookup, keys.writeToken), await call(`/v1/p/short`)]) {
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('content-disposition'), 'attachment');
    assert.equal(res.headers.get('cache-control'), 'no-store');
  }
});

test("new players: NEW_PER_NETWORK a day per network, NEW_PER_DAY for everyone; saving existing ones isn't limited", async () => {
  assert.equal(NEW_PER_NETWORK, 3); assert.equal(NEW_PER_DAY, 50);
  const { call, limiters } = service();
  const made = [];
  for (let i = 0; i < NEW_PER_NETWORK; i++) {
    const k = await keysFor(newKey()); made.push(k);
    assert.equal((await put(call, k.lookup, 0, await seal(k, PART, {}), k.writeToken, '203.0.113.7')).status, 200);
  }
  const extra = await keysFor(newKey());
  assert.equal((await put(call, extra.lookup, 0, await seal(extra, PART, {}), extra.writeToken, '203.0.113.7')).status, 429);
  assert.equal((await put(call, extra.lookup, 0, await seal(extra, PART, {}), extra.writeToken, '198.51.100.2')).status, 200);
  const k = made[0];
  assert.equal((await put(call, k.lookup, 1, await seal(k, PART, { more: 1 }), k.writeToken, '203.0.113.7')).status, 200);
  limiters.get('everyone').store.set(new Date().toISOString().slice(0, 10), NEW_PER_DAY);
  const late = await keysFor(newKey());
  assert.equal((await put(call, late.lookup, 0, await seal(late, PART, {}), late.writeToken, '192.0.2.9')).status, 429);
  assert.equal(networkOf('2001:db8:1:2::1'), networkOf('2001:0db8:0001:0002:ffff:1:2:3'));
  assert.notEqual(networkOf('2001:db8:1:2::1'), networkOf('2001:db8:1:3::1'));
});

test('everything stored fits in SPACE_BYTES (10 MB); expiry gives the room back', async () => {
  assert.equal(SPACE_BYTES, 10 * 1024 * 1024);
  const { call, profiles, space } = service();
  const a = await keysFor(newKey());
  assert.equal((await put(call, a.lookup, 0, await seal(a, PART, {}), a.writeToken)).status, 200);
  assert.equal(space.store.total(), 1);
  space.store.setTotal(SPACE_BYTES / BLOCK - 1);
  const b = await keysFor(newKey()), c = await keysFor(newKey());
  assert.equal((await put(call, b.lookup, 0, await seal(b, PART, {}), b.writeToken, '198.51.100.1')).status, 200);
  assert.equal((await put(call, c.lookup, 0, await seal(c, PART, {}), c.writeToken, '198.51.100.2')).status, 507);
  assert.equal((await put(call, a.lookup, 1, await seal(a, PART, { more: 1 }), a.writeToken)).status, 200);
  await expire(profiles.get(b.lookup));
  assert.equal((await put(call, c.lookup, 0, await seal(c, PART, {}), c.writeToken, '198.51.100.2')).status, 200);
});

test("a player no device has saved in 90 days is deleted (reads don't count), and comes back from its devices", async () => {
  const { call, profiles, alarmAt } = service();
  const keys = await keysFor(newKey()), rec = await seal(keys, PART, { n: 1 });
  assert.equal((await put(call, keys.lookup, 0, rec, keys.writeToken)).status, 200);
  const at = alarmAt(keys.lookup);
  assert.ok(at > Date.now() + (KEEP_DAYS - 1) * 86400000);
  await new Promise((r) => setTimeout(r, 5));
  await get(call, keys.lookup, keys.writeToken);
  assert.equal(alarmAt(keys.lookup), at, 'a read moved the expiry');
  await expire(profiles.get(keys.lookup));
  assert.equal((await get(call, keys.lookup, keys.writeToken)).status, 404);
  assert.equal((await put(call, keys.lookup, 1, rec, keys.writeToken)).status, 409, 'its version is gone, so the device fetches and sends it all');
  assert.equal((await put(call, keys.lookup, 0, rec, keys.writeToken)).status, 200);
});

// The per-network request limit (NET_LIMIT binding, wrangler.jsonc): a fake that counts per key.
function limited(limit = NET_PER_MINUTE, behave) {
  const counts = new Map(), gets = { n: 0 };
  const env = {
    PROFILE: { idFromName: (n) => n, get: () => { gets.n++; return { fetch: async () => new Response(JSON.stringify({ version: 0 }), { status: 404 }) }; } },
    NET_LIMIT: { limit: async ({ key }) => {
      if (behave) return behave(key);
      const n = (counts.get(key) || 0) + 1; counts.set(key, n);
      return { success: n <= limit };
    } }
  };
  const call = (path, init = {}) => handle(new Request(HOST + path, { ...init, headers: { origin: SITE, 'x-write-token': TOKEN, ...init.headers } }), env);
  return { call, counts, gets };
}
const LOOKUP = 'L'.repeat(43);

test('a network over NET_PER_MINUTE gets 503 busy, before any player is touched', async () => {
  assert.equal(NET_PER_MINUTE, 60);
  const { call, gets } = limited(3);
  const ip = { 'cf-connecting-ip': '203.0.113.5' };
  for (let i = 0; i < 3; i++) assert.equal((await call(`/v1/p/${LOOKUP}`, { headers: ip })).status, 404);
  const res = await call(`/v1/p/${LOOKUP}`, { headers: ip });
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: 'busy' });
  assert.equal(res.headers.get('retry-after'), '60');
  assert.equal(gets.n, 3);
  assert.equal((await call(`/v1/p/${LOOKUP}`, { headers: { 'cf-connecting-ip': '198.51.100.7' } })).status, 404);
  // The limit never stops a request when it can't answer clearly.
  for (const behave of [() => { throw new Error('down'); }, () => ({}), () => undefined]) {
    assert.equal((await limited(0, behave).call(`/v1/p/${LOOKUP}`)).status, 404);
  }
});

test('wrangler.jsonc matches: its own name and domain, not on workers.dev, NET_LIMIT as documented', async () => {
  const { readFileSync } = await import('node:fs');
  const text = readFileSync(new URL('../sync/wrangler.jsonc', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  const w = JSON.parse(text);
  assert.equal(w.name, 'pop-up-maze-sync');
  assert.equal(w.workers_dev, false);
  // No routes: the custom domain is attached once in the dashboard (the CI token has no zone role).
  assert.equal(w.routes, undefined, 'deploys never touch routes');
  assert.equal(w.ratelimits[0].simple.limit, NET_PER_MINUTE);
  assert.ok(!['1001', '1002'].includes(w.ratelimits[0].namespace_id), "the other games' own");
});

test('link keys and links', async () => {
  const key = newKey();
  assert.ok(isKey(key)); assert.equal(key.length, 43);
  const link = linkFor('https://tools.tuley.name/pop-up-maze/#old', key);
  assert.equal(link, 'https://tools.tuley.name/pop-up-maze/#link=' + key);
  assert.equal(keyFromLink(link), key);
  assert.equal(keyFromLink('look: ' + link + ' ok'), key);
  assert.equal(keyFromLink('https://x/#link=short'), null);
  const k1 = await keysFor(key), k2 = await keysFor(key);
  assert.equal(k1.lookup, k2.lookup);
  assert.notEqual(k1.lookup, k1.writeToken);
  // A record sealed for one player won't open for another.
  const sealed = await seal(k1, PART, { a: 1 });
  await assert.rejects(unseal(await keysFor(newKey()), PART, sealed));
  assert.deepEqual(await unseal(k2, PART, sealed), { a: 1 });
});

let sqlite = null;
try { sqlite = await import('node:sqlite'); } catch (e) { /* older Node: skipped */ }
function doSql() {
  const db = new sqlite.DatabaseSync(':memory:');
  const blob = (v) => (v instanceof ArrayBuffer ? new Uint8Array(v) : v);
  return {
    db,
    exec(q, ...params) {
      const st = db.prepare(q), rows = /^\s*SELECT/i.test(q) ? st.all(...params.map(blob)) : (st.run(...params.map(blob)), []);
      return { toArray: () => rows };
    }
  };
}
test('the real SQL: players, limits and room', { skip: !sqlite && "node:sqlite isn't available" }, async () => {
  const { limiterStore, spaceStore } = await import('../sync/src/profile.js');
  const sqls = new Map(), sqlFor = (name) => { if (!sqls.has(name)) sqls.set(name, doSql()); return sqls.get(name); };
  const env = {};
  const ns = (make) => {
    const objects = new Map();
    return { objects, idFromName: (n) => n, get: (id) => { if (!objects.has(id)) objects.set(id, make(id)); return { fetch: (u, i) => objects.get(id).fetch(u instanceof Request ? u : new Request(u, i)) }; } };
  };
  env.PROFILE = ns((id) => new Profile({ name: id, storage: fakeStorage(sqlFor(id)) }, env));
  env.LIMITER = ns((id) => new Limiter({ store: limiterStore(sqlFor('limiter:' + id)) }));
  env.SPACE = ns((id) => new Space({ store: spaceStore(sqlFor('space:' + id)) }));
  const call = (path, init = {}) => handle(new Request(HOST + path, { ...init, headers: { origin: SITE, ...init.headers } }), env);
  const k = await keysFor(newKey());
  assert.equal((await get(call, k.lookup, k.writeToken)).status, 404);
  assert.equal(sqlFor(k.lookup).db.prepare('SELECT COUNT(*) AS n FROM sqlite_master').get().n, 0, 'a read leaves no tables behind');
  const rec = await seal(k, PART, BIG);
  assert.equal((await put(call, k.lookup, 0, rec, k.writeToken)).status, 200);
  const got = await get(call, k.lookup, k.writeToken);
  assert.equal(got.headers.get('x-version'), '1');
  assert.equal((await got.arrayBuffer()).byteLength, rec.length);
  assert.equal((await get(call, k.lookup, k.writeToken, { 'x-known-version': '1' })).status, 304);
  assert.equal((await put(call, k.lookup, 0, rec, k.writeToken)).status, 409);
  const p = env.PROFILE.objects.get(k.lookup);
  assert.equal(p.store.reserved(), Math.ceil(rec.length / BLOCK));
  await expire(p);
  assert.deepEqual(p.store.list(), []);
  assert.equal(env.SPACE.objects.get('everyone').store.total(), 0);
  const lim = new Limiter({ store: limiterStore(sqlFor('limiter-test')) });
  for (let i = 0; i < 3; i++) assert.equal((await lim.fetch(new Request('https://limiter/take?limit=3', { method: 'POST' }))).status, 200);
  assert.equal((await lim.fetch(new Request('https://limiter/take?limit=3', { method: 'POST' }))).status, 429);
});
