// What the enchantress can give. Each gift's sign is words only, so picking the one they want takes reading. The signs use
// words they know (js/words.js, js/treasure.js) and a few new ones that can be sounded out: a wrong guess costs nothing here.
import { TREASURES } from './treasure.js';

/** Where each kind of treasure lives at home. One of each, and always in the same spot. */
export const PLACES = { gem: 'a case for gems', egg: 'a nest for eggs', cup: 'a shelf for cups', coin: 'a chest for coins', ring: 'a tree for rings', wand: 'a rack for wands', crown: 'a pillow for crowns' };
export const kindOf = treasure => treasure.split(' ')[1];
/** Decorations for the house, to put anywhere. Nothing here is a toy, or anyone they meet in the labyrinth. */
export const DECOR = ['a red rug', 'a blue rug', 'a green rug', 'a yellow rug', 'a star rug', 'a moon rug', 'a big lamp', 'a little lamp', 'a red lamp', 'a star lamp', 'a moon lamp', 'a red bed', 'a blue bed',
  'a big clock', 'a little clock', 'a big plant', 'a little plant', 'a big bell', 'a gold bell', 'a red chair', 'a blue chair', 'a big chair', 'a big table', 'a little table', 'a red bench', 'a green bench',
  'a red vase', 'a blue vase', 'a big vase', 'a red candle', 'a big candle', 'a little candle', 'a gold star', 'a big star', 'a little star', 'a gold moon', 'a big moon'];
/** Not given any more. The ones already at home are still theirs. */
export const OLD = ['a red ball', 'a blue ball', 'a big ball', 'a red kite', 'a green kite', 'a red drum', 'a blue drum',
  'a big cat', 'a little cat', 'a big dog', 'a little dog', 'a big pig', 'a little pig', 'a big frog', 'a green frog', 'a big owl', 'a little owl', 'a cat in a box', 'a dog in a box', 'a pig in a box'];
export const SIGNS = [...Object.values(PLACES), ...DECOR, ...OLD];

const shuffle = (list, random) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const shared = (a, b) => a.split(' ').some(w => w !== 'a' && w !== 'in' && b.split(' ').includes(w));

/** Three signs to pick from: a place for a treasure they've found if one is still missing, and decorations that share a
    word, so it takes more than one word to tell them apart. Fewer when there's little left, and none when they have it all. */
export function offer(have, home, random = Math.random) {
  const kinds = new Set(home.map(kindOf)), place = Object.keys(PLACES).find(k => kinds.has(k) && !have.includes(PLACES[k]));
  const left = shuffle(DECOR.filter(s => !have.includes(s)), random), some = place ? [PLACES[place]] : [];
  if (left.length) some.push(left.shift());
  while (some.length < 3 && left.length) { const i = left.findIndex(s => shared(s, some.at(-1))); some.push(...left.splice(Math.max(0, i), 1)); }
  return shuffle(some, random);
}
/** Which kinds can be found at all: every place is for one. */
export const KINDS = [...new Set(TREASURES.map(kindOf))];
