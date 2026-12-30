// The cut gem: closed all round, facing out, and inside its mark on the map.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FACES, LINES, EDGE, cut, tint, gemSvg } from '../js/gem.js';

test('the gem has no gaps, and every face looks outward', () => {
  const edges = new Map(), key = p => p.map(n => Math.round(n * 1e4) + 0).join();
  for (const [, at] of cut()) for (let i = 0; i < at.length; i += 9) {
    const [a, b, c] = [0, 3, 6].map(k => at.slice(i + k, i + k + 3)), u = b.map((n, k) => n - a[k]), v = c.map((n, k) => n - a[k]);
    const out = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    assert.ok(out.reduce((s, n, k) => s + n * (a[k] + b[k] + c[k]), 0) > 0);
    for (const [p, q] of [[a, b], [b, c], [c, a]]) edges.set(key(p) + '|' + key(q), (edges.get(key(p) + '|' + key(q)) ?? 0) + 1);
  }
  for (const [e, n] of edges) { assert.equal(n, 1, e); assert.equal(edges.get(e.split('|').reverse().join('|')), 1, e); }
});
test('its drawing fits its mark, and its colors are colors', () => {
  for (const d of [...FACES.map(f => f[0]), LINES, EDGE]) for (const n of d.match(/-?\d*\.?\d+/g)) assert.ok(Math.abs(n) <= 1, d);
  assert.equal(tint('#e2453c', 0), '#e2453c'); assert.equal(tint('#000000', 1), '#ffffff');
  for (const light of [...FACES.map(f => f[1]), ...cut().map(c => c[0])]) assert.match(tint('#4391e6', light), /^#[0-9a-f]{6}$/);
  assert.doesNotMatch(gemSvg('#4391e6', 16, '#38225e', 3), /NaN|undefined/);
});
