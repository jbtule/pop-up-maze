// What each staircase is made of (js/climb.js builds and climbs it). In the same order as the enchantress's rooms, to match them
// and the towers outside. js/stairkit.js has the pieces they share. An infinity tower uses the one for the room it has.
//   wall, floor, top, front, door    papers. dark: what's far off
//   steps, trim, band                the steps by turns, their front edge, and the bands round the wall
//   deck, room        her room's floor (the well's ceiling, from below) and its wall inside
//   rail(p, i, w)     what stands on step i's open edge. bolts: what's on the doors
//   over, far, inside what's on the wall her door is in, on her room's other wall (made of side), and what shows through the door.
//                     x: where the door is
//   dress(g)          everything else. Returns what moves, called with the time
import * as T from 'three';
import { cream, mat, mesh } from './paper.js';
import { IN, R, TALL, glow, heightAt, onWall } from './climb.js';
import { CATS } from './cat.js';
import { NEST } from './painting.js';
import { THREE } from './witches.js';
import { arched, beams, behind, beside, bright, cut, drawn, edge, framed, gifts, gold, handrail, hang, hot, lancet, moon, night, ogee, pane, papers, plain, planks, portrait, round, sky, star, star2, stones, stripes, tiles, timber } from './stairkit.js';

const PI = Math.PI, arch = (w, h, d) => cut(arched(w, h), d);

