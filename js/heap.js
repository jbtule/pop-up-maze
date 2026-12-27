// Treasure in a heap: one of each kind they have, on the grass or on the cottage floor.
import * as T from 'three';
import { place } from './diorama.js';
import { TREASURES } from './treasure.js';
import { trinket } from './trinket.js';

/** x, y: the middle of its foot on the page. wide: the most room it may take. */
export function heap(have, x, y, depth, wide = 190) {
  const g = new T.Group(), list = TREASURES.filter(t => have.includes(t)), rows = Math.ceil((Math.sqrt(8 * list.length + 1) - 1) / 2), gap = Math.min(52, wide / rows);
  for (let row = 0, i = 0; row < rows; row++) for (let j = 0; j < rows - row && i < list.length; j++, i++) {
    const t = trinket(list[i]);
    t.position.copy(place(x + (j - (rows - row - 1) / 2) * gap, y - row * gap * .86, depth - .3 + row * .05 - (j % 2) * .12)); t.scale.multiplyScalar(.9 * gap / 52 * depth / 20);
    g.add(t);
  }
  return g;
}
