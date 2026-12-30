// Records everything the game says that isn't recorded yet: KOKORO_DIR=<folder for the model> node scripts/audio/build.mjs
//   _audio/a/<key>.mp3      one clip for each line; <key> hashes everything that affects its sound, so a clip never changes
//   _audio/a/words.json     { key: { ms, starts } }: how long each clip is and when each word starts
//   audio.json              { base, clips: { line: [key, ms, ...starts] } }, which the game loads
// It saves as it goes, so it can be stopped and run again. --plan says what's missing and records nothing.
//
// In the deploy (.github/workflows/ci.yml), ASSET_BASE is where the clips are served from. Then clips already live aren't
// recorded again: index.json there is every live clip's words.json entry. With new clips to upload, _audio/ is made ready
// with all of them (a Pages deploy replaces the whole site) and the step's `deploy` output is true. GENERATE=false records
// nothing, and lists only what's live: the game lights the words in silence for the rest.
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { allSentences } from '../../js/clue.js';
import { ROYAL, TALK } from '../../js/cat.js';
import { SIGNS } from '../../js/gifts.js';
import { LINES, SAY_AS, allSpoken } from '../../js/spoken.js';
import { kokoro } from './run.mjs';

// Clues are read slowly and evenly (picked in the listening test). The enchantress says the rest: livelier for good news, excited for bad (both by ear).
const CLUE = { voice: 'af_heart', speed: .8 }, HERS = { voice: 'af_bella', speed: 1, how: 'lift' }, BAD = { ...HERS, how: 'excited' }, SHOWN = { voice: 'af_bella', speed: .9 }, SIR = { voice: 'bm_lewis', speed: .9 }, PRINCESS = { voice: 'bf_isabella', speed: .9 };  // the cats are British. A lively line has no word times, so one whose words light up (SHOWN) isn't
const bad = new Set([...LINES.no, ...LINES.trap]);
const METHOD = ['kokoro-v1.0', 'mp3-64k', 'words-v1'], LIVELY = 'lively-v1';  // change one to record its lines again
const keyFor = (text, { voice, speed, how }) => createHash('sha256').update(JSON.stringify([...METHOD, voice, speed, text, ...(how ? [LIVELY, how] : [])])).digest('hex').slice(0, 16);

const SITE = 'https://tools.tuley.name';                  // the only site that may play the clips

const root = join(import.meta.dirname, '../..'), out = join(root, '_audio/a');
const clues = allSentences(), lines = allSpoken().map(text => { const cat = TALK.includes(text) ? SIR : ROYAL.includes(text) ? PRINCESS : null, shown = LINES.missing.includes(text), lit = !!cat || shown || clues.has(text) || SIGNS.includes(text), way = cat ? cat : shown ? SHOWN : lit ? CLUE : bad.has(text) ? BAD : HERS, said = SAY_AS[text] ?? (SIGNS.includes(text) ? text[0].toUpperCase() + text.slice(1) + '.' : text); return { key: keyFor(said, way), text: said, lit, line: text, ...way }; });
const timed = () => { try { return JSON.parse(readFileSync(join(out, 'words.json'))); } catch { return {}; } };
const lacking = () => { const t = timed(); return lines.filter(l => !t[l.key] || !existsSync(join(out, l.key + '.mp3'))); };

const write = (base, list, times) => {
  writeFileSync(join(root, 'audio.json'), JSON.stringify({ base, clips: Object.fromEntries(list.map(l => [l.line, [l.key, times[l.key].ms, ...times[l.key].starts]])) }));
  console.log(`wrote audio.json: ${list.length} of ${lines.length} lines`);
};
const record = missing => {
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'missing.json'), JSON.stringify(missing));
  if (missing.length) kokoro(out, 'missing.json');
  rmSync(join(out, 'missing.json'));
  if (lacking().length) throw new Error(`${lacking().length} lines are still missing`);
};

const base = process.env.ASSET_BASE;
if (process.argv.includes('--plan')) console.log(`${lines.length} lines, ${lacking().length} to record`);
else if (base) await deploy();
else { console.log(`${lines.length} lines, ${lacking().length} to record`); if (lacking().length) record(lacking()); write('_audio/a/', lines, timed()); }

async function deploy() {
  if (!base.startsWith('https://') && !base.startsWith('http://localhost') || !base.endsWith('/')) throw new Error('ASSET_BASE has to be an address ending in /');
  let live = {};
  // Nothing there yet on the first deploy
  try { const r = await fetch(base + 'index.json', { cache: 'no-store' }); if (r.ok) live = await r.json(); } catch { /* the same */ }
  const has = lines.filter(l => live[l.key]);
  console.log(`${lines.length} lines, ${has.length} live`);
  const tell = upload => { if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `deploy=${upload}\n`); };
  if (has.length === lines.length || process.env.GENERATE === 'false') { write(base + 'a/', has, live); tell(false); return; }

  mkdirSync(out, { recursive: true });
  const times = timed(), queue = has.filter(l => !times[l.key] || !existsSync(join(out, l.key + '.mp3')));
  await Promise.all(Array.from({ length: 16 }, async () => {
    for (let l; (l = queue.shift());) try {
      const r = await fetch(`${base}a/${l.key}.mp3`);
      if (r.ok && r.headers.get('content-type')?.startsWith('audio/')) { writeFileSync(join(out, l.key + '.mp3'), Buffer.from(await r.arrayBuffer())); times[l.key] = live[l.key]; }
    } catch { /* it's recorded again below */ }
  }));
  writeFileSync(join(out, 'words.json'), JSON.stringify(times));
  console.log(`${lacking().length} to record`);
  record(lacking());
  const all = timed(), keys = new Set(lines.map(l => l.key));
  for (const f of readdirSync(out)) if (!keys.has(f.replace(/\.mp3$/, ''))) rmSync(join(out, f));
  writeFileSync(join(root, '_audio/index.json'), JSON.stringify(Object.fromEntries(lines.map(l => [l.key, all[l.key]]))));
  writeFileSync(join(root, '_audio/_headers'), `/a/*
  Cache-Control: public, max-age=31536000, immutable
  Access-Control-Allow-Origin: ${SITE}
/index.json
  Cache-Control: no-store
`);
  write(base + 'a/', lines, all); tell(true);
}
