// What each treasure looks like, in a passage and as a small mark on the map.
import * as T from 'three';
import { mesh, cream } from './paper.js';
import { CROWNS, HUES } from './crowns.js';
import { RINGS, METAL } from './rings.js';
import { FISHES, SCALES } from './fish.js';
import { WANDS, MAGIC } from './wands.js';
import { CUPS, GLAZE } from './cups.js';
import { COINS, MINT, SIZE } from './coins.js';
import { cut, tint, FACES, LINES, EDGE } from './gem.js';

const COLOR = { red: '#e2453c', blue: '#4391e6', big: '#9a62dc', dragon: '#3fa56d', little: '#62c4bd', gold: '#f4bd38', old: '#b27a45', moon: '#dfe6ff', black: '#37314f', star: '#ffd95e', magic: '#c46bea', lost: '#c9d6ff' };
const split = name => name.split(' ');
export const colorOf = name => { const [how, what] = split(name); return what === 'crown' ? HUES[how].body : how === 'big' ? { gem: COLOR.big, egg: '#f0b9c8', coin: MINT.big.body, fish: SCALES.big.body }[what] : COLOR[how]; };
const star = r => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, d = i % 2 ? r * .45 : r; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * d, Math.cos(a) * d); } return new T.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false }); };

/** About as big as the prototype's gem. "Big" and "little" ones really are. */
export function trinket(name) {
  const [how, what] = split(name), g = new T.Group(), color = colorOf(name);
  const m = (c = color, flat = true) => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .35, flatShading: flat, side: T.DoubleSide }), gold = COLOR.gold;
  const put = (geo, mat, x = 0, y = 0, z = 0) => mesh(geo, mat, g, x, y, z);
  if (what === 'gem') stone(put, m, color, 1, .24);     // tipped, so its top shows
  if (what === 'egg') {
    put(new T.SphereGeometry(.36, 18, 14), m(color, false)).scale.y = 1.32;
    if (how === 'dragon') for (let i = 0; i < 18; i++) { const y = -.3 + (i % 6) * .13, a = i * 2.4, r = .37 * Math.sqrt(Math.max(.05, 1 - (y / .48) ** 2)); put(new T.OctahedronGeometry(.07), m('#a6e07c'), Math.cos(a) * r, y, Math.sin(a) * r); }
    else put(new T.CylinderGeometry(.365, .365, .07, 18), cream);
  }
  if (what === 'cup') cup(how, put, m);
  if (what === 'coin') coin(how, put, m);
  if (what === 'ring') ring(how, put, m);
  if (name === 'magic wand') magicWand(g, m);
  else if (what === 'wand') { const w = new T.Group(); g.add(w); w.rotation.z = -.5; mesh(new T.CylinderGeometry(.045, .06, .95, 8), m(how === 'star' ? '#f7f0ff' : color), w, 0, -.12, 0); if (how === 'black') mesh(new T.CylinderGeometry(.065, .065, .14, 8), cream, w, 0, .34, 0); else mesh(star(.27), m(COLOR.star), w, 0, .42, -.04); }
  if (what === 'fish') fish(how, put, m);
  if (what === 'crown') crown(how, put, m);
  g.scale.setScalar(how === 'big' ? 1.45 : how === 'little' ? .72 : what === 'crown' ? .92 : 1.05);
  return g;
}

/** A cut gem (js/gem.js), size times as big, tipped forward, then leaned and moved. */
function stone(put, m, color, size, tip = 0, lean = 0, x = 0, y = 0) {
  for (const [light, at] of cut()) { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(at, 3)); geo.scale(size, size, size).rotateX(tip).rotateZ(lean); geo.computeVertexNormals(); put(geo, m(tint(color, light)), x, y, 0); }
}

