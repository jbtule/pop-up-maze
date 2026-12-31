// What one player has done, and the maze they're in, saved as it happens. No DOM and no drawing.
import { INFINITY, LEVELS, NEW } from './words.js';
import { lookFor } from './infinity.js';
import { APART, TREASURES, pickTreasure } from './treasure.js';
import { chooseClue, newMemory, rest } from './clue.js';
import { riseOf } from './lines.js';
import { OLD, PLACES, SIGNS, offer, typesOf } from './gifts.js';
import { starred, wrongTurns, mapsOf, shrinkMaps, addMap } from './atlas.js';
import { earned, isSticker } from './stickers.js';
import { note, openTally } from './tally.js';
import { catsAt } from './cat.js';

const WANDS = TREASURES.filter(t => t.endsWith(' wand'));

const LATELY = 8, TRAPS = 3;                             // this many traps in this many clues, and an easier maze is offered
const RUN = 1;                                           // a saved maze's version: one from another version is let go
const whole = (v, low, high) => Math.min(high, Math.max(low, Math.floor(v) || low));

/* The maze they're in:
     maze   the whole plan, not the number it was made from, so a better maze maker doesn't change it
     k, y   the room they're in or on the way to (as many as there are rooms: the center), and its height
     went   the path taken in each room so far
     got    the treasure found on the way out of each room, or null
     clue   the clue for room k and what's in its paths, once they've been picked
     spent  the rooms whose treasure they've given up to stay. It stays in got, so the map can show where it was
     wrong  each wrong turn they came back from by giving one up, as [room, path], for the map. One they took twice is there once
     told   the room they stayed in by giving one up: they've heard its answer, so getting it right says nothing
     stuck, fell   they picked a wrong path (fell) and have treasure: give one up, or start again? It's saved, so it waits for them
     won    at the center: the stickers this maze earned, so its card can show them again
     offer, gift   at the center: the signs they can pick from, and the one they picked */
const bagOf = run => (Array.isArray(run?.got) ? run.got.map((name, room) => ({ name, room })).filter(t => TREASURES.includes(t.name) && !(Array.isArray(run.spent) && run.spent.includes(t.room))) : []);
const treasuresOf = run => bagOf(run).map(t => t.name);
function unpack(run) {
  try {
    const { maze, k, y, went, got, clue, spent = [], stuck = false } = run, n = maze.rooms.length;
    const fine = run.v === RUN && Array.isArray(maze.links) && maze.entrance.length && maze.rooms.every(r => r.exits.length && r.exits.every(e => e.cells.length))
      && Number.isInteger(k) && k >= 0 && k <= n && Number.isFinite(y) && went.length === k && got.length === k
      && went.every((i, j) => { const e = maze.rooms[j].exits[i]; return e.right || e.treasure; })
      && (clue === null || (k < n && typeof clue.text === 'string' && clue.items.length === maze.rooms[k].exits.length))
      && Array.isArray(spent) && spent.every((j, i) => TREASURES.includes(got[j]) && spent.indexOf(j) === i) && (!stuck || (clue && bagOf(run).length > 0));
    if (run.offer && !(k === n && Array.isArray(run.offer) && run.offer.every(s => SIGNS.includes(s) && (run.gift || !OLD.includes(s))))) { delete run.offer; delete run.gift; }
    return fine ? { ...run, spent, stuck, wrong: wrongTurns(run.wrong, maze).filter(w => w[0] <= k), maze: { ...maze, links: new Set(maze.links) } } : null;
  } catch { return null; }
}

