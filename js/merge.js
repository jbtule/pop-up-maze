// Combines two copies of one player's save, so they can play on more than one device. No DOM and no network here. Patterned
// on sumgeon's js/merge.js.
//
//   toRecord(data, base, me)   what a device has saved, by key → a record. base: the last record it merged, or null; me: its id
//   merge(a, b)                two records → one. The order doesn't matter, and merging the same one twice changes nothing
//   fromRecord(rec, data)      a record → what the device should save. data: what it has now
//
// The game keeps plain totals (three red gems). A record keeps each device's own share of every count ({ a: 2, b: 1 }), so two
// copies combine by taking each device's larger share, and nothing is counted twice. A device's share is its total less what
// the others had in the record it merged last.
//
// How each saved thing combines:
//   home      a count for each treasure: all of it from every device
//   atlas     every map from both. A map's text is its own id
//   gifts     every gift from both. They only ever get one of each, so its sign is its id. Where it stands: the latest move wins
//   stickers  every one from both, earned when it was first. Seen on one device is seen
//   words     the larger. Only older versions use it (js/store.js)
//   egg       the furthest along, and witch
//   level     the latest change wins. Between two that were never changed since linking, the harder
//   memory    clues that were read aloud rest on every device, the latest 40
//   tally     counts, like home. The latest 50 clues are the latest from any device
// "Latest" for a change is a counter, one more than any in the base, and never a device's clock, which may be wrong. So nothing
// they've earned can be lost by syncing, and only a level or where a rug lies can be overruled.
//
// Not here: the maze they're in, and what goes with it (LOCAL_KEYS). Names stay on the device, and aren't in a player's save at all.

import { openTally } from './tally.js';

/** A record's format. A device that meets a newer one than it knows leaves it alone until it has the new version of the game,
    since saving it back would drop what it doesn't know. So a new kind of thing in a record needs a new number. */
export const RECORD_VERSION = 5;                           // 2: egg. 3: the infinity tower, a level and maps that older ones don't know. 4: fish, in a bag, a map or at home. 5: witch
export const SYNCED_KEYS = ['home', 'atlas', 'gifts', 'stickers', 'words', 'level', 'memory', 'tally', 'egg', 'witch'];
//   hatches              whether a maze has been finished here since they last looked at the egg
//   calls                the same, since they saw all the wands
//   met                  the cats they've seen in the cottage here
//   day                  the next maze here is a sunlit one
//   run, traps, lately   the maze this device is in, and how it's going
//   maps                 from before maps were packed small, and only if one can't be
//   link, syncBase       this device's side of syncing (js/linked.js)
export const LOCAL_KEYS = ['hatches', 'calls', 'met', 'day', 'run', 'traps', 'lately', 'maps', 'link', 'syncBase'];

const RESTING = 40, LAST = 50;                           // as many as js/clue.js and js/tally.js keep
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), arr = v => (Array.isArray(v) ? v : []);
const num = v => (Number.isFinite(v) && v > 0 ? v : 0), whole = v => Math.floor(num(v));
const keys = (...all) => [...new Set(all.flatMap(o => Object.keys(obj(o))))].sort();
const set = (...lists) => [...new Set(lists.flatMap(arr))].filter(v => typeof v === 'string').sort();
const from = (names, f) => Object.fromEntries(names.map(k => [k, f(k)]).filter(([, v]) => v !== undefined));
const some = o => (Object.keys(o).length ? o : undefined);
/** The same text for the same value, whatever order its keys were written in. */
export const canon = v => JSON.stringify(v, (_, o) => (o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]])) : o));

/* ---- counts: { device: its share } ---- */
const sum = c => Object.values(obj(c)).reduce((n, v) => n + num(v), 0);
function share(total, base, me) {
  const out = from(keys(base).filter(d => d !== me), d => num(base[d]) || undefined), mine = Math.max(num(total) - sum(out), num(obj(base)[me]));
  if (mine) out[me] = mine;                              // its own share never shrinks, whatever happened to the total
  return some(out);
}
const larger = (a, b) => some(from(keys(a, b), d => Math.max(num(obj(a)[d]), num(obj(b)[d])) || undefined));
const shares = (totals, base, me) => from(keys(totals, base), k => share(obj(totals)[k], obj(base)[k], me));
const largerOf = (a, b) => from(keys(a, b), k => larger(obj(a)[k], obj(b)[k]));
const totals = counts => from(keys(counts), k => sum(counts[k]) || undefined);

