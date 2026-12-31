// The stickers in the map book, in the order they sit on its page, and when each one is earned. Never taken away.
// Their names are there to be read: the voice never says them. No DOM and no drawing (js/stickerart.js has the pictures).
import { TREASURES } from './treasure.js';
import { KINDS, TYPES, kindOf, many } from './gifts.js';

const TRAPS = 3;
const NAMES = { gem: 'All the gems', egg: 'All the eggs', cup: 'All the cups', coin: 'All the coins', ring: 'All the rings', wand: 'All the wands', fish: 'All the fish', crown: 'All the crowns' };
/* Each is earned from what they've done so far:
     wins    how many mazes they've finished
     best    the hardest level they've finished a maze on
     forever how many they've finished at the infinity tower
     clean   they've finished one without giving up a treasure
     traps   the most wrong paths before a maze they finished
     home    all the treasure they have, by name
     types   how many types of decoration they have. Two rugs are one type */
export const STICKERS = [
  { id: 'map1', name: 'My first map', what: 'Finished a maze', when: d => d.wins >= 1 },
  { id: 'map5', name: '5 maps', what: 'Finished 5 mazes', when: d => d.wins >= 5 },
  { id: 'map10', name: '10 maps', what: 'Finished 10 mazes', when: d => d.wins >= 10 },
  { id: 'map25', name: '25 maps', what: 'Finished 25 mazes', when: d => d.wins >= 25 },
  { id: 'star', name: 'Gold star', what: 'Finished a maze without giving up a treasure', when: d => d.clean },
  { id: 'traps', name: 'I did not give up', what: 'Fell for three traps, and finished a maze anyway', when: d => d.traps >= TRAPS },
  ...KINDS.map(kind => ({ id: kind, name: NAMES[kind], what: `Found all three ${many(kind)}`, when: d => TREASURES.filter(t => kindOf(t) === kind).every(t => d.home.includes(t)) })),
  { id: 'cozy5', name: 'Cozy cottage', what: 'Got 5 types of things for the cottage', when: d => d.types >= 5 },
  { id: 'cozy10', name: 'Full cottage', what: 'Got 10 types of things for the cottage', when: d => d.types >= 10 },
  { id: 'cozyall', name: 'One of everything', what: `Got all ${TYPES.length} types of things for the cottage`, when: d => d.types >= TYPES.length },
  { id: 'hard2', name: 'Hard maze', what: 'Finished a harder maze', when: d => d.best >= 2 },
  { id: 'hard3', name: 'Harder maze', what: 'Finished an even harder maze', when: d => d.best >= 3 },
  { id: 'hard4', name: 'Hardest maze', what: 'Finished the hardest maze', when: d => d.best >= 4 },
  { id: 'forever1', name: 'Infinity tower', what: 'Finished a maze at the infinity tower', when: d => d.forever >= 1 },
  { id: 'forever5', name: '5 infinity towers', what: 'Finished 5 mazes at infinity towers', when: d => d.forever >= 5 },
  { id: 'forever10', name: '10 infinity towers', what: 'Finished 10 mazes at infinity towers', when: d => d.forever >= 10 },
  { id: 'forever25', name: '25 infinity towers', what: 'Finished 25 mazes at infinity towers', when: d => d.forever >= 25 },
];
const IDS = STICKERS.map(s => s.id);
export const isSticker = id => IDS.includes(id);
export const nameOf = id => STICKERS.find(s => s.id === id).name;
/** What it took, for the picture that's shared. */
export const whatFor = id => STICKERS.find(s => s.id === id).what;
/** The ones they've just earned: what they've done, less the ones they have. */
export const earned = (done, have) => STICKERS.filter(s => !have.includes(s.id) && s.when(done)).map(s => s.id);
