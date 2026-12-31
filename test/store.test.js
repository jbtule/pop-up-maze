// What's saved stays with the player it belongs to, and the game runs when nothing can be saved.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openStore, memoryStorage, DEVICE } from '../js/store.js';
import { openProgress } from '../js/progress.js';
import { planMaze, seeded } from '../js/maze.js';
import { INFINITY, LEVELS, NEW } from '../js/words.js';
import { isLook } from '../js/infinity.js';
import { TREASURES } from '../js/treasure.js';
import { riseOf } from '../js/lines.js';
import { DECOR, OLD, PLACES, SIGNS, TYPES, typesOf } from '../js/gifts.js';
import { earned } from '../js/stickers.js';
import { unpackMap } from '../js/atlas.js';

const maze = seed => planMaze({ choices: 15, random: seeded(seed) });
const right = me => me.run.maze.rooms[me.run.k].exits.findIndex(e => e.right), wrong = me => me.run.maze.rooms[me.run.k].exits.findIndex(e => !e.right && !e.treasure);
const gem = me => me.run.maze.rooms[me.run.k].exits.findIndex(e => e.treasure);
/** Gets through some rooms, by the treasure where there is one if greedy. */
function walk(me, rooms, greedy) { if (!me.run) me.start(maze(1)); while (rooms--) { me.ask(); assert.equal(me.pick(greedy && gem(me) >= 0 ? gem(me) : right(me)), true); } }
const open = ls => { const store = openStore(ls); return openProgress(store.player(store.active())); };

test('there is always a player, and what they do is there next time', () => {
  const ls = memoryStorage(), me = open(ls);
  assert.deepEqual([me.level, me.home], [1, []]);
  walk(me, 15, true); me.finish(true);
  const later = open(ls);
  assert.deepEqual([later.level, later.home], [2, me.home]);
  assert.ok(me.home.length > 0);
});

test('players have their own progress, and removing one takes all of it and nothing else', () => {
  const ls = memoryStorage(), store = openStore(ls), first = store.active(), second = store.add('  Two  ');
  const one = openProgress(store.player(first)), two = openProgress(store.player(second));
  walk(one, 15); one.finish(true); walk(two, 3);
  assert.deepEqual([one.level, one.run, two.level, two.run.k], [2, null, 1, 3]);
  assert.equal(store.profiles()[1].name, 'Two');
  assert.notEqual(store.profiles()[0].color, store.profiles()[1].color);
  assert.equal(store.remove(first), false);              // they're playing
  store.setActive(second);
  assert.equal(store.active(), second);
  ls.setItem(`${DEVICE}@${first}:fromlater`, '1');
  assert.equal(store.remove(first), true);
  assert.equal(store.remove(second), false);
  const keys = Array.from({ length: ls.length }, (_, i) => ls.key(i));
  assert.ok(!keys.some(k => k.includes(first))); assert.ok(keys.some(k => k.includes(second)));
});

test('a key nobody listed is refused', () => assert.throws(() => openStore(memoryStorage()).player('x').set('other', 1)));

test('clues that were read aloud still rest after coming back', () => {
  const ls = memoryStorage(), random = seeded(5), heard = [];
  open(ls).start(maze(5));
  for (let k = 0; k < 15; k++) {
    const me = open(ls), { text, kind } = me.ask(random);
    if (kind !== 'gem') assert.ok(!heard.includes(text), text);
    me.pick(right(me)); heard.push(text);
  }
});

test('the same answer does not come up twice running, even after coming back or a trap', () => {
  const ls = memoryStorage(), random = seeded(9); let last = [];
  for (let n = 0; n < 60; n++) {
    const me = open(ls);
    if (me.run?.stuck) { me.giveUp(); continue; }
    if (me.run?.k === 15) { me.finish(); continue; }
    if (!me.run) me.start(maze(n % 5));
    const { items } = me.ask(random), were = [right(me), gem(me)].filter(i => i >= 0).map(i => items[i]);
    for (const t of last) assert.ok(!items.includes(t), t);
    last = were; me.pick(n % 7 === 6 ? wrong(me) : right(me));
  }
});

