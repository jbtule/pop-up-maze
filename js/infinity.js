// The infinity tower's looks: after the last level every maze has a tower of its own, put together from a shaft, a room on top,
// a roof, what's on its tip, and colors. It's the same one on the hill (svgOf), at the center (js/infinity3.js) and as a small
// mark (iconOf). A look is where each part is in its list, and that's what a saved map keeps, so only add to the end of a list
// (up to 16, and 32 for colors), or towers they've been to would change. No DOM and no 3D here.
import { seeded } from './maze.js';

export const SHAFTS = ['round', 'keep', 'bands', 'twist', 'castle'], ROOMS = ['timber', 'battlements', 'balcony', 'arcade'];
export const ROOFS = ['shingles', 'turret', 'onion', 'spire', 'hat', 'swirl', 'mushroom'], TIPS = ['flag', 'star', 'moon', 'ball'];
/** wall: its shady side, its front, its other side, and its bricks. roof: shady, plain, bright. trim, and one more color for bands and banners. */
export const COLORS = [
  { wall: ['#b0926c', '#f2e2c0', '#cfb48b', '#8a6a48'], roof: ['#a8445a', '#dc6478', '#f08c98'], trim: '#f0b63c', more: '#2f9a8c' },
  { wall: ['#7f86ad', '#cdd3ea', '#a3aace', '#4f567f'], roof: ['#c98a1e', '#f0b63c', '#ffd97a'], trim: '#e8806c', more: '#4a63b8' },
  { wall: ['#c79a8c', '#fde3d8', '#e6bfb2', '#9a6455'], roof: ['#23786f', '#2f9a8c', '#5cc0b0'], trim: '#f0b63c', more: '#e8806c' },
  { wall: ['#a08cc9', '#f1e8fd', '#cdbbe8', '#6b52a0'], roof: ['#2f4a96', '#4668c4', '#7f9be8'], trim: '#ffc93c', more: '#d64f93' },
  { wall: ['#7cae9c', '#dcf3e6', '#aed6c4', '#4c8270'], roof: ['#ad3a76', '#d64f93', '#ee86b8'], trim: '#ffd45e', more: '#7b4fc0' },
  { wall: ['#4a4f8f', '#8f97d6', '#6b72b4', '#343a74'], roof: ['#d9a02b', '#ffd45e', '#ffe9a6'], trim: '#efe8f4', more: '#d64f93' },
  { wall: ['#b98a4e', '#fbdca0', '#e0b670', '#8a5f2a'], roof: ['#5b3798', '#7b4fc0', '#a582dd'], trim: '#e8806c', more: '#2f9a8c' },
  { wall: ['#9aa0ac', '#f4f2ee', '#c9ccd4', '#6c7280'], roof: ['#2f7a4c', '#4aa268', '#86cf97'], trim: '#f0b63c', more: '#c8453c' },
];

const LISTS = [SHAFTS, ROOMS, ROOFS, TIPS, COLORS];
export const SIZES = [16, 16, 16, 16, 32];                // the most each list can ever hold, for js/atlas.js
export const isLook = look => Array.isArray(look) && look.length === LISTS.length && look.every((n, i) => n in LISTS[i]);
export const partsOf = look => { const [shaft, room, roof, tip, color] = look.map((n, i) => LISTS[i][n]); return { shaft, room, roof, tip, color }; };
/** The tower for a player's next maze. n: how many they've finished; salt: any text of their own, so players get different ones.
    The same until they finish it, whatever happens on the way. last: the one before it, so that this one looks nothing like it. */
export function lookFor(salt, n, last = null) {
  let seed = n + 1; for (const c of salt) seed = (Math.imul(seed, 31) + c.charCodeAt(0)) | 0;
  const random = seeded(seed); for (let i = 0; i < 5; i++) random();   // seeds next to each other start out alike
  for (;;) { const look = LISTS.map(l => Math.floor(random() * l.length)); if (!last || [0, 2, 4].every(i => look[i] !== last[i])) return look; }
}
/** Which of the enchantress's rooms (js/rooms.js) is at the top, going by how it looks from outside. */
export const insideOf = look => look[1] % 4 + 1;