/* ---- changes: { v: value, r: [counter, device] } ---- */
function change(value, base, next, me) { return base && canon(base.v) === canon(value) ? base : { v: value, r: [next, me] }; }
/* prefer: which of two values to keep when neither was changed after the other */
function latest(a, b, prefer = () => 0) {
  if (!a || !b) return a ?? b;
  const by = a.r[0] - b.r[0] || prefer(a.v, b.v) || (a.r[1] < b.r[1] ? -1 : a.r[1] > b.r[1] ? 1 : 0) || (canon(a.v) < canon(b.v) ? -1 : 1);
  return by > 0 ? a : b;
}
const harder = (a, b) => a - b, placed = (a, b) => !!a - !!b;
const earliest = (a, b) => (num(a) && num(b) ? Math.min(a, b) : num(a) || num(b));

/* ---- clues at rest: { text: number }, the later the larger ---- */
const byNumber = ([a, i], [b, j]) => i - j || (a < b ? -1 : a > b ? 1 : 0);
const resting = all => Object.fromEntries(Object.entries(all).sort(byNumber).slice(-RESTING).sort(([a], [b]) => (a < b ? -1 : 1)));
function numbered(texts, base) {                         // those still in the base's order keep their numbers, and the rest came after
  const out = {}; let top = Math.max(0, ...Object.values(base)), last = ['', 0], fresh = false;
  for (const t of texts) {
    if (!fresh && (!(t in base) || byNumber([t, base[t]], last) < 0)) fresh = true;
    out[t] = fresh ? ++top : base[t]; last = [t, out[t]];
  }
  return resting({ ...from(keys(base), t => (t in out ? undefined : base[t])), ...out });
}

/* ---- the reading counts. Luck is a sum of thirds and quarters, so it's kept in twelfths: whole numbers add up exactly ---- */
const three = t => ({ clues: whole(arr(t)[0]), right: whole(arr(t)[1]), luck: Math.round(num(arr(t)[2]) * 12) }), back = t => [num(t.clues), num(t.right), num(t.luck) / 12];
const lastOnes = (...lists) => [...new Map(lists.flatMap(arr).map(v => [canon(v), v])).values()].sort((a, b) => a[2] - b[2] || (canon(a) < canon(b) ? -1 : 1)).slice(-LAST);
function tallyRecord(t, base, me) {
  return {
    since: earliest(t.since, base.since), all: shares(three(t.all), base.all, me), kinds: from(keys(t.kinds, base.kinds), k => shares(three(obj(t.kinds)[k]), obj(base.kinds)[k], me)),
    mixed: shares(t.mixed, base.mixed, me), days: shares(t.days, base.days, me), wrong: shares({ named: t.named, other: t.other }, base.wrong, me), last: lastOnes(t.last, base.last),
  };
}
const mergeTally = (a, b) => ({
  since: earliest(a.since, b.since), all: largerOf(a.all, b.all), kinds: from(keys(a.kinds, b.kinds), k => largerOf(obj(a.kinds)[k], obj(b.kinds)[k])),
  mixed: largerOf(a.mixed, b.mixed), days: largerOf(a.days, b.days), wrong: largerOf(a.wrong, b.wrong), last: lastOnes(a.last, b.last),
});
const tallyBack = t => ({
  since: num(t.since) || null, all: back(totals(t.all)), kinds: from(keys(t.kinds), k => back(totals(t.kinds[k]))), last: arr(t.last),
  mixed: totals(t.mixed), named: sum(obj(t.wrong).named), other: sum(obj(t.wrong).other), days: totals(t.days),
});

