// The finished map: the whole labyrinth as it was planned, with the way they walked in gold. It needs only the plan,
// which path was taken in each room and the treasure found, so a saved map can be drawn the same way later.
import { CELL } from './maze.js';
import { placeRoom, hallLine, entranceLine } from './lines.js';
import { parts, drawParts } from './plan.js';
import { inkTrinket } from './trinket.js';

/** The whole maze, and the line they walked. went: the exit taken in each room. */
export function wholeMaze(maze, went) {
  const all = parts(maze), route = [...entranceLine(maze)];
  maze.rooms.forEach((_, k) => route.push(placeRoom(maze, k).C, ...hallLine(maze, k, went[k])));
  route.push({ x: 0, z: 0 });
  return { halls: all.flatMap(p => p.halls), floors: all.flatMap(p => p.floors), route };
}

/** gems: [x, z, name]. rest: how much of the labyrinth around the walk has inked in, 0 to 1. */
export function drawCard(cv, maze, went, gems, rest = 1) {
  const d = Math.min(devicePixelRatio, 2), size = cv.clientWidth * d | 0, g = cv.getContext('2d'), { halls, floors, route } = wholeMaze(maze, went);
  cv.width = cv.height = size;
  const k = size / (maze.size * CELL + 5);
  g.setTransform(k, 0, 0, k, size / 2, size / 2);
  g.lineCap = g.lineJoin = 'round';
  const rounded = (pts, color, w) => {                    // the walk turns its corners softly
    g.beginPath(); g.moveTo(pts[0].x, pts[0].z);
    for (let i = 1; i < pts.length - 1; i++) g.arcTo(pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z, 1.3);
    g.lineTo(pts.at(-1).x, pts.at(-1).z); g.strokeStyle = color; g.lineWidth = w; g.stroke();
  };
  g.globalAlpha = rest; drawParts(g, { halls, floors });
  g.globalAlpha = 1;
  rounded(route, '#a96a10', 1.9); rounded(route, '#f0b429', 1.3);
  for (const [x, z, name] of gems) {
    g.save(); g.translate(x, z); g.scale(1.6, 1.6); g.fillStyle = '#fff6de'; g.strokeStyle = '#5a3820'; g.lineWidth = .2;
    g.beginPath(); g.arc(0, 0, 1.5, 0, 7); g.fill(); g.stroke(); inkTrinket(g, name); g.restore();
  }
  // the tower, from above
  for (const [r, c] of [[4, '#3f2614'], [3.6, '#e2b58a'], [2.7, '#c8453c']]) { g.beginPath(); for (let i = 0; i < 10; i++) g.lineTo(Math.cos(i * Math.PI / 5) * r, Math.sin(i * Math.PI / 5) * r); g.closePath(); g.fillStyle = c; g.fill(); }
}
