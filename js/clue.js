// Sight-word clues. Knows nothing of the maze or the 3D: given which exits are right, it says what stands at
// each one and what the map reads. Riddles will be another file like this one.
//
// A thing is just its name: 'red door', 'cat', 'big cat', 'cat in the box', 'cave', 'up', 'down'.
//
//   Level 1  one short sentence, naming one place, and it's right
//   Level 2  longer, and also names a place that isn't the way: "The pig said to go up."
//   Level 3  warnings and traps
//   Level 4  the longest: "The cat is a trap. The dog is not."
//   After that, the same clues with new things in them, one at a time (NEW in js/words.js)
//
// A clue is made of whole sentences. SENTENCES has every one the game can say, so each can be recorded.
import { INFINITY, levelOf, wordsOf } from './words.js';
import { TREASURES } from './treasure.js';

const DOORS = ['red door', 'blue door', 'green door', 'yellow door', 'black door', 'pink door', 'brown door', 'white door', 'orange door', 'purple door'], SIZED = ['cat', 'dog', 'pig', 'frog', 'owl'], BEASTS = [...SIZED, 'bat', 'hen', 'fox', 'bug', 'duck', 'crab', 'cow', 'goat', 'snake', 'skunk'];
const OBJECTS = ['hat', 'log', 'bus', 'web', 'tent', 'drum', 'ship', 'cake'];          // js/objects.js
const WAYS = ['up', 'down'], isWay = t => WAYS.includes(t);
const beastOf = t => BEASTS.find(b => t.split(' ').includes(b));
const levelFor = t => levelOf('the ' + t);
const THINGS = [...DOORS, ...BEASTS, ...WAYS, 'cave', ...OBJECTS, ...SIZED.flatMap(b => [`${b} in the box`, `big ${b}`, `little ${b}`])];
const LONGEST = [7, 10, 13, Infinity];                    // words in an ordinary clue, by level
const FROM = { said: 2, saw: 2, like: 2, not: 3, bad: 3, trap: 3, 'left out': 4, side: 4 };

/** Can both be in one room without a name fitting two of them? "The cat" also fits a cat in a box. */
export function together(a, b) {
  if (a === b) return false;
  const beast = beastOf(a);
  return !beast || beast !== beastOf(b) || (/^(big|little) /.test(a) && /^(big|little) /.test(b));
}

/* ---- every ordinary clue ---- */
const say = s => s[0].toUpperCase() + s.slice(1) + '.';
const to = (t, verb = 'go') => (isWay(t) ? `${verb} ${t}` : `${verb} to the ${t}`);
// Always the same pick for the same words, and even over many
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return (h ^ (h >>> 13)) >>> 0; };
const flip = s => hash(s) % 2 === 1;
const both = (key, a, b) => (flip(key) ? [say(a), say(b)] : [say(b), say(a)]);

function build() {
  const all = [];
  // form: the shape of the sentence, which never comes twice in a row
  const add = (kind, form, sentences, good, bad) => {
    const text = sentences.join(' '), long = LONGEST.findIndex(n => wordsOf(text).length <= n) + 1;
    all.push({ kind, form, sentences, text, good, bad, level: Math.max(levelOf(text), long, FROM[kind] ?? 1, ...[good, bad].filter(t => THINGS.includes(t)).map(levelFor)) });
  };
  for (const a of THINGS) {
    const kind = isWay(a) ? 'way' : 'go', forms = {
      go: to(a), can: `we can ${to(a)}`, have: `you have to ${to(a)}`, want: `we want to ${to(a)}`,
      come: isWay(a) ? `come ${a} with me` : `come with me to the ${a}`,
      ...(isWay(a) ? { jump: `we can jump ${a}`, look: `look ${a} and go ${a}` } : { jump: `jump to the ${a}`, look: `look for the ${a}`, see: `go and see the ${a}`, run: to(a, 'run') }),
      ...(beastOf(a) ? { play: `play with the ${a}` } : {}),
    };
    for (const [form, s] of Object.entries(forms)) add(kind, form, [say(s)], a);

    // Two things named, and only the whole clue says which. Each kind comes both ways round, or the last
    // thing named would always be the one.
    for (const b of THINGS) {
      if (!together(a, b)) continue;
      const k = `${a}/${b}/`, verb = flip(k + 'verb') ? 'run' : 'go', my = flip(k + 'my') ? 'my' : 'the';
      const add2 = (kind, sentences) => add(kind, kind, sentences, a, b);
      if (beastOf(b)) {
        add2('said', [flip(k + 'said') ? say(`${my} ${b} said to ${to(a)}`) : `“${say(to(a)).slice(0, -1)},” said ${my} ${b}.`]);
        add2('saw', both(k + 'saw', `${my} ${b} saw ${flip(k + 'me') ? 'me' : 'you'}`, to(a)));
      }
      if (!isWay(b)) add2('like', both(k + 'like', `we like the ${b}`, to(a)));
      add2('not', both(k + 'not', `do not ${to(b, verb)}`, to(a, verb)));
      if (isWay(b)) continue;                           // "Up is a trap" isn't how anyone talks
      add2('bad', both(k + 'bad', `the ${b} is bad`, to(a, verb)));
      add2('trap', both(k + 'trap', `the ${b} is a trap`, to(a)));
      if (!isWay(a)) add2('left out', leftOut(a, b, flip(k + 'out')));
    }
  }
  // Left and right are about where a path is, not what stands there
  for (const [a, b] of [['left', 'right'], ['right', 'left']]) {
    add('side', 'side', [say(`go ${a}`)], a);
    add('side', 'side', [say(`do not go ${b}`), say(`go ${a}`)], a, b);
    add('side', 'side', [say(`go ${a}`), say(`do not go ${b}`)], a, b);
  }
  return all;
}
const leftOut = (a, b, first) => (first ? [say(`the ${b} is a trap`), say(`the ${a} is not`)] : [say(`the ${a} is not a trap`), say(`the ${b} is`)]);

