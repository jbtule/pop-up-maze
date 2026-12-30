// The way up to the enchantress: in at the tower's door, round the staircase inside, and in at hers. It's bigger inside than out.
// Each of her four rooms (js/rooms.js) has its own staircase (js/stairs.js); this has the shape they share, and the walk. The steps
// fold out of the wall just ahead. They stop at its painting and turn to look (js/admire.js). A tap goes straight to the top. Not with reduced motion.
import * as T from 'three';
import { AH, AW, EYE, archPath, cream, gl, mesh } from './paper.js';
import { halo } from './halo.js';
import { spring } from './diorama.js';
import { facing, onward, stand } from './admire.js';
import { STAIRS } from './stairs.js';
export { daylight } from './stairkit.js';

const PI = Math.PI;
/** The well: how far out its wall and the steps' open edge are, and how high the wall goes. */
export const R = 6.9, IN = 3.7, TALL = 15.7;
const PATH = 5.2, TURNS = 1.25, EACH = 28, RISE = .27;
export const STEPS = TURNS * EACH;  // EACH: how many steps in one whole turn
const FRONT = 5;                                         // how high the flat front goes: just under the stairs, where they cross over it
const ROOM = 2 * PI / 3;                                 // how far round her room goes. More, and its floor is too close overhead on the stairs
const TOP = STEPS * RISE, SPEED = 7.6, AHEAD = 16;
/** Where something is that's a round the well from where the stairs begin (the right-hand side), r out from the middle, y up. */
export const spot = (a, r, y) => new T.Vector3(Math.cos(a) * r, y, -Math.sin(a) * r);
/** How high the stairs are that far round. */
export const heightAt = a => Math.min(TOP, Math.max(0, a / (2 * PI) * EACH * RISE));
/** Puts o on the wall that far round, facing the middle. */
export const onWall = (o, a, y, out = .05) => { o.position.copy(spot(a, R - out, y)); o.rotation.y = a - PI / 2; return o; };

export const scene = new T.Scene(), cam = new T.PerspectiveCamera(70, 1, .05, 60);
scene.add(new T.HemisphereLight('#dcdcff', '#6d5a86', 1.9));
const sun = new T.DirectionalLight('#ffe6bd', 1.7); sun.position.set(5, 24, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9.5, bottom: -9.5, near: 4, far: 28 }); sun.shadow.bias = -.001; sun.shadow.normalBias = .05;
const lamp = new T.PointLight('#ffcf7a', 11, 12, 1.5); sun.target.position.y = 6; scene.add(sun, sun.target, lamp);
const glowT = halo([255, 233, 166], [255, 190, 90], 210);
/** A soft light around something bright. */
export function glow(to, x, y, z, size, opacity = .6) { const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity })); s.position.set(x, y, z); s.scale.setScalar(size); to.add(s); return s; }

/* The walk: from just inside the door, across the floor, up the stairs and in at hers. */
const line = (() => {
  const pts = [[0, 6.5], [.3, 5.3], [1.3, 3.9], [3.2, 2.7], [4.85, 1.5]].map(([x, z]) => new T.Vector3(x, EYE, z));
  for (let i = 0; i <= TURNS * 24; i++) { const a = i / 24 * 2 * PI; pts.push(spot(a, PATH, heightAt(a) + EYE)); }
  const end = pts.at(-1), on = new T.Vector3(-Math.sin(TURNS * 2 * PI), 0, -Math.cos(TURNS * 2 * PI));
  for (const d of [1.3, 2.6, 5]) pts.push(end.clone().addScaledVector(on, d));
  const c = new T.CatmullRomCurve3(pts, false, 'centripetal'); c.arcLengthDivisions = 600; return c;
})();
const LONG = line.getLength(), END = LONG - 1.9, HERS = LONG - 3.1, at = d => line.getPointAt(Math.min(1, Math.max(0, d / LONG)));
const FOOT = (() => { let d = 0; while (at(d).y < EYE + .1) d += .1; return d; })();   // where the stairs begin