/* The keep: heavy stone, a parapet, torches, red banners, and barred windows with the night outside. */
function keep() {
  const block = plain('#a5a2cc'), dark = plain('#86829f'), iron = plain('#38355a'), oak = plain('#6b4326'), red = plain('#c8453c'), flame = bright('#ff9a3c');
  const pale = stones('#8481ad', ['#a9a6cf', '#9f9cc6', '#b3b0d8']);
  const flames = [];
  // On both of her room's outside walls: a ledge along the top, a row of blocks holding it up, and a lit window
  const trims = (h, x) => { mesh(new T.BoxGeometry(R, .16, .16), cream, h, x, 5.3, .24); mesh(new T.BoxGeometry(R, .3, .3), block, h, x, -.28, .22); for (let i = 0; i < 7; i++) mesh(new T.BoxGeometry(.4, .4, .34), dark, h, x - R / 2 + .7 + i * .92, -.6, .2); };
  const lit = (h, x) => { mesh(arch(1.75, 2.5, .1), cream, h, x, .95, .18); mesh(arch(1.35, 2.1, .06), hot, h, x, 1.12, .26); for (const b of [-.3, .3]) mesh(new T.CylinderGeometry(.035, .035, 2, 6), iron, h, x + b, 2.05, .36); mesh(new T.BoxGeometry(1.95, .16, .34), cream, h, x, .95, .3); glow(h, x, 2, 1, 4, .3); };
  return {
    dark: '#2b2950', ...papers(stones('#565380', ['#6f6c99', '#66638f', '#7976a3', '#6b6895']), pale, stones('#8d6f86', ['#a98a9c', '#a08296', '#b394a4'])), door: oak, trim: cream, band: cream, top: plain('#3d3a62'),
    floor: mat({ map: drawn(1024, 1024, (g, w) => {              // rings of flagstones, round a star
      g.fillStyle = '#54517d'; g.fillRect(0, 0, w, w); g.translate(w / 2, w / 2);
      for (let r = 0; r < 6; r++) for (let i = 0, n = 6 + r * 6; i < n; i++) { const a = (i + .5 * (r % 2)) / n * 2 * PI, b = a + 2 * PI / n, r0 = 90 + r * 72, r1 = r0 + 66; g.fillStyle = ['#8a87b3', '#7f7ca8', '#9693be'][(i * 7 + r) % 3]; g.beginPath(); g.arc(0, 0, r1, a + .012, b - .012); g.arc(0, 0, r0, b - .016, a + .016, true); g.fill(); }
      g.fillStyle = '#c8453c'; g.beginPath(); g.arc(0, 0, 84, 0, 7); g.fill(); g.fillStyle = '#f0b63c'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, q = i % 2 ? 32 : 68; g[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, -Math.cos(a) * q); } g.fill();
    }) }),
    steps: [block, dark],
    rail(p, i, w) {                                      // a parapet with battlements, like the tower's top
      const tall = i % 2 ? .62 : 1.02, b = edge(p, w);
      mesh(new T.BoxGeometry(.32, tall, .87), block, b, 0, tall / 2, 0); mesh(new T.BoxGeometry(.42, .09, .9), cream, b, 0, tall + .04, 0);
    },
    bolts(d, s) { for (const y of [.55, 1.75]) mesh(new T.BoxGeometry(1.02, .13, .2), iron, d, s * .52, y, .06); const k = mesh(new T.TorusGeometry(.13, .035, 8, 18), gold, d, s * 1.02, 1.25, .2); k.castShadow = false; },
    deck: plain('#ffffff', { map: planks(['#a57a5c', '#97704f', '#ad8263', '#9b7355'], '#6b4a37') }),
    over(h, x) { mesh(star(.42), gold, h, x, 4.1, .22); trims(h, R / 2 - IN); lit(h, -1.5); beams(h, oak); },
    far(h) { trims(h, -R / 2); lit(h, -4.6); hang(h, -2, 4.4, .24, 2.9, red, oak); },
    inside(h, x) { gifts(h, x, cream, block, red); behind(h, o => pane(o, 0, 2.05, 0, arched, 1.6, 2.3, cream), o => hang(o, 0, 4.7, 0, 2.8, red, oak)); },
    dress(g) {
      const turn = 2 * PI, torch = (a, y) => {
        const o = onWall(new T.Group(), a, y, .02); g.add(o);
        mesh(new T.BoxGeometry(.3, .5, .1), iron, o, 0, 0, .05); const s = mesh(new T.CylinderGeometry(.1, .05, .7, 8), oak, o, 0, .2, .3); s.rotation.x = .35; mesh(new T.CylinderGeometry(.17, .12, .16, 8), iron, o, 0, .52, .42);
        const f = new T.Group(); f.position.set(0, .6, .43); o.add(f); mesh(new T.ConeGeometry(.17, .6, 7), flame, f, 0, .26, 0).castShadow = false; mesh(new T.ConeGeometry(.09, .36, 7), hot, f, 0, .17, .07).castShadow = false; glow(o, 0, .8, .8, 2.6, .55); flames.push(f);
      }, windowAt = (a, y) => {
        const o = onWall(new T.Group(), a, y, .04); g.add(o); mesh(arch(1.75, 2.45, .16), cream, o, 0, -.16, -.06); mesh(arch(1.35, 2.05, .04), night, o, 0, 0, .1);
        for (const [x, v, r] of [[-.35, 1.35, .05], [.1, .6, .04], [.42, .95, .05], [-.2, .35, .035]]) mesh(new T.CircleGeometry(r, 8), sky, o, x, v, .15); mesh(new T.CircleGeometry(.24, 20), moon, o, .22, 1.45, .15);
        for (const x of [-.34, 0, .34]) mesh(new T.CylinderGeometry(.035, .035, 1.95, 6), iron, o, x, .98, .2); mesh(new T.BoxGeometry(1.95, .16, .34), cream, o, 0, -.12, .1);
      }, sir = (a, y) => {                                 // the cat who may come to the cottage one day (js/cat.js)
        const o = onWall(new T.Group(), a, y, .02); g.add(o); portrait(o, CATS.sir.svg, CATS.sir.w, CATS.sir.h, 'Sir Beninard');
      }, banner = (a, y, long) => {
        const o = onWall(new T.Group(), a, y, .1); g.add(o); hang(o, 0, 0, 0, long, red, oak);
      };
      // Beside the stairs, at the height they are there, and again a turn higher, where only the top of the wall is
      for (const [k, what] of [[.12, torch], [.27, windowAt], [.42, torch], [.56, windowAt], [.7, torch], [.83, sir], [.96, torch], [1.1, windowAt]]) what(k * turn, heightAt(k * turn) + (what === torch ? 2.3 : what === sir ? 1.2 : 1.5));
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

/* The first tower: creaky wooden steps round a big post, with shelves of books and potions, round windows and lanterns. */
function wooden() {
  const oak = plain('#6b4326'), board = plain('#a87650'), light = plain('#bb875e'), pale = plain('#e6d3bd'), green = plain('#4f9a6a'), cap = plain('#5a3f8c'), glass = bright('#ffd876');
  const books = plain('#ffffff', { map: drawn(512, 128, (g, w, h) => { g.fillStyle = '#4a2f1f'; g.fillRect(0, 0, w, h); for (let x = 6, i = 0; x < w - 40; i++) { const t = 24 + (i * 17) % 22, y = 8 + (i * 23) % 34; g.fillStyle = ['#c8453c', '#3f8f86', '#e0a83c', '#6d4bb0', '#d9778a', '#4f7fc0', '#5a9a5c'][i * 5 % 7]; g.fillRect(x, y, t, h - y); g.fillStyle = '#fff3cf'; g.fillRect(x + 4, y + 16, t - 8, 5); g.fillRect(x + 4, h - 22, t - 8, 5); x += t + 3; } }) });
  const potions = ['#e2587a', '#4fc3b3', '#a57be8', '#f5bf45'].map(c => plain(c, { emissive: c, emissiveIntensity: .35 })), swing = [];
  const lantern = (to, x, y, z) => { const o = new T.Group(); o.position.set(x, y, z); to.add(o); mesh(new T.CylinderGeometry(.2, .15, .42, 6), glass, o, 0, -.55, 0).castShadow = false; mesh(new T.ConeGeometry(.3, .24, 6), cap, o, 0, -.23, 0); mesh(new T.CylinderGeometry(.17, .17, .06, 6), cap, o, 0, -.78, 0); mesh(new T.CylinderGeometry(.015, .015, .3, 4), oak, o, 0, 0, 0); glow(o, 0, -.5, .2, 2.7, .5); swing.push(o); };
  const lamp = o => { mesh(new T.BoxGeometry(.14, .14, .8), oak, o, 0, .9, .4); lantern(o, 0, .8, .7); };
  const shelf = n => o => { for (const y of [0, .95]) { mesh(new T.BoxGeometry(2, .1, .5), oak, o, 0, y, .25); for (const x of [-.8, .8]) mesh(new T.BoxGeometry(.1, .3, .4), oak, o, x, y - .17, .2); }
    mesh(new T.BoxGeometry(1.25, .62, .3), books, o, n % 2 ? -.3 : .3, .37, .25); mesh(new T.BoxGeometry(1, .55, .3), books, o, n % 2 ? .42 : -.42, 1.28, .25);
    [[n % 2 ? .7 : -.7, .05], [n % 2 ? -.35 : .35, 1], [n % 2 ? -.78 : .78, 1]].forEach(([x, y], i) => { const m = potions[(n + i) % 4]; mesh(new T.SphereGeometry(.17, 12, 9), m, o, x, y + .17, .28); mesh(new T.CylinderGeometry(.06, .06, .2, 8), m, o, x, y + .38, .28); mesh(new T.CylinderGeometry(.07, .07, .07, 8), oak, o, x, y + .5, .28); }); };
  const bookcase = n => o => {                           // stands on the floor, books on every shelf and potions along the top
    mesh(new T.BoxGeometry(2.1, 2.9, .12), board, o, 0, 1.45, .1); for (const x of [-1.05, 1.05]) mesh(new T.BoxGeometry(.13, 3, .62), oak, o, x, 1.5, .35); for (const y of [.12, 1.02, 1.95, 2.92]) mesh(new T.BoxGeometry(2.1, .13, .62), oak, o, 0, y, .35);
    for (const [y, w, h] of [[.18, 1.8, .66], [1.08, 1.45, .7], [2.02, 1.7, .68]]) mesh(new T.BoxGeometry(w, h, .4), books, o, (.98 - w / 2) * (Math.round(y) % 2 ? 1 : -1), y + h / 2, .36);
    [-.6, 0, .6].forEach((x, i) => { const m = potions[(n + i) % 4]; mesh(new T.SphereGeometry(.2, 12, 9), m, o, x, 3.18, .36); mesh(new T.CylinderGeometry(.07, .07, .22, 8), m, o, x, 3.42, .36); mesh(new T.CylinderGeometry(.08, .08, .08, 8), oak, o, x, 3.55, .36); });
  };
  const porthole = (glassy = night) => o => { pane(o, 0, 0, 0, round, 1.7, 1.7, oak, glassy); for (const [w, h] of [[.07, 1.7], [1.7, .07]]) mesh(new T.BoxGeometry(w, h, .08), oak, o, 0, .85, .17); };
  const outside = (h, x, q) => { mesh(new T.BoxGeometry(R, .3, .3), oak, h, x, -.28, .22); mesh(new T.BoxGeometry(R, .22, .2), oak, h, x, 5.3, .24); const o = new T.Group(); o.position.set(q, 1.5, .2); h.add(o); porthole(hot)(o); glow(o, 0, .85, .8, 3.6, .3); };
  return {
    dark: '#33232c', ...papers(timber('#a48578', '#6b4a38'), timber('#d9b796', '#7a5238'), timber('#c79f86', '#7a5238')), door: oak, trim: pale, band: oak, top: plain('#3d2a2c'),
    floor: mat({ map: drawn(1024, 1024, (g, w) => {              // boards, with a round rug
      for (let i = 0; i < 16; i++) { g.fillStyle = ['#a3754f', '#966a47', '#ae7f58', '#8f6442'][i * 7 % 4]; g.fillRect(i * 64, 0, 64, w); g.fillStyle = '#6b4a37'; g.fillRect(i * 64, 0, 5, w); g.fillRect(i * 64, (i * 377) % 900 + 60, 64, 5); }
      for (const [r, c] of [[232, '#e6d3bd'], [218, '#3f8f86'], [150, '#e0a83c'], [138, '#5a3f8c']]) { g.fillStyle = c; g.beginPath(); g.arc(w / 2, w / 2, r, 0, 7); g.fill(); } for (let i = 0; i < 12; i++) star2(g, w / 2 + Math.sin(i * PI / 6) * 184, w / 2 + Math.cos(i * PI / 6) * 184, 18, '#f5d98a');
    }) }),
    steps: [board, light, board, plain('#9a6a47')],
    rail(p, i, w) { const b = edge(p, w); mesh(new T.CylinderGeometry(.06, .08, .95, 7), i % 2 ? pale : oak, b, 0, .47, 0); handrail(b, i, 1, .13, oak); if (!i) { mesh(new T.CylinderGeometry(.14, .16, 1.15, 8), oak, b, 0, .57, .4); mesh(new T.SphereGeometry(.2, 12, 9), gold, b, 0, 1.25, .4); } },
    deck: plain('#ffffff', { map: planks(['#a57a5c', '#97704f', '#ad8263', '#9b7355'], '#6b4a37') }),
    over(h, x) { mesh(star(.42), gold, h, x, 4.1, .22); outside(h, R / 2 - IN, -1.55); beams(h, oak); },
    far(h) { outside(h, -R / 2, -4.6); const o = new T.Group(); o.position.set(-2.1, 1.5, .2); h.add(o); porthole(hot)(o); },
    inside(h, x) { gifts(h, x, light, board, green); behind(h, o => { o.position.y = 2; porthole()(o); }, (o, s) => bookcase(s + 2)(o)); },
    dress(g) {
      mesh(new T.CylinderGeometry(.62, .72, TALL, 10), oak, g, 0, TALL / 2, 0); for (const y of [.35, 3.6, 7, 10.4]) mesh(new T.CylinderGeometry(.8, .8, .24, 10), board, g, 0, y, 0);   // the post
      for (const [a, y] of [[.3, 4.6], [2.6, 6.4], [4.6, 8], [5.6, 11.6]]) { const o = new T.Group(); o.rotation.y = a; g.add(o); mesh(new T.BoxGeometry(1.5, .13, .13), oak, o, 1.1, y, 0); mesh(new T.BoxGeometry(.9, .1, .1), oak, o, .95, y - .3, 0).rotation.z = .6; lantern(o, 1.7, y - .1, 0); }
      // Lanterns hang from the wall's timbers, a ninth of a turn apart, and the rest goes in the middle of the plaster between them
      const post = n => n / 9 - .246, bay = n => post(n + .5);
      beside(g, [[post(3), 1.6, lamp], [bay(4), 1.4, porthole()], [post(5), 1.6, lamp], [bay(5), 1.2, shelf(0)], [bay(6), 1.35, o => { const q = new T.Group(); q.position.z = .16; o.add(q); framed(q, NEST.svg, NEST.w, NEST.h, 3, 2.25); }], [post(7), 1.6, lamp], [bay(7), 1.4, porthole()], [bay(8), 1.2, shelf(1)], [post(9), 1.6, lamp], [bay(9), 1.4, porthole()], [post(11), 1.6, lamp], [bay(11), 1.4, porthole()]]);
      for (const n of [7, 9, 10]) { const o = onWall(new T.Group(), bay(n) * 2 * PI, 0, .1); g.add(o); bookcase(n)(o); }   // on the floor, where the stairs are well above them
      for (let i = 0; i < 4; i++) mesh(new T.BoxGeometry(R * 2, .4, .4), oak, g, 0, TALL - .25, 0).rotation.y = i * PI / 4;
      return t => swing.forEach((o, i) => { o.rotation.z = Math.sin(t * 1.4 + i) * .09; });
    },
  };
}

/* The onion dome: coral and gold tiles, a curling gold railing, and lanterns hung down the middle. */
function dome() {
  const teal = plain('#2f9a8c'), deep = plain('#237a70'), coral = plain('#e8806c'), sand = plain('#f3dcb0'), glass = bright('#ffe9a8'), pale = tiles('#e9c39a', '#d9a577', '#c4703f'), swing = [];
  const drop = new T.LatheGeometry([[0, 0], [.16, .08], [.3, .3], [.27, .52], [.1, .74], [.03, .95]].map(p => new T.Vector2(...p)), 12), heart = new T.SphereGeometry(.2, 12, 9);
  const lantern = (to, x, y, z, k = 1) => { const o = new T.Group(); o.position.set(x, y, z); o.scale.setScalar(k); to.add(o); mesh(drop, gold, o, 0, -.95, 0).scale.set(1, 1, .72); const f = mesh(heart, glass, o, 0, -.62, .12); f.scale.set(.95, 1.1, .8); f.castShadow = false; mesh(new T.ConeGeometry(.07, .22, 6), coral, o, 0, -1.02, 0).rotation.x = PI; glow(o, 0, -.6, .3, 2.8, .5); return o; };
  const lamp = o => { const c = mesh(new T.TorusGeometry(.32, .05, 6, 18, PI * 1.3), gold, o, 0, .85, .34); c.rotation.y = PI / 2; mesh(new T.CylinderGeometry(.16, .16, .1, 10), gold, o, 0, .85, .03).rotation.x = PI / 2; swing.push(lantern(o, 0, .75, .66)); };
  const onion = (m = night) => o => { pane(o, 0, 0, 0, ogee, 1.35, 2.3, gold, m); mesh(new T.BoxGeometry(2, .18, .34), teal, o, 0, -.22, .12); };
  const drape = o => { for (let i = 0; i < 5; i++) mesh(new T.CylinderGeometry(.13, .17, 2.7, 8), i % 2 ? deep : teal, o, i * .22 - .44, -1.35, .1); mesh(new T.CylinderGeometry(.07, .07, 1.5, 8), gold, o, 0, .02, .16).rotation.z = PI / 2; mesh(new T.BoxGeometry(1.24, .16, .34), gold, o, 0, -1.75, .14); };
  const outside = (h, x, q) => { mesh(new T.BoxGeometry(R, .34, .3), teal, h, x, -.28, .22); mesh(new T.BoxGeometry(R, .16, .2), gold, h, x, 5.3, .24);
    for (let i = 0; i < 9; i++) { const s = new T.Shape(); s.absarc(0, 0, .37, PI, PI * 2); s.closePath(); mesh(cut(s, .06), i % 2 ? teal : gold, h, x - R / 2 + .47 + i * .745, 5.2, .22); } onionAt(h, q); };
  const onionAt = (h, q) => { const o = new T.Group(); o.position.set(q, 1.15, .2); h.add(o); onion(hot)(o); glow(o, 0, 1, .8, 3.8, .3); };
  return {
    dark: '#4a2536', ...papers(tiles('#a94f45', '#c26a56', '#e0a060'), pale, tiles('#d9785f', '#e89a78', '#f5cf8a')), door: plain('#6b4326'), trim: gold, band: gold, top: plain('#1f5f5a'),
    floor: mat({ map: drawn(1024, 1024, (g, w) => {              // rings of tiles round a big star
      g.fillStyle = '#2c6f74'; g.fillRect(0, 0, w, w); g.translate(w / 2, w / 2);
      for (let r = 0; r < 5; r++) for (let i = 0, n = 16; i < n; i++) { const a = (i + r / 2) / n * 2 * PI, R0 = 190 + r * 68; g.save(); g.rotate(a); g.fillStyle = ['#e8806c', '#f3dcb0', '#3f9d93', '#f0b63c'][(i + r) % 4]; const s = 24 + r * 7; g.beginPath(); g.moveTo(0, -R0 - 32); g.lineTo(s, -R0); g.lineTo(0, -R0 + 32); g.lineTo(-s, -R0); g.fill(); g.restore(); }
      for (const [r, c] of [[150, '#f0b63c'], [138, '#c4574a']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); } star2(g, 0, 0, 118, '#f5cf6a'); star2(g, 0, 0, 60, '#fff3cf');
    }) }),
    steps: [sand, teal, sand, coral],
    rail(p, i, w) { const b = edge(p, w); handrail(b, i, 1.02, .1, gold); mesh(new T.CylinderGeometry(.035, .035, 1, 6), gold, b, 0, .5, .38); for (const [y, r, s] of [[.3, .2, 0], [.68, .16, PI]]) { const c = mesh(new T.TorusGeometry(r, .032, 6, 16, PI * 1.6), gold, b, 0, y, i % 2 ? -.06 : .06); c.rotation.set(s, PI / 2, 0); } if (!i) { mesh(new T.CylinderGeometry(.12, .16, 1.1, 10), teal, b, 0, .55, .45); mesh(drop, gold, b, 0, 1.05, .45); } },
    deck: plain('#ffffff', { map: planks(['#3f9d93', '#38928a', '#46a79c', '#349086'], '#f0b63c') }),
    over(h, x) { mesh(star(.42), gold, h, x, 4.1, .22); outside(h, R / 2 - IN, -1.55); beams(h, gold); },
    far(h) { outside(h, -R / 2, -4.6); const o = new T.Group(); o.position.set(-2.1, 4.4, .24); h.add(o); drape(o); },
    inside(h, x) { gifts(h, x, plain('#e2a35c'), plain('#c4703f'), teal); behind(h, o => { o.position.y = 2.1; onion()(o); }, o => { const q = new T.Group(); q.position.y = 4.9; o.add(q); drape(q); }); },
    dress(g) {
      beside(g, [[.12, 1.7, lamp], [.26, 1.4, onion()], [.41, 1.7, lamp], [.55, 1.4, onion()], [.69, 1.7, lamp], [.82, 1.3, o => { const q = new T.Group(); q.position.z = .16; o.add(q); framed(q, THREE.svg, THREE.w, THREE.h, 3.2, 2.4); }], [.95, 1.7, lamp], [1.1, 1.4, onion()], [.335, 5, drape], [.89, 5.2, drape], [.19, 11, drape]]);
      for (const [x, z, y, k] of [[1.5, -.4, 5.4, 1.5], [.5, 1.6, 7.2, 1.2], [2.5, .9, 8.6, 1.1], [1.6, 1.9, 10.2, 1.3], [2.3, -1.4, 10.8, 1], [.9, .5, 11.8, 1]]) { const o = new T.Group(); o.position.set(x, TALL, z); g.add(o); mesh(new T.CylinderGeometry(.02, .02, TALL - y, 5), gold, o, 0, (y - TALL) / 2, 0); lantern(o, 0, y - TALL, 0, k); swing.push(o); }
      for (let i = 0; i < 6; i++) mesh(new T.BoxGeometry(R * 2, .22, .22), gold, g, 0, TALL - .15, 0).rotation.y = i * PI / 6;
      return t => swing.forEach((o, i) => { o.rotation.z = Math.sin(t * .9 + i * 1.7) * (o.position.y > 9 ? .02 : .08); });
    },
  };
}

/* The castle of spires: purple steps with nothing under them, stained glass, and stars drifting down the middle. */
function castle() {
  const lilac = plain('#cdb6ee'), pale = plain('#e4d6f7'), deep = plain('#7a5cb8'), pink = plain('#e2587a'), glassy = ['#e2587a', '#f5bf45', '#4fb3c9', '#8a63d2'], bits = glassy.map(c => plain(c)), shine = bright('#ffe08a'), swing = [];
  const stained = new T.MeshBasicMaterial({ map: drawn(256, 256, (g, w) => { for (let r = -1; r < 5; r++) for (let q = -1; q < 5; q++) { const x = q * 64 + (r % 2 ? 32 : 0), y = r * 64; g.fillStyle = glassy[((q + r * 2) % 4 + 4) % 4]; g.beginPath(); g.moveTo(x, y - 64); g.lineTo(x + 32, y); g.lineTo(x, y + 64); g.lineTo(x - 32, y); g.closePath(); g.fill(); g.strokeStyle = '#fff3d2'; g.lineWidth = 5; g.stroke(); } }, .7, .7) });
  const glass = (w = 1.3, h = 2.7) => o => { pane(o, 0, 0, 0, lancet, w, h, lilac, stained); mesh(new T.BoxGeometry(w + .6, .16, .34), pale, o, 0, -.22, .12); mesh(star(.2, .04), shine, o, 0, h * .66, .18).castShadow = false; glow(o, 0, h * .5, .7, 3, .22); };
  const lamp = o => { mesh(new T.CylinderGeometry(.03, .03, .7, 5), pale, o, 0, .95, .35).rotation.x = PI / 2; const q = new T.Group(); q.position.set(0, .95, .62); o.add(q); mesh(new T.CylinderGeometry(.012, .012, .35, 4), pale, q, 0, -.17, 0); mesh(star(.36, .1), gold, q, 0, -.68, -.05); mesh(star(.24, .14), shine, q, 0, -.68, -.07).castShadow = false; glow(q, 0, -.65, .25, 2.8, .5); swing.push(q); };
  const pillar = o => { mesh(new T.CylinderGeometry(.2, .2, 3.2, 12), pale, o, 0, -1.6, .2); for (const y of [0, -3.2]) mesh(new T.CylinderGeometry(.32, .28, .24, 12), gold, o, 0, y, .2); for (let i = 0; i < 4; i++) { const c = mesh(new T.TorusGeometry(.225, .035, 6, 16), pink, o, 0, -.5 - i * .72, .2); c.rotation.x = PI / 2; c.rotation.y = .4; } };
  const her = o => portrait(o, CATS.princess.svg, CATS.princess.w, CATS.princess.h, 'Princess Bagel');
  const flag = o => hang(o, 0, 0, .05, 2.6, pink, pale);
  const outside = (h, x, q) => { mesh(new T.BoxGeometry(R, .3, .3), pale, h, x, -.28, .22); mesh(new T.BoxGeometry(R, .16, .2), pale, h, x, 5.3, .24);
    glassy.forEach((_, n) => { const all = []; for (let i = n; i < 13; i += 4) { const a = x - R / 2 + .27 + i * .53, y = 5.2 - Math.sin((i + .5) / 13 * PI) * .3, s = new T.Shape(); s.moveTo(a - .22, y); s.lineTo(a + .22, y); s.lineTo(a, y - .5); s.closePath(); all.push(s); } mesh(cut(all, .04), bits[n], h, 0, 0, .22); });
    const o = new T.Group(); o.position.set(q, 1.05, .2); h.add(o); glass()(o); };
  return {
    dark: '#251a52', ...papers(stripes('#4b3486', '#553c93', '#8d70cc'), stripes('#b7a0e0', '#c3aee8', '#e9dcfb'), stripes('#7a5cb8', '#8567c4', '#c3a8f0')), door: plain('#6b4326'), trim: pale, band: lilac,
    top: new T.MeshBasicMaterial({ side: T.DoubleSide, map: drawn(512, 512, (g, w) => { g.fillStyle = '#1a1850'; g.fillRect(0, 0, w, w); for (let i = 0; i < 70; i++) star2(g, (i * 137) % 512, (i * 211) % 509, 3 + i % 4 * 2, ['#ffe9a6', '#cdb6ee', '#ffffff'][i % 3]); }) }),
    floor: mat({ map: drawn(1024, 1024, (g, w) => {              // rings of purple, with a star on a star
      g.translate(w / 2, w / 2); for (const [r, c] of [[730, '#7560ad'], [440, '#8d78c4'], [425, '#6a54a3'], [300, '#e4d6f7'], [288, '#7b4fc0']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }
      for (let i = 0; i < 16; i++) star2(g, Math.sin(i * PI / 8) * 362, Math.cos(i * PI / 8) * 362, 26, i % 2 ? '#f5bf45' : '#cdb6ee'); star2(g, 0, 0, 262, '#cdb6ee'); star2(g, 0, 0, 170, '#f5bf45'); star2(g, 0, 0, 80, '#fff3cf');
    }) }),
    steps: [lilac, plain('#b79fe0'), plain('#a98cdc'), plain('#b79fe0')],
    rail(p, i, w) { const b = edge(p, w); handrail(b, i, .95, .09, pink); mesh(new T.CylinderGeometry(.045, .045, .92, 7), pale, b, 0, .46, 0); if (i % 2 === 0) { const s = mesh(star(.19, .07), gold, b, 0, 1.24, 0); s.rotation.y = PI / 2; } },
    deck: plain('#ffffff', { map: planks(['#8d78c4', '#8570bd', '#957fcb', '#7f6ab6'], '#e4d6f7') }),
    over(h, x) { mesh(star(.42), gold, h, x, 4.1, .22); outside(h, R / 2 - IN, -1.55); beams(h, lilac); },
    far(h) { outside(h, -R / 2, -4.6); const o = new T.Group(); o.position.set(-2.1, 1.05, .2); h.add(o); glass()(o); },
    inside(h, x) { gifts(h, x, lilac, plain('#9a7dd0'), plain('#c94a88')); behind(h, o => { o.position.y = 1.9; glass(1.5, 3)(o); }, o => { const q = new T.Group(); q.position.y = 3.5; o.add(q); pillar(q); }); },
    dress(g) {
      beside(g, [[.12, 1.7, lamp], [.26, 1.4, glass()], [.41, 1.7, lamp], [.55, 1.4, glass()], [.69, 1.7, lamp], [.82, 1.2, her], [.95, 1.7, lamp], [1.1, 1.4, glass()], [.335, 5.2, flag], [.89, 5.2, flag], [.19, 9, glass(1.6, 3.4)], [.02, 9.5, glass(1.6, 3.4)]]);
      const n = 44, falling = new T.InstancedMesh(star(.13, .04), shine, n), o = new T.Object3D(); falling.frustumCulled = falling.castShadow = false; g.add(falling);
      const seeds = Array.from({ length: n }, (_, i) => [Math.sqrt((i * .618) % 1) * 3.1, i * 2.4, (i * .377) % 1, .7 + i % 5 * .2]);
      glow(g, 1.3, 4, 0, 7, .22); glow(g, 1.3, 9, 0, 7, .22);
      const move = t => { seeds.forEach(([r, a, k, s], i) => { const y = TALL * (1 - (k + t * .035 * s) % 1), b = a + t * .12, up = Math.min(1, y, (TALL - y)); o.position.set(Math.cos(b) * r, y, Math.sin(b) * r); o.rotation.set(0, t * s + i, t * .5 * s); o.scale.setScalar(s * up); o.updateMatrix(); falling.setMatrixAt(i, o.matrix); }); falling.instanceMatrix.needsUpdate = true; swing.forEach((q, i) => { q.rotation.z = Math.sin(t * 1.2 + i) * .1; }); };
      move(0); return move;
    },
  };
}

export const STAIRS = [wooden, keep, dome, castle];
