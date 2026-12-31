import test from 'node:test';
import assert from 'node:assert/strict';
import { CLUES, allSentences, chooseClue, newMemory, onlyLiked, rest } from '../js/clue.js';
import { TREASURES, pickTreasure } from '../js/treasure.js';
import { ART } from '../js/animals.js';
import { OBJECTS } from '../js/objects.js';
import { levelOf, wordsOf, CLASS, INFINITY, LEVELS, NEW } from '../js/words.js';
import { drawChoices, seeded } from '../js/maze.js';

const T = `(${TREASURES.join('|')})`;
// Reads a clue the way a player would, from its words alone: which paths does it send you down?
function read(text, items) {
  const find = name => {
    if (name === 'left') return [0];
    if (name === 'right') return [items.length - 1];
    const want = name.replace(/^the /, '');
    return items.flatMap((t, i) => (t === want || t.split(' in the ')[0] === want || t.replace(/^(big|little) /, '') === want ? [i] : []));
  };
  const go = new Set(), no = new Set(), named = [], gems = [];
  const name = (s, set) => { const f = find(s); assert.equal(f.length, 1, `"${s}" fits ${f.length} of ${items} in "${text}"`); named.push(f[0]); set.add(f[0]); };
  let trapped = false;
  for (const s of text.toLowerCase().replace(/[“”]/g, '').split('.').map(s => s.trim()).filter(Boolean)) {
    let m;
    const is = re => (m = s.match(new RegExp(`^${re}$`)));
    if (is(`the ${T} is (up|down)`)) { name(m[2], go); gems.push([named.at(-1), m[1]]); }
    else if (is(`(the .+) has the ${T}`)) { name(m[1], go); gems.push([named.at(-1), m[2]]); }
    else if (is(`(?:or )?go (?:to )?(.+) for the ${T}`)) { name(m[1], go); gems.push([named.at(-1), m[2]]); }
    else if (is('do not (?:go|run) (?:to )?(.+)')) name(m[1], no);
    else if (is('go (?:to )?(.+), said (?:my|the) (.+)')) { name(m[1], go); name(m[2], no); }
    else if (is('(?:my|the) (.+) said to go (?:to )?(.+)')) { name(m[1], no); name(m[2], go); }
    else if (is('(?:my|the) (.+) saw (?:me|you)') || is('we like (.+)')) name(m[1], no); // it's nice, but it isn't where to go
    else if (is('look (up|down) and go \\1') || is('come (up|down) with me') || is('(?:look for|play with|come with me to) (.+)')) name(m[1], go);
    else if (is('(?:or )?(?:we can |you have to |we want to )?(?:go|run|jump) (?:to |and see )?(.+)')) name(m[1], go);
    else if (is('(the .+) is not( a trap)?')) { assert.ok(m[2] || trapped); name(m[1], go); trapped = true; }
    else if (is('(the .+) is( a trap| bad)?')) { assert.ok(m[2] || trapped); name(m[1], no); trapped = true; }
    else assert.fail(`can't read "${s}"`);
  }
  return { go: [...go].sort(), no: [...no], gems, named };
}

function play(level, mazes, look) {
  const random = seeded(level * 99), memory = newMemory();
  for (let i = 0; i < mazes; i++) for (const d of drawChoices(15, 4, random)) {
    const exits = Array.from({ length: d.exits }, (_, i) => ({ right: i === d.right, treasure: i === d.treasure })), treasure = TREASURES[i % TREASURES.length];
    const c = chooseClue(level, exits, memory, random, treasure);
    look(c, d, memory, treasure);
    rest(memory, c.text);
  }
}

test('every clue uses only its level\'s words, and no two are the same', () => {
  for (const c of CLUES) { assert.ok(levelOf(c.text) <= c.level, c.text); assert.ok(c.level <= 4 || (c.level > INFINITY && wordsOf(c.text).some(w => NEW.includes(w))), c.text); }
  assert.equal(new Set(CLUES.map(c => c.text)).size, CLUES.length);
  for (const c of CLUES.filter(c => c.level === 1)) assert.ok(!c.bad && c.sentences.length === 1 && wordsOf(c.text).length <= 7, c.text);
  const nouns = TREASURES.map(t => t.split(' ')[1]);
  assert.ok(!CLUES.some(c => wordsOf(c.text).some(w => nouns.includes(w))), 'treasures are never places');
});

