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