/* One step: a slice of a ring, with a pale front edge. They're all the same, so they share it. */
function slice(from, to, r0, r1, thick) {
  const s = new T.Shape(), n = 4, a = i => from + (to - from) * i / n;
  for (let i = 0; i <= n; i++) s[i ? 'lineTo' : 'moveTo'](Math.cos(a(i)) * r1, Math.sin(a(i)) * r1);
  for (let i = n; i >= 0; i--) s.lineTo(Math.cos(a(i)) * r0, Math.sin(a(i)) * r0);
  s.closePath(); return new T.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }).rotateX(-PI / 2).translate(-R, -thick, 0);   // from its hinge, at the wall
}

let built = null, going = null, clock = 0;
/** Whether that room has a staircase yet. */
export const has = kind => !!STAIRS[kind - 1];
/** Gets one ready ahead of time, and has the device draw it once, so the climb starts smoothly. kind: which of her rooms it goes up to. */
export async function prepare(kind) {
  if (!has(kind) || built?.kind === kind) return;
  if (built) { scene.remove(built.g); built.g.traverse(o => { o.geometry?.dispose(); if (o.isMesh) [o.material].flat().forEach(m => m.map?.dispose()); }); }
  const style = STAIRS[kind - 1](), g = new T.Group(), steps = [], w = 2 * PI / EACH;
  built = { kind, g, steps, move: null, picture: null }; scene.add(g);
  scene.background = new T.Color(style.dark); scene.fog = new T.Fog(style.dark, 12, 30);

  const shell = mesh(new T.CylinderGeometry(R, R, TALL, 56, 16, true), style.wall, g, 0, TALL / 2, 0); shell.castShadow = false;
  const ground = mesh(new T.CircleGeometry(R, 56), style.floor, g); ground.rotation.x = -PI / 2; ground.castShadow = false;
  const lid = mesh(new T.CircleGeometry(R, 56), style.top, g, 0, TALL, 0); lid.rotation.x = PI / 2; lid.castShadow = false;
  for (const y of [.3, TALL - .4]) mesh(new T.CylinderGeometry(R - .05, R - .05, .14, 56, 1, true), style.band, g, 0, y, 0).castShadow = false;

  // The steps, each on a hinge at the wall
  const tread = slice(-w * .02, w * 1.02, IN, R, .3), nose = slice(0, w * .1, IN + .2, R, .09).translate(0, .03, 0);
  for (let i = 0; i < STEPS + 2; i++) {
    const s = new T.Group(), p = new T.Group(); s.rotation.y = i * w; g.add(s);
    p.position.set(R, Math.min(TOP, (i + 1) * RISE), 0); s.add(p); steps.push(p);
    mesh(tread, style.steps[i % style.steps.length], p); mesh(nose, style.trim, p);
    if (i < STEPS + 1) style.rail?.(p, i, w);
  }

  // Her room is a slice of the top of the tower: a wall with the stairs coming up to its door, another on its far side, and a floor over the well
  const hers = new T.Group(), hole = new T.Shape(), turn = TURNS * 2 * PI + w * 1.6, mid = PATH - IN, up = TALL - TOP, left = -IN; hers.position.copy(spot(turn, IN, TOP)); hers.rotation.y = turn; g.add(hers);
  hole.moveTo(left, -.45); hole.lineTo(R - IN, -.45); hole.lineTo(R - IN, up); hole.lineTo(left, up); hole.closePath(); hole.holes.push(archPath(new T.Path(), mid, AW, AH).closePath());
  mesh(new T.ExtrudeGeometry(hole, { depth: .2, bevelEnabled: false, curveSegments: 20 }), [style.front, cream], hers);
  mesh(rim(AW, AH), cream, hers, mid, 0, .12); style.over(hers, mid);
  const far = new T.Group(); far.position.set(0, TOP, 0); far.rotation.y = turn + ROOM + PI; g.add(far);
  mesh(new T.BoxGeometry(R, up + .45, .2), [cream, cream, cream, cream, style.side, style.side], far, -R / 2, (up - .45) / 2, .1); style.far(far);
  const part = new T.Shape(); part.moveTo(0, 0); part.lineTo(R, 0); part.absarc(0, 0, R, 0, ROOM, false); part.closePath();
  const deck = mesh(new T.ExtrudeGeometry(part, { depth: .45, bevelEnabled: false, curveSegments: 28 }), style.deck, hers, -IN, -.52, 0); deck.rotation.x = -PI / 2;
  const back = mesh(new T.CylinderGeometry(R - .08, R - .08, up, 40, 1, true, PI / 2, ROOM), style.room, hers, -IN, up / 2, 0); back.castShadow = false;
  style.inside(hers, mid);
  const warm = new T.PointLight('#ffdf9e', 16, 9, 1.3); warm.position.set(mid - 1.8, 3.6, -2.2); hers.add(warm);
  glow(hers, mid, 1.7, .5, 5, .28);

  // The way they came in, seen from the stairs
  const front = new T.Group(), gate = new T.Shape(); front.position.set(0, 0, R - .12); g.add(front);
  gate.moveTo(-9, -.2); gate.lineTo(-9, FRONT); gate.lineTo(9, FRONT); gate.lineTo(9, -.2); gate.closePath(); gate.holes.push(archPath(new T.Path(), 0, AW, AH, 0).closePath());
  mesh(new T.ExtrudeGeometry(gate, { depth: .5, bevelEnabled: false, curveSegments: 20 }), [style.front, cream], front).castShadow = false;
  mesh(rim(AW, AH), cream, front, 0, 0, -.1); mesh(rim(AW, AH), cream, front, 0, 0, .32);
  for (const side of [-1, 1]) {
    const d = new T.Group(), s = new T.Shape(), r = AW / 2; d.position.set(side * r, 0, .25); front.add(d);
    s.moveTo(0, 0); s.lineTo(0, AH - r); s.absarc(-side * r, AH - r, r, side > 0 ? 0 : PI, PI / 2, side < 0); s.lineTo(-side * r, 0); s.closePath();
    mesh(new T.ExtrudeGeometry(s, { depth: .12, bevelEnabled: false, curveSegments: 14 }), [style.door, cream], d); style.bolts?.(d, -side);
  }
  // The shell is one round wall, so where they come in it's left out
  shell.geometry.setIndex(gap(shell.geometry));
  built.move = style.dress(g);
  // Its painting, and the spot on the stairs that's right in front of it
  g.updateMatrixWorld(true);
  g.traverse(o => { const p = o.userData.picture; if (!p) return; const mid = o.localToWorld(new T.Vector3(0, p.y, 0)); const off = d => { const q = at(d); return Math.hypot(q.x - mid.x, q.z - mid.z); }; let stop = FOOT; for (let d = FOOT; d < HERS; d += .02) if (off(d) < off(stop)) stop = d; built.picture = { ...p, mid, stop }; });

  for (const s of steps) s.rotation.z = 0;               // all of it is seen the once
  still(3); cam.updateMatrixWorld(true);
  g.traverse(o => { if (o.isMesh) o.userData.cull = o.frustumCulled; o.frustumCulled = false; });
  await gl.compileAsync(scene, cam).catch(() => {});
  const small = new T.WebGLRenderTarget(8, 8); gl.setRenderTarget(small); gl.render(scene, cam); gl.setRenderTarget(null); small.dispose();
  g.traverse(o => { o.frustumCulled = o.userData.cull ?? true; });
}
/** The pale edge round an arch. */
function rim(w, h) { const q = new T.Shape(), r = w / 2 + .2; archPath(q, 0, r * 2, h + .2); q.lineTo(w / 2, 0); q.lineTo(w / 2, h - w / 2); q.absarc(0, h - w / 2, w / 2, 0, PI, false); q.lineTo(-w / 2, 0); q.closePath(); return new T.ExtrudeGeometry(q, { depth: .2, bevelEnabled: false, curveSegments: 20 }); }
/** The round wall without the pieces behind the front, which is flat and stands in for them low down. */
function gap(geo) { const p = geo.attributes.position, out = [], i = geo.index.array; for (let n = 0; n < i.length; n += 3) { const x = [0, 1, 2].map(k => p.getX(i[n + k])), z = [0, 1, 2].map(k => p.getZ(i[n + k])), y = [0, 1, 2].map(k => p.getY(i[n + k]) + TALL / 2); if (!(y.every(v => v < FRONT) && z.every(v => v > 0) && x.every(v => Math.abs(v) < 1.7))) out.push(i[n], i[n + 1], i[n + 2]); } return out; }

