// Turns a planned maze (cells) into the lines the player walks (units). The 3D and the map both use these,
// which is what keeps the map true. No graphics here. Points are { x, z }; north is -z, as in the prototype.
import { CELL, DIRS } from './maze.js';

export const W = 2.9, ENTRY = 6.4, CAM = 5.4;             // passage width, room center to its way in, to the player
const DEG = Math.PI / 180;
export const FANS = { 3: { step: 42 * DEG, R: 4.6 }, 4: { step: 34 * DEG, R: 5.5 } };

export const spotOf = (maze, cell) => {
  const n = maze.size;
  return { x: (cell % n - (n - 1) / 2) * CELL, z: -(Math.floor(cell / n) - (n - 1) / 2) * CELL };
};
export const ahead = (p, angle, d) => ({ x: p.x + Math.sin(angle) * d, z: p.z - Math.cos(angle) * d });

/** Where a room is: its center C, and which way the player faces coming in. */
export function placeRoom(maze, k) {
  const r = maze.rooms[k], heading = r.dir * Math.PI / 2;
  return { heading, C: ahead(spotOf(maze, r.y * maze.size + r.x), heading, ENTRY - CELL / 2) };
}

/** The first part of exit i, all inside the room's footprint: its mouth, its bend, the middle of its port. */
export function exitLine(maze, k, i) {
  const { C, heading } = placeRoom(maze, k), exits = maze.rooms[k].exits, n = exits.length, { step, R } = FANS[n];
  const fan = (i - (n - 1) / 2) * step, port = spotOf(maze, exits[i].cells[0]);
  const deep = (port.x - C.x) * Math.sin(heading) - (port.z - C.z) * Math.cos(heading); // how far ahead the port's row is
  return { angle: heading + fan, side: exits[i].port[0] === 'l' ? -1 : 1, points: [ahead(C, heading + fan, R * Math.cos(step / 2)), ahead(C, heading + fan, deep / Math.cos(fan)), port] };
}

/** All of a passage, corners only, from exit i's mouth to the next room's way in (or the center's edge). */
export function hallLine(maze, k, i) {
  const exits = maze.rooms[k].exits, right = exits.find(e => e.right).cells;
  let cells = exits[i].cells;
  if (exits[i].treasure) cells = [...cells, ...right.slice(right.indexOf(cells.at(-1)) + 1)]; // the loop, then on as usual
  else if (!exits[i].right) return null;
  return corners([...exitLine(maze, k, i).points, ...cells.slice(1).map(c => spotOf(maze, c)), wayIn(maze, k + 1)]);
}

/* From a wrong path's first cell to one of its dead ends: the nearest that's a few cells in, or the deepest if none is.
   It goes by links alone, which is all a map in the book keeps of a wrong path. */
const FAR = 3;
function deadEnd(maze, first) {
  const n = maze.size, seen = new Set([first]), ways = [[first]];
  const next = c => [c - n, c - 1, c + 1, c + n].filter(d => maze.links.has(c < d ? `${c},${d}` : `${d},${c}`));
  for (const way of ways) {
    const on = next(way.at(-1)).filter(c => !seen.has(c));
    if (!on.length && way.length > FAR) return way;
    for (const c of on) { seen.add(c); ways.push([...way, c]); }
  }
  return ways.at(-1);
}
/** A wrong turn: from the room's center to one of that path's dead ends. They come back the same way. */
export const wrongLine = (maze, k, i) => corners([placeRoom(maze, k).C, ...exitLine(maze, k, i).points, ...deadEnd(maze, maze.rooms[k].exits[i].cells[0]).slice(1).map(c => spotOf(maze, c))]);

/** Where a treasure floats, in the passage that has one. */
export const gemSpot = ([, a, b]) => ({ x: a.x + (b.x - a.x) * .55, z: a.z + (b.z - a.z) * .55 });

export function entranceLine(maze) {
  const cells = maze.entrance.map(c => spotOf(maze, c));
  return corners([{ x: cells[0].x, z: cells[0].z + CELL / 2 }, ...cells, wayIn(maze, 0)]);
}

function wayIn(maze, k) {
  if (k < maze.rooms.length) { const { C, heading } = placeRoom(maze, k); return ahead(C, heading + Math.PI, ENTRY); }
  const p = spotOf(maze, maze.rooms.at(-1).exits.find(e => e.right).cells.at(-1));
  const d = DIRS.findIndex(([a, b]) => Math.abs(p.x + a * 2 * CELL) < .01 && Math.abs(p.z - b * 2 * CELL) < .01);
  return ahead(p, d * Math.PI / 2, CELL / 2);             // the center of the page is 0, 0
}

function corners(p) {
  return p.filter((b, i) => {
    if (!i || i === p.length - 1) return true;
    const a = p[i - 1], c = p[i + 1];
    return Math.abs((b.x - a.x) * (c.z - b.z) - (b.z - a.z) * (c.x - b.x)) > 1e-6;
  });
}

/* Stairs climb and the slide drops within a passage's first leg. The slide starts level with the
   room's floor and only goes down: steps up to it would muddle "down". */
export const RISE = 2.1, DROP = 1.8, SLIDE = { from: .5, stop: 1 };
/** How far a path climbs, by what's in it. */
export const riseOf = name => (name === 'up' ? RISE : name === 'down' ? -DROP : 0);
/** Height of the slide, t along a leg of length L, from the room's floor. */
export function slideAt(t, L) {
  const { from, stop } = SLIDE, k = Math.min(1, Math.max(0, (t - from) / (L - stop - from)));
  return -DROP * k * k * (3 - 2 * k);
}
