// The enchantress's room at the top of each level's tower, to match its outside. The first is the one in
// design/enchantress.jpg and is made of its pieces (js/tower.js); these are the others. All in the page's coordinates.
const svg = (w, h, s, x = 0, y = 0) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${s}</svg>`;
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const EDGE = '#f7eff5', GOLD = '#f5bf45', MOON = `<circle cx="150" cy="235" r="42" fill="#fff1c4"/>${[[250, 130], [330, 190], [205, 170], [420, 300], [110, 330], [390, 240]].map(([x, y]) => star(x, y, 9)).join('')}`;
const SUN = '<g fill="#ffffff"><path d="M300 210Q302 190 322 192Q332 174 350 190Q372 188 370 210Z"/><path d="M196 330Q198 316 212 318Q220 304 234 316Q250 316 248 330Z"/></g><circle cx="150" cy="235" r="58" fill="#fff2b0" opacity=".6"/><circle cx="150" cy="235" r="42" fill="#ffd84d"/>';
/* What's in the windows, by night or by day. */
const outside = (day, sky) => (day ? ['#8ccdf4', SUN] : [sky, MOON]);
function star(x, y, r, fill = '#ffe08a', more = `stroke="#fffaf0" stroke-width="2"`) { return `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, d = i % 2 ? r * .47 : r; return `${(x + Math.sin(a) * d).toFixed(1)} ${(y - Math.cos(a) * d).toFixed(1)}`; }).join('L')}Z" fill="${fill}" stroke-linejoin="round" ${more}/>`; }

/* A length of wall, 600 wide and set side by side, from 400 above the page to the floor at 612. */
export const TILE = { w: 600, h: 1012 };
const tile = s => svg(TILE.w, TILE.h, s, 0, -400);
/* The window behind her, by night or by day, 530 wide, from the top of the page to 600. */
export const PANE = { w: 530, h: 600 };
const pane = s => svg(PANE.w, PANE.h, s);
/* What's at each side of the room, 200 wide, from the beam to the floor. The other side is its mirror image. */
export const SIDE = { w: 200, h: 570 };
const side = s => svg(SIDE.w, SIDE.h, s, 0, 42);
export const LAMP = { w: 84, h: 122 };
/* Her table, where the drawing has it. */
export const TABLE = { w: 1100, h: 200 };
const table = (top, front, line, cloth, legs) => svg(TABLE.w, TABLE.h, `<path d="M110 100V196H150V100ZM950 100V196H990V100Z" fill="${legs}"/><path d="M70 6H1030L1096 94H4Z" fill="${top}" stroke="${EDGE}" stroke-width="4" stroke-linejoin="round"/>
<path d="M400 8H700L735 92H365Z" fill="${cloth}" opacity=".9"/><path d="M4 94H1096V136H4Z" fill="${front}" stroke="${EDGE}" stroke-width="4" stroke-linejoin="round"/><path d="M365 96H735V134H365Z" fill="${cloth}"/>${times(8, i => star(388 + i * 46.3, 115, 9, line, ''))}`);

const arch = 'M62 560V300A203 203 0 0 1 468 300V560', ogee = 'M72 560V350C10 250 160 200 265 62C370 200 520 250 458 350V560';
const lancet = (x, w, top, y) => `M${x - w} 560V${y}Q${x - w * .85} ${top + (y - top) * .42} ${x} ${top}Q${x + w * .85} ${top + (y - top) * .42} ${x + w} ${y}V560Z`;
const LANCETS = [[265, 98, 56, 250], [88, 58, 178, 320], [442, 58, 178, 320]];
const GLASS = ['#e2587a', '#f5bf45', '#4fb3c9', '#8a63d2'];

