// Sight-word clues. Knows nothing of the maze or the 3D: given which exits are right, it says what stands at
// each one and what the map reads. Riddles will be another file like this one.
//
// A thing is just its name: 'red door', 'cat', 'big cat', 'cat in the box', 'cave', 'up', 'down'.
import { levelOf } from './words.js';

const DOORS = ['red door', 'blue door', 'green door', 'yellow door'], BEASTS = ['cat', 'dog', 'pig', 'frog', 'owl'];
const WAYS = ['up', 'down'], isWay = t => WAYS.includes(t);
const beastOf = t => BEASTS.find(b => t.split(' ').includes(b));
// Both sizes come with "little", so the small one can be the answer as often as the big one
const levelFor = t => (/^(big|little) /.test(t) ? 3 : levelOf('the ' + t));
const THINGS = [...DOORS, ...BEASTS, ...WAYS, 'cave', ...BEASTS.flatMap(b => [`${b} in the box`, `big ${b}`, `little ${b}`])];

/** Can both be in one room without a name fitting two of them? "The cat" also fits a cat in a box. */
export function together(a, b) {
  if (a === b) return false;
  const beast = beastOf(a);
  return !beast || beast !== beastOf(b) || (/^(big|little) /.test(a) && /^(big|little) /.test(b));
}

/* ---- every clue there is, so each can be recorded ---- */
const say = s => s[0].toUpperCase() + s.slice(1) + '.';
const to = (t, verb = 'go') => (isWay(t) ? `${verb} ${t}` : `${verb} to the ${t}`);
// Always the same answer for the same words, and even over many
const flip = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return ((h ^ (h >>> 13)) & 1) === 1; };
const both = (key, a, b) => (flip(key) ? `${say(a)} ${say(b)}` : `${say(b)} ${say(a)}`);

function build() {
  const all = [], add = (kind, text, good, more = {}) => all.push({ kind, text, good, level: Math.max(levelOf(text), levelFor(good), ...[more.bad, more.gem].filter(Boolean).map(levelFor)), ...more });
  for (const a of THINGS) {
    add(isWay(a) ? 'way' : 'go', say(to(a)), a);
    if (!isWay(a)) add('go', say(to(a, 'run')), a);
    for (const b of THINGS) {
      if (!together(a, b)) continue;
      const k = `${a}/${b}/`, verb = flip(k + 'verb') ? 'run' : 'go';
      add('not', both(k + 'not', `do not ${to(b, verb)}`, to(a, verb)), a, { bad: b });
      add('gem', flip(k + 'gem') ? `${say(to(a))} ${say(`or ${to(b)} to get the gem`)}` : `${say(`${to(b)} to get the gem`)} ${say(`or ${to(a)}`)}`, a, { gem: b });
      if (isWay(b)) continue;                           // "Up is a trap" isn't how anyone talks
      add('bad', both(k + 'bad', `the ${b} is bad`, to(a, verb)), a, { bad: b });
      add('trap', both(k + 'trap', `the ${b} is a trap`, to(a)), a, { bad: b });
      if (!isWay(a)) add('left out', flip(k + 'out') ? `${say(`the ${b} is a trap`)} ${say(`the ${a} is not`)}` : `${say(`the ${a} is not a trap`)} ${say(`the ${b} is`)}`, a, { bad: b });
    }
  }
  // Left and right are about where a path is, not what stands there
  for (const [a, b] of [['left', 'right'], ['right', 'left']]) {
    add('side', say(`go ${a}`), a);
    add('side', `${say(`do not go ${b}`)} ${say(`go ${a}`)}`, a, { bad: b });
    add('side', `${say(`go ${a}`)} ${say(`do not go ${b}`)}`, a, { bad: b });
  }
  return all;
}
export const CLUES = build();
const byGood = new Map();
for (const c of CLUES) { if (!byGood.has(c.good)) byGood.set(c.good, []); byGood.get(c.good).push(c); }

/* ---- a room's things, chosen without knowing which is right ---- */
const shuffle = (a, random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function fillRoom(level, count, random = Math.random) {
  const pick = a => a[Math.floor(random() * a.length)], known = THINGS.filter(t => levelFor(t) <= level);
  const doors = known.filter(t => t.endsWith('door')), beasts = known.filter(t => BEASTS.includes(t)), items = [];
  const add = t => { if (items.length < count && items.every(i => together(i, t))) items.push(t); };
  // Look-alikes first, so one word is never enough
  const pairs = [() => shuffle(doors, random).slice(0, 2), () => shuffle(doors, random).slice(0, 2), () => WAYS];
  if (level >= 2) pairs.push(() => shuffle(beasts, random).slice(0, 2).map(b => `${b} in the box`));
  if (level >= 3) pairs.push(() => { const b = pick(beasts); return [`big ${b}`, `little ${b}`]; });
  for (const t of pick(pairs)()) add(t);
  if (count === 4 && random() < .6) for (const t of pick(pairs)()) add(t);
  const singles = [...beasts, ...beasts, ...doors, ...WAYS, ...known.filter(t => t === 'cave')];
  while (items.length < count) add(pick(singles));
  return shuffle(items, random);
}

/** Remembers what was read aloud, so it can rest before it comes up again. */
export const newMemory = () => ({ rested: [], kind: '' });
const REST = 40, WEIGHT = { go: .5, way: .7 };

/** exits: [{ right, treasure }], left to right. Returns { text, kind, items }, items in the same order. */
export function chooseClue(level, exits, memory, random = Math.random) {
  const right = exits.findIndex(e => e.right), gem = exits.findIndex(e => e.treasure), n = exits.length;
  const age = c => { const i = memory.rested.lastIndexOf(c.text); return i < 0 ? Infinity : memory.rested.length - i; };
  const canSay = (items, good, treasure) => byGood.get(items[good]).filter(c => c.level <= level && (treasure >= 0 ? c.gem === items[treasure] : !c.gem && (!c.bad || items.includes(c.bad))));
  // Level 1 has few clues and only one main kind, so there it only skips the last few
  const isFresh = c => (level === 1 ? age(c) > 2 : age(c) === Infinity && c.kind !== memory.kind);
  // Keep a set of things only if it would do whichever of them were right. Asking just about the right one
  // would make things that were right lately less likely to be right again, and that can be learned.
  const all = exits.map((_, i) => i), anyWay = items => all.every(a => (gem < 0 ? canSay(items, a, -1).some(isFresh) : all.every(b => a === b || canSay(items, a, b).some(isFresh))));
  let items = fillRoom(level, n, random);
  for (let tries = 0; tries < 60 && !anyWay(items); tries++) items = fillRoom(level, n, random);
  let fits = canSay(items, right, gem);
  if (level >= 4 && n === 3 && gem < 0 && right !== 1) fits = fits.concat(byGood.get(right ? 'right' : 'left'));
  const fresh = fits.filter(isFresh);
  if (fresh.length) fits = fresh;
  const kinds = [...new Set(fits.map(c => c.kind))];
  let at = random() * kinds.reduce((s, k) => s + (WEIGHT[k] ?? 1), 0), kind = kinds.at(-1);
  for (const k of kinds) if ((at -= WEIGHT[k] ?? 1) < 0) { kind = k; break; }
  fits = fits.filter(c => c.kind === kind);
  const clue = fits[Math.floor(random() * fits.length)];
  memory.kind = kind;
  return { text: clue.text, kind, items };
}
/** Call when a clue is read aloud. */
export function rest(memory, text) { memory.rested = [...memory.rested.filter(t => t !== text), text].slice(-REST); }
