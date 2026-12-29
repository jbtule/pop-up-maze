// How a player's reading is going, for the Stats page (js/stats.js): counts only, never which clues. It's kept as they pick,
// since nothing else remembers a pick. No DOM and no storage here: js/progress.js saves it.
//
//   since   when counting began
//   all     [clues, right, luck]. luck: how many a guesser would get, a third for each room with three paths and so on
//   kinds   the same three for each kind of clue (js/clue.js)
//   last    the latest clues, oldest first: [1 or 0, paths for each right one, when], so two devices' can be put in order (js/merge.js)
//   mixed   'red>blue': the clue said red, and they went to the blue one
//   named   wrong paths that were to something else the clue named: "We like the pig. Go to the cat."
//   other   the rest of the wrong ones
//   days    how many clues on each day they played
import { starred } from './atlas.js';
import { wordsOf } from './words.js';

const LAST = 50, WAYS = ['up', 'down'];
const num = (v, most = 1e9) => (Number.isFinite(v) && v >= 0 ? Math.min(v, most) : 0);
const three = v => (Array.isArray(v) ? [num(v[0]), num(v[1]), num(v[2])] : [0, 0, 0]);
const plain = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
export const dayOf = when => { const d = new Date(when), two = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };

/** Whatever was saved, made safe to count on. */
export function openTally(saved) {
  const s = plain(saved), counts = v => Object.fromEntries(Object.entries(plain(v)).filter(([, n]) => num(n)).map(([k, n]) => [k, num(n)]));
  return {
    since: num(s.since, 1e15) || null, all: three(s.all), kinds: Object.fromEntries(Object.entries(plain(s.kinds)).map(([k, v]) => [k, three(v)])),
    last: (Array.isArray(s.last) ? s.last : []).filter(v => Array.isArray(v) && (v[0] === 0 || v[0] === 1) && v[1] >= 1).slice(-LAST).map((v, i) => [v[0], v[1], num(v[2], 1e15) || i + 1]),
    mixed: counts(s.mixed), named: num(s.named), other: num(s.other), days: counts(s.days),
  };
}

/** Two things that differ by one word: ['red', 'blue'] for the red door and the blue door. Otherwise null. */
export function differ(asked, picked) {
  const a = asked.split(' '), b = picked.split(' '), at = a.flatMap((w, i) => (w === b[i] ? [] : [i]));
  if (a.length !== b.length || at.length !== 1 || WAYS.includes(asked) !== WAYS.includes(picked)) return null;
  return [a[at[0]], b[at[0]]];
}
const names = (text, item) => ` ${wordsOf(text).join(' ')} `.includes(` ${item} `);

/** They picked path i. clue: { text, kind, items }. exits: [{ right, treasure }]. Changes the tally. */
export function note(tally, clue, exits, i, now = Date.now()) {
  const good = exits.flatMap((e, j) => (e.right || e.treasure ? [j] : [])), right = good.includes(i), luck = good.length / exits.length;
  const add = t => { t[0]++; t[1] += right ? 1 : 0; t[2] += luck; };
  tally.since ??= now;
  add(tally.all); add(tally.kinds[clue.kind] ??= [0, 0, 0]);
  tally.last = [...tally.last, [right ? 1 : 0, exits.length / good.length, now]].slice(-LAST);
  const day = dayOf(now); tally.days[day] = (tally.days[day] ?? 0) + 1;
  if (right) return tally;
  let two = null;
  if (clue.kind === 'side') { if (Math.abs(i - good[0]) === exits.length - 1) two = i ? ['left', 'right'] : ['right', 'left']; }
  else if (names(clue.text, clue.items[i])) { tally.named++; return tally; }
  else for (const j of good) two ??= differ(clue.items[j], clue.items[i]);
  if (two) tally.mixed[two.join('>')] = (tally.mixed[two.join('>')] ?? 0) + 1; else tally.other++;
  return tally;
}

/* ---- what the page says ---- */
/** Is it more than luck? list: [right, paths for each right one]. enough: whether it says anything yet; better: they get
    clearly more than a guesser would, by twice the usual spread of guessing. */
export function reading(list) {
  const p = list.map(v => 1 / v[1]), luck = p.reduce((a, b) => a + b, 0), right = list.reduce((a, v) => a + v[0], 0);
  return { clues: list.length, right, luck, enough: list.length >= 10, better: right - luck > 2 * Math.sqrt(p.reduce((a, b) => a + b * (1 - b), 0)) };
}
/* The kinds of clue as the page groups them, with one to show what's meant. */
const GROUPS = [
  ['Just the way', 'Go to the red door.', ['go', 'way']], ['Someone else is in it', 'The pig said to go up.', ['said', 'saw']],
  ['What we like', 'We like the pig. Go to the cat.', ['like']], ['What not to do', 'Do not go to the cat. Go to the pig.', ['not']],
  ['Warnings', 'The cat is a trap. Go to the pig.', ['bad', 'trap']], ['The rest left out', 'The cat is a trap. The dog is not.', ['left out']],
  ['Left and right', 'Do not go right. Go left.', ['side']], ['Treasure', 'Go up. The pig has the red gem.', ['gem']],
];
/** Only the kinds they've met: [{ name, like, clues, right, luck }]. */
export const byKind = tally => GROUPS.map(([name, like, kinds]) => { const [clues, right, luck] = kinds.map(k => tally.kinds[k] ?? [0, 0, 0]).reduce((a, b) => a.map((n, i) => n + b[i])); return { name, like, clues, right, luck }; }).filter(g => g.clues);
/** The commonest first: [{ said, picked, times }]. */
export const mixUps = (tally, most = 8) => Object.entries(tally.mixed).map(([k, times]) => { const [said, picked] = k.split('>'); return { said, picked, times }; }).sort((a, b) => b.times - a.times || (a.said < b.said ? -1 : 1)).slice(0, most);
/** The last four weeks, from a Sunday: [{ at, day, played, later }]. maps count too, since they're from before there was a tally. */
export function calendar(tally, maps, now = Date.now()) {
  const played = new Set([...Object.keys(tally.days), ...maps.filter(m => m.at).map(m => dayOf(m.at))]), t = new Date(now), today = dayOf(now);
  const cells = Array.from({ length: 28 }, (_, i) => { const at = new Date(t.getFullYear(), t.getMonth(), t.getDate() - t.getDay() - 21 + i), day = dayOf(at); return { at, day, played: played.has(day), today: day === today, later: day > today }; });
  return { cells, lately: cells.filter(c => c.played && !c.later).length, ever: played.size };
}
/** Finished mazes at each level they've finished one at, and at the one they're on now: [{ level, done, clean }]. clean: without giving up a treasure. */
export const mazes = (maps, now) => [...new Set([...maps.map(m => m.level), ...(now ? [now] : [])])].sort().map(level => { const at = maps.filter(m => m.level === level); return { level, done: at.length, clean: at.filter(m => starred(m)).length }; });
