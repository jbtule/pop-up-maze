// Inside their cottage: one room, seen from the front like a dollhouse. Treasure has its own places, always in the same
// spots, and everything the enchantress gave them is here.
import * as T from 'three';
import { F, aim, backdrop, flat, frameOf, glowAt, picture, place, spring } from './diorama.js';
import { heap } from './heap.js';
import { PLACES, kindOf } from './gifts.js';
import { BOOK, SPOTS, thing } from './things.js';
import { TREASURES } from './treasure.js';
import { trinket } from './trinket.js';
import { towerArt } from './towers.js';

const ROOM = [0, 0, 1180, 820], FLOOR = 588;            // the page is the room; the floor starts here
/** Where each place stands: the middle of its foot. The crowns are in the middle; the shelf and the rack hang on the wall. */
const STAND = { crown: [590, 636, 1], gem: [196, 632, 1], egg: [990, 640, 1], coin: [800, 630, .95], ring: [404, 632, 1], cup: [222, 372, 1], wand: [962, 372, 1] };
const START = [[330, 752], [860, 756], [600, 772], [1090, 716], [470, 712], [730, 706], [180, 720], [960, 712], [400, 790], [780, 794]]; // where decorations go until they're moved
const beam = '#5b3b2a', edge = '#e6d3bd';
const wood = (d, w = 26) => `<path d="${d}" fill="none" stroke="${edge}" stroke-width="${w + 6}"/><path d="${d}" fill="none" stroke="${beam}" stroke-width="${w}"/>`;
const PANES = Array.from({ length: 9 }, (_, i) => `M${420 + i * 44} 90L${420 + i * 44 + 270} 360M${760 - i * 44 + 270} 90L${760 - i * 44} 360`).join('');
const BACK = `<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="620" viewBox="0 0 1180 620"><defs><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ab8c"/><stop offset="1" stop-color="#eed9b6"/></linearGradient><clipPath id="w"><path d="M470 380V200Q470 100 590 100Q710 100 710 200V380Z"/></clipPath></defs>
<rect width="1180" height="620" fill="url(#p)"/>
<path d="M0 500H1180V590H0Z" fill="#a9a3c0"/>${Array.from({ length: 34 }, (_, i) => `<rect x="${(i % 17) * 72 - (i > 16 ? 34 : 4) + (i * 7) % 9}" y="${i > 16 ? 546 : 504}" width="${58 + (i * 5) % 9}" height="37" rx="12" fill="${['#8d88ab', '#b9b4cf', '#9c97b8'][i % 3]}"/>`).join('')}
<g clip-path="url(#w)"><rect x="460" y="90" width="260" height="300" fill="#262a63"/><circle cx="655" cy="172" r="34" fill="#fff1c4"/><path d="M460 330Q540 280 610 310T720 290V390H460Z" fill="#5d5fa8"/><path d="M460 350Q560 316 720 352V390H460Z" fill="#3c7566"/><g stroke="#8a6a4a" stroke-width="3" opacity=".55" fill="none">${PANES}</g></g>
<path d="M470 380V200Q470 100 590 100Q710 100 710 200V380Z" fill="none" stroke="${edge}" stroke-width="24"/><path d="M470 380V200Q470 100 590 100Q710 100 710 200V380Z" fill="none" stroke="${beam}" stroke-width="17"/>${wood('M446 390H734', 18)}
${wood('M13 0V600M1167 0V600')}${wood('M20 210L170 30M1160 210L1010 30', 20)}${wood('M0 26H1180', 34)}${wood('M0 494H1180', 12)}</svg>`;
const BOARDS = `<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="240" viewBox="0 0 1180 240"><rect width="1180" height="240" fill="#8f5f3f"/><path d="M0 0H1180V8H0Z" fill="#5a3826"/>${[34, 74, 122, 178].map((y, i) => `<path d="M0 ${y}H1180" stroke="#6b432b" stroke-width="3"/>${[0, 1, 2, 3].map(j => `<path d="M${(j * 330 + i * 130) % 1180} ${y}V${[74, 122, 178, 240][i]}" stroke="#6b432b" stroke-width="3"/>`).join('')}`).join('')}</svg>`;

