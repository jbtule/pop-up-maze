import test from 'node:test';
import assert from 'node:assert/strict';
import { installWay, iosSteps } from '../js/install.js';

const ios = (d, v, end = 'Mobile/15E148 Safari/604.1') => `Mozilla/5.0 (${d}) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${v} ${end}`;
const PHONE = ios('iPhone; CPU iPhone OS 18_6 like Mac OS X', '26.0'), OLD = ios('iPhone; CPU iPhone OS 17_5 like Mac OS X', '17.5'), IPAD = ios('Macintosh; Intel Mac OS X 10_15_7', '26.0', 'Safari/605.1.15');

test('it is suggested only where it can be done, and never once it has been', () => {
  assert.equal(installWay({ ua: PHONE, touch: 5 }), 'ios'); assert.equal(installWay({ ua: IPAD, touch: 5 }), 'ios');
  assert.equal(installWay({ ua: IPAD, touch: 0 }), null);  // a real Mac
  assert.equal(installWay({ ua: PHONE.replace('Version/26.0', 'CriOS/140.0'), touch: 5 }), null);
  assert.equal(installWay({ ua: 'Chrome', touch: 0, prompt: {} }), 'prompt'); assert.equal(installWay({ ua: 'Chrome', touch: 0 }), null);
  for (const e of [{ ua: PHONE, touch: 5 }, { ua: 'Chrome', prompt: {} }]) assert.equal(installWay({ ...e, standalone: true }), null);
});
test('the steps match where each Safari keeps Share', () => {
  assert.deepEqual(iosSteps(PHONE, 5).map(s => s[0]), ['more', 'share', 'add', null]);
  assert.deepEqual(iosSteps(OLD, 5).map(s => s[0]), ['share', 'add', null]); assert.match(iosSteps(IPAD, 5)[0][1], /at the top/);
  assert.match(iosSteps(PHONE, 5).at(-1)[1], /Web App/); assert.doesNotMatch(iosSteps(OLD, 5).at(-1)[1], /Web App/);
});