test('with storage broken or full of nonsense, the game still runs', () => {
  const fails = () => { throw new Error('no'); };
  for (const ls of [undefined, { getItem: fails, setItem: fails, removeItem: fails, key: fails, length: 0 }]) { const me = open(ls); walk(me, 15); me.finish(true); assert.equal(me.level, 2); }
  for (const junk of ['{', 'null', '"x"', '-4', '999', '[]', '{"rested":3}']) {
    const ls = memoryStorage();
    for (const k of ['profiles', 'profile', '@first:level', '@first:words', '@first:memory', '@first:home', '@first:tally', '@first:run']) ls.setItem(DEVICE + k, junk);
    const me = open(ls);
    assert.ok(me.level >= 1 && me.level <= LEVELS.length);
    assert.equal(me.run, null); walk(me, 2);
  }
});

/* ---- the maze they're in: the page can close at any moment ---- */
test('coming back finds the same maze, room, clue and paths, whenever the page closed', () => {
  for (let s = 0; s < 12; s++) {
    const ls = memoryStorage(), random = seeded(s), plan = maze(s);
    open(ls).start(plan);
    let y = 0;
    for (let k = 0; k <= 15; k++) {
      const me = open(ls);
      assert.deepEqual(me.run.maze, plan);
      assert.equal(me.run.k, k); assert.ok(Math.abs(me.run.y - y) < 1e-9);
      if (k === 15) break;
      const asked = me.ask(random), back = open(ls);
      assert.deepEqual(back.ask(() => assert.fail('it picked a new clue')), asked);
      const i = s % 2 && gem(back) >= 0 ? gem(back) : right(back);
      y += riseOf(asked.items[i]);
      back.pick(i);
    }
    const there = open(ls), bag = there.run.got.filter(Boolean);
    assert.equal(there.level, 1);                         // not until they've seen the card
    there.finish(s % 3 > 0);
    const after = open(ls);
    assert.deepEqual([after.level, after.run, after.home], [s % 3 ? 2 : 1, null, bag]);
  }
});

const heardAll = ls => JSON.parse(ls.getItem(DEVICE + '@first:memory')).rested;
test('with no treasure, a wrong pick ends the maze even if the page closes before they hear it', () => {
  const ls = memoryStorage(), me = open(ls);
  walk(me, 7);
  const { text } = me.ask();
  assert.equal(me.pick(wrong(me)), false);
  assert.deepEqual([open(ls).run, open(ls).home, open(ls).level], [null, [], 1]);
  assert.ok(heardAll(ls).includes(text));
});

test('with treasure, a wrong pick waits for them to choose, however often the page closes', () => {
  const ls = memoryStorage(), first = open(ls);
  walk(first, 9, true);
  const bag = first.bag.map(t => t.name), clue = first.ask(), k = first.run.k;
  assert.ok(bag.length > 1);
  assert.equal(first.pick(wrong(first)), false);
  assert.throws(() => first.pick(right(first)));
  const me = open(ls);
  assert.deepEqual([me.run.stuck, me.run.k, me.bag.map(t => t.name), me.home], [true, k, bag, []]);
  assert.throws(() => me.pick(right(me))); assert.throws(() => me.spend(99));
  me.spend(me.bag[0].room);                              // the same maze, room, clue and right path
  const back = open(ls);
  assert.deepEqual([back.run.stuck, back.run.k, back.ask(() => assert.fail('it picked a new clue')), back.bag.map(t => t.name)], [false, k, clue, bag.slice(1)]);
  assert.throws(() => back.spend(back.bag[0].room)); assert.throws(() => back.giveUp());
  walk(back, 15 - k); back.finish();
  assert.deepEqual(open(ls).home, bag.slice(1));         // the spent one doesn't go home
});

