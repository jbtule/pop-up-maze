// The magic map: uncovers the labyrinth around the player as they walk, and marks treasure they found.
// Only the way in and rooms already solved are ever uncovered. The room they're choosing in, every path from it and
// all that's beyond stay blank, so the map never helps with a clue.
import { CELL } from './maze.js';
import { clock } from './paper.js';
import { ENTRY, ahead, placeRoom } from './lines.js';
import { parts, drawParts, inkParts, marker, thereAndBack, GOLD } from './plan.js';
import { markTreasure } from './trinket.js';

const SEE = 10, FINE = 16;                               // how far around them it uncovers; page pixels to a unit
const cv = document.getElementById('map'), g2 = cv.getContext('2d');
const page = document.createElement('canvas'), pg = page.getContext('2d');   // what's uncovered so far
const spot = document.createElement('canvas'), sg = spot.getContext('2d');   // one round patch, soft at its edge
spot.width = spot.height = SEE * 2 * FINE;

let ink = [], gems = [], turns = [], inkFade = 1, all = [], open = [], half = 0, last = null, since = 0, ways = [], solvedAt = 0;
const box = pts => ({ pts, x0: Math.min(...pts.map(p => p.x)) - 2, x1: Math.max(...pts.map(p => p.x)) + 2, z0: Math.min(...pts.map(p => p.z)) - 2, z1: Math.max(...pts.map(p => p.z)) + 2 });
const boxed = p => ({ halls: p.halls.map(box), floors: p.floors.map(box) });

/** A clean page for a new maze. */
export function wipe(maze) {
  all = parts(maze).map(boxed); open = [all[0]]; ink = []; gems = []; turns = []; inkFade = 1; last = null; since = 0; solvedAt = -9;
  ways = maze.rooms.map((_, k) => { const { C, heading } = placeRoom(maze, k); return { ...ahead(C, heading, -ENTRY), heading }; });
  half = (maze.size * CELL + 5) / 2; page.width = page.height = Math.ceil(half * 2 * FINE);
}
/** Room k has been answered right, so its passages may be uncovered from here on. */
export function solved(k) { open.push(all[k + 1]); since = 0; solvedAt = clock; }
export const treasures = () => gems;
/** Every wall of the maze, drawn flat in the 3D's units. Only for a maze that's being thrown away. */
export const drawFolded = g => drawParts(g, { halls: all.flatMap(p => p.halls.map(b => b.pts)), floors: all.flatMap(p => p.floors.map(b => b.pts)) }, '#4a3a86', null);
export const fade = by => inkFade = Math.max(0, inkFade - by);
/** spent: they've given it up since, so only a faint trace is left. */
export const addTreasure = (x, z, name, spent = false) => gems.push([x, z, name, spent]);
/** They gave up the i-th treasure they found. */
export const spendTreasure = i => { gems[i][3] = true; };

/** A wrong turn they came back from, once its room is solved: before that it would mark a path they're still choosing from. */
export function wrongTurn(pts) {
  turns.push([pts, clock]);
  pts.slice(1).forEach((b, i) => { const a = pts[i], n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z)); for (let j = 1; j <= n; j++) uncover(a.x + (b.x - a.x) * j / n, a.z + (b.z - a.z) * j / n, 4); });
}

export function track(x, z) {
  const l = ink.at(-1);
  if (l && Math.hypot(l[0] - x, l[1] - z) < .35) return;
  ink.push([x, z, clock]);
  if (last) { const d = Math.hypot(last[0] - x, last[1] - z); if (d < .7) return; since += d; }
  last = [x, z]; uncover(x, z, Math.min(SEE, 3 + since));      // it opens out as they set off, not all at once
}

/** Puts back the way they came when a saved maze is picked up again: a line of { x, z }. */
export function retrace(pts) {
  pts.forEach((b, i) => { const a = pts[i - 1] ?? b, n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .4) || 1; for (let j = 1; j <= n; j++) track(a.x + (b.x - a.x) * j / n, a.z + (b.z - a.z) * j / n); });
  for (const p of ink) p[2] = -9;                        // it isn't newly walked, so it doesn't glow
  for (const t of turns) t[1] = -9;
  solvedAt = -9;
}

function uncover(x, z, r) {
  const near = b => b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r, get = k => open.flatMap(p => p[k].filter(near).map(b => b.pts)), S = spot.width;
  sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, S, S);
  sg.setTransform(FINE, 0, 0, FINE, S / 2 - x * FINE, S / 2 - z * FINE);
  inkParts(sg, { halls: get('halls'), floors: get('floors') });
  const g = sg.createRadialGradient(x, z, r * .45, x, z, r);
  g.addColorStop(0, '#000'); g.addColorStop(1, '#0000');
  sg.globalCompositeOperation = 'destination-in'; sg.fillStyle = g; sg.fillRect(x - SEE, z - SEE, SEE * 2, SEE * 2);
  pg.drawImage(spot, (x + half) * FINE - S / 2, (z + half) * FINE - S / 2);
}

