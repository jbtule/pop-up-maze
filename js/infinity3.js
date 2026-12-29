// The infinity tower at the center, to go with the one on the hill: the same shaft, room, roof, tip and colors (js/infinity.js).
import * as T from 'three';
import { archPath, cream, mat, mesh } from './paper.js';
import { partsOf } from './infinity.js';
import { box, lit, oak, openings, paint, tube } from './spires.js';
const PI = Math.PI, S = 5.2, BACK = 1.5;                  // how tall the shaft is, and how far back it stands, so the roof shows over what's under it

const gold = mat({ color: '#f0b63c', emissive: '#f0b63c', emissiveIntensity: .45 });
const cone = (p, r, h, y, m, n, x = 0, z = 0) => { const o = mesh(new T.ConeGeometry(r, h, n), m, p, x, y + h / 2, z); o.rotation.y = PI / n; return o; };
/** Calls put(group, i) at places evenly spread around the tower, each group facing out. */
const around = (p, n, put, from = 0) => { for (let i = 0; i < n; i++) { const g = new T.Group(); g.rotation.y = from + i * 2 * PI / n; p.add(g); put(g, i); } };
/** Battlements around the top of a wall with this many sides: r is out to its corners. */
function battlements(p, r, n, y, m, w = .8, h = .85) {
  const out = r * Math.cos(PI / n), long = 2 * r * Math.sin(PI / n), k = Math.max(1, Math.round(long / (w * 1.75)));
  around(p, n, g => { for (let i = 0; i < k; i++) { const x = (i - (k - 1) / 2) * long / k; box(g, w, h, .42, m, x, y, out - .2); box(g, w + .1, .1, .52, cream, x, y + h, out - .2); } });
}
/** A stripe that winds up a round wall. */
function ribbon(p, r, from, wide, turn, m, off) {
  const at = [], index = [], N = 120, on = y => Math.min(S, Math.max(0, y));
  for (let i = 0; i <= N; i++) { const a = i / N * 2 * PI * 3, y = from + a / (2 * PI) * turn; for (const v of [on(y), on(y + wide)]) at.push(Math.sin(a) * (r(v) + off), v, Math.cos(a) * (r(v) + off)); if (i < N) { const k = i * 2; index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setIndex(index); g.computeVertexNormals(); mesh(g, m, p);
}

/* Each builds the shaft and says how far out its front is at a height, and how much it leans. */
const SHAFT = {
  round(p, m) { tube(p, 2, 2.4, S, 0, m.wall); tube(p, 2.27, 2.27, .14, 2.72, cream); return [y => .951 * (2.4 - .4 * y / S), .05]; },
  keep(p, m) {
    box(p, 4.2, S, 4.2, m.wall, 0, 0, 0); box(p, 4.5, .5, 4.5, m.side, 0, 0, 0); box(p, 4.34, .13, 4.34, cream, 0, 2.72, 0);
    for (const x of [-1.42, 1.42]) { const s = new T.Shape(); s.moveTo(-.4, 0); s.lineTo(.4, 0); s.lineTo(.4, -2.3); s.lineTo(0, -1.95); s.lineTo(-.4, -2.3); s.closePath(); mesh(new T.ExtrudeGeometry(s, { depth: .06, bevelEnabled: false }), m.more, p, x, 4.75, 2.16); mesh(new T.CylinderGeometry(.2, .2, .05, 16), gold, p, x, 3.85, 2.25).rotation.x = PI / 2; box(p, 1, .1, .14, oak, x, 4.73, 2.2); }
    return [() => 2.1, 0];
  },
  bands(p, m) { const r = y => 2.15 - .4 * y / S; tube(p, 1.75, 2.15, S, 0, m.smooth, 28); [2.6, 4.45].forEach((y, i) => { tube(p, r(y) + .09, r(y) + .1, .4, y, i ? m.trim : m.more, 28); for (const h of [y - .07, y + .4]) tube(p, r(y) + .13, r(y) + .13, .07, h, cream, 28); }); return [y => r(y) - .03, .055]; },
  twist(p, m) { const r = y => 2.15 - .4 * y / S; tube(p, 1.75, 2.15, S, 0, m.smooth, 28); [-4.6, -2.8].forEach((y, i) => { ribbon(p, r, y - .09, 1.08, 3.6, cream, .03); ribbon(p, r, y, .9, 3.6, i ? m.trim : m.more, .06); }); return [r, .055]; },
  castle(p, m) {
    tube(p, 1.75, 2.1, S, 0, m.wall, 8);
    for (const s of [-1, 1]) {
      const h = s < 0 ? 2.9 : 3.5, x = s * 2.75, z = -.3; tube(p, .95, 1, h, 0, m.wall, 8, x, z); for (const [r, y] of [[1.05, h - .5], [1.37, h]]) tube(p, r, r, .1, y, cream, 8, x, z);
      cone(p, 1.33, 2.6, h + .1, m.roof, 8, x, z); const w = new T.Shape(); archPath(w, 0, .42, .8).closePath(); mesh(new T.ExtrudeGeometry(w, { depth: .08, bevelEnabled: false }), lit, p, x, h - 1.4, .57);
    }
    return [y => .924 * (2.1 - .35 * y / S), .045];
  },
};
const arches = (p, n, y, w, h, out) => around(p, n, g => openings(g, () => out, 0, [[y, w, h, lit]]));
/* Each says how high the roof stands, and how wide it can be. */
const ROOM = {
  timber(p, m, wide) {
    const r = 2.25 * wide, side = 2 * r * Math.sin(PI / 8); tube(p, r, r * .8, .6, S - .3, oak, 8); tube(p, r, r, 2, S + .3, m.wall, 8);
    around(p, 8, g => { box(g, .2, 2, .2, oak, 0, S + .3, r - .06); }, PI / 8);
    around(p, 8, (g, i) => { const z = r * .924; for (const y of [S + .3, S + 2.1]) box(g, side, .2, .12, oak, 0, y, z); if (i % 2 === 0) return openings(g, () => z, 0, [[S + .55, .85, 1.35, lit]]); for (const s of [-1, 1]) box(g, .14, 2, .1, oak, 0, S + .3, z).rotation.z = s * .62; });
    return [S + 2.3, r + .4];
  },
  battlements(p, m, wide, square) {
    const n = square ? 4 : 10, r = square ? 3.4 : 2.45 * wide; tube(p, r, r * .82, .6, S - .4, m.side, n); tube(p, r, r, 1.4, S + .2, m.wall, n); for (const [y, c] of [[.15, cream], [.95, m.trim], [1.6, cream]]) tube(p, r + .08, r + .08, y === .95 ? .22 : .12, S + y, c, n);
    battlements(p, r, n, S + 1.72, m.wall, square ? .86 : .8); return [S + 2, square ? 2.1 : 1.95 * wide];
  },
  balcony(p, m, wide) {
    const r = 2.5 * wide; tube(p, r, r * .68, .6, S - .3, m.side, 28); tube(p, r + .1, r + .1, .12, S + .3, cream, 28); around(p, 18, g => box(g, .12, .6, .12, m.trim, 0, S + .4, r - .07)); tube(p, r + .05, r + .05, .12, S + 1, m.trim, 28);
    tube(p, 1.85 * wide, 1.85 * wide, 2, S + .3, m.smooth, 28); arches(p, 8, S + .42, .6, 1.45, 1.85 * wide - .04); tube(p, 2.2 * wide, 2.2 * wide, .16, S + 2.2, cream, 28); return [S + 2.35, 2.3 * wide];
  },
  arcade(p, m, wide) {
    const r = 2.15 * wide; tube(p, r, r * .78, .6, S - .3, m.side, 28); tube(p, r + .16, r + .16, .34, S + .25, m.more, 28); tube(p, r + .2, r + .2, .08, S + .59, cream, 28);
    tube(p, r, r, 1.9, S + .5, m.smooth, 28); arches(p, 10, S + .72, .72, 1.4, r - .05); tube(p, r + .14, r + .14, .12, S + 2.35, cream, 28); return [S + 2.45, r + .4];
  },
};
const turned = (p, points, m, y, k, up = 1) => mesh(new T.LatheGeometry(new T.SplineCurve(points.map(([a, b]) => new T.Vector2(a * k, b * up))).getPoints(26), 28), m, p, 0, y, 0);
/* Each says where its tip is: along, and up. */
const ROOF = {
  shingles(p, m, y, r) { const h = 1.08; r -= .1; for (let i = 0; i < 6; i++) { const a = r * (1 - i / 6) + .12, b = Math.max(.02, r * (1 - (i + 1) / 6) - .05); tube(p, b, a, h, y + i * (h - .04), m.roofs[i % 2], 14); tube(p, a + .02, a + .02, .035, y + i * (h - .04) - .03, cream, 14); } return [0, y + 6.25]; },
  turret(p, m, y) { tube(p, 1.45, 1.45, 2.5, y, m.wall, 8); for (const h of [.35, 2.1]) tube(p, 1.52, 1.52, .16, y + h, h > 1 ? cream : m.roof, 8); openings(p, () => 1.34, 0, [[y + .75, .6, 1.2, lit]]); tube(p, 1.8, 1.45, .4, y + 2.4, m.roof, 8); tube(p, 1.8, 1.8, .5, y + 2.8, m.roof, 8); battlements(p, 1.8, 8, y + 3.3, m.roof, .72, .6); return [0, y + 3.2]; },
  onion(p, m, y, r) {
    const k = r / 3; tube(p, 2.35 * k, 2.35 * k, .22, y - .05, m.trim, 28); turned(p, [[2.05, 0], [2.9, .55], [3.2, 1.25], [3, 2.05], [2.2, 2.9], [1.15, 3.6], [.45, 4.25], [.12, 5.1], [0, 5.3]], m.smoothRoof, y + .15, k, 1.05);
    around(p, 14, (g, i) => mesh(new T.SphereGeometry(.15, 10, 8), m.trim, g, 0, y + (i % 2 ? 1.35 : .62), (i % 2 ? 3.2 : 2.88) * k)); return [0, y + 5.65];
  },
  spire(p, m, y, r) { tube(p, r, r, .12, y, cream, 8); cone(p, r * .86, 5.8, y + .1, m.roof, 8); around(p, 4, g => { cone(g, .5, 3.3, y + .1, m.more, 8, 0, r * .82); }, PI / 4); return [0, y + 5.8]; },
  hat(p, m, y, r) {                                      // a wizard's, bent near the tip
    const h = 6.6, bend = t => [2.1 * Math.max(0, t - .5) ** 1.6 * 2.2, h * (t - .42 * Math.max(0, t - .55) ** 1.5 * 2)], g = new T.CylinderGeometry(.03, 1, 1, 24, 22, true).translate(0, .5, 0), at = g.attributes.position;
    const wide = t => r * (.8 * (1 - t) ** 1.15 + .06 * Math.sin(t * PI)) + .03;
    for (let i = 0; i < at.count; i++) { const t = at.getY(i), a = Math.atan2(at.getX(i), at.getZ(i)), [x, up] = bend(t); at.setXYZ(i, Math.sin(a) * wide(t) + x, y + .1 + up, Math.cos(a) * wide(t)); }
    g.computeVertexNormals(); mesh(g, m.smoothRoof, p); tube(p, r * .8, r + .15, .22, y - .02, m.roof, 28); tube(p, r + .2, r + .2, .06, y - .06, cream, 28); tube(p, wide(.16) + .05, wide(.07) + .07, .5, y + .5, m.trim, 28);
    for (const [t, a] of [[.27, -.35], [.3, .5], [.42, .08], [.55, -.2]]) { const [x, up] = bend(t), o = star(p, .24, Math.sin(a) * wide(t) + x, y + .1 + up, Math.cos(a) * wide(t) + .1); o.rotation.set(.35, a, 0, 'YXZ'); }
    const [x, up] = bend(1); return [x, y + up];
  },
  swirl(p, m, y, r) { [1, .83, .64, .45, .27].forEach((k, i) => { const o = mesh(new T.SphereGeometry(1, 26, 14), i % 2 ? m.brightRoof : m.smoothRoof, p, 0, y + .5 + i * .98, 0); o.scale.set(r * k + .1, .72 - i * .03, r * k + .1); o.rotation.z = .09; }); cone(p, .42, 1, y + 4.75, m.smoothRoof, 16); return [0, y + 5.65]; },
  mushroom(p, m, y, r) {
    const k = r + .15, h = 4.9, cap = new T.SplineCurve([[1, 0], [1.03, .14], [.95, .42], [.74, .7], [.42, .91], [0, 1]].map(([a, b]) => new T.Vector2(a * k, b * h)));
    tube(p, k - .1, k * .7, .3, y - .15, cream, 28); mesh(new T.LatheGeometry(cap.getPoints(26), 28), m.smoothRoof, p, 0, y + .1, 0);
    const spot = (t, size) => g => { const at = cap.getPoint(t), way = cap.getTangent(t), o = mesh(new T.SphereGeometry(size, 18, 10), m.spots, g, 0, y + .1 + at.y, at.x); o.scale.z = .16; o.rotation.x = -Math.atan2(-way.x, way.y); };
    around(p, 7, spot(.24, .4)); around(p, 7, spot(.47, .46), PI / 7); around(p, 5, spot(.72, .34)); return [0, y + h + .1];
  },
};
const cut = (p, s, m, x, y, z, deep = .16) => mesh(new T.ExtrudeGeometry(s, { depth: deep, bevelEnabled: false, curveSegments: 16 }), m, p, x, y, z);
function star(p, r, x, y, z, deep = .06) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, d = i % 2 ? r * .47 : r; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * d, Math.cos(a) * d); } return cut(p, s, gold, x, y, z, deep); }
const TIP = {
  star: (p, m, x, y) => star(p, .62, x, y + .45, -.08, .16),
  moon(p, m, x, y) { const s = new T.Shape(); s.absarc(0, 0, .62, .7, 2 * PI - .7, false); s.absarc(.31, 0, .43, -1.18, 1.18, true); cut(p, s, gold, x, y + .6, -.08).rotation.z = .35; },
  ball(p, m, x, y) { mesh(new T.CylinderGeometry(.06, .06, .6, 8), cream, p, x, y + .2, 0); mesh(new T.SphereGeometry(.36, 18, 12), m.trim, p, x, y + .75, 0); },
  flag(p, m, x, y) { mesh(new T.CylinderGeometry(.06, .06, 1.7, 8), cream, p, x, y + .75, 0); const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(1.5, -.4); s.lineTo(0, -.85); s.closePath(); cut(p, s, m.more, x + .05, y + 1.55, -.03, .06); },
};
const kept = new Map(), high = (color, flatShading = false) => mat({ color, flatShading, emissive: color, emissiveIntensity: .32 });   // the lanterns don't reach up there
function paints(c) {
  if (!kept.has(c)) kept.set(c, { wall: paint(c.wall[1]), side: paint(c.wall[2]), smooth: paint(c.wall[1], false), roof: high(c.roof[1], true), roofs: [high(c.roof[0], true), high(c.roof[1], true)], smoothRoof: high(c.roof[1]), brightRoof: high(c.roof[2]), trim: high(c.trim), more: high(c.more), spots: high('#fff6de') });
  return kept.get(c);
}
/** Builds it on p. Returns where the lanterns stand, clear of its walls: out to each side, and in front. */
export function build(p, look) {
  const { shaft, room, roof, tip, color } = partsOf(look); p.position.z -= BACK; const m = paints(color), [front, lean] = SHAFT[shaft](p, m), [y, r] = ROOM[room](p, m, shaft === 'keep' ? 1.2 : 1, shaft === 'keep');
  TIP[tip](p, m, ...ROOF[roof](p, m, y, r)); openings(p, front, lean, [[0, 1.45, 2.5, oak], [3.05, .72, 1.2, lit]]);
  return shaft === 'keep' ? [1.75, 2.75] : shaft === 'castle' ? [1.45, 2.6] : [1.75, 2.1];
}
