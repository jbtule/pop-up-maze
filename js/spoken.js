// Everything the game says aloud, for recording and for playing. Clues are recorded a sentence at a time and played with
// a short pause between, which was close to indistinguishable from whole ones in the listening test (design/voice/).
import { allSentences } from './clue.js';

/** What isn't a clue. Never said while a clue waits, and never naming a thing, a color or a way, so nothing here can
    help with an answer. */
export const LINES = {
  start: ['Read the map. Find the center!'],
  // on the way into a room, now and then
  prompt: ['Read the map. Pick a path.', 'What does the map say?', 'Here comes a new clue!', 'The map has a message for you.',
    'Read every word. Then pick.', 'Take your time. Read it all.', 'A new room! Check your map.', 'Shh. The map is writing.'],
  // the moment a path is picked, before the clue is read
  yes: ['Yes!', 'You got it!', "That's it!", 'Yes, you read it!'],
  no: ['Uh oh!', 'Oops!', 'Oh no!'],
  trap: ["It's a trap! Back to the start.", 'Snap! The maze is changing!', "A trap! Let's try a new maze."],
  treasure: ['You found a treasure!', 'Ooh, treasure!', "That's one for your bag!"],
  center: ['You made it!'],
};
const last = {};
/** One of those lines, never the same one twice in a row. */
export function lineFor(kind, random = Math.random) {
  const some = LINES[kind].filter(l => l !== last[kind]), all = some.length ? some : LINES[kind];
  return last[kind] = all[Math.floor(random() * all.length)];
}
export const sentencesOf = clue => clue.match(/[^.]+\.”?/g).map(s => s.trim());
export const allSpoken = () => [...Object.values(LINES).flat(), ...allSentences()];
