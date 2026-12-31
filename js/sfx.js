// Sound effects, made with Web Audio, so there are no files to load. The waking up is from Sumgeon's sfx.js.
// Nothing here may sound different by path before the choice is locked in.
import { BEAT, PARTY, TUNE } from './tune.js';

let ctx = null, out = null, hiss = null, fresh = 0, bad = false, look = 0, played = 0, made = 0, problem = '';

/* iOS only starts audio inside a tap. After the page was in the background, Safari can leave it paused, or "running" but
   silent, and nothing here can hear that. So after coming back it's made again, inside the tap, and once more on a later tap in
   case the first came before iOS gave sound back. One that isn't really running is noticed soon after a tap, for the next one. */
const LATER = 1200;
function wake() {
  const now = performance.now(), again = fresh && now >= fresh.from;
  if (ctx && ctx.state !== 'closed' && !bad && !again) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return watch(); }
  const fine = again && !bad;
  if (again) fresh = fresh.left > 1 ? { left: 1, from: now + LATER } : 0;
  if (again && ctx && ctx.state !== 'closed') close(ctx);   // gone before the next one starts, unless she's talking on it
  make(fine);
}
/** Whether its clock is moving, a moment after a tap. If not, the next tap makes a new one. */
function watch() {
  clearTimeout(look);
  const c = ctx, t = c.currentTime;
  look = setTimeout(() => { if (c === ctx) bad = c.state !== 'running' || c.currentTime === t; }, 400);
}
const talking = new Map();                               // how many lines the voice is saying on each
function close(c) { if (talking.has(c)) setTimeout(close, 500, c); else c.close().catch(() => {}); }  // never partway through a clue
/** The one sound engine, or null before the first tap. The voice plays on it too (js/voice.js), as Sumgeon found out: with two
    ways of making sound, Safari can stop one when the other starts. */
export const engine = () => ctx;
/** The voice has begun a line on c. Call what it returns when the line is over. */
export function hold(c) { talking.set(c, (talking.get(c) ?? 0) + 1); let on = true; return () => { if (!on) return; on = false; if (talking.get(c) > 1) talking.set(c, talking.get(c) - 1); else talking.delete(c); }; }
/* 'playback', or iOS mutes it when the phone is on silent. iOS can forget that in the background while Safari still thinks it's
   set, so setting it again does nothing, and every new engine is as silent as the last (WebKit bug 323104). Only a real change
   gets through, so it's something else while the game is away, and 'playback' again before the next engine starts. For one more made
   while they're here, it's something else for a moment. */
let turned = 0, low = false, resting = false;
function loud(again) {
  const s = navigator.audioSession; if (!s) return;       // older Safari
  const on = () => { try { s.type = 'playback'; } catch { /* not allowed */ } };
  if (!made || low || again) { low = false; return on(); }
  try { s.type = 'ambient'; turned++; } catch { /* not allowed */ }
  setTimeout(on, 0);
}
/** again: one after a break, when sound may be fine already, so nothing's turned over under it. */
function make(again, rate) {
  const AC = window.AudioContext || window.webkitAudioContext, old = ctx;
  if (!AC) return;
  loud(again);
  try {
    resting = false; const c = ctx = rate ? new AC({ sampleRate: rate }) : new AC(); bad = false; made++;
    c.resume().catch(() => {});
    c.onstatechange = () => { if (c === ctx && !resting && c.state !== 'running' && c.state !== 'closed' && !document.hidden) { bad = true; c.resume().then(() => { if (c === ctx) bad = false; }, () => {}); } };  // a call, or Siri
    const kick = c.createBufferSource();                  // a moment of silence: Safari starts its output on it
    kick.buffer = c.createBuffer(1, 1, c.sampleRate); kick.connect(c.destination); kick.start(0);
    out = c.createGain(); out.gain.value = .7; out.connect(c.destination);
    hiss = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    watch();
  } catch (e) { ctx = null; problem = e.message; }
  // Not until the new one is going: closing the only one turns sound off, and that could take the new one with it
  if (old && old.state !== 'closed') setTimeout(() => close(old), 1000);
}
// Not pointerdown: to iOS a finger going down isn't a tap yet, so a sound made then may never start.
for (const e of ['pointerup', 'click', 'touchend', 'keydown']) addEventListener(e, wake, true);
/* Away, the engine is paused. Back, it's set loud and goes on, so nobody has to tap to hear the wind, if iOS allows it. The first tap still
   makes a new one, since one that's been through a break can be silent. */
