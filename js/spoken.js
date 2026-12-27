// Everything the game says aloud, for recording and for playing. Clues are recorded a sentence at a time and played with
// a short pause between, which was close to indistinguishable from whole ones in the listening test (design/voice/).
import { allSentences } from './clue.js';

/** What isn't a clue: the enchantress says these, watching from her tower. The map reads the clues. Never naming a thing, a color or a way, so nothing here can help with an answer. */
export const LINES = {
  // one of these in every room, once the clue and the paths are up: it's the sign that it's their turn. The first is start.
  start: ['Read the map. Find the center!'],
  prompt: ['Read the map. Pick a path.', 'What does the map say?', "Here's a new clue!", 'The map has a message for you.',
    'Read every word. Then pick.', 'Take your time. Read it all.', 'Check your map. Where to now?', 'Your turn! Read the map.'],
  // the moment a path is picked, before the clue is read
  yes: ['Yes!', 'You got it!', "That's it!", 'Yes, you read it!'],
  no: ['Uh oh!', 'Oops!', 'Oh no!'],
  trap: ["It's a trap! Back to the start.", 'Snap! The maze is changing!', 'A trap! Let me fold that again.'],
  treasure: ['You found a treasure!', 'Ooh, treasure!', "That's one for your bag!"],
  center: ['You found me!', 'You made it! You found me!'],
  harder: ['Do you want to try a harder maze next?'],
};
/** Lines the voice should say differently from how they're written. */
export const SAY_AS = { 'Yes, you read it!': 'Yes, you red it!' };
const last = {};
/** One of those lines, never the same one twice in a row. */
export function lineFor(kind, random = Math.random) {
  const some = LINES[kind].filter(l => l !== last[kind]), all = some.length ? some : LINES[kind];
  return last[kind] = all[Math.floor(random() * all.length)];
}
export const sentencesOf = clue => clue.match(/[^.]+\.”?/g).map(s => s.trim());
export const allSpoken = () => [...Object.values(LINES).flat(), ...allSentences()];
