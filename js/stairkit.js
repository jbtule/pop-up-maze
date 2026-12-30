// Pieces the staircases (js/stairs.js) share: papers, windows, handrails, and what's in the enchantress's room when they step in.
import * as T from 'three';
import { archPath, cream, mat, mesh, rnd } from './paper.js';
import { IN, R, STEPS, glow, heightAt, onWall } from './climb.js';

const PI = Math.PI;
export const plain = (color, o) => mat({ color, side: T.DoubleSide, ...o }), bright = color => new T.MeshBasicMaterial({ color });
export const gold = plain('#f0b63c'), purple = plain('#7b4fc0'), night = bright('#262a63'), moon = bright('#ffe9a6'), sky = bright('#ffe9a6'), hot = bright('#ffe58a');

/** What's outside the windows: night, or day with the sun where the moon was, and no stars. */
export function daylight(on) { night.color.set(on ? '#8ccdf4' : '#262a63'); moon.color.set(on ? '#ffd84d' : '#ffe9a6'); sky.visible = !on; }

export function drawn(w, h, draw, across = 1, up = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(across, up); return t;
}
export function star2(g, x, y, r, fill) { g.fillStyle = fill; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, q = i % 2 ? r * .47 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.sin(a) * q, y - Math.cos(a) * q); } g.fill(); }
const grain = (g, w, h) => { for (let i = 0; i < 5000; i++) { g.fillStyle = Math.random() < .5 ? '#ffffff12' : '#1a1a5012'; g.fillRect(rnd(0, w), rnd(0, h), 2, 2); } };
/* Three ways to cover a wall. Each fills one 512 square that repeats. */
/** Rows of rounded stones, like the maze's walls but laid close. */
export const stones = (base, tints) => (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 8; r++) for (let q = -1; q < 5; q++) { g.fillStyle = tints[Math.random() * tints.length | 0]; g.beginPath(); g.roundRect(q * 128 + (r % 2) * 64 + 4, r * 64 + 4, 120, 56, 12); g.fill(); }
  grain(g, w, h);
};
/** Diamond tiles with a little star in each. */
export const tiles = (base, line, mark) => (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = line; g.lineWidth = 5;
  for (let i = -4; i < 8; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128 + s * 512, 512); g.stroke(); }
  for (let r = 0; r <= 8; r++) for (let q = 0; q <= 4; q++) star2(g, q * 128 + (r % 2 ? 0 : 64), r * 64, 11, mark); grain(g, w, h);
};
/** Wide stripes with stars scattered over them. */
export const stripes = (base, line, mark) => (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = line; for (let i = 0; i < 6; i++) g.fillRect(i * 512 / 6, 0, 512 / 12, h);
  for (let i = 0; i < 15; i++) star2(g, 24 + (i * 137) % 464, 24 + (i * 211) % 464, 7 + i % 3 * 3, mark); grain(g, w, h);
};
/** Plaster between timbers. */
export const timber = (base, wood) => (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); grain(g, w, h); g.fillStyle = wood; g.fillRect(0, 0, 40, h); g.fillRect(0, 0, w, 36);
  g.beginPath(); g.moveTo(40, 230); g.lineTo(40, 180); g.lineTo(220, 36); g.lineTo(282, 36); g.fill();
};
/** The papers a tower needs: its round wall, the flat walls, and inside her room. */
export const papers = (well, flat, inner) => ({
  wall: mat({ map: drawn(512, 512, well, 9, 3.2), side: T.BackSide }), front: plain('#ffffff', { map: drawn(512, 512, flat, .28, .28) }),
  side: plain('#ffffff', { map: drawn(512, 512, flat, 1.9, 1.8) }), room: mat({ map: drawn(512, 512, inner, 5, 1.4), side: T.BackSide }),
});
/** Planks, across across × up of them. */
export const planks = (colors, seam, across = .4, up = .4) => drawn(256, 256, (g, w) => { for (let i = 0; i < 4; i++) { g.fillStyle = colors[i]; g.fillRect(i * 64, 0, 64, w); g.fillStyle = seam; g.fillRect(i * 64, 0, 4, w); } }, across, up);

