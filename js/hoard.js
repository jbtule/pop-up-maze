// Inside a treasure place: every treasure of that kind they've ever brought home, poured out in one big pile to push,
// throw and tip about. One more in the pile for each one found, up to MOST.
import * as T from 'three';
import { F, aim, backdrop, picture, place, frameOf } from './diorama.js';
import { toyMouse, trinket } from './trinket.js';
import { pileOf, kindOf } from './gifts.js';
import { shell } from './dragon.js';
import { umbrella } from './witches.js';
import { ask, leaning } from './tilt.js';

const MOST = 140, PAGE = [0, 0, 1180, 820], FLOOR = 742, D = 20;
export const scene = new T.Scene(), cam = new T.Camera();
backdrop(scene, ['#2b2452', '#4a3a7c', '#7a5a94']);
scene.add(new T.HemisphereLight('#ffffff', '#a08ac0', 2.1)); { const l = new T.DirectionalLight('#fff0cf', 2.4); l.position.set(3, 6, 8); scene.add(l); }
picture('shelf', `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="400" viewBox="0 0 2000 400"><rect width="2000" height="400" fill="#8a5a38"/><path d="M0 0H2000V16H0Z" fill="#c08650"/><path d="M0 16H2000V24H0Z" fill="#5b3b2a"/>${[90, 170, 260].map(y => `<path d="M0 ${y}H2000" stroke="#6e452d" stroke-width="4"/>`).join('')}</svg>`, 2000, 400, D + 3, { x: 590, y: FLOOR + 380 }).then(o => scene.add(o)).catch(() => {});

/* A treasure as one shape with its colors in it, so a whole pile of them is drawn at once. */
const baked = new Map();
function bake(name) {
  if (baked.has(name)) return baked.get(name);
  const g = name === 'umbrella' ? umbrella() : name === 'hatched egg' ? shell() : name === 'toy mouse' ? toyMouse() : trinket(name), at = [], up = [], tint = []; g.updateMatrixWorld(true);
  g.traverse(m => {
    if (!m.isMesh) return;
    const geo = m.geometry.toNonIndexed(), mat = Array.isArray(m.material) ? m.material[0] : m.material;
    if (mat.side === T.BackSide) geo.scale(.95, .95, .95);  // an inside: both sides of everything show here, so it's just within the outside
    geo.applyMatrix4(m.matrixWorld);
    if (mat.flatShading) geo.computeVertexNormals();
    at.push(...geo.attributes.position.array); up.push(...geo.attributes.normal.array);
    for (let i = 0; i < geo.attributes.position.count; i++) tint.push(mat.color.r, mat.color.g, mat.color.b);
  });
  const geo = new T.BufferGeometry(); for (const [k, v] of [['position', at], ['normal', up], ['color', tint]]) geo.setAttribute(k, new T.Float32BufferAttribute(v, 3));
  geo.computeBoundingBox(); const { min, max } = geo.boundingBox; geo.translate(-(min.x + max.x) / 2, -(min.y + max.y) / 2, 0);
  const w = max.x - min.x, h = max.y - min.y, it = { geo, r: kindOf(name) === 'wand' || name === 'umbrella' ? (w + h) / 4 : Math.max(w, h) * .47 }; baked.set(name, it); return it;
}

let bodies = [], sets = [], frame = PAGE, clock = 0, held = null, unit = 100, bump = () => {}, kind = '', still = false;
const stuff = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), box = new T.Object3D();

