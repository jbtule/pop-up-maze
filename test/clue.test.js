import test from 'node:test';
import assert from 'node:assert/strict';
import { CLUES, chooseClue, newMemory, rest } from '../js/clue.js';
import { levelOf } from '../js/words.js';
import { drawChoices, seeded } from '../js/maze.js';

// Reads a clue the way a player would, from its words alone: which paths does it send you down?
function read(text, items) {
  const find = name => {
    if (name === 'left') return [0];
    if (name === 'right') return [items.length - 1];
    const want = name.replace(/^the /, '');
    return items.flatMap((t, i) => (t === want || t.split(' in the ')[0] === want || t.replace(/^(big|little) /, '') === want ? [i] : []));
  };
  const go = new Set(), no = new Set(), gems = new Set(), named = [];
  const name = (s, set) => { const f = find(s); assert.equal(f.length, 1, `"${s}" fits ${f.length} of ${items}`); named.push(f[0]); set.add(f[0]); };
  let trapped = false;
  for (const s of text.toLowerCase().split('.').map(s => s.trim()).filter(Boolean)) {
    let m;
    if ((m = s.match(/^do not (?:go|run) (?:to )?(.+)$/))) name(m[1], no);
    else if ((m = s.match(/^(?:or )?go (?:to )?(.+) to get the gem$/))) { name(m[1], go); gems.add(named.at(-1)); }
    else if ((m = s.match(/^(?:or )?(?:go|run) (?:to )?(.+)$/))) name(m[1], go);
    else if ((m = s.match(/^(the .+) is not( a trap)?$/))) { assert.ok(m[2] || trapped); name(m[1], go); trapped = true; }
    else if ((m = s.match(/^(the .+) is( a trap| bad)?$/))) { assert.ok(m[2] || trapped); name(m[1], no); trapped = true; }
    else assert.fail(`can't read "${s}"`);
  }
  return { go: [...go].sort(), no: [...no], gems: [...gems], named };
}

function play(level, mazes, look) {
  const random = seeded(level * 99), memory = newMemory();
  for (let i = 0; i < mazes; i++) for (const d of drawChoices(15, 4, random)) {
    const exits = Array.from({ length: d.exits }, (_, i) => ({ right: i === d.right, treasure: i === d.treasure }));
    const c = chooseClue(level, exits, memory, random);
    look(c, d, memory);
    rest(memory, c.text);
  }
}

test('every clue uses only its level\'s words, and no two are the same', () => {
  for (const c of CLUES) { assert.ok(levelOf(c.text) <= c.level, c.text); assert.ok(c.level <= 4, c.text); }
  assert.equal(new Set(CLUES.map(c => c.text)).size, CLUES.length);
  assert.ok(!CLUES.some(c => /egg|crown/.test(c.good + c.bad)), 'treasure words are never path words');
});

for (const level of [1, 2, 3, 4]) test(`level ${level}: clues fit, and nothing but reading helps`, () => {
  const seen = {}, count = (k, won, chance) => { const s = seen[k] ??= [0, 0, 0]; s[0]++; s[1] += won; s[2] += chance; };
  const kinds = {}, order = [0, 0]; let last = '', repeats = 0, rooms = 0;
  play(level, 1500, (c, d, memory) => {
    const r = read(c.text, c.items), want = d.treasure < 0 ? [d.right] : [d.right, d.treasure].sort();
    assert.deepEqual(r.go, want, `${c.text} | ${c.items}`);
    assert.deepEqual(r.gems, d.treasure < 0 ? [] : [d.treasure]);
    assert.ok(new Set(r.named).size < d.exits, 'at least one path is not mentioned');
    assert.ok(levelOf(c.text) <= level);
    for (const t of c.items) assert.ok(levelOf('the ' + t) <= level, t);
    rooms++; kinds[c.kind] = (kinds[c.kind] || 0) + 1; repeats += c.kind === last && c.kind !== 'gem'; last = c.kind; // the maze plan spaces treasure
    if (r.no.length) order[r.go[0] === r.named.at(-1) ? 1 : 0]++;
    // Would someone who can't read do better by always going to one kind of thing?
    if (d.treasure < 0) c.items.forEach((t, i) => {
      const twin = c.items.some(o => o !== t && ((/door/.test(t) && /door/.test(o)) || (/box/.test(t) && /box/.test(o)) || (/^(up|down)$/.test(t) && /^(up|down)$/.test(o)) || (/^(big|little)/.test(t) && /^(big|little)/.test(o))));
      for (const k of [t, twin ? 'one of a pair' : 'one of a kind']) count(k, i === d.right, 1 / d.exits);
    });
  });
  for (const [k, [n, won, chance]] of Object.entries(seen)) {
    const off = Math.abs(won - chance) / Math.sqrt(chance * (1 - chance / n));
    assert.ok(off < 4.5, `${k} is right ${won} times of ${n}, not about ${chance.toFixed(0)}`);
  }
  if (level > 1) {
    assert.equal(repeats, 0, 'never the same kind twice in a row');
    assert.ok(Math.abs(order[1] / (order[0] + order[1]) - .5) < .06, `the last thing named is right ${order[1]} times, not ${order[0]}`);
  }
  console.log(`level ${level}:`, Object.entries(kinds).map(([k, v]) => `${k} ${Math.round(v / rooms * 100)}%`).join(', '), `| ${CLUES.filter(c => c.level <= level).length} clues`);
});

test('a clue read aloud rests before it comes up again', () => {
  for (const level of [2, 3, 4]) {
    let back = 0, rooms = 0;
    play(level, 200, (c, d, memory) => { rooms++; back += memory.rested.slice(-20).includes(c.text); });
    assert.ok(back / rooms < .01, `level ${level}: ${back} of ${rooms} came back within 20 rooms`);
  }
});
