// The dragon egg's secret. In its nest it's whole the first time they see it, cracked on the first visit after another
// maze, and hatched the visit after one more. Then the dragon hangs over the labyrinth on the start screen, for good.
// Nothing says so anywhere: it's for them to find. js/progress.js keeps how far it's got (egg: 0 to 3).
import * as T from 'three';
import { F, flat, picture } from './diorama.js';

const GREEN = '#3fa56d', LIME = '#a6e07c', R = .36, TALL = 1.32;
const paint = (c, side = T.DoubleSide) => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .35, side });
/** A spot on the shell: a round it from the front, y from -1 at the bottom to 1 at the top. */
const on = (a, y, out = 1) => { const r = R * out * Math.sqrt(Math.max(0, 1 - y * y)); return new T.Vector3(Math.sin(a) * r, y * R * TALL * out, Math.cos(a) * r); };
const jag = i => (i % 2 ? .13 : -.09) + Math.sin(i * 5.3) * .05;       // the broken edge, the same on both halves
const N = 22, RIM = .12;

/** Part of the shell: from its broken edge down to the bottom, or up to the top. */
function half(up) {
  const at = [], index = [], rows = 9;
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= N; i++) { const edge = RIM + jag(i % N), y = edge + ((up ? 1 : -1) - edge) * Math.sin(j / rows * Math.PI / 2); at.push(...on(i / N * Math.PI * 2, y).toArray()); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i, q = p + N + 1; index.push(...(up ? [p, p + 1, q, p + 1, q + 1, q] : [p, q, p + 1, p + 1, q, q + 1])); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(at, 3)); geo.setIndex(index); geo.computeVertexNormals();
  const g = new T.Group(); g.add(new T.Mesh(geo, paint(GREEN, T.FrontSide)), new T.Mesh(geo, paint('#f3e9c4', T.BackSide)));
  for (const [a, y] of SPIKES) if (up ? y > RIM + .2 : y < RIM - .2) spike(g, a, y);
  return g;
}
const SPIKES = Array.from({ length: 18 }, (_, i) => [i * 2.4, (-.3 + (i % 6) * .13) / .475]);
const spike = (g, a, y) => { const o = new T.Mesh(new T.OctahedronGeometry(.07), paint(LIME)); o.position.copy(on(a, Math.min(.95, y), 1.03)); g.add(o); };
/* Each crack is a line of spots on the shell, and all of them meet at the first one. */
const CRACKS = [[[-.95, .2], [-.68, .42], [-.45, .16], [-.2, .4], [.05, .14], [.3, .38], [.55, .12], [.85, .3]], [[-.2, .4], [-.32, .62], [-.08, .78]], [[.05, .14], [-.1, -.12], [.12, -.3]], [[.3, .38], [.48, .6]]];

/** The egg as it is in the nest now: 2 is cracked, 3 is hatched and empty. The same size as js/trinket.js makes it. */
export function brokenEgg(stage) {
  const g = new T.Group();
  if (stage < 3) {
    g.add(new T.Mesh(new T.SphereGeometry(R, 24, 18).scale(1, TALL, 1), paint(GREEN)));
    for (const [a, y] of SPIKES) spike(g, a, y);
    for (const line of CRACKS) for (let i = 1; i < line.length; i++) {
      const p = on(...line[i - 1], 1.012), q = on(...line[i], 1.012), l = p.distanceTo(q), c = new T.Mesh(new T.CylinderGeometry(.016, .016, l + .02, 5), flat({ color: '#143a2b' }));
      c.position.copy(p).lerp(q, .5); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q.clone().sub(p).normalize()); g.add(c);
    }
  } else {
    const top = half(true); g.add(half(false), top);
    top.position.set(.56, -.36, .12); top.rotation.set(.5, 0, -2.2);     // the top fell off beside it
  }
  g.scale.setScalar(1.05);
  return g;
}

