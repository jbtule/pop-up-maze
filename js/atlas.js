// The map book's maps: a finished maze packed small enough to keep every one, and unpacked to draw again. It keeps the maze
// itself and not the number it was made from, so a better maze maker never changes an old map.
import { hallLine, gemSpot } from './lines.js';

const DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const STEP = n => [1, n, -1, -n];                        // the four ways from a cell to the next

/* A passage is its first cell, how many steps it has, then three steps to a letter. */
function packPath(cells, n) {
  const steps = cells.slice(1).map((c, i) => STEP(n).indexOf(c - cells[i])), out = [];
  for (let i = 0; i < steps.length; i += 3) out.push(DIGITS[(steps[i] ?? 0) + (steps[i + 1] ?? 0) * 4 + (steps[i + 2] ?? 0) * 16]);
  return `${cells[0]}.${steps.length}.${out.join('')}`;
}
function unpackPath(text, n) {
  const [first, count, letters = ''] = text.split('.'), cells = [+first];
  for (let i = 0; i < +count; i++) { const v = DIGITS.indexOf(letters[Math.floor(i / 3)]); cells.push(cells.at(-1) + STEP(n)[(v >> (i % 3) * 2) & 3]); }
  return cells;
}

/** The wrong turns that make sense for this maze: [room, exit] each. */
export const wrongTurns = (list, maze) => (Array.isArray(list) ? list.filter(w => { const e = Array.isArray(w) && maze.rooms[w[0]]?.exits[w[1]]; return e && !e.right && !e.treasure; }) : []);

/** run: a finished one (js/progress.js). What's kept is plain, for saving: under 2 KB. Clues aren't kept. */
export function packMap({ maze, went, got, spent, wrong = [] }, level, id) {
  const n = maze.size, bits = new Uint8Array(Math.ceil(n * n * 2 / 6));
  for (const l of maze.links) { const [a, b] = l.split(',').map(Number), at = a * 2 + (b - a === n ? 1 : 0); bits[Math.floor(at / 6)] |= 1 << at % 6; }
  return {
    v: 1, id, level, n, went: went.join(''), got, spent, ...(wrong.length && { wrong }), links: [...bits].map(b => DIGITS[b]).join(''), way: packPath(maze.entrance, n),
    rooms: maze.rooms.map(r => [r.x, r.y, r.dir, r.exits.map(e => [e.port, e.right || e.treasure ? packPath(e.cells, n) : `${e.cells[0]}.0.`, e.right ? 1 : e.treasure ? 2 : 0])]),
  };
}

/** What the card needs to draw it (js/card.js): { maze, went, gems, wrong }, or null if it can't be read. A wrong path keeps only its
    first cell here: the rest of it is in links. */
export function unpackMap(map) {
  try {
    const { n } = map, links = new Set();
    for (let at = 0; at < n * n * 2; at++) if (DIGITS.indexOf(map.links[Math.floor(at / 6)]) >> at % 6 & 1) { const a = at >> 1; links.add(`${a},${a + (at & 1 ? n : 1)}`); }
    const maze = { size: n, entrance: unpackPath(map.way, n), links, rooms: map.rooms.map(([x, y, dir, exits]) => ({ x, y, dir, exits: exits.map(([port, path, kind]) => ({ port, cells: unpackPath(path, n), right: kind === 1, treasure: kind === 2 })) })) };
    const went = [...map.went].map(Number), gems = [];
    map.got.forEach((name, k) => { if (name) { const p = gemSpot(hallLine(maze, k, went[k])); gems.push([p.x, p.z, name, map.spent.includes(k)]); } });
    if (went.length !== maze.rooms.length) return null;
    return { maze, went, gems, wrong: wrongTurns(map.wrong, maze) };
  } catch { return null; }
}
/** They read every clue on the way, and gave up no treasure to get past one. */
export const starred = map => !map.spent.length;
