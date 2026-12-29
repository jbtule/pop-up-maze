import test from 'node:test';
import assert from 'node:assert/strict';
import { planMaze, seeded } from '../js/maze.js';
import { CLUES, chooseClue, newMemory, rest } from '../js/clue.js';
import { TREASURES } from '../js/treasure.js';
import { INFINITY, NEW, levelOf, wordsOf } from '../js/words.js';
import { SIGNS } from '../js/gifts.js';
import { LINES, SAY_AS, allSpoken, lineFor, saveOrder, sentencesOf } from '../js/spoken.js';

const spoken = new Set(allSpoken());

const MAZES = Array.from({ length: 40 }, (_, m) => planMaze({ choices: 15, random: seeded(m) }));
test('every clue the game can show has all its sentences on the recording list', () => {
  for (const c of CLUES) for (const s of sentencesOf(c.text)) assert.ok(spoken.has(s), s);
  for (const level of [1, 2, 3, 4, INFINITY, INFINITY + 3, INFINITY + NEW.length]) {
    const memory = newMemory(), random = seeded(level);
    for (const [m, { rooms }] of MAZES.entries()) for (const [k, room] of rooms.entries()) {
      const { text } = chooseClue(level, room.exits, memory, random, TREASURES[(m + k) % TREASURES.length]);
      for (const s of sentencesOf(text)) assert.ok(spoken.has(s), `${s} (in: ${text})`);
      assert.equal(sentencesOf(text).join(' '), text);    // so the words light up in the right places
      rest(memory, text);
    }
  }
});

test('no other spoken line names anything a clue could be about', () => {
  const things = new Set('up down left right door cave cat dog pig frog owl box red blue green yellow big little'.split(' ').concat(NEW));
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
    assert.deepEqual([...order].sort(), all.filter(l => hers.has(l) || SIGNS.includes(l) || !wordsOf(l.replace('black wand', '')).some(w => NEW.includes(w))).sort(), 'all but the infinity tower\'s own');
    for (const l of hers) assert.ok(at.get(l) < 200, l);
    let last = 0;                                         // a new player's clues. Any treasure can come up, so all of theirs are needed soon
    for (const { rooms } of MAZES.slice(0, 20)) for (const [k, room] of rooms.entries()) for (const s of sentencesOf(chooseClue(level, room.exits, memory, random, TREASURES[k % TREASURES.length]).text)) last = Math.max(last, at.get(s));
const later = order.findIndex(l => !hers.has(l) && !SIGNS.includes(l) && levelOf(TREASURES.reduce((s, t) => s.replace(' ' + t, ''), l)) > level);
    assert.ok(later > 0 && last < later, `${last} comes after ${later} at level ${level}`);  // before anything they can't get yet
  }
});

test('once someone is at the infinity tower, all of the voice is saved', () => {
  const all = [...spoken], order = saveOrder(all, INFINITY);
  assert.deepEqual([...order].sort(), all.sort());
});
