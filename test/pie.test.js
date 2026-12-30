// The count of rooms behind them, on the map.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pie } from '../js/pie.js';

test('one slice for each room behind them, and the count', () => {
  for (const n of [0, 1, 7, 15]) {
    const s = pie(n, 15); assert.equal(s.match(/<path d="M0 0L[^"]*Z"/g)?.length ?? 0, n); assert.ok(s.includes(`${n} of 15 rooms done`) && s.includes(`>${n}/15<`)); assert.ok(!s.includes('NaN'));
  }
});
test('only the newest slice pops in, and only when it has just been earned', () => {
  assert.equal(pie(4, 15).includes('fresh'), false); assert.equal(pie(4, 15, true).match(/class="fresh"/g).length, 1); assert.equal(pie(0, 15, true).includes('fresh'), false);
});
