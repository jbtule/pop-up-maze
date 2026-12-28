// The little things that fly, drip, bubble and glint when something at home is tapped: what comes off each thing, and
// how a place shows off its treasure. Only play: nothing here is ever needed, and nothing is lost by it.
import * as T from 'three';
import { F, picture, place } from './diorama.js';

const art = (inside, w = 5) => `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="-30 -30 60 60"><g stroke="#fffaf4" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${inside}</g></svg>`;
/* White ones take a color. */
const SHAPES = {
  spark: art('<path d="M0 -25Q3 -3 25 0Q3 3 0 25Q-3 3 -25 0Q-3 -3 0 -25Z" fill="#fff" stroke="none"/>'),
  scrap: art('<path d="M-12 -9L10 -13L13 8L-9 12Z" fill="#fff" stroke="none"/>'),
  note: art('<path d="M-6 13V-19L15 -23V7" fill="none" stroke-width="13"/><circle cx="-12" cy="14" r="11" fill="#fffaf4" stroke="none"/><circle cx="9" cy="8" r="11" fill="#fffaf4" stroke="none"/><path d="M-6 13V-19L15 -23V7" fill="none" stroke="#5b3d7e" stroke-width="6"/><circle cx="-12" cy="14" r="7.5" fill="#5b3d7e" stroke="none"/><circle cx="9" cy="8" r="7.5" fill="#5b3d7e" stroke="none"/>'),
  bubble: art('<circle r="20" fill="#a8e06a" opacity=".9" stroke-width="4"/><path d="M-10 -5Q-8 -12 -1 -13" fill="none" stroke-width="4"/>'),
  drop: art('<path d="M0 -20Q17 4 14 11Q10 21 0 21Q-10 21 -14 11Q-17 4 0 -20Z" fill="#5aa9ea" stroke-width="3"/>'),
  leaf: art('<path d="M-20 10Q-14 -18 20 -14Q16 16 -20 10Z" fill="#5fbd7a" stroke-width="3"/>'),
  petal: art('<path d="M-16 6Q-10 -16 14 -10Q14 14 -16 6Z" fill="#fff" stroke-width="3"/>'),
  sleep: art('<path d="M-14 -16H14L-14 16H14" fill="none" stroke-width="16"/><path d="M-14 -16H14L-14 16H14" fill="none" stroke="#5b3d7e" stroke-width="8"/>'),
  heart: art('<path d="M0 20Q-26 0 -20 -13Q-10 -24 0 -10Q10 -24 20 -13Q26 0 0 20Z" fill="#e8557a" stroke-width="4"/>'),
  puff: art('<circle cx="-8" cy="4" r="12" fill="#fff" stroke="none"/><circle cx="8" cy="5" r="10" fill="#fff" stroke="none"/><circle cx="1" cy="-7" r="12" fill="#fff" stroke="none"/>'),
  wind: art('<path d="M-26 6Q-4 -6 12 0Q24 6 18 -10Q12 -18 6 -10" fill="none" stroke-width="6"/>'),
};
const maps = {};
export const ready = Promise.all(Object.entries(SHAPES).map(async ([k, svg]) => { maps[k] = (await picture('bit ' + k, svg, 60, 60, 20, { x: 0, y: 0 })).children[0].material.map; }));

