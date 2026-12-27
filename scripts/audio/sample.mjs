// Records the voice listening test (design/voice/): KOKORO_DIR=<folder for the model> node scripts/audio/sample.mjs
// Each clue is recorded whole, and again a sentence at a time, at two speeds. Runs Kokoro in Apple's `container`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { kokoro } from './run.mjs';

const VOICE = 'af_heart', SPEEDS = [.8, .95];
const CLUES = [
  'Go down.',
  'We can go to the big cat.',
  'Look up and go up.',
  '“Go up,” said my big pig.',
  'Go to the blue door. The red door has the dragon egg.',
  'Run to the frog. Do not run to the blue door.',
  'My cat saw you. Go to the dog for the red egg. Or go to the little frog.',
  'The big pig is a trap. Go to the little owl. Or go to the little pig for the big egg.',
  'Do not go to the blue door. Go to the green door for the star wand. Or go to the yellow door.',
  'The little frog has the gold cup. The pig is not a trap. The big frog is.',
];
const out = join(import.meta.dirname, '../../design/voice/clips');
mkdirSync(out, { recursive: true });

const lines = [], add = (text, speed) => {
  let l = lines.find(x => x.text === text && x.speed === speed);
  if (!l) lines.push(l = { key: 'c' + lines.length, text, voice: VOICE, speed });
  return l.key;
};
const clues = CLUES.map(text => ({
  text,
  takes: SPEEDS.map(speed => ({ speed, whole: [add(text, speed)], parts: text.match(/[^.]+\.”?/g).map(s => add(s.trim(), speed)) })),
}));
writeFileSync(join(out, 'lines.json'), JSON.stringify(lines));
writeFileSync(join(out, 'clues.json'), JSON.stringify(clues));
kokoro(out, 'lines.json');
