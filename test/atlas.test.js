// A map in the book is the very maze they walked.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { planMaze, seeded } from '../js/maze.js';
import { packMap, unpackMap, aboutMap, starred, mapsOf, shrinkMaps } from '../js/atlas.js';
import { openStore, memoryStorage } from '../js/store.js';
import { TREASURES } from '../js/treasure.js';
import { parts } from '../js/plan.js';
import { hallLine, entranceLine, gemSpot, spotOf, wrongLine } from '../js/lines.js';

/* How maps were saved before they were packed small. */
const DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', STEP = n => [1, n, -1, -n];
function packPath(cells, n) {
  const steps = cells.slice(1).map((c, i) => STEP(n).indexOf(c - cells[i])), out = [];
  for (let i = 0; i < steps.length; i += 3) out.push(DIGITS[(steps[i] ?? 0) + (steps[i + 1] ?? 0) * 4 + (steps[i + 2] ?? 0) * 16]);
  return `${cells[0]}.${steps.length}.${out.join('')}`;
}
function oldMap({ maze, went, got, spent, wrong = [] }, level, id) {
  const n = maze.size, bits = new Uint8Array(Math.ceil(n * n * 2 / 6));
  for (const l of maze.links) { const [a, b] = l.split(',').map(Number), at = a * 2 + (b - a === n ? 1 : 0); bits[Math.floor(at / 6)] |= 1 << at % 6; }
  return {
    v: 1, id, level, n, went: went.join(''), got, spent, ...(wrong.length && { wrong }), links: [...bits].map(b => DIGITS[b]).join(''), way: packPath(maze.entrance, n),
    rooms: maze.rooms.map(r => [r.x, r.y, r.dir, r.exits.map(e => [e.port, e.right || e.treasure ? packPath(e.cells, n) : `${e.cells[0]}.0.`, e.right ? 1 : e.treasure ? 2 : 0])]),
  };
}
const drawn = maze => { const all = parts(maze), key = h => JSON.stringify([h, [...h].reverse()].map(x => JSON.stringify(x)).sort()); return { halls: new Set(all.flatMap(p => p.halls).map(key)), floors: JSON.stringify(all.flatMap(p => p.floors)) }; };

test('a packed map draws the same walls, way and treasure, and stays small', () => {
  for (let s = 0; s < 25; s++) {
    const maze = planMaze({ choices: 15, random: seeded(s) });
    const went = maze.rooms.map((r, k) => { const g = r.exits.findIndex(e => e.treasure); return g >= 0 && (k + s) % 3 ? g : r.exits.findIndex(e => e.right); });
    const got = maze.rooms.map((r, k) => (r.exits[went[k]].treasure ? 'red gem' : null)), first = got.indexOf('red gem'), spent = s % 2 && first >= 0 ? [first] : [];
    const wrong = spent.map(() => [first + 1, maze.rooms[first + 1].exits.findIndex(e => !e.right && !e.treasure)]);
    const at = Date.UTC(2026, 11, 28, 17, s), text = packMap({ maze, went, got, spent, wrong }, 2, at), about = aboutMap(text), back = unpackMap(about);
    assert.ok(text.length < 125, String(text.length));
    assert.deepEqual(about, { id: text, level: 2, at, clean: !spent.length });
    assert.deepEqual(back.maze.links, maze.links); maze.rooms.forEach((r, k) => assert.deepEqual(back.maze.rooms[k], r));
    const a = drawn(maze), b = drawn(back.maze);
    assert.deepEqual(b.halls, a.halls); assert.equal(b.floors, a.floors);
    assert.deepEqual(entranceLine(back.maze), entranceLine(maze)); assert.deepEqual(back.went, went);
    maze.rooms.forEach((_, k) => assert.deepEqual(hallLine(back.maze, k, went[k]), hallLine(maze, k, went[k])));
    assert.deepEqual(back.gems, got.flatMap((name, k) => { if (!name) return []; const p = gemSpot(hallLine(maze, k, went[k])); return [[p.x, p.z, name, spent.includes(k)]]; }));
    assert.deepEqual(back.wrong, wrong); wrong.forEach(([k, i]) => assert.deepEqual(wrongLine(back.maze, k, i), wrongLine(maze, k, i)));
    assert.equal(starred(about), !spent.length);
    // every wrong turn is drawn to a dead end of its own path, and the same from the book
    const cellAt = c => { const p = spotOf(maze, c); return `${p.x.toFixed(3)},${p.z.toFixed(3)}`; }, ends = [...maze.links].flatMap(l => l.split(',').map(Number));
    maze.rooms.forEach((r, k) => r.exits.forEach((e, i) => {
      if (e.right || e.treasure) return;
      const line = wrongLine(maze, k, i), end = line.at(-1), cell = e.cells.find(c => cellAt(c) === `${end.x.toFixed(3)},${end.z.toFixed(3)}`);
      assert.ok(cell !== undefined, `maze ${s}, room ${k}, path ${i} leaves its own passage`);
      assert.ok(ends.filter(c => c === cell).length <= 1, 'it stops partway');
      assert.deepEqual(wrongLine(back.maze, k, i), line);
    }));
  }
});

