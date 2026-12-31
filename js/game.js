// Walks the player through a planned maze.
import * as T from 'three';
import { CAM, ENTRY, SLIDE, slideAt, hallLine, entranceLine, placeRoom, gemSpot, wrongLine } from './lines.js';
import { EYE, V, dirOf, view, scene, cam, gl, sky, swingSky, daylight, sunlit, hangGuest, showGuest, moon, lamp, swing, pieces, clock, tick, pop, lean, movePieces, newSet, drop, passage } from './paper.js';
import { room, court, leftover, change } from './room.js';
import { book, floatOver, sideOf } from './page.js';
import { TREASURES } from './treasure.js';
import { track, drawFolded, drawMap, wipe, solved, fade, addTreasure, spendTreasure, treasures, retrace, wrongTurn } from './map.js';
import { openStore, memoryStorage } from './store.js';
import { startScreen } from './players.js';
import './offline.js';
import './about.js';
import { check, watch } from './update.js';
import { leaning } from './tilt.js';
import * as hill from './hill.js';
import { dragon } from './dragon.js';
import { witch } from './witches.js';
import * as tower from './tower.js';
import * as stairs from './climb.js';
import * as cottage from './cottage.js';
import * as hoard from './hoard.js';
import { nextTalk } from './cat.js';
import { PLACES, many, pileOf } from './gifts.js';
import { towerButton, towers } from './towers.js';
import { pie } from './pie.js';
import { insideOf } from './infinity.js';
import { offerShare, pictureOfMap } from './share.js';
import { openBook, fly, stickersFor } from './book.js';
import { openProgress } from './progress.js';
import { openLinks } from './linked.js';
import { SYNC_URL } from './sync.js';
import { trinket, inkTrinket } from './trinket.js';
import { warm } from './warm.js';
import { drawCard } from './card.js';
import { dress, parchment, roll } from './parchment.js';
import { ready as readyToSay, read, speak, tell, quiet, hush, saveVoice } from './voice.js';
import { LINES, lineFor } from './spoken.js';
import { onlyLiked } from './clue.js';
import * as sfx from './sfx.js';
import { seeded } from './maze.js';

const $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const SPEED = 6.6, CHOICES = 15;
const RULES = 'Read the map. Tap a path.';
const say = t => { $('note').textContent = t; };

/* ---- the next maze is always being planned, so a reset never waits ---- */
dress($('paper')); dress(document.querySelector('#card section'), parchment, 0); document.querySelectorAll('.roll').forEach(r => dress(r, roll));
const worker = new Worker(new URL('./maze-worker.js', import.meta.url), { type: 'module' });
let seed = new URLSearchParams(location.search).get('seed'); // for testing: the same mazes every time
if (seed !== null) seed = +seed;
const plan = () => new Promise(done => { worker.addEventListener('message', e => done(e.data), { once: true }); worker.postMessage({ choices: CHOICES, seed: seed === null ? null : seed++ }); });
let coming = plan();
let warming = true;
const ready = coming.then(warm).catch(e => console.error(e)).then(() => { warming = false; }); // the game still plays without it
const random = seed === null ? Math.random : seeded(seed + 1);
const nextMaze = async () => { const m = await coming; coming = plan(); return m; };

/* ---- play ---- */
// What's saved, and for whom (js/store.js, js/progress.js). ?seed=, ?level=, ?treasures= (how many are home) ?center (starts there) and ?day (a sunlit one) are for testing: with any of
// them nothing is saved, so a player's own game is safe.
const asked = new URLSearchParams(location.search), testing = ['seed', 'level', 'treasures', 'center', 'day'].some(k => asked.has(k));
const store = openStore(testing ? memoryStorage() : safeStorage());
function safeStorage() { try { return localStorage; } catch { return memoryStorage(); } }  // blocked altogether in some private windows
if (testing) { const own = store.player(store.active()); own.set('level', asked.get('level')); own.set('home', TREASURES.slice(0, +asked.get('treasures') || 0)); if (asked.has('day')) own.set('day', true); }
let me = openProgress(store.player(store.active()));
let maze, now = null, hall = null, route = null, busy = true, look = V(0, 0, -1), whole = 0, won = false, fresh = true;                      // fresh: nothing has been asked yet this game
const stand = r => r.C.clone().addScaledVector(dirOf(r.heading), -CAM).setY(r.C.y + EYE);
const popRoom = r => { sfx.unfold(); pop(r.set); r.branches?.forEach(b => pop(b.stub)); };
const dropRoom = r => { if (!r) return; r.branches?.forEach(b => drop(b.stub)); drop(r.set); };

// Every corner is rounded, so the walk follows the turns.
function bend(raw) {
  const pts = [raw[0]];
  for (let j = 1; j < raw.length - 1; j++) {
    const A = raw[j - 1], B = raw[j], C = raw[j + 1], q = Math.min(1.35, A.distanceTo(B) / 2, B.distanceTo(C) / 2);
    const u = B.clone().add(A.clone().sub(B).setLength(q)), v = B.clone().add(C.clone().sub(B).setLength(q));
    for (let t = 0; t <= 8; t++) { const s = t / 8; pts.push(u.clone().multiplyScalar((1 - s) ** 2).addScaledVector(B, 2 * s * (1 - s)).addScaledVector(v, s * s)); }
  }
  return [...pts, raw.at(-1)];
}
// The map of a saved maze, as it was: each room's passages open only once the way there has been walked.
const wrongTurnsIn = k => me.run.wrong.filter(w => w[0] === k).forEach(([, i]) => wrongTurn(wrongLine(maze, k, i)));
function remember({ went, got, spent }) {
  const at = p => V(p.x, 0, p.z), before = p => stand({ ...p, C: V(p.C.x, 0, p.C.z) }).setY(0);
  let from = entranceLine(maze).map(at);
  went.forEach((i, j) => {
    const here = before(placeRoom(maze, j)), line = hallLine(maze, j, i);
    retrace(bend([...from, here]));
    solved(j); wrongTurnsIn(j); from = [here, ...line.map(at)];
    if (got[j]) { const p = gemSpot(line); addTreasure(p.x, p.z, got[j], spent.includes(j)); }
  });
  retrace(bend(from.slice(0, -1)));                      // the last stretch is walked again
}