let live = [], to = null;
/** Starts over in a new room. */
export function clear(group) { for (const b of live) b.o.material.dispose(); live = []; to = group; }
/** Lets one go from a spot on the page, d away. vx, vy: page pixels a second. g: how hard it falls. */
function fly(kind, x, y, d, { vx = 0, vy = -60, g = 0, life = 1.2, size = 26, spin = 0, wait = 0, color = '#fff', grow = 0, sway = 0 } = {}) {
  if (!maps[kind] || live.length > 120) return;
  const o = new T.Sprite(new T.SpriteMaterial({ map: maps[kind], transparent: true, depthWrite: false, color, opacity: 0 }));
  o.renderOrder = -d + .8; o.visible = false; to.add(o); live.push({ o, x, y, d, vx, vy, g, life, size: size * 1.4, spin, grow, sway, t: -wait });
}
export function tick(dt) {
  live = live.filter(b => {
    b.t += dt;
    if (b.t < 0) return true;
    if (b.t > b.life) { to.remove(b.o); b.o.material.dispose(); return false; }
    b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    const k = b.t / b.life; b.o.visible = true; b.o.position.copy(place(b.x + Math.sin(b.t * 5 + b.spin) * b.sway, b.y, b.d - .5));
    b.o.scale.setScalar(b.size * (1 + b.grow * k) * Math.min(1, b.t * 9) * b.d / F); b.o.material.rotation = b.spin * b.t; b.o.material.opacity = Math.min(1, (1 - k) * 2.5);
    return true;
  });
}
const r = (a, b) => a + Math.random() * (b - a), some = (n, f) => { for (let i = 0; i < n; i++) f(i); }, any = list => list[Math.floor(Math.random() * list.length)];
const GOLDS = ['#ffd95e', '#fff3b0', '#ffb84a'], PARTY = ['#d6453f', '#3f7fd0', '#3f9a5b', '#eab63a', '#8b5fb0'], PETALS = ['#f2a7b8', '#ffe08a', '#c9a4e8'];
/** A burst of sparks at a spot. */
export const sparks = (x, y, d, n = 7, colors = GOLDS, wait = 0) => some(n, i => { const a = i / n * 6.28 + r(-.3, .3), v = r(70, 170); fly('spark', x, y, d, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 60, life: r(.5, 1), size: r(12, 28), spin: r(-3, 3), color: any(colors), wait }); });
/* What comes off each thing. at: a spot in its own picture, as a spot in the room. s: its size. n: how many times it's been tapped. */
const OFF = {
  rug: (at, d, s, t) => some(9, i => fly('spark', ...at(20 + i * 27, 60), d, { vy: r(-20, 50), life: r(.8, 1.4), size: r(12, 24), color: any(GOLDS), wait: i * .07 })),
  lamp: (at, d, s, t, n, lit) => lit && sparks(...at(60, 50), d, 6),
  candle: (at, d, s, t, n, lit) => (lit ? sparks(...at(55, 34), d, 5) : some(3, i => fly('puff', ...at(55, 20), d, { vx: r(-12, 12), vy: -50, life: 1.2, size: 16, grow: 1.4, color: '#cfc9dc', wait: i * .14, sway: 6 }))),
  bed: (at, d) => some(3, i => fly('sleep', ...at(82, 60), d, { vx: 26, vy: -58, life: 1.9, size: 22 + i * 8, wait: i * .4, sway: 9 })),
  bell: (at, d) => some(4, i => fly('note', ...at(65, 60), d, { vx: (i % 2 ? 1 : -1) * r(40, 90), vy: r(-120, -60), life: 1.3, size: 30, wait: i * .16, sway: 6 })),
  plant: (at, d) => some(6, i => fly('leaf', ...at(r(30, 120), r(20, 90)), d, { vx: r(-60, 60), vy: r(-90, -30), g: 170, life: 1.6, size: r(16, 24), spin: r(-4, 4), wait: .2 + i * .06 })),
  vase: (at, d) => some(8, i => fly('petal', ...at(any([34, 70, 108]), r(24, 54)), d, { vx: r(-50, 50), vy: r(-80, -20), g: 110, life: 1.9, size: r(14, 22), spin: r(-4, 4), color: any(PETALS), wait: i * .06, sway: 8 })),
  chair: (at, d, s, t) => some(6, i => fly('puff', ...at(i % 2 ? 126 : 24, t.h - 6), d, { vx: (i % 2 ? 1 : -1) * r(30, 80), vy: r(-30, -8), life: .8, size: r(16, 26), color: '#e7d6bd', wait: i * .1, grow: .8 })),
  bench: (at, d, s, t) => some(7, i => fly('heart', ...at(50 + i * 25, 40), d, { vx: r(-20, 20), vy: r(-110, -60), life: 1.3, size: r(16, 26), wait: i * .07, sway: 7 })),
  star: (at, d) => some(3, i => sparks(...at(75, 112), d, 7, GOLDS, i * .3)),
  moon: (at, d) => some(8, i => fly('spark', ...at(r(0, 150), r(30, 180)), d, { vy: r(-30, -8), life: r(.9, 1.7), size: r(14, 30), color: any(['#fff1c4', '#d9d2ff']), wait: i * .12 })),
  flag: (at, d) => some(16, i => fly('scrap', ...at(r(20, 120), 40), d, { vx: r(-110, 110), vy: r(-170, -50), g: 240, life: 1.9, size: r(11, 19), spin: r(-7, 7), color: any(PARTY), wait: r(0, .25) })),
  desk: (at, d, s, t, n) => { const i = n % 4; fly(['spark', 'note', 'heart', 'leaf'][i], ...at(i === 3 ? 167 : 65, i === 3 ? 58 : 66 + i * 30), d, { vy: -190, vx: r(-20, 20), g: 210, life: 1.4, size: 40, spin: r(-1, 1), wait: .22, color: i ? '#fff' : '#ffd95e' }); },
  table: (at, d) => some(4, i => fly('puff', ...at(i % 2 ? 210 : 40, 146), d, { vx: (i % 2 ? 1 : -1) * r(30, 70), vy: -16, life: .7, size: 20, color: '#e7d6bd', wait: i * .08, grow: .8 })),
  jug: (at, d) => some(16, i => fly('drop', ...at(6, 6), d, { vx: r(-70, -30), vy: r(-20, 10), g: 480, life: .95, size: r(12, 19), wait: .3 + i * .04 })),
  pot: (at, d) => some(12, i => fly('bubble', ...at(r(45, 145), 46), d, { vx: r(-14, 14), vy: r(-130, -60), life: r(1, 2), size: r(14, 36), wait: i * .09, sway: 10 })),
  harp: (at, d, s, t, n, lit, string) => some(2, i => fly('note', ...at(52 + string * 14, 60), d, { vx: r(-40, 60), vy: r(-120, -70), life: 1.4, size: 32, wait: i * .12, sway: 9 })),
  fan: (at, d) => some(7, i => fly('wind', ...at(r(20, 210), r(20, 80)), d, { vx: r(170, 300), vy: r(-10, 60), life: 1.1, size: r(28, 46), wait: i * .13, sway: 5 })),
  clock: (at, d) => sparks(...at(60, 84), d, 8, GOLDS, 1.4),
  drum: (at, d) => some(3, i => fly('note', ...at(85, 30), d, { vx: r(-70, 70), vy: -110, life: 1.2, size: 30, wait: i * .2 })),
  pet: (at, d, s, t) => some(3, i => fly('heart', ...at(t.w / 2 + r(-30, 30), 20), d, { vx: r(-20, 20), vy: -80, life: 1.3, size: 26, wait: i * .15, sway: 8 })),
};
OFF.kite = OFF.fan; OFF.ball = OFF.table;
/** Lets go of whatever comes off a thing. string: which harp string. */
export function burst(what, ...more) { (OFF[what] ?? OFF.pet)(...more); }

