import test from 'node:test';
import assert from 'node:assert/strict';
import { planMaze, seeded } from '../js/maze.js';
import { CLUES, chooseClue, newMemory, rest } from '../js/clue.js';
import { TREASURES } from '../js/treasure.js';
import { LINES, SAY_AS, allSpoken, lineFor, saveOrder, sentencesOf } from '../js/spoken.js';

const spoken = new Set(allSpoken());

test('every clue the game can show has all its sentences on the recording list', () => {
  for (const c of CLUES) for (const s of sentencesOf(c.text)) assert.ok(spoken.has(s), s);
  for (let level = 1; level <= 4; level++) {
    const memory = newMemory(), random = seeded(level);
    for (let m = 0; m < 40; m++) for (const [k, room] of planMaze({ choices: 15, random: seeded(m) }).rooms.entries()) {
      const { text } = chooseClue(level, room.exits, memory, random, TREASURES[(m + k) % TREASURES.length]);
      for (const s of sentencesOf(text)) assert.ok(spoken.has(s), `${s} (in: ${text})`);
      assert.equal(sentencesOf(text).join(' '), text);    // so the words light up in the right places
      rest(memory, text);
    }
  }
});

test('no other spoken line names anything a clue could be about', () => {
  const things = new Set('up down left right door cave cat dog pig frog owl box red blue green yellow big little'.split(' '));
  for (const line of Object.values(LINES).flat()) for (const w of line.toLowerCase().match(/[a-z']+/g)) assert.ok(!things.has(w), line);
});

test('a line is never said twice in a row when there are others', () => {
  for (const kind of ['prompt', 'yes', 'no', 'trap', 'treasure']) for (let i = 0, was; i < 200; i++) { const now = lineFor(kind); assert.notEqual(now, was); was = now; }
});

test('every line said differently from how it is written is still a line', () => {
  for (const line of Object.keys(SAY_AS)) assert.ok(spoken.has(line), line);
});

test('the voice is saved in an order that starts with what is heard first, and leaves nothing out', () => {
  const all = [...spoken], hers = new Set(Object.values(LINES).flat());
  for (const level of [1, 3]) {
    const order = saveOrder(all, level), at = new Map(order.map((l, i) => [l, i])), memory = newMemory(), random = seeded(level);
    assert.deepEqual([...order].sort(), [...all].sort());
    for (const l of hers) assert.ok(at.get(l) < 200, l);
    let last = 0;                                         // a new player's clues, with the first treasures
    for (let m = 0; m < 20; m++) for (const [k, room] of planMaze({ choices: 15, random: seeded(m) }).rooms.entries()) for (const s of sentencesOf(chooseClue(level, room.exits, memory, random, TREASURES[k % 2]).text)) last = Math.max(last, at.get(s));
    assert.ok(last < order.length * (level === 1 ? .35 : .75), `${last} of ${order.length} at level ${level}`);
  }
});
