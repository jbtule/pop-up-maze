// The map book's maps: a finished maze packed into about 110 letters, small enough to keep every one and send them all to
// another device, and unpacked to draw again. It keeps the maze itself and not the number it was made from, so a better maze
// maker never changes an old map.
//
// It's small because it only keeps what can't be worked out. Walking the maze again from the way in, each step is a choice
// among the few cells still empty, and that's all that's written down: which one. Most dead-end steps have only one or two.
// Changing anything walk() goes by would garble every map already saved: test/atlas.test.js has some to catch that.
import { DIRS, footprint } from './maze.js';
import { hallLine, gemSpot } from './lines.js';
import { INFINITY } from './words.js';
import { SIZES as PARTS, isLook } from './infinity.js';

const DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/* All the choices make one big number. Each takes only as much room as it needs: one of three takes log2(3) bits.
   pick: one of n. maybe: yes or no, where yes is expected f times in t, and the likelier answer takes less room.
   Reading gives them back in the order they were written. */
function writer() {
  const all = [];
  return {
    pick(n, v) { if (!(Number.isInteger(v) && v >= 0 && v < n)) throw new Error('map: cannot be packed'); all.push([1, n, v]); return v; },
    maybe(f, t, yes) { all.push(yes ? [f, t, 0] : [t - f, t, f]); return !!yes; },
    done() {
      let N = 1n, out = '';
      for (const [f, t, from] of all.reverse()) N = N / BigInt(f) * BigInt(t) + BigInt(from) + N % BigInt(f);
      for (; N; N /= 64n) out += DIGITS[Number(N % 64n)];
      return out;
    },
  };
}
function reader(text) {
  let N = 0n;
  for (let i = text.length; i--;) { const d = DIGITS.indexOf(text[i]); if (d < 0) throw new Error('map: not a map'); N = N * 64n + BigInt(d); }
  return {
    pick(n) { if (!n) throw new Error('map: garbled'); const v = Number(N % BigInt(n)); N /= BigInt(n); return v; },
    maybe(f, t) { const s = Number(N % BigInt(t)), yes = s < f; N = N / BigInt(t) * BigInt(yes ? f : t - f) + BigInt(yes ? s : s - f); return yes; },
    done() { if (N !== 1n) throw new Error('map: garbled'); },
  };
}

// As they are in every saved map. Add to the end of GEMS only (up to 32).
const GEMS = ['red gem', 'blue gem', 'big gem', 'red egg', 'big egg', 'dragon egg', 'red cup', 'little cup', 'gold cup', 'old coin', 'big coin',
  'gold coin', 'red ring', 'gold ring', 'moon ring', 'black wand', 'star wand', 'magic wand', 'gold crown', 'star crown', 'lost crown', 'red fish', 'big fish', 'gold fish'];
const SIZES = [[31, 15], [37, 20]];                      // cells along a side, rooms
const PORTS = { ll: [-3, 3], lu: [-3, 4], ru: [3, 4], rl: [3, 3] }, FANS = [['ll', 'lu', 'rl'], ['ll', 'ru', 'rl'], ['ll', 'lu', 'ru', 'rl']];
const key = (a, b) => (a < b ? `${a},${b}` : `${b},${a}`);

/* Walks a maze from the way in, and grows its dead ends the way the maze maker does. With a maze, it writes down each choice.
   Without, it reads them, and gives back the maze. turn: which way to take first where a dead end splits, for an old map. */
