// A soft round light, worked out pixel by pixel. Drawn on a canvas instead, Safari rounds the faint edges to the wrong
// colors, and they come out as green specks.
import * as T from 'three';

/** from, to: the color in the middle and at the edge, each [r, g, b]. alpha: how strong the middle is, 0 to 255. */
export function halo(from, to, alpha, n = 128) {
  const px = new Uint8Array(n * n * 4), mid = (n - 1) / 2;
  for (let i = 0; i < n * n; i++) {
    const k = Math.min(1, Math.hypot(i % n - mid, Math.floor(i / n) - mid) / (n / 2));
    for (let c = 0; c < 3; c++) px[i * 4 + c] = from[c] + (to[c] - from[c]) * k;
    px[i * 4 + 3] = Math.round(alpha * (1 - k));
  }
  const t = new T.DataTexture(px, n, n);
  t.colorSpace = T.SRGBColorSpace; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
