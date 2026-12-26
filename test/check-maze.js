// What every planned maze must be. Used by the maze tests.
import assert from 'node:assert/strict';
import { planMaze, footprint, seeded, DIRS } from '../js/maze.js';

export function checkMazes(choices, from, to) {
  for (let s = from; s < to; s++) {
    const m = planMaze({ choices, random: seeded(1000 * choices + s) });
    assert.ok(m, `no layout for seed ${s}`);
    check(m, choices);
  }
}

function check(m, choices) {
  const n = m.size, at = i => [i % n, (i / n) | 0];
  const beside = (a, b) => { const [x, y] = at(a), [u, v] = at(b); return Math.abs(x - u) + Math.abs(y - v) === 1; };
  const linked = (a, b) => m.links.has(a < b ? `${a},${b}` : `${b},${a}`);
  assert.equal(m.rooms.length, choices);
  assert.equal(at(m.start)[1], 0, 'the way in is at the bottom');
  assert.equal(m.entrance[0], m.start);

  // Walk it: the right exits lead from the edge, through every room, to the center
  const unbroken = cells => cells.forEach((c, i) => i && assert.ok(beside(cells[i - 1], c) && linked(cells[i - 1], c)));
  const outside = r => (r.y - DIRS[r.dir][1]) * n + r.x - DIRS[r.dir][0];
  let here = m.entrance;
  const seen = new Map(), claim = (cells, who) => cells.forEach(c => { assert.ok(!seen.has(c), `${who} overlaps ${seen.get(c)}`); seen.set(c, who); });
  claim(here, 'entrance');
  m.rooms.forEach((r, k) => {
    unbroken(here);
    assert.equal(here.at(-1), outside(r), `the passage meets room ${k}`);
    claim(footprint(r, n), `room ${k}`);
    const [right, ...more] = r.exits.filter(e => e.right), gem = r.exits.filter(e => e.treasure);
    assert.equal(more.length, 0, 'one right exit');
    assert.ok(r.exits.length === (gem.length ? 4 : r.exits.length) && [3, 4].includes(r.exits.length) && gem.length < 2);
    claim(right.cells, `right exit ${k}`);
    for (const e of r.exits) {
      assert.ok(e.cells.length >= 2);
      if (e.treasure) { unbroken(e.cells); assert.ok(right.cells.includes(e.cells.at(-1)), 'the treasure loop rejoins'); claim(e.cells.slice(0, -1), `treasure ${k}`); }
      else if (!e.right) claim(e.cells, `dead end ${k}`);
    }
    here = right.cells;
  });
  unbroken(here);
  const [cx, cy] = at(m.center), [hx, hy] = at(here.at(-1));
  assert.equal(Math.abs(cx - hx) + Math.abs(cy - hy), 2, 'ends beside the center');
  assert.ok(!seen.has(m.center));

  // Wrong paths never lead back to the route: every link stays within one claim, apart from a treasure loop's last step
  const joins = m.rooms.filter(r => r.exits.some(e => e.treasure)).length;
  let across = 0;
  for (const l of m.links) { const [a, b] = l.split(',').map(Number); if (seen.get(a) !== seen.get(b)) across++; }
  assert.equal(across, joins);
  assert.ok(m.empty <= n * n * 0.07);
}