/* ---- as paper, for the hill. The same size and the same foot as art/tower.svg ---- */
const EDGE = '#efe8f4', LIT = '#ffd97a';
const cut = (d, fill, width = 3) => `<path d="${d}" fill="${fill}" stroke="${EDGE}" stroke-width="${width}" stroke-linejoin="round"/>`, bare = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const arch = (x, y, w, h) => `M${x - w / 2} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - h + w / 2}V${y}Z`;
const pane = (x, y, w = 11, h = 24) => `<circle cx="${x}" cy="${y - h / 2}" r="${h}" fill="url(#g)"/>${cut(arch(x, y, w, h), LIT, 2)}`;
const lifted = s => `<g filter="url(#s2)">${s}</g>`, TOP = -160;
const notches = (l, r, y, n, deep = 12) => { const w = (r - l) / (2 * n - 1); let d = `M${l} ${y + 20}V${y - deep}`; for (let i = 0; i < n; i++) d += `H${l + w * (2 * i + 1)}${i < n - 1 ? `V${y}H${l + w * (2 * i + 2)}V${y - deep}` : ''}`; return d + `V${y + 20}Z`; };
function walls(l, a, b, r, top, { wall }) {              // three sides of it, as if it were folded card
  let bricks = '';
  for (let y = top + 10, i = 0; y < -14; y += 16, i++) for (const [x, w, k] of [[l, a - l, 0], [a, (b - a) / 2, 1], [a + (b - a) / 2, (b - a) / 2, 2], [b, r - b, 3]]) if ((i * 7 + k * 5 + (i * k) % 3) % 4 < 2 && w > 13) bricks += `<rect x="${x + 2 + (i % 2)}" y="${y}" width="${Math.min(12, w - 4)}" height="8" rx="3" fill="${wall[3]}" opacity=".28"/>`;
  return cut(`M${l} 4V${top}H${a}V9Z`, wall[0]) + cut(`M${a} 9V${top}H${b}V9Z`, wall[1]) + cut(`M${b} 9V${top}H${r}V4Z`, wall[2]) + bricks;
}
const door = (y = 10) => cut(`M-11 ${y}V-20A12 13 0 0 1 13 -20V${y}Z`, '#7a4a30') + `<path d="M-3 9V-31M5 9V-31" stroke="#4d2c1c" stroke-width="1.6"/><circle cx="9" cy="-9" r="2.2" fill="#ffd45e"/>`;
const small = (x, top, w, c, peak) => cut(`M${x - w} 4V${top}H${x - w * .3}V7Z`, c.wall[0]) + cut(`M${x - w * .3} 7V${top}H${x + w}V4Z`, c.wall[1]) + pane(x + w * .3, top + 34, 8, 17) + spire(x, top + 4, w + 8, peak, c.roof);
function spire(x, y, r, h, roof) {
  return lifted(cut(`M${x - r} ${y}Q${x - r * .36} ${y - h * .38} ${x} ${y - h}Q${x + r * .36} ${y - h * .38} ${x + r} ${y}Q${x} ${y + 9} ${x - r} ${y}Z`, roof[1])) + bare(`M${x - r + 2} ${y}Q${x - r * .36} ${y - h * .38} ${x} ${y - h + 4}Q${x - r * .1} ${y - h * .38} ${x - r * .25} ${y + 4}Q${x - r * .7} ${y + 3} ${x - r + 2} ${y}Z`, roof[0]);
}
const SHAFT = {
  round: c => walls(-34, -14, 16, 34, TOP, c) + pane(1, -56) + pane(1, -104) + door(),
  keep: c => { const flag = x => cut(`M${x - 6} -146H${x + 6}V-102L${x} -110L${x - 6} -102Z`, c.more, 2) + `<circle cx="${x}" cy="-130" r="3.4" fill="#ffd45e"/>`;
    return walls(-44, -20, 24, 44, TOP, c) + flag(-11) + flag(15) + pane(2, -58, 11, 26) + door() + `<g fill="#4e9a63" stroke="#d7efd0">${[[-41, 0, 7], [-37, -14, 6], [-42, -28, 5.5], [-36, -40, 4.5], [40, 0, 6], [43, -13, 5], [39, -24, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`; },
  bands: c => walls(-33, -13, 15, 33, TOP, { wall: [...c.wall.slice(0, 3), 'none'] }) + [-36, -84, -132].map((y, i) => cut(`M-34 ${y - 5}L-13 ${y}H15L34 ${y - 5}V${y - 15}L15 ${y - 10}H-13L-34 ${y - 15}Z`, i % 2 ? c.trim : c.more, 2)).join('') + pane(1, -52, 10, 20) + pane(1, -100, 11, 22) + door(),
  twist: c => `<clipPath id="w"><path d="M-33 4L-13 9H15L33 4V${TOP}H-33Z"/></clipPath>` + walls(-33, -13, 15, 33, TOP, { wall: [...c.wall.slice(0, 3), 'none'] }) + `<g clip-path="url(#w)">${[0, 1, 2, 3, 4, 5].map(i => cut(`M-40 ${30 - i * 40}L40 ${-6 - i * 40}V${-22 - i * 40}L-40 ${14 - i * 40}Z`, i % 2 ? c.trim : c.more, 2)).join('')}</g><path d="M-33 4V${TOP}H33V4" fill="none" stroke="${EDGE}" stroke-width="3"/>` + pane(1, -60, 11, 22) + pane(1, -112, 11, 22) + door(),
  castle: c => walls(-28, -10, 14, 28, TOP, c) + pane(2, -96) + small(-60, -92, 14, c, 62) + small(62, -108, 14, c, 66) + cut('M-48 7V-46H50V7Z', c.wall[2]) + cut(notches(-52, 54, -46, 6, 11), c.wall[2]) + pane(-34, -18, 9, 19) + pane(36, -18, 9, 19) + cut('M-19 10V-22A20 21 0 0 1 21 -22V10Z', c.wall[1]) + door(),
};
/* Each has the height its roof stands at, how wide the roof can be, and whether the roof is behind it. */
const ROOM = {
  timber: c => [-206, 60, `${[-34, -14, 15, 34].map(x => cut(`M${x} -146V-160H${x + (x < 0 ? -10 : 10)}Z`, '#5b3b2a', 1.5)).join('')}${cut('M-46 -158V-210H-18V-154Z', c.wall[0]) + cut('M-18 -154V-210H20V-154Z', c.wall[1]) + cut('M20 -154V-210H46V-158Z', c.wall[2])}<path d="M-46 -158L-18 -154H20L46 -158M-18 -154V-208M20 -154V-208M-44 -162L-22 -204M44 -162L24 -204" stroke="#5b3b2a" stroke-width="5" fill="none"/>${pane(1, -161, 22, 36)}`],
  battlements: c => [-200, 42, `${[-33, -12, 12, 33].map(x => cut(`M${x - 5} -160H${x + 5}L${x} -146Z`, c.wall[2], 1.5)).join('')}${cut('M-56 -161V-202H-22V-157Z', c.wall[0]) + cut('M-22 -157V-202H26V-157Z', c.wall[1]) + cut('M26 -157V-202H56V-161Z', c.wall[2])}${cut(notches(-56, 56, -202, 6), c.wall[1])}${bare('M-54 -185H54V-180H-54Z', c.trim)}${[-39, -10, 2, 14, 41].map(x => `<rect x="${x - 3}" y="-178" width="6" height="14" rx="2.5" fill="${c.wall[3]}"/>`).join('')}`, true],
  balcony: c => [-208, 52, `${cut('M-34 -170H34V-212H-34Z', c.wall[1])}${pane(-21, -181, 10, 24) + pane(0, -181, 10, 24) + pane(21, -181, 10, 24)}${cut('M-50 -164L-36 -151H36L50 -164Z', c.wall[2])}${cut('M-50 -180H50V-163H-50Z', c.trim)}<path d="${[-42, -30, -18, -6, 6, 18, 30, 42].map(x => `M${x} -178V-165`).join('')}" stroke="${c.wall[3]}" stroke-width="2.4"/>`],
  arcade: c => [-207, 56, `${cut('M-34 -150L-45 -162H45L34 -150Z', c.wall[2])}${cut('M-45 -161V-210H45V-161Z', c.wall[1])}${[-30, -10, 10, 30].map(x => pane(x, -167, 12, 30)).join('')}${cut('M-49 -166H49V-157H-49Z', c.more, 2)}`],
};
const ROOF = {
  shingles(y, r, { roof }) {
    let out = ''; const rows = 6, h = 112;
    for (let i = 0; i < rows; i++) {
      const w = r * (1 - i / rows) + 2, up = i === rows - 1 ? 0 : r * (1 - (i + 1) / rows) - 1, y0 = y + 5 - i * h / rows, n = Math.max(3, Math.round(w / 5)), s = 2 * w / n;
      out += lifted(cut(`M${-up} ${y0 - h / rows - 8}H${up}L${w} ${y0}${`q${-s / 2} 9 ${-s} 0`.repeat(n)}Z`, roof[i % 2 ? 1 : 0], 2));
    }
    return [out, 0, y - h - 2];
  },
  turret: (y, r, c) => [cut(`M-27 ${y + 6}V${y - 66}H-3V${y + 6}Z`, c.wall[0]) + cut(`M-3 ${y + 6}V${y - 66}H27V${y + 6}Z`, c.wall[1]) + bare(`M-25 ${y - 16}H25V${y - 8}H-25Z`, c.roof[1]) + pane(10, y - 24, 11, 25) + cut(notches(-33, 33, y - 72, 4), c.roof[1]), 0, y - 72],
  onion(y, r, { roof, trim }) {
    const k = r / 56, at = (a, b) => `${a * k} ${y + b}`;
    return [lifted(cut(`M${at(0, -116)}C${at(5, -86)} ${at(60, -74)} ${at(60, -36)}C${at(60, -16)} ${at(47, -7)} ${at(38, 0)}H${-38 * k}C${at(-47, -7)} ${at(-60, -16)} ${at(-60, -36)}C${at(-60, -74)} ${at(-5, -86)} ${at(0, -116)}Z`, roof[1])) + bare(`M${at(0, -111)}C${at(-3, -84)} ${at(-34, -74)} ${at(-34, -36)}C${at(-34, -18)} ${at(-27, -8)} ${at(-22, -1)}H${-37 * k}C${at(-46, -8)} ${at(-58, -17)} ${at(-58, -36)}C${at(-58, -73)} ${at(-5, -84)} ${at(0, -111)}Z`, roof[0]) + bare(`M${at(0, -111)}C${at(3, -84)} ${at(17, -74)} ${at(17, -36)}C${at(17, -18)} ${at(14, -8)} ${at(11, -1)}H${-11 * k}C${at(-14, -8)} ${at(-17, -18)} ${at(-17, -36)}C${at(-17, -74)} ${at(-3, -84)} ${at(0, -111)}Z`, roof[2]) + cut(`M${-44 * k} ${y - 5}H${44 * k}V${y + 5}H${-44 * k}Z`, trim), 0, y - 114];
  },
  spire: (y, r, c) => [spire(-r * .72, y + 1, 13, 62, [c.more, c.more]) + spire(r * .72, y + 1, 13, 62, [c.more, c.more]) + spire(0, y + 3, r * .72, 116, c.roof), 0, y - 112],
  hat(y, r, { roof, trim }) {                            // a wizard's, bent near the tip
    const k = r / 56, at = (a, b) => `${a * k} ${y + b}`;
    return [lifted(cut(`M${at(-56, 3)}C${at(-32, -18)} ${at(-34, -70)} ${at(-8, -98)}C${at(4, -112)} ${at(30, -114)} ${at(46, -92)}C${at(30, -96)} ${at(20, -88)} ${at(22, -70)}C${at(24, -44)} ${at(34, -16)} ${at(56, 3)}Q${at(0, 14)} ${at(-56, 3)}Z`, roof[1])) + bare(`M${at(-53, 2)}C${at(-30, -18)} ${at(-32, -69)} ${at(-7, -96)}C${at(-16, -66)} ${at(-16, -26)} ${at(-22, 6)}Q${at(-40, 5)} ${at(-53, 2)}Z`, roof[0]) + cut(`M${at(-39, -14)}Q${at(0, -4)} ${at(35, -14)}L${at(31, -28)}Q${at(0, -19)} ${at(-34, -28)}Z`, trim, 2) + `<circle cx="${4 * k}" cy="${y - 52}" r="4" fill="#ffe9a6"/><circle cx="${-6 * k}" cy="${y - 74}" r="3" fill="#ffe9a6"/><circle cx="${14 * k}" cy="${y - 36}" r="3" fill="#ffe9a6"/>`, 45 * k, y - 94];
  },
  swirl(y, r, { roof }) {                                // whipped cream
    let out = '';
    for (let i = 0; i < 5; i++) { const w = r * [.98, .8, .6, .4, .2][i], y0 = y + 2 - i * 21, h = 15 - i; out += lifted(cut(`M${-w} ${y0 - 4}C${-w - 7} ${y0 - 20} ${-w + 8} ${y0 - h - 12} ${-w * .5} ${y0 - h - 11}L${w * .8} ${y0 - h - 15}C${w + 9} ${y0 - h - 12} ${w + 7} ${y0 - 9} ${w * .85} ${y0 - 6}C${w * .4} ${y0 + 7} ${-w * .6} ${y0 + 9} ${-w} ${y0 - 4}Z`, roof[i % 2 ? 2 : 1])); }
    return [out, 0, y - 108];
  },
  mushroom: (y, r, { roof }) => { const k = r / 56, spot = (x, b, a, h) => `<ellipse cx="${x * k}" cy="${y + b}" rx="${a * k}" ry="${h}" fill="#fff6de"/>`;
    return [lifted(cut(`M${-62 * k} ${y - 4}C${-66 * k} ${y - 112} ${66 * k} ${y - 112} ${62 * k} ${y - 4}Q0 ${y + 16} ${-62 * k} ${y - 4}Z`, roof[1])) + bare(`M${-60 * k} ${y - 4}C${-63 * k} ${y - 66} ${-32 * k} ${y - 82} ${-10 * k} ${y - 83}C${-34 * k} ${y - 66} ${-40 * k} ${y - 34} ${-36 * k} ${y + 3}Q${-50 * k} ${y} ${-60 * k} ${y - 4}Z`, roof[0]) + spot(-2, -58, 11, 9) + spot(30, -38, 9, 9) + spot(-30, -30, 8, 9) + spot(4, -18, 9, 7) + spot(47, -13, 5, 6) + spot(-51, -14, 4, 6), 0, y - 82]; },
};
const starAt = (x, y, r) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, d = i % 2 ? r * .47 : r; return `${(x + Math.sin(a) * d).toFixed(1)} ${(y - Math.cos(a) * d).toFixed(1)}`; }).join('L') + 'Z';
const TIP = {
  flag: (x, y, c) => `<path d="M${x} ${y + 4}V${y - 30}" stroke="${EDGE}" stroke-width="3"/>${cut(`M${x + 1} ${y - 29}L${x + 34} ${y - 20}L${x + 1} ${y - 10}Z`, c.more, 2.5)}`,
  star: (x, y) => cut(starAt(x, y - 12, 14), '#ffd45e', 2),
  moon: (x, y) => cut(`M${x + 5} ${y - 28}A13 13 0 1 0 ${x + 12} ${y - 7}A11 11 0 0 1 ${x + 5} ${y - 28}Z`, '#ffe08f', 2),
  ball: (x, y, c) => `<path d="M${x} ${y + 4}V${y - 8}" stroke="${EDGE}" stroke-width="3"/><circle cx="${x}" cy="${y - 13}" r="8" fill="${c.trim}" stroke="${EDGE}" stroke-width="2.5"/>`,
};
/** The tower as a picture, 170 by 350, like art/tower.svg. */
export function svgOf(look) {
  const { shaft, room, roof, tip, color } = partsOf(look), [y, r, inside, behind] = ROOM[room](color), [top, x, at] = ROOF[roof](y, r, color), end = TIP[tip](x, at, color);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="170" height="350" viewBox="620 176 170 350"><defs><radialGradient id="g"><stop offset="0" stop-color="#ffeab0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd970" stop-opacity="0"/></radialGradient><filter id="s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="4" dy="7" stdDeviation="6" flood-color="#0a0b2a" flood-opacity=".55"/></filter><filter id="s2" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="2" dy="3" stdDeviation="2.2" flood-color="#0a0b2a" flood-opacity=".5"/></filter></defs><g filter="url(#s)" transform="translate(705 508) scale(.92)">${SHAFT[shaft](color)}${behind ? end + top + inside : inside + end + top}</g></svg>`;
}

