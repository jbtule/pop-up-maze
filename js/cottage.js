// Inside their cottage: one room, seen from the front like a dollhouse. Treasure has its own places, always in the same
// spots, and everything the enchantress gave them is here.
import * as T from 'three';
import { F, aim, backdrop, flat, frameOf, glowAt, picture, place, spring } from './diorama.js';
import { heap } from './heap.js';
import { PLACES, kindOf } from './gifts.js';
import { brokenEgg } from './dragon.js';
import { SHAPE, umbrella } from './witches.js';
import { CATS, catsAt } from './cat.js';
import { BOOK, BOUQUET, LENGTHS, SPOTS, STRINGS, thing, inWind } from './things.js';
import * as bits from './bits.js';
import { BEAT, PARTY, TUNE } from './tune.js';
import { halo } from './halo.js';
import { TREASURES } from './treasure.js';
import { toyMouse, trinket } from './trinket.js';
import { towerArt } from './towers.js';

const ROOM = [0, 0, 1180, 820], FLOOR = 588;            // the page is the room; the floor starts here
/** Where each place stands: the middle of its foot, and its size. The crowns have the middle of the step, under the window. The
    cups and eggs are up on the left wall, and the wands over the fire. The bowl is by the fire. */
const STAND = { gem: [128, 638, .82], ring: [294, 638, .82], crown: [590, 640, .9], coin: [796, 638, .8], cup: [200, 282, .84], egg: [200, 412, .78], wand: [1006, 440, .72], fish: [1096, 640, .64] };
const MOON = [655, 172];                                 // in the window
let passes = false;
/** Where the cats sit (js/cat.js): he's by the fire, looking at the bowl, and she's in the window. */
const SEAT = { sir: [954, 642, .82], princess: [642, 385, .8] };
/** Where the first of each kind of decoration goes until it's moved, and then the rest. */
const START = { rug: [590, 782], bed: [246, 756], lamp: [858, 694], clock: [368, 306], bell: [372, 446], star: [812, 268], moon: [800, 440], plant: [1000, 806], chair: [872, 806], table: [470, 716], bench: [718, 736], vase: [900, 470], candle: [1108, 470],
  flag: [1020, 292], desk: [660, 704], jug: [500, 382], pot: [742, 806], harp: [330, 716], fan: [296, 138],
  kite: [812, 300], ball: [250, 796], drum: [990, 786] };