test('a wrong turn they paid to come back from is kept for the map, once each', () => {
  const ls = memoryStorage(); walk(open(ls), 9, true);
  let me = open(ls); me.ask(); const k = me.run.k, i = wrong(me), bag = me.bag.length;
  assert.deepEqual(me.run.wrong, []);
  for (let n = 0; n < Math.min(2, bag); n++) { open(ls).pick(i); assert.deepEqual(open(ls).run.wrong, n ? [[k, i]] : []); me = open(ls); me.spend(me.bag[0].room); }
  me = open(ls); assert.deepEqual(me.run.wrong, [[k, i]]);
  walk(me, 15 - k); me.finish(); assert.deepEqual(unpackMap(open(ls).maps[0]).wrong, [[k, i]]);
  const old = memoryStorage(), key = DEVICE + '@first:run'; walk(open(old), 5);   // from before they were kept, or spoiled
  for (const w of [undefined, 'x', [[99, 0]], [[0, right({ run: { ...open(old).run, k: 0 } })]], [null]]) { const run = JSON.parse(old.getItem(key)); run.wrong = w; old.setItem(key, JSON.stringify(run)); assert.deepEqual(open(old).run.wrong, []); }
});

test('starting again takes what is left home, and the last treasure is the last chance', () => {
  const ls = memoryStorage(), me = open(ls);
  walk(me, 9, true); me.ask();
  const bag = me.bag.map(t => t.name);
  me.pick(wrong(me)); me.giveUp();
  assert.deepEqual([open(ls).run, open(ls).home], [null, bag]);
  const two = open(memoryStorage());
  walk(two, 9, true); two.ask();
  while (two.bag.length) { two.pick(wrong(two)); assert.ok(two.run.stuck); two.spend(two.bag[0].room); }
  assert.equal(two.pick(wrong(two)), false); assert.deepEqual([two.run, two.home], [null, []]);
});

test('a harder maze is only offered to someone who gave up no treasure', () => {
  const me = open(memoryStorage());
  walk(me, 9, true); me.ask(); me.pick(wrong(me)); me.spend(me.bag[0].room); walk(me, 6);
  assert.deepEqual([me.canGoOn, me.heldBack], [false, true]);
  me.finish(true); assert.equal(me.level, 1);
  walk(me, 15); assert.deepEqual([me.canGoOn, me.heldBack], [true, false]); me.finish(true); assert.equal(me.level, 2);
});

test('an easier maze is offered after three traps in the last eight clues, and never below the first level', () => {
  const ls = memoryStorage(), fall = me => { if (!me.run) me.start(maze(1)); me.ask(); me.pick(wrong(me)); }, again = () => { const me = open(ls); if (!me.run) me.start(maze(1)); return me; };
  for (let i = 0; i < 5; i++) fall(open(ls));
  assert.equal(again().struggling, false);               // level 1
  walk(again(), 15); open(ls).finish(true);
  const steady = [0, 0, 0, 0, 0, 0, 0, 1];                // 1 in 8 is fine
  for (let i = 0; i < 24; i++) { const me = again(); if (steady[i % 8]) fall(me); else walk(me, 1); assert.equal(again().struggling, false); }
  fall(again()); assert.equal(again().struggling, false); walk(again(), 2); assert.equal(again().struggling, false);
  fall(again()); const me = again();
  assert.equal(me.struggling, true); assert.equal(open(ls).struggling, true);  // still there after coming back
  me.ease(false); assert.deepEqual([me.level, me.struggling], [2, false]);
  fall(again()); fall(again()); assert.equal(again().struggling, false); fall(again()); assert.equal(again().struggling, true);
  open(ls).ease(true); assert.deepEqual([open(ls).level, open(ls).struggling], [1, false]);
});

