// The treasures, in the order their words come in. The next one joins once the one before it has been found,
// and the ones already found stay in rotation. The level doesn't matter: it only makes the sentence harder.
export const TREASURES = ['red gem', 'blue gem', 'big gem', 'red egg', 'big egg', 'dragon egg', 'red cup', 'little cup', 'gold cup',
  'old coin', 'big coin', 'gold coin', 'red ring', 'gold ring', 'moon ring', 'black wand', 'star wand', 'magic wand',
  'gold crown', 'star crown', 'lost crown'];

/** How many have to go by before the same one can come again: more than one maze has. */
export const APART = 6;
const EACH = 4;                                          // how many a maze has
/** Which treasure a room has. found: how many are known, so TREASURES[found] is the new one. met: the ones that came up last,
    newest last, picked or not, and through a start over too. */
export function pickTreasure(found, random = Math.random, met = []) {
  const lately = met.slice(-APART), next = TREASURES[found], known = TREASURES.slice(0, found).filter(t => !lately.includes(t));
  // The new one they passed by waits only for the next maze, or it would hold up all the ones after it
  if (next && !met.slice(-EACH).includes(next) && (!known.length || random() < .7)) return next;
  // Before there are enough to go around, the one that came up longest ago
  if (!known.length) return [...new Set([...lately].reverse())].filter(t => TREASURES.indexOf(t) <= found).at(-1) ?? TREASURES[0];
  // Mostly the newer half, so new words are met again soon, and now and then an old one
  const from = random() < .7 ? Math.floor(known.length / 2) : 0;
  return known[from + Math.floor(random() * (known.length - from))];
}
/** How many are known after finding one. */
export const nowFound = (found, name) => (TREASURES[found] === name ? found + 1 : found);