/** Night or day in the maze, whichever this one is. fade: they're there already, coming down to it. */
function sunrise(fade) {
  const from = sunlit, to = +me.day; if (from === to) return;
  if (fade && !calm) during(1, k => daylight(from + (to - from) * k)); else daylight(to);
}
// Set off into a new maze, or into the saved one just before the room they'd got to.
// planned, landing: from trap, which has the next maze already and is still coming down onto its page
async function begin(planned, landing) {
  await ready;
  if (!me.run) { me.start(planned ?? await nextMaze()); if (asked.has('center')) while (me.run.k < me.run.maze.rooms.length) { me.ask(random); me.pick(me.run.maze.rooms[me.run.k].exits.findIndex(e => e.right)); } }
  maze = me.run.maze; progress(me.run.k); sunrise(!!landing);
  const { k, y, went } = me.run, h = newSet();
  let line = (k ? hallLine(maze, k - 1, went[k - 1]).slice(1) : entranceLine(maze)).map(p => V(p.x, y, p.z)); // past any stairs, so it's level
  passage(h, line, 0);
  drop(hall); hall = null; wipe(maze); whole = 0; won = false;
  if (k) { remember(me.run); line = line.slice(-2); }     // only the last stretch is walked again
  const ahead = line[1].clone().sub(line[0]).normalize();
  if (!landing) { cam.position.copy(line[0]).setY(y + EYE); look.copy(ahead); }
  if (calm) pieces.forEach(p => { if (p.set === h) { p.o.rotation.x = 0; } }); else { sfx.unfold(); pop(h); await Promise.all([landing, wait(landing ? 700 : 1100)]); }
  say('Find the center!');
  const start = line[0].clone().addScaledVector(ahead, .3);
  const go = () => travel({ line: [start, ...line.slice(1)], hall: h, k, y });
  if (me.struggling) askEasier(go); else go();
}

function showClue(r) {
  writeClue(r);
  $('paths').innerHTML = '';
  r.branches.forEach((b, i) => { const e = document.createElement('button'); e.textContent = 'Path ' + (i + 1); e.onclick = () => choose(i); $('paths').append(e); });
  readyToSay(r.clue.text);                                // fetched, not said: the player reads it first
  busy = false; resting(true);
}
// Too many traps lately: would they like an easier maze? The mazes are alike, it's the clues that change, so this one will do.
function askEasier(go) {
  $('ease').innerHTML = towerButton(me.level - 1, 'Easier'); $('keep').innerHTML = towerButton(me.level, 'Same');
  $('easier').hidden = false; quiet().then(() => { if (!$('easier').hidden) speak(lineFor('easier')); });
  const answer = yes => { if ($('easier').hidden) return; $('easier').hidden = true; hush(); me.ease(yes); go(); };
  $('ease').onclick = () => answer(true); $('keep').onclick = () => answer(false);
}
const writeClue = r => write(r.clue.text);
/** Words fade in on the map. */
function write(text) {
  const c = $('clue'), words = text.split(' '), long = words.length > 14 ? 'long' : ''; // a little smaller on a phone, so it fits
  c.className = long + ' gone'; c.innerHTML = words.map(w => `<span>${w}</span>`).join(' ');
  void c.offsetWidth; c.className = long;                 // drawn once unseen, so there's something to fade from
}
/** And out: once a clue has been read aloud it's done with, and the map is empty until the next one. */
function fadeClue() {
  const c = $('clue'), was = c.firstChild; c.classList.add('gone');
  setTimeout(() => { if (c.firstChild === was) c.textContent = ''; }, 650);
}
const resting = on => { $('rest').hidden = !on; $('hard').innerHTML = towers(me.level, me.look); };
/** How many rooms are behind them, on the map. fresh: one more, just now. */
const progress = (k, fresh) => { $('far').innerHTML = pie(k, maze.rooms.length, fresh && !calm); };
async function readAloud(text) {
  const words = [...$('clue').children];
  await read(text, i => words.forEach((w, j) => { w.className = i === j ? 'on' : ''; }));   // only the word being said
  await wait(250);
}

async function choose(i) {
  if (busy) return;
  busy = true; resting(false);
  const r = now, b = r.branches[i], line = hallLine(maze, r.k, i);
  me.pick(i);
  const first = lineFor(line ? 'yes' : 'no');
  if (line) sfx.right(); else sfx.wrong();
  say(first); speak(first, 550);                              // the enchantress reacts, before the clue is read
  await Promise.all([quiet(), wait(1100)]);
  await readAloud(r.clue.text);
  const why = !line && onlyLiked(r.clue.text, r.clue.items[i]), other = line && r.clue.treasure && !maze.rooms[r.k].exits[i].treasure;
  if (why || other) { speak(lineFor(why ? 'liked' : 'skipped')); await quiet(); await wait(300); }   // about the clue, so it's still up
  fadeClue(); if (calm) await wait(650);                  // the next room comes at once, and would cut it short
  if (!line) return me.run?.stuck ? stuck(r) : trap(r);
  solved(r.k); progress(r.k + 1, true); wrongTurnsIn(r.k);                         // now that they're past it
  const gem = maze.rooms[r.k].exits[i].treasure && r.clue.treasure;
  say(gem ? `This way, to the ${gem}!` : 'This way!');
  const y = r.C.y + b.rise, P = line.map((p, j) => V(p.x, j ? y : r.C.y, p.z)), h = newSet();
  passage(h, P, b.rise);
  h.visible = false;
  // what they already saw of it stands; the rest pops up once they're in (see change)
  pieces.forEach(p => { if (p.set === h && (calm || p.leg < 2)) p.o.rotation.x = 0; else if (p.set === h) p.o.visible = false; });
  b.old = calm ? null : leftover(b, P);
  b.treasure = gem;
  travel({ line: P, hall: h, from: r, b, gem, k: r.k + 1, y });
}

