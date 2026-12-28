// Which way is down, as the device is held, so what hangs on the start screen can swing. iPhones and iPads want to be asked
// first, and only from a tap. The answer lasts until the game is closed.
const E = globalThis.DeviceOrientationEvent, RAD = Math.PI / 180, MOST = 32 * RAD;
let lean = 0, on = false;

/** How far down is from the bottom of the screen, in radians: more than 0 when it's toward the right. beta, gamma: how the
    device is turned, in degrees. turned: how far the page is turned on it. Lying flat, nothing hangs, so it's close to 0. */
export function leanOf(beta, gamma, turned = 0) {
  const b = beta * RAD, g = gamma * RAD, a = turned * RAD, x = Math.cos(b) * Math.sin(g), y = -Math.sin(b);  // down, across and up the device
  const right = x * Math.cos(a) - y * Math.sin(a), up = x * Math.sin(a) + y * Math.cos(a);
  return Math.max(-MOST, Math.min(MOST, Math.atan2(right, Math.max(.5, -up))));
}
/** How the ith thing on a string swings, so they don't all move as one: how quickly, how far it follows the lean, and how
    soon it settles. Neighbors come out far apart. */
export function ownSwing(i) {
  const a = (i * .618034) % 1, b = (i * .754878 + .4) % 1;
  return { pace: 2.8 + a * 3.4, follow: .65 + b * .55, ease: .16 + ((a + b) % 1) * .2 };
}
/** The lean now, or 0 if it isn't known. */
export const leaning = () => lean;
function listen() {
  if (on) return;
  on = true;
  addEventListener('deviceorientation', e => { if (e.beta !== null && e.gamma !== null) lean = leanOf(e.beta, e.gamma, screen.orientation?.angle ?? globalThis.orientation ?? 0); });
}
const asks = typeof E?.requestPermission === 'function';
if (E && !asks) listen();
if (asks) E.requestPermission().then(a => { if (a === 'granted') listen(); }).catch(() => { /* not without a tap */ }); // already allowed, before the game loaded itself again
/** From a tap, on a device that has to ask. */
export function ask() { if (asks && !on) E.requestPermission().then(a => { if (a === 'granted') listen(); }).catch(() => { /* then they only swing when tapped */ }); }
