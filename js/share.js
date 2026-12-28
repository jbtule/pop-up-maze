// A picture of a finished map or a sticker, to send to family. Patterned on sumgeon's and sound-box-crosswords' share cards.
// It's drawn on the device, as there's no server, and handed to the share sheet, or downloaded where files can't be shared.
// Never the player's name, and never a clue.
import { drawCard } from './card.js';
import { nameOf, whatFor } from './stickers.js';
import { drawTowers } from './towers.js';
import { pictureOfSticker } from './stickerart.js';

const W = 1080, H = 1350, SITE = 'tools.tuley.name/pop-up-maze';  // 4:5, a good size for Messages and Photos
const INK = '#38225e', SOFT = '#7a5a34', CREAM = '#fff6de', font = size => `800 ${size}px Nunito, ui-rounded, system-ui, sans-serif`;
const canvas = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const dateOf = at => (at ? new Date(at).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : '');

/** A line of text in the middle, smaller if that's what it takes to fit. */
function write(g, text, y, size, color, most = 840, x = W / 2) {
  do g.font = font(size); while (g.measureText(text).width > most && (size -= 2) > 20);
  g.fillStyle = color; g.fillText(text, x, y); return g.measureText(text).width;
}
function starAt(g, x, y, r, fill, line) {
  g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, d = i % 2 ? r * .47 : r; g.lineTo(x + Math.sin(a) * d, y - Math.cos(a) * d); }
  g.closePath(); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = r * .14; g.lineJoin = 'round'; g.stroke(); }
}
/** A sticker, its middle at x, y. A picture made from SVG can't use the page's font, so a number on one is written here. */
async function stick(g, id, x, y, size) {
  const svg = pictureOfSticker(id).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" `), said = svg.match(/<text x="(\d+)" y="(\d+)"[^>]*font-size="(\d+)"[^>]*>(\d+)<\/text>/), k = size / 120;
  const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(said ? svg.replace(said[0], '') : svg); await im.decode();
  g.save(); g.shadowColor = '#5a382066'; g.shadowBlur = size * .05; g.shadowOffsetY = size * .025; g.drawImage(im, x - size / 2, y - size / 2, size, size); g.restore();
  if (said) { g.save(); g.textBaseline = 'alphabetic'; g.font = font(said[3] * k); g.fillStyle = INK; g.fillText(said[4], x - size / 2 + said[1] * k, y - size / 2 + said[2] * k); g.restore(); }
}
/** The night, the name of the game, and a sheet of paper to put things on. */
async function sheet() {
  await document.fonts.load(font(60)).catch(() => {});
  const c = canvas(W, H), g = c.getContext('2d'), sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#171a45'); sky.addColorStop(1, '#4d4f9c'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [x, y, r] of [[92, 118, 20], [186, 58, 13], [905, 52, 15], [990, 128, 22]]) { g.strokeStyle = '#8d8fc4'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y); g.stroke(); starAt(g, x, y, r, '#ffd95e', '#fff6de'); }
  g.font = font(92); g.lineJoin = 'round';                 // as on the hill: gold, then cream, on purple
  const a = g.measureText('Pop-Up ').width, x = W / 2 - g.measureText('Pop-Up Maze').width / 2; g.textAlign = 'left';
  for (const [t, at, color] of [['Pop-Up', x, '#ffd97a'], ['Maze', x + a, '#fff3d2']]) { g.strokeStyle = '#5b3d7e'; g.lineWidth = 24; g.strokeText(t, at, 100); g.fillStyle = color; g.fillText(t, at, 100); }
  g.textAlign = 'center';
  g.save(); g.shadowColor = '#0a0b2acc'; g.shadowBlur = 40; g.shadowOffsetY = 16; g.fillStyle = CREAM; g.beginPath(); g.roundRect(70, 188, 940, 1062, 26); g.fill(); g.restore();
  const paper = g.createRadialGradient(W / 2, 720, 100, W / 2, 720, 760); paper.addColorStop(0, '#fbecc6'); paper.addColorStop(.7, '#f3dfb0'); paper.addColorStop(1, '#d9b06f');
  g.fillStyle = paper; g.beginPath(); g.roundRect(80, 198, 920, 1042, 18); g.fill();
  write(g, SITE, 1300, 36, CREAM);
  return [c, g];
}
const finish = c => new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('no picture'))), 'image/png'));

/** m: { maze, went, gems, star, number, level, at }. fresh: the stickers it earned, if they're new. */
export async function pictureOfMap(m, fresh = []) {
  const [c, g] = await sheet(), some = fresh.slice(0, 5), size = some.length ? 690 : 850, map = canvas(size), top = 316;
  write(g, 'I found the center!', 262, 68, INK);
  drawCard(map, m.maze, m.went, m.gems, 1, size); g.drawImage(map, (W - size) / 2, top);
  for (const [i, id] of some.entries()) await stick(g, id, W / 2 + (i - (some.length - 1) / 2) * 168, top + size + 82, 146);
  const text = [`Map ${m.number}`, dateOf(m.at)].filter(Boolean).join('  ·  '), mid = W / 2 - (m.star ? 32 : 0) - 84, wide = write(g, text, 1206, 42, SOFT, 620, mid);
  drawTowers(g, m.level, mid + wide / 2 + 24, 1199, 56, INK);
  if (m.star) starAt(g, mid + wide / 2 + 24 + 140 + 38, 1204, 25, '#f7c230', '#8a5a10');
  return { blob: await finish(c), name: `map-${m.number}`, text: 'I found the center of the Pop-Up Maze!' };
}
export async function pictureOfOne({ id, at }) {
  const [c, g] = await sheet(), name = nameOf(id);
  write(g, 'I got a sticker!', 280, 64, SOFT);
  await stick(g, id, W / 2, 640, 580);
  write(g, name, 1010, 96, INK); write(g, whatFor(id), 1100, 44, SOFT); write(g, dateOf(at), 1180, 40, SOFT);
  return { blob: await finish(c), name: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), text: `I got the “${name}” sticker in Pop-Up Maze!` };
}

/** Safari only opens the share sheet straight from a tap, so the picture is made first and the button waits for it.
    making: a promise of one of those pictures. */
let turn = 0;
export async function offerShare(button, making) {
  const my = button.turn = ++turn;
  button.style.visibility = 'hidden'; button.onclick = null;
  try {
    const { blob, name, text } = await making;
    if (button.turn !== my) return;                       // it's for something else by now
    button.onclick = () => send(blob, `pop-up-maze-${name}.png`, text); button.style.visibility = '';
  } catch (e) { console.error(e); }                       // nothing to share, so no button
}
function send(blob, name, text) {
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file], text }).catch(() => {});  // closed without sharing
  const url = URL.createObjectURL(blob), a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
}
