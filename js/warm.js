// Gets the graphics ready behind the start screen. The first time anything is drawn the device has to prepare it,
// and that made the first rooms stutter. Everything is prepared, so nothing about a path shows in how it loads.
import { V, beast, cam, drop, gl, newSet, noSwing, passage, scene } from './paper.js';
import { room, court, DOOR } from './room.js';
import { TREASURES } from './treasure.js';
import { trinket } from './trinket.js';
import { book } from './page.js';

const frame = () => new Promise(requestAnimationFrame), wait = ms => new Promise(r => setTimeout(r, ms));

/** Builds one of everything, draws each once where nobody sees it, and takes it all away. maze: any maze. */
export async function warm(maze) {
  const things = ['up', 'down', 'cave', 'cat in the box', ...Object.keys(DOOR).map(c => c + ' door'), ...Object.keys(beast)], sets = [];
  for (let k = 0; things.length && k < maze.rooms.length; k++) {
    const items = maze.rooms[k].exits.map(() => things.shift() ?? 'cat'), r = room(maze, k, 0, items);
    sets.push(r.set, ...r.branches.map(b => b.stub));
  }
  const rest = newSet();
  passage(rest, [V(0, 0, 0), V(0, 0, -8), V(8, 0, -8)], 0);
  for (const name of TREASURES) rest.add(trinket(name));
  const page = book({ at: V(0, 0, 0), heading: 0 }, 20, () => {});
  page.show(.5);
  sets.push(rest, ...[1, 2, 3, 4].map(n => court(V(0, 0, 0), 0, 0, n).set), court(V(0, 0, 0), 0, 0, 5, [3, 0, 4, 1, 0]).set, page.set);
  for (const s of sets) { s.visible = false; s.traverse(o => { o.frustumCulled = false; }); }
  await Promise.race([gl.compileAsync(scene, cam), wait(4000)]);
  for (const s of sets) { s.visible = true; await frame(); await frame(); s.visible = false; }  // a few at a time, so a tap still lands
  sets.forEach(drop); noSwing();
}
