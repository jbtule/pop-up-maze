// Records what the enchantress says a few ways each, to pick by ear (design/voice/lines.html):
//   KOKORO_DIR=<folder for the model> node scripts/audio/takes.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LINES, SAY_AS } from '../../js/spoken.js';
import { kokoro } from './run.mjs';

const WAYS = [
  { name: 'Before', voice: 'af_heart', speed: .8 },
  { name: 'Same voice, livelier', voice: 'af_heart', speed: .95, how: 'lift' },
  { name: 'Bella, livelier', voice: 'af_bella', speed: 1, how: 'lift' },
  { name: 'Bella, excited', voice: 'af_bella', speed: 1, how: 'excited' },
];
const out = join(import.meta.dirname, '../../design/voice/takes'), lines = [];
mkdirSync(out, { recursive: true });
const groups = Object.entries(LINES).map(([kind, texts]) => ({ kind, lines: texts.map(text => ({
  text, takes: WAYS.map(({ name, ...way }) => { const key = 't' + lines.length; lines.push({ key, text: SAY_AS[text] ?? text, lit: false, ...way }); return { name, key }; }),
})) }));
writeFileSync(join(out, 'lines.json'), JSON.stringify(lines));
kokoro(out, 'lines.json');
writeFileSync(join(out, 'groups.json'), JSON.stringify(groups));
