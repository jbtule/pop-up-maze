import test from 'node:test';
import assert from 'node:assert/strict';
import { planMaze, seeded } from '../js/maze.js';
import { CLUES, chooseClue, newMemory, rest } from '../js/clue.js';
import { TREASURES } from '../js/treasure.js';
import { allSpoken, sentencesOf } from '../js/spoken.js';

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
