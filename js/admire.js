// Stopping on the stairs to look at the painting (js/climb.js): how fast they go near it, how far round they've turned, and where
// they stand so all of it is in view. Only numbers, so it can be tested.

/** How long they stand looking at it, in seconds. */
export const HOLD = 1.7;
const BRAKE = 5, TURN = 5, WIDE = 108;
const smooth = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
/** How much of full speed they go at d, with the painting's spot at stop: slowing before it, and picking up after. */
export const pace = (d, stop) => Math.min(1, .11 + Math.abs(stop - d) / BRAKE);
/** How far they've turned to it: 0 is the way they're going, 1 is right at it. */
export const facing = (d, stop) => smooth(1 - Math.abs(stop - d) / TURN);
/** One moment on: a is { d, held }. Never past the painting until they've looked for HOLD. go: how far they'd go at full speed. */
export function onward(a, stop, go, dt) {
  if (a.held >= HOLD) return { d: a.d + go * pace(a.d, stop), held: a.held };
  const d = Math.min(stop, a.d + go * pace(a.d, stop));
  return { d, held: d === stop ? a.held + dt : 0 };
}
/** Where to stand for a picture wide by high: how far back, up to most, and the lens (degrees, top to bottom), wider only if that's not enough. */
export function stand(wide, high, aspect, fov, most) {
  const half = Math.max(high, wide / aspect) / 2 * 1.12, back = Math.min(most, half / Math.tan(fov * Math.PI / 360));
  return { back, fov: Math.min(WIDE, Math.max(fov, Math.atan(half / back) * 360 / Math.PI)) };
}
