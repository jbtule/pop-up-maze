// Serves the game for testing: node scripts/serve.mjs [port] [folder]. With _site as the folder it's the published version
// (made by scripts/stamp.mjs), which is the one that saves itself for offline. Only this computer can reach it; `tailscale serve`
// can pass it on to your own devices. Nothing is cached, so a reload always gets the newest version.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '..', process.argv[3] ?? ''), port = +process.argv[2] || 8124;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const OPEN = ['index.html', 'js', 'art', 'fonts', 'icons', 'vendor', 'sw.js', 'manifest.webmanifest', 'prototype', 'design', '_audio', 'audio.json', 'version.json'];  // and nothing else in the folder

createServer(async (req, res) => {
  try {
    let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[/\\]+/, '');
    if (!path || path.endsWith(sep)) path += 'index.html';
    if (!OPEN.includes(path.split(sep)[0]) || !TYPES[extname(path)]) throw 0;
    const body = await readFile(join(root, path));
    res.writeHead(200, { 'content-type': TYPES[extname(path)], 'cache-control': 'no-store' }).end(body);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/`));
