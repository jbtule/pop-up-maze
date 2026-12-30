// What hangs in the sky by day, in the maze (js/paper.js) and on the hill (js/hill.js): one paper sun where the moon was, and
// clouds for some of the stars. Tapping the clock in the cottage brings the day, for one maze (js/progress.js).
const rays = Array.from({ length: 12 }, (_, i) => `<path d="M107 34L122 4L137 34Z" transform="rotate(${i * 30} 122 122)"/>`).join('');
export const SUN = { w: 244, h: 244, svg: `<g fill="#ffb938" stroke="#fffaf0" stroke-width="5" stroke-linejoin="round">${rays}</g><circle cx="122" cy="122" r="84" fill="#ffd84d" stroke="#fffaf0" stroke-width="5"/><circle cx="122" cy="122" r="64" fill="#ffe27a"/>` };
export const CLOUD = { w: 180, h: 96, svg: '<path d="M30 86Q6 86 6 66Q6 46 30 46Q34 22 60 24Q76 4 100 12Q124 18 126 38Q172 34 174 64Q174 86 150 86Z" fill="#ffffff" stroke="#d3e6f6" stroke-width="5" stroke-linejoin="round"/><path d="M32 74Q60 82 90 74T148 74" fill="none" stroke="#e3effa" stroke-width="6" stroke-linecap="round"/>' };