/* A wrong path, when they have treasure: the walls stop halfway. Giving one up stands them up again, with the same clue
   and paths, which they've heard by now: it buys them past the room. */
const wallsOf = r => [r.set, ...r.branches.map(x => x.stub), hall].filter(Boolean);
function stuck(r) {
  $('paths').innerHTML = ''; say('A trap!');
  if (!calm) { sfx.buckle(); wallsOf(r).forEach(s => lean(s, true)); }
  $('bag').replaceChildren(...me.bag.map(({ name, room }) => {
    const b = document.createElement('button'), c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = c.height = 144; g.translate(72, 72); g.scale(56, 56); g.lineJoin = 'round'; g.fillStyle = '#fff6de'; g.beginPath(); g.arc(0, 0, 1.2, 0, 7); g.fill(); g.scale(.78, .78); inkTrinket(g, name);
    b.setAttribute('aria-label', `Give the ${name}`); b.append(c); b.onclick = () => settle(() => stay(r, room)); return b;
  }));
  $('over').onclick = () => settle(() => { me.giveUp(); trap(r); });
  $('give').hidden = false; speak(lineFor('spend'), calm ? 0 : 500);
}
function settle(then) { if ($('give').hidden) return; $('give').hidden = true; hush(); then(); }
async function stay(r, room) {
  spendTreasure(me.run.got.slice(0, room).filter(Boolean).length); me.spend(room);
  sfx.spend(); if (!calm) { sfx.unfold(); wallsOf(r).forEach(s => lean(s, false)); }
  await wait(calm ? 0 : 700);
  if (now === r) { say(RULES); showClue(r); speak(lineFor('stay')); }
}

/* Things that take a while, run by the drawing loop: during(seconds, k => ...) with k from 0 to 1 */
const going = new Set();
const during = (secs, fn) => new Promise(done => { const it = { t: 0, secs, fn, done }; going.add(it); fn(0); });
function keepGoing(dt) { for (const g of going) { g.t += dt; const k = Math.min(1, g.t / g.secs); g.fn(k); if (k === 1) { going.delete(g); g.done(); } } }

let grounded = null;                                      // where the map shows them while they float
async function trap(r) {
  say('A trap! The labyrinth reforms.'); speak(lineFor('trap'), calm ? 0 : 600); if (!calm) sfx.fold();
  const sets = wallsOf(r), floor = r.C.y, from = { at: r.C.clone(), heading: r.heading };
  sets.forEach(s => pop(s, true));
  const away = () => { dropRoom(r); drop(hall); hall = null; now = null; };
  if (calm) {                                            // no flying: a plain fade there and back
    await Promise.all([during(.5, k => { gl.domElement.style.opacity = 1 - k; }), wait(500)]);
    away(); await begin(); during(.5, k => { gl.domElement.style.opacity = k; });
    return;
  }
  const near = scene.fog.near, far = scene.fog.far, close = cam.near, deep = cam.far, side = sideOf(maze); grounded = cam.position.clone();
  const float = (at, k) => {                             // the haze and the view's reach open out with the height
    const h = floatOver(at, side, k, cam, look);
    scene.fog.near = near + h * 3; scene.fog.far = far + h * 5; cam.near = close + h * .02; cam.far = deep + h * 5; cam.updateProjectionMatrix();
  };
  let faded = 0;
  // what isn't on a hinge (steps, the slide, pedestals) is pressed flat with the rest
  await during(.55, k => { for (const s of sets) { s.scale.y = Math.max(.001, 1 - k); s.position.y = floor * k; } });
  const page = book(from, side, drawFolded); away();           // the page takes the floor's place, stone for stone
  during(.4, page.show);
  await during(1.5, k => float(from, k));
  const next = await nextMaze(), line = entranceLine(next), heading = Math.atan2(line[1].x - line[0].x, -(line[1].z - line[0].z));
  const f = dirOf(heading), to = { at: V(line[0].x, 0, line[0].z).addScaledVector(f, CAM), heading };
  page.next(to); sfx.turn(1.1);
  await during(1.1, k => { page.bend(k); fade(k - faded); faded = k; });
  page.land(to); grounded = to.at;
  const down = during(1.4, k => float(to, 1 - k));
  await wait(850);
  await Promise.all([begin(next, down)]);
  page.close(); grounded = null;
}

// The first leg of a passage: level, up the stairs, or down the slide (sitting, so lower)
function firstLeg([a, z], b) {
  const at = (t, y) => a.clone().addScaledVector(b.d, t).setY(y + EYE), L = Math.hypot(z.x - a.x, z.z - a.z);
  if (b.rise >= 0) return [at(.7, a.y), at(L - 1.3, z.y)];
  const out = [];
  for (let t = .2; t < L - SLIDE.stop + .01; t += .3) out.push(at(t, a.y + slideAt(t, L) - Math.min(.5, Math.max(0, t - SLIDE.from))));
  return [...out, at(L - .4, z.y)];
}

