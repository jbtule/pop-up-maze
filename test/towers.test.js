import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { TOWERS, towerArt, towers } from '../js/towers.js';
import { INFINITY, LEVELS } from '../js/words.js';
import { COLORS, ROOFS, ROOMS as TOPS, SHAFTS, SIZES, TIPS, iconOf, insideOf, isLook, lookFor, svgOf } from '../js/infinity.js';
import { ROOMS } from '../js/rooms.js';
import { PIECES } from '../js/pieces.js';
import { STICKERS } from '../js/stickers.js';

test('every level has a tower of its own, and every harder one a sticker', () => {
  assert.equal(LEVELS.length, INFINITY);
  assert.equal(TOWERS.length, INFINITY - 1);
  assert.equal(ROOMS.length, INFINITY - 1);
  for (let n = 2; n < INFINITY; n++) { assert.ok(PIECES['tower' + n] && existsSync(new URL(`../art/tower${n}.svg`, import.meta.url)) && ROOMS[n - 1]); assert.ok(STICKERS.some(s => s.id === 'hard' + n)); }
  assert.match(towers(2), /Level 2 of 4/);
});

test('an infinity tower can be drawn from any of its parts, and looks nothing like the one before', () => {
  const lists = [SHAFTS, TOPS, ROOFS, TIPS, COLORS], used = lists.map(() => new Set()); let last = null;
  lists.forEach((l, i) => assert.ok(l.length <= SIZES[i]));
  for (let n = 0; n < 300; n++) {
    const look = lookFor('a map', n, last); look.forEach((v, i) => used[i].add(v));
    assert.ok(isLook(look)); assert.deepEqual(lookFor('a map', n, last), look, 'the same until the maze is finished');
    if (last) for (const i of [0, 2, 4]) assert.notEqual(look[i], last[i]);
    for (const art of [svgOf(look), towerArt(INFINITY, '#000', 1, look), JSON.stringify(iconOf(look))]) assert.doesNotMatch(art, /undefined|NaN|null/);
    assert.ok(insideOf(look) >= 1 && insideOf(look) <= ROOMS.length); last = look;
  }
  lists.forEach((l, i) => assert.equal(used[i].size, l.length, 'every part turns up'));
  assert.ok(!isLook([0, 0, 0, 0]) && !isLook([99, 0, 0, 0, 0]) && !isLook(null));
  assert.match(towers(INFINITY), /Infinity tower/);
});
