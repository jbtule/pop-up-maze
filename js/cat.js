// The two cats who come to stay (secrets, like the dragon). Tapped, they talk. No DOM.
// Sir Beninard: once all three fish are in the bowl at home, he's sitting beside it. He only talks about fish, and never eats them:
// treasure at home is never taken away. Princess Bagel: once the lost crown is on its pillow, it's hers.
// She sits in the window wearing it, and says it's still theirs.
import { PLACES } from './gifts.js';
import { TREASURES } from './treasure.js';
import { crownSvg } from './crowns.js';

const FISH = TREASURES.filter(t => t.endsWith(' fish'));
/** home: their treasure. gifts: [{ sign }]. Nothing more has to be saved. */
export const hasCat = (home, gifts) => FISH.every(t => home.includes(t)) && gifts.some(g => g.sign === PLACES.fish);

/** Which of them are there. */
export const catsAt = (home, gifts) => [hasCat(home, gifts) && 'sir', home.includes('lost crown') && gifts.some(g => g.sign === PLACES.crown) && 'princess'].filter(Boolean);

/** What he says. A maze may be waiting with its clue unread, so nothing here can be what a clue is about: no color, animal, size or way. */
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
/** What she says, by the same rule. */
export const ROYAL = [
  "I'm Princess Bagel. You may bow now.",
  'You found my crown! I looked everywhere. Well, I looked under one chair.',
  "The crown is still yours. I'm only wearing it. Forever.",
  "Do you have a bagel? I'm asking for someone royal.",
  'Yes, I was named after a bagel. The best bagel.',
  "My crown has a hole in the middle. So does a bagel. That's how you know it's fancy.",
  'A princess never naps. I was thinking with my eyes shut.',
  'I have decided this is my palace now. You may stay.',
  'You may pet me once. Twice. Fine, one more.',
  'In my palace, every day is bagel day.',
  'Sir Beninard talks about fish. I talk about bagels.',
  "I'm not bossy. I'm royal.",
  'Someone sat on my pillow. It was me. Carry on.',
  'I would like my breakfast now, please. Toasted.',
];
const SAYS = { sir: TALK, princess: ROYAL }, said = {};
/** The next thing one of them says: all of them come round before any comes again, and never the same one twice running. */
export function nextTalk(who, random = Math.random) {
  const at = said[who] ??= { left: [], last: '' }; if (!at.left.length) at.left = [...SAYS[who]];
  const some = at.left.filter(l => l !== at.last), line = some[Math.floor(random() * some.length)];
  at.left = at.left.filter(l => l !== line); return at.last = line;
}

