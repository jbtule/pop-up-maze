// Draws the labyrinth from above, just as it was planned. The map uncovers it a bit at a time; the finished card shows
// it all. In the 3D's own units, so both stay true to the rooms.
import { CELL } from './maze.js';
import { FANS, W, ENTRY, ahead, spotOf, placeRoom, exitLine, hallLine, entranceLine } from './lines.js';

/** The maze in parts: the way in, then each room with every passage that leaves it. The center is in the last.
    In a map from the book, which is always drawn whole, a wrong path is only known by its first cell: the rest goes with the way in. */
export function parts(maze) {
  const gate = entranceLine(maze), out = [{ halls: [gate.slice(0, 2), gate.slice(-2)], floors: [] }], owner = new Map();
  for (const c of maze.entrance) owner.set(c, 0);
  maze.rooms.forEach((r, k) => {
    const { C, heading } = placeRoom(maze, k), n = r.exits.length, { step, R } = FANS[n], back = ahead(C, heading, -ENTRY), halls = [];
    r.exits.forEach((e, i) => { halls.push(exitLine(maze, k, i).points); if (e.right) halls.push(hallLine(maze, k, i).slice(-2)); for (const c of e.cells) owner.set(c, k + 1); });
    out.push({ halls, floors: [[ahead(back, heading - Math.PI / 2, W / 2), ...Array.from({ length: n + 1 }, (_, i) => ahead(C, heading + (i - n / 2) * step, R)), ahead(back, heading + Math.PI / 2, W / 2)]] });
  });
  for (const l of maze.links) { const [a, b] = l.split(',').map(Number); out[owner.get(a) ?? 0].halls.push([spotOf(maze, a), spotOf(maze, b)]); }
  const c = CELL * 1.45;
  out.at(-1).floors.push([[-c, -c], [c, -c], [c, c], [-c, c]].map(([x, z]) => ({ x, z })));
  return out;
}

/** The same line with its corners rounded, as points close together. */
export function rounded(pts, r = 1.3) {
  const out = [pts[0]], add = (p, n) => { const a = out.at(-1), k = n ?? Math.ceil(Math.hypot(p.x - a.x, p.z - a.z) / .5); for (let j = 1; j <= k; j++) out.push({ x: a.x + (p.x - a.x) * j / k, z: a.z + (p.z - a.z) * j / k }); };
  const toward = (p, q) => { const d = Math.hypot(q.x - p.x, q.z - p.z), k = Math.min(r, d / 2) / (d || 1); return { x: p.x + (q.x - p.x) * k, z: p.z + (q.z - p.z) * k }; };
  for (let i = 1; i < pts.length - 1; i++) {
    const b = pts[i], a = toward(b, pts[i - 1]), c = toward(b, pts[i + 1]);
    add(a);
    for (let j = 1; j <= 5; j++) { const t = j / 5, u = 1 - t; out.push({ x: a.x * u * u + 2 * b.x * u * t + c.x * t * t, z: a.z * u * u + 2 * b.z * u * t + c.z * t * t }); }
  }
  add(pts.at(-1));
  return out;
}

const wave = (s, n) => (Math.sin(s * .8 + n) + Math.sin(s * 1.9 + n * 2.3) * .6) / 1.6;
/** A felt-tip stroke through points close together: ink the paper shows through, never quite straight, darker at its edges
    and wherever strokes cross. It wavers by how far along it is, so a line that's still growing stays as it was. n: any
    number, so two strokes differ. */
export function marker(g, pts, color, w, n = 0) {
  const L = [], R = [], M = [];
  let s = 0;
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b.x - a.x, b.z - a.z) || 1, x = -(b.z - a.z) / d, z = (b.x - a.x) / d;
    if (i) s += Math.hypot(p.x - a.x, p.z - a.z);
    const off = w * .07 * wave(s * .7, n), h = w / 2, l = off + h * (1 + .09 * wave(s * 1.7, n + 2)), r = off - h * (1 + .09 * wave(s * 1.5, n + 5)), m = off + h * .3;
    L.push([p.x + x * l, p.z + z * l]); R.push([p.x + x * r, p.z + z * r]); M.push([p.x + x * m, p.z + z * m]);
  });
  const was = g.globalAlpha, trace = (ps, shut) => { g.beginPath(); ps.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); if (shut) g.closePath(); };
  g.save(); g.globalCompositeOperation = 'multiply'; g.lineCap = g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = color;
  trace([...L, ...R.reverse()], true); g.globalAlpha = was * .85; g.fill(); g.globalAlpha = was * .55; g.lineWidth = w * .13; g.stroke();
  trace(M); g.globalAlpha = was * .22; g.lineWidth = w * .2; g.setLineDash([w * 3.1, w * 1.3, w * 5.3, w * 2.2]); g.stroke();   // a drier streak along it
  g.restore();
}
export const GOLD = '#f5a80c', ORANGE = '#f79256';
/** A wrong turn they came back from: one stroke in and one back out beside it, in orange next to the gold of the way they
    went. They overlap, so the middle is darker. w: how wide it all is. */
