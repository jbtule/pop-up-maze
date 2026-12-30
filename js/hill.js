// The start screen: a hill overlooking the labyrinth, as in design/hill-*.jpg. The labyrinth here is scenery: always the
// same one, never the maze about to be played, so the view gives nothing away.
import * as T from 'three';
import { F, MY, aim, card, flat, frameOf, glow, glowAt, land, picture, place, shaded, spring } from './diorama.js';
import { CLOUD, SUN } from './daytime.js';
import { seeded } from './maze.js';
import { svgOf } from './infinity.js';
import { INFINITY } from './words.js';
import { heap } from './heap.js';
import { dragon } from './dragon.js';
import { firework, witch } from './witches.js';
import { ask, leaning, ownSwing } from './tilt.js';
import { legs } from './legs.js';
import { poseAt } from './walk.js';

const EYE = 18, SIDE = 20, NEAR = 25.4, N = 21, CELL = SIDE / N, TALL = .62;  // the labyrinth: how far down it is, its size, and its walls'
const WIDE = [0, 0, 1180, 820], HIGH = [196, 40, 1214, 1230];  // the part of the page to show on a wide screen and on a tall one
const LOW = [170, 392];                                 // on a tall screen their own hill moves down, under the labyrinth

export const scene = new T.Scene(), cam = new T.Camera();
const grow = [], sway = [], hung = [], near = new T.Group();       // what pops up, what drifts, what hangs, and their own hill
let clock = 0, shown = -9, frame = WIDE, tall = false, zoom = 0, pile = null, walls = null, mat = null, settled = false, target = [705, 700];
const house = [], puffs = [], spires = [];              // the towers, one for each level
let level = 1, shots = [];                              // the witch's fireworks: { f, at }
// Who hangs over the labyrinth, once they've come: o, whether they're here, when they came, and when they were last tapped
const guests = { dragon: { o: null, here: false, came: -9, flapped: -9 }, witch: { o: null, here: false, came: -9, flapped: -9 } };