/** The shapes in a flat drawing's path, which has only M, L, Q, C and Z in it, k times as big. */
function shapesOf(d, k) {
  const all = []; let s;
  for (const [, c, rest] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map((v, i) => v * (i % 2 ? -k : k));
    if (c === 'M') { s = new T.Shape(); all.push(s); s.moveTo(n[0], n[1]); for (let i = 2; i < n.length; i += 2) s.lineTo(n[i], n[i + 1]); }
    if (c === 'L') for (let i = 0; i < n.length; i += 2) s.lineTo(n[i], n[i + 1]);
    if (c === 'Q') for (let i = 0; i < n.length; i += 4) s.quadraticCurveTo(...n.slice(i, i + 4));
    if (c === 'C') for (let i = 0; i < n.length; i += 6) s.bezierCurveTo(...n.slice(i, i + 6));
  }
  return all;
}
/* The coins, the same three as js/coins.js draws flat, struck in relief on both sides. */
function coin(how, put, m) {
  const R = .42, THICK = .09;
  COINS[how].forEach(([d, color, , high], i) => {
    const cut = depth => new T.ExtrudeGeometry(shapesOf(d, R), { depth, bevelEnabled: false, curveSegments: i ? 4 : 10 });
    if (!i) { put(cut(THICK).translate(0, 0, -THICK / 2), m(color)); return; }
    const face = () => cut(high * .16).translate(0, 0, THICK / 2); put(sewn([face(), face().rotateY(Math.PI)]), m(color));
  });
}

/* The cups, the same three as js/cups.js draws flat: all goblets. They stand at -.42. */
function cup(how, put, m) {
  const c = GLAZE[how], turned = (points, color, n = 28) => put(new T.LatheGeometry(points.map(p => new T.Vector2(...p)), n), m(color, false)), curved = (n, ...points) => new T.SplineCurve(points.map(p => new T.Vector2(...p))).getPoints(n).map(p => [Math.max(0, p.x), p.y]);
  const hoop = (y, r, thick, color) => { put(new T.TorusGeometry(r, thick, 8, 32), m(color, false), 0, y, 0).rotation.x = Math.PI / 2; };
  if (how === 'red') {                                   // a round ruby bowl, with gold round its rim and under it
    turned([[0, -.42], [.25, -.42], [.25, -.38], [.12, -.34], [.05, -.27], [.045, -.05], [0, -.05]], c.foot); put(new T.SphereGeometry(.085, 14, 10), m(c.foot, false), 0, -.2, 0).scale.y = .75;
    turned([...curved(14, [0, -.1], [.14, -.085], [.27, 0], [.34, .13], [.345, .27], [.31, .42]), ...curved(10, [.28, .42], [.31, .27], [.3, .13], [.2, .01], [0, -.04])], c.bowl); hoop(.42, .295, .032, c.foot);
  }
  if (how === 'little') {                                // a tulip: its rim is six petals
    turned([[0, -.42], [.22, -.42], [.22, -.37], [.08, -.32], [.045, -.24], [.05, -.1], [0, -.1]], c.foot); put(new T.SphereGeometry(.07, 12, 9), m(c.light, false), 0, -.16, 0);
    const petals = (inside, color) => {
      const geo = new T.LatheGeometry(curved(12, [.02, -.12], [.16, -.09], [.27, .02], [.31, .15], [.3, .27], [.33, .36]).map(([r, y]) => new T.Vector2(Math.max(0, r - inside), y + inside * (y < .1))), 48), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), up = Math.max(0, (y + .12) / .48) ** 2, k = Math.abs(Math.cos(Math.atan2(x, z) * 3)), out = 1 + .09 * up * (k - .4); p.setXYZ(i, x * out, y + up * (k * .17 - .09), z * out); }
      geo.computeVertexNormals(); put(geo, m(color, false));
    };
    petals(0, c.bowl); petals(.018, c.light);
  }
  if (how === 'gold') {                                  // a king's: two handles, and jewels all round
    turned([[0, -.42], [.27, -.42], [.27, -.37], [.18, -.35], [.16, -.31], [.06, -.27], [.045, -.08], [0, -.08]], c.foot); put(new T.SphereGeometry(.08, 14, 10), m(c.bowl, false), 0, -.18, 0).scale.y = .7;
    turned([...curved(14, [0, -.12], [.13, -.1], [.23, 0], [.27, .16], [.285, .32], [.33, .44]), ...curved(10, [.3, .44], [.255, .32], [.235, .16], [.17, .02], [0, -.04])], c.bowl); hoop(.07, .262, .018, c.foot); hoop(.27, .285, .018, c.foot);
    for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9; put(new T.OctahedronGeometry(.052), m(c.gems[(i + 1) % 3]), Math.sin(a) * .292, .17, Math.cos(a) * .292); }
    for (const s of [-1, 1]) put(new T.TubeGeometry(new T.CatmullRomCurve3([[.27, .33], [.4, .4], [.5, .3], [.46, .14], [.34, .05], [.24, .04]].map(([x, y]) => new T.Vector3(s * x, y, 0))), 26, .032, 8), m(c.bowl, false));
  }
}

