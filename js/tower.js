// The top of the tower, as in design/enchantress.jpg, with a room for each level: the enchantress, and three wrapped gifts, all alike. What's in them is
// only on the signs, which the page puts where signs() says.
import * as T from 'three';
import { F, aim, backdrop, card, flat, frameOf, glowAt, land, picture, place, spring } from './diorama.js';
import { thing } from './things.js';
import { ROOMS, TILE, PANE, SIDE, LAMP, TABLE } from './rooms.js';

const WIDE = [40, 0, 1140, 790], HIGH = [300, 60, 880, 1240];
export const scene = new T.Scene(), cam = new T.Camera();
backdrop(scene, ['#8d706d', '#a58577', '#bb987c']);
let clock = 0, shown = -9, frame = WIDE, tall = false, gifts = [], taken = -1, takenAt = 0, prize = null, still = false;
const wings = [], ups = [];
let room = null;                                        // { g, hung, bench, rows }: the one she's in now

const box = `<path d="M8 40H140V130H8Z" fill="#8a58ab" stroke="#f7eff5" stroke-width="4"/><path d="M63 40H85V130H63Z" fill="#ffd45e" stroke="#fff0cc" stroke-width="2"/>`;
const lid = `<path d="M4 44H152V74H4Z" fill="#a273c4" stroke="#f7eff5" stroke-width="4"/><path d="M67 44H89V74H67Z" fill="#ffd45e" stroke="#fff0cc" stroke-width="2"/><path d="M78 44Q34 4 32 32Q34 48 78 44Q122 4 124 32Q122 48 78 44Z" fill="#ffd45e" stroke="#fff0cc" stroke-width="3"/>`;
const svg = (w, h, s) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
const plank = (x0, y0, x1, y1, d, c, edge) => land(`M${x0} ${y0}H${x1}V${y1}H${x0}V${y0}`, d, [c, c, 0, 1], edge, 3);

/** Where gift i's box stands: the middle of its foot. */
const spot = i => (tall ? [398, 850 + i * 178] : [290 + i * 300, 656]);
/** The same, for the gifts there are now. On a tall screen the one they took slides up to the top shelf, so there's room under
    it for what she asks next. */
const at = i => { const n = gifts.length === 3 ? i : i + (3 - gifts.length) / 2; return spot(tall && taken === i ? n * (1 - slid()) : n); };
const slid = () => { const k = still ? 1 : Math.min(1, (clock - takenAt) / .5); return k * k * (3 - 2 * k); };
/* Her room, one for each level, by night or by day. It's put up the first time it's needed, and what isn't hers changes with it. */
const rooms = [];
async function furnish(level, day) {
  const g = new T.Group(), r = ROOMS[level - 1], c = r ?? { floor: '#7a5038', seam: '#5a3826', beam: '#5b3b2a', shelf: '#5b3b2a', under: '#8a5f40' }, edge = '#e6d3bd';
  const hung = [], bench = new T.Group(), rows = new T.Group(), stand = async (name, art, { w, h }, d, x, y) => { const p = await picture(name + level, art, w, h, d, { x, y }); g.add(p); return p; };
  g.add(plank(-1500, 610, 2700, 3000, 32, c.floor, c.floor), plank(-1500, 13, 2700, 47, 28, c.beam, edge));
  for (const y of [652, 706, 770, 850, 950]) g.add(plank(-1500, y, 2700, y + 2, 31.9, c.seam, c.seam));
  if (r) {
    for (let i = -2; i < 4; i++) await stand('wall', r.wall, TILE, 31.5, i * 600 + 300, 612);
    await stand(day ? 'pane day' : 'pane', r.window(day), PANE, 30, 591, 600);
    await stand('side', r.side, SIDE, 28.5, 140, 612);
    (await stand('side', r.side, SIDE, 28.5, 1040, 612)).scale.x = -1;
    const t = await picture('table' + level, r.table, TABLE.w, TABLE.h, 22, { x: 590, y: 826 }); bench.add(t);
  } else { g.add(await card(day ? 'window-day' : 'window', 30), await card('posts', 28.5)); bench.add(await card('table', 22)); }
  for (const x of [190, 990]) {
    glowAt(x, 190, 28, 150, .7, g);
    const h = new T.Group(), l = r ? await picture('lamp' + level, r.lamp, LAMP.w, LAMP.h, 27.5, { x, y: 242 }) : await card('lantern', 27.5, { x, y: 242 }), s = new T.Mesh(new T.PlaneGeometry(4 * 27.5 / F, 100 * 27.5 / F).translate(0, -50 * 27.5 / F, 0), flat({ color: '#f7eff5' }));
    h.position.copy(place(x, 46, 27.5)); l.position.sub(h.position); h.add(s, l); g.add(h); hung.push(h);
  }
  rows.add(plank(-900, 668, 2100, 3000, 23, c.under, edge));
  for (let i = 0; i < 3; i++) rows.add(plank(-900, 846 + i * 178, 2100, 862 + i * 178, 22.5, c.shelf, edge));
  g.add(bench, rows); g.visible = false; scene.add(g);
  return { g, hung, bench, rows };
}
export const ready = (async () => {
  for (const [name, way] of [['wings1', 1], ['wings2', -1]]) { const w = await card(name, 25, { across: 590 }); w.userData.way = way; scene.add(w); wings.push(w); }
  scene.add(await card('her', 24.5)); ups.push(scene.children.at(-1));
  glowAt(830, 318, 24.4, 78, .8, scene);
  const bird = await card('bird', 24); scene.add(bird); ups.push(bird);
})();

