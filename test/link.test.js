import test from 'node:test';
import assert from 'node:assert/strict';
import * as Q from '../vendor/qrcode-1.5.4.js';
import * as jsqr from '../vendor/jsqr-1.4.0.js';
import { linkQR } from '../js/linkqr.js';
import { howItGoes, HOME } from '../js/linkpage.js';
import { newKey, linkFor, keyFromLink } from '../js/seal.js';

const read = jsqr.default?.default ?? jsqr.default ?? jsqr, draw = Q.create ? Q : Q.default;
// The code as pixels, from the drawing itself, so what's checked is what shows. The key in its middle is left blank.
function pixels(svg, k = 6) {
  const n = +svg.match(/viewBox="0 0 (\d+)/)[1] * k, dark = new Uint8Array(n * n);
  const fill = (x, y, w, h, v) => { for (let r = Math.round(y * k); r < (y + h) * k; r++) for (let c = Math.round(x * k); c < (x + w) * k; c++) dark[r * n + c] = v; };
  for (const [, x, y] of svg.matchAll(/M(\d+) (\d+)h1v1h-1z/g)) fill(+x, +y, 1, 1, 1);
  for (const [, x, y, w, rest] of svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="(\d)"([^>]*)/g)) {
    if (rest.includes('stroke')) { fill(x - .5, y - .5, 7, 7, 1); fill(+x + .5, +y + .5, 5, 5, 0); } else fill(+x, +y, +w, +w, 1);
  }
  return [Uint8ClampedArray.from({ length: n * n * 4 }, (_, i) => (i % 4 === 3 || !dark[i >> 2] ? 255 : 30)), n];
}
test('a link code can be read, with the key drawn over its middle', () => {
  for (let i = 0; i < 12; i++) {
    const key = newKey(), svg = linkQR(draw, linkFor('https://tools.tuley.name/pop-up-maze/', key)), [data, n] = pixels(svg);
    assert.equal(keyFromLink(read(data, n, n)?.data), key);
  }
});
test('the code for sharing the game is only its address', () => {
  const svg = linkQR(draw, HOME, { key: false }), [data, n] = pixels(svg);
  assert.equal(read(data, n, n)?.data, HOME); assert.equal(keyFromLink(HOME), null); assert.ok(!svg.includes('fill="none"><circle'));
});
test('how syncing is going is always put in words', () => {
  assert.match(howItGoes({ linked: false }), /Not linked/);
  assert.match(howItGoes({ linked: true, going: true }), /now/);
  assert.match(howItGoes({ linked: true, at: Date.now() - 5 * 60e3 }), /5 min ago/);
  assert.match(howItGoes({ linked: true, at: Date.now() }), /just now/);
  const said = ['offline', 'busy', 'limit', 'big', 'newer', 'later', 'full'].map(why => howItGoes({ linked: true, why }));
  assert.equal(new Set(said).size, 7);
  assert.equal(howItGoes({ linked: true, why: 'something new' }), said[0]);
});