const left = () => {
  if (!ctx) return;
  fresh = { left: 2, from: 0 }; if (ctx.state !== 'closed') { resting = true; ctx.suspend().catch(() => {}); }
  if (!low && navigator.audioSession) try { navigator.audioSession.type = 'ambient'; low = true; turned++; } catch { /* not allowed */ }
};
const back = () => { if (!resting || !ctx || document.hidden) return; loud(true); resting = false; if (ctx.state !== 'closed') ctx.resume().catch(() => {}); };
/** Lets go of sound altogether. */
const letGo = () => { const c = ctx; left(); fresh = 0; if (c.state !== 'closed') close(c); };
document.addEventListener('visibilitychange', () => { if (document.hidden) left(); else back(); });
addEventListener('pagehide', left); addEventListener('pageshow', back);

/** Plays fn(t), where t is when it starts. Does nothing until a tap has let sound start. */
export function play(fn) {
  if (!ctx || document.hidden) return;
  const go = () => { fn(ctx.currentTime + .02); played++; };
  if (ctx.state === 'running') go(); else { const c = ctx, asked = performance.now(); c.resume().then(() => { if (c === ctx && performance.now() - asked < 1000) go(); }, e => { problem = e.message; }); }
}
/** For design/sounds/, to see why a device is silent. */
export const status = () => ({ way, state: ctx?.state ?? 'not started', clock: ctx?.currentTime ?? 0, played, made, turned, as: navigator.audioSession?.type ?? '', problem });
/* When it's silent though everything here says it's fine, a new engine alone doesn't bring it back, and nor does the ring switch: on an
   iPhone, 19 new ones were all silent (it's like WebKit bug 291892). Nobody knows for sure what does. So each press of Test sound tries
   another way, and the About page says which, to find out from a device it happens on. */
let way = 0;
export const WAYS = 4;
/** Call it in a tap, with a sound to play once it's ready. */
export function restart(ring) {
  const c = ctx, s = navigator.audioSession, as = type => { if (s) try { s.type = type; } catch { /* not allowed */ } };
  if (!c || c.state === 'closed') { make(); setTimeout(ring, 250); return; }
  way = way % WAYS + 1;
  if (way === 1) { resting = true; c.suspend().catch(() => {}); setTimeout(() => { resting = false; c.resume().catch(() => {}); setTimeout(ring, 250); }, 300); }  // the same one, stopped and started
  if (way === 2) { letGo(); setTimeout(() => { make(); setTimeout(ring, 300); }, 600); }   // everything let go of first, as after a break
  if (way === 3) {                                       // the same, and iOS made to set its sound up differently: as for a call, and at another rate
    letGo(); as('play-and-record');
    setTimeout(() => { make(false, c.sampleRate === 48000 ? 44100 : 48000); setTimeout(ring, 300); }, 600);
  }
  if (way === 4) { const a = new Audio(beep()); a.play().catch(e => { problem = e.message; }); }     // no engine at all: a plain recording
}
/** Two notes, as a recording. */
function beep() {
  const rate = 8000, n = rate * .7, b = new Uint8Array(44 + n), v = new DataView(b.buffer), put = (at, s) => { for (let i = 0; i < s.length; i++) b[at + i] = s.charCodeAt(i); };
  put(0, 'RIFF'); v.setUint32(4, 36 + n, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); put(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) { const t = i / rate, k = t % .35; b[44 + i] = 128 + 70 * Math.sin(2 * Math.PI * (t < .35 ? 523 : 784) * t) * Math.min(1, k * 100) * Math.max(0, 1 - k / .35); }
  let s = ''; for (const x of b) s += String.fromCharCode(x); return 'data:audio/wav;base64,' + btoa(s);
}
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
/** A tone that glides from f1 to f2 over dur seconds. */
export function tone(type, f1, f2, t, dur, level) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + .05);
}
/** Filtered noise: clicks, thuds, footsteps. rise: how long it takes to swell. */
export function noise(t, dur, level, filter, freq, rise = .003, to = freq) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = hiss; s.loop = true; f.type = filter; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + rise); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .9); s.stop(t + dur + .05);
}
/** A music box note: a soft bell with a bright edge. */
export function bell(midi, t, level, dur) {
  tone('sine', hz(midi), hz(midi), t, dur, level);
  tone('sine', hz(midi) * 2, hz(midi) * 2, t, dur * .5, level * .3);
  tone('sine', hz(midi) * 5.4, hz(midi) * 5.4, t, dur * .12, level * .12);
}
/** A lock turning: two small clicks. */
export function click(t) { noise(t, .03, .3, 'bandpass', 2600); noise(t + .09, .05, .4, 'bandpass', 1500); tone('triangle', 240, 150, t + .09, .07, .25); }

