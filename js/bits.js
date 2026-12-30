// The little things that fly, drip, bubble and glint when something at home is tapped: what comes off each
// thing, and the pot's big bubbles, which float about until they're popped. Only play: nothing here is ever needed, and nothing is lost by it.
import * as T from 'three';
import { F, picture, place } from './diorama.js';
import { BEAT, TUNE } from './tune.js';
import { BOUQUET } from './things.js';

const art = (inside, w = 5) => `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="-30 -30 60 60"><g stroke="#fffaf4" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${inside}</g></svg>`;
/* White ones take a color. */
const SHAPES = {
  spark: art('<path d="M0 -25Q3 -3 25 0Q3 3 0 25Q-3 3 -25 0Q-3 -3 0 -25Z" fill="#fff" stroke="none"/>'),
  scrap: art('<path d="M-12 -9L10 -13L13 8L-9 12Z" fill="#fff" stroke="none"/>'),
  note: art('<path d="M-6 13V-19L15 -23V7" fill="none" stroke-width="13"/><circle cx="-12" cy="14" r="11" fill="#fffaf4" stroke="none"/><circle cx="9" cy="8" r="11" fill="#fffaf4" stroke="none"/><path d="M-6 13V-19L15 -23V7" fill="none" stroke="#5b3d7e" stroke-width="6"/><circle cx="-12" cy="14" r="7.5" fill="#5b3d7e" stroke="none"/><circle cx="9" cy="8" r="7.5" fill="#5b3d7e" stroke="none"/>'),
  bubble: art('<circle r="20" fill="#a8e06a" opacity=".9" stroke-width="4"/><path d="M-10 -5Q-8 -12 -1 -13" fill="none" stroke-width="4"/>'),
  drop: art('<path d="M0 -20Q17 4 14 11Q10 21 0 21Q-10 21 -14 11Q-17 4 0 -20Z" fill="#5aa9ea" stroke-width="3"/>'),
  float: `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="-30 -30 60 60"><defs><radialGradient id="g" cx=".4" cy=".35"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".7" stop-color="#d9f5c8" stop-opacity=".28"/><stop offset="1" stop-color="#c8a8f0" stop-opacity=".75"/></radialGradient></defs><circle r="27" fill="url(#g)" stroke="#fff" stroke-width="2" stroke-opacity=".9"/><path d="M-18 -7Q-15 -18 -4 -20" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><circle cx="15" cy="14" r="3" fill="#fff" opacity=".8"/></svg>`,
  leaf: art('<path d="M-20 10Q-14 -18 20 -14Q16 16 -20 10Z" fill="#5fbd7a" stroke-width="3"/>'),
  petal: art('<path d="M-16 6Q-10 -16 14 -10Q14 14 -16 6Z" fill="#fff" stroke-width="3"/>'),
  sleep: art('<path d="M-14 -16H14L-14 16H14" fill="none" stroke-width="16"/><path d="M-14 -16H14L-14 16H14" fill="none" stroke="#5b3d7e" stroke-width="8"/>'),
  heart: art('<path d="M0 20Q-26 0 -20 -13Q-10 -24 0 -10Q10 -24 20 -13Q26 0 0 20Z" fill="#e8557a" stroke-width="4"/>'),
  puff: art('<circle cx="-8" cy="4" r="12" fill="#fff" stroke="none"/><circle cx="8" cy="5" r="10" fill="#fff" stroke="none"/><circle cx="1" cy="-7" r="12" fill="#fff" stroke="none"/>'),
  wind: art('<path d="M-26 6Q-4 -6 12 0Q24 6 18 -10Q12 -18 6 -10" fill="none" stroke-width="6"/>'),
};
const maps = {};
export const ready = Promise.all(Object.entries(SHAPES).map(async ([k, svg]) => { maps[k] = (await picture('bit ' + k, svg, 60, 60, 20, { x: 0, y: 0 })).children[0].material.map; }));

