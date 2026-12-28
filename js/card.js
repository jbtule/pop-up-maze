// The finished map: the whole labyrinth as it was planned, with the way they walked in gold. It needs only the plan,
// which path was taken in each room and the treasure found, so a saved map can be drawn the same way later.
import { CELL } from './maze.js';
import { placeRoom, hallLine, entranceLine, wrongLine } from './lines.js';
import { parts, drawParts, rounded, marker, thereAndBack, GOLD } from './plan.js';
import { markTreasure } from './trinket.js';

/** The whole maze, and the line they walked. went: the exit taken in each room. */
export function wholeMaze(maze, went) {
  const all = parts(maze), route = [...entranceLine(maze)];
  maze.rooms.forEach((_, k) => route.push(placeRoom(maze, k).C, ...hallLine(maze, k, went[k])));
  route.push({ x: 0, z: 0 });
  return { halls: all.flatMap(p => p.halls), floors: all.flatMap(p => p.floors), route };
}

/** gems: [x, z, name, spent]. wrong: [room, exit] for each wrong turn they gave up a treasure to come back from. rest: how much of the labyrinth around the walk has inked in, 0 to 1. size: in pixels, for a
    canvas that isn't on the page. */
export function drawCard(cv, { maze, went, gems, wrong = [] }, rest = 1, size = cv.clientWidth * Math.min(devicePixelRatio, 2) | 0) {
  const g = cv.getContext('2d'), { halls, floors, route } = wholeMaze(maze, went);
  cv.width = cv.height = size;
  const k = size / (maze.size * CELL + 5);
  g.setTransform(k, 0, 0, k, size / 2, size / 2);
  g.lineCap = g.lineJoin = 'round';
  g.globalAlpha = rest; drawParts(g, { halls, floors });
  g.globalAlpha = 1;
  for (const [k, i] of wrong) thereAndBack(g, wrongLine(maze, k, i), 1.9);
  marker(g, rounded(route), GOLD, 1.75);
  for (const [x, z, name, spent] of gems) { g.save(); g.translate(x, z); g.scale(1.6, 1.6); markTreasure(g, name, spent, .2); g.restore(); }
  // the tower, from above
  for (const [r, c] of [[4, '#3f2614'], [3.6, '#e2b58a'], [2.7, '#c8453c']]) { g.beginPath(); for (let i = 0; i < 10; i++) g.lineTo(Math.cos(i * Math.PI / 5) * r, Math.sin(i * Math.PI / 5) * r); g.closePath(); g.fillStyle = c; g.fill(); }
}