// Where the passage meets a room not solved yet: the walls run on a little past the player and fade, the same at every
// room. Without this the passage would look closed off.
function fadeAhead(way, me, alpha) {
  alpha *= Math.max(0, Math.min(1, (8 - Math.hypot(me.x - way.x, me.z - way.z)) / 3));
  if (!alpha) return;
  g2.save(); g2.translate(way.x, way.z); g2.rotate(way.heading);              // the way on is -y from here
  g2.globalCompositeOperation = 'destination-out'; g2.globalAlpha = alpha; g2.fillStyle = '#000'; g2.fillRect(-1.75, -1.8, 3.5, 1.8);
  g2.globalCompositeOperation = 'source-over'; g2.globalAlpha = alpha * inkFade;
  const band = (rgb, x, w) => { const g = g2.createLinearGradient(0, -.6, 0, -4.2); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`); g2.fillStyle = g; g2.fillRect(x, -4.2, w, 4.25); };
  band('244,226,181', -1.25, 2.5); band('52,33,22', -1.68, .43); band('52,33,22', 1.25, .43);
  g2.restore();
}

// whole: 0 follows the player, 1 shows everywhere they walked
export function drawMap(me, whole = 0) {
  const d = Math.min(devicePixelRatio, 2), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== (w * d | 0) || cv.height !== (h * d | 0)) { cv.width = w * d; cv.height = h * d; }
  g2.setTransform(d, 0, 0, d, 0, 0); g2.clearRect(0, 0, w, h);
  if (ink.length < 2) return;
  let k = Math.min(w, h * 1.2) / 36, cx = me.x, cz = me.z;
  if (whole) {
    const at = [...ink, ...turns.flatMap(([pts]) => pts.map(p => [p.x, p.z]))], xs = at.map(p => p[0]), zs = at.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), fit = Math.min(w / (x1 - x0 + 12), h * .92 / (z1 - z0 + 12));
    k += (Math.min(k, fit) - k) * whole; cx += ((x0 + x1) / 2 - cx) * whole; cz += ((z0 + z1) / 2 - cz) * whole;
  }
  g2.globalAlpha = inkFade; g2.translate(w / 2, h * (.45 + .05 * whole)); g2.scale(k, k); g2.translate(-cx, -cz);
  g2.drawImage(page, -half, -half, page.width / FINE, page.height / FINE);
  const next = open.length - 1, gone = 1 - (clock - solvedAt) / .6;
  if (ways[next]) fadeAhead(ways[next], me, 1);
  if (next && gone > 0) fadeAhead(ways[next - 1], me, gone);
  const line = (a, c, lw) => { g2.strokeStyle = c; g2.lineWidth = lw; g2.beginPath(); a.forEach((p, i) => g2[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g2.stroke(); };
  g2.lineCap = g2.lineJoin = 'round';
  for (const [pts, when] of turns) { g2.globalAlpha = inkFade * Math.min(1, (clock - when) / .6); thereAndBack(g2, pts, 1.35 + whole * .55); }
  g2.globalAlpha = inkFade;
  const fresh = ink.filter(p => clock - p[2] < 3.5);
  if (fresh.length > 1) line(fresh, '#ffd04a80', 2.1);
  marker(g2, ink.map(([x, z]) => ({ x, z })), GOLD, 1.05 + whole * .6);
  for (const [x, z, name, spent] of gems) { g2.save(); g2.translate(x, z); markTreasure(g2, name, spent, .22); g2.restore(); }
  g2.fillStyle = '#c22f28'; g2.strokeStyle = '#fff6de'; g2.lineWidth = .35; g2.beginPath(); g2.arc(me.x, me.z, .95, 0, 7); g2.fill(); g2.stroke(); g2.globalAlpha = 1;
  g2.setTransform(d, 0, 0, d, 0, 0); softEdges(w, h, Math.min(w, h) * (.2 - .13 * whole));
}
/** Fades the drawing out toward the edges of the sheet, over the last s of it, so it isn't cut off in a line. */
function softEdges(w, h, s) {
  g2.globalCompositeOperation = 'destination-out';
  for (const [x, y, u, v] of [[0, 0, 1, 0], [w, 0, -1, 0], [0, 0, 0, 1], [0, h, 0, -1]]) {
    const g = g2.createLinearGradient(x, y, x + u * s, y + v * s);
    for (const [at, a] of [[0, 1], [.12, .96], [.35, .7], [.65, .26], [.88, .04], [1, 0]]) g.addColorStop(at, `rgba(0,0,0,${a})`);
    g2.fillStyle = g; g2.fillRect(u < 0 ? w - s : 0, v < 0 ? h - s : 0, u ? s : w, v ? s : h);
  }
  g2.globalCompositeOperation = 'source-over';
}
