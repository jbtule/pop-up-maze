// The treasures, and which one a room has. Any of them can turn up from the first maze, in no order. The level doesn't matter: it only makes the sentence harder.
export const TREASURES = ['red gem', 'blue gem', 'big gem', 'red egg', 'big egg', 'dragon egg', 'red cup', 'little cup', 'gold cup',
  'old coin', 'big coin', 'gold coin', 'red ring', 'gold ring', 'moon ring', 'black wand', 'star wand', 'magic wand',
  'red fish', 'big fish', 'gold fish',
  'gold crown', 'star crown', 'lost crown'];

/** How many have to go by before the same one can come again: more than one maze has. */
export const APART = 6;
const LEAN = 3;                                          // how much likelier one they don't have is, at least
const NEW = 2 / 3;                                       // and how often it's one they don't have, however few are left, or the last ones take forever
/** Which treasure a room has. have: every one they have, at home or in the bag. met: the ones that came up last, newest last,
    picked or not, and through a start over too. */
export function pickTreasure(have, random = Math.random, met = []) {
  const lately = met.slice(-APART), some = TREASURES.filter(t => !lately.includes(t)), old = some.filter(t => have.includes(t)).length;
  const lean = Math.max(LEAN, old * NEW / (1 - NEW) / Math.max(1, some.length - old)), odds = some.map(t => (have.includes(t) ? 1 : lean));
  let at = random() * odds.reduce((a, b) => a + b, 0);
  return some.find((t, i) => (at -= odds[i]) < 0) ?? some.at(-1);
}