const MORE = [[330, 796], [760, 800], [470, 804], [980, 730], [230, 722], [1060, 740], [640, 712], [400, 706], [880, 806], [560, 806]];
const beam = '#5b3b2a', edge = '#e6d3bd', svg = (w, h, inside) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inside}</svg>`;
const wood = (d, w = 26) => `<path d="${d}" fill="none" stroke="${edge}" stroke-width="${w + 6}"/><path d="${d}" fill="none" stroke="${beam}" stroke-width="${w}"/>`;
const upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const STONES = ['#8d88ab', '#b9b4cf', '#9c97b8', '#a7a1c2'];
/* The fireplace: a stone chimney up the wall, a wooden mantel, and the fire's own hole. */
const HEARTH = `<path d="M918 30H1122V480H918Z" fill="#7f7a9e" stroke="${edge}" stroke-width="4"/><path d="M896 476H1144V600H896Z" fill="#7f7a9e" stroke="${edge}" stroke-width="4"/>
${upTo(33, i => { const row = Math.floor(i / 3), x = 922 + (i % 3) * 66 + (row % 2 ? 0 : 6); return `<rect x="${x}" y="${50 + row * 39}" width="${58 + (i * 7) % 5}" height="33" rx="10" fill="${STONES[(i * 5 + row) % 4]}"/>`; })}
${upTo(8, i => `<rect x="${i % 2 ? 1096 : 902}" y="${492 + Math.floor(i / 2) * 27}" width="40" height="22" rx="8" fill="${STONES[i % 4]}"/>`)}
<path d="M950 600V552Q950 500 1020 500Q1090 500 1090 552V600Z" fill="#241f3a" stroke="#5f5a80" stroke-width="10"/><path d="M968 594L1062 578M976 578L1070 594" stroke="#7a4a2c" stroke-width="15" stroke-linecap="round"/>
<path d="M880 470H1160V490H880Z" fill="#8a5a38" stroke="${edge}" stroke-width="3"/>`;
const CURTAIN = `<path d="M428 82H500Q496 210 442 300Q470 340 462 404H424Z" fill="#8e4a78"/><path d="M446 84Q448 220 432 300M470 84Q470 200 440 292M440 312Q448 350 442 402" fill="none" stroke="#6d3560" stroke-width="4"/><path d="M424 292H452V308H424Z" fill="#f4bd38"/>`;
const LAMP = x => `<path d="M${x} 42V62" stroke="${beam}" stroke-width="4"/><path d="M${x - 20} 74L${x} 58L${x + 20} 74Z" fill="#6a4391" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 14} 74H${x + 14}L${x + 10} 108H${x - 10}Z" fill="#ffdf83" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/>`;
const BACK = svg(1180, 620, `<defs><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3b391"/><stop offset="1" stop-color="#f3e0bd"/></linearGradient><clipPath id="w"><path d="M470 380V200Q470 100 590 100Q710 100 710 200V380Z"/></clipPath></defs>
<rect width="1180" height="620" fill="url(#p)"/>
<path d="M0 484H1180V600H0Z" fill="#6f7fa8"/>${upTo(20, i => `<path d="M${i * 62 + 12} 508H${i * 62 + 62}V600H${i * 62 + 12}Z" fill="#7f90b8" stroke="#5d6c94" stroke-width="3"/>`)}<path d="M0 480H1180V496H0Z" fill="#55638b"/><path d="M0 480H1180" stroke="${edge}" stroke-width="3"/>
<g clip-path="url(#w)"><rect x="460" y="90" width="260" height="300" fill="#262a63"/>${[[500, 190, 3], [532, 146, 4], [574, 176, 3], [606, 128, 3], [690, 236, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9a6"/>`).join('')}<circle cx="655" cy="172" r="34" fill="#fff1c4"/><path d="M460 330Q540 280 610 310T720 290V390H460Z" fill="#5d5fa8"/><path d="M460 350Q560 316 720 352V390H460Z" fill="#3c7566"/></g>
<path d="M470 380V200Q470 100 590 100Q710 100 710 200V380Z" fill="none" stroke="${edge}" stroke-width="24"/><path d="M470 380V200Q470 100 590 100Q710 100 710 200V380Z" fill="none" stroke="${beam}" stroke-width="17"/>${wood('M446 390H734', 18)}
<g stroke="${edge}" stroke-width="3" stroke-linejoin="round">${CURTAIN}<g transform="translate(1180 0) scale(-1 1)">${CURTAIN}</g></g>${wood('M414 82H766', 8)}<circle cx="410" cy="82" r="9" fill="#f4bd38"/><circle cx="770" cy="82" r="9" fill="#f4bd38"/>
${wood('M116 432V410M284 432V410', 8)}<path d="M80 408H320V422H80Z" fill="#8a5a38" stroke="${edge}" stroke-width="3"/>
${HEARTH}${wood('M13 0V600M1167 0V600')}${wood('M20 176L132 30', 20)}${wood('M0 26H1180', 34)}${LAMP(395)}${LAMP(812)}`);
/* The same view by day, over the night one. */
const DAY = svg(260, 300, `<defs><clipPath id="v"><path d="M10 290V110Q10 10 130 10Q250 10 250 110V290Z"/></clipPath><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5db4ee"/><stop offset="1" stop-color="#d8f1ff"/></linearGradient></defs><g clip-path="url(#v)"><rect width="260" height="300" fill="url(#s)"/><circle cx="195" cy="82" r="50" fill="#fff2b0" opacity=".6"/><circle cx="195" cy="82" r="34" fill="#ffd84d"/><g fill="#fff"><path d="M48 116Q50 98 68 100Q78 84 94 98Q114 96 112 116Z"/><path d="M130 150Q132 138 144 140Q152 128 164 138Q178 138 176 150Z" opacity=".9"/></g><path d="M0 240Q80 190 150 220T260 200V300H0Z" fill="#8fcf86"/><path d="M0 260Q100 226 260 262V300H0Z" fill="#5fb56a"/></g><g transform="translate(-460 -90)" stroke="${edge}" stroke-width="3" stroke-linejoin="round">${CURTAIN}<g transform="translate(1180 0) scale(-1 1)">${CURTAIN}</g></g>`);
const BOARDS = svg(1180, 240, `<rect width="1180" height="240" fill="#8f5f3f"/>${[86, 128, 180].map((y, i) => `<path d="M0 ${y}H1180" stroke="#6b432b" stroke-width="3"/>${upTo(4, j => `<path d="M${(j * 330 + i * 130) % 1180} ${y}V${[128, 180, 240][i]}" stroke="#6b432b" stroke-width="3"/>`)}`).join('')}`);
/* A low step along the wall, where the treasure stands. The rest of the floor is theirs to fill. */
const STEP = svg(1180, 76, `<path d="M0 0H1180V54H0Z" fill="#b98558"/><path d="M0 0H1180V7H0Z" fill="#5a3826" opacity=".55"/>${[24, 40].map(y => `<path d="M0 ${y}H1180" stroke="#a06f46" stroke-width="2"/>`).join('')}<path d="M0 54H1180V72H0Z" fill="#6e452d"/><path d="M0 54H1180" stroke="${edge}" stroke-width="4"/><path d="M0 72H1180V76H0Z" fill="#3a2418" opacity=".35"/>`);
const FLAME = svg(100, 90, '<path d="M50 4Q56 26 74 40Q92 60 78 86H22Q8 62 24 44Q28 56 36 56Q32 28 50 4Z" fill="#f2762e"/><path d="M52 34Q58 48 66 56Q74 70 66 86H34Q26 70 36 58Q40 64 44 62Q42 48 52 34Z" fill="#ffd25e"/>');
/* The map book's stand: part of the room, always there, on the step between the rings and the crowns. The book is a piece of its own. */
const LECTERN = [428, 640, .9], on = inside => svg(158, 198, `<g transform="translate(4 4)">${inside}</g>`), READING = on(`<g transform="translate(15 9) scale(.9)">${BOOK.svg}</g>`);
const STANDING = on(`<g stroke="${edge}" stroke-width="3" stroke-linejoin="round"><path d="M34 188Q38 168 66 166H84Q112 168 116 188Z" fill="#6e452d"/><path d="M65 112H85L89 168H61Z" fill="#8a5a38"/><path d="M58 134H92V146H58Z" fill="#6e452d"/><path d="M20 4H130Q138 4 138 12V106H12V12Q12 4 20 4Z" fill="#8a5a38"/><path d="M4 99H146V115H4Z" fill="#6e452d"/></g>`);

export const scene = new T.Scene(), cam = new T.Camera();
backdrop(scene, ['#241f4d', '#2d2759', '#241f4d']);
scene.add(new T.HemisphereLight('#ffffff', '#9a88b0', 1.7)); { const l = new T.DirectionalLight('#fff0cf', 1.5); l.position.set(3, 6, 8); scene.add(l); }
let bedtime = false;                                      // the bed was tapped on this visit, so the cats are asleep until the next
let sunny = false, sun = 0;                              // whether it's day outside, and how much of it is in the window yet
let clock = 0, shown = -9, frame = ROOM, pan = 0, reach = 0, things = [], here = new T.Group(), flames = [], disco = [], fire = null, day = null, dark = null, passer = null, glints = [], fresh = false;
scene.add(here);
const ready = (async () => {
  await bits.ready;
  scene.add(await picture('back', BACK, 1180, 620, 30, { x: 590, y: 620 }), await picture('boards', BOARDS, 1180, 240, 29, { x: 590, y: 824 }), await picture('step', STEP, 1180, 76, 28.5, { x: 590, y: 664 }));
  day = await picture('day', DAY, 260, 300, 29.95, { x: 590, y: 390 }); day.visible = false; scene.add(day);
  passer = await picture('passer', SHAPE.svg, SHAPE.w, SHAPE.h, 29.97, { x: MOON[0] - 3, y: MOON[1] + 20, scale: .245 }); passer.visible = passes; scene.add(passer);
  dark = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshBasicMaterial({ color: '#0d0b2e', transparent: true, opacity: 0, depthTest: false, depthWrite: false })); dark.position.z = -11; dark.renderOrder = 2; dark.visible = false; scene.add(dark);
  fire = await picture('fire', FLAME, 100, 90, 28.4, { x: 1020, y: 588, scale: .8 }); scene.add(fire);
  for (const [x, y, r, o] of [[395, 92, 110, .5], [812, 92, 110, .5], [1020, 560, 170, .6]]) flames.push([glowAt(x, y, 28.2, r, o, scene), o]);
  const spotlight = halo([255, 255, 255], [255, 255, 255], 255);
  for (const color of ['#ff4f8b', '#4fc3ff', '#ffd23f', '#7dff6b', '#b06bff', '#ff8a3d', '#4fffe0', '#ff5fe0']) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: spotlight, color, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, opacity: 0 })); s.renderOrder = 2.6; s.visible = false; scene.add(s); disco.push(s);
  }
})();

