// The sight words, by level. Each level keeps the earlier ones. A clue uses only its level's words.
export const LEVELS = [
  'go to the up down red blue big cat dog pig door or get gem',
  'in is a not do run stop bad box frog green yellow',
  'trap egg hid little jump over owl',
  'lost dark gold crown cave left right',
].map(s => s.split(' '));

const at = new Map(LEVELS.flatMap((words, i) => words.map(w => [w, i + 1])));
export const wordsOf = text => text.toLowerCase().match(/[a-z]+/g);
/** The first level that has every word in a text. */
export const levelOf = text => Math.max(...wordsOf(text).map(w => at.get(w) ?? Infinity));
