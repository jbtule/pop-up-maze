import test from 'node:test';
import assert from 'node:assert/strict';
import { planMaze, drawChoices, seeded } from '../js/maze.js';

test('the right path and the treasure are evenly spread', () => {
  const random = seeded(5), right = { 3: [0, 0, 0], 4: [0, 0, 0, 0] }, gems = [0, 0, 0, 0];
  for (let i = 0; i < 4000; i++) {
    const rooms = drawChoices(15, 4, random);
    assert.ok(rooms.slice(0, 5).some(r => r.treasure >= 0), 'treasure in the first five rooms');
    rooms.forEach((r, k) => {
      right[r.exits][r.right]++;
      if (r.treasure >= 0) { gems[r.treasure]++; assert.ok(!(rooms[k + 1]?.treasure >= 0), 'never two in a row'); }
    });
  }
  for (const tally of [right[3], right[4], gems]) {
    const each = tally.reduce((a, b) => a + b) / tally.length;
    for (const t of tally) assert.ok(Math.abs(t / each - 1) < 0.05, `uneven: ${tally}`);
  }
});

test('the layout keeps the choices that were drawn', () => {
  for (let s = 0; s < 10; s++) {
    const drawn = drawChoices(15, 4, seeded(s)), m = planMaze({ choices: 15, treasures: 4, random: seeded(s) });
    assert.deepEqual(m.rooms.map(r => [r.exits.length, r.exits.findIndex(e => e.right), r.exits.findIndex(e => e.treasure)]),
      drawn.map(d => [d.exits, d.right, d.treasure]));
  }
});