const page = t => `<svg xmlns="http://www.w3.org/2000/svg" width="${t.w + 8}" height="${t.h + 8}" viewBox="-4 -4 ${t.w + 8} ${t.h + 8}">${t.svg}</svg>`;
/** Only its shape, for a place they don't have yet. */
const faint = t => page({ ...t, svg: `<g opacity=".2">${t.svg.replace(/(fill|stroke)="(?!none)[^"]*"/g, '$1="#2e1f45"').replace(/ opacity="[^"]*"/g, '')}</g>` });
const GLINT = '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="-30 -30 60 60"><path d="M0 -27Q3 -3 27 0Q3 3 0 27Q-3 3 -27 0Q-3 -3 0 -27Z" fill="#fff3b0" stroke="#f0a92c" stroke-width="2.5" stroke-linejoin="round"/></svg>';
const SMALL = .8;                                         // decorations, next to the places
/** How far back something stands, by where its foot is. Nearer things are drawn over farther ones. */
const depthAt = (y, what) => 27 - Math.max(0, y - 380) / 440 * 7 + (what === 'rug' ? 1.4 : 0);  // a rug lies under the rest

/* The pieces that move by themselves, on the picture they belong to and hidden until it's tapped. */
/** far: how far back the picture was made. */
async function fit(it, far = 24) {
  const { t, o } = it, k = far / F * it.size; it.parts = {};
  for (const [name, x, y, w, h, [px, py], inside] of t.parts) {
    const { map } = (await picture(`${it.sign} ${name}`, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"><g stroke="#fffaf4" stroke-width="3" stroke-linejoin="round">${inside}</g></svg>`, w, h, 24, { x: 0, y: 0 })).children[0].material;
    const m = new T.Mesh(new T.PlaneGeometry(w * k, h * k).translate((x + w / 2 - px) * k, (py - y - h / 2) * k, 0), flat({ map, transparent: true, depthWrite: false }));
    const to = (qx, qy) => m.position.set((qx - t.w / 2) * k, (t.h + 4 - qy) * k, .002); to(px, py); m.visible = false; o.children[0].add(m); it.parts[name] = { m, to, px, py, under: /stalk/.test(name) ? -.01 : /flower/.test(name) ? -.01 - name.at(-1) * .001 : /face|hole|awake/.test(name) ? .01 : .02 };
  }
}
/** Three z's go up from a sleeping cat's head, one after another. */
function snore({ parts, t }, now) {
  for (let i = 0; i < 3; i++) { const z = parts['z' + i], q = (now / 4.8 + i / 3) % 1; show(z); z.to(t.doze[0] + 26 + q * 34 + Math.sin(q * 9) * 5, t.doze[1] - q * 78); z.m.scale.setScalar(.5 + q * .6); z.m.material.opacity = Math.min(1, q * 6, (1 - q) * 3); }
}
/* The cats are asleep by day, and once the bed's been tapped. One that sees the day come, or go, folds down, and pops up again curled up, or awake. */
const FOLDS = .6;
function settle(it, p, calm) {
  const now = bedtime || sun > .5; it.asleep ??= now; if (it.asleep !== now && it.turned === undefined) it.turned = clock;
  const k = it.turned === undefined ? 1 : calm ? 1 : Math.min(1, (clock - it.turned) / FOLDS);
  if (k >= .5 && it.turned !== undefined) it.asleep = now; if (k === 1) it.turned = undefined;
  p.material.map = it.asleep ? it.napping : it.awake;
  if (k < 1) p.scale.y *= Math.max(.02, Math.abs(Math.cos(k * Math.PI))); else if (it.asleep && !calm) p.scale.y *= 1 + Math.sin(clock * 1.6 + it.x) * .022;   // breathing
}
/* How they move: p the pieces, k from 0 to 1, n how many times it's been tapped. */
const show = (...list) => list.forEach(x => { x.m.visible = true; });
const GUST = .55;                                        // how long a flame holds out in the fan's wind
const PIECES = {
  clock: (p, k) => { const e = k * k * (3 - 2 * k); show(p.face, p.hour, p.minute); p.minute.m.rotation.z = -e * Math.PI * 8; p.hour.m.rotation.z = -e * Math.PI * 2; },
  desk: (p, k, n) => { const i = n % 4, a = p['drawer' + i], s = Math.min(1, Math.min(k, 1 - k) * 5); show(p['hole' + i], a); a.to(a.px, a.py + s * 13); a.m.scale.setScalar(1 + s * .13); },
  // it flickers while it's lit. The fan's wind lays it over, one way or the other, and then it's out
  candle: (p, it, calm) => {
    const g = (clock - it.blown) / GUST, gust = g >= 0 && g < 1; if (!it.lit && !gust) return;
    show(p.flame); const { m } = p.flame, t = clock * 5 + it.x; m.rotation.z = calm ? 0 : gust ? -Math.min(1, g * 3) * 1.1 + Math.sin(clock * 40) * .12 : Math.sin(t) * .05 + Math.sin(t * 2.3) * .04;
    m.scale.set(gust ? 1 - g * .4 : 1, calm ? 1 : gust ? 1.1 - g * .8 : 1 + Math.sin(t * 1.7) * .06, 1);
  },
  harp: (p, k, n) => { const t = k * TRICKS.harp[0], line = TUNE[n % TUNE.length], i = Math.min(line.length - 1, Math.floor(t / BEAT)), since = t - i * BEAT, [x, y0, y1] = STRINGS[line[i]]; if (since > .9) return; show(p.string); p.string.m.scale.y = (y1 - y0) / 160; p.string.to(x + Math.sin(since * 75) * 5 * Math.max(0, 1 - since * 1.6), y0); },
  talker: (p, k, n, who, it) => {
    if (it.asleep) { if (clock - it.trick > .25 && clock - it.trick < 1.3) show(p.peek); return snore(it, clock); }
    if (talking === who && Math.sin(clock * 17) > -.2) show(p.mouth); if (clock % 4.7 < .15) show(p.shut);
  },
  vase: (p, k, n, who, it) => { const grown = it.grown ?? 0; for (let i = 0; i < grown; i++) { const q = p['flower' + i]; show(q); q.m.scale.setScalar(i === grown - 1 ? Math.max(.001, spring(Math.min(1, k * 1.5))) : 1); q.m.rotation.z = k < 1 ? Math.sin(k * Math.PI * 4 + i) * .05 * (1 - k) : 0; } },
  table: (p, k) => { show(p.cake); p.cake.m.scale.setScalar(Math.max(.001, spring(Math.min(1, k * 7)) * Math.min(1, (1 - k) * 9))); },
};
/* A beanstalk, a length at a time up to the ceiling, with a castle on a cloud at the top, and then back down. */
PIECES.plant = (p, k, n, who, it) => {
  const long = (it.y - CLOUDS) / it.size - 60, s = long / LENGTHS / 110, sway = i => Math.sin(clock * 1.6 + i * .45) * i * 1.6 * s;
  for (let i = 0; i < LENGTHS; i++) {
    const g = Math.min(1, Math.max(0, (k - i * .045) / .06), Math.max(0, (.99 - i * .018 - k) / .03)); if (!g) return;
    const q = p['stalk' + i]; show(q); q.to(75 + sway(i), 140 - i * 110 * s); q.m.scale.set(s * (.4 + .6 * g), s * g, 1); q.m.rotation.z = Math.atan2(sway(i) - sway(i + 1), 110 * s);
  }
  const g = spring((k - .36) / .09) * Math.min(1, Math.max(0, (.87 - k) / .04)); if (k < .36 || !g) return;
  show(p.cloud); p.cloud.to(75 + sway(LENGTHS), 140 - long + 24 / it.size); p.cloud.m.scale.setScalar(g * .85 / it.size);
};
const CLOUDS = 176;                                       // how high the beanstalk goes
/* The bench is a swing: ropes come down, it's lifted, it swings, and it's put back. Everything in page pixels. */
const within = (k, a, b) => { const v = Math.min(1, Math.max(0, (k - a) / (b - a))); return v * v * (3 - 2 * v); };
const swinging = (it, k) => {
  const up = 56 * (within(k, .14, .22) - within(k, .84, .91)), hung = it.y - 44 - up, go = Math.min(1, Math.max(0, (k - .2) / .65));
  const long = hung - (it.t.h + 2) * it.size;              // the ropes, down to its arms
  return { up, long, a: Math.sin(go * Math.PI * 6) * Math.sin(go * Math.PI) * Math.min(.36, 240 / long), rope: within(k, 0, .13) - within(k, .92, 1) };
};
PIECES.bench = (p, k, n, who, it) => {
  const { long, a, rope } = swinging(it, k), l = long / it.size;          // they turn about the ceiling, and the bench stays level
  for (const q of [p.rope0, p.rope1]) { show(q); q.to(q.px - Math.sin(a) * l, 2 - Math.cos(a) * l); q.m.rotation.z = a; q.m.scale.y = Math.max(.001, rope * l / 702); }
};
/* The chair wakes up and gallops: one way as far as it can go, then the other, and home. */
const galloping = (it, k) => {
  const r = Math.max(it.x, Math.min(1110, it.x + 400)), l = Math.min(it.x, Math.max(70, it.x - 400)), all = 2 * (r - l), go = Math.min(1, Math.max(0, (k - .13) / .77)), s = go * all;
  const [x, dir] = s < r - it.x ? [it.x + s, 1] : s < r - it.x + r - l ? [r - (s - r + it.x), -1] : [l + (s - r + it.x - r + l), 1];
  return { x, dir, go, face: go > 0 && go < 1 ? dir * Math.min(1, .15 + Math.min(Math.abs(x - r), Math.abs(x - l)) / 45) : 1, beat: Math.sin(go * Math.PI * GALLOPS) };
};
PIECES.chair = (p, k) => { if (k > .97) return; show(p.awake); if (k > .05 && clock % 1.9 > .12) { show(p.eyes); p.eyes.to(p.eyes.px + (k < .13 ? Math.sin(k * 90) * 4 : 4), p.eyes.py); } };
let turn = 0;
/** Whose cottage it is. */
export async function dress({ home, gifts, stickers, level, look, egg, witch }) {
  const my = ++turn, next = new T.Group(), list = [];
  await ready;
  const have = new Set(gifts.map(g => g.sign)), kept = home.filter(t => have.has(PLACES[kindOf(t)])), cats = catsAt(home, gifts);
  for (const [kind, sign] of Object.entries(PLACES)) {
    const [x, y, s] = STAND[kind], t = thing(sign), d = depthAt(y), own = have.has(sign);
    const c = await picture((own ? '' : 'faint ') + sign, own ? page(t) : faint(t), t.w + 8, t.h + 8, d, { x, y: y + 4, scale: s });
    next.add(c); if (own) list.push({ o: c, sign, x, y, t, size: s, what: 'place', kind });
    if (own) TREASURES.filter(n => kindOf(n) === kind).forEach((name, i) => {  // each treasure has its own spot, found or not
      if (!kept.includes(name)) return;
      const [px, py] = SPOTS[t.what][i], toy = name === 'lost crown' && cats.includes('princess'), g = name === 'dragon egg' && egg > 1 ? brokenEgg(egg) : name === 'black wand' && witch === 2 ? umbrella() : toy ? toyMouse() : trinket(name), tall = { gem: 24, egg: 26, cup: 26, coin: 34, ring: 4, wand: 18, fish: 15, crown: 16 }[kind], big = name === 'dragon egg' ? 1.9 : toy ? .72 : 1, k = .8 * big;   // a dragon's egg is the biggest in the nest, and the toy fits beside the crowns
      g.scale.multiplyScalar(k * s * d / 20); g.position.copy(place(x + (px + (toy ? 5 : 0) - t.w / 2) * s, y + (py - t.h - tall * big) * s, d - .4)); next.add(g);
    });
  }
  next.add(await picture('view' + level + (look ?? ''), `<svg xmlns="http://www.w3.org/2000/svg" width="90" height="148" viewBox="0 -1 30 49.3">${towerArt(level, '#efe8f4', 1.3, look)}</svg>`, 90, 148, 29.9, { x: 548, y: 346 }));  // the tower, out of the window
  const [bx, by, size] = LECTERN, d = depthAt(by), at = { x: bx, y: by + 4, scale: size }, o = await picture('book', READING, 158, 198, d, at);
  const under = (await picture('book stand', STANDING, 158, 198, d, at)).children[0]; under.renderOrder = -d - .01; o.add(under);
  next.add(o); list.push({ o, x: bx, y: by, t: { w: 150, h: 190 }, size, what: 'book' });
  const shine = await Promise.all([[374, 484, 1], [484, 474, 1.25], [380, 562, .7]].map(async ([x, y, scale]) => { const g = await picture('glint', GLINT, 60, 60, d - .5, { x, y, scale }); next.add(g); return g.children[0]; }));
  const news = stickers.some(s => !s.seen);
  for (const who of cats) {
    const [x, y, size] = SEAT[who], t = CATS[who], it = { o: await picture('talker ' + who, page(t), t.w + 8, t.h + 8, depthAt(y), { x, y: y + 4, scale: size }), sign: 'talker ' + who, x, y, t, size, what: 'talker', who };
    it.awake = it.o.children[0].material.map; it.napping = (await picture('napping ' + who, page({ ...t, svg: t.nap }), t.w + 8, t.h + 8, 24, { x: 0, y: 0 })).children[0].material.map;
    await fit(it, depthAt(y)); next.add(it.o); list.push(it);
  }
  let i = 0; const first = new Set();
  for (const g of gifts) {
    if (Object.values(PLACES).includes(g.sign)) continue;
    const t = thing(g.sign), home = START[t.what], put = Number.isFinite(g.x) && Number.isFinite(g.y), lead = home && !first.has(t.what);
    if (lead) first.add(t.what);
    const at = put ? [g.x, g.y] : lead ? home : MORE[i % MORE.length].map((v, j) => v - Math.floor(i / MORE.length) * (j ? 9 : 34)); if (!put && !lead) i++;
    const o = await picture(g.sign + (t.bare ? ' bare' : ''), page(t.bare ? { ...t, svg: t.bare } : t), t.w + 8, t.h + 8, 24, { x: at[0], y: at[1] + 4, scale: t.size * SMALL });
    const it = { o, sign: g.sign, x: at[0], y: at[1], free: true, t, size: t.size * SMALL, what: t.what, lit: t.what === 'candle' }; if (t.parts) await fit(it); next.add(o); list.push(it);
  }
  if (my !== turn) return;                               // someone else's by now
  next.add(heap(home.filter(t => !kept.includes(t)), 96, 780, 20, 150));
  scene.remove(here); here = next; scene.add(here); bits.clear(here); things = list; things.filter(it => it.free).forEach(stand); glints = shine; fresh = news;
}
/** They've looked at their new stickers, so the book stops sparkling. */
export function looked() { fresh = false; }
export function open(calm) { SPELL.lamp = -99; sun = +sunny; bedtime = false; for (const it of things) it.asleep = it.turned = undefined; shown = calm ? -9 : clock; }

export function resize(w, h) {
  if (w >= h * .95) { frame = frameOf(ROOM, w, h); reach = 0; return; }
  const k = h * .66 / 820, wide = w / k;                 // on a tall screen the room is wider than the view, and slides
  reach = Math.max(0, (1180 - wide) / 2); pan = Math.max(-reach, Math.min(reach, pan));
  const cx = 590 + pan; frame = [cx - wide / 2, 410 - h / k / 2, cx + wide / 2, 410 + h / k / 2];
}
/** The witch is out there, in front of the moon, on the visit she's just been (js/witches.js). */
export function passBy(on) { passes = on; if (passer) passer.visible = on; }
let glide = null;                                         // the room is sliding to the rack by itself: { by, at, done }
/** Slides the room along until the rack shows, if it doesn't all fit. How long that takes, in ms. */
export function showRack(calm) {
  const to = Math.min(reach, STAND.wand[0] - 590), by = pan - to; if (Math.abs(by) < 1) return 0;
  if (calm) { slide(by / (frame[2] - frame[0])); return 0; }
  glide = { by, at: clock + .7, done: 0 }; return 1300;
}
/** Slides the room along, by a part of the screen's width. */
export function slide(by) { glide = null; move(by); }
function move(by) { const was = pan; pan = Math.max(-reach, Math.min(reach, pan - by * (frame[2] - frame[0]))); frame[0] += pan - was; frame[2] += pan - was; }

/* ---- moving things and tapping them ---- */
const HANGS = ['kite', 'clock', 'bell', 'star', 'moon', 'flag', 'fan'], TABLES = ['table', 'desk'];                  // these can hang on the wall; anything else drops to the floor
const LIGHTS = ['lamp', 'candle'];
const LOW = 806, HIGH = FLOOR + 24;
const spot = (u, v) => [frame[0] + u * (frame[2] - frame[0]), frame[1] + v * (frame[3] - frame[1])];
let lift = null;
/* What small things can stand on: the mantel, the windowsill, and any table or desk. */
const SMALLS = ['vase', 'candle', 'plant', 'bell', 'clock', 'ball', 'lamp', 'jug'], LEDGES = [{ x: 1020, y: 470, half: 134 }, { x: 590, y: 382, half: 136 }];
const topOf = t => ({ x: t.x, y: t.y - (t.t.h - 30) * t.size, half: t.t.w * t.size / 2 - 6, it: t });
const tops = () => [...LEDGES, ...things.filter(i => TABLES.includes(i.what)).map(topOf)];
/** The top it's standing on, if it is. */
const restOn = it => (SMALLS.includes(it.what) ? tops().find(s => s.it !== it && Math.abs(it.x - s.x) <= s.half && Math.abs(it.y - s.y) < 2) : null);
const depthOf = it => { const s = restOn(it); return s?.it ? depthAt(s.it.y, 'table') - .05 : depthAt(it.y, it.what); };
function stand(it) { const d = depthOf(it); it.o.position.copy(place(it.x, it.y + 4, d)); it.o.scale.setScalar(d / it.o.userData.d); it.o.children[0].renderOrder = -d; it.o.userData.now = d; }
/** The nearest thing at a spot on the screen, if any. */
function under(u, v) {
  const [x, y] = spot(u, v), pad = 12;
  return things.filter(i => Math.abs(x - i.x) < i.t.w * i.size / 2 + pad && y < i.y + pad && y > i.y - (i.asleep ? i.t.h - i.t.doze[1] + 40 : i.t.h) * i.size - pad).sort((a, b) => depthOf(a) - depthOf(b))[0] ?? null;
}
/** A finger went down. True if it's on something that can be moved. */
export function grab(u, v) { const it = bits.bubbleAt(...spot(u, v)) ? null : under(u, v); if (!it?.free) return false; const [x, y] = spot(u, v); const on = TABLES.includes(it.what) ? things.filter(o => o.free && restOn(o)?.it === it) : []; lift = { it, on, dx: it.x - x, dy: it.y - y, moved: false, from: [x, y] }; return true; }
export function carry(u, v) {
  const [x, y] = spot(u, v), { it } = lift;
  if (!lift.moved && Math.hypot(x - lift.from[0], y - lift.from[1]) < 12) return;
  lift.moved = true; const was = [it.x, it.y];
  it.x = Math.min(1150, Math.max(30, x + lift.dx)); it.y = Math.min(LOW, Math.max(it.t.h * it.size + 50, y + lift.dy)); stand(it);
  for (const o of lift.on) { o.x += it.x - was[0]; o.y += it.y - was[1]; stand(o); }        // what's on a table goes with it
}
/** Let go. Returns { put, fell }: where each thing that moved is now, for saving, and whether it dropped. Or null. */
export function letGo() {
  const l = lift; lift = null;
  if (!l?.moved) return null;
  const { it, on } = l, small = SMALLS.includes(it.what), land = small && tops().filter(s => s.it !== it && Math.abs(it.x - s.x) <= s.half && it.y > s.y - 200 && it.y < s.y + 40).sort((a, b) => Math.abs(a.y - it.y) - Math.abs(b.y - it.y))[0];
  const to = land && (!HANGS.includes(it.what) || Math.abs(land.y - it.y) < 40) ? land.y : !HANGS.includes(it.what) && it.y < HIGH ? HIGH : it.y, fell = to > it.y + 1;
  for (const o of [it, ...on]) { const by = to - it.y; if (o !== it) { if (fell) o.drop = { from: o.y, at: clock }; o.y += by; } }
  if (fell) it.drop = { from: it.y, at: clock };
  it.y = to; [it, ...on].forEach(stand);
  return { put: [it, ...on].map(o => ({ sign: o.sign, x: o.x, y: o.y })), fell };
}
/** Tapped: it does its trick, and may set off something else. Returns { what, n } for its sound: n is how many times it's been
    tapped. For a treasure place, kind too: which treasure is in it. Null if there's nothing there. */
export function tap(u, v, calm) {
  const bubble = bits.bubbleAt(...spot(u, v)); if (bubble) { bits.pop(bubble); return { what: 'bubble' }; }
  const it = under(u, v); if (!it) return null;
  const { t, what } = it;
  if (what === 'place') { it.trick = clock; return { what: t.what, kind: it.kind }; }
  if (what === 'talker') { it.trick = clock; return it.asleep || sunny || bedtime ? { what: 'purr' } : { what, who: it.who }; }     // asleep, so it only stirs
  if (what === 'harp' && clock - it.trick < TRICKS.harp[0] - .3) return null;  // let it finish its line
  if (['chair', 'bench', 'plant'].includes(what) && !calm && clock - it.trick < TRICKS[what][0]) return null;     // and these, what they're doing
  if (what === 'lamp' && it.lit && spell('lamp')) return null;             // the party's still on
  it.trick = clock; it.n = (it.n ?? -1) + 1; if (LIGHTS.includes(what)) it.lit = !it.lit; it.blown = -99;
  if (what === 'bed') bedtime = true;
  if (what === 'vase') { it.grown = ((it.grown ?? 0) + 1) % (BOUQUET + 1); it.grew = clock; }     // another flower, or it's full and starts again
  let drunk = false; const party = what === 'lamp' && it.lit && !spell('lamp'); if (party) SPELL.lamp = clock;           // with reduced motion, the lights only stand still
  if (what === 'fan') { bits.blow(); for (const o of things) if (o.what === 'candle' && o.lit && inWind(it, o)) { o.lit = false; if (!calm) o.blown = clock; if (!calm) later(GUST, () => bits.burst('candle', spotOn(o), depthOf(o), o.size, o.t, 0, false)); } }
  if (!calm) {
    if (what === 'jug') for (const o of things) if (o.what === 'vase' || (o.what === 'plant' && !(clock + .9 - o.trick < TRICKS.plant[0]))) { if (o.what === 'plant') drunk = true; later(.9, () => { o.trick = clock; if (o.what === 'plant') sprout(o); }); }     // a drink for the flowers
    if (what === 'bell') for (const o of things) if (o.free && o !== it) o.hop = clock + .1 + Math.hypot(o.x - it.x, o.y - it.y) / 900;       // everything jumps as it hears it
    if (what in SPELL && what !== 'lamp') SPELL[what] = clock;
    if (what === 'plant') sprout(it);
    if (what === 'chair') for (let i = 1; i < GALLOPS; i++) later(TRICKS.chair[0] * (.13 + .77 * i / GALLOPS), () => { const { x } = galloping(it, (clock - it.trick) / TRICKS.chair[0]); bits.burst('chair', (a, b) => [x + (a - t.w / 2) * it.size, it.y + (b - t.h) * it.size], depthOf(it), it.size, t); });     // dust from its feet
    else if (what !== 'book') bits.burst(what, spotOn(it), depthOf(it), it.size, t, it.n, it.lit);
  }
  return { what, n: what === 'lamp' ? +party : what === 'jug' ? +drunk : it.n };
}
/** Sparks as its castle arrives. */
const sprout = it => later(TRICKS.plant[0] * .4, () => bits.sparks(it.x, CLOUDS - 60, 13, 14));
/* What changes the whole room for a while: the bed brings the dark,
   the moon makes everything float, and a lamp starts a dance party. When each began. */
const SPELL = { bed: -99, moon: -99, lamp: -99 }, LASTS = { bed: 5, moon: 5, lamp: PARTY.beats * PARTY.beat };
/** Whether it's day outside. The clock changes it, and the window follows. */
export const daylight = on => { sunny = on; };
/** How strong it is now, from 0 to 1. */
const spell = what => { const k = (clock - SPELL[what]) / LASTS[what]; return k > 0 && k < 1 ? Math.min(1, k * 5, (1 - k) * 5) : 0; };
/** A spot in its picture, as one in the room. */
const spotOn = it => (x, y) => [it.x + (x - it.t.w / 2) * it.size, it.y + (y - it.t.h) * it.size];
let talking = null;
/** Which cat is saying something, or null. */
export function chat(who) { talking = who; }
/** Just over that cat's head, or the first wand's spot on the rack ('rack'), as a part of the screen's width and height. */
export function over(who) {
  const [x, y, s] = SEAT[who] ?? STAND.wand, rack = !SEAT[who], [left, top] = rack ? [(SPOTS.rack[0][0] - 105) * s, 176 * s] : [0, CATS[who].h * s * .93];
  return [(x + left - frame[0]) / (frame[2] - frame[0]), (y - top - frame[1]) / (frame[3] - frame[1])];
}
let soon = [];
const later = (secs, f) => { const list = things; soon.push([clock + secs, () => { if (list === things) f(); }]); };

const hop = k => Math.abs(Math.sin(k * Math.PI)) * (1 - k * .3);
const GALLOPS = 13;                                       // how many bounds the chair takes
/* Each trick moves a card for a while: p its picture, k from 0 to 1, u a page pixel there. */
const TRICKS = {
  clock: [6, (p, k) => { p.rotation.z = Math.sin(k * Math.PI * 24) * .03; }], bell: [1.6, (p, k) => { p.rotation.z = Math.sin(k * Math.PI * 7) * .3 * (1 - k); }],
  ball: [1.1, (p, k, u) => { p.position.y = Math.abs(Math.sin(k ** .7 * Math.PI * 4)) * (1 - k) * 170 * u; }], drum: [.75, (p, k) => { p.scale.y = 1 - Math.abs(Math.sin(k * Math.PI * 4)) * .13; }],
  kite: [2.2, (p, k, u) => { p.position.set(Math.sin(k * Math.PI * 2) * 130 * u, Math.sin(k * Math.PI) * 150 * u, 0); p.rotation.z = -Math.cos(k * Math.PI * 2) * .35 * Math.sin(k * Math.PI); }],
  bed: [5, (p, k) => { p.scale.y = 1 + Math.sin(k * Math.PI * 8) * .035 * Math.min(1, (1 - k) * 4); }], plant: [7.5, (p, k) => { const q = Math.min(1, k * 8); p.scale.set(1 + Math.sin(q * Math.PI) * .12, 1 - Math.sin(q * Math.PI) * .1, 1); }],
  rug: [5, (p, k, u) => { const a = k * Math.PI * 2, s = Math.sin(k * Math.PI); p.position.set(Math.sin(a) * 330 * u, Math.min(1, s * 1.5) * 330 * u + Math.sin(a * 3) * 34 * u, 0); p.rotation.z = -Math.cos(a) * .22 * s; }], lamp: [.3, (p, k) => { p.scale.y = 1 - Math.sin(k * Math.PI) * .05; }],
  talker: [.4, (p, k) => { p.scale.y = 1 + Math.sin(k * Math.PI * 2) * .05; }], book: [.35, (p, k) => { p.scale.setScalar(1 + Math.sin(k * Math.PI) * .05); }],
  place: [.7, (p, k) => { p.scale.setScalar(1 + Math.sin(k * Math.PI) * .05); }],
  chair: [6.6, (p, k, u, it) => {
    const { x, face, beat, dir, go } = galloping(it, k), run = go > 0 && go < 1;
    p.position.set((x - it.x) * u, run ? Math.abs(beat) * 34 * u : 0, 0); p.scale.x = face; p.rotation.z = run ? beat * .13 - dir * .07 : Math.sin(clock * 34) * .035 * (k < .13 ? 1 : (1 - k) * 8);
    if (run) for (const o of things) if (o.free && o !== it && o.what !== 'rug' && Math.abs(o.x - x) < 40 && !(clock - o.hop < .8)) o.hop = clock;      // it makes them jump as it goes by
  }], table: [4, (p, k) => { const q = Math.min(1, k * 5); p.scale.y = 1 - Math.sin(q * Math.PI) * .08; }],
  bench: [8, (p, k, u, it) => { const { up, long, a } = swinging(it, k); p.position.set(Math.sin(a) * long * u, (up + long * (1 - Math.cos(a))) * u, 0); }], vase: [1.3, (p, k) => { const s = Math.sin(k * Math.PI); p.scale.set(1 + s * .06, 1 + s * .2, 1); p.rotation.z = Math.sin(k * Math.PI * 4) * .06 * (1 - k); }],
  candle: [.3, (p, k) => { p.scale.y = 1 - Math.sin(k * Math.PI) * .05; }], star: [1.6, (p, k) => { p.scale.x = Math.cos(k * k * Math.PI * 4); }], moon: [5, (p, k) => { p.rotation.z = Math.sin(k * Math.PI * 5) * .16 * (1 - k); }],
  flag: [1.6, (p, k) => { p.rotation.z = Math.sin(k * Math.PI * 5) * .12 * (1 - k); p.scale.x = 1 - Math.abs(Math.sin(k * Math.PI * 3)) * .12 * (1 - k); }], desk: [.8, (p, k) => { p.rotation.z = Math.sin(k * Math.PI * 6) * .03 * (1 - k); p.scale.y = 1 - Math.sin(k * Math.PI) * .06; }],
  jug: [1.3, (p, k, u) => { const s = Math.sin(k * Math.PI); p.rotation.z = s * .5; p.position.y = s * 26 * u; }],
  pot: [1.4, (p, k) => { p.rotation.z = Math.sin(k * Math.PI * 10) * .05 * (1 - k); p.scale.y = 1 + Math.abs(Math.sin(k * Math.PI * 5)) * .06 * (1 - k); }], harp: [6 * BEAT + 1, (p, k) => { p.rotation.z = Math.sin(k * Math.PI * 7) * .03; }],
  fan: [1.6, (p, k) => { p.rotation.z = Math.sin(k * Math.PI * 6) * .22 * (1 - k * .6) * Math.min(1, (1 - k) * 4); }],
  pet: [.9, (p, k, u) => { const h = hop((k * 2) % 1) * (k < 1 ? 1 : 0); p.position.y = h * 60 * u; p.scale.set(1 + (.5 - h) * .1, 1 - (.5 - h) * .1, 1); }],
};
function perform(it, calm) {
  const [p] = it.o.children, [secs, move] = TRICKS[it.what] ?? TRICKS.pet, k = it.trick === undefined ? 1 : Math.min(1, Math.max(0, clock - it.trick) / secs), u = it.o.userData.d / F;
  p.position.set(0, 0, 0); p.rotation.z = 0; p.scale.set(1, 1, 1);
  if (k < 1 && !calm) move(p, k, u, it);
  if (it.free) p.renderOrder = ['rug', 'chair', 'bench'].includes(it.what) && k < 1 && !calm ? 1 : -it.o.userData.now;                      // a flying one goes over everything
  if (it.free && !calm) {
    const f = spell('moon'), h = (clock - it.hop) / .55; if (h > 0 && h < 1) p.position.y += Math.sin(h * Math.PI) * 54 * u;
    if (f && it.what !== 'moon') { p.position.y += f * (46 + (it.x * 7 % 60) + Math.sin(clock * 2 + it.x) * 14) * u; p.rotation.z += Math.sin(clock * 1.3 + it.y) * .14 * f; }
  }
  if (it.what === 'talker') settle(it, p, calm);
  const party = spell('lamp');
  if (party && !calm && (it.free || (it.what === 'talker' && !it.asleep))) { const b = (clock - SPELL.lamp) / PARTY.beat * Math.PI, side = Math.round(it.x) % 2 ? 1 : -1; p.position.y += Math.abs(Math.sin(b)) * 24 * party * u; p.rotation.z += Math.sin(b) * side * .1 * party; p.scale.y *= 1 - (1 - Math.abs(Math.sin(b))) * .07 * party; }
  if (it.parts) { for (const q of Object.values(it.parts)) { q.m.visible = false; q.m.renderOrder = p.renderOrder + q.under; } if (it.what === 'candle') PIECES.candle(it.parts, it, calm); else if (it.what === 'vase') PIECES.vase(it.parts, calm || it.grew === undefined ? 1 : Math.min(1, (clock - it.grew) / TRICKS.vase[0]), it.n, null, it); else if ((k < 1 || it.what === 'talker') && !calm) PIECES[it.what](it.parts, k, it.n, it.who, it); else if (it.asleep) snore(it, 1.9); }
  if (it.drop) { const f = Math.min(1, (clock - it.drop.at) / .35); p.position.y += (it.y - it.drop.from) * (1 - f * f) * u; if (f === 1) it.drop = null; }
  if (lift?.it === it && lift.moved) p.scale.multiplyScalar(1.07);
  if (LIGHTS.includes(it.what)) { it.shine ??= glowAt(705, -169, 1, 1, 0, it.o); it.shine.position.set(0, (it.t.h - (it.what === 'lamp' ? 60 : 36)) * it.size * u, .02); it.shine.scale.setScalar((it.what === 'lamp' ? 420 : 260) * it.size * u); if (it.what === 'lamp') it.shine.material.color.setHSL(calm ? .12 : (clock * .22) % 1, party * .9, 1 - party * .35); it.shine.renderOrder = spell('bed') || party ? 2.5 : p.renderOrder + .5; it.shine.material.opacity += ((it.lit ? .85 : 0) - it.shine.material.opacity) * .2; }
}

export function tick(dt, calm) {
  clock += dt;
  if (passer && passes && !calm) passer.children[0].position.set(Math.sin(clock * .5) * .06, Math.sin(clock * 1.3) * .035, 0);
  if (glide) { const k = Math.min(1, Math.max(0, clock - glide.at)), e = k * k * (3 - 2 * k), g = glide; move(g.by * (e - g.done) / (frame[2] - frame[0])); g.done = e; if (k === 1) glide = null; }
  const t = clock - shown; sun = calm ? +sunny : Math.max(0, Math.min(1, sun + (sunny ? dt : -dt) / 1.2)); const bright = sun;
  things.forEach(({ o }, i) => { o.rotation.x = -Math.PI / 2 * (1 - spring((t - .1 - Math.min(i, 12) * .06) / .55)); });
  flames.forEach(([f, o], i) => { f.material.opacity = (calm ? o : o + Math.sin(clock * 2.3 + i * 2) * .06) * (1 - bright * .7); f.renderOrder = spell('bed') ? 2.4 : -28.2; });
  if (day) { const a = bright; day.visible = a > 0; day.children[0].material.opacity = a; const b = spell('bed'); const c = spell('lamp'); dark.visible = b + c > 0; dark.material.opacity = Math.max(b * .66, c * .62);
    disco.forEach((s, i) => { s.visible = c > 0; if (!c) return; const q = calm ? 0 : clock, y = 420 + Math.sin(q * 1.05 + i * 2.4) * 310; s.material.opacity = c * .6; s.position.copy(place(590 + Math.sin(q * .8 + i * 1.9) * 540, y, 14)); s.scale.setScalar((250 + (i % 3) * 50) * 14 / F); }); }
  if (fire && !calm) fire.children[0].scale.set(1 + Math.sin(clock * 7) * .05, 1 + Math.sin(clock * 9.3) * .08 + Math.sin(clock * 5.1) * .06, 1);
  glints.forEach((g, i) => { g.visible = fresh && t > .8; g.scale.setScalar(calm ? 1 : .55 + .45 * Math.sin(clock * 2.6 + i * 2.1)); });  // a new sticker in the book
  if (soon.length) { const now = soon.filter(([at]) => at <= clock); soon = soon.filter(([at]) => at > clock); now.forEach(([, f]) => f()); }
  for (const it of things) perform(it, calm);
  bits.tick(dt);
  aim(cam, frame);
}
