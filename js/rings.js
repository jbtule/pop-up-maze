// The three rings, drawn flat, once for the maps and the sticker, as js/crowns.js does the crowns. js/trinket.js makes the same three
// standing up. Around 0, 0, and about 1 out each way. No DOM.
import { FACES, EDGE, tint } from './gem.js';
import { svgOf } from './crowns.js';
export const METAL = {
  red: { band: '#f4bd38', dark: '#d8932a', stone: '#e2453c' },
  gold: { band: '#f4bd38', dark: '#d8932a', stone: '#ffd766' },
  moon: { band: '#b4c2f0', dark: '#8d9dd8', stone: '#4fa8f0', moon: '#fff1b8' },
};
const dot = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`;
const hoop = (out, inside) => dot(0, .32, out) + dot(0, .32, inside), { red, gold, moon } = METAL;
/** A gem's path (M, L and H only), made k as big and moved. */
const moved = (d, x, y, k) => d.replace(/([MLH])(-?[\d.]+)(?: (-?[\d.]+))?/g, (_, c, a, b) => c + +(a * k + x).toFixed(3) + (c === 'H' ? '' : ' ' + +(b * k + y).toFixed(3)));
const stone = (color, x, y, k) => [...FACES.map(([d, light]) => [moved(d, x, y, k), tint(color, light), 0]), [moved(EDGE, x, y, k), 'none', 1]];
/** Lines across the braid, all the way round but under the heart. */
const braid = Array.from({ length: 11 }, (_, i) => { const a = (i - 5) * .47, at = (r, b) => `${(Math.sin(b) * r).toFixed(3)} ${(.32 + Math.cos(b) * r).toFixed(3)}`; return `M${at(.36, a - .12)}L${at(.62, a + .12)}`; }).join('');
/** Each is a list of [path, color, whether it has an outline], from the back to the front. */
export const RINGS = {
  red: [[hoop(.64, .4), red.band, 1], [dot(-.5, -.12, .12), red.stone, 1], [dot(.5, -.12, .12), red.stone, 1], ['M-.34 -.42L-.2 .02H.2L.34 -.42L0 -.1Z', red.dark, 1], ...stone(red.stone, 0, -.46, .5)],
  gold: [[hoop(.66, .34), gold.band, 1], [braid, 'none', 1], ['M0 .06C-.62 -.3 -.5 -.88 -.2 -.86Q-.04 -.84 0 -.68Q.04 -.84 .2 -.86C.5 -.88 .62 -.3 0 .06Z', gold.stone, 1]],
  moon: [[hoop(.62, .42), moon.band, 1], ['M.14 -.96A.5 .5 0 1 0 .46 -.32A.36 .36 0 1 1 .14 -.96Z', moon.moon, 1], [dot(.2, -.6, .2), moon.stone, 1]],
};
/** One as part of an SVG picture, as crownSvg. */
export const ringSvg = (how, x, y, size, edge, width) => svgOf(RINGS[how], x, y, size, edge, width);