/** The right path: its lock opens, and three notes climb. */
export const right = () => play(t => { click(t); [72, 76, 79].forEach((m, i) => bell(m, t + .17 + i * .1, .26, i === 2 ? .9 : .45)); });
/** The wrong path: a shut door's thud, and two notes that sink. Not harsh: it's a surprise, not a scolding. */
export const wrong = () => play(t => { tone('sine', 130, 55, t, .2, .5); noise(t, .09, .3, 'lowpass', 700); tone('triangle', hz(60), hz(59), t + .16, .24, .24); tone('triangle', hz(56), hz(53), t + .4, .5, .24); });
/** Treasure: the biggest one. A run up, a held chord, and sparkles falling through it. */
export const treasure = () => play(t => {
  [67, 72, 76, 79, 84].forEach((m, i) => bell(m, t + i * .075, .2, .5));
  [72, 76, 79, 84].forEach(m => bell(m, t + .42, .15, 1.5));
  [96, 103, 100, 108, 103, 112].forEach((m, i) => bell(m, t + .6 + i * .1, .055, .5));
});
/** One footstep on stone, the left and right foot a little apart in pitch, and no two quite the same. */
let foot = 0;
export const step = () => play(t => { const k = (foot ^= 1) ? 1 : .88, v = .85 + Math.random() * .3; tone('sine', 105 * k, 60, t, .07, .15 * v); noise(t, .06, .11 * v, 'lowpass', 900 * k * v); noise(t + .012, .035, .03 * v, 'bandpass', 2400 * k); });
/** A big old door swings open. */
export const door = () => play(t => { click(t); slide(t + .16, [92, 128, 104, 150, 118], .15, .09, 'sawtooth'); noise(t + .16, .7, .14, 'bandpass', 420, .3, 760); tone('sine', 95, 55, t + .95, .16, .4); });
/** Going up the tower: one more note each time, the last ones with a sparkle. */
export const rise = i => play(t => { const m = [60, 62, 64, 67, 69, 72, 74, 76, 79][i]; bell(m, t, .2, 1.3); if (i > 5) bell(m + 12, t + .07, .08, .8); });
/** Down the slide: one long swish. */
export const swish = secs => play(t => noise(t, secs, .4, 'bandpass', 700, secs * .4, 1700));

/* The walls. One fixed sound for each thing that happens, never made from the pieces that move: a room pops up before the
   choice, so it has to sound the same whatever is in it. */
