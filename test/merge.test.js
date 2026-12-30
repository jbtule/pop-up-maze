// Two devices, one player: nothing earned is lost, and nothing is counted twice.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { toRecord, merge, fromRecord, canon, SYNCED_KEYS, LOCAL_KEYS, RECORD_VERSION } from '../js/merge.js';
import { OWN_KEYS, openStore, memoryStorage } from '../js/store.js';
import { openProgress } from '../js/progress.js';
import { openTally, note } from '../js/tally.js';
import { planMaze, seeded } from '../js/maze.js';
import { TREASURES } from '../js/treasure.js';
import { SIGNS, DECOR } from '../js/gifts.js';
import { STICKERS } from '../js/stickers.js';
import { rest, newMemory } from '../js/clue.js';

const HOUR = 36e5, NOON = new Date(2026, 11, 28, 12).getTime(), KINDS = ['go', 'like', 'trap', 'gem'];
const empty = () => ({ home: [], atlas: [], gifts: [], stickers: [], words: 0, level: 1, memory: newMemory(), tally: openTally(), lately: [] });
/* A device that plays at random. truth: what all of them have really done, however they sync. */
function device(name, random, truth) {
  const int = n => Math.floor(random() * n), of = list => list[int(list.length)], d = { name, data: empty(), base: null };
  d.play = now => {
    const x = d.data; d.data = structuredClone(x); const y = d.data, id = `${name}${now}`;
    [() => { const t = of(TREASURES); y.home.push(t); truth.home[t] = (truth.home[t] ?? 0) + 1; y.words = Math.min(TREASURES.length, y.words + 1); truth.words = Math.max(truth.words, y.words); },
      () => { y.atlas.push(id); truth.atlas.add(id); },
      () => { const s = of(SIGNS.filter(g => !y.gifts.some(h => h.sign === g))); y.gifts.push({ sign: s }); truth.gifts.add(s); },
      () => { if (y.gifts.length) Object.assign(of(y.gifts), { x: int(1180), y: int(820) }); },
      () => { const s = of(STICKERS).id; if (!y.stickers.some(o => o.id === s)) { y.stickers.push({ id: s, seen: random() < .5, at: now }); truth.stickers[s] = Math.min(truth.stickers[s] ?? Infinity, now); } },
      () => { y.level = 1 + int(4); y.lately = []; },
      ...Array(4).fill(() => {
        const text = `clue ${int(200)}`, n = 3 + int(2), at = int(n), i = random() < .7 ? at : int(n);
        note(y.tally, { text, kind: of(KINDS), items: ['red door', 'blue door', 'pig', 'cat'] }, Array.from({ length: n }, (_, j) => ({ right: j === at })), i, now); rest(y.memory, text);
        truth.clues++; truth.right += i === at; truth.luck += 1 / n; truth.heard = [...truth.heard.filter(t => t !== text), text];
      })][int(10)]();
  };
  /* As js/sync.js will: this device's copy into the server's, and back */
  d.sync = server => {
    const mine = toRecord(d.data, d.base, name), all = merge(mine, server.rec); server.rec = d.base = JSON.parse(JSON.stringify(all));
    d.data = { ...d.data, ...fromRecord(all, d.data) };
  };
  return d;
}
const newTruth = () => ({ home: {}, atlas: new Set(), gifts: new Set(), stickers: {}, words: 0, clues: 0, right: 0, luck: 0, heard: [] });
const count = list => list.reduce((n, t) => { n[t] = (n[t] ?? 0) + 1; return n; }, {}), sorted = list => [...list].sort();

test('three devices that sync now and then end up the same, with everything any of them earned, once each', () => {
  for (let s = 0; s < 60; s++) {
    const random = seeded(s), truth = newTruth(), all = ['a', 'b', 'c'].map(n => device(n, random, truth)), server = { rec: null };
    for (let t = 0; t < 250; t++) { const d = all[Math.floor(random() * 3)]; if (random() < .15) d.sync(server); else d.play(NOON + t * HOUR); }
    for (const d of [...all, ...all]) d.sync(server);
    for (const d of all) {
      const x = d.data;
      assert.deepEqual(count(x.home), truth.home); assert.deepEqual(sorted(x.atlas), sorted(truth.atlas)); assert.deepEqual(sorted(x.gifts.map(g => g.sign)), sorted(truth.gifts));
      assert.deepEqual(Object.fromEntries(x.stickers.map(o => [o.id, o.at])), truth.stickers); assert.equal(x.words, truth.words);
      assert.deepEqual(x.tally.all.slice(0, 2), [truth.clues, truth.right]); assert.ok(Math.abs(x.tally.all[2] - truth.luck) < 1e-6);
      assert.equal(Object.values(x.tally.kinds).reduce((n, k) => n + k[0], 0), truth.clues); assert.equal(Object.values(x.tally.days).reduce((a, b) => a + b, 0), truth.clues);
      assert.equal(x.tally.last.length, Math.min(50, truth.clues)); assert.ok(x.tally.last.every((v, i, l) => !i || v[2] >= l[i - 1][2]));
      const [one] = all; assert.equal(canon(toRecord(x, d.base, d.name)), canon(toRecord(one.data, one.base, one.name)));  // where things stand and the level too
    }
  }
});