/* ---- small, in the same box as js/towers.js draws the others in: [path, color, whether it's outlined] ---- */
const SHAFT_ICON = {
  round: c => [['M9.5 47L10.5 29H19.5L20.5 47Z', c.wall[1], 1]],
  keep: c => [['M7.5 47V29H22.5V47Z', c.wall[1], 1], ['M9 31H11.5V38L10.25 36.6L9 38ZM18.5 31H21V38L19.75 36.6L18.5 38Z', c.more, 0]],
  bands: c => [['M9.5 47L10.5 29H19.5L20.5 47Z', c.wall[1], 1], ['M10.2 35.5L10.4 32H19.6L19.8 35.5Z', c.more, 0], ['M9.8 42.5L10 39H20L20.2 42.5Z', c.trim, 0]],
  twist: c => [['M9.5 47L10.5 29H19.5L20.5 47Z', c.wall[1], 1], ['M10.3 34L19.6 29.6V33L10.1 37.6ZM9.9 43L20.2 38V41.6L9.7 46.6Z', c.more, 0]],
  castle: c => [['M3.5 47V37H9.5V47ZM20.5 47V37H26.5V47Z', c.wall[2], 1], ['M2 37.5L6.5 28L11 37.5ZM19 37.5L23.5 28L28 37.5Z', c.roof[1], 1], ['M9.5 47V29H20.5V47Z', c.wall[1], 1]],
};
const ROOM_ICON = {
  timber: c => [['M7.5 22H22.5V28L20 31H10L7.5 28Z', c.wall[1], 1], ['M9 22.5L12 28.5M21 22.5L18 28.5', '#5b3b2a', 1]],
  battlements: c => [['M5.5 30V21H9.3V23.5H12.8V21H17.2V23.5H20.7V21H24.5V30Z', c.wall[1], 1], ['M6.4 26.6H23.6V28.4H6.4Z', c.trim, 0]],
  balcony: c => [['M9 22H21V28H9Z', c.wall[1], 1], ['M6 27H24V31H6Z', c.trim, 1]],
  arcade: c => [['M7.5 22H22.5V29H7.5Z', c.wall[1], 1], ['M9 28V24.5H11.4V28ZM13.8 28V24.5H16.2V28ZM18.6 28V24.5H21V28Z', LIT_ICON, 0], ['M6.5 28.6H23.5V31H6.5Z', c.more, 1]],
};
const LIT_ICON = '#ffb52e', DOOR_ICON = '#5b3d7e';
/* Each with where its tip is. */
const ROOF_ICON = {
  shingles: c => [[['M4.5 23L15 7L25.5 23Z', c.roof[1], 1], ['M9.2 16.6H20.8L22.5 19.2H7.5Z', c.roof[0], 0]], 15, 7],
  turret: c => [[['M10.5 22V14H19.5V22Z', c.wall[1], 1], ['M8.5 15.5V8.5H11.3V11H13.6V8.5H16.4V11H18.7V8.5H21.5V15.5Z', c.roof[1], 1]], 15, 9],
  onion: c => [[['M15 6C16 11 25.5 11.5 25.5 17C25.5 20.5 22.5 21.5 21 23H9C7.5 21.5 4.5 20.5 4.5 17C4.5 11.5 14 11 15 6Z', c.roof[1], 1]], 15, 6.5],
  spire: c => [[['M4.5 23L7.5 13L10.5 23ZM19.5 23L22.5 13L25.5 23Z', c.more, 1], ['M7.5 23L15 6L22.5 23Z', c.roof[1], 1]], 15, 6],
  hat: c => [[['M4 23Q9.5 20.5 11 13.5Q12.5 7 17.5 7Q21 7 23 10.5Q19 9.8 19 13Q19.5 19.5 26 23Q15 25 4 23Z', c.roof[1], 1], ['M9.3 19Q15 20.8 20.6 19L21.8 21.2Q15 23 8.2 21.2Z', c.trim, 0]], 23, 10.5],
  swirl: c => [[['M5 23Q2.5 18 7.5 17.5H22.5Q27.5 18 25 23Q15 25 5 23Z', c.roof[1], 1], ['M8.5 18Q6.5 13.5 11 13H19Q23.5 13.5 21.5 18Q15 19.5 8.5 18Z', c.roof[2], 1], ['M11.5 13.3Q11 9.5 15.5 6.5Q19.5 9.5 18.5 13.3Q15 14.5 11.5 13.3Z', c.roof[1], 1]], 15.3, 7],
  mushroom: c => [[['M4 22.5C3.5 5 26.5 5 26 22.5Q15 25.5 4 22.5Z', c.roof[1], 1], ['M15 11.2A2.2 2.2 0 0 1 15 15.6A2.2 2.2 0 0 1 15 11.2ZM9.2 16A2 2 0 0 1 9.2 20A2 2 0 0 1 9.2 16ZM20.8 16A2 2 0 0 1 20.8 20A2 2 0 0 1 20.8 16Z', '#fff6de', 0]], 15, 9.5],
};
const ball = (x, y, r) => `M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}A${r} ${r} 0 0 1 ${x} ${y - r}Z`;
const TIP_ICON = {
  flag: (x, y, c) => [[`M${x - .5} ${y + .5}V${y - 6}L${x + 6} ${y - 4}L${x + .5} ${y - 2}V${y + .5}Z`, c.more, 1]],
  star: (x, y) => [[starAt(x, y - 1.6, 4), '#ffd45e', 1]],
  moon: (x, y) => [[`M${x + 1} ${y - 6}A3.4 3.4 0 1 0 ${x + 3} ${y - .6}A3 3 0 0 1 ${x + 1} ${y - 6}Z`, '#ffe08f', 1]],
  ball: (x, y, c) => [[ball(x, y - 1.6, 2.2), c.trim, 1]],
};
export function iconOf(look) {
  const { shaft, room, roof, tip, color } = partsOf(look), [top, x, y] = ROOF_ICON[roof](color), inside = ROOM_ICON[room](color), end = TIP_ICON[tip](x, y, color);
  return [...SHAFT_ICON[shaft](color), ['M12.4 47V42A2.6 2.6 0 0 1 17.6 42V47Z', DOOR_ICON, 0], ['M13.4 37.5V35A1.6 1.6 0 0 1 16.6 35V37.5Z', LIT_ICON, 0], ...(room === 'battlements' ? [...end, ...top, ...inside] : [...inside, ...end, ...top])];
}