/* What he looks like, on the same 180 x 180 page as js/animals.js. Blue where the maze's cat is orange, and its eyes never leave the bowl. */
const edge = '#fffaf4', none = 'stroke="none"', stripe = (d, w = 5) => `<path d="${d}" fill="none" stroke="#466a86" stroke-width="${w}"/>`;
const eye = x => `<circle cx="${x}" cy="70" r="15" fill="#fbe28a" ${none}/><circle cx="${x + 4}" cy="74" r="8.5" fill="#1c2036" ${none}/><circle cx="${x + 1}" cy="70" r="3" fill="#fff" ${none}/>`;
const shut = x => `<circle cx="${x}" cy="70" r="16" fill="#7fa8c4" ${none}/><path d="M${x - 12} 72Q${x} 82 ${x + 12} 72" fill="none" stroke="#1c2036" stroke-width="4"/>`;
/** Fur all over a piece, right to its edges or they'd show, so an open mouth takes the smile's place. */
const hide = fur => `<path d="M40 50H140V120H40Z" fill="${fur}" ${none}/>`;
const HEAD = `<path d="M42 78L38 16L72 38H108L142 16L138 78Q134 114 90 114Q46 114 42 78Z" fill="#7fa8c4"/><path d="M48 32L64 42L49 54ZM132 32L116 42L131 54Z" fill="#e9b9bd" ${none}/>${stripe('M90 42V56M78 44L81 54M102 44L99 54M46 88L56 86M134 88L124 86')}`;
const NOSE = `<path d="M84 87H96L90 94Z" fill="#c9707f" ${none}/><path d="M90 94V98M78 99Q85 105 90 98Q95 105 102 99" fill="none" stroke="#2f4a60" stroke-width="3.2"/>`;
const SVG = `<path d="M126 162Q176 164 164 112Q160 96 148 102" fill="none" stroke="${edge}" stroke-width="24"/><path d="M126 162Q176 164 164 112Q160 96 148 102" fill="none" stroke="#5f86a3" stroke-width="14"/>
<path d="M50 174Q44 112 90 104Q136 112 130 174Z" fill="#6f98b5"/>${stripe('M52 142Q62 140 68 146M50 156Q60 154 67 160M128 142Q118 140 112 146M130 156Q120 154 113 160')}<ellipse cx="90" cy="156" rx="18" ry="18" fill="#dcebf2" ${none}/>
<ellipse cx="74" cy="169" rx="14" ry="8" fill="#dcebf2" stroke-width="3.5"/><ellipse cx="106" cy="169" rx="14" ry="8" fill="#dcebf2" stroke-width="3.5"/>
${HEAD}
${eye(70)}${eye(110)}${NOSE}
<path d="M58 111Q90 128 122 111" fill="none" stroke="#c8343f" stroke-width="8"/><path d="M78 131Q90 120 101 131L110 123V140L101 132Q90 143 78 131Z" fill="#f5b83d" stroke-width="2.6"/><circle cx="84" cy="130" r="1.8" fill="#1c2036" ${none}/>`;
/* Asleep by day: curled up, with its chin on its paws and its tail around it. The page is as big as the one it's awake on, so one
   can take the other's place. peek: one eye opens when it's tapped. z: they drift up from its head. */