test('the order of merging does not matter, doing it twice changes nothing, and neither does saving it back', () => {
  for (let s = 0; s < 80; s++) {
    const random = seeded(1000 + s), truth = newTruth(), all = ['a', 'b', 'c'].map(n => device(n, random, truth)), server = { rec: null };
    for (let t = 0; t < 90; t++) { const d = all[Math.floor(random() * 3)]; if (random() < .1) d.sync(server); else d.play(NOON + t * HOUR); }
    const [a, b, c] = all.map(d => toRecord(d.data, d.base, d.name)), m = (x, y) => canon(merge(x, y));
    assert.equal(m(a, b), m(b, a)); assert.equal(m(merge(a, b), c), m(a, merge(b, c))); assert.equal(m(a, a), canon(a)); assert.equal(m(merge(a, b), b), m(a, b));
    for (const d of all) {
      const r = toRecord(d.data, d.base, d.name); assert.equal(canon(toRecord({ ...d.data, ...fromRecord(r, d.data) }, r, d.name)), canon(r));
      const all3 = merge(r, merge(a, merge(b, c))); assert.equal(canon(toRecord({ ...d.data, ...fromRecord(all3, d.data) }, all3, d.name)), canon(all3), 'a quiet device has nothing to send');
    }
  }
});

test('the latest change to the level, or to where something stands, is the one kept', () => {
  const truth = newTruth(), [a, b] = ['a', 'b'].map(n => device(n, seeded(1), truth)), server = { rec: null }, spot = d => d.data.gifts[0];
  a.data.gifts = [{ sign: 'a red rug' }]; a.data.level = 3; a.sync(server); b.sync(server);
  assert.deepEqual([b.data.level, spot(b)], [3, { sign: 'a red rug' }]);                    // a new device doesn't bring them back to level 1
  Object.assign(spot(a), { x: 5, y: 6 }); a.sync(server); b.sync(server); assert.deepEqual(spot(b), { sign: 'a red rug', x: 5, y: 6 });
  b.data.lately = [1, 1, 1]; a.data.lately = [1, 0]; b.data.level = 2; b.data.lately = []; b.sync(server); a.sync(server);
  assert.deepEqual([a.data.level, a.data.lately], [2, []]);                                 // they chose an easier one there
});

test('a clue that was read aloud on one device rests on the other', () => {
  const [a, b] = ['a', 'b'].map(n => device(n, seeded(1), newTruth())), server = { rec: null };
  for (let i = 0; i < 30; i++) { rest(a.data.memory, `a${i}`); rest(b.data.memory, `b${i}`); }
  a.sync(server); b.sync(server); a.sync(server);
  assert.deepEqual(a.data.memory.rested, b.data.memory.rested); assert.equal(a.data.memory.rested.length, 40);
  for (const t of ['a29', 'b29']) assert.ok(a.data.memory.rested.includes(t));
  rest(b.data.memory, 'a11'); b.sync(server); a.sync(server); assert.equal(a.data.memory.rested.at(-1), 'a11');
});

