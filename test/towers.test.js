import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { TOWERS, towers } from '../js/towers.js';
import { LEVELS } from '../js/words.js';
import { ROOMS } from '../js/rooms.js';
import { PIECES } from '../js/pieces.js';
import { STICKERS } from '../js/stickers.js';

test('every level has a tower of its own, and every harder one a sticker', () => {
  assert.equal(TOWERS.length, LEVELS.length);
  assert.equal(ROOMS.length, LEVELS.length);
  for (let n = 2; n <= LEVELS.length; n++) { assert.ok(PIECES['tower' + n] && existsSync(new URL(`../art/tower${n}.svg`, import.meta.url)) && ROOMS[n - 1]); assert.ok(STICKERS.some(s => s.id === 'hard' + n)); }
  assert.match(towers(2), /Level 2 of 4/);
});
