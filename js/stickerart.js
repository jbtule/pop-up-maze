// What each sticker looks like: a round paper one with a white edge, like the cottage's things.
import { TREASURES } from './treasure.js';
import { kindOf } from './gifts.js';
import { colorOf } from './trinket.js';
import { crownSvg } from './crowns.js';
import { gemSvg } from './gem.js';
import { ringSvg } from './rings.js';
import { fishSvg } from './fish.js';
import { wandSvg } from './wands.js';
import { cupSvg } from './cups.js';
import { TOWERS, towerArt } from './towers.js';
import { INFINITY } from './words.js';

const INK = '#38225e', GOLD = '#f7c230';
const shape = (d, fill, more = '') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="3"/>`;
const starAt = (x, y, r, fill = GOLD) => shape(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, d = i % 2 ? r * .47 : r; return `${i ? 'L' : 'M'}${(x + Math.sin(a) * d).toFixed(1)} ${(y - Math.cos(a) * d).toFixed(1)}`; }).join('') + 'Z', fill);
/** One of a kind of treasure, around 0, 0 and about 30 across. */
const GEM = {
  gem: c => gemSvg(c, 16.5, INK, 3),
  egg: c => shape('M0 -17C8 -17 13 -4 13 3A13 13 0 0 1 -13 3C-13 -4 -8 -17 0 -17Z', c),
  cup: (c, how) => cupSvg(how, 0, 0, 17, INK, 2.4),
  coin: c => dot(0, 0, 15, c) + `<circle r="8" fill="none" stroke="${INK}" stroke-width="2.4"/>`,
  ring: (c, how) => ringSvg(how, 0, 0, 17.5, INK, 2.4),
  wand: (c, how) => wandSvg(how, 0, 0, 18, INK, 2.4),
  fish: (c, how) => fishSvg(how, 0, 0, 18, INK, 2.4),
  crown: (c, how) => crownSvg(how, 0, 0, 18, INK, 2.6),
};
const many = kind => TREASURES.filter(t => kindOf(t) === kind).map((t, i) => `<g transform="translate(${[60, 40, 80][i]} ${[42, 76, 76][i]})">${GEM[kind](colorOf(t), t.split(' ')[0])}</g>`).join('');
const scroll = inside => shape('M28 34H92V86H28Z', '#fdf1d0') + shape('M23 29H97V39H23Z', '#e3c084') + shape('M23 81H97V91H23Z', '#e3c084') + inside;
const number = n => scroll(`<text x="60" y="73" text-anchor="middle" font-family="Nunito,ui-rounded,system-ui,sans-serif" font-weight="800" font-size="36" fill="${INK}">${n}</text>`);
const forever = n => scroll(`<path d="M60 48C55.5 41 49 43 49 48S55.5 55 60 48S71 41 71 48S64.5 55 60 48Z" fill="none" stroke="#7b4fc0" stroke-width="3.5"/><text x="60" y="77" text-anchor="middle" font-family="Nunito,ui-rounded,system-ui,sans-serif" font-weight="800" font-size="25" fill="${INK}">${n}</text>`);
/** A level's own tower (js/towers.js). */
const tower = n => { const { top } = TOWERS[n - 1], k = 76 / (47 - top); return `<g transform="translate(${60 - 15 * k} ${60 - (47 + top) / 2 * k}) scale(${k})">${towerArt(n, INK, 3 / k)}</g>`; };
/* For the cottage's things: the cottage, some of what's in it, and more than it can hold. */
const house = (y, roof) => shape(`M34 ${y}H86V${y + 38}H34Z`, '#fbe3bd') + (roof ? shape(`M24 ${y + 3}L60 ${y - 31}L96 ${y + 3}Z`, '#d9694f') : '') + shape(`M43 ${y + 38}V${y + 23}A8 8 0 0 1 59 ${y + 23}V${y + 38}Z`, '#8a5a3a') + shape(`M66 ${y + 13}H79V${y + 26}H66Z`, '#ffd75e');
const lamp = (x, y) => shape(`M${x} ${y}V${y + 45}M${x - 9} ${y + 45}H${x + 9}`, 'none') + shape(`M${x - 8} ${y - 16}H${x + 8}L${x + 14} ${y + 3}H${x - 14}Z`, '#ffd75e');
const chair = shape('M50 82V90M78 82V90', 'none') + shape('M50 40Q64 31 78 40V68H50Z', '#d8483c') + shape('M43 57Q50 53 51 64H77Q78 53 85 57V83H43Z', '#e8776a');
const pot = shape('M96 71C96 58 100 54 104 50C106 58 104 64 98 71M94 71C93 60 90 56 85 54C85 62 88 67 92 71', '#6fb868') + shape('M86 71H102L99 89H89Z', '#c9764a');
const burst = shape('M60 57V38M53 57L44 42M67 57L76 42', 'none') + starAt(60, 28, 13) + shape('M33 24A12 12 0 1 0 45 40A10 10 0 0 1 33 24Z', '#ffe9a0') + dot(83, 43, 3.6, '#c9764a') + shape('M70 41Q74 37 74 31Q75 21 83 20Q91 21 92 31Q92 37 96 41Z', GOLD);
const heart = 'M60 94C22 68 24 34 44 32C54 31 60 41 60 45C60 41 66 31 76 32C96 34 98 68 60 94Z';
const ART = {
  map1: ['#8fd0c0', () => scroll(`<path d="M37 74V48H58V66H72V48H83" fill="none" stroke="#d8483c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`)],
  map5: ['#f3a78f', () => number(5)], map10: ['#a9b8f0', () => number(10)], map25: ['#d9a7e6', () => number(25)],
  star: ['#4a3f96', () => starAt(60, 62, 38)],
  traps: ['#ffdf9a', () => shape(heart, '#e8574a') + `<g transform="rotate(-24 60 62)">${shape('M40 54H80V70H40Z', '#fbe3bd')}${[52, 60, 68].map(x => `<circle cx="${x}" cy="62" r="1.8" fill="${INK}"/>`).join('')}</g>`],
  gem: ['#cfe3ff', () => many('gem')], egg: ['#d6efc4', () => many('egg')], cup: ['#ffe3b0', () => many('cup')], coin: ['#bfe6e2', () => many('coin')],
  ring: ['#f7cfe0', () => many('ring')], wand: ['#c9c2f2', () => many('wand')], fish: ['#a8dcec', () => many('fish')], crown: ['#f5b9a8', () => many('crown')],
  forever1: ['#6a5fc4', () => `<g transform="translate(35.4 19) scale(1.64)">${towerArt(INFINITY, INK, 1.8)}</g>`], ...Object.fromEntries([[5, '#f3a78f'], [10, '#a9b8f0'], [25, '#d9a7e6']].map(([n, c]) => ['forever' + n, [c, () => forever(n)]])),
  cozy5: ['#b9e0c0', () => house(56, true)], cozy10: ['#ffd0b8', () => `<g transform="translate(8.4 8) scale(.84)">${shape('M18 90Q60 82 106 90Q60 101 18 90Z', '#6f8fd6') + lamp(31, 44) + chair + pot}</g>`], cozyall: ['#8f7fd8', () => burst + house(58, false)],
  hard2: ['#ffd98f', () => tower(2)], hard3: ['#f3a78f', () => tower(3)], hard4: ['#8fd0f0', () => tower(4)],
};
/** Its picture. have: whether it's theirs, or only an outline of it. */
export function pictureOfSticker(id, have = true) {
  const [ground, art] = ART[id], inside = art();
  const all = have ? `<circle cx="60" cy="60" r="57" fill="#fffaf0"/><circle cx="60" cy="60" r="50" fill="${ground}"/>${inside}`
    : `<circle cx="60" cy="60" r="55" fill="#f3dfb0" stroke="#a98754" stroke-width="3" stroke-dasharray="7 7"/>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${all}${have ? '' : `<g class="todo">${inside}</g>`}</svg>`;
}
