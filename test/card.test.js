// The finished map has to be the maze that was planned and walked, not a picture that only looks like one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { planMaze, seeded, footprint, CELL } from '../js/maze.js';
import { spotOf } from '../js/lines.js';

// card.js draws treasure with trinket.js, which needs a browser, so only its plain part is loaded here
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../js/card.js', import.meta.url), 'utf8').replace(/^import .*trinket.*$/m, '')
  .replace(/'\.\/(.*?)'/g, (_, f) => `'${new URL('../js/' + f, import.meta.url)}'`);
const { wholeMaze } = await import('data:text/javascript,' + encodeURIComponent(src));

const near = (p, a, b) => { const x = b.x - a.x, z = b.z - a.z, t = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.z - a.z) * z) / (x * x + z * z || 1))); return Math.hypot(p.x - a.x - x * t, p.z - a.z - z * t); };

test('the finished map shows every passage of the maze and nothing outside it', () => {
  for (let s = 0; s < 30; s++) {
    const maze = planMaze({ choices: 15, random: seeded(s) });
    const went = maze.rooms.map((r, k) => { const g = r.exits.findIndex(e => e.treasure); return g >= 0 && k % 2 ? g : r.exits.findIndex(e => e.right); });
    const { halls, floors, route } = wholeMaze(maze, went);
    const segs = halls.flatMap(h => h.slice(1).map((p, i) => [h[i], p])), on = p => segs.some(([a, b]) => near(p, a, b) < .01);
    const cells = new Set([...maze.entrance, ...maze.rooms.flatMap(r => r.exits.flatMap(e => e.cells))]);
    for (const c of cells) assert.ok(on(spotOf(maze, c)), `seed ${s}: a passage is missing`);
    const mine = new Set([...cells, ...maze.rooms.flatMap(r => footprint(r, maze.size))]), n = maze.size;
    for (const [a, b] of segs) for (let t = 0; t <= 1; t += .1) {
      const x = Math.round((a.x + (b.x - a.x) * t) / CELL + (n - 1) / 2), y = Math.round(-(a.z + (b.z - a.z) * t) / CELL + (n - 1) / 2);
      const spot = Math.max(Math.abs(x - (n - 1) / 2), Math.abs(y - (n - 1) / 2)) <= 1 || y < 0;
      assert.ok(spot || mine.has(y * n + x), `seed ${s}: drawn where there is no maze`);
    }
    assert.equal(floors.length, 16);
    assert.deepEqual(route.at(-1), { x: 0, z: 0 });
    // the walk passes the first cell of each exit that was taken, and of no other (but a treasure's loop may
    // rejoin the way on at its very first cell)
    maze.rooms.forEach((r, k) => r.exits.forEach((e, i) => {
      const p = spotOf(maze, e.cells[0]), walked = route.slice(1).some((q, j) => near(p, route[j], q) < .01);
      assert.equal(walked, i === went[k] || r.exits[went[k]].cells.includes(e.cells[0]), `seed ${s}, room ${k}, exit ${i}`);
    }));
  }
});

test('the map has nothing to uncover from a room until it is solved', async () => {
  const { parts } = await import('../js/plan.js');
  for (let s = 0; s < 30; s++) {
    const maze = planMaze({ choices: 15, random: seeded(s) }), all = parts(maze), n = maze.size;
    assert.equal(all.length, 16);
    maze.rooms.forEach((r, k) => {                        // choosing in room k: the way in and rooms before it are open
      const hidden = new Set(maze.rooms.slice(k).flatMap(q => [...footprint(q, n), ...q.exits.flatMap(e => e.cells)]));
      for (const h of all.slice(0, k + 1).flatMap(p => p.halls)) for (const p of h) {
        const x = Math.floor(p.x / CELL + n / 2), y = Math.floor(-p.z / CELL + n / 2), off = Math.abs(p.x / CELL + n / 2 - Math.round(p.x / CELL + n / 2)) < .01 || Math.abs(-p.z / CELL + n / 2 - Math.round(-p.z / CELL + n / 2)) < .01;
        if (!off) assert.ok(!hidden.has(y * n + x), `seed ${s}: room ${k} shows too early`); // (off: right on the line between two cells, at a way in)
      }
    });
  }
});