test('getting past a room by giving up a treasure is not counted as reading it', () => {
  const ls = memoryStorage(), me = open(ls); walk(me, 9, true);
  me.ask(); me.pick(wrong(me)); me.spend(me.bag[0].room); me.ask(); const before = ls.getItem(DEVICE + '@first:lately');
  me.pick(right(me)); assert.equal(ls.getItem(DEVICE + '@first:lately'), before);
  me.ask(); me.pick(right(me)); assert.notEqual(ls.getItem(DEVICE + '@first:lately'), before);
});

test('a maze saved before treasure could be spent still opens', () => {
  const key = DEVICE + '@first:run', ls = memoryStorage(); walk(open(ls), 7, true);
  const run = JSON.parse(ls.getItem(key)); delete run.spent; delete run.stuck; ls.setItem(key, JSON.stringify(run));
  const me = open(ls); assert.deepEqual([me.run.k, me.run.spent, me.run.stuck], [7, [], false]);
});

test('a saved maze that no longer makes sense is let go, and its treasure is kept', () => {
  const key = DEVICE + '@first:run';
  for (const spoil of [r => { r.v = 0; }, r => { r.k = 99; }, r => { delete r.maze.rooms; }, r => { r.went.pop(); }, r => { r.clue = { text: 'x' }; }, r => { r.maze.links = {}; }, r => { r.y = 'high'; }, r => { r.stuck = true; r.clue = null; }]) {
    const ls = memoryStorage(), me = open(ls);
    walk(me, 7, true); const bag = me.run.got.filter(Boolean), run = JSON.parse(ls.getItem(key));
    spoil(run); ls.setItem(key, JSON.stringify(run));
    assert.deepEqual([open(ls).run, open(ls).home], [null, bag]); // and only once
  }
});

test('the level only goes up from the center, when they ask, and stops at the last', () => {
  const ls = memoryStorage(), me = open(ls);
  walk(me, 14);
  assert.throws(() => me.finish(true));
  walk(me, 1); me.finish(); assert.equal(open(ls).level, 1);
  for (let i = 0; i < LEVELS.length + 1; i++) { assert.equal(me.canGoOn, me.level < LEVELS.length); walk(me, 15); me.finish(true); }
  assert.equal(open(ls).level, LEVELS.length);
});

test('each maze finished at the infinity tower brings in the next new word', () => {
  const ls = memoryStorage(), me = open(ls), heard = [];
  for (let i = 1; i < INFINITY; i++) { walk(me, 15); me.finish(true); }
  for (let i = 0; i < 4; i++) {
    const met = new Set();
    for (let k = 0; k < 15; k++) { me.run ?? me.start(maze(1)); me.ask().items.flatMap(t => t.split(' ')).filter(w => NEW.includes(w)).forEach(w => met.add(w)); me.pick(right(me)); }
    for (const w of met) assert.ok(NEW.indexOf(w) < i, `${w} in maze ${i + 1}`); heard.push(met.size); me.finish();
  }
  assert.equal(heard[0], 0); assert.ok(heard[3] > 0);
});

test('at the infinity tower each finished maze keeps its own tower, and the next is another one', () => {
  const ls = memoryStorage(); let me = open(ls);
  assert.equal(me.look, null);
  for (let i = 1; i < INFINITY; i++) { walk(me, 15); me.finish(true); }
  assert.equal(me.level, INFINITY); const seen = [];
  for (let i = 0; i < 3; i++) {
    const { look } = me; assert.ok(isLook(look)); assert.deepEqual(open(ls).look, look);
    walk(me, 3); me = open(ls); assert.deepEqual(me.look, look, 'the same on the way');
    walk(me, 12); me.finish(); assert.deepEqual(me.maps.at(-1).look, look); assert.ok(unpackMap(me.maps.at(-1)).maze);
    assert.notDeepEqual(me.look, look); seen.push(look);
  }
  assert.deepEqual(open(ls).maps.filter(m => m.look).map(m => m.look), seen);
  assert.ok(me.stickers.some(s => s.id === 'forever1') && !me.stickers.some(s => s.id === 'forever5'));
});

