// Linked players sync through the service, quietly, and never over a maze that's going.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openStore, memoryStorage } from '../js/store.js';
import { openLinks } from '../js/linked.js';
import { SYNC_URL } from '../js/sync.js';
import { keysFor, seal, unseal } from '../js/seal.js';
import { openProgress } from '../js/progress.js';
import { planMaze, seeded } from '../js/maze.js';
import { SITE, expire, service } from './fake-service.js';

const MAZES = [1, 2, 3, 4].map(s => planMaze({ choices: 15, random: seeded(s) }));
/* A device with the game on it. net: { down, before } to lose the connection, or to do something while a request is on its way */
function device(server) {
  const ls = memoryStorage(), store = openStore(ls), d = { ls, store, id: store.active(), net: {}, now: Date.now(), busy: false, changes: 0, sent: [] };
  const fetch = async (url, o = {}) => {
    d.sent.push(o.method ?? 'GET'); await d.net.before?.(o.method ?? 'GET'); if (d.net.down) throw new TypeError('no network'); if (d.net.answer) return new Response('{}', { status: d.net.answer });
    assert.ok(url.startsWith(SYNC_URL)); const { cache, ...rest } = o; return server.call(url.slice(SYNC_URL.length), { ...rest, headers: { ...o.headers, origin: SITE } });
  };
  d.links = openLinks(store, { fetch, clock: () => d.now, may: () => !d.busy, changed: () => { d.changes++; } });
  d.own = () => store.player(d.id); d.me = () => openProgress(d.own());
  d.play = maze => { const me = d.me(); me.start(maze); while (me.run.k < 15) { me.ask(); const { exits } = maze.rooms[me.run.k], g = exits.findIndex(e => e.treasure); me.pick(g >= 0 ? g : exits.findIndex(e => e.right)); } me.arrive(); me.offer(); me.take(0); me.finish(); };
  d.has = () => { const me = d.me(); return { home: [...me.home].sort(), maps: me.maps.map(m => m.id), gifts: me.gifts.map(g => g.sign).sort(), stickers: me.stickers.map(s => s.id).sort(), clues: d.own().get('tally').all[0], level: me.level, words: me.words }; };
  return d;
}
async function pair() { const server = service(), a = device(server), b = device(server); a.play(MAZES[0]); const key = a.links.link(a.id); await a.links.sync(); b.links.join(b.id, key); await b.links.sync(); return { server, a, b, key }; }

test('someone who is not linked never sends anything', async () => {
  const d = device(service()); d.play(MAZES[0]); await d.links.sync(); await d.links.sync(true); await d.links.due(); assert.deepEqual(d.sent, []);
  assert.deepEqual(d.links.how(d.id), { linked: false, going: false, at: null, why: null });
});

test('a new device gets everything, both keep playing, and it all adds up', async () => {
  const { a, b } = await pair(); assert.deepEqual(b.has(), a.has()); assert.equal(b.changes, 1);
  a.play(MAZES[1]); b.play(MAZES[2]); const each = MAZES.slice(0, 3).reduce((n, m) => n + m.rooms.filter(r => r.exits.some(e => e.treasure)).length, 0);
  await a.links.sync(); await b.links.sync(); await a.links.sync();
  assert.deepEqual(a.has(), b.has()); assert.equal(a.has().maps.length, 3); assert.equal(a.has().clues, 45); assert.equal(a.has().home.length, each);
  assert.equal(a.links.how(a.id).why, null); assert.equal(a.links.how(a.id).at, a.now);
});

test('someone who had already played on both keeps all of it', async () => {
  const server = service(), a = device(server), b = device(server); a.play(MAZES[0]); b.play(MAZES[1]); const all = a.has().home.length + b.has().home.length;
  const key = a.links.link(a.id); await a.links.sync(); assert.equal(await b.links.saved(key), true); b.links.join(b.id, key); await b.links.sync(); await a.links.sync();
  assert.deepEqual(a.has(), b.has()); assert.equal(a.has().home.length, all); assert.equal(a.has().clues, 30); assert.equal(b.links.holder(key), b.id); assert.equal(a.links.holder('x'), null);
});

test('with nothing new, a sync is one small question', async () => {
  const { a, b } = await pair(); await a.links.sync(); a.sent = []; b.sent = []; const n = a.changes;
  await a.links.sync(); await b.links.sync(); assert.deepEqual([a.sent, b.sent], [['GET'], ['GET']]); assert.equal(a.changes, n);
  a.play(MAZES[1]); a.sent = []; await a.links.sync(); assert.deepEqual(a.sent, ['PUT']);
});

test('nothing is saved over a maze that is going, and it comes next time', async () => {
  const { a, b } = await pair(); a.play(MAZES[1]); await a.links.sync();
  b.net.before = () => { b.busy = true; };                                       // they pressed Go while it was on its way
  const before = b.has(); await b.links.sync(); assert.deepEqual(b.has(), before);
  b.sent = []; await b.links.sync(); assert.deepEqual(b.sent, []);               // and none starts in a maze
  b.net = {}; b.busy = false; b.play(MAZES[2]); await b.links.sync(); await a.links.sync(); assert.deepEqual(a.has(), b.has()); assert.equal(a.has().clues, 45);
});

test('what they do while a sync is on its way is kept, once', async () => {
  const { a, b } = await pair(); a.play(MAZES[1]); await a.links.sync();
  let once = true; b.net.before = () => { if (once) { once = false; b.play(MAZES[2]); } };
  await b.links.sync(); b.net = {}; await b.links.sync(); await a.links.sync(); assert.deepEqual(a.has(), b.has()); assert.equal(a.has().clues, 45); assert.equal(a.has().maps.length, 3);
});

