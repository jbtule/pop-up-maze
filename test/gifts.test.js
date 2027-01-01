// Every gift can be read, said and drawn, and picking one can't be lost or done twice.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DECOR, KINDS, OLD, PLACES, SIGNS, many, offer, pileOf } from '../js/gifts.js';
import { SPOTS, inWind, pictureOf, thing } from '../js/things.js';
import { ART } from '../js/animals.js';
import { OBJECTS } from '../js/objects.js';
import { TREASURES } from '../js/treasure.js';
import { allSpoken } from '../js/spoken.js';
import { memoryStorage, openStore } from '../js/store.js';
import { openProgress } from '../js/progress.js';
import { planMaze, seeded } from '../js/maze.js';

test('every sign has a picture and a recording, and no two are the same', () => {
  const spoken = new Set(allSpoken());
  assert.equal(new Set(SIGNS).size, SIGNS.length);
  for (const s of SIGNS) { assert.ok(spoken.has(s), s); assert.ok(!pictureOf(s).includes('undefined'), s); assert.ok(thing(s).w > 0, s); }
  assert.equal(new Set(SIGNS.map(pictureOf).map((p, i) => p + thing(SIGNS[i]).size)).size, SIGNS.length);
});

test('gifts are for the house, not toys or anyone from the labyrinth, and one given before is still theirs', () => {
  const everyone = [...Object.keys(ART), ...Object.keys(OBJECTS), 'ball', 'kite']; assert.ok(everyone.length > 3);
  for (const s of DECOR) assert.ok(!s.split(' ').some(w => everyone.includes(w) || w === 'box'), s);
  const ls = memoryStorage(), open = () => { const store = openStore(ls); return openProgress(store.player(store.active())); }, own = openStore(ls).player('first');
  own.set('gifts', [{ sign: 'a big cat', x: 300, y: 700 }]); assert.deepEqual(open().gifts, [{ sign: 'a big cat', x: 300, y: 700 }]);
  const me = open(); me.start(planMaze({ choices: 15, random: seeded(2) }));
  for (let k = 0; k < 15; k++) { me.ask(); me.pick(me.run.maze.rooms[k].exits.findIndex(e => e.right)); }
  const run = own.get('run'), old = ['a red rug', 'a little pig', 'a big lamp'];
  own.set('run', { ...run, offer: old }); assert.ok(!open().offer(seeded(3)).some(s => OLD.includes(s)));   // signs waiting from before
  own.set('run', { ...run, offer: old, gift: 'a little pig' }); assert.deepEqual(open().offer(), old); assert.equal(open().take(0), 'a little pig');
});

test('every kind of treasure has a place, with a spot for each one', () => {
  assert.deepEqual(KINDS.sort(), Object.keys(PLACES).sort());
  for (const [kind, sign] of Object.entries(PLACES)) assert.equal(SPOTS[thing(sign).what].length, TREASURES.filter(t => t.endsWith(' ' + kind)).length);
});

test('the bowl is drawn as a bowl, not as the cat on its sign, and more than one fish is still fish', () => {
  assert.equal(PLACES.fish, 'a bowl for a cat'); assert.equal(thing(PLACES.fish).what, 'bowl');
  assert.deepEqual(['red gem', 'gold fish'].map(many), ['red gems', 'gold fish']);
  assert.deepEqual(offer([], ['big fish'], seeded(4)).filter(s => !DECOR.includes(s)), [PLACES.fish]);
});

test('three gifts every time until there is nothing left, with a place only for treasure they have', () => {
  for (let s = 0; s < 20; s++) {
    const ALL = SIGNS.length - OLD.length, random = seeded(s), have = [], home = [], slots = [0, 0, 0];
    for (let win = 0; win < ALL + 3; win++) {
      if (win < TREASURES.length) home.push(TREASURES[win]);
      const three = offer(have, home, random), left = ALL - have.length;
      assert.equal(new Set(three).size, three.length); assert.ok(three.every(g => !have.includes(g)));
      if (left > 6) assert.equal(three.length, 3); if (!left) assert.equal(three.length, 0);
      const places = three.filter(g => !DECOR.includes(g)); assert.ok(places.length <= 1);
      if (places.length) { assert.ok(home.some(t => PLACES[t.split(' ')[1]] === places[0])); slots[three.indexOf(places[0])]++; }
      if (three.length) have.push(three[Math.floor(random() * three.length)]);
    }
    assert.equal(have.length, ALL);
  }
});

test('what they are offered is never one thing in two colors, nor more of what they have a lot of', () => {
  const what = g => g.split(' ').at(-1), all = new Set(DECOR.map(what)).size;
  for (let s = 0; s < 40; s++) {
    const random = seeded(s), have = [];
    for (let win = 0; win < all; win++) {                 // with no treasure, so they're all decorations
      const three = offer(have, [], random); assert.equal(new Set(three.map(what)).size, 3, three.join());
      have.push(three[Math.floor(random() * 3)]);
      if (win < all - 2) assert.equal(new Set(have.map(what)).size, have.length, have.join());
    }
  }
});

