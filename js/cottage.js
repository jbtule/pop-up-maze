// Inside their cottage: one room, seen from the front like a dollhouse. Treasure has its own places, always in the same
// spots, and everything the enchantress gave them is here.
import * as T from 'three';
import { F, aim, backdrop, flat, frameOf, glowAt, picture, place, spring } from './diorama.js';
import { heap } from './heap.js';
import { PLACES, kindOf } from './gifts.js';
import { SPOTS, thing } from './things.js';
import { TREASURES } from './treasure.js';
import { trinket } from './trinket.js';

const ROOM = [0, 0, 1180, 820], FLOOR = 588;            // the page is the room; the floor starts here
/** Where each place stands: the middle of its foot. The crowns are in the middle; the shelf and the rack hang on the wall. */
const STAND = { crown: [590, 636, 1], gem: [196, 632, 1], egg: [990, 640, 1], coin: [800, 630, .95], ring: [404, 632, 1], cup: [222, 372, 1], wand: [962, 372, 1] };
const START = [[330, 752], [860, 756], [600, 772], [1060, 770], [470, 712], [730, 706], [180, 720], [960, 712], [400, 790], [780, 794]]; // where decorations go until they're moved
const beam = '#5b3b2a', edge = '#e6d3bd';
const wood = (d, w = 26) => `<path d="${d}" fill="none" stroke="${edge}" stroke-width="${w + 6}"/><path d="${d}" fill="none" stroke="${beam}" stroke-width="${w}"/>`;
const PANES = Array.from({ length: 9 }, (_, i) => `M${420 + i * 44} 90L${420 + i * 44 + 270} 360M${760 - i * 44 + 270} 90L${760 - i * 44} 360`).join('');
const BACK = `<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="620" viewBox="0 0 1180 620"><defs><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ab8c"/><stop offset="1" stop-color="#eed9b6"/></linearGradient><clipPath id="w"><path d="M470 380V200Q470 100 590 100Q710 100 710 200V380Z"/></clipPath></defs>
<rect width="1180" height="620" fill="url(#p)"/>
<path d="M0 500H1180V590H0Z" fill="#a9a3c0"/>${Array.from({ length: 34 }, (_, i) => `<rect x="${(i % 17) * 72 - (i > 16 ? 34 : 4) + (i * 7) % 9}" y="${i > 16 ? 546 : 504}" width="${58 + (i * 5) % 9}" height="37" rx="12" fill="${['#8d88ab', '#b9b4cf', '#9c97b8'][i % 3]}"/>`).join('')}
<g clip-path="url(#w)"><rect x="460" y="90" width="260" height="300" fill="#262a63"/><circle cx="655" cy="172" r="34" fill="#fff1c4"/><path d="M460 330Q540 280 610 310T720 290V390H460Z" fill="#5d5fa8"/><path d="M540 322V236H568V322Z" fill="#e2b58a"/><path d="M530 238L554 186L578 238Z" fill="#d6453f"/><path d="M549 246H559V262H549Z" fill="#ffd876"/><path d="M460 350Q560 316 720 352V390H460Z" fill="#3c7566"/><g stroke="#8a6a4a" stroke-width="3" opacity=".55" fill="none">${PANES}</g></g>
<path d="M470 380V200Q470 100 590 100Q710 100 710 200V380Z" fill="none" stroke="${edge}" stroke-width="24"/><path d="M470 380V200Q470 100 590 100Q710 100 710 200V380Z" fill="none" stroke="${beam}" stroke-width="17"/>${wood('M446 390H734', 18)}
${wood('M13 0V600M1167 0V600')}${wood('M20 210L170 30M1160 210L1010 30', 20)}${wood('M0 26H1180', 34)}${wood('M0 494H1180', 12)}</svg>`;
const BOARDS = `<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="240" viewBox="0 0 1180 240"><rect width="1180" height="240" fill="#8f5f3f"/><path d="M0 0H1180V8H0Z" fill="#5a3826"/>${[34, 74, 122, 178].map((y, i) => `<path d="M0 ${y}H1180" stroke="#6b432b" stroke-width="3"/>${[0, 1, 2, 3].map(j => `<path d="M${(j * 330 + i * 130) % 1180} ${y}V${[74, 122, 178, 240][i]}" stroke="#6b432b" stroke-width="3"/>`).join('')}`).join('')}</svg>`;

export const scene = new T.Scene(), cam = new T.Camera();
backdrop(scene, ['#241f4d', '#2d2759', '#241f4d']);
scene.add(new T.HemisphereLight('#ffffff', '#9a88b0', 1.7)); { const l = new T.DirectionalLight('#fff0cf', 1.5); l.position.set(3, 6, 8); scene.add(l); }
let clock = 0, shown = -9, frame = ROOM, pan = 0, reach = 0, things = [], here = new T.Group(), flames = [];
scene.add(here);
const ready = (async () => {
  scene.add(await picture('back', BACK, 1180, 620, 30, { x: 590, y: 620 }), await picture('boards', BOARDS, 1180, 240, 29, { x: 590, y: 824 }));
  for (const x of [330, 850]) flames.push(glowAt(x, 150, 28, 170, .5, scene));
})();

