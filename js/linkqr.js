// Draws a link code: a QR code in the game's night blue on parchment, with a key in the middle, since that's what it carries. No
// DOM. From sumgeon's js/linkqr.js, which found on real iPads what a camera needs: square dots, dark corners, a wide quiet edge.
// The key covers a few percent of the code, and its error correction (H) reads through up to 30%. The code for sharing the game
// carries no key, so it has none in it, or it would look like a player's.
const INK = '#1c1f50', GOLD = '#d99a00', PAPER = '#fff6de';

/** Q: the qrcode library (vendor/). key: false for a code that isn't a player's. An SVG, as text. */
export function linkQR(Q, text, { key: has = true } = {}) {
  const { modules: { size: n, data } } = Q.create(text, { errorCorrectionLevel: has ? 'H' : 'M' }), pad = 4, size = n + 2 * pad;
  const eyes = [[0, 0], [0, n - 7], [n - 7, 0]], inEye = (r, c) => eyes.some(([a, b]) => r >= a && r < a + 7 && c >= b && c < b + 7);
  const k = Math.max(5, Math.round(n / 5) | 1), low = (n - k) / 2, inMiddle = (r, c) => has && r >= low && r < low + k && c >= low && c < low + k;
  let dots = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (data[r * n + c] && !inEye(r, c) && !inMiddle(r, c)) dots += `M${c + pad} ${r + pad}h1v1h-1z`;
  const corners = eyes.map(([r, c]) => `<rect x="${c + pad + .5}" y="${r + pad + .5}" width="6" height="6" rx="1" fill="none" stroke="${INK}"/><rect x="${c + pad + 2}" y="${r + pad + 2}" width="3" height="3" rx=".5" fill="${INK}"/>`).join('');
  const m = low + pad, y = m + k / 2, w = k * .09, x = m + k * .3, end = m + k * .86;
  const key = `<circle cx="${x}" cy="${y}" r="${k * .15}" stroke="${GOLD}" stroke-width="${w * 1.2}"/><path d="M${x + k * .15 + w * .6} ${y}H${end}M${end - w / 2} ${y}v${k * .15}M${end - k * .16} ${y}v${k * .11}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="1.5" fill="${PAPER}"/><path fill="${INK}" shape-rendering="crispEdges" d="${dots}"/>${corners}${has ? `<g fill="none">${key}</g>` : ''}</svg>`;
}
