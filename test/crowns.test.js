// The crowns: one drawing for each, the same wherever it's flat.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CROWNS, HUES, crownSvg } from '../js/crowns.js';
import { TREASURES } from '../js/treasure.js';
import { CATS } from '../js/cat.js';

test('every crown there is to find has a drawing of its own, inside its mark on the map', () => {
  const found = TREASURES.filter(t => t.endsWith(' crown')).map(t => t.split(' ')[0]);
  assert.deepEqual(Object.keys(CROWNS).sort(), [...found].sort()); assert.deepEqual(Object.keys(HUES).sort(), [...found].sort());
  assert.equal(new Set(found.map(k => HUES[k].body)).size, found.length);
  for (const list of Object.values(CROWNS)) for (const [d] of list) for (const n of d.match(/-?\d*\.?\d+/g)) assert.ok(Math.abs(n) <= 1.1, d);
});
test("the lost crown's holes go right through, the same on both sides, and Princess Bagel is wearing that crown", () => {
  const [[d]] = CROWNS.lost; const holes = d.split('M').slice(2).map(h => h.match(/-?\d*\.?\d+/g).map(Number)).map(([x, y, r]) => [+(x + r).toFixed(3), y, r]);
  assert.equal(holes.length, 3); assert.equal(holes[1][0], 0); assert.deepEqual(holes[0], [-holes[2][0], ...holes[2].slice(1)]);
  assert.match(crownSvg('lost', 0, 0, 1, '#fff', 1), /fill-rule="evenodd"/); assert.ok(CATS.princess.svg.includes(d)); assert.ok(!CATS.sir.svg.includes(d));
});
