import test from 'node:test';
import { checkMazes } from './check-maze.js';

test('20 choices: every maze reaches the center (a)', () => checkMazes(20, 0, 8));