export const scene = new T.Scene(), cam = new T.Camera();
backdrop(scene, ['#241f4d', '#2d2759', '#241f4d']);
scene.add(new T.HemisphereLight('#ffffff', '#9a88b0', 1.7)); { const l = new T.DirectionalLight('#fff0cf', 1.5); l.position.set(3, 6, 8); scene.add(l); }
let clock = 0, shown = -9, frame = ROOM, pan = 0, reach = 0, things = [], here = new T.Group(), flames = [], glints = [], fresh = false;
scene.add(here);
const ready = (async () => {
  scene.add(await picture('back', BACK, 1180, 620, 30, { x: 590, y: 620 }), await picture('boards', BOARDS, 1180, 240, 29, { x: 590, y: 824 }));
  for (const x of [330, 850]) flames.push(glowAt(x, 150, 28, 170, .5, scene));
})();

const page = t => `<svg xmlns="http://www.w3.org/2000/svg" width="${t.w + 8}" height="${t.h + 8}" viewBox="-4 -4 ${t.w + 8} ${t.h + 8}">${t.svg}</svg>`;
/** Only its outline, for a place they don't have yet. */
const faint = t => page({ ...t, svg: `<g opacity=".7">${t.svg.replace(/fill="[^"]*"/g, 'fill="none"').replace(/stroke="(?!none)[^"]*"/g, 'stroke="#4a3024"').replace(/stroke-width="[^"]*"/g, 'stroke-width="3" stroke-dasharray="7 7"').replace(/opacity="\.\d+" stroke="none"/g, '')}</g>` });
const GLINT = '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="-30 -30 60 60"><path d="M0 -27Q3 -3 27 0Q3 3 0 27Q-3 3 -27 0Q-3 -3 0 -27Z" fill="#fff3b0" stroke="#f0a92c" stroke-width="2.5" stroke-linejoin="round"/></svg>';
const SMALL = .8;                                         // decorations, next to the places
/** How far back something stands, by where its foot is. Nearer things are drawn over farther ones. */
const depthAt = (y, what) => 27 - Math.max(0, y - 380) / 440 * 7 + (what === 'rug' ? 1.4 : 0);  // a rug lies under the rest

let turn = 0;
/** Whose cottage it is. */
export async function dress({ home, gifts, stickers, level }) {
  const my = ++turn, next = new T.Group(), list = [];
  await ready;
  const have = new Set(gifts.map(g => g.sign)), kept = home.filter(t => have.has(PLACES[kindOf(t)]));
  for (const [kind, sign] of Object.entries(PLACES)) {
    const [x, y, s] = STAND[kind], t = thing(sign), d = depthAt(y), own = have.has(sign);
    const c = await picture((own ? '' : 'faint ') + sign, own ? page(t) : faint(t), t.w + 8, t.h + 8, d, { x, y: y + 4, scale: s });
    next.add(c); if (own) list.push({ o: c, sign, x, y, t, size: s, what: 'place' });
    if (own) TREASURES.filter(n => kindOf(n) === kind).forEach((name, i) => {  // each treasure has its own spot, found or not
      if (!kept.includes(name)) return;
      const [px, py] = SPOTS[t.what][i], g = trinket(name), tall = { gem: 24, egg: 26, cup: 26, coin: 22, ring: 4, wand: 18, crown: 16 }[kind], k = .8;
      g.scale.multiplyScalar(k * d / 20); g.position.copy(place(x + (px - t.w / 2) * s, y + (py - t.h - tall) * s, d - .4)); next.add(g);
    });
  }
  next.add(await picture('view' + level, `<svg xmlns="http://www.w3.org/2000/svg" width="90" height="148" viewBox="0 -1 30 49.3">${towerArt(level, '#efe8f4', 1.3)}</svg>`, 90, 148, 29.9, { x: 548, y: 346 }));  // the tower, out of the window
  const d = depthAt(382), o = await picture('book', page(BOOK), BOOK.w + 8, BOOK.h + 8, d, { x: 652, y: 386, scale: .92 });
  next.add(o); list.push({ o, x: 652, y: 382, t: BOOK, size: .92, what: 'book' });
  const shine = await Promise.all([[592, 316, 1], [704, 306, 1.25], [606, 390, .7]].map(async ([x, y, scale]) => { const g = await picture('glint', GLINT, 60, 60, d - .5, { x, y, scale }); next.add(g); return g.children[0]; }));
  const news = stickers.some(s => !s.seen);
  let i = 0;
  for (const g of gifts) {
    if (Object.values(PLACES).includes(g.sign)) continue;
    const t = thing(g.sign), [x, y] = Number.isFinite(g.x) && Number.isFinite(g.y) ? [g.x, g.y] : START[i % START.length].map((v, j) => v - Math.floor(i / START.length) * (j ? 9 : 34));
    i++;
    const o = await picture(g.sign, page(t), t.w + 8, t.h + 8, depthAt(y, t.what), { x, y: y + 4, scale: t.size * SMALL });
    next.add(o); list.push({ o, sign: g.sign, x, y, free: true, t, size: t.size * SMALL, what: t.what });
  }
  if (my !== turn) return;                               // someone else's by now
  next.add(heap(home.filter(t => !kept.includes(t)), 96, 780, 20, 150));
  scene.remove(here); here = next; scene.add(here); things = list; glints = shine; fresh = news;
}
/** They've looked at their new stickers, so the book stops sparkling. */
export function looked() { fresh = false; }
export function open(calm) { shown = calm ? -9 : clock; }