/* ---- a whole player ---- */
const count = names => arr(names).reduce((n, name) => { if (typeof name === 'string') n[name] = (n[name] ?? 0) + 1; return n; }, {});
const spotOf = g => (Number.isFinite(g.x) && Number.isFinite(g.y) ? [g.x, g.y] : null);

export function toRecord(data, base, me) {
  const d = obj(data), b = obj(base), gifts = Object.fromEntries(arr(d.gifts).filter(g => typeof g?.sign === 'string').map(g => [g.sign, spotOf(g)]));
  const stickers = Object.fromEntries(arr(d.stickers).filter(s => typeof s?.id === 'string').map(s => [s.id, { at: num(s.at), seen: !!s.seen }]));
  const next = base ? 1 + Math.max(0, ...[b.level, ...Object.values(obj(b.gifts))].map(c => num(c?.r[0]))) : 0;
  return {
    v: RECORD_VERSION,
    home: shares(count(d.home), b.home, me), atlas: set(d.atlas, b.atlas), words: Math.max(whole(d.words), num(b.words)), egg: Math.max(whole(d.egg), num(b.egg)), witch: Math.max(whole(d.witch), num(b.witch)),
    level: change(Math.max(1, whole(d.level)), b.level, next, me),
    gifts: from(keys(gifts, b.gifts), sign => (sign in gifts ? change(gifts[sign], obj(b.gifts)[sign], next, me) : b.gifts[sign])),
    stickers: mergeStickers(stickers, b.stickers), resting: numbered(arr(obj(d.memory).rested).filter(t => typeof t === 'string'), obj(b.resting)),
    tally: tallyRecord(openTally(d.tally), obj(b.tally), me),
  };
}
const mergeStickers = (a, b) => from(keys(a, b), id => { const x = obj(obj(a)[id]), y = obj(obj(b)[id]); return { at: earliest(x.at, y.at), seen: !!(x.seen || y.seen) }; });

export function merge(a, b) {
  if (!a || !b) return a ?? b;
  return {
    v: RECORD_VERSION,
    home: largerOf(a.home, b.home), atlas: set(a.atlas, b.atlas), words: Math.max(num(a.words), num(b.words)), egg: Math.max(num(a.egg), num(b.egg)), witch: Math.max(num(a.witch), num(b.witch)), level: latest(a.level, b.level, harder),
    gifts: from(keys(a.gifts, b.gifts), sign => latest(obj(a.gifts)[sign], obj(b.gifts)[sign], placed)), stickers: mergeStickers(a.stickers, b.stickers),
    resting: resting(from(keys(a.resting, b.resting), t => Math.max(num(obj(a.resting)[t]), num(obj(b.resting)[t])))),
    tally: mergeTally(obj(a.tally), obj(b.tally)),
  };
}

/** Only SYNCED_KEYS, and lately when the level changed: how it went at another level says nothing about this one. */
export function fromRecord(rec, data) {
  const d = obj(data), left = totals(rec.home), had = arr(d.home).filter(t => left[t] > 0 && left[t]--), level = rec.level.v;
  const mine = arr(d.gifts).map(g => g?.sign).filter((s, i, all) => s in obj(rec.gifts) && all.indexOf(s) === i);
  return {
    home: [...had, ...keys(left).flatMap(t => Array(left[t]).fill(t))], atlas: rec.atlas, words: rec.words, egg: num(rec.egg), witch: num(rec.witch), level,
    gifts: [...mine, ...keys(rec.gifts).filter(s => !mine.includes(s))].map(sign => { const at = rec.gifts[sign].v; return { sign, ...(at && { x: at[0], y: at[1] }) }; }),
    stickers: Object.entries(rec.stickers).sort(([, a], [, b]) => a.at - b.at).map(([id, s]) => ({ id, seen: s.seen, ...(s.at && { at: s.at }) })),
    memory: { ...obj(d.memory), rested: Object.entries(rec.resting).sort(byNumber).map(([t]) => t) }, tally: tallyBack(rec.tally),
    ...(Math.max(1, whole(d.level)) !== level && { lately: [] }),
  };
}
