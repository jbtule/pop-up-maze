// The three wands, drawn flat, once for the maps and the sticker, as js/trinket.js has them standing up. Each is a stick with one thing
// on the end: the magic one's is a crystal. The witch in the painting who has it (js/witches.js) holds this same drawing. No DOM.
import { svgOf } from './crowns.js';
export const MAGIC = { wood: '#a558d6', gold: '#f7c230', crystal: '#ff9fe6', light: '#ffe0f8' };
const star = `M${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? .25 : .54; return `${(Math.sin(a) * r).toFixed(3)} ${(-.4 - Math.cos(a) * r).toFixed(3)}`; }).join('L')}Z`;
/** The magic one straight up, the crystal's foot at 0, 0. */
const PARTS = [['M-.12 .1H.12V1.24H-.12Z', MAGIC.wood, 1], ['M-.14 .14L-.38 -.24L-.2 -.62H.2L.38 -.24L.14 .14Z', MAGIC.crystal, 1], ['M-.2 -.62H.2L.1 -.24H-.38Z', MAGIC.light, 0], ['M-.19 .04H.19V.26H-.19Z', MAGIC.gold, 1]];
/** A path's points (M, L, H and V) leaned over and moved. */
const lean = (d, a = .64, x0 = .13, y0 = -.16) => { let x = 0, y = 0; return d.replace(/([MLHV])([^A-Z]*)/g, (_, c, list) => { const n = list.trim().split(/\s+/).map(Number); if (c === 'H') [x] = n; else if (c === 'V') [y] = n; else [x, y] = n;
  return `${c === 'M' ? 'M' : 'L'}${(x0 + x * Math.cos(a) - y * Math.sin(a)).toFixed(3)} ${(y0 + x * Math.sin(a) + y * Math.cos(a)).toFixed(3)}`; }); };
const leaned = list => list.map(([d, ...more]) => [lean(d), ...more]);
/** Each is a list of [path, color, whether it has an outline], from the back to the front. Around 0, 0, and about 1 out each way. */
export const WANDS = {
  black: leaned([['M-.13 -.7H.13V1.24H-.13Z', '#4b4370', 1], ['M-.16 -.86H.16V-.42H-.16Z', '#fff6de', 1]]),
  star: leaned([['M-.12 -.3H.12V1.24H-.12Z', '#f7f0ff', 1], [star, '#ffd95e', 1]]),
  magic: leaned(PARTS),
};
export const wandSvg = (how, x, y, size, edge, width) => svgOf(WANDS[how], x, y, size, edge, width);
/** Only the magic one, straight up, for a hand to hold. */
export const heldWand = (x, y, size, edge, width) => svgOf(PARTS, x, y, size, edge, width);
