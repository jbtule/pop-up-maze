// The three crowns, drawn flat, once for everywhere they're flat: in ink on the maps, on the sticker, and the lost one on Princess
// Bagel's head (js/cat.js). js/trinket.js makes the same three standing up. Around 0, 0, and about 1 out each way. No DOM.
export const HUES = {
  gold: { body: '#f4bd38', band: '#e39a26', cap: '#c93a45', gems: ['#4391e6', '#e2453c', '#3fa56d'] },
  star: { body: '#3f6fd0', band: '#2a4a9e', star: '#ffd95e' },
  lost: { body: '#c9d6ff', band: '#a9baf2', gem: '#c46bea' },
};
const star = (x, y, r) => `M${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, d = i % 2 ? r * .47 : r; return `${(x + Math.sin(a) * d).toFixed(3)} ${(y - Math.cos(a) * d).toFixed(3)}`; }).join('L')}Z`;
const dot = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`;
const { gold, star: night, lost } = HUES;
/** Each is a list of [path, color, whether it has an outline], from the back to the front. The holes in the lost one are real, by the even-odd rule. */
export const CROWNS = {
  gold: [['M-.68 .4Q-.72 -.4 0 -.44Q.72 -.4 .68 .4Z', gold.cap, 1], ['M-.8 .48L-.92 -.38L-.44 .06L0 -.62L.44 .06L.92 -.38L.8 .48Z', gold.body, 1], [dot(-.92, -.48, .13), gold.body, 1], [dot(0, -.74, .15), gold.body, 1], [dot(.92, -.48, .13), gold.body, 1],
    ['M-.84 .4H.84V.8H-.84Z', gold.band, 1], [dot(-.5, .6, .1), gold.gems[0]], ['M0 .44L.16 .6L0 .76L-.16 .6Z', gold.gems[1]], [dot(.5, .6, .1), gold.gems[2]]],
  star: [['M-.9 .76Q-1 .2 -.86 .02Q-.66 .3 -.46 -.02Q-.22 -.2 0 -.2Q.22 -.2 .46 -.02Q.66 .3 .86 .02Q1 .2 .9 .76Q0 .56 -.9 .76Z', night.body, 1], ['M-.9 .8Q0 .6 .9 .8L.92 .56Q0 .34 -.92 .56Z', night.band, 0], [star(-.72, -.12, .3), night.star, 1], [star(.72, -.12, .3), night.star, 1], [star(0, -.36, .54), night.star, 1]],
  lost: [['M-.8 .72L-.96 -.36Q-.6 -.26 -.38 .1Q-.28 -.42 0 -.68Q.28 -.42 .38 .1Q.6 -.26 .96 -.36L.8 .72Q0 .56 -.8 .72Z' + dot(-.63, .12, .12) + dot(0, -.06, .15) + dot(.63, .12, .12), lost.body, 1], ['M-.82 .5Q0 .32 .82 .5L.8 .8Q0 .62 -.8 .8Z', lost.band, 1],
    [dot(-.92, -.46, .13), lost.gem, 1], [dot(0, -.76, .13), lost.gem, 1], [dot(.92, -.46, .13), lost.gem, 1]],
};
/** A list like those as part of an SVG picture. size: how far it goes each way. edge, width: its outline, in the picture's own units.
    --thin: how thin a line has to be to look one unit wide, for the stickers still to earn (index.html). */
export const svgOf = (list, x, y, size, edge, width) => `<g transform="translate(${x} ${y}) scale(${size})" style="--thin:${(1 / size).toFixed(4)}" stroke-linejoin="round">${list.map(([d, fill, line]) => `<path d="${d}" fill="${fill}" fill-rule="evenodd" ${line ? `stroke="${edge}" stroke-width="${(width / size).toFixed(3)}"` : 'stroke="none"'}/>`).join('')}</g>`;
export const crownSvg = (how, x, y, size, edge, width) => svgOf(CROWNS[how], x, y, size, edge, width);