const cream = '#fffaf0', line = `stroke="${cream}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const BODY = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="200" viewBox="0 0 240 200">
<path d="M150 118Q196 128 206 160Q212 184 186 184" fill="none" stroke="${cream}" stroke-width="27" stroke-linecap="round"/><path d="M150 118Q196 128 206 160Q212 184 186 184" fill="none" stroke="${GREEN}" stroke-width="17" stroke-linecap="round"/><path d="M190 168L160 182L190 198Z" fill="${LIME}" ${line}/>
<g fill="${LIME}" ${line}><path d="M126 84L142 62L146 90Z"/><path d="M146 92L166 76L164 104Z"/><path d="M164 108L186 98L178 122Z"/></g>
<path d="M100 150Q92 172 100 180H122Q124 168 122 152ZM140 150Q138 172 146 180H168Q168 164 160 146Z" fill="#348a5b" ${line}/>
<path d="M88 104Q90 78 124 80Q164 86 170 122Q172 158 128 160Q90 158 88 104Z" fill="${GREEN}" ${line}/><path d="M92 112Q92 150 126 156Q104 134 106 104Z" fill="#d9f2b4"/>
<path d="M52 24L42 4L66 18ZM88 18L98 0L104 26Z" fill="${LIME}" ${line}/>
<path d="M18 66Q16 40 44 24Q78 8 104 32Q122 54 108 82Q92 106 60 102Q20 98 18 66Z" fill="${GREEN}" ${line}/><path d="M22 72Q20 92 52 98Q72 100 78 86Q60 66 36 66Q24 66 22 72Z" fill="#d9f2b4"/>
<circle cx="72" cy="50" r="15" fill="#fff"/><circle cx="68" cy="52" r="9" fill="#2a2145"/><circle cx="65" cy="48" r="3.4" fill="#fff"/><circle cx="34" cy="50" r="10" fill="#fff"/><circle cx="32" cy="52" r="6.4" fill="#2a2145"/><circle cx="30" cy="49" r="2.4" fill="#fff"/>
<circle cx="32" cy="74" r="2.6" fill="#348a5b"/><circle cx="45" cy="73" r="2.6" fill="#348a5b"/><path d="M34 86Q50 94 66 84" fill="none" stroke="#2a6b48" stroke-width="3.5" stroke-linecap="round"/><circle cx="86" cy="72" r="7" fill="#f2a0a8"/></svg>`;
const WING = `<svg xmlns="http://www.w3.org/2000/svg" width="130" height="120" viewBox="0 0 130 120"><path d="M14 112Q10 60 44 8Q84 6 124 34Q108 40 104 60Q88 58 80 80Q64 76 52 98Q36 96 14 112Z" fill="#8fd6a8" ${line}/><path d="M14 112L44 8M14 112L104 60M14 112L80 80" fill="none" stroke="#4fae7b" stroke-width="4" stroke-linecap="round"/></svg>`;

/** The paper dragon on its string, for the hill: its middle is at 0, 0. */
export async function dragon(d, size) {
  const g = new T.Group(), k = d / F, part = async (name, svg, w, h, x, y, z, off = 0) => { const o = await picture(name, svg, w, h, d, { x: 0, y: 0, off }); o.scale.setScalar(1 / k); o.position.set(x, y, z); return o; };
  const string = new T.Mesh(new T.PlaneGeometry(1.6, 900).translate(0, 450, 0), flat({ color: '#a9a6cf' })); string.position.set(8, 20, 0);
  const far = await part('dragon wing', WING, 130, 120, 2, 4, .5, 51), body = await part('dragon', BODY, 240, 200, 0, -100, 1), near = await part('dragon wing', WING, 130, 120, 14, 0, 1.5, 51);
  far.scale.multiplyScalar(.86); g.add(string, far, body, near); g.scale.setScalar(k * size); string.scale.set(1 / size, 1 / size, 1);
  /** Its wings, at some moment: fast from 0 to 1 when it's been tapped. */
  g.userData.flap = (clock, fast) => { const a = Math.sin(clock * 2.1) * .16 + Math.sin(clock * 17) * .5 * fast; near.rotation.z = a - .1; far.rotation.z = a * .8 + .55; };
  g.userData.flap(0, 0);
  return g;
}