export function resize(w, h) {
  if (w >= h * .95) { frame = frameOf(ROOM, w, h); reach = 0; return; }
  const k = h * .66 / 820, wide = w / k;                 // on a tall screen the room is wider than the view, and slides
  reach = Math.max(0, (1180 - wide) / 2); pan = Math.max(-reach, Math.min(reach, pan));
  const cx = 590 + pan; frame = [cx - wide / 2, 410 - h / k / 2, cx + wide / 2, 410 + h / k / 2];
}
/** Slides the room along, by a part of the screen's width. */
export function slide(by) { const was = pan; pan = Math.max(-reach, Math.min(reach, pan - by * (frame[2] - frame[0]))); frame[0] += pan - was; frame[2] += pan - was; }

/* ---- moving things and tapping them ---- */
const HANGS = ['kite', 'clock', 'bell', 'star', 'moon'];                  // these can hang on the wall; anything else drops to the floor
const LIGHTS = ['lamp', 'candle'];
const LOW = 806, HIGH = FLOOR + 24;
const spot = (u, v) => [frame[0] + u * (frame[2] - frame[0]), frame[1] + v * (frame[3] - frame[1])];
let lift = null;
function stand(it) { const d = depthAt(it.y, it.what); it.o.position.copy(place(it.x, it.y + 4, d)); it.o.scale.setScalar(d / it.o.userData.d); it.o.children[0].renderOrder = -d; }
/** The nearest thing at a spot on the screen, if any. */
function under(u, v) {
  const [x, y] = spot(u, v), pad = 12;
  return things.filter(i => Math.abs(x - i.x) < i.t.w * i.size / 2 + pad && y < i.y + pad && y > i.y - i.t.h * i.size - pad).sort((a, b) => depthAt(a.y, a.what) - depthAt(b.y, b.what))[0] ?? null;
}
/** A finger went down. True if it's on something that can be moved. */
export function grab(u, v) { const it = under(u, v); if (!it?.free) return false; const [x, y] = spot(u, v); lift = { it, dx: it.x - x, dy: it.y - y, moved: false, from: [x, y] }; return true; }
export function carry(u, v) {
  const [x, y] = spot(u, v), { it } = lift;
  if (!lift.moved && Math.hypot(x - lift.from[0], y - lift.from[1]) < 12) return;
  lift.moved = true;
  it.x = Math.min(1150, Math.max(30, x + lift.dx)); it.y = Math.min(LOW, Math.max(it.t.h * it.size + 50, y + lift.dy)); stand(it);
}
/** Let go. Returns { sign, x, y } if it was moved, for saving, with fell if it dropped to the floor. */
export function letGo() {
  const l = lift; lift = null;
  if (!l?.moved) return null;
  const { it } = l, fell = !HANGS.includes(it.what) && it.y < HIGH;
  if (fell) { it.drop = { from: it.y, at: clock }; it.y = HIGH; }
  stand(it);
  return { sign: it.sign, x: it.x, y: it.y, fell };
}
/** Tapped: it does its trick. Returns what it is, for its sound, or null. */
export function tap(u, v) { const it = under(u, v); if (!it) return null; it.trick = clock; if (LIGHTS.includes(it.what)) it.lit = !it.lit; return it.what; }

