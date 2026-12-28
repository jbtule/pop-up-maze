// The parchment the magic map is on: skin with blotches, fibers and freckles, browned and uneven at its edges. Drawn once for each
// size, never while they walk. It's the same every time, and has nothing on it that could be taken for part of the maze.
import { seeded } from './maze.js';

/** Draws a sheet w by h, with soft waves cut into its left and right edges (edge: how deep, 0 for straight). */
export function parchment(g, w, h, edge = 5) {
  const r = seeded(11), big = Math.max(w, h), side = (at, dir) => {
    const out = [];
    for (let y = 0; y <= h; y += 3) out.push([at + dir * edge * (.45 + .3 * Math.sin(y * .043 + at) + .17 * Math.sin(y * .127 + 2) + .12 * (r() - .5)), y]);
    return out;
  };
  const left = side(0, 1), right = side(w, -1);
  g.save();
  g.beginPath(); for (const [x, y] of [...left, ...right.reverse()]) g.lineTo(x, y); g.closePath(); g.clip();
  g.fillStyle = '#ecd6a2'; g.fillRect(0, 0, w, h);
  const blot = (x, y, s, rgb, a) => { const p = g.createRadialGradient(x, y, 0, x, y, s); p.addColorStop(0, `rgba(${rgb},${a})`); p.addColorStop(.6, `rgba(${rgb},${a * .55})`); p.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = p; g.fillRect(x - s, y - s, s * 2, s * 2); };
  for (let i = 0; i < 46; i++) blot(r() * w, r() * h, big * (.05 + r() * .16), i % 2 ? '252,238,202' : '193,142,78', i % 2 ? .4 : .17);
  // fibers, light and dark
  g.lineCap = 'round';
  for (let i = 0, n = w * h / 420; i < n; i++) {
    const x = r() * w, y = r() * h, a = r() * 7, l = 3 + r() * 11, b = a + (r() - .5) * .5;
    g.strokeStyle = r() < .5 ? `rgba(255,247,220,${.12 + r() * .25})` : `rgba(139,92,42,${.05 + r() * .13})`; g.lineWidth = .4 + r() * .7;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .5, x + Math.cos(b) * l, y + Math.sin(b) * l); g.stroke();
  }
  for (let i = 0, n = w * h / 1500; i < n; i++) { g.fillStyle = `rgba(116,72,30,${.08 + r() * .2})`; g.beginPath(); g.arc(r() * w, r() * h, .4 + r() * r() * 1.5, 0, 7); g.fill(); }
  // browned toward the edges, more in some places than others
  for (let i = 0, n = Math.ceil((w + h) / 16); i < n; i++) { const t = r() * 2 * (w + h), s = 16 + r() * 38, [x, y] = t < w ? [t, 0] : t < w * 2 ? [t - w, h] : t < w * 2 + h ? [0, t - w * 2] : [w, t - w * 2 - h]; blot(x, y, s, '134,80,30', .26); }
  if (edge) for (const [line, a, l] of [[left, .16, 9], [left, .5, 2.2], [right, .16, 9], [right, .5, 2.2]]) { g.strokeStyle = `rgba(96,54,18,${a})`; g.lineWidth = l; g.beginPath(); for (const [x, y] of line) g.lineTo(x, y); g.stroke(); }
  g.restore();
}
/** The rest of the sheet, rolled up on a wooden rod with a knob at each end. */
export function roll(g, w, h) {
  const round = (stops, y0 = 0, y1 = h) => { const s = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([at, c]) => s.addColorStop(at, c)); return s; };
  const wood = round([[0, '#4a2a17'], [.3, '#a9703f'], [.45, '#c08650'], [1, '#3a1f10']]), k = h * .32;
  for (const flip of [0, 1]) {
    g.save(); if (flip) { g.translate(w, 0); g.scale(-1, 1); }
    g.fillStyle = wood; g.beginPath(); g.roundRect(k * .7, h * .24, k * 1.6, h * .52, 1); g.fill();
    g.beginPath(); g.ellipse(k * .6, h / 2, k * .6, h * .4, 0, 0, 7); g.fill();
    g.fillStyle = '#2c160a66'; g.fillRect(k * 1.12, h * .24, 1.2, h * .52);
    g.restore();
  }
  const x = k * 1.5, W = w - x * 2;
  g.save(); g.translate(x, 0); g.beginPath(); g.roundRect(0, 0, W, h, [h * .16, h * .16, h * .16, h * .16]); g.clip();
  parchment(g, W, h, 0);
  g.fillStyle = round([[0, '#5a3211b0'], [.16, '#7a4a1c50'], [.36, '#fff3cf90'], [.55, '#b0793a20'], [.8, '#6b3d1690'], [1, '#3d2009d0']]); g.fillRect(0, 0, W, h);
  // where one turn of the sheet lies over the next, and the turns seen at the ends
  g.strokeStyle = '#5a321170'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= W; i += 4) g.lineTo(i, h * .7 + Math.sin(i * .05) * h * .025 + Math.sin(i * .17) * h * .015); g.stroke();
  for (const at of [0, W]) { const s = g.createLinearGradient(at, 0, at ? W - 7 : 7, 0); s.addColorStop(0, '#4a270ca0'); s.addColorStop(1, '#4a270c00'); g.fillStyle = s; g.fillRect(at ? W - 7 : 0, 0, 7, h); }
  g.restore();
}
/** Puts a sheet behind what's in el, and a new one whenever its size changes. draw: parchment or roll. */
export function dress(el, draw = parchment, edge) {
  const cv = document.createElement('canvas'); cv.className = 'sheet'; cv.setAttribute('aria-hidden', 'true'); el.prepend(cv);
  new ResizeObserver(() => {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio, 2);
    if (!w || !h || (cv.width === Math.round(w * d) && cv.height === Math.round(h * d))) return;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const g = cv.getContext('2d'); g.scale(d, d); draw(g, w, h, edge);
  }).observe(el);
}
