// How hard a maze is: four fairy tale towers, each grander than the last, filled in up to its level. The same mark
// everywhere a map is shown, and each harder maze's sticker has its own tower. The real ones, on the hill and at the
// center, are drawn to match: art/tower*.svg and js/room.js. After those comes the infinity tower, which looks different for
// every maze (js/infinity.js), so wherever its level goes its look goes too.
import { INFINITY } from './words.js';
import { iconOf } from './infinity.js';

const W = 30, H = 48, DOOR = '#5b3d7e', LIT = '#ffb52e', GOLD = '#f7c230';
/* One for each level before the infinity tower, all standing at the bottom of a box W by H: [path, color, whether it's outlined]. */
export const TOWERS = [
  { top: 15, parts: [                                    // round, with a red roof
    ['M10.5 47L11 35H19L19.5 47Z', '#e2b58a', 1], ['M13 47V42.5A2 2 0 0 1 17 42.5V47Z', DOOR, 0], ['M7.5 29H22.5V33.5L19.5 37H10.5L7.5 33.5Z', '#f3e4c6', 1],
    ['M13 35V32.5A2 2 0 0 1 17 32.5V35Z', LIT, 0], ['M4.5 30Q11.5 26 15 15Q18.5 26 25.5 30Z', '#d8483c', 1]] },
  { top: 13, parts: [                                    // a stone keep, with battlements
    ['M7 47L8.5 27H21.5L23 47Z', '#a9a6c4', 1], ['M12 47V40A3 3 0 0 1 18 40V47Z', DOOR, 0], ['M13.7 31H16.3V36H13.7Z', LIT, 0],
    ['M4.5 27V13H9.5V17.5H12.5V13H17.5V17.5H20.5V13H25.5V27Z', '#c9c6dd', 1], ['M8.5 21H11V24H8.5ZM13.7 21H16.3V24H13.7ZM19 21H21.5V24H19Z', DOOR, 0]] },
  { top: 2, parts: [                                     // an onion dome
    ['M8 47L9.5 26H20.5L22 47Z', '#fbe9c8', 1], ['M12.3 47V41.5A2.7 2.7 0 0 1 17.7 41.5V47Z', DOOR, 0], ['M12.8 36V33A2.2 2.2 0 0 1 17.2 33V36Z', LIT, 0],
    ['M15 5C16 11 26.5 12.5 26.5 19.5C26.5 23.5 23 25 21 26H9C7 25 3.5 23.5 3.5 19.5C3.5 12.5 14 11 15 5Z', '#2f9a8c', 1], ['M6.5 25.5H23.5V29H6.5Z', GOLD, 1], ['M15 1.5A2.3 2.3 0 0 1 15 6.1A2.3 2.3 0 0 1 15 1.5Z', GOLD, 1]] },
  { top: 1, parts: [                                     // a castle of spires
    ['M3 47V31H10V47Z', '#d9c9f0', 1], ['M20 47V31H27V47Z', '#d9c9f0', 1], ['M1 32L6.5 18L12 32Z', '#d64f93', 1], ['M18 32L23.5 18L29 32Z', '#d64f93', 1],
    ['M9.5 47V19H20.5V47Z', '#eee4fb', 1], ['M7 20.5L15 1L23 20.5Z', '#7b4fc0', 1], ['M11.7 47V40.5A3.3 3.3 0 0 1 18.3 40.5V47Z', DOOR, 0],
    ['M12.8 30V26.5A2.2 2.2 0 0 1 17.2 26.5V30Z', LIT, 0], ['M5.3 36H7.7V40H5.3ZM22.3 36H24.7V40H22.3Z', LIT, 0]] },
];
/* The infinity tower in general, for a button or a sticker: a rainbow, so it's nobody's own tower in particular. */
export const RAINBOW = { top: 1, parts: [
  ...['#d8483c', '#f08a3c', '#f7c230', '#4aa268', '#3f7fd0', '#7b4fc0'].map((c, i) => { const y = 21 + i * 4.35, x = 9.4 - i * .42; return [`M${x} ${y}H${30 - x}L${30.42 - x} ${y + 4.45}H${x - .42}Z`, c, 0]; }),
  ['M9.4 21H20.6L23 47H7Z', 'none', 1], ['M12.2 47V41A2.8 2.8 0 0 1 17.8 41V47Z', DOOR, 0], ['M13 33V30A2 2 0 0 1 17 30V33Z', '#fff1b8', 0],
  ['M4.5 22Q11.5 18 15 7Q18.5 18 25.5 22Z', '#d64f93', 1], ['M15 1L16.3 4.2L19.8 4.5L17.1 6.7L18 10L15 8.2L12 10L12.9 6.7L10.2 4.5L13.7 4.2Z', GOLD, 1]] };
const partsAt = (level, look) => (level !== INFINITY ? TOWERS[level - 1] : look ? { parts: iconOf(look) } : RAINBOW).parts;
export const towerArt = (level, ink, line, look) => partsAt(level, look).map(([d, fill, edge]) => `<path d="${d}" fill="${fill}"${edge ? ` stroke="${ink}" stroke-width="${line}" stroke-linejoin="round"` : ''}/>`).join('');
const PALE = '#bd9e6c';                                   // only its shape, for a level this maze isn't

/** One tower for a button, over a word or two: which kind of maze it means, for someone who can't read the words yet. */
export const towerButton = (level, words, look) => `<svg viewBox="-1 -1 ${W + 2} ${H + 2}" aria-hidden="true">${towerArt(level, '#fff6de', 1.5, look)}</svg>${words}`;
/* ∞, after its tower. */
const FOREVER = 'M45 24C40 15 32 17 32 24S40 33 45 24S58 15 58 24S50 33 45 24Z', WIDE = 62;
/** As a picture to go in a line of text. */
export function towers(level, look) {
  if (level === INFINITY) return `<svg class="towers" viewBox="0 0 ${WIDE} ${H}" role="img" aria-label="Infinity tower">${towerArt(level, 'currentColor', 1.7, look)}<path d="${FOREVER}" fill="none" stroke="currentColor" stroke-width="4"/></svg>`;
  return `<svg class="towers" viewBox="0 0 ${TOWERS.length * W} ${H}" role="img" aria-label="Level ${level} of ${TOWERS.length}">${TOWERS.map((t, i) =>
    `<g transform="translate(${i * W})">${i < level ? towerArt(i + 1, 'currentColor', 1.7) : t.parts.map(([d]) => `<path d="${d}" fill="${PALE}"/>`).join('')}</g>`).join('')}</svg>`;
}
/** The same on a canvas, h high, from x and with its middle at y. Returns how wide it is. */
export function drawTowers(g, level, x, y, h, color, look) {
  const k = h / H;
  g.save(); g.translate(x, y - h / 2); g.scale(k, k); g.strokeStyle = color; g.lineWidth = 1.7; g.lineJoin = 'round';
  const draw = (parts, own) => { for (const [d, fill, edge] of parts) { const p = new Path2D(d); g.fillStyle = own ? fill : PALE; g.fill(p); if (edge && own) g.stroke(p); } };
  if (level === INFINITY) { draw(partsAt(level, look), true); g.lineWidth = 4; g.stroke(new Path2D(FOREVER)); } else TOWERS.forEach(({ parts }, i) => { draw(parts, i < level); g.translate(W, 0); });
  g.restore();
  return (level === INFINITY ? WIDE : TOWERS.length * W) * k;
}
