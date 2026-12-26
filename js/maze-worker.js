// Plans mazes away from the drawing, so a slow one never makes the walk stutter.
import { planMaze, seeded } from './maze.js';
onmessage = ({ data: { choices, seed } }) => postMessage(planMaze({ choices, random: seed == null ? Math.random : seeded(seed) }));