/** Pours out all their treasure of a kind. me: whose (js/progress.js). onBump: called with how hard, as one lands. */
export function open(me, what, calm, onBump) {
  for (const s of sets) { scene.remove(s.mesh); s.mesh.dispose(); }
  sets = []; bodies = []; kind = what; bump = onBump; held = null; still = calm; clock = 0;
  const have = pileOf(me, what), all = have.reduce((n, x) => n + x.n, 0), share = Math.min(1, MOST / all);
  for (const { name, n } of have) {
    const { geo, r } = bake(name), some = Math.max(1, Math.round(n * share)), mesh = new T.InstancedMesh(geo, stuff, some);
    mesh.frustumCulled = false; scene.add(mesh); sets.push({ mesh });
    for (let i = 0; i < some; i++) bodies.push({ mesh, i, base: r, r: 0, x: 0, y: 0, px: 0, py: 0, a: (Math.random() - .5) * .8, turn: Math.random() * 6, spin: 0, wait: 0 });
  }
  bodies.sort(() => Math.random() - .5); fit(); pour();
  if (calm) for (let i = 0; i < 500; i++) step(1 / 90);
}
/* As big as there's room for: a few are huge, and a hundred still fit. */
function fit() {
  const w = frame[2] - frame[0], room = w * Math.min(470, (FLOOR - frame[1]) * .5) * .62, area = bodies.reduce((n, b) => n + Math.PI * b.base * b.base, 0) || 1;
  unit = Math.min(215, Math.sqrt(room / area)); for (const b of bodies) b.r = b.base * unit;
}
function pour() { bodies.forEach((b, i) => { b.x = b.px = 590 + (Math.random() - .5) * (frame[2] - frame[0]) * .6; b.y = b.py = frame[1] - b.r - Math.random() * 60; b.wait = still ? i * .01 : .25 + i * Math.min(.12, 3 / bodies.length); }); }
export function resize(w, h) {
  const was = frame; frame = frameOf(PAGE, w, h);
  if (w < h) { const wide = 1180 * .62, k = w / wide; frame = [590 - wide / 2, FLOOR + 78 - h / k, 590 + wide / 2, FLOOR + 78]; }
  if (bodies.length && (was[0] !== frame[0] || was[1] !== frame[1])) { fit(); for (const b of bodies) { b.x = b.px = Math.min(frame[2] - b.r, Math.max(frame[0] + b.r, b.x)); } }
}
function step(dt) {
  const lean = still ? 0 : leaning(), gx = Math.sin(lean) * 2600, gy = Math.cos(lean) * 2300, live = bodies.filter(b => (b.wait -= dt) <= 0);
  for (const b of live) {
    let vx = (b.x - b.px) * .994, vy = (b.y - b.py) * .994;
    const v = Math.hypot(vx, vy), most = 26; if (v > most) { vx *= most / v; vy *= most / v; }
    b.px = b.x; b.py = b.y; b.x += vx + (gx - (b.x - 590) / (frame[2] - frame[0]) * 700) * dt * dt;  // a little toward the middle, so they heap up there
    b.y += vy + gy * dt * dt;
    if (held?.b === b) { b.x += (held.x - b.x) * .35; b.y += (held.y - b.y) * .35; }
    b.fall = b.y - b.py;
  }
  live.sort((a, b) => a.x - a.r - (b.x - b.r));
  for (let n = 0; n < 4; n++) {
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j]; if (b.x - b.r > a.x + a.r + 24) break;
      const dx = b.x - a.x, dy = b.y - a.y, gap = a.r + b.r, q = dx * dx + dy * dy; if (q >= gap * gap) continue;
      const d = Math.sqrt(q) || 1, by = (gap - d) / d / 2, ma = held?.b === a ? .2 : 1, mb = held?.b === b ? .2 : 1; a.x -= dx * by * ma; a.y -= dy * by * ma; b.x += dx * by * mb; b.y += dy * by * mb;
      if (!n && Math.max(a.fall, b.fall) > 7) bump(Math.max(a.fall, b.fall));
    }
    for (const b of live) {
      if (b.y > FLOOR - b.r) { if (!n && b.fall > 5) { bump(b.fall); b.py = FLOOR - b.r + b.fall * .3; } b.y = FLOOR - b.r; b.px += (b.x - b.px) * .06; }
      if (b.x < frame[0] + b.r) b.x = frame[0] + b.r; if (b.x > frame[2] - b.r) b.x = frame[2] - b.r;
    }
  }
  for (const b of live) {
    const dx = b.x - b.px; if (Math.abs(dx) > .04) b.a += dx / b.r * (kind === 'wand' ? .25 : .8);
    if (kind === 'crown' || kind === 'cup') b.a *= .985;       // these like to stand up
    b.turn += b.spin * dt; b.spin *= .985;
  }
}
let left = 0;
export function tick(dt) {
  clock += dt; left = Math.min(.05, left + dt);
  while (left >= 1 / 120) { step(1 / 120); left -= 1 / 120; }
  for (const b of bodies) {
    box.position.copy(place(b.x, b.y, D)); box.rotation.set(.12, Math.sin(b.turn) * .55 + (Math.abs(b.spin) > .5 ? b.turn : 0), -b.a); box.scale.setScalar(unit * D / F); box.updateMatrix(); b.mesh.setMatrixAt(b.i, box.matrix);
  }
  for (const s of sets) s.mesh.instanceMatrix.needsUpdate = true;
  aim(cam, frame);
}
const spot = (u, v) => [frame[0] + u * (frame[2] - frame[0]), frame[1] + v * (frame[3] - frame[1])];
/** A finger went down: it picks one up. */
export function down(u, v) {
  const [x, y] = spot(u, v), b = bodies.filter(o => Math.hypot(o.x - x, o.y - y) < o.r + 14).sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0];
  held = { b, x, y, far: false }; ask(); return !!b;
}
export function move(u, v) {
  if (!held) return; const [x, y] = spot(u, v); if (Math.hypot(x - held.x, y - held.y) > 6) held.far = true; held.x = x; held.y = Math.min(y, FLOOR - 10);
  if (!held.b) for (const b of bodies) { const d = Math.hypot(b.x - x, b.y - y); if (d < b.r + 40) { b.x += (b.x - x) / (d || 1) * 6; b.y += (b.y - y) / (d || 1) * 6; } }  // a finger through the pile pushes them
}
/** Let go: it flies on. A tap makes it jump and spin instead. True if it was a tap on one. */
export function up() {
  const h = held; held = null; if (!h?.b || h.far) return false;
  if (!still) { h.b.py = h.b.y + 13; h.b.px = h.b.x - (Math.random() - .5) * 6; h.b.spin = 16; }
  return true;
}
