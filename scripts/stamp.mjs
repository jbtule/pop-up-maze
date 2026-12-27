// Makes the site to publish in _site/, stamped with a commit: node scripts/stamp.mjs <full-commit-sha>
// Every file of ours that a page or a module loads gets ?v=<short sha>, so a new version is picked up whole, and never
// half from a browser's cache. The files in the repo stay as they are, and run without this.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const sha = process.argv[2] ?? '';
if (!/^[0-9a-f]{40}$/.test(sha)) { console.error('usage: node scripts/stamp.mjs <full-commit-sha>'); process.exit(1); }
const v = '?v=' + sha.slice(0, 7), root = join(import.meta.dirname, '..'), out = join(root, '_site');
rmSync(out, { recursive: true, force: true }); mkdirSync(join(out, 'js'), { recursive: true });

const stamp = (text, v) => text.replace(/(['"])(\.\.?\/[\w./-]+\.(?:js|json))\1/g, `$1$2${v}$1`);
for (const f of readdirSync(join(root, 'js'))) writeFileSync(join(out, 'js', f), stamp(readFileSync(join(root, 'js', f), 'utf8'), v));
const page = readFileSync(join(root, 'index.html'), 'utf8'), stamped = page.replace('src="js/game.js"', `src="js/game.js${v}"`);
if (stamped === page) throw new Error("index.html doesn't load js/game.js where it's expected");
writeFileSync(join(out, 'index.html'), stamped);
cpSync(join(root, 'art'), join(out, 'art'), { recursive: true });
cpSync(join(root, 'LICENSE.md'), join(out, 'LICENSE.md'));
if (existsSync(join(root, 'audio.json'))) cpSync(join(root, 'audio.json'), join(out, 'audio.json'));  // made by scripts/audio/build.mjs
console.log(`_site/ is ready, stamped ${v}`);