let live = [], to = null, floats = [];
/* The pot's bubbles: each drifts up out of the pot and then around the room, some with something in them. */
function float(x, y, wait) {
  if (floats.length > 15) return;
  const sprite = (kind, color) => { const o = new T.Sprite(new T.SpriteMaterial({ map: maps[kind], transparent: true, depthWrite: false, depthTest: false, color })); o.visible = false; to.add(o); return o; };
  const inside = any(['spark', 'heart', 'note', 'petal', null, null]), o = [sprite('float', any(['#ffffff', '#e4ffd2', '#ffe3f4', '#dcecff']))];
  if (inside) o.push(sprite(inside, inside === 'spark' ? '#ffd95e' : inside === 'petal' ? '#f2a7b8' : '#fff'));
  floats.push({ o, inside, x, y, vx: r(-50, 50), vy: r(-150, -90), size: r(66, 132), t: -wait, life: r(11, 17), sway: r(0, 6) });
}
const biggest = b => b.size * Math.min(1, b.t * 1.4);
/** The bubble at a spot on the page, if there's one. */
export const bubbleAt = (x, y) => floats.findLast(b => b.t > .3 && Math.hypot(b.x - x, b.y - y) < biggest(b) / 2 + 12) ?? null;
export function pop(b) {
  floats = floats.filter(o => o !== b); for (const o of b.o) { to.remove(o); o.material.dispose(); }
  some(9, i => { const a = i / 9 * 6.28; fly('bubble', b.x + Math.cos(a) * b.size * .35, b.y + Math.sin(a) * b.size * .35, 12, { vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, g: 160, life: .55, size: r(6, 13) }); });
  if (b.inside) { fly(b.inside, b.x, b.y, 12, { vy: -150, g: 190, life: 1.5, size: 44, spin: r(-3, 3), color: b.inside === 'spark' ? '#ffd95e' : b.inside === 'petal' ? '#f2a7b8' : '#fff' }); sparks(b.x, b.y, 12, 7); }
}
/** The fan's wind. */
export const blow = () => { for (const b of floats) b.vx += r(260, 420); };
/** Starts over in a new room. */
export function clear(group) { for (const b of live) b.o.material.dispose(); for (const b of floats) for (const o of b.o) o.material.dispose(); live = []; floats = []; to = group; }
/** Lets one go from a spot on the page, d away. vx, vy: page pixels a second. g: how hard it falls. */
function fly(kind, x, y, d, { vx = 0, vy = -60, g = 0, life = 1.2, size = 26, spin = 0, wait = 0, color = '#fff', grow = 0, sway = 0 } = {}) {
  if (!maps[kind] || live.length > 220) return;
  const o = new T.Sprite(new T.SpriteMaterial({ map: maps[kind], transparent: true, depthWrite: false, color, opacity: 0 }));
  o.renderOrder = -d + .8; o.visible = false; to.add(o); live.push({ o, x, y, d, vx, vy, g, life, size: size * 1.4, spin, grow, sway, t: -wait });
}
export function tick(dt) {
  for (const b of floats) for (const o of floats) { const x = b.x - o.x, y = b.y - o.y, d = Math.hypot(x, y); if (d && d < 170) { b.vx += x / d * (170 - d) * dt * 3; b.vy += y / d * (170 - d) * dt * 1.5; } }  // they keep apart
  for (const b of floats) {
    b.t += dt; if (b.t < 0) continue;
    if (b.t > b.life) { pop(b); continue; }
    b.vy += ((b.y > 330 ? -46 : b.y < 150 ? 26 : Math.sin(b.t * .7 + b.sway) * 22) - b.vy) * dt * .8; b.vx += (Math.sin(b.t * .45 + b.sway * 2) * 46 - b.vx) * dt * .7;
    b.x += b.vx * dt; b.y += b.vy * dt; const e = b.size / 2; if (b.x < e) { b.x = e; b.vx = Math.abs(b.vx); } if (b.x > 1180 - e) { b.x = 1180 - e; b.vx = -Math.abs(b.vx); }
    b.o.forEach((o, i) => { const s = biggest(b) * (i ? .4 : 1) * 12 / F, q = Math.sin(b.t * 3 + b.sway) * .05; o.visible = true; o.renderOrder = 3 + i * .1; o.position.copy(place(b.x, b.y, 12)); o.scale.set(s * (1 + q), s * (1 - q), 1); if (i) o.material.rotation = Math.sin(b.t) * .4; });
  }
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
  vase: (at, d, s, t, n) => { const all = n % (BOUQUET + 1) === BOUQUET; some(all ? 44 : 6, i => fly('petal', ...at(r(all ? 0 : 34, all ? 140 : 108), r(all ? -60 : 0, 54)), d, { vx: r(-50, 50) * (all ? 3 : 1), vy: r(-80, -20) * (all ? 2.4 : 1), g: 110, life: all ? 2.8 : 1.9, size: r(14, 22), spin: r(-4, 4), color: any(PETALS), wait: all ? i * .008 : i * .06, sway: 8 })); },   // all of them, once it's full
  chair: (at, d, s, t) => some(6, i => fly('puff', ...at(i % 2 ? 126 : 24, t.h - 6), d, { vx: (i % 2 ? 1 : -1) * r(30, 80), vy: r(-30, -8), life: .8, size: r(16, 26), color: '#e7d6bd', wait: i * .1, grow: .8 })),
  bench: (at, d, s, t) => some(7, i => fly('heart', ...at(50 + i * 25, 40), d, { vx: r(-20, 20), vy: r(-110, -60), life: 1.3, size: r(16, 26), wait: i * .07, sway: 7 })),
  star: () => some(4, j => { const y0 = r(60, 260), x0 = r(-60, 260); some(16, i => fly('spark', x0 + i * 62, y0 + i * i * 1.1, 14, { vx: 40, vy: 20, life: .75, size: i % 3 ? r(9, 18) : 34, spin: 2, color: any(GOLDS), wait: j * .55 + i * .035 })); }),
  moon: (at, d) => some(8, i => fly('spark', ...at(r(0, 150), r(30, 180)), d, { vy: r(-30, -8), life: r(.9, 1.7), size: r(14, 30), color: any(['#fff1c4', '#d9d2ff']), wait: i * .12 })),
  flag: () => some(90, () => fly('scrap', r(0, 1180), r(-40, 10), 13, { vx: r(-40, 40), vy: r(60, 190), g: 60, life: r(2.4, 3.6), size: r(12, 22), spin: r(-7, 7), sway: 14, color: any(PARTY), wait: r(0, 1.3) })),
  desk: (at, d, s, t, n) => { const i = n % 4; fly(['spark', 'note', 'heart', 'leaf'][i], ...at(i === 3 ? 167 : 65, i === 3 ? 58 : 66 + i * 30), d, { vy: -190, vx: r(-20, 20), g: 210, life: 1.4, size: 40, spin: r(-1, 1), wait: .22, color: i ? '#fff' : '#ffd95e' }); },
  table: (at, d) => some(4, i => fly('puff', ...at(i % 2 ? 210 : 40, 146), d, { vx: (i % 2 ? 1 : -1) * r(30, 70), vy: -16, life: .7, size: 20, color: '#e7d6bd', wait: i * .08, grow: .8 })),
  jug: (at, d) => some(16, i => fly('drop', ...at(6, 6), d, { vx: r(-70, -30), vy: r(-20, 10), g: 480, life: .95, size: r(12, 19), wait: .3 + i * .04 })),
  pot: (at, d) => { some(9, i => fly('bubble', ...at(r(45, 145), 46), d, { vx: r(-14, 14), vy: r(-130, -60), life: r(.8, 1.5), size: r(10, 24), wait: i * .07, sway: 10 })); some(5, i => float(...at(r(60, 130), 30), i * .3)); },
  harp: (at, d, s, t, n) => TUNE[n % TUNE.length].forEach((string, i) => fly('note', ...at(52 + string * 14, 40), d, { vx: r(-50, 80), vy: r(-150, -90), life: 1.7, size: 36, wait: i * BEAT, sway: 12 })),
  fan: (at, d) => some(7, i => fly('wind', ...at(r(20, 210), r(20, 80)), d, { vx: r(170, 300), vy: r(-10, 60), life: 1.1, size: r(28, 46), wait: i * .13, sway: 5 })),
  clock: (at, d) => sparks(...at(60, 84), d, 8, GOLDS, 1.4),
  drum: (at, d) => some(3, i => fly('note', ...at(85, 30), d, { vx: r(-70, 70), vy: -110, life: 1.2, size: 30, wait: i * .2 })),
  pet: (at, d, s, t) => some(3, i => fly('heart', ...at(t.w / 2 + r(-30, 30), 20), d, { vx: r(-20, 20), vy: -80, life: 1.3, size: 26, wait: i * .15, sway: 8 })),
};
OFF.kite = OFF.fan; OFF.ball = OFF.table;
/** Lets go of whatever comes off a thing. */
export function burst(what, ...more) { (OFF[what] ?? OFF.pet)(...more); }

