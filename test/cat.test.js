// The cat comes for all three fish and the bowl, and says nothing that could help with a clue.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TALK, hasCat, nextTalk } from '../js/cat.js';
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
  for (const line of TALK) { assert.ok(spoken.has(line), line); for (const w of line.toLowerCase().match(/[a-z']+/g)) assert.ok(!things.has(w), `${w} in: ${line}`); }
  const order = saveOrder([...spoken], 1); assert.ok(TALK.every(l => order.includes(l))); assert.ok(order.indexOf(TALK[0]) > order.indexOf(LINES.prompt[0]));
});

test('it says everything before it says anything again, and never the same twice running', () => {
  const random = seeded(4); let was = '';
  for (let round = 0; round < 30; round++) { const all = TALK.map(() => { const l = nextTalk(random); assert.notEqual(l, was); return was = l; }); assert.equal(new Set(all).size, TALK.length); }
});