/* Everything where it is once they've gone d along. */
function still(d) {
  const p = at(d), to = at(d + 3.2), look = to.sub(p); look.y = look.y * .75 + .12;
  // On the stairs they look in across the well as they go, more on a tall screen, straight ahead again for her door, and round to her table
  const k = Math.min(1, Math.max(0, (d - FOOT + 1) / 5), Math.max(0, (HERS - 1 - d) / 7)), q = Math.min(1, Math.max(0, (d - HERS + 1) / 2.2)), a = (cam.aspect < .95 ? .62 : .42) * k * k * (3 - 2 * k) + .85 * q * q * (3 - 2 * q), x = look.x; look.x = x * Math.cos(a) + look.z * Math.sin(a); look.z = look.z * Math.cos(a) - x * Math.sin(a);
  // At the painting they turn right to it, and step back so all of it shows
  const pic = built?.picture, f = pic ? facing(d, pic.stop) : 0; let lens = fov;
  if (f) {
    const s = stand(pic.wide, pic.high, cam.aspect, fov, 3.2), out = Math.hypot(pic.mid.x, pic.mid.z), r = Math.hypot(p.x, p.z), k = 1 + (Math.min(PATH, out - s.back) / r - 1) * f;
    p.x *= k; p.z *= k; p.y += (pic.mid.y - p.y) * f; lens += (s.fov - fov) * f;
    // Once they're past, it's straight out at the wall: the painting would soon be behind them, and they'd spin round the other way
    const go = look.length(), b = d < pic.stop ? pic.mid.clone().sub(p) : new T.Vector3(p.x, 0, p.z), flat = Math.hypot(look.x, look.z), yaw = Math.atan2(look.x, look.z), by = Math.atan2(b.x, b.z) - yaw, pitch = Math.atan2(look.y, flat), up = Math.atan2(b.y, Math.hypot(b.x, b.z));
    const y = yaw + Math.atan2(Math.sin(by), Math.cos(by)) * f, q = pitch + (up - pitch) * f; look.set(Math.sin(y) * Math.cos(q), Math.sin(q), Math.cos(y) * Math.cos(q)).multiplyScalar(go);
  }
  if (Math.abs(cam.fov - lens) > .01) { cam.fov = lens; cam.updateProjectionMatrix(); }
  cam.position.copy(p); cam.lookAt(p.clone().add(look));
  lamp.position.copy(p).addScaledVector(look.normalize(), .7).add(new T.Vector3(0, .7, 0));
}
/** Walks up. on: { step, chime(i) } for its sounds. Resolves at the top, or once it's tapped. */
export function climb(on) {
  built.steps.forEach(s => { s.rotation.z = PI / 2; s.visible = false; s.at = null; });
  still(0);
  return new Promise(done => { going = { d: 0, t: 0, held: 0, on, done, notes: 0 }; });
}
/** A tap: straight to the top. The one that started it doesn't count. */
export function skip() { if (going?.t > .7) finish(); }
function finish() { const { done } = going; going = null; done(); }
/** How bright it still is: it goes dark at the very end, and comes up from dark. */
export const shade = () => (going ? Math.min(1, going.t * 3, (END - going.d) / .7 + .02) : 0);

