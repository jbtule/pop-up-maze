// Who's playing: the start screen's buttons, and the page for adding, naming and removing players.
import { openStats } from './stats.js';
import { COLORS, NAME } from './store.js';
import { offlineNote } from './keep.js';
import { linkPage, arrived } from './linkpage.js';
import { suggestHome } from './install.js';
import { noUndo } from './typing.js';

const $ = id => document.getElementById(id);
const make = (tag, set) => Object.assign(document.createElement(tag), set);

/** pick(id) shows someone's hill; play() starts. Returns what shows the start screen, as whoever played last: show(true) asks
    who's playing first, if there's more than one of them. links: js/linked.js, handed over with show.link once there is one. */
export function startScreen(store, pick, play) {
  let links = null, linking = null;
  const label = (p, i) => p.name || `Player ${i + 1}`;

  function hill(id) {
    $('who').hidden = true; pick(id);
    buttons(id);
  }
  function buttons(id) {
    const all = store.profiles(), i = all.findIndex(p => p.id === id), p = all[i];
    $('go').textContent = store.player(id).get('run') ? 'Keep going' : 'Go'; $('go').hidden = false;
    $('in').hidden = !store.player(id).get('gifts', []).length; $('me').hidden = false; $('me').lastChild.textContent = all.length > 1 || p.name ? label(p, i) : 'Players'; $('me').firstChild.style.background = p.color;
  }
  function ask() {
    $('go').hidden = $('in').hidden = $('me').hidden = true;
    $('names').replaceChildren(...store.profiles().map((p, i) => {
      const b = make('button', { textContent: label(p, i), onclick: () => hill(p.id) });
      b.style.background = p.color;
      return b;
    }));
    $('who').hidden = false;
  }
  function show(who) { $('start').hidden = false; if (who && store.profiles().length > 1) ask(); else hill(store.active()); }

  function list(focus) {
    const all = store.profiles();
    $('list').replaceChildren(...all.map((p, i) => {
      const li = make('li'), name = noUndo(make('input', { value: p.name, placeholder: `Player ${i + 1}`, maxLength: NAME, autocomplete: 'off', spellcheck: false }));
      name.setAttribute('aria-label', `Name of player ${i + 1}`);
      name.oninput = () => store.rename(p.id, name.value);
      name.onkeydown = e => { if (e.key === 'Enter') name.blur(); };
      const dot = make('button', { className: 'dot' });
      dot.style.background = p.color; dot.setAttribute('aria-label', `Change the color of player ${i + 1}`);
      dot.onclick = () => { p.color = COLORS[(COLORS.indexOf(p.color) + 1) % COLORS.length]; store.recolor(p.id, p.color); dot.style.background = p.color; };
      const stats = make('button', { className: 'plain stats', textContent: 'Stats', onclick: () => openStats(store.player(p.id), label({ name: name.value.trim() }, i), { how: () => links.how(p.id), sync: () => links.due(true) }) });
      stats.setAttribute('aria-label', `Stats for player ${i + 1}`);
      const link = make('button', { className: 'plain', textContent: links.how(p.id).linked ? 'Linked' : 'Link', onclick: () => linking.send(p.id) });
      link.setAttribute('aria-label', `Player ${i + 1} on another device`);
      li.append(dot, name, stats, link);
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
    $('add').hidden = all.length >= store.most;
  }

  $('go').onclick = play;
  $('me').onclick = () => { if (store.profiles().length > 1) ask(); else $('edit').onclick(); };
  $('edit').onclick = () => { list(); $('players').hidden = false; note(); };
  function note() { $('offline').textContent = offlineNote(); if (!$('players').hidden) setTimeout(note, 1000); }
  $('add').onclick = () => list(store.add(''));
  $('done').onclick = () => { $('players').hidden = true; show(true); };
  $('get').onclick = () => linking.get();
  $('invite').onclick = () => linking.invite();
  /** Now players can be linked. A link that opened the game goes straight to asking who it is. */
  show.link = l => {
    links = l; linking = linkPage(store, l, id => { const all = store.profiles(), i = all.findIndex(p => p.id === id); return label(all[i], i); }, () => { if (!$('players').hidden) list(); });
    suggestHome(store, linking.page, linking.along);
    const key = arrived(); if (key) { $('edit').onclick(); linking.get(key); }
    addEventListener('hashchange', () => { const k = arrived(); if (k && !$('start').hidden) { $('edit').onclick(); linking.get(k); } });
  };
  /** Something new was synced for whoever's hill is showing. */
  show.again = () => { if ($('who').hidden) buttons(store.active()); };
  return show;
}