const down = (inside, y = 132) => `<g transform="translate(58 ${y}) rotate(-9) scale(.8) translate(-90 -72)">${inside}</g>`;
const Z = [0, 1, 2].map(i => [`z${i}`, 0, 0, 32, 32, [16, 16], `<path d="M8 8H24L8 24H24" fill="none" stroke="#3d3470" stroke-width="10" stroke-linecap="round"/><path d="M8 8H24L8 24H24" fill="none" stroke="#fffaf4" stroke-width="4.5" stroke-linecap="round"/>`]);
const curl = (tail, body, haunch, marks, paws, head, y) => `<path d="M46 174Q30 98 104 88Q174 86 172 144Q172 174 146 174Z" fill="${body}"/>${marks}<path d="M112 160Q108 128 138 126Q160 128 163 148" fill="none" stroke="${haunch}" stroke-width="4"/>
<path d="M162 152Q156 168 92 166" fill="none" stroke="${edge}" stroke-width="24"/><path d="M162 152Q156 168 92 166" fill="none" stroke="${tail}" stroke-width="14"/><ellipse cx="78" cy="169" rx="16" ry="8" fill="${paws}" stroke-width="3.5"/>${down(head, y)}`;
const NAP = curl('#5f86a3', '#6f98b5', '#5f86a3', stripe('M94 92Q98 102 95 112M116 90Q121 101 118 112M138 93Q145 103 143 113'), '#dcebf2', `${HEAD}${shut(70)}${shut(110)}${NOSE}<path d="M58 111Q90 128 122 111" fill="none" stroke="#c8343f" stroke-width="8"/>`);
/** Like js/things.js makes: a picture, and the pieces that move by themselves. */
const SIR = {
  w: 180, h: 178, what: 'talker', svg: `<g stroke="${edge}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${SVG}</g>`, nap: `<g stroke="${edge}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${NAP}</g>`, doze: [58, 100],
  parts: [...Z, ['peek', 52, 104, 48, 48, [76, 128], down(eye(110))], ['shut', 50, 50, 80, 40, [90, 70], shut(70) + shut(110)], ['mouth', 74, 95, 32, 18, [90, 96], `${hide('#7fa8c4')}<path d="M79 99Q90 95 101 99Q100 111 90 111Q80 111 79 99Z" fill="#6d2a3a" stroke="#2f4a60" stroke-width="2.6"/><path d="M85 107Q90 103 95 107Q93 110 90 110Q87 110 85 107Z" fill="#e8899a" ${none}/>`]],
};
/* And her: fluffy and cream, with pearls and half-shut eyes, and the lost crown (js/crowns.js). The page is taller, to fit it. */
const FUR = '#f7e9d2', half = x => `<circle cx="${x}" cy="72" r="12" fill="#6fb6ea" ${none}/><ellipse cx="${x + 3}" cy="77" rx="4" ry="6.5" fill="#1c2036" ${none}/><path d="M${x - 14} 71Q${x} 65 ${x + 14} 71V57H${x - 14}Z" fill="${FUR}" ${none}/><path d="M${x - 13} 71Q${x} 65 ${x + 13} 71" fill="none" stroke="#1c2036" stroke-width="3"/>`;
const closed = x => `<path d="M${x - 12} 74Q${x} 83 ${x + 12} 74" fill="none" stroke="#1c2036" stroke-width="3.4"/>`;
const FACE = `<path d="M40 70L38 18L70 36Q90 30 110 36L142 18L140 70L152 82L138 88L144 102L126 102Q112 116 90 116Q68 116 54 102L36 102L42 88L28 82Z" fill="${FUR}"/><path d="M46 32L62 40L48 54ZM134 32L118 40L132 54Z" fill="#eeb1ae" ${none}/>`;
const NIB = `<path d="M84 87H96L90 94Z" fill="#d98088" ${none}/><path d="M90 94V98M78 99Q85 105 90 98Q95 105 102 99" fill="none" stroke="#7a5a46" stroke-width="3.2"/><path d="M52 90L24 85M52 97L25 100M128 90L156 85M128 97L155 100" fill="none" stroke="#a98e72" stroke-width="2.4"/>`;
const PEARLS = [[56, 115], [64, 122], [73, 127], [83, 130], [94, 130], [105, 127], [114, 122], [122, 115]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" stroke="#b9a8c9" stroke-width="1.8"/>`).join(''), CROWN = crownSvg('lost', 90, 12, 34, edge, 4);
const PRINCESS = `<path d="M122 164Q184 172 172 112Q160 84 142 104Q152 130 120 146Z" fill="#e6cfae"/><path d="M38 174Q34 150 44 146Q38 124 58 118Q90 98 122 118Q142 124 136 146Q146 150 142 174Z" fill="#f1dfc3"/><ellipse cx="74" cy="170" rx="14" ry="8" fill="#fff6e6" stroke-width="3.5"/><ellipse cx="106" cy="170" rx="14" ry="8" fill="#fff6e6" stroke-width="3.5"/>
${FACE}
${half(70)}${half(110)}${NIB}
${PEARLS}
${CROWN}`;
const lower = inside => `<g transform="translate(0 22)">${inside}</g>`;
const DOZE = curl('#e6cfae', '#f1dfc3', '#d9c09c', '', '#fff6e6', `${FACE}${closed(70)}${closed(110)}${NIB}${PEARLS}${CROWN}`, 122);
const HER = {
  w: 180, h: 200, what: 'talker', svg: `<g stroke="${edge}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${lower(PRINCESS)}</g>`, nap: `<g stroke="${edge}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${lower(DOZE)}</g>`, doze: [62, 82],
  parts: [...Z, ['peek', 52, 116, 48, 48, [76, 140], lower(down(`<circle cx="110" cy="74" r="16" fill="${FUR}" ${none}/>${half(110)}`, 122))], ['shut', 50, 78, 80, 30, [90, 92], lower(hide(FUR) + closed(70) + closed(110))], ['mouth', 74, 117, 32, 18, [90, 118], lower(`${hide(FUR)}<path d="M79 99Q90 95 101 99Q100 111 90 111Q80 111 79 99Z" fill="#6d2a3a" stroke="#7a5a46" stroke-width="2.6"/><path d="M85 107Q90 103 95 107Q93 110 90 110Q87 110 85 107Z" fill="#e8899a" ${none}/>`)]],
};
export const CATS = { sir: SIR, princess: HER };