const page = t => `<svg xmlns="http://www.w3.org/2000/svg" width="${t.w + 8}" height="${t.h + 8}" viewBox="-4 -4 ${t.w + 8} ${t.h + 8}">${t.svg}</svg>`;
/** Only its outline, for a place they don't have yet. */
const faint = t => page({ ...t, svg: `<g opacity=".7">${t.svg.replace(/fill="[^"]*"/g, 'fill="none"').replace(/stroke="(?!none)[^"]*"/g, 'stroke="#4a3024"').replace(/stroke-width="[^"]*"/g, 'stroke-width="3" stroke-dasharray="7 7"').replace(/opacity="\.\d+" stroke="none"/g, '')}</g>` });
const SMALL = .8;                                         // decorations, next to the places
/** How far back something stands, by where its foot is. Nearer things are drawn over farther ones. */
const depthAt = (y, what) => 27 - Math.max(0, y - 380) / 440 * 7 + (what === 'rug' ? 1.4 : 0);  // a rug lies under the rest

let turn = 0;
/** Whose cottage it is. */
export async function dress({ home, gifts }) {
  const my = ++turn, next = new T.Group(), list = [];
  await ready;
  const have = new Set(gifts.map(g => g.sign)), kept = home.filter(t => have.has(PLACES[kindOf(t)]));
  for (const [kind, sign] of Object.entries(PLACES)) {
    const [x, y, s] = STAND[kind], t = thing(sign), d = depthAt(y), own = have.has(sign);
    const c = await picture((own ? '' : 'faint ') + sign, own ? page(t) : faint(t), t.w + 8, t.h + 8, d, { x, y: y + 4, scale: s });
    next.add(c); if (own) list.push({ o: c, sign, x, y });
    if (own) TREASURES.filter(n => kindOf(n) === kind).forEach((name, i) => {  // each treasure has its own spot, found or not
      if (!kept.includes(name)) return;
      const [px, py] = SPOTS[t.what][i], g = trinket(name), tall = { gem: 24, egg: 26, cup: 26, coin: 22, ring: 4, wand: 18, crown: 16 }[kind], k = .8;
      g.scale.multiplyScalar(k * d / 20); g.position.copy(place(x + (px - t.w / 2) * s, y + (py - t.h - tall) * s, d - .4)); next.add(g);
    });
  }
  let i = 0;
  for (const g of gifts) {
    if (Object.values(PLACES).includes(g.sign)) continue;
    const t = thing(g.sign), [x, y] = Number.isFinite(g.x) && Number.isFinite(g.y) ? [g.x, g.y] : START[i % START.length].map((v, j) => v - Math.floor(i / START.length) * (j ? 9 : 34));
    i++;
    const o = await picture(g.sign, page(t), t.w + 8, t.h + 8, depthAt(y, t.what), { x, y: y + 4, scale: t.size * SMALL });
    next.add(o); list.push({ o, sign: g.sign, x, y, free: true, t });
  }
  if (my !== turn) return;                               // someone else's by now
  next.add(heap(home.filter(t => !kept.includes(t)), 96, 780, 20, 150));
  scene.remove(here); here = next; scene.add(here); things = list;
}
export function open(calm) { shown = calm ? -9 : clock; }

export function resize(w, h) {
  if (w >= h * .95) { frame = frameOf(ROOM, w, h); reach = 0; return; }
  const k = h * .66 / 820, wide = w / k;                 // on a tall screen the room is wider than the view, and slides
  reach = Math.max(0, (1180 - wide) / 2); pan = Math.max(-reach, Math.min(reach, pan));
  const cx = 590 + pan; frame = [cx - wide / 2, 410 - h / k / 2, cx + wide / 2, 410 + h / k / 2];
}
/** Slides the room along, by a part of the screen's width. */
export function slide(by) { const was = pan; pan = Math.max(-reach, Math.min(reach, pan - by * (frame[2] - frame[0]))); frame[0] += pan - was; frame[2] += pan - was; }

export function tick(dt, calm) {
  clock += dt;
  const t = clock - shown;
  things.forEach(({ o }, i) => { o.rotation.x = -Math.PI / 2 * (1 - spring((t - .1 - Math.min(i, 12) * .06) / .55)); });
  flames.forEach((f, i) => { f.material.opacity = calm ? .5 : .5 + Math.sin(clock * 2.3 + i * 2) * .06; });
  aim(cam, frame);
}