function walk(io, m, turn) {
  const [n, count] = SIZES[io.pick(2, m && SIZES.findIndex(([s, c]) => s === m.size && c === m.rooms.length))], mid = (n - 1) / 2;
  const used = new Uint8Array(n * n), links = new Set(), free = c => c >= 0 && !used[c];
  const spot = (x, y) => (x >= 0 && y >= 0 && x < n && y < n ? y * n + x : -1), near = c => DIRS.map(([a, b]) => spot(c % n + a, Math.floor(c / n) + b));
  const port = (x, y, d, [u, v]) => { const f = DIRS[d], r = DIRS[(d + 1) % 4]; return spot(x + r[0] * u + f[0] * v, y + r[1] * u + f[1] * v); };
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) used[spot(mid + a, mid + b)] = 1;
  const go = (cells, to) => { links.add(key(cells.at(-1), to)); used[to] = 1; cells.push(to); };
  const choose = (ways, to) => ways[ways.length === 1 && (!m || ways[0] === to) ? 0 : io.pick(ways.length, m && ways.indexOf(to))];

  function passage(first, least, want) {
    const cells = [first]; used[first] = 1;
    for (;;) {
      const ways = near(cells.at(-1)).filter(free);
      if (cells.length >= least && (!ways.length || io.maybe(2, 5, m && want.length === cells.length))) return cells;
      go(cells, choose(ways, want?.[cells.length]));
    }
  }
  const entrance = passage(io.pick(n, m?.entrance[0]), 1, m?.entrance), rooms = [];
  for (let k = 0, head = entrance.at(-1); k < count; k++) {
    const was = m?.rooms[k], at = d => [head % n + DIRS[d][0], Math.floor(head / n) + DIRS[d][1]];
    const fits = d => { const [x, y] = at(d); return spot(x, y) >= 0 && footprint({ x, y, dir: d }, n).every(free) && FANS.some(f => f.every(p => free(port(x, y, d, PORTS[p])))); };
    const dir = choose([0, 1, 2, 3].filter(fits), was?.dir), [x, y] = at(dir);
    for (const c of footprint({ x, y, dir }, n)) used[c] = 1;
    const names = FANS[io.pick(3, was && FANS.findIndex(f => f.join() === was.exits.map(e => e.port).join()))], doors = names.map(p => port(x, y, dir, PORTS[p]));
    for (const c of doors) used[c] = 1;
    const right = io.pick(names.length, was?.exits.findIndex(e => e.right)), gem = names.length === 4 && io.maybe(1, 2, was?.exits.some(e => e.treasure)) ? right ^ 1 : -1;
    const exits = names.map((name, i) => ({ port: name, cells: [doors[i]], right: i === right, treasure: i === gem }));
    exits[right].cells = passage(doors[right], 2, was?.exits[right].cells);
    rooms.push({ x, y, dir, exits }); head = exits[right].cells.at(-1);
  }
  rooms.forEach((r, k) => {                              // each treasure's way round, back to the right path
    const e = r.exits.find(o => o.treasure), goal = new Set(r.exits.find(o => o.right).cells);
    while (e && !goal.has(e.cells.at(-1))) go(e.cells, choose(near(e.cells.at(-1)).filter(c => free(c) || (e.cells.length > 1 && goal.has(c))), m?.rooms[k].exits.find(o => o.treasure).cells[e.cells.length]));
  });
  let growing = rooms.flatMap((r, k) => r.exits.flatMap((e, i) => (e.right || e.treasure ? [] : [{ cells: e.cells, stack: [e.cells[0]], want: m?.rooms[k].exits[i].cells }])));
  while (growing.length) growing = growing.filter(({ cells, stack, want }) => {
    for (let twice = 0; twice < 2; twice++) {
      for (; stack.length; stack.pop()) {
        const ways = near(stack.at(-1)).filter(free); if (!ways.length) continue;
        const open = m && ways.filter(c => m.links.has(key(stack.at(-1), c))), to = open && (want.length > 1 ? open.find(c => c === want[cells.length]) : turn(open));
        if (!io.maybe(63, 64, to !== undefined)) continue;  // it nearly always goes on if it can
        const c = choose(ways, to); links.add(key(stack.at(-1), c)); used[c] = 1; stack.push(c); cells.push(c); break;
      }
      if (!stack.length) return false;
    }
    return true;
  });
  return { size: n, entrance, links, rooms };
}

