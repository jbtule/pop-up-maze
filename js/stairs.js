// What each staircase is made of (js/climb.js builds and climbs it). In the same order as the enchantress's rooms, to match them
// and the towers outside. One that isn't here yet is skipped: they go straight up to her.
//   wall, floor, top, front, door    papers. dark: what's far off
//   steps, trim, band                the steps by turns, their front edge, and the bands round the wall
//   deck, room        her room's floor (the well's ceiling, from below) and its wall inside
//   rail(p, i, w)     what stands on step i's open edge. bolts: what's on the doors
//   over, far, inside what's on the wall her door is in, on her room's other wall (made of side), and what shows through the door.
//                     x: where the door is
//   dress(g)          everything else. Returns what moves, called with the time
import * as T from 'three';
import { archPath, cream, mat, mesh, rnd } from './paper.js';
import { IN, R, TALL, glow, heightAt, onWall, spot } from './climb.js';

const PI = Math.PI, plain = (color, o) => mat({ color, side: T.DoubleSide, ...o }), bright = color => new T.MeshBasicMaterial({ color });
function drawn(w, h, draw, across = 1, up = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(across, up); return t;
}
/* Rows of rounded stones, like the maze's walls but laid close. */
const stones = (base, tints, across, up) => drawn(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 8; r++) for (let q = -1; q < 5; q++) { g.fillStyle = tints[Math.random() * tints.length | 0]; g.beginPath(); g.roundRect(q * 128 + (r % 2) * 64 + 4, r * 64 + 4, 120, 56, 12); g.fill(); if (q < 0 || q > 2) continue; }
  for (let i = 0; i < 5000; i++) { g.fillStyle = Math.random() < .5 ? '#ffffff12' : '#1a1a5012'; g.fillRect(rnd(0, w), rnd(0, h), 2, 2); }
}, across, up);
const arch = (w, h, d) => { const s = new T.Shape(); archPath(s, 0, w, h).closePath(); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 16 }); };
const star = (r, d = .06) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, q = i % 2 ? r * .47 : r; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); };
const gold = plain('#f0b63c');