test('really played on two devices, from what is saved to what is saved', () => {
  const mazes = [1, 2, 3].map(s => planMaze({ choices: 15, random: seeded(s) })), server = { rec: null };
  const make = id => { const store = openStore(memoryStorage()); return { id, own: store.player(store.active()), base: null }; };
  const read = d => Object.fromEntries(SYNCED_KEYS.map(k => [k, d.own.get(k)])), one = make('one'), two = make('two');
  const play = (d, maze) => { const me = openProgress(d.own); me.start(maze); while (me.run.k < 15) { me.ask(); const { exits } = maze.rooms[me.run.k], g = exits.findIndex(e => e.treasure); me.pick(g >= 0 ? g : exits.findIndex(e => e.right)); } me.arrive(); me.offer(); me.take(0); me.finish(); };
  const sync = d => { const all = merge(toRecord(read(d), d.base, d.id), server.rec); server.rec = d.base = all; for (const [k, v] of Object.entries(fromRecord(all, read(d)))) d.own.set(k, v); };
  play(one, mazes[0]); play(two, mazes[1]); const found = [one, two].flatMap(d => openProgress(d.own).home), signs = new Set([one, two].flatMap(d => openProgress(d.own).gifts.map(g => g.sign)));
  sync(one); sync(two); sync(one); play(one, mazes[2]); sync(one); sync(two);
  const [a, b] = [one, two].map(d => openProgress(d.own));
  assert.equal(b.maps.length, 3); assert.deepEqual(a.maps, b.maps); assert.deepEqual(sorted(a.home), sorted(b.home)); for (const s of signs) assert.ok(b.gifts.some(g => g.sign === s));
  assert.equal(b.home.length, a.home.length); assert.ok(b.home.length > found.length); assert.equal(openTally(two.own.get('tally')).all[0], 45);
});

test('every saved key is either synced or stays on its device', () => {
  assert.deepEqual(sorted([...SYNCED_KEYS, ...LOCAL_KEYS]), sorted(OWN_KEYS));
  const rec = toRecord(empty(), null, 'a'); assert.equal(rec.v, RECORD_VERSION);
  assert.deepEqual(Object.keys(fromRecord(rec, empty())).sort(), sorted(SYNCED_KEYS));
});

test('nothing saved, or nonsense, still makes a record', () => {
  for (const data of [null, {}, { home: 'x', atlas: [4, null], gifts: [null, { sign: 3 }], stickers: [null], words: 'x', level: -2, memory: 'x', tally: [] }]) {
    const rec = toRecord(data, null, 'a'); assert.deepEqual([rec.home, rec.atlas, rec.gifts, rec.words, rec.level.v], [{}, [], {}, 0, 1]); fromRecord(rec, data);
  }
});

test('years of play still fit in 64 KB', () => {
  const random = seeded(9), y = empty(), DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', text = () => Array.from({ length: 145 }, () => DIGITS[Math.floor(random() * 64)]).join('');
  y.atlas = Array.from({ length: 300 }, text); y.home = Array.from({ length: 1200 }, (_, i) => TREASURES[i % TREASURES.length]); y.gifts = SIGNS.map((sign, i) => ({ sign, x: i * 9, y: i * 7 }));
  y.stickers = STICKERS.map((s, i) => ({ id: s.id, seen: true, at: NOON + i * HOUR }));
  for (let i = 0; i < 40; i++) rest(y.memory, `We like the ${DECOR[i]}. Go to the ${DECOR[i]}.`);
  for (let i = 0; i < 4500; i++) note(y.tally, { text: 'x', kind: KINDS[i % 4], items: ['red door', 'blue door', 'pig'] }, [0, 1, 2].map(j => ({ right: j === 0 })), i % 3, NOON + i * 6 * HOUR);
  const size = gzipSync(JSON.stringify(toRecord(y, null, 'abcdefgh'))).length;
  console.log('three years, 300 of the biggest maps:', size, 'bytes'); assert.ok(size < 50 * 1024, String(size));
});

test('a dragon that hatched on one device has hatched on both, and a record from before there was one still works', () => {
  const a = toRecord({ ...empty(), egg: 3 }, null, 'a'), b = toRecord({ ...empty(), egg: 1 }, null, 'b'), { egg, ...old } = b;
  assert.equal(egg, 1); assert.equal(merge(a, b).egg, 3); assert.equal(merge(b, a).egg, 3);
  assert.equal(merge({ ...old, v: 1 }, a).egg, 3); assert.equal(fromRecord({ ...old, v: 1 }, empty()).egg, 0);
  assert.equal(toRecord({ ...empty(), egg: 1 }, a, 'b').egg, 3);
  const c = toRecord({ ...empty(), witch: 2 }, null, 'c'); assert.equal(merge(c, b).witch, 2); assert.equal(merge(old, c).witch, 2); assert.equal(fromRecord({ ...old, v: 1 }, empty()).witch, 0); assert.equal(toRecord({ ...empty(), witch: 1 }, c, 'b').witch, 2);
});
