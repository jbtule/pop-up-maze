// The rings: one drawing for each, the same wherever it's flat.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RINGS, METAL, ringSvg } from '../js/rings.js';
import { crownSvg } from '../js/crowns.js';
import { gemSvg } from '../js/gem.js';
import { TREASURES } from '../js/treasure.js';

test('every ring there is to find has a drawing of its own, inside its mark on the map', () => {
  const found = TREASURES.filter(t => t.endsWith(' ring')).map(t => t.split(' ')[0]);
  assert.deepEqual(Object.keys(RINGS).sort(), [...found].sort()); assert.deepEqual(Object.keys(METAL).sort(), [...found].sort());
  assert.equal(new Set(found.map(k => JSON.stringify(RINGS[k]))).size, found.length);
  for (const [how, list] of Object.entries(RINGS)) {
    for (const [d] of list) for (const n of d.match(/-?\d*\.?\d+/g)) assert.ok(Math.abs(n) <= 1.1, d);
    assert.doesNotMatch(ringSvg(how, 0, 0, 16, '#38225e', 2.6), /NaN|undefined/);
  }
});
test("a sticker still to earn has lines as thin as the rest, however much its drawing is scaled up", async () => {
  const { readFile } = await import('node:fs/promises');
  assert.match(await readFile('index.html', 'utf8'), /\.sticker \.todo \*\{[^}]*stroke-width:calc\(2\.5px\*var\(--thin,1\)\)/);
  for (const svg of [crownSvg('gold', 0, 0, 18, '#000', 2), ringSvg('red', 0, 0, 17.5, '#000', 2), gemSvg('#e2453c', 16.5, '#000', 3)]) {
    const [, size, thin] = svg.match(/scale\(([\d.]+)\)" style="--thin:([\d.]+)"/); assert.ok(Math.abs(size * thin - 1) < .01);
  }
});