/* How each kind of treasure shows off, one after another: g it, k from 0 to 1, u a page pixel there. */
const hop = (k, n = 1) => Math.abs(Math.sin(k * Math.PI * n)) * (1 - k * (n > 1 ? .6 : 0)), ease = k => k * k * (3 - 2 * k);
export const SHOW = {
  case: [1.1, (g, k, u) => { g.position.y += hop(k) * 22 * u; g.rotation.y += ease(k) * Math.PI * 2; }],
  nest: [1.2, (g, k, u) => { g.position.y += hop(k, 3) * 9 * u; g.rotation.z += Math.sin(k * Math.PI * 6) * .32 * (1 - k); }],
  shelf: [.9, (g, k, u) => { g.position.y += hop(k, 2) * 16 * u; g.rotation.z += Math.sin(k * Math.PI * 4) * .22 * (1 - k); }],
  chest: [1.1, (g, k, u) => { g.position.y += hop(k) * 110 * u; g.rotation.y += ease(k) * Math.PI * 6; }],
  tree: [1.4, (g, k, u) => { g.rotation.y += ease(k) * Math.PI * 4; g.position.y += hop(k) * 8 * u; }],
  rack: [1.1, (g, k, u) => { g.position.y += hop(k) * 26 * u; g.rotation.z += Math.sin(k * Math.PI * 2) * .5; }],
  pillow: [1.6, (g, k, u) => { g.position.y += Math.sin(k * Math.PI) * 60 * u; g.rotation.y += ease(k) * Math.PI * 2; }],
};