test('every finished maze goes in the book, once, and a trap adds nothing', () => {
  const ls = memoryStorage();
  walk(open(ls), 15, true); assert.equal(open(ls).maps.length, 0); open(ls).finish();
  assert.equal(open(ls).maps.length, 1); assert.equal(open(ls).maps[0].level, 1);
  const me = open(ls); me.start(maze(2)); me.ask(); me.pick(wrong(me)); assert.equal(open(ls).maps.length, 1);
  walk(open(ls), 15); open(ls).finish(true); assert.deepEqual(open(ls).maps.map(m => m.level), [1, 1]);
  assert.equal(new Set(open(ls).maps.map(m => m.id)).size, 2);
});

const ids = me => me.stickers.map(s => s.id);
test('stickers come from finishing mazes, stay, and are new until the book is opened', () => {
  const ls = memoryStorage(); assert.deepEqual(ids(open(ls)), []);
  walk(open(ls), 15); assert.deepEqual(ids(open(ls)), []);  // not until they've arrived
  assert.deepEqual(open(ls).arrive(), ['map1', 'star']); assert.deepEqual(open(ls).arrive(), ['map1', 'star']); // the same after coming back
  open(ls).finish(); assert.deepEqual(open(ls).stickers.map(s => [s.id, s.seen, s.at > 0]), [['map1', false, true], ['star', false, true]]); assert.ok(open(ls).maps[0].at > 0);
  open(ls).sawStickers(); assert.ok(open(ls).stickers.every(s => s.seen));
  for (let i = 0; i < 3; i++) { walk(open(ls), 15); assert.deepEqual(open(ls).arrive(), []); open(ls).finish(); }
  walk(open(ls), 15); assert.deepEqual(open(ls).arrive(), ['map5']); open(ls).finish(true);
  assert.ok(!ids(open(ls)).includes('hard2'));             // chosen, not finished yet
  walk(open(ls), 15); assert.deepEqual(open(ls).arrive(), ['hard2']);
});
test('a maze finished by giving up a treasure earns no gold star', () => {
  const ls = memoryStorage(); walk(open(ls), 9, true);
  const me = open(ls); me.ask(); me.pick(wrong(me)); me.spend(me.bag[0].room); walk(me, 6);
  assert.deepEqual(me.arrive(), ['map1']); me.finish(); assert.deepEqual(ids(open(ls)), ['map1']);
});
test('three traps and then the center earns its sticker, and two do not', () => {
  const ls = memoryStorage(), fall = () => { const me = open(ls); me.start(maze(1)); me.ask(); me.pick(wrong(me)); };
  fall(); fall(); walk(open(ls), 15); assert.ok(!open(ls).arrive().includes('traps')); open(ls).finish();
  fall(); fall(); fall(); assert.ok(!ids(open(ls)).includes('traps')); walk(open(ls), 15); assert.deepEqual(open(ls).arrive(), ['traps']);
});
test('what they had before there were stickers counts, and a trap can bring home the last of a kind', () => {
  const ls = memoryStorage(), set = (k, v) => ls.setItem(DEVICE + '@first:' + k, JSON.stringify(v));
  set('home', ['red gem', 'blue gem', 'big gem', 'red egg', 'big egg']); set('level', 3);
  set('gifts', ['a red ball', 'a red bed', 'a big cat', 'a little pig', 'a gold bell'].map(sign => ({ sign })));
  assert.deepEqual(ids(open(ls)), ['map1', 'map5', 'gem', 'hard2']); assert.ok(open(ls).stickers.every(s => !('at' in s)));  // nobody knows when
  const me = open(ls); walk(me, 3); me.ask();
  const run = JSON.parse(ls.getItem(DEVICE + '@first:run')); run.got[0] = 'dragon egg'; ls.setItem(DEVICE + '@first:run', JSON.stringify(run));
  const back = open(ls); back.pick(wrong(back)); assert.ok(!ids(back).includes('egg')); back.giveUp(); assert.ok(ids(open(ls)).includes('egg'));
});