/* The rings, the same three as js/rings.js draws flat. The hoop stands up, .3 round, with what's on it at the top. */
function ring(how, put, m) {
  const c = METAL[how], band = (thick, wide) => { put(new T.TorusGeometry(.3, thick, 10, 40), m(c.band, false)).scale.z = wide; };
  const solid = (shape, depth, round = .025) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: round, bevelSize: round, bevelSegments: 2, curveSegments: 14 }).translate(0, 0, -depth / 2);
  if (how === 'red') {                                   // a big cut gem in four claws, and a little one on each side
    band(.05, 1.5); stone(put, m, c.stone, .56, 0, 0, 0, .56);
    for (const s of [-1, 1]) { stone(put, m, c.stone, .24, 0, -s * .75, s * .255, .285); for (const z of [-1, 1]) { const claw = put(new T.CylinderGeometry(.022, .03, .34, 7), m(c.band, false), s * .125, .47, z * .125); claw.rotation.set(z * .42, 0, -s * .42); put(new T.SphereGeometry(.034, 8, 6), m(c.band, false), s * .178, .62, z * .178); } }
    put(new T.CylinderGeometry(.1, .06, .1, 12), m(c.dark, false), 0, .35, 0);
  }
  if (how === 'gold') {                                  // three strands in a braid, with a heart
    class Strand extends T.Curve { constructor(p) { super(); this.p = p; } getPoint(t, to = new T.Vector3()) { const a = t * Math.PI * 2, b = a * 7 + this.p, r = .3 + Math.cos(b) * .042; return to.set(Math.sin(a) * r, Math.cos(a) * r, Math.sin(b) * .06); } }
    [0, 1, 2].forEach(i => put(new T.TubeGeometry(new Strand(i * Math.PI * 2 / 3), 84, .042, 6, true), m(i ? c.band : c.dark, false)));
    const h = new T.Shape(); h.moveTo(0, -.2); h.bezierCurveTo(-.32, .02, -.24, .24, -.11, .23); h.quadraticCurveTo(-.02, .22, 0, .12); h.quadraticCurveTo(.02, .22, .11, .23); h.bezierCurveTo(.24, .24, .32, .02, 0, -.2);
    put(solid(h, .1), m(c.stone), 0, .5, 0);
  }
  if (how === 'moon') {                                  // a crescent round a blue stone, and little lights along the band
    band(.042, 1.5); const s = new T.Shape(); s.absarc(0, 0, .23, .7 + .74, .7 - .74 + Math.PI * 2, false); s.absarc(.0765, .0644, .17, .7 - 1.995 + Math.PI * 2, .7 + 1.995, true);   // the two arcs meet at its tips
    put(solid(s, .06, .014), m(c.moon), -.03, .56, 0); put(new T.SphereGeometry(.115, 16, 12), m(c.stone, false), .06, .635, 0);
    for (const a of [.75, 1.15, 1.55]) for (const s of [-1, 1]) put(new T.SphereGeometry(.03, 8, 6), m('#fff8e0', false), s * Math.sin(a) * .345, Math.cos(a) * .345, 0);
  }
}

