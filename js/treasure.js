// The treasures, in the order their words come in. The next one joins once the one before it has been found,
// and the ones already found stay in rotation. The level doesn't matter: it only makes the sentence harder.
export const TREASURES = ['red gem', 'blue gem', 'big gem', 'red egg', 'big egg', 'dragon egg', 'red cup', 'little cup', 'gold cup',
  'old coin', 'big coin', 'gold coin', 'red ring', 'gold ring', 'moon ring', 'black wand', 'star wand', 'magic wand',
  'gold crown', 'star crown', 'lost crown'];

/** Which treasure a room has. found: how many are known, so TREASURES[found] is the new one. */
export function pickTreasure(found, random = Math.random) {
  if (found < TREASURES.length && (!found || random() < .6)) return TREASURES[found];
  // Mostly the last few, so new words are met again soon, and now and then an old one
  const from = random() < .7 ? Math.max(0, found - 4) : 0;
  return TREASURES[from + Math.floor(random() * (found - from))];
}
/** How many are known after finding one. */
export const nowFound = (found, name) => (TREASURES[found] === name ? found + 1 : found);
