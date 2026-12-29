// What's saved for playing without internet is everything the game loads, all from one version.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { route } from '../sw.js';
import { isNew } from '../js/update.js';

const root = join(import.meta.dirname, '..');

test('only the page and our own saved files are answered', () => {
  const at = 'https://example.com/pop-up-maze/', files = new Set([at + 'js/game.js?v=1']);
  for (const [url, what] of [[at, 'page'], [at + '?seed=3', 'page'], [at + 'index.html', 'page'], [at + 'js/game.js?v=1', 'shell'], [at + 'js/game.js?v=2', null], [at + 'js/game.js', null], [at + 'version.json?t=5', null],
    ['https://example.com/', null], ['https://example.com/sumgeon/', null], ['https://voice.example/a/1.mp3', null]]) assert.equal(route(url, at, files), what, url);
});

test('a new version is loaded once, and not again and again if the page is still the old one', () => {
  const at = 1e12, mine = 'aaaaaa1', live = 'bbbbbb2';
  assert.equal(isNew(live, mine, null, at), true); assert.equal(isNew(mine, mine, null, at), false);
  assert.equal(isNew(live, mine, { v: live, at: at - 5000 }, at), false); assert.equal(isNew(live, mine, { v: live, at: at - 11 * 60e3 }, at), true);
  assert.equal(isNew('ccccccc', mine, { v: live, at }, at), true);
  for (const odd of [undefined, null, '', 'dev', '<html>']) assert.equal(isNew(odd, mine, null, at), false);
});

test('the published game saves every file it loads, and loads nothing from anywhere else', t => {
  const out = join(mkdtempSync(join(tmpdir(), 'maze-')), 'site'); t.after(() => rmSync(join(out, '..'), { recursive: true }));
  execFileSync(process.execPath, [join(root, 'scripts/stamp.mjs'), 'abcdef0'.padEnd(40, '1'), out]);
  const read = f => readFileSync(join(out, f), 'utf8'), shell = JSON.parse(read('sw.js').match(/VERSION = 'abcdef0', SHELL = (\[.*?\]);/)[1]);
  for (const f of shell) assert.ok(existsSync(join(out, f.split('?')[0])), f);
  const page = read('index.html'), needs = new Set([...page.matchAll(/(?:src|href)="([^"#]+)"|url\(([^)]+)\)|"three":"\.\/([^"]+)"/g)].map(m => m[1] ?? m[2] ?? m[3]));
  for (const f of readdirSync(join(out, 'js'))) for (const [, url] of read('js/' + f).matchAll(/(?:from |import |import\(|URL\()'([^']+)'/g)) if (url !== 'three') needs.add(new URL(url, 'http://x/js/').href.slice('http://x/'.length));
  for (const f of readdirSync(join(root, 'art'))) needs.add(`art/${f}?v=abcdef0`);
  for (const f of ['js/game.js?v=abcdef0', 'js/maze-worker.js?v=abcdef0']) assert.ok(needs.has(f), f);
  for (const f of needs) if (!['js/', '', 'js/sw.js', 'audio.json?v=abcdef0', 'version.json?t='].includes(f)) assert.ok(shell.includes(f), f + ' is loaded but not saved');
  assert.deepEqual(JSON.parse(read('version.json')), { sha: 'abcdef0' }); assert.ok(!shell.some(f => f.includes('version.json')));  // always asked for fresh
  assert.ok(read('js/offline.js').includes("'sw.js'"));  // never stamped
  assert.ok(!/(?:src|href)="https?:|@import|cdn\./.test(page));
});

test('no two things on the page have the same id', () => {
  const ids = [...readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});

test('a link to the game shows a picture that is published, at the size it says', t => {
  const site = join(mkdtempSync(join(tmpdir(), 'maze-')), 'site'); t.after(() => rmSync(join(site, '..'), { recursive: true }));
  execFileSync(process.execPath, [join(root, 'scripts/stamp.mjs'), 'abcdef0'.padEnd(40, '1'), site]);
  const page = readFileSync(join(site, 'index.html'), 'utf8'), of = p => page.match(new RegExp(`property="og:${p}" content="([^"]+)"`))[1], home = of('url');
  assert.ok(of('image').startsWith(home)); const jpg = readFileSync(join(site, of('image').slice(home.length)));
  let i = 2; while (![0xc0, 0xc2].includes(jpg[i + 1])) i += 2 + jpg.readUInt16BE(i + 2);   // to where a JPEG says its size
  assert.deepEqual([jpg.readUInt16BE(i + 7), jpg.readUInt16BE(i + 5)].map(String), [of('image:width'), of('image:height')]);
  assert.ok(jpg.length < 300e3);
});