let fov = 70;                                             // as wide as it is, when they're not at the painting
export function resize(w, h) { cam.aspect = w / h; cam.fov = fov = Math.min(84, 2 * Math.atan(Math.tan(37 * PI / 180) / cam.aspect) * 180 / PI); cam.updateProjectionMatrix(); }
export function tick(dt) {
  clock += dt; built?.move?.(clock);
  if (!going) return;
  const g = going, was = g.d; g.t += dt;
  const go = dt * SPEED * Math.min(1, .3 + g.t * .5, .3 + (END - g.d) / 5);
  if (built.picture) Object.assign(g, onward(g, built.picture.stop, go, dt)); else g.d += go;
  g.d = Math.min(END, g.d);
  const beat = d => Math.floor(d / 1.31);
  if (beat(g.d) > beat(was)) g.on.step();
  const n = (g.d - FOOT) / (END - FOOT) * 9; if (n > g.notes && g.notes < 9) g.on.chime(g.notes++);
  // The steps come out of the wall a little ahead, one after another
  const near = Math.max(0, g.d - FOOT) / (LONG - FOOT) * STEPS * 1.1 + AHEAD * Math.min(1, .3 + g.t / 1.2);
  built.steps.forEach((s, i) => { if (s.at === null && i < near) s.at = g.t; if (s.at === null) return; const k = (g.t - s.at) / .5; s.visible = true; s.rotation.z = PI / 2 * (1 - spring(k)); });
  still(g.d);
  if (g.d >= END) finish();
}
