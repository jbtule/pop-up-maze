import test from 'node:test';
import assert from 'node:assert/strict';
import { planMaze, footprint, seeded } from '../js/maze.js';
import { hallLine, entranceLine, exitLine, placeRoom, W } from '../js/lines.js';

// Which cells a passage covers, walls included, sampled along the line
function covers(maze, line, half) {
  const n = maze.size, out = new Set();
  line.slice(1).forEach((b, i) => {
    const a = line[i], L = Math.hypot(b.x - a.x, b.z - a.z), u = [(b.x - a.x) / L, (b.z - a.z) / L];
    for (let d = 0; d <= L; d += .1) for (const s of [-half, 0, half]) {
      const x = Math.floor((a.x + u[0] * d - u[1] * s) / 4 + n / 2), y = Math.floor(-(a.z + u[1] * d + u[0] * s) / 4 + n / 2);
      if (x >= 0 && y >= 0 && x < n && y < n) out.add(y * n + x);
    }
  });
  return out;
}

test('every passage stays in its own cells, so the 3D matches the plan', () => {
  for (let s = 0; s < 12; s++) {
    const m = planMaze({ choices: 15, random: seeded(s) }), wall = W / 2 + .2, n = m.size, core = [];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) core.push(m.center + a * n + b);
    const inside = (line, cells, what) => { const ok = new Set(cells); for (const c of covers(m, line, wall)) assert.ok(ok.has(c), `${what} in maze ${s} leaves its cells`); };
    inside(entranceLine(m), [...m.entrance, ...footprint(m.rooms[0], n)], 'the entrance');
    m.rooms.forEach((r, k) => r.exits.forEach((e, i) => {
      const next = m.rooms[k + 1], on = r.exits.find(x => x.right).cells;
      inside(exitLine(m, k, i).points, [...footprint(r, n), e.cells[0]], `exit ${i} of room ${k}`);
      if (e.right || e.treasure) inside(hallLine(m, k, i), [...footprint(r, n), ...e.cells, ...on, ...(next ? footprint(next, n) : core)], `the way from room ${k}`);
      else assert.equal(hallLine(m, k, i), null);
    }));
  }
});

test('passages in a room are all about as long as the prototype\'s', () => {
  const m = planMaze({ choices: 20, random: seeded(3) });
  m.rooms.forEach((r, k) => r.exits.forEach((_, i) => {
    const [a, b] = exitLine(m, k, i).points, L = Math.hypot(a.x - b.x, a.z - b.z);
    assert.ok(L > 5.8 && L < 7.4, `${L}`);
    assert.ok(placeRoom(m, k).C);
  }));
});
