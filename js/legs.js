// The hen's legs the cottage walks on (js/walk.js), in paper.
import * as T from 'three';
import { F, picture } from './diorama.js';
import { ANKLE, APART, HIP, bend } from './walk.js';

const line = 'stroke="#fffaf0" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"', svg = (w, h, inside) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inside}</svg>`;
const THIGH = svg(64, 92, `<path d="M32 4Q58 6 58 32L62 44L52 44L54 58L44 54L42 70L34 80L26 80L22 68L16 58L10 58L12 44L2 42L6 30Q6 6 32 4Z" fill="#b98a4e" ${line}/><path d="M18 26L24 34L30 26M34 28L40 36L46 28M24 44L30 52L36 44" fill="none" stroke="#8a6032" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`);
const SHIN = svg(30, 88, `<path d="M8 10Q8 4 15 4Q22 4 22 10L21 78Q21 84 15 84Q9 84 9 78Z" fill="#f2b23c" ${line}/><path d="M12 26H18M12 38H18M12 50H18M12 62H18" stroke="#c27f1e" stroke-width="3" stroke-linecap="round"/>`);
const FOOT = svg(104, 40, `<path d="M52 5Q60 3 65 9L69 20L92 27Q99 30 95 34L66 33L52 29L46 36L12 36Q4 35 8 30L30 24L10 21Q3 18 9 14L36 15L46 11Z" fill="#f2b23c" ${line}/>`);

/** Its two legs, d away. pose(o): as poseAt has it. */
export async function legs(d) {
  const g = new T.Group(), k = d / F, both = [];
  const part = async (name, art, w, h, foot, off = 0) => { const o = await picture(name, art, w, h, d, { x: 0, y: 0, foot, off }); o.scale.setScalar(1 / k); g.add(o); return o; };
  for (let i = 0; i < 2; i++) both.push({ foot: await part('hen foot', FOOT, 104, 40, 29, -2), shin: await part('hen shin', SHIN, 30, 88, 78), thigh: await part('hen thigh', THIGH, 64, 92, 76) });
  g.scale.setScalar(k); g.visible = false;
  const put = (o, x, y, z, a) => { o.position.set(x, y, z); o.rotation.z = a; };
  g.userData.pose = o => {
    g.visible = !!o && o.lift > 1; if (!g.visible) return;
    both.forEach(({ foot, shin, thigh }, i) => {
      const side = (i ? APART : -APART) * o.wide, hx = o.x + side, hy = o.lift + HIP, ax = hx + o.feet[i].x, ay = o.feet[i].y + ANKLE, [kx, ky] = bend(hx, hy, ax, ay, o.dir), down = (x, y) => Math.atan2(x, -y);
      put(foot, ax, ay, 0, o.dir * Math.min(.5, o.feet[i].y * .016)); foot.children[0].scale.x = -o.dir;
      put(shin, kx, ky, .1, down(ax - kx, ay - ky)); put(thigh, hx, hy, .2, down(kx - hx, ky - hy));
    });
  };
  return g;
}
