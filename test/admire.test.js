// Stopping on the stairs to look at the painting.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HOLD, facing, onward, stand } from '../js/admire.js';

test('they stop right at it, look for a moment, and always go on', () => {
  for (const dt of [1 / 120, 1 / 60, 1 / 30, .1]) {
    let a = { d: 0, held: 0 }, t = 0, still = 0;
    for (; a.d < 40 && t < 30; t += dt) { const was = a.d; a = onward(a, 25, 7.6 * dt, dt); assert.ok(a.d >= was); if (a.d === was) { still += dt; assert.equal(a.d, 25); assert.equal(facing(a.d, 25), 1); } }
    assert.ok(a.d >= 40, 'never got past it'); assert.ok(Math.abs(still - HOLD) < 2 * dt + .01); assert.ok(t < 40 / 7.6 + HOLD + 4, `took ${t}`);
  }
});
test('the turn is smooth, and over well before and after', () => {
  assert.equal(facing(10, 25), 0); assert.equal(facing(35, 25), 0);
  for (let d = 15; d < 35; d += .05) assert.ok(Math.abs(facing(d + .05, 25) - facing(d, 25)) < .03);
});
test('they turn at an easy speed, both ways', () => {
  let a = { d: 0, held: 0 }, was = 0; const dt = 1 / 60;
  while (a.d < 40) { a = onward(a, 25, 7.6 * dt, dt); const f = facing(a.d, 25); assert.ok(Math.abs(f - was) / dt < 1.8, 'a whip round'); was = f; }
});
test('all of the painting fits, on any screen', () => {
  for (const [w, h] of [[1180, 820], [820, 1180], [440, 956], [375, 667], [844, 390]]) for (const [wide, high] of [[3.36, 2.63], [3.56, 2.78], [2.3, 2.8]]) {
    const aspect = w / h, fov = Math.min(84, 2 * Math.atan(Math.tan(37 * Math.PI / 180) / aspect) * 180 / Math.PI), s = stand(wide, high, aspect, fov, 3.2), tall = 2 * s.back * Math.tan(s.fov * Math.PI / 360);
    assert.ok(tall >= high && tall * aspect >= wide, `${w}x${h}: ${wide}x${high} is cut off`); assert.ok(s.back <= 3.2 && s.fov >= fov && s.fov <= 108);
  }
});
