// Sir Beninard, the cat who comes to stay (a secret, like the dragon): once all three fish are in the bowl at home, a cat is sitting beside
// it. Tapped, it talks, and only about fish. It never eats them: treasure at home is never taken away. No DOM.
import { PLACES } from './gifts.js';
import { TREASURES } from './treasure.js';

const FISH = TREASURES.filter(t => t.endsWith(' fish'));
/** home: their treasure. gifts: [{ sign }]. Nothing more has to be saved. */
export const hasCat = (home, gifts) => FISH.every(t => home.includes(t)) && gifts.some(g => g.sign === PLACES.fish);

/** What it says. A maze may be waiting with its clue unread, so nothing here can be what a clue is about: no color, animal, size or way. */
export const TALK = [
  "I'm Sir Beninard. You may call me when there is fish.",
  "Good evening. Is it fish o'clock?",
  "I'm not going to eat them. I'm just looking. Very closely.",
  'I had a dream last night. It was fish.',
  'I love you very much. Not as much as fish. But very much.',
  'This is a lovely room. Does it come in fish?',
  "I've counted the fish. Three. I shall count them again.",
  "I know one song. It's called Fish.",
  "I'm guarding the fish. From whom? Never mind.",
  'If you see a fourth fish, tell me first.',
  'I wrote a poem. Fish, fish, fish. The end.',
  "I was thinking about something. You'll never guess. It was fish.",
  'My favorite color is fish.',
  'One of them winked at me. I winked back.',
  'Do you smell that? Splendid.',
];
let left = [], last = '';
/** The next thing it says: all of them come round before any comes again, and never the same one twice running. */
export function nextTalk(random = Math.random) {
  if (!left.length) left = [...TALK];
  const some = left.filter(l => l !== last), line = some[Math.floor(random() * some.length)];
  left = left.filter(l => l !== line); return last = line;
}

/* What it looks like, on the same 180 x 180 page as js/animals.js. Blue where the maze's cat is orange, and its eyes never leave the bowl. */
const edge = '#fffaf4', none = 'stroke="none"', stripe = (d, w = 5) => `<path d="${d}" fill="none" stroke="#466a86" stroke-width="${w}"/>`;
const eye = x => `<circle cx="${x}" cy="70" r="15" fill="#fbe28a" ${none}/><circle cx="${x + 4}" cy="74" r="8.5" fill="#1c2036" ${none}/><circle cx="${x + 1}" cy="70" r="3" fill="#fff" ${none}/>`;
const shut = x => `<circle cx="${x}" cy="70" r="16" fill="#7fa8c4" ${none}/><path d="M${x - 12} 72Q${x} 82 ${x + 12} 72" fill="none" stroke="#1c2036" stroke-width="4"/>`;
const SVG = `<path d="M126 162Q176 164 164 112Q160 96 148 102" fill="none" stroke="${edge}" stroke-width="24"/><path d="M126 162Q176 164 164 112Q160 96 148 102" fill="none" stroke="#5f86a3" stroke-width="14"/>
<path d="M50 174Q44 112 90 104Q136 112 130 174Z" fill="#6f98b5"/>${stripe('M52 142Q62 140 68 146M50 156Q60 154 67 160M128 142Q118 140 112 146M130 156Q120 154 113 160')}<ellipse cx="90" cy="156" rx="18" ry="18" fill="#dcebf2" ${none}/>
<ellipse cx="74" cy="169" rx="14" ry="8" fill="#dcebf2" stroke-width="3.5"/><ellipse cx="106" cy="169" rx="14" ry="8" fill="#dcebf2" stroke-width="3.5"/>
<path d="M42 78L38 16L72 38H108L142 16L138 78Q134 114 90 114Q46 114 42 78Z" fill="#7fa8c4"/><path d="M48 32L64 42L49 54ZM132 32L116 42L131 54Z" fill="#e9b9bd" ${none}/>${stripe('M90 42V56M78 44L81 54M102 44L99 54M46 88L56 86M134 88L124 86')}
${eye(70)}${eye(110)}<path d="M84 87H96L90 94Z" fill="#c9707f" ${none}/><path d="M90 94V98M78 99Q85 105 90 98Q95 105 102 99" fill="none" stroke="#2f4a60" stroke-width="3.2"/>
<path d="M58 111Q90 128 122 111" fill="none" stroke="#c8343f" stroke-width="8"/><path d="M78 131Q90 120 101 131L110 123V140L101 132Q90 143 78 131Z" fill="#f5b83d" stroke-width="2.6"/><circle cx="84" cy="130" r="1.8" fill="#1c2036" ${none}/>`;
/** Like js/things.js makes: its picture, and the pieces that move by themselves. */
export const CAT = {
  w: 180, h: 178, what: 'talker', svg: `<g stroke="${edge}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${SVG}</g>`,
  parts: [['shut', 50, 50, 80, 40, [90, 70], shut(70) + shut(110)], ['mouth', 74, 92, 32, 22, [90, 96], `<path d="M79 99Q90 95 101 99Q100 111 90 111Q80 111 79 99Z" fill="#6d2a3a" stroke="#2f4a60" stroke-width="2.6"/><path d="M85 107Q90 103 95 107Q93 110 90 110Q87 110 85 107Z" fill="#e8899a" ${none}/>`]],
};