/* Set off along a passage: line is its corners on the floor. */
function travel({ line, hall: h, from, b, gem, k, y }) {
  const last = k === maze.rooms.length, end = line.at(-1), before = line.at(-2);
  const next = last ? { heading: Math.atan2(end.x - before.x, -(end.z - before.z)) } : placeRoom(maze, k);
  const up = p => p.clone().setY(p.y + EYE), f = dirOf(next.heading), raw = [];
  if (from) {
    raw.push(stand(from), up(line[0]).addScaledVector(b.d, -2.6), up(line[0]), ...firstLeg(line, b), ...line.slice(1, -1).map(up));
  } else raw.push(...line.slice(0, -1).map(up));
  raw.push(up(end).addScaledVector(f, last ? .9 : ENTRY - CAM));
  const pts = bend(raw);
  const len = [0];
  for (let j = 1; j < pts.length; j++) len.push(len[j - 1] + pts[j].distanceTo(pts[j - 1]));
  const mark = p => { let m = 1e9, l = 0; pts.forEach((q, j) => { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < m) { m = d; l = len[j]; } }); return l; };
  const away = from ? mark(line[1]) + 2.2 : 0;            // round the first bend: the old room is out of sight
  route = { from, b, h, next, k, y, last, pts, len, d: 0, total: len.at(-1), done: 0, in: from ? Math.max(mark(line[0]) + 1.2, mark(line[1]) - 2.6) : 0, // just before the bend, so they see it change
     away, slide: b?.rise < 0 ? [mark(line[0]) + SLIDE.from, mark(line[1]) - SLIDE.stop] : null, pop: Math.max(away + .1, mark(line.at(-2)) - 2.2) };
  if (gem) {
    const g = trinket(gem);
    const p = gemSpot(line); g.position.set(p.x, line[1].y + 1.35, p.z); h.add(g);
    route.gem = g; route.gemAt = mark(g.position);
  }
}

function along(d) {
  const { pts, len } = route; let j = 1;
  while (j < len.length - 1 && len[j] < d) j++;
  return pts[j - 1].clone().lerp(pts[j], Math.min(1, Math.max(0, (d - len[j - 1]) / ((len[j] - len[j - 1]) || 1))));
}

function walk(dt) {
  const w = route, b = w.b, was = w.d, ease = Math.min(1, .25 + w.d / 3, .18 + (w.total - w.d) / 4);
  const sliding = w.slide && w.d > w.slide[0] && w.d < w.slide[1];
  w.d = calm ? w.total : Math.min(w.total, w.d + dt * SPEED * ease * (sliding ? 1.4 : 1));
  if (b?.door) b.door.rotation.y += (b.open - b.door.rotation.y) * Math.min(1, dt * 5);
  if (b?.beast) b.beast.position.y += (w.from.C.y - b.sink - b.beast.position.y) * Math.min(1, dt * 3.2);
  if (w.done < 1 && w.d >= w.in) { w.done = 1; w.from?.branches.forEach(x => drop(x.stub)); w.h.visible = true; if (b?.old) { sfx.shift(); change(b.old, w.h); } }
  if (w.done < 2 && w.d >= w.away) {
    w.done = 2;
    if (w.from) { drop(w.from.set); drop(b.old); drop(hall); }
    if (w.last) w.to = court(lineEnd(w), w.next.heading, w.y, me.level, me.look);
    else { const clue = me.ask(random); w.to = room(maze, w.k, w.y, clue.items); w.to.clue = clue; }
    pieces.forEach(p => { if (p.set !== w.h) p.o.visible = false; });
    hall = w.h;
  }
  if (w.gem?.visible) { w.gem.rotation.y += dt * 2; if (w.d >= w.gemAt - .7) { w.gem.visible = false; addTreasure(w.gem.position.x, w.gem.position.z, b.treasure); say(`You got the ${b.treasure}!`); sfx.treasure(); speak(lineFor('treasure'), 900); } }
  if (w.done < 3 && w.d >= w.pop) { w.done = 3; popRoom(w.to); }
  if (!calm) {
    const steps = d => Math.floor(d * 2.4 / (2 * Math.PI) + .25);  // a foot lands each time the view dips
    if (sliding) { if (!w.slid) { w.slid = true; sfx.swish(1.1); } } else if (steps(w.d) > steps(was)) sfx.step();
  }
  const p = along(w.d);
  if (calm) for (let d = was; d < w.total; d += .4) { const q = along(d); track(q.x, q.z); }
  cam.position.copy(p);
  if (!calm && !sliding) cam.position.y += Math.sin(w.d * 2.4) * .035;
  const to = along(Math.min(w.total, w.d + 2.3)), dy = (to.y - p.y) * .5;
  const t = w.total - w.d < 2.4 ? dirOf(w.next.heading) : to.sub(p).setY(dy).normalize();
  if (w.last && w.total - w.d < 2.4) t.y = .55;           // look up at the tower
  look.lerp(t, calm ? 1 : Math.min(1, dt * 6)).normalize();
  track(p.x, p.z);
  if (w.d >= w.total) {
    now = w.to; route = null;
    if (w.last) { won = true; write('You made it!'); say('Find the center!'); speak(lineFor('center')); finish(); return; }
    look.copy(dirOf(now.heading));
    const here = now;
    Promise.all([quiet(), wait(calm ? 0 : 500)]).then(() => { if (now !== here) return; if (me.run.stuck) stuck(here); else { say(RULES); showClue(here); speak(lineFor(fresh ? 'start' : 'prompt')); fresh = false; } });  // the clue and paths are up: their turn
  }
}
const lineEnd = w => { const p = w.pts.at(-1).clone().addScaledVector(dirOf(w.next.heading), -.9); return p; };

