// Records everything the game says that isn't recorded yet: KOKORO_DIR=<folder for the model> node scripts/audio/build.mjs
//   _audio/a/<key>.mp3      one clip for each line; <key> hashes everything that affects its sound, so a clip never changes
//   _audio/a/words.json     { key: { ms, starts } }: how long each clip is and when each word starts
//   audio.json              { base, clips: { line: [key, ms, ...starts] } }, which the game loads
// It saves as it goes, so it can be stopped and run again. --plan says what's missing and records nothing.
// Runs Kokoro (kokoro.sh) in Apple's `container`. Nothing is uploaded yet: see sumgeon's for that part.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { allSentences } from '../../js/clue.js';
import { allSpoken } from '../../js/spoken.js';

const VOICE = 'af_heart', SPEED = .8, METHOD = ['kokoro-v1.0', 'mp3-64k', 'words-v1']; // picked in the listening test
const keyFor = text => createHash('sha256').update(JSON.stringify([...METHOD, VOICE, SPEED, text])).digest('hex').slice(0, 16);

const root = join(import.meta.dirname, '../..'), out = join(root, '_audio/a'), models = process.env.KOKORO_DIR;
const clues = allSentences(), lines = allSpoken().map(text => ({ key: keyFor(text), text, voice: VOICE, speed: SPEED, lit: clues.has(text) }));
const timed = () => { try { return JSON.parse(readFileSync(join(out, 'words.json'))); } catch { return {}; } };
const lacking = () => { const t = timed(); return lines.filter(l => !t[l.key] || !existsSync(join(out, l.key + '.mp3'))); };

const missing = lacking();
console.log(`${lines.length} lines, ${missing.length} to record`);
if (process.argv.includes('--plan')) process.exit();
if (missing.length) {
  if (!models) throw new Error('set KOKORO_DIR to a folder for the model files');
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'missing.json'), JSON.stringify(missing));
  execFileSync('container', ['run', '--rm', '--memory', '4G', '--cpus', '6',
    '--mount', `type=virtiofs,source=${import.meta.dirname},target=/a,readonly`,
    '--mount', `type=virtiofs,source=${models},target=/k`,
    '--mount', `type=virtiofs,source=${out},target=/o`,
    '--env', 'KOKORO_DIR=/k',
    'docker.io/library/python:3.12-slim', 'sh', '/a/kokoro.sh', '/o/missing.json', '/o'], { stdio: 'inherit' });
}
if (lacking().length) throw new Error(`${lacking().length} lines are still missing`);
const t = timed();
writeFileSync(join(root, 'audio.json'), JSON.stringify({ base: '_audio/a/', clips: Object.fromEntries(lines.map(l => [l.text, [l.key, t[l.key].ms, ...t[l.key].starts]])) }));
console.log('wrote audio.json');