export const CLUES = build();
const byGood = new Map();
for (const c of CLUES) { if (!byGood.has(c.good)) byGood.set(c.good, []); byGood.get(c.good).push(c); }

/* ---- treasure clues: two right places, and the same treasures at every level ---- */
const shuffle = (a, random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const has = (b, treasure) => say(isWay(b) ? `the ${treasure} is ${b}` : `the ${b} has the ${treasure}`);

/** a just goes on, b has the treasure, others are the wrong things. One of those is never mentioned. */
export function treasureClue(level, a, b, others, treasure, random = Math.random) {
  const pick = list => list[Math.floor(random() * list.length)], easy = shuffle([[say(to(a))], [has(b, treasure)]], random).flat();
  if (level === 1) return easy;
  const c = pick(others.filter(t => !isWay(t)));
  if (level >= 4 && c && !isWay(a)) return shuffle([leftOut(a, c, random() < .5), [has(b, treasure)]], random).flat();
  const or = pick([[say(to(a)), say(`or ${to(b)} for the ${treasure}`)], [say(`${to(b)} for the ${treasure}`), say(`or ${to(a)}`)]]);
  if (level === 2) return c ? shuffle([[say(pick([`we like the ${c}`, ...(beastOf(c) ? [`the ${c} saw me`, `my ${c} saw you`] : [])]))], or], random).flat() : or;
  const no = pick(c ? [`the ${c} is a trap`, `the ${c} is bad`, `do not go to the ${c}`] : others.map(t => `do not ${to(t)}`));
  return shuffle([[say(no)], or], random).flat();
}

/** Every sentence the game can say, for recording. */
export function allSentences() {
  const out = new Set(CLUES.flatMap(c => c.sentences)), things = THINGS.filter(t => !t.endsWith('box') && levelFor(t) <= INFINITY);
  for (const t of things) {
    out.add(say(`or ${to(t)}`));
    if (beastOf(t)) { out.add(say(`the ${t} saw me`)); out.add(say(`my ${t} saw you`)); }
    if (!isWay(t)) for (const s of [`we like the ${t}`, `the ${t} is bad`, `the ${t} is a trap`, `the ${t} is not a trap`, `the ${t} is`, `the ${t} is not`]) out.add(say(s));
    out.add(say(`do not ${to(t)}`));
    for (const x of TREASURES) { out.add(has(t, x)); out.add(say(`${to(t)} for the ${x}`)); out.add(say(`or ${to(t)} for the ${x}`)); }
  }
  return out;
}

/* ---- a room's things, chosen without knowing which is right ---- */
/** lately: things to leave out, as they were right not long ago. */
export function fillRoom(level, count, random = Math.random, boxes = true, lately = []) {
  const pick = a => a[Math.floor(random() * a.length)], known = THINGS.filter(t => levelFor(t) <= level && !lately.includes(t));
  const doors = known.filter(t => t.endsWith('door')), beasts = known.filter(t => BEASTS.includes(t)), objects = known.filter(t => OBJECTS.includes(t)), items = [];
  const add = t => { if (items.length < count && items.every(i => together(i, t))) items.push(t); };
  // Look-alikes first, so one word is rarely enough
  const sizes = SIZED.filter(b => known.includes(`big ${b}`) && known.includes(`little ${b}`)), boxed = known.filter(t => t.endsWith('box')), ways = WAYS.filter(t => known.includes(t)), pairs = [];
  if (doors.length > 1) pairs.push(...Array(level >= 2 ? 2 : 1).fill(() => shuffle(doors, random).slice(0, 2)));
  if (ways.length > 1) pairs.push(() => ways);
  if (sizes.length) pairs.push(() => { const b = pick(sizes); return [`big ${b}`, `little ${b}`]; });
  if (boxes && boxed.length > 1) pairs.push(() => shuffle(boxed, random).slice(0, 2));
  for (const t of pick(pairs)()) add(t);
  if (count === 4 && random() < .6) for (const t of pick(pairs)()) add(t);
  const newest = level > INFINITY ? [...beasts, ...objects, ...doors].filter(t => levelFor(t) === level) : [], plain = [...beasts, ...beasts, ...objects, ...objects, ...doors, ...ways, ...known.filter(t => t === 'cave')];
  const singles = [...plain, ...Array(Math.max(5, Math.round(plain.length / 3))).fill(newest).flat()];   // so a new word isn't missed, however many there are
  while (items.length < count) add(pick(singles));
  return shuffle(items, random);
}

/** Remembers what was read aloud, so it can rest before it comes up again. lately: the last few things that were right. They're
    left out of the next rooms altogether. If they were there but never right, that would be a way to rule out a path. */
export const newMemory = () => ({ rested: [], form: '', lately: [] });
const REST = 40, AGAIN = 3;                              // there are only 7 plain things at level 1, and a room needs up to 4

/** exits: [{ right, treasure }], left to right. Returns { text, kind, items }, items in the same order. */
export function chooseClue(level, exits, memory, random = Math.random, treasure = TREASURES[0]) {
  const right = exits.findIndex(e => e.right), gem = exits.findIndex(e => e.treasure), n = exits.length, lately = memory.lately;
  const wasRight = (...things) => { memory.lately = [...lately, ...things].slice(-AGAIN); };
  if (gem >= 0) {
    // Without boxes or the newest words: three things and a treasure are plenty to read
    const items = fillRoom(Math.min(level, INFINITY), n, random, false, lately), others = items.filter((_, i) => i !== right && i !== gem);
    memory.form = 'gem'; wasRight(items[right], items[gem]);
    return { text: treasureClue(level, items[right], items[gem], others, treasure, random).join(' '), kind: 'gem', items, treasure };
  }
  const canSay = (items, good) => byGood.get(items[good]).filter(c => c.level <= level && (!c.bad || items.includes(c.bad)));
  const isFresh = c => !memory.rested.includes(c.text) && c.form !== memory.form;
  // Keep a set of things only if it would do whichever of them were right. Asking just about the right one
  // would make things that were right lately less likely to be right again, and that can be learned.
  const anyWay = items => items.every((_, i) => canSay(items, i).some(isFresh));
  let items = fillRoom(level, n, random, true, lately);
  for (let tries = 0; tries < 60 && !anyWay(items); tries++) items = fillRoom(level, n, random, true, lately);
  let fits = canSay(items, right);
  if (level >= 4 && n === 3 && right !== 1) fits = fits.concat(byGood.get(right ? 'right' : 'left'));
  const fresh = fits.filter(isFresh);
  if (fresh.length) fits = fresh;
  // The short level 1 clues get rarer as longer ones come in
  const kinds = [...new Set(fits.map(c => c.kind))], weight = k => (k === 'go' || k === 'way' ? .5 : FROM[k] === level ? 1.5 : 1);
  let at = random() * kinds.reduce((s, k) => s + weight(k), 0), kind = kinds.at(-1);
  for (const k of kinds) if ((at -= weight(k)) < 0) { kind = k; break; }
  fits = fits.filter(c => c.kind === kind);
  const clue = fits[Math.floor(random() * fits.length)];
  memory.form = clue.form; wasRight(items[right]);
  return { text: clue.text, kind, form: clue.form, items };
}
/** Call when a clue is read aloud. */
/** Whether a path is only the one the clue says we like. Liking it doesn't make it the way. */
export const onlyLiked = (text, item) => text.toLowerCase().includes(`we like the ${item}.`);
export function rest(memory, text) { memory.rested = [...memory.rested.filter(t => t !== text), text].slice(-REST); }
