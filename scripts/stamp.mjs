// Makes the site to publish in _site/, stamped with a commit: node scripts/stamp.mjs <full-commit-sha> [another folder]
// Every file of ours that a page or a module loads gets ?v=<short sha>, so a new version is picked up whole, and never
// half from a browser's cache. The files in the repo stay as they are, and run without this.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const sha = process.argv[2] ?? '';
if (!/^[0-9a-f]{40}$/.test(sha)) { console.error('usage: node scripts/stamp.mjs <full-commit-sha>'); process.exit(1); }
const v = '?v=' + sha.slice(0, 7), root = join(import.meta.dirname, '..'), out = process.argv[3] ?? join(root, '_site');
rmSync(out, { recursive: true, force: true }); mkdirSync(join(out, 'js'), { recursive: true });

const stamp = (text, v) => text.replace(/(['"])(\.\.?\/(?!vendor\/)[\w./-]+\.(?:js|json))\1/g, `$1$2${v}$1`);
for (const f of readdirSync(join(root, 'js'))) writeFileSync(join(out, 'js', f), stamp(readFileSync(join(root, 'js', f), 'utf8'), v));
const page = readFileSync(join(root, 'index.html'), 'utf8'), stamped = page.replace('src="js/game.js"', `src="js/game.js${v}"`);
if (stamped === page) throw new Error("index.html doesn't load js/game.js where it's expected");
writeFileSync(join(out, 'index.html'), stamped);
for (const f of ['art', 'fonts', 'icons', 'vendor']) cpSync(join(root, f), join(out, f), { recursive: true });
for (const f of ['LICENSE.md', 'manifest.webmanifest', 'social.jpg']) cpSync(join(root, f), join(out, f));
if (existsSync(join(root, 'audio.json'))) cpSync(join(root, 'audio.json'), join(out, 'audio.json'));  // made by scripts/audio/build.mjs

// Everything the game loads, for sw.js to save. The fonts and libraries have no stamp: their names change if they do.
const named = (dir, type, v = '') => readdirSync(join(out, dir)).filter(f => f.endsWith(type)).map(f => `${dir}/${f}${v}`);
const shell = [...named('js', '.js', v), ...named('art', '.svg', v), ...named('fonts', '.woff2'), ...named('vendor', '.js'), ...named('icons', '.png'), 'manifest.webmanifest', ...(existsSync(join(out, 'audio.json')) ? ['audio.json' + v] : [])];
const worker = readFileSync(join(root, 'sw.js'), 'utf8'), filled = worker.replace("VERSION = 'dev', SHELL = []", `VERSION = '${sha.slice(0, 7)}', SHELL = ${JSON.stringify(shell)}`);
if (filled === worker) throw new Error("sw.js doesn't have VERSION and SHELL where they're expected");
writeFileSync(join(out, 'sw.js'), filled);
writeFileSync(join(out, 'version.json'), JSON.stringify({ sha: sha.slice(0, 7) }));  // what's published, for js/update.js. Never saved or cached
console.log(`_site/ is ready, stamped ${v}`);