test('the dragon egg cracks, then hatches, one step for each visit with a finished maze in between, and never goes back', () => {
  const ls = memoryStorage(), own = () => { const s = openStore(ls); return s.player(s.active()); }, me = () => openProgress(own());
  const win = seed => {
    me().start(planMaze({ choices: 15, random: seeded(seed) }));
    for (let k = 0; k < 15; k++) { const m = me(); m.ask(); m.pick(m.run.maze.rooms[k].exits.findIndex(e => e.right)); }
    me().finish();
  };
  own().set('home', ['dragon egg']); assert.equal(me().visit(), null); assert.equal(me().egg, 0);   // no nest yet, so it's in the pile
  win(1); own().set('gifts', [{ sign: 'a nest for eggs' }]);
  assert.deepEqual(me().visit(), { egg: true, witch: false }); assert.equal(me().egg, 1);           // the first time they see it, it's whole
  assert.equal(me().visit(), null); assert.equal(me().egg, 1);
  win(2); win(3); assert.equal(me().egg, 1);                             // nothing happens until they look, however many they finish
  assert.deepEqual(me().visit(), { egg: true, witch: false }); assert.equal(me().egg, 2); assert.equal(me().visit(), null);
  win(4); assert.deepEqual(me().visit(), { egg: true, witch: false }); assert.equal(me().egg, 3);
  win(5); assert.equal(me().visit(), null); assert.equal(me().egg, 3);
  assert.deepEqual(me().home, ['dragon egg']);                           // it's still theirs
});

test('the witch comes for her wand the visit after another maze, once they have seen all three on the rack', () => {
  const ls = memoryStorage(), own = () => { const s = openStore(ls); return s.player(s.active()); }, me = () => openProgress(own()), rack = { sign: 'a rack for wands' }, wands = ['black wand', 'star wand', 'magic wand'];
  const maze = planMaze({ choices: 15, random: seeded(1) }), win = () => {
    me().start(maze);
    for (let k = 0; k < 15; k++) { const m = me(); m.ask(); m.pick(m.run.maze.rooms[k].exits.findIndex(e => e.right)); }
    me().finish();
  };
  own().set('home', wands); assert.equal(me().visit(), null);              // no rack yet
  own().set('gifts', [rack]); own().set('home', wands.slice(1)); assert.equal(me().visit(), null);
  own().set('home', wands); assert.deepEqual(me().visit(), { egg: false, witch: true }); assert.equal(me().witch, 1); assert.equal(me().visit(), null);
  win(); assert.equal(me().witch, 1); assert.deepEqual(me().visit(), { egg: false, witch: true }); assert.equal(me().witch, 2);
  win(); assert.equal(me().visit(), null); assert.equal(me().witch, 2); for (const w of wands) assert.ok(me().home.includes(w));   // it's still theirs
});

test('only one thing happens in the cottage on a visit: a new cat, then the egg, then the witch', () => {
  const ls = memoryStorage(), own = () => { const s = openStore(ls); return s.player(s.active()); }, me = () => openProgress(own());
  const maze = planMaze({ choices: 15, random: seeded(1) }), win = () => {
    me().start(maze);
    for (let k = 0; k < 15; k++) { const m = me(); m.ask(); m.pick(m.run.maze.rooms[k].exits.findIndex(e => e.right)); }
    me().finish();
  }, state = () => [me().egg, me().witch], fish = TREASURES.filter(t => t.endsWith(' fish')), things = ['dragon egg', 'black wand', 'star wand', 'magic wand'];
  own().set('home', things); own().set('gifts', [PLACES.egg, PLACES.wand, PLACES.fish].map(sign => ({ sign })));
  assert.ok(own().get('gifts').every(g => SIGNS.includes(g.sign)));
  me().visit(); assert.deepEqual(state(), [1, 1]);                       // both only there to see
  win(); own().set('home', [...me().home, ...fish]);
  assert.equal(me().visit(), null); assert.deepEqual(state(), [1, 1]);   // the cat has just come
  assert.equal(me().visit(), null);                                      // going out and in again isn't a way round the wait
  win(); assert.deepEqual(me().visit(), { egg: true, witch: false }); assert.deepEqual(state(), [2, 1]); assert.equal(me().visit(), null);
  win(); me().visit(); assert.deepEqual(state(), [3, 1]); assert.equal(me().visit(), null);
  win(); assert.deepEqual(me().visit(), { egg: false, witch: true }); assert.deepEqual(state(), [3, 2]);
});
test('a cat who was there before the game kept track of them holds nothing up', () => {
  const ls = memoryStorage(), s = openStore(ls), own = s.player(s.active());
  own.set('home', ['dragon egg', ...TREASURES.filter(t => t.endsWith(' fish'))]); own.set('gifts', [{ sign: PLACES.egg }, { sign: PLACES.fish }]); own.set('egg', 1); own.set('hatches', true);
  assert.deepEqual(openProgress(own).visit(), { egg: true, witch: false });
});

