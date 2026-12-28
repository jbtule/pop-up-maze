// A map in the book is the very maze they walked.
import test from 'node:test';
import assert from 'node:assert/strict';
import { planMaze, seeded } from '../js/maze.js';
import { packMap, unpackMap, starred } from '../js/atlas.js';
import { parts } from '../js/plan.js';
import { hallLine, entranceLine, gemSpot, wrongLine } from '../js/lines.js';

const drawn = maze => { const all = parts(maze), key = h => JSON.stringify([h, [...h].reverse()].map(x => JSON.stringify(x)).sort()); return { halls: new Set(all.flatMap(p => p.halls).map(key)), floors: JSON.stringify(all.flatMap(p => p.floors)) }; };

test('a packed map draws the same walls, way and treasure, and stays small', () => {
  for (let s = 0; s < 25; s++) {
    const maze = planMaze({ choices: 15, random: seeded(s) });
    const went = maze.rooms.map((r, k) => { const g = r.exits.findIndex(e => e.treasure); return g >= 0 && (k + s) % 3 ? g : r.exits.findIndex(e => e.right); });
    const got = maze.rooms.map((r, k) => (r.exits[went[k]].treasure ? 'red gem' : null)), first = got.indexOf('red gem'), spent = s % 2 && first >= 0 ? [first] : [];
    const wrong = spent.map(() => [first + 1, maze.rooms[first + 1].exits.findIndex(e => !e.right && !e.treasure)]);
    const text = JSON.stringify(packMap({ maze, went, got, spent, wrong }, 2, 'x')), back = unpackMap(JSON.parse(text));
    assert.ok(text.length < 2000, String(text.length));
    const a = drawn(maze), b = drawn(back.maze);
    assert.deepEqual(b.halls, a.halls); assert.equal(b.floors, a.floors);
    assert.deepEqual(entranceLine(back.maze), entranceLine(maze)); assert.deepEqual(back.went, went);
    maze.rooms.forEach((_, k) => assert.deepEqual(hallLine(back.maze, k, went[k]), hallLine(maze, k, went[k])));
    assert.deepEqual(back.gems, got.flatMap((name, k) => { if (!name) return []; const p = gemSpot(hallLine(maze, k, went[k])); return [[p.x, p.z, name, spent.includes(k)]]; }));
    assert.deepEqual(back.wrong, wrong); wrong.forEach(([k, i]) => assert.deepEqual(wrongLine(back.maze, k, i), wrongLine(maze, k, i)));
    assert.equal(starred(JSON.parse(text)), !spent.length);
  }
});

test('a map that cannot be read is left out, not a crash', () => { for (const m of [{}, { id: 'x' }, { n: 31, links: '', way: '1.0.', rooms: [], went: '1', got: [], spent: [] }]) assert.equal(unpackMap(m), null); });