const hop = k => Math.abs(Math.sin(k * Math.PI)) * (1 - k * .3);
/* Each trick moves a card for a while: p its picture, k from 0 to 1, u a page pixel there. */
const TRICKS = {
  clock: [1.8, (p, k) => { p.rotation.z = Math.sin(k * Math.PI * 6) * .05 * (1 - k); }], bell: [1.6, (p, k) => { p.rotation.z = Math.sin(k * Math.PI * 7) * .3 * (1 - k); }],
  ball: [1.1, (p, k, u) => { p.position.y = Math.abs(Math.sin(k ** .7 * Math.PI * 4)) * (1 - k) * 170 * u; }], drum: [.75, (p, k) => { p.scale.y = 1 - Math.abs(Math.sin(k * Math.PI * 4)) * .13; }],
  kite: [2.2, (p, k, u) => { p.position.set(Math.sin(k * Math.PI * 2) * 130 * u, Math.sin(k * Math.PI) * 150 * u, 0); p.rotation.z = -Math.cos(k * Math.PI * 2) * .35 * Math.sin(k * Math.PI); }],
  bed: [.8, (p, k) => { p.scale.y = 1 + Math.sin(k * Math.PI * 5) * .1 * (1 - k); }], plant: [1.3, (p, k) => { const s = Math.sin(k * Math.PI); p.scale.set(1 + s * .12, 1 + s * .35, 1); }],
  rug: [1.5, (p, k, u) => { p.position.y = Math.sin(k * Math.PI) * 70 * u; p.rotation.z = Math.sin(k * Math.PI * 4) * .08; }], lamp: [.3, (p, k) => { p.scale.y = 1 - Math.sin(k * Math.PI) * .05; }],
  book: [.35, (p, k) => { p.scale.setScalar(1 + Math.sin(k * Math.PI) * .08); }],
  place: [.7, (p, k) => { p.scale.setScalar(1 + Math.sin(k * Math.PI) * .05); }],
  chair: [1.2, (p, k) => { p.rotation.z = Math.sin(k * Math.PI * 4) * .12 * (1 - k); }], table: [.8, (p, k) => { p.rotation.z = Math.sin(k * Math.PI * 6) * .03 * (1 - k); p.scale.y = 1 - Math.sin(k * Math.PI) * .06; }],
  bench: [.8, (p, k) => { p.scale.y = 1 + Math.sin(k * Math.PI * 5) * .1 * (1 - k); }], vase: [1.3, (p, k) => { const s = Math.sin(k * Math.PI); p.scale.set(1 + s * .06, 1 + s * .2, 1); p.rotation.z = Math.sin(k * Math.PI * 4) * .06 * (1 - k); }],
  candle: [.3, (p, k) => { p.scale.y = 1 - Math.sin(k * Math.PI) * .05; }], star: [1.6, (p, k) => { p.scale.x = Math.cos(k * k * Math.PI * 4); }], moon: [1.8, (p, k) => { p.rotation.z = Math.sin(k * Math.PI * 5) * .16 * (1 - k); }],
  pet: [.9, (p, k, u) => { const h = hop((k * 2) % 1) * (k < 1 ? 1 : 0); p.position.y = h * 60 * u; p.scale.set(1 + (.5 - h) * .1, 1 - (.5 - h) * .1, 1); }],
};
function perform(it, calm) {
  const [p] = it.o.children, [secs, move] = TRICKS[it.what] ?? TRICKS.pet, k = it.trick === undefined ? 1 : Math.min(1, (clock - it.trick) / secs), u = it.o.userData.d / F;
  p.position.set(0, 0, 0); p.rotation.z = 0; p.scale.set(1, 1, 1);
  if (k < 1 && !calm) move(p, k, u);
  if (it.drop) { const f = Math.min(1, (clock - it.drop.at) / .35); p.position.y += (it.y - it.drop.from) * (1 - f * f) * u; if (f === 1) it.drop = null; }
  if (lift?.it === it && lift.moved) p.scale.multiplyScalar(1.07);
  if (LIGHTS.includes(it.what)) { it.shine ??= glowAt(705, -169, 1, 1, 0, it.o); it.shine.position.set(0, (it.t.h - (it.what === 'lamp' ? 60 : 36)) * it.size * u, .02); it.shine.scale.setScalar((it.what === 'lamp' ? 420 : 260) * it.size * u); it.shine.renderOrder = p.renderOrder + .5; it.shine.material.opacity += ((it.lit ? .85 : 0) - it.shine.material.opacity) * .2; }
}

export function tick(dt, calm) {
  clock += dt;
  const t = clock - shown;
  things.forEach(({ o }, i) => { o.rotation.x = -Math.PI / 2 * (1 - spring((t - .1 - Math.min(i, 12) * .06) / .55)); });
  flames.forEach((f, i) => { f.material.opacity = calm ? .5 : .5 + Math.sin(clock * 2.3 + i * 2) * .06; });
  glints.forEach((g, i) => { g.visible = fresh && t > .8; g.scale.setScalar(calm ? 1 : .55 + .45 * Math.sin(clock * 2.6 + i * 2.1)); });  // a new sticker in the book
  for (const it of things) perform(it, calm);
  aim(cam, frame);
}
