// The three coins, drawn flat, once for the maps and the sticker, as js/crowns.js does the crowns. js/trinket.js strikes the same three
// in relief, on both sides. Around 0, 0, and about 1 out each way. No DOM.
import { svgOf } from './crowns.js';
export const MINT = {
  old: { body: '#b8703f', rim: '#8a4c28', light: '#d9935c', green: '#4fa994', pale: '#8fd3bd' },
  big: { body: '#bcc6dc', rim: '#8e9ab8', light: '#e4eaf6', pale: '#ffffff', dark: '#56617f', blue: '#7fb4e6' },
  gold: { body: '#f9c840', rim: '#dd9a2c', light: '#ffe58f', pale: '#fff6d0' },
};
const { old, big, gold } = MINT, f = n => +n.toFixed(3), K = .5523;
/** Only M, L, Q, C and Z, so js/trinket.js can follow every path here, and no holes. */
const dot = (x, y, r) => `M${f(x)} ${f(y - r)}C${f(x + r * K)} ${f(y - r)} ${f(x + r)} ${f(y - r * K)} ${f(x + r)} ${f(y)}C${f(x + r)} ${f(y + r * K)} ${f(x + r * K)} ${f(y + r)} ${f(x)} ${f(y + r)}C${f(x - r * K)} ${f(y + r)} ${f(x - r)} ${f(y + r * K)} ${f(x - r)} ${f(y)}C${f(x - r)} ${f(y - r * K)} ${f(x - r * K)} ${f(y - r)} ${f(x)} ${f(y - r)}Z`;
const round = (n, r) => `M${Array.from({ length: n }, (_, i) => { const a = i * Math.PI * 2 / n, q = r(i, a); return `${f(Math.sin(a) * q)} ${f(-Math.cos(a) * q)}`; }).join('L')}Z`;
const beads = (n, at, r) => Array.from({ length: n }, (_, i) => dot(Math.sin(i * Math.PI * 2 / n) * at, -Math.cos(i * Math.PI * 2 / n) * at, r)).join('');
const both = d => d + d.replace(/([MLQC ])(-?[\d.]+) (-?[\d.]+)/g, (_, c, x, y) => `${c}${f(-x)} ${y}`);              // and the same on the other side
/** Each is a list of [path, color, whether it has an outline, how high it stands, whether it's in the faint outline of a sticker still to earn], from the back to the front. The first is the coin itself. */
export const COINS = {
  // copper that has lain about for hundreds of years: dented, its tower nearly worn away, and going green
  old: [[round(48, (i, a) => .97 - .012 * Math.sin(a * 3 + 1) - .008 * Math.sin(a * 7) - [0, .03, .07, .04][i - 15 > 0 && i < 19 ? i - 15 : 0] - [0, .03, .05, .02][i > 40 && i < 44 ? i - 40 : 0]), old.rim, 1, 0], [round(40, (_, a) => .79 - .008 * Math.sin(a * 5)), old.body, 0, .1],
    ['M-.3 .5L-.24 -.06L-.36 -.1L-.36 -.42L-.2 -.42L-.2 -.3L-.08 -.3L-.08 -.42L.08 -.42L.08 -.3L.2 -.3L.2 -.42L.36 -.42L.36 -.1L.24 -.06L.3 .5Z', old.light, 0, .2, 1], ['M-.1 .5L-.1 .28Q0 .12 .1 .28L.1 .5Z', old.rim, 0, .22],
    ['M-.93 -.16Q-.72 -.3 -.6 -.12Q-.42 -.06 -.5 .14Q-.3 .22 -.4 .4Q-.2 .5 -.3 .66Q-.26 .82 -.4 .84Q-.78 .66 -.9 .2ZM.3 -.88Q.2 -.66 .36 -.6Q.34 -.4 .54 -.42Q.6 -.2 .78 -.3Q.9 -.2 .9 -.34Q.7 -.74 .3 -.88ZM.66 .24Q.44 .3 .54 .46Q.36 .6 .5 .72Q.82 .5 .86 .24Q.76 .16 .66 .24ZM.02 -.14Q.16 -.2 .2 -.04Q.16 .1 .04 .04Q-.06 -.04 .02 -.14Z', old.green, 0, .26],
    ['M-.84 .02Q-.7 -.1 -.64 .06Q-.62 .2 -.72 .26Q-.84 .2 -.84 .02ZM-.58 .42Q-.46 .4 -.46 .54Q-.52 .66 -.6 .6Q-.68 .5 -.58 .42ZM.48 -.7Q.6 -.68 .64 -.54Q.54 -.48 .46 -.56Q.42 -.64 .48 -.7ZM.68 .36Q.78 .34 .74 .48Q.64 .54 .62 .46Z' + dot(-.16, -.6, .05) + dot(-.52, -.44, .06) + dot(.14, .68, .06) + dot(.42, .08, .05), old.pale, 0, .3]],
  // silver, with Princess Bagel in her crown and pearls (js/cat.js)
  big: [[dot(0, 0, .98), big.rim, 1, 0], [dot(0, 0, .75), big.body, 0, .08, 1], [beads(24, .865, .062), big.light, 0, .18],
    ['M-.43 .1L-.45 -.32L-.17 -.17Q0 -.22 .17 -.17L.45 -.32L.43 .1L.53 .2L.41 .25L.46 .37L.31 .37Q.19 .49 0 .49Q-.19 .49 -.31 .37L-.46 .37L-.41 .25L-.53 .2Z', big.light, 1, .24], [both('M.38 -.2L.25 -.13L.36 -.02Z'), big.rim, 0, .28],
    ['M-.24 -.17L-.31 -.52Q-.19 -.48 -.12 -.36Q-.09 -.52 0 -.61Q.09 -.52 .12 -.36Q.19 -.48 .31 -.52L.24 -.17Q0 -.24 -.24 -.17Z', big.pale, 0, .32, 1], [dot(0, -.39, .045) + dot(-.2, -.34, .035) + dot(.2, -.34, .035), big.dark, 0, .36], [dot(0, -.64, .05) + dot(-.31, -.54, .045) + dot(.31, -.54, .045), big.rim, 0, .36],
    [dot(-.18, .09, .105) + dot(.18, .09, .105), big.pale, 0, .26], [dot(-.17, .1, .078) + dot(.19, .1, .078), big.blue, 0, .28], [dot(-.165, .105, .04) + dot(.195, .105, .04), big.dark, 0, .3], [dot(-.19, .075, .024) + dot(.17, .075, .024), big.pale, 0, .32],
    ['M-.06 .22L.06 .22L0 .29Z' + both('M0 .28Q.06 .37 .13 .31L.15 .34Q.06 .43 0 .33Z') + both('M.28 .23L.55 .19L.55 .21L.28 .25ZM.28 .29L.54 .31L.54 .33L.28 .31Z'), big.dark, 0, .28],
    [[-3, -2, -1, 0, 1, 2, 3].map(i => dot(i * .105, .59 - i * i * .017, .05)).join(''), big.pale, 0, .32]],
  // new from the mint: a ridged edge, and a star
  gold: [[round(80, i => (i % 2 ? .955 : .99)), gold.rim, 1, 0], [dot(0, 0, .85), gold.light, 0, .14], [dot(0, 0, .75), gold.body, 0, .16], [beads(5, -.6, .055), gold.pale, 0, .22],
    [round(10, i => (i % 2 ? .27 : .62)), gold.light, 1, .24], [Array.from({ length: 5 }, (_, i) => { const a = i * Math.PI * 2 / 5, b = a + Math.PI / 5; return `M0 0L${f(Math.sin(a) * .57)} ${f(-Math.cos(a) * .57)}L${f(Math.sin(b) * .25)} ${f(-Math.cos(b) * .25)}Z`; }).join(''), gold.rim, 0, .26]],
};
/** How big each is drawn, next to the others: the big one really is. */
export const SIZE = { old: .74, big: 1.2, gold: .74 };
/** One as part of an SVG picture, as crownSvg. fine: too small for the faint outline (index.html). */
export const coinSvg = (how, x, y, size, edge, width) => { let i = 0; return svgOf(COINS[how], x, y, size * SIZE[how], edge, width).replace(/<path /g, p => { const [, , line, , faint] = COINS[how][i++]; return line || faint ? p : '<path class="fine" '; }); };
