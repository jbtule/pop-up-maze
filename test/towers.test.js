import test from 'node:test';
import assert from 'node:assert/strict';
import { TOWERS, towers } from '../js/towers.js';
import { LEVELS } from '../js/words.js';
import { STICKERS } from '../js/stickers.js';

test('every level has a tower of its own, and every harder one a sticker', () => {
  assert.equal(TOWERS.length, LEVELS.length);
  for (let n = 2; n <= LEVELS.length; n++) assert.ok(STICKERS.some(s => s.id === 'hard' + n));
  assert.match(towers(2), /Level 2 of 4/);
});
