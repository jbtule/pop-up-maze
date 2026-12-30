// A cut gem: a flat top, slanted faces round it, and a point below. Drawn flat here, once for the maps and the sticker, and as the
// faces js/trinket.js stands up. Around 0, 0, and about 1 out each way. No DOM.
/** The color with white in it (light over 0) or dark (under 0), as a hex. */
export const tint = (color, light) => '#' + [1, 3, 5].map(i => { const v = parseInt(color.slice(i, i + 2), 16); return Math.round(v + ((light > 0 ? 255 : 20) - v) * Math.abs(light)).toString(16).padStart(2, '0'); }).join('');
export const EDGE = 'M-.95 -.28L-.5 -.8H.5L.95 -.28L0 .95Z';
/** [path, how light], from the back to the front, then the lines between the faces, then the edge. */
export const FACES = [[EDGE, 0], ['M-.5 -.8H.5L.34 -.28L0 -.8L-.34 -.28Z', .3], ['M0 -.8L.34 -.28H-.34Z', .6], ['M-.95 -.28H-.34L0 .95Z', .2], ['M.34 -.28H.95L0 .95Z', -.22]];
export const LINES = 'M-.95 -.28H.95M-.5 -.8L-.34 -.28L0 -.8L.34 -.28L.5 -.8M-.34 -.28L0 .95L.34 -.28';
/** One as part of an SVG picture. size: how far it goes each way. ink, width: its outline, in the picture's own units. */
export const gemSvg = (color, size, ink, width) => `<g transform="scale(${size})" style="--thin:${(1 / size).toFixed(4)}" stroke-linejoin="round" fill="none">${FACES.map(([d, light]) => `<path d="${d}" fill="${tint(color, light)}"/>`).join('')}<path d="${LINES}" stroke="${ink}" stroke-width="${(width * .4 / size).toFixed(3)}"/><path d="${EDGE}" stroke="${ink}" stroke-width="${(width / size).toFixed(3)}"/></g>`;

const N = 8, TOP = [.27, .26], MIDDLE = [.45, .07], POINT = [0, -.42, 0];
const on = ([r, y], i) => { const a = i / N * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
/** Its faces standing up: a list of [how light, the corners of its triangles]. */
export function cut() {
  const all = new Map(), add = (light, ...corners) => all.set(light, [...(all.get(light) ?? []), ...corners.flat()]);
  for (let i = 0; i < N; i++) {
    const a = on(TOP, i - .5), b = on(TOP, i + .5), c = on(MIDDLE, i), d = on(MIDDLE, i + 1);
    add(.55, [0, TOP[1], 0], a, b); add(.3, a, c, b); add(.12, b, c, d); add(i % 2 ? 0 : -.2, c, POINT, d);
  }
  return [...all];
}