/** own: a store's player(id). */
export function openProgress(own) {
  let level = whole(own.get('level'), 1, LEVELS.length), home = own.get('home', []);
  if (!Array.isArray(home)) home = [];
  let lately = own.get('lately', []);
  lately = Array.isArray(lately) ? lately.filter(t => t === 0 || t === 1).slice(-LATELY) : [];
  const went = trap => { lately = [...lately, trap].slice(-LATELY); own.set('lately', lately); };
  /* The infinity tower they're going to, or null. It goes by their maps, so linked devices have the same one, and a trap doesn't change it. */
  const lookNow = () => (level === INFINITY ? lookFor(maps[0]?.id ?? '', maps.length, maps.findLast(m => m.look)?.look) : null);
  const foreverMaps = () => maps.filter(m => m.level === INFINITY).length;
  const setLevel = n => { level = n; own.set('level', level); lately = []; own.set('lately', lately); };
  let gifts = own.get('gifts', []);
  gifts = Array.isArray(gifts) ? gifts.filter(g => SIGNS.includes(g?.sign)) : [];
  shrinkMaps(own); let maps = mapsOf(own);
  let stickers = own.get('stickers', []), traps = whole(own.get('traps'), 0, 1e6);
  stickers = Array.isArray(stickers) ? stickers.filter(s => isSticker(s?.id)) : [];
  let egg = whole(own.get('egg'), 0, 3), witch = whole(own.get('witch'), 0, 2);
  const tally = openTally(own.get('tally'));
  const kept = own.get('memory', {}), memory = newMemory();
  if (Array.isArray(kept.rested)) memory.rested = kept.rested.filter(t => typeof t === 'string');
  if (typeof kept.form === 'string') memory.form = kept.form;
  if (Array.isArray(kept.lately)) memory.lately = kept.lately.filter(t => typeof t === 'string').slice(-3);
  if (Array.isArray(kept.gems)) memory.gems = kept.gems.filter(t => TREASURES.includes(t)).slice(-APART);
  if (Array.isArray(kept.offers)) memory.offers = kept.offers.filter(o => Array.isArray(o) && o.every(s => SIGNS.includes(s))).slice(-2);
  const was = own.get('run');
  let run = unpack(was);
  if (was && !run) over(was);                            // it can't be walked any more, but its treasure still counts

  /* What they've done, for stickers. at: they're at the center now, so this maze counts too. Mazes from before there was a
     book left no map, but each one brought a gift, and a level was only reached by finishing the one before it. */
  function award(at = false, when = Date.now()) {
    const before = Math.max(gifts.length - (run?.gift ? 1 : 0), maps.length), done = {
      wins: before + (at ? 1 : 0), best: Math.max(level - 1, at ? level : 0, ...maps.map(m => m.level || 0)), forever: foreverMaps() + (at && level === INFINITY ? 1 : 0),
      clean: maps.some(starred) || (at && !run.spent.length), traps: at ? traps : 0, home: at ? [...home, ...treasuresOf(run)] : home, types: typesOf(gifts),
    }, fresh = earned(done, stickers.map(s => s.id));
    if (fresh.length) { stickers = [...stickers, ...fresh.map(id => ({ id, seen: false, ...(when && { at: when }) }))]; own.set('stickers', stickers); }
    return fresh;
  }
  function save() { own.set('run', { ...run, maze: { ...run.maze, links: [...run.maze.links] } }); }
  function over(ended) {                                 // however a maze ends, its treasure goes home
    home = [...home, ...treasuresOf(ended)]; own.set('home', home);
    run = null; own.clear('run'); award();
  }
  /* Only one thing happens in the cottage on a visit. busy: something already has. What has to wait comes after one more maze. */
  function hatch(busy) {
    if (egg === 3 || !home.includes('dragon egg') || !gifts.some(g => g.sign === PLACES.egg) || (egg && !own.get('hatches'))) return false;
    own.set('hatches', false); if (busy && egg) return false;   // the first time, it's only there to see
    own.set('egg', ++egg);
    return true;
  }
  function call(busy) {
    if (witch === 2 || !WANDS.every(t => home.includes(t)) || !gifts.some(g => g.sign === PLACES.wand) || (witch && !own.get('calls'))) return false;
    own.set('calls', false); if (busy && witch) return false;
    own.set('witch', ++witch);
    return true;
  }
  function moved() {                                     // a cat has moved in since they last looked. Any from before this was kept isn't new
    const cats = catsAt(home, gifts), met = own.get('met'), fresh = Array.isArray(met) && cats.some(c => !met.includes(c));
    if (!Array.isArray(met) || fresh) own.set('met', cats);
    return fresh;
  }
  award(false, 0);                                       // for what they did before there were stickers, whenever that was

  return {
    get level() { return level; },
    /** How their tower looks, if it's the infinity tower (js/infinity.js). */
    get look() { return lookNow(); },
    get home() { return home; },
    get run() { return run; },
    /** Whether it's day: in this maze, or in the next one if they aren't in one. */
    get day() { return run ? !!run.day : own.get('day') === true; },
    /** The clock was tapped at home: night turns to day, or day to night, in the maze they're in as well. Day lasts until a center. */
    turn() {
      const day = !this.day; if (day) own.set('day', true); else own.clear('day');
      if (run) { if (day) run.day = true; else delete run.day; save(); }
    },
    get gifts() { return gifts; },
    /** The mazes they've finished, oldest first. */
    get maps() { return maps; },
    /** Their stickers, in the order they were earned: [{ id, seen, at }]. */
    get stickers() { return stickers; },
    /** The dragon egg in its nest: 0 not seen there yet, 1 whole, 2 cracked, 3 hatched. */
    get egg() { return egg; },
    /** The wands on their rack: 0 not all seen there yet, 1 all three, 2 the witch has been for hers (js/witches.js). */
    get witch() { return witch; },
    /** They're going into the cottage. The egg and the wands each get one step further, if they've finished a maze since they last saw
        them. Never two things at once: a new cat comes first, then the egg, then the witch. Which of them did: { egg, witch }, or null. */
    visit() {
      const cat = moved(), is = { egg: hatch(cat) }; is.witch = call(cat || (is.egg && egg > 1)); return is.egg || is.witch ? is : null;
    },
    /** They've opened the book and looked. */
    sawStickers() { if (stickers.some(s => !s.seen)) { stickers = stickers.map(s => ({ ...s, seen: true })); own.set('stickers', stickers); } },
    /** They're at the center: the stickers this maze earned, the same ones if they come back to its card. */
    arrive() {
      if (run.k !== run.maze.rooms.length) throw new Error('not at the center');
      const had = Array.isArray(run.won) ? run.won.filter(isSticker) : [], fresh = award(true);
      if (fresh.length || !run.won) { run.won = [...had, ...fresh]; save(); }
      return run.won;
    },
    /** A new maze, from its entrance. */
    start(maze) { run = { v: RUN, maze, k: 0, y: 0, went: [], got: [], clue: null, spent: [], wrong: [], stuck: false, ...(own.get('day') === true && { day: true }) }; save(); },
    /** The treasure they've found in this maze and still have: [{ name, room }]. */
    get bag() { return bagOf(run); },
    /** The clue for the room they're coming to. It's saved before they see it, so coming back can't get them another. */
    ask(random = Math.random) {
      if (!run.clue) {
        run.clue = chooseClue(level === INFINITY ? level + Math.min(NEW.length, foreverMaps()) : level, run.maze.rooms[run.k].exits, memory, random, pickTreasure([...home, ...treasuresOf(run)], random, memory.gems));
        if (run.clue.treasure) memory.gems = [...(memory.gems ?? []), run.clue.treasure].slice(-APART);
        own.set('memory', memory); save();
      }
      return run.clue;
    },
    /** They picked path i, and that's settled at once: closing the page before they hear how it went changes nothing.
        True if it goes on. A wrong one ends the maze, unless they have treasure: then they're stuck until spend or giveUp. */
    pick(i) {
      if (run.stuck) throw new Error('they have to choose first');
      const { exits } = run.maze.rooms[run.k], { clue } = run, gem = exits[i].treasure ? clue.treasure : null;
      rest(memory, clue.text); own.set('memory', memory);  // it's about to be read aloud
      if (run.told !== run.k) own.set('tally', note(tally, clue, exits, i));  // once they've heard the answer, it's no sign of reading
      if (exits[i].right || gem) { if (run.told !== run.k) went(0); } else { went(1); own.set('traps', ++traps); }
      if (!exits[i].right && !gem) { if (bagOf(run).length) { run = { ...run, stuck: true, fell: i }; save(); } else over(run); return false; }
      run = { ...run, k: run.k + 1, y: run.y + riseOf(clue.items[i]), went: [...run.went, i], got: [...run.got, gem], clue: null };
      save();
      return true;
    },
    /** They gave up the treasure from a room, so they're back in front of the same paths, with the same clue. */
    spend(room) {
      if (!run.stuck || !bagOf(run).some(t => t.room === room)) throw new Error('nothing to spend');
      const { k, fell, wrong } = run, known = fell === undefined || wrong.some(w => w[0] === k && w[1] === fell);
      run = { ...run, spent: [...run.spent, room], wrong: known ? wrong : [...wrong, [k, fell]], told: k, stuck: false }; delete run.fell; save();
    },
    /** They'd rather start again: the maze ends, and all their treasure goes home. */
    giveUp() { if (!run.stuck) throw new Error('not stuck'); over(run); },
    /** At the center: the signs of the gifts to pick from, the same ones if they come back. None if they have everything. */
    offer(random = Math.random) {
      if (!run.offer) {
        run.offer = offer(gifts.map(g => g.sign), [...home, ...treasuresOf(run)], random, memory.offers);
        memory.offers = [...(memory.offers ?? []), run.offer].slice(-2); own.set('memory', memory); save();
      }
      return run.offer;
    },
    /** They picked gift i. One for each maze. */
    take(i) {
      if (run.gift || !run.offer?.[i]) return run.gift;
      run.gift = run.offer[i]; gifts = [...gifts, { sign: run.gift }];
      own.set('gifts', gifts); save(); award();          // a sticker for it waits in the book: the map's card has been and gone
      return run.gift;
    },
    /** They moved a decoration, to a spot on the cottage's page. */
    put(sign, x, y) { gifts = gifts.map(g => (g.sign === sign ? { ...g, x: Math.round(x), y: Math.round(y) } : g)); own.set('gifts', gifts); },
    /** Whether there's a harder maze to offer: only to someone who read their own way here, without giving up a treasure. */
    get canGoOn() { return level < LEVELS.length && !run?.spent.length; },
    /** There would be one, if they hadn't given up a treasure. */
    get heldBack() { return level < LEVELS.length && !!run?.spent.length; },
    /** Too many traps lately, so it's time to ask whether they'd like an easier maze. Only before a maze's first clue. */
    get struggling() { return level > 1 && !!run && !run.k && !run.clue && !run.stuck && lately.reduce((a, b) => a + b, 0) >= TRAPS; },
    /** Their answer. Either way it isn't asked again until there have been that many more traps. */
    ease(easier) { setLevel(easier && level > 1 ? level - 1 : level); },
    /** Done at the center, the only place the next level can be reached from. It's theirs to choose. */
    finish(harder = false) {
      if (run.k !== run.maze.rooms.length) throw new Error('not at the center');
      this.arrive();                                     // before its map is saved, so it isn't counted twice
      try { addMap(own, run, level, Date.now(), lookNow()); } catch (e) { console.error(e); }  // they can always leave the center
      maps = mapsOf(own);
      if (egg && egg < 3) own.set('hatches', true);
      if (witch === 1) own.set('calls', true);
      traps = 0; own.set('traps', traps);
      if (harder && this.canGoOn) setLevel(level + 1);
      if (run.day) own.clear('day');
      over(run);
    },
  };
}