test('what they passed over is not offered again the next time, in any color', () => {
  const what = g => g.split(' ').at(-1);
  for (let s = 0; s < 40; s++) {
    const random = seeded(s), have = [], met = [];
    for (let win = 0; win < 20; win++) {
      const three = offer(have, [], random, met), last = (met.at(-1) ?? []).map(what);
      assert.ok(!three.some(g => last.includes(what(g))), `${three} after ${met.at(-1)}`);
      met.push(three); have.push(three[Math.floor(random() * 3)]);
    }
  }
});

test('closing the page at the gifts brings back the same ones, and a gift is only given once', () => {
  const ls = memoryStorage(), open = () => { const store = openStore(ls); return openProgress(store.player(store.active())); }, me = open();
  me.start(planMaze({ choices: 15, random: seeded(2) }));
  for (let k = 0; k < 15; k++) { me.ask(); me.pick(me.run.maze.rooms[k].exits.findIndex(e => e.right)); }
  const three = me.offer(seeded(1));
  assert.deepEqual(open().offer(seeded(9)), three);
  const got = open().take(1); assert.equal(got, three[1]);
  assert.equal(open().take(2), got);
  const back = open(); assert.deepEqual(back.gifts, [{ sign: got }]);
  back.finish(); assert.deepEqual(open().gifts, [{ sign: got }]); assert.equal(open().run, null);
});

test('a decoration stays where they put it', () => {
  const ls = memoryStorage(), open = () => { const store = openStore(ls); return openProgress(store.player(store.active())); };
  openStore(ls).player('first').set('gifts', [{ sign: 'a red rug' }, { sign: 'a big cat' }]);
  open().put('a big cat', 300.4, 700.6);
  assert.deepEqual(open().gifts, [{ sign: 'a red rug' }, { sign: 'a big cat', x: 300, y: 701 }]);
});

test('a place is only offered for a kind they have found, and the kind they have most of comes first', () => {
  for (let i = 0; i < 60; i++) {
    const random = seeded(i), places = (have, home) => offer(have, home, random).filter(s => Object.values(PLACES).includes(s));
    assert.deepEqual(places([], []), []);
    assert.deepEqual(places([], ['magic wand']), [PLACES.wand]);
    assert.deepEqual(places([], ['red cup', 'red cup', 'red cup', 'old coin', 'big coin']), [PLACES.coin]);
    assert.deepEqual(places([PLACES.coin], ['red cup', 'old coin', 'big coin']), [PLACES.cup]);
  }
});

test('a pile has everything they found, with one hatched egg, one umbrella and one toy mouse once those have happened', () => {
  const home = ['dragon egg', 'red egg', 'dragon egg', 'black wand', 'star wand', 'magic wand'], pile = (kind, egg, witch, of = home) => pileOf({ home: of, egg, witch }, kind).map(x => `${x.n} ${x.name}`);
  assert.deepEqual(pile('egg', 2, 1), ['1 red egg', '2 dragon egg']); assert.deepEqual(pile('egg', 3, 2), ['1 red egg', '1 dragon egg', '1 hatched egg']);
  assert.deepEqual(pile('egg', 3, 0, ['dragon egg']), ['1 hatched egg']);
  assert.deepEqual(pile('wand', 3, 1), ['1 black wand', '1 star wand', '1 magic wand']); assert.deepEqual(pile('wand', 3, 2), ['1 black wand', '1 star wand', '1 magic wand', '1 umbrella']);
  assert.deepEqual(pile('gem', 3, 2, ['red gem']), ['1 red gem']);
  assert.deepEqual(pile('crown', 0, 0, ['lost crown', 'gold crown', 'lost crown']), ['1 gold crown', '1 lost crown', '1 toy mouse']); assert.deepEqual(pile('crown', 0, 0, ['lost crown']), ['1 toy mouse']); assert.deepEqual(pile('crown', 0, 0, ['star crown']), ['1 star crown']);
});

test('a candle in the cottage can be out, and the fan only reaches the ones nearby', () => {
  for (const s of ['a red candle', 'a big candle', 'a little candle']) { const t = thing(s), flame = t.parts.find(p => p[0] === 'flame'); assert.ok(t.svg.includes(flame[6]) && !t.bare.includes(flame[6]), s); assert.equal(t.bare.length, t.svg.length - flame[6].length); }
  assert.equal(thing('a red vase').bare, undefined);
  assert.ok(inWind({ x: 500, y: 700 }, { x: 800, y: 600 })); assert.ok(!inWind({ x: 200, y: 700 }, { x: 800, y: 700 })); assert.ok(!inWind({ x: 500, y: 780 }, { x: 500, y: 380 }));
});
