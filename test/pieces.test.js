// The pieces cut from the drawings are all there, and are what scripts/cut.mjs says they are.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PIECES } from '../js/pieces.js';

test('every piece has its picture, cut to its own part of the page', () => {
  const art = new URL('../art/', import.meta.url);
  assert.deepEqual(readdirSync(art).sort(), Object.keys(PIECES).map(k => k + '.svg').sort());
  for (const [name, box] of Object.entries(PIECES)) {
    const svg = readFileSync(new URL(name + '.svg', art), 'utf8');
    assert.ok(svg.includes(`viewBox="${box.join(' ')}"`), name);
    for (const [, id] of svg.matchAll(/url\(#(\w+)\)/g)) assert.ok(svg.includes(`id="${id}"`), `${name} needs ${id}`);
  }
});