/** The wrong turns that make sense for this maze: [room, exit] each. */
export const wrongTurns = (list, maze) => (Array.isArray(list) ? list.filter(w => { const e = Array.isArray(w) && maze.rooms[w[0]]?.exits[w[1]]; return e && !e.right && !e.treasure; }) : []);

const MINUTE = 60000, MINUTES = 2 ** 27;                 // until the year 2225
/** run: a finished one (js/progress.js). at: when. look: its tower's, at the infinity tower. What comes back is text, about 110 letters. Clues aren't kept. */
export function packMap({ maze, went, got, spent, wrong = [] }, level, at, look, turn) {
  const io = writer();
  io.pick(4, 0); io.pick(8, level); io.pick(MINUTES, Math.floor((at || 0) / MINUTE)); io.maybe(1, 2, !spent.length);
  if (level === INFINITY) PARTS.forEach((n, i) => io.pick(n, look[i]));  // aboutMap reads this far
  walk(io, maze, turn);
  maze.rooms.forEach((r, k) => {
    if (!r.exits.some(e => e.treasure)) return;
    if (!io.maybe(3, 4, r.exits[went[k]].treasure)) return;
    io.pick(32, GEMS.indexOf(got[k])); if (spent.length) io.maybe(1, 2, spent.includes(k));
  });
  if (spent.length) { io.pick(16, wrong.length); for (const [k, i] of wrong) { io.pick(maze.rooms.length, k); io.pick(4, i); } }
  return io.done();
}
function head(io) {
  if (io.pick(4)) throw new Error('map: from a newer version');
  const level = io.pick(8), at = io.pick(MINUTES) * MINUTE, clean = io.maybe(1, 2), look = level === INFINITY && PARTS.map(n => io.pick(n));
  if (look && !isLook(look)) throw new Error('map: no such tower');
  return { level, ...(at && { at }), clean, ...(look && { look }) };
}
/** What a map says about itself, without drawing it: { id, level, at, clean, look }, or null. clean: they gave up no treasure. look: the infinity tower's. The
    text is its id too, since no two finished mazes are the same. */
export function aboutMap(text) { try { return { id: text, ...head(reader(text)) }; } catch { return null; } }

/** What the card needs to draw it (js/card.js): { maze, went, gems, wrong }, or null if it can't be read. */
export function unpackMap(map) {
  if (map?.links) return unpackOld(map);
  try {
    const io = reader(map.id), { clean } = head(io), maze = walk(io), got = [], spent = [];
    const went = maze.rooms.map((r, k) => {
      const gem = r.exits.findIndex(e => e.treasure); if (gem < 0 || !io.maybe(3, 4)) return r.exits.findIndex(e => e.right);
      got[k] = GEMS[io.pick(32)]; if (!clean && io.maybe(1, 2)) spent.push(k); return gem;
    }), wrong = clean ? [] : Array.from({ length: io.pick(16) }, () => [io.pick(maze.rooms.length), io.pick(4)]);
    io.done();
    return drawable(maze, went, got, spent, wrong);
  } catch { return null; }
}
function drawable(maze, went, got, spent, wrong) {
  const gems = [];
  got.forEach((name, k) => { if (name) { const p = gemSpot(hallLine(maze, k, went[k])); gems.push([p.x, p.z, name, spent.includes(k)]); } });
  return { maze, went, gems, wrong: wrongTurns(wrong, maze) };
}
/** They read every clue on the way, and gave up no treasure to get past one. */
export const starred = map => map.clean ?? !map.spent.length;