const sentences = allSentences();
for (const level of [1, 2, 3, 4, INFINITY, INFINITY + 1, INFINITY + 4, INFINITY + NEW.length]) test(`level ${level}: clues fit, and nothing but reading helps`, () => {
  const seen = {}, count = (k, won, chance) => { const s = seen[k] ??= [0, 0, 0]; s[0]++; s[1] += won; s[2] += chance; };
  const kinds = {}, order = [0, 0], long = [0, 0]; let last = '', repeats = 0, rooms = 0, were = [];
  play(level, 1500, (c, d, memory, treasure) => {
    const r = read(c.text, c.items), gem = d.treasure >= 0, want = gem ? [d.right, d.treasure].sort() : [d.right];
    assert.deepEqual(r.go, want, `${c.text} | ${c.items}`);
    if (gem) for (const t of c.items) assert.ok(!NEW.some(w => t.split(' ').includes(w)), 'nothing new beside a treasure');
    assert.deepEqual(r.gems, gem ? [[d.treasure, treasure]] : []);
    assert.ok(new Set(r.named).size < d.exits, 'at least one path is not mentioned');
    // What was right lately isn't there at all, so nothing can be ruled out by remembering
    for (const t of were) assert.ok(!c.items.includes(t), `${t} again: ${c.items}`);
    were = [...were, ...[d.right, d.treasure].filter(i => i >= 0).map(i => c.items[i])].slice(-3);
    if (level === 1) assert.equal(r.no.length, 0, 'level 1 only names right places');
    assert.ok(levelOf(c.text.replaceAll(gem ? treasure : '\n', 'cat')) <= level, c.text);
    for (const s of c.text.match(/“?[^.]+\.(” said [^.]+\.)?/g).map(s => s.trim())) assert.ok(sentences.has(s), `not in the recordings: ${s}`);
    for (const t of c.items) assert.ok(levelOf('the ' + t) <= level, t);
    long[+gem] = Math.max(long[+gem], wordsOf(c.text).length);
    const form = c.form ?? 'gem';
    rooms++; kinds[c.kind] = (kinds[c.kind] || 0) + 1; repeats += form === last && !gem; last = form; // the maze plan spaces treasure
    if (r.no.length && !gem) order[r.go[0] === r.named.at(-1) ? 1 : 0]++;
    // Would someone who can't read do better by always going to one kind of thing?
    c.items.forEach((t, i) => {
      const twin = c.items.some(o => o !== t && ((/door/.test(t) && /door/.test(o)) || (/box/.test(t) && /box/.test(o)) || (/^(up|down)$/.test(t) && /^(up|down)$/.test(o)) || (/^(big|little)/.test(t) && /^(big|little)/.test(o))));
      for (const k of [t, twin ? 'one of a pair' : 'one of a kind']) count(k + (gem ? ' with treasure' : ''), want.includes(i), want.length / d.exits);
    });
  });
  for (const [k, [n, won, chance]] of Object.entries(seen)) {
    const off = Math.abs(won - chance) / Math.sqrt(chance * (1 - chance / n));
    assert.ok(off < 4.5, `${k} is right ${won} times of ${n}, not about ${chance.toFixed(0)}`);
  }
  assert.equal(repeats, 0, 'never the same form twice in a row');
  if (level > 1) assert.ok(Math.abs(order[1] / (order[0] + order[1]) - .5) < .06, `the last thing named is right ${order[1]} times, not ${order[0]}`);
  console.log(`level ${level}:`, Object.entries(kinds).map(([k, v]) => `${k} ${Math.round(v / rooms * 100)}%`).join(', '), `| ${CLUES.filter(c => c.level <= level).length} clues | longest ${long[0]} words, with treasure ${long[1]}`);
});

test('the class words get used, and no word waits for nothing', () => {
  const used = new Set([...sentences].flatMap(wordsOf)), missing = CLASS.filter(w => !used.has(w));
  assert.ok(CLASS.length === 35 && missing.length <= 10, `missing: ${missing}`);
  assert.deepEqual([...LEVELS.flat(), ...NEW].filter(w => !used.has(w) && !CLASS.includes(w)), []);
  console.log(`class words not in a clue yet: ${missing.join(' ')} | ${sentences.size} sentences to record`);
});

test('a clue read aloud rests before it comes up again', () => {
  for (const level of [1, 2, 3, 4]) {
    let back = 0, rooms = 0;
    play(level, 200, (c, d, memory) => { if (d.treasure < 0) { rooms++; back += memory.rested.slice(-20).includes(c.text); } });
    assert.ok(back / rooms < .01, `level ${level}: ${back} of ${rooms} came back within 20 rooms`);
  }
});

