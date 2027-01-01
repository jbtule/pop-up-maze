// The coins: one drawing for each, the same flat and in relief.
import test from 'node:test';
import assert from 'node:assert/strict';
import { COINS, MINT, SIZE, coinSvg } from '../js/coins.js';
import { TREASURES } from '../js/treasure.js';

test('every coin there is to find has a drawing of its own, that can be struck in relief', () => {
  const found = TREASURES.filter(t => t.endsWith(' coin')).map(t => t.split(' ')[0]);
  assert.deepEqual(Object.keys(COINS).sort(), [...found].sort()); assert.deepEqual(Object.keys(MINT).sort(), [...found].sort());
  assert.equal(new Set(found.map(k => COINS[k].map(p => p[0]).join())).size, found.length);
  for (const [how, list] of Object.entries(COINS)) {
    assert.ok(list.every(([, , , high], i) => (i ? high > 0 : high === 0)), how);
    for (const [d] of list) { assert.match(d, /^[MLQCZ\d. -]+$/, 'all that js/trinket.js can follow'); for (const n of d.match(/-?\d*\.?\d+/g)) assert.ok(Math.abs(n) <= 1, d); }
    const svg = coinSvg(how, 0, 0, 17, '#38225e', 2.4); assert.doesNotMatch(svg, /NaN|undefined/); assert.match(svg, /--thin/);
    assert.equal(svg.match(/<path /g).length, list.length); assert.ok(svg.includes('class="fine"') && !svg.startsWith('<g class'), 'its smallest parts stay out of the outline');
  }
  assert.ok(SIZE.big > 1.4 * SIZE.old && SIZE.big > 1.4 * SIZE.gold, 'the big one looks big');
});
