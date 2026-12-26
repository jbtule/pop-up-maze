import test from 'node:test';
import { checkMazes } from './check-maze.js';

test('20 choices: every maze reaches the center (b)', () => checkMazes(20, 8, 15));
