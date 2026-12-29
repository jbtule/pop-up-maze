// The treasures, and which one a room has. Any of them can turn up from the first maze, in no order, but the lost crown waits
// until they have all the rest. The level doesn't matter: it only makes the sentence harder.
export const TREASURES = ['red gem', 'blue gem', 'big gem', 'red egg', 'big egg', 'dragon egg', 'red cup', 'little cup', 'gold cup',
  'old coin', 'big coin', 'gold coin', 'red ring', 'gold ring', 'moon ring', 'black wand', 'star wand', 'magic wand',
  'red fish', 'big fish', 'gold fish',
  'gold crown', 'star crown', 'lost crown'];

const LAST = TREASURES.at(-1);
/** How many have to go by before the same one can come again: more than one maze has. */
export const APART = 6;
const LEAN = 3;                                          // how much likelier one they don't have is, or the last few would take forever
/** Which treasure a room has. have: every one they have, at home or in the bag. met: the ones that came up last, newest last,
    picked or not, and through a start over too. */
export function pickTreasure(have, random = Math.random, met = []) {
  const lately = met.slice(-APART), rest = TREASURES.every(t => t === LAST || have.includes(t));
  const some = TREASURES.filter(t => !lately.includes(t) && (t !== LAST || rest)), odds = some.map(t => (have.includes(t) ? 1 : LEAN));
  let at = random() * odds.reduce((a, b) => a + b, 0);
  return some.find((t, i) => (at -= odds[i]) < 0) ?? some.at(-1);
}