/** The magic wand, as js/wands.js draws it flat: as plain as the other two, with a crystal on the end. */
function magicWand(g, m) {
  const w = new T.Group(), put = (geo, color, flat, y) => mesh(geo, m(color, flat), w, 0, y, 0); g.add(w); w.rotation.z = -.5;
  put(new T.CylinderGeometry(.045, .06, .85, 8), MAGIC.wood, true, -.17); put(new T.CylinderGeometry(.075, .075, .07, 14), MAGIC.gold, false, .27);
  put(new T.CylinderGeometry(.19, .07, .19, 6), MAGIC.crystal, true, .4); put(new T.CylinderGeometry(.1, .19, .15, 6), MAGIC.light, true, .57);
}

/* The fish, the same three as js/fish.js draws flat. They look along -x. */
function fish(how, put, m) {
  const c = SCALES[how], [fat, wide, nose, end] = { red: [.17, .75, -.46, .12], big: [.25, .8, -.48, .3], gold: [.29, .8, -.42, .14] }[how];
  const R = x => { const u = Math.min(1, Math.max(0, (x - nose) / (end - nose))); return fat * Math.sin(Math.PI * u ** .8) ** .62 + .06 * u; };
  const skin = (x, turn, out = 0) => [x, -Math.cos(turn) * (R(x) + out), Math.sin(turn) * (R(x) + out) * wide];               // turn: round from its belly
  const body = (from, to, color, out = 0) => put(new T.LatheGeometry(Array.from({ length: 13 }, (_, i) => { const x = to + (from - to) * i / 12; return new T.Vector2(R(x) + out, -x); }), 24).rotateZ(Math.PI / 2).scale(1, 1, wide), m(color, false));
  /** A thin fin, from the line a-b out to the curve to(t), rippling, with a lighter or darker edge. */
  const fin = (a, b, to, ripple = .03, waves = 3, tilt = 0) => [[0, .8, c.fin], [.8, 1, c.edge]].forEach(([near, far, color]) => {
    const at = [], index = [], W = 24, H = near ? 1 : 5;
    for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { const t = i / W, k = near + (far - near) * j / H, [x, y] = to(t), x0 = a[0] + (b[0] - a[0]) * t, y0 = a[1] + (b[1] - a[1]) * t; at.push(x0 + (x - x0) * k, y0 + (y - y0) * k, Math.sin(t * Math.PI * 2 * waves) * ripple * k); }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const p = j * (W + 1) + i, q = p + W + 1; index.push(p, p + 1, q, p + 1, q + 1, q); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(at, 3)); geo.setIndex(index); geo.rotateX(tilt); geo.computeVertexNormals(); put(geo, m(color, false));
  });
  const fan = (x, y, a0, a1, long, scallops, dip) => t => { const a = a0 + (a1 - a0) * t, r = long(t) * (1 - dip * Math.abs(Math.cos(t * Math.PI * scallops))); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; };
  const eyes = (x, turn, r) => { for (const s of [-1, 1]) {           // each ball sits on the last: white, then dark, then a glint
    const [px, py, pz] = skin(x, s * turn, -r * .3), ball = (size, color, dx, dy, dz) => put(new T.SphereGeometry(size, 14, 10), m(color, false), px + dx * r, py + dy * r, pz + s * dz * r);
    ball(r, '#ffffff', 0, 0, 0); ball(r * .66, '#1c2036', -.16, .04, .4); ball(r * .24, '#ffffff', -.34, .3, .86);
  } };
  const side = (x, turn, size) => { for (const s of [-1, 1]) { const [px, py, pz] = skin(x, s * turn), f = new T.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(size * .5, size * .55, size, size * .3); f.quadraticCurveTo(size * .95, -size * .4, size * .3, -size * .5); f.closePath(); put(new T.ExtrudeGeometry(f, { depth: .015, bevelEnabled: false, curveSegments: 8 }), m(c.fin), px, py, pz).rotation.set(s * -.25, s * -.55, 0); } };
  put(new T.SphereGeometry(R(end) + .002, 14, 10).scale(.8, 1, wide), m(c.body, false), end - .005, 0, 0);                   // closed where its tail joins
  if (how === 'red') {                                   // long, flowing fins all round
    body(nose, end, c.body); eyes(-.32, 1.8, .05); side(-.16, 1.4, .15);
    fin([.1, .06], [.1, -.06], fan(.08, 0, 1.25, -1.25, t => .44 + .05 * Math.cos(t * Math.PI * 2), 6, .1), .05, 4);
    fin([-.2, .13], [.08, .06], t => [-.2 + t * .42, .34 + Math.sin(t * 2.6) * .16 - .035 * Math.abs(Math.cos(t * Math.PI * 4))], .04, 2); fin([-.22, -.13], [.08, -.06], t => [-.2 + t * .4, -.3 - Math.sin(t * 2.4) * .2 + .035 * Math.abs(Math.cos(t * Math.PI * 4))], .04, 2);
  }
  if (how === 'big') {                                   // a plump tuna, with a pale belly, little yellow fins and a smile
    const half = (color, from, long) => put(new T.LatheGeometry(Array.from({ length: 25 }, (_, i) => { const x = end + (nose - end) * i / 24; return new T.Vector2(R(x), -x); }), 20, from, long).rotateZ(Math.PI / 2).scale(1, 1, wide), m(color, false));
    half(c.belly, Math.PI * 1.5 - 1.3, 2.6); half(c.body, Math.PI * 1.5 + 1.3, Math.PI * 2 - 2.6); eyes(-.3, 1.95, .062); side(-.1, 1.45, .2);
    fin([.3, .05], [.3, -.05], fan(.24, 0, 1.15, -1.15, t => .17 + .24 * Math.abs(2 * t - 1) ** 1.3, 1, 0), .012, 1); fin([-.16, .24], [.04, .22], t => [.02 + t * .06, .44 - t * .12], .01, 1); fin([-.02, -.24], [.12, -.2], t => [.12 + t * .06, -.42 + t * .1], .01, 1);
    const small = []; for (const s of [-1, 1]) for (const x of [.11, .17, .23]) small.push(new T.ConeGeometry(.02, .07, 6).rotateZ(s > 0 ? -.7 : Math.PI + .7).translate(x, s * (R(x) + .015), 0)); put(sewn(small), m(c.small, false));
    for (const s of [-1, 1]) put(new T.TubeGeometry(new T.CatmullRomCurve3([1.05, 1.35, 1.7, 2.05, 2.3].map((turn, i) => new T.Vector3(...skin(-.2 + .035 * Math.sin(i / 4 * Math.PI), s * turn, .001)))), 16, .008, 5), m('#27509a', false));
    put(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const s = i / 6 - 1; return new T.Vector3(...skin(-.445 + .085 * s * s, s * 1.35, .003)); })), 30, .013, 6), m('#1c3566', false));
  }
  if (how === 'gold') {                                  // round and shiny, with a floating double tail
    body(nose, end, c.body); eyes(-.28, 1.9, .06); side(-.12, 1.3, .15);
    const shine = []; for (const s of [-1, 1]) for (let row = 0; row < 7; row++) for (let i = 0; i < 4 - row % 2; i++) { const x = -.14 + i * .076 + (row % 2) * .038, turn = s * (.66 + row * .3); shine.push(new T.SphereGeometry(.052, 10, 6).scale(1, 1.05, .3).rotateY(s * .22).rotateX(s > 0 ? -(turn - Math.PI / 2) : Math.PI - (turn + Math.PI / 2)).translate(...skin(x, turn, -.004))); }
    put(sewn(shine), m(c.shine, false));
    for (const s of [-1, 1]) { fin([.1, .05], [.1, 0], fan(.08, .02, 1.05, .05, t => .5 - .14 * t, 3, .07), .035, 2, s * .3); fin([.1, 0], [.1, -.05], fan(.08, -.02, -.05, -1.2, t => .36 + .16 * t, 3, .07), .035, 2, s * -.3); }
    fin([-.18, .27], [.08, .14], t => [-.14 + t * .32, .42 + Math.sin(t * 2.4) * .07 - .02 * Math.abs(Math.cos(t * Math.PI * 3))], .02, 2); for (const s of [-1, 1]) fin([-.1, -.27], [.04, -.2], t => [.0 + t * .16, -.4 + t * .04], .012, 1, s * .3);
  }
}

