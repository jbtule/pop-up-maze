// Plays the recorded voice, and tells the map which word is being said. The game still plays without recordings: the
// words then light at a steady pace, in silence.
import { LINES, saveOrder, sentencesOf } from './spoken.js';
import { clip as getClip, saveAll } from './keep.js';

const PAUSE = 150, STEADY = 330;                         // ms between sentences (picked in the listening test); ms a word with no recording
const wait = ms => new Promise(r => setTimeout(r, ms));
let book = { base: '', clips: {} };
const loaded = fetch(new URL('../audio.json', import.meta.url)).then(r => r.ok ? r.json() : book).then(b => { book = b; }).catch(() => {});

// One <audio> for everything: iOS only lets sound start in a tap, and later clips have to reuse the player that did.
const player = new Audio(), SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
player.preload = 'auto';
function unlock() {
  removeEventListener('pointerdown', unlock, true); removeEventListener('keydown', unlock, true); removeEventListener('click', unlock, true);
  if (!player.src) { player.src = SILENCE; player.play().catch(() => {}); }
}
for (const e of ['pointerdown', 'keydown', 'click']) addEventListener(e, unlock, true);

/* Clips fetched ahead, so sentences follow each other without a gap for the network. The newest few are kept. */
const files = new Map();
const addressOf = clip => new URL(book.base + clip[0] + '.mp3', new URL('../', import.meta.url)).href;
/** Saves the whole voice for offline, what a player on this level hears first. */
export async function saveVoice(level) { await loaded; saveAll(saveOrder(Object.keys(book.clips), level).map(line => addressOf(book.clips[line]))); }
function fetched(line) {
  const clip = book.clips[line];
  if (!clip) return null;
  if (!files.has(line)) {
    files.set(line, getClip(addressOf(clip)).then(b => URL.createObjectURL(b)).catch(() => { files.delete(line); return null; }));
    if (files.size > 24) { const [old, url] = files.entries().next().value; files.delete(old); url.then(u => u && URL.revokeObjectURL(u)); }
  }
  return files.get(line);
}
/** Gets a clue's sentences ready to say, and what's said first: both ways, so nothing shows which it'll be. */
export async function ready(clue) { await loaded; [...LINES.yes, ...LINES.no, ...sentencesOf(clue)].forEach(fetched); }

let stop = () => {}, turn = 0, talking = Promise.resolve();
/** Plays a line. at(i) is called as word i starts. True if it was said, false if it couldn't be. */
async function play(line, at) {
  const my = ++turn;
  await loaded;
  const clip = book.clips[line], url = await fetched(line);
  if (my !== turn) return true;                         // something newer is being said
  if (!url) return false;
  const [, ms, ...starts] = clip;
  stop();
  return new Promise(done => {
    let i = 0, going = true, late = 0;
    const end = ok => { if (!going) return; going = false; clearTimeout(late); player.onended = player.onerror = null; done(ok); };
    // by the player's own clock, since Safari can start late
    const watch = () => { if (!going) return; const now = player.currentTime * 1000; while (i < starts.length && starts[i] <= now) at(i++); requestAnimationFrame(watch); };
    stop = () => { player.pause(); end(true); };
    late = setTimeout(() => { player.pause(); end(i > 0); }, ms + 4000); // never leave the game waiting on a stuck player
    player.onended = () => end(true); player.onerror = () => end(false);
    player.src = url;
    player.play().then(() => requestAnimationFrame(watch), () => end(false));
  });
}

/** Says one of LINES, after ms if given, to let a chime ring first. Resolves when it's done; nothing has to wait for it. */
export const speak = (line, after = 0) => talking = later(line, after);
async function later(line, after) {
  const my = ++turn;
  stop();
  fetched(line);
  if (after) await wait(after);
  return my === turn ? play(line, () => {}) : true;       // unless something newer is being said
}
/** Stops whatever is being said. */
export function hush() { turn++; stop(); }
/** Resolves when nothing is being said, so a clue never comes up while the voice is talking. */
export const quiet = () => Promise.race([talking, wait(5000)]);

/** Reads a clue aloud. light(i) is called as word i starts, and light(-1) whenever no word is being said. */
export async function read(clue, light) {
  let from = 0;
  for (const [n, line] of sentencesOf(clue).entries()) {
    if (n) await wait(PAUSE);
    const count = line.split(' ').length, start = from;
    from += count;
    if (!await play(line, i => light(start + i))) for (let i = 0; i < count; i++) { light(start + i); await wait(STEADY); }
    light(-1);
  }
}
