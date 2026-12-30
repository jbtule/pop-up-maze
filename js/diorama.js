// Scenes outside the maze: cards cut from the approved drawings, standing at different depths. The camera has the
// drawings' own perspective, so from the front a scene is the drawing, and it comes apart in depth as the view moves.
// Everything is placed by its spot on the 1180 x 820 page, and how far away it stands.
import * as T from 'three';
import { halo } from './halo.js';
import { PIECES } from './pieces.js';

export const F = 1376, MX = 705, MY = -169;              // the drawings' eye: how long its lens is, and the spot on the page level with it
/** Where a spot on the page is, d away. */
export const place = (x, y, d) => new T.Vector3((x - MX) * d / F, (MY - y) * d / F, -d);
export const flat = o => new T.MeshBasicMaterial({ side: T.DoubleSide, ...o });

/** A path from a drawing (M H V Q T Z, all absolute) as a shape. Down the page is down. */
export function shapeOf(d) {
  const s = new T.Shape(), tok = d.match(/[a-zA-Z]|-?\d*\.?\d+/g);
  let x = 0, y = 0, cx = 0, cy = 0, cmd = '';
  for (let i = 0; i < tok.length;) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
    const n = () => +tok[i++];
    if (cmd === 'Z') continue;
    if (cmd === 'M') { x = n(); y = n(); s.moveTo(x, -y); cmd = 'L'; continue; }
    if (cmd === 'L') { x = n(); y = n(); s.lineTo(x, -y); }
    if (cmd === 'H') { x = n(); s.lineTo(x, -y); }
    if (cmd === 'V') { y = n(); s.lineTo(x, -y); }
    if (cmd === 'Q') { cx = n(); cy = n(); x = n(); y = n(); s.quadraticCurveTo(cx, -cy, x, -y); continue; }
    if (cmd === 'T') { cx = 2 * x - cx; cy = 2 * y - cy; x = n(); y = n(); s.quadraticCurveTo(cx, -cy, x, -y); continue; }
    cx = x; cy = y;
  }
  return s;
}

/** Cut-out land: a shape shaded from top to bottom, with a pale paper edge. */
export function land(d, depth, [top, bottom, y0, y1], edge, width = 3) {
  const g = new T.Group(), shape = shapeOf(d), geo = new T.ShapeGeometry(shape, 24), p = geo.attributes.position, a = new T.Color(), b = new T.Color(), c = new T.Color();
  geo.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(p.count * 3), 3));
  g.add(new T.Mesh(geo, flat({ vertexColors: true })));
  const pts = shape.getPoints(24), side = [], index = [];
  pts.forEach((q, i) => {
    const u = pts[Math.max(0, i - 1)], v = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(v.x - u.x, v.y - u.y) || 1, nx = -(v.y - u.y) / l * width / 2, ny = (v.x - u.x) / l * width / 2;
    side.push(q.x + nx, q.y + ny, .4, q.x - nx, q.y - ny, .4);
    if (i) index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
  });
  const line = new T.BufferGeometry(); line.setAttribute('position', new T.Float32BufferAttribute(side, 3)); line.setIndex(index);
  const rim = flat({}); g.add(new T.Mesh(line, rim));
  /** Other colors, for another time of day. */
  g.userData.paint = (top, bottom, edge) => {
    a.set(top); b.set(bottom); rim.color.set(edge); geo.attributes.color.needsUpdate = true;
    for (let i = 0; i < p.count; i++) geo.attributes.color.setXYZ(i, ...c.copy(a).lerp(b, Math.min(1, Math.max(0, (-p.getY(i) - y0) / (y1 - y0)))));
  };
  g.userData.paint(top, bottom, edge);
  g.position.copy(place(0, 0, depth)); g.scale.setScalar(depth / F);
  return g;
}

/** What's behind everything, shaded from top to bottom. */
export function backdrop(scene, colors) { scene.background = shaded(colors); }
export function shaded(colors) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 4; c.height = 512;
  const s = g.createLinearGradient(0, 0, 0, 512); colors.forEach((k, i) => s.addColorStop(i / (colors.length - 1), k)); g.fillStyle = s; g.fillRect(0, 0, 4, 512);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
export const glow = halo([255, 234, 176], [255, 217, 112], 230);
export function glowAt(x, y, d, r, opacity, to) { const s = new T.Sprite(new T.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, opacity })); s.position.copy(place(x, y, d)); s.scale.setScalar(2 * r * d / F); s.renderOrder = -d; to.add(s); return s; }

const drawn = new Map();
function texture(name, w, h, src) {
  if (!drawn.has(name)) drawn.set(name, (async () => {
    const im = new Image(), k = Math.min(3, 2048 / Math.max(w, h));
    im.src = src ? 'data:image/svg+xml,' + encodeURIComponent(src) : new URL(`../art/${name}.svg${new URL(import.meta.url).search}`, import.meta.url).href; await im.decode();
    const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  })());
  return drawn.get(name);
}
/** A piece of the drawing on a hinge along its foot. x, y: where the middle of its foot goes, if not where it was.
    across: the page's x it turns about, if not its middle. */
export async function card(name, depth, { x, y, foot = 0, scale = 1, across } = {}) {
  const [bx, by, w, h] = PIECES[name], map = await texture(name, w, h), mid = bx + w / 2;
  return stood(map, w, h, depth, { x: x ?? across ?? mid, y: y ?? by + h - foot, foot, scale, off: mid - (across ?? mid) });
}
/** The same for any SVG picture, w by h. */
export async function picture(name, svg, w, h, depth, at) { return stood(await texture('own:' + name, w, h, svg), w, h, depth, { foot: 0, scale: 1, off: 0, ...at }); }
function stood(map, w, h, depth, { x, y, foot, scale, off }) {
  const k = depth / F * scale, g = new T.Group();
  const m = new T.Mesh(new T.PlaneGeometry(w * k, h * k).translate(off * k, (h / 2 - foot) * k, 0), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: T.DoubleSide }));
  m.renderOrder = -depth;
  g.add(m); g.position.copy(place(x, y, depth)); g.userData.d = depth;
  return g;
}

/** The part of the page to show: all of `box` fits, and there's more on whichever sides there's room. */
export function frameOf([x0, y0, x1, y1], w, h) {
  const k = Math.min(w / (x1 - x0), h / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return [cx - w / k / 2, cy - h / k / 2, cx + w / k / 2, cy + h / k / 2];
}
export function aim(cam, [x0, y0, x1, y1]) {
  const n = 1;
  cam.projectionMatrix.makePerspective((x0 - MX) * n / F, (x1 - MX) * n / F, (MY - y0) * n / F, (MY - y1) * n / F, n, 300);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
}
/** Settles past flat and back, as paper does. */
export const spring = k => { const c = 1.5; k = Math.min(1, Math.max(0, k)); return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