/* The crowns, the same three as js/crowns.js draws flat. put, m: from trinket. */
const BAND = .38;                                        // how far round one is
/** A crown's wall, as high as top(a) that far round. 0 is the front. */
function wall(top) {
  const geo = new T.CylinderGeometry(BAND + .05, BAND, 1, 60, 1, true), p = geo.attributes.position, n = p.count / 2;
  for (let i = 0; i < n; i++) p.setY(i, top(i / (n - 1) * Math.PI * 2)); for (let i = n; i < n * 2; i++) p.setY(i, -.3);
  geo.computeVertexNormals(); return geo;
}
/** Points all the way round, n of them, from low to high, with one at the front. */
const points = (n, low, high, curve = 1) => a => { const k = Math.abs(((a * n / (Math.PI * 2)) % 1) * 2 - 1); return low + (high - low) * k ** curve; };
/** A crown's wall in one curved piece, with n points and a round hole through each, r big and at that height. Each point is rings of dots, from its hole out to its edge. */
function pierced(n, height, r) {
  const half = Math.PI / n, R = BAND + .015, wide = half * R, low = -.3, STEPS = 3, at = [], up = [], index = [];
  const top = x => -.06 + .4 * (1 - Math.abs(x) / wide) ** 1.15, span = (k, from, to) => Array.from({ length: k }, (_, i) => from + (to - from) * i / k);
  const edge = [...span(16, -wide, wide).map(x => [x, low]), ...span(6, low, top(wide)).map(y => [wide, y]), ...span(24, wide, -wide).map(x => [x, top(x)]), ...span(6, top(wide), low).map(y => [-wide, y])], E = edge.length;
  for (let k = 0; k < n; k++) {
    const dot = ([x, y], out, normal) => { const a = k * half * 2 + x / R, q = R + (y - low) * .08 + out; at.push(Math.sin(a) * q, y, Math.cos(a) * q); up.push(...(normal ? [Math.sin(a) * normal[2] + Math.cos(a) * normal[0], normal[1], Math.cos(a) * normal[2] - Math.sin(a) * normal[0]] : [0, 1, 0])); };
    const hole = edge.map(([x, y]) => { const d = Math.hypot(x, y - height); return [x / d * r, height + (y - height) / d * r]; });
    const strip = (rows, flip) => { const first = at.length / 3; rows.forEach(row => row.forEach(d => dot(...d))); for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < E; i++) { const p = first + j * E + i, q = first + j * E + (i + 1) % E; index.push(...(flip ? [p, p + E, q, q, p + E, q + E] : [p, q, p + E, q, q + E, p + E])); } };
    for (const side of [1, -1]) strip(Array.from({ length: STEPS + 1 }, (_, j) => edge.map(([x, y], i) => [[hole[i][0] + (x - hole[i][0]) * j / STEPS, hole[i][1] + (y - hole[i][1]) * j / STEPS], side * .018, [0, 0, side]])), side > 0);
    strip([.018, -.018].map(out => hole.map(([x, y]) => [[x, y], out, [-x / r, (height - y) / r, 0]])), true);   // through the hole
    strip([.018, -.018].map(out => edge.map(p => [p, out, [0, 1, 0]])), false);                                    // and along the top
  }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(at, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(up, 3)); geo.setIndex(index); return geo;
}
function crown(how, put, m) {
  const c = HUES[how], round = (a, y, out = 0) => [Math.sin(a) * (BAND + out), y, Math.cos(a) * (BAND + out)], turns = n => Array.from({ length: n }, (_, i) => i * Math.PI * 2 / n);
  const hoop = (y, r, thick, color) => { put(new T.TorusGeometry(r, thick, 8, 30), m(color, false), 0, y, 0).rotation.x = Math.PI / 2; };
  if (how === 'gold') {                                  // a king's: a red cap, five points, and jewels round the band
    put(new T.SphereGeometry(BAND - .03, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), m(c.cap, false), 0, -.14, 0).scale.y = .8;
    put(wall(points(5, .02, .32)), m()); hoop(-.27, BAND, .045, c.band); hoop(-.08, BAND + .02, .03, c.band);
    turns(5).forEach(a => put(new T.SphereGeometry(.07, 10, 8), m(c.body, false), ...round(a, .37, .05)));
    turns(10).forEach((a, i) => put(new T.OctahedronGeometry(.06), m(c.gems[(i + 1) % 3]), ...round(a, -.175, .025)));
  }
  if (how === 'star') {                                  // a night sky, highest at the front, with a star on every rise
    const high = a => .3 * Math.max(0, Math.cos(a)) ** 2;
    put(wall(a => points(6, -.06, .06, .6)(a) + high(a)), m()); hoop(-.27, BAND, .045, c.band);
    turns(6).forEach((a, i) => { const s = put(star(i ? .15 : .29), m(c.star), ...round(a, .16 + high(a) + (i ? 0 : .02), .03)); s.rotation.y = a; });
    turns(9).forEach(a => put(new T.OctahedronGeometry(.035), m(c.star), ...round(a + .35, -.15, .03)));
  }
  if (how === 'lost') {                                  // Princess Bagel's, with a hole cut right through every point, all alike: "My crown has a hole in the middle."
    put(pierced(5, .05, .07), m(c.body, false)); hoop(-.27, BAND + .01, .05, c.band);
    turns(5).forEach(a => put(new T.OctahedronGeometry(.075), m(c.gem), ...round(a, .38, .05)));
  }
}