test('any treasure can come from the first maze, and ones they lack come more often', () => {
  const random = seeded(8), first = new Set();
  for (let i = 0; i < 2000; i++) first.add(pickTreasure([], random));
  assert.deepEqual([...first].sort(), [...TREASURES].sort());
  const have = TREASURES.slice(0, 10), n = 6000; let old = 0;
  for (let i = 0; i < n; i++) { const t = pickTreasure(have, random); old += have.includes(t) ? 1 : 0; }
  const odds = 10 / (10 + 3 * (TREASURES.length - 10)); assert.ok(Math.abs(old / n - odds) < .03, `one they have comes ${old} times of ${n}`);
  let mazes = 0;                                          // taking every one: it doesn't go on forever
  for (let g = 0; g < 200; g++) { const got = [], met = []; while (new Set(got).size < TREASURES.length) { const t = pickTreasure(got, random, met); got.push(t); met.push(t); } mazes += got.length / 4 / 200; }
  assert.ok(mazes < 12, `${mazes.toFixed(1)} mazes to find them all`);
});

test('the last treasures they need come up often, whichever they are', () => {
  const random = seeded(8), n = 4000;
  for (const need of [['lost crown'], ['red gem'], ['lost crown', 'big fish', 'old coin']]) {
    const have = TREASURES.filter(t => !need.includes(t)); let hit = 0;
    for (let i = 0; i < n; i++) hit += need.includes(pickTreasure(have, random, TREASURES.slice(3, 9))) ? 1 : 0;
    assert.ok(Math.abs(hit / n - 2 / 3) < .03, `${need} came ${hit} times of ${n}`);
  }
});

test('the same treasure never comes twice in a maze', () => {
  for (const have of [[], TREASURES.slice(0, 6), TREASURES]) {
    const random = seeded(have.length + 1), met = [];
    for (let i = 0; i < 3000; i++) { const t = pickTreasure(have, random, met); assert.ok(!met.slice(-6).includes(t), `${t} again after ${met.slice(-6)}`); met.push(t); }
  }
});

test('a path is only liked when the clue says we like that very thing, so it is never a right one', () => {
  assert.ok(onlyLiked('We like the cat. Go to the dog.', 'cat')); assert.ok(onlyLiked('Go to the dog. We like the red door.', 'red door'));
  for (const item of ['dog', 'red door', 'big cat']) assert.ok(!onlyLiked('We like the cat. Go to the dog.', item));
  assert.ok(!onlyLiked('We like the big cat. Go up.', 'cat')); assert.ok(!onlyLiked('We like the cat in the box. Go up.', 'cat'));
  let like = 0;
  for (const c of CLUES) { assert.ok(!onlyLiked(c.text, c.good), c.text); if (c.kind === 'like') { like++; assert.ok(onlyLiked(c.text, c.bad), c.text); } }
  assert.ok(like > 100);
});

test('there is a new word at every infinity tower up to the 25th, and each has something to show', () => {
  assert.equal(NEW.length, 24); assert.equal(new Set(NEW).size, 24);
  const shown = [...Object.keys(ART), ...Object.keys(OBJECTS)], doors = NEW.filter(w => !shown.includes(w)); assert.deepEqual(doors, ['black', 'pink', 'brown', 'white', 'orange', 'purple']);
  for (const w of NEW) assert.ok(CLUES.some(c => c.good === (doors.includes(w) ? w + ' door' : w)), w);
});

test('each new word turns up in nearly every maze, and is sometimes the way and sometimes not', () => {
  NEW.forEach((w, i) => {
    let mazes = new Set(), right = 0, wrong = 0; const random = seeded(i + 5), memory = newMemory();
    for (let m = 0; m < 150; m++) for (const d of drawChoices(15, 4, random)) {
      const c = chooseClue(INFINITY + 1 + i, Array.from({ length: d.exits }, (_, j) => ({ right: j === d.right, treasure: j === d.treasure })), memory, random);
      rest(memory, c.text); c.items.forEach((t, j) => { if (t.split(' ').includes(w)) { mazes.add(m); if (j === d.right) right++; else wrong++; } });
    }
    console.log(`${w}: in ${Math.round(mazes.size / 1.5)}% of mazes, ${((right + wrong) / 150).toFixed(1)} times each, right ${Math.round(100 * right / (right + wrong))}%`);
    assert.ok(mazes.size > 135, w); assert.ok(right > 20 && wrong > right, w);
  });
});