/* ---- the card for finishing: the whole maze inks in around the way they walked ---- */
const inside = () => (me.look ? insideOf(me.look) : me.level);   // which of the enchantress's rooms
async function finish() {
  tower.prepare(inside(), me.day); stairs.daylight(me.day);
  if (!calm) wait(3400).then(() => stairs.prepare(inside())).catch(e => console.error(e));  // once the map has begun to draw
  await wait(calm ? 600 : 2600);                          // time to look up at the tower
  const fresh = me.arrive(), pop = stickersFor(fresh);
  $('level').innerHTML = towers(me.level, me.look); $('card').hidden = false;
  $('again').focus({ preventScroll: true });
  const found = { maze, went: me.run.went, wrong: me.run.wrong, gems: [...treasures()] }, draw = k => drawCard($('whole'), found, k), t0 = performance.now();
  if (fresh.length) wait(calm ? 300 : 2600).then(async () => { await quiet(); if ($('card').hidden || $('again').disabled) return; speak(lineFor('sticker')); pop(calm); });
  const share = () => offerShare($('tell'), pictureOfMap({ ...found, star: !me.run.spent.length, number: me.maps.length + 1, level: me.level, look: me.look, at: Date.now() }, fresh));
  $('tell').style.visibility = 'hidden';
  if (calm) { draw(1); share(); return; }
  const step = t => { const k = Math.min(1, Math.max(0, (t - t0 - 700) / 1800)); draw(k); if ($('card').hidden) return; if (k < 1) requestAnimationFrame(step); else share(); };
  requestAnimationFrame(step);
}
$('again').onclick = async () => { $('again').disabled = $('tell').disabled = true; if (!calm) await fly(); $('again').disabled = $('tell').disabled = false; $('card').hidden = true; if (!calm && stairs.has(inside())) await goUp(); visit(); };

/* Up to her: the tower's doors swing open, they walk in through them, and climb the stairs inside (js/climb.js). */
async function goUp() {
  const el = gl.domElement, from = cam.position.clone(), was = look.clone(), f = dirOf(now.heading), show = k => { el.style.opacity = k; }, ease = k => k * k * (3 - 2 * k), at = V();
  let doors = null; scene.traverse(o => { if (o.userData.doors) doors = o; });
  try {
    const built = stairs.prepare(inside()), far = doors ? doors.getWorldPosition(at).sub(from).dot(f) - .3 : 2.6;
    sfx.door();
    await during(1.9, k => { const e = ease(k); doors?.userData.doors.forEach(([d, side]) => { d.rotation.y = side * 1.9 * ease(Math.min(1, k * 1.7)); }); cam.position.copy(from).addScaledVector(f, e * far); look.copy(was).lerp(f, Math.min(1, e * 2.2)).normalize(); show(Math.min(1, (1 - k) * 7)); });
    await built; outside(stairs); stairs.tick(0);
    await stairs.climb({ step: sfx.step, chime: sfx.rise });
  } catch (e) { console.error(e); }                       // she's waiting, stairs or no stairs
  show(0); setTimeout(() => during(.4, show), 60);
}

/* ---- the enchantress and her gifts. The finished maze is saved until they go home, so closing the page anywhere
   here brings them back to the center, with the same gifts ---- */
const READ = 350 + 1000;                                 // the signs come up, and are there for a second, before one can be picked
let readable = 0, asking = false;
/** Tapped too soon: every sign wiggles, whichever it was, and she asks if they've read them. The time starts again, so tapping fast doesn't get there. */
function tooSoon() {
  readable = performance.now() + READ;
  if (!calm) for (const b of $('signs').children) b.firstChild.animate([-.8, -3.5, 2, -2.5, -.8].map(a => ({ transform: `rotate(${a}deg)` })), 380);
  if (asking) return; asking = true; speak(lineFor('labels')); quiet().then(() => { asking = false; });
}
async function visit() {
  const signs = me.offer(random), had = me.run.gift;
  $('signs').className = 'down'; $('signs').replaceChildren(); $('next').hidden = true; $('next').style.top = ''; $('next').className = ''; $('tower').hidden = false;
  outside(tower); await tower.open(had ? 0 : signs.length, calm, inside(), me.day); size();
  if (had || !signs.length) return onward();
  if (!calm) sfx.unfold();
  signs.forEach((sign, i) => {
    const b = document.createElement('button'), s = document.createElement('span'), line = document.createElement('div');
    line.innerHTML = sign.split(' ').map(w => `<b>${w}</b>`).join(' '); s.append(line); b.append(s); b.disabled = true; b.onclick = () => pickGift(i); $('signs').append(b);
  });
  labels();
  signs.forEach(readyToSay);
  await wait(calm ? 0 : 900); speak(lineFor('gift')); await wait(600); await quiet();
  $('signs').className = ''; for (const b of $('signs').children) b.disabled = false; // now it's quiet until they pick
  readable = performance.now() + READ;
}
function labels() {                                       // the signs go where the scene has them
  tower.signs().forEach(([x0, y0, x1, y1], i) => {
    const b = $('signs').children[i]; if (!b) return;
    Object.assign(b.style, { left: x0 * 100 + '%', top: y0 * 100 + '%', width: (x1 - x0) * 100 + '%', height: (y1 - y0) * 100 + '%', fontSize: Math.max(15, (x1 - x0) * view.clientWidth * (tower.isTall() ? .062 : .118)) + 'px' });
    b.classList.toggle('tall', tower.isTall());
    if (b.classList.contains('gone')) return;
    const n = $('next'); n.classList.toggle('under', tower.isTall());   // on a tall screen the question goes under what they picked
    n.style.top = tower.isTall() ? `${Math.min(y1 * view.clientHeight + 18, view.clientHeight - n.offsetHeight - 8)}px` : '';
  });
}
async function pickGift(i) {
  const all = [...$('signs').children];
  if (all[i].disabled) return;
  if (performance.now() < readable) return tooSoon();
  hush();
  all.forEach((b, j) => { b.disabled = true; if (j !== i) b.classList.add('gone'); });
  const sign = me.take(i), words = [...all[i].querySelectorAll('b')];
  await read(sign, n => words.forEach((w, j) => { w.className = n === j ? 'on' : ''; }));
  await tower.unwrap(i, sign); sfx.treasure(); speak(lineFor('taken'), 900);
  await wait(3200); await quiet();
  onward();
}
function onward() {
  const more = me.canGoOn;
  const held = me.heldBack && LINES.held[0];              // it's said and shown, so they can read along
  $('more').textContent = more ? 'Do you want to try a harder maze next?' : held || 'Time to go home!'; $('harder').hidden = !more;
  if (more) { $('same').innerHTML = towerButton(me.level, 'Same'); $('harder').innerHTML = towerButton(me.level + 1, 'Harder'); } else $('same').textContent = 'Go home';
  $('next').hidden = false; labels(); if (more) speak(lineFor('harder')); else if (held) speak(held);
}
const home = harder => { hush(); me.finish(harder); $('tower').hidden = true; dropRoom(now); now = null; if (!calm) sfx.unfold(); moving = me.gifts.length === 1; welcome();
  if (moving) { speak(lineFor('cottage'), 1500); setTimeout(() => { if (!calm) sfx.unfold(); }, 1400); }
  moving = false; links.sync(); if (harder) keepVoice();
};
$('same').onclick = () => home(false);
$('harder').onclick = () => home(true);
addEventListener('resize', () => { if (!$('card').hidden) drawCard($('whole'), { maze, went: me.run.went, wrong: me.run.wrong, gems: treasures() }); });

