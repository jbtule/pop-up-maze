// The fish: one drawing for each, the same wherever it's flat.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FISHES, SCALES, fishSvg } from '../js/fish.js';
import { TREASURES } from '../js/treasure.js';

test('every fish there is to find has a drawing of its own, inside its mark on the map', () => {
  const found = TREASURES.filter(t => t.endsWith(' fish')).map(t => t.split(' ')[0]);
  assert.deepEqual(Object.keys(FISHES).sort(), [...found].sort()); assert.deepEqual(Object.keys(SCALES).sort(), [...found].sort());
  assert.equal(new Set(found.map(k => FISHES[k].map(p => p[0]).join())).size, found.length);
  for (const [how, list] of Object.entries(FISHES)) {
    for (const [d] of list) for (const n of d.match(/-?\d*\.?\d+/g)) assert.ok(Math.abs(n) <= 1.1, d);
    const svg = fishSvg(how, 0, 0, 17, '#38225e', 2.4); assert.doesNotMatch(svg, /NaN|undefined/); assert.match(svg, /--thin/);
  }
});
