// What's saved stays with the player it belongs to, and the game runs when nothing can be saved.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openStore, memoryStorage, DEVICE } from '../js/store.js';
import { openProgress } from '../js/progress.js';
import { planMaze, seeded } from '../js/maze.js';
import { LEVELS } from '../js/words.js';
import { TREASURES } from '../js/treasure.js';
import { riseOf } from '../js/lines.js';

const maze = seed => planMaze({ choices: 15, random: seeded(seed) });
const right = me => me.run.maze.rooms[me.run.k].exits.findIndex(e => e.right), wrong = me => me.run.maze.rooms[me.run.k].exits.findIndex(e => !e.right && !e.treasure);
const gem = me => me.run.maze.rooms[me.run.k].exits.findIndex(e => e.treasure);
/** Gets through some rooms, by the treasure where there is one if greedy. */
function walk(me, rooms, greedy) { if (!me.run) me.start(maze(1)); while (rooms--) { me.ask(); assert.equal(me.pick(greedy && gem(me) >= 0 ? gem(me) : right(me)), true); } }
const open = ls => { const store = openStore(ls); return openProgress(store.player(store.active())); };

test('there is always a player, and what they do is there next time', () => {
  const ls = memoryStorage(), me = open(ls);
  assert.deepEqual([me.level, me.words], [1, 0]);
  walk(me, 15, true); me.finish(true);
  const later = open(ls);
  assert.deepEqual([later.level, later.words, later.home], [2, me.words, me.home]);
  assert.ok(me.words > 0);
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

test('with storage broken or full of nonsense, the game still runs', () => {
  const fails = () => { throw new Error('no'); };
  for (const ls of [undefined, { getItem: fails, setItem: fails, removeItem: fails, key: fails, length: 0 }]) { const me = open(ls); walk(me, 15); me.finish(true); assert.equal(me.level, 2); }
  for (const junk of ['{', 'null', '"x"', '-4', '999', '[]', '{"rested":3}']) {
    const ls = memoryStorage();
    for (const k of ['profiles', 'profile', '@first:level', '@first:words', '@first:memory', '@first:home', '@first:run']) ls.setItem(DEVICE + k, junk);
    const me = open(ls);
    assert.ok(me.level >= 1 && me.level <= LEVELS.length && me.words >= 0 && me.words <= TREASURES.length);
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

test('a wrong pick counts even if the page closes before they hear it, and its treasure goes home', () => {
  const ls = memoryStorage(), me = open(ls);
  walk(me, 7, true);
  const bag = me.run.got.filter(Boolean), { text } = me.ask();
  assert.ok(bag.length);
  assert.equal(me.pick(wrong(me)), false);
  const back = open(ls);
  assert.deepEqual([back.run, back.home, back.level], [null, bag, 1]);
  assert.ok(JSON.parse(ls.getItem(DEVICE + '@first:memory')).rested.includes(text));
});

test('a saved maze that no longer makes sense is let go, and its treasure is kept', () => {
  const key = DEVICE + '@first:run';
  for (const spoil of [r => { r.v = 0; }, r => { r.k = 99; }, r => { delete r.maze.rooms; }, r => { r.went.pop(); }, r => { r.clue = { text: 'x' }; }, r => { r.maze.links = {}; }, r => { r.y = 'high'; }]) {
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