/* The keep: heavy stone, a parapet, torches, red banners, and barred windows with the night outside. */
function keep() {
  const block = plain('#a5a2cc'), dark = plain('#86829f'), iron = plain('#38355a'), oak = plain('#6b4326'), red = plain('#c8453c'), flame = bright('#ff9a3c'), hot = bright('#ffe58a'), night = bright('#262a63'), sky = bright('#ffe9a6');
  const wall = mat({ map: stones('#565380', ['#6f6c99', '#66638f', '#7976a3', '#6b6895'], 9, 3.2), side: T.BackSide }), front = plain('#ffffff', { map: stones('#8481ad', ['#a9a6cf', '#9f9cc6', '#b3b0d8'], .28, .28) });
  const flames = [];
  const hang = (to, x, y, z, long) => {
    const s = new T.Shape(); s.moveTo(-.6, 0); s.lineTo(.6, 0); s.lineTo(.6, -long); s.lineTo(0, -long + .5); s.lineTo(-.6, -long); s.closePath();
    mesh(new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }), [red, cream], to, x, y, z); const rod = mesh(new T.CylinderGeometry(.06, .06, 1.6, 8), oak, to, x, y + .02, z + .04); rod.rotation.z = PI / 2; mesh(star(.36), gold, to, x, y - long * .42, z + .05);
  };
  // On both of her room's outside walls: a ledge along the top, a row of blocks holding it up, and a lit window
  const trims = (h, x) => { mesh(new T.BoxGeometry(R, .16, .16), cream, h, x, 5.3, .24); mesh(new T.BoxGeometry(R, .3, .3), block, h, x, -.28, .22); for (let i = 0; i < 7; i++) mesh(new T.BoxGeometry(.4, .4, .34), dark, h, x - R / 2 + .7 + i * .92, -.6, .2); };
  const lit = (h, x) => { mesh(arch(1.75, 2.5, .1), cream, h, x, .95, .18); mesh(arch(1.35, 2.1, .06), hot, h, x, 1.12, .26); for (const b of [-.3, .3]) mesh(new T.CylinderGeometry(.035, .035, 2, 6), iron, h, x + b, 2.05, .36); mesh(new T.BoxGeometry(1.95, .16, .34), cream, h, x, .95, .3); glow(h, x, 2, 1, 4, .3); };
  return {
    dark: '#2b2950', wall, front, door: oak, trim: cream, band: cream, top: plain('#3d3a62'),
    floor: mat({ map: drawn(1024, 1024, (g, w) => {              // rings of flagstones, round a star
      g.fillStyle = '#54517d'; g.fillRect(0, 0, w, w); g.translate(w / 2, w / 2);
      for (let r = 0; r < 6; r++) for (let i = 0, n = 6 + r * 6; i < n; i++) { const a = (i + .5 * (r % 2)) / n * 2 * PI, b = a + 2 * PI / n, r0 = 90 + r * 72, r1 = r0 + 66; g.fillStyle = ['#8a87b3', '#7f7ca8', '#9693be'][(i * 7 + r) % 3]; g.beginPath(); g.arc(0, 0, r1, a + .012, b - .012); g.arc(0, 0, r0, b - .016, a + .016, true); g.fill(); }
      g.fillStyle = '#c8453c'; g.beginPath(); g.arc(0, 0, 84, 0, 7); g.fill(); g.fillStyle = '#f0b63c'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, q = i % 2 ? 32 : 68; g[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, -Math.cos(a) * q); } g.fill();
    }) }),
    steps: [block, dark],
    rail(p, i, w) {                                      // a parapet with battlements, like the tower's top
      const tall = i % 2 ? .62 : 1.02, b = new T.Group(); b.position.set((IN + .16) * Math.cos(w / 2) - R, 0, -(IN + .16) * Math.sin(w / 2)); b.rotation.y = w / 2; p.add(b);
      mesh(new T.BoxGeometry(.32, tall, .87), block, b, 0, tall / 2, 0); mesh(new T.BoxGeometry(.42, .09, .9), cream, b, 0, tall + .04, 0);
    },
    bolts(d, s) { for (const y of [.55, 1.75]) mesh(new T.BoxGeometry(1.02, .13, .2), iron, d, s * .52, y, .06); const k = mesh(new T.TorusGeometry(.13, .035, 8, 18), gold, d, s * 1.02, 1.25, .2); k.castShadow = false; },
    deck: plain('#ffffff', { map: drawn(256, 256, (g, w) => { for (let i = 0; i < 4; i++) { g.fillStyle = ['#a57a5c', '#97704f', '#ad8263', '#9b7355'][i]; g.fillRect(i * 64, 0, 64, w); g.fillStyle = '#6b4a37'; g.fillRect(i * 64, 0, 4, w); } }, .4, .4) }), room: mat({ map: stones('#8d6f86', ['#a98a9c', '#a08296', '#b394a4'], 5, 1.4), side: T.BackSide }),
    side: plain('#ffffff', { map: stones('#8481ad', ['#a9a6cf', '#9f9cc6', '#b3b0d8'], 1.9, 1.8) }),
    over(h, x) { mesh(star(.42), gold, h, x, 4.1, .22); trims(h, R / 2 - IN); lit(h, -1.5); for (const z of [-1.3, -3.1, -4.9]) { const a = -IN + z * .57, b = -IN + Math.sqrt(R * R - z * z); mesh(new T.BoxGeometry(b - a - .1, .3, .34), oak, h, (a + b) / 2, -.6, z); } },   // and the beams under her floor
    far(h) { trims(h, -R / 2); lit(h, -4.6); hang(h, -2, 4.4, .24, 2.9); },
    inside(h, x) {                                       // what shows through her door: a red carpet, and her table with three gifts
      const purple = plain('#7b4fc0'), t = new T.Group(), m = (g, mt, a, y, z = 0) => mesh(g, mt, t, a, y, z); t.position.set(x - 1.15, 0, -3.1); t.rotation.y = .35; h.add(t);
      mesh(new T.BoxGeometry(1.5, .03, 2.6), red, h, x, .02, -1.3); m(new T.BoxGeometry(2.8, .85, .8), block, 0, .42); m(new T.BoxGeometry(3, .1, 1), cream, 0, .9); m(new T.BoxGeometry(.8, .94, 1.04), red, 0, .47);
      for (const q of [-.95, 0, .95]) { m(new T.BoxGeometry(.6, .48, .5), purple, q, 1.19); m(new T.BoxGeometry(.67, .13, .57), purple, q, 1.47); m(new T.BoxGeometry(.12, .62, .59), gold, q, 1.25); for (const s of [-1, 1]) m(new T.TorusGeometry(.11, .035, 6, 14), gold, q + s * .1, 1.62).rotation.z = s * .5; }
      for (const a of [.18, .5, .82]) {                  // on the wall behind it: her window, and a banner on each side
        const o = new T.Group(); o.position.set(-IN + Math.sin(a) * (R - .2), 0, -Math.cos(a) * (R - .2)); o.rotation.y = -a; h.add(o);
        if (a === .5) { mesh(arch(2, 2.7, .1), cream, o, 0, 1.9, 0); mesh(arch(1.6, 2.3, .05), night, o, 0, 2.05, .1); mesh(new T.CircleGeometry(.28, 20), sky, o, .3, 3.6, .17); } else hang(o, 0, 4.7, 0, 2.8);
      }
    },
    dress(g) {
      const turn = 2 * PI, torch = (a, y) => {
        const o = onWall(new T.Group(), a, y, .02); g.add(o);
        mesh(new T.BoxGeometry(.3, .5, .1), iron, o, 0, 0, .05); const s = mesh(new T.CylinderGeometry(.1, .05, .7, 8), oak, o, 0, .2, .3); s.rotation.x = .35; mesh(new T.CylinderGeometry(.17, .12, .16, 8), iron, o, 0, .52, .42);
        const f = new T.Group(); f.position.set(0, .6, .43); o.add(f); mesh(new T.ConeGeometry(.17, .6, 7), flame, f, 0, .26, 0).castShadow = false; mesh(new T.ConeGeometry(.09, .36, 7), hot, f, 0, .17, .07).castShadow = false; glow(o, 0, .8, .8, 2.6, .55); flames.push(f);
      }, windowAt = (a, y) => {
        const o = onWall(new T.Group(), a, y, .04); g.add(o); mesh(arch(1.75, 2.45, .16), cream, o, 0, -.16, -.06); mesh(arch(1.35, 2.05, .04), night, o, 0, 0, .1);
        for (const [x, v, r] of [[-.35, 1.35, .05], [.1, .6, .04], [.42, .95, .05], [-.2, .35, .035]]) mesh(new T.CircleGeometry(r, 8), sky, o, x, v, .15); mesh(new T.CircleGeometry(.24, 20), sky, o, .22, 1.45, .15);
        for (const x of [-.34, 0, .34]) mesh(new T.CylinderGeometry(.035, .035, 1.95, 6), iron, o, x, .98, .2); mesh(new T.BoxGeometry(1.95, .16, .34), cream, o, 0, -.12, .1);
      }, banner = (a, y, long) => {
        const o = onWall(new T.Group(), a, y, .1); g.add(o); hang(o, 0, 0, 0, long);
      };
      // Beside the stairs, at the height they are there, and again a turn higher, where only the top of the wall is
      for (const [k, what] of [[.12, torch], [.27, windowAt], [.42, torch], [.56, windowAt], [.7, torch], [.83, windowAt], [.96, torch], [1.1, windowAt]]) what(k * turn, heightAt(k * turn) + (what === torch ? 2.3 : 1.5));
      for (const [k, y] of [[.34, 5.1], [.9, 5.2]]) banner(k * turn, heightAt(k * turn) + y, 2.5);
      banner(.2 * turn, TALL - .9, 3);
      // An iron ring of candles, hanging down the middle
      const ring = new T.Group(); ring.position.set(1.75, TALL, -.6); g.add(ring); mesh(new T.CylinderGeometry(.04, .04, 7.4, 6), iron, ring, 0, -3.7, 0);
      const hoop = mesh(new T.TorusGeometry(1.7, .09, 8, 36), iron, ring, 0, -8.6, 0); hoop.rotation.x = PI / 2;
      for (let i = 0; i < 8; i++) { const a = i * PI / 4, x = Math.sin(a) * 1.7, z = Math.cos(a) * 1.7; mesh(new T.CylinderGeometry(.09, .09, .42, 8), cream, ring, x, -8.35, z); const f = new T.Group(); f.position.set(x, -8.14, z); ring.add(f); mesh(new T.ConeGeometry(.075, .28, 6), hot, f, 0, .14, 0).castShadow = false; flames.push(f);
        if (i % 2 === 0) { const c = mesh(new T.CylinderGeometry(.025, .025, 2.1, 5), iron, ring, x / 2, -8, z / 2); c.lookAt(ring.localToWorld(new T.Vector3(x, -8.6, z))); c.rotateX(PI / 2); } }
      glow(ring, 0, -8.2, 0, 6, .4);
      for (let i = 0; i < 4; i++) { const b = mesh(new T.BoxGeometry(R * 2, .4, .4), oak, g, 0, TALL - .25, 0); b.rotation.y = i * PI / 4; }
      return t => { flames.forEach((f, i) => { f.scale.set(1 + Math.sin(t * 9 + i * 2) * .08, 1 + Math.sin(t * 11 + i) * .13 + Math.sin(t * 6.3 + i * 3) * .1, 1); }); ring.rotation.z = Math.sin(t * .8) * .012; ring.rotation.y = Math.sin(t * .3) * .1; };
    },
  };
}

export const STAIRS = [null, keep, null, null];
