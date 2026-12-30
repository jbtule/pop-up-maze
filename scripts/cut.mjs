// Cuts the approved drawings in design/ into the pieces the game stands up: node scripts/cut.mjs
// Each piece is some of a drawing's top-level parts, by number, and the part of the page they're on. js/pieces.js
// tells the game where each one goes.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..'), to = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const PIECES = {
  tower: ['hill-before-first-win', [243], [620, 176, 170, 350]],
  moon: ['hill-before-first-win', [18], [594, 124, 244, 250]],
  gate: ['hill-before-first-win', [513], [644, 630, 122, 116]],
  rug: ['hill-before-first-win', [531], [100, 660, 210, 74]],
  tuft: ['hill-before-first-win', [517], [6, 636, 46, 60]],
  window: ['enchantress', to(2, 8), [326, 0, 530, 536]],
  posts: ['enchantress', to(10, 13), [40, 10, 1100, 650]],
  lantern: ['enchantress', [20], [148, 124, 84, 122]],
  wings1: ['enchantress', to(24, 35), [250, 80, 340, 480]],
  wings2: ['enchantress', to(36, 47), [590, 80, 340, 480]],
  her: ['enchantress', to(48, 86), [354, 150, 466, 530]],
  bird: ['enchantress', to(88, 92), [762, 236, 150, 134]],
  table: ['enchantress', [93], [50, 596, 1084, 230]],
  cottage: ['hill-with-cottage', [531, ...to(535, 577)], [0, 290, 420, 446]],
  doorstep: ['hill-with-cottage', [578], [190, 698, 130, 66]],
  flower: ['hill-before-first-win', [525], [14, 728, 34, 46]],
};

/** A drawing's top-level parts. */
function parts(svg) {
  const body = svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>')), out = [];
  let depth = 0, from = 0;
  for (const m of body.matchAll(/<(\/?)[a-zA-Z][^>]*?(\/?)>/g)) {
    if (!depth && !m[1]) from = m.index;
    if (m[1]) depth--; else if (!m[2]) depth++;
    if (!depth) out.push(body.slice(from, m.index + m[0].length));
  }
  return out;
}

mkdirSync(join(root, 'art'), { recursive: true });
const at = {};
for (const [name, [file, which, box]] of Object.entries(PIECES)) {
  const all = parts(readFileSync(join(root, 'design', file + '.svg'), 'utf8')), some = which.map(i => all[i]).join('');
  const used = [...all[0].matchAll(/<(linearGradient|radialGradient|filter) id="(\w+)".*?<\/\1>/gs)].filter(m => some.includes(`url(#${m[2]})`)).map(m => m[0]).join('');
  writeFileSync(join(root, 'art', name + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="${box[2]}" height="${box[3]}" viewBox="${box.join(' ')}"><defs>${used}</defs>${some}</svg>\n`);
  at[name] = box;
}
for (const n of [2, 3, 4]) at['tower' + n] = at.tower;    // the harder levels' towers were drawn straight into art/, the same size
writeFileSync(join(root, 'js/pieces.js'), `// Made by scripts/cut.mjs: where each piece of art/ is in its drawing, as [x, y, width, height].\nexport const PIECES = {\n${Object.entries(at).map(([k, b]) => `  ${k}: [${b.join(', ')}],`).join('\n')}\n};\n`);
console.log(`${Object.keys(at).length} pieces`);