/* ---- The first maps, about 2 KB each. They're packed small the next time their player's saved things are opened. ---- */
const STEP = n => [1, n, -1, -n];                        // the four ways from a cell to the next
/* A passage was its first cell, how many steps it had, then three steps to a letter. A wrong path kept only its first cell. */
function oldPath(text, n) {
  const [first, count, letters = ''] = text.split('.'), cells = [+first];
  for (let i = 0; i < +count; i++) { const v = DIGITS.indexOf(letters[Math.floor(i / 3)]); cells.push(cells.at(-1) + STEP(n)[(v >> (i % 3) * 2) & 3]); }
  return cells;
}
function oldMaze(map) {
  const { n } = map, links = new Set();
  for (let at = 0; at < n * n * 2; at++) if (DIGITS.indexOf(map.links[Math.floor(at / 6)]) >> at % 6 & 1) { const a = at >> 1; links.add(`${a},${a + (at & 1 ? n : 1)}`); }
  return { size: n, entrance: oldPath(map.way, n), links, rooms: map.rooms.map(([x, y, dir, exits]) => ({ x, y, dir, exits: exits.map(([port, path, kind]) => ({ port, cells: oldPath(path, n), right: kind === 1, treasure: kind === 2 })) })) };
}
function unpackOld(map) {
  try {
    const maze = oldMaze(map), went = [...map.went].map(Number);
    return went.length === maze.rooms.length ? drawable(maze, went, map.got, map.spent, map.wrong) : null;
  } catch { return null; }
}
/* An old map packed small, or null unless it comes back as the very same map. It never kept which way each dead end grew
   first, so it tries a few and keeps the shortest. */
const TURNS = [w => w[0], w => w.at(-1), w => w[1] ?? w[0]];
function shrink(map) {
  const was = unpackOld(map); if (!was) return null;
  const same = t => {
    const b = unpackMap({ id: t }), ends = m => JSON.stringify([m.entrance, m.rooms.map(r => [r.x, r.y, r.dir, r.exits.map(e => [e.port, e.right, e.treasure, e.right || e.treasure ? e.cells : e.cells[0]])])]);
    return b && ends(b.maze) === ends(was.maze) && b.maze.links.size === was.maze.links.size && [...was.maze.links].every(l => b.maze.links.has(l)) && JSON.stringify([b.went, b.gems, b.wrong]) === JSON.stringify([was.went, was.gems, was.wrong]) && starred(aboutMap(t)) === starred(map);
  };
  const tries = TURNS.flatMap(turn => { try { return [packMap({ maze: was.maze, went: was.went, got: map.got, spent: map.spent, wrong: was.wrong }, map.level, map.at, null, turn)]; } catch { return []; } });
  return tries.sort((a, b) => a.length - b.length).find(same) ?? null;
}

const saved = (own, k) => { const v = own.get(k, []); return Array.isArray(v) ? v : []; };
const oldOnes = own => saved(own, 'maps').filter(m => m && m.id);
/** Every map a player has finished, oldest first: { id, level, at, clean }, or an old one just as it was. */
export const mapsOf = own => [...oldOnes(own), ...[...new Set(saved(own, 'atlas'))].map(aboutMap).filter(Boolean)].map((m, i) => [m, i]).sort(([a, i], [b, j]) => (a.at ?? 0) - (b.at ?? 0) || i - j).map(([m]) => m);
/** Packs a player's old maps small. One is let go only once it's safely saved the new way. */
export function shrinkMaps(own) {
  const old = oldOnes(own); if (!old.length) return;
  const small = old.map(shrink), atlas = saved(own, 'atlas'), fresh = small.filter(t => t && !atlas.includes(t));
  if (fresh.length && !own.set('atlas', [...fresh, ...atlas])) return;
  const left = old.filter((m, i) => !small[i]);
  if (left.length < old.length) { if (left.length) own.set('maps', left); else own.clear('maps'); }
}
/** Adds a finished maze. Text is told apart by the minute, so the very same walk within one is counted as the next. */
export function addMap(own, run, level, at, look) {
  const atlas = saved(own, 'atlas'); let text;
  do { text = packMap(run, level, at, look); at += MINUTE; } while (atlas.includes(text));
  own.set('atlas', [...atlas, text]);
}