/** Shapes put together as one, so a lot of little pieces is one thing to draw. */
function sewn(list) {
  const at = [], up = [];
  for (const q of list) { const geo = q.toNonIndexed(); at.push(...geo.attributes.position.array); up.push(...geo.attributes.normal.array); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(at, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(up, 3)); return geo;
}
const PATCHES = ['#e8557a', '#ffd23f', '#3fa7e0', '#5fbd6a', '#f28a34', '#9a62dc'];
/** A cat's toy mouse, sewn from patches, with a string for a tail: it's where the lost crown was, once Princess Bagel is wearing that (js/cat.js). */
export function toyMouse() {
  const g = new T.Group(), m = c => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .35, side: T.DoubleSide }), ink = m('#1c2036');
  const ball = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => mesh(new T.SphereGeometry(r, 18, 12), c, g, x, y, z).scale.set(sx, sy, sz);
  // a ball of patches, across by along, with stitches over the seams. It's made standing up, and laid down nose first.
  const patched = (r, across, along, first, x, y, sx, sy, sz) => {
    const some = PATCHES.map(() => []), stitches = [], wide = Math.PI * 2 / across, long = Math.PI / along, spot = (a, b, k) => new T.Vector3(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)).multiplyScalar(r * k);
    const stitch = (a, b, da, db) => { const p = spot(a - da, b - db, 1.012), q = spot(a + da, b + db, 1.012); stitches.push(new T.CylinderGeometry(.011, .011, p.distanceTo(q), 4).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), q.clone().sub(p).normalize())).translate(...p.add(q).multiplyScalar(.5).toArray())); };
    for (let i = 0; i < across; i++) for (let j = 0; j < along; j++) {
      some[(first + i * 2 + j * 3 + (i * j) % 2) % PATCHES.length].push(new T.SphereGeometry(r, 6, 5, i * wide, wide, j * long, long));
      for (let k = 0; k < 3; k++) { const b = (j + (k + .5) / 3) * long; if (Math.sin(b) > .35) stitch(i * wide, b, .085 / Math.sin(b), 0); if (j) stitch((i + (k + .5) / 3) * wide, j * long, 0, .085); }
    }
    const o = new T.Group(), n = new T.Group(); o.position.set(x, y, 0); o.scale.set(sx, sy, sz); n.rotation.z = Math.PI / 2; o.add(n); g.add(o);
    some.forEach((l, i) => l.length && mesh(sewn(l), m(PATCHES[i]), n, 0, 0, 0)); mesh(sewn(stitches), m('#fff8e6'), n, 0, 0, 0);
  };
  patched(.36, 6, 4, 0, .06, -.12, 1.15, .78, .7); ball(.22, m(PATCHES[2]), -.28, -.15, 0, 1.15, .85, .9); ball(.06, m('#f29ab4'), -.55, -.17, 0);
  for (const z of [-1, 1]) { ball(.17, m(PATCHES[z > 0 ? 1 : 4]), -.12 + z * .05, .2, z * .13, 1, 1.05, .35); ball(.115, m('#f7a9c0'), -.13 + z * .05, .2, z * .13 + .045, 1, 1.05, .3); ball(.045, ink, -.36, -.06, z * .16); }
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[.42, -.2], [.62, -.3], [.76, -.1], [.66, .12], [.82, .3]].map(p => new T.Vector3(...p, 0))), 24, .035, 7), m(PATCHES[5]), g, 0, 0, 0);
  ball(.07, m(COLOR.gold), -.15, -.35, .1);
  g.scale.setScalar(1.05); return g;
}

