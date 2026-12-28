// How hard a maze is: four fairy tale towers, each grander than the last, filled in up to its level. The same mark
// everywhere a map is shown, and each harder maze's sticker has its own tower.
import { LEVELS } from './words.js';

const W = 30, H = 48, DOOR = '#5b3d7e', LIT = '#ffb52e', GOLD = '#f7c230';
/* One for each level, all standing at the bottom of a box W by H: [path, color, whether it's outlined]. */
export const TOWERS = [
  { top: 21, parts: [                                    // a little round one, with a red cap
    ['M8 47L9 33H21L22 47Z', '#e2b58a', 1], ['M12.5 47V41.5A2.5 2.5 0 0 1 17.5 41.5V47Z', DOOR, 0], ['M4 34Q11 30 15 21Q19 30 26 34Z', '#d8483c', 1]] },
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
export const towerArt = (level, ink, line) => TOWERS[level - 1].parts.map(([d, fill, edge]) => `<path d="${d}" fill="${fill}"${edge ? ` stroke="${ink}" stroke-width="${line}" stroke-linejoin="round"` : ''}/>`).join('');
const PALE = '#bd9e6c';                                   // only its shape, for a level this maze isn't

/** As a picture to go in a line of text. */
export function towers(level) {
  return `<svg class="towers" viewBox="0 0 ${TOWERS.length * W} ${H}" role="img" aria-label="Level ${level} of ${LEVELS.length}">${TOWERS.map((t, i) =>
    `<g transform="translate(${i * W})">${i < level ? towerArt(i + 1, 'currentColor', 1.7) : t.parts.map(([d]) => `<path d="${d}" fill="${PALE}"/>`).join('')}</g>`).join('')}</svg>`;
}
/** The same on a canvas, h high, from x and with its middle at y. Returns how wide it is. */
export function drawTowers(g, level, x, y, h, color) {
  const k = h / H;
  g.save(); g.translate(x, y - h / 2); g.scale(k, k); g.strokeStyle = color; g.lineWidth = 1.7; g.lineJoin = 'round';
  TOWERS.forEach(({ parts }, i) => {
    for (const [d, fill, edge] of parts) { const p = new Path2D(d); g.fillStyle = i < level ? fill : PALE; g.fill(p); if (edge && i < level) g.stroke(p); }
    g.translate(W, 0);
  });
  g.restore();
  return TOWERS.length * W * k;
}