/* ---- the sky ---- */
const SKIES = [['#15183f', '#3c4088', '#6a64a8'], ['#4fa9e8', '#a5d8f6', '#e6f5fd']].map(shaded);        // night, day
const nightly = [], daily = [], painted = [], clouds = [];     // what's only there by night or by day, and what changes color: [paint, night's, day's]
let sunny = false;
const page = ({ w, h, svg }) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg>`;
scene.add(new T.HemisphereLight('#ffffff', '#8f86c8', 1.5)); { const l = new T.DirectionalLight('#fff0cf', 1.6); l.position.set(3, 6, 8); scene.add(l); }
const shine = (x, y, d, r, opacity, to = scene) => glowAt(x, y, d, r, opacity, to);

/* What hangs from above: o on its string at x, with y its middle, d away. own: how it swings (js/tilt.js). It turns about the top of
   the screen, wherever that is, so its string always points the way it's hanging. */
function hang(o, x, y, d, r, own) { hung.push({ o, x, y, d, r, ...own, from: o.position.clone(), at: 0, speed: 0 }); }
function swing(dt, calm) {
  const down = calm ? 0 : leaning();
  for (const h of hung) {
    for (let t = Math.min(dt, .1); t > 0; t -= .016) { const s = Math.min(t, .016); h.speed += ((down * h.follow - h.at) * h.pace * h.pace - h.speed * h.pace * h.ease) * s; h.at += h.speed * s; }
    const a = calm ? 0 : h.at + Math.sin(clock * h.pace * .2 + h.x) * .03, top = place(h.x, Math.min(frame[1], h.y - 60) - 10, h.d), dx = h.from.x - top.x, dy = h.from.y - top.y;
    h.o.rotation.z = a; h.o.position.set(top.x + dx * Math.cos(a) - dy * Math.sin(a), top.y + dx * Math.sin(a) + dy * Math.cos(a), h.from.z);
  }
}
/* The cottage's walk, once it's been tapped: when, how far, and how many steps it has taken. hen: its legs. bare: the grass it stood on. dust: from it sitting down. */
let stroll = null, hen = null, bare = null, tell = () => {}; const dust = [], HOME = [210, 702];
/** fn hears what the cottage does as it walks: 'house up', 'house step', 'house turn', 'house down', and 'house home'. */
export const hears = fn => { tell = fn; };
function stand(o) {
  const c = house[0]; if (!c || !hen) return;
  c.position.copy(place(HOME[0] + (o?.x ?? 0), HOME[1] - (o?.lift ?? 0), c.userData.d)); c.rotation.z = o?.tilt ?? 0; c.scale.set(o?.wide ?? 1, o?.high ?? 1, 1);
  hen.userData.pose(o); bare.visible = !!o && o.lift > 1; house[1].position.copy(place(205 + (o?.x ?? 0), 600 - (o?.lift ?? 0), 20.1));
  dust.forEach((p, i) => { const k = o?.dust ?? 0, side = i % 2 ? 1 : -1; p.visible = k > 0 && k < 1; p.position.copy(place(HOME[0] + side * (150 + (i >> 1) * 28 + k * 70), HOME[1] - 6 - Math.sin(k * 2.2) * (14 + i * 4), 19.9)); p.scale.setScalar((9 + (i % 3) * 5 + k * 12) * 19.9 / F); p.material.opacity = (1 - k) * .75; });
}
function walk(calm) {
  if (!stroll) return;
  const { from, far } = stroll, o = poseAt(clock - from, far, calm);
  if (o && o.lift > 1 && !stroll.up) { stroll.up = true; tell('house up'); }
  if (o && o.steps !== stroll.steps) { stroll.steps = o.steps; if (o.steps % 1000) tell('house step'); }
  if (o && o.wide < 1 && !stroll.turned) { stroll.turned = true; tell('house turn'); }
  if ((!o || o.home) && !stroll.sat) { stroll.sat = true; tell('house down'); tell('house home'); }
  if (!o) stroll = null; stand(o);
}
/** Straight home, however far it had got. */
function stayHome() { if (stroll && !stroll.sat) tell('house home'); stroll = null; stand(null); }
/** A tap on the cottage, at a spot on the page: it gets up and goes for a walk. */
function knock(x, y) {
  const [left, top] = own(20, 330); if (!settled || stroll || zoom || !hen || clock - shown < 2 || x < left || x > left + 375 || y < top || y > top + 370) return false;
  stroll = { from: clock, far: own(420, 0)[0] - frame[0] + 40, steps: 0 }; return true;
}
/** A tap at a spot on the screen. If the moon or a star is there it swings, and the device is asked whether it can
    swing them too. Returns which it was, for its sound, or null. The cottage makes its own sounds.
    calm: nothing swings, and the cottage only stands up. */
export function nudge(u, v, calm) {
  const x = frame[0] + u * (frame[2] - frame[0]), y = frame[1] + v * (frame[3] - frame[1]);
  const hit = !calm && hung.find(h => { if (!h.o.visible) return false; const l = h.y - Math.min(frame[1], h.y - 60) + 10; return Math.hypot(x - h.x - Math.sin(h.at) * l, y - h.y + (1 - Math.cos(h.at)) * l) < h.r; });
  if (!hit) return knock(x, y) ? 'house' : null;
  hit.speed += (x < hit.x + Math.sin(hit.at) * 60 ? 1 : -1) * hit.pace * .3; ask(); for (const [who, g] of Object.entries(guests)) if (hit.o === g.o) { g.flapped = clock; if (who === 'witch') cast(clock); return who; }
  return hit.x === 716 ? 'moon' : 'star';
}
const star = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .42 : 1, a = i * Math.PI / 5; star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
for (const [i, [x, y, r]] of [[60, 68, 12], [590, 43, 12], [870, 190, 9], [930, 83, 16], [1030, 150, 11], [1120, 189, 12], [1130, 59, 14], [-120, 130, 13], [-300, 60, 11], [1330, 110, 13], [1500, 200, 10], [330, -120, 12], [820, -190, 14], [500, -330, 12], [1010, -420, 11]].entries()) {
  const g = new T.Group(), d = 78, k = d / F; g.position.copy(place(x, y - 900, d)); g.scale.setScalar(k);
  const s = new T.Mesh(new T.ShapeGeometry(star), flat({ color: '#ffe08a' })), rim = new T.Mesh(new T.ShapeGeometry(star), flat({ color: '#fffaf0' })), string = new T.Mesh(new T.PlaneGeometry(1.4, 900).translate(0, -450, 0), flat({ color: '#8f8cb8' }));
  s.scale.setScalar(r * .82); rim.scale.setScalar(r * 1.08); s.position.set(0, -900, 1); rim.position.set(0, -900, .5); g.add(string, rim, s); scene.add(g); hang(g, x, y, d, r + 16, ownSwing(i)); painted.push([c => string.material.color.set(c), '#8f8cb8', '#e3eef8']);
  if (i % 2) nightly.push(g); else { nightly.push(s, rim); clouds.push([g, d, .55 + r * .035]); }          // a cloud for every other star
}

/* ---- the land. It runs on past the drawing's edges, for wider and taller screens ---- */
const FAR = [land('M-1200 1500V380Q-240 444 -10 330Q180 236 400 290T800 262T1190 292Q1490 452 2400 300V1500Z', 72, ['#4b4f97', '#4b4f97', 0, 1], '#aeaad8'),
  land('M-1200 1500V400Q-400 476 -10 372Q260 300 520 340T1190 326Q1600 272 2400 380V1500Z', 60, ['#5d5fa8', '#5d5fa8', 0, 1], '#bdb9e2'),
  land('M-1200 3400V600Q-390 640 -10 560Q180 520 330 610Q500 716 760 742T1190 716Q1480 627 2400 760V3400Z', 24.2, ['#3c7566', '#1f4349', 540, 1100], '#d7efd0', 4)];
const OWN = land('M-1200 3400V640Q-410 685 -10 600Q150 566 300 632Q430 690 470 760Q520 860 500 1500V3400Z', 20.4, ['#4f8f73', '#234b50', 570, 1000], '#d7efd0', 4);
scene.add(...FAR); near.add(OWN); scene.add(near);
[[FAR[0], ['#4b4f97', '#4b4f97', '#aeaad8'], ['#8fc3de', '#8fc3de', '#eaf6fb']], [FAR[1], ['#5d5fa8', '#5d5fa8', '#bdb9e2'], ['#93cdb4', '#93cdb4', '#e8f7ea']],
  [FAR[2], ['#3c7566', '#1f4349', '#d7efd0'], ['#74bf6d', '#3f8f5c', '#f0fae0']], [OWN, ['#4f8f73', '#234b50', '#d7efd0'], ['#8bcf74', '#4a9c60', '#f0fae0']]].forEach(([o, night, day]) => painted.push([c => o.userData.paint(...c), night, day]));
const PATHS = ['M330 700Q520 690 600 728Q690 762 699 759L685 735H725L735 765Q740 782 660 784Q560 780 460 754Q300 730 330 700Z',
  'M690 740H722Q742 830 700 900Q640 980 640 1500H400Q460 960 610 880Q690 820 690 740Z'].map(d => land(d, 23.6, ['#e8d9b4', '#e8d9b4', 0, 1], '#fff6de', 3));
scene.add(...PATHS);

/* ---- the labyrinth: real walls, on a floor ---- */
{ const random = seeded(12), n = N, open = new Set(), id = (x, y) => y * n + x, mid = (n - 1) / 2, court = (x, y) => Math.abs(x - mid) <= 1 && Math.abs(y - mid) <= 1;
  const seen = new Set([id(mid, n - 1)]), stack = [[mid, n - 1]];
  while (stack.length) {
    const [x, y] = stack.at(-1), next = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !seen.has(id(a, b)) && !court(a, b));
    if (!next.length) { stack.pop(); continue; }
    const [a, b] = next[Math.floor(random() * next.length)]; seen.add(id(a, b)); open.add([id(x, y), id(a, b)].sort((p, q) => p - q).join()); stack.push([a, b]);
  }
  const runs = [], shut = (a, b, c, d) => !(open.has([id(a, b), id(c, d)].sort((p, q) => p - q).join()) || (court(a, b) && court(c, d)));
  for (let y = 0; y <= n; y++) for (let x = 0, from = -1; x <= n; x++) { const w = x < n && (y === 0 || (y === n ? x !== mid : shut(x, y - 1, x, y))); if (w && from < 0) from = x; if (!w && from >= 0) { runs.push([from, y, x, y]); from = -1; } }
  for (let x = 0; x <= n; x++) for (let y = 0, from = -1; y <= n; y++) { const w = y < n && (x === 0 || x === n || shut(x - 1, y, x, y)); if (w && from < 0) from = y; if (!w && from >= 0) { runs.push([x, from, x, y]); from = -1; } }
  walls = new T.Group(); walls.position.set(0, -EYE, -NEAR - SIDE / 2); scene.add(walls);
  // left and right faces, top, foot, front, back: each its own paper, as drawn
  const c = ['#8590c6', '#5b659f', '#d3d1ec', '#d3d1ec', '#6b76b0', '#6b76b0'].map(color => flat({ color, side: T.FrontSide })), box = new T.BoxGeometry(1, 1, 1);
  const body = new T.InstancedMesh(box, c, runs.length), rim = new T.InstancedMesh(box, flat({ color: '#efe8f4', side: T.FrontSide }), runs.length), top = new T.InstancedMesh(box, c[2], runs.length), m = new T.Matrix4(), q = new T.Quaternion();
  runs.forEach(([a, b, x, y], i) => {
    const X = ((a + x) / 2 - n / 2) * CELL, Z = ((b + y) / 2 - n / 2) * CELL, w = (x - a) * CELL + .2, z = (y - b) * CELL + .2, put = (o, h, y0, grow) => o.setMatrixAt(i, m.compose(new T.Vector3(X, y0 + h / 2, Z), q, new T.Vector3(w + grow, h, z + grow)));
    put(body, TALL, 0, 0); put(rim, .035, TALL, .05); put(top, .012, TALL + .035, -.01);
  });
  walls.add(body, rim, top);
  const floor = new T.Mesh(new T.PlaneGeometry(SIDE + 1.1, SIDE + 1.1).rotateX(-Math.PI / 2), flat({ color: '#bdb9de' })); floor.position.set(0, -EYE - .01, -NEAR - SIDE / 2); scene.add(floor);
  const edge = new T.Mesh(new T.PlaneGeometry(SIDE + 1.3, SIDE + 1.3).rotateX(-Math.PI / 2), flat({ color: '#efe8f4' })); edge.position.copy(floor.position); edge.position.y -= .03; scene.add(edge);
  for (let i = 0; i < 13; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, opacity: .9 })); s.position.set((random() - .5) * SIDE * .9, -EYE + .7, -NEAR - (.05 + random() * .9) * SIDE); s.scale.setScalar(1); s.renderOrder = -30; scene.add(s); sway.push([s, 0, i]); nightly.push(s); } }

/* ---- the cards ---- */
const DRAGON = [968, 286];                            // far off, over the back of the labyrinth
const WITCH = [500, 262];                            // the same, on the other side of the moon
const COURT = MY + F * EYE / (NEAR + SIDE / 2);           // the court's middle, on the page
const GATE = 24.1;                                    // just in front of the grass, so all of it shows
/** Resolves once everything is drawn. */
export const ready = (async () => {
  const stand = async (name, d, o, delay, to = scene) => { const c = await card(name, d, o); c.userData.delay = delay; to.add(c); grow.push(c); return c; };
  const moon = new T.Group(); shine(716, 246, 79, 190, .45, moon); const face = await card('moon', 77), sun = await picture('sun', page(SUN), SUN.w, SUN.h, 77, { x: 716, y: 246 + SUN.h * .56, scale: 1.12 }); moon.add(face, sun); nightly.push(face); daily.push(sun);
  for (const [g, d, size] of clouds) { const [c] = (await picture('cloud', page(CLOUD), CLOUD.w, CLOUD.h, d, { x: 0, y: 0 })).children; c.scale.setScalar(size * F / d); c.position.set(0, -900 - CLOUD.h / 2 * size, 2); g.add(c); daily.push(c); }
  const string = new T.Mesh(new T.PlaneGeometry(2 * 77 / F, 900 * 77 / F).translate(0, 450 * 77 / F, 0), flat({ color: '#a9a6cf' })); string.position.copy(place(716, 134, 77.1)); moon.add(string); scene.add(moon); hang(moon, 716, 246, 77, 112, { pace: 3.4, follow: .85, ease: .28 });
  for (const name of ['tower', 'tower2', 'tower3', 'tower4']) spires.push(await stand(name, NEAR + SIDE / 2, { x: 705, y: COURT + 6, foot: 10, scale: 1.02 }, .35));
  spires.forEach((s, i) => { s.visible = i === level - 1; });
  nightly.push(shine(705, 715, GATE - .1, 60, .8));
  await stand('gate', GATE, { x: 705, y: 752, foot: 14 }, .55);
  for (const [who, make, at, pace, size] of [['dragon', dragon, DRAGON, 2.6, .3], ['witch', witch, WITCH, 2.9, .37]]) { const o = await make(52, size), g = guests[who]; o.position.copy(place(...at, 52)); o.visible = g.here; scene.add(o); hang(o, ...at, 52, 44, { pace, follow: .8, ease: .3 }); g.o = o; }
  for (const [x, y, s] of [[548, 800, 1], [705, 812, .9], [885, 795, 1.1], [1015, 775, .9], [1128, 772, .85], [1290, 790, 1]]) await stand('tuft', 23, { x, y, foot: 8, scale: s }, .5 + (x % 7) * .03);
  for (const [x, y] of [[640, 818], [950, 818], [1080, 800], [1220, 812]]) await stand('flower', 22.8, { x, y, foot: 6 }, .7);
  for (const [x, y, s] of [[28, 700, 1], [66, 795, 1.1], [405, 790, 1.1], [-110, 720, 1], [-260, 790, 1.2]]) await stand('tuft', 20, { x, y, foot: 8, scale: s }, .5, near);
  for (const [x, y] of [[30, 768], [430, 768], [-170, 780]]) await stand('flower', 19.9, { x, y, foot: 6 }, .7, near);
  nightly.push(shine(200, 690, 20.2, 120, .5, near));
  near.add(mat = await card('rug', 20));
  house.push(await stand('cottage', 19.95, { foot: 34 }, .3, near), shine(205, 600, 20.1, 235, .5, near), await stand('doorstep', 19.98, {}, .3, near));
  const round = new T.CircleGeometry(1, 28);
  bare = new T.Mesh(round, new T.MeshBasicMaterial({ color: '#2f6b57', transparent: true, opacity: .55, depthWrite: false })); bare.position.copy(place(HOME[0] + 2, HOME[1] - 8, 20.05)); bare.scale.set(178 * 20.05 / F, 24 * 20.05 / F, 1); bare.renderOrder = -20.05; bare.visible = false; near.add(bare);
  for (let i = 0; i < 6; i++) { const p = new T.Mesh(round, new T.MeshBasicMaterial({ color: '#e6e0cf', transparent: true, depthWrite: false })); p.renderOrder = -19.9; p.visible = false; near.add(p); dust.push(p); }
  hen = await legs(19.97); hen.position.copy(place(...HOME, 19.97)); near.add(hen);
  for (let i = 0; i < 3; i++) { const p = new T.Mesh(round, new T.MeshBasicMaterial({ color: '#d9d5f0', transparent: true, opacity: 0, depthWrite: false })); p.renderOrder = -21; near.add(p); puffs.push(p); house.push(p); }
  daylight(sunny);
})();

/** Night, or day while the next maze is a sunlit one. */
function daylight(on) {
  sunny = on; scene.background = SKIES[+on];
  for (const o of nightly) o.visible = !on;
  for (const o of daily) o.visible = on;
  for (const [paint, ...colors] of painted) paint(colors[+on]);
}
daylight(false);

/* The infinity tower, a different one after every maze. */
let forever = null, looks = '';
async function standForever(look) {
  if (looks !== `${look}`) {
    const mine = looks = `${look}`, c = await picture('forever' + look, svgOf(look), 170, 350, NEAR + SIDE / 2, { x: 705, y: COURT + 6, foot: 10, scale: 1.02 }); if (mine !== looks) return;
    if (forever) { scene.remove(forever); grow.splice(grow.indexOf(forever), 1); }
    c.userData.delay = .35; scene.add(c); grow.push(c); forever = c;
  }
  if (forever) forever.visible = level === INFINITY;
}
/** Whose hill it is. level: which tower stands in the labyrinth. home: the treasure they've brought back. gifts: the first one came with the cottage. fresh: it's new,
    so it pops up last. day: the sun is up. */
export function dress({ home, gifts, level: now, look, egg, witch: called, day }, fresh = false) {
  if (day !== sunny) daylight(day);
  guests.dragon.here = egg === 3; guests.witch.here = called === 2; for (const g of Object.values(guests)) if (g.o) g.o.visible = g.here;
  level = now; spires.forEach((s, i) => { s.visible = i === level - 1; }); if (forever) forever.visible = false;
  if (look) ready.then(() => standForever(look)).catch(e => console.error(e));
  if (pile) { near.remove(pile); pile.traverse(o => o.geometry?.dispose()); }
  settled = gifts.length > 0; stayHome();
  pile = heap(settled ? [] : home, 205, 690, 20); near.add(pile);
  ready.then(() => { for (const o of house) o.visible = settled; mat.visible = !settled; house[0].userData.delay = fresh ? 1.5 : .3; });
}
/** Her firework goes up from the end of her wand, wherever she's swung to. */
function cast(at) { if (shots.length < 4) shots.push({ f: null, at }); }
/** The dragon has just hatched, or the witch has been for her wand: down they come on a string, and show what they can do, after secs. */
export function arrive(who, secs) { guests[who].came = clock; guests[who].flapped = clock + secs; if (who === 'witch') cast(clock + secs); }
export const isSettled = () => settled;
/** Pops up from the page. */
export function open(calm) { shown = calm ? -9 : clock; zoom = 0; stayHome(); }
export function resize(w, h) {
  tall = w < h * .95; frame = frameOf(tall ? HIGH : WIDE, w, h);
  near.position.copy(tall ? place(705 + LOW[0], -169 + LOW[1], 20).setZ(0) : new T.Vector3());
  PATHS.forEach((p, i) => { p.visible = !!i === tall; });
}
/** Down the hill to the gate, or in at the cottage door: k from 0 to 1. */
export const approach = (k, door = false) => { zoom = k; target = door ? own(222, 660) : [705, 700]; };
/** A spot by the cottage, on the page: it moves down with their hill on a tall screen. */
const own = (x, y) => (tall ? [x + LOW[0], y + LOW[1]] : [x, y]);
const onScreen = ([x, y]) => [(x - frame[0]) / (frame[2] - frame[0]), (y - frame[1]) / (frame[3] - frame[1])];
/** Where the gate is on the screen, from 0 to 1 each way. */
export const gate = () => onScreen([705, 754]);
export const door = () => onScreen(own(222, 700));

export function tick(dt, calm) {
  clock += dt;
  const t = clock - shown;
  for (const c of grow) c.rotation.x = -Math.PI / 2 * (1 - spring((t - .1 - c.userData.delay) / .7));
  walls.scale.y = Math.max(.001, spring((t - .15) / .8));
  if (!calm) for (const [o, by, i] of sway) if (by) o.rotation.z = Math.sin(clock * .7 + i) * by; else o.material.opacity = .65 + Math.sin(clock * 1.6 + i * 2) * .3;
  swing(dt, calm); walk(calm);
  if (!calm) for (const { o, came, flapped } of Object.values(guests)) if (o?.visible) { o.position.y += (1 - spring((clock - came - .7) / 1.1)) * 16; o.userData.flap(clock, clock > flapped ? Math.max(0, 1 - (clock - flapped) / 1.6) : 0); }
  const { o: fiery, flapped } = guests.dragon; if (fiery?.visible) fiery.userData.act(clock - flapped, calm);
  shots = shots.filter(s => {
    if (clock < s.at) return true;
    if (!s.f) { const { x, y, z } = guests.witch.o.position, px = 705 + x * F / -z, py = MY - y * F / -z; s.f = firework(scene, 51, [px + 24, py - 21], tall ? [px + 50 + Math.random() * 36, py - 118 - Math.random() * 22] : [640 + Math.random() * 60, 72 + Math.random() * 16]); }
    return s.f.tick(calm ? (clock - s.at < 1.2 ? 1.1 : 9) : clock - s.at);          // with reduced motion, it's just there for a moment
  });
  const at = house[0] && stroll ? poseAt(clock - stroll.from, stroll.far, calm) : null, ox = at?.x ?? 0, oy = at?.lift ?? 0;
  puffs.forEach((p, i) => { const k = calm ? (i + 1) / 4 : (clock * .11 + i / 3) % 1; p.position.copy(place(108 + ox + Math.sin(k * 5 + i) * 10 + k * 26, 292 - oy - k * 110, 20.1)); p.scale.setScalar((8 + k * 14) * 20 / F); p.material.opacity = t > 2 ? Math.sin(k * Math.PI) * .5 : 0; });
  const e = zoom * zoom * (3 - 2 * zoom), g = target, k = 1 - e * .9;
  aim(cam, frame.map((v, i) => g[i % 2] + (v - g[i % 2]) * k));
}
