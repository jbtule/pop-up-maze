// Plans a whole labyrinth before the first room: start, choice rooms, the route to the center, dead ends.
// No graphics here. Everything is in grid cells; one cell is CELL units in the 3D room.
//
// A choice room is a fixed footprint, big enough to hold the prototype's fan of three or four passages
// with the first turn of each. Its passages leave through ports on its two sides:
//
//     upper  [ ][ ][ ][ ][ ]  upper      v = 4
//     lower  [ ][ ][ ][ ][ ]  lower      v = 3
//            [ ][ ][ ][ ][ ]
//               [ ][ ][ ]
//                  [ ]                   v = 0, the way in
//
// Which exit is right is drawn before the layout is, and never changed to make a layout fit. Otherwise
// the exits that are easier to build from would be right more often, and a player could learn that.

export const CELL = 4;
export const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // north, east, south, west; y grows north
export const SIZES = { 15: 31, 20: 37 };               // choices: cells along one side

const FOOT = [];
for (let v = 0; v < 5; v++) for (let u = -Math.min(v, 2); u <= Math.min(v, 2); u++) FOOT.push([u, v]);
const PORTS = { ll: [-3, 3], lu: [-3, 4], ru: [3, 4], rl: [3, 3] };
const FAN4 = ['ll', 'lu', 'ru', 'rl'];

/** Small seeded generator, so a test can repeat a maze. */
export function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Decide what each room asks, before any layout: how many exits, which is right, which has treasure. */
export function drawChoices(count, treasures, random) {
  const int = n => Math.floor(random() * n);
  const gems = new Set([int(Math.min(5, count))]);      // one in the first five rooms
  for (let tries = 0; gems.size < treasures && tries < 1000; tries++) {
    const k = int(count);
    if (!gems.has(k) && !gems.has(k - 1) && !gems.has(k + 1)) gems.add(k); // never two in a row
  }
  // The treasure exit is on the same side of the room as the right one (0 and 1, or 2 and 3), so its loop
  // is short. From the other side it would wrap the whole room, and few layouts have space for that.
  return Array.from({ length: count }, (_, k) => {
    const gem = gems.has(k), exits = gem || random() < 0.25 ? 4 : 3, right = int(exits);
    return { exits, right, treasure: gem ? right ^ 1 : -1 };
  });
}

/**
 * Plan a labyrinth. Usually well under a second, now and then several, so make the next one ahead of time.
 * Returns null only if no layout was found for these choices.
 *   entrance: cells from the edge of the page to just outside the first room
 *   rooms:  { x, y, dir, exits: [{ port, cells, right, treasure }] }
 *           x, y is the footprint's v = 0 cell; exits run left to right as the player sees them.
 *           An exit's cells start at its port. The right exit's end just outside the next room, or beside
 *           the center after the last. A treasure exit's end on a cell of the right exit's.
 *   links:  Set of "a,b" cell-index pairs that are open between passage cells
 */
export function planMaze({ choices = 15, size = SIZES[choices], treasures = Math.round(choices / 4), random = Math.random, restarts = 2000 } = {}) {
  const drawn = drawChoices(choices, treasures, random);
  for (let t = 1; t <= restarts; t++) {
    const maze = layOut(drawn, size, random);
    if (maze) return { ...maze, restarts: t };
  }
  return null;
}

