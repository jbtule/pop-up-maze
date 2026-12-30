// Everything the game says aloud, for recording and for playing. Clues are recorded a sentence at a time and played with
// a short pause between, which was close to indistinguishable from whole ones in the listening test (design/voice/).
import { allSentences } from './clue.js';
import { SIGNS } from './gifts.js';
import { ROYAL, TALK } from './cat.js';
import { INFINITY, levelOf } from './words.js';
import { TREASURES } from './treasure.js';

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
  // after a wrong path that the clue only says we like, once the clue has been read
  liked: ["We like it, but that doesn't mean it's the way!", "Just because we like it doesn't mean we should go there!"],
  // after the plain path in a room that had treasure too, once the clue has been read: the treasure wasn't a trick
  skipped: ["That's one way! The treasure was okay, too!", 'Both ways were good! You can go to the treasure, too!', 'The map told you two ways. The treasure was good, too!'],
  // after a wrong path, when they have treasure: the choice, and then their turn again
  spend: ['Oh, a trap! Give me a treasure to stay, or start again.', 'The walls are folding! Give a treasure to stay, or start again.', 'Snap! Give a treasure to stop the trap, or start again.'],
  stay: ['Thank you! The walls are back. Your turn!', 'I stopped the trap! Now pick a path.'],
  treasure: ['You found a treasure!', 'Ooh, treasure!', "That's one for your bag!"],
  center: ['You made it!', 'You made it to my tower!'],
  // a new sticker on the finished map's card. Never its name: that's theirs to read
  sticker: ['Look! You got a sticker!', 'Ooh, a sticker for your book!'],
  // she says one before the signs come out, and nothing while they're being read
  gift: ['You found me! Pick a gift.', 'You found me! These are for you. Pick one!'],
  // a sign was tapped before there was time to read it
  labels: ['Did you read the labels yet?', 'Wait! What do the labels say?', 'Read all the labels first. Then pick!'],
  cottage: ['Look! I made you a home.'],
  taken: ["It's all yours!", 'Good pick!', 'I made it just for you!'],
  // the first time they see the umbrella on the rack (js/witches.js), in a bubble over it. It doesn't say what's gone: a clue may be waiting
  missing: ['Wait! Something is missing from the rack. Whose umbrella is that?'],
  harder: ['Do you want to try a harder maze next?'],
  // instead of that, when they gave up a treasure on the way
  held: ['Get here without giving a treasure, and you can try a harder maze!'],
  // after a lot of traps, before a new maze's first clue
  easier: ['Those were tricky! Do you want an easier maze?'],
};
/** Lines the voice should say differently from how they're written. */
export const SAY_AS = {
  "I'm Sir Beninard. You may call me when there is fish.": "I'm Sir Benninard. You may call me when there is fish.",   // BEN-in-ard
  'Sir Beninard talks about fish. I talk about bagels.': 'Sir Benninard talks about fish. I talk about bagels.',
  'Yes, you read it!': 'Yes, you red it!',
};
const last = {};
/** One of those lines, never the same one twice in a row. */
export function lineFor(kind, random = Math.random) {
  const some = LINES[kind].filter(l => l !== last[kind]), all = some.length ? some : LINES[kind];
  return last[kind] = all[Math.floor(random() * all.length)];
}
export const sentencesOf = clue => (clue.match(/[^.]+\.”?/g) ?? [clue]).map(s => s.trim()); // a gift's sign has no period
/** The order to save recordings in: what isn't a clue, then the clues a player on this level can get, then the rest. The infinity
    tower's own words are left out until someone is there. */
export function saveOrder(lines, level) {
  const hers = new Set([...Object.values(LINES).flat(), ...SIGNS]);
  const rank = line => {
    if (hers.has(line)) return 0;
    if (TALK.includes(line) || ROYAL.includes(line)) return INFINITY;   // most of them won't have a cat for a while
    const gem = TREASURES.findIndex(t => line.includes(' ' + t)), n = levelOf(gem < 0 ? line : line.replace(' ' + TREASURES[gem], ''));
    return n <= level ? 1 : n;
  };
  return lines.map(line => [rank(line), line]).filter(([n]) => level >= INFINITY || n < INFINITY + 1).sort((a, b) => a[0] - b[0]).map(([, line]) => line);
}
export const allSpoken = () => [...Object.values(LINES).flat(), ...allSentences(), ...SIGNS, ...TALK, ...ROYAL];
