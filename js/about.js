// About the game, for grown-ups: which version it is, and credits. The README's License section says the same.
import { version } from './update.js';
import { offlineNote } from './keep.js';
import { restart, WAYS, right, status } from './sfx.js';
import { said } from './voice.js';

const $ = id => document.getElementById(id), REPO = 'https://github.com/jbtule/pop-up-maze';
const link = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`, ours = path => new URL('../' + path, import.meta.url).pathname;

const PAGE = `<h2>Pop-Up Moonlit Maze</h2>
<p>A reading game. Read the map, pick a path, and find the center. It never reads a clue aloud until a path is picked, so reading is the only way through.</p>
<p>Names stay on this device, and so does everything players do, unless you link a player with another device. Then a sealed copy goes through a small server that can't open it.</p>
<h3>Credits</h3>
<p>By James Tuley. Copyright © 2026 James Tuley. Free to use, change and share for noncommercial purposes, at home and in schools too, under the ${link(REPO + '/blob/main/LICENSE.md', 'PolyForm Noncommercial License 1.0.0')}.</p>
<ul><li><b>Voices:</b> made with ${link('https://huggingface.co/hexgrad/Kokoro-82M', 'Kokoro-82M')} (Apache License 2.0). Heart reads the map, and Bella is the enchantress.</li>
<li><b>3D:</b> ${link('https://threejs.org/', 'three.js')} (${link(ours('vendor/three-LICENSE.txt'), 'MIT License')}).</li>
<li><b>Lettering:</b> ${link('https://fonts.google.com/specimen/Nunito', 'Nunito')} (${link(ours('fonts/Nunito-OFL.txt'), 'SIL Open Font License 1.1')}).</li>
<li><b>Link codes:</b> ${link('https://github.com/soldair/node-qrcode', 'qrcode')} (${link(ours('vendor/qrcode-LICENSE.txt'), 'MIT License')}) with ${link('https://github.com/tcort/dijkstrajs', 'dijkstrajs')} (${link(ours('vendor/dijkstrajs-LICENSE.txt'), 'MIT License')}) draws them, and ${link('https://github.com/cozmo/jsQR', 'jsQR')} (${link(ours('vendor/jsqr-LICENSE.txt'), 'Apache License 2.0')}) reads them.</li></ul>
<h3>Sound</h3>
<p>If the sound ever goes quiet, this starts it over. Still quiet? Press it again: each press tries another way.</p>
<p><button id="ring">Test sound</button> <span id="ears" class="small"></span></p>
<p class="small">${version ? `Version ${link(`${REPO}/commit/${version}`, version)}` : 'Not a published version'}. <span></span></p>`;

$('version').lastChild.textContent = version ?? 'dev';
$('version').setAttribute('aria-label', `About this game. Version ${version ?? 'dev'}`);
let from = null;
function open(e) {
  from = e.currentTarget; $('words').innerHTML = PAGE; $('words').querySelector('p.small span').textContent = offlineNote();
  $('ring').onclick = () => restart(right);
  listen();
  $('about').hidden = false; $('words').scrollTop = 0; $('closed').focus({ preventScroll: true });
}
// What the sound engine says, since a Home Screen game has nowhere else to look
function listen() {
  const s = status(); $('ears').textContent = `${s.way ? `Way ${s.way} of ${WAYS}. ` : ''}Sound: ${s.state}, ${s.played} played, started ${s.made === 1 ? 'once' : s.made + ' times'}${s.turned ? `, reset ${s.turned}` : ''}${s.as && s.as !== 'playback' ? `, ${s.as}` : ''}${s.problem ? ', ' + s.problem : ''}. Voice: ${said.all} said${said.alone ? `, ${said.alone} on its own` : ''}`;
  setTimeout(() => { if (!$('about').hidden) listen(); }, 400);
}
$('version').onclick = $('title').onclick = open;
$('closed').onclick = () => { $('about').hidden = true; from?.focus({ preventScroll: true }); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('about').hidden) $('closed').onclick(); });
