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
/** How far the page is turned on the device, in the sensors' terms: 0 upright, 90 with the top at the left. says:
    window.orientation, which counts from upright like the sensors do. angle: screen.orientation's, only for where there's no
    other: an iPad counts it from its side, and an iPhone the other way round. A game just opened on an iPhone or iPad held
    sideways can be told 0 (WebKit bug 315120), so there, on a wide page, the side that's down decides. */
export function turnedOf({ says, angle = 0, apple = false, wide = false, beta = 0, gamma = 0 }) {
  if (says === undefined) return angle;
  const b = beta * RAD, x = Math.cos(b) * Math.sin(gamma * RAD);
  return apple && wide && says % 180 === 0 && Math.abs(x) > Math.abs(Math.sin(b)) ? (x < 0 ? 90 : -90) : says;
}
/** How the ith thing on a string swings, so they don't all move as one: how quickly, how far it follows the lean, and how
    soon it settles. Neighbors come out far apart. */
export function ownSwing(i) {
  const a = (i * .618034) % 1, b = (i * .754878 + .4) % 1;
  return { pace: 2.8 + a * 3.4, follow: .65 + b * .55, ease: .16 + ((a + b) % 1) * .2 };
}
/** The lean now, or 0 if it isn't known. */
export const leaning = () => lean;
function tilted({ beta, gamma }) {
  if (beta === null || gamma === null) return;
  lean = leanOf(beta, gamma, turnedOf({ says: globalThis.orientation, angle: screen.orientation?.angle, apple: asks, wide: innerWidth > innerHeight, beta, gamma }));
}
function listen() {
  if (on) return;
  on = true;
  addEventListener('deviceorientation', tilted);
}
const asks = typeof E?.requestPermission === 'function';
if (E && !asks) listen();
if (asks) E.requestPermission().then(a => { if (a === 'granted') listen(); }).catch(() => { /* not without a tap */ }); // already allowed, before the game loaded itself again
/** From a tap, on a device that has to ask. */
export function ask() { if (asks && !on) E.requestPermission().then(a => { if (a === 'granted') listen(); }).catch(() => { /* then they only swing when tapped */ }); }
