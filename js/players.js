// Who's playing: the start screen's buttons, and the page for adding, naming and removing players.
import { COLORS, NAME } from './store.js';

const $ = id => document.getElementById(id);
const make = (tag, set) => Object.assign(document.createElement(tag), set);

/** play(id) is called when someone taps to start. Returns what shows the start screen. */
export function startScreen(store, play) {
  const label = (p, i) => p.name || `Player ${i + 1}`;
  const start = id => { $('start').hidden = true; play(id); };

  function show() {
    const all = store.profiles(), one = all.length === 1;
    $('who').replaceChildren(...all.map((p, i) => {
      const b = make('button', { textContent: one ? (store.player(p.id).get('run') ? 'Keep going' : 'Go') : label(p, i), onclick: () => start(p.id) });
      if (one) b.id = 'go'; else { b.className = 'named'; b.style.background = p.color; }
      return b;
    }));
    $('start').hidden = false;
  }

  function list(focus) {
    const all = store.profiles();
    $('list').replaceChildren(...all.map((p, i) => {
      const li = make('li'), name = make('input', { value: p.name, placeholder: `Player ${i + 1}`, maxLength: NAME, autocomplete: 'off', spellcheck: false });
      name.setAttribute('aria-label', `Name of player ${i + 1}`);
      name.oninput = () => store.rename(p.id, name.value);
      name.onkeydown = e => { if (e.key === 'Enter') name.blur(); };
      const dot = make('button', { className: 'dot' });
      dot.style.background = p.color; dot.setAttribute('aria-label', `Change the color of player ${i + 1}`);
      dot.onclick = () => { p.color = COLORS[(COLORS.indexOf(p.color) + 1) % COLORS.length]; store.recolor(p.id, p.color); dot.style.background = p.color; };
      li.append(dot, name);
      if (all.length > 1) {                               // it takes everything they've done, so it asks twice
        const off = make('button', { className: 'plain off', textContent: 'Remove' });
        if (p.id === store.active()) { off.style.visibility = 'hidden'; }  // never whoever played last
        off.onclick = () => { if (off.dataset.sure) { store.remove(p.id); list(); } else { off.dataset.sure = 1; off.textContent = 'Really?'; } };
        off.onblur = () => { delete off.dataset.sure; off.textContent = 'Remove'; };
        li.append(off);
      }
      if (p.id === focus) setTimeout(() => name.focus());
      return li;
    }));
    $('add').hidden = all.length >= COLORS.length;
  }

  $('edit').onclick = () => { list(); $('players').hidden = false; };
  $('add').onclick = () => list(store.add(''));
  $('done').onclick = () => { $('players').hidden = true; show(); };
  return show;
}
