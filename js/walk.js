// The cottage's secret: tapped on the hill, it stands up on a hen's legs, walks away, and comes home again.
// How it moves is worked out in spots on the page, with up being more, from the middle of its foot when it's at home.

export const HIP = 20, ANKLE = 15, APART = 58;             // where its legs are fixed on, how high an ankle is, and how far each leg is from the middle
const TALL = 100, UPPER = 62, LOWER = 68, CYCLE = 156, PACE = 150;                              // how high it stands, its legs, and its stride
const SHAKE = .7, RISE = .8, LOOK = .5, GONE = 1.5, STOP = .3, SPIN = .8, SIT = .32, DUST = .9;       // how long each part takes, in seconds
/** With reduced motion it only stands there for this long. */
const STILL = 1.6;
const clamp = k => Math.min(1, Math.max(0, k)), soft = k => (k = clamp(k), k * k * (3 - 2 * k));
const pop = k => (k = clamp(k), 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2);          // goes a little too far, and settles
const RAMP = .22, going = u => (u = clamp(u), (u < RAMP ? u * u / (2 * RAMP) : u - RAMP / 2) / (1 - RAMP / 2));  // sets off gently

/** When each part starts, for a walk of far. */
export function parts(far) {
  const w = far / PACE / (1 - RAMP / 2), out = SHAKE + RISE + LOOK, away = out + w, back = away + GONE, stop = back + w, spin = stop + STOP, sit = spin + SPIN, down = sit + SIT;
  return { w, out, away, back, stop, spin, sit, down, end: down + DUST };
}
/** Where a foot is, from its own hip: it stays put on the grass while the cottage goes over it, then swings to the front. */
function step(gone, i, dir, k) {
  const at = ((gone / CYCLE + i / 2) % 1 + 1) % 1, A = CYCLE / 4;
  return at < .5 ? { x: dir * (A - at * CYCLE) * k, y: 0 } : { x: dir * A * -Math.cos((at - .5) * 2 * Math.PI) * k, y: Math.sin((at - .5) * 2 * Math.PI) * 32 * k };
}
/** How it is secs after it was tapped: x along, lift off the ground, tilt, wide and high (1 is as drawn), its feet, which way it's
    going, and the dust as it sits (0 to 1). steps counts its footsteps. Null once it's all over. */
export function poseAt(secs, far, calm = false) {
  const p = parts(far), feet = [{ x: 0, y: 0 }, { x: 0, y: 0 }], o = { x: 0, lift: 0, tilt: 0, wide: 1, high: 1, feet, dir: -1, dust: 0, steps: 0, home: false };
  if (calm) return secs >= STILL ? null : { ...o, lift: TALL };
  if (secs >= p.end) return null;
  if (secs < SHAKE) { o.tilt = Math.sin(secs * 44) * .014 * Math.sin(secs / SHAKE * Math.PI); return o; }
  if (secs >= p.sit) {
    const k = clamp((secs - p.sit) / SIT), after = secs - p.down; o.dir = 1; o.lift = TALL * (1 - k * k); o.home = after >= 0;
    if (after >= 0) { o.high = 1 - .09 * Math.exp(-after * 7) * Math.cos(after * 22); o.dust = clamp(after / DUST); }
    return o;
  }
  o.lift = TALL * pop((secs - SHAKE) / RISE);
  if (secs < p.out) { o.tilt = .05 * soft((secs - SHAKE - RISE) / LOOK); return o; }       // it leans to look where it's off to
  const back = secs >= p.back, u = back ? going(1 - (secs - p.back) / p.w) : going((secs - p.out) / p.w), gone = u * far, on = secs < p.stop;
  o.dir = back ? 1 : -1; o.x = -gone;
  if (on) {
    const k = clamp(gone / 40), walked = back ? far - gone : gone;
    feet.forEach((f, i) => Object.assign(f, step(walked, i, o.dir, k)));
    const beat = walked / CYCLE * 2 * Math.PI;
    o.lift += Math.abs(Math.sin(beat)) * 7 * k; o.tilt = Math.cos(beat) * .035 * k - o.dir * .02 * k + (back ? 0 : .05 * (1 - k)); o.steps = Math.floor(walked / (CYCLE / 2)) + (back ? 1000 : 0);
  }
  if (secs >= p.spin) o.wide = Math.cos(soft((secs - p.spin) / SPIN) * 2 * Math.PI);                  // round it turns, like the card it is
  return o;
}
/** Where a leg bends, between its hip and its ankle: a hen's leg bends out behind it. */
export function bend(hx, hy, ax, ay, dir) {
  const dx = ax - hx, dy = ay - hy, l = Math.min(Math.hypot(dx, dy) || 1, UPPER + LOWER - .01), a = (UPPER ** 2 - LOWER ** 2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, UPPER ** 2 - a * a)), nx = dy / l, ny = -dx / l, s = nx * -dir >= 0 ? 1 : -1;
  return [hx + dx / l * a + nx * h * s, hy + dy / l * a + ny * h * s];
}