/** A stiff paper flap swinging: up brightens, down dulls. */
export const flap = (t, dur, level, up = true) => { noise(t, dur, level, 'bandpass', up ? 450 : 1700, dur * .55, up ? 1900 : 400); noise(t + dur * .3, dur * .6, level * .35, 'highpass', 3200, dur * .2); };
/** Card standing up straight or landing flat. */
export const snap = (t, level) => { noise(t, .035, level, 'bandpass', 1900); noise(t, .06, level * .8, 'lowpass', 600); tone('sine', 170, 80, t, .09, level * .8); };
/** A room, or the way in, pops up. */
export const unfold = () => play(t => { [0, .1, .2, .32].forEach((d, i) => flap(t + d, .3, .3 + i * .03)); [.3, .42, .52, .66].forEach((d, i) => snap(t + d, i === 3 ? .3 : .16)); });
/** A passage changes ahead of them: one wall folds away and others stand up. */
export const shift = () => play(t => { flap(t, .28, .34, false); flap(t + .14, .3, .34); snap(t + .3, .14); snap(t + .46, .24); });
/** It all folds flat: a trap. */
export const fold = () => play(t => { [0, .07, .14, .22].forEach(d => flap(t + d, .28, .34, false)); [.2, .28, .36].forEach(d => snap(t + d, .16)); snap(t + .5, .45); tone('sine', 110, 42, t + .5, .3, .5); noise(t + .5, .3, .25, 'lowpass', 420); });
/** The walls start to fold, and stop. */
export const buckle = () => play(t => { [0, .08, .17].forEach(d => flap(t + d, .3, .3, false)); snap(t + .34, .2); tone('sine', 120, 78, t + .3, .22, .25); });
/** A treasure is given up: the bright notes of finding one, going down. */
export const spend = () => play(t => { [84, 79, 76, 72].forEach((m, i) => bell(m, t + i * .09, .18, .6)); [96, 91, 88].forEach((m, i) => bell(m, t + .1 + i * .12, .05, .5)); });
/** The big page turns over, and settles. */
export const turn = secs => play(t => { noise(t, secs * .95, .42, 'bandpass', 380, secs * .5, 1300); noise(t + secs * .2, secs * .6, .1, 'highpass', 3000, secs * .3); noise(t + secs * .92, .22, .3, 'lowpass', 500); tone('sine', 90, 48, t + secs * .92, .2, .3); });

