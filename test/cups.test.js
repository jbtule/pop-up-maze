// The cups: one drawing for each, the same wherever it's flat.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CUPS, GLAZE, cupSvg } from '../js/cups.js';
import { TREASURES } from '../js/treasure.js';

test('every cup there is to find has a drawing of its own, inside its mark on the map', () => {
  const found = TREASURES.filter(t => t.endsWith(' cup')).map(t => t.split(' ')[0]);
  assert.deepEqual(Object.keys(CUPS).sort(), [...found].sort()); assert.deepEqual(Object.keys(GLAZE).sort(), [...found].sort());
  assert.equal(new Set(found.map(k => CUPS[k].map(p => p[0]).join())).size, found.length);
  for (const [how, list] of Object.entries(CUPS)) {
    for (const [d] of list) for (const n of d.match(/-?\d*\.?\d+/g)) assert.ok(Math.abs(n) <= 1.1, d);
    const svg = cupSvg(how, 0, 0, 17, '#38225e', 2.4); assert.doesNotMatch(svg, /NaN|undefined/); assert.match(svg, /--thin/);
  }
});
