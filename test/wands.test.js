// The wands: one drawing for each, the same on the maps and on the sticker, and the magic one in the painting.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WANDS, wandSvg, heldWand } from '../js/wands.js';
import { TREASURES } from '../js/treasure.js';

test('every wand there is to find has a drawing of its own, inside its mark on the map', () => {
  assert.deepEqual(Object.keys(WANDS).sort(), TREASURES.filter(t => t.endsWith(' wand')).map(t => t.split(' ')[0]).sort());
  for (const [d, fill] of Object.values(WANDS).flat()) { assert.match(d, /^M[-\d. MLQCZ]+Z$/); assert.match(fill, /^#[0-9a-f]{6}$/); for (const n of d.match(/-?\d*\.?\d+/g)) assert.ok(Math.abs(n) <= 1.1, d); }
  for (const svg of [wandSvg('magic', 0, 0, 17, '#38225e', 2.4), heldWand(0, 0, 60, '#fffaf0', 4)]) assert.doesNotMatch(svg, /NaN|undefined/);
});
