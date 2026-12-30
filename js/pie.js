// How far into the maze they are: a pie with a slice for each room, and the count beside it. It only ever grows once a room is
// behind them and the clue has been read out, so it says nothing about the paths in front of them. No DOM.
const R = 17, at = (i, all) => { const a = i / all * 2 * Math.PI; return `${+(Math.sin(a) * R).toFixed(2)} ${+(-Math.cos(a) * R).toFixed(2)}`; };
/** done of all, as markup. fresh: the last slice has just been earned, so it pops in. */
export function pie(done, all, fresh = false) {
  const slice = i => `<path${fresh && i === done - 1 ? ' class="fresh"' : ''} d="M0 0L${at(i, all)}A${R} ${R} 0 0 1 ${at(i + 1, all)}Z"/>`, each = Array.from({ length: all }, (_, i) => i);
  return `<svg viewBox="-20 -20 40 40" role="img" aria-label="${done} of ${all} rooms done"><circle r="${R}" fill="#fbecc6"/><g fill="#f39a1f">${each.slice(0, done).map(slice).join('')}</g>`
    + `<path d="${each.map(i => `M0 0L${at(i, all)}`).join('')}" stroke="#38225e" stroke-opacity=".45" stroke-width="1"/><circle r="${R}" fill="none" stroke="#38225e" stroke-width="3"/></svg><b aria-hidden="true">${done}/${all}</b>`;
}