/** Gets the room ready ahead of time. */
export const prepare = (level, day) => (rooms[level + (day ? ' day' : '')] ??= furnish(level, day));
/** Puts out the gifts, in the room at the top of the level's tower. n: how many. */
export async function open(n, calm, level, day) {
  const [r] = await Promise.all([prepare(level, day), ready]);
  if (room) room.g.visible = false;
  room = r; room.g.visible = true; shelves();
  for (const g of gifts) scene.remove(g);
  if (prize) scene.remove(prize);
  prize = null; taken = -1; gifts = [];
  for (let i = 0; i < n; i++) {
    const g = new T.Group(), b = await picture('box', svg(148, 134, box), 148, 134, 21, { x: 705, y: -169 }), l = await picture('lid', svg(156, 78, lid), 156, 78, 20.9, { x: 705, y: -169 - 86 });
    g.add(b, l); g.userData.lid = l; g.userData.rest = l.position.clone(); scene.add(g); gifts.push(g);
  }
  still = calm; shown = calm ? -9 : clock; lay();
}
function lay() {
  gifts.forEach((g, i) => { const [x, y] = at(i); g.position.copy(place(x, y, 21)).setZ(0); });
  if (prize) { const [x, y] = at(taken); prize.position.copy(place(x, y - 84, 20.5)); }
}
/** Gift i opens. sign: what's in it. */
export async function unwrap(i, sign) {
  const t = thing(sign), k = 150 / Math.max(t.w, t.h) * (.8 + t.size * .2), [x, y] = at(i);
  prize = await picture(sign, svg(t.w + 8, t.h + 8, `<g transform="translate(4 4)">${t.svg}</g>`), t.w + 8, t.h + 8, 20.5, { x, y: y - 84, scale: k * 1.15 });
  prize.scale.setScalar(.001); scene.add(prize); taken = i; takenAt = clock;
}
/** Each sign's place on the screen, with its box: [left, top, right, bottom], from 0 to 1, and how big a page pixel is. */
export function signs() {
  const u = x => (x - frame[0]) / (frame[2] - frame[0]), v = y => (y - frame[1]) / (frame[3] - frame[1]);
  return gifts.map((_, i) => { const [x, y] = at(i); return tall ? [u(x - 84), v(y - 140), u(862), v(y + 4)] : [u(x - 138), v(y - 150), u(x + 138), v(y + 66)]; });
}
export const isTall = () => tall, sliding = () => tall && taken >= 0 && clock - takenAt < .7;
export function resize(w, h) { tall = w < h * .95; frame = frameOf(tall ? HIGH : WIDE, w, h); shelves(); lay(); }
function shelves() { if (room) { room.rows.visible = tall; room.bench.visible = !tall; } }

export function tick(dt, calm) {
  clock += dt;
  const t = clock - shown;
  if (taken >= 0) lay();
  gifts.forEach((g, i) => { const k = spring((t - .3 - i * .18) / .6) * (tall && taken >= 0 && taken !== i ? 1 - slid() : 1); for (const c of g.children) c.rotation.x = -Math.PI / 2 * (1 - k); g.visible = k > .001 && (taken < 0 || taken === i || clock - takenAt < 10); });
  if (taken >= 0) {
    const s = clock - takenAt - (tall ? .5 : 0), l = gifts[taken].userData, up = calm ? 1 : Math.min(1, Math.max(0, s / .7));
    l.lid.position.copy(l.rest).add(new T.Vector3(up * 1.1, Math.sin(up * Math.PI * .75) * 2.2, 0)); l.lid.rotation.z = -up * 1.5; l.lid.children[0].material.opacity = 1 - Math.max(0, up * 1.6 - .6);
    if (prize) prize.scale.setScalar(Math.max(.001, calm ? 1 : spring((s - .2) / .6)));
  }
  if (!calm) {
    for (const w of wings) w.rotation.y = w.userData.way * (.16 + Math.sin(clock * 1.7) * .16);
    room?.hung.forEach((g, i) => { g.rotation.z = Math.sin(clock * .9 + i) * .03; });
    if (ups[1]) ups[1].children[0].position.y = Math.sin(clock * 1.8) * .1;
    if (ups[0]) ups[0].children[0].position.y = Math.sin(clock * 1.7) * .03;
  }
  cam.position.set(calm ? 0 : Math.sin(clock * .23) * .2, calm ? 0 : Math.sin(clock * .17) * .07, 0);
  aim(cam, frame);
}
