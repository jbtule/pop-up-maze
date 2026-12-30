// The three cups, all goblets, drawn flat, once for the maps and the sticker. js/trinket.js makes the same three standing up.
// Around 0, 0, and about 1 out each way. No DOM.
import { svgOf } from './crowns.js';
export const GLAZE = {
  red: { bowl: '#e2453c', light: '#ff8d7a', foot: '#f4bd38' },
  little: { bowl: '#62c4bd', light: '#b5ebe2', foot: '#3f9d96' },
  gold: { bowl: '#f4bd38', light: '#ffe390', foot: '#d8932a', gems: ['#4391e6', '#e2453c', '#3fa56d'] },
};
const dot = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`;
const { red, little, gold } = GLAZE, foot = (y, w) => `M-.1 ${y}H.1V.6Q.16 .7 ${w} .76V.95H-${w}V.76Q-.16 .7 -.1 .6Z`;
/** Each is a list of [path, color, whether it has an outline], from the back to the front. */
export const CUPS = {
  red: [[foot(.2, .5), red.foot, 1], [dot(0, .48, .16), red.foot, 1], ['M-.68 -.76C-.8 .06 -.44 .34 0 .34C.44 .34 .8 .06 .68 -.76Z', red.bowl, 1], ['M-.5 -.54C-.54 -.14 -.42 .06 -.24 .14C-.34 -.06 -.36 -.3 -.33 -.54Z', red.light, 0], ['M-.76 -.94H.76V-.68H-.76Z', red.foot, 1]],
  little: [[foot(.2, .42), little.foot, 1], ['M-.74 -.78Q-.44 -.68 -.34 -.46Q-.2 -.74 0 -.9Q.2 -.74 .34 -.46Q.44 -.68 .74 -.78C.84 0 .46 .36 0 .36C-.46 .36 -.84 0 -.74 -.78Z', little.bowl, 1], ['M0 -.9C.5 -.44 .42 .1 0 .36C-.42 .1 -.5 -.44 0 -.9Z', little.light, 1]],
  gold: [[dot(-.64, -.36, .3) + dot(-.64, -.36, .13), gold.bowl, 1], [dot(.64, -.36, .3) + dot(.64, -.36, .13), gold.bowl, 1], [foot(.2, .54), gold.foot, 1], ['M-.58 -.92H.58C.62 -.1 .42 .34 0 .34C-.42 .34 -.62 -.1 -.58 -.92Z', gold.bowl, 1],
    ['M-.55 -.5H.55L.5 -.12H-.5Z', gold.light, 0], [dot(-.32, -.31, .12), gold.gems[0], 0], [dot(0, -.31, .14), gold.gems[1], 0], [dot(.32, -.31, .12), gold.gems[2], 0]],
};
/** One as part of an SVG picture, as crownSvg. */
export const cupSvg = (how, x, y, size, edge, width) => svgOf(CUPS[how], x, y, size, edge, width);
