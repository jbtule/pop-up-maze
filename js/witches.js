// The three witches, one for each wand. The painting in the third tower (js/stairs.js) has them all: the enchantress with the star
// wand, one in black with the black wand, and one in purple with the magic wand. And a secret, like the dragon egg (js/dragon.js):
// once all three wands are on their rack, the one in black comes for hers and leaves her umbrella there. Then she flies
// over the labyrinth, for good. The wand still counts as theirs. js/progress.js keeps how far it's got (witch: 0 to 2).
import * as T from 'three';
import { F, flat, glowAt, picture, place } from './diorama.js';
import { heldWand } from './wands.js';

const E = '#fffaf0', NIGHT = '#2c2546', PLUM = '#9a5fd0', LOST = '#c46bea', STAR = '#ffd45e';
const starAt = (x, y, r, c = STAR, line = 2.5) => `<path d="${Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? r * .45 : r, a = i * Math.PI / 5; return `${i ? 'L' : 'M'}${(x + Math.sin(a) * q).toFixed(1)} ${(y - Math.cos(a) * q).toFixed(1)}`; }).join('')}Z" fill="${c}" stroke="${E}" stroke-width="${line}" stroke-linejoin="round"/>`;

/* The painting. Each is drawn where the enchantress is in art/her.svg, and then put in her place. */
const face = (skin, blush, lips, brow) => `<path d="M570 300H610V346Q590 356 570 346Z" fill="${blush}"/><path d="M540 250Q540 200 590 200Q640 200 640 250Q640 292 612 312Q590 326 568 312Q540 292 540 250Z" fill="${skin}" stroke="#fff3e6" stroke-width="3"/><g fill="#e2806f" opacity=".5"><ellipse cx="557" cy="280" rx="11" ry="7"/><ellipse cx="623" cy="280" rx="11" ry="7"/></g>
${[569, 611].map(x => `<ellipse cx="${x}" cy="262" rx="8" ry="10" fill="#2a1d3a"/><circle cx="${x + 2.5}" cy="258" r="3" fill="#fff"/><path d="M${x - 10} 254Q${x} 246 ${x + 10} 254" fill="none" stroke="#2a1d3a" stroke-width="3.5"/>`).join('')}<path d="${brow}" fill="none" stroke-width="4.5"/><path d="M590 266Q595 278 588 281" fill="none" stroke="${blush}" stroke-width="3"/>${lips}`;
const smile = c => `<path d="M572 292Q590 308 608 292Q590 298 572 292Z" fill="${c}" stroke="${c}" stroke-width="3"/>`;
const hand = (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="14" fill="${c}" stroke="#fff3e6" stroke-width="3"/>`;
/** Two sleeves, bent at the elbow: each goes shoulder, elbow, wrist, with a cuff at its end. The hands go on after. */
const arms = (list, color, cuff) => list.map(([a, b, c]) => { const d = `M${a}L${b}L${c}`, [x, y] = c.map((n, i) => n + (b[i] - n) * .3); return `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="${E}" stroke-width="43"/><path d="${d}" stroke="${color}" stroke-width="35"/><path d="M${x} ${y}L${c}" stroke="${cuff}" stroke-width="35" stroke-linecap="butt"/></g>`; }).join('');
const wing = `<path d="M600 330L650 190L720 160L790 190L806 260L770 320L660 362Z" fill="#e6dbf6" stroke="${E}" stroke-width="4"/><path d="M610 330L720 160L790 190ZM620 340L806 260L770 320Z" fill="#cbb8e8"/><path d="M640 360L770 360L800 420L760 490L650 460Z" fill="#b5dfd6" stroke="${E}" stroke-width="4"/>${[[742, 214], [768, 282], [752, 420]].map(([x, y]) => `<path d="M${x} ${y - 10}L${x + 7} ${y}L${x} ${y + 10}L${x - 7} ${y}Z" fill="${STAR}"/>`).join('')}`;
const HER = `${wing}<g transform="matrix(-1 0 0 1 1180 0)">${wing}</g><path d="M590 168Q520 168 508 246Q488 262 494 300Q474 318 486 350Q474 372 500 392Q524 380 530 352H650Q658 382 682 394Q706 374 694 350Q706 320 686 300Q692 262 672 246Q660 168 590 168Z" fill="#c3c8df" stroke="${E}" stroke-width="4"/>
<path d="M530 352H650L656 420L640 480L650 680H530L540 480L524 420Z" fill="#27808a" stroke="${E}" stroke-width="4"/><path d="M562 352H618L606 480H574Z" fill="#f3e4c6"/><path d="M568 372L612 392M612 372L568 392M572 402L608 422M608 402L572 422" stroke="#d9a441" stroke-width="4"/><path d="M536 482H644V506H536Z" fill="#d9a441"/>${arms([[[534, 382], [500, 462], [550, 490]], [[646, 382], [682, 460], [648, 496]]], '#27808a', '#d9a441')}${hand(636, 500, '#c98d63')}
${face('#c98d63', '#b77c55', smile('#a5483f'), 'M558 238Q569 230 580 237M600 238Q611 230 622 237" stroke="#9298b5')}<path d="M592 188Q544 190 528 262Q524 288 536 300Q540 246 592 214Q642 246 646 300Q656 288 652 262Q636 190 592 188Z" fill="#e3e6f3" stroke="${E}" stroke-width="3"/><path d="M516 334Q590 384 664 334L672 356Q590 412 508 356Z" fill="#f1ebf8" stroke="#cbbfdc" stroke-width="3"/>
<path d="M534 226Q590 186 646 226" fill="none" stroke="#d9a441" stroke-width="6"/>${[[546, 214, 11], [566, 202, 13], [590, 192, 18], [614, 202, 13], [634, 214, 11]].map(p => starAt(...p)).join('')}
<path d="M552 520L618 400" stroke="${E}" stroke-width="15"/><path d="M552 520L618 400" stroke="#d9cdf0" stroke-width="8"/>${starAt(624, 390, 31, STAR, 5)}${hand(570, 486, '#c98d63')}`;
const DARK = `<path d="M590 190Q528 196 520 270Q514 350 496 420L560 430H620L684 420Q666 350 660 270Q652 196 590 190Z" fill="#1b1730" stroke="${E}" stroke-width="4"/><path d="M640 226Q664 300 672 416L656 420Q652 320 628 236Z" fill="${PLUM}"/>
<path d="M530 366L500 330L560 350H620L680 330L650 366L656 420L642 470L660 680H520L538 470L524 420Z" fill="${NIGHT}" stroke="${E}" stroke-width="4"/><path d="M566 352L590 400L614 352Z" fill="#f6d3b4"/><path d="M538 470H642V492H538Z" fill="${PLUM}"/><path d="M578 464H602V498H578Z" fill="none" stroke="#e8e6f6" stroke-width="6"/>${arms([[[532, 392], [496, 474], [526, 480]], [[648, 392], [686, 468], [652, 490]]], NIGHT, PLUM)}${hand(640, 492, '#f6d3b4')}
${face('#f6d3b4', '#dba884', '<path d="M574 294Q592 303 609 289" fill="none" stroke="#8d2f55" stroke-width="5"/>', 'M557 240L580 236M600 233L622 236" stroke="#1b1730')}<path d="M542 262Q548 214 590 208Q632 214 638 262Q650 226 624 204H556Q530 226 542 262Z" fill="#1b1730"/>
<path d="M480 214Q590 250 700 214Q690 190 640 192L612 120Q606 88 634 66Q576 66 562 112L540 192Q490 190 480 214Z" fill="${NIGHT}" stroke="${E}" stroke-width="5"/><path d="M546 174Q590 188 634 174L641 194Q590 210 539 194Z" fill="${PLUM}"/><path d="M580 180H602V203H580Z" fill="none" stroke="#e8e6f6" stroke-width="6"/>
<path d="M552 524L504 384" stroke="${E}" stroke-width="16"/><path d="M552 524L504 384" stroke="#37314f" stroke-width="9"/><path d="M511 404L504 384" stroke="#fff6de" stroke-width="12"/><circle cx="504" cy="384" r="22" fill="#fff6de" opacity=".28"/>${hand(538, 482, '#f6d3b4')}`;
const curls = [[530, 236], [512, 270], [510, 308], [522, 342], [650, 236], [668, 270], [670, 308], [658, 342]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="29" fill="#c9542f" stroke="${E}" stroke-width="4"/>`).join('') + [[530, 236], [512, 270], [510, 308], [522, 342], [650, 236], [668, 270], [670, 308], [658, 342]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="#c9542f"/><path d="M${x - 9} ${y + 3}Q${x} ${y - 14} ${x + 10} ${y}" fill="none" stroke="#e8865a" stroke-width="4"/>`).join('');
const LILAC = `${curls}<path d="M526 362Q590 334 654 362L660 430L642 480L664 680H516L538 480L520 430Z" fill="#7a48ad" stroke="${E}" stroke-width="4"/>${arms([[[530, 396], [494, 474], [530, 494]], [[650, 396], [688, 476], [660, 490]]], '#7a48ad', LOST)}${hand(542, 498, '#8d5a3a')}<path d="M516 372Q590 330 664 372L684 424Q590 470 496 424Z" fill="${LOST}" stroke="${E}" stroke-width="4"/><path d="M508 412Q590 452 672 412" fill="none" stroke="#f3d4ff" stroke-width="5" stroke-dasharray="3 13"/><path d="M590 392L604 410L590 430L576 410Z" fill="${STAR}" stroke="${E}" stroke-width="3"/>
${face('#8d5a3a', '#74462b', smile('#6d2a3a'), 'M557 236Q569 228 581 235M599 235Q611 228 623 236" stroke="#8a3518')}<g fill="none" stroke="${STAR}" stroke-width="4.5"><circle cx="567" cy="262" r="19"/><circle cx="613" cy="262" r="19"/><path d="M586 260Q590 256 594 260"/></g><path d="M544 232Q560 212 590 218Q620 212 636 232Q640 206 590 200Q540 206 544 232Z" fill="#c9542f"/>
<path d="M470 236Q484 188 540 184Q548 118 612 108Q668 100 690 136Q700 158 680 164Q668 142 646 152Q636 164 640 184Q696 188 710 236Q590 186 470 236Z" fill="#a874dd" stroke="${E}" stroke-width="5"/><path d="M541 178Q590 164 640 178L642 197Q590 182 537 197Z" fill="#f3d4ff"/>${starAt(562, 180, 17, STAR, 3)}<circle cx="684" cy="166" r="9" fill="${STAR}"/>
<g transform="rotate(14 668 420)">${heldWand(668, 420, 84, E, 5)}</g>${hand(650, 490, '#8d5a3a')}`;
const stand = (x, y, k, s) => `<g transform="translate(${x} ${y}) scale(${k}) translate(-590 -150)" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;
export const THREE = { w: 320, h: 240, svg: `<defs><radialGradient id="w" cy=".4" r=".75"><stop stop-color="#6a62b4"/><stop offset="1" stop-color="#1d2158"/></radialGradient></defs><path d="M0 0H320V240H0Z" fill="url(#w)"/><circle cx="160" cy="66" r="64" fill="#fff1c4"/>${[[24, 26, 6], [92, 18, 5], [232, 20, 5], [300, 34, 6], [14, 92, 4], [308, 96, 4]].map(([x, y, r]) => starAt(x, y, r, '#ffe9a6', 0)).join('')}
${stand(160, 16, .5, HER)}${stand(62, 56, .47, DARK)}${stand(258, 56, .47, LILAC)}` };

/** What she left on the rack, where her wand was. As big as js/trinket.js makes a wand, or a little bigger. */
export function umbrella() {
  const g = new T.Group(), o = new T.Group(), m = c => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .35, flatShading: true, side: T.DoubleSide }), put = (geo, c, x, y) => { const q = new T.Mesh(geo, m(c)); q.position.set(x, y, 0); o.add(q); return q; };
  put(new T.LatheGeometry([[.02, -.62], [.07, -.5], [.17, .1], [.19, .2], [.1, .26], [.03, .27]].map(p => new T.Vector2(...p)), 8), '#4a4270', 0, 0);
  put(new T.CylinderGeometry(.18, .165, .09, 8), PLUM, 0, .02);
  put(new T.CylinderGeometry(.012, .012, .16, 5), '#e8e6f6', 0, -.68); put(new T.CylinderGeometry(.032, .032, .34, 7), '#c08a4e', 0, .42);
  put(new T.TorusGeometry(.11, .034, 7, 14, Math.PI), '#c08a4e', .11, .58);
  o.rotation.z = -.5; o.scale.setScalar(1.15); g.add(o); return g;
}

