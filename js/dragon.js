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

/** The hatched egg for the pile: all in one piece, with its top tipped open. */
export function shell() {
  const g = new T.Group(), top = half(true), a = -1.05, x = R, y = RIM * R * TALL; g.add(half(false), top);
  top.rotation.z = a; top.position.set(x - x * Math.cos(a) + y * Math.sin(a), y - x * Math.sin(a) - y * Math.cos(a), 0);  // about the edge on one side
  g.scale.setScalar(1.05); return g;
}

/* A storybook dragon, seen from the side and far off, so it's nearly all shape. */
const line = 'stroke="#fffaf0" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"', svg = (w, h, inside) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inside}</svg>`;
const BODY = svg(220, 140, `<path d="M56 40L68 38L64 52L78 54L73 67L88 70L84 80ZM118 80L128 72L132 86L144 82L146 96Z" fill="${LIME}" ${line}/>
<path d="M10 52L30 38Q36 32 44 33L64 18L56 38Q70 50 72 66Q76 76 92 77Q122 76 140 92Q160 106 176 94Q188 84 186 64L174 66L192 40L208 66L196 64Q200 92 184 106Q164 120 138 110L142 122L154 132H132L122 112Q108 114 98 111L98 122L108 132H86L82 108Q62 98 58 78Q54 60 42 58L24 62L12 60Z" fill="${GREEN}" ${line}/>
<path d="M48 60Q58 66 62 80Q68 98 86 104Q104 110 122 107Q100 98 88 92Q74 86 70 72Q64 60 48 60Z" fill="${LIME}"/><path d="M34 43L44 42L38 48Z" fill="#ffd95e"/>`);
const WING = svg(130, 116, `<path d="M12 110Q2 62 26 10L34 4L40 14Q84 14 124 42Q102 44 96 64Q78 58 70 80Q52 76 44 100Q28 96 12 110Z" fill="#2f8557" ${line}/><path d="M12 110L36 12L96 64M36 12L70 80M36 12L44 100" fill="none" stroke="#6cc08d" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`);

/* Its fire, from the mouth at the right edge: paper too, one flame inside another. */
const FLAME = svg(190, 96, `<path d="M186 48Q150 14 112 20Q120 8 108 2Q88 22 62 20Q66 8 54 8Q44 30 4 42Q34 46 40 56Q24 62 20 76Q48 66 66 74Q62 86 72 92Q88 74 116 78Q152 80 186 48Z" fill="#e8472e" ${line}/><path d="M184 48Q150 26 116 32Q92 36 74 32Q64 42 40 46Q62 52 64 60Q92 60 108 66Q150 70 184 48Z" fill="#ff9a2e"/><path d="M182 48Q150 36 122 41Q104 44 88 44Q100 50 112 55Q150 60 182 48Z" fill="#ffe27a"/>`);
/** How long it breathes fire, in seconds. */
const BREATH = 1.15;

/** The paper dragon, d away: its middle is at 0, 0. It's on its string, unless it's hung in the maze's sky, which has its own. */
export async function dragon(d, size, tied = true) {
  const g = new T.Group(), k = d / F, part = async (name, svg, w, h, x, y, z, off = 0, foot = 0) => { const o = await picture(name, svg, w, h, d, { x: 0, y: 0, off, foot }); o.scale.setScalar(1 / k); o.position.set(x, y, z); return o; };
  const string = new T.Mesh(new T.PlaneGeometry(1.4, 900).translate(0, 450, 0), flat({ color: '#a9a6cf' })); string.position.set(0, 0, 0);
  const far = await part('dragon wing', WING, 130, 116, -14, -8, .5, 53), body = await part('dragon', BODY, 220, 140, 0, -70, 1), near = await part('dragon wing', WING, 130, 116, -2, -16, 1.5, 53);
  const fire = await part('dragon fire', FLAME, 190, 96, -100, 9, 1.2, -91, 48); fire.visible = false;
  if (tied) g.add(string); g.add(far, body, near, fire); g.scale.setScalar(k * size); string.scale.set(1 / size, 1 / size, 1);
  /** Its wings, at some moment: fast from 1 to 0 after it's been tapped. */
  g.userData.flap = (clock, fast) => { const a = Math.sin(clock * 2.1) * .12 + Math.sin(clock * 15) * .45 * fast; near.rotation.z = a - .08; far.rotation.z = a * .8 + .3; };
  /** Its fire, secs after it was tapped. calm: it's just there, and then not. */
  g.userData.act = (secs, calm) => {
    const k = secs / BREATH, on = k > 0 && k < 1; fire.visible = on; if (!on) return;
    const out = calm ? 1 : Math.min(1, k * 5) * Math.min(1, (1 - k) * 4);
    fire.children[0].scale.set(out * (calm ? 1 : 1 + Math.sin(secs * 47) * .09), out * (calm ? 1 : 1 + Math.sin(secs * 61) * .14), 1); fire.children[0].rotation.z = .16 + (calm ? 0 : Math.sin(secs * 23) * .05);
  };
  g.userData.flap(0, 0);
  return g;
}