/* The shapes of windows, standing on 0, w wide and h high. */
export const arched = (w, h) => { const s = new T.Shape(); archPath(s, 0, w, h).closePath(); return s; };
export const round = (w, h) => { const s = new T.Shape(); s.absarc(0, h / 2, w / 2, 0, PI * 2); return s; };
export const ogee = (w, h) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h * .48); s.bezierCurveTo(-w * .72, h * .74, -w * .18, h * .76, 0, h); s.bezierCurveTo(w * .18, h * .76, w * .72, h * .74, w / 2, h * .48); s.lineTo(w / 2, 0); s.closePath(); return s; };
export const lancet = (w, h) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h * .55); s.quadraticCurveTo(-w * .46, h * .82, 0, h); s.quadraticCurveTo(w * .46, h * .82, w / 2, h * .55); s.lineTo(w / 2, 0); s.closePath(); return s; };
export const cut = (shape, depth) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 16 });
export const star = (r, d = .06) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, q = i % 2 ? r * .47 : r; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } return cut(s, d); };
/** A window. shape: one of those above. in it: the glass, and with the night outside, a moon and stars. */
export function pane(to, x, y, z, shape, w, h, frame, glass = night) {
  const o = new T.Group(); o.position.set(x, y, z); to.add(o);
  mesh(cut(shape(w + .4, h + .4), .14), frame, o, 0, -.2, 0); mesh(cut(shape(w, h), .05), glass, o, 0, 0, .12).castShadow = false;
  if (glass === night) for (const [a, b, r] of [[.13, .62, .17], [-.24, .5, .04], [-.1, .3, .035], [.25, .36, .045]]) mesh(new T.CircleGeometry(r * w / 1.2, 16), r > .1 ? moon : sky, o, a * w, b * h, .18).castShadow = false;
  return o;
}

/** Where things go on the round wall beside the stairs: each is put at the height the stairs are there, dy higher. list: [how much of a turn, dy, what(o)] */
export const beside = (g, list) => list.forEach(([k, dy, what]) => { const o = onWall(new T.Group(), k * 2 * PI, heightAt(k * 2 * PI) + dy, .03); g.add(o); what(o); });
/** On step i's open edge: a group there, turned so -z is the way up. */
export function edge(p, w) { const b = new T.Group(); b.position.set((IN + .16) * Math.cos(w / 2) - R, 0, -(IN + .16) * Math.sin(w / 2)); b.rotation.y = w / 2; p.add(b); return b; }
/** A length of handrail over step i, sloping up with the stairs, and level at the top. */
export function handrail(b, i, y, thick, m) { mesh(new T.BoxGeometry(thick * 1.3, thick, .95), m, b, 0, i < STEPS ? y : y + .13, 0).rotation.x = i < STEPS ? .31 : 0; }
/** A banner with a star, on a rod. */
export function hang(to, x, y, z, long, cloth, rod) {
  const s = new T.Shape(); s.moveTo(-.6, 0); s.lineTo(.6, 0); s.lineTo(.6, -long); s.lineTo(0, -long + .5); s.lineTo(-.6, -long); s.closePath();
  mesh(new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }), [cloth, cream], to, x, y, z); mesh(new T.CylinderGeometry(.06, .06, 1.6, 8), rod, to, x, y + .02, z + .04).rotation.z = PI / 2; mesh(star(.36), gold, to, x, y - long * .42, z + .05);
}
/** A picture in a gold frame. svg: w wide and h high. wide, high: how big it hangs. */
export function framed(to, svg, w, h, wide, high) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), k = 640 / Math.max(wide, high); c.width = wide * k; c.height = high * k; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  g.fillStyle = '#4a2140'; g.fillRect(0, 0, c.width, c.height);
  const i = new Image(), ready = new Promise(done => { i.onload = () => { g.drawImage(i, 0, 0, c.width, c.height); done(g); t.needsUpdate = true; }; });
  i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${c.width}" height="${c.height}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${svg}</svg>`);
  mesh(new T.BoxGeometry(wide + .36, high + .38, .14), gold, to, 0, high / 2 + .09, .07); mesh(new T.BoxGeometry(wide + .14, high + .16, .08), plain('#6b4326'), to, 0, high / 2 + .09, .13); mesh(new T.PlaneGeometry(wide, high), mat({ map: t }), to, 0, high / 2 + .09, .18).castShadow = false;
  to.userData.picture = { wide: wide + .36, high: high + .38, y: high / 2 + .09 };   // they stop to look at it (js/climb.js)
  return { ready, width: c.width, height: c.height };
}
/** Someone's portrait, with their name on it. */
export function portrait(to, svg, w, h, name) {
  const k = 84 / w, p = framed(to, `<defs><radialGradient id="b" cy=".44" r=".7"><stop stop-color="#a8506a"/><stop offset="1" stop-color="#4a2140"/></radialGradient></defs><path d="M0 0H100V125H0Z" fill="url(#b)"/><g transform="translate(8 ${102.5 - h * k}) scale(${k})">${svg}</g><rect x="11" y="105.5" width="78" height="15" rx="3" fill="#f0b63c"/>`, 100, 125, 1.94, 2.42);
  lettered(p, name, p.width * .098, p.height * .906, p.width * .73);
}
/** Words on a picture's name plate, once it's drawn. y: their middle. room: as wide as they may be. */
const lettered = (p, name, size, y, room) => p.ready.then(g => { g.fillStyle = '#2b1a2e'; g.font = `800 ${size}px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, p.width / 2, y, room); });
/** A painting 320 by 240, with its title on a plate under it. wide: how big it hangs. */
export function titled(to, { svg, w, h }, wide, name) {
  const under = 40, all = h + under, q = new T.Group(); q.position.set(0, -under / w * wide / 2, .16); to.add(q);
  const p = framed(q, `<path d="M0 0H${w}V${all}H0Z" fill="#4a2140"/><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg><path d="M0 ${h}H${w}" stroke="#f0b63c" stroke-width="3"/><rect x="36" y="${h + 6.5}" width="${w - 72}" height="28" rx="5" fill="#f0b63c"/>`, w, all, wide, wide * all / w);
  lettered(p, name, p.height * .08, p.height * (h + 21.5) / all, p.width * .73);
}

