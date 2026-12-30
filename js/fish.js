// The three fish, drawn flat, once for the maps and the sticker, as js/rings.js does the rings. js/trinket.js makes the same three
// standing up. They look left. Around 0, 0, and about 1 out each way. No DOM.
import { svgOf } from './crowns.js';
export const SCALES = {
  red: { body: '#e2453c', fin: '#f0705c', edge: '#ffab92' },
  big: { body: '#3b6fc4', fin: '#4f86da', edge: '#7fb0f0', belly: '#e6eefb', small: '#ffd23f' },
  gold: { body: '#f4bd38', fin: '#ffd766', edge: '#fff0b8', shine: '#ffe390' },
};
const DARK = '#3f2614', { red, big, gold } = SCALES;
const dot = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`;
const eye = (x, y, r = .11) => [[dot(x, y, r), DARK, 0], [dot(x - .03, y - .04, r * .36), '#fff', 0]];
/** Each is a list of [path, color, whether it has an outline], from the back to the front. */
export const FISHES = {
  red: [['M-.42 -.2Q-.36 -.86 .1 -.92Q.26 -.94 .4 -.8Q.22 -.55 .2 -.1Z', red.fin, 1], ['M-.42 .2Q-.4 .7 -.06 .96Q.08 .8 .34 .86Q.2 .5 .2 .1Z', red.fin, 1],
    ['M.12 -.12Q.36 -.62 .8 -.7Q.76 -.46 .96 -.34Q.86 -.14 1 .04Q.86 .2 .94 .42Q.74 .5 .76 .74Q.34 .62 .12 .14Z', red.fin, 1], ['M-.98 .02Q-.6 -.4 -.1 -.28Q.2 -.2 .34 0Q.2 .22 -.1 .3Q-.6 .4 -.98 .02Z', red.body, 1], ...eye(-.6, -.04, .1)],
  big: [['M-.3 -.4Q-.1 -.84 .14 -.82Q.06 -.6 .16 -.3Z', big.fin, 1], ['M-.1 .4Q.06 .8 .28 .8Q.18 .56 .24 .3Z', big.fin, 1], ['M.56 .02Q.7 -.54 1 -.7Q.86 .02 1 .74Q.7 .58 .56 .02Z', big.fin, 1],
    ['M.3 -.36L.52 -.44L.44 -.24ZM.36 .38L.56 .46L.48 .26Z', big.small, 1], ['M-.98 .06C-.8 -.62 .1 -.66 .7 -.06V.1C.1 .72 -.8 .72 -.98 .06Z', big.body, 1],
    ['M-.9 .16Q-.2 .12 .56 .1C.06 .54 -.7 .6 -.9 .16Z', big.belly, 0], ['M-.92 .15Q-.78 .32 -.58 .2Q-.76 .42 -.92 .15Z', DARK, 0], ['M-.36 -.22Q-.22 .02 -.36 .28Q-.3 .02 -.36 -.22Z', DARK, 0], ...eye(-.62, -.1, .12)],
  gold: [['M-.4 -.42Q-.36 -.92 .06 -.86Q.02 -.6 .16 -.3Z', gold.fin, 1], ['M.16 -.02Q.3 -.62 .98 -.76Q.72 -.4 .9 -.12Q.6 -.12 .46 .04Q.7 .14 .86 .84Q.24 .72 .16 .06Z', gold.fin, 1], ['M-.36 .48Q-.3 .86 -.02 .9Q-.08 .66 -.02 .42Z', gold.fin, 1],
    ['M-.94 .04C-.86 -.72 .06 -.72 .34 -.06V.12C.06 .76 -.86 .76 -.94 .04Z', gold.body, 1], ...[[-.2, -.24], [.02, -.12], [-.24, .04], [-.02, .14], [-.2, .32]].map(([x, y]) => [`M${x - .07} ${y - .11}Q${x + .16} ${y} ${x - .07} ${y + .11}Q${x + .03} ${y} ${x - .07} ${y - .11}Z`, '#fff3c0', 0]), ...eye(-.62, -.06, .11)],
};
/** One as part of an SVG picture, as crownSvg. */
export const fishSvg = (how, x, y, size, edge, width) => svgOf(FISHES[how], x, y, size, edge, width);