export function thereAndBack(g, pts, w) {
  const line = rounded(pts), beside = k => line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], d = Math.hypot(b.x - a.x, b.z - a.z) || 1; return { x: p.x - (b.z - a.z) / d * k, z: p.z + (b.x - a.x) / d * k }; });
  marker(g, beside(w * .19), ORANGE, w * .62, 1); marker(g, beside(-w * .19).reverse(), ORANGE, w * .62, 4);
}

/* The walls, as a quill would ink them: thicker here and thinner there, darker where the ink pooled. All of it goes by the spot
   on the map, never by which stroke it is, so passages still meet and a piece drawn again lands on itself. */
const rough = (x, z) => (Math.sin(x * .62 + z * .5) + .8 * Math.sin(x * 1.27 - z * 1.13 + 1) + .22 * Math.sin(x * 3.3 + z * 3.7 + 2)) / 2;
const strokes = new WeakMap();
/** A line's outline w wide, give or take vary, as a path to fill. */
function quill(pts, w, vary) {
  const key = `${w}`, had = strokes.get(pts) ?? strokes.set(pts, {}).get(pts);
  if (had[key]) return had[key];
  const p = new Path2D(), at = (x, z, nx, nz) => { const h = w / 2 + vary * rough(x + nx * w / 2, z + nz * w / 2); return [x + nx * h, z + nz * h]; };
  pts.forEach((a, i) => {
    for (let j = 0; j < 36; j++) { const t = -j * Math.PI / 18; p[j ? 'lineTo' : 'moveTo'](...at(a.x, a.z, Math.cos(t), Math.sin(t))); }
    p.closePath();
    const b = pts[i + 1], d = b && Math.hypot(b.x - a.x, b.z - a.z);
    if (!d) return;
    const n = Math.ceil(d / .25), nx = -(b.z - a.z) / d, nz = (b.x - a.x) / d, side = (j, s) => at(a.x + (b.x - a.x) * j / n, a.z + (b.z - a.z) * j / n, nx * s, nz * s);
    for (let j = 0; j <= n; j++) p[j ? 'lineTo' : 'moveTo'](...side(j, 1));
    for (let j = n; j >= 0; j--) p.lineTo(...side(j, -1));
    p.closePath();
  });
  return had[key] = p;
}
let pool = null;
/** Iron-gall ink, black where it's thick and brown where it's thin. It repeats every 16 units, without a seam. */
function inkOn(g) {
  if (!pool) {
    const n = 128, c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = n;
    const im = q.createImageData(n, n), u = Math.PI * 2 / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const v = .5 + .5 * (Math.sin(u * (2 * x + y)) + Math.sin(u * (3 * y - 2 * x) + 1) + .6 * Math.sin(u * (4 * x + 5 * y) + 2)) / 2.6, k = v * v, i = (y * n + x) * 4;
      im.data.set([34 + 78 * k, 21 + 50 * k, 16 + 26 * k, 255], i);
    }
    q.putImageData(im, 0, 0); pool = c;
  }
  const p = g.createPattern(pool, 'repeat'); p.setTransform(new DOMMatrix().scale(1 / 8)); return p;
}
/** The labyrinth in ink on parchment. */
export function inkParts(g, { halls, floors }, floor = '#f4e2b5') {
  const ink = inkOn(g), room = (pts, color) => { g.beginPath(); for (const p of pts) g.lineTo(p.x, p.z); g.closePath(); g.fillStyle = color; g.fill(); };
  g.fillStyle = ink; for (const h of halls) g.fill(quill(h, 3.36, .16));
  for (const f of floors) { if (!f.ring) f.ring = [...f, f[0]]; g.fillStyle = ink; g.fill(quill(f.ring, .86, .16)); room(f, ink); }
  g.fillStyle = floor; for (const h of halls) g.fill(quill(h, 2.5, .05));
  for (const f of floors) room(f, floor);
}

/** Walls first and floors over them, so passages open into each other. No floor color: only the walls are
    drawn, thick enough to make out from high up. */
export function drawParts(g, { halls, floors }, wall = '#3f2614', floor = '#fdf1d0') {
  const path = (pts, shut) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x, p.z)); if (shut) g.closePath(); };
  const line = (pts, color, w) => { path(pts); g.strokeStyle = color; g.lineWidth = w; g.stroke(); };
  g.lineCap = g.lineJoin = 'round';
  for (const h of halls) line(h, wall, floor ? 3.3 : 5.4);
  for (const f of floors) { path(f, true); g.fillStyle = g.strokeStyle = wall; g.lineWidth = floor ? .8 : 2.9; g.fill(); g.stroke(); }
  if (!floor) g.globalCompositeOperation = 'destination-out';
  for (const h of halls) line(h, floor ?? '#000', 2.5);
  for (const f of floors) { path(f, true); g.fillStyle = floor ?? '#000'; g.fill(); }
  g.globalCompositeOperation = 'source-over';
}
