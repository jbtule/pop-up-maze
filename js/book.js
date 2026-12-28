// The map book: every maze they've finished, newest first, two to a spread. It lies on the cottage's windowsill.
import { unpackMap, starred } from './atlas.js';
import { drawCard } from './card.js';
import { BOOK } from './things.js';
import * as sfx from './sfx.js';

const $ = id => document.getElementById(id);
const make = (tag, set) => Object.assign(document.createElement(tag), set);
const star = '<svg class="star" viewBox="-12 -12 24 24" aria-label="Gold star"><path d="M0 -10.5L3 -3.6L10.4 -3L4.8 1.9L6.5 9.2L0 5.3L-6.5 9.2L-4.8 1.9L-10.4 -3L-3 -3.6Z"/></svg>';
let maps = [], first = 0, still = false, big = null;

const perPage = () => (innerWidth > innerHeight * 1.05 ? 2 : 1);
const pages = () => Math.max(1, Math.ceil(maps.length / perPage()));

/** me: their progress. */
export function openBook(me, calm) {
  still = calm; big = null; first = 0;
  // number: which one it was, counting from their first
  maps = me.maps.map((m, i) => ({ number: i + 1, star: starred(m), ...unpackMap(m) })).filter(m => m.maze).reverse();
  $('book').hidden = false; if (!calm) sfx.turn(.5); show();
}
/** The finished map shrinks into the book, so they know where to find it. Then the card closes. */
export async function fly() {
  const b = $('flown'), c = $('whole'), was = c.getBoundingClientRect();
  b.setAttribute('viewBox', `0 0 ${BOOK.w} ${BOOK.h}`); b.innerHTML = BOOK.svg; b.removeAttribute('hidden');
  const to = b.getBoundingClientRect(), x = to.x + to.width / 2 - was.x - was.width / 2, y = to.y + to.height / 2 - was.y - was.height / 2;
  c.style.position = 'relative'; c.style.zIndex = 1;
  b.animate([{ transform: 'translateY(160px)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
  const go = c.animate([{ transform: 'none' }, { transform: 'scale(.92)', offset: .2 }, { transform: `translate(${x}px,${y}px) scale(.1) rotate(-8deg)`, opacity: 1, offset: .96 }, { transform: `translate(${x}px,${y}px) scale(.08)`, opacity: 0 }], { duration: 900, delay: 200, easing: 'ease-in-out', fill: 'forwards' });
  sfx.swish(1); await go.finished; sfx.thud();
  await b.animate([{ transform: 'none' }, { transform: 'scale(1.15)' }, { transform: 'none' }], { duration: 300 }).finished;
  b.setAttribute('hidden', ''); go.cancel(); c.style.position = c.style.zIndex = '';
}
function sheet(m, whole) {
  const s = make('button', { className: whole ? 'sheet big' : 'sheet', onclick: () => { big = whole ? null : m; if (!still) sfx.thud(); show(); } }), c = make('canvas');
  s.innerHTML = `<span>Map ${m.number}${m.star ? star : ''}</span>`; s.append(c); s.setAttribute('aria-label', `Map ${m.number}${m.star ? ', with a gold star' : ''}`);
  return [s, () => drawCard(c, m.maze, m.went, m.gems)];
}
function show() {
  const n = perPage(), here = big ? [big] : maps.slice(first, first + n), made = here.map(m => sheet(m, !!big));
  $('spread').className = $('spread').parentNode.className = big ? 'one' : ''; $('spread').replaceChildren(...made.map(([s]) => s));
  if (!maps.length) $('spread').append(make('p', { textContent: 'Your next map will go here!' }));
  made.forEach(([, draw]) => draw());                    // once they're on the page and have a size
  $('newer').disabled = first === 0; $('older').disabled = first + n >= maps.length;
  $('newer').hidden = $('older').hidden = !!big || pages() < 2;
  $('shut').textContent = big ? 'Back' : 'Close';
}
const turn = by => { first = Math.min((pages() - 1) * perPage(), Math.max(0, first + by * perPage())); if (!still) sfx.turn(.5); show(); };
$('newer').onclick = () => turn(-1); $('older').onclick = () => turn(1);
$('shut').onclick = () => { if (big) { big = null; show(); } else $('book').hidden = true; };
addEventListener('resize', () => { if ($('book').hidden) return; first -= first % perPage(); show(); });
