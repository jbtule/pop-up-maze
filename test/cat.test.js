// The cat comes for all three fish and the bowl, and says nothing that could help with a clue.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CATS, ROYAL, TALK, catsAt, hasCat, nextTalk } from '../js/cat.js';
import { PLACES } from '../js/gifts.js';
import { LINES, allSpoken, saveOrder } from '../js/spoken.js';
import { TREASURES } from '../js/treasure.js';
import { NEW } from '../js/words.js';
import { seeded } from '../js/maze.js';

test('the cat needs the bowl and every one of the fish', () => {
  const fish = TREASURES.filter(t => t.endsWith(' fish')), bowl = [{ sign: PLACES.fish }]; assert.equal(fish.length, 3);
  assert.ok(hasCat(fish, bowl)); assert.ok(!hasCat(fish, [{ sign: 'a red rug' }]));
  for (const f of fish) assert.ok(!hasCat(TREASURES.filter(t => t !== f), bowl));
});

test('nothing it says is anything a clue could be about, and every line is recorded', () => {
  const things = new Set('up down left right door cave cat dog pig frog owl box red blue green yellow big little go run trap bad'.split(' ').concat(NEW)), spoken = new Set(allSpoken());
  for (const line of [...TALK, ...ROYAL]) { assert.ok(spoken.has(line), line); for (const w of line.toLowerCase().match(/[a-z']+/g)) assert.ok(!things.has(w), `${w} in: ${line}`); }
  const order = saveOrder([...spoken], 1); assert.ok([...TALK, ...ROYAL].every(l => order.includes(l))); assert.ok(order.indexOf(TALK[0]) > order.indexOf(LINES.prompt[0]));
});

test('it says everything before it says anything again, and never the same twice running', () => {
  const random = seeded(4); let was = '';
  for (let round = 0; round < 30; round++) { const all = TALK.map(() => { const l = nextTalk('sir', random); assert.notEqual(l, was); return was = l; }); assert.equal(new Set(all).size, TALK.length); }
});

test('each has a sleeping picture for the day, on a page as big as the one it takes the place of', () => {
  for (const { w, h, svg, nap, doze, parts } of Object.values(CATS)) {
    assert.notEqual(nap, svg); assert.doesNotMatch(nap, /undefined|NaN/); assert.ok(doze[0] > 0 && doze[0] < w && doze[1] > 0 && doze[1] < h);
    const names = parts.map(p => p[0]); for (const n of ['z0', 'z1', 'z2', 'peek', 'shut', 'mouth']) assert.equal(names.filter(m => m === n).length, 1, n);
  }
  assert.ok(CATS.princess.nap.includes('#b9a8c9'));      // she keeps her pearls on
});

test('the princess comes for the lost crown on its pillow, whether or not the other cat is there', () => {
  const pillow = { sign: PLACES.crown }, bowl = { sign: PLACES.fish }, others = TREASURES.filter(t => t !== 'lost crown');
  assert.deepEqual(catsAt(['lost crown'], [pillow]), ['princess']); assert.deepEqual(catsAt(others, [pillow]), []); assert.deepEqual(catsAt(['lost crown'], [bowl]), []);
  assert.deepEqual(catsAt(TREASURES, [bowl, pillow]), ['sir', 'princess']); assert.deepEqual(Object.keys(CATS), ['sir', 'princess']);
  const random = seeded(2); assert.deepEqual(new Set(ROYAL.map(() => nextTalk('princess', random))), new Set(ROYAL));
});
