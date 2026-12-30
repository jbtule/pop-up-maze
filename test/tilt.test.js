// The stars and moon hang straight down, however the device is held.
import test from 'node:test';
import assert from 'node:assert/strict';
import { leanOf, ownSwing, turnedOf } from '../js/tilt.js';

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
test('an iPad and an iPhone hang things straight down whichever way they are held', () => {
  // what they report: the page's turn by both counts, and the sensors
  const iPad = [[0, 90, 60, 0], [90, 0, 0, -60], [-90, 180, 0, 60], [180, 270, -60, 0]], iPhone = [[0, 0, 60, 0], [90, 270, 0, -60], [-90, 90, 0, 60]];
  for (const [says, angle, beta, gamma] of [...iPad, ...iPhone]) near(leanOf(beta, gamma, turnedOf({ says, angle, apple: true, wide: says % 180 !== 0, beta, gamma })), 0);
  // just opened on its side, and told it's upright
  for (const gamma of [-60, 60]) near(leanOf(0, gamma, turnedOf({ says: 0, angle: 0, apple: true, wide: true, beta: 0, gamma })), 0);
});
test('elsewhere the page is turned as far as the device says', () => {
  assert.equal(turnedOf({ angle: 90 }), 90); assert.equal(turnedOf({}), 0);                          // no window.orientation
  assert.equal(turnedOf({ says: 0, angle: 0, wide: true, beta: 5, gamma: 40 }), 0);                  // an Android tablet that's upright when wide
  assert.equal(turnedOf({ says: 0, apple: true, wide: true, beta: 60, gamma: 10 }), 0);              // a wide window on an upright iPad
});
test('no two stars on the start screen swing alike, least of all neighbors', () => {
  const all = Array.from({ length: 15 }, (_, i) => ownSwing(i));
  for (const [i, s] of all.entries()) for (const o of all.slice(0, i)) assert.ok(Math.abs(s.pace - o.pace) > .1);
  for (let i = 1; i < 15; i++) assert.ok(Math.abs(all[i].pace - all[i - 1].pace) > 1 && Math.abs(all[i].follow - all[i - 1].follow) > .1);
});