test('maps from before they were packed small come out the same, and none is lost', () => {
  const store = openStore(memoryStorage()), own = store.player(store.active()), old = [];
  for (let s = 0; s < 12; s++) {
    const maze = planMaze({ choices: 15, random: seeded(s) }), went = maze.rooms.map(r => { const g = r.exits.findIndex(e => e.treasure); return g >= 0 ? g : r.exits.findIndex(e => e.right); });
    const got = maze.rooms.map((r, k) => (r.exits[went[k]].treasure ? TREASURES[(k + s) % TREASURES.length] : null)), spent = s % 3 ? [] : [got.findIndex(Boolean)], wrong = spent.map(k => [k + 1, maze.rooms[k + 1].exits.findIndex(e => !e.right && !e.treasure)]);
    old.push({ ...oldMap({ maze, went, got, spent, wrong }, s % 4 + 1, 'old' + s), ...(s && { at: Date.UTC(2026, 11, s, 9, 30, 12) }) });
  }
  const odd = { ...old[1], id: 'odd', links: old[1].links.replace(/.$/, 'B').replace(/^./, 'A') };   // not a maze it could have made
  own.set('maps', [...old, odd]);
  const before = old.map(unpackMap); shrinkMaps(own);
  assert.deepEqual(own.get('maps'), [odd]); assert.equal(own.get('atlas').length, old.length);
  const all = mapsOf(own), now = all.filter(m => m.id !== 'odd'); assert.equal(all.length, old.length + 1);
  now.forEach((m, i) => {
    const a = before[i], b = unpackMap(m); assert.ok(m.id.length < 160, String(m.id.length));
    assert.deepEqual([m.level, m.at ?? 0, starred(m)], [old[i].level, Math.floor((old[i].at ?? 0) / 60000) * 60000, starred(old[i])]);
    assert.deepEqual(drawn(b.maze), drawn(a.maze)); assert.deepEqual([b.went, b.gems, b.wrong], [a.went, a.gems, a.wrong]);
  });
  const kept = JSON.stringify([own.get('atlas'), own.get('maps')]); shrinkMaps(own); assert.equal(JSON.stringify([own.get('atlas'), own.get('maps')]), kept);
  const full = openStore({ ...memoryStorage(), getItem: k => (k.endsWith(':maps') ? JSON.stringify(old) : null), setItem() { throw new Error('full'); }, removeItem() { throw new Error('let go before it was saved'); } });
  const them = full.player(full.active()); shrinkMaps(them); assert.equal(mapsOf(them).length, old.length);
});

/* If this fails, the maps already in players' books can't be read any more. Don't change what's expected: change the code back. */
const LONG_AGO = [
  ['EuAL5wnIctj5dppHcYG5-a4Zb30y8mCv-VweFRMckJSZVQI0nrZvk0JKEJB1WzeMJNgN5aAjOvFM9_kisqR_v15Fl1s118tM8chxzkM8XF', '4152cc1c9b7f7999'],
  ['QuAL5sij1Ic6LknsGvFv2desK7_PY6dmrz9rNGl7SEqfn5Fvbl4yj7_5_j2IV0ALJUuFFKRdKlSttPBIvH7fS_Dnf-cwUc295UfNcVGNOMBj2DCpCt90KrmEKuEKk3d-VkF1PV0rSJkRON3w1LiddRLQLo-n', '562f94ce3f54b3fb'],
];
test('maps saved long ago can still be read', () => {
  for (const [text, looks] of LONG_AGO) { const m = aboutMap(text), u = unpackMap(m); assert.equal(createHash('sha256').update(JSON.stringify([m.level, m.at, m.clean, u.went, u.gems.map(([x, z, ...g]) => [x.toFixed(2), z.toFixed(2), ...g]), u.wrong, [...u.maze.links].sort(), u.maze.entrance, u.maze.rooms])).digest('hex').slice(0, 16), looks); }
});

test('every treasure can be packed', () => {
  const maze = planMaze({ choices: 15, random: seeded(1) }), k = maze.rooms.findIndex(r => r.exits.some(e => e.treasure)), went = maze.rooms.map((r, j) => r.exits.findIndex(e => (j === k ? e.treasure : e.right)));
  for (const t of TREASURES) assert.equal(unpackMap(aboutMap(packMap({ maze, went, got: went.map((_, j) => (j === k ? t : null)), spent: [] }, 1, 0))).gems[0][2], t);
});

test('a map that cannot be read is left out, not a crash', () => { for (const m of [{}, { id: 'x' }, { id: '' }, { id: 'not a map!' }, { id: 'AAAA' }, { id: 'q'.repeat(110) }, { n: 31, links: '', way: '1.0.', rooms: [], went: '1', got: [], spent: [] }]) assert.equal(unpackMap(m), null); });