/* ---- the hill they start from ---- */
// The dragon hangs in the maze's sky too, once it has hatched, and so does the witch, once she's been for her wand
const flyers = []; [dragon, witch].forEach((make, i) => make(58, .5, false).then(o => { hangGuest(i, flyers[i] = o); guests(!place); }));
const guests = on => { showGuest(0, on && me.egg === 3); showGuest(1, on && me.witch === 2); };
let place = hill;                                         // the scene outside the maze that's showing, or null in the maze
let moving = false;                                       // the cottage is new
/** The title goes with the sky. */
function titled() { const word = me.day ? 'Sunlit' : 'Moonlit'; $('lit').textContent = word + ' Maze'; $('title').setAttribute('aria-label', `Pop-Up ${word} Maze, a reading game. About`); $('start').classList.toggle('day', me.day); }
const showStart = startScreen(store, id => {
  store.setActive(id); me = openProgress(store.player(id)); titled(); hill.dress(me, moving); hill.open(calm); cottage.dress(me);
}, leave);
hill.hears(what => { if (what === 'house home') $('in').classList.remove('away'); else if (place === hill) sfx.tapped(what); });   // it's out for a walk (js/walk.js), and home again
const AROUND = new Map([[hill, 'wind'], [cottage, 'fire'], [hoard, 'fire']]);   // nothing where they read
function outside(scene) { quietCat(); place = scene; sfx.around(AROUND.get(scene) ?? null); $('game').classList.toggle('home', !!scene); size(); }
function welcome() { outside(hill); showStart(); if (!moving) check(); }
// Players who are linked with another device sync when the game opens, when it's back after a while, and after each maze: only
// on the hill, since a game that's going would save over what came.
const onHill = () => place === hill && !moving && !$('start').hidden && ['book', 'tower'].every(i => $(i).hidden);
const links = openLinks(store, {
  may: id => id !== store.active() || onHill(), url: serviceAt(),
  changed(id) { if (id !== store.active()) return; me = openProgress(store.player(id)); titled(); hill.dress(me, false); cottage.dress(me); showStart.again(); },
});
showStart.link(links);
function serviceAt() {                                   // ?sync=http://localhost:8787 tries a sync service on this computer
  const other = asked.get('sync'); return other && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? other : SYNC_URL;
}
hill.ready.catch(e => console.error(e)).then(() => {
  // A tap opens it, like the cover of the book: no device lets a page make a sound before one, and the wind should be blowing.
  const l = $('loading'), b = l.querySelector('button'), tip = $('home-tip');
  l.className = 'ready'; l.querySelector('p').hidden = true; b.textContent = 'Start'; b.hidden = false; b.onclick = null;
  l.append(tip);                                          // the Home Screen banner is on this screen too, then goes back to the hill's
  l.onclick = e => {
    if (tip.contains(e.target) && e.target.id !== 'home-go') return;   // its steps are on a page of the game's, so they open it
    l.style.clipPath = `inset(${tip.offsetHeight}px 0 0)`; $('start').append(tip);
    l.onclick = null; l.className = 'gone'; $('start').inert = false; setTimeout(() => l.remove(), calm ? 0 : 600);
    if (place === hill) hill.open(calm); if (!calm) sfx.unfold();
  };
});
welcome(); $('start').inert = true;                        // until it's open
// A new version may load here, on the hill with nothing open over it, and nowhere else. Everything is saved by then.
watch(() => (place === hill && !moving && !$('start').hidden && ['players', 'linking', 'about', 'book', 'tower'].every(i => $(i).hidden)));
document.addEventListener('visibilitychange', () => { if (!document.hidden && onHill()) links.due(); });
addEventListener('online', () => { if (onHill()) links.due(); });
ready.then(() => links.sync());
// For whoever here has got the furthest: what isn't on the list is let go, and another player may still need it
const keepVoice = () => saveVoice(Math.max(...store.profiles().map(p => openProgress(store.player(p.id)).level)));
ready.then(() => wait(3000)).then(keepVoice); // once the graphics are ready, so it doesn't slow them down
async function leave() {                                  // down the hill and in at the gate
  if (!place || $('start').hidden) return;
  $('start').hidden = true;
  if (!calm) await during(1.1, k => { hill.approach(k); gl.domElement.style.opacity = Math.min(1, (1 - k) * 3); });
  guests(true); outside(null); play();
  if (!calm) during(.4, k => { gl.domElement.style.opacity = k; });
}
// In at the cottage door, and out again
async function enter() {
  if (place !== hill || $('in').hidden || $('start').hidden) return;
  $('start').hidden = true; hush();
  const news = me.visit(), ready = news && cottage.dress(me);  // js/dragon.js and js/witches.js
  if (!calm) await during(.8, k => { hill.approach(k, true); gl.domElement.style.opacity = Math.min(1, (1 - k) * 3); });
  await ready;
  cottage.passBy(!!news?.witch && me.witch === 2); cottage.daylight(me.day); outside(cottage); cottage.open(calm); $('inside').hidden = false; if (!calm) sfx.unfold();
  if (news?.egg && me.egg > 1) setTimeout(() => { if (place === cottage) sfx.tapped('crack'); }, 900);
  if (news?.egg && me.egg === 3) born.push('dragon');
  if (news?.witch && me.witch === 2) { born.push('witch'); const slid = cottage.showRack(calm); setTimeout(() => { if (place === cottage) catTalks('rack', LINES.missing[0]); }, 900 + slid); }
  if (!calm) during(.3, k => { gl.domElement.style.opacity = k; });
}
$('in').onclick = enter;
$('out').onclick = () => { $('inside').hidden = true; if (!calm) sfx.unfold(); welcome(); born.splice(0).forEach((who, i) => { const ms = 1300 + i * 1500; hill.arrive(who, ms / 1000); setTimeout(() => { if (place === hill) sfx.tapped(who); }, ms); }); };
const born = [];                                          // who comes down over the maze as they leave: the dragon hatched on this visit, or the witch had been
// A finger moves a decoration, or slides the room along. A tap makes something do its trick.
let held = null;
const at = e => [e.clientX / innerWidth, e.clientY / innerHeight];
gl.domElement.addEventListener('pointerdown', e => { if (place !== cottage || held) return; held = { id: e.pointerId, x: e.clientX, y: e.clientY, last: e.clientX, thing: cottage.grab(...at(e)) }; gl.domElement.setPointerCapture(e.pointerId); });
gl.domElement.addEventListener('pointermove', e => {
  if (e.pointerId !== held?.id) return;
  if (Math.hypot(e.clientX - held.x, e.clientY - held.y) > 8) held.far = true;
  if (held.thing) cottage.carry(...at(e)); else if (held.far) { cottage.slide((e.clientX - held.last) / innerWidth); held.last = e.clientX; }
});
for (const end of ['pointerup', 'pointercancel']) gl.domElement.addEventListener(end, e => {
  if (e.pointerId !== held?.id) return;
  const moved = held.thing && cottage.letGo(), far = held.far; held = null;
  if (moved) { for (const m of moved.put) me.put(m.sign, m.x, m.y); if (moved.fell) setTimeout(sfx.thud, 300); else sfx.thud(); }
  else if (!far && end === 'pointerup') { const hit = cottage.tap(...at(e), calm); if (hit?.what === 'talker') catTalks(hit.who); else if (hit) sfx.tapped(hit.what, hit.n); if (hit?.what === 'clock') { me.turn(); cottage.daylight(me.day); if (me.day && talker !== 'rack') quietCat(); } if (hit?.what === 'bed' && talker !== 'rack') quietCat(); if (hit?.kind) lookIn(hit.kind); if (hit?.what === 'book') setTimeout(() => { if (place === cottage) quietCat(), openBook(me, calm, cottage.looked); }, calm ? 0 : 250); }
});
// A cat says something (js/cat.js), in a bubble over its head, or the enchantress does, in one over the rack. Tapped again before it's done, it carries on.
let chats = 0, chatting = false, talker = 'sir';
async function catTalks(who, line = nextTalk(who)) {
  if (chatting) return;
  talker = who;
  const my = ++chats, words = line.split(' ').map(w => { const s = document.createElement('span'); s.textContent = w; return s; });
  chatting = true; $('talk').replaceChildren(...words.flatMap(s => [s, ' '])); $('talk').hidden = false; bubble();
  await tell(line, i => { if (my !== chats) return; cottage.chat(i >= 0 ? who : null); words.forEach((s, j) => s.classList.toggle('on', i === j)); });
  if (my !== chats) return;
  chatting = false; await wait(2200);
  if (my === chats) $('talk').hidden = true;
}
function quietCat() { if ($('talk').hidden) return; chats++; chatting = false; hush(); cottage.chat(null); $('talk').hidden = true; }
function bubble() {                                       // over its head, and all of it on the screen
  const [u, v] = cottage.over(talker), t = $('talk'), w = t.offsetWidth, x = Math.max(10, Math.min(innerWidth - w - 10, u * innerWidth - w / 2));
  t.style.transform = `translate(${x}px,${Math.max(10, v * innerHeight - t.offsetHeight - 16)}px)`; t.style.setProperty('--tip', `${Math.max(26, Math.min(w - 34, u * innerWidth - x))}px`);
}
// Into a treasure place, to see everything they have of that kind, and back to the room
async function lookIn(kind) {
  if (place !== cottage || !me.home.some(t => t.endsWith(' ' + kind))) return;
  const fade = (f, secs) => calm || during(secs, k => { gl.domElement.style.opacity = f(k); });
  $('inside').hidden = true; await fade(k => 1 - k, .25);
  $('kind').textContent = PLACES[kind]; $('tally').replaceChildren(...pileOf(me, kind).map(({ name, n }) => { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = n; li.append(b, ' ' + (n > 1 ? many(name) : name)); return li; }));
  outside(hoard); hoard.open(me, kind, calm, v => sfx.clink(kind, Math.min(1, v / 20))); $('hoard').hidden = false; fade(k => k, .25);
}
$('back').onclick = async () => { $('hoard').hidden = true; sfx.unfold(); outside(cottage); $('inside').hidden = false; if (!calm) during(.25, k => { gl.domElement.style.opacity = k; }); };
let finger = null;
gl.domElement.addEventListener('pointerdown', e => { if (place !== hoard || finger !== null) return; finger = e.pointerId; gl.domElement.setPointerCapture(finger); hoard.down(...at(e)); });
gl.domElement.addEventListener('pointermove', e => { if (e.pointerId === finger) hoard.move(...at(e)); });
for (const end of ['pointerup', 'pointercancel']) gl.domElement.addEventListener(end, e => { if (e.pointerId !== finger) return; finger = null; if (hoard.up()) sfx.tapped('gem'); });
function play() { dropRoom(now); now = null; drop(hall); hall = null; $('clue').textContent = ''; say(me.run ? 'Unfolding your labyrinth' : 'Unfolding the labyrinth'); fresh = true; sunrise(); begin(); }
// Only while they're choosing: everything is saved, so whoever plays next can start from here.
$('rest').onclick = () => { if (busy) return; busy = true; resting(false); hush(); $('paths').innerHTML = ''; sfx.unfold(); welcome(); links.due(true); };