/** The beams under her floor. */
export const beams = (h, m) => { for (const z of [-1.3, -3.1, -4.9]) { const a = -IN + z * .57, b = -IN + Math.sqrt(R * R - z * z); mesh(new T.BoxGeometry(b - a - .1, .3, .34), m, h, (a + b) / 2, -.6, z); } };
/** What shows through her door: a carpet, and her table with three gifts, always the same plain ones. */
export function gifts(h, x, top, front, cloth) {
  const t = new T.Group(), m = (g, mt, a, y, z = 0) => mesh(g, mt, t, a, y, z); t.position.set(x - 1.15, 0, -3.1); t.rotation.y = .35; h.add(t);
  mesh(new T.BoxGeometry(1.5, .03, 2.6), cloth, h, x, .02, -1.3); m(new T.BoxGeometry(2.8, .85, .8), front, 0, .42); m(new T.BoxGeometry(3, .1, 1), top, 0, .9); m(new T.BoxGeometry(.8, .94, 1.04), cloth, 0, .47);
  for (const q of [-.95, 0, .95]) { m(new T.BoxGeometry(.6, .48, .5), purple, q, 1.19); m(new T.BoxGeometry(.67, .13, .57), purple, q, 1.47); m(new T.BoxGeometry(.12, .62, .59), gold, q, 1.25); for (const s of [-1, 1]) m(new T.TorusGeometry(.11, .035, 6, 14), gold, q + s * .1, 1.62).rotation.z = s * .5; }
}
/** The wall behind it: what's in the middle, and what's on each side. */
export const behind = (h, middle, each) => { for (const [a, s] of [[.18, -1], [.5, 0], [.82, 1]]) { const o = new T.Group(); o.position.set(-IN + Math.sin(a) * (R - .2), 0, -Math.cos(a) * (R - .2)); o.rotation.y = -a; h.add(o); (s ? each : middle)(o, s); } };
