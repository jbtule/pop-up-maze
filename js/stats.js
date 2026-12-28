// How a player's reading is going, for grown-ups: opened from the Players page. It only shows, and changes nothing. There's
// no way to hear a word here, or it would be a way around reading. What it says is worked out in js/tally.js.
import { openTally, reading, byKind, mixUps, calendar, mazes } from './tally.js';
import { towers } from './towers.js';

const $ = id => document.getElementById(id), many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;
const date = (at, how) => new Date(at).toLocaleDateString(undefined, how), short = { month: 'short', day: 'numeric' };
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
/** How many were right, with a mark where a guesser would be. The numbers are beside it, so it's only for looking at. */
const bar = (clues, right, luck) => `<span class="bar" aria-hidden="true"><i style="width:${right / clues * 100}%"></i><b style="left:${luck / clues * 100}%"></b></span>`;

function readingPart(tally) {
  const now = reading(tally.last), [clues, right, luck] = tally.all;
  if (!clues) return '<p>Nothing yet. It counts from the next clue they answer.</p>';
  if (!now.enough) return `<p><strong class="most">${right} of ${clues}</strong> right so far. It takes 10 clues to say more.</p>`;
  return `<p><strong class="most">${now.right} of ${now.clues}</strong> right${clues > now.clues ? `, of their last ${now.clues} clues` : ''}</p>${bar(now.clues, now.right, now.luck)}
<p>Guessing would get about ${Math.round(now.luck)}, at the mark. <strong>${now.better ? 'This is clearly better than guessing.' : 'This is too close to guessing to tell.'}</strong></p>
${clues > now.clues ? `<p>In all: ${right} of ${clues}. Guessing would get about ${Math.round(luck)}.</p>` : ''}`;
}
function daysPart(tally, maps) {
  const { cells, lately, ever } = calendar(tally, maps);
  return `<div id="days" aria-hidden="true">${cells.slice(0, 7).map(c => `<span>${date(c.at, { weekday: 'narrow' })}</span>`).join('')}${cells.map(c =>
    `<i class="${[c.played && 'on', c.today && 'today', c.later && 'later'].filter(Boolean).join(' ')}" title="${date(c.at, { weekday: 'short', ...short })}${c.played ? ': played' : ''}">${c.at.getDate()}</i>`).join('')}</div>
<p>${many(lately, 'day')} in the last 4 weeks, ${ever} in all.</p>`;
}
const kindsPart = tally => `<ul class="rows">${byKind(tally).map(k => `<li><span><strong>${k.name}</strong> <em>“${k.like}”</em></span><span class="n">${k.right} of ${k.clues}</span>${bar(k.clues, k.right, k.luck)}</li>`).join('')}</ul>`;
function wrongPart(tally) {
  const two = mixUps(tally), rest = [];
  if (tally.named) rest.push(`<li>${many(tally.named, 'time')}, to another place the clue named, as if only part of it was read.</li>`);
  if (tally.other) rest.push(`<li>${many(tally.other, 'time')}, to something else.</li>`);
  if (!two.length && !rest.length) return '<p>None yet.</p>';
  return `${two.length ? `<table><thead><tr><th>The clue said</th><th>They picked</th><th>Times</th></tr></thead><tbody>${two.map(m => `<tr><td>${esc(m.said)}</td><td>${esc(m.picked)}</td><td>${m.times}</td></tr>`).join('')}</tbody></table>` : ''}${rest.length ? `<ul>${rest.join('')}</ul>` : ''}`;
}
const mazesPart = maps => (maps.length ? `<ul class="rows mazes">${mazes(maps).map(m => `<li>${towers(m.level)}<span>${m.done} finished, ${m.clean} without giving up a treasure</span></li>`).join('')}</ul>` : '<p>None finished yet.</p>');

let from = null;
/** own: a store's player(id). */
export function openStats(own, name) {
  const tally = openTally(own.get('tally')), saved = own.get('maps', []), maps = Array.isArray(saved) ? saved.filter(m => m?.id && m.level >= 1 && m.level <= 4) : [];
  from = document.activeElement;
  $('counts').innerHTML = `<h2>${esc(name)}</h2><h3>Reading or guessing?</h3>${readingPart(tally)}
<h3>Days played</h3>${daysPart(tally, maps)}
${tally.all[0] ? `<h3>Kinds of clues</h3>${kindsPart(tally)}<h3>Wrong paths</h3>${wrongPart(tally)}` : ''}
<h3>Mazes</h3>${mazesPart(maps)}
<p class="small">${tally.since ? `Clues are counted from ${date(tally.since, { ...short, year: 'numeric' })}. ` : ''}A second try after giving up a treasure isn't counted. All of this stays on this device.</p>`;
  $('stats').hidden = false; $('counts').scrollTop = 0; $('seen').focus({ preventScroll: true });
}
$('seen').onclick = () => { $('stats').hidden = true; from?.focus({ preventScroll: true }); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('stats').hidden) $('seen').onclick(); });