/* The one in black, from the side and far off: nearly all shape, like the dragon, and flying the other way. */
const line = `stroke="${E}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`, svg = (w, h, inside) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inside}</svg>`;
const BODY = svg(230, 160, `<path d="M52 118L214 96" stroke="${E}" stroke-width="12" stroke-linecap="round"/><path d="M52 118L214 96" stroke="#a9713c" stroke-width="6" stroke-linecap="round"/><path d="M62 110L66 124Q38 142 8 138L20 130L4 124L20 118L6 106Q36 100 62 110Z" fill="#d9a868" ${line}/><path d="M58 109L62 125" stroke="${PLUM}" stroke-width="6"/>
<path d="M136 108L150 128L142 146" fill="none" stroke="${E}" stroke-width="15" ${'stroke-linejoin="round" stroke-linecap="round"'}/><path d="M136 108L150 128L142 146" fill="none" stroke="#f1e9ff" stroke-width="8" stroke-linejoin="round"/><path d="M136 108L150 128L142 146" fill="none" stroke="${PLUM}" stroke-width="8" stroke-dasharray="5 6"/><path d="M134 142L148 148L166 150Q166 158 158 158H134Z" fill="#1b1730" ${line}/>
<path d="M104 66Q122 58 134 68Q136 84 152 94L148 114Q120 126 88 114Q84 90 104 66Z" fill="${NIGHT}" ${line}/><path d="M96 92Q118 102 144 94" fill="none" stroke="${PLUM}" stroke-width="5"/>
<path d="M126 74L160 92L172 100" fill="none" stroke="${E}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 74L160 92" stroke="${NIGHT}" stroke-width="9" stroke-linecap="round"/><circle cx="170" cy="99" r="6" fill="#f6d3b4"/>
<path d="M112 36Q92 46 82 78Q102 80 116 66Z" fill="#1b1730" ${line}/><circle cx="126" cy="50" r="17" fill="#f6d3b4" ${line}/><path d="M141 48L150 54L141 57Z" fill="#f6d3b4"/><circle cx="134" cy="48" r="2.6" fill="#2a1d3a"/><path d="M130 58Q135 61 139 58" fill="none" stroke="#8d2f55" stroke-width="2.6" stroke-linecap="round"/><path d="M110 34Q106 54 114 64Q122 50 124 38Z" fill="#1b1730"/>
<path d="M90 42Q124 42 158 32Q152 22 138 24Q124 6 96 6Q84 8 76 16Q94 16 104 32Q92 34 90 42Z" fill="${NIGHT}" ${line}/><path d="M102 29Q120 28 137 21L140 27Q122 34 104 35Z" fill="${PLUM}"/>`);
const CAPE = svg(110, 80, `<path d="M104 8Q70 4 48 20Q26 30 6 24Q18 40 10 54Q30 52 40 66Q58 58 72 70Q90 62 100 40Z" fill="#4a3c78" ${line}/><path d="M96 16Q66 22 24 40M98 24Q74 40 50 58" fill="none" stroke="#7a68b0" stroke-width="3" stroke-linecap="round"/>`);
const ARM = svg(80, 70, `<path d="M10 60L38 36" stroke="${E}" stroke-width="15" stroke-linecap="round"/><path d="M10 60L38 36" stroke="${NIGHT}" stroke-width="9" stroke-linecap="round"/><path d="M36 44L62 10" stroke="${E}" stroke-width="9" stroke-linecap="round"/><path d="M36 44L62 10" stroke="#37314f" stroke-width="5" stroke-linecap="round"/><circle cx="42" cy="35" r="6" fill="#f6d3b4"/><path d="M55 20L62 10" stroke="#fff6de" stroke-width="7" stroke-linecap="round"/>`);

/** Only her shape, all one color, for in front of the moon. */
const only = s => s.replace(/<svg[^>]*>|<\/svg>/g, '').replace(/(fill|stroke)="(?!none)[^"]*"/g, '$1="#1d1a45"').replace(/ stroke-dasharray="[^"]*"/g, '');
export const SHAPE = { w: 230, h: 160, svg: svg(230, 160, `<g transform="translate(8 58)">${only(CAPE)}</g>${only(BODY)}<g transform="translate(118 14)">${only(ARM)}</g>`) };

/* Her firework: a spark goes up from her wand and bursts. */
const RISE = .55, LAST = 2.1, HUES = [['#ff5f8f', '#ffd6e2'], ['#5fc8ff', '#dff4ff'], ['#ffd23f', '#fff6cf'], ['#8dff7a', '#e6ffdf'], ['#c08bff', '#eddfff'], ['#ff9a3d', '#ffe6c7']];
const twinkle = (() => { const s = new T.Shape(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? .32 : 1; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } return new T.ShapeGeometry(s); })();
let hue = 0;
/** One firework, d away, from one spot on the page to another. tick(secs since it began) returns false once it's over. */
export function firework(to, d, [x0, y0], [x1, y1]) {
  const g = new T.Group(), k = d / F, colors = [HUES[hue++ % HUES.length], HUES[(hue + 1) % HUES.length]], paint = colors.flat().map(c => flat({ color: c, transparent: true, depthWrite: false })), bits = [];
  const one = (m, o) => { const q = new T.Mesh(twinkle, paint[m]); q.renderOrder = -d + .6; q.visible = false; g.add(q); bits.push({ q, spin: Math.random() * 6, ...o }); };
  for (let i = 0; i < 9; i++) one(1, { tail: i * .03, size: i ? 5.5 - i * .5 : 9 });
  for (const [n, v, m] of [[20, 1, 0], [14, .62, 2], [8, .3, 1]]) for (let i = 0; i < n; i++) { const a = (i + (m ? .5 : 0)) / n * Math.PI * 2; for (let j = 0; j < 3; j++) one(m + (j ? 1 : 0) * (m === 1 ? 0 : 1), { a, v, late: j * .07, size: (m ? 8.5 : 10.5) - j * 2.4 }); }
  const flash = glowAt(x1, y1, d + .1, 120, 0, g); flash.renderOrder = -d + .5; to.add(g);
  return { tick(secs) {
    for (const b of bits) {
      let x, y, s;
      if (b.a === undefined) { const p = (secs - b.tail) / RISE; if (p <= 0 || p >= 1) { b.q.visible = false; continue; } const e = 1 - (1 - p) ** 2; x = x0 + (x1 - x0) * e + Math.sin(p * 14) * 2.5; y = y0 + (y1 - y0) * e; s = b.size; }
      else { const p = (secs - RISE - b.late) / (LAST - RISE - .15); if (p <= 0 || p >= 1) { b.q.visible = false; continue; } const e = 1 - (1 - p) ** 3; x = x1 + Math.cos(b.a) * 92 * b.v * e; y = y1 + Math.sin(b.a) * 92 * b.v * e + p * p * 34; s = b.size * Math.min(1, (1 - p) * 1.7) * (p > .45 ? .75 + Math.sin(secs * 24 + b.spin) * .25 : 1); }
      b.q.visible = true; b.q.position.copy(place(x, y, d)); b.q.scale.setScalar(s * k); b.q.rotation.z = b.spin + secs * 2;
    }
    flash.material.opacity = secs < RISE ? 0 : Math.max(0, .75 - (secs - RISE) * 1.3);
    if (secs < LAST) return true;
    to.remove(g); paint.forEach(m => m.dispose()); flash.material.dispose(); return false;
  } };
}

/** The witch on her broom, d away, made like the paper dragon (js/dragon.js): on a string, unless she's hung in the maze's sky. */
export async function witch(d, size, tied = true) {
  const g = new T.Group(), k = d / F, part = async (name, art, w, h, x, y, z, off = 0, foot = 0) => { const o = await picture(name, art, w, h, d, { x: 0, y: 0, off, foot }); o.scale.setScalar(1 / k); o.position.set(x, y, z); return o; };   // it turns about x, y
  const string = new T.Mesh(new T.PlaneGeometry(1.4, 900).translate(0, 450, 0), flat({ color: '#a9a6cf' })); string.position.set(4, 0, 0);
  const cape = await part('witch cape', CAPE, 110, 80, -3, 14, .5, -49, 72), body = await part('witch', BODY, 230, 160, 0, -80, 1), arm = await part('witch arm', ARM, 80, 70, 13, 6, 1.5, 30, 10);
  if (tied) g.add(string); g.add(cape, body, arm); g.scale.setScalar(k * size); string.scale.set(1 / size, 1 / size, 1);
  /** Her cape and her wand, at some moment: fast from 1 to 0 after she's been tapped. */
  g.userData.flap = (clock, fast) => { cape.rotation.z = Math.sin(clock * 2.6) * .09 + Math.sin(clock * 14) * .14 * fast; arm.rotation.z = Math.sin(clock * 1.7) * .08 + Math.sin(clock * 9) * .5 * fast; };
  g.userData.flap(0, 0);
  return g;
}
