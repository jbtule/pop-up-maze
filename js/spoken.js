// Everything the game says aloud, for recording and for playing. Clues are recorded a sentence at a time and played with
// a short pause between, which was close to indistinguishable from whole ones in the listening test (design/voice/).
import { allSentences } from './clue.js';

/** The few lines that aren't clues. Never said while a clue waits to be read. */
export const LINES = {
  start: 'Read the map. Find the center!',
  trap: "It's a trap! Back to the start.",
  treasure: 'You found a treasure!',
  center: 'You made it!',
};
export const sentencesOf = clue => clue.match(/[^.]+\.”?/g).map(s => s.trim());
export const allSpoken = () => [...Object.values(LINES), ...allSentences()];