test('two devices saving at once: both are kept, and it never goes round and round', async () => {
  const { a, b } = await pair(); a.play(MAZES[1]); b.play(MAZES[2]);
  let first = true; a.net.before = async m => { if (m === 'PUT' && first) { first = false; await b.links.sync(); } };
  await a.links.sync(); a.net = {}; await b.links.sync(); assert.deepEqual(a.has(), b.has()); assert.equal(a.has().clues, 45);
  a.sent = []; a.play(MAZES[3]); a.net.before = async m => { if (m === 'PUT') { b.own().set('words', b.own().get('words') + 1); await b.links.sync(); } };  // someone always gets in first
  await a.links.sync(); assert.ok(a.sent.length <= 3, a.sent.join()); assert.equal(a.links.how(a.id).why, 'later');
  a.net = {}; await a.links.sync(); await b.links.sync(); assert.deepEqual(a.has(), b.has()); assert.equal(a.has().clues, 60);
});

test('no connection, a busy service and a full one are told apart, and nothing is lost', async () => {
  const { a, b } = await pair(); a.play(MAZES[1]); const before = a.has();
  a.net = { down: true }; await a.links.sync(); assert.equal(a.links.how(a.id).why, 'offline');
  for (const [status, why] of [[503, 'busy'], [413, 'big'], [500, 'offline']]) { a.net = { answer: status }; await a.links.sync(); assert.equal(a.links.how(a.id).why, why); }
  a.net = { answer: 507 }; await a.links.sync(); assert.equal(a.links.how(a.id).why, 'limit');
  a.net = {}; a.sent = []; await a.links.sync(); assert.deepEqual(a.sent, []); assert.deepEqual(a.has(), before);  // it waits until tomorrow
  a.now += 25 * 36e5; await a.links.sync(); assert.equal(a.links.how(a.id).why, null); await b.links.sync(); assert.deepEqual(a.has(), b.has());
});

test('a copy the service let go of is sent again', async () => {
  const { server, a, b } = await pair(); await expire([...server.profiles.values()][0]);
  await a.links.sync(); b.play(MAZES[1]); await b.links.sync(); await a.links.sync(); assert.deepEqual(a.has(), b.has()); assert.equal(a.has().clues, 30);
});

test('a record from a newer version of the game is left alone', async () => {
  const { server, a, key } = await pair(), keys = await keysFor(key), at = `/v1/p/${keys.lookup}`, own = { 'x-write-token': keys.writeToken };
  const res = await server.call(at, { headers: own }), rec = await unseal(keys, 'p', new Uint8Array(await res.arrayBuffer()));
  assert.equal((await server.call(at, { method: 'PUT', headers: { ...own, 'x-base-version': res.headers.get('x-version') }, body: await seal(keys, 'p', { ...rec, v: 99, more: 1 }) })).status, 200);
  a.play(MAZES[1]); a.sent = []; await a.links.sync(); assert.equal(a.links.how(a.id).why, 'newer'); assert.ok(a.sent.every((m, i) => m === 'GET' || !i));
  assert.equal((await unseal(keys, 'p', new Uint8Array(await (await server.call(at, { headers: own })).arrayBuffer()))).more, 1);
});

test('a device with no room left never counts the others\' treasure as its own', async () => {
  const { a, b } = await pair(); a.play(MAZES[1]); await a.links.sync();
  const set = b.ls.setItem; b.ls.setItem = (k, v) => { if (k.endsWith('syncBase')) throw new Error('full'); set(k, v); };
  const before = b.has(); await b.links.sync(); assert.equal(b.links.how(b.id).why, 'full'); assert.deepEqual(b.has(), before);
  b.ls.setItem = set; await b.links.sync(); await a.links.sync(); assert.deepEqual(a.has(), b.has()); assert.equal(a.has().clues, 30);
});

test('coming back soon asks nothing, and a removed player is not brought back', async () => {
  const { a, b } = await pair(); b.sent = []; await b.links.due(); assert.deepEqual(b.sent, []); b.now += 11 * 60e3; await b.links.due(); assert.deepEqual(b.sent, ['GET']);
  a.play(MAZES[1]); await a.links.sync(); const other = b.store.add('Two'); b.store.setActive(other); b.net.before = () => { b.store.remove(b.id); };
  await b.links.sync(); assert.ok(![...Array(b.ls.length)].some((_, i) => b.ls.key(i).includes(`@${b.id}:`)));
});

test("clues from a maze that isn't finished are shared once it's paused, and one that couldn't get through goes again soon", async () => {
  const { a, b } = await pair(), me = a.me(); me.start(MAZES[1]);
  for (let n = 0; n < 4; n++) { me.ask(); me.pick(MAZES[1].rooms[n].exits.findIndex(e => e.right)); }
  a.now += 60e3; b.now += 60e3; await a.links.due(true); await b.links.due(true); assert.equal(b.has().clues, 19); assert.equal(b.has().maps.length, 1);
  assert.equal(a.own().get('run').k, 4);                // they're still in it
  a.sent = []; await a.links.due(true); assert.deepEqual(a.sent, []);   // not twice in a moment
  a.now += 60e3; a.net.down = true; await a.links.due(true); assert.equal(a.links.how(a.id).why, 'offline'); a.net.down = false;
  a.now += 30e3; await a.links.due(); assert.equal(a.links.how(a.id).why, null);
});

test('a device is only taken for unused when nothing at all has been done there', async () => {
  const d = device(service()); assert.equal(d.links.unused(d.id), true);
  d.me().start(MAZES[0]); assert.equal(d.links.unused(d.id), false);     // even one maze just begun
  const { a, b } = await pair(); assert.equal(a.links.unused(a.id), false); assert.equal(b.links.unused(b.id), false);
});
