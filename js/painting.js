// The painting in the first tower (js/stairs.js): a dragon curled round its nest, with the egg in it. The dragon and its egg look
// like the ones in js/dragon.js. It's as near as anything comes to saying what the egg is for.
const E = '#fffaf0', G = '#3fa56d', L = '#a6e07c', D = '#2f8557';
const star = (x, y, r) => `<path d="M${x} ${y - r}L${x + r * .28} ${y - r * .28}L${x + r} ${y}L${x + r * .28} ${y + r * .28}L${x} ${y + r}L${x - r * .28} ${y + r * .28}L${x - r} ${y}L${x - r * .28} ${y - r * .28}Z" fill="#ffe9a6"/>`;
const twigs = Array.from({ length: 22 }, (_, i) => { const x = 56 + i * 5.2, up = Math.sin(i * 2.3) * 6; return `<path d="M${x - 11} ${196 + up}L${x + 13} ${204 - up}" stroke="${['#c08a4e', '#9a6636', '#d9a868'][i % 3]}" stroke-width="5"/>`; }).join('');
const spikes = [[96, 146], [112, 136], [128, 147], [88, 164], [104, 160], [121, 163], [136, 166], [112, 176]].map(([x, y]) => `<path d="M${x} ${y - 5}L${x + 4.5} ${y}L${x} ${y + 5}L${x - 4.5} ${y}Z" fill="${L}"/>`).join('');
export const NEST = { w: 320, h: 240, svg: `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#1d2158"/><stop offset="1" stop-color="#5b4a9a"/></linearGradient></defs>
<path d="M0 0H320V240H0Z" fill="url(#s)"/><circle cx="60" cy="52" r="27" fill="#fff1c4"/><circle cx="60" cy="52" r="38" fill="#fff1c4" opacity=".14"/>${star(118, 30, 7)}${star(22, 104, 5)}${star(150, 66, 5)}${star(286, 28, 7)}${star(304, 84, 5)}${star(104, 82, 4)}
<path d="M0 168L44 116L82 158L118 122L170 176L320 140V240H0Z" fill="#3b3478"/><path d="M0 204Q80 182 160 196T320 186V240H0Z" fill="#2c6f5a"/>
<g stroke="${E}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
<path d="M222 118Q214 62 262 22L268 36Q300 34 314 62Q298 66 296 82Q284 80 280 96Q268 94 262 112Z" fill="${D}"/><path d="M222 118L264 28L296 82M264 28L280 96" fill="none" stroke="#6cc08d" stroke-width="3"/>
<path d="M204 40L228 38L212 60ZM210 62L235 66L214 84ZM210 86L238 96L224 112ZM256 118L280 106L278 132ZM276 138L303 138L284 164Z" fill="${L}"/><path d="M176 46L178 20L198 42Z" fill="${D}"/>
<path d="M168 64Q172 42 190 40L202 24L206 42Q222 52 214 78Q206 104 236 112Q286 124 286 170Q286 212 236 214H150Q176 194 172 166Q170 146 180 126Q190 104 184 90Q170 96 152 92Q142 88 146 78Q156 70 168 64Z" fill="${G}"/></g>
<path d="M190 92Q200 104 190 126Q178 150 182 172Q184 188 176 196Q196 192 202 172Q208 148 204 128Q202 106 198 88Z" fill="${L}"/>
<path d="M172 70Q179 77 187 70" fill="none" stroke="#143a2b" stroke-width="4" stroke-linecap="round"/><circle cx="152" cy="81" r="2.2" fill="#143a2b"/><circle cx="184" cy="83" r="5.5" fill="#e8899a" opacity=".55"/><path d="M156 89Q166 89 174 83" fill="none" stroke="#143a2b" stroke-width="2.6" stroke-linecap="round"/>
<g stroke-linecap="round"><ellipse cx="112" cy="162" rx="33" ry="40" fill="${G}" stroke="${E}" stroke-width="4"/>${spikes}
<path d="M52 186Q112 214 172 186Q170 222 112 224Q56 222 52 186Z" fill="#7d5230" stroke="${E}" stroke-width="4"/>${twigs}</g>
<path d="M262 206Q160 238 74 216Q50 210 40 192L24 200L22 170L50 174L45 185Q56 198 80 202Q160 216 236 190Z" fill="${G}" stroke="${E}" stroke-width="4" stroke-linejoin="round"/><path d="M252 180Q276 176 280 188Q270 204 250 210L228 214L226 192Z" fill="${G}"/>
<path d="M206 214Q196 200 210 190Q230 184 240 198Q246 212 236 216Z" fill="${G}" stroke="${E}" stroke-width="4" stroke-linejoin="round"/><path d="M209 214V206M218 215V206M227 215V207" stroke="${E}" stroke-width="3" stroke-linecap="round"/>` };
