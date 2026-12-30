// The cottage goes for a walk, and always comes home.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANKLE, HIP, bend, parts, poseAt } from '../js/walk.js';

test('it starts and ends at home, and is out of sight between', () => {
  for (const far of [430, 620, 1100]) {
    const p = parts(far), a = poseAt(0, far), z = poseAt(p.end - .001, far), mid = poseAt((p.away + p.back) / 2, far);
    for (const o of [a, z]) { assert.equal(Math.abs(o.x), 0); assert.ok(Math.abs(o.lift) < .01 && Math.abs(o.tilt) < .001 && Math.abs(o.wide - 1) < 1e-6 && Math.abs(o.high - 1) < .01); }
    assert.ok(Math.abs(mid.x + far) < 1e-6); assert.equal(poseAt(p.end, far), null);
  }
});
test('it never jumps, and its legs always reach', () => {
  const far = 460, p = parts(far); let was = poseAt(0, far);
  for (let t = .01; t < p.end; t += .01) {
    const o = poseAt(t, far); if (was.x < 5 - far) { was = o; continue; }                    // out of sight
    assert.ok(Math.abs(o.x - was.x) < 3 && Math.abs(o.lift - was.lift) < 8 && Math.abs(o.tilt - was.tilt) < .02, `a jump at ${t.toFixed(2)}`); was = o;
    if (o.lift > 1) for (const f of o.feet) assert.ok(Math.hypot(f.x, o.lift + HIP - f.y - ANKLE) < 130, `out of reach at ${t.toFixed(2)}`);
  }
});
test('a foot on the grass stays where it is', () => {
  const far = 460, p = parts(far);
  for (const [from, to] of [[p.out + 1, p.away], [p.back, p.stop - 1]]) for (let t = from; t < to - .02; t += .02) for (const i of [0, 1]) {
    const a = poseAt(t, far), b = poseAt(t + .01, far); if (!a.feet[i].y && !b.feet[i].y) assert.ok(Math.abs(a.x + a.feet[i].x - b.x - b.feet[i].x) < .1);
  }
});
test('a leg bends behind it, whichever way it walks', () => { assert.ok(bend(0, 100, 0, 15, -1)[0] > 0); assert.ok(bend(0, 100, 0, 15, 1)[0] < 0); });
test('with reduced motion it only stands, then sits', () => { assert.equal(poseAt(.5, 460, true).x, 0); assert.ok(poseAt(.5, 460, true).lift > 90); assert.equal(poseAt(2, 460, true), null); });
