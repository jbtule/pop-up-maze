// The map book: every maze they've finished, newest first, two to a spread, and their stickers. It lies on the cottage's windowsill.
import { unpackMap, starred } from './atlas.js';
import { drawCard } from './card.js';
import { BOOK } from './things.js';
import { STICKERS, nameOf } from './stickers.js';
import { pictureOfSticker } from './stickerart.js';
import { offerShare, pictureOfMap, pictureOfOne } from './share.js';
import { towers } from './towers.js';
import * as sfx from './sfx.js';

const $ = id => document.getElementById(id);
const make = (tag, set) => Object.assign(document.createElement(tag), set);
const star = '<svg class="star" viewBox="-12 -12 24 24" aria-label="Gold star"><path d="M0 -10.5L3 -3.6L10.4 -3L4.8 1.9L6.5 9.2L0 5.3L-6.5 9.2L-4.8 1.9L-10.4 -3L-3 -3.6Z"/></svg>';
let maps = [], first = 0, leaf = 0, leaves = 1, still = false, big = null, mine = [], page = 'maps', saw = null;

const perPage = () => (innerWidth > innerHeight * 1.05 ? 2 : 1);
const pages = () => Math.max(1, Math.ceil(maps.length / perPage()));

/** me: their progress. looked: called once they've seen their new stickers. It opens to those, if there are any. */
export function openBook(me, calm, looked) {
  mine = me.stickers; page = mine.some(s => !s.seen) ? 'stickers' : 'maps'; saw = () => { me.sawStickers(); looked(); };
  still = calm; big = null; first = 0; leaf = -1;
  // number: which one it was, counting from their first
  maps = me.maps.map((m, i) => ({ number: i + 1, star: starred(m), at: m.at, level: m.level, look: m.look, ...unpackMap(m) })).filter(m => m.maze).reverse();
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
  s.innerHTML = `<span>Map ${m.number}${towers(m.level, m.look)}${m.star ? star : ''}</span>`; s.append(c); s.setAttribute('aria-label', `Map ${m.number}, ${m.look ? 'infinity tower' : `level ${m.level}`}${m.star ? ', with a gold star' : ''}`);
  return [s, () => drawCard(c, m)];
}
function sticker(id, have, tap = null) {
  const s = make(tap ? 'button' : 'div', { className: have ? 'sticker' : 'sticker todo', onclick: tap, innerHTML: pictureOfSticker(id, have) }), n = make('span', { textContent: nameOf(id) });
  s.append(n); if (!have) s.setAttribute('aria-label', `${nameOf(id)}, not yet`), s.setAttribute('role', 'img');
  return s;
}
/** Sets out the finished map's new stickers on its card, unseen. Returns what sticks them on, one by one. */
export function stickersFor(ids) {
  const all = ids.map(id => sticker(id, true)); all.forEach(s => s.classList.add('wait'));
  $('won').replaceChildren(...all); $('won').hidden = !ids.length; $('won').parentNode.classList.toggle('has', ids.length > 0);
  return calm => all.forEach((s, i) => setTimeout(() => { s.classList.remove('wait'); if (!calm) { s.classList.add('pop'); if (!$('card').hidden) sfx.stick(); } }, calm ? 0 : i * 450));
}
function showStickers() {
  $('send').hidden = !big; $('spread').style.minHeight = '';
  if (big) {
    $('spread').className = $('spread').parentNode.className = 'one'; $('spread').replaceChildren(sticker(big.id, true, () => { big = null; show(); }));
    $('newer').hidden = $('older').hidden = true; $('shut').textContent = 'Back'; offerShare($('send'), pictureOfOne(big)); return;
  }
  const isNew = mine.filter(s => !s.seen).map(s => s.id), lay = some => $('spread').replaceChildren(...some.map(({ id }) => { const own = mine.find(m => m.id === id), s = sticker(id, !!own, own && (() => { big = own; if (!still) sfx.stick(); show(); })), fresh = isNew.includes(id); if (fresh && !still) s.classList.add('pop'); return s; }));
  const spread = $('spread'), section = spread.parentNode, room = getComputedStyle($('book')), high = $('book').clientHeight - parseFloat(room.paddingTop) - parseFloat(room.paddingBottom), across = perPage() * 4;
  spread.className = 'page'; section.className = ''; $('newer').hidden = $('older').hidden = false; $('shut').textContent = 'Close';
  // as few pages as there's room for, with the rows shared out evenly, and every page as tall as the first
  const all = Math.ceil(STICKERS.length / across); let rows = all; lay(STICKERS.slice(0, across)); const most = Math.max(high, section.offsetHeight);
  for (lay(STICKERS); rows > 1 && section.offsetHeight > most;) lay(STICKERS.slice(0, --rows * across));
  leaves = Math.ceil(all / rows); rows = Math.ceil(all / leaves); const n = rows * across; if (leaves > 1) lay(STICKERS.slice(0, n)); spread.style.minHeight = leaves > 1 ? `${spread.offsetHeight}px` : '';
  if (leaf < 0) leaf = Math.floor(Math.max(0, STICKERS.findIndex(s => isNew.includes(s.id))) / n); leaf = Math.min(leaf, leaves - 1);   // it opens to the first new one
  const here = STICKERS.slice(leaf * n, leaf * n + n), shown = isNew.filter(id => here.some(s => s.id === id)); if (leaves > 1) lay(here);
  spread.querySelectorAll('.pop').forEach((s, i) => { s.firstChild.style.animationDelay = `${.3 + i * .3}s`; }); if (shown.length && !still) sfx.stick();
  $('newer').hidden = $('older').hidden = leaves < 2; $('newer').disabled = leaf === 0; $('older').disabled = leaf === leaves - 1;
  if (shown.length) { mine = mine.map(s => (shown.includes(s.id) ? { ...s, seen: true } : s)); if (mine.every(s => s.seen)) saw(); }
}
function show() {
  for (const t of ['maps', 'stickers']) $(t).setAttribute('aria-pressed', t === page);
  $('stickers').classList.toggle('new', page === 'maps' && mine.some(s => !s.seen));
  $('newer').setAttribute('aria-label', page === 'maps' ? 'Newer maps' : 'Page before'); $('older').setAttribute('aria-label', page === 'maps' ? 'Older maps' : 'Next page');
  if (page === 'stickers') { showStickers(); return; }
  $('spread').style.minHeight = '';
  const n = perPage(), here = big ? [big] : maps.slice(first, first + n), made = here.map(m => sheet(m, !!big));
  $('spread').className = $('spread').parentNode.className = big ? 'one' : ''; $('spread').replaceChildren(...made.map(([s]) => s));
  if (!maps.length) $('spread').append(make('p', { textContent: 'Your next map will go here!' }));
  made.forEach(([, draw]) => draw());                    // once they're on the page and have a size
  $('newer').disabled = first === 0; $('older').disabled = first + n >= maps.length;
  $('newer').hidden = $('older').hidden = !!big || pages() < 2;
  $('shut').textContent = big ? 'Back' : 'Close'; $('send').hidden = !big; if (big) offerShare($('send'), pictureOfMap(big));
}
const turn = by => { if (page === 'stickers') leaf = Math.min(leaves - 1, Math.max(0, leaf + by)); else first = Math.min((pages() - 1) * perPage(), Math.max(0, first + by * perPage())); if (!still) sfx.turn(.5); show(); };
for (const t of ['maps', 'stickers']) $(t).onclick = () => { if (page === t && !big) return; page = t; big = null; leaf = -1; if (!still) sfx.turn(.5); show(); };
$('newer').onclick = () => turn(-1); $('older').onclick = () => turn(1);
$('shut').onclick = () => { if (big) { big = null; show(); } else $('book').hidden = true; };
addEventListener('resize', () => { if ($('book').hidden) return; first -= first % perPage(); show(); });
