// The sight words, by level. Each level keeps the earlier ones, and brings longer sentences (js/clue.js).
// Level 1 has the whole year's kindergarten high-frequency words, the same two lists as Sound Box Crosswords;
// all of them are fine at any stage. Treasure words aren't by level: see js/treasure.js.
export const CLASS = ('my the go like to we see can is she put he has come said and little play ' +
  'two me this are big for here of saw what with jump look want you one have').split(' ');
export const LEVELS = [
  [...CLASS, ...'up down cat dog pig red blue door or'.split(' ')],
  'in box frog green yellow'.split(' '),
  'a trap do not run bad owl'.split(' '),
  'left right cave'.split(' '),
  [],                                                    // the infinity tower: everything so far, and a new tower for every maze
];
export const INFINITY = LEVELS.length;
/** The infinity tower's own words. With 3 of them, they're on level INFINITY + 3 as far as clues go. */
export const NEW = ['bat', 'black', 'hen', 'pink', 'fox', 'brown', 'bug', 'duck', 'white', 'crab', 'orange', 'cow', 'goat', 'purple', 'snake', 'skunk'];
const EACH = 7;                                            // this many join one by one, and the rest after every other maze, so the last is there for the 25th
/** How many of them there are, once they've finished that many mazes there. */
export const newWords = done => Math.min(NEW.length, done <= EACH ? done : EACH + Math.floor((done - EACH + 1) / 2));

const at = new Map([...LEVELS.flatMap((words, i) => words.map(w => [w, i + 1])), ...NEW.map((w, i) => [w, INFINITY + 1 + i])]);
export const wordsOf = text => text.toLowerCase().match(/[a-z]+/g);
/** The first level that has every word in a text. */
export const levelOf = text => Math.max(...wordsOf(text).map(w => at.get(w) ?? Infinity));