/* ---- touch, mouse, keys. The pointer changes the same way over every path ---- */
const ray = new T.Raycaster();
function hitAt(e) {
  const r = gl.domElement.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
  const boxes = now.branches.map(x => x.hit);
  boxes.forEach(o => { o.visible = true; });
  const h = ray.intersectObjects(boxes)[0];
  boxes.forEach(o => { o.visible = false; });
  return h ? h.object.userData.i : -1;
}
gl.domElement.addEventListener('click', e => { if (place === stairs) return stairs.skip(); if (place === hill && !$('go').hidden) { const at = [e.clientX / innerWidth, e.clientY / innerHeight]; const hit = hill.nudge(...at, calm); if (hit === 'house') $('in').classList.add('away'); else if (hit) sfx.tapped(hit); if (hit) return; } if (busy) return; const i = hitAt(e); if (i >= 0) choose(i); });
gl.domElement.addEventListener('pointermove', e => { gl.domElement.style.cursor = !busy && !won && hitAt(e) >= 0 ? 'pointer' : ''; });
addEventListener('keydown', e => { if (busy) return; const i = +e.key - 1; if (now.branches[i]) choose(i); });

function size() {
  const w = view.clientWidth, h = view.clientHeight, a = w / h;
  gl.setSize(w, h, false); cam.aspect = a;
  if (place === stairs) stairs.resize(w, h);
  if (place === tower) { tower.resize(w, h); labels(); }
  if (place === hill) { hill.resize(w, h); const [x, y] = hill.gate(); $('go').style.left = x * 100 + '%'; $('go').style.top = `min(${y * 100}%, 100% - 78px)`; const [dx, dy] = hill.door(); $('in').style.left = dx * 100 + '%'; $('in').style.top = `min(${dy * 100}%, 100% - 120px)`; }
  if (place === cottage) cottage.resize(w, h);
  if (place === hoard) hoard.resize(w, h);
  cam.fov = Math.min(82, 2 * Math.atan(Math.tan(37 * Math.PI / 180) / a) * 180 / Math.PI);
  cam.updateProjectionMatrix();
}
new ResizeObserver(size).observe(view); size();

