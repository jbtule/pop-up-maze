// Saved data: this device's players, and what each of them has done. Patterned on sumgeon's js/store.js.
// No DOM: `ls` is localStorage, or a stand-in (memoryStorage). Every access is wrapped, since storage can be missing or
// full (private browsing) and the game must still run.
//
//   pop-up-maze:         the device's own: profiles [{ id, name, color }], profile (who's playing), device (its id for syncing),
//                        syncHold (when syncing may start again), homeHint ('later': they don't want the Home Screen suggestion)
//   pop-up-maze:@<id>:   one player's own: OWN_KEYS
//
// Names belong to the device and are never sent anywhere.
export const DEVICE = 'pop-up-maze:';
/** Everything saved for a player. Add new keys here (any other key throws), so removing a player can't miss one. */
//   level    which sentences and words their clues use
//   lately   how their last few clues went, 1 for a trap (js/progress.js)
//   words    from when treasures came in one at a time, for a linked device that still has that version
//   memory   the clues that are resting (js/clue.js)
//   home     the treasure they've brought back, never taken away
//   atlas    every maze they've finished, never taken away (js/atlas.js)
//   maps     the same from before they were packed small: moved to atlas when they're opened
//   stickers the ones in their book, never taken away: [{ id, seen, at }] (js/stickers.js). seen: they've opened the book since. at: when
//   traps    wrong paths since they last finished a maze
//   gifts    what the enchantress gave them, never taken away: [{ sign, x, y }] (js/gifts.js), with
//            where in the cottage it is once they've moved it
//   tally    how their reading is going, as counts, for the Stats page (js/tally.js)
//   run      the maze they're in (js/progress.js)
//   link     the key they share with their other devices, and when they last synced: { key, at } (js/linked.js)
//   egg      how far the dragon egg has got, and hatches: another maze has been finished since they last looked (js/dragon.js)
//   witch    whether the witch has been for her wand, and calls: another maze has been finished since they saw all three (js/witches.js)
//   met      the cats who had moved in when they last looked (js/cat.js)
//   day      the clock has been tapped, and the maze it brings the day to isn't finished yet
//   syncBase the last record synced here (js/sync.js)
export const OWN_KEYS = ['level', 'lately', 'words', 'memory', 'home', 'atlas', 'maps', 'stickers', 'traps', 'gifts', 'tally', 'egg', 'hatches', 'witch', 'calls', 'met', 'day', 'run', 'link', 'syncBase'];
export const COLORS = ['#7b5bb5', '#2f8f83', '#c2574a', '#3d74b8', '#b9812a', '#4f8a45'], NAME = 24;

/** Stands in for localStorage: lasts until the page closes. */
export function memoryStorage() {
  const m = new Map();
  return { getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, key: i => [...m.keys()][i] ?? null, get length() { return m.size; } };
}

export function openStore(ls) {
  const read = (k, or) => { try { const v = ls.getItem(k); return v === null ? or : JSON.parse(v) ?? or; } catch { return or; } };
  const write = (k, v) => { try { ls.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const drop = k => { try { ls.removeItem(k); } catch { /* nothing was kept */ } };
  const newId = () => Math.random().toString(36).slice(2, 10), tidy = name => String(name ?? '').trim().slice(0, NAME);
  // The first try-out's two keys. It had no players, and nothing in it is carried over.
  for (const k of ['pop-up-maze.level', 'pop-up-maze.treasures']) drop(k);

  function player(id) {
    const pre = `${DEVICE}@${id}:`, own = k => { if (!OWN_KEYS.includes(k)) throw new Error('store: unlisted player key ' + k); return pre + k; };
    return {
      get: (k, or = null) => read(own(k), or),
      set: (k, v) => write(own(k), v),
      clear: k => drop(own(k)),
      wipe() {                                           // by the prefix, so keys from a newer version go too
        try { const gone = []; for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k?.startsWith(pre)) gone.push(k); } gone.forEach(drop); } catch { /* nothing was kept */ }
      },
    };
  }
  // Never empty: there's always a first player, who has no name until someone types one
  const profiles = () => { const saved = read(DEVICE + 'profiles', null), list = Array.isArray(saved) ? saved.filter(p => p?.id) : []; return list.length ? list : [{ id: 'first', name: '', color: COLORS[0] }]; };
  const saveAll = list => write(DEVICE + 'profiles', list);
  const active = () => { const all = profiles(), id = read(DEVICE + 'profile', null); return all.some(p => p.id === id) ? id : all[0].id; };
  const change = (id, what) => saveAll(profiles().map(p => (p.id === id ? { ...p, ...what } : p)));

  return {
    player, profiles, active, most: COLORS.length,
    device: { get: k => read(DEVICE + k, null), set: (k, v) => write(DEVICE + k, v) },
    setActive(id) { if (profiles().some(p => p.id === id)) write(DEVICE + 'profile', id); },
    rename: (id, name) => change(id, { name: tidy(name) }),
    recolor: (id, color) => { if (COLORS.includes(color)) change(id, { color }); },
    /** A new player who hasn't done anything yet, in a color nobody has if there is one. Returns their id. */
    add(name) {
      const all = profiles(), id = newId();
      saveAll([...all, { id, name: tidy(name), color: COLORS.find(c => all.every(p => p.color !== c)) ?? COLORS[all.length % COLORS.length] }]);
      return id;
    },
    /** Everything of theirs goes too. Never whoever is playing, so never the last one. */
    remove(id) {
      if (id === active() || !profiles().some(p => p.id === id)) return false;
      saveAll(profiles().filter(p => p.id !== id)); player(id).wipe();
      return true;
    },
  };
}
