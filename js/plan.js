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

/** A line whose corners are soft, with a stroke or several over each other: [color, width]. */
export function soft(g, pts, strokes) {
  g.beginPath(); g.moveTo(pts[0].x, pts[0].z);
  for (let i = 1; i < pts.length - 1; i++) g.arcTo(pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z, 1.3);
  g.lineTo(pts.at(-1).x, pts.at(-1).z);
  for (const [color, w] of strokes) { g.strokeStyle = color; g.lineWidth = w; g.stroke(); }
}
/** A wrong turn they came back from: the way in and the way out side by side, joined where they turned round, in orange
    beside the gold of the way they went. w: how wide it all is. */
export function thereAndBack(g, pts, w) {
  const a = pts.at(-2), b = pts.at(-1), t = 1 - w * .4 / Math.hypot(b.x - a.x, b.z - a.z);
  g.lineCap = g.lineJoin = 'round';
  soft(g, pts, [['#94401a', w * 1.24], ['#ea8445', w]]);
  soft(g, [...pts.slice(0, -1), { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }], [['#94401a', w * .2]]);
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
