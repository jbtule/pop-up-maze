// Records everything the game says that isn't recorded yet: KOKORO_DIR=<folder for the model> node scripts/audio/build.mjs
//   _audio/a/<key>.mp3      one clip for each line; <key> hashes everything that affects its sound, so a clip never changes
//   _audio/a/words.json     { key: { ms, starts } }: how long each clip is and when each word starts
//   audio.json              { base, clips: { line: [key, ms, ...starts] } }, which the game loads
// It saves as it goes, so it can be stopped and run again. --plan says what's missing and records nothing.
// Runs Kokoro (kokoro.sh) in Apple's `container`. Nothing is uploaded yet: see sumgeon's for that part.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { allSentences } from '../../js/clue.js';
import { LINES, SAY_AS, allSpoken } from '../../js/spoken.js';
import { kokoro } from './run.mjs';

// Clues are read slowly and evenly (picked in the listening test). The enchantress says the rest: livelier for good news, excited for bad (both by ear).
const CLUE = { voice: 'af_heart', speed: .8 }, HERS = { voice: 'af_bella', speed: 1, how: 'lift' }, BAD = { ...HERS, how: 'excited' };
const bad = new Set([...LINES.no, ...LINES.trap]);
const METHOD = ['kokoro-v1.0', 'mp3-64k', 'words-v1'], LIVELY = 'lively-v1';  // change one to record its lines again
const keyFor = (text, { voice, speed, how }) => createHash('sha256').update(JSON.stringify([...METHOD, voice, speed, text, ...(how ? [LIVELY, how] : [])])).digest('hex').slice(0, 16);

const root = join(import.meta.dirname, '../..'), out = join(root, '_audio/a');
const clues = allSentences(), lines = allSpoken().map(text => { const lit = clues.has(text), way = lit ? CLUE : bad.has(text) ? BAD : HERS, said = SAY_AS[text] ?? text; return { key: keyFor(said, way), text: said, lit, line: text, ...way }; });
const timed = () => { try { return JSON.parse(readFileSync(join(out, 'words.json'))); } catch { return {}; } };
const lacking = () => { const t = timed(); return lines.filter(l => !t[l.key] || !existsSync(join(out, l.key + '.mp3'))); };

const missing = lacking();
console.log(`${lines.length} lines, ${missing.length} to record`);
if (process.argv.includes('--plan')) process.exit();
if (missing.length) {
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'missing.json'), JSON.stringify(missing));
  kokoro(out, 'missing.json');
}
if (lacking().length) throw new Error(`${lacking().length} lines are still missing`);
const t = timed();
writeFileSync(join(root, 'audio.json'), JSON.stringify({ base: '_audio/a/', clips: Object.fromEntries(lines.map(l => [l.line, [l.key, t[l.key].ms, ...t[l.key].starts]])) }));
console.log('wrote audio.json');
