// Reads a link code with the camera. From sumgeon's js/scan.js, tuned there on real devices. jsQR does the reading, since Safari
// can't by itself, and it's loaded only here. The game on the Home Screen needs a scanner of its own: the Camera app would open
// the link in Safari, which keeps its own saves.

/** Shows the back camera in video, and calls found(text) for each code it reads, until found says true. Resolves to what turns
    the camera off. */
export async function scan(video, found) {
  const lib = await import('../vendor/jsqr-1.4.0.js'), read = lib.default ?? lib;
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 3840 }, height: { ideal: 2160 } }, audio: false });
  const [track] = stream.getVideoTracks(), zoom = (() => { try { return track.getCapabilities?.().zoom; } catch { return null; } })();
  // A big iPhone's main camera can't focus up close, so the code is held farther away and made bigger
  if (zoom?.max >= 2) await track.applyConstraints({ advanced: [{ zoom: Math.max(zoom.min, 2) }] }).catch(() => {});
  let over = false, last = 0, turn = 0;
  const stop = () => { over = true; stream.getTracks().forEach(t => t.stop()); video.srcObject = null; };
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d', { willReadFrequently: true });
  try { video.srcObject = stream; await video.play(); } catch (e) { stop(); throw e; }
  function look(now) {
    if (over) return;
    if (now - last > 200 && video.videoWidth) {          // five times a second is plenty
      // By turns the whole square that shows and its middle, each sharp and then shrunk: a slightly soft picture reads better small
      const { videoWidth: w, videoHeight: h } = video, side = Math.min(w, h) * (turn % 2 ? .6 : 1), n = Math.min(turn % 4 > 1 ? 420 : 900, Math.round(side));
      last = now; turn++; canvas.width = canvas.height = n; g.drawImage(video, (w - side) / 2, (h - side) / 2, side, side, 0, 0, n, n);
      const code = read(g.getImageData(0, 0, n, n).data, n, n, { inversionAttempts: 'attemptBoth' });
      if (code && found(code.data)) { stop(); return; }
    }
    requestAnimationFrame(look);
  }
  requestAnimationFrame(look);
  return stop;
}