function layOut(drawn, n, random) {
  const N = drawn.length, mid = (n - 1) / 2, id = (x, y) => y * n + x;
  const used = new Uint8Array(n * n), inside = (x, y) => x >= 0 && y >= 0 && x < n && y < n;
  const X = i => i % n, Y = i => (i / n) | 0;
  const near = i => DIRS.map(([a, b]) => (inside(X(i) + a, Y(i) + b) ? id(X(i) + a, Y(i) + b) : -1));
  const N4 = Array.from({ length: n * n }, (_, i) => near(i));
  const free = i => i >= 0 && !used[i];
  const center = new Set();
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) center.add(id(mid + a, mid + b));
  for (const i of center) used[i] = 1;

  const place = (x, y, d, [u, v]) => {
    const f = DIRS[d], r = DIRS[(d + 1) % 4], a = x + r[0] * u + f[0] * v, b = y + r[1] * u + f[1] * v;
    return inside(a, b) ? id(a, b) : -1;
  };

  // Every free cell that can be reached, with the way back
  function flood(from, limit = Infinity) {
    const back = new Map([[from, -1]]), dist = new Map([[from, 1]]), queue = [from];
    for (let q = 0; q < queue.length; q++) {
      const c = queue[q];
      if (dist.get(c) >= limit) continue;
      for (const k of shuffle(N4[c], random)) if (free(k) && !back.has(k)) { back.set(k, c); dist.set(k, dist.get(c) + 1); queue.push(k); }
    }
    return { back, queue };
  }
  const trace = (back, c) => { const out = []; for (; c !== -1; c = back.get(c)) out.push(c); return out.reverse(); };

  // A room heading d whose right exit lets out at cell `out`
  function roomAt(out, d, want) {
    const names = want.exits === 4 ? FAN4 : ['ll', random() < 0.5 ? 'lu' : 'ru', 'rl'];
    const [u, v] = PORTS[names[want.right]], f = DIRS[d], r = DIRS[(d + 1) % 4];
    const x = X(out) - r[0] * u - f[0] * v, y = Y(out) - r[1] * u - f[1] * v;
    const cells = FOOT.map(p => place(x, y, d, p));
    if (!cells.every(free)) return null;
    const ports = names.map(k => place(x, y, d, PORTS[k])), entry = place(x, y, d, [0, -1]);
    if (!ports.every(free) || !free(entry)) return null;
    return { x, y, dir: d, cells, ports, names, entry };
  }

  // Shortest way from a treasure exit round to the passage onward, with room on it for the treasure
  function join(port, way) {
    const goal = new Set(way), { back, queue } = flood(port, 9);
    for (const c of queue) {
      const meet = N4[c].find(k => goal.has(k));
      if (meet !== undefined && back.get(c) !== -1) return [...trace(back, c), meet];
    }
    return null;
  }

  // Hug what is already there, and spread out evenly from the center
  function score(room, k) {
    let touch = 0, far = 0;
    for (const c of room.cells) { for (const i of N4[c]) if (i < 0 || used[i]) touch++; far += Math.hypot(X(c) - mid, Y(c) - mid); }
    return touch * 0.5 - Math.abs(far / room.cells.length / mid - 0.95 * Math.sqrt((N - k) / N)) * 14 + random() * 7;
  }

  // Rooms are laid from the center outward, last room first. The other way round the route has to find the
  // center when the page is fullest; this way it only has to find an edge.
  const rooms = [], onEdge = c => N4[c].includes(-1);
  let budget = 120, entrance = null;
  function step(k, head) {
    if (k < 0) {
      const { back, queue } = flood(head, 12), c = queue.find(onEdge);
      if (c === undefined) return false;
      entrance = trace(back, c).reverse();
      return true;
    }
    if (--budget < 0) return false;
    const want = drawn[k], gem = want.treasure >= 0, reach = flood(head, gem ? 7 : 5), options = [];
    for (const c of reach.queue) {
      if (c === head) continue;                         // at least two cells of passage between rooms
      const way = trace(reach.back, c).reverse();       // from this room's right exit to the next room
      for (const i of way) used[i] = 1;
      used[c] = 0;
      for (let d = 0; d < 4; d++) { const r = roomAt(c, d, want); if (r) options.push({ ...r, onward: way, s: score(r, k) }); }
      for (const i of way) used[i] = 0;
      used[head] = 1;
    }
    options.sort((a, b) => b.s - a.s);
    let good = 0;                                       // placements that work, of those tried
    for (const o of options.slice(0, 80)) {
      if (good >= 4) break;
      const taken = [...o.onward, ...o.cells, ...o.ports, o.entry];
      for (const i of taken) used[i] = 1;
      o.loop = gem ? join(o.ports[want.treasure], o.onward) : null;
      if (o.loop) for (const i of o.loop) used[i] = 1;
      rooms[k] = o;
      const ok = (!gem || o.loop) && flood(o.entry).queue.some(onEdge) &&
        rooms.every((r, j) => r.ports.every((p, i) => i === drawn[j].right || i === drawn[j].treasure || N4[p].some(free)));
      if (ok) { good++; if (step(k - 1, o.entry)) return true; }
      delete rooms[k];
      for (const i of [...taken, ...(o.loop || [])]) used[i] = 0;
      used[head] = 1;
      if (budget < 0) return false;
    }
    return false;
  }

  const side = DIRS[Math.floor(random() * 4)], door = id(mid + 2 * side[0], mid + 2 * side[1]);
  used[door] = 1;
  if (!step(N - 1, door)) return null;
  for (const c of entrance) used[c] = 1;

  // Dead ends, all growing in turn so none is tiny
  const links = new Set(), link = (a, b) => links.add(a < b ? `${a},${b}` : `${b},${a}`);
  const chain = cells => cells.forEach((c, i) => i && link(cells[i - 1], c));
  const wrong = [];
  rooms.forEach((r, k) => r.ports.forEach((p, i) => { if (i !== drawn[k].right && i !== drawn[k].treasure) wrong.push({ k, i, cells: [p], stack: [p] }); }));
  for (let growing = wrong.slice(); growing.length;) growing = growing.filter(w => {
    for (let twice = 0; twice < 2; twice++) {
      let next = [];
      while (w.stack.length && !(next = N4[w.stack.at(-1)].filter(free)).length) w.stack.pop();
      if (!w.stack.length) return false;
      const c = next[Math.floor(random() * next.length)];
      used[c] = 1; link(w.stack.at(-1), c); w.stack.push(c); w.cells.push(c);
    }
    return true;
  });
  if (wrong.some(w => w.cells.length < 2)) return null;
  const empty = used.reduce((s, v) => s + !v, 0);
  if (empty > n * n * 0.07) return null;

  chain(entrance);
  for (const r of rooms) { chain(r.onward); if (r.loop) chain(r.loop); }

  // Turn the page so the way in is at the bottom
  const [ex, ey] = [X(entrance[0]), Y(entrance[0])];
  const turns = ey === 0 ? 0 : ex === n - 1 ? 1 : ey === n - 1 ? 2 : 3;
  const turn = i => { let x = X(i), y = Y(i); for (let t = 0; t < turns; t++) [x, y] = [y, n - 1 - x]; return id(x, y); };
  const turned = cells => cells.map(turn);
  return {
    size: n, center: id(mid, mid), start: turn(entrance[0]), entrance: turned(entrance), empty,
    links: new Set([...links].map(l => turned(l.split(',').map(Number)).sort((a, b) => a - b).join())),
    rooms: rooms.map((r, k) => {
      const at = turn(id(r.x, r.y)), { right, treasure } = drawn[k];
      return {
        x: X(at), y: Y(at), dir: (r.dir + turns) % 4,
        exits: r.ports.map((p, i) => ({
          port: r.names[i], right: i === right, treasure: i === treasure,
          cells: turned(i === right ? r.onward : i === treasure ? r.loop : wrong.find(w => w.k === k && w.i === i).cells),
        })),
      };
    }),
  };
}

/** The cells a room covers. */
export function footprint(room, n) {
  const f = DIRS[room.dir], r = DIRS[(room.dir + 1) % 4];
  return FOOT.map(([u, v]) => (room.y + r[1] * u + f[1] * v) * n + room.x + r[0] * u + f[0] * v);
}

function shuffle(list, random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
