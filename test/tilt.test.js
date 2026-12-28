// The stars and moon hang straight down, however the device is held.
import test from 'node:test';
import assert from 'node:assert/strict';
import { leanOf, ownSwing } from '../js/tilt.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);
test('held level, nothing leans, whichever way the page is turned', () => {
  near(leanOf(90, 0), 0); near(leanOf(50, 0), 0); near(leanOf(0, 0), 0);   // upright, leaning back, flat on a table
  near(leanOf(0, -90, 90), 0); near(leanOf(0, 90, 270), 0); near(leanOf(-90, 0, 180), 0);
  near(leanOf(0, -50, 90), 0); near(leanOf(0, 50, 270), 0);
});
test('they swing toward the lower side, and never too far', () => {
  assert.ok(leanOf(50, 15) > .1); assert.ok(leanOf(50, -15) < -.1); near(leanOf(50, 15), -leanOf(50, -15));
  // on its side, the top of the device is at the left (90) or the right (270). beta over 0 raises the top, so down is the other way
  assert.ok(leanOf(15, -50, 90) > .1); assert.ok(leanOf(-15, -50, 90) < -.1);
  assert.ok(leanOf(-15, 50, 270) > .1); assert.ok(leanOf(15, 50, 270) < -.1);
  for (let b = -180; b <= 180; b += 15) for (let g = -90; g <= 90; g += 15) for (const a of [0, 90, 180, 270]) assert.ok(Math.abs(leanOf(b, g, a)) < .6);
});
test('no two stars on the start screen swing alike, least of all neighbors', () => {
  const all = Array.from({ length: 15 }, (_, i) => ownSwing(i));
  for (const [i, s] of all.entries()) for (const o of all.slice(0, i)) assert.ok(Math.abs(s.pace - o.pace) > .1);
  for (let i = 1; i < 15; i++) assert.ok(Math.abs(all[i].pace - all[i - 1].pace) > 1 && Math.abs(all[i].follow - all[i - 1].follow) > .1);
});
