// Going back to the start: the labyrinth is a page of a big book. It folds flat, the reader floats up until the whole old
// maze is below them, the page turns, and they come down on a fresh one. The new page is blank, so it shows nothing of
// the maze to come.
import * as T from 'three';
import { EYE, V, cream, dirOf, drop, floorM, mat, mesh, newSet } from './paper.js';
import { CAM } from './lines.js';
import { CELL } from './maze.js';

const N = 40, FAINT = .5, TILT = .1;                      // strips the page bends in, how strong the folded walls show, how far from straight down they look
const cover = mat({ color: '#5b3d7e' }), ease = k => k * k * (3 - 2 * k);

/** The page's side: the whole maze, life-size, with a margin. */
export const sideOf = maze => maze.size * CELL + 10;

/* A frame is where the reader stands on the page: { at, heading: which way is up the page }. The page's middle is the
   maze's own, so the old page can be swapped for the new one while they're both blank without a jump. */
const inWorld = ({ at, heading }, x, z) => { const f = dirOf(heading); return V(-f.z * x - f.x * z, at.y, f.x * x - f.z * z); };
const tiles = (geo, frame) => {                          // floor stones lie where the maze's own did
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const w = inWorld(frame, p.getX(i), p.getZ(i)); uv.setXY(i, w.x, -w.z); }
  uv.needsUpdate = true;
};

function print(frame, side, draw) {                       // the folded walls, printed where they stood
  const c = document.createElement('canvas'), g = c.getContext('2d'), f = dirOf(frame.heading), S = 2048, k = S / side;
  c.width = c.height = S; g.setTransform(-f.z * k, -f.x * k, f.x * k, -f.z * k, S / 2, S / 2);
  draw(g);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/** The book, open at the page the player is on. draw(g): prints on it, in the 3D's units. */
export function book(frame, side, draw) {
  const set = newSet(), put = f => { set.position.set(0, f.at.y, 0); set.rotation.y = -f.heading; };
  const sheet = () => new T.PlaneGeometry(side, side, N, 1).rotateX(-Math.PI / 2);
  put(frame);
  const paper = floorM.clone(), folds = new T.MeshBasicMaterial({ map: print(frame, side, draw), transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  paper.side = T.DoubleSide;
  const leaf = mesh(sheet(), paper, set, 0, -.03, 0), walls = mesh(sheet(), folds, set, 0, .03, 0), bent = [leaf.geometry, walls.geometry];
  walls.castShadow = walls.receiveShadow = leaf.receiveShadow = false;  // or it shades itself once it's over
  tiles(leaf.geometry, frame);
  const under = new T.Group(); set.add(under);
  const fresh = mesh(sheet(), floorM, under, 0, -.2, 0), turned = mesh(sheet().translate(-side, 0, 0), floorM, under, 0, -.2, 0);
  fresh.castShadow = turned.castShadow = false; tiles(turned.geometry, frame);
  for (const x of [0, -side]) mesh(new T.BoxGeometry(side - .4, 3, side), cream, under, x, -1.8, 0);
  mesh(new T.BoxGeometry(side * 2 + 6, 1.4, side + 6), cover, under, -side / 2, -4, 0);

  return {
    set,
    bend(k) {                                            // the spine is on the left; the free edge trails behind
      const turn = Math.PI * ease(k), curl = 1.15 * Math.sin(Math.PI * k), step = side / N;
      let x = -side / 2, y = 0;
      for (let i = 0; i <= N; i++) {
        for (const geo of bent) for (const row of [0, N + 1]) { geo.attributes.position.setX(row + i, x); geo.attributes.position.setY(row + i, y); }
        const a = Math.max(0, turn - curl * i / N);
        x += Math.cos(a) * step; y += Math.sin(a) * step;
      }
      for (const geo of bent) { geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); }
    },
    /** The folded walls come up on the page, faint. */
    show(k) { folds.opacity = k * FAINT; },
    /** What the fresh page will be part of, once it's turned to. */
    next(to) { tiles(fresh.geometry, to); },
    land(to) { put(to); },
    close() { drop(set); folds.map.dispose(); folds.dispose(); paper.dispose(); },
  };
}

/** Puts the reader k of the way up from standing on the page to seeing all of it. Returns how high that is. */
export function floatOver(frame, side, k, cam, look) {
  const down = Math.tan(cam.fov * Math.PI / 360), top = side * Math.max(1, .56 / Math.min(down, down * cam.aspect));  // the whole page, whatever the screen's shape
  const e = ease(k), high = e ** 1.6, pitch = e * (Math.PI / 2 - TILT), up = EYE + (top - EYE) * high;
  const here = frame.at.clone().addScaledVector(dirOf(frame.heading), -CAM);
  cam.position.lerpVectors(here, inWorld(frame, 0, top * Math.tan(TILT)), high).setY(frame.at.y + up);
  look.copy(dirOf(frame.heading)).multiplyScalar(Math.cos(pitch)).setY(-Math.sin(pitch));
  return up - EYE;
}
