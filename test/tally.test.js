// The Stats page counts reading, and only reading.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openTally, note, differ, reading, byKind, mixUps, calendar, mazes, dayOf } from '../js/tally.js';
import { CLUES, chooseClue, newMemory } from '../js/clue.js';
import { openStore, memoryStorage } from '../js/store.js';
import { openProgress } from '../js/progress.js';
import { planMaze, seeded } from '../js/maze.js';

const three = right => [0, 1, 2].map(i => ({ right: i === right })), NOW = new Date(2026, 11, 30, 15).getTime();

test('two things are mixed up only when one word tells them apart', () => {
  assert.deepEqual(differ('red door', 'blue door'), ['red', 'blue']); assert.deepEqual(differ('big cat', 'little cat'), ['big', 'little']);
  assert.deepEqual(differ('cat in the box', 'dog in the box'), ['cat', 'dog']); assert.deepEqual(differ('up', 'down'), ['up', 'down']);
  for (const [a, b] of [['red door', 'cat'], ['big cat', 'dog'], ['cat', 'up'], ['up', 'red door']]) assert.equal(differ(a, b), null);
});

test('a wrong path is a mix-up, another place the clue named, or neither', () => {
  const t = openTally(), clue = { text: 'We like the red door. Go to the blue door.', kind: 'like', items: ['red door', 'blue door', 'green door'] };
  note(t, clue, three(1), 0, NOW); assert.deepEqual([t.named, t.mixed], [1, {}]);   // they read red right: it isn't red for blue
  note(t, clue, three(1), 2, NOW); assert.deepEqual(t.mixed, { 'blue>green': 1 });
  note(t, { ...clue, text: 'Go to the blue door.', kind: 'go', items: ['cat', 'blue door', 'up'] }, three(1), 0, NOW); assert.equal(t.other, 1);
  note(t, { text: 'Do not go right. Go left.', kind: 'side', items: ['cat', 'dog', 'up'] }, three(0), 2, NOW); assert.equal(t.mixed['left>right'], 1);
  note(t, clue, three(1), 1, NOW);
  assert.deepEqual([t.all[0], t.all[1], t.since, t.days], [5, 1, NOW, { '2026-12-30': 5 }]); assert.ok(Math.abs(t.all[2] - 5 / 3) < 1e-9);
  assert.deepEqual(byKind(t).map(g => [g.name, g.clues, g.right]), [['Just the way', 1, 0], ['What we like', 3, 1], ['Left and right', 1, 0]]);
  assert.deepEqual(mixUps(t), [{ said: 'blue', picked: 'green', times: 1 }, { said: 'left', picked: 'right', times: 1 }]);
});

test('either right path of a treasure clue is right, and a guesser would get half of four', () => {
  const t = openTally(), exits = [{ right: true }, {}, { treasure: true }, {}], clue = { text: 'Go up. The pig has the red gem.', kind: 'gem', items: ['up', 'cat', 'pig', 'down'] };
  note(t, clue, exits, 0, NOW); note(t, clue, exits, 2, NOW); note(t, clue, exits, 3, NOW);
  assert.deepEqual([t.all, t.mixed], [[3, 2, 1.5], { 'up>down': 1 }]);
});

test('every kind of clue has a place on the page', () => {
  for (const kind of [...new Set(CLUES.map(c => c.kind)), 'gem']) { const t = openTally(); note(t, { text: 'Go up.', kind, items: ['up', 'cat', 'pig'] }, three(0), 0, NOW); assert.equal(byKind(t).length, 1, kind); }
});

test('someone who guesses is not called a reader, and someone who reads is', () => {
  const random = seeded(3); let fooled = 0;
  const go = skill => { const t = openTally(), memory = newMemory(); for (let n = 0; n < 50; n++) { const at = Math.floor(random() * 3), exits = three(at), clue = chooseClue(1, exits, memory, random); note(t, clue, exits, random() < skill ? at : Math.floor(random() * 3), NOW); } return reading(t.last); };
  for (let i = 0; i < 60; i++) { fooled += go(0).better ? 1 : 0; assert.ok(go(.85).better); }
  assert.ok(fooled <= 6, String(fooled));
  assert.equal(reading([[1, 3], [1, 3]]).enough, false);
});

test('what they pick is counted once, and not after they have heard the answer', () => {
  const ls = memoryStorage(), own = openStore(ls).player('first'), me = openProgress(own), saved = () => openTally(own.get('tally')).all.slice(0, 2);
  const at = f => me.run.maze.rooms[me.run.k].exits.findIndex(f);
  me.start(planMaze({ choices: 15, random: seeded(1) }));
  while (!me.bag.length) { me.ask(); const g = at(e => e.treasure); me.pick(g >= 0 ? g : at(e => e.right)); }
  const n = me.run.k; assert.deepEqual(saved(), [n, n]);
  me.ask(); me.pick(at(e => !e.right && !e.treasure)); assert.deepEqual(saved(), [n + 1, n]);
  me.spend(me.bag[0].room); me.ask(); me.pick(at(e => e.right)); assert.deepEqual(saved(), [n + 1, n]);
  me.ask(); me.pick(at(e => e.right)); assert.deepEqual(saved(), [n + 2, n + 1]);
});

test('the calendar is four weeks that end with this one, and finished maps count', () => {
  const t = openTally(); note(t, { text: 'Go up.', kind: 'way', items: ['up', 'cat', 'pig'] }, three(0), 0, NOW);
  const c = calendar(t, [{ at: new Date(2026, 11, 20, 9).getTime() }, { at: new Date(2026, 5, 1).getTime() }], NOW);
  assert.deepEqual([c.cells.length, c.cells[0].at.getDay(), c.cells[0].day, c.cells.at(-1).day, c.lately, c.ever], [28, 0, '2026-12-06', '2027-01-02', 2, 3]);
  assert.equal(c.cells.find(x => x.today).day, dayOf(NOW)); assert.equal(c.cells.filter(x => x.later).length, 3);
  assert.deepEqual(mazes([{ level: 2, spent: [] }, { level: 1, spent: [3] }, { level: 1, spent: [] }]), [{ level: 1, done: 2, clean: 1 }, { level: 2, done: 1, clean: 1 }]);
  assert.deepEqual(mazes([{ level: 1, spent: [] }], 3), [{ level: 1, done: 1, clean: 1 }, { level: 3, done: 0, clean: 0 }]);   // the tower they're on, before its first is finished
  assert.deepEqual(mazes([{ level: 1, spent: [] }], 1).length, 1);
});

test('nonsense that was saved is dropped', () => { for (const junk of [null, 4, 'x', [], { all: 'x', kinds: [1], last: [[2, 0], 'x'], mixed: { a: -1 }, days: 7 }]) { const t = openTally(junk); assert.deepEqual([t.all, t.last, t.mixed, t.days], [[0, 0, 0], [], {}, {}]); } });
