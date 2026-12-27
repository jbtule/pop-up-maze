// Sound effects, made with Web Audio, so there are no files to load. The waking up is from Sumgeon's sfx.js.
// Nothing here may sound different by path before the choice is locked in.

let ctx = null, out = null, hiss = null, hiddenAt = 0, stuck = 0, tick = null;

/* iOS only starts audio inside a tap. Safari can also leave it paused, or "running" but silent after the page was in the
   background, so every tap wakes it, and a dead one is thrown away and made again inside the tap. */
function wake() {
  const now = performance.now();
  const dead = ctx && (ctx.state === 'closed' || hiddenAt || (ctx.state === 'running' && tick && now - tick.at > 500 && ctx.currentTime === tick.t) || (ctx.state !== 'running' && stuck && now - stuck > 1000));
  if (dead) { ctx.close().catch(() => {}); ctx = null; }
  hiddenAt = 0;
  if (ctx) {
    tick = { at: now, t: ctx.currentTime };
    if (ctx.state === 'running') stuck = 0; else { stuck ||= now; ctx.resume().catch(() => {}); }
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older Safari */ }  // or iOS mutes it when the phone is on silent
  try {
    ctx = new AC(); stuck = 0; tick = null;
    ctx.resume().catch(() => {});
    const kick = ctx.createBufferSource();                // a moment of silence: Safari starts its output on it
    kick.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); kick.connect(ctx.destination); kick.start(0);
    out = ctx.createGain(); out.gain.value = .7; out.connect(ctx.destination);
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch { ctx = null; }
}
for (const e of ['pointerdown', 'pointerup', 'click', 'touchend', 'keydown']) addEventListener(e, wake, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = performance.now(); });

/** Plays fn(t), where t is when it starts. Does nothing until a tap has let sound start. */
export function play(fn) {
  if (!ctx) return;
  const go = () => fn(ctx.currentTime + .02);
  if (ctx.state === 'running') go(); else { const c = ctx, asked = performance.now(); c.resume().then(() => { if (c === ctx && performance.now() - asked < 300) go(); }, () => {}); }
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
/** Down the slide: one long swish. */
export const swish = secs => play(t => noise(t, secs, .4, 'bandpass', 700, secs * .4, 1700));
