// What each sticker looks like: a round paper one with a white edge, like the cottage's things.
import { TREASURES } from './treasure.js';
import { kindOf } from './gifts.js';
import { colorOf } from './trinket.js';
import { crownSvg } from './crowns.js';
import { TOWERS, towerArt } from './towers.js';
import { INFINITY } from './words.js';

const INK = '#38225e', GOLD = '#f7c230';
const shape = (d, fill, more = '') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="3"/>`;
const starAt = (x, y, r, fill = GOLD) => shape(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, d = i % 2 ? r * .47 : r; return `${i ? 'L' : 'M'}${(x + Math.sin(a) * d).toFixed(1)} ${(y - Math.cos(a) * d).toFixed(1)}`; }).join('') + 'Z', fill);
/** One of a kind of treasure, around 0, 0 and about 30 across. */
const GEM = {
  gem: c => shape('M-15 -4L-8 -14H8L15 -4L0 16Z', c) + shape('M-15 -4H15', 'none'),
  egg: c => shape('M0 -17C8 -17 13 -4 13 3A13 13 0 0 1 -13 3C-13 -4 -8 -17 0 -17Z', c),
  cup: c => shape('M-13 -14H13Q12 4 3 6V11H9V16H-9V11H-3V6Q-12 4 -13 -14Z', c),
  coin: c => dot(0, 0, 15, c) + `<circle r="8" fill="none" stroke="${INK}" stroke-width="2.4"/>`,
  ring: c => `<circle cy="5" r="10" fill="none" stroke="${INK}" stroke-width="9"/><circle cy="5" r="10" fill="none" stroke="${GOLD}" stroke-width="4"/>` + shape('M-6 -11L0 -18L6 -11L0 -4Z', c),
  wand: c => shape('M-13 13L-9 17L8 -3L4 -7Z', c) + starAt(7, -8, 10, '#fff1b8'),
  fish: c => shape('M6 0L17 -10V10Z', c) + shape('M-17 0Q-5 -15 9 0Q-5 15 -17 0Z', c) + `<circle cx="-8" cy="-2" r="2" fill="${INK}"/>`,
  crown: (c, how) => crownSvg(how, 0, 0, 18, INK, 2.6),
};
const many = kind => TREASURES.filter(t => kindOf(t) === kind).map((t, i) => `<g transform="translate(${[60, 40, 80][i]} ${[42, 76, 76][i]})">${GEM[kind](colorOf(t), t.split(' ')[0])}</g>`).join('');
const scroll = inside => shape('M28 34H92V86H28Z', '#fdf1d0') + shape('M23 29H97V39H23Z', '#e3c084') + shape('M23 81H97V91H23Z', '#e3c084') + inside;
const number = n => scroll(`<text x="60" y="73" text-anchor="middle" font-family="Nunito,ui-rounded,system-ui,sans-serif" font-weight="800" font-size="36" fill="${INK}">${n}</text>`);
const forever = n => scroll(`<path d="M60 48C55.5 41 49 43 49 48S55.5 55 60 48S71 41 71 48S64.5 55 60 48Z" fill="none" stroke="#7b4fc0" stroke-width="3.5"/><text x="60" y="77" text-anchor="middle" font-family="Nunito,ui-rounded,system-ui,sans-serif" font-weight="800" font-size="25" fill="${INK}">${n}</text>`);
/** A level's own tower (js/towers.js). */
const tower = n => { const { top } = TOWERS[n - 1], k = 76 / (47 - top); return `<g transform="translate(${60 - 15 * k} ${60 - (47 + top) / 2 * k}) scale(${k})">${towerArt(n, INK, 3 / k)}</g>`; };
const heart = 'M60 94C22 68 24 34 44 32C54 31 60 41 60 45C60 41 66 31 76 32C96 34 98 68 60 94Z';
const ART = {
  map1: ['#8fd0c0', () => scroll(`<path d="M37 74V48H58V66H72V48H83" fill="none" stroke="#d8483c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`)],
  map5: ['#f3a78f', () => number(5)], map10: ['#a9b8f0', () => number(10)], map25: ['#d9a7e6', () => number(25)],
  star: ['#4a3f96', () => starAt(60, 62, 38)],
  traps: ['#ffdf9a', () => shape(heart, '#e8574a') + `<g transform="rotate(-24 60 62)">${shape('M40 54H80V70H40Z', '#fbe3bd')}${[52, 60, 68].map(x => `<circle cx="${x}" cy="62" r="1.8" fill="${INK}"/>`).join('')}</g>`],
  gem: ['#cfe3ff', () => many('gem')], egg: ['#d6efc4', () => many('egg')], cup: ['#ffe3b0', () => many('cup')], coin: ['#bfe6e2', () => many('coin')],
  ring: ['#f7cfe0', () => many('ring')], wand: ['#c9c2f2', () => many('wand')], fish: ['#a8dcec', () => many('fish')], crown: ['#f5b9a8', () => many('crown')],
  forever1: ['#6a5fc4', () => `<g transform="translate(35.4 19) scale(1.64)">${towerArt(INFINITY, INK, 1.8)}</g>`], ...Object.fromEntries([[5, '#f3a78f'], [10, '#a9b8f0'], [25, '#d9a7e6']].map(([n, c]) => ['forever' + n, [c, () => forever(n)]])),
  hard2: ['#ffd98f', () => tower(2)], hard3: ['#f3a78f', () => tower(3)], hard4: ['#8fd0f0', () => tower(4)],
};
/** Its picture. have: whether it's theirs, or only an outline of it. */
export function pictureOfSticker(id, have = true) {
  const [ground, art] = ART[id], inside = art();
  const all = have ? `<circle cx="60" cy="60" r="57" fill="#fffaf0"/><circle cx="60" cy="60" r="50" fill="${ground}"/>${inside}`
    : `<circle cx="60" cy="60" r="55" fill="#f3dfb0" stroke="#a98754" stroke-width="3" stroke-dasharray="7 7"/>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${all}${have ? '' : `<g class="todo">${inside}</g>`}</svg>`;
}