/* ---- things at home, when they're tapped ---- */
const slide = (t, f, dur, level, type = 'triangle') => { for (let i = 0; i < f.length - 1; i++) tone(type, f[i], f[i + 1], t + i * dur, dur * 1.15, level); };
/* Four bars to dance to: a drum on every beat, a tick between, a bass, and a tune over it. */
function dance(t) {
  const { beats, beat } = PARTY, roots = [48, 45, 41, 43], tune = [72, 76, 79, 76, 81, 79, 76, 0, 72, 76, 81, 76, 79, 76, 72, 0, 72, 77, 81, 77, 84, 81, 77, 0, 74, 79, 83, 79, 86, 83, 84, 0];
  for (let i = 0; i < beats; i++) {
    const at = t + i * beat, root = roots[i >> 2];
    tone('sine', 150, 45, at, .16, .5); noise(at + beat / 2, .05, .13, 'highpass', 6000); if (i % 2) noise(at, .12, .17, 'bandpass', 1900);
    [0, .5].forEach(d => tone('triangle', hz(root + (d ? 12 : 0)), hz(root + (d ? 12 : 0)), at + d * beat, beat * .42, .2));
    [0, 1].forEach(j => { const m = tune[i * 2 + j]; if (m) bell(m, at + j * beat / 2, .16, .32); });
  }
}
const HOME = {
  lamp: (t, party) => { noise(t, .03, .3, 'bandpass', 2400); tone('triangle', 320, 260, t, .05, .2); if (party) dance(t); },
  clock: t => { [0, .5, 1, 1.5].forEach(d => bell(55, t + d, .35, 1.3)); [72, 76, 79, 84].forEach((m, i) => bell(m, t + 1.9 + i * .14, .2, 1.1)); [2.7, 2.85, 3.5, 3.62, 3.74].forEach(d => tone('sine', 2300, 3100, t + d, .08, .12)); },
  bell: t => { bell(76, t, .45, 1.6); bell(83, t + .02, .18, 1.2); bell(76, t + .4, .3, 1.4); },
  ball: t => [0, .42, .7, .88].forEach((d, i) => tone('sine', 190, 90, t + d, .12, .45 - i * .1)),
  drum: t => [0, .22, .33, .5].forEach(d => { tone('sine', 150, 60, t + d, .2, .6); noise(t + d, .05, .25, 'lowpass', 900); }),
  kite: t => { noise(t, 1.1, .22, 'bandpass', 500, .5, 1500); },
  bed: t => { [76, 74, 72, 67].forEach((m, i) => bell(m, t + i * .42, .24, 1.6)); [2.1, 3.3].forEach(d => noise(t + d, .8, .1, 'lowpass', 300, .4, 500)); },
  plant: t => { [60, 62, 64, 67, 69, 72, 74].forEach((m, i) => { slide(t + i * .34, [160 + i * 45, 330 + i * 70], .26, .14, 'sine'); bell(m, t + i * .34 + .06, .18, .5); }); [72, 76, 79, 84, 88].forEach((m, i) => bell(m, t + 2.75 + i * .07, .2, 1.4)); slide(t + 6.5, [620, 430, 280, 150], .22, .15, 'sine'); },   // up, the castle, and down again
  rug: t => { flap(t, .3, .35); noise(t + .2, 2.2, .2, 'bandpass', 350, .9, 1100); noise(t + 2.4, 2, .18, 'bandpass', 1100, .3, 350); flap(t + 4.7, .25, .3, false); [72, 76, 79, 84, 88].forEach((m, i) => bell(m, t + .3 + i * .1, .12, 1)); },
  chair: t => { slide(t, [150, 230, 170, 260], .14, .14, 'sawtooth'); for (let i = 0; i < 13; i++) [0, .1, .2].forEach((d, j) => { const at = t + .86 + i * .391 + d; tone('sine', j === 2 ? 330 : 440, 190, at, .05, .3); noise(at, .03, .16, 'bandpass', 1500); }); slide(t + 6.1, [240, 150], .3, .12, 'sawtooth'); },   // up it gets, hooves, and a rest
  table: t => { [0, .16].forEach(d => { tone('sine', 210, 120, t + d, .1, .4); noise(t + d, .04, .2, 'lowpass', 1200); }); [72, 76, 79, 84].forEach((m, i) => bell(m, t + .3 + i * .08, .24, .8)); },
  bench: t => { noise(t, .8, .16, 'bandpass', 1500, .4, 600); [84, 79, 76, 72].forEach((m, i) => bell(m, t + i * .16, .14, .5)); for (let i = 0; i < 6; i++) { noise(t + 1.65 + i * .867, .7, .13, 'bandpass', 380, .35, 800); [[72, 76, 79], [74, 77, 81]][i % 2].forEach((m, j) => bell(m, t + 1.65 + i * .867 + j * .26, .16, .9)); } [72, 79, 84].forEach((m, i) => bell(m, t + 7.3 + i * .1, .14, .8)); },
  vase: (t, n = 0) => { const i = n % 8; if (i === 7) { noise(t, .7, .2, 'highpass', 2600, .2); [96, 91, 88, 84, 79, 76, 72].forEach((m, j) => bell(m, t + j * .07, .16, .7)); } else { slide(t, [180 + i * 20, 420 + i * 45], .22, .14, 'sine'); [0, 4, 7].forEach((m, j) => bell([72, 74, 76, 77, 79, 81, 83][i] + m, t + .2 + j * .08, .18, .5)); } },   // a note higher for each flower
  candle: t => { noise(t, .3, .25, 'bandpass', 1800, .1, 700); }, star: t => [84, 88, 91, 96].forEach((m, i) => bell(m, t + i * .07, .18, .7)), moon: t => { [60, 67, 72, 79].forEach((m, i) => bell(m, t + i * .3, .24, 2.4)); tone('sine', 220, 330, t, 2.2, .1); tone('sine', 330, 220, t + 2.4, 2.2, .1); },
  flag: t => { flap(t, .3, .35); [67, 67, 67, 72].forEach((m, i) => { const d = [0, .14, .28, .42][i]; tone('triangle', hz(m), hz(m), t + .15 + d, i === 3 ? .8 : .12, .3); tone('triangle', hz(m + 4), hz(m + 4), t + .15 + d, i === 3 ? .8 : .12, .18); }); }, desk: t => { noise(t, .22, .3, 'bandpass', 500, .05, 1100); tone('sine', 170, 110, t + .2, .1, .4); noise(t + .6, .18, .22, 'bandpass', 1000, .04, 500); tone('sine', 190, 100, t + .74, .1, .35); },
  jug: (t, drunk) => { [0, .13, .25, .36, .46, .55].forEach((d, i) => tone('sine', 300 + i * 55, 420 + i * 70, t + d, .08, .28)); if (drunk) HOME.plant(t + .9); },
  pot: t => [0, .18, .3, .5, .62].forEach((d, i) => tone('sine', [140, 190, 160, 230, 180][i], [230, 300, 250, 360, 290][i], t + d, .1, .36)), harp: (t, n = 0) => TUNE[n % TUNE.length].forEach((s, i, all) => { const m = [60, 62, 64, 65, 67, 69][s], end = i === all.length - 1; bell(m, t + i * BEAT, .4, end ? 2.2 : 1.1); bell(m + 12, t + i * BEAT + .01, .13, .8); if (!(i % 2)) bell(m - 12, t + i * BEAT, .16, 1.3); }),
  fan: t => [0, .3, .6].forEach(d => noise(t + d, .24, .22, 'bandpass', 600, .5, 1400)),
  purr: t => [0, .95].forEach((d, j) => { for (let i = 0; i < 17; i++) { const at = t + d + i * .045, up = Math.sin((i + 1) / 18 * Math.PI); noise(at, .034, .34 * up, 'lowpass', j ? 260 : 340); tone('triangle', j ? 58 : 66, 48, at, .034, .22 * up); } }),   // breathing in, then out
  cat: t => slide(t, [520, 760, 700, 430], .13, .22), dog: t => [0, .26].forEach(d => { tone('sawtooth', 260, 130, t + d, .12, .22); noise(t + d, .08, .2, 'lowpass', 1000); }),
  pig: t => [0, .2, .36].forEach(d => { tone('sawtooth', 150, 110, t + d, .1, .2); noise(t + d, .1, .2, 'bandpass', 700); }),
  frog: t => [0, .3].forEach(d => slide(t + d, [140, 300, 180], .07, .3, 'square')), owl: t => [0, .32].forEach((d, i) => tone('sine', 400, 350, t + d, i ? .5 : .2, .4)),
  crack: t => { [0, .09, .3, .36, .62].forEach((d, i) => { noise(t + d, .035, .3 + i * .03, 'bandpass', 2400 - i * 260); tone('sine', 420, 180, t + d, .04, .14); }); },
  dragon: t => { noise(t, 1.15, .42, 'lowpass', 420, .22, 1500); noise(t + .04, 1, .16, 'bandpass', 900, .3, 2200); [.12, .3, .41, .58, .7, .86, .98].forEach(d => noise(t + d, .03, .2, 'bandpass', 1500 + (d * 7919) % 1400)); },   // a breath of fire: only air and crackles
  witch: t => {                                            // her firework goes up, bursts, and crackles away (js/witches.js)
    tone('sine', 480, 1750, t, .5, .1); noise(t, .5, .1, 'highpass', 2600, .3);
    tone('sine', 130, 38, t + .55, .4, .55); noise(t + .55, .5, .4, 'lowpass', 1500, .004, 260);
    for (let i = 0; i < 18; i++) noise(t + .72 + i * .062 + (i * 37 % 11) * .004, .022, .2 * (1 - i / 20), 'highpass', 2800 + (i * 613) % 1900);
    [84, 88, 91, 96].forEach((m, i) => bell(m, t + .6 + i * .09, .09, 1));
  },
  book: t => { flap(t, .25, .4); snap(t + .2, .2); },
  // the cottage goes for a walk: its old beams creak, its feet pad and scratch, and down it sits (js/walk.js)
  'house up': t => { slide(t, [82, 118, 96, 150, 128], .16, .13, 'sawtooth'); noise(t + .1, .6, .14, 'bandpass', 480, .3, 900); [.42, .56, .74].forEach(d => tone('triangle', 620, 380, t + d, .05, .12)); },
  'house step': t => { const k = .9 + Math.random() * .25; tone('sine', 120 * k, 52, t, .13, .42); noise(t, .07, .2, 'lowpass', 800 * k); noise(t + .05, .05, .07, 'bandpass', 2600 * k); tone('sawtooth', 105 * k, 128 * k, t + .1, .12, .035); },
  'house turn': t => { flap(t, .34, .32); flap(t + .36, .34, .28, false); },
  'house down': t => { tone('sine', 95, 38, t, .32, .6); noise(t, .35, .4, 'lowpass', 520); [.05, .13, .24].forEach(d => noise(t + d, .04, .16, 'bandpass', 1300 + d * 3000)); slide(t + .3, [140, 96, 116], .13, .08, 'sawtooth'); [79, 84].forEach((m, i) => bell(m, t + .5 + i * .1, .12, .7)); },
  bubble: t => { tone('sine', 420, 1500, t, .06, .4); noise(t + .03, .04, .25, 'highpass', 3000); },
  // the treasure places, as they open: each kind of treasure has its own
  case: t => [84, 88, 91, 96, 100].forEach((m, i) => bell(m, t + i * .09, .16, .8)), nest: t => [0, .16, .32, .5].forEach((d, i) => { tone('sine', 330 + i * 40, 250 + i * 40, t + d, .1, .3); }),
  shelf: t => [[0, 88], [.14, 91], [.28, 86], [.5, 93]].forEach(([d, m]) => bell(m, t + d, .22, .35)), chest: t => [0, .1, .19, .3, .38, .5, .62, .7].forEach((d, i) => bell([91, 95, 90, 96, 93, 97, 91, 95][i], t + d, .17, .25)),
  tree: t => [76, 83, 88].forEach((m, i) => bell(m, t + i * .16, .2, 1.4)), rack: t => { slide(t, [300, 700, 1500], .14, .1, 'sine'); [88, 91, 95, 100].forEach((m, i) => bell(m, t + .26 + i * .06, .16, .7)); },
  bowl: t => [0, .13, .22, .4, .5].forEach((d, i) => { tone('sine', 380 + (i * 170) % 400, 900 + (i * 230) % 500, t + d, .07, .28); if (i > 2) noise(t + d, .05, .12, 'highpass', 2500); }),
  pillow: t => [[0, 67], [.16, 67], [.26, 72], [.42, 76]].forEach(([d, m], i) => { tone('triangle', hz(m), hz(m), t + d, i === 3 ? .7 : .16, .3); }),
  place: t => [79, 84, 88, 91].forEach((m, i) => bell(m, t + i * .07, .16, .6)),
};
/** n: how many times it's been tapped. */
export const tapped = (what, n) => play(t => (HOME[what] ?? HOME.place)(t, n));
/** A sticker pressed onto the page. */
export const stick = () => play(t => { snap(t, .3); [79, 86].forEach((m, i) => bell(m, t + .06 + i * .08, .2, .5)); });
/** One treasure landing on another in the pile: v is how hard, 0 to 1. Not too many at once. */
const LAND = { gem: [96, .3], egg: [0, 0], cup: [84, .4], coin: [93, .35], ring: [98, .5], wand: [79, .12], fish: [0, 0], crown: [81, .5] };
let landed = 0;
export function clink(kind, v) {
  const now = performance.now(); if (now - landed < 55) return; landed = now;
  play(t => { const [m, dur] = LAND[kind]; if (m) bell(m + Math.floor(Math.random() * 5), t, .05 + v * .14, dur); else tone('sine', 300 + Math.random() * 120, 190, t, .07, .08 + v * .2); });
}
export const thud = () => play(t => { tone('sine', 140, 60, t, .12, .35); noise(t, .06, .15, 'lowpass', 700); });