let prev = performance.now();
function frame(t) {
  const dt = Math.min(.05, (t - prev) / 1000); prev = t; tick(dt);
  keepGoing(dt);
  if (route) walk(dt);
  movePieces();
  if (won) whole = calm ? 1 : Math.min(1, whole + dt / 2);
  cam.lookAt(cam.position.clone().add(look).add(V(0, .03, 0)));
  sky.position.set(cam.position.x, cam.position.y - EYE, cam.position.z);
  moon.position.copy(cam.position).add(V(9, 20, 9)); moon.target.position.copy(cam.position).addScaledVector(look, 5);
  lamp.position.copy(cam.position).addScaledVector(look, 3.2).add(V(0, 1, 0));
  if (!calm) swing.forEach((g, i) => { g.rotation.z = Math.sin(clock * 1.3 + i) * .07; });
  if (place) { if (warming) gl.render(scene, cam); place.tick(dt, calm); if (place === stairs) gl.domElement.style.opacity = stairs.shade(); if (!$('talk').hidden) bubble(); if (place === tower && tower.sliding()) labels(); gl.render(place.scene, place.cam); requestAnimationFrame(frame); return; } // underneath, the maze gets ready
  if (!calm) { swingSky(dt, leaning()); for (const f of flyers) f?.userData.flap(clock, 0); }
  gl.render(scene, cam); drawMap(grounded ?? cam.position, whole); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