test('stickers for the cottage count types of decoration, not colors, places or old toys', () => {
  assert.equal(TYPES.length, 19); const of = signs => typesOf(signs.map(sign => ({ sign })));
  assert.equal(of(['a red rug', 'a blue rug', 'a star rug', 'a big clock']), 2); assert.equal(of([...Object.values(PLACES), ...OLD]), 0); assert.equal(of(DECOR), 19);
  const ids = n => earned({ home: [], types: n }, []).filter(id => id.startsWith('cozy'));
  assert.deepEqual([4, 5, 9, 10, 18, 19].map(n => ids(n).length), [0, 1, 1, 2, 2, 3]);
});
test('a decoration that earns a sticker does it as it is picked, and it waits in the book unseen', () => {
  const ls = memoryStorage(), own = () => { const s = openStore(ls); return s.player(s.active()); }, of = () => openProgress(own()).stickers.filter(s => s.id === 'cozy5');
  own().set('gifts', ['a red rug', 'a big clock', 'a red bed', 'a big pot'].map(sign => ({ sign })));
  const m = openProgress(own()); m.start(planMaze({ choices: 15, random: seeded(3) }));
  while (m.run.k < 15) { m.ask(); m.pick(m.run.maze.rooms[m.run.k].exits.findIndex(e => e.right)); }
  m.arrive(); const signs = m.offer(seeded(1)); assert.equal(of().length, 0);
  m.take(signs.findIndex(s => TYPES.includes(s.split(' ').at(-1)) && !/rug|clock|bed|pot/.test(s)));
  assert.equal(of().length, 1); assert.equal(of()[0].seen, false); assert.ok(of()[0].at > 0);
});

test('the clock brings the day for one maze: the next one, through any traps, until its center', () => {
  const ls = memoryStorage(), own = () => { const s = openStore(ls); return s.player(s.active()); }, me = () => openProgress(own()), maze = planMaze({ choices: 15, random: seeded(1) });
  const step = right => { const m = me(); m.ask(); m.pick(m.run.maze.rooms[m.run.k].exits.findIndex(e => (right ? e.right : !e.right && !e.treasure))); }, win = () => { while (me().run.k < 15) step(true); me().finish(); };
  assert.equal(me().day, false); me().turn(); assert.equal(me().day, true); me().turn(); assert.equal(me().day, false);      // and back to night
  me().start(maze); me().turn(); assert.equal(me().day, true); me().turn(); assert.equal(me().day, false);      // the maze they're in, as well
  win(); assert.equal(me().day, false); me().turn();
  assert.equal(me().day, true); me().start(maze); assert.equal(me().day, true);
  step(true); step(false); assert.equal(me().run, null); assert.equal(me().day, true);   // a trap: the new maze is sunlit too
  me().start(maze); win(); assert.equal(me().day, false); me().start(maze); assert.equal(me().day, false);
});
