// What one player has done, saved as it happens. No DOM and no drawing.
import { LEVELS } from './words.js';
import { TREASURES, pickTreasure, nowFound } from './treasure.js';
import { chooseClue, newMemory, rest } from './clue.js';

const whole = (v, low, high) => Math.min(high, Math.max(low, Math.floor(v) || low));

/** own: a store's player(id). */
export function openProgress(own) {
  let level = whole(own.get('level'), 1, LEVELS.length), words = whole(own.get('words'), 0, TREASURES.length);
  const kept = own.get('memory', {}), memory = newMemory();
  if (Array.isArray(kept.rested)) memory.rested = kept.rested.filter(t => typeof t === 'string');
  if (typeof kept.form === 'string') memory.form = kept.form;

  return {
    get level() { return level; },
    get words() { return words; },
    /** The clue for a room with these exits. */
    ask(exits, random = Math.random) {
      const clue = chooseClue(level, exits, memory, random, pickTreasure(words, random));
      own.set('memory', memory);
      return clue;
    },
    /** A clue was read aloud, so it rests. */
    heard(text) { rest(memory, text); own.set('memory', memory); },
    /** Found a treasure. If it was the newest word, the next one comes in. */
    learn(name) { words = nowFound(words, name); own.set('words', words); },
    /** Reaching the center unlocks the next level's words, and nothing else does. False when there are no more. */
    unlock() { if (level === LEVELS.length) return false; own.set('level', ++level); return true; },
  };
}
