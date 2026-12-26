import test from 'node:test';
import { checkMazes } from './check-maze.js';

test('15 choices: every maze reaches the center', () => checkMazes(15, 0, 40));
