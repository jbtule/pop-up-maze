// Linking a player with another device, for grown-ups, from the Players page, and sharing the game itself with other families, from
// the start screen. To link, one device shows a code, and the other scans it. How
// syncing is going is said only here, never where a kid plays.
import { noUndo } from './typing.js';
import { linkFor, keyFromLink } from './seal.js';
import { linkQR } from './linkqr.js';

const $ = id => document.getElementById(id);
const make = (tag, set, ...inside) => { const o = Object.assign(document.createElement(tag), set); o.append(...inside); return o; };
const p = (text, className = '') => make('p', { textContent: text, className });
const TROUBLE = {
  offline: 'It couldn\'t reach the sync service. Check the internet, then try again.', busy: 'The sync service is busy. Try again in a minute.',
  limit: 'The sync service can\'t take any more today. Try again tomorrow.', big: 'There\'s too much to sync. Everything is still saved on this device.',
  newer: 'The other device has a newer version of the game. Close the game here and open it again, then try again.', later: 'Another device is saving right now. Try again in a minute.',
  full: 'This device has no room left to save.',
};
const ago = (at, now = Date.now()) => { const m = Math.round((now - at) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `on ${new Date(at).toLocaleDateString()}`; };
/** What to say about a player's syncing. */
export function howItGoes({ linked, going, at, why }) {
  if (!linked) return 'Not linked with another device.';
  if (going) return 'Linked. Syncing now.';
  return why ? `Linked. ${TROUBLE[why] ?? TROUBLE.offline}` : at ? `Linked. Synced ${ago(at)}.` : 'Linked. It will sync soon.';
}
const apart = () => navigator.maxTouchPoints > 1 && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && !(matchMedia('(display-mode:standalone)').matches || navigator.standalone === true);
/** Where the game is, for other families: the same from a copy being tried out. */
export const HOME = 'https://tools.tuley.name/pop-up-maze/';
const site = () => location.origin + location.pathname;

/** store, links: js/store.js and js/linked.js. nameOf(id): what a player is called. done(): called when it closes. */
export function linkPage(store, links, nameOf, done) {
  let stop = null, turn = 0, from = null;                // turn: which page is showing, so nothing late lands on the next one
  function page(title, ...inside) {
    turn++; stop?.(); stop = null;
    if ($('linking').hidden) from = document.activeElement;
    $('link').replaceChildren(make('h2', { textContent: title }), ...inside); $('link').scrollTop = 0; $('linking').hidden = false; $('linked').textContent = 'Done'; $('linked').focus({ preventScroll: true });
    return turn;
  }
  const cancel = () => { $('linked').textContent = 'Cancel'; };   // before anything has changed
  const button = (text, onclick) => make('button', { textContent: text, className: 'act', onclick });

  /** The device that has the player: explains first, since showing the code is what starts syncing. along: they're only going from
      Safari to the Home Screen, so there's a link to paste and nothing to scan. */
  function send(id, along = false) {
    const how = links.how(id), name = nameOf(id);
    page(along ? `Bring ${name} along` : `${name} on another device`, p(along ? 'The game on the Home Screen keeps its own progress. A link brings theirs over, and nothing here is lost.' : `${name} can play on more than one device. Treasure, maps, gifts and stickers from all of them add up.`),
      p('To do that, a sealed copy goes through a small server on the internet. Only devices with the code can open it. Names are never sent.'),
      ...(along ? [] : [p(howItGoes(how), 'how')]), button(along ? 'Get the link' : 'Show the code', () => code(id, along)));
  }
  async function code(id, along = false) {
    const note = p(`Getting the ${along ? 'link' : 'code'} ready…`, 'how'), box = make('div', {}), at = page(along ? `Bring ${nameOf(id)} along` : 'Scan this on the other device', note, box); note.setAttribute('role', 'status');
    const key = links.link(id); await links.sync(true);  // saved there first, or the code would bring nothing
    if (at !== turn) return;
    const { why } = links.how(id);
    if (why) { note.textContent = TROUBLE[why] ?? TROUBLE.offline; box.append(button('Try again', () => code(id, along))); return; }
    const link = linkFor(site(), key), qr = make('div', { className: 'qr' }); qr.setAttribute('role', 'img'); qr.setAttribute('aria-label', 'Link code');
    const copy = button('Copy the link', () => navigator.clipboard.writeText(link).then(() => { copy.textContent = 'Copied!'; }, () => { copy.textContent = 'Couldn\'t copy'; }));
    if (along) {
      note.textContent = 'Copy the link. Open the game from its new icon, tap Players, then "Get a player from another device", and paste it.';
      box.append(copy, p('Anyone with this link can change what this player has, so keep it to yourself.', 'small')); return;
    }
    note.textContent = 'There: open the game, tap Players, then "Get a player from another device".';
    box.append(qr, copy, p('Anyone with this code can change what this player has. Only show it to your own devices.', 'small'));
    try { qr.innerHTML = linkQR(await import('../vendor/qrcode-1.5.4.js'), link); } catch { qr.remove(); }
  }

  /** The device that gets the player. key: from a link that opened the game. */
  function get(key = null) {
    if (key) return apart() && !links.holder(key) ? where(key) : who(key);
    const note = p('', 'how'), video = make('video', { muted: true, playsInline: true }), view = make('div', { className: 'qr', hidden: true }, video), link = noUndo(make('input', { type: 'text', autocomplete: 'off', spellcheck: false }));
    const camera = button('Use the camera', look), take = text => { const k = keyFromLink(text); if (k) who(k); return !!k; };
    note.setAttribute('role', 'status'); video.setAttribute('aria-label', 'Camera'); link.setAttribute('aria-label', 'The link');
    link.oninput = () => { if (!take(link.value) && link.value.length > 20) note.textContent = 'That isn\'t a link code.'; };
    const at = page('Get a player from another device', p('On the device that has the player: tap Players, then Link beside their name, then "Show the code".'), camera, view, note, make('label', {}, 'Or paste the link here', link));
    cancel();
    async function look() {
      camera.hidden = true; view.hidden = false; note.textContent = 'Point it at the code. If it\'s blurry, hold it farther away.';
      try { const off = await (await import('./scan.js')).scan(video, take); if (at === turn) stop = off; else off(); }
      catch { if (at !== turn) return; camera.hidden = false; view.hidden = true; note.textContent = 'It couldn\'t use the camera. Allow it and try again, or paste the link.'; }
    }
  }
  // Safari and the game on the Home Screen keep separate saves on an iPhone or iPad, and the Camera app always opens Safari
  function where(key) {
    const link = linkFor(site(), key), copy = button('Copy the link', () => navigator.clipboard.writeText(link).then(() => { copy.textContent = 'Copied!'; }, () => { copy.textContent = 'Couldn\'t copy'; }));
    page('Do they play from the Home Screen?', p('If the game has its own icon on this device, copy the link and open the game from that icon. Then tap Players, "Get a player from another device", and paste it.'), copy,
      p('If they play here in the browser, go on.'), button('They play here', () => who(key))); cancel();
  }
  function who(key) {
    const here = links.holder(key), all = store.profiles();
    if (here) return void page('Already here', p(`${nameOf(here)} on this device is that player already.`));
    if (all.length === 1 && !all[0].name && links.unused(all[0].id)) return void join(key, all[0].id);   // nobody has played here yet
    const people = all.filter(o => !links.linkOf(o.id)), list = make('div', { className: 'people' }, ...people.map(o => button(`It's ${nameOf(o.id)}`, () => sure(key, o.id))));
    if (all.length < store.most) list.append(button('Add a new player', () => join(key, null)));
    page('Got the code!', p('Names aren\'t sent, so it can\'t tell whose code this is.'), p(people.length ? 'Does this person already play on this device?' : 'They\'ll be added to this device.', 'how'), list); cancel();
  }
  function sure(key, id) {                               // two players put together can't be taken apart again
    page(`Is it ${nameOf(id)}?`, p(`What ${nameOf(id)} has here and what's on the other device will be put together. That can't be undone, so only do it if they're the same person.`), button(`Yes, it's ${nameOf(id)}`, () => join(key, id)), button('Go back', () => who(key))); cancel();
  }
  async function join(key, id) {
    const note = p('Getting them…', 'how'), at = page('One moment', note); note.setAttribute('role', 'status');
    const stuck = why => { note.textContent = TROUBLE[why] ?? TROUBLE.offline; $('link').append(button('Try again', () => join(key, id))); };
    try { if (!(await links.saved(key))) { if (at === turn) note.textContent = 'Nothing is saved for that code any more. Show the code again on the other device, then scan it.'; return; } }
    catch (e) { if (at === turn) stuck(e.why); return; }
    if (at !== turn) return;                             // they closed it
    const to = id ?? store.add(''); links.join(to, key); await links.sync(true);
    if (at !== turn) return;
    const { why } = links.how(to), name = noUndo(make('input', { type: 'text', maxLength: 24, autocomplete: 'off', spellcheck: false, oninput: () => store.rename(to, name.value) }));
    page(why ? 'Almost there' : 'They\'re here!', p(why ? `${TROUBLE[why] ?? TROUBLE.offline} It will keep trying whenever the game opens.` : 'Everything they\'ve earned is on both devices now, and it stays that way when they play on either one.'),
      ...(id && store.profiles().find(o => o.id === id)?.name ? [] : [make('label', {}, 'Their name, only on this device', name)]));
  }

  /** The game's own address, for another family. Nothing about anyone who plays here goes with it. */
  async function invite() {
    const qr = make('div', { className: 'qr' }), send = typeof navigator.share === 'function'; qr.setAttribute('role', 'img'); qr.setAttribute('aria-label', 'QR code for the game');
    const share = button(send ? 'Share…' : 'Copy the link', () => (send ? navigator.share({ title: 'Pop-Up Moonlit Maze', text: 'Pop-Up Moonlit Maze, a reading game.', url: HOME }).catch(() => {})   // right in the tap, as iOS needs
      : navigator.clipboard.writeText(HOME).then(() => { share.textContent = 'Copied!'; }, () => { share.textContent = 'Couldn\'t copy'; })));
    page('Share Pop-Up Moonlit Maze', p('Pop-Up Moonlit Maze is free for noncommercial use. If your family enjoys it, feel free to share it with others: scan to play on a phone or tablet.'), qr, p(HOME.replace(/^https:\/\/|\/$/g, ''), 'how'), share);
    try { qr.innerHTML = linkQR(await import('../vendor/qrcode-1.5.4.js'), HOME, { key: false }); } catch { qr.remove(); }
  }

  function close() { turn++; stop?.(); stop = null; $('linking').hidden = true; $('link').replaceChildren(); done(); from?.isConnected && from.focus({ preventScroll: true }); }
  $('linked').onclick = close;
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('linking').hidden) close(); });
  /** A button for everyone who has played here, to bring them to the Home Screen. */
  const along = () => store.profiles().filter(o => !links.unused(o.id) || links.linkOf(o.id)).map(o => button(`Bring ${nameOf(o.id)} along`, () => send(o.id, true)));
  return { send, get, invite, page, along };
}
/** The key in the link that opened the game, if one did. It's taken out of the address at once. */
export function arrived() {
  const key = keyFromLink(location.hash);
  if (key) history.replaceState(null, '', location.pathname + location.search);
  return key;
}
