// About the game, for grown-ups: which version it is, and credits. The README's License section says the same.
import { version } from './update.js';
import { offlineNote } from './keep.js';

const $ = id => document.getElementById(id), REPO = 'https://github.com/jbtule/pop-up-maze';
const link = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`, ours = path => new URL('../' + path, import.meta.url).pathname;

const PAGE = `<h2>Pop-Up Maze</h2>
<p>A reading game. Read the map, pick a path, and find the center. It never reads a clue aloud until a path is picked, so reading is the only way through.</p>
<p>Names and everything players do stay on this device.</p>
<h3>Credits</h3>
<p>By James Tuley. Copyright © 2026 James Tuley. Free to use, change and share for noncommercial purposes, at home and in schools too, under the ${link(REPO + '/blob/main/LICENSE.md', 'PolyForm Noncommercial License 1.0.0')}.</p>
<ul><li><b>Voices:</b> made with ${link('https://huggingface.co/hexgrad/Kokoro-82M', 'Kokoro-82M')} (Apache License 2.0). Heart reads the map, and Bella is the enchantress.</li>
<li><b>3D:</b> ${link('https://threejs.org/', 'three.js')} (${link(ours('vendor/three-LICENSE.txt'), 'MIT License')}).</li>
<li><b>Lettering:</b> ${link('https://fonts.google.com/specimen/Nunito', 'Nunito')} (${link(ours('fonts/Nunito-OFL.txt'), 'SIL Open Font License 1.1')}).</li></ul>
<p class="small">${version ? `Version ${link(`${REPO}/commit/${version}`, version)}` : 'Not a published version'}. <span></span></p>`;

$('version').lastChild.textContent = version ?? 'dev';
$('version').setAttribute('aria-label', `About this game. Version ${version ?? 'dev'}`);
let from = null;
function open(e) {
  from = e.currentTarget; $('words').innerHTML = PAGE; $('words').querySelector('.small span').textContent = offlineNote();
  $('about').hidden = false; $('words').scrollTop = 0; $('closed').focus({ preventScroll: true });
}
$('version').onclick = $('title').onclick = open;
$('closed').onclick = () => { $('about').hidden = true; from?.focus({ preventScroll: true }); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('about').hidden) $('closed').onclick(); });