/* ---- the sound of a place: wind on the hill, a fire in the cottage. Never in the maze or at the tower, where they read.
   It lives on whichever engine is going, so it's looked at a few times a second: engines are made again after a break. ---- */
let place = null, bed = null, tending = 0;
export const between = (a, b) => a + Math.random() * (b - a);
/** Long enough that nobody hears it come round again. */
function air(c) {
  const b = c.createBuffer(1, c.sampleRate * 7, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
/** One layer of a place's sound, always going, through its own filter and level. */
export function layer(b, filter, freq, q, level) {
  const s = b.c.createBufferSource(), f = b.c.createBiquadFilter(), g = b.c.createGain();
  s.buffer = b.air; s.loop = true; f.type = filter; f.frequency.value = freq; f.Q.value = q; g.gain.value = level;
  s.connect(f).connect(g).connect(b.all); s.start(0, Math.random() * 6); b.going.push(s);
  return { f: f.frequency, g: g.gain };
}
/** One crackle: a tiny snap of the wood, or now and then a pop. */
export function crackle(b, t, pop) {
  const s = b.c.createBufferSource(), f = b.c.createBiquadFilter(), g = b.c.createGain(), dur = pop ? .05 : between(.006, .02);
  s.buffer = b.air; f.type = 'bandpass'; f.frequency.value = pop ? between(500, 1000) : between(1400, 4200); f.Q.value = pop ? 2 : 1.2;
  g.gain.setValueAtTime(pop ? between(.5, .8) : between(.08, .45), t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(g).connect(b.all); s.start(t, Math.random() * 6, dur + .02);
}
export const PLACES = {
  // Gusts come and go, each its own length and strength. A rising wind is brighter as well as louder.
  wind: { level: .8, start(b) {
    const low = layer(b, 'lowpass', 420, .4, .3), high = layer(b, 'bandpass', 480, 1.1, .1);
    let next = 0;
    return t => {
      if (t < next) return;
      const k = Math.random() ** 1.5, secs = between(2, 5); next = t + secs;
      low.g.setTargetAtTime(.22 + k * .3, t, secs / 3); high.g.setTargetAtTime(.05 + k * .32, t, secs / 3); high.f.setTargetAtTime(380 + k * 420, t, secs / 3);
    };
  } },
  // Crackles, in flurries with short rests between. No steady rush of air under them: that sounds like wind.
  fire: { level: 2.2, start(b) {
    layer(b, 'lowpass', 140, .5, .04);
    let next = 0, left = 0;
    return t => {
      for (next = Math.max(next, t); next < t + .4;) {
        crackle(b, next, Math.random() < .1);
        left = left > 0 ? left - 1 : Math.floor(between(4, 14)); next += left ? between(.02, .2) : between(.25, .9);
      }
    };
  } },
};
function drop(b, secs) {
  const t = b.c.currentTime; b.all.gain.cancelScheduledValues(t); b.all.gain.setTargetAtTime(0, t, secs / 4);
  for (const s of b.going) try { s.stop(t + secs * 1.5); } catch { /* its engine is closed */ }
}
function tend() {
  const want = document.hidden ? null : place;
  if (bed && (bed.c !== ctx || bed.kind !== want)) { drop(bed, bed.c !== ctx || document.hidden ? .1 : 1); bed = null; }
  if (!want || ctx?.state !== 'running') return;
  if (!bed) {
    const all = ctx.createGain(); all.gain.value = 0; all.connect(out);
    bed = { kind: want, c: ctx, all, going: [], air: air(ctx) }; bed.tick = PLACES[want].start(bed);
  }
  const t = ctx.currentTime;
  const level = PLACES[want].level * (talking.has(ctx) ? .3 : 1);      // quieter while she talks
  if (level !== bed.level) bed.all.gain.setTargetAtTime(bed.level = level, t, .5);
  bed.tick(t);
}
/** 'wind', 'fire', or null for quiet. It starts once a tap has let sound start. */
export function around(kind) {
  if (kind === place) return;
  place = kind; clearInterval(tending); tending = kind ? setInterval(tend, 200) : 0; tend();
}
document.addEventListener('visibilitychange', tend);