export const ROOMS = [null,
  { // the keep: dark stone, red banners, an iron-barred arch
    floor: '#5b5882', seam: '#474469', beam: '#403d63', shelf: '#4d3a55', under: '#6d5570',
    wall: tile(`<rect y="-400" width="600" height="1012" fill="#66638f"/>${times(23, r => times(6, c => { const x = c * 100 + (r % 2) * 50 - 0, y = -400 + r * 44, f = ['#6f6c99', '#605d88', '#75729f', '#696692'][(r * 7 + c * 5) % 4]; return [x, x - 600].map(q => `<rect x="${q + 2}" y="${y + 2}" width="96" height="40" rx="7" fill="${f}"/>`).join(''); }))}
<path d="M0 47H600V62H0Z" fill="#8481ad"/>${times(12, i => `<path d="M${i * 50 + 8} 62H${i * 50 + 34}V84H${i * 50 + 8}Z" fill="#8481ad" stroke="${EDGE}" stroke-width="2"/>`)}<path d="M0 62H600" stroke="${EDGE}" stroke-width="3"/>`),
    window: (day, [sky, high] = outside(day, '#232760')) => pane(`<path d="${arch}Z" fill="${sky}"/>${high}<g stroke="#38355a" stroke-width="7" fill="none">${times(5, i => `<path d="M${130 + i * 67.5} 90V560"/>`)}<path d="M62 250H468M62 370H468M62 490H468"/></g>
<g fill="none"><path d="${arch}" stroke="${EDGE}" stroke-width="58"/><path d="${arch}" stroke="#a09dc6" stroke-width="50"/><path d="${arch}" stroke="#6b6894" stroke-width="50" stroke-dasharray="4 46"/></g><path d="M20 556H510V588H20Z" fill="#a09dc6" stroke="${EDGE}" stroke-width="4"/>`),
    side: side(`<path d="M8 84H128" stroke="#3a2620" stroke-width="12" stroke-linecap="round"/><path d="M16 88H120V440L68 398L16 440Z" fill="#c8453c" stroke="${EDGE}" stroke-width="4" stroke-linejoin="round"/><path d="M30 92V410M106 92V410" stroke="${GOLD}" stroke-width="5"/>${star(68, 210, 32, GOLD)}<path d="M50 290L68 270L86 290L68 330Z" fill="${GOLD}" stroke="${EDGE}" stroke-width="2"/>`),
    lamp: svg(LAMP.w, LAMP.h, `<path d="M42 2V20" stroke="${EDGE}" stroke-width="4"/><path d="M12 34H72L62 104H22Z" fill="#ffdf8a" stroke="#38355a" stroke-width="6" stroke-linejoin="round"/><path d="M42 34V104M16 62H68" stroke="#38355a" stroke-width="5"/><path d="M6 34L42 12L78 34Z" fill="#4b4874" stroke="${EDGE}" stroke-width="3" stroke-linejoin="round"/><path d="M18 104H66V114H18Z" fill="#4b4874" stroke="${EDGE}" stroke-width="3"/>`),
    table: table('#8c89b5', '#6b6894', GOLD, '#b83c35', '#54517d') },
  { // the dome: coral and gold, curtains, a window the shape of its roof
    floor: '#2c6f74', seam: '#225a5f', beam: '#2f8a80', shelf: '#2f8a80', under: '#c4703f',
    wall: tile(`<rect y="-400" width="600" height="1012" fill="#b9594c"/>${times(9, r => times(6, c => { const x = c * 100 + 50, y = -350 + r * 100; return `<path d="M${x} ${y - 50}L${x + 50} ${y}L${x} ${y + 50}L${x - 50} ${y}Z" fill="none" stroke="#cd7560" stroke-width="3"/>${star(x, y, 10, '#d98d63', '')}`; }))}
<path d="M0 500H600V612H0Z" fill="#2a7d79"/>${times(12, i => `<path d="M${i * 50} 600Q${i * 50} 530 ${i * 50 + 25} 522Q${i * 50 + 50} 530 ${i * 50 + 50} 600Z" fill="${i % 2 ? '#3f9d93' : '#f3dcb0'}"/>`)}<path d="M0 498H600" stroke="${GOLD}" stroke-width="10"/>
${times(10, i => `<path d="M${i * 60} 46H${i * 60 + 60}A30 34 0 0 1 ${i * 60} 46Z" fill="${i % 2 ? '#3f9d93' : GOLD}" stroke="${EDGE}" stroke-width="3"/>`)}`),
    window: (day, [sky, high] = outside(day, '#1f3563')) => pane(`<path d="${ogee}Z" fill="${sky}"/>${high}<g fill="none"><path d="${ogee}" stroke="${EDGE}" stroke-width="48"/><path d="${ogee}" stroke="${GOLD}" stroke-width="40"/><path d="${ogee}" stroke="#2f8a80" stroke-width="17"/><path d="${ogee}" stroke="#fff3cf" stroke-width="9" stroke-linecap="round" stroke-dasharray="0 27"/></g><path d="M24 554H506V586H24Z" fill="${GOLD}" stroke="${EDGE}" stroke-width="4"/>${star(265, 40, 24, '#ffe08a')}`),
    side: side(`<path d="M2 50H176Q160 190 84 290Q50 330 58 360Q96 470 78 606H2Z" fill="#2f9a8c" stroke="${EDGE}" stroke-width="4" stroke-linejoin="round"/><g fill="none" stroke="#237a70" stroke-width="6" stroke-linecap="round"><path d="M40 60Q46 220 26 318M86 60Q80 210 42 318M130 60Q112 200 56 312M22 384Q34 480 26 600M44 384Q62 480 52 600"/></g><path d="M2 326Q40 350 78 324L76 366Q40 386 2 364Z" fill="${GOLD}" stroke="${EDGE}" stroke-width="3" stroke-linejoin="round"/>`),
    lamp: svg(LAMP.w, LAMP.h, `<path d="M42 2V16" stroke="${EDGE}" stroke-width="4"/><path d="M42 12C46 28 78 36 78 62C78 86 60 100 42 104C24 100 6 86 6 62C6 36 38 28 42 12Z" fill="${GOLD}" stroke="${EDGE}" stroke-width="4" stroke-linejoin="round"/><path d="M42 34C28 44 24 52 24 63C24 76 32 86 42 92C52 86 60 76 60 63C60 52 56 44 42 34Z" fill="#fff0b8"/>${[[14, 60], [70, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#fff0b8"/>`).join('')}<path d="M42 104V118" stroke="#e8806c" stroke-width="7" stroke-linecap="round"/>`),
    table: table('#e2a35c', '#c4703f', '#fff0b8', '#2f8a80', '#8f4a30') },
  { // the castle: deep purple, stained glass, bunting and stars
    floor: '#8d78c4', seam: '#7560ad', beam: '#e4d6f7', shelf: '#e4d6f7', under: '#7a5cb8',
    wall: tile(`<rect y="-400" width="600" height="1012" fill="#563c93"/>${times(12, i => `<path d="M${i * 50} -400H${i * 50 + 25}V612H${i * 50}Z" fill="#5e439d"/>`)}${times(20, i => star((i * 137) % 580 + 10, -370 + (i * 211) % 860, 5 + i % 3 * 2, '#8d70cc', ''))}
<path d="M0 520H600V612H0Z" fill="#7a5cb8"/>${times(6, i => `<path d="M${i * 100 + 12} 540H${i * 100 + 88}V600H${i * 100 + 12}Z" fill="none" stroke="#a88cdb" stroke-width="4"/>`)}<path d="M0 518H600" stroke="#e4d6f7" stroke-width="8"/>
<path d="M0 50Q150 92 300 50T600 50" fill="none" stroke="${EDGE}" stroke-width="3" transform="translate(0 6)"/>${times(12, i => { const x = i * 50 + 10, sag = q => 56 + (q < 300 ? Math.sin(q / 300 * Math.PI) * 21 : -Math.sin((q - 300) / 300 * Math.PI) * 21); return `<path d="M${x} ${sag(x)}L${x + 32} ${sag(x + 32)}L${x + 16} ${sag(x + 16) + 40}Z" fill="${GLASS[i % 4]}" stroke="${EDGE}" stroke-width="2.5" stroke-linejoin="round"/>`; })}`),
    window: (day, [sky, high] = outside(day, '#232760')) => pane(LANCETS.map(([x, w, top, y], n) => `<clipPath id="c${n}"><path d="${lancet(x, w, top, y)}"/></clipPath><path d="${lancet(x, w, top, y)}" fill="${sky}"/><g clip-path="url(#c${n})">${n ? '' : high}${times(16, i => { const s = 34, q = 560 - i * s; return [x - w, x + w].map((e, j) => `<path d="M${e} ${q}L${e + (j ? -30 : 30)} ${q - s / 2}L${e} ${q - s}Z" fill="${GLASS[(i + j + n) % 4]}" stroke="#fff3d2" stroke-width="2.5"/>`).join(''); })}<path d="M${x - w} ${y - 40}Q${x} ${y - 90} ${x + w} ${y - 40}V${top - 10}H${x - w}Z" fill="${GLASS[n]}" opacity=".85"/><path d="M${x - w} ${y - 40}Q${x} ${y - 90} ${x + w} ${y - 40}" fill="none" stroke="#fff3d2" stroke-width="4"/>${star(x, y - 100, n ? 20 : 34)}</g>
<path d="${lancet(x, w, top, y)}" fill="none" stroke="${EDGE}" stroke-width="22" stroke-linejoin="round"/><path d="${lancet(x, w, top, y)}" fill="none" stroke="#c9b2ec" stroke-width="13" stroke-linejoin="round"/>`).join('') + `<path d="M6 554H524V586H6Z" fill="#c9b2ec" stroke="${EDGE}" stroke-width="4"/>`),
    side: side(`<path d="M30 110H98V574H30Z" fill="#d9c9f2" stroke="${EDGE}" stroke-width="4"/><path d="M42 112V572M58 112V572M74 112V572" stroke="#b79fe0" stroke-width="6"/><path d="M14 68H114L98 112H30Z" fill="${GOLD}" stroke="${EDGE}" stroke-width="4" stroke-linejoin="round"/><path d="M14 572H114V608H14Z" fill="${GOLD}" stroke="${EDGE}" stroke-width="4" stroke-linejoin="round"/><path d="M34 170Q120 210 92 260Q24 300 40 350Q112 390 90 440Q30 470 38 520" fill="none" stroke="#e2587a" stroke-width="9" stroke-linecap="round"/>${[[96, 236], [36, 330], [96, 418], [36, 506]].map(([x, y]) => star(x, y, 15)).join('')}`),
    lamp: svg(LAMP.w, LAMP.h, `<path d="M42 2V22" stroke="${EDGE}" stroke-width="4"/>${star(42, 60, 40, '#ffd45e', `stroke="${EDGE}" stroke-width="5"`)}${star(42, 60, 20, '#fff6cf', '')}<path d="M42 96V108" stroke="${EDGE}" stroke-width="3"/><path d="M42 104L49 112L42 121L35 112Z" fill="#e2587a" stroke="${EDGE}" stroke-width="2"/>`),
    table: table('#cdb6ee', '#9a7dd0', '#ffe08a', '#c94a88', '#6a4aa6') },
];
