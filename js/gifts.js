// What the enchantress can give. Each gift's sign is words only, so picking the one they want takes reading. The signs use
// words they know (js/words.js, js/treasure.js) and a few new ones that can be sounded out: a wrong guess costs nothing here.
import { TREASURES } from './treasure.js';

/** Where each kind of treasure lives at home. One of each, and always in the same spot. The bowl's sign says who it's for, not what goes in it. */
export const PLACES = { gem: 'a case for gems', egg: 'a nest for eggs', cup: 'a shelf for cups', coin: 'a chest for coins', ring: 'a tree for rings', wand: 'a rack for wands', fish: 'a bowl for a cat', crown: 'a pillow for crowns' };
export const kindOf = treasure => treasure.split(' ')[1];
/** More than one of a treasure, or of a kind. */
export const many = name => name + (name.endsWith('fish') ? '' : 's');
/** Everything in the pile of a kind, and how many of each, in the order they're met. Once the dragon egg has hatched, one of theirs is
    the empty shell (js/dragon.js), once the witch has been, her umbrella is in with the wands (js/witches.js), and Princess Bagel wears one lost crown and leaves her toy. */
export function pileOf({ home, egg, witch }, kind) {
  const all = TREASURES.filter(t => kindOf(t) === kind).map(name => ({ name, n: home.filter(h => h === name).length }));
  const dragons = all.find(x => x.name === 'dragon egg');
  if (dragons?.n && egg === 3) { dragons.n--; all.push({ name: 'hatched egg', n: 1 }); }
  const lost = all.find(x => x.name === 'lost crown'); if (lost?.n) { lost.n--; all.push({ name: 'toy mouse', n: 1 }); }   // only a pillow opens the pile, so she's come
  if (kind === 'wand' && witch === 2) all.push({ name: 'umbrella', n: 1 });
  return all.filter(x => x.n);
}
/** Decorations for the house, to put anywhere. Nothing here is a toy, or anyone they meet in the labyrinth. */
export const DECOR = ['a red rug', 'a blue rug', 'a green rug', 'a yellow rug', 'a star rug', 'a moon rug', 'a big lamp', 'a little lamp', 'a red lamp', 'a star lamp', 'a moon lamp', 'a red bed', 'a blue bed',
  'a big clock', 'a little clock', 'a big plant', 'a little plant', 'a big bell', 'a gold bell', 'a red chair', 'a blue chair', 'a big chair', 'a big table', 'a little table', 'a red bench', 'a green bench',
  'a red vase', 'a blue vase', 'a big vase', 'a red candle', 'a big candle', 'a little candle', 'a gold star', 'a big star', 'a little star', 'a gold moon', 'a big moon',
  'a red flag', 'a star flag', 'a blue desk', 'a green desk', 'a blue jug', 'a gold jug', 'a big pot', 'a green pot', 'a gold harp', 'a little harp', 'a red fan', 'a moon fan'];
/** Not given any more. The ones already at home are still theirs. */
export const OLD = ['a red ball', 'a blue ball', 'a big ball', 'a red kite', 'a green kite', 'a red drum', 'a blue drum',
  'a big cat', 'a little cat', 'a big dog', 'a little dog', 'a big pig', 'a little pig', 'a big frog', 'a green frog', 'a big owl', 'a little owl', 'a cat in a box', 'a dog in a box', 'a pig in a box'];
export const SIGNS = [...Object.values(PLACES), ...DECOR, ...OLD];

const shuffle = (list, random) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const shared = (a, b) => a.split(' ').some(w => w !== 'a' && w !== 'in' && b.split(' ').includes(w));

export const what = sign => sign.split(' ').at(-1);
/** Every type of decoration there is, whatever its color. */
export const TYPES = [...new Set(DECOR.map(what))];
/** How many of those types are at home. */
export const typesOf = gifts => TYPES.filter(t => gifts.some(g => what(g.sign) === t)).length;

const WAIT = { '-1': 3.5, '-2': 1.5 };                       // next to 2 for each one at home
/** Three signs to pick from: a place for a kind of treasure they've found if one is still missing, the kind they have most of, and decorations. Each is a different
    thing, never one thing in two colors, and what they have fewest of at home comes first. Between equals, one that shares
    a word is picked, so it often takes more than one word to tell them apart. Fewer when there's little left, and none when
    they have it all. met: the signs of the last times, newest last. What they passed over last time waits a turn, in any color. */
export function offer(have, home, random = Math.random, met = []) {
  const kinds = [...new Set(home)].map(kindOf), many = k => kinds.filter(o => o === k).length;   // two of the same one still fill one spot
  const place = shuffle(Object.keys(PLACES).filter(k => many(k) && !have.includes(PLACES[k])), random).sort((a, b) => many(b) - many(a))[0];
  const left = shuffle(DECOR.filter(s => !have.includes(s)), random), some = place ? [PLACES[place]] : [], own = {};
  for (const s of have) own[what(s)] = (own[what(s)] ?? 0) + 1;
  const cost = s => (some.some(o => what(o) === what(s)) ? 100 : 0) + (own[what(s)] ?? 0) * 2 + (WAIT[met.findLastIndex(m => m.some(o => what(o) === what(s))) - met.length] ?? 0) + (some.some(o => shared(s, o)) ? 0 : 1);
  while (some.length < 3 && left.length) { const best = Math.min(...left.map(cost)); some.push(...left.splice(left.findIndex(s => cost(s) === best), 1)); }
  return shuffle(some, random);
}
/** Which kinds can be found at all: every place is for one. */
export const KINDS = [...new Set(TREASURES.map(kindOf))];
