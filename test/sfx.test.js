// Sound effects come back after the game was in the background, on a device that behaves as badly as an iPad can.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';

const heard = {}, on = (type, fn) => (heard[type] ??= []).push(fn), all = [];
let now = 1000, how = 'fine';                            // how a new one behaves
const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
const node = () => ({ connect: n => n ?? node(), start() {}, stop() {}, gain: param(), frequency: param(), Q: param() });
class Fake {
  constructor() { this.how = how; this.state = 'suspended'; this.born = now; this.sampleRate = 100; this.destination = {}; all.push(this); }
  get currentTime() { return this.how === 'frozen' || this.state !== 'running' ? 1 : (now - this.born) / 1000; }
  resume() { if (this.how === 'stuck') return new Promise(() => {}); this.state = 'running'; return Promise.resolve(); }
  close() { this.state = 'closed'; return Promise.resolve(); }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
  createGain() { return node(); } createBufferSource() { const n = node(); n.start = () => { if (n.loop) this.going = (this.going ?? 0) + 1; }; n.stop = () => { if (n.loop) this.going--; }; return n; } createOscillator() { return node(); } createBiquadFilter() { return node(); }
  createBuffer(_, n) { return { getChannelData: () => new Float32Array(n) }; }
}
globalThis.window = { AudioContext: Fake }; globalThis.addEventListener = on; globalThis.document = { hidden: false, addEventListener: on };
const asked = [];                                       // what the page asks iOS to treat its sound as
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { audioSession: { get type() { return asked.at(-1) ?? 'auto'; }, set type(t) { asked.push(t); } } } });
performance.now = () => now;
mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
const { status, engine, hold, around, restart } = await import('../js/sfx.js');
const fire = type => heard[type].forEach(f => f()), pass = ms => { now += ms; mock.timers.tick(ms); };
const tap = () => { for (const e of ['pointerup', 'touchend', 'click']) fire(e); };   // what one tap sends
const leave = () => { document.hidden = true; fire('visibilitychange'); pass(5000); document.hidden = false; fire('visibilitychange'); };
const open = () => all.filter(c => c.state !== 'closed');

test('taps keep the same one while it works', () => {
  tap(); pass(3000); tap(); pass(3000); tap(); pass(3000);
  assert.deepEqual([status().made, status().state], [1, 'running']);
});
test('coming back really changes how iOS treats the sound, since Safari ignores being told the same again (WebKit bug 323104)', () => {
  assert.deepEqual(asked, ['playback']);
  document.hidden = true; fire('visibilitychange'); assert.deepEqual(asked, ['playback', 'ambient']); assert.equal(status().state, 'suspended');
  document.hidden = false; fire('visibilitychange'); assert.deepEqual(asked, ['playback', 'ambient', 'playback']); assert.equal(status().state, 'running');   // without a tap
  tap(); pass(1); assert.deepEqual([asked.at(-1), asked.filter(a => a === 'ambient').length], ['playback', 1]);   // the tap's new one doesn't turn it over again
  pass(1500); tap(); pass(1500);
  assert.equal(asked.at(-1), 'playback'); assert.equal(status().made, 3);
});
test('after coming back, a tap makes a new one, and a later tap one more, then no more', () => {
  const from = status().made; leave(); assert.equal(status().made, from);              // only a tap can
  tap(); assert.equal(status().made, from + 1);
  assert.equal(open().length, 1); pass(1500);                                   // the old one goes first
  tap(); assert.equal(status().made, from + 2);
  for (let i = 0; i < 5; i++) { pass(3000); tap(); }
  assert.deepEqual([status().made, open().length], [from + 2, 1]);
});
for (const kind of ['stuck', 'frozen']) test(`one that is ${kind} is replaced on the very next tap, for as long as it takes`, () => {
  leave(); how = kind; const from = status().made;
  for (let i = 1; i <= 4; i++) { tap(); assert.equal(status().made, from + i); pass(1500); }
  how = 'fine'; tap(); pass(1500); const good = status().made;
  assert.equal(good, from + 5); tap(); pass(1500);
  assert.deepEqual([status().made, status().state, open().length], [good, 'running', 1]);
});
test('a phone call while playing is noticed', () => {
  const c = open()[0], from = status().made; c.how = 'stuck'; c.state = 'interrupted'; c.onstatechange();
  tap(); assert.equal(status().made, from + 1);
});
test('the old one stays until the voice has finished on it', () => {
  pass(5000); const c = engine(), done = hold(c);
  leave(); tap(); pass(4000);
  assert.ok(engine() !== c); assert.notEqual(c.state, 'closed');
  done(); pass(600); assert.equal(c.state, 'closed');
});
test("a place's sound moves to the new engine after a break, is silent while away, and stops in the maze", () => {
  const going = () => all.map(c => c.going ?? 0).filter(n => n > 0);
  pass(5000); tap(); pass(1500); tap(); pass(1500);
  around('wind'); pass(400); assert.deepEqual(going(), [2]); const c = engine();
  document.hidden = true; fire('visibilitychange'); assert.deepEqual(going(), []);
  document.hidden = false; fire('visibilitychange'); tap(); pass(400);
  assert.ok(engine() !== c); assert.deepEqual([going(), engine().going], [[2], 2]);
  around('fire'); pass(400); assert.deepEqual(going(), [1]);
  around(null); pass(400); assert.deepEqual(going(), []);
});
test('leaving pauses sound, coming back goes on with it, and only a tap makes a new one', () => {
  tap(); pass(1500); tap(); pass(1500); const from = status().made; const c = engine();
  document.hidden = true; fire('visibilitychange'); fire('pagehide'); assert.deepEqual([c.state, asked.at(-1)], ['suspended', 'ambient']);
  document.hidden = false; fire('visibilitychange'); fire('pageshow'); assert.deepEqual([c.state, engine() === c, open().length, status().made, asked.at(-1)], ['running', true, 1, from, 'playback']);
  tap(); assert.deepEqual([open().length, status().made, asked.at(-1)], [1, from + 1, 'playback']); pass(1500); tap(); pass(1500);
});
test('each press of Test sound tries another way, and all of them leave it working', () => {
  let rung = 0; const seen = [];
  globalThis.Audio = class { constructor(src) { assert.match(src, /^data:audio\/wav/); } play() { rung++; return Promise.resolve(); } };
  for (let i = 0; i < 5; i++) { tap(); restart(() => { rung++; }); seen.push(status().way); for (let n = 0; n < 15; n++) pass(200); assert.equal(status().state, 'running'); }
  assert.deepEqual([seen, rung, open().length, asked.at(-1)], [[1, 2, 3, 4, 1], 5, 1, 'playback']);
});