/** The same thing in ink, drawn around 0, 0 in map units. */
export function inkTrinket(g, name) {
  const [how, what] = split(name), shape = pts => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.fill(); g.stroke(); }, round = (x, y, rx, ry = rx) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.stroke(); };
  g.fillStyle = colorOf(name); g.strokeStyle = '#3f2614'; g.lineWidth = .16;
  if (what === 'gem') { for (const [d, light] of FACES) { g.fillStyle = tint(colorOf(name), light); g.fill(new Path2D(d)); } g.lineWidth = .06; g.stroke(new Path2D(LINES)); g.lineWidth = .15; g.stroke(new Path2D(EDGE)); }
  if (what === 'egg') round(0, 0, .68, .92);
  if (what === 'crown' || what === 'ring' || what === 'fish' || what === 'wand' || what === 'cup' || what === 'coin') { g.save(); if (what === 'coin') g.scale(SIZE[how], SIZE[how]); g.lineWidth = .13; for (const [d, fill, line] of { crown: CROWNS, ring: RINGS, fish: FISHES, wand: WANDS, cup: CUPS, coin: COINS }[what][how]) { const p = new Path2D(d); if (fill !== 'none') { g.fillStyle = fill; g.fill(p, 'evenodd'); } if (line) g.stroke(p); } g.restore(); }
}

/** Its mark on a map, around 0, 0. A spent one is only a faint trace. */
export function markTreasure(g, name, spent, line) {
  g.fillStyle = '#fff6de'; g.strokeStyle = '#5a3820'; g.lineWidth = line; g.beginPath(); g.arc(0, 0, 1.5, 0, 7);
  if (!spent) { g.fill(); g.stroke(); inkTrinket(g, name); return; }
  g.globalAlpha *= .7; g.fill(); g.globalAlpha *= .5; g.setLineDash([.5, .45]); g.stroke(); g.setLineDash([]);
  inkTrinket(g, name);
}
