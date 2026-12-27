// What's saved stays with the player it belongs to, and the game runs when nothing can be saved.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openStore, memoryStorage, DEVICE } from '../js/store.js';
import { openProgress } from '../js/progress.js';
import { planMaze, seeded } from '../js/maze.js';
import { LEVELS } from '../js/words.js';
import { TREASURES } from '../js/treasure.js';

const open = ls => { const store = openStore(ls); return openProgress(store.player(store.active())); };

test('there is always a player, and what they do is there next time', () => {
  const ls = memoryStorage(), me = open(ls);
  assert.deepEqual([me.level, me.words], [1, 0]);
  me.unlock(); me.learn(TREASURES[0]);
  assert.deepEqual([open(ls).level, open(ls).words], [2, 1]);
});

test('players have their own progress, and removing one takes all of it and nothing else', () => {
  const ls = memoryStorage(), store = openStore(ls), first = store.active(), second = store.add('  Two  ');
  openProgress(store.player(first)).unlock(); openProgress(store.player(second)).learn(TREASURES[0]);
  assert.equal(openProgress(store.player(second)).level, 1);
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
  for (const room of planMaze({ choices: 15, random }).rooms) {
    const me = open(ls), { text } = me.ask(room.exits, random);
    if (!room.exits.some(e => e.treasure)) assert.ok(!heard.includes(text), text);
    me.heard(text); heard.push(text);
  }
});

test('with storage broken or full of nonsense, the game still runs', () => {
  const fails = () => { throw new Error('no'); };
  for (const ls of [undefined, { getItem: fails, setItem: fails, removeItem: fails, key: fails, length: 0 }]) { const me = open(ls); assert.equal(me.unlock(), true); assert.equal(me.level, 2); }
  for (const junk of ['{', 'null', '"x"', '-4', '999', '[]', '{"rested":3}']) {
    const ls = memoryStorage();
    for (const k of ['profiles', 'profile', '@first:level', '@first:words', '@first:memory']) ls.setItem(DEVICE + k, junk);
    const me = open(ls);
    assert.ok(me.level >= 1 && me.level <= LEVELS.length && me.words >= 0 && me.words <= TREASURES.length);
    assert.ok(me.ask([{ right: true }, {}, {}]).text);
  }
});
