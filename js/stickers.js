// The stickers in the map book, in the order they sit on its page, and when each one is earned. Never taken away.
// Their names are there to be read: the voice never says them. No DOM and no drawing (js/stickerart.js has the pictures).
import { TREASURES } from './treasure.js';
import { KINDS, kindOf } from './gifts.js';

const TRAPS = 3;
const NAMES = { gem: 'All the gems', egg: 'All the eggs', cup: 'All the cups', coin: 'All the coins', ring: 'All the rings', wand: 'All the wands', crown: 'All the crowns' };
/* Each is earned from what they've done so far:
     wins    how many mazes they've finished
     best    the hardest level they've finished a maze on
     clean   they've finished one without giving up a treasure
     traps   the most wrong paths before a maze they finished
     home    all the treasure they have, by name */
export const STICKERS = [
  { id: 'map1', name: 'My first map', when: d => d.wins >= 1 },
  { id: 'map5', name: '5 maps', when: d => d.wins >= 5 },
  { id: 'map10', name: '10 maps', when: d => d.wins >= 10 },
  { id: 'map25', name: '25 maps', when: d => d.wins >= 25 },
  { id: 'star', name: 'Gold star', when: d => d.clean },
  { id: 'traps', name: 'I did not give up', when: d => d.traps >= TRAPS },
  ...KINDS.map(kind => ({ id: kind, name: NAMES[kind], when: d => TREASURES.filter(t => kindOf(t) === kind).every(t => d.home.includes(t)) })),
  { id: 'hard2', name: 'Hard maze', when: d => d.best >= 2 },
  { id: 'hard3', name: 'Harder maze', when: d => d.best >= 3 },
  { id: 'hard4', name: 'Hardest maze', when: d => d.best >= 4 },
];
const IDS = STICKERS.map(s => s.id);
export const isSticker = id => IDS.includes(id);
export const nameOf = id => STICKERS.find(s => s.id === id).name;
/** The ones they've just earned: what they've done, less the ones they have. */
export const earned = (done, have) => STICKERS.filter(s => !have.includes(s.id) && s.when(done)).map(s => s.id);
