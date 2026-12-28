// What's saved for playing without internet is everything the game loads, all from one version.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { route } from '../sw.js';

const root = join(import.meta.dirname, '..');

test('only the page and our own saved files are answered', () => {
  const at = 'https://example.com/pop-up-maze/', files = new Set([at + 'js/game.js?v=1']);
  for (const [url, what] of [[at, 'page'], [at + '?seed=3', 'page'], [at + 'index.html', 'page'], [at + 'js/game.js?v=1', 'shell'], [at + 'js/game.js?v=2', null], [at + 'js/game.js', null],
    ['https://example.com/', null], ['https://example.com/sumgeon/', null], ['https://voice.example/a/1.mp3', null]]) assert.equal(route(url, at, files), what, url);
});

test('the published game saves every file it loads, and loads nothing from anywhere else', t => {
  const out = join(mkdtempSync(join(tmpdir(), 'maze-')), 'site'); t.after(() => rmSync(join(out, '..'), { recursive: true }));
  execFileSync(process.execPath, [join(root, 'scripts/stamp.mjs'), 'abcdef0'.padEnd(40, '1'), out]);
  const read = f => readFileSync(join(out, f), 'utf8'), shell = JSON.parse(read('sw.js').match(/VERSION = 'abcdef0', SHELL = (\[.*?\]);/)[1]);
  for (const f of shell) assert.ok(existsSync(join(out, f.split('?')[0])), f);
  const page = read('index.html'), needs = new Set([...page.matchAll(/(?:src|href)="([^"#]+)"|url\(([^)]+)\)|"three":"\.\/([^"]+)"/g)].map(m => m[1] ?? m[2] ?? m[3]));
  for (const f of readdirSync(join(out, 'js'))) for (const [, url] of read('js/' + f).matchAll(/(?:from |import |URL\()'([^']+)'/g)) if (url !== 'three') needs.add(new URL(url, 'http://x/js/').href.slice('http://x/'.length));
  for (const f of readdirSync(join(root, 'art'))) needs.add(`art/${f}?v=abcdef0`);
  for (const f of ['js/game.js?v=abcdef0', 'js/maze-worker.js?v=abcdef0']) assert.ok(needs.has(f), f);
  for (const f of needs) if (!['js/', '', 'js/sw.js', 'audio.json?v=abcdef0'].includes(f)) assert.ok(shell.includes(f), f + ' is loaded but not saved');
  assert.ok(read('js/offline.js').includes("'sw.js'"));  // never stamped
  assert.ok(!/(?:src|href)="https?:|@import|cdn\./.test(page));
});
