// PLACEHOLDER, from the prototype: enough of a clue to walk the maze by. Step 2 of the build order replaces it.
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DOORS = ['red door', 'blue door', 'green door', 'yellow door'], BEASTS = ['frog', 'cat', 'dog', 'pig', 'owl'];
let last = '';

/** exits as planned; returns the words, and what stands at each exit in order. */
export function makeClue(exits) {
  const D = shuffle(DOORS), B = shuffle(BEASTS), gem = exits.some(e => e.treasure);
  const kind = last = gem ? 'gem' : pick(['go', 'not', 'trap', 'up'].filter(k => k !== last));
  const doors = Math.random() < .5, x = doors ? D[0] : B[0], near = doors ? D[1] : B[1];
  let good = near, others = [x], treasure, text;
  if (kind === 'go') { good = x; others = [near]; text = `Go to the ${x}.`; }
  if (kind === 'not') text = pick([`Do not go to the ${x}. Go to the ${near}.`, `Go to the ${near}. Do not go to the ${x}.`]);
  if (kind === 'trap') text = pick([`The ${x} is a trap. Go to the ${near}.`, `Go to the ${near}. The ${x} is a trap.`]);
  if (kind === 'up') { good = 'up'; others = []; text = 'Go up.'; }
  if (kind === 'gem') { good = B[0]; treasure = D[0]; others = [D[1]]; text = pick([`Go to the ${good}. Or go to the ${treasure} to get a gem.`, `Go to the ${treasure} to get a gem. Or go to the ${good}.`]); }
  const rest = shuffle([...DOORS, ...BEASTS, ...(kind === 'up' ? [] : ['up'])].filter(i => i !== good && i !== treasure && !others.includes(i)));
  const wrong = shuffle([...others, ...rest.slice(0, exits.length - (gem ? 2 : 1) - others.length)]);
  return { text, items: exits.map(e => (e.right ? good : e.treasure ? treasure : wrong.pop())) };
}
